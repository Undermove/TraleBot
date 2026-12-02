using System;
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
/// <item>«Пока не нужно» — the offer of a reminder in <see cref="RemindAfter"/>; on «да» one bot message comes that day
/// at the person's usual hour (<see cref="DispatchAsync(DateTime, CancellationToken)"/>, the hourly worker), no discount
/// in it, button into the paywall (<c>src=push_paywall_reminder</c>).</item>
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
                var pending = await db.PaywallFollowUps.AnyAsync(
                    f => f.UserId == userId && f.Kind == PaywallFollowUpKind.Reminder && f.DoneAtUtc == null, ct);
                return pending ? null : PaywallFollowUpOffer.Reminder(nowUtc + RemindAfter);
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

    /// <summary>A step the mini-app reports (<c>POST /api/miniapp/app-events</c> with <see cref="Event"/>).</summary>
    public static AppEvent NewEvent(Guid userId, string step, int? value, DateTime nowUtc) => new()
    {
        Id = Guid.NewGuid(), UserId = userId, Event = Event, Target = step, Value = value, CreatedAtUtc = nowUtc
    };
}

/// <summary>What the mini-app shows after an answer to «Что смутило?».</summary>
/// <param name="Kind"><c>discount</c> / <c>unclear</c> / <c>reminder</c>.</param>
/// <param name="EndsAtUtc">For the discount — when it ends.</param>
/// <param name="Percent">For the discount — how much off.</param>
/// <param name="RemindAtUtc">For the reminder — the day it would come.</param>
public record PaywallFollowUpOffer(string Kind, DateTime? EndsAtUtc = null, int? Percent = null, DateTime? RemindAtUtc = null)
{
    public static PaywallFollowUpOffer Discount(DateTime endsAtUtc) => new("discount", endsAtUtc, PriceSchedule.DeclineDiscountPercent);
    public static readonly PaywallFollowUpOffer Unclear = new("unclear");
    public static PaywallFollowUpOffer Reminder(DateTime remindAtUtc) => new("reminder", RemindAtUtc: remindAtUtc);
}

public interface IPaywallReminderService
{
    Task DispatchAsync(CancellationToken ct);
}
