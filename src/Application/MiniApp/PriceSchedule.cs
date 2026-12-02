using Application.Common;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Application.MiniApp;

/// <summary>
/// Prices go up on <see cref="RiseAtUtc"/> — 1 December 2026, 00:00 Tbilisi — from
/// <see cref="SubscriptionPlanInfo.StarsPrice"/> to <see cref="SubscriptionPlans.RaisedPrice"/> (about +50%).
/// Whoever paid before that keeps the old prices for good: a thank-you to the first buyers.
/// Until the rise everybody pays the old prices and the paywall says when they go up.
/// A newcomer who studies in earnest gets the old prices for <see cref="OfferLasts"/> on day 7
/// (<see cref="Notifications.FirstWeekNudgeService"/>, trigger <see cref="OfferSource"/>).
/// </summary>
public class PriceSchedule
{
    public static readonly DateTime DefaultRiseAtUtc = new(2026, 11, 30, 20, 0, 0, DateTimeKind.Utc);

    public DateTime RiseAtUtc { get; init; } = DefaultRiseAtUtc;

    public bool HasRisen(DateTime nowUtc) => nowUtc >= RiseAtUtc;

    /// <summary>The offer of the old prices to a newcomer who studies in earnest; its trigger row's
    /// <c>LastSentAt</c> is when it was made.</summary>
    public const string OfferSource = "engaged_offer";
    public static readonly TimeSpan OfferLasts = TimeSpan.FromHours(72);

    /// <summary>Until when this person's offer of the old prices runs; null — no offer running.</summary>
    public async Task<DateTime?> OfferEndsAtAsync(ITraleDbContext db, long telegramId, DateTime nowUtc, CancellationToken ct)
    {
        var madeAt = await db.NotificationTriggers
            .Where(t => t.UserId == telegramId && t.Source == OfferSource)
            .Select(t => (DateTime?)t.LastSentAt)
            .FirstOrDefaultAsync(ct);
        return madeAt is { } at && at + OfferLasts > nowUtc ? at + OfferLasts : null;
    }

    /// <summary>
    /// App event written when a Stars invoice link is made for a person (<c>Target</c> — the plan). A try
    /// before the rise keeps the old prices on the card page (<c>tralebot.com/pay</c>): the person wanted to
    /// buy in time but Stars refused their card.
    /// </summary>
    public const string StarsInvoiceEvent = "stars_invoice";

    /// <summary>A payment before the rise that was not refunded — the old prices stay for this person.</summary>
    public Task<bool> KeepsOldPricesAsync(ITraleDbContext db, Guid userId, CancellationToken ct) =>
        db.Payments.AnyAsync(p => p.UserId == userId && p.RefundedAtUtc == null && p.PurchasedAtUtc < RiseAtUtc, ct);

    /// <summary>What this person pays for the plan now, before a personal discount.</summary>
    public int PriceFor(SubscriptionPlanInfo plan, DateTime nowUtc, bool keepsOldPrices) =>
        keepsOldPrices || !HasRisen(nowUtc) ? plan.StarsPrice : SubscriptionPlans.RaisedPrice(plan);

    /// <summary>
    /// The one-time discount to whoever answered «Дорого» to «Что смутило?» at the paywall
    /// (<see cref="Feedback.PaywallFollowUpService"/>): this much off any plan, on top of whatever price the person
    /// has (old prices for good, the old-prices offer or the raised ones), for <see cref="DeclineDiscountLasts"/>.
    /// </summary>
    public const int DeclineDiscountPercent = 30;
    public static readonly TimeSpan DeclineDiscountLasts = TimeSpan.FromHours(48);

    public static int WithDeclineDiscount(int stars) =>
        (int)Math.Round(stars * (100 - DeclineDiscountPercent) / 100m, MidpointRounding.AwayFromZero);

    /// <summary>Whether <paramref name="stars"/> is what the discount makes of the plan — at the old price or the raised one.
    /// That is how a payment tells it used the discount: the invoice carries the plan only.</summary>
    public static bool IsDeclineDiscountPrice(SubscriptionPlanInfo plan, int stars) =>
        stars == WithDeclineDiscount(plan.StarsPrice) || stars == WithDeclineDiscount(SubscriptionPlans.RaisedPrice(plan));

    /// <summary>Until when this person's discount runs; null — never given, used or over.</summary>
    public Task<DateTime?> DiscountEndsAtAsync(ITraleDbContext db, Guid userId, DateTime nowUtc, CancellationToken ct) =>
        db.PaywallFollowUps
            .Where(f => f.UserId == userId && f.Kind == PaywallFollowUpKind.Discount && f.DoneAtUtc == null && f.DueAtUtc > nowUtc)
            .Select(f => (DateTime?)f.DueAtUtc)
            .FirstOrDefaultAsync(ct);

    /// <summary>Everything that decides this person's prices now — the cards on the paywall and the invoice read the same.</summary>
    public async Task<PriceQuote> QuoteAsync(ITraleDbContext db, User user, DateTime nowUtc, CancellationToken ct)
    {
        var keepsOldPrices = await KeepsOldPricesAsync(db, user.Id, ct);
        // The offer of the old prices to a newcomer who studies in earnest — it matters only after the rise.
        var offerEndsAt = !keepsOldPrices && HasRisen(nowUtc) ? await OfferEndsAtAsync(db, user.TelegramId, nowUtc, ct) : null;
        var discountEndsAt = await DiscountEndsAtAsync(db, user.Id, nowUtc, ct);
        return new PriceQuote(this, nowUtc, keepsOldPrices, offerEndsAt, discountEndsAt);
    }
}

/// <summary>One person's prices at one moment.</summary>
/// <param name="KeepsOldPrices">Paid before the rise — the old prices for good.</param>
/// <param name="OfferEndsAtUtc">The old prices for a while, offered to a newcomer who studies in earnest; null — none running.</param>
/// <param name="DiscountEndsAtUtc">The one-time discount after «Дорого»; null — none running.</param>
public record PriceQuote(PriceSchedule Schedule, DateTime NowUtc, bool KeepsOldPrices, DateTime? OfferEndsAtUtc, DateTime? DiscountEndsAtUtc)
{
    /// <summary>The price without the discount — the one a card shows crossed out while the discount runs.</summary>
    public int FullPrice(SubscriptionPlanInfo plan) => Schedule.PriceFor(plan, NowUtc, KeepsOldPrices || OfferEndsAtUtc != null);

    /// <summary>What the person pays for the plan now.</summary>
    public int Price(SubscriptionPlanInfo plan) =>
        DiscountEndsAtUtc != null ? PriceSchedule.WithDeclineDiscount(FullPrice(plan)) : FullPrice(plan);
}
