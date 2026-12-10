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
/// «Рубеж A2» over HTTP against real Postgres: four parts with their own threshold, answers saved as the person goes,
/// an unfinished attempt is continued without spending a new one, a finished part is kept for seven days,
/// two attempts a day; the stand buttons do not exist outside the stand.
/// </summary>
public class CourseExamA2Tests : TestBase
{
    private const long Owner = 4_400_000_780;
    private static long _nextTelegramId = 7_600_000_000;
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
        var user = Create.User(_telegramId, "Examinee A2");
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
        var resp = await client.PostAsync("/api/miniapp/exam/a2/start", null);
        resp.StatusCode.Should().Be(HttpStatusCode.OK);
        return await Body(resp);
    }

    private static async Task<JsonElement> Save(HttpClient client, Guid attemptId, params object[] parts)
    {
        var resp = await client.PostAsJsonAsync("/api/miniapp/exam/a2/save", new { attemptId, parts });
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
    public async Task A_newcomer_without_lessons_or_payment_sees_the_rules_and_may_start()
    {
        using var client = _app.ClientFor(_telegramId);
        var state = (await Body(await client.GetAsync("/api/miniapp/exam/a2"))).GetProperty("state");

        state.GetProperty("code").GetString().Should().Be("A2");
        state.GetProperty("tasks").GetInt32().Should().Be(56);
        state.GetProperty("attemptsLeft").GetInt32().Should().Be(2);
        state.GetProperty("attemptsPerDay").GetInt32().Should().Be(2);
        state.GetProperty("mistakesAllowed").GetInt32().Should().Be(4);
        state.GetProperty("passXp").GetInt32().Should().Be(400);
        var byParts = state.GetProperty("byParts");
        byParts.GetProperty("partTasks").GetInt32().Should().Be(14);
        byParts.GetProperty("minPerPart").GetInt32().Should().Be(10);
        byParts.GetProperty("minTotal").GetInt32().Should().Be(45);
        byParts.GetProperty("keepDays").GetInt32().Should().Be(7);
        byParts.GetProperty("open").ValueKind.Should().Be(JsonValueKind.Null);
        Ids(byParts.GetProperty("parts")).Should().Equal(All);
        Ids(byParts.GetProperty("next"), null).Should().Equal(All);

        var started = await Start(client);
        var open = started.GetProperty("state").GetProperty("byParts").GetProperty("open");
        open.GetProperty("attemptId").GetGuid().Should().Be(started.GetProperty("attemptId").GetGuid());
        open.GetProperty("round").GetInt32().Should().Be(0);
        open.GetProperty("seed").GetInt32().Should().Be(CourseExamRules.Seed(_userId));
        Ids(open.GetProperty("parts")).Should().Equal(All);
        started.GetProperty("state").GetProperty("attemptsLeft").GetInt32().Should().Be(1);

        // The exam A1 keeps its own shape: nothing about parts.
        var a1 = (await Body(await client.GetAsync("/api/miniapp/exam/a1"))).GetProperty("state");
        (a1.TryGetProperty("byParts", out var none) && none.ValueKind != JsonValueKind.Null).Should().BeFalse();
    }

    [Test]
    public async Task Four_passed_parts_with_the_total_pass_the_exam_give_xp_once_and_close_the_modules()
    {
        using var client = _app.ClientFor(_telegramId);
        var attemptId = (await Start(client)).GetProperty("attemptId").GetGuid();

        var first = await Save(client, attemptId, Part("listen", 14, 2));
        first.GetProperty("finished").GetBoolean().Should().BeFalse();
        var listen = first.GetProperty("state").GetProperty("byParts").GetProperty("parts")[0];
        listen.GetProperty("best").GetInt32().Should().Be(12);
        listen.GetProperty("passed").GetBoolean().Should().BeTrue();
        listen.GetProperty("keptUntilUtc").GetDateTime().Should().BeCloseTo(DateTime.UtcNow.AddDays(7), TimeSpan.FromMinutes(1));

        await Save(client, attemptId, Part("read", 14, 3));
        await Save(client, attemptId, Part("write", 14, 3));
        var last = await Save(client, attemptId, Part("speak", 14, 3));

        last.GetProperty("finished").GetBoolean().Should().BeTrue();
        last.GetProperty("passed").GetBoolean().Should().BeTrue();
        last.GetProperty("xpEarned").GetInt32().Should().Be(400);
        last.GetProperty("progress").GetProperty("xp").GetInt32().Should().Be(400);
        last.GetProperty("progress").GetProperty("passedExams").GetProperty("A2").GetDateTime().Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));
        last.GetProperty("progress").GetProperty("completedLessons").EnumerateObject().Should().BeEmpty();
        last.GetProperty("state").GetProperty("passedAtUtc").ValueKind.Should().Be(JsonValueKind.String);
        last.GetProperty("state").GetProperty("byParts").GetProperty("total").GetInt32().Should().Be(45);
        last.GetProperty("state").GetProperty("byParts").GetProperty("open").ValueKind.Should().Be(JsonValueKind.Null);

        // The same report again changes nothing; a passed exam is not started again.
        var again = await Save(client, attemptId, Part("speak", 14, 3));
        again.GetProperty("xpEarned").GetInt32().Should().Be(0);
        again.GetProperty("passed").GetBoolean().Should().BeTrue();
        var restart = await client.PostAsync("/api/miniapp/exam/a2/start", null);
        restart.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await Body(restart)).GetProperty("error").GetString().Should().Be("already_passed");

        var events = await Events();
        events.Select(e => (e.Event, e.Target)).Should().Equal(("exam_start", "a2"), ("exam_pass", "a2"));
        events[1].Value.Should().Be(11);
    }

    [Test]
    public async Task A_weak_part_fails_the_exam_whatever_the_others_and_only_that_part_is_taken_again()
    {
        using var client = _app.ClientFor(_telegramId);
        var first = (await Start(client)).GetProperty("attemptId").GetGuid();

        // «Слушаю»: the fifth mistake ends the part on the spot — the server cuts whatever is reported after it.
        var afterListen = await Save(client, first, Part("listen", 9, 5));
        afterListen.GetProperty("finished").GetBoolean().Should().BeFalse("the other parts still go on");
        var open = afterListen.GetProperty("state").GetProperty("byParts").GetProperty("open");
        open.GetProperty("parts")[0].GetProperty("done").GetBoolean().Should().BeTrue();
        open.GetProperty("parts")[0].GetProperty("marks").GetArrayLength().Should().Be(5);

        var failed = await Save(client, first, Part("read", 14, 0), Part("write", 14, 0), Part("speak", 14, 0));
        failed.GetProperty("finished").GetBoolean().Should().BeTrue();
        failed.GetProperty("passed").GetBoolean().Should().BeFalse("42 right answers in three parts do not make up for the fourth");
        failed.GetProperty("xpEarned").GetInt32().Should().Be(0);
        var state = failed.GetProperty("state");
        state.GetProperty("last").GetProperty("failedPart").GetString().Should().Be("listen");
        state.GetProperty("attemptsLeft").GetInt32().Should().Be(1);
        Ids(state.GetProperty("byParts").GetProperty("next"), null).Should().Equal("listen");
        failed.GetProperty("progress").GetProperty("passedExams").EnumerateObject().Should().BeEmpty();

        // The second attempt of the day takes only «Слушаю» and is another set of tasks.
        var second = await Start(client);
        var retake = second.GetProperty("state").GetProperty("byParts").GetProperty("open");
        Ids(retake.GetProperty("parts")).Should().Equal("listen");
        retake.GetProperty("round").GetInt32().Should().Be(1);

        var passed = await Save(client, second.GetProperty("attemptId").GetGuid(), Part("listen", 14, 4));
        passed.GetProperty("finished").GetBoolean().Should().BeTrue();
        passed.GetProperty("passed").GetBoolean().Should().BeTrue();
        passed.GetProperty("xpEarned").GetInt32().Should().Be(400);

        var events = await Events();
        events.Select(e => (e.Event, e.Target)).Should().Equal(("exam_start", "a2"), ("exam_fail", "a2-listen"), ("exam_start", "a2"), ("exam_pass", "a2"));
        events[1].Value.Should().Be(47, "tasks answered: 5 + 14 + 14 + 14");
    }

    [Test]
    public async Task An_abandoned_attempt_is_continued_without_spending_a_new_one_and_answers_are_never_taken_back()
    {
        using var client = _app.ClientFor(_telegramId);
        var attemptId = (await Start(client)).GetProperty("attemptId").GetGuid();
        await Save(client, attemptId, Part("listen", 14, 1), Part("read", 6, 2));

        // The person comes back: the same attempt, the answers are where they were left.
        var state = (await Body(await client.GetAsync("/api/miniapp/exam/a2"))).GetProperty("state");
        state.GetProperty("attemptsLeft").GetInt32().Should().Be(1);
        var open = state.GetProperty("byParts").GetProperty("open");
        open.GetProperty("attemptId").GetGuid().Should().Be(attemptId);
        open.GetProperty("parts")[0].GetProperty("done").GetBoolean().Should().BeTrue();
        open.GetProperty("parts")[1].GetProperty("done").GetBoolean().Should().BeFalse();
        open.GetProperty("parts")[1].GetProperty("marks").EnumerateArray().Select(m => m.GetBoolean()).Should().Equal(Marks(6, 2));
        open.GetProperty("resumeUntilUtc").GetDateTime().Should().BeCloseTo(DateTime.UtcNow.AddHours(24), TimeSpan.FromMinutes(1));

        var resumed = await Start(client);
        resumed.GetProperty("attemptId").GetGuid().Should().Be(attemptId);
        resumed.GetProperty("state").GetProperty("attemptsLeft").GetInt32().Should().Be(1, "continuing is not a new attempt");

        // A shorter report (an old tab) and a report on a finished part change nothing.
        var stale = await Save(client, attemptId, Part("read", 3, 3), Part("listen", 14, 9));
        var parts = stale.GetProperty("state").GetProperty("byParts").GetProperty("open").GetProperty("parts");
        parts[1].GetProperty("marks").GetArrayLength().Should().Be(6);
        stale.GetProperty("state").GetProperty("byParts").GetProperty("parts")[0].GetProperty("best").GetInt32().Should().Be(13);

        (await Events()).Select(e => e.Event).Should().Equal("exam_start");

        // A day later the attempt can no longer be continued: a new one starts, what was finished stays.
        await using (var scope = _app.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
            var attempt = await db.CourseExamAttempts.SingleAsync(a => a.UserId == _userId);
            attempt.StartedAtUtc = attempt.StartedAtUtc.AddHours(-25);
            await db.SaveChangesAsync(CancellationToken.None);
        }

        var later = (await Body(await client.GetAsync("/api/miniapp/exam/a2"))).GetProperty("state");
        later.GetProperty("byParts").GetProperty("open").ValueKind.Should().Be(JsonValueKind.Null);
        later.GetProperty("attemptsLeft").GetInt32().Should().Be(2);
        Ids(later.GetProperty("byParts").GetProperty("next"), null).Should().Equal("read", "write", "speak");

        var fresh = await Start(client);
        fresh.GetProperty("attemptId").GetGuid().Should().NotBe(attemptId);
        Ids(fresh.GetProperty("state").GetProperty("byParts").GetProperty("open").GetProperty("parts")).Should().Equal("read", "write", "speak");
        // (the fail of the old attempt and the start of the new one are written at the same moment)
        (await Events()).Select(e => (e.Event, e.Target)).Should().BeEquivalentTo(new[] { ("exam_start", "a2"), ("exam_fail", "a2-read"), ("exam_start", "a2") });
    }

    [Test]
    public async Task A_passed_part_is_kept_for_seven_days_and_the_third_start_of_the_day_is_refused()
    {
        using var client = _app.ClientFor(_telegramId);
        var first = (await Start(client)).GetProperty("attemptId").GetGuid();
        await Save(client, first, Part("listen", 14, 0), Part("read", 14, 0), Part("write", 5, 5), Part("speak", 5, 5));

        var second = await Start(client);
        Ids(second.GetProperty("state").GetProperty("byParts").GetProperty("open").GetProperty("parts")).Should().Equal("write", "speak");
        await Save(client, second.GetProperty("attemptId").GetGuid(), Part("write", 14, 1), Part("speak", 6, 5));

        var third = await client.PostAsync("/api/miniapp/exam/a2/start", null);
        third.StatusCode.Should().Be(HttpStatusCode.Conflict);
        var refusal = await Body(third);
        refusal.GetProperty("error").GetString().Should().Be("no_attempts");
        refusal.GetProperty("state").GetProperty("nextAttemptAtUtc").GetDateTime().Should().Be(DateTime.UtcNow.Date.AddDays(1));
        Ids(refusal.GetProperty("state").GetProperty("byParts").GetProperty("next"), null).Should().Equal("speak");

        // Six days later the three passed parts are still kept; on the eighth day they are not.
        async Task Age(double days)
        {
            await using var scope = _app.Services.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
            foreach (var attempt in await db.CourseExamAttempts.Where(a => a.UserId == _userId).ToListAsync())
            {
                attempt.StartedAtUtc = attempt.StartedAtUtc.AddDays(-days);
                attempt.FinishedAtUtc = attempt.FinishedAtUtc?.AddDays(-days);
                var parts = JsonSerializer.Deserialize<List<ExamPartScore>>(attempt.PartsJson!, new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
                attempt.PartsJson = JsonSerializer.Serialize(parts.Select(p => p with { At = p.At?.AddDays(-days) }), new JsonSerializerOptions(JsonSerializerDefaults.Web));
            }

            await db.SaveChangesAsync(CancellationToken.None);
        }

        await Age(6);
        var kept = (await Body(await client.GetAsync("/api/miniapp/exam/a2"))).GetProperty("state");
        kept.GetProperty("attemptsLeft").GetInt32().Should().Be(2);
        Ids(kept.GetProperty("byParts").GetProperty("next"), null).Should().Equal("speak");

        await Age(1.01);
        var gone = (await Body(await client.GetAsync("/api/miniapp/exam/a2"))).GetProperty("state").GetProperty("byParts");
        Ids(gone.GetProperty("next"), null).Should().Equal(All);
        gone.GetProperty("total").GetInt32().Should().Be(0);
    }

    [Test]
    public async Task Someone_elses_attempt_junk_and_the_a1_way_of_reporting_are_refused()
    {
        using var client = _app.ClientFor(_telegramId);
        var attemptId = (await Start(client)).GetProperty("attemptId").GetGuid();

        (await client.PostAsJsonAsync("/api/miniapp/exam/a2/save", new { attemptId = Guid.NewGuid(), parts = new[] { Part("listen", 3, 0) } }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await client.PostAsJsonAsync("/api/miniapp/exam/a2/save", new { attemptId, parts = new[] { Part("numbers", 3, 0) } }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await client.PostAsJsonAsync("/api/miniapp/exam/a2/finish",
                new { attemptId, parts = All.Select(id => new { id, correct = 14, total = 14 }).ToArray() }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest, "A2 is not reported with a score at the end");
        // A1 has no parts to save.
        var a1 = (await Body(await client.PostAsync("/api/miniapp/exam/a1/start", null))).GetProperty("attemptId").GetGuid();
        (await client.PostAsJsonAsync("/api/miniapp/exam/a1/save", new { attemptId = a1, parts = new[] { Part("read", 3, 0) } }))
            .StatusCode.Should().Be(HttpStatusCode.BadRequest);

        using var stranger = _app.CreateClient();
        (await stranger.GetAsync("/api/miniapp/exam/a2")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await stranger.PostAsJsonAsync("/api/miniapp/exam/a2/save", new { attemptId, parts = new[] { Part("listen", 3, 0) } }))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Test]
    public async Task On_the_stand_the_buttons_pass_a_part_pass_the_exam_and_take_everything_back()
    {
        using var client = _app.ClientFor(_telegramId);
        async Task<JsonElement> Dev(string action)
        {
            var resp = await client.PostAsJsonAsync("/api/miniapp/exam/a2/dev", new { action });
            resp.StatusCode.Should().Be(HttpStatusCode.OK);
            return (await Body(resp)).GetProperty("state");
        }

        (await Body(await client.GetAsync("/api/miniapp/exam/a2"))).GetProperty("dev").GetBoolean().Should().BeTrue();

        // Without an attempt: the first part not passed becomes passed, today's attempts stay.
        var one = await Dev("pass-part");
        Ids(one.GetProperty("byParts").GetProperty("next"), null).Should().Equal("read", "write", "speak");
        one.GetProperty("attemptsLeft").GetInt32().Should().Be(2);

        // In an attempt: the current part is passed; the last one ends the attempt and passes the exam.
        await Start(client);
        await Dev("pass-part");
        await Dev("pass-part");
        var done = await Dev("pass-part");
        done.GetProperty("passedAtUtc").ValueKind.Should().Be(JsonValueKind.String);
        done.GetProperty("byParts").GetProperty("total").GetInt32().Should().Be(48);

        var reset = await Dev("reset-pass");
        reset.GetProperty("passedAtUtc").ValueKind.Should().Be(JsonValueKind.Null);
        Ids(reset.GetProperty("byParts").GetProperty("next"), null).Should().Equal(All);

        (await Dev("pass")).GetProperty("passedAtUtc").ValueKind.Should().Be(JsonValueKind.String);
        await Dev("reset-pass");
        await Start(client);
        (await Dev("reset-attempts")).GetProperty("attemptsLeft").GetInt32().Should().Be(2);

        // Stand buttons give no XP and leave no pass or fail events.
        (await Events()).Select(e => e.Event).Should().OnlyContain(e => e == "exam_start");
        (await client.PostAsJsonAsync("/api/miniapp/exam/a2/dev", new { action = "win" })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await client.PostAsJsonAsync("/api/miniapp/exam/a1/dev", new { action = "pass-part" })).StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Test]
    public async Task Outside_the_stand_the_server_refuses_every_stand_button()
    {
        await using var production = _app.WithWebHostBuilder(builder => builder.UseEnvironment("Production"));
        using var client = production.CreateClient();
        using var signed = _app.ClientFor(_telegramId);
        client.DefaultRequestHeaders.Add("X-Telegram-Init-Data", signed.DefaultRequestHeaders.GetValues("X-Telegram-Init-Data").Single());

        var state = await Body(await client.GetAsync("/api/miniapp/exam/a2"));
        state.GetProperty("dev").GetBoolean().Should().BeFalse();

        foreach (var code in new[] { "a1", "a2" })
        {
            foreach (var action in new[] { "reset-attempts", "pass-part", "pass", "reset-pass" })
            {
                var resp = await client.PostAsJsonAsync($"/api/miniapp/exam/{code}/dev", new { action });
                resp.StatusCode.Should().Be(HttpStatusCode.NotFound, $"{code}: {action}");
            }
        }

        var after = (await Body(await client.GetAsync("/api/miniapp/exam/a2"))).GetProperty("state");
        after.GetProperty("passedAtUtc").ValueKind.Should().Be(JsonValueKind.Null);
        Ids(after.GetProperty("byParts").GetProperty("next"), null).Should().Equal(All);
    }
}
