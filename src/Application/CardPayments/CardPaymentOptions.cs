using Domain.Entities;

namespace Application.CardPayments;

/// <summary>
/// Configuration section <c>CardPayment</c>: paying for Pro by a bank transfer on the site, for people whose
/// card Telegram Stars refuse. Two ways, each on only while its transfer details (prod secrets) are all set:
/// rubles by СБП (<see cref="SbpPhone"/>…) and lari by IBAN from a Georgian bank (<see cref="GelIban"/>…).
/// While neither is complete, or <see cref="Enabled"/> is false, the page says that paying by card is unavailable.
/// Two price sets per currency mirror the Stars ones: <see cref="PricesRub"/> / <see cref="PricesGel"/> — the
/// old prices (before the rise and for whoever keeps them), <see cref="RaisedPricesRub"/> / <see cref="RaisedPricesGel"/>
/// — after <see cref="Application.MiniApp.PriceSchedule.RiseAtUtc"/>.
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

    /// <summary>IBAN of the Georgian account lari go to: "GE00TB0000000000000000".</summary>
    public string GelIban { get; init; } = "";

    /// <summary>The Georgian bank, as shown to the person: "TBC Bank".</summary>
    public string GelBankName { get; init; } = "";

    /// <summary>The recipient of a lari transfer, in Latin letters as the bank has it; empty — <see cref="RecipientName"/>.</summary>
    public string GelRecipientName { get; init; } = "";

    public string GelRecipient => string.IsNullOrWhiteSpace(GelRecipientName) ? RecipientName : GelRecipientName;

    /// <summary>The old prices: whole rubles per plan name (Month, Quarter, HalfYear, Year; Lifetime is not sold). 0 — not sold by card.</summary>
    public Dictionary<string, int> PricesRub { get; init; } = new();

    /// <summary>The prices after the rise, same shape as <see cref="PricesRub"/>.</summary>
    public Dictionary<string, int> RaisedPricesRub { get; init; } = new();

    /// <summary>The old prices in whole lari, same shape as <see cref="PricesRub"/>.</summary>
    public Dictionary<string, int> PricesGel { get; init; } = new();

    /// <summary>The lari prices after the rise.</summary>
    public Dictionary<string, int> RaisedPricesGel { get; init; } = new();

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
    };

    public static readonly IReadOnlyDictionary<SubscriptionPlan, int> DefaultRaisedPricesRub = new Dictionary<SubscriptionPlan, int>
    {
        [SubscriptionPlan.Month] = 299,
        [SubscriptionPlan.Quarter] = 649,
        [SubscriptionPlan.HalfYear] = 1190,
        [SubscriptionPlan.Year] = 2190,
    };

    public static readonly IReadOnlyDictionary<SubscriptionPlan, int> DefaultPricesGel = new Dictionary<SubscriptionPlan, int>
    {
        [SubscriptionPlan.Month] = 7,
        [SubscriptionPlan.Quarter] = 15,
        [SubscriptionPlan.HalfYear] = 27,
        [SubscriptionPlan.Year] = 50,
    };

    public static readonly IReadOnlyDictionary<SubscriptionPlan, int> DefaultRaisedPricesGel = new Dictionary<SubscriptionPlan, int>
    {
        [SubscriptionPlan.Month] = 10,
        [SubscriptionPlan.Quarter] = 22,
        [SubscriptionPlan.HalfYear] = 40,
        [SubscriptionPlan.Year] = 75,
    };

    /// <summary>Price of the plan in whole rubles: from config, else the default; 0 — not sold by card.</summary>
    public int PriceRub(SubscriptionPlan plan, bool oldPrices) => Price(CardCurrency.Rub, plan, oldPrices);

    /// <summary>Price of the plan in whole units of <paramref name="currency"/>: from config, else the default; 0 — not sold.</summary>
    public int Price(string currency, SubscriptionPlan plan, bool oldPrices) => currency switch
    {
        CardCurrency.Rub => oldPrices ? Lookup(PricesRub, DefaultPricesRub, plan) : Lookup(RaisedPricesRub, DefaultRaisedPricesRub, plan),
        CardCurrency.Gel => oldPrices ? Lookup(PricesGel, DefaultPricesGel, plan) : Lookup(RaisedPricesGel, DefaultRaisedPricesGel, plan),
        _ => 0
    };

    /// <summary>The currencies whose transfer details are all set, rubles first.</summary>
    public IReadOnlyList<string> Currencies() =>
        new[] { (CardCurrency.Rub, IsRubComplete), (CardCurrency.Gel, IsGelComplete) }
            .Where(c => c.Item2)
            .Select(c => c.Item1)
            .ToList();

    public bool KeepsOldPrices(long telegramId) => KeepOldPricesIds().Contains(telegramId);

    public IReadOnlySet<long> KeepOldPricesIds() =>
        (KeepOldPricesTelegramIds ?? "")
        .Split([',', ';', ' ', '\n'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
        .Select(s => long.TryParse(s, out var id) ? id : 0)
        .Where(id => id > 0)
        .ToHashSet();

    /// <summary>At least one way to pay is on.</summary>
    public bool IsComplete => IsRubComplete || IsGelComplete;

    public bool IsRubComplete =>
        Enabled
        && !string.IsNullOrWhiteSpace(SbpPhone)
        && !string.IsNullOrWhiteSpace(BankName)
        && !string.IsNullOrWhiteSpace(RecipientName);

    public bool IsGelComplete =>
        Enabled
        && !string.IsNullOrWhiteSpace(GelIban)
        && !string.IsNullOrWhiteSpace(GelBankName)
        && !string.IsNullOrWhiteSpace(GelRecipient);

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

/// <summary>The currencies a card payment takes: rubles by СБП, lari by IBAN from a Georgian bank.</summary>
public static class CardCurrency
{
    public const string Rub = "RUB";
    public const string Gel = "GEL";

    public static bool TryParse(string? value, out string currency)
    {
        currency = (value ?? "").Trim().ToUpperInvariant() switch
        {
            Rub => Rub,
            Gel => Gel,
            _ => ""
        };
        return currency.Length > 0;
    }

    public static string Symbol(string currency) => currency == Gel ? "₾" : "₽";
}

/// <summary>Who approves card payments: the bot owner (<c>BotConfiguration.OwnerTelegramId</c>); and the bot's
/// username, for the link of a gift paid by card.</summary>
public record CardPaymentOwner(long TelegramId, string BotName = "trale_bot");
