using Application.Common.Interfaces;
using Application.Feedback;
using Application.MiniApp;
using Application.MiniApp.Commands;
using Application.UnitTests.Common;
using Application.UnitTests.DSL;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Shouldly;

namespace Application.UnitTests.MiniApp;

/// <summary>
/// After «Что смутило?»: the one-time −30% for «Дорого» (price, expiry, once ever, old-price buyers, the plan rule
/// on purchase) and the reminder in three days for «Пока не нужно».
/// </summary>
public class PaywallFollowUpTests : CommandTestsBase
{
    // 1 December 2026, 08:00 UTC — after the rise.
    private static readonly DateTime Now = new(2026, 12, 1, 8, 0, 0, DateTimeKind.Utc);
    private readonly PriceSchedule _prices = new() { RiseAtUtc = new DateTime(2026, 11, 30, 20, 0, 0, DateTimeKind.Utc) };
    private Mock<IUserNotificationService> _sender = null!;
    private readonly List<(long TelegramId, string Text, string Button)> _reminders = [];
    private readonly List<(long TelegramId, string Text, string Button, bool Claims)> _discounts = [];
    private readonly List<(long TelegramId, string Text, string Button)> _giftEnded = [];
    private PaywallFollowUpService _sut = null!;
    private long _nextTelegramId = 77000;

    private static SubscriptionPlanInfo Plan(SubscriptionPlan plan) => SubscriptionPlans.ByPlan(plan)!;

    [SetUp]
    public void SetUp()
    {
        _reminders.Clear();
        _discounts.Clear();
        _giftEnded.Clear();
        _sender = new Mock<IUserNotificationService>();
        _sender.Setup(s => s.SendPaywallReminderAsync(It.IsAny<User>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .Callback<User, string, string, CancellationToken>((u, t, b, _) => _reminders.Add((u.TelegramId, t, b)))
            .Returns(Task.CompletedTask);
        _sender.Setup(s => s.SendPaywallDiscountAsync(It.IsAny<User>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<bool>(), It.IsAny<CancellationToken>()))
            .Callback<User, string, string, bool, CancellationToken>((u, t, b, c, _) => _discounts.Add((u.TelegramId, t, b, c)))
            .Returns(Task.CompletedTask);
        _sender.Setup(s => s.SendGiftEndedOfferAsync(It.IsAny<User>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .Callback<User, string, string, CancellationToken>((u, t, b, _) => _giftEnded.Add((u.TelegramId, t, b)))
            .Returns(Task.CompletedTask);
        _sut = new PaywallFollowUpService(Context, _sender.Object, NullLoggerFactory.Instance);
    }

    private async Task<User> Person(DateTime? lastPlayed = null)
    {
        var user = Create.User().Build();
        user.TelegramId = _nextTelegramId++;
        user.IsActive = true;
        user.NotificationsEnabled = true;
        Context.Users.Add(user);
        if (lastPlayed != null)
            Context.MiniAppUserProgresses.Add(new MiniAppUserProgress
            {
                Id = Guid.NewGuid(), UserId = user.Id, LastPlayedAtUtc = lastPlayed,
                CreatedAtUtc = lastPlayed.Value, UpdatedAtUtc = lastPlayed.Value
            });
        await Context.SaveChangesAsync();
        return user;
    }

    private Task<PriceQuote> Quote(User user, DateTime at) => _prices.QuoteAsync(Context, user, at, CancellationToken.None);

    // ---- the discount ----

    [Test]
    public void Thirty_percent_off_rounds_to_whole_stars()
    {
        PriceSchedule.WithDeclineDiscount(149).ShouldBe(104);
        PriceSchedule.WithDeclineDiscount(349).ShouldBe(244);
        PriceSchedule.WithDeclineDiscount(1199).ShouldBe(839);
        PriceSchedule.WithDeclineDiscount(100).ShouldBe(70);
        PriceSchedule.WithDeclineDiscount(849).ShouldBe(594);
    }

    [Test]
    public async Task Expensive_gives_thirty_percent_off_any_plan_for_48_hours()
    {
        var user = await Person();

        var offer = await _sut.AfterAnswerAsync(user.Id, PaywallDeclineOptions.Expensive, Now, CancellationToken.None);

        offer.ShouldNotBeNull();
        offer.Kind.ShouldBe("discount");
        offer.Percent.ShouldBe(30);
        offer.EndsAtUtc.ShouldBe(Now.AddHours(48));
        var quote = await Quote(user, Now.AddHours(1));
        quote.DiscountEndsAtUtc.ShouldBe(Now.AddHours(48));
        quote.FullPrice(Plan(SubscriptionPlan.Month)).ShouldBe(149);
        quote.Price(Plan(SubscriptionPlan.Month)).ShouldBe(104);
        quote.Price(Plan(SubscriptionPlan.Year)).ShouldBe(839);
        (await Context.AppEvents.SingleAsync()).Target.ShouldBe(PaywallFollowUpService.Steps.OfferShown);
    }

    [Test]
    public async Task The_discount_ends_after_48_hours()
    {
        var user = await Person();
        await _sut.GrantDiscountAsync(user.Id, Now, CancellationToken.None);

        var justBefore = await Quote(user, Now.AddHours(48).AddMinutes(-1));
        var after = await Quote(user, Now.AddHours(48));

        justBefore.Price(Plan(SubscriptionPlan.Quarter)).ShouldBe(244);
        after.DiscountEndsAtUtc.ShouldBeNull();
        after.Price(Plan(SubscriptionPlan.Quarter)).ShouldBe(349);
    }

    [Test]
    public async Task The_discount_is_given_once_ever_even_when_it_ran_out_unused()
    {
        var user = await Person();
        (await _sut.GrantDiscountAsync(user.Id, Now, CancellationToken.None)).ShouldNotBeNull();

        var again = await _sut.AfterAnswerAsync(user.Id, PaywallDeclineOptions.Expensive, Now.AddDays(40), CancellationToken.None);

        again.ShouldBeNull();
        (await Context.PaywallFollowUps.CountAsync()).ShouldBe(1);
        (await Quote(user, Now.AddDays(40))).Price(Plan(SubscriptionPlan.Month)).ShouldBe(149);
    }

    [Test]
    public async Task Someone_with_paid_access_gets_no_discount()
    {
        var user = await Person();
        user.IsPro = true;
        user.SubscribedUntil = Now.AddDays(10);
        await Context.SaveChangesAsync();

        (await _sut.GrantDiscountAsync(user.Id, Now, CancellationToken.None)).ShouldBeNull();
    }

    [Test]
    public async Task An_old_price_buyer_gets_the_discount_off_the_old_price()
    {
        var user = await Person();
        Context.Payments.Add(new Payment
        {
            Id = Guid.NewGuid(), UserId = user.Id, TelegramPaymentChargeId = "old", PayloadId = "Stars_Pro_Month",
            Plan = SubscriptionPlan.Month, Amount = 100, Currency = "XTR", PurchasedAtUtc = Now.AddDays(-60)
        });
        await Context.SaveChangesAsync();
        await _sut.GrantDiscountAsync(user.Id, Now, CancellationToken.None);

        var quote = await Quote(user, Now.AddHours(1));

        quote.KeepsOldPrices.ShouldBeTrue();
        quote.FullPrice(Plan(SubscriptionPlan.Month)).ShouldBe(100);
        quote.Price(Plan(SubscriptionPlan.Month)).ShouldBe(70);
        quote.Price(Plan(SubscriptionPlan.Year)).ShouldBe(594);
        // And once the discount is over the old prices stay.
        (await Quote(user, Now.AddDays(3))).Price(Plan(SubscriptionPlan.Month)).ShouldBe(100);
    }

    private Task<ActivateProStarsResult> Pay(User user, SubscriptionPlan plan, int amount) =>
        new ActivateProStars.Handler(Context, NullLoggerFactory.Instance).Handle(new ActivateProStars
        {
            UserId = user.Id, Payload = Plan(plan).PayloadId, ChargeId = Guid.NewGuid().ToString(), Amount = amount, Currency = "XTR"
        }, CancellationToken.None);

    [Test]
    public async Task A_purchase_at_the_discounted_price_uses_up_the_discount_and_is_recorded()
    {
        var user = await Person();
        await _sut.GrantDiscountAsync(user.Id, DateTime.UtcNow, CancellationToken.None);

        await Pay(user, SubscriptionPlan.Quarter, 244);

        var payment = await Context.Payments.SingleAsync(p => p.UserId == user.Id);
        payment.Amount.ShouldBe(244);
        (await Context.PaywallFollowUps.SingleAsync()).DoneAtUtc.ShouldNotBeNull();
        var used = await Context.AppEvents.SingleAsync(e => e.Target == PaywallFollowUpService.Steps.OfferUsed);
        used.Value.ShouldBe(244);
        (await _prices.DiscountEndsAtAsync(Context, user.Id, DateTime.UtcNow, CancellationToken.None)).ShouldBeNull();
    }

    [Test]
    public async Task A_purchase_at_the_full_price_leaves_the_discount_alone()
    {
        var user = await Person();
        await _sut.GrantDiscountAsync(user.Id, DateTime.UtcNow, CancellationToken.None);

        await Pay(user, SubscriptionPlan.Quarter, 349);

        (await Context.PaywallFollowUps.SingleAsync()).DoneAtUtc.ShouldBeNull();
        (await Context.AppEvents.CountAsync(e => e.Target == PaywallFollowUpService.Steps.OfferUsed)).ShouldBe(0);
    }

    [Test]
    public async Task A_discounted_month_on_top_of_a_running_year_keeps_the_year()
    {
        var user = await Person();
        await _sut.GrantDiscountAsync(user.Id, DateTime.UtcNow, CancellationToken.None);
        // A gift of a year came after the discount was given.
        user.IsPro = true;
        user.SubscriptionPlan = SubscriptionPlan.Year;
        var until = DateTime.UtcNow.AddDays(200);
        user.SubscribedUntil = until;
        await Context.SaveChangesAsync();

        await Pay(user, SubscriptionPlan.Month, 104);

        user.SubscriptionPlan.ShouldBe(SubscriptionPlan.Year);
        user.SubscribedUntil!.Value.ShouldBe(until.AddDays(30), TimeSpan.FromSeconds(1));
    }

    // ---- «Непонятно» and «Пока не нужно» ----

    [Test]
    public async Task Unclear_shows_what_pro_gives_and_not_now_asks_what_should_change()
    {
        var user = await Person();

        (await _sut.AfterAnswerAsync(user.Id, PaywallDeclineOptions.Unclear, Now, CancellationToken.None))!.Kind.ShouldBe("unclear");
        (await _sut.AfterAnswerAsync(user.Id, PaywallDeclineOptions.NotNow, Now, CancellationToken.None))!.Kind.ShouldBe("ask");
        (await _sut.AfterAnswerAsync(user.Id, PaywallDeclineOptions.Other, Now, CancellationToken.None)).ShouldBeNull();
        foreach (var reason in PaywallDeclineOptions.NotNowReasons)
            (await _sut.AfterAnswerAsync(user.Id, reason, Now, CancellationToken.None)).ShouldBeNull("the reason is the last step");
        (await Context.PaywallFollowUps.CountAsync()).ShouldBe(0, "a question stores nothing here");
    }

    [Test]
    public async Task The_reminder_comes_three_days_later_at_the_usual_hour_once()
    {
        // Studies at 11:xx UTC (15:xx Tbilisi).
        var user = await Person(lastPlayed: Now.Date.AddHours(11));
        (await _sut.ScheduleReminderAsync(user.Id, Now, CancellationToken.None)).ShouldBe(Now.AddDays(3));
        var day = Now.Date.AddDays(3);

        await _sut.DispatchAsync(Now.AddDays(2).Date.AddHours(12), CancellationToken.None); // too early a day
        await _sut.DispatchAsync(day.AddHours(10), CancellationToken.None);                // the day, before the hour
        _reminders.ShouldBeEmpty();

        await _sut.DispatchAsync(day.AddHours(11), CancellationToken.None);
        await _sut.DispatchAsync(day.AddHours(12), CancellationToken.None);
        await _sut.DispatchAsync(day.AddDays(1).AddHours(12), CancellationToken.None);

        var sent = _reminders.ShouldHaveSingleItem();
        sent.TelegramId.ShouldBe(user.TelegramId);
        sent.Text.ShouldNotContain("%");
        sent.Text.ShouldNotContain("скидк");
        sent.Button.ShouldBe(PaywallFollowUpService.ReminderButton);
        (await Context.AppEvents.Select(e => e.Target).ToListAsync())
            .ShouldBe([PaywallFollowUpService.Steps.ReminderAccepted, PaywallFollowUpService.Steps.ReminderSent], ignoreOrder: true);
    }

    [Test]
    public async Task Without_a_habit_the_reminder_comes_at_19_tbilisi()
    {
        var user = await Person();
        await _sut.ScheduleReminderAsync(user.Id, Now, CancellationToken.None);
        var day = Now.Date.AddDays(3);

        await _sut.DispatchAsync(day.AddHours(14), CancellationToken.None);
        _reminders.ShouldBeEmpty();
        await _sut.DispatchAsync(day.AddHours(15), CancellationToken.None);
        _reminders.ShouldHaveSingleItem();
    }

    [Test]
    public async Task A_day_the_bot_already_wrote_is_skipped_and_the_reminder_comes_next_day()
    {
        var user = await Person(lastPlayed: Now.Date.AddHours(9));
        await _sut.ScheduleReminderAsync(user.Id, Now, CancellationToken.None);
        var day = Now.Date.AddDays(3);
        Context.NotificationTriggers.Add(new NotificationTrigger
        {
            Id = Guid.NewGuid(), UserId = user.TelegramId, Source = "daily_task", LastSentAt = day.AddHours(7)
        });
        await Context.SaveChangesAsync();

        await _sut.DispatchAsync(day.AddHours(9), CancellationToken.None);
        _reminders.ShouldBeEmpty();

        await _sut.DispatchAsync(day.AddDays(1).AddHours(9), CancellationToken.None);
        _reminders.ShouldHaveSingleItem();
        // The claimed trigger keeps other messages away that day.
        (await Application.DailyTask.DailyTaskReminderService.RemindedTodayAsync(Context, user.TelegramId, day.AddDays(1).AddHours(10), "daily_task", CancellationToken.None))
            .ShouldBeTrue();
    }

    [Test]
    public async Task Whoever_bought_in_the_meantime_gets_no_reminder()
    {
        var user = await Person();
        await _sut.ScheduleReminderAsync(user.Id, Now, CancellationToken.None);
        user.IsPro = true;
        user.SubscribedUntil = Now.AddDays(30);
        await Context.SaveChangesAsync();

        await _sut.DispatchAsync(Now.Date.AddDays(3).AddHours(16), CancellationToken.None);

        _reminders.ShouldBeEmpty();
        (await Context.PaywallFollowUps.SingleAsync()).DoneAtUtc.ShouldNotBeNull();
    }

    [Test]
    public async Task A_reminder_that_could_not_go_out_for_days_is_dropped()
    {
        var user = await Person();
        await _sut.ScheduleReminderAsync(user.Id, Now, CancellationToken.None);

        await _sut.DispatchAsync(Now.Date.AddDays(3 + PaywallFollowUpService.ReminderGraceDays + 1).AddHours(16), CancellationToken.None);

        _reminders.ShouldBeEmpty();
        (await Context.PaywallFollowUps.SingleAsync()).DoneAtUtc.ShouldNotBeNull();
    }

    [Test]
    public async Task Saying_yes_twice_keeps_one_reminder()
    {
        var user = await Person();
        var first = await _sut.ScheduleReminderAsync(user.Id, Now, CancellationToken.None);
        var second = await _sut.ScheduleReminderAsync(user.Id, Now.AddHours(2), CancellationToken.None);

        second.ShouldBe(first);
        (await Context.PaywallFollowUps.CountAsync()).ShouldBe(1);
    }

    // ---- the catch-up ----

    private async Task SaidExpensive(User user)
    {
        Context.UserFeedback.Add(new UserFeedback
        {
            Id = Guid.NewGuid(), UserId = user.Id, Kind = UserFeedbackKind.PaywallDecline,
            Option = PaywallDeclineOptions.Expensive, CreatedAtUtc = Now.AddDays(-20)
        });
        await Context.SaveChangesAsync();
    }

    [Test]
    public async Task Whoever_said_expensive_and_got_nothing_is_offered_the_discount_once_and_the_button_gives_it()
    {
        // Studies at 11:xx UTC (15:xx Tbilisi).
        var user = await Person(lastPlayed: Now.Date.AddHours(11));
        await SaidExpensive(user);

        await _sut.DispatchAsync(Now.Date.AddHours(10), CancellationToken.None); // before the usual hour
        _discounts.ShouldBeEmpty();
        (await _sut.ClaimOfferedDiscountAsync(user.Id, Now, CancellationToken.None)).ShouldBeNull("no message — no discount by link");

        await _sut.DispatchAsync(Now.Date.AddHours(11), CancellationToken.None);
        await _sut.DispatchAsync(Now.Date.AddHours(12), CancellationToken.None);
        await _sut.DispatchAsync(Now.Date.AddDays(1).AddHours(12), CancellationToken.None);

        var sent = _discounts.ShouldHaveSingleItem();
        sent.TelegramId.ShouldBe(user.TelegramId);
        sent.Claims.ShouldBeTrue();
        sent.Text.ShouldContain("30%");
        sent.Button.ShouldBe(PaywallFollowUpService.OfferButton);

        var pressed = Now.Date.AddDays(2).AddHours(9);
        (await _sut.ClaimOfferedDiscountAsync(user.Id, pressed, CancellationToken.None)).ShouldBe(pressed.AddHours(48), "48 hours from the press");
        (await Quote(user, pressed.AddHours(1))).DiscountEndsAtUtc.ShouldBe(pressed.AddHours(48));
        (await _sut.ClaimOfferedDiscountAsync(user.Id, pressed.AddDays(5), CancellationToken.None)).ShouldBeNull("once ever");
    }

    [Test]
    public async Task No_offer_for_those_who_had_the_discount_have_paid_access_or_said_something_else()
    {
        var had = await Person();
        await SaidExpensive(had);
        await _sut.GrantDiscountAsync(had.Id, Now.AddDays(-10), CancellationToken.None);

        var pays = await Person();
        await SaidExpensive(pays);
        pays.IsPro = true;
        pays.SubscribedUntil = Now.AddDays(30);

        var other = await Person();
        Context.UserFeedback.Add(new UserFeedback
        {
            Id = Guid.NewGuid(), UserId = other.Id, Kind = UserFeedbackKind.PaywallDecline,
            Option = PaywallDeclineOptions.NotNow, CreatedAtUtc = Now.AddDays(-5)
        });
        await Context.SaveChangesAsync();

        await _sut.DispatchAsync(Now.Date.AddHours(16), CancellationToken.None);

        _discounts.ShouldBeEmpty();
    }

    [Test]
    public async Task A_discount_about_to_run_out_unused_gets_one_last_call_in_the_daytime()
    {
        var user = await Person();
        var endsAt = (await _sut.GrantDiscountAsync(user.Id, Now, CancellationToken.None))!.Value; // 3 December 08:00 UTC

        await _sut.DispatchAsync(Now.AddDays(1).Date.AddHours(17), CancellationToken.None); // 15 hours left
        await _sut.DispatchAsync(Now.AddDays(1).Date.AddHours(19), CancellationToken.None); // evening — silence
        _discounts.ShouldBeEmpty();

        await _sut.DispatchAsync(Now.AddDays(2).Date.AddHours(6), CancellationToken.None);
        await _sut.DispatchAsync(Now.AddDays(2).Date.AddHours(7), CancellationToken.None);

        var sent = _discounts.ShouldHaveSingleItem();
        sent.Claims.ShouldBeFalse("the discount is already running");
        sent.Text.ShouldBe(PaywallFollowUpService.LastCallText(endsAt, Now.AddDays(2).Date.AddHours(6)));
        sent.Text.ShouldContain("сегодня в 12:00 по Тбилиси");
    }

    [Test]
    public async Task No_last_call_for_a_discount_that_was_used()
    {
        var user = await Person();
        await _sut.GrantDiscountAsync(user.Id, Now, CancellationToken.None);
        var discount = await Context.PaywallFollowUps.SingleAsync();
        discount.DoneAtUtc = Now.AddHours(3);
        await Context.SaveChangesAsync();

        await _sut.DispatchAsync(Now.AddDays(2).Date.AddHours(6), CancellationToken.None);

        _discounts.ShouldBeEmpty();
    }

    // ---- the gift of a broadcast has ended ----

    // The gift of 12 December: 7 days from 08:00 UTC, so it ends on 19 December at 08:00 UTC (12:00 Tbilisi).
    private static readonly DateTime GiftAt = new(2026, 12, 12, 8, 0, 0, DateTimeKind.Utc);
    private static readonly DateTime GiftEnds = GiftAt.AddDays(7);

    /// <summary>Someone whose trial is long over and who got the campaign's gift the way the campaign gives it.</summary>
    private async Task<User> Gifted(DateTime? at = null, Action<User>? before = null)
    {
        var user = await Person();
        user.RegisteredAtUtc = GiftAt.AddDays(-60);
        before?.Invoke(user);
        await Gift(user, at ?? GiftAt);
        return user;
    }

    private async Task Gift(User user, DateTime at, int days = 7)
    {
        var campaign = new BroadcastCampaign
        {
            Id = Guid.NewGuid(), Key = $"gift-{Guid.NewGuid():N}", Message = "Подарок", CreatedAtUtc = at, GiftDays = days
        };
        var until = user.GiftAccessDays(days, at)!.Value;
        Context.BroadcastCampaigns.Add(campaign);
        Context.BroadcastDeliveries.Add(new BroadcastDelivery
        {
            Id = Guid.NewGuid(), CampaignId = campaign.Id, UserId = user.Id, TelegramId = user.TelegramId,
            Status = BroadcastDeliveryStatus.Sent, CreatedAtUtc = at, SentAtUtc = at,
            GiftGrantedAtUtc = at, GiftAccessUntilUtc = until
        });
        await Context.SaveChangesAsync();
    }

    private void LessonDone(User user, DateTime at, string module = "alphabet-progressive") =>
        Context.LessonEvents.Add(new LessonEvent
        {
            Id = Guid.NewGuid(), UserId = user.Id, ModuleId = module, LessonId = 1, StepKind = "lesson",
            Event = "lesson_complete", CreatedAtUtc = at
        });

    [Test]
    public async Task When_the_gift_ends_one_message_counts_the_lessons_and_gives_the_discount()
    {
        var user = await Gifted();
        for (var i = 0; i < 6; i++) LessonDone(user, GiftAt.AddDays(i).AddHours(3));
        LessonDone(user, GiftAt.AddHours(1), module: "onboarding");
        LessonDone(user, GiftAt.AddDays(-2)); // before the gift
        Context.CourseExamAttempts.Add(new CourseExamAttempt
        {
            Id = Guid.NewGuid(), UserId = user.Id, Code = "A1", StartedAtUtc = GiftAt.AddDays(5), FinishedAtUtc = GiftAt.AddDays(5), Passed = true
        });
        await Context.SaveChangesAsync();

        await _sut.DispatchAsync(GiftEnds.AddHours(-1), CancellationToken.None); // the gift is still running
        _giftEnded.ShouldBeEmpty();

        await _sut.DispatchAsync(GiftEnds, CancellationToken.None);

        var sent = _giftEnded.ShouldHaveSingleItem();
        sent.Text.ShouldBe(
            "Неделя Pro в подарок закончилась.\n\n" +
            "Подарок не пропал зря: 6 уроков позади, «Рубеж A1» сдан. " +
            "Чтобы продолжить, даю скидку 30% на любой тариф. Она действует 48 часов и даётся один раз.\n\n" +
            "Дима, автор TraleBot");
        sent.Button.ShouldBe(PaywallFollowUpService.GiftEndedDiscountButton);
        (await _prices.DiscountEndsAtAsync(Context, user.Id, GiftEnds.AddHours(1), CancellationToken.None)).ShouldBe(GiftEnds.AddHours(48));
        var step = await Context.AppEvents.SingleAsync(e => e.Target == PaywallFollowUpService.Steps.GiftEndedSent);
        step.Value.ShouldBe(30);
    }

    [Test]
    public async Task Whoever_paid_during_the_gift_gets_nothing()
    {
        var user = await Gifted();
        await Pay(user, SubscriptionPlan.Month, 149);
        user.HasActivePro(GiftEnds.AddHours(1)).ShouldBeTrue("a purchase runs on past the gift");

        await _sut.DispatchAsync(GiftEnds.AddHours(1), CancellationToken.None);

        _giftEnded.ShouldBeEmpty();
        (await Context.NotificationTriggers.AnyAsync(t => t.Source == PaywallFollowUpService.GiftEndedSource)).ShouldBeFalse();
    }

    [Test]
    public async Task Whoever_pays_after_the_gift_ended_before_the_message_gets_nothing()
    {
        var user = await Gifted(at: GiftAt.AddHours(10)); // ends at 18:00 UTC — evening, the message waits for the morning
        await _sut.DispatchAsync(GiftEnds.AddHours(10), CancellationToken.None);
        _giftEnded.ShouldBeEmpty();

        user.IsPro = true;
        user.SubscribedUntil = GiftEnds.AddDays(30);
        await Context.SaveChangesAsync();

        await _sut.DispatchAsync(GiftEnds.Date.AddDays(1).AddHours(6), CancellationToken.None);
        _giftEnded.ShouldBeEmpty();
    }

    [Test]
    public async Task A_lapsed_subscriber_is_back_to_no_access_when_the_gift_ends_and_gets_the_message()
    {
        var user = await Gifted(before: u => { u.IsPro = true; u.SubscribedUntil = GiftAt.AddDays(-20); });
        user.HasActivePro(GiftEnds.AddMinutes(-1)).ShouldBeTrue("the gift gave the subscription back");
        user.HasActivePro(GiftEnds).ShouldBeFalse("and only until the end of the gift");

        await _sut.DispatchAsync(GiftEnds, CancellationToken.None);

        _giftEnded.ShouldHaveSingleItem().Text.ShouldStartWith("Неделя Pro в подарок закончилась.");
    }

    [Test]
    public async Task The_message_goes_once_per_gift_and_again_after_the_next_gift()
    {
        var user = await Gifted();

        await _sut.DispatchAsync(GiftEnds, CancellationToken.None);
        await _sut.DispatchAsync(GiftEnds.AddHours(1), CancellationToken.None);
        await _sut.DispatchAsync(GiftEnds.AddDays(1).AddHours(1), CancellationToken.None);
        _giftEnded.ShouldHaveSingleItem();

        var next = GiftEnds.AddDays(10);
        await Gift(user, next, days: 14);
        await _sut.DispatchAsync(next.AddDays(14), CancellationToken.None);

        _giftEnded.Count.ShouldBe(2);
        _giftEnded[1].Text.ShouldStartWith("Две недели Pro в подарок закончились.");
    }

    [Test]
    public async Task No_message_at_night_it_waits_for_ten_in_the_morning()
    {
        await Gifted(at: GiftAt.AddHours(11)); // ends 19 December at 19:00 UTC — 23:00 Tbilisi

        await _sut.DispatchAsync(GiftEnds.AddHours(11), CancellationToken.None);
        await _sut.DispatchAsync(GiftEnds.Date.AddDays(1).AddHours(5), CancellationToken.None); // 09:00 Tbilisi
        _giftEnded.ShouldBeEmpty();

        await _sut.DispatchAsync(GiftEnds.Date.AddDays(1).AddHours(6), CancellationToken.None); // 10:00 Tbilisi
        _giftEnded.ShouldHaveSingleItem();
    }

    [Test]
    public async Task A_day_the_bot_already_wrote_moves_the_message_to_the_next_day_within_three_days()
    {
        var user = await Gifted();
        Context.NotificationTriggers.Add(new NotificationTrigger
        {
            Id = Guid.NewGuid(), UserId = user.TelegramId, Source = "daily_task", LastSentAt = GiftEnds.AddMinutes(-30)
        });
        await Context.SaveChangesAsync();

        await _sut.DispatchAsync(GiftEnds, CancellationToken.None);
        await _sut.DispatchAsync(GiftEnds.AddHours(5), CancellationToken.None);
        _giftEnded.ShouldBeEmpty();

        await _sut.DispatchAsync(GiftEnds.Date.AddDays(1).AddHours(6), CancellationToken.None);
        _giftEnded.ShouldHaveSingleItem();
    }

    [Test]
    public async Task A_gift_that_ended_more_than_three_days_ago_is_left_alone()
    {
        await Gifted();

        await _sut.DispatchAsync(GiftEnds.AddDays(3).AddHours(1), CancellationToken.None);

        _giftEnded.ShouldBeEmpty();
    }

    [Test]
    public async Task Whoever_had_the_discount_before_hears_only_that_the_gift_ended()
    {
        var user = await Gifted();
        await _sut.GrantDiscountAsync(user.Id, GiftAt.AddDays(-30), CancellationToken.None);

        await _sut.DispatchAsync(GiftEnds, CancellationToken.None);

        var sent = _giftEnded.ShouldHaveSingleItem();
        sent.Text.ShouldBe(
            "Неделя Pro в подарок закончилась.\n\n" +
            "Чтобы продолжить с Pro, выбери тариф по кнопке ниже.\n\n" +
            "Дима, автор TraleBot");
        sent.Text.ShouldNotContain("скидк");
        sent.Button.ShouldBe(PaywallFollowUpService.GiftEndedButton);
        (await Context.PaywallFollowUps.CountAsync()).ShouldBe(1);
        (await Context.AppEvents.SingleAsync(e => e.Target == PaywallFollowUpService.Steps.GiftEndedSent)).Value.ShouldBeNull();
    }

    [Test]
    public async Task The_text_names_the_period_and_counts_in_russian()
    {
        PaywallFollowUpService.GiftEndedText(30, 1, [], true).ShouldStartWith("Месяц Pro в подарок закончился.\n\nПодарок не пропал зря: 1 урок позади. Чтобы");
        PaywallFollowUpService.GiftEndedText(10, 0, ["A1", "A2"], false)
            .ShouldStartWith("10 дней Pro в подарок закончились.\n\nПодарок не пропал зря: «Рубеж A1» и «Рубеж A2» сданы. ");
        PaywallFollowUpService.GiftEndedText(21, 3, [], false).ShouldStartWith("21 день Pro в подарок закончился.");
    }
}
