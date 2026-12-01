using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text.Json;
using Domain.Entities;

namespace Application.MiniApp;

/// <summary>
/// Days a streak freeze covered (UTC dates). Written when a freeze is used
/// (<see cref="Record"/>) and read for the profile heatmap (<see cref="Of"/>).
/// </summary>
public static class FrozenDays
{
    private const int KeepDays = 366;

    /// <summary>Adds the given UTC dates to <see cref="MiniAppUserProgress.FrozenDaysJson"/>, keeping the last year.</summary>
    public static void Record(MiniAppUserProgress progress, IEnumerable<DateOnly> days, DateOnly todayUtc)
    {
        var all = Parse(progress.FrozenDaysJson).Concat(days);
        progress.FrozenDaysJson = Serialize(all.Where(d => d >= todayUtc.AddDays(-KeepDays)));
    }

    /// <summary>
    /// The recorded frozen days plus the ones inferred for the current streak. Freezes used before
    /// <see cref="MiniAppUserProgress.FrozenDaysJson"/> existed were not recorded, but the streak counts
    /// played days only, so the gaps between the last <c>Streak</c> played UTC days are exactly the
    /// days a freeze covered.
    /// </summary>
    public static List<DateOnly> Of(MiniAppUserProgress progress) =>
        Parse(progress.FrozenDaysJson)
            .Concat(InferForCurrentStreak(progress.Streak, ParsePlayedDays(progress.ActivityDaysJson)))
            .Distinct()
            .Order()
            .ToList();

    /// <summary>Gaps between the last <paramref name="streak"/> distinct played days.</summary>
    public static IEnumerable<DateOnly> InferForCurrentStreak(int streak, IEnumerable<DateOnly> playedDays)
    {
        if (streak < 2) yield break;
        var window = playedDays.Distinct().OrderDescending().Take(streak).Order().ToList();
        for (var i = 1; i < window.Count; i++)
        {
            for (var d = window[i - 1].AddDays(1); d < window[i]; d = d.AddDays(1))
            {
                yield return d;
            }
        }
    }

    public static List<DateOnly> Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try
        {
            var raw = JsonSerializer.Deserialize<List<string>>(json) ?? new();
            var result = new List<DateOnly>(raw.Count);
            foreach (var s in raw)
            {
                if (DateOnly.TryParseExact(s, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d))
                {
                    result.Add(d);
                }
            }
            return result;
        }
        catch (JsonException)
        {
            return new();
        }
    }

    public static string Serialize(IEnumerable<DateOnly> days) =>
        JsonSerializer.Serialize(days.Distinct().Order()
            .Select(d => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)));

    // ActivityDaysJson holds ISO-8601 UTC timestamps, one per played UTC day.
    private static IEnumerable<DateOnly> ParsePlayedDays(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return [];
        try
        {
            var raw = JsonSerializer.Deserialize<List<string>>(json) ?? new();
            var result = new List<DateOnly>(raw.Count);
            foreach (var s in raw)
            {
                if (DateTime.TryParse(s, CultureInfo.InvariantCulture,
                        DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal, out var dt))
                {
                    result.Add(DateOnly.FromDateTime(dt));
                }
            }
            return result;
        }
        catch (JsonException)
        {
            return [];
        }
    }
}
