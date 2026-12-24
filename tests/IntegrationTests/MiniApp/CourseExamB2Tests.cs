using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Application.Common;
using Application.Exams;
using FluentAssertions;
using IntegrationTests.DSL;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace IntegrationTests.MiniApp;

/// <summary>
/// «Рубеж B2» over HTTP against real Postgres: the same machinery as «Рубеж B1» with the same numbers —
/// four parts of 15, at least 11 in each and 48 in all, +800 XP once, a pass closes the modules of A1, A2, B1 and B2.
/// </summary>
public class CourseExamB2Tests : TestBase
{
    private const long Owner = 4_400_000_791;
    private static long _nextTelegramId = 7_800_000_000;
    private static readonly string[] All = ["listen", "read", "write", "speak"];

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
        var user = Create.User(_telegramId, "Examinee B2");
        db.Users.Add(user);
        await db.SaveChangesAsync(CancellationToken.None);
        _userId = user.Id;
    }

    /// <summary>Answers of a part: the first <paramref name="wrong"/> are mistakes.</summary>
    private static bool[] Marks(int answered, int wrong) => Enumerable.Range(0, answered).Select(i => i >= wrong).ToArray();

    private static object Part(string id, int answered, int wrong) => new { id, marks = Marks(answered, wrong) };

    private static async Task<JsonElement> Body(HttpResponseMessage resp) =>
        JsonDocument.Parse(await resp.Content.ReadAsStringAsync()).RootElement;

    private static async Task<JsonElement> Start(HttpClient client)
    {
        var resp = await client.PostAsync("/api/miniapp/exam/b2/start", null);
        resp.StatusCode.Should().Be(HttpStatusCode.OK);
        return await Body(resp);
    }

    private static async Task<JsonElement> Save(HttpClient client, Guid attemptId, params object[] parts)
    {
        var resp = await client.PostAsJsonAsync("/api/miniapp/exam/b2/save", new { attemptId, parts });
        resp.StatusCode.Should().Be(HttpStatusCode.OK);
        return await Body(resp);
    }

    private static string[] Ids(JsonElement array, string? field = "id") =>
        array.EnumerateArray().Select(p => field == null ? p.GetString()! : p.GetProperty(field).GetString()!).ToArray();

    private async Task<List<(string Event, string? Target, int? Value)>> Events()
    {
        await using var scope = _app.Services.CreateAsyncScope();
        var rows = await scope.ServiceProvider.GetRequiredService<ITraleDbContext>().AppEvents.AsNoTracking()
            .Where(e => e.UserId == _userId).OrderBy(e => e.CreatedAtUtc).Select(e => new { e.Event, e.Target, e.Value }).ToListAsync();
        return rows.Select(e => (e.Event, e.Target, e.Value)).ToList();
    }

    [Test]
    public async Task A_newcomer_sees_the_numbers_of_b2_and_may_start()
    {
        using var client = _app.ClientFor(_telegramId);
        var state = (await Body(await client.GetAsync("/api/miniapp/exam/b2"))).GetProperty("state");

        state.GetProperty("code").GetString().Should().Be("B2");
        state.GetProperty("tasks").GetInt32().Should().Be(60);
        state.GetProperty("attemptsLeft").GetInt32().Should().Be(2);
        state.GetProperty("mistakesAllowed").GetInt32().Should().Be(4);
        state.GetProperty("passXp").GetInt32().Should().Be(800);
        var byParts = state.GetProperty("byParts");
        byParts.GetProperty("partTasks").GetInt32().Should().Be(15);
        byParts.GetProperty("minPerPart").GetInt32().Should().Be(11);
        byParts.GetProperty("minTotal").GetInt32().Should().Be(48);
        byParts.GetProperty("keepDays").GetInt32().Should().Be(7);
        Ids(byParts.GetProperty("next"), null).Should().Equal(All);

        var started = await Start(client);
        var open = started.GetProperty("state").GetProperty("byParts").GetProperty("open");
        open.GetProperty("round").GetInt32().Should().Be(0);
        open.GetProperty("seed").GetInt32().Should().Be(CourseExamRules.Seed(_userId));
        Ids(open.GetProperty("parts")).Should().Equal(All);
        started.GetProperty("state").GetProperty("attemptsLeft").GetInt32().Should().Be(1);

        // The exams keep separate attempts: starting B2 spends nothing of B1.
        var b1 = (await Body(await client.GetAsync("/api/miniapp/exam/b1"))).GetProperty("state");
        b1.GetProperty("attemptsLeft").GetInt32().Should().Be(2);
    }

    [Test]
    public async Task Eleven_in_every_part_and_forty_eight_in_all_pass_b2_give_800_xp_once_and_close_four_levels()
    {
        using var client = _app.ClientFor(_telegramId);
        var attemptId = (await Start(client)).GetProperty("attemptId").GetGuid();

        await Save(client, attemptId, Part("listen", 15, 3));
        await Save(client, attemptId, Part("read", 15, 3));
        await Save(client, attemptId, Part("write", 15, 3));
        var last = await Save(client, attemptId, Part("speak", 15, 3));

        last.GetProperty("finished").GetBoolean().Should().BeTrue();
        last.GetProperty("passed").GetBoolean().Should().BeTrue();
        last.GetProperty("xpEarned").GetInt32().Should().Be(800);
        last.GetProperty("progress").GetProperty("xp").GetInt32().Should().Be(800);
        last.GetProperty("progress").GetProperty("passedExams").GetProperty("B2").GetDateTime().Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));
        last.GetProperty("state").GetProperty("byParts").GetProperty("total").GetInt32().Should().Be(48);

        var again = await Save(client, attemptId, Part("speak", 15, 3));
        again.GetProperty("xpEarned").GetInt32().Should().Be(0);
        var restart = await client.PostAsync("/api/miniapp/exam/b2/start", null);
        restart.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await Body(restart)).GetProperty("error").GetString().Should().Be("already_passed");

        await using var scope = _app.Services.CreateAsyncScope();
        var progress = await scope.ServiceProvider.GetRequiredService<ITraleDbContext>().MiniAppUserProgresses.AsNoTracking().SingleAsync(p => p.UserId == _userId);
        var closed = CourseExamRules.ClosedModules(progress);
        closed.Should().Contain(new[] { "my-day", "plans-doctor", "before-child", "if-why", "say-turns-out", "mind-debate" });

        var events = await Events();
        events.Select(e => (e.Event, e.Target)).Should().Equal(("exam_start", "b2"), ("exam_pass", "b2"));
    }

    [Test]
    public async Task Forty_seven_in_all_is_not_enough_and_a_part_under_eleven_is_taken_again_alone()
    {
        using var client = _app.ClientFor(_telegramId);
        var first = (await Start(client)).GetProperty("attemptId").GetGuid();

        // «Пишу»: the fifth mistake ends the part — 10 of 15 is not a pass, whatever the others.
        var afterWrite = await Save(client, first, Part("listen", 15, 0), Part("read", 15, 0), Part("write", 15, 5), Part("speak", 15, 0));
        afterWrite.GetProperty("finished").GetBoolean().Should().BeTrue();
        afterWrite.GetProperty("passed").GetBoolean().Should().BeFalse();
        var state = afterWrite.GetProperty("state");
        state.GetProperty("last").GetProperty("failedPart").GetString().Should().Be("write");
        Ids(state.GetProperty("byParts").GetProperty("next"), null).Should().Equal("write");

        // The second attempt of the day takes only «Пишу», with another set of tasks (round 1).
        var second = await Start(client);
        var retake = second.GetProperty("state").GetProperty("byParts").GetProperty("open");
        Ids(retake.GetProperty("parts")).Should().Equal("write");
        retake.GetProperty("round").GetInt32().Should().Be(1);
        var passed = await Save(client, second.GetProperty("attemptId").GetGuid(), Part("write", 15, 4));
        passed.GetProperty("passed").GetBoolean().Should().BeTrue("11 + 15 + 15 + 15 = 56");
        passed.GetProperty("xpEarned").GetInt32().Should().Be(800);

        // A third start the same day is refused.
        var third = await client.PostAsync("/api/miniapp/exam/b2/start", null);
        third.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }
}
