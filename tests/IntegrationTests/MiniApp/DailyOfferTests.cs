using System.Net.Http.Json;
using System.Text.Json;
using Application.Common;
using Application.DailyTask;
using Application.Verbs;
using Domain.Entities;
using FluentAssertions;
using IntegrationTests.DSL;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace IntegrationTests.MiniApp;

/// <summary>
/// «Новое» of the task of the day is ticked off when it is done, not when it is opened: the offered lesson is passed
/// (from the task or from the course map), the offered verb's session is played to the end. Against real Postgres,
/// through the same endpoints the mini-app calls.
/// </summary>
public class DailyOfferTests : TestBase
{
    private const long Owner = 4_000_000_301;
    private static long _nextTelegramId = 6_300_000_000;
    private const string Write = "წერს";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private static readonly DailyNew Lesson = new(DailyNew.Lesson, "Знакомство", "урок 3 из 33", "", "Пройти урок", ModuleId: "intro", LessonId: 3);
    private static readonly DailyNew Forms = new(DailyNew.Forms, "Новые формы глагола «писать»", "", "", "Открыть новые формы", VerbId: Write);

    private TraleTestApplication _app = null!;

    [OneTimeSetUp]
    public async Task StartSignedApp()
    {
        _app = _testServer.WithSignedLogin(Owner);
        await using var scope = _app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        if (!await db.Verbs.AnyAsync(v => v.Lemma == Write))
        {
            var catalog = await File.ReadAllTextAsync(Path.Combine(AppContext.BaseDirectory, "Verbs", "verbs.json"));
            await scope.ServiceProvider.GetRequiredService<VerbCatalogSeeder>().SeedAsync(catalog, CancellationToken.None);
        }
    }

    [OneTimeTearDown]
    public async Task StopSignedApp() => await _app.DisposeAsync();

    private static string Today => DateOnly.FromDateTime(DateTime.UtcNow).ToString("yyyy-MM-dd");

    /// <summary>A subscriber whose task of today is played and offers <paramref name="offer"/>.</summary>
    private async Task<User> PlayedToday(DailyNew offer)
    {
        await using var scope = _app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        var user = Create.User(Interlocked.Increment(ref _nextTelegramId), "Learner");
        user.IsPro = true;
        user.SubscriptionPlan = SubscriptionPlan.Month;
        user.SubscribedUntil = DateTime.UtcNow.AddDays(9);
        db.Users.Add(user);
        await db.SaveChangesAsync(CancellationToken.None);
        db.UsersSettings.Add(new UserSettings { Id = Guid.NewGuid(), UserId = user.Id, CurrentLanguage = Language.Georgian });
        var task = new DailyTaskDto
        {
            Available = true, Day = Today, Done = true, Next = offer, Offer = offer, Result = new DailyResult(0, 20, 1)
        };
        db.DailyTaskStates.Add(new DailyTaskState
        {
            Id = Guid.NewGuid(), UserId = user.Id, Day = DateOnly.FromDateTime(DateTime.UtcNow), DoneDay = DateOnly.FromDateTime(DateTime.UtcNow),
            TaskJson = JsonSerializer.Serialize(task, Json), LastNew = DailyNew.Lesson,
            CreatedAtUtc = DateTime.UtcNow, UpdatedAtUtc = DateTime.UtcNow
        });
        await db.SaveChangesAsync(CancellationToken.None);
        return user;
    }

    private async Task<(DailyTaskDto Task, DailyTaskState State, MiniAppUserProgress? Progress)> Load(User user)
    {
        await using var scope = _app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        var state = await db.DailyTaskStates.AsNoTracking().SingleAsync(s => s.UserId == user.Id);
        var progress = await db.MiniAppUserProgresses.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == user.Id);
        return (JsonSerializer.Deserialize<DailyTaskDto>(state.TaskJson!, Json)!, state, progress);
    }

    private async Task<HttpResponseMessage> FinishLesson(User user, int lessonId, int correct = 4, string moduleId = "intro")
    {
        using var client = _app.ClientFor(user.TelegramId);
        return await client.PostAsJsonAsync("/api/miniapp/progress/lesson-complete", new { moduleId, lessonId, correct, total = 4 });
    }

    private async Task<JsonElement> ReportOffer(User user, string outcome)
    {
        using var client = _app.ClientFor(user.TelegramId);
        var response = await client.PostAsJsonAsync("/api/miniapp/daily-task/offer", new { day = Today, outcome });
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }

    private async Task<JsonElement> Gift(User user)
    {
        using var client = _app.ClientFor(user.TelegramId);
        return await client.GetFromJsonAsync<JsonElement>("/api/miniapp/daily-gift");
    }

    private static bool SecondBoxReady(JsonElement gift) =>
        gift.GetProperty("boxes").EnumerateArray().Single(b => b.GetProperty("box").GetInt32() == 1).GetProperty("ready").GetBoolean();

    [Test]
    public async Task Opened_and_closed_the_lesson_the_step_stays_open_and_the_second_box_closed()
    {
        var user = await PlayedToday(Lesson);

        // A mini-app built before the fix reports the tap.
        var reply = await ReportOffer(user, DailyOfferOutcome.Opened);
        // Left the lesson half-way: nothing is saved by the lesson.

        reply.GetProperty("task").GetProperty("offerTaken").GetBoolean().Should().BeFalse();
        var (task, state, _) = await Load(user);
        task.OfferTaken.Should().BeFalse();
        state.LastNew.Should().Be(DailyNew.Lesson, "nothing new was done");
        SecondBoxReady(await Gift(user)).Should().BeFalse();
    }

    [Test]
    public async Task The_offered_lesson_passed_from_the_course_map_ticks_the_step_and_readies_the_second_box_once()
    {
        var user = await PlayedToday(Lesson);

        (await FinishLesson(user, 3, correct: 2)).EnsureSuccessStatusCode();
        (await Load(user)).Task.OfferTaken.Should().BeFalse("the lesson was not passed");

        (await FinishLesson(user, 3)).EnsureSuccessStatusCode();
        var (task, state, progress) = await Load(user);
        task.OfferTaken.Should().BeTrue();
        state.LastNew.Should().Be(DailyNew.Lesson);
        SecondBoxReady(await Gift(user)).Should().BeTrue();

        // The same lesson again (a double tap, a replayed request): no second "first pass", nothing changes in the task.
        var xp = progress!.Xp;
        var updated = state.UpdatedAtUtc;
        (await FinishLesson(user, 3)).EnsureSuccessStatusCode();
        var after = await Load(user);
        after.State.UpdatedAtUtc.Should().Be(updated);
        after.Progress!.Xp.Should().Be(xp + LearningConstants.XpRewards.PerfectRepeat);
    }

    [Test]
    public async Task Another_lesson_does_not_tick_the_step()
    {
        var user = await PlayedToday(Lesson);

        (await FinishLesson(user, 4)).EnsureSuccessStatusCode();

        (await Load(user)).Task.OfferTaken.Should().BeFalse();
    }

    [Test]
    public async Task New_forms_count_when_the_verb_session_is_played_to_the_end_once()
    {
        var user = await PlayedToday(Forms);
        var session = Guid.NewGuid();
        const string plan = """{"scenes":[{"type":"meet","units":6}]}""";

        async Task Save(bool finished)
        {
            await using var scope = _app.Services.CreateAsyncScope();
            var sp = scope.ServiceProvider;
            var learner = await sp.GetRequiredService<ITraleDbContext>().Users.Include(u => u.Settings).SingleAsync(u => u.Id == user.Id);
            var report = new VerbSessionReport(session, plan, 0, finished ? 6 : 2,
                [new VerbFormStep("present", 0, 1, 0, DateTime.UtcNow)], finished, ["meet"], false, 0, 0);
            (await sp.GetRequiredService<VerbLearningService>().SaveAsync(learner, Write, report, 11, DateTime.UtcNow, CancellationToken.None))
                .Should().NotBeNull();
        }

        await ReportOffer(user, DailyOfferOutcome.Opened);
        await Save(finished: false);
        (await Load(user)).Task.OfferTaken.Should().BeFalse("opened and answered a little, but left");

        await Save(finished: true);
        var (task, state, _) = await Load(user);
        task.OfferTaken.Should().BeTrue();
        state.LastNew.Should().Be(DailyNew.Forms);

        await Save(finished: true);
        (await Load(user)).State.UpdatedAtUtc.Should().Be(state.UpdatedAtUtc, "a replayed finish changes nothing");
    }
}
