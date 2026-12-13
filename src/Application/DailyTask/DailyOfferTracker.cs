using System;
using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Application.Common.Interfaces.MiniApp;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Application.DailyTask;

/// <summary>
/// Marks today's "new" (the offer at the end of the task of the day) as done — only when it is really done:
/// the offered lesson is passed (from the task, the course map or anywhere else), the offered verb's session is
/// played to the end, the one-minute module check ends. Opening the offer marks nothing.
/// Done "new" is what the card ticks off and what the next day's offer alternates from (<see cref="DailyTaskState.LastNew"/>).
/// Before the task is played the step to match is what it will offer (<see cref="DailyTaskDto.Next"/>): a lesson
/// passed beforehand counts too. Changes are staged on the caller's context and saved with the fact; a repeated
/// fact changes nothing.
/// </summary>
public class DailyOfferTracker(ITraleDbContext dbContext) : ILearningMilestones
{
    public Task LessonPassedAsync(Guid userId, string moduleId, int lessonId, DateTime now, CancellationToken ct) =>
        TakeTodaysAsync(userId, now, o => o.Kind == DailyNew.Lesson && o.ModuleId == moduleId && o.LessonId == lessonId, ct);

    public Task VerbSessionFinishedAsync(Guid userId, string lemma, DateTime now, CancellationToken ct) =>
        TakeTodaysAsync(userId, now, o => o.Kind == DailyNew.Forms && o.VerbId == lemma, ct);

    /// <summary>
    /// The one-minute module check of the task in <paramref name="state"/> ended: the module's verdict is remembered
    /// and the "new" is done. The task as it is after that; unchanged when its offer is not a check or is already done.
    /// </summary>
    public DailyTaskDto CheckEnded(DailyTaskState state, bool passed, DateTime now)
    {
        var task = DailyTaskJson.Read(state.TaskJson!);
        if (task.OfferTaken || task.Offer is not { Kind: DailyNew.Check, ModuleId: { } moduleId })
        {
            return task;
        }

        var course = DailyTaskJson.ReadCourse(state.CourseJson);
        course[moduleId] = passed ? CoursePlanner.Known : CoursePlanner.Lessons;
        state.CourseJson = DailyTaskJson.WriteCourse(course);
        return Take(state, task, task.Offer, now);
    }

    private async Task TakeTodaysAsync(Guid userId, DateTime now, Func<DailyNew, bool> isIt, CancellationToken ct)
    {
        var state = await dbContext.DailyTaskStates.FirstOrDefaultAsync(s => s.UserId == userId, ct);
        if (state?.TaskJson == null || state.Day != DateOnly.FromDateTime(now))
        {
            return;
        }

        var task = DailyTaskJson.Read(state.TaskJson);
        var offered = task.Done ? task.Offer : task.Next;
        if (!task.OfferTaken && offered != null && isIt(offered))
        {
            Take(state, task, offered, now);
        }
    }

    private static DailyTaskDto Take(DailyTaskState state, DailyTaskDto task, DailyNew offered, DateTime now)
    {
        task = task with { OfferTaken = true };
        // A check counts as a lesson for the alternation: the next "new" is forms again.
        state.LastNew = offered.Kind == DailyNew.Forms ? DailyNew.Forms : DailyNew.Lesson;
        state.TaskJson = DailyTaskJson.Write(task);
        state.UpdatedAtUtc = now;
        return task;
    }
}
