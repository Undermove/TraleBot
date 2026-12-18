#pragma warning disable CS8618
namespace Domain.Entities;

/// <summary>
/// One owner broadcast: who it is for and what is sent. Recipients are fixed row by row in
/// <see cref="BroadcastDelivery"/>, so a campaign can be sent in parts (a test sample first,
/// the rest later) without anyone receiving it twice, and its results can be measured afterwards.
/// </summary>
public class BroadcastCampaign
{
    public Guid Id { get; set; }

    /// <summary>Owner-chosen name, unique: "referral-2026-10". Also travels in the button URL
    /// (<c>?c=key</c>) so the mini-app can report an open.</summary>
    public string Key { get; set; }

    public BroadcastAudience Audience { get; set; }
    public string Message { get; set; }

    /// <summary>Text of the web-app button; null — the message goes without a button.</summary>
    public string? ButtonText { get; set; }

    /// <summary>Query string the button opens the mini-app with ("screen=vocabulary"); empty — the main screen.</summary>
    public string? ButtonQuery { get; set; }

    /// <summary>A picture sent above the message, as a path on the mini-app host ("/gift/broadcast.jpg"); null — text only.
    /// With a picture the message goes as its caption, so it is at most <c>1024</c> characters.</summary>
    public string? Picture { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    /// <summary>Days of full access given to a recipient who opens the campaign's button; 0 — no gift.
    /// The days count from the open, not from the send, so they do not burn unread.</summary>
    public int GiftDays { get; set; }

    /// <summary>Until when an open still gives the gift. After it the button opens the mini-app as usual.</summary>
    public DateTime? GiftOfferEndsAtUtc { get; set; }

    /// <summary>The form of a survey campaign (<see cref="SurveyForm"/> as JSON): its first question goes
    /// under the message as buttons, the rest are answered in the mini-app; answers are recorded in
    /// <see cref="UserFeedback"/>. Null — an ordinary campaign. A survey with a gift is different,
    /// see <see cref="IsGiftSurvey"/>.</summary>
    public string? SurveyJson { get; set; }

    /// <summary>When the owner asked the server to send it to everyone picked; null — nothing is being sent by
    /// itself. Set by the "send to everyone" button, cleared by the sender when no one is left waiting or by
    /// "stop". The background sender works through such campaigns whether or not the admin page stays open.</summary>
    public DateTime? SendAllRequestedAtUtc { get; set; }

    /// <summary>When the campaign goes out by itself; null — it is not scheduled. At that moment the background
    /// sender picks everyone in <see cref="Audience"/> who is not in the campaign yet and sends to all picked.
    /// The recipients are decided then, not when the owner set the time: whoever left the audience in between
    /// (paid, for one) gets nothing, whoever joined it does. Cleared when the sending starts or by "stop".</summary>
    public DateTime? ScheduledAtUtc { get; set; }

    /// <summary>The time zone the owner named the moment in ("Asia/Tbilisi") — only to show it back the same way.</summary>
    public string? ScheduledTimeZone { get; set; }

    public bool IsSurvey => SurveyJson != null;

    public SurveyForm? Survey => SurveyForm.FromJson(SurveyJson);

    /// <summary>A survey that carries a gift of access. Its message is the form's intro with one
    /// button into the mini-app (<see cref="ButtonText"/>), and all the questions — the first one too —
    /// are answered there. The gift is for going through the form: it is given when the recipient
    /// reaches the end having answered at least one question (opening gives nothing), and is added on
    /// top of the access a person already has (<see cref="User.ExtendAccessDays"/>), unlike an ordinary
    /// campaign's "days from the open" (<see cref="User.GiftAccessDays"/>).
    /// <see cref="GiftOfferEndsAtUtc"/> is the deadline for opening the form, not for finishing it.</summary>
    public bool IsGiftSurvey => IsSurvey && GiftDays > 0;

    /// <summary>A gift survey the owner sent only to themselves to look at it. It gives no days —
    /// otherwise every trial would add another month to the owner — but its last screen shows
    /// what a person with the owner's access would get.</summary>
    public bool IsGiftSurveyTrial => IsGiftSurvey && Audience == BroadcastAudience.Owner;

    /// <summary>What the button of a survey with a gift opens: the survey's form in the mini-app.</summary>
    public static string GiftSurveyButtonQuery(string key) => $"screen=survey&s={key}";

    public bool GiftOffered(DateTime now) => GiftDays > 0 && GiftOfferEndsAtUtc is { } ends && now < ends;
}

/// <summary>Who a campaign is for. Decided by the same entitlement helpers on <see cref="User"/>
/// the mini-app uses, at the moment recipients are picked.</summary>
public enum BroadcastAudience
{
    /// <summary>Never paid, free access is over.</summary>
    AccessEnded = 0,
    /// <summary>Never paid, free access is running.</summary>
    OnTrial = 1,
    /// <summary>Has a paid subscription that is active now (or Lifetime).</summary>
    Paying = 2,
    /// <summary>Paid once, the subscription has lapsed.</summary>
    ProLapsed = 3,
    /// <summary>Only the owner — to see the message on one's own phone.</summary>
    Owner = 4,
    /// <summary>Studied in the last 30 days (a lesson answer, a word added, a quiz or a verb session), or registered within them.</summary>
    ActiveLately = 5,
    /// <summary>No such trace for more than 30 days.</summary>
    InactiveLong = 6,
    /// <summary>Paid at least once (a payment that was not refunded) — not a gift of access.</summary>
    Paid = 7,
    /// <summary>Never paid; a gift of access does not count as paying.</summary>
    NeverPaid = 8
}
