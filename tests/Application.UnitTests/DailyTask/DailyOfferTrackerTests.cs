using System.Text.Json;
using Application.Common.Interfaces.MiniApp;
using Application.DailyTask;
using Application.UnitTests.Common;
using Application.UnitTests.DSL;
using Application.Verbs;
using Domain.Entities;
using Moq;
using Shouldly;

namespace Application.UnitTests.DailyTask;

/// <summary>
/// Today's "new" counts only when it is done: the lesson passed, the verb session played to the end, the module
/// check ended. Opening it (what mini-apps before 14.12.2026 report) counts nothing.
/// </summary>
public class DailyOfferTrackerTests : CommandTestsBase
{
    private static readonly DateTime Now = new(2026, 12, 13, 11, 53, 0, DateTimeKind.Utc);
    private static readonly string Today = DateOnly.FromDateTime(Now).ToString("yyyy-MM-dd");
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private static readonly DailyNew Lesson = new(DailyNew.Lesson, "Знакомство", "урок 3 из 33", "", "Пройти урок", ModuleId: "intro", LessonId: 3);
    private static readonly DailyNew Forms = new(DailyNew.Forms, "Новые формы глагола «идти»", "", "", "Открыть новые формы", VerbId: "მიდის");
    private static readonly DailyNew Check = new(DailyNew.Check, "Знакомство", "проверка на минуту", "", "Пройти проверку", ModuleId: "intro", CheckLessons: [10, 20]);

    private User _user = null!;

    [SetUp]
    public async Task SeedUser() => _user = await SaveUser(() => Create.User().Build());

    private DailyOfferTracker Tracker() => new(Context);

    private DailyTaskService Daily()
    {
        var catalog = Mock.Of<ICourseCatalog>(c => c.Modules() == new List<CourseModule>());
        return new DailyTaskService(Context, new VerbProgressService(Context), Mock.Of<IProgressCalculator>(), catalog, Tracker());
    }

    /// <summary>The task of <paramref name="day"/>: played with <paramref name="offer"/> offered, or not played yet with it as Next.</summary>
    private async Task<DailyTaskState> Task(DailyNew offer, bool done = true, DateOnly? day = null, string? lastNew = DailyNew.Lesson)
    {
        var task = new DailyTaskDto
        {
            Available = true, Day = (day ?? DateOnly.FromDateTime(Now)).ToString("yyyy-MM-dd"), Done = done,
            Next = offer, Offer = done ? offer : null, Result = done ? new DailyResult(0, 20, 3) : null
        };
        var state = new DailyTaskState
        {
            Id = Guid.NewGuid(), UserId = _user.Id, Day = day ?? DateOnly.FromDateTime(Now), TaskJson = JsonSerializer.Serialize(task, Json),
            LastNew = lastNew, CreatedAtUtc = Now.AddHours(-3), UpdatedAtUtc = Now.AddHours(-3)
        };
        Context.DailyTaskStates.Add(state);
        await Context.SaveChangesAsync();
        return state;
    }

    private DailyTaskState State() => Context.DailyTaskStates.Single(s => s.UserId == _user.Id);

    private DailyTaskDto Saved() => JsonSerializer.Deserialize<DailyTaskDto>(State().TaskJson!, Json)!;

    [Test]
    public async Task Opening_the_new_counts_nothing()
    {
        await Task(Forms);

        var task = await Daily().ReportOfferAsync(_user, Today, DailyOfferOutcome.Opened, Now, false, CancellationToken.None);

        task.ShouldNotBeNull();
        task.OfferTaken.ShouldBeFalse();
        Saved().OfferTaken.ShouldBeFalse();
        State().LastNew.ShouldBe(DailyNew.Lesson, "the alternation follows what was done, not what was tapped");
    }

    [Test]
    public async Task Passing_the_offered_lesson_counts_it_wherever_it_was_passed_from()
    {
        await Task(Lesson, lastNew: DailyNew.Forms);

        await Tracker().LessonPassedAsync(_user.Id, "intro", 3, Now, CancellationToken.None);
        await Context.SaveChangesAsync();

        Saved().OfferTaken.ShouldBeTrue();
        State().LastNew.ShouldBe(DailyNew.Lesson);
    }

    [Test]
    public async Task Another_lesson_is_not_the_new_of_today()
    {
        await Task(Lesson);

        await Tracker().LessonPassedAsync(_user.Id, "intro", 4, Now, CancellationToken.None);
        await Tracker().LessonPassedAsync(_user.Id, "cases", 3, Now, CancellationToken.None);
        await Context.SaveChangesAsync();

        Saved().OfferTaken.ShouldBeFalse();
    }

    [Test]
    public async Task The_lesson_passed_before_the_task_is_played_counts_too()
    {
        await Task(Lesson, done: false);

        await Tracker().LessonPassedAsync(_user.Id, "intro", 3, Now, CancellationToken.None);
        await Context.SaveChangesAsync();

        Saved().OfferTaken.ShouldBeTrue();
    }

    [Test]
    public async Task A_finished_session_of_the_offered_verb_counts_the_forms()
    {
        await Task(Forms);

        await Tracker().VerbSessionFinishedAsync(_user.Id, "წერს", Now, CancellationToken.None);
        await Context.SaveChangesAsync();
        Saved().OfferTaken.ShouldBeFalse("another verb");

        await Tracker().VerbSessionFinishedAsync(_user.Id, "მიდის", Now, CancellationToken.None);
        await Context.SaveChangesAsync();
        Saved().OfferTaken.ShouldBeTrue();
        State().LastNew.ShouldBe(DailyNew.Forms);
    }

    [Test]
    public async Task A_repeated_fact_changes_nothing()
    {
        await Task(Lesson);
        await Tracker().LessonPassedAsync(_user.Id, "intro", 3, Now, CancellationToken.None);
        await Context.SaveChangesAsync();
        var first = State().TaskJson;

        await Tracker().LessonPassedAsync(_user.Id, "intro", 3, Now.AddMinutes(1), CancellationToken.None);
        await Context.SaveChangesAsync();

        State().TaskJson.ShouldBe(first);
        State().UpdatedAtUtc.ShouldBe(Now);
    }

    [Test]
    public async Task Yesterdays_task_is_not_touched()
    {
        await Task(Lesson, day: DateOnly.FromDateTime(Now).AddDays(-1));

        await Tracker().LessonPassedAsync(_user.Id, "intro", 3, Now, CancellationToken.None);
        await Context.SaveChangesAsync();

        Saved().OfferTaken.ShouldBeFalse();
    }

    [Test]
    public async Task No_task_of_the_day_no_trouble()
    {
        await Tracker().LessonPassedAsync(_user.Id, "intro", 3, Now, CancellationToken.None);
        await Tracker().VerbSessionFinishedAsync(_user.Id, "მიდის", Now, CancellationToken.None);
        await Context.SaveChangesAsync();

        Context.DailyTaskStates.ShouldBeEmpty();
    }

    [Test]
    public async Task A_lesson_of_the_checked_module_is_not_the_check()
    {
        await Task(Check);

        await Tracker().LessonPassedAsync(_user.Id, "intro", 10, Now, CancellationToken.None);
        await Context.SaveChangesAsync();

        Saved().OfferTaken.ShouldBeFalse();
    }

    [TestCase(DailyOfferOutcome.Passed, CoursePlanner.Known)]
    [TestCase(DailyOfferOutcome.Failed, CoursePlanner.Lessons)]
    public async Task The_ended_check_counts_and_its_verdict_is_kept_once(string outcome, string verdict)
    {
        await Task(Check, lastNew: DailyNew.Forms);

        var task = await Daily().ReportOfferAsync(_user, Today, outcome, Now, false, CancellationToken.None);
        task!.OfferTaken.ShouldBeTrue();
        State().LastNew.ShouldBe(DailyNew.Lesson);

        // A replayed or opposite report of the same day does not overwrite it.
        var other = outcome == DailyOfferOutcome.Passed ? DailyOfferOutcome.Failed : DailyOfferOutcome.Passed;
        await Daily().ReportOfferAsync(_user, Today, other, Now, false, CancellationToken.None);
        JsonSerializer.Deserialize<Dictionary<string, string>>(State().CourseJson)!["intro"].ShouldBe(verdict);
    }

    [Test]
    public async Task A_check_report_for_a_lesson_offer_counts_nothing()
    {
        await Task(Lesson);

        var task = await Daily().ReportOfferAsync(_user, Today, DailyOfferOutcome.Passed, Now, false, CancellationToken.None);

        task!.OfferTaken.ShouldBeFalse();
        State().CourseJson.ShouldBe("{}");
    }

    [Test]
    public async Task A_report_for_another_day_is_stale()
    {
        await Task(Check);

        var task = await Daily().ReportOfferAsync(_user, "2026-12-12", DailyOfferOutcome.Passed, Now, false, CancellationToken.None);

        task.ShouldBeNull();
        Saved().OfferTaken.ShouldBeFalse();
    }
}
