using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Application.Common.Interfaces;
using Application.DailyTask;
using Application.MiniApp;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Application.Feedback;

/// <summary>
/// What comes after an answer to «Что смутило?» at the paywall, so the answer leads somewhere:
/// <list type="bullet">
/// <item>«Дорого» — a one-time discount of <see cref="PriceSchedule.DeclineDiscountPercent"/>% on any plan for
/// <see cref="PriceSchedule.DeclineDiscountLasts"/>, once per person ever (<see cref="GrantDiscountAsync"/>). The price
/// itself is <see cref="PriceSchedule.QuoteAsync"/> — the same place as the old prices and the old-prices offer.</item>
/// <item>«Непонятно, что я получу» — the mini-app shows what Pro gives and a way to ask the author; nothing is stored.</item>
/// <item>«Пока не нужно» — one more question, «Когда Pro станет нужен?» (<see cref="PaywallDeclineOptions.NotNowReasons"/>):
/// «not now» can mean many things, and the answer is worth more than a reminder. Nothing is stored here — the answer
/// comes back through the same paywall answer. Until 04.12.2026 it offered a reminder in <see cref="RemindAfter"/>
/// instead; reminders agreed to back then still go out (<see cref="DispatchAsync(DateTime, CancellationToken)"/>).</item>
/// </list>
/// And the catch-up, by itself (<see cref="DispatchAsync(DateTime, CancellationToken)"/>, the hourly worker):
/// <list type="bullet">
/// <item>whoever said «Дорого» and got no discount (answered before 02.12.2026) — one bot message with a button that
/// gives the same discount when pressed (<see cref="ClaimOfferedDiscountAsync"/>);</item>
/// <item>a discount that is about to run out unused — one last call <see cref="LastCallWithin"/> before the end;</item>
/// <item>a gift of Pro from a broadcast that has ended and was not paid for — one message with a picture that gives the
/// same discount, if the person has never had it (<see cref="SendGiftEndedAsync"/>).</item>
/// </list>
/// Every step is an app event <see cref="Event"/> with the step in <c>Target</c> (<see cref="Steps"/>).
/// </summary>
public class PaywallFollowUpService(
    ITraleDbContext db,
    IUserNotificationService notifications,
    ILoggerFactory loggerFactory) : IPaywallReminderService
{
    private readonly ILogger _logger = loggerFactory.CreateLogger<PaywallFollowUpService>();

    /// <summary>App event of every step after the answer; <c>Target</c> — one of <see cref="Steps"/>.</summary>
    public const string Event = "paywall_followup";

    public static class Steps
    {
        public const string OfferShown = "offer_shown";
        public const string OfferUsed = "offer_used";
        public const string UnclearShown = "unclear_shown";
        public const string QuestionSent = "question_sent";
        public const string ReminderAccepted = "reminder_accepted";
        public const string ReminderSent = "reminder_sent";
        public const string ReminderOpened = "reminder_opened";
        public const string OfferSent = "offer_sent";
        public const string LastCallSent = "last_call_sent";
        /// <summary>The «подарок закончился» message went out; <c>Value</c> — the discount percent, null when it was not given.</summary>
        public const string GiftEndedSent = "gift_ended_sent";
    }

    /// <summary>Trigger of the catch-up message with the discount button; once per person ever.</summary>
    public const string OfferSource = "paywall_discount_offer";

    /// <summary>Trigger of the last call before the discount runs out; once per person ever.</summary>
    public const string LastCallSource = "paywall_discount_last";

    /// <summary>Trigger of the «подарок закончился» message; once per gift (the trigger is refreshed by a later gift).</summary>
    public const string GiftEndedSource = "gift_ended_offer";

    /// <summary>The «подарок закончился» message may go out this long after the gift ended; later — not at all.</summary>
    public static readonly TimeSpan GiftEndedWithin = TimeSpan.FromDays(3);

    public const string GiftEndedDiscountButton = "Продлить со скидкой";
    public const string GiftEndedButton = "Продлить Pro";

    /// <summary>
    /// «Неделя Pro в подарок закончилась. Подарок не пропал зря: 6 уроков позади, «Рубеж A1» сдан. Чтобы продолжить,
    /// даю скидку 30%…». <paramref name="discount"/> false — the person had the discount before: no word about it.
    /// </summary>
    public static string GiftEndedText(int giftDays, int lessons, IReadOnlyList<string> passedExams, bool discount)
    {
        var text = GiftPeriodEnded(giftDays) + "\n\n";

        var done = new List<string>();
        if (lessons > 0) done.Add($"{DailyTaskPlanner.Count(lessons, "урок", "урока", "уроков")} позади");
        if (passedExams.Count > 0)
            done.Add(string.Join(" и ", passedExams.Select(e => $"«Рубеж {e}»")) + (passedExams.Count == 1 ? " сдан" : " сданы"));
        if (done.Count > 0) text += $"Подарок не пропал зря: {string.Join(", ", done)}. ";

        text += discount
            ? $"Чтобы продолжить, даю скидку {PriceSchedule.DeclineDiscountPercent}% на любой тариф. Она действует 48 часов и даётся один раз."
            : "Чтобы продолжить с Pro, выбери тариф по кнопке ниже.";
        return text + "\n\nДима, автор TraleBot";
    }

    /// <summary>«Неделя Pro в подарок закончилась», «Месяц…», «10 дней… закончились».</summary>
    private static string GiftPeriodEnded(int days) => days switch
    {
        7 => "Неделя Pro в подарок закончилась.",
        14 => "Две недели Pro в подарок закончились.",
        30 or 31 => "Месяц Pro в подарок закончился.",
        _ => $"{DailyTaskPlanner.Count(days, "день", "дня", "дней")} Pro в подарок {DailyTaskPlanner.Plural(days, "закончился", "закончились", "закончились")}."
    };

    /// <summary>The last call goes out when this much or less is left of the discount.</summary>
    public static readonly TimeSpan LastCallWithin = TimeSpan.FromHours(14);

    /// <summary>Tbilisi is UTC+4: nothing before 10:00 Tbilisi.</summary>
    private const int FirstHourUtc = 6;

    private static readonly TimeSpan Tbilisi = TimeSpan.FromHours(4);

    public static readonly string OfferText =
        "Помню твой ответ: Pro в TraleBot дороговат.\n\n" +
        $"Даю скидку {PriceSchedule.DeclineDiscountPercent}% на любой тариф. Она действует 48 часов с момента, как нажмёшь кнопку, и даётся один раз.\n\n" +
        "Дима, автор TraleBot";

    public const string OfferButton = "Открыть со скидкой";

    /// <summary>«Скидка 30% на Pro сгорит сегодня в 16:57 по Тбилиси…»</summary>
    public static string LastCallText(DateTime endsAtUtc, DateTime nowUtc)
    {
        var ends = endsAtUtc + Tbilisi;
        var day = ends.Date == (nowUtc + Tbilisi).Date ? "сегодня" : "завтра";
        return $"Скидка {PriceSchedule.DeclineDiscountPercent}% на Pro сгорит {day} в {ends:HH:mm} по Тбилиси. Потом цена станет обычной, а второй раз скидка не даётся.";
    }

    /// <summary>The reminder comes on the day this long after the «да», at the person's usual hour.</summary>
    public static readonly TimeSpan RemindAfter = TimeSpan.FromDays(3);

    /// <summary>Days after the due day the reminder may still go out when that day was taken by another message.</summary>
    public const int ReminderGraceDays = 2;

    /// <summary>Trigger claimed before the reminder is sent: one send under two replicas, and other pushes see a message today.</summary>
    public const string ReminderSource = "paywall_reminder";

    /// <summary>Tbilisi is UTC+4: from 22:00 Tbilisi on — silence until tomorrow, as for the daily reminder.</summary>
    private const int LastChanceHourUtc = 18;

    public const string ReminderText =
        "Напоминаю про Pro, как договаривались три дня назад.\n\n" +
        "С Pro открыты вся грамматика (местоимения, падежи, глаголы), лексика по темам — кафе, такси, врач — и словарь без ограничений.\n\n" +
        "Если сейчас самое время — кнопка ниже.";

    public const string ReminderButton = "Открыть Pro";

    /// <summary>What the mini-app shows after the answer.</summary>
    public async Task<PaywallFollowUpOffer?> AfterAnswerAsync(Guid userId, string option, DateTime nowUtc, CancellationToken ct)
    {
        switch (option)
        {
            case PaywallDeclineOptions.Expensive:
                var endsAt = await GrantDiscountAsync(userId, nowUtc, ct);
                return endsAt is { } at ? PaywallFollowUpOffer.Discount(at) : null;
            case PaywallDeclineOptions.Unclear:
                return PaywallFollowUpOffer.Unclear;
            case PaywallDeclineOptions.NotNow:
                return PaywallFollowUpOffer.Ask;
            default:
                return null;
        }
    }

    /// <summary>
    /// Gives the discount, once per person ever: until <see cref="PriceSchedule.DeclineDiscountLasts"/> from now.
    /// Null — not given: the person has paid access, or got the discount before (used or not).
    /// </summary>
    public async Task<DateTime?> GrantDiscountAsync(Guid userId, DateTime nowUtc, CancellationToken ct)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user == null || user.HasActivePro(nowUtc)) return null;
        if (await db.PaywallFollowUps.AnyAsync(f => f.UserId == userId && f.Kind == PaywallFollowUpKind.Discount, ct)) return null;

        var discount = new PaywallFollowUp
        {
            Id = Guid.NewGuid(), UserId = userId, Kind = PaywallFollowUpKind.Discount,
            CreatedAtUtc = nowUtc, DueAtUtc = nowUtc + PriceSchedule.DeclineDiscountLasts
        };
        db.PaywallFollowUps.Add(discount);
        var shown = NewEvent(userId, Steps.OfferShown, PriceSchedule.DeclineDiscountPercent, nowUtc);
        db.AppEvents.Add(shown);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            // A parallel answer gave it first (unique person + kind) — that one stands.
            db.Entry(discount).State = EntityState.Detached;
            db.Entry(shown).State = EntityState.Detached;
            return null;
        }

        _logger.LogInformation("Paywall discount for user {UserId} until {EndsAt}", userId, discount.DueAtUtc);
        return discount.DueAtUtc;
    }

    /// <summary>
    /// The button of the catch-up message was pressed: gives the discount to someone the message was sent to.
    /// Null — nothing given: no such message, paid access, or the discount was given before.
    /// </summary>
    public async Task<DateTime?> ClaimOfferedDiscountAsync(Guid userId, DateTime nowUtc, CancellationToken ct)
    {
        var telegramId = await db.Users.Where(u => u.Id == userId).Select(u => (long?)u.TelegramId).FirstOrDefaultAsync(ct);
        if (telegramId == null) return null;
        if (!await db.NotificationTriggers.AnyAsync(t => t.UserId == telegramId && t.Source == OfferSource, ct)) return null;
        return await GrantDiscountAsync(userId, nowUtc, ct);
    }

    /// <summary>
    /// The person said «да» to the reminder. Returns the day it comes; null — the person has paid access.
    /// Asked again while one is waiting — the same one stays.
    /// </summary>
    public async Task<DateTime?> ScheduleReminderAsync(Guid userId, DateTime nowUtc, CancellationToken ct)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user == null || user.HasActivePro(nowUtc)) return null;

        var reminder = await db.PaywallFollowUps.FirstOrDefaultAsync(
            f => f.UserId == userId && f.Kind == PaywallFollowUpKind.Reminder, ct);
        if (reminder is { DoneAtUtc: null }) return reminder.DueAtUtc;

        if (reminder == null)
        {
            reminder = new PaywallFollowUp { Id = Guid.NewGuid(), UserId = userId, Kind = PaywallFollowUpKind.Reminder };
            db.PaywallFollowUps.Add(reminder);
        }

        reminder.CreatedAtUtc = nowUtc;
        reminder.DueAtUtc = nowUtc + RemindAfter;
        reminder.DoneAtUtc = null;
        db.AppEvents.Add(NewEvent(userId, Steps.ReminderAccepted, null, nowUtc));
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            // A parallel «да» created the row first — it is the same reminder.
            db.Entry(reminder).State = EntityState.Detached;
        }

        return reminder.DueAtUtc;
    }

    public Task DispatchAsync(CancellationToken ct) => DispatchAsync(DateTime.UtcNow, ct);

    /// <summary>
    /// The hourly tick: sends the reminders whose day has come, at the person's usual hour
    /// (<see cref="DailyTaskReminderService.SendHourUtc"/> — the hour they last studied, 10:00–21:00 Tbilisi; 19:00 when
    /// unknown). One bot message a day: when the bot already wrote today, the reminder waits for the next day, at most
    /// <see cref="ReminderGraceDays"/> days, then it is dropped. Dropped as well when the person bought meanwhile,
    /// blocked the bot or switched notifications off.
    /// </summary>
    public async Task DispatchAsync(DateTime nowUtc, CancellationToken ct)
    {
        if (nowUtc.Hour >= LastChanceHourUtc) return;

        await SendLastCallsAsync(nowUtc, ct);
        await SendOffersAsync(nowUtc, ct);
        await SendGiftEndedAsync(nowUtc, ct);

        var tomorrow = nowUtc.Date.AddDays(1);
        var due = await db.PaywallFollowUps
            .Where(f => f.Kind == PaywallFollowUpKind.Reminder && f.DoneAtUtc == null && f.DueAtUtc < tomorrow)
            .Join(db.Users, f => f.UserId, u => u.Id, (f, u) => new { Reminder = f, User = u })
            .ToListAsync(ct);

        foreach (var x in due)
        {
            var user = x.User;
            if (user.HasActivePro(nowUtc) || !user.IsActive || !user.NotificationsEnabled
                || nowUtc.Date > x.Reminder.DueAtUtc.Date.AddDays(ReminderGraceDays))
            {
                x.Reminder.DoneAtUtc = nowUtc; // nothing to send any more
                continue;
            }

            var lastPlayed = await db.MiniAppUserProgresses
                .Where(p => p.UserId == user.Id)
                .Select(p => p.LastPlayedAtUtc)
                .FirstOrDefaultAsync(ct);
            if (nowUtc.Hour < DailyTaskReminderService.SendHourUtc(lastPlayed)) continue;

            // One message a day: the bot already wrote today — try tomorrow.
            if (await DailyTaskReminderService.RemindedTodayAsync(db, user.TelegramId, nowUtc, except: ReminderSource, ct)) continue;

            if (!await db.TryClaimNotificationTriggerAsync(user.TelegramId, ReminderSource, null, nowUtc, nowUtc.Date.AddTicks(-1), ct))
                continue;

            x.Reminder.DoneAtUtc = nowUtc;
            db.AppEvents.Add(NewEvent(user.Id, Steps.ReminderSent, null, nowUtc));
            await db.SaveChangesAsync(ct);

            _logger.LogInformation("Paywall reminder to {TelegramId}", user.TelegramId);
            await notifications.SendPaywallReminderAsync(user, ReminderText, ReminderButton, ct);
        }

        // Dropped reminders, and the sender flags people who have blocked the bot as inactive — keep that.
        await db.SaveChangesAsync(ct);
    }

    /// <summary>
    /// Whoever answered «Дорого» and has never had the discount gets one message with a button that gives it.
    /// At the person's usual hour, one bot message a day (a busy day — tomorrow), once per person ever.
    /// </summary>
    private async Task SendOffersAsync(DateTime nowUtc, CancellationToken ct)
    {
        var answered = db.UserFeedback
            .Where(f => f.Kind == UserFeedbackKind.PaywallDecline && f.Option == PaywallDeclineOptions.Expensive)
            .Select(f => f.UserId);
        var hadDiscount = db.PaywallFollowUps.Where(f => f.Kind == PaywallFollowUpKind.Discount).Select(f => f.UserId);
        var offered = db.NotificationTriggers.Where(t => t.Source == OfferSource).Select(t => t.UserId);
        var users = await db.Users
            .Where(u => u.IsActive && u.NotificationsEnabled && answered.Contains(u.Id)
                        && !hadDiscount.Contains(u.Id) && !offered.Contains(u.TelegramId))
            .ToListAsync(ct);

        foreach (var user in users)
        {
            if (user.HasActivePro(nowUtc)) continue;
            if (!await IsTheirHourAsync(user, nowUtc, OfferSource, ct)) continue;
            if (!await db.TryClaimNotificationTriggerAsync(user.TelegramId, OfferSource, null, nowUtc, DateTime.MinValue, ct)) continue;

            db.AppEvents.Add(NewEvent(user.Id, Steps.OfferSent, PriceSchedule.DeclineDiscountPercent, nowUtc));
            await db.SaveChangesAsync(ct);

            _logger.LogInformation("Paywall discount offer to {TelegramId}", user.TelegramId);
            await notifications.SendPaywallDiscountAsync(user, OfferText, OfferButton, claims: true, ct);
        }
    }

    /// <summary>
    /// A discount that runs out within <see cref="LastCallWithin"/> and was not used: one message, once per person ever.
    /// Not at night and not on a day the bot already wrote — then it is simply not sent.
    /// </summary>
    private async Task SendLastCallsAsync(DateTime nowUtc, CancellationToken ct)
    {
        if (nowUtc.Hour < FirstHourUtc) return;

        var until = nowUtc + LastCallWithin;
        var called = db.NotificationTriggers.Where(t => t.Source == LastCallSource).Select(t => t.UserId);
        var ending = await db.PaywallFollowUps
            .Where(f => f.Kind == PaywallFollowUpKind.Discount && f.DoneAtUtc == null && f.DueAtUtc > nowUtc && f.DueAtUtc <= until)
            .Join(db.Users, f => f.UserId, u => u.Id, (f, u) => new { Discount = f, User = u })
            .Where(x => x.User.IsActive && x.User.NotificationsEnabled && !called.Contains(x.User.TelegramId))
            .ToListAsync(ct);

        foreach (var x in ending)
        {
            var user = x.User;
            if (user.HasActivePro(nowUtc)) continue;
            if (await DailyTaskReminderService.RemindedTodayAsync(db, user.TelegramId, nowUtc, except: LastCallSource, ct)) continue;
            if (!await db.TryClaimNotificationTriggerAsync(user.TelegramId, LastCallSource, null, nowUtc, DateTime.MinValue, ct)) continue;

            db.AppEvents.Add(NewEvent(user.Id, Steps.LastCallSent, null, nowUtc));
            await db.SaveChangesAsync(ct);

            _logger.LogInformation("Paywall discount last call to {TelegramId}", user.TelegramId);
            await notifications.SendPaywallDiscountAsync(user, LastCallText(x.Discount.DueAtUtc, nowUtc), OfferButton, claims: false, ct);
        }
    }

    /// <summary>
    /// A gift of Pro from a broadcast (<see cref="BroadcastDelivery.GiftAccessUntilUtc"/>) ended within
    /// <see cref="GiftEndedWithin"/>, and the person has no access now — did not pay, has no other free days: one message
    /// with a picture and a button into the paywall. The message gives the one-time discount (<see cref="GrantDiscountAsync"/>);
    /// whoever had it before gets the same message without it. 10:00–22:00 Tbilisi, one bot message a day: a busy day — the
    /// next hour or day, until the window closes. Once per gift (the person's latest).
    /// </summary>
    private async Task SendGiftEndedAsync(DateTime nowUtc, CancellationToken ct)
    {
        if (nowUtc.Hour < FirstHourUtc) return;

        var since = nowUtc - GiftEndedWithin;
        var ended = await db.BroadcastDeliveries
            .Where(d => d.GiftGrantedAtUtc != null && d.GiftAccessUntilUtc > since && d.GiftAccessUntilUtc <= nowUtc)
            .Join(db.Users, d => d.UserId, u => u.Id, (d, u) => new { Gift = d, User = u })
            .Where(x => x.User.IsActive && x.User.NotificationsEnabled
                        && !db.NotificationTriggers.Any(t => t.UserId == x.User.TelegramId && t.Source == GiftEndedSource
                                                             && t.LastSentAt >= x.Gift.GiftGrantedAtUtc))
            .Join(db.BroadcastCampaigns, x => x.Gift.CampaignId, c => c.Id, (x, c) => new { x.Gift, x.User, c.GiftDays })
            .ToListAsync(ct);

        foreach (var x in ended.GroupBy(x => x.User.Id).Select(g => g.MaxBy(x => x.Gift.GiftAccessUntilUtc)!))
        {
            var user = x.User;
            var grantedAt = x.Gift.GiftGrantedAtUtc!.Value;
            var until = x.Gift.GiftAccessUntilUtc!.Value;

            if (await DailyTaskReminderService.RemindedTodayAsync(db, user.TelegramId, nowUtc, except: GiftEndedSource, ct)) continue;

            // Paid (or got other free days) a moment ago in a parallel request — this copy of the user may be stale.
            await db.Entry(user).ReloadAsync(ct);
            if (user.HasMiniAppAccess(nowUtc) || !user.IsActive || !user.NotificationsEnabled) continue;

            // A trigger from an earlier gift is older than this one and is taken over; a fresh one means it was sent.
            if (!await db.TryClaimNotificationTriggerAsync(user.TelegramId, GiftEndedSource, null, nowUtc, grantedAt, ct)) continue;

            var discountEndsAt = await GrantDiscountAsync(user.Id, nowUtc, ct);
            var lessons = await db.LessonEvents.CountAsync(
                e => e.UserId == user.Id && e.Event == "lesson_complete" && e.ModuleId != "onboarding"
                     && e.CreatedAtUtc >= grantedAt && e.CreatedAtUtc < until, ct);
            var exams = await db.CourseExamAttempts
                .Where(a => a.UserId == user.Id && a.Passed == true && a.FinishedAtUtc >= grantedAt && a.FinishedAtUtc < until)
                .Select(a => a.Code)
                .Distinct()
                .ToListAsync(ct);
            exams.Sort(StringComparer.Ordinal);

            var discount = discountEndsAt != null;
            db.AppEvents.Add(NewEvent(user.Id, Steps.GiftEndedSent, discount ? PriceSchedule.DeclineDiscountPercent : null, nowUtc));
            await db.SaveChangesAsync(ct);

            _logger.LogInformation("Gift-ended message to {TelegramId}, discount {Discount}", user.TelegramId, discount);
            await notifications.SendGiftEndedOfferAsync(
                user, GiftEndedText(x.GiftDays, lessons, exams, discount), discount ? GiftEndedDiscountButton : GiftEndedButton, ct);
        }
    }

    /// <summary>The person's usual hour has come and the bot has not written to them today.</summary>
    private async Task<bool> IsTheirHourAsync(User user, DateTime nowUtc, string source, CancellationToken ct)
    {
        var lastPlayed = await db.MiniAppUserProgresses
            .Where(p => p.UserId == user.Id)
            .Select(p => p.LastPlayedAtUtc)
            .FirstOrDefaultAsync(ct);
        if (nowUtc.Hour < DailyTaskReminderService.SendHourUtc(lastPlayed)) return false;
        return !await DailyTaskReminderService.RemindedTodayAsync(db, user.TelegramId, nowUtc, except: source, ct);
    }

    /// <summary>A step the mini-app reports (<c>POST /api/miniapp/app-events</c> with <see cref="Event"/>).</summary>
    public static AppEvent NewEvent(Guid userId, string step, int? value, DateTime nowUtc) => new()
    {
        Id = Guid.NewGuid(), UserId = userId, Event = Event, Target = step, Value = value, CreatedAtUtc = nowUtc
    };
}

/// <summary>What the mini-app shows after an answer to «Что смутило?».</summary>
/// <param name="Kind"><c>discount</c> / <c>unclear</c> / <c>ask</c>.</param>
/// <param name="EndsAtUtc">For the discount — when it ends.</param>
/// <param name="Percent">For the discount — how much off.</param>
public record PaywallFollowUpOffer(string Kind, DateTime? EndsAtUtc = null, int? Percent = null)
{
    public static PaywallFollowUpOffer Discount(DateTime endsAtUtc) => new("discount", endsAtUtc, PriceSchedule.DeclineDiscountPercent);
    public static readonly PaywallFollowUpOffer Unclear = new("unclear");
    /// <summary>«Пока не нужно» — ask what would have to change.</summary>
    public static readonly PaywallFollowUpOffer Ask = new("ask");
}

public interface IPaywallReminderService
{
    Task DispatchAsync(CancellationToken ct);
}
