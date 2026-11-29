using Domain.Entities;

namespace Application.CardPayments;

/// <summary>
/// Configuration section <c>CardPayment</c>: paying for Pro by a bank transfer on the site, for people whose
/// card Telegram Stars refuse. The transfer details are prod secrets; while any of them is empty, or
/// <see cref="Enabled"/> is false, the page says that paying by card is unavailable for now.
/// Two price sets mirror the Stars ones: <see cref="PricesRub"/> — the old prices (before the rise and for
/// whoever keeps them), <see cref="RaisedPricesRub"/> — after <see cref="Application.MiniApp.PriceSchedule.RiseAtUtc"/>.
/// </summary>
public class CardPaymentOptions
{
    public const string Section = "CardPayment";

    public bool Enabled { get; init; }

    /// <summary>Phone number the transfer goes to by СБП, as shown to the person: "+7 900 000-00-00".</summary>
    public string SbpPhone { get; init; } = "";

    public string BankName { get; init; } = "";

    /// <summary>The recipient as the bank app shows them: "Дмитрий А.".</summary>
    public string RecipientName { get; init; } = "";

    /// <summary>The old prices: whole rubles per plan name (Month, Quarter, HalfYear, Year, Lifetime). 0 — not sold by card.</summary>
    public Dictionary<string, int> PricesRub { get; init; } = new();

    /// <summary>The prices after the rise, same shape as <see cref="PricesRub"/>.</summary>
    public Dictionary<string, int> RaisedPricesRub { get; init; } = new();

    /// <summary>
    /// Telegram ids, comma-separated, who keep the old prices on the card page — people who tried to pay
    /// with Stars before the rise, before such tries were recorded (<c>stars_invoice</c> app events).
    /// </summary>
    public string KeepOldPricesTelegramIds { get; init; } = "";

    public static readonly IReadOnlyDictionary<SubscriptionPlan, int> DefaultPricesRub = new Dictionary<SubscriptionPlan, int>
    {
        [SubscriptionPlan.Month] = 199,
        [SubscriptionPlan.Quarter] = 449,
        [SubscriptionPlan.HalfYear] = 799,
        [SubscriptionPlan.Year] = 1490,
        [SubscriptionPlan.Lifetime] = 1990,
    };

    /// <summary>Lifetime does not rise, as with Stars.</summary>
    public static readonly IReadOnlyDictionary<SubscriptionPlan, int> DefaultRaisedPricesRub = new Dictionary<SubscriptionPlan, int>
    {
        [SubscriptionPlan.Month] = 299,
        [SubscriptionPlan.Quarter] = 649,
        [SubscriptionPlan.HalfYear] = 1190,
        [SubscriptionPlan.Year] = 2190,
        [SubscriptionPlan.Lifetime] = 1990,
    };

    /// <summary>Price of the plan in whole rubles: from config, else the default; 0 — not sold by card.</summary>
    public int PriceRub(SubscriptionPlan plan, bool oldPrices) =>
        oldPrices ? Lookup(PricesRub, DefaultPricesRub, plan) : Lookup(RaisedPricesRub, DefaultRaisedPricesRub, plan);

    public bool KeepsOldPrices(long telegramId) => KeepOldPricesIds().Contains(telegramId);

    public IReadOnlySet<long> KeepOldPricesIds() =>
        (KeepOldPricesTelegramIds ?? "")
        .Split([',', ';', ' ', '\n'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
        .Select(s => long.TryParse(s, out var id) ? id : 0)
        .Where(id => id > 0)
        .ToHashSet();

    public bool IsComplete =>
        Enabled
        && !string.IsNullOrWhiteSpace(SbpPhone)
        && !string.IsNullOrWhiteSpace(BankName)
        && !string.IsNullOrWhiteSpace(RecipientName);

    private static int Lookup(Dictionary<string, int>? configured, IReadOnlyDictionary<SubscriptionPlan, int> defaults,
        SubscriptionPlan plan)
    {
        foreach (var (name, price) in configured ?? [])
        {
            if (Enum.TryParse<SubscriptionPlan>(name, true, out var parsed) && parsed == plan)
            {
                return Math.Max(price, 0);
            }
        }

        return defaults.GetValueOrDefault(plan);
    }
}

/// <summary>Who approves card payments: the bot owner (<c>BotConfiguration.OwnerTelegramId</c>).</summary>
public record CardPaymentOwner(long TelegramId);
