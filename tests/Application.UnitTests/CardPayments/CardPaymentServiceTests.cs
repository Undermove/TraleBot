using Application.Admin;
using Application.CardPayments;
using Application.MiniApp;
using Application.UnitTests.Common;
using Application.UnitTests.DSL;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Shouldly;

namespace Application.UnitTests.CardPayments;

/// <summary>
/// Paying for Pro by a bank transfer on tralebot.com/pay: the price follows the mini-app's rules for Stars and
/// is fixed on the request; the owner's approval grants the plan and dates the payment by the request.
/// </summary>
public class CardPaymentServiceTests : CommandTestsBase
{
    private const long Owner = 309149393;
    private static readonly DateTime RiseAt = new(2026, 11, 30, 20, 0, 0, DateTimeKind.Utc);
    private static readonly DateTime BeforeRise = RiseAt.AddDays(-1);
    private static readonly DateTime AfterRise = RiseAt.AddDays(2);

    private readonly List<(long To, string Text)> _texts = [];
    private readonly List<(int MessageId, string Caption)> _edits = [];
    private readonly List<string> _receiptCaptions = [];
    private CardPaymentOptions _options = null!;
    // The gift promo is off in these tests (it ended before them) — the gift tests turn it on.
    private Application.Gifts.GiftPromo _promo = new() { EndsAtUtc = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) };
    private long _nextTelegramId = 77_000_000;

    [SetUp]
    public void SetUp()
    {
        _texts.Clear();
        _edits.Clear();
        _receiptCaptions.Clear();
        _options = Options();
        _promo = new() { EndsAtUtc = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) };
    }

    private static CardPaymentOptions Options(string keepOld = "") => new()
    {
        Enabled = true,
        SbpPhone = "+7 900 000-00-00",
        BankName = "Т-Банк",
        RecipientName = "Дмитрий А.",
        GelIban = "GE29TB0000000000000001",
        GelBankName = "TBC Bank",
        GelRecipientName = "Dmitrii A.",
        KeepOldPricesTelegramIds = keepOld,
    };

    private CardPaymentService Service()
    {
        var messenger = new Mock<ICardPaymentMessenger>();
        messenger.Setup(m => m.SendReceiptToOwnerAsync(It.IsAny<long>(), It.IsAny<Guid>(), It.IsAny<Stream>(),
                It.IsAny<string>(), It.IsAny<ReceiptKind>(), It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .Callback<long, Guid, Stream, string, ReceiptKind, string, CancellationToken>((_, _, _, _, _, c, _) => _receiptCaptions.Add(c))
            .ReturnsAsync(new SentReceipt("file-1", 501));
        messenger.Setup(m => m.SendTextAsync(It.IsAny<long>(), It.IsAny<string>(), It.IsAny<int?>(), It.IsAny<CancellationToken>()))
            .Callback<long, string, int?, CancellationToken>((to, text, _, _) => _texts.Add((to, text)))
            .Returns(Task.CompletedTask);
        messenger.Setup(m => m.EditOwnerReceiptAsync(It.IsAny<long>(), It.IsAny<int>(), It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .Callback<long, int, string, CancellationToken>((_, id, caption, _) => _edits.Add((id, caption)))
            .Returns(Task.CompletedTask);
        return new CardPaymentService(Context, _options, new CardPaymentOwner(Owner),
            new PriceSchedule { RiseAtUtc = RiseAt }, new GrantProService(Context, NullLoggerFactory.Instance),
            messenger.Object, NullLoggerFactory.Instance,
            new Application.Gifts.GiftService(Context, _promo, NullLoggerFactory.Instance));
    }

    private async Task<User> Learner(Action<User>? setup = null)
    {
        var user = Create.User().Build();
        user.TelegramId = _nextTelegramId++;
        user.RegisteredAtUtc = BeforeRise.AddDays(-60);
        setup?.Invoke(user);
        Context.Users.Add(user);
        await Context.SaveChangesAsync();
        return user;
    }

    private async Task<CardPaymentRequest> Request(User user, SubscriptionPlan plan, DateTime at, CardPaymentService? sut = null)
    {
        var result = await (sut ?? Service()).CreateAsync(user.TelegramId, plan, "Анна", "anna", at, new Random(1), CancellationToken.None);
        result.Outcome.ShouldBe(CreateCardPaymentOutcome.Created);
        return result.Request!;
    }

    private async Task<CardPaymentRequest> WithReceipt(User user, SubscriptionPlan plan, DateTime at)
    {
        var sut = Service();
        var request = await Request(user, plan, at, sut);
        (await sut.AttachReceiptAsync(user.TelegramId, new MemoryStream([1, 2, 3]), "r.jpg", ReceiptKind.Photo, at.AddMinutes(5),
            CancellationToken.None)).ShouldBe(ReceiptOutcome.Sent);
        return request;
    }

    // ── Prices ────────────────────────────────────────────────────────────────

    [Test]
    public async Task Before_the_rise_everybody_pays_the_old_price()
    {
        var request = await Request(await Learner(), SubscriptionPlan.Year, BeforeRise);

        request.PriceRub.ShouldBe(1490);
        request.UsesOldPrices.ShouldBeTrue();
        (request.AmountKopecks / 100).ShouldBe(1490);
    }

    [Test]
    public async Task After_the_rise_a_newcomer_pays_the_raised_price()
    {
        var request = await Request(await Learner(), SubscriptionPlan.Year, AfterRise);

        request.PriceRub.ShouldBe(2190);
        request.UsesOldPrices.ShouldBeFalse();
    }

    [Test]
    public async Task Lifetime_is_not_sold_by_card()
    {
        var learner = await Learner();

        var result = await Service().CreateAsync(learner.TelegramId, SubscriptionPlan.Lifetime, null, null, AfterRise, new Random(1), CancellationToken.None);

        result.Outcome.ShouldBe(CreateCardPaymentOutcome.UnknownPlan);
    }

    [Test]
    public async Task Whoever_paid_before_the_rise_keeps_the_old_price()
    {
        var user = await Learner();
        Context.Payments.Add(new Payment
        {
            Id = Guid.NewGuid(), UserId = user.Id, TelegramPaymentChargeId = "c", PayloadId = "Stars_Pro_Month",
            Plan = SubscriptionPlan.Month, Amount = 100, Currency = "XTR", PurchasedAtUtc = BeforeRise.AddDays(-30)
        });
        await Context.SaveChangesAsync();

        (await Request(user, SubscriptionPlan.Quarter, AfterRise)).PriceRub.ShouldBe(449);
    }

    [Test]
    public async Task A_refunded_payment_before_the_rise_does_not_keep_the_old_price()
    {
        var user = await Learner();
        Context.Payments.Add(new Payment
        {
            Id = Guid.NewGuid(), UserId = user.Id, TelegramPaymentChargeId = "c", PayloadId = "Stars_Pro_Month",
            Plan = SubscriptionPlan.Month, Amount = 100, Currency = "XTR", PurchasedAtUtc = BeforeRise.AddDays(-30),
            RefundedAtUtc = BeforeRise.AddDays(-29)
        });
        await Context.SaveChangesAsync();

        (await Request(user, SubscriptionPlan.Quarter, AfterRise)).PriceRub.ShouldBe(649);
    }

    [Test]
    public async Task A_running_engaged_offer_gives_the_old_price()
    {
        var user = await Learner();
        Context.NotificationTriggers.Add(new NotificationTrigger
        {
            Id = Guid.NewGuid(), UserId = user.TelegramId, Source = PriceSchedule.OfferSource, LastSentAt = AfterRise.AddHours(-10)
        });
        await Context.SaveChangesAsync();

        (await Request(user, SubscriptionPlan.Month, AfterRise)).PriceRub.ShouldBe(199);
    }

    [Test]
    public async Task An_ended_engaged_offer_gives_the_raised_price()
    {
        var user = await Learner();
        Context.NotificationTriggers.Add(new NotificationTrigger
        {
            Id = Guid.NewGuid(), UserId = user.TelegramId, Source = PriceSchedule.OfferSource, LastSentAt = AfterRise.AddHours(-80)
        });
        await Context.SaveChangesAsync();

        (await Request(user, SubscriptionPlan.Month, AfterRise)).PriceRub.ShouldBe(299);
    }

    [Test]
    public async Task A_try_to_buy_with_stars_before_the_rise_keeps_the_old_price()
    {
        var user = await Learner();
        Context.AppEvents.Add(new AppEvent
        {
            Id = Guid.NewGuid(), UserId = user.Id, Event = PriceSchedule.StarsInvoiceEvent, Target = "year", CreatedAtUtc = RiseAt.AddHours(-3)
        });
        await Context.SaveChangesAsync();

        (await Request(user, SubscriptionPlan.Year, AfterRise)).PriceRub.ShouldBe(1490);
    }

    [Test]
    public async Task A_try_to_buy_with_stars_after_the_rise_does_not_keep_the_old_price()
    {
        var user = await Learner();
        Context.AppEvents.Add(new AppEvent
        {
            Id = Guid.NewGuid(), UserId = user.Id, Event = PriceSchedule.StarsInvoiceEvent, Target = "year", CreatedAtUtc = RiseAt.AddHours(3)
        });
        await Context.SaveChangesAsync();

        (await Request(user, SubscriptionPlan.Year, AfterRise)).PriceRub.ShouldBe(2190);
    }

    [Test]
    public async Task Someone_on_the_config_list_keeps_the_old_price()
    {
        var user = await Learner();
        _options = Options(keepOld: $"123, {user.TelegramId} ,456");

        (await Request(user, SubscriptionPlan.HalfYear, AfterRise)).PriceRub.ShouldBe(799);
    }

    [Test]
    public async Task The_price_is_fixed_on_the_request_and_kept_when_the_plan_is_changed_after_the_rise()
    {
        var user = await Learner();
        var request = await Request(user, SubscriptionPlan.Month, BeforeRise);

        var changed = await Service().CreateAsync(user.TelegramId, SubscriptionPlan.Year, null, null, AfterRise, new Random(2),
            CancellationToken.None);

        changed.Outcome.ShouldBe(CreateCardPaymentOutcome.Created);
        changed.Request!.Id.ShouldBe(request.Id);
        changed.Request.PriceRub.ShouldBe(1490);
        changed.Request.CreatedAtUtc.ShouldBe(BeforeRise);
        (await Context.CardPaymentRequests.CountAsync()).ShouldBe(1);
    }

    [Test]
    public async Task Asking_again_for_the_same_plan_returns_the_same_request()
    {
        var user = await Learner();
        var request = await Request(user, SubscriptionPlan.Month, BeforeRise);

        var again = await Service().CreateAsync(user.TelegramId, SubscriptionPlan.Month, null, null, AfterRise, new Random(3),
            CancellationToken.None);

        again.Outcome.ShouldBe(CreateCardPaymentOutcome.Existing);
        again.Request!.AmountKopecks.ShouldBe(request.AmountKopecks);
    }

    [Test]
    public async Task After_the_receipt_the_request_cannot_be_changed()
    {
        var user = await Learner();
        await WithReceipt(user, SubscriptionPlan.Month, BeforeRise);

        var again = await Service().CreateAsync(user.TelegramId, SubscriptionPlan.Year, null, null, BeforeRise, new Random(3),
            CancellationToken.None);

        again.Outcome.ShouldBe(CreateCardPaymentOutcome.ReceiptAlreadySent);
    }

    [Test]
    public async Task Unknown_user_disabled_config_and_lifetime_are_refused()
    {
        (await Service().CreateAsync(1, SubscriptionPlan.Month, null, null, BeforeRise, new Random(1), CancellationToken.None))
            .Outcome.ShouldBe(CreateCardPaymentOutcome.UnknownUser);

        var lifetime = await Learner(u => { u.IsPro = true; u.SubscriptionPlan = SubscriptionPlan.Lifetime; });
        (await Service().CreateAsync(lifetime.TelegramId, SubscriptionPlan.Month, null, null, BeforeRise, new Random(1), CancellationToken.None))
            .Outcome.ShouldBe(CreateCardPaymentOutcome.AlreadyLifetime);

        _options = new CardPaymentOptions { Enabled = true, SbpPhone = "+7", BankName = "", RecipientName = "x" };
        Service().IsAvailable.ShouldBeFalse();
        (await Service().CreateAsync(lifetime.TelegramId, SubscriptionPlan.Month, null, null, BeforeRise, new Random(1), CancellationToken.None))
            .Outcome.ShouldBe(CreateCardPaymentOutcome.Unavailable);
    }

    [Test]
    public async Task Pending_requests_never_share_a_sum()
    {
        var amounts = new List<long>();
        for (var i = 0; i < 30; i++)
        {
            // The same seed every time: without the check every request would pick the same kopecks.
            amounts.Add((await Request(await Learner(), SubscriptionPlan.Month, BeforeRise)).AmountKopecks);
        }

        amounts.Distinct().Count().ShouldBe(30);
        amounts.ShouldAllBe(a => a / 100 == 199 && a % 100 != 0);
    }

    // ── Lari ─────────────────────────────────────────────────────────────────

    private async Task<CardPaymentRequest> RequestGel(User user, SubscriptionPlan plan, DateTime at, CardPaymentService? sut = null)
    {
        var result = await (sut ?? Service()).CreateAsync(user.TelegramId, plan, CardCurrency.Gel, "Анна", "anna", at,
            new Random(1), CancellationToken.None);
        result.Outcome.ShouldBe(CreateCardPaymentOutcome.Created);
        return result.Request!;
    }

    [Test]
    public async Task Lari_follow_the_same_old_and_raised_prices()
    {
        var before = await RequestGel(await Learner(), SubscriptionPlan.Year, BeforeRise);
        var after = await RequestGel(await Learner(), SubscriptionPlan.Year, AfterRise);

        before.Currency.ShouldBe("GEL");
        before.PriceRub.ShouldBe(50);
        (before.AmountKopecks / 100).ShouldBe(50);
        after.PriceRub.ShouldBe(75);
    }

    [Test]
    public async Task Lari_are_not_offered_without_their_details()
    {
        _options = new CardPaymentOptions { Enabled = true, SbpPhone = "+7 900 000-00-00", BankName = "Т-Банк", RecipientName = "Дмитрий А." };
        var sut = Service();

        sut.Currencies.ShouldBe(["RUB"]);
        (await sut.CreateAsync((await Learner()).TelegramId, SubscriptionPlan.Year, CardCurrency.Gel, null, null, BeforeRise,
            new Random(1), CancellationToken.None)).Outcome.ShouldBe(CreateCardPaymentOutcome.Unavailable);
    }

    [Test]
    public async Task Only_lari_details_make_the_page_available_in_lari_only()
    {
        _options = new CardPaymentOptions { Enabled = true, GelIban = "GE29TB0000000000000001", GelBankName = "TBC Bank", RecipientName = "Dmitrii A." };
        var sut = Service();

        sut.IsAvailable.ShouldBeTrue();
        sut.Currencies.ShouldBe(["GEL"]);
        (await sut.CreateAsync((await Learner()).TelegramId, SubscriptionPlan.Year, null, null, BeforeRise, new Random(1),
            CancellationToken.None)).Outcome.ShouldBe(CreateCardPaymentOutcome.Unavailable);
    }

    [Test]
    public async Task Switching_to_lari_before_the_receipt_keeps_the_request_and_its_old_prices()
    {
        var user = await Learner();
        var rub = await Request(user, SubscriptionPlan.Year, BeforeRise);

        var gel = await RequestGel(user, SubscriptionPlan.Year, AfterRise);

        gel.Id.ShouldBe(rub.Id);
        gel.Currency.ShouldBe("GEL");
        gel.PriceRub.ShouldBe(50);
        gel.CreatedAtUtc.ShouldBe(BeforeRise);
    }

    [Test]
    public async Task Pending_sums_are_unique_per_currency()
    {
        var amounts = new List<long>();
        for (var i = 0; i < 20; i++)
        {
            amounts.Add((await RequestGel(await Learner(), SubscriptionPlan.Month, BeforeRise)).AmountKopecks);
        }

        amounts.Distinct().Count().ShouldBe(20);
        amounts.ShouldAllBe(a => a / 100 == 7 && a % 100 != 0);
    }

    [Test]
    public async Task Approving_lari_records_a_payment_in_lari()
    {
        var user = await Learner();
        var sut = Service();
        var request = await RequestGel(user, SubscriptionPlan.Year, BeforeRise, sut);
        (await sut.AttachReceiptAsync(user.TelegramId, new MemoryStream([1]), "r.jpg", ReceiptKind.Photo, BeforeRise.AddMinutes(5),
            CancellationToken.None)).ShouldBe(ReceiptOutcome.Sent);
        _receiptCaptions.Single().ShouldEndWith($"{CardPaymentAmounts.Format(request.AmountKopecks)} ₾ (лари, IBAN)");

        (await sut.ApproveAsync(request.Id, Owner, BeforeRise.AddHours(1), CancellationToken.None)).ShouldBe(CardPaymentDecision.Done);

        var payment = await Context.Payments.SingleAsync(p => p.UserId == user.Id);
        payment.Currency.ShouldBe("GEL");
        payment.Amount.ShouldBe((int)request.AmountKopecks);
    }

    // ── Receipt, approval, rejection, reminder ───────────────────────────────

    [Test]
    public async Task The_receipt_goes_to_the_owner_with_name_plan_and_sum()
    {
        var user = await Learner();
        var request = await WithReceipt(user, SubscriptionPlan.Year, BeforeRise);

        _receiptCaptions.Single().ShouldBe($"Анна @anna · {SubscriptionPlans.ByPlan(SubscriptionPlan.Year)!.Title} · {CardPaymentAmounts.Format(request.AmountKopecks)} ₽");
        var saved = await Context.CardPaymentRequests.SingleAsync();
        saved.ReceiptFileId.ShouldBe("file-1");
        saved.OwnerMessageId.ShouldBe(501);
    }

    [Test]
    public async Task The_owner_sees_that_the_old_price_is_kept_after_the_rise()
    {
        var user = await Learner();
        _options = Options(keepOld: user.TelegramId.ToString());

        await WithReceipt(user, SubscriptionPlan.Year, AfterRise);

        _receiptCaptions.Single().ShouldEndWith("· по старой цене");
    }

    [Test]
    public async Task Approval_grants_the_plan_and_records_a_payment_dated_by_the_request()
    {
        var user = await Learner();
        var request = await WithReceipt(user, SubscriptionPlan.Quarter, BeforeRise);

        var decision = await Service().ApproveAsync(request.Id, Owner, AfterRise, CancellationToken.None);

        decision.ShouldBe(CardPaymentDecision.Done);
        var saved = await Context.Users.AsNoTracking().SingleAsync(u => u.Id == user.Id);
        saved.IsPro.ShouldBeTrue();
        saved.SubscriptionPlan.ShouldBe(SubscriptionPlan.Quarter);
        saved.SubscribedUntil.ShouldNotBeNull();
        saved.SubscribedUntil!.Value.ShouldBeGreaterThan(DateTime.UtcNow.AddDays(89));

        var payment = await Context.Payments.SingleAsync();
        payment.Currency.ShouldBe("RUB");
        payment.Amount.ShouldBe((int)request.AmountKopecks);
        payment.Plan.ShouldBe(SubscriptionPlan.Quarter);
        payment.PurchasedAtUtc.ShouldBe(BeforeRise);
        payment.TelegramPaymentChargeId.ShouldBe($"card:{request.Id}");

        // Asked before the rise — the old prices stay for good, for Stars as well.
        (await new PriceSchedule { RiseAtUtc = RiseAt }.KeepsOldPricesAsync(Context, user.Id, CancellationToken.None)).ShouldBeTrue();

        _texts.ShouldContain(t => t.To == user.TelegramId && t.Text.StartsWith("Pro включён до "));
        _edits.Single().MessageId.ShouldBe(501);
        _edits.Single().Caption.ShouldContain("Подтверждено");
        (await Context.CardPaymentRequests.SingleAsync()).Status.ShouldBe(CardPaymentStatus.Approved);
    }

    [Test]
    public async Task Approval_extends_a_running_subscription_from_its_end()
    {
        var until = DateTime.UtcNow.AddDays(10);
        var user = await Learner(u => { u.IsPro = true; u.SubscriptionPlan = SubscriptionPlan.Month; u.SubscribedUntil = until; });
        var request = await WithReceipt(user, SubscriptionPlan.Month, BeforeRise);

        await Service().ApproveAsync(request.Id, Owner, AfterRise, CancellationToken.None);

        var saved = await Context.Users.AsNoTracking().SingleAsync(u => u.Id == user.Id);
        saved.SubscribedUntil!.Value.ShouldBe(until.AddDays(SubscriptionPlans.ByPlan(SubscriptionPlan.Month)!.DurationDays!.Value),
            TimeSpan.FromSeconds(1));
    }

    [Test]
    public async Task A_second_press_changes_nothing()
    {
        var user = await Learner();
        var request = await WithReceipt(user, SubscriptionPlan.Month, BeforeRise);
        await Service().ApproveAsync(request.Id, Owner, AfterRise, CancellationToken.None);
        var until = (await Context.Users.AsNoTracking().SingleAsync(u => u.Id == user.Id)).SubscribedUntil;
        _texts.Clear();

        (await Service().ApproveAsync(request.Id, Owner, AfterRise, CancellationToken.None)).ShouldBe(CardPaymentDecision.AlreadyDecided);
        (await Service().RejectAsync(request.Id, Owner, AfterRise, CancellationToken.None)).ShouldBe(CardPaymentDecision.AlreadyDecided);

        (await Context.Payments.CountAsync()).ShouldBe(1);
        (await Context.Users.AsNoTracking().SingleAsync(u => u.Id == user.Id)).SubscribedUntil.ShouldBe(until);
        (await Context.CardPaymentRequests.SingleAsync()).Status.ShouldBe(CardPaymentStatus.Approved);
        _texts.ShouldBeEmpty();
    }

    [Test]
    public async Task Only_the_owner_may_decide()
    {
        var user = await Learner();
        var request = await WithReceipt(user, SubscriptionPlan.Month, BeforeRise);

        (await Service().ApproveAsync(request.Id, user.TelegramId, AfterRise, CancellationToken.None)).ShouldBe(CardPaymentDecision.NotAllowed);
        (await Service().RejectAsync(request.Id, 42, AfterRise, CancellationToken.None)).ShouldBe(CardPaymentDecision.NotAllowed);

        (await Context.CardPaymentRequests.SingleAsync()).Status.ShouldBe(CardPaymentStatus.Pending);
        (await Context.Payments.CountAsync()).ShouldBe(0);
        (await Context.Users.AsNoTracking().SingleAsync(u => u.Id == user.Id)).IsPro.ShouldBeFalse();
    }

    [Test]
    public async Task Rejection_tells_the_person_to_write_to_support_and_grants_nothing()
    {
        var user = await Learner();
        var request = await WithReceipt(user, SubscriptionPlan.Month, BeforeRise);

        (await Service().RejectAsync(request.Id, Owner, AfterRise, CancellationToken.None)).ShouldBe(CardPaymentDecision.Done);

        _texts.ShouldContain((user.TelegramId, "Не нашли перевод. Напишите в поддержку: t.me/TraleBotSupport"));
        _edits.Single().Caption.ShouldContain("Отклонено");
        (await Context.CardPaymentRequests.SingleAsync()).Status.ShouldBe(CardPaymentStatus.Rejected);
        (await Context.Payments.CountAsync()).ShouldBe(0);
        (await Context.Users.AsNoTracking().SingleAsync(u => u.Id == user.Id)).IsPro.ShouldBeFalse();
    }

    [Test]
    public async Task The_owner_is_reminded_once_of_a_receipt_left_for_six_hours()
    {
        var user = await Learner();
        var request = await WithReceipt(user, SubscriptionPlan.Month, BeforeRise);
        var receiptAt = BeforeRise.AddMinutes(5);

        (await Service().RemindOwnerAsync(receiptAt.AddHours(5), CancellationToken.None)).ShouldBe(0);
        (await Service().RemindOwnerAsync(receiptAt.AddHours(6), CancellationToken.None)).ShouldBe(1);
        (await Service().RemindOwnerAsync(receiptAt.AddHours(7), CancellationToken.None)).ShouldBe(0);
        (await Service().RemindOwnerAsync(receiptAt.AddHours(30), CancellationToken.None)).ShouldBe(0);

        _texts.Count(t => t.To == Owner).ShouldBe(1);
        _texts.Single(t => t.To == Owner).Text.ShouldContain(CardPaymentAmounts.Format(request.AmountKopecks));
    }

    [Test]
    public async Task No_reminder_for_a_decided_request_or_one_without_a_receipt()
    {
        var waiting = await Learner();
        await Request(waiting, SubscriptionPlan.Month, BeforeRise);
        var decided = await WithReceipt(await Learner(), SubscriptionPlan.Month, BeforeRise);
        await Service().RejectAsync(decided.Id, Owner, BeforeRise.AddHours(1), CancellationToken.None);
        _texts.Clear();

        (await Service().RemindOwnerAsync(BeforeRise.AddHours(12), CancellationToken.None)).ShouldBe(0);
        _texts.ShouldBeEmpty();
    }

    // ── Gift promo «Подари грузинский» ───────────────────────────────────────

    private static readonly DateTime DuringPromo = new(2026, 12, 20, 10, 0, 0, DateTimeKind.Utc);

    [Test]
    public async Task A_gift_by_card_costs_the_gift_price_and_points_at_an_unpaid_gift()
    {
        _promo = new();
        var user = await Learner();

        var result = await Service().CreateAsync(user.TelegramId, SubscriptionPlan.Year, CardCurrency.Rub,
            new CardGiftOrder("С праздником!", false), "Анна", "anna", DuringPromo, new Random(1), CancellationToken.None);

        result.Outcome.ShouldBe(CreateCardPaymentOutcome.Created);
        result.Request!.PriceRub.ShouldBe(1790);
        var gift = await Context.GiftCodes.SingleAsync(g => g.Id == result.Request.GiftCodeId);
        gift.PaidAtUtc.ShouldBeNull();
        gift.Wish.ShouldBe("С праздником!");
        gift.BuyerName.ShouldBe("Анна");
    }

    [Test]
    public async Task During_the_promo_a_year_for_oneself_by_card_costs_no_more_than_the_gift_price()
    {
        _promo = new();

        var rub = await Request(await Learner(), SubscriptionPlan.Year, DuringPromo);
        var lari = (await Service().CreateAsync((await Learner()).TelegramId, SubscriptionPlan.HalfYear, CardCurrency.Gel,
            "Анна", "anna", DuringPromo, new Random(1), CancellationToken.None)).Request!;

        rub.PriceRub.ShouldBe(1790);
        rub.GiftCodeId.ShouldBeNull();
        lari.PriceRub.ShouldBe(33);
    }

    [Test]
    public async Task After_the_promo_a_gift_by_card_is_refused()
    {
        var user = await Learner();

        var result = await Service().CreateAsync(user.TelegramId, SubscriptionPlan.Year, CardCurrency.Rub,
            new CardGiftOrder(null, false), "Анна", "anna", AfterRise, new Random(1), CancellationToken.None);

        result.Outcome.ShouldBe(CreateCardPaymentOutcome.PromoOver);
    }

    [Test]
    public async Task Approving_a_gift_paid_by_card_makes_the_code_work_and_gives_the_buyer_30_days()
    {
        _promo = new();
        var user = await Learner();
        var sut = Service();
        var request = (await sut.CreateAsync(user.TelegramId, SubscriptionPlan.HalfYear, CardCurrency.Rub,
            new CardGiftOrder(null, true), "Анна", "anna", DuringPromo, new Random(1), CancellationToken.None)).Request!;
        (await sut.AttachReceiptAsync(user.TelegramId, new MemoryStream([1, 2, 3]), "r.jpg", ReceiptKind.Photo,
            DuringPromo.AddMinutes(5), CancellationToken.None)).ShouldBe(ReceiptOutcome.Sent);
        _receiptCaptions.Single().ShouldContain("подарок");

        var decision = await Service().ApproveAsync(request.Id, Owner, DuringPromo.AddHours(1), CancellationToken.None);

        decision.ShouldBe(CardPaymentDecision.Done);
        var gift = await Context.GiftCodes.AsNoTracking().SingleAsync();
        gift.PaidAtUtc.ShouldBe(DuringPromo.AddHours(1));
        gift.PaymentChargeId.ShouldBe($"card:{request.Id}");
        gift.Days.ShouldBe(180);
        gift.OpensAtUtc.ShouldBe(Application.Gifts.GiftPromo.DefaultOpensAtUtc);
        var buyer = await Context.Users.AsNoTracking().SingleAsync(u => u.Id == user.Id);
        buyer.IsPro.ShouldBeTrue();
        buyer.SubscribedUntil.ShouldBe(DuringPromo.AddHours(1).AddDays(30));
        var payment = await Context.Payments.SingleAsync();
        payment.PayloadId.ShouldBe("Gift_Pro_HalfYear");
        payment.Currency.ShouldBe("RUB");
        payment.PurchasedAtUtc.ShouldBe(DuringPromo);
        _texts.ShouldContain(t => t.To == user.TelegramId && t.Text.Contains($"https://t.me/trale_bot?start=gift_{gift.Code}"));
        _edits.Single().Caption.ShouldContain("Подтверждено");
    }
}
