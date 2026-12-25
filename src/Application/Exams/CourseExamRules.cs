using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Serialization;
using Domain.Entities;

namespace Application.Exams;

/// <summary>How one part of an attempt went. Parts the attempt never reached have <see cref="Total"/> 0.</summary>
public record ExamPartScore(string Id, int Correct, int Total)
{
    /// <summary>Exams taken by parts («Рубеж A2») only: how each task of the part was answered, in order — an attempt can be continued from here.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<bool>? Marks { get; init; }

    /// <summary>Exams taken by parts only: when the part was finished. Null — still going. A finished part is kept from this moment.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public DateTime? At { get; init; }
}

/// <summary>
/// The numbers of an exam taken by parts, each with its own threshold («Рубеж A2»). The only place they live.
/// </summary>
/// <param name="PartTasks">Tasks in one part.</param>
/// <param name="MinPerPart">Right answers a part needs to be passed: a strong part does not pull a weak one.</param>
/// <param name="MinTotal">Right answers the whole exam needs, counted over the best result of every part.</param>
/// <param name="KeepPassedPartsDays">Days the result of a part is kept: a passed part is not taken again while it is kept.</param>
/// <param name="ResumeHours">Hours an unfinished attempt can be continued for without spending a new one.</param>
public record ExamByParts(int PartTasks, int MinPerPart, int MinTotal, int KeepPassedPartsDays, int ResumeHours)
{
    /// <summary>Mistakes a part forgives; one more ends the part at once (it cannot be passed any more).</summary>
    public int MistakesPerPart => PartTasks - MinPerPart;
}

/// <summary>The rules of one course exam.</summary>
/// <param name="MistakesAllowed">Mistakes forgiven: over the whole attempt, and for an exam by parts — in one part.</param>
/// <param name="Modules">Modules of the level: a pass shows them as done.</param>
public record ExamSpec(
    string Code, IReadOnlyList<string> Parts, int Tasks, int AttemptsPerDay, int MistakesAllowed, int PassXp, IReadOnlyList<string> Modules, ExamByParts? ByParts);

/// <summary>Where a person stands in one part of an exam by parts: the best kept result and until when it is kept.</summary>
public record ExamPartStanding(string Id, int? Best, bool Passed, DateTime? KeptUntilUtc);

/// <summary>
/// The rules of the course exams «Рубеж A1» and «Рубеж A2». The only copy: the mini-app composes the tasks and shows
/// what the server says, the server decides whether an attempt may start and whether it is passed.
/// The constants and methods without a code are the rules of A1 (one run of 30 tasks, four mistakes forgiven);
/// A2 is taken by parts — see <see cref="A2Spec"/> and the methods that take an <see cref="ExamSpec"/>.
/// </summary>
public static class CourseExamRules
{
    public const string A1 = "A1";
    public const string A2 = "A2";
    public const string B1 = "B1";
    public const string B2 = "B2";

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

    /// <summary>Modules of the level A2 (the stations between the arches A1 and A2).</summary>
    public static readonly IReadOnlyList<string> A2Modules = new[]
    {
        "city", "city-food", "city-home", "city-compare", "past-yesterday", "past-who", "past-weekend", "plans-tomorrow", "plans-requests", "plans-directions", "plans-doctor", "plans-yard"
    };

    public static readonly ExamSpec A1Spec = new(A1, Parts, Tasks, AttemptsPerDay, MistakesAllowed, PassXp, A1Modules, null);

    /// <summary>
    /// «Рубеж A2»: four skills of 14 tasks. Passed when every part has at least 10 right answers and all four together
    /// at least 45. Two attempts a day; a finished part is kept for 7 days, so the next attempt takes only what is not passed;
    /// an unfinished attempt can be continued for 24 hours. The numbers are a proposal of the A2 plan — change them here.
    /// </summary>
    public static readonly ExamSpec A2Spec = new(
        A2, new[] { "listen", "read", "write", "speak" }, Tasks: 56, AttemptsPerDay: 2, MistakesAllowed: 4, PassXp: 400, A2Modules,
        new ExamByParts(PartTasks: 14, MinPerPart: 10, MinTotal: 45, KeepPassedPartsDays: 7, ResumeHours: 24));

    /// <summary>Modules of the level B1 (the stations between the arches A2 and B1). The mini-app mirrors it (exam/b1.content.ts, B1_MODULE_IDS).</summary>
    public static readonly IReadOnlyList<string> B1Modules = new[]
    {
        "before-child", "before-suddenly", "before-road", "like-taste", "like-feel", "like-gift", "if-then", "if-dream", "if-why"
    };

    /// <summary>
    /// «Рубеж B1» (a week at Nino's in the village): four skills of 15 tasks. Passed when every part has at least 11 right
    /// answers and all four together at least 48. Two attempts a day; a finished part is kept for 7 days; an unfinished attempt
    /// can be continued for 24 hours. The numbers are those of the B1 plan (section 14.1).
    /// </summary>
    public static readonly ExamSpec B1Spec = new(
        B1, new[] { "listen", "read", "write", "speak" }, Tasks: 60, AttemptsPerDay: 2, MistakesAllowed: 4, PassXp: 600, B1Modules,
        new ExamByParts(PartTasks: 15, MinPerPart: 11, MinTotal: 48, KeepPassedPartsDays: 7, ResumeHours: 24));

    /// <summary>Modules of the level B2 (the stations between the arches B1 and B2). The mini-app mirrors it (lessonkit/modules.ts, B2_MODULES).</summary>
    public static readonly IReadOnlyList<string> B2Modules = new[]
    {
        "say-turns-out", "say-never", "say-told", "real-which", "real-signs", "real-news", "mind-agree", "mind-should", "mind-debate"
    };

    /// <summary>
    /// «Рубеж B2»: the numbers of B1 — four skills of 15 tasks, at least 11 right answers in every part and 48 in all,
    /// two attempts a day, a finished part is kept for 7 days, an unfinished attempt can be continued for 24 hours — and +800 XP.
    /// </summary>
    public static readonly ExamSpec B2Spec = new(
        B2, new[] { "listen", "read", "write", "speak" }, Tasks: 60, AttemptsPerDay: 2, MistakesAllowed: 4, PassXp: 800, B2Modules,
        new ExamByParts(PartTasks: 15, MinPerPart: 11, MinTotal: 48, KeepPassedPartsDays: 7, ResumeHours: 24));

    private static readonly IReadOnlyDictionary<string, ExamSpec> Specs =
        new Dictionary<string, ExamSpec> { [A1] = A1Spec, [A2] = A2Spec, [B1] = B1Spec, [B2] = B2Spec };

    public static bool Known(string? code) => code != null && Specs.ContainsKey(code);

    /// <summary>The rules of a known exam.</summary>
    public static ExamSpec For(string code) => Specs[code];

    /// <summary>Accepts the code in any case (<c>a1</c> in the address).</summary>
    public static string? Normalize(string? code) =>
        code == null ? null : Specs.Keys.FirstOrDefault(k => string.Equals(k, code, StringComparison.OrdinalIgnoreCase));

    public static DateTime DayStart(DateTime nowUtc) => DateTime.SpecifyKind(nowUtc.Date, DateTimeKind.Utc);

    /// <summary>When the next attempt opens: the start of the next UTC day.</summary>
    public static DateTime NextDay(DateTime nowUtc) => DayStart(nowUtc).AddDays(1);

    public static int AttemptsLeft(int startedToday) => Math.Max(0, AttemptsPerDay - startedToday);

    public static int AttemptsLeft(ExamSpec spec, int startedToday) => Math.Max(0, spec.AttemptsPerDay - startedToday);

    // ───────── Exams by parts («Рубеж A2») ─────────

    /// <summary>A part is over: every task is answered, or there are more mistakes than a passed part may have.</summary>
    public static bool PartDone(ExamByParts rules, IReadOnlyList<bool> marks) =>
        marks.Count >= rules.PartTasks || marks.Count(m => !m) > rules.MistakesPerPart;

    /// <summary>The answers of a part cut where the part ended: nothing is counted after the last task or after the mistake that ended it.</summary>
    public static IReadOnlyList<bool> CutAtEnd(ExamByParts rules, IReadOnlyList<bool> marks)
    {
        var mistakes = 0;
        for (var i = 0; i < marks.Count; i++)
        {
            if (!marks[i]) mistakes++;
            if (i + 1 >= rules.PartTasks || mistakes > rules.MistakesPerPart) return marks.Take(i + 1).ToList();
        }

        return marks;
    }

    /// <summary>
    /// Where the person stands in every part: the best result among the parts finished within the keeping window.
    /// <paramref name="finished"/> — finished parts of any attempts (<see cref="ExamPartScore.At"/> is set).
    /// </summary>
    public static IReadOnlyList<ExamPartStanding> Standing(ExamSpec spec, IEnumerable<ExamPartScore> finished, DateTime nowUtc)
    {
        var rules = spec.ByParts!;
        var since = nowUtc.AddDays(-rules.KeepPassedPartsDays);
        var kept = finished.Where(p => p.At != null && p.At > since).ToList();
        return spec.Parts.Select(id =>
        {
            var best = kept.Where(p => p.Id == id).OrderByDescending(p => p.Correct).ThenByDescending(p => p.At).FirstOrDefault();
            return best == null
                ? new ExamPartStanding(id, null, false, null)
                : new ExamPartStanding(id, best.Correct, best.Correct >= rules.MinPerPart, best.At!.Value.AddDays(rules.KeepPassedPartsDays));
        }).ToList();
    }

    public static int Total(IReadOnlyList<ExamPartStanding> standing) => standing.Sum(p => p.Best ?? 0);

    /// <summary>Passed: every part has its minimum and all the parts together have the total.</summary>
    public static bool Passed(ExamSpec spec, IReadOnlyList<ExamPartStanding> standing) =>
        standing.All(p => p.Passed) && Total(standing) >= spec.ByParts!.MinTotal;

    /// <summary>
    /// Parts the next attempt takes: those not passed. When every part is passed but the total is short —
    /// the parts below the even share of the total (12 of 14): raising them is the way to the total.
    /// </summary>
    public static IReadOnlyList<string> PartsToTake(ExamSpec spec, IReadOnlyList<ExamPartStanding> standing)
    {
        var rules = spec.ByParts!;
        var failed = standing.Where(p => !p.Passed).Select(p => p.Id).ToList();
        if (failed.Count > 0 || Passed(spec, standing)) return failed;
        var share = (rules.MinTotal + spec.Parts.Count - 1) / spec.Parts.Count;
        return standing.Where(p => (p.Best ?? 0) < share).Select(p => p.Id).ToList();
    }

    /// <summary>What a failed exam by parts is short of: the first part not passed, or <c>total</c> when only the total is short.</summary>
    public static string? FailedPart(ExamSpec spec, IReadOnlyList<ExamPartStanding> standing) =>
        Passed(spec, standing) ? null : standing.FirstOrDefault(p => !p.Passed)?.Id ?? "total";

    /// <summary>The same tasks for the same person and attempt: the mini-app builds an attempt from this seed and the number of the attempt.</summary>
    public static int Seed(Guid userId) => BitConverter.ToInt32(userId.ToByteArray(), 0) & int.MaxValue;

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
    public static IReadOnlySet<string> ClosedModules(MiniAppUserProgress? progress)
    {
        var passed = PassedExams(progress);
        var closed = new HashSet<string>();
        // A passed arch closes every station before it — as on the course map: A2 closes the stations of A1 as well.
        var b2 = passed.ContainsKey(B2);
        var b1 = b2 || passed.ContainsKey(B1);
        var a2 = b1 || passed.ContainsKey(A2);
        if (a2 || passed.ContainsKey(A1)) closed.UnionWith(A1Modules);
        if (a2) closed.UnionWith(A2Modules);
        if (b1) closed.UnionWith(B1Modules);
        if (b2) closed.UnionWith(B2Modules);
        return closed;
    }
}
