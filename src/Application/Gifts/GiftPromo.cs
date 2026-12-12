using Application.CardPayments;
using Domain.Entities;

namespace Application.Gifts;

/// <summary>
/// New Year promo «Подари грузинский»: until <see cref="EndsAtUtc"/> (7 January 2027, 23:59 Tbilisi) half a year
/// and a year of Pro are sold as a gift for someone else, at the gift prices below. The same prices are open to
/// the buyer for themselves while the promo runs — unless their own price is lower (old prices kept for good,
/// the one-time discount): then they keep theirs (<see cref="SelfPrice"/>).
/// </summary>
public class GiftPromo
{
    /// <summary>The end: 8 January 2027, 00:00 Tbilisi (UTC+4) — the last minute to buy is 7 January, 23:59.</summary>
    public static readonly DateTime DefaultEndsAtUtc = new(2027, 1, 7, 20, 0, 0, DateTimeKind.Utc);

    /// <summary>New Year's midnight in Tbilisi: a gift can be set to open only then.</summary>
    public static readonly DateTime DefaultOpensAtUtc = new(2026, 12, 31, 20, 0, 0, DateTimeKind.Utc);

    public DateTime EndsAtUtc { get; init; } = DefaultEndsAtUtc;

    public DateTime NewYearUtc { get; init; } = DefaultOpensAtUtc;

    public bool IsOn(DateTime nowUtc) => nowUtc < EndsAtUtc;

    /// <summary>Whether the «открыть в полночь» choice still makes sense: New Year is still ahead.</summary>
    public bool CanOpenAtNewYear(DateTime nowUtc) => nowUtc < NewYearUtc;

    public static readonly IReadOnlyList<SubscriptionPlan> Plans = [SubscriptionPlan.HalfYear, SubscriptionPlan.Year];

    private static readonly IReadOnlyDictionary<SubscriptionPlan, (int Stars, int Rub, int Gel, int Days, string Title)> Prices =
        new Dictionary<SubscriptionPlan, (int, int, int, int, string)>
        {
            [SubscriptionPlan.HalfYear] = (549, 990, 33, 180, "Полгода"),
            [SubscriptionPlan.Year] = (999, 1790, 60, 365, "Год"),
        };

    public static bool IsGiftPlan(SubscriptionPlan plan) => Prices.ContainsKey(plan);

    public static int Stars(SubscriptionPlan plan) => Prices.TryGetValue(plan, out var p) ? p.Stars : 0;

    public static int Days(SubscriptionPlan plan) => Prices.TryGetValue(plan, out var p) ? p.Days : 0;

    /// <summary>«Год» / «Полгода» — as the gift is named to the receiver.</summary>
    public static string Title(SubscriptionPlan plan) => Prices.TryGetValue(plan, out var p) ? p.Title : plan.ToString();

    /// <summary>The gift price in whole units of a card currency; 0 — not sold.</summary>
    public static int CardPrice(string currency, SubscriptionPlan plan) =>
        !Prices.TryGetValue(plan, out var p) ? 0 : currency switch
        {
            CardCurrency.Rub => p.Rub,
            CardCurrency.Gel => p.Gel,
            _ => 0
        };

    /// <summary>What a person pays for <paramref name="plan"/> for themselves: their own price, or the gift price
    /// while the promo runs if that is lower. Stars when <paramref name="currency"/> is null.</summary>
    public int SelfPrice(SubscriptionPlan plan, int ownPrice, DateTime nowUtc, string? currency = null)
    {
        if (!IsOn(nowUtc) || !IsGiftPlan(plan)) return ownPrice;
        var promo = currency == null ? Stars(plan) : CardPrice(currency, plan);
        return promo > 0 && ownPrice > 0 && promo < ownPrice ? promo : ownPrice;
    }
}
