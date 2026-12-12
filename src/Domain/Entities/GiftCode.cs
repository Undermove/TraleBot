// ReSharper disable PropertyCanBeMadeInitOnly.Global
#pragma warning disable CS8618
namespace Domain.Entities;

/// <summary>
/// Pro bought as a gift for someone else (New Year promo «Подари грузинский»). The row is made when the buyer
/// starts paying — the Stars invoice carries only its id, the card request points at it — and becomes a gift
/// once paid (<see cref="PaidAtUtc"/>). The receiver opens <c>t.me/&lt;bot&gt;?start=gift_&lt;code&gt;</c>, and
/// redeeming adds <see cref="Days"/> of Pro to them, once, never to the buyer.
/// </summary>
public class GiftCode
{
    public Guid Id { get; set; }

    /// <summary>What goes in the link: 8 letters and digits, no look-alikes (no 0/O, 1/I/L).</summary>
    public string Code { get; set; }

    public Guid BuyerUserId { get; set; }
    public virtual User Buyer { get; set; }

    /// <summary>The buyer's first name as Telegram gave it at the purchase — «Аня дарит тебе».</summary>
    public string? BuyerName { get; set; }

    /// <summary>HalfYear or Year.</summary>
    public SubscriptionPlan Plan { get; set; }

    /// <summary>Days of Pro the receiver gets.</summary>
    public int Days { get; set; }

    /// <summary>The buyer's wish to the receiver, up to 140 characters; null — none.</summary>
    public string? Wish { get; set; }

    /// <summary>Not to be opened before this moment (midnight of New Year in Tbilisi); null — at once.</summary>
    public DateTime? OpensAtUtc { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    /// <summary>When the payment came (Stars) or was approved (card); null — not paid, the code does not work.</summary>
    public DateTime? PaidAtUtc { get; set; }

    /// <summary>The Stars charge id, or <c>card:&lt;request id&gt;</c>; one payment makes one gift.</summary>
    public string? PaymentChargeId { get; set; }

    public Guid? RedeemedByUserId { get; set; }
    public DateTime? RedeemedAtUtc { get; set; }
}
