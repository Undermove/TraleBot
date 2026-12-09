using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using Domain.Entities;

namespace Application.Exams;

/// <summary>How one part of an attempt went. Parts the attempt never reached have <see cref="Total"/> 0.</summary>
public record ExamPartScore(string Id, int Correct, int Total);

/// <summary>
/// The rules of the course exam «Рубеж A1». The only copy: the mini-app composes the tasks and shows
/// what the server says, the server decides whether an attempt may start and whether it is passed.
/// </summary>
public static class CourseExamRules
{
    public const string A1 = "A1";

    /// <summary>Attempts a person may start in one UTC day — the same day the streak and the task of the day count by.</summary>
    public const int AttemptsPerDay = 2;

    /// <summary>Mistakes an attempt forgives; one more ends it at once.</summary>
    public const int MistakesAllowed = 4;

    /// <summary>Tasks in one attempt. The mini-app mirrors it (exam/pool.ts, EXAM_PLAN).</summary>
    public const int Tasks = 30;

    /// <summary>XP for the pass — ten lessons' worth, once.</summary>
    public const int PassXp = 200;

    /// <summary>Parts in the order they are played.</summary>
    public static readonly IReadOnlyList<string> Parts = new[] { "read", "meet", "numbers", "day", "talk" };

    /// <summary>Modules of the stations before the arch: a pass shows them as done.</summary>
    public static readonly IReadOnlyList<string> A1Modules = new[] { "alphabet-progressive", "intro", "numbers", "my-day" };

    public static bool Known(string? code) => code == A1;

    /// <summary>Accepts the code in any case (<c>a1</c> in the address).</summary>
    public static string? Normalize(string? code) => string.Equals(code, A1, StringComparison.OrdinalIgnoreCase) ? A1 : null;

    public static DateTime DayStart(DateTime nowUtc) => DateTime.SpecifyKind(nowUtc.Date, DateTimeKind.Utc);

    /// <summary>When the next attempt opens: the start of the next UTC day.</summary>
    public static DateTime NextDay(DateTime nowUtc) => DayStart(nowUtc).AddDays(1);

    public static int AttemptsLeft(int startedToday) => Math.Max(0, AttemptsPerDay - startedToday);

    /// <summary>
    /// What the mini-app reported makes sense: known parts in their order, counts within bounds,
    /// no more tasks than the exam has.
    /// </summary>
    public static bool Valid(IReadOnlyList<ExamPartScore>? parts) =>
        parts != null
        && parts.Count == Parts.Count
        && parts.Select(p => p.Id).SequenceEqual(Parts)
        && parts.All(p => p.Total >= 0 && p.Correct >= 0 && p.Correct <= p.Total)
        && parts.Sum(p => p.Total) is > 0 and <= Tasks;

    public static int Mistakes(IReadOnlyList<ExamPartScore> parts) => parts.Sum(p => p.Total - p.Correct);

    /// <summary>Passed: every task answered and no more than <see cref="MistakesAllowed"/> mistakes.</summary>
    public static bool Passed(IReadOnlyList<ExamPartScore> parts) =>
        parts.Sum(p => p.Total) == Tasks && Mistakes(parts) <= MistakesAllowed;

    /// <summary>The part a failed attempt ended on: the last one with answers.</summary>
    public static string? FailedPart(IReadOnlyList<ExamPartScore> parts) =>
        Passed(parts) ? null : parts.LastOrDefault(p => p.Total > 0)?.Id;

    /// <summary>Exams the person passed: code → time of the pass.</summary>
    public static Dictionary<string, DateTime> PassedExams(MiniAppUserProgress? progress)
    {
        if (string.IsNullOrWhiteSpace(progress?.PassedExamsJson)) return new();
        try
        {
            var raw = JsonSerializer.Deserialize<Dictionary<string, DateTime>>(progress.PassedExamsJson) ?? new();
            return raw.ToDictionary(p => p.Key, p => DateTime.SpecifyKind(p.Value.ToUniversalTime(), DateTimeKind.Utc));
        }
        catch (JsonException)
        {
            return new();
        }
    }

    public static void SetPassed(MiniAppUserProgress progress, string code, DateTime? atUtc)
    {
        var passed = PassedExams(progress);
        if (atUtc == null) passed.Remove(code);
        else passed[code] = DateTime.SpecifyKind(atUtc.Value, DateTimeKind.Utc);
        progress.PassedExamsJson = passed.Count == 0 ? null : JsonSerializer.Serialize(passed);
    }

    /// <summary>Modules a passed exam closes — the course no longer offers their lessons as «new».</summary>
    public static IReadOnlySet<string> ClosedModules(MiniAppUserProgress? progress) =>
        PassedExams(progress).ContainsKey(A1) ? A1Modules.ToHashSet() : new HashSet<string>();
}
