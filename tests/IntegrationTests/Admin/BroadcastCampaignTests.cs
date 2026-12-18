using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Application.Admin;
using Application.Common;
using Domain.Entities;
using FluentAssertions;
using IntegrationTests.DSL;
using IntegrationTests.Fakes;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using Npgsql;
using Persistence;
using Telegram.Bot;
using Telegram.Bot.Requests;
using Telegram.Bot.Types.ReplyMarkups;

namespace IntegrationTests.Admin;

/// <summary>
/// The owner's campaign broadcast against real Postgres, through the admin HTTP endpoints: three
/// audiences, a random test sample first and the rest later without anyone getting the message
/// twice, sending in parts, a web-app button with a given address, a record per recipient — and
/// the fact that nothing is ever sent without the explicit "send" call.
/// </summary>
public class BroadcastCampaignTests : TestBase
{
    private const long Owner = 4_000_000_001;
    private TraleTestApplication _app = null!;
    private TelegramClientFake _telegram = null!;

    [OneTimeSetUp]
    public void StartSignedApp()
    {
        _app = _testServer.WithSignedLogin(Owner);
        _telegram = (TelegramClientFake)_app.Services.GetRequiredService<ITelegramBotClient>();
    }

    [OneTimeTearDown]
    public async Task StopSignedApp() => await _app.DisposeAsync();

    [SetUp]
    public async Task CleanDatabase()
    {
        await using var scope = _app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<TraleDbContext>();
        await db.Database.ExecuteSqlRawAsync("""TRUNCATE "BroadcastCampaigns", "Referrals", "Users" CASCADE""");
        await AddUsers(1, 5, u => u.TelegramId = Owner);
    }

    private async Task<T> InScope<T>(Func<IServiceProvider, Task<T>> action)
    {
        await using var scope = _app.Services.CreateAsyncScope();
        return await action(scope.ServiceProvider);
    }

    private static long _nextTelegramId = 5_000_000_000;

    private Task<List<User>> AddUsers(int count, int registeredDaysAgo, Action<User>? configure = null) => InScope(async sp =>
    {
        var db = sp.GetRequiredService<ITraleDbContext>();
        var users = new List<User>();
        for (var i = 0; i < count; i++)
        {
            var user = Create.User(Interlocked.Increment(ref _nextTelegramId), "User");
            user.RegisteredAtUtc = DateTime.UtcNow.AddDays(-registeredDaysAgo);
            configure?.Invoke(user);
            db.Users.Add(user);
            users.Add(user);
        }
        await db.SaveChangesAsync(CancellationToken.None);
        foreach (var user in users)
        {
            db.UsersSettings.Add(new UserSettings { Id = Guid.NewGuid(), UserId = user.Id, CurrentLanguage = Language.Georgian });
        }
        await db.SaveChangesAsync(CancellationToken.None);
        return users;
    });

    private Task<List<User>> AccessEnded(int count) => AddUsers(count, registeredDaysAgo: 200);

    private async Task<(HttpStatusCode Code, JsonElement Body)> Call(HttpMethod method, string path, object? body = null, long as_ = Owner)
    {
        using var client = _app.ClientFor(as_);
        using var request = new HttpRequestMessage(method, $"/api/admin/{path}");
        if (body != null) request.Content = JsonContent.Create(body);
        var response = await client.SendAsync(request);
        var text = await response.Content.ReadAsStringAsync();
        return (response.StatusCode, text.Length == 0 ? default : JsonSerializer.Deserialize<JsonElement>(text));
    }

    private async Task<JsonElement> Prepare(string key, string audience, int? sampleSize, bool dryRun = false,
        string message = "Позови друга — получи неделю", string? buttonText = "Открыть", string? buttonQuery = "")
    {
        var (code, body) = await Call(HttpMethod.Post, "campaigns/prepare",
            new { key, audience, message, buttonText, buttonQuery, sampleSize, dryRun });
        code.Should().Be(HttpStatusCode.OK, body.ValueKind == JsonValueKind.Undefined ? "" : body.GetRawText());
        return body;
    }

    private async Task<JsonElement> Send(string key, int limit = 100)
    {
        var (code, body) = await Call(HttpMethod.Post, $"campaigns/{key}/send", new { limit });
        code.Should().Be(HttpStatusCode.OK);
        return body;
    }

    private async Task<JsonElement> Status(string key) => (await Call(HttpMethod.Get, $"campaigns/{key}")).Body;

    /// <summary>Messages the bot sent since the given mark, by recipient.</summary>
    private List<SendMessageRequest> SentSince(int mark) =>
        _telegram.Requests.Skip(mark).OfType<SendMessageRequest>().ToList();

    private Task<List<BroadcastDelivery>> Deliveries(string key) => InScope(sp =>
    {
        var db = sp.GetRequiredService<ITraleDbContext>();
        return db.BroadcastDeliveries.AsNoTracking()
            .Where(d => db.BroadcastCampaigns.Any(c => c.Id == d.CampaignId && c.Key == key))
            .ToListAsync();
    });

    [Test]
    public async Task Audiences_are_split_the_way_the_paywall_sees_people()
    {
        await AccessEnded(6);
        await AddUsers(1, 200, u => u.BonusAccessUntilUtc = DateTime.UtcNow.AddDays(3)); // bonus week running → on trial
        await AddUsers(3, 10);                                                           // owner is on trial too → 5
        await AddUsers(1, 45, u => u.TrialBonusDays = 30);                               // friend with 60 days
        await AddUsers(2, 100, u => { u.IsPro = true; u.SubscriptionPlan = SubscriptionPlan.Month; u.SubscribedUntil = DateTime.UtcNow.AddDays(9); });
        await AddUsers(1, 100, u => { u.IsPro = true; u.SubscriptionPlan = SubscriptionPlan.Lifetime; });
        await AddUsers(1, 100, u => { u.IsPro = true; u.SubscriptionPlan = SubscriptionPlan.Month; u.SubscribedUntil = DateTime.UtcNow.AddDays(-9); });
        await AddUsers(4, 200, u => u.IsActive = false);             // blocked the bot — unreachable
        await AddUsers(2, 200, u => u.NotificationsEnabled = false); // asked not to be written to

        var (code, counts) = await Call(HttpMethod.Get, "campaigns/audiences");

        code.Should().Be(HttpStatusCode.OK);
        counts.GetProperty("accessEnded").GetInt32().Should().Be(6);
        counts.GetProperty("onTrial").GetInt32().Should().Be(6);
        counts.GetProperty("paying").GetInt32().Should().Be(3);
        counts.GetProperty("proLapsed").GetInt32().Should().Be(1);
        counts.GetProperty("owner").GetInt32().Should().Be(1);
    }

    [Test]
    public async Task Dry_run_counts_and_touches_nothing()
    {
        await AccessEnded(12);
        var mark = _telegram.Requests.Count;

        var result = await Prepare("dry-run", "accessEnded", sampleSize: 5, dryRun: true);

        result.GetProperty("dryRun").GetBoolean().Should().BeTrue();
        result.GetProperty("audienceTotal").GetInt32().Should().Be(12);
        result.GetProperty("picked").GetInt32().Should().Be(5);
        result.GetProperty("leftForLater").GetInt32().Should().Be(7);
        (await Call(HttpMethod.Get, "campaigns/dry-run")).Code.Should().Be(HttpStatusCode.NotFound);
        SentSince(mark).Should().BeEmpty();
    }

    [Test]
    public async Task Dry_run_is_the_default_when_the_flag_is_omitted()
    {
        await AccessEnded(3);

        var (code, body) = await Call(HttpMethod.Post, "campaigns/prepare",
            new { key = "no-flag", audience = "accessEnded", message = "текст" });

        code.Should().Be(HttpStatusCode.OK);
        body.GetProperty("dryRun").GetBoolean().Should().BeTrue();
        (await Deliveries("no-flag")).Should().BeEmpty();
    }

    [Test]
    public async Task Picking_recipients_sends_nothing_until_send_is_called()
    {
        await AccessEnded(8);
        var mark = _telegram.Requests.Count;

        await Prepare("picked-only", "accessEnded", sampleSize: null);

        (await Deliveries("picked-only")).Should().HaveCount(8).And.OnlyContain(d => d.Status == BroadcastDeliveryStatus.Pending);
        SentSince(mark).Should().BeEmpty();
    }

    [Test]
    public async Task Sample_first_then_the_rest_and_nobody_gets_it_twice()
    {
        var people = await AccessEnded(30);
        await AddUsers(5, 3); // on trial — not in this audience
        var mark = _telegram.Requests.Count;

        var sample = await Prepare("ref-test", "accessEnded", sampleSize: 10);
        sample.GetProperty("picked").GetInt32().Should().Be(10);
        sample.GetProperty("leftForLater").GetInt32().Should().Be(20);
        (await Send("ref-test")).GetProperty("sent").GetInt32().Should().Be(10);
        var sampleIds = SentSince(mark).Select(m => m.ChatId.Identifier!.Value).ToList();
        sampleIds.Should().HaveCount(10).And.OnlyHaveUniqueItems();

        var rest = await Prepare("ref-test", "accessEnded", sampleSize: null);
        rest.GetProperty("alreadyInCampaign").GetInt32().Should().Be(10);
        rest.GetProperty("picked").GetInt32().Should().Be(20);
        (await Send("ref-test")).GetProperty("sent").GetInt32().Should().Be(20);

        var everyone = SentSince(mark).Select(m => m.ChatId.Identifier!.Value).ToList();
        everyone.Should().BeEquivalentTo(people.Select(p => p.TelegramId), "each person in the audience got exactly one message");

        // Repeating either step changes nothing.
        (await Prepare("ref-test", "accessEnded", sampleSize: null)).GetProperty("picked").GetInt32().Should().Be(0);
        (await Prepare("ref-test", "accessEnded", sampleSize: 10)).GetProperty("picked").GetInt32().Should().Be(0);
        (await Send("ref-test")).GetProperty("sent").GetInt32().Should().Be(0);
        SentSince(mark).Should().HaveCount(30);

        var status = await Status("ref-test");
        status.GetProperty("total").GetInt32().Should().Be(30);
        status.GetProperty("sample").GetInt32().Should().Be(10);
        status.GetProperty("sent").GetInt32().Should().Be(30);
        status.GetProperty("pending").GetInt32().Should().Be(0);
        var rows = await Deliveries("ref-test");
        rows.Where(r => r.IsSample).Select(r => r.TelegramId).Should().BeEquivalentTo(sampleIds);
        rows.Should().OnlyContain(r => r.SentAtUtc != null);
    }

    [Test]
    public async Task The_sample_is_random_not_the_first_rows()
    {
        var people = await AccessEnded(40);
        var picks = new HashSet<string>();
        for (var i = 0; i < 4; i++)
        {
            await Prepare($"random-{i}", "accessEnded", sampleSize: 5);
            picks.Add(string.Join(',', (await Deliveries($"random-{i}")).Select(d => d.TelegramId).OrderBy(x => x)));
        }

        picks.Count.Should().BeGreaterThan(1, "four samples of 5 out of 40 coincide only if the choice is not random");
    }

    [Test]
    public async Task Sending_goes_in_parts_and_continues_where_it_stopped()
    {
        await AccessEnded(10);
        await Prepare("in-parts", "accessEnded", sampleSize: null);
        var mark = _telegram.Requests.Count;

        var first = await Send("in-parts", limit: 4);
        first.GetProperty("sent").GetInt32().Should().Be(4);
        first.GetProperty("status").GetProperty("pending").GetInt32().Should().Be(6);

        (await Send("in-parts", limit: 4)).GetProperty("sent").GetInt32().Should().Be(4);
        (await Send("in-parts", limit: 4)).GetProperty("sent").GetInt32().Should().Be(2);

        SentSince(mark).Select(m => m.ChatId.Identifier).Should().HaveCount(10).And.OnlyHaveUniqueItems();
    }

    [Test]
    public async Task One_request_never_sends_more_than_the_batch_limit()
    {
        await AccessEnded(BroadcastCampaignService.MaxBatchSize + 3);
        await Prepare("big", "accessEnded", sampleSize: null);

        var result = await Send("big", limit: 100_000);

        result.GetProperty("sent").GetInt32().Should().Be(BroadcastCampaignService.MaxBatchSize);
        result.GetProperty("status").GetProperty("pending").GetInt32().Should().Be(3);
    }

    [Test]
    public async Task Two_send_requests_at_once_do_not_double_send()
    {
        await AccessEnded(12);
        await Prepare("double-click", "accessEnded", sampleSize: null);
        var mark = _telegram.Requests.Count;

        var results = await Task.WhenAll(Send("double-click"), Send("double-click"), Send("double-click"));

        results.Sum(r => r.GetProperty("sent").GetInt32()).Should().Be(12);
        SentSince(mark).Select(m => m.ChatId.Identifier).Should().HaveCount(12).And.OnlyHaveUniqueItems();
    }

    [Test]
    public async Task The_button_opens_the_mini_app_at_the_given_address_and_carries_the_campaign()
    {
        await AccessEnded(1);
        await Prepare("with-button", "accessEnded", sampleSize: null,
            message: "Позови друга — получи неделю доступа", buttonText: "Позвать друга", buttonQuery: "?screen=vocabulary");
        var mark = _telegram.Requests.Count;

        await Send("with-button");

        var message = SentSince(mark).Single();
        message.Text.Should().Be("Позови друга — получи неделю доступа");
        var button = ((InlineKeyboardMarkup)message.ReplyMarkup!).InlineKeyboard.Single().Single();
        button.Text.Should().Be("Позвать друга");
        button.WebApp!.Url.Should().Be($"{SignedMiniApp.Host}/?screen=vocabulary&c=with-button");
    }

    [Test]
    public async Task Without_button_text_the_message_goes_without_a_button()
    {
        await AccessEnded(1);
        await Prepare("no-button", "accessEnded", sampleSize: null, buttonText: null, buttonQuery: null);
        var mark = _telegram.Requests.Count;

        await Send("no-button");

        SentSince(mark).Single().ReplyMarkup.Should().BeNull();
    }

    [Test]
    public async Task Owner_audience_sends_only_to_the_owner()
    {
        await AccessEnded(5);
        await Prepare("look-first", "owner", sampleSize: null);
        var mark = _telegram.Requests.Count;

        await Send("look-first");

        SentSince(mark).Select(m => m.ChatId.Identifier).Should().Equal(Owner);
    }

    [Test]
    public async Task People_who_joined_the_audience_later_are_picked_by_the_next_call_only()
    {
        await AccessEnded(3);
        await Prepare("grows", "accessEnded", sampleSize: null);
        await Send("grows");
        var late = await AccessEnded(2);
        var mark = _telegram.Requests.Count;

        (await Send("grows")).GetProperty("sent").GetInt32().Should().Be(0, "nobody is added without picking recipients again");
        (await Prepare("grows", "accessEnded", sampleSize: null)).GetProperty("picked").GetInt32().Should().Be(2);
        await Send("grows");

        SentSince(mark).Select(m => m.ChatId.Identifier!.Value).Should().BeEquivalentTo(late.Select(u => u.TelegramId));
    }

    [Test]
    public async Task Text_cannot_change_under_people_already_waiting_but_can_between_parts()
    {
        await AccessEnded(6);
        await Prepare("text", "accessEnded", sampleSize: 2, message: "первый текст");

        var (code, error) = await Call(HttpMethod.Post, "campaigns/prepare",
            new { key = "text", audience = "accessEnded", message = "второй текст", buttonText = "Открыть", buttonQuery = "", dryRun = false });
        code.Should().Be(HttpStatusCode.BadRequest);
        error.GetProperty("error").GetString().Should().Contain("ждут отправки");

        await Send("text");
        var mark = _telegram.Requests.Count;
        await Prepare("text", "accessEnded", sampleSize: null, message: "второй текст");
        await Send("text");

        SentSince(mark).Should().HaveCount(4).And.OnlyContain(m => m.Text == "второй текст");
    }

    [TestCase("ab", "accessEnded", "текст", "Открыть", "", Description = "key too short")]
    [TestCase("With Spaces", "accessEnded", "текст", "Открыть", "", Description = "key with spaces and capitals")]
    [TestCase("ok-key", "everyone", "текст", "Открыть", "", Description = "unknown audience")]
    [TestCase("ok-key", "2", "текст", "Открыть", "", Description = "audience as a number")]
    [TestCase("ok-key", "accessEnded", "  ", "Открыть", "", Description = "empty message")]
    [TestCase("ok-key", "accessEnded", "текст", "Открыть", "https://evil.example/", Description = "button address is not a query")]
    [TestCase("ok-key", "accessEnded", "текст", null, "screen=vocabulary", Description = "address without button text")]
    public async Task Bad_input_is_refused(string key, string audience, string message, string? buttonText, string buttonQuery)
    {
        await AccessEnded(2);

        var (code, _) = await Call(HttpMethod.Post, "campaigns/prepare",
            new { key, audience, message, buttonText, buttonQuery, dryRun = false });

        code.Should().Be(HttpStatusCode.BadRequest);
        (await InScope(sp => sp.GetRequiredService<ITraleDbContext>().BroadcastDeliveries.CountAsync())).Should().Be(0);
    }

    [Test]
    public async Task A_campaign_keeps_its_audience()
    {
        await AccessEnded(2);
        await Prepare("fixed-audience", "accessEnded", sampleSize: null);

        var (code, _) = await Call(HttpMethod.Post, "campaigns/prepare",
            new { key = "fixed-audience", audience = "onTrial", message = "Позови друга — получи неделю", buttonText = "Открыть", dryRun = false });

        code.Should().Be(HttpStatusCode.BadRequest);
    }

    [Test]
    public async Task Nobody_but_the_owner_can_see_or_send_campaigns()
    {
        var stranger = (await AccessEnded(3))[0];
        await Prepare("private", "accessEnded", sampleSize: null);
        var mark = _telegram.Requests.Count;

        (await Call(HttpMethod.Get, "campaigns/audiences", as_: stranger.TelegramId)).Code.Should().Be(HttpStatusCode.NotFound);
        (await Call(HttpMethod.Get, "campaigns/private", as_: stranger.TelegramId)).Code.Should().Be(HttpStatusCode.NotFound);
        (await Call(HttpMethod.Post, "campaigns/private/send", new { limit = 10 }, as_: stranger.TelegramId)).Code.Should().Be(HttpStatusCode.NotFound);
        (await Call(HttpMethod.Post, "campaigns/prepare",
            new { key = "stranger", audience = "accessEnded", message = "спам", dryRun = false }, as_: stranger.TelegramId)).Code.Should().Be(HttpStatusCode.NotFound);

        SentSince(mark).Should().BeEmpty();
        (await Deliveries("stranger")).Should().BeEmpty();
    }

    [Test]
    public async Task Starting_the_application_sends_nothing_by_itself()
    {
        await AccessEnded(4);
        await Prepare("left-pending", "accessEnded", sampleSize: null);

        // A full copy of the application with every background worker running — the campaign sender too:
        // it only sends what the owner asked to send to everyone.
        await using var fresh = new TraleTestApplication(await InScope(sp =>
            Task.FromResult(sp.GetRequiredService<TraleDbContext>().Database.GetConnectionString()!)),
            services => services.AddHostedService<Trale.HostedServices.CampaignSendWorker>());
        var telegram = (TelegramClientFake)fresh.Services.GetRequiredService<ITelegramBotClient>();
        fresh.Services.GetServices<IHostedService>().Should().Contain(s => s is Trale.HostedServices.CampaignSendWorker);
        await Task.Delay(TimeSpan.FromSeconds(7));

        telegram.Requests.OfType<SendMessageRequest>().Should().BeEmpty();
        (await Deliveries("left-pending")).Should().OnlyContain(d => d.Status == BroadcastDeliveryStatus.Pending);
    }

    // ── What Telegram answers ────────────────────────────────────────────────

    /// <summary>Sender whose answers are scripted per recipient; everything else is delivered.</summary>
    private class ScriptedSender : ICampaignMessageSender
    {
        public ConcurrentDictionary<long, Queue<CampaignSendAttempt>> Script { get; } = new();
        public ConcurrentQueue<long> Attempts { get; } = new();

        public ConcurrentQueue<string?> Pictures { get; } = new();

        public Task<CampaignSendAttempt> SendAsync(long telegramId, string text, string? buttonText, string? buttonQuery, string campaignKey, IReadOnlyList<string>? surveyOptions, CancellationToken ct, string? picture = null)
        {
            Attempts.Enqueue(telegramId);
            Pictures.Enqueue(picture);
            return Task.FromResult(Script.TryGetValue(telegramId, out var answers) && answers.Count > 0
                ? answers.Dequeue()
                : new CampaignSendAttempt(CampaignSendOutcome.Sent));
        }
    }

    private Task<CampaignSendResult> SendWith(ScriptedSender sender, string key, int limit = 100) => InScope(sp =>
        new BroadcastCampaignService(sp.GetRequiredService<ITraleDbContext>(), sender, NullLoggerFactory.Instance)
            .SendBatchAsync(key, limit, CancellationToken.None));

    [Test]
    public async Task A_picture_goes_with_every_message_and_is_shown_in_the_status()
    {
        await AccessEnded(2);
        var (code, body) = await Call(HttpMethod.Post, "campaigns/prepare", new
        {
            key = "with-picture", audience = "accessEnded", message = "Подари грузинский", buttonText = "Выбрать подарок",
            buttonQuery = "screen=gift", picture = "/gift/broadcast.jpg", dryRun = false
        });
        code.Should().Be(HttpStatusCode.OK, body.GetRawText());
        var sender = new ScriptedSender();

        (await SendWith(sender, "with-picture")).Sent.Should().Be(2);

        sender.Pictures.Should().Equal("/gift/broadcast.jpg", "/gift/broadcast.jpg");
        (await Status("with-picture")).GetProperty("picture").GetString().Should().Be("/gift/broadcast.jpg");
    }

    [TestCase("/gift/broadcast.gif")]
    [TestCase("https://example.com/a.jpg")]
    [TestCase("/gift/../secret.jpg")]
    public async Task A_picture_is_a_jpg_or_png_of_the_mini_app(string picture)
    {
        var (code, _) = await Call(HttpMethod.Post, "campaigns/prepare",
            new { key = "bad-picture", audience = "accessEnded", message = "Текст", picture, dryRun = false });

        code.Should().Be(HttpStatusCode.BadRequest);
    }

    [Test]
    public async Task With_a_picture_the_message_fits_a_photo_caption()
    {
        var (code, body) = await Call(HttpMethod.Post, "campaigns/prepare",
            new { key = "long-caption", audience = "accessEnded", message = new string('а', 1025), picture = "/gift/broadcast.jpg", dryRun = false });

        code.Should().Be(HttpStatusCode.BadRequest);
        body.GetProperty("error").GetString().Should().Contain("1024");
    }

    [Test]
    public async Task Blocked_bot_is_recorded_and_the_user_becomes_unreachable()
    {
        var people = await AccessEnded(3);
        await Prepare("blocked", "accessEnded", sampleSize: null);
        var sender = new ScriptedSender();
        sender.Script[people[1].TelegramId] = new Queue<CampaignSendAttempt>(new[] { new CampaignSendAttempt(CampaignSendOutcome.Blocked, Error: "Forbidden: bot was blocked by the user") });

        var result = await SendWith(sender, "blocked");

        result.Sent.Should().Be(2);
        result.Blocked.Should().Be(1);
        var row = (await Deliveries("blocked")).Single(d => d.TelegramId == people[1].TelegramId);
        row.Status.Should().Be(BroadcastDeliveryStatus.Blocked);
        row.SentAtUtc.Should().BeNull();
        (await InScope(sp => sp.GetRequiredService<ITraleDbContext>().Users.AsNoTracking().SingleAsync(u => u.Id == people[1].Id))).IsActive.Should().BeFalse();
        (await SendWith(sender, "blocked")).Sent.Should().Be(0);
        sender.Attempts.Should().HaveCount(3, "a blocked user is not tried again");
    }

    [Test]
    public async Task Rate_limit_stops_the_batch_and_the_refused_message_goes_later_once()
    {
        await AccessEnded(6);
        await Prepare("slow-down", "accessEnded", sampleSize: null);
        var third = (await Deliveries("slow-down")).OrderBy(d => d.CreatedAtUtc).ThenBy(d => d.Id).ElementAt(2).TelegramId;
        var sender = new ScriptedSender();
        sender.Script[third] = new Queue<CampaignSendAttempt>(new[] { new CampaignSendAttempt(CampaignSendOutcome.RateLimited, RetryAfterSeconds: 17) });

        var first = await SendWith(sender, "slow-down");

        first.Sent.Should().Be(2);
        first.RetryAfterSeconds.Should().Be(17);
        first.Status!.Pending.Should().Be(4);

        var second = await SendWith(sender, "slow-down");
        second.Sent.Should().Be(4);
        sender.Attempts.GroupBy(id => id).Where(g => g.Count() > 1).Select(g => g.Key).Should().Equal(third);
        (await Deliveries("slow-down")).Should().OnlyContain(d => d.Status == BroadcastDeliveryStatus.Sent);
    }

    [Test]
    public async Task No_answer_from_telegram_is_never_retried()
    {
        var people = await AccessEnded(3);
        await Prepare("no-answer", "accessEnded", sampleSize: null);
        var sender = new ScriptedSender();
        sender.Script[people[0].TelegramId] = new Queue<CampaignSendAttempt>(new[] { new CampaignSendAttempt(CampaignSendOutcome.Unknown, Error: "timeout") });

        var result = await SendWith(sender, "no-answer");
        await SendWith(sender, "no-answer");

        result.Unknown.Should().Be(1);
        sender.Attempts.Count(id => id == people[0].TelegramId).Should().Be(1);
        var status = await Status("no-answer");
        status.GetProperty("unknown").GetInt32().Should().Be(1);
        status.GetProperty("sent").GetInt32().Should().Be(2);
    }

    [Test]
    public async Task Rejected_by_telegram_is_recorded_with_the_reason()
    {
        var people = await AccessEnded(2);
        await Prepare("rejected", "accessEnded", sampleSize: null);
        var sender = new ScriptedSender();
        sender.Script[people[0].TelegramId] = new Queue<CampaignSendAttempt>(new[] { new CampaignSendAttempt(CampaignSendOutcome.Rejected, Error: "400: chat not found") });

        await SendWith(sender, "rejected");

        var row = (await Deliveries("rejected")).Single(d => d.TelegramId == people[0].TelegramId);
        row.Status.Should().Be(BroadcastDeliveryStatus.Rejected);
        row.Error.Should().Be("400: chat not found");
    }

    [Test]
    public async Task Paid_means_a_real_payment_not_a_gift_of_access()
    {
        var payers = await AccessEnded(2);
        await AddUsers(3, 100, u => { u.IsPro = true; u.SubscriptionPlan = SubscriptionPlan.Month; u.SubscribedUntil = DateTime.UtcNow.AddDays(9); }); // gifted
        var refunded = await AccessEnded(1);
        await InScope(async sp =>
        {
            var db = sp.GetRequiredService<ITraleDbContext>();
            foreach (var (user, refundedAt) in payers.Select(u => (u, (DateTime?)null)).Append((refunded[0], DateTime.UtcNow)))
                db.Payments.Add(new Payment
                {
                    Id = Guid.NewGuid(), UserId = user.Id, TelegramPaymentChargeId = Guid.NewGuid().ToString(), PayloadId = "Stars_Pro_Month",
                    Plan = SubscriptionPlan.Month, Amount = 100, Currency = "XTR", PurchasedAtUtc = DateTime.UtcNow.AddDays(-40), RefundedAtUtc = refundedAt
                });
            return await db.SaveChangesAsync(CancellationToken.None);
        });

        var (_, counts) = await Call(HttpMethod.Get, "campaigns/audiences");

        counts.GetProperty("paid").GetInt32().Should().Be(2);
        counts.GetProperty("neverPaid").GetInt32().Should().Be(5, "the owner, three with gifted access and one refunded");
        await Prepare("thanks", "paid", sampleSize: null);
        (await Deliveries("thanks")).Select(d => d.UserId).Should().BeEquivalentTo(payers.Select(u => u.Id));
    }

    // ── Sent by the server ───────────────────────────────────────────────────

    private Task<CampaignSendRound> RoundWith(ICampaignMessageSender sender) => InScope(sp =>
        new BroadcastCampaignService(sp.GetRequiredService<ITraleDbContext>(), sender, NullLoggerFactory.Instance)
            .SendRequestedAsync(CancellationToken.None));

    [Test]
    public async Task Send_all_only_marks_the_campaign_and_sends_nothing_itself()
    {
        await AccessEnded(3);
        await Prepare("marked", "accessEnded", sampleSize: null);
        var mark = _telegram.Requests.Count;

        var (code, body) = await Call(HttpMethod.Post, "campaigns/marked/send-all");

        code.Should().Be(HttpStatusCode.OK);
        body.GetProperty("sendingAll").GetBoolean().Should().BeTrue();
        body.GetProperty("pending").GetInt32().Should().Be(3);
        SentSince(mark).Should().BeEmpty();
        (await Call(HttpMethod.Post, "campaigns/nope/send-all")).Code.Should().Be(HttpStatusCode.NotFound);
    }

    [Test]
    public async Task Two_replicas_send_everyone_once_and_report_the_end_once()
    {
        var people = await AccessEnded(60);
        await Prepare("both-pods", "accessEnded", sampleSize: null);
        await Prepare("not-asked", "accessEnded", sampleSize: null);
        await Call(HttpMethod.Post, "campaigns/both-pods/send-all");
        var sender = new ScriptedSender();

        var finished = new ConcurrentBag<string>();
        for (var i = 0; i < 10 && finished.IsEmpty; i++)
        {
            var rounds = await Task.WhenAll(RoundWith(sender), RoundWith(sender));
            foreach (var f in rounds.SelectMany(r => r.Finished)) finished.Add(f.Key);
        }
        (await RoundWith(sender)).Sent.Should().Be(0, "nothing is left to send");

        finished.Should().Equal("both-pods");
        sender.Attempts.Should().HaveCount(60).And.OnlyHaveUniqueItems();
        sender.Attempts.Should().BeEquivalentTo(people.Select(p => p.TelegramId));
        (await Deliveries("not-asked")).Should().OnlyContain(d => d.Status == BroadcastDeliveryStatus.Pending,
            "a campaign nobody asked to send to everyone is not touched");
        (await Status("both-pods")).GetProperty("sendingAll").GetBoolean().Should().BeFalse();
    }

    [Test]
    public async Task Stop_leaves_the_rest_waiting()
    {
        await AccessEnded(30);
        await Prepare("stopped", "accessEnded", sampleSize: null);
        await Call(HttpMethod.Post, "campaigns/stopped/send-all");
        var sender = new ScriptedSender();
        await RoundWith(sender);

        var (code, body) = await Call(HttpMethod.Post, "campaigns/stopped/stop");
        await RoundWith(sender);

        code.Should().Be(HttpStatusCode.OK);
        body.GetProperty("sendingAll").GetBoolean().Should().BeFalse();
        sender.Attempts.Should().HaveCount(BroadcastCampaignService.BackgroundBatchSize);
        body.GetProperty("pending").GetInt32().Should().Be(30 - BroadcastCampaignService.BackgroundBatchSize);
    }

    [Test]
    public async Task The_worker_sends_everyone_with_the_page_closed_and_tells_the_owner()
    {
        var people = await AccessEnded(30);
        await Prepare("by-worker", "accessEnded", sampleSize: null);
        await Call(HttpMethod.Post, "campaigns/by-worker/send-all");
        var mark = _telegram.Requests.Count;

        var worker = ActivatorUtilities.CreateInstance<Trale.HostedServices.CampaignSendWorker>(_app.Services);
        await worker.StartAsync(CancellationToken.None);
        try
        {
            for (var i = 0; i < 300 && !SentSince(mark).Any(m => m.ChatId.Identifier == Owner); i++)
                await Task.Delay(100);
        }
        finally
        {
            await worker.StopAsync(CancellationToken.None);
        }

        var sent = SentSince(mark);
        sent.Where(m => m.ChatId.Identifier != Owner).Select(m => m.ChatId.Identifier!.Value)
            .Should().BeEquivalentTo(people.Select(p => p.TelegramId));
        sent.Where(m => m.ChatId.Identifier == Owner).Should().ContainSingle()
            .Which.Text.Should().Contain("by-worker").And.Contain("Дошло: 30 из 30");
    }

    // ── On a schedule ────────────────────────────────────────────────────────

    private Task<(HttpStatusCode Code, JsonElement Body)> Schedule(string key, string audience, DateTime sendAtUtc,
        bool dryRun = false, int? sampleSize = null, int giftDays = 0, int? giftOfferDays = null) =>
        Call(HttpMethod.Post, "campaigns/prepare", new
        {
            key, audience, message = "Осталось три дня", buttonText = "Открыть", buttonQuery = "", sampleSize, dryRun,
            giftDays, giftOfferDays, sendAtUtc, sendAtTimeZone = "Asia/Tbilisi"
        });

    private Task<IReadOnlyList<string>> StartScheduled(DateTime now) => InScope(sp =>
        new BroadcastCampaignService(sp.GetRequiredService<ITraleDbContext>(), new ScriptedSender(), NullLoggerFactory.Instance)
            .StartScheduledAsync(now, Owner, CancellationToken.None));

    /// <summary>The campaign's time has come: as if the owner had scheduled it earlier for a minute ago.</summary>
    private Task TimeHasCome(string key) => InScope(async sp =>
    {
        var db = sp.GetRequiredService<TraleDbContext>();
        return await db.Database.ExecuteSqlInterpolatedAsync(
            $"""UPDATE "BroadcastCampaigns" SET "ScheduledAtUtc" = {DateTime.UtcNow.AddMinutes(-1)} WHERE "Key" = {key}""");
    });

    [Test]
    public async Task Scheduling_saves_the_time_and_picks_nobody_until_it_comes()
    {
        await AccessEnded(4);
        var at = DateTime.UtcNow.AddDays(18);
        var mark = _telegram.Requests.Count;

        var (dryCode, dry) = await Schedule("later", "accessEnded", at, dryRun: true);
        (await Call(HttpMethod.Get, "campaigns/later")).Code.Should().Be(HttpStatusCode.NotFound, "a dry run saves nothing");
        var (code, body) = await Schedule("later", "accessEnded", at);

        dryCode.Should().Be(HttpStatusCode.OK);
        dry.GetProperty("audienceTotal").GetInt32().Should().Be(4, "how many would get it if it went out now");
        code.Should().Be(HttpStatusCode.OK, body.GetRawText());
        body.GetProperty("picked").GetInt32().Should().Be(0);
        var status = await Status("later");
        status.GetProperty("scheduledAtUtc").GetDateTime().Should().BeCloseTo(at, TimeSpan.FromSeconds(1));
        status.GetProperty("scheduledTimeZone").GetString().Should().Be("Asia/Tbilisi");
        status.GetProperty("sendingAll").GetBoolean().Should().BeFalse();
        (await Deliveries("later")).Should().BeEmpty();
        var listed = (await Call(HttpMethod.Get, "campaigns")).Body.GetProperty("campaigns").EnumerateArray()
            .Single(c => c.GetProperty("key").GetString() == "later");
        listed.GetProperty("state").GetString().Should().Be("scheduled");
        listed.GetProperty("scheduledAtUtc").GetDateTime().Should().BeCloseTo(at, TimeSpan.FromSeconds(1));

        (await StartScheduled(DateTime.UtcNow)).Should().BeEmpty("its time has not come");
        await RoundWith(new ScriptedSender());
        (await Deliveries("later")).Should().BeEmpty();
        SentSince(mark).Should().BeEmpty();
    }

    [Test]
    public async Task When_the_time_comes_it_goes_to_those_in_the_audience_at_that_moment()
    {
        var people = await AccessEnded(5);
        var at = DateTime.UtcNow.AddDays(18);
        (await Schedule("last-days", "neverPaid", at)).Code.Should().Be(HttpStatusCode.OK);

        // Between scheduling and sending: one buys, one joins.
        var newcomer = await AddUsers(1, registeredDaysAgo: 1);
        await InScope(async sp =>
        {
            var db = sp.GetRequiredService<ITraleDbContext>();
            db.Payments.Add(new Payment
            {
                Id = Guid.NewGuid(), UserId = people[0].Id, TelegramPaymentChargeId = Guid.NewGuid().ToString(), PayloadId = "Stars_Pro_Month",
                Plan = SubscriptionPlan.Month, Amount = 100, Currency = "XTR", PurchasedAtUtc = DateTime.UtcNow
            });
            return await db.SaveChangesAsync(CancellationToken.None);
        });

        var started = await StartScheduled(at.AddSeconds(1));
        var sender = new ScriptedSender();
        for (var i = 0; i < 5 && (await RoundWith(sender)).Finished.Count == 0; i++) { }

        started.Should().Equal("last-days");
        var expected = people.Skip(1).Concat(newcomer).Select(u => u.TelegramId).Append(Owner);
        sender.Attempts.Should().BeEquivalentTo(expected, "the one who bought gets nothing, the newcomer does");
        var status = await Status("last-days");
        status.GetProperty("scheduledAtUtc").ValueKind.Should().Be(JsonValueKind.Null);
        status.GetProperty("sendingAll").GetBoolean().Should().BeFalse("everyone was sent, the request is closed");
        status.GetProperty("sent").GetInt32().Should().Be(6);
        (await StartScheduled(at.AddDays(1))).Should().BeEmpty("a campaign starts once");
    }

    [Test]
    public async Task Two_replicas_start_a_scheduled_campaign_once()
    {
        var people = await AccessEnded(40);
        var at = DateTime.UtcNow.AddHours(1);
        await Schedule("one-start", "accessEnded", at);

        var starts = await Task.WhenAll(Enumerable.Range(0, 4).Select(_ => StartScheduled(at.AddSeconds(1))));

        starts.SelectMany(s => s).Should().Equal("one-start");
        (await Deliveries("one-start")).Select(d => d.UserId).Should().BeEquivalentTo(people.Select(p => p.Id));
        (await Status("one-start")).GetProperty("sendingAll").GetBoolean().Should().BeTrue();
    }

    [Test]
    public async Task Stop_takes_a_campaign_off_the_schedule()
    {
        await AccessEnded(3);
        var at = DateTime.UtcNow.AddHours(1);
        await Schedule("called-off", "accessEnded", at);

        var (code, body) = await Call(HttpMethod.Post, "campaigns/called-off/stop");

        code.Should().Be(HttpStatusCode.OK);
        body.GetProperty("scheduledAtUtc").ValueKind.Should().Be(JsonValueKind.Null);
        (await StartScheduled(at.AddSeconds(1))).Should().BeEmpty();
        (await Deliveries("called-off")).Should().BeEmpty();
    }

    [Test]
    public async Task The_time_can_be_moved_and_only_the_last_one_counts()
    {
        await AccessEnded(3);
        var first = DateTime.UtcNow.AddHours(1);
        var second = DateTime.UtcNow.AddDays(2);
        await Schedule("moved", "accessEnded", first);
        (await Schedule("moved", "accessEnded", second)).Code.Should().Be(HttpStatusCode.OK);

        (await StartScheduled(first.AddSeconds(1))).Should().BeEmpty();
        (await StartScheduled(second.AddSeconds(1))).Should().Equal("moved");
    }

    [Test]
    public async Task A_schedule_needs_a_future_time_and_the_whole_audience()
    {
        await AccessEnded(3);

        var (past, pastBody) = await Schedule("bad-time", "accessEnded", DateTime.UtcNow.AddMinutes(-1));
        var (far, _) = await Schedule("bad-time", "accessEnded", DateTime.UtcNow.AddDays(BroadcastCampaignService.MaxScheduleDays + 1));
        var (sample, sampleBody) = await Schedule("bad-time", "accessEnded", DateTime.UtcNow.AddHours(1), sampleSize: 2);

        past.Should().Be(HttpStatusCode.BadRequest);
        pastBody.GetProperty("error").GetString().Should().Contain("уже прошло");
        far.Should().Be(HttpStatusCode.BadRequest);
        sample.Should().Be(HttpStatusCode.BadRequest);
        sampleBody.GetProperty("error").GetString().Should().Contain("всей группе");
        (await Call(HttpMethod.Get, "campaigns/bad-time")).Code.Should().Be(HttpStatusCode.NotFound);
    }

    [Test]
    public async Task The_gift_of_a_scheduled_campaign_is_offered_from_the_day_it_goes_out()
    {
        await AccessEnded(2);
        var at = DateTime.UtcNow.AddDays(10);

        await Schedule("gift-later", "accessEnded", at, giftDays: 7, giftOfferDays: 3);

        (await Status("gift-later")).GetProperty("giftOfferEndsAtUtc").GetDateTime()
            .Should().BeCloseTo(at.AddDays(3), TimeSpan.FromSeconds(1));
    }

    [Test]
    public async Task The_worker_sends_a_scheduled_campaign_by_itself_and_tells_the_owner()
    {
        var people = await AccessEnded(6);
        await Schedule("by-clock", "accessEnded", DateTime.UtcNow.AddHours(1));
        await TimeHasCome("by-clock");
        var mark = _telegram.Requests.Count;

        var worker = ActivatorUtilities.CreateInstance<Trale.HostedServices.CampaignSendWorker>(_app.Services);
        await worker.StartAsync(CancellationToken.None);
        try
        {
            for (var i = 0; i < 300 && !SentSince(mark).Any(m => m.ChatId.Identifier == Owner); i++)
                await Task.Delay(100);
        }
        finally
        {
            await worker.StopAsync(CancellationToken.None);
        }

        var sent = SentSince(mark);
        sent.Where(m => m.ChatId.Identifier != Owner).Select(m => m.ChatId.Identifier!.Value)
            .Should().BeEquivalentTo(people.Select(p => p.TelegramId));
        sent.Where(m => m.ChatId.Identifier == Owner).Should().ContainSingle()
            .Which.Text.Should().Contain("by-clock").And.Contain("Дошло: 6 из 6");
    }

    // ── Measuring ────────────────────────────────────────────────────────────

    private async Task<HttpStatusCode> OpenByButton(User user, string key)
    {
        using var client = _app.ClientFor(user.TelegramId);
        return (await client.PostAsJsonAsync("/api/miniapp/campaign-open", new { key })).StatusCode;
    }

    [Test]
    public async Task Opening_the_mini_app_by_the_button_is_recorded_once_for_a_recipient_only()
    {
        var people = await AccessEnded(2);
        var outsider = (await AddUsers(1, 3))[0];
        await Prepare("opens", "accessEnded", sampleSize: null);

        (await OpenByButton(people[0], "opens")).Should().Be(HttpStatusCode.OK);
        (await Deliveries("opens")).Should().OnlyContain(d => d.OpenedAtUtc == null, "nothing was sent yet");

        await Send("opens");
        await OpenByButton(people[0], "opens");
        var firstOpen = (await Deliveries("opens")).Single(d => d.UserId == people[0].Id).OpenedAtUtc;
        await OpenByButton(people[0], "opens");
        await OpenByButton(outsider, "opens");
        (await OpenByButton(people[1], "no-such-campaign")).Should().Be(HttpStatusCode.OK);

        firstOpen.Should().NotBeNull();
        var rows = await Deliveries("opens");
        rows.Single(d => d.UserId == people[0].Id).OpenedAtUtc.Should().Be(firstOpen);
        rows.Single(d => d.UserId == people[1].Id).OpenedAtUtc.Should().BeNull();
        (await Status("opens")).GetProperty("opened").GetInt32().Should().Be(1);
    }

    private static string Sql(string file) => File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Sql", file));

    private Task<List<Dictionary<string, object?>>> Query(string sql) => InScope(async sp =>
    {
        await using var connection = new NpgsqlConnection(sp.GetRequiredService<TraleDbContext>().Database.GetConnectionString());
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync();
        var rows = new List<Dictionary<string, object?>>();
        while (await reader.ReadAsync())
        {
            rows.Add(Enumerable.Range(0, reader.FieldCount)
                .ToDictionary(reader.GetName, i => reader.IsDBNull(i) ? null : reader.GetValue(i)));
        }
        return rows;
    });

    [Test]
    public async Task The_report_query_counts_the_funnel_of_a_campaign()
    {
        var people = await AccessEnded(8);
        await Prepare("report", "accessEnded", sampleSize: 3);
        var sampleIds = (await Deliveries("report")).Select(d => d.UserId).ToHashSet();
        var sender = new ScriptedSender();
        var sample = people.Where(p => sampleIds.Contains(p.Id)).ToList();
        sender.Script[sample[2].TelegramId] = new Queue<CampaignSendAttempt>(new[] { new CampaignSendAttempt(CampaignSendOutcome.Blocked) });
        await SendWith(sender, "report");
        await Prepare("report", "accessEnded", sampleSize: null);
        await SendWith(sender, "report", limit: 4); // one of the rest is not sent yet

        // sample[0]: opened by the button, invited two friends, one of them started learning.
        await OpenByButton(sample[0], "report");
        await InScope(async sp =>
        {
            var db = sp.GetRequiredService<ITraleDbContext>();
            var friends = new[] { Create.User(Interlocked.Increment(ref _nextTelegramId), "F"), Create.User(Interlocked.Increment(ref _nextTelegramId), "F") };
            db.Users.AddRange(friends);
            await db.SaveChangesAsync(CancellationToken.None);
            db.Referrals.Add(new Referral { Id = Guid.NewGuid(), ReferrerUserId = sample[0].Id, RefereeUserId = friends[0].Id, CreatedAtUtc = DateTime.UtcNow.AddMinutes(1), ActivatedAtUtc = DateTime.UtcNow.AddMinutes(2), ActivationTrigger = "first_lesson", BonusReferrerDays = 7, BonusRefereeDays = 30 });
            db.Referrals.Add(new Referral { Id = Guid.NewGuid(), ReferrerUserId = sample[0].Id, RefereeUserId = friends[1].Id, CreatedAtUtc = DateTime.UtcNow.AddMinutes(1), BonusRefereeDays = 30 });
            // sample[1] came back by himself and played.
            db.MiniAppUserProgresses.Add(new MiniAppUserProgress { Id = Guid.NewGuid(), UserId = sample[1].Id, LastPlayedAtUtc = DateTime.UtcNow.AddMinutes(5) });
            return await db.SaveChangesAsync(CancellationToken.None);
        });

        var sql = string.Join('\n', Sql("campaign-report.sql").Split('\n').Where(l => !l.TrimStart().StartsWith("--")))
            .Replace(":'campaign'", "'report'").Replace(":days", "7");
        var rows = (await Query(sql)).ToDictionary(r => (string)r["part"]!);

        rows.Keys.Should().BeEquivalentTo("sample", "rest", "all");
        Convert.ToInt32(rows["sample"]["picked"]).Should().Be(3);
        Convert.ToInt32(rows["sample"]["delivered"]).Should().Be(2);
        Convert.ToInt32(rows["sample"]["blocked"]).Should().Be(1);
        Convert.ToInt32(rows["sample"]["opened_by_button"]).Should().Be(1);
        Convert.ToInt32(rows["sample"]["active_after"]).Should().Be(1);
        Convert.ToInt32(rows["sample"]["inviters"]).Should().Be(1);
        Convert.ToInt32(rows["sample"]["friends_registered"]).Should().Be(2);
        Convert.ToInt32(rows["sample"]["bonuses_granted"]).Should().Be(1);
        Convert.ToInt32(rows["sample"]["inviters_rewarded"]).Should().Be(1);
        Convert.ToInt32(rows["rest"]["picked"]).Should().Be(5);
        Convert.ToInt32(rows["rest"]["delivered"]).Should().Be(4);
        Convert.ToInt32(rows["rest"]["not_sent_yet"]).Should().Be(1);
        Convert.ToInt32(rows["rest"]["friends_registered"]).Should().Be(0);
        Convert.ToInt32(rows["all"]["picked"]).Should().Be(8);
        Convert.ToInt32(rows["all"]["delivered"]).Should().Be(6);
    }

    [Test]
    public async Task The_short_changed_query_finds_whom_the_old_rule_gave_nothing_and_the_fix_returns_it()
    {
        // The old rule: +7 to TrialBonusDays whatever the state of the trial.
        async Task<User> Referrer(int registeredDaysAgo, int refereeDays, params int[] grantedDaysAgo)
        {
            var user = (await AddUsers(1, registeredDaysAgo, u => u.TrialBonusDays = refereeDays + 7 * grantedDaysAgo.Length))[0];
            await InScope(async sp =>
            {
                var db = sp.GetRequiredService<ITraleDbContext>();
                foreach (var daysAgo in grantedDaysAgo)
                {
                    var friend = Create.User(Interlocked.Increment(ref _nextTelegramId), "F");
                    db.Users.Add(friend);
                    await db.SaveChangesAsync(CancellationToken.None);
                    db.Referrals.Add(new Referral { Id = Guid.NewGuid(), ReferrerUserId = user.Id, RefereeUserId = friend.Id, CreatedAtUtc = DateTime.UtcNow.AddDays(-daysAgo).AddHours(-2), ActivatedAtUtc = DateTime.UtcNow.AddDays(-daysAgo), ActivationTrigger = "first_lesson", BonusReferrerDays = 7, BonusRefereeDays = 30 });
                }
                return await db.SaveChangesAsync(CancellationToken.None);
            });
            return user;
        }

        var lostAll = await Referrer(registeredDaysAgo: 200, refereeDays: 0, grantedDaysAgo: 20);      // trial ended 150 days before the grant
        var lostPart = await Referrer(registeredDaysAgo: 43, refereeDays: 0, grantedDaysAgo: 10);      // trial ended 3 days before the grant
        var lostNothing = await Referrer(registeredDaysAgo: 40, refereeDays: 0, grantedDaysAgo: 20);   // granted on day 20 of the trial
        var friendOnSixty = await Referrer(registeredDaysAgo: 80, refereeDays: 30, grantedDaysAgo: 30);// day 50 of a 60-day trial
        var twice = await Referrer(registeredDaysAgo: 300, refereeDays: 0, 40, 38);                    // two grants, both wasted

        var found = (await Query(Sql("referral-shortchanged.sql"))).ToDictionary(r => (long)r["telegram_id"]!, r => (TimeSpan)r["lost"]!);

        found.Keys.Should().BeEquivalentTo(new[] { lostAll.TelegramId, lostPart.TelegramId, twice.TelegramId });
        found[lostAll.TelegramId].Should().Be(TimeSpan.FromDays(7));
        found[lostPart.TelegramId].Should().BeCloseTo(TimeSpan.FromDays(3), TimeSpan.FromMinutes(1));
        found[twice.TelegramId].Should().Be(TimeSpan.FromDays(14));

        // The fix script as shipped rolls back; with COMMIT it gives the lost time from now.
        await Query(Sql("referral-shortchanged-fix.sql"));
        (await InScope(sp => sp.GetRequiredService<ITraleDbContext>().Users.CountAsync(u => u.BonusAccessUntilUtc != null))).Should().Be(0);

        var fixedRows = await Query(Sql("referral-shortchanged-fix.sql").Replace("ROLLBACK;", "COMMIT;"));
        fixedRows.Should().HaveCount(3);
        var users = await InScope(sp => sp.GetRequiredService<ITraleDbContext>().Users.AsNoTracking().ToDictionaryAsync(u => u.TelegramId));
        users[lostAll.TelegramId].BonusAccessUntilUtc.Should().BeCloseTo(DateTime.UtcNow.AddDays(7), TimeSpan.FromMinutes(1));
        users[lostPart.TelegramId].BonusAccessUntilUtc.Should().BeCloseTo(DateTime.UtcNow.AddDays(3), TimeSpan.FromMinutes(2));
        users[twice.TelegramId].BonusAccessUntilUtc.Should().BeCloseTo(DateTime.UtcNow.AddDays(14), TimeSpan.FromMinutes(1));
        users[lostAll.TelegramId].HasMiniAppAccess().Should().BeTrue();
        users[lostNothing.TelegramId].BonusAccessUntilUtc.Should().BeNull();
        users[friendOnSixty.TelegramId].BonusAccessUntilUtc.Should().BeNull();
    }
}
