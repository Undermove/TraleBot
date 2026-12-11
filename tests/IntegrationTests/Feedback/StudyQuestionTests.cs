using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Application.Common;
using Domain.Entities;
using FluentAssertions;
using IntegrationTests.DSL;
using IntegrationTests.Extensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Persistence;
using User = Domain.Entities.User;

namespace IntegrationTests.Feedback;

/// <summary>
/// «Что мешает заниматься чаще?» on the lesson result screen, over HTTP against real Postgres: asked once per
/// person ever, only of someone who has done lessons and studied on 2+ different days of the last 14; «Не сейчас»
/// is an answer too, and the question is not shown again.
/// </summary>
public class StudyQuestionTests : TestBase
{
    private const long Owner = 4_200_000_001;
    private static long _nextTelegramId = 7_100_000_000;

    private TraleTestApplication _app = null!;

    [OneTimeSetUp]
    public void StartSignedApp() => _app = _testServer.WithSignedLogin(Owner);

    [OneTimeTearDown]
    public async Task StopSignedApp() => await _app.DisposeAsync();

    [SetUp]
    public async Task CleanDatabase() =>
        await InScope(sp => sp.GetRequiredService<TraleDbContext>().Database
            .ExecuteSqlRawAsync("""TRUNCATE "Users" CASCADE"""));

    private async Task<T> InScope<T>(Func<IServiceProvider, Task<T>> action)
    {
        await using var scope = _app.Services.CreateAsyncScope();
        return await action(scope.ServiceProvider);
    }

    /// <summary>A learner who studied on the given days back from today (0 — today).</summary>
    private Task<User> Learner(int[] studiedDaysAgo, string completedLessons = """{"intro":[1,2]}""", long? telegramId = null) => InScope(async sp =>
    {
        var db = sp.GetRequiredService<ITraleDbContext>();
        var user = Create.User(telegramId ?? Interlocked.Increment(ref _nextTelegramId), "User");
        user.RegisteredAtUtc = DateTime.UtcNow.AddDays(-60);
        db.Users.Add(user);
        await db.SaveChangesAsync(CancellationToken.None);
        db.UsersSettings.Add(new UserSettings { Id = Guid.NewGuid(), UserId = user.Id, CurrentLanguage = Language.Georgian });
        var days = studiedDaysAgo.OrderByDescending(d => d)
            .Select(d => DateTime.UtcNow.AddDays(-d).ToString("yyyy-MM-ddTHH:mm:ssZ"));
        db.MiniAppUserProgresses.Add(new MiniAppUserProgress
        {
            Id = Guid.NewGuid(), UserId = user.Id, CompletedLessonsJson = completedLessons,
            ActivityDaysJson = JsonSerializer.Serialize(days),
            LastPlayedAtUtc = studiedDaysAgo.Length == 0 ? null : DateTime.UtcNow.AddDays(-studiedDaysAgo.Min()),
            CreatedAtUtc = DateTime.UtcNow.AddDays(-60), UpdatedAtUtc = DateTime.UtcNow
        });
        await db.SaveChangesAsync(CancellationToken.None);
        return user;
    });

    private Task<List<UserFeedback>> Rows(User user) => InScope(sp =>
        sp.GetRequiredService<ITraleDbContext>().UserFeedback.AsNoTracking()
            .Where(f => f.UserId == user.Id).ToListAsync());

    private async Task<(HttpStatusCode Code, JsonElement Body)> Call(long telegramId, string path, object? body = null)
    {
        using var client = _app.ClientFor(telegramId);
        using var request = new HttpRequestMessage(HttpMethod.Post, path);
        if (body != null) request.Content = JsonContent.Create(body);
        var response = await client.SendAsync(request);
        var text = await response.Content.ReadAsStringAsync();
        return (response.StatusCode, text.Length == 0 ? default : JsonSerializer.Deserialize<JsonElement>(text));
    }

    /// <summary>The result screen opened; the id of the question to show, or null.</summary>
    private async Task<Guid?> OpenResult(User user)
    {
        var (code, body) = await Call(user.TelegramId, "/api/miniapp/feedback/study-question");
        code.Should().Be(HttpStatusCode.OK);
        var show = body.GetProperty("show").GetBoolean();
        return show ? body.GetProperty("id").GetGuid() : null;
    }

    private async Task<HttpStatusCode> Answer(User user, Guid? id, string? option, string? text = null) =>
        (await Call(user.TelegramId, "/api/miniapp/feedback/study-answer", new { id, option, text })).Code;

    [Test]
    public async Task Someone_who_studied_on_two_days_of_the_last_two_weeks_is_asked()
    {
        var person = await Learner([0, 5]);

        var id = await OpenResult(person);

        id.Should().NotBeNull();
        var row = (await Rows(person)).Single();
        row.Kind.Should().Be(UserFeedbackKind.StudyFrequency);
        row.Option.Should().BeNull("shown, not answered yet");
    }

    [Test]
    public async Task One_day_of_study_or_old_days_or_no_lessons_are_not_enough()
    {
        var oneDay = await Learner([0]);
        var oldDays = await Learner([0, 14, 20]);
        var noLessons = await Learner([0, 3], completedLessons: "{}");
        var nothing = await Learner([]);

        (await OpenResult(oneDay)).Should().BeNull();
        (await OpenResult(oldDays)).Should().BeNull("the 14-day window is today and the 13 days before it");
        (await OpenResult(noLessons)).Should().BeNull();
        (await OpenResult(nothing)).Should().BeNull();
        foreach (var u in new[] { oneDay, oldDays, noLessons, nothing }) (await Rows(u)).Should().BeEmpty();
    }

    [Test]
    public async Task The_question_is_shown_once_answered_or_not()
    {
        var closed = await Learner([0, 1]);
        var answered = await Learner([0, 2]);

        (await OpenResult(closed)).Should().NotBeNull();
        (await OpenResult(closed)).Should().BeNull("a question closed without an answer counts as asked");

        var id = await OpenResult(answered);
        (await Answer(answered, id, "freq_forget")).Should().Be(HttpStatusCode.OK);
        (await OpenResult(answered)).Should().BeNull();
        (await Rows(answered)).Should().ContainSingle().Which.Option.Should().Be("freq_forget");
    }

    [Test]
    public async Task Many_result_screens_at_once_show_the_question_once()
    {
        var person = await Learner([0, 4]);

        var shown = await Task.WhenAll(Enumerable.Range(0, 10).Select(_ => OpenResult(person)));

        shown.Count(id => id != null).Should().Be(1);
        (await Rows(person)).Should().ContainSingle();
    }

    [Test]
    public async Task Not_now_is_recorded_as_skipped()
    {
        var person = await Learner([0, 3]);

        var id = await OpenResult(person);
        (await Answer(person, id, "freq_skip")).Should().Be(HttpStatusCode.OK);

        var row = (await Rows(person)).Single();
        row.Option.Should().Be("freq_skip");
        row.Text.Should().BeNull();
        (await OpenResult(person)).Should().BeNull();
    }

    [Test]
    public async Task Own_words_are_kept_only_with_other()
    {
        var other = await Learner([0, 3]);
        var time = await Learner([0, 3]);

        (await Answer(other, await OpenResult(other), "freq_other", "  Работа по сменам  ")).Should().Be(HttpStatusCode.OK);
        (await Answer(time, await OpenResult(time), "freq_time", "лишний текст")).Should().Be(HttpStatusCode.OK);

        (await Rows(other)).Single().Text.Should().Be("Работа по сменам");
        (await Rows(time)).Single().Text.Should().BeNull();
    }

    [Test]
    public async Task An_unknown_option_or_someone_elses_question_is_refused()
    {
        var person = await Learner([0, 3]);
        var stranger = await Learner([0, 3]);
        var id = await OpenResult(person);

        (await Answer(person, id, "expensive")).Should().Be(HttpStatusCode.BadRequest);
        (await Answer(stranger, id, "freq_time")).Should().Be(HttpStatusCode.NotFound);
        (await Rows(person)).Single().Option.Should().BeNull();
    }

    [Test]
    public async Task The_owner_is_asked_like_anyone_else()
    {
        var owner = await Learner([0, 1], telegramId: Owner);

        (await OpenResult(owner)).Should().NotBeNull();
    }
}
