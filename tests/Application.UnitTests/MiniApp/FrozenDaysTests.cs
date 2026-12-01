using Application.MiniApp;
using Application.MiniApp.Queries;
using Application.UnitTests.Common;
using Application.UnitTests.DSL;
using Domain.Entities;
using Shouldly;

namespace Application.UnitTests.MiniApp;

// Days a streak freeze covered: recorded when it is used, inferred for the current streak
// for freezes used before they were recorded.
public class FrozenDaysTests : CommandTestsBase
{
    private static DateOnly D(string s) => DateOnly.Parse(s);

    private static string Played(params string[] days) =>
        System.Text.Json.JsonSerializer.Serialize(days.Select(d => d + "T10:00:00Z"));

    [Test]
    public void The_owners_streak_25_to_29_november_and_1_december_was_saved_on_30_november()
    {
        // Prod 01.12.2026: Streak 6, StreakFreezes 2, played 25–29.11 and 01.12 (plus older days).
        var progress = new MiniAppUserProgress
        {
            Streak = 6,
            ActivityDaysJson = Played("2026-11-16", "2026-11-17", "2026-11-25", "2026-11-26", "2026-11-27",
                "2026-11-28", "2026-11-29", "2026-12-01")
        };

        FrozenDays.Of(progress).ShouldBe([D("2026-11-30")]);
    }

    [Test]
    public void Gaps_before_the_current_streak_are_not_frozen_days()
    {
        // Streak 2: only 29.11 and 01.12 belong to it; the gap 17–28.11 broke an older streak.
        FrozenDays.InferForCurrentStreak(2, [D("2026-11-17"), D("2026-11-29"), D("2026-12-01")])
            .ShouldBe([D("2026-11-30")]);
    }

    [Test]
    public void A_streak_of_one_day_has_no_frozen_days()
    {
        FrozenDays.InferForCurrentStreak(1, [D("2026-11-20"), D("2026-12-01")]).ShouldBeEmpty();
    }

    [Test]
    public void Several_missed_days_in_a_row_are_all_frozen()
    {
        FrozenDays.InferForCurrentStreak(3, [D("2026-11-25"), D("2026-11-26"), D("2026-11-29")])
            .ShouldBe([D("2026-11-27"), D("2026-11-28")]);
    }

    [Test]
    public void Recorded_and_inferred_days_are_merged_without_repeats()
    {
        var progress = new MiniAppUserProgress
        {
            Streak = 2,
            ActivityDaysJson = Played("2026-11-29", "2026-12-01"),
            FrozenDaysJson = """["2026-10-03","2026-11-30"]"""
        };

        FrozenDays.Of(progress).ShouldBe([D("2026-10-03"), D("2026-11-30")]);
    }

    [Test]
    public void Broken_json_gives_no_days()
    {
        FrozenDays.Parse("not json").ShouldBeEmpty();
        FrozenDays.Of(new MiniAppUserProgress { Streak = 5, ActivityDaysJson = "oops" }).ShouldBeEmpty();
    }

    [Test]
    public async Task The_heatmap_gets_frozen_days_and_the_freezes_left()
    {
        var user = Create.User().Build();
        Context.Users.Add(user);
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        string Day(int ago) => today.AddDays(-ago).ToString("yyyy-MM-dd");
        Context.MiniAppUserProgresses.Add(new MiniAppUserProgress
        {
            Id = Guid.NewGuid(), UserId = user.Id, CompletedLessonsJson = "{}", Streak = 3, StreakFreezes = 2,
            LastPlayedAtUtc = DateTime.UtcNow,
            ActivityDaysJson = Played(Day(3), Day(2), Day(0)),
            FrozenDaysJson = $"""["{Day(100)}"]""", // outside the 35-day window
            CreatedAtUtc = DateTime.UtcNow, UpdatedAtUtc = DateTime.UtcNow
        });
        await Context.SaveChangesAsync();

        var result = await new GetActivityDaysQuery(Context).ExecuteAsync(user.Id, 35, CancellationToken.None);

        result.FrozenDays.ShouldBe([Day(1)]);
        result.StreakFreezes.ShouldBe(2);
        result.Dates.Count.ShouldBeGreaterThanOrEqualTo(3);
    }
}
