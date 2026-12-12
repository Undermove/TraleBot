using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Application.CardPayments;
using Application.Gifts;
using Application.MiniApp;
using Domain.Entities;
using Infrastructure.Telegram;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting;

namespace Trale.Controllers;

/// <summary>
/// <c>tralebot.com/pay</c> — paying for Pro by a bank transfer, for people whose card Telegram Stars refuse.
/// The page itself is the mini-app's build (it draws <c>PayScreen</c> on this path); the steps go through
/// <c>/api/pay/*</c>: log in with the Telegram Login Widget, pick the card (Russian — rubles by СБП, Georgian —
/// lari by IBAN) and a plan, transfer the exact sum, upload the receipt. The owner approves in the bot (<c>CardPaymentDecisionCommand</c>). Nothing of this
/// is shown inside Telegram: there Pro is sold for Stars only.
/// </summary>
public class PayController(CardPaymentService payments, GiftService gifts, BotConfiguration bot, IWebHostEnvironment env) : Controller
{
    public const string CookieName = "tb_pay";
    public const long MaxReceiptBytes = 10 * 1024 * 1024;

    /// <summary>The page: the same index.html as the root; the app sees the path and draws the payment page.</summary>
    [HttpGet("/pay")]
    public IActionResult Page()
    {
        var index = Path.Combine(env.WebRootPath ?? "", "index.html");
        if (!System.IO.File.Exists(index)) return NotFound();
        Response.Headers.CacheControl = "no-cache";
        return PhysicalFile(index, "text/html; charset=utf-8");
    }

    [HttpGet("/api/pay/state")]
    public async Task<IActionResult> State(CancellationToken ct) => Ok(await BuildStateAsync(ReadSession(), ct));

    /// <summary>What the Telegram Login Widget handed the page, as is: every field, including <c>hash</c>.</summary>
    [HttpPost("/api/pay/login")]
    public async Task<IActionResult> Login([FromBody] Dictionary<string, string?> fields, CancellationToken ct)
    {
        var clean = fields.Where(f => f.Value != null).ToDictionary(f => f.Key, f => f.Value!);
        var user = TelegramLoginWidget.Verify(clean, bot.Token, DateTime.UtcNow);
        if (user == null) return Unauthorized(new { error = "bad_login" });

        return await SignInAsync(user, ct);
    }

    /// <summary>The stand only: logs in as any Telegram id, for trying the page without the widget (it works on tralebot.com only).</summary>
    [HttpPost("/api/pay/dev-login")]
    public async Task<IActionResult> DevLogin([FromBody] DevLoginRequest request, CancellationToken ct)
    {
        if (!IsStand()) return NotFound();
        return await SignInAsync(new TelegramLoginUser(request.TelegramId, request.Name ?? "Тест", null, request.Username), ct);
    }

    public record DevLoginRequest(long TelegramId, string? Name, string? Username);

    [HttpPost("/api/pay/logout")]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        Response.Cookies.Delete(CookieName, CookieOptions());
        return Ok(await BuildStateAsync(null, ct));
    }

    /// <summary><paramref name="Currency"/>: "RUB" or "GEL"; empty — rubles (the page before lari).</summary>
    /// <param name="Gift">Pays for a gift (promo «Подари грузинский»), with an optional <paramref name="Wish"/> and opening at New Year.</param>
    public record CreateRequest(string Plan, string? Currency = null, bool Gift = false, string? Wish = null, bool OpenAtNewYear = false);

    [HttpPost("/api/pay/request")]
    public async Task<IActionResult> Create([FromBody] CreateRequest body, CancellationToken ct)
    {
        var session = ReadSession();
        if (session == null) return Unauthorized(new { error = "no_session" });
        if (!Enum.TryParse<SubscriptionPlan>(body.Plan, true, out var plan)) return BadRequest(new { error = "unknown_plan" });
        var currency = CardCurrency.Rub;
        if (!string.IsNullOrWhiteSpace(body.Currency) && !CardCurrency.TryParse(body.Currency, out currency))
            return BadRequest(new { error = "unknown_currency" });

        var gift = body.Gift ? new CardGiftOrder(body.Wish, body.OpenAtNewYear) : null;
        var result = await payments.CreateAsync(session.TelegramId, plan, currency, gift, session.Name, session.Username,
            DateTime.UtcNow, Random.Shared, ct);
        return result.Outcome switch
        {
            CreateCardPaymentOutcome.Unavailable => Conflict(new { error = "unavailable" }),
            CreateCardPaymentOutcome.UnknownUser => Conflict(new { error = "unknown_user" }),
            CreateCardPaymentOutcome.UnknownPlan => BadRequest(new { error = "unknown_plan" }),
            CreateCardPaymentOutcome.AlreadyLifetime => Conflict(new { error = "already_lifetime" }),
            CreateCardPaymentOutcome.PromoOver => Conflict(new { error = "promo_over" }),
            _ => Ok(await BuildStateAsync(session, ct))
        };
    }

    [HttpPost("/api/pay/receipt")]
    [RequestSizeLimit(MaxReceiptBytes + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = MaxReceiptBytes + 64 * 1024)]
    public async Task<IActionResult> Receipt(IFormFile? file, CancellationToken ct)
    {
        var session = ReadSession();
        if (session == null) return Unauthorized(new { error = "no_session" });
        if (file == null || file.Length == 0) return BadRequest(new { error = "no_file" });
        if (file.Length > MaxReceiptBytes) return BadRequest(new { error = "too_large" });

        await using var content = new MemoryStream();
        await file.CopyToAsync(content, ct);
        var type = ReceiptType.Detect(content.GetBuffer().AsSpan(0, (int)content.Length));
        if (type == null) return BadRequest(new { error = "bad_type" });

        content.Position = 0;
        var outcome = await payments.AttachReceiptAsync(session.TelegramId, content,
            $"receipt-{DateTime.UtcNow:yyyyMMdd-HHmm}.{type.Value.Extension}", type.Value.Kind, DateTime.UtcNow, ct);
        return outcome == ReceiptOutcome.NoPendingRequest
            ? Conflict(new { error = "no_request" })
            : Ok(await BuildStateAsync(session, ct));
    }

    private async Task<IActionResult> SignInAsync(TelegramLoginUser user, CancellationToken ct)
    {
        var token = PaySession.Issue(user, bot.Token, DateTime.UtcNow);
        Response.Cookies.Append(CookieName, token, CookieOptions());
        return Ok(await BuildStateAsync(PaySession.Read(token, bot.Token, DateTime.UtcNow), ct));
    }

    private PaySession.Data? ReadSession() =>
        PaySession.Read(Request.Cookies[CookieName], bot.Token, DateTime.UtcNow);

    private CookieOptions CookieOptions() => new()
    {
        HttpOnly = true,
        Secure = !IsStand(),
        SameSite = SameSiteMode.Lax,
        Path = "/",
        MaxAge = PaySession.Lifetime,
    };

    private bool IsStand() => env.IsEnvironment("local") || env.IsDevelopment();

    private async Task<object> BuildStateAsync(PaySession.Data? session, CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var available = payments.IsAvailable;
        var user = session == null ? null : await payments.FindUserAsync(session.TelegramId, ct);
        var request = user == null ? null : await payments.CurrentAsync(user.Id, now, ct);
        var options = payments.Options;
        // The prices this person sees: those of their pending request (fixed when it was made), else the
        // mini-app's rules for them now. Before logging in — the prices for everyone.
        var oldPrices = request is { Status: CardPaymentStatus.Pending }
            ? request.UsesOldPrices
            : user != null
                ? await payments.UsesOldPricesAsync(user, now, ct)
                : !payments.Schedule.HasRisen(now);
        var currencies = available ? payments.Currencies : [];
        var plans = currencies.SelectMany(c => payments.PlansAt(oldPrices, c, now)).ToList();
        var giftPlans = currencies.SelectMany(c => payments.GiftPlans(c, now)).ToList();
        var promo = payments.GiftPromo;
        var gift = request?.GiftCodeId is { } giftId ? await gifts.FindAsync(giftId, ct) : null;

        return new
        {
            available,
            botUsername = bot.BotName,
            currencies,
            plans = plans.Select(p => new
            {
                plan = p.Plan.ToString(),
                title = p.Title,
                currency = p.Currency,
                price = p.PriceRub,
                // The price for everyone after the rise — shown crossed out when this person pays less.
                regularPrice = p.RegularPriceRub,
            }),
            // The gift promo: plans with gift prices, until when; empty after the promo.
            giftPlans = giftPlans.Select(p => new { plan = p.Plan.ToString(), title = p.Title, currency = p.Currency, price = p.PriceRub }),
            giftPromo = promo.IsOn(now)
                ? new { endsAtUtc = promo.EndsAtUtc, newYearUtc = promo.NewYearUtc, canOpenAtNewYear = promo.CanOpenAtNewYear(now) }
                : null,
            oldPrices,
            session = session == null ? null : new { name = session.Name, username = session.Username },
            knownUser = user != null,
            request = request == null
                ? null
                : new
                {
                    id = request.Id,
                    plan = request.Plan.ToString(),
                    planTitle = SubscriptionPlans.ByPlan(request.Plan)?.Title ?? request.Plan.ToString(),
                    currency = request.Currency,
                    amount = CardPaymentAmounts.Format(request.AmountKopecks),
                    status = request.Status.ToString().ToLowerInvariant(),
                    receiptSent = request.ReceiptUploadedAtUtc != null,
                    createdAtUtc = request.CreatedAtUtc,
                    decidedAtUtc = request.DecidedAtUtc,
                    isGift = request.GiftCodeId != null,
                    // The link to send, once the gift is paid.
                    giftLink = gift?.PaidAtUtc != null ? GiftService.Link(bot.BotName, gift.Code) : null,
                },
            // The transfer details only to someone logged in, and only while paying by card is on.
            transfer = available && user != null && currencies.Contains(CardCurrency.Rub)
                ? new { phone = options.SbpPhone, bank = options.BankName, recipient = options.RecipientName }
                : null,
            transferGel = available && user != null && currencies.Contains(CardCurrency.Gel)
                ? new { iban = options.GelIban, bank = options.GelBankName, recipient = options.GelRecipient }
                : null,
            proUntilUtc = user?.SubscribedUntil,
            isLifetime = user?.IsLifetime ?? false,
        };
    }
}

/// <summary>What a receipt is, by its first bytes — not by the name or the type the browser claims.</summary>
public static class ReceiptType
{
    public static (string Extension, ReceiptKind Kind)? Detect(ReadOnlySpan<byte> head)
    {
        if (head.Length >= 3 && head[0] == 0xFF && head[1] == 0xD8 && head[2] == 0xFF) return ("jpg", ReceiptKind.Photo);
        if (head.Length >= 8 && head[..8].SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A })) return ("png", ReceiptKind.Photo);
        if (head.Length >= 12 && head[..4].SequenceEqual("RIFF"u8) && head[8..12].SequenceEqual("WEBP"u8)) return ("webp", ReceiptKind.Document);
        if (head.Length >= 5 && head[..5].SequenceEqual("%PDF-"u8)) return ("pdf", ReceiptKind.Document);
        return null;
    }
}
