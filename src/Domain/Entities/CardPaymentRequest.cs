// ReSharper disable PropertyCanBeMadeInitOnly.Global
#pragma warning disable CS8618
namespace Domain.Entities;

/// <summary>
/// A request to pay for Pro by a bank transfer, made on the site (<c>tralebot.com/pay</c>) by someone
/// whose card Telegram Stars refuse. The person transfers <see cref="AmountKopecks"/> (by СБП in rubles, or
/// by IBAN in lari from a Georgian bank) and uploads
/// the receipt; the owner sees it in the bot and approves or rejects it. Only one request of a person is
/// <see cref="CardPaymentStatus.Pending"/> at a time, and no two pending requests share an amount in the same
/// currency — the kopecks (tetri) are how the owner matches a transfer in the bank app to a request.
/// </summary>
public class CardPaymentRequest
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public virtual User User { get; set; }

    public SubscriptionPlan Plan { get; set; }

    /// <summary>
    /// The person pays for a gift (<see cref="GiftCode"/>, not paid yet), not for themselves: approving makes the
    /// gift's code work and gives the buyer the bonus days instead of the plan. Null — Pro for themselves.
    /// </summary>
    public Guid? GiftCodeId { get; set; }

    /// <summary>
    /// "RUB" (СБП) or "GEL" (IBAN, a Georgian bank). <see cref="PriceRub"/> and <see cref="AmountKopecks"/>
    /// are in this currency: whole units and hundredths (rubles/kopecks, lari/tetri).
    /// </summary>
    public string Currency { get; set; } = "RUB";

    /// <summary>The exact sum to transfer, in hundredths of <see cref="Currency"/>: 149037 is 1490,37 ₽, 5037 is 50,37 ₾.</summary>
    public long AmountKopecks { get; set; }

    /// <summary>
    /// The plan's price in whole units of <see cref="Currency"/> (named so from when only rubles were taken), fixed when the request was made — the sum is
    /// <see cref="PriceRub"/> plus the kopecks of <see cref="AmountKopecks"/>.
    /// </summary>
    public int PriceRub { get; set; }

    /// <summary>
    /// The person pays the old prices (before the rise, paid before it, tried Stars before it, an offer
    /// running…). Decided when the request was made and kept when the plan is changed on it.
    /// </summary>
    public bool UsesOldPrices { get; set; }

    public CardPaymentStatus Status { get; set; }

    /// <summary>Name and @username from the Telegram login on the site — for the owner's message.</summary>
    public string? DisplayName { get; set; }
    public string? TelegramUsername { get; set; }

    /// <summary>
    /// When the request was made. The payment of an approved request is dated by it, so whoever asked
    /// before the rise keeps the old prices for good, as a Stars buyer before the rise does.
    /// </summary>
    public DateTime CreatedAtUtc { get; set; }

    /// <summary>When the receipt was uploaded and sent to the owner; null — not yet.</summary>
    public DateTime? ReceiptUploadedAtUtc { get; set; }

    /// <summary>Telegram file id of the receipt as the bot sent it to the owner. The file itself is not kept.</summary>
    public string? ReceiptFileId { get; set; }

    /// <summary>The owner's message with the receipt and the buttons — edited to show the decision.</summary>
    public int? OwnerMessageId { get; set; }

    public DateTime? DecidedAtUtc { get; set; }

    /// <summary>Set once the owner was reminded of a receipt left unchecked; the reminder goes once.</summary>
    public DateTime? OwnerRemindedAtUtc { get; set; }
}

public enum CardPaymentStatus
{
    Pending = 0,
    Approved = 1,
    Rejected = 2
}
