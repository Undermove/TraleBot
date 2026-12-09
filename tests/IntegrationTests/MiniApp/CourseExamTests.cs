using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Application.Common;
using Application.Exams;
using FluentAssertions;
using IntegrationTests.DSL;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace IntegrationTests.MiniApp;

/// <summary>
/// «Рубеж A1» over HTTP against real Postgres (the migration applies): the day's limit of attempts is the
/// server's, a pass is stored apart from lessons and gives XP once, every start, fail and pass leaves an app event.
/// </summary>
public class CourseExamTests : TestBase
{
    private const long Owner = 4_400_000_779;
    private static long _nextTelegramId = 7_500_000_000;

    private TraleTestApplication _app = null!;
    private long _telegramId;
    private Guid _userId;

    [OneTimeSetUp]
    public void StartSignedApp() => _app = _testServer.WithSignedLogin(Owner);

    [OneTimeTearDown]
    public async Task StopSignedApp() => await _app.DisposeAsync();

    [SetUp]
    public async Task CreatePerson()
    {
        _telegramId = Interlocked.Increment(ref _nextTelegramId);
        await using var scope = _app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        var user = Create.User(_telegramId, "Examinee");
        db.Users.Add(user);
        await db.SaveChangesAsync(CancellationToken.None);
        _userId = user.Id;
    }

    private static object Parts(params (int correct, int total)[] scores) =>
        CourseExamRules.Parts.Select((id, i) => new { id, correct = scores[i].correct, total = scores[i].total }).ToArray();

    private static readonly (int, int)[] Clean = [(6, 6), (7, 7), (6, 6), (6, 6), (5, 5)];
    private static readonly (int, int)[] FiveMistakes = [(4, 6), (5, 7), (2, 3), (0, 0), (0, 0)];

    private static async Task<JsonElement> Body(HttpResponseMessage resp) =>
        JsonDocument.Parse(await resp.Content.ReadAsStringAsync()).RootElement;

    private static async Task<Guid> Start(HttpClient client)
    {
        var resp = await client.PostAsync("/api/miniapp/exam/a1/start", null);
        resp.StatusCode.Should().Be(HttpStatusCode.OK);
        return (await Body(resp)).GetProperty("attemptId").GetGuid();
    }

    [Test]
    public async Task A_newcomer_without_lessons_or_payment_may_start_and_sees_two_attempts()
    {
        using var client = _app.ClientFor(_telegramId);
        var state = (await Body(await client.GetAsync("/api/miniapp/exam/a1"))).GetProperty("state");

        state.GetProperty("attemptsLeft").GetInt32().Should().Be(2);
        state.GetProperty("mistakesAllowed").GetInt32().Should().Be(4);
        state.GetProperty("tasks").GetInt32().Should().Be(30);
        state.GetProperty("passedAtUtc").ValueKind.Should().Be(JsonValueKind.Null);

        await Start(client);
        (await Body(await client.GetAsync("/api/miniapp/exam/a1"))).GetProperty("state").GetProperty("attemptsLeft").GetInt32().Should().Be(1);
    }

    [Test]
    public async Task A_pass_is_dated_gives_xp_once_and_writes_no_lessons()
    {
        using var client = _app.ClientFor(_telegramId);
        var attemptId = await Start(client);

        var resp = await client.PostAsJsonAsync("/api/miniapp/exam/a1/finish", new { attemptId, parts = Parts(Clean) });
        resp.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await Body(resp);
        body.GetProperty("passed").GetBoolean().Should().BeTrue();
        body.GetProperty("xpEarned").GetInt32().Should().Be(CourseExamRules.PassXp);
        body.GetProperty("progress").GetProperty("xp").GetInt32().Should().Be(CourseExamRules.PassXp);
        body.GetProperty("progress").GetProperty("passedExams").GetProperty("A1").GetDateTime().Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));
        body.GetProperty("progress").GetProperty("completedLessons").EnumerateObject().Should().BeEmpty();
        body.GetProperty("state").GetProperty("passedAtUtc").ValueKind.Should().Be(JsonValueKind.String);

        // The same report again changes nothing.
        var again = await Body(await client.PostAsJsonAsync("/api/miniapp/exam/a1/finish", new { attemptId, parts = Parts(Clean) }));
        again.GetProperty("xpEarned").GetInt32().Should().Be(0);
        again.GetProperty("progress").GetProperty("xp").GetInt32().Should().Be(CourseExamRules.PassXp);

        // The progress every screen gets carries the pass; a passed exam is not started again.
        var lesson = await Body(await client.PostAsJsonAsync("/api/miniapp/progress/lesson-complete",
            new { moduleId = "alphabet-progressive", lessonId = 1, correct = 3, total = 3 }));
        lesson.GetProperty("progress").GetProperty("passedExams").GetProperty("A1").ValueKind.Should().Be(JsonValueKind.String);
        var restart = await client.PostAsync("/api/miniapp/exam/a1/start", null);
        restart.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await Body(restart)).GetProperty("error").GetString().Should().Be("already_passed");

        await using var scope = _app.Services.CreateAsyncScope();
        var events = await scope.ServiceProvider.GetRequiredService<ITraleDbContext>().AppEvents.AsNoTracking()
            .Where(e => e.UserId == _userId).OrderBy(e => e.CreatedAtUtc).Select(e => new { e.Event, e.Target, e.Value }).ToListAsync();
        events.Select(e => (e.Event, e.Target)).Should().Equal(("exam_start", "a1"), ("exam_pass", "a1"));
        events[1].Value.Should().Be(0);
    }

    [Test]
    public async Task The_fifth_mistake_fails_the_attempt_and_the_third_start_of_the_day_is_refused()
    {
        using var client = _app.ClientFor(_telegramId);

        var first = await Start(client);
        var failed = await Body(await client.PostAsJsonAsync("/api/miniapp/exam/a1/finish", new { attemptId = first, parts = Parts(FiveMistakes) }));
        failed.GetProperty("passed").GetBoolean().Should().BeFalse();
        failed.GetProperty("xpEarned").GetInt32().Should().Be(0);
        failed.GetProperty("state").GetProperty("attemptsLeft").GetInt32().Should().Be(1);
        failed.GetProperty("state").GetProperty("last").GetProperty("failedPart").GetString().Should().Be("numbers");
        failed.GetProperty("progress").TryGetProperty("passedExams", out var passed).Should().BeTrue();
        passed.EnumerateObject().Should().BeEmpty();

        // The second attempt is started and abandoned: it still counts.
        await Start(client);

        var third = await client.PostAsync("/api/miniapp/exam/a1/start", null);
        third.StatusCode.Should().Be(HttpStatusCode.Conflict);
        var refusal = await Body(third);
        refusal.GetProperty("error").GetString().Should().Be("no_attempts");
        refusal.GetProperty("state").GetProperty("attemptsLeft").GetInt32().Should().Be(0);
        refusal.GetProperty("state").GetProperty("nextAttemptAtUtc").GetDateTime().Should().Be(DateTime.UtcNow.Date.AddDays(1));
        refusal.GetProperty("state").GetProperty("last").GetProperty("parts").GetArrayLength().Should().Be(5);

        await using var scope = _app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        var events = await db.AppEvents.AsNoTracking().Where(e => e.UserId == _userId).OrderBy(e => e.CreatedAtUtc)
            .Select(e => new { e.Event, e.Target, e.Value }).ToListAsync();
        events.Select(e => (e.Event, e.Target)).Should().Equal(("exam_start", "a1"), ("exam_fail", "a1-numbers"), ("exam_start", "a1"));
        events[1].Value.Should().Be(16);

        // Yesterday's attempts do not count against today.
        foreach (var attempt in await db.CourseExamAttempts.Where(a => a.UserId == _userId).ToListAsync())
        {
            attempt.StartedAtUtc = attempt.StartedAtUtc.AddDays(-1);
        }
        await db.SaveChangesAsync(CancellationToken.None);
        (await client.PostAsync("/api/miniapp/exam/a1/start", null)).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Test]
    public async Task Someone_elses_attempt_junk_and_unknown_exams_are_refused()
    {
        using var client = _app.ClientFor(_telegramId);
        var attemptId = await Start(client);

        (await client.PostAsJsonAsync("/api/miniapp/exam/a1/finish", new { attemptId = Guid.NewGuid(), parts = Parts(Clean) }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await client.PostAsJsonAsync("/api/miniapp/exam/a1/finish", new { attemptId, parts = Parts((9, 6), (7, 7), (6, 6), (6, 6), (5, 5)) }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await client.GetAsync("/api/miniapp/exam/b2")).StatusCode.Should().Be(HttpStatusCode.NotFound);

        using var stranger = _app.CreateClient();
        (await stranger.GetAsync("/api/miniapp/exam/a1")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await stranger.PostAsync("/api/miniapp/exam/a1/start", null)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }
}
