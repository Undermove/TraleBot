using Application.Gifts;
using Application.UnitTests.Common;
using Application.UnitTests.DSL;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using Shouldly;

namespace Application.UnitTests.Gifts;

/// <summary>
/// Promo «Подари грузинский»: a paid gift makes a working code and gives the buyer +30 days; the receiver
/// redeems it once, never the buyer, never before it opens; after the deadline the promo is off.
/// </summary>
public class GiftServiceTests : CommandTestsBase
{
    private static readonly DateTime Now = new(2026, 12, 20, 10, 0, 0, DateTimeKind.Utc);
    private readonly GiftPromo _promo = new();
    private long _nextTelegramId = 88_000_000;

    private GiftService Service() => new(Context, _promo, NullLoggerFactory.Instance);

    private async Task<User> Learner(Action<User>? setup = null)
    {
        var user = Create.User().Build();
        user.TelegramId = _nextTelegramId++;
        user.RegisteredAtUtc = Now.AddDays(-90); // trial long over
        setup?.Invoke(user);
        Context.Users.Add(user);
        await Context.SaveChangesAsync();
        return user;
    }

    private async Task<GiftCode> PaidGift(User buyer, SubscriptionPlan plan = SubscriptionPlan.Year, bool openAtNewYear = false,
        string chargeId = "charge-1")
    {
        var sut = Service();
        var order = await sut.CreateOrderAsync(buyer, plan, "С Новым годом!", openAtNewYear, "Аня", Now, CancellationToken.None);
        order.Outcome.ShouldBe(CreateGiftOutcome.Created);
        var paid = await sut.CompletePurchaseAsync(order.Gift!.Id, chargeId, 999, "XTR", Now, CancellationToken.None);
        paid.Outcome.ShouldBe(GiftPaidOutcome.Paid);
        return paid.Gift!;
    }

    [Test]
    public async Task Paying_for_a_gift_makes_a_code_and_gives_the_giver_30_days()
    {
        var buyer = await Learner(u =>
        {
            u.IsPro = true;
            u.SubscriptionPlan = SubscriptionPlan.Quarter;
            u.SubscribedUntil = Now.AddDays(10);
        });

        var gift = await PaidGift(buyer);

        gift.Code.Length.ShouldBe(8);
        gift.PaidAtUtc.ShouldBe(Now);
        gift.Days.ShouldBe(365);
        gift.Wish.ShouldBe("С Новым годом!");
        gift.BuyerName.ShouldBe("Аня");
        var reloaded = await Context.Users.SingleAsync(u => u.Id == buyer.Id);
        reloaded.SubscribedUntil.ShouldBe(Now.AddDays(10 + GiftService.GiverBonusDays));
        reloaded.SubscriptionPlan.ShouldBe(SubscriptionPlan.Quarter);
        var payment = await Context.Payments.SingleAsync();
        payment.UserId.ShouldBe(buyer.Id);
        payment.PayloadId.ShouldBe("Gift_Pro_Year");
        payment.Amount.ShouldBe(999);
    }

    [Test]
    public async Task A_giver_without_Pro_gets_30_days_of_Pro_from_now()
    {
        var buyer = await Learner();

        await PaidGift(buyer, SubscriptionPlan.HalfYear);

        var reloaded = await Context.Users.SingleAsync(u => u.Id == buyer.Id);
        reloaded.IsPro.ShouldBeTrue();
        reloaded.SubscribedUntil.ShouldBe(Now.AddDays(30));
    }

    [Test]
    public async Task The_same_payment_twice_gives_the_bonus_once()
    {
        var buyer = await Learner();
        var gift = await PaidGift(buyer);

        var again = await Service().CompletePurchaseAsync(gift.Id, "charge-1", 999, "XTR", Now.AddMinutes(1), CancellationToken.None);

        again.Outcome.ShouldBe(GiftPaidOutcome.AlreadyPaid);
        (await Context.Users.SingleAsync(u => u.Id == buyer.Id)).SubscribedUntil.ShouldBe(Now.AddDays(30));
        (await Context.Payments.CountAsync()).ShouldBe(1);
    }

    [Test]
    public async Task An_unpaid_order_cannot_be_redeemed()
    {
        var buyer = await Learner();
        var order = await Service().CreateOrderAsync(buyer, SubscriptionPlan.Year, null, false, null, Now, CancellationToken.None);
        var friend = await Learner();

        var result = await Service().RedeemAsync(friend, order.Gift!.Code, Now, CancellationToken.None);

        result.Outcome.ShouldBe(RedeemGiftOutcome.NotFound);
    }

    [Test]
    public async Task Redeeming_grants_the_days_once()
    {
        var gift = await PaidGift(await Learner());
        var friend = await Learner();

        var first = await Service().RedeemAsync(friend, gift.Code.ToLowerInvariant(), Now, CancellationToken.None);
        var second = await Service().RedeemAsync(friend, gift.Code, Now.AddMinutes(5), CancellationToken.None);
        var stranger = await Learner();
        var third = await Service().RedeemAsync(stranger, gift.Code, Now.AddMinutes(6), CancellationToken.None);

        first.Outcome.ShouldBe(RedeemGiftOutcome.Redeemed);
        first.AccessUntilUtc.ShouldBe(Now.AddDays(365));
        second.Outcome.ShouldBe(RedeemGiftOutcome.AlreadyYours);
        third.Outcome.ShouldBe(RedeemGiftOutcome.Used);
        var receiver = await Context.Users.SingleAsync(u => u.Id == friend.Id);
        receiver.IsPro.ShouldBeTrue();
        receiver.SubscriptionPlan.ShouldBe(SubscriptionPlan.Year);
        receiver.SubscribedUntil.ShouldBe(Now.AddDays(365));
        (await Context.Users.SingleAsync(u => u.Id == stranger.Id)).IsPro.ShouldBeFalse();
    }

    [Test]
    public async Task Redeeming_extends_a_running_subscription_from_its_end()
    {
        var gift = await PaidGift(await Learner(), SubscriptionPlan.HalfYear);
        var friend = await Learner(u =>
        {
            u.IsPro = true;
            u.SubscriptionPlan = SubscriptionPlan.Month;
            u.SubscribedUntil = Now.AddDays(12);
        });

        var result = await Service().RedeemAsync(friend, gift.Code, Now, CancellationToken.None);

        result.AccessUntilUtc.ShouldBe(Now.AddDays(12 + 180));
    }

    [Test]
    public async Task The_buyer_cannot_redeem_their_own_gift()
    {
        var buyer = await Learner();
        var gift = await PaidGift(buyer);
        var untilAfterBonus = (await Context.Users.SingleAsync(u => u.Id == buyer.Id)).SubscribedUntil;

        var result = await Service().RedeemAsync(buyer, gift.Code, Now, CancellationToken.None);

        result.Outcome.ShouldBe(RedeemGiftOutcome.OwnGift);
        (await Context.GiftCodes.SingleAsync()).RedeemedByUserId.ShouldBeNull();
        (await Context.Users.SingleAsync(u => u.Id == buyer.Id)).SubscribedUntil.ShouldBe(untilAfterBonus);
    }

    [Test]
    public async Task A_gift_set_to_open_at_New_Year_waits_until_then()
    {
        var gift = await PaidGift(await Learner(), openAtNewYear: true);
        var friend = await Learner();
        gift.OpensAtUtc.ShouldBe(GiftPromo.DefaultOpensAtUtc);

        var early = await Service().RedeemAsync(friend, gift.Code, GiftPromo.DefaultOpensAtUtc.AddMinutes(-1), CancellationToken.None);
        var onTime = await Service().RedeemAsync(friend, gift.Code, GiftPromo.DefaultOpensAtUtc, CancellationToken.None);

        early.Outcome.ShouldBe(RedeemGiftOutcome.NotYetOpen);
        onTime.Outcome.ShouldBe(RedeemGiftOutcome.Redeemed);
    }

    [Test]
    public async Task Opening_at_New_Year_is_ignored_once_New_Year_has_come()
    {
        var buyer = await Learner();
        var order = await Service().CreateOrderAsync(buyer, SubscriptionPlan.Year, null, true, null,
            GiftPromo.DefaultOpensAtUtc.AddHours(1), CancellationToken.None);

        order.Gift!.OpensAtUtc.ShouldBeNull();
    }

    [Test]
    public async Task After_the_deadline_gifts_are_not_sold_and_the_promo_is_off()
    {
        var buyer = await Learner();
        var lastMinute = new DateTime(2027, 1, 7, 19, 59, 0, DateTimeKind.Utc); // 23:59 Tbilisi
        var after = new DateTime(2027, 1, 7, 20, 0, 0, DateTimeKind.Utc);

        _promo.IsOn(lastMinute).ShouldBeTrue();
        _promo.IsOn(after).ShouldBeFalse();
        (await Service().CreateOrderAsync(buyer, SubscriptionPlan.Year, null, false, null, after, CancellationToken.None))
            .Outcome.ShouldBe(CreateGiftOutcome.PromoOver);
        _promo.SelfPrice(SubscriptionPlan.Year, 1199, after).ShouldBe(1199);
    }

    [Test]
    public async Task Only_half_a_year_and_a_year_are_gifts()
    {
        var buyer = await Learner();

        (await Service().CreateOrderAsync(buyer, SubscriptionPlan.Month, null, false, null, Now, CancellationToken.None))
            .Outcome.ShouldBe(CreateGiftOutcome.UnknownPlan);
    }

    [Test]
    public async Task The_wish_is_cut_to_140_characters()
    {
        var order = await Service().CreateOrderAsync(await Learner(), SubscriptionPlan.Year, new string('а', 200), false, null, Now,
            CancellationToken.None);

        order.Gift!.Wish!.Length.ShouldBe(GiftService.MaxWishLength);
    }

    [Test]
    public void During_the_promo_the_price_for_oneself_is_the_gift_price_unless_the_own_is_lower()
    {
        _promo.SelfPrice(SubscriptionPlan.Year, 1199, Now).ShouldBe(999);
        _promo.SelfPrice(SubscriptionPlan.HalfYear, 649, Now).ShouldBe(549);
        // Old prices kept for good stay lower.
        _promo.SelfPrice(SubscriptionPlan.Year, 849, Now).ShouldBe(849);
        _promo.SelfPrice(SubscriptionPlan.HalfYear, 449, Now).ShouldBe(449);
        // Other plans are not in the promo.
        _promo.SelfPrice(SubscriptionPlan.Month, 149, Now).ShouldBe(149);
        _promo.SelfPrice(SubscriptionPlan.Year, 2190, Now, "RUB").ShouldBe(1790);
        _promo.SelfPrice(SubscriptionPlan.Year, 75, Now, "GEL").ShouldBe(60);
    }

    [Test]
    public void Gift_links_carry_the_code()
    {
        GiftService.CodeFromLink("gift_ab3k9mzq").ShouldBe("AB3K9MZQ");
        GiftService.CodeFromLink("ref_123").ShouldBeNull();
        GiftService.CodeFromLink("gift_").ShouldBeNull();
        GiftService.CodeFromLink("gift_a;b").ShouldBeNull();
        var id = Guid.NewGuid();
        GiftService.TryParseStarsPayload(GiftService.StarsPayload(id), out var parsed).ShouldBeTrue();
        parsed.ShouldBe(id);
        Application.MiniApp.SubscriptionPlans.IsStarsPayload(GiftService.StarsPayload(id)).ShouldBeTrue();
        Application.MiniApp.SubscriptionPlans.ByPayload(GiftService.StarsPayload(id)).ShouldBeNull();
    }
}
