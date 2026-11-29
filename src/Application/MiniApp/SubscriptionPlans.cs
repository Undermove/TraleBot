using Domain.Entities;

namespace Application.MiniApp;

public record SubscriptionPlanInfo(
    SubscriptionPlan Plan,
    string PayloadId,
    int StarsPrice,
    int? DurationDays,
    string Title,
    string Description);

public static class SubscriptionPlans
{
    /// <summary>
    /// The plan the person keeps after a purchase or a gift: on top of an active longer plan the new one
    /// only adds days — someone who has a year and buys or gets a month still has «1 год», not «1 месяц».
    /// Lifetime stays Lifetime. Without an active subscription the new plan is the plan.
    /// </summary>
    public static SubscriptionPlan KeptPlan(User user, SubscriptionPlan added, DateTime nowUtc)
    {
        if (!user.IsPro || user.SubscriptionPlan is not { } current) return added;
        if (current == SubscriptionPlan.Lifetime) return current;
        var active = user.SubscribedUntil is { } until && until > nowUtc;
        return active && current > added ? current : added;
    }

    /// <summary>
    /// Plans available for purchase by end users — exposed via /api/miniapp/plans.
    /// Lifetime is intentionally excluded: legal/operational complexity if the
    /// service shuts down. The enum value still exists so historical grants /
    /// admin-granted Lifetimes stay readable.
    /// </summary>
    public static readonly IReadOnlyList<SubscriptionPlanInfo> All = new List<SubscriptionPlanInfo>
    {
        new(SubscriptionPlan.Month,    "Stars_Pro_Month",    100, 30,  "1 месяц",   "Про-доступ на 30 дней"),
        new(SubscriptionPlan.Quarter,  "Stars_Pro_Quarter",  249, 90,  "3 месяца",  "Про-доступ на 3 месяца"),
        new(SubscriptionPlan.HalfYear, "Stars_Pro_HalfYear", 449, 180, "6 месяцев", "Про-доступ на 6 месяцев"),
        new(SubscriptionPlan.Year,     "Stars_Pro_Year",     849, 365, "1 год",     "Про-доступ на год"),
    };

    /// <summary>
    /// All known plans including Lifetime — for back-compat reading historical
    /// payments / admin grants. NOT in /api/miniapp/plans.
    /// </summary>
    private static readonly IReadOnlyList<SubscriptionPlanInfo> Known = new List<SubscriptionPlanInfo>
    {
        new(SubscriptionPlan.Month,    "Stars_Pro_Month",    100,  30,   "1 месяц",   "Про-доступ на 30 дней"),
        new(SubscriptionPlan.Quarter,  "Stars_Pro_Quarter",  249,  90,   "3 месяца",  "Про-доступ на 3 месяца"),
        new(SubscriptionPlan.HalfYear, "Stars_Pro_HalfYear", 449,  180,  "6 месяцев", "Про-доступ на 6 месяцев"),
        new(SubscriptionPlan.Year,     "Stars_Pro_Year",     849,  365,  "1 год",     "Про-доступ на год"),
        new(SubscriptionPlan.Lifetime, "Stars_Pro_Lifetime", 1399, null, "Навсегда",  "Про-доступ навсегда"),
    };

    /// <summary>Prices from <see cref="PriceSchedule.RiseAtUtc"/> on, for everyone who has not paid before.</summary>
    private static readonly IReadOnlyDictionary<SubscriptionPlan, int> Raised = new Dictionary<SubscriptionPlan, int>
    {
        [SubscriptionPlan.Month] = 149,
        [SubscriptionPlan.Quarter] = 349,
        [SubscriptionPlan.HalfYear] = 649,
        [SubscriptionPlan.Year] = 1199,
    };

    /// <summary>The plan's price after the rise; a plan that does not go up keeps its price.</summary>
    public static int RaisedPrice(SubscriptionPlanInfo plan) =>
        Raised.TryGetValue(plan.Plan, out var stars) ? stars : plan.StarsPrice;

    public static SubscriptionPlanInfo? ByPayload(string payload) =>
        Known.FirstOrDefault(p => p.PayloadId == payload);

    public static SubscriptionPlanInfo? ByPlan(SubscriptionPlan plan) =>
        Known.FirstOrDefault(p => p.Plan == plan);

    public static bool IsStarsPayload(string? payload) =>
        payload != null && payload.StartsWith("Stars_Pro");
}
