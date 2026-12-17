using Application.MiniApp.Commands;
using Application.Notifications.Holidays;
using Domain.Entities;

namespace Application.Common.Interfaces;

public interface IUserNotificationService
{
    Task NotifyAboutUnlockedAchievementAsync(Achievement achievement, CancellationToken ct);

    /// <summary>
    /// Send the D1+ retention push to the given user. The button opens the mini-app deep-linked
    /// to <paramref name="moduleId"/>/<paramref name="lessonId"/>. <paramref name="variant"/> picks
    /// the copy: "miss" (soft nudge), "module" (continue the module by name), "feed" (you have XP —
    /// feed Bombora) or "earn" (do a lesson to earn XP for a treat). <paramref name="availableXp"/>
    /// is the user's spendable XP (Xp − XpSpent), shown in the "feed" copy. If Telegram returns 403
    /// (user blocked the bot), the user is flagged inactive and the exception is swallowed; on 429
    /// the call retries once after the server-suggested delay.
    /// </summary>
    Task SendDailyReturnPushAsync(
        User user,
        string moduleName,
        string moduleId,
        int lessonId,
        string variant,
        int availableXp,
        CancellationToken ct);

    /// <summary>
    /// Streak-milestone push (epic #894, §82). <paramref name="milestone"/> is one of 7 / 30 / 100;
    /// the copy carries the matching Georgian numeral plus a methodist note (30 — vigesimal
    /// breakdown 20+10; 100 — contrast with the vigesimal tens). Mini-app button opens the host
    /// without a deep-link. 403 → user flagged inactive; 429 → single retry after the suggested
    /// delay, mirroring <see cref="SendDailyReturnPushAsync"/>.
    /// </summary>
    Task SendStreakMilestonePushAsync(User user, int milestone, CancellationToken ct);

    /// <summary>
    /// Coins-stale push (epic #894, §82, #994): the user has <paramref name="availableXp"/>
    /// spendable XP but hasn't fed Bombora in 7+ days. Body carries the «ბომბორა გახარდება»
    /// phrase with transliteration and translation; the WebApp button deep-links to
    /// <c>?screen=feed</c>. 403 → user flagged inactive; 429 → single retry after the
    /// suggested delay, mirroring <see cref="SendDailyReturnPushAsync"/>.
    /// </summary>
    Task SendCoinsStalePushAsync(User user, int availableXp, CancellationToken ct);

    /// <summary>
    /// Holiday push (epic #894, §82, #993). Body: «{RussianName}\n{GeorgianPhrase}\n{Transliteration} — {Translation}».
    /// Mini-app button opens the host without a deep-link. 403 → user flagged inactive;
    /// 429 → single retry after the suggested delay, mirroring <see cref="SendDailyReturnPushAsync"/>.
    /// </summary>
    Task SendHolidayPushAsync(User user, Holiday holiday, CancellationToken ct);

    /// <summary>
    /// Tells the referrer that an invited friend started learning and what it gave them:
    /// <paramref name="days"/> of <paramref name="bonus"/>, access now runs until
    /// <paramref name="accessUntilUtc"/>. A message about the user's own account, so it does not
    /// depend on the retention-push toggle. 403 → user flagged inactive; 429 → single retry after
    /// the suggested delay; anything else is thrown — the caller swallows it, the bonus stays.
    /// </summary>
    Task SendReferralBonusGrantedAsync(
        User referrer, ReferralBonusKind bonus, int days, DateTime accessUntilUtc, CancellationToken ct);

    /// <summary>
    /// The one reminder to a newcomer who started the bot and has not opened the mini-app
    /// (see <c>FirstOpenReminderService</c>): Bombora's line and the same single button as under the
    /// first message. 403 → user flagged inactive; 429 → single retry after the suggested delay.
    /// </summary>
    Task SendFirstOpenReminderAsync(User user, CancellationToken ct);

    /// <summary>
    /// The day-7 offer of the old prices (see <c>EngagedOffer</c>): the text and one web-app button that opens the
    /// paywall, tagged <c>src=push_engaged_offer</c>. 403 → user flagged inactive; 429 → single retry.
    /// </summary>
    Task SendEngagedOfferAsync(User user, string text, string button, CancellationToken ct);

    /// <summary>
    /// The reminder someone asked for at the paywall («Пока не нужно» → «Напомнить через 3 дня?», see
    /// <c>PaywallFollowUpService</c>): the text and one web-app button that opens the paywall, tagged
    /// <c>src=push_paywall_reminder</c>. 403 → user flagged inactive; 429 → single retry.
    /// </summary>
    Task SendPaywallReminderAsync(User user, string text, string button, CancellationToken ct);

    /// <summary>The catch-up after «Дорого»: one web-app button into the paywall. <paramref name="claims"/> — the
    /// button also asks for the one-time discount on the way (<c>offer=discount</c>, src <c>push_paywall_discount</c>);
    /// otherwise the discount is already running and the message is the last call (src <c>push_paywall_discount_last</c>).</summary>
    Task SendPaywallDiscountAsync(User user, string text, string button, bool claims, CancellationToken ct);

    /// <summary>
    /// The gift of Pro from a broadcast has ended (see <c>PaywallFollowUpService</c>): a picture with the text as its caption
    /// and one web-app button into the paywall, tagged <c>src=push_gift_ended</c>. When Telegram cannot take the picture
    /// the text goes alone. 403 → user flagged inactive; 429 → single retry.
    /// </summary>
    Task SendGiftEndedOfferAsync(User user, string text, string button, CancellationToken ct);

    /// <summary>
    /// A first-week message (see <c>FirstWeekNudgeService</c>): the text and one web-app button straight into
    /// the lesson, tagged <c>src=push_first_week_d&lt;day&gt;</c>. 403 → user flagged inactive; 429 → single retry.
    /// </summary>
    Task SendFirstWeekNudgeAsync(User user, Application.Notifications.FirstWeekNudge nudge, CancellationToken ct);

    /// <summary>
    /// The «Задание дня» reminder (see <c>DailyTaskReminderService</c>): today's task in Bombora's words and one
    /// web-app button into it, tagged <c>src=push_daily_task</c>. 403 → user flagged inactive; 429 → single retry.
    /// </summary>
    Task SendDailyTaskReminderAsync(User user, Application.DailyTask.DailyPush push, CancellationToken ct);

    /// <summary>
    /// The tip to pin the chat with the bot (see <c>PinChatTip</c>): plain text, no button. Sent from the
    /// lesson-complete request, so no bulk delay and no retry. 403 → user flagged inactive.
    /// </summary>
    Task SendPinChatTipAsync(User user, string text, CancellationToken ct);
}
