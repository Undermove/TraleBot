using Application.Admin;
using Domain.Entities;
using Shouldly;

namespace Application.UnitTests.Admin;

/// <summary>
/// A gift from the admin on top of a paid plan only adds days: whoever paid for a year and got a month
/// in thanks still sees «1 год».
/// </summary>
public class GrantProKeptPlanTests
{
    private static readonly DateTime Now = new(2026, 11, 30, 0, 0, 0, DateTimeKind.Utc);

    private static User Pro(SubscriptionPlan plan, DateTime? until) => new()
    {
        InitialLanguageSet = true,
        IsPro = true,
        SubscriptionPlan = plan,
        SubscribedUntil = until,
    };

    [Test]
    public void A_gift_month_on_top_of_an_active_year_keeps_the_year() =>
        GrantProService.KeptPlan(Pro(SubscriptionPlan.Year, Now.AddDays(365)), SubscriptionPlan.Month, Now)
            .ShouldBe(SubscriptionPlan.Year);

    [Test]
    public void A_longer_gift_on_top_of_an_active_month_becomes_the_plan() =>
        GrantProService.KeptPlan(Pro(SubscriptionPlan.Month, Now.AddDays(10)), SubscriptionPlan.Year, Now)
            .ShouldBe(SubscriptionPlan.Year);

    [Test]
    public void Lifetime_stays_lifetime() =>
        GrantProService.KeptPlan(Pro(SubscriptionPlan.Lifetime, null), SubscriptionPlan.Month, Now)
            .ShouldBe(SubscriptionPlan.Lifetime);

    [Test]
    public void A_gift_after_the_paid_plan_ran_out_is_the_plan() =>
        GrantProService.KeptPlan(Pro(SubscriptionPlan.Year, Now.AddDays(-1)), SubscriptionPlan.Month, Now)
            .ShouldBe(SubscriptionPlan.Month);

    [Test]
    public void A_gift_to_someone_without_pro_is_the_plan() =>
        GrantProService.KeptPlan(new User { InitialLanguageSet = true }, SubscriptionPlan.Month, Now)
            .ShouldBe(SubscriptionPlan.Month);
}
