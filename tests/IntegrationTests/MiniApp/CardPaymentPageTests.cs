using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Application.CardPayments;
using Application.Common;
using Application.MiniApp;
using Domain.Entities;
using FluentAssertions;
using IntegrationTests.DSL;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace IntegrationTests.MiniApp;

/// <summary>
/// tralebot.com/pay over HTTP: the Telegram login, the plan at this person's price, the receipt to the owner;
/// and the Stars purchase in the mini-app leaving a trace the card page reads for the old prices.
/// </summary>
public class CardPaymentPageTests : TestBase
{
    private const long Owner = 4_000_000_301;
    private const string Token = "integration-test-token"; // SignedMiniApp's bot token
    private static long _nextTelegramId = 6_300_000_000;

    private sealed class RecordingMessenger : ICardPaymentMessenger
    {
        public readonly List<string> Receipts = [];

        public Task<SentReceipt> SendReceiptToOwnerAsync(long ownerTelegramId, Guid requestId, Stream content, string fileName,
            ReceiptKind kind, string caption, CancellationToken ct)
        {
            lock (Receipts) Receipts.Add($"{ownerTelegramId}|{kind}|{fileName}|{caption}");
            return Task.FromResult(new SentReceipt("file-" + requestId, 900));
        }

        public Task EditOwnerReceiptAsync(long ownerTelegramId, int messageId, string caption, CancellationToken ct) => Task.CompletedTask;

        public Task SendTextAsync(long telegramId, string text, int? replyToMessageId, CancellationToken ct) => Task.CompletedTask;
    }

    private readonly RecordingMessenger _messenger = new();

    private TraleTestApplication App(DateTime riseAtUtc, bool enabled = true, bool lari = false) => _testServer.WithSignedLogin(Owner, services =>
    {
        services.RemoveAll<PriceSchedule>();
        services.AddSingleton(new PriceSchedule { RiseAtUtc = riseAtUtc });
        services.RemoveAll<CardPaymentOptions>();
        services.AddSingleton(new CardPaymentOptions
        {
            Enabled = enabled, SbpPhone = "+7 900 000-00-00", BankName = "Т-Банк", RecipientName = "Дмитрий А.",
            GelIban = lari ? "GE29TB0000000000000001" : "", GelBankName = lari ? "TBC Bank" : "",
            GelRecipientName = lari ? "Dmitrii A." : "",
        });
        services.RemoveAll<ICardPaymentMessenger>();
        services.AddSingleton<ICardPaymentMessenger>(_messenger);
    });

    private static async Task<User> NewUser(TraleTestApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        var user = Create.User(Interlocked.Increment(ref _nextTelegramId), "Payer");
        user.RegisteredAtUtc = DateTime.UtcNow.AddDays(-100);
        db.Users.Add(user);
        await db.SaveChangesAsync(CancellationToken.None);
        return user;
    }

    private static Dictionary<string, string> Widget(long telegramId, DateTime? authDate = null)
    {
        var fields = new Dictionary<string, string>
        {
            ["id"] = telegramId.ToString(),
            ["first_name"] = "Анна",
            ["username"] = "anna",
            ["auth_date"] = new DateTimeOffset(authDate ?? DateTime.UtcNow).ToUnixTimeSeconds().ToString(),
        };
        fields["hash"] = Convert.ToHexString(TelegramLoginWidget.ComputeHash(fields, Token)).ToLowerInvariant();
        return fields;
    }

    private static async Task<JsonElement> Json(HttpResponseMessage response)
    {
        response.StatusCode.Should().Be(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }

    private static int Price(JsonElement state, string plan, string currency = "RUB") =>
        state.GetProperty("plans").EnumerateArray()
            .Single(p => p.GetProperty("plan").GetString() == plan && p.GetProperty("currency").GetString() == currency)
            .GetProperty("price").GetInt32();

    [Test]
    public async Task A_learner_logs_in_picks_a_plan_and_sends_the_receipt_to_the_owner()
    {
        await using var app = App(DateTime.UtcNow.AddDays(-1));
        var user = await NewUser(app);
        using var client = app.CreateClient();

        var anonymous = await Json(await client.GetAsync("/api/pay/state"));
        anonymous.GetProperty("available").GetBoolean().Should().BeTrue();
        anonymous.GetProperty("transfer").ValueKind.Should().Be(JsonValueKind.Null, "the transfer details only after logging in");

        var state = await Json(await client.PostAsJsonAsync("/api/pay/login", Widget(user.TelegramId)));
        state.GetProperty("knownUser").GetBoolean().Should().BeTrue();
        Price(state, "Year").Should().Be(2190);

        state = await Json(await client.PostAsJsonAsync("/api/pay/request", new { plan = "Year" }));
        var amount = state.GetProperty("request").GetProperty("amount").GetString()!;
        amount.Should().MatchRegex(@"^2190,(0[1-9]|[1-9]\d)$");
        state.GetProperty("transfer").GetProperty("phone").GetString().Should().Be("+7 900 000-00-00");

        using var form = new MultipartFormDataContent();
        var png = new ByteArrayContent([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0]);
        png.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        form.Add(png, "file", "receipt.png");
        state = await Json(await client.PostAsync("/api/pay/receipt", form));

        state.GetProperty("request").GetProperty("receiptSent").GetBoolean().Should().BeTrue();
        _messenger.Receipts.Should().ContainSingle(r => r.StartsWith($"{Owner}|Photo|") && r.EndsWith($"Анна @anna · 1 год · {amount} ₽"));

        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        var saved = await db.CardPaymentRequests.SingleAsync(r => r.UserId == user.Id);
        saved.ReceiptFileId.Should().StartWith("file-");
        saved.PriceRub.Should().Be(2190);
        saved.Currency.Should().Be("RUB");
    }

    [Test]
    public async Task Without_the_lari_details_only_rubles_are_offered()
    {
        await using var app = App(DateTime.UtcNow.AddDays(-1));
        var user = await NewUser(app);
        using var client = app.CreateClient();

        var state = await Json(await client.PostAsJsonAsync("/api/pay/login", Widget(user.TelegramId)));

        state.GetProperty("currencies").EnumerateArray().Select(c => c.GetString()).Should().Equal("RUB");
        state.GetProperty("transferGel").ValueKind.Should().Be(JsonValueKind.Null);
        (await client.PostAsJsonAsync("/api/pay/request", new { plan = "Year", currency = "GEL" })).StatusCode
            .Should().Be(HttpStatusCode.Conflict);
    }

    [Test]
    public async Task A_georgian_card_pays_in_lari_by_iban_and_the_owner_sees_lari()
    {
        await using var app = App(DateTime.UtcNow.AddDays(-1), lari: true);
        var user = await NewUser(app);
        using var client = app.CreateClient();

        var state = await Json(await client.PostAsJsonAsync("/api/pay/login", Widget(user.TelegramId)));
        state.GetProperty("currencies").EnumerateArray().Select(c => c.GetString()).Should().Equal("RUB", "GEL");
        Price(state, "Year", "GEL").Should().Be(75);
        Price(state, "Year").Should().Be(2190);

        state = await Json(await client.PostAsJsonAsync("/api/pay/request", new { plan = "Year", currency = "GEL" }));
        var request = state.GetProperty("request");
        request.GetProperty("currency").GetString().Should().Be("GEL");
        var amount = request.GetProperty("amount").GetString()!;
        amount.Should().MatchRegex(@"^75,(0[1-9]|[1-9]\d)$");
        state.GetProperty("transferGel").GetProperty("iban").GetString().Should().Be("GE29TB0000000000000001");
        state.GetProperty("transferGel").GetProperty("recipient").GetString().Should().Be("Dmitrii A.");

        using var form = new MultipartFormDataContent();
        var png = new ByteArrayContent([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0]);
        png.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        form.Add(png, "file", "receipt.png");
        await Json(await client.PostAsync("/api/pay/receipt", form));

        _messenger.Receipts.Should().ContainSingle(r => r.EndsWith($"Анна @anna · 1 год · {amount} ₾ (лари, IBAN)"));
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
        var saved = await db.CardPaymentRequests.SingleAsync(r => r.UserId == user.Id);
        saved.Currency.Should().Be("GEL");
        saved.PriceRub.Should().Be(75);
    }

    [Test]
    public async Task The_pay_page_opens_with_and_without_a_trailing_slash()
    {
        await using var app = App(DateTime.UtcNow.AddDays(-1));
        using var client = app.CreateClient();

        foreach (var path in new[] { "/pay", "/pay/" })
        {
            var response = await client.GetAsync(path);
            response.StatusCode.Should().NotBe(HttpStatusCode.InternalServerError, path);
        }
    }

    [Test]
    public async Task A_file_that_is_not_a_receipt_is_refused()
    {
        await using var app = App(DateTime.UtcNow.AddDays(-1));
        var user = await NewUser(app);
        using var client = app.CreateClient();
        await Json(await client.PostAsJsonAsync("/api/pay/login", Widget(user.TelegramId)));
        await Json(await client.PostAsJsonAsync("/api/pay/request", new { plan = "Month" }));

        using var form = new MultipartFormDataContent();
        form.Add(new ByteArrayContent("hello"u8.ToArray()), "file", "receipt.jpg");
        var response = await client.PostAsync("/api/pay/receipt", form);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Test]
    public async Task A_forged_or_stale_login_is_refused_and_a_stranger_is_sent_to_the_bot()
    {
        await using var app = App(DateTime.UtcNow.AddDays(-1));
        using var client = app.CreateClient();

        var forged = Widget(123);
        forged["id"] = "124";
        (await client.PostAsJsonAsync("/api/pay/login", forged)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client.PostAsJsonAsync("/api/pay/login", Widget(123, DateTime.UtcNow.AddDays(-2))))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client.PostAsJsonAsync("/api/pay/request", new { plan = "Month" })).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        var stranger = await Json(await client.PostAsJsonAsync("/api/pay/login", Widget(Interlocked.Increment(ref _nextTelegramId))));
        stranger.GetProperty("knownUser").GetBoolean().Should().BeFalse();
        (await client.PostAsJsonAsync("/api/pay/request", new { plan = "Month" })).StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Test]
    public async Task While_paying_by_card_is_off_the_page_says_so_and_takes_no_requests()
    {
        await using var app = App(DateTime.UtcNow.AddDays(-1), enabled: false);
        var user = await NewUser(app);
        using var client = app.CreateClient();

        var state = await Json(await client.PostAsJsonAsync("/api/pay/login", Widget(user.TelegramId)));

        state.GetProperty("available").GetBoolean().Should().BeFalse();
        state.GetProperty("transfer").ValueKind.Should().Be(JsonValueKind.Null);
        (await client.PostAsJsonAsync("/api/pay/request", new { plan = "Month" })).StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Test]
    public async Task A_stars_purchase_is_recorded_and_after_the_rise_keeps_the_old_price_on_the_card_page()
    {
        var riseAt = DateTime.UtcNow.AddSeconds(2);
        await using var app = App(riseAt);
        var user = await NewUser(app);

        using (var miniApp = app.ClientFor(user.TelegramId))
            (await miniApp.PostAsJsonAsync("/api/miniapp/purchase", new { plan = "Year" })).EnsureSuccessStatusCode();

        await using (var scope = app.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ITraleDbContext>();
            var recorded = await db.AppEvents.SingleAsync(e => e.UserId == user.Id && e.Event == PriceSchedule.StarsInvoiceEvent);
            recorded.Target.Should().Be("year");
            recorded.CreatedAtUtc.Should().BeBefore(riseAt);
        }

        while (DateTime.UtcNow < riseAt) await Task.Delay(100);
        using var client = app.CreateClient();
        var state = await Json(await client.PostAsJsonAsync("/api/pay/login", Widget(user.TelegramId)));

        state.GetProperty("oldPrices").GetBoolean().Should().BeTrue();
        Price(state, "Year").Should().Be(1490);
    }
}
