using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Application.Common.Interfaces.MiniApp;
using Application.MiniApp;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Application.Exams;

/// <summary>What the mini-app shows on the exam card: is it passed, how many attempts are left today, how the last one went.</summary>
public record CourseExamState(
    string Code,
    DateTime? PassedAtUtc,
    int AttemptsLeft,
    int AttemptsPerDay,
    DateTime NextAttemptAtUtc,
    int MistakesAllowed,
    int Tasks,
    int PassXp,
    CourseExamLast? Last);

/// <summary>The last finished attempt — to say what to repeat when the attempts are over.</summary>
public record CourseExamLast(bool Passed, int Mistakes, string? FailedPart, IReadOnlyList<ExamPartScore> Parts, DateTime FinishedAtUtc);

public abstract record ExamStartResult
{
    public record Started(Guid AttemptId, CourseExamState State) : ExamStartResult;
    public record NoAttempts(CourseExamState State) : ExamStartResult;
    public record AlreadyPassed(CourseExamState State) : ExamStartResult;
}

public record ExamFinishResult(bool Passed, int XpEarned, object Progress, CourseExamState State);

/// <summary>
/// The course exam «Рубеж A1»: the day's limit of attempts, the result of an attempt, the date of the pass.
/// Open to everyone — no payment and no lessons required. A pass is stored apart from lessons
/// (<see cref="MiniAppUserProgress.PassedExamsJson"/>): nothing is written into the completed lessons.
/// Every start, fail and pass leaves a row in AppEvents (<c>exam_start</c>, <c>exam_fail</c>, <c>exam_pass</c>;
/// target — <c>a1</c> or, for a fail, <c>a1-&lt;part&gt;</c>; value — mistakes, for a fail — tasks answered).
/// Service per ARCHITECTURE.md.
/// </summary>
public class CourseExamService(ITraleDbContext dbContext, IProgressCalculator progressCalculator)
{
    public const string StartEvent = "exam_start";
    public const string FailEvent = "exam_fail";
    public const string PassEvent = "exam_pass";

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public async Task<CourseExamState> GetStateAsync(Guid userId, string code, DateTime now, CancellationToken ct)
    {
        var progress = await dbContext.MiniAppUserProgresses.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == userId, ct);
        return await StateAsync(userId, code, progress, now, ct);
    }

    /// <summary>Starts an attempt if the day's limit allows. A started attempt counts even when it is never finished.</summary>
    public async Task<ExamStartResult> StartAsync(Guid userId, string code, DateTime now, CancellationToken ct)
    {
        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        var state = await StateAsync(userId, code, progress, now, ct);
        if (state.PassedAtUtc != null)
        {
            return new ExamStartResult.AlreadyPassed(state);
        }

        if (state.AttemptsLeft <= 0)
        {
            return new ExamStartResult.NoAttempts(state);
        }

        var attempt = new CourseExamAttempt { Id = Guid.NewGuid(), UserId = userId, Code = code, StartedAtUtc = now };
        dbContext.CourseExamAttempts.Add(attempt);
        AddEvent(userId, StartEvent, code.ToLowerInvariant(), null, now);
        await dbContext.SaveChangesAsync(ct);

        return new ExamStartResult.Started(attempt.Id, state with { AttemptsLeft = state.AttemptsLeft - 1 });
    }

    /// <summary>
    /// Ends an attempt with the score by part. Null — no such attempt of this person, or the report makes no sense.
    /// A repeated report of a finished attempt changes nothing and returns what was saved.
    /// </summary>
    public async Task<ExamFinishResult?> FinishAsync(
        Guid userId, string code, Guid attemptId, IReadOnlyList<ExamPartScore>? parts, DateTime now, CancellationToken ct)
    {
        var attempt = await dbContext.CourseExamAttempts.FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == userId && a.Code == code, ct);
        if (attempt == null || !CourseExamRules.Valid(parts))
        {
            return null;
        }

        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        if (attempt.FinishedAtUtc != null)
        {
            return new ExamFinishResult(attempt.Passed == true, 0, progressCalculator.SerializeProgress(progress),
                await StateAsync(userId, code, progress, now, ct));
        }

        var passed = CourseExamRules.Passed(parts!);
        attempt.FinishedAtUtc = now;
        attempt.Passed = passed;
        attempt.Mistakes = CourseExamRules.Mistakes(parts!);
        attempt.FailedPart = CourseExamRules.FailedPart(parts!);
        attempt.PartsJson = JsonSerializer.Serialize(parts, Json);

        var xp = 0;
        if (passed)
        {
            // XP — once: a pass that was reset on the stand and passed again still counts as the first.
            if (!CourseExamRules.PassedExams(progress).ContainsKey(code))
            {
                xp = CourseExamRules.PassXp;
                CourseExamRules.SetPassed(progress, code, now);
            }

            AddEvent(userId, PassEvent, code.ToLowerInvariant(), attempt.Mistakes, now);
        }
        else
        {
            AddEvent(userId, FailEvent, $"{code.ToLowerInvariant()}-{attempt.FailedPart}", parts!.Sum(p => p.Total), now);
        }

        // Counts as practice either way: the day is active, the streak goes on.
        progressCalculator.CreditPractice(progress, xp);
        await dbContext.SaveChangesAsync(ct);

        return new ExamFinishResult(passed, xp, progressCalculator.SerializeProgress(progress),
            await StateAsync(userId, code, progress, now, ct));
    }

    /// <summary>Local stand only: today's attempts are forgotten.</summary>
    public async Task DevResetAttemptsAsync(Guid userId, string code, DateTime now, CancellationToken ct)
    {
        var since = CourseExamRules.DayStart(now);
        var today = await dbContext.CourseExamAttempts.Where(a => a.UserId == userId && a.Code == code && a.StartedAtUtc >= since).ToListAsync(ct);
        dbContext.CourseExamAttempts.RemoveRange(today);
        await dbContext.SaveChangesAsync(ct);
    }

    /// <summary>Local stand only: the exam is passed (or the pass is taken back) without playing it. No XP, no events.</summary>
    public async Task DevSetPassedAsync(Guid userId, string code, bool passed, DateTime now, CancellationToken ct)
    {
        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        CourseExamRules.SetPassed(progress, code, passed ? now : null);
        progress.UpdatedAtUtc = now;
        await dbContext.SaveChangesAsync(ct);
    }

    private async Task<CourseExamState> StateAsync(Guid userId, string code, MiniAppUserProgress? progress, DateTime now, CancellationToken ct)
    {
        var since = CourseExamRules.DayStart(now);
        var startedToday = await dbContext.CourseExamAttempts.CountAsync(a => a.UserId == userId && a.Code == code && a.StartedAtUtc >= since, ct);
        var last = await dbContext.CourseExamAttempts.AsNoTracking()
            .Where(a => a.UserId == userId && a.Code == code && a.FinishedAtUtc != null)
            .OrderByDescending(a => a.FinishedAtUtc)
            .FirstOrDefaultAsync(ct);

        return new CourseExamState(
            code,
            CourseExamRules.PassedExams(progress).TryGetValue(code, out var at) ? at : null,
            CourseExamRules.AttemptsLeft(startedToday),
            CourseExamRules.AttemptsPerDay,
            CourseExamRules.NextDay(now),
            CourseExamRules.MistakesAllowed,
            CourseExamRules.Tasks,
            CourseExamRules.PassXp,
            last == null
                ? null
                : new CourseExamLast(last.Passed == true, last.Mistakes, last.FailedPart, ReadParts(last.PartsJson), last.FinishedAtUtc!.Value));
    }

    private static IReadOnlyList<ExamPartScore> ReadParts(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return [];
        try
        {
            return JsonSerializer.Deserialize<List<ExamPartScore>>(json, Json) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }

    private void AddEvent(Guid userId, string name, string target, int? value, DateTime now) =>
        dbContext.AppEvents.Add(new AppEvent
        {
            Id = Guid.NewGuid(), UserId = userId, Event = name, Target = target, Value = value, CreatedAtUtc = now
        });
}
