// ReSharper disable PropertyCanBeMadeInitOnly.Global
#pragma warning disable CS8618
namespace Domain.Entities;

/// <summary>
/// A request to pay for Pro by a bank transfer, made on the site (<c>tralebot.com/pay</c>) by someone
/// whose card Telegram Stars refuse. The person transfers <see cref="AmountKopecks"/> by СБП and uploads
/// the receipt; the owner sees it in the bot and approves or rejects it. Only one request of a person is
/// <see cref="CardPaymentStatus.Pending"/> at a time, and no two pending requests share an amount — the
/// kopecks are how the owner matches a transfer in the bank app to a request.
/// </summary>
public class CardPaymentRequest
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public virtual User User { get; set; }

    public SubscriptionPlan Plan { get; set; }

    /// <summary>The exact sum to transfer, in kopecks: 149037 is 1490,37 ₽.</summary>
    public long AmountKopecks { get; set; }

    /// <summary>
    /// The plan's price in whole rubles, fixed when the request was made — the sum is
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
