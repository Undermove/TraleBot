using System.Security.Cryptography;
using Application.Common;
using Application.MiniApp;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Application.Gifts;

public enum CreateGiftOutcome { Created, PromoOver, UnknownPlan }

public record CreateGiftResult(CreateGiftOutcome Outcome, GiftCode? Gift = null);

public enum GiftPaidOutcome { Paid, AlreadyPaid, NotFound }

/// <param name="BuyerUntilUtc">The buyer's Pro after the bonus days; null — nothing changed (Lifetime).</param>
public record GiftPaidResult(GiftPaidOutcome Outcome, GiftCode? Gift = null, DateTime? BuyerUntilUtc = null);

public enum RedeemGiftOutcome { Redeemed, AlreadyYours, NotYetOpen, OwnGift, Used, NotFound }

/// <param name="AccessUntilUtc">The receiver's Pro after redeeming (Redeemed, AlreadyYours).</param>
public record RedeemGiftResult(RedeemGiftOutcome Outcome, GiftCode? Gift = null, DateTime? AccessUntilUtc = null);

/// <summary>
/// Gifts of Pro (<see cref="GiftCode"/>): the order made before paying, the payment that makes the code work
/// and gives the buyer <see cref="GiverBonusDays"/>, redeeming by the receiver.
/// </summary>
public class GiftService(ITraleDbContext db, GiftPromo promo, ILoggerFactory loggerFactory)
{
    public const int GiverBonusDays = 30;
    public const int MaxWishLength = 140;
    public const string LinkPrefix = "gift_";

    /// <summary>The Stars invoice payload of a gift. Starts like every Stars Pro payload so the checkout takes it.</summary>
    public const string StarsPayloadPrefix = "Stars_Pro_Gift_";

    /// <summary>Card payments and Stars payments of gifts are recorded with this payload prefix: not the buyer's own Pro.</summary>
    public const string PaymentPayloadPrefix = "Gift_Pro_";

    /// <summary>The text that goes with the link and the card.</summary>
    public const string ShareText = "Тебе подарили грузинский! გილოცავთ ახალ წელს! (гилоцавт ахал целс!)";

    private const string Alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private const int CodeLength = 8;

    private readonly ILogger _logger = loggerFactory.CreateLogger<GiftService>();

    public GiftPromo Promo => promo;

    public static string StarsPayload(Guid giftId) => StarsPayloadPrefix + giftId.ToString("N");

    public static bool TryParseStarsPayload(string? payload, out Guid giftId)
    {
        giftId = Guid.Empty;
        return payload != null
               && payload.StartsWith(StarsPayloadPrefix, StringComparison.Ordinal)
               && Guid.TryParseExact(payload[StarsPayloadPrefix.Length..], "N", out giftId);
    }

    /// <summary>The code from a <c>/start</c> or <c>startapp</c> payload <c>gift_&lt;code&gt;</c>; null — not a gift link.</summary>
    public static string? CodeFromLink(string? payload)
    {
        if (payload == null || !payload.StartsWith(LinkPrefix, StringComparison.OrdinalIgnoreCase)) return null;
        var code = Normalize(payload[LinkPrefix.Length..]);
        return code.Length is > 0 and <= 16 && code.All(char.IsAsciiLetterOrDigit) ? code : null;
    }

    public static string Link(string botName, string code) => $"https://t.me/{botName}?start={LinkPrefix}{code}";

    public static string Normalize(string? code) => (code ?? "").Trim().ToUpperInvariant();

    /// <summary>The gift the buyer is about to pay for. Its code works only once it is paid.</summary>
    public async Task<CreateGiftResult> CreateOrderAsync(User buyer, SubscriptionPlan plan, string? wish, bool openAtNewYear,
        string? buyerName, DateTime nowUtc, CancellationToken ct)
    {
        if (!promo.IsOn(nowUtc)) return new(CreateGiftOutcome.PromoOver);
        if (!GiftPromo.IsGiftPlan(plan)) return new(CreateGiftOutcome.UnknownPlan);

        var gift = new GiftCode
        {
            Id = Guid.NewGuid(),
            BuyerUserId = buyer.Id,
            BuyerName = Trim(buyerName, 64),
            Plan = plan,
            Days = GiftPromo.Days(plan),
            Wish = Trim(wish, MaxWishLength),
            OpensAtUtc = openAtNewYear && promo.CanOpenAtNewYear(nowUtc) ? promo.NewYearUtc : null,
            CreatedAtUtc = nowUtc,
        };

        for (var attempt = 0; ; attempt++)
        {
            gift.Code = NewCode();
            if (await db.GiftCodes.AnyAsync(g => g.Code == gift.Code, ct)) continue;
            db.GiftCodes.Add(gift);
            try
            {
                await db.SaveChangesAsync(ct);
                _logger.LogInformation("Gift order {GiftId} by user {UserId}: {Plan}", gift.Id, buyer.Id, plan);
                return new(CreateGiftOutcome.Created, gift);
            }
            catch (DbUpdateException e) when (attempt < 3)
            {
                _logger.LogWarning(e, "Gift code clashed with another one; retrying");
                db.Entry(gift).State = EntityState.Detached;
            }
        }
    }

    /// <summary>
    /// The gift is paid: its code starts to work, the payment is recorded for the buyer (payload
    /// <see cref="PaymentPayloadPrefix"/>), and the buyer gets <see cref="GiverBonusDays"/> of Pro from the end of
    /// what they have. A repeated payment update with the same charge changes nothing.
    /// </summary>
    public async Task<GiftPaidResult> CompletePurchaseAsync(Guid giftId, string chargeId, int amount, string currency,
        DateTime nowUtc, CancellationToken ct, DateTime? purchasedAtUtc = null)
    {
        var gift = await db.GiftCodes.FirstOrDefaultAsync(g => g.Id == giftId, ct);
        if (gift == null)
        {
            _logger.LogError("Gift {GiftId} paid by {ChargeId}, but there is no such gift", giftId, chargeId);
            return new(GiftPaidOutcome.NotFound);
        }

        if (gift.PaymentChargeId == chargeId) return new(GiftPaidOutcome.AlreadyPaid, gift);

        if (gift.PaidAtUtc != null)
        {
            // The same order paid a second time (two invoices opened): the money buys a second gift, not nothing.
            var again = await db.GiftCodes.FirstOrDefaultAsync(g => g.PaymentChargeId == chargeId, ct);
            if (again != null) return new(GiftPaidOutcome.AlreadyPaid, again);
            var copy = new GiftCode
            {
                Id = Guid.NewGuid(),
                BuyerUserId = gift.BuyerUserId,
                BuyerName = gift.BuyerName,
                Plan = gift.Plan,
                Days = gift.Days,
                Wish = gift.Wish,
                OpensAtUtc = gift.OpensAtUtc,
                CreatedAtUtc = nowUtc,
                Code = await FreeCodeAsync(ct),
            };
            db.GiftCodes.Add(copy);
            await db.SaveChangesAsync(ct);
            _logger.LogWarning("Gift {GiftId} paid twice; the second payment {ChargeId} made gift {CopyId}", gift.Id, chargeId, copy.Id);
            gift = copy;
        }

        if (!await db.TryMarkGiftPaidAsync(gift.Id, chargeId, nowUtc, ct))
        {
            await db.Entry(gift).ReloadAsync(ct);
            return new(GiftPaidOutcome.AlreadyPaid, gift);
        }

        await db.Entry(gift).ReloadAsync(ct);
        var buyer = await db.Users.FirstAsync(u => u.Id == gift.BuyerUserId, ct);
        if (!await db.Payments.AnyAsync(p => p.TelegramPaymentChargeId == chargeId, ct))
        {
            db.Payments.Add(new Payment
            {
                Id = Guid.NewGuid(),
                UserId = buyer.Id,
                TelegramPaymentChargeId = chargeId,
                PayloadId = PaymentPayloadPrefix + gift.Plan,
                Plan = gift.Plan,
                Amount = amount,
                Currency = currency,
                PurchasedAtUtc = purchasedAtUtc ?? nowUtc,
            });
        }

        var until = GiveProDays(buyer, GiverBonusDays, SubscriptionPlan.Month, nowUtc);
        await db.SaveChangesAsync(ct);
        _logger.LogInformation("Gift {GiftId} paid ({Plan}); buyer {UserId} Pro until {Until}", gift.Id, gift.Plan, buyer.Id, until);
        return new(GiftPaidOutcome.Paid, gift, until);
    }

    /// <summary>The receiver opens the gift: the days are theirs, once; never the buyer's own gift, never before it opens.</summary>
    public async Task<RedeemGiftResult> RedeemAsync(User receiver, string? code, DateTime nowUtc, CancellationToken ct)
    {
        var normalized = Normalize(code);
        var gift = normalized.Length == 0 ? null : await db.GiftCodes.FirstOrDefaultAsync(g => g.Code == normalized, ct);
        if (gift is not { PaidAtUtc: not null }) return new(RedeemGiftOutcome.NotFound);
        if (gift.RedeemedByUserId == receiver.Id) return new(RedeemGiftOutcome.AlreadyYours, gift, receiver.SubscribedUntil);
        if (gift.RedeemedByUserId != null) return new(RedeemGiftOutcome.Used, gift);
        if (gift.BuyerUserId == receiver.Id) return new(RedeemGiftOutcome.OwnGift, gift);
        if (gift.OpensAtUtc is { } opensAt && opensAt > nowUtc) return new(RedeemGiftOutcome.NotYetOpen, gift);

        if (!await db.TryRedeemGiftAsync(gift.Id, receiver.Id, nowUtc, ct))
        {
            await db.Entry(gift).ReloadAsync(ct);
            return gift.RedeemedByUserId == receiver.Id
                ? new(RedeemGiftOutcome.AlreadyYours, gift, receiver.SubscribedUntil)
                : new(RedeemGiftOutcome.Used, gift);
        }

        await db.Entry(gift).ReloadAsync(ct);
        var until = GiveProDays(receiver, gift.Days, gift.Plan, nowUtc);
        await db.SaveChangesAsync(ct);
        _logger.LogInformation("Gift {GiftId} redeemed by {UserId}: Pro until {Until}", gift.Id, receiver.Id, until);
        return new(RedeemGiftOutcome.Redeemed, gift, until ?? receiver.SubscribedUntil);
    }

    /// <summary>The buyer's paid gifts, newest first.</summary>
    public Task<List<GiftCode>> PaidByAsync(Guid buyerId, CancellationToken ct) =>
        db.GiftCodes
            .Where(g => g.BuyerUserId == buyerId && g.PaidAtUtc != null)
            .OrderByDescending(g => g.PaidAtUtc)
            .ToListAsync(ct);

    public Task<GiftCode?> FindAsync(Guid giftId, CancellationToken ct) =>
        db.GiftCodes.FirstOrDefaultAsync(g => g.Id == giftId, ct);

    /// <summary>
    /// Adds <paramref name="days"/> of Pro on top of what the person has — the same rule as a purchase
    /// (<c>ActivateProStars</c>): from the end of a running subscription, or of a running trial for someone who has
    /// not paid before, else from now. The plan label follows <see cref="SubscriptionPlans.KeptPlan"/>.
    /// Lifetime: nothing to add (null).
    /// </summary>
    public static DateTime? GiveProDays(User user, int days, SubscriptionPlan plan, DateTime nowUtc)
    {
        if (days <= 0 || user.IsLifetime) return null;
        var wasPro = user.IsPro;
        var startFrom = nowUtc;
        if (wasPro && user.SubscribedUntil is { } until && until > startFrom) startFrom = until;
        if (!wasPro && user.TrialEndsAtUtc > startFrom) startFrom = user.TrialEndsAtUtc;
        user.SubscriptionPlan = SubscriptionPlans.KeptPlan(user, plan, nowUtc);
        user.IsPro = true;
        user.ProPurchasedAtUtc ??= nowUtc;
        user.SubscribedUntil = startFrom.AddDays(days);
        return user.SubscribedUntil;
    }

    private async Task<string> FreeCodeAsync(CancellationToken ct)
    {
        while (true)
        {
            var code = NewCode();
            if (!await db.GiftCodes.AnyAsync(g => g.Code == code, ct)) return code;
        }
    }

    private static string NewCode()
    {
        Span<char> chars = stackalloc char[CodeLength];
        for (var i = 0; i < CodeLength; i++) chars[i] = Alphabet[RandomNumberGenerator.GetInt32(Alphabet.Length)];
        return new string(chars);
    }

    private static string? Trim(string? value, int max)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var t = value.Trim();
        return t.Length > max ? t[..max] : t;
    }
}
