#pragma warning disable CS8618
namespace Domain.Entities;

/// <summary>
/// What followed an answer to «Что смутило?» at the paywall: the one-time discount for «Дорого»
/// (<see cref="PaywallFollowUpKind.Discount"/>) or the reminder in three days for «Пока не нужно»
/// (<see cref="PaywallFollowUpKind.Reminder"/>). One row per person and kind — the discount is given once ever.
/// </summary>
public class PaywallFollowUp
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public virtual User User { get; set; }

    public PaywallFollowUpKind Kind { get; set; }

    /// <summary>When the person got the discount or asked for the reminder.</summary>
    public DateTime CreatedAtUtc { get; set; }

    /// <summary>Discount: when it ends. Reminder: from when it may go out (at the person's usual hour that day or later).</summary>
    public DateTime DueAtUtc { get; set; }

    /// <summary>Discount: when a purchase used it. Reminder: when it was sent, or dropped (the person bought, or it came too late).</summary>
    public DateTime? DoneAtUtc { get; set; }
}

public enum PaywallFollowUpKind
{
    Discount = 0,
    Reminder = 1
}
