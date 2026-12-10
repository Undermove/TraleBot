using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Application.Common.Interfaces.MiniApp;
using Application.MiniApp;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Application.Exams;

/// <summary>What the mini-app shows on the exam card: is it passed, how many attempts are left today, how the last one went.</summary>
public record CourseExamState(
    string Code,
    DateTime? PassedAtUtc,
    int AttemptsLeft,
    int AttemptsPerDay,
    DateTime NextAttemptAtUtc,
    int MistakesAllowed,
    int Tasks,
    int PassXp,
    CourseExamLast? Last)
{
    /// <summary>Only for an exam taken by parts («Рубеж A2»): where the person stands in every part and the attempt to continue.</summary>
    [System.Text.Json.Serialization.JsonIgnore(Condition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull)]
    public ExamByPartsState? ByParts { get; init; }
}

/// <summary>An exam by parts: the numbers, the kept result of every part, the unfinished attempt and what the next one takes.</summary>
/// <param name="Next">Parts a new attempt would take (not passed, or — when only the total is short — the weakest).</param>
public record ExamByPartsState(
    int PartTasks, int MinPerPart, int MinTotal, int KeepDays, int ResumeHours,
    IReadOnlyList<ExamPartStanding> Parts, int Total, ExamOpenAttempt? Open, IReadOnlyList<string> Next);

/// <summary>An attempt that can be continued. The mini-app builds the same tasks from <see cref="Seed"/> and <see cref="Round"/>.</summary>
public record ExamOpenAttempt(
    Guid AttemptId, int Seed, int Round, DateTime StartedAtUtc, DateTime ResumeUntilUtc, IReadOnlyList<ExamOpenPart> Parts);

public record ExamOpenPart(string Id, IReadOnlyList<bool> Marks, bool Done);

/// <summary>Answers of one part reported while the attempt goes on.</summary>
public record ExamPartMarks(string Id, IReadOnlyList<bool> Marks);

/// <summary>What saving the answers gave: the attempt may have ended with this report.</summary>
public record ExamSaveResult(bool Finished, bool Passed, int XpEarned, object Progress, CourseExamState State);

/// <summary>The last finished attempt — to say what to repeat when the attempts are over.</summary>
public record CourseExamLast(bool Passed, int Mistakes, string? FailedPart, IReadOnlyList<ExamPartScore> Parts, DateTime FinishedAtUtc);

public abstract record ExamStartResult
{
    public record Started(Guid AttemptId, CourseExamState State) : ExamStartResult;
    public record NoAttempts(CourseExamState State) : ExamStartResult;
    public record AlreadyPassed(CourseExamState State) : ExamStartResult;
}

public record ExamFinishResult(bool Passed, int XpEarned, object Progress, CourseExamState State);

/// <summary>
/// The course exams «Рубеж A1» and «Рубеж A2»: the day's limit of attempts, the result of an attempt, the date of the pass.
/// A1 is one run reported at the end (<see cref="FinishAsync"/>). A2 is taken by parts: the answers are saved as the person
/// goes (<see cref="SaveAsync"/>), an unfinished attempt is continued, a finished part is kept for days — all of it lives in
/// <see cref="CourseExamAttempt.PartsJson"/> (answers and the finish time of every part of the attempt), so no new columns.
/// Open to everyone — no payment and no lessons required. A pass is stored apart from lessons
/// (<see cref="MiniAppUserProgress.PassedExamsJson"/>): nothing is written into the completed lessons.
/// Every start, fail and pass leaves a row in AppEvents (<c>exam_start</c>, <c>exam_fail</c>, <c>exam_pass</c>;
/// target — <c>a1</c> or, for a fail, <c>a1-&lt;part&gt;</c>; value — mistakes, for a fail — tasks answered).
/// Service per ARCHITECTURE.md.
/// </summary>
public class CourseExamService(ITraleDbContext dbContext, IProgressCalculator progressCalculator)
{
    public const string StartEvent = "exam_start";
    public const string FailEvent = "exam_fail";
    public const string PassEvent = "exam_pass";

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public async Task<CourseExamState> GetStateAsync(Guid userId, string code, DateTime now, CancellationToken ct)
    {
        var progress = await dbContext.MiniAppUserProgresses.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == userId, ct);
        return await StateAsync(userId, code, progress, now, ct);
    }

    /// <summary>Starts an attempt if the day's limit allows. A started attempt counts even when it is never finished.</summary>
    public async Task<ExamStartResult> StartAsync(Guid userId, string code, DateTime now, CancellationToken ct)
    {
        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        var state = await StateAsync(userId, code, progress, now, ct);
        if (state.PassedAtUtc != null)
        {
            return new ExamStartResult.AlreadyPassed(state);
        }

        // An exam by parts: the unfinished attempt goes on and no new attempt is spent.
        if (state.ByParts?.Open is { } open)
        {
            return new ExamStartResult.Started(open.AttemptId, state);
        }

        if (state.AttemptsLeft <= 0)
        {
            return new ExamStartResult.NoAttempts(state);
        }

        var attempt = new CourseExamAttempt { Id = Guid.NewGuid(), UserId = userId, Code = code, StartedAtUtc = now };
        if (state.ByParts is { } byParts)
        {
            // An attempt nobody came back to in time is over: what was answered in it stays, the rest is not passed.
            await CloseStaleAsync(userId, code, progress, now, ct);
            var take = byParts.Next.Count > 0 ? byParts.Next : CourseExamRules.For(code).Parts;
            attempt.PartsJson = JsonSerializer.Serialize(take.Select(id => new ExamPartScore(id, 0, 0) { Marks = [] }), Json);
        }

        dbContext.CourseExamAttempts.Add(attempt);
        AddEvent(userId, StartEvent, code.ToLowerInvariant(), null, now);
        await dbContext.SaveChangesAsync(ct);

        return state.ByParts == null
            ? new ExamStartResult.Started(attempt.Id, state with { AttemptsLeft = state.AttemptsLeft - 1 })
            : new ExamStartResult.Started(attempt.Id, await StateAsync(userId, code, progress, now, ct));
    }

    /// <summary>
    /// An exam by parts: saves the answers given so far (the whole list of every part reported — a repeated report changes nothing).
    /// A part ends on its last task or on the mistake that makes it impossible to pass; when every part of the attempt
    /// has ended, the attempt is over and the exam is passed if every part and the total reach their minimum
    /// (counting the kept parts of earlier attempts). Null — no such attempt of this person, or the report makes no sense.
    /// </summary>
    public async Task<ExamSaveResult?> SaveAsync(
        Guid userId, string code, Guid attemptId, IReadOnlyList<ExamPartMarks>? reported, DateTime now, CancellationToken ct)
    {
        var spec = CourseExamRules.For(code);
        if (spec.ByParts is not { } rules || reported == null) return null;

        var attempt = await dbContext.CourseExamAttempts.FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == userId && a.Code == code, ct);
        if (attempt == null) return null;

        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        if (attempt.FinishedAtUtc != null)
        {
            return new ExamSaveResult(true, attempt.Passed == true, 0, progressCalculator.SerializeProgress(progress),
                await StateAsync(userId, code, progress, now, ct));
        }

        var parts = ReadParts(attempt.PartsJson).ToList();
        if (reported.Any(r => r.Marks == null || parts.All(p => p.Id != r.Id))) return null;

        for (var i = 0; i < parts.Count; i++)
        {
            var part = parts[i];
            var report = reported.FirstOrDefault(r => r.Id == part.Id);
            // A finished part is final; answers are never taken back.
            if (report == null || part.At != null || report.Marks.Count < (part.Marks?.Count ?? 0)) continue;
            var marks = CourseExamRules.CutAtEnd(rules, report.Marks);
            parts[i] = part with
            {
                Correct = marks.Count(m => m), Total = marks.Count, Marks = marks,
                At = CourseExamRules.PartDone(rules, marks) ? now : null
            };
        }

        attempt.PartsJson = JsonSerializer.Serialize(parts, Json);
        var (finished, passed, xp) = await CompleteAsync(attempt, parts, progress, quiet: false, now, ct);
        await dbContext.SaveChangesAsync(ct);

        return new ExamSaveResult(finished, passed, xp, progressCalculator.SerializeProgress(progress),
            await StateAsync(userId, code, progress, now, ct));
    }

    /// <summary>Ends an attempt by parts when every part of it has ended. <paramref name="quiet"/> — stand buttons: no XP, no events.</summary>
    private async Task<(bool Finished, bool Passed, int Xp)> CompleteAsync(
        CourseExamAttempt attempt, IReadOnlyList<ExamPartScore> parts, MiniAppUserProgress progress, bool quiet, DateTime now, CancellationToken ct,
        bool force = false)
    {
        if (!force && parts.Any(p => p.At == null)) return (false, false, 0);

        var spec = CourseExamRules.For(attempt.Code);
        var earlier = await FinishedPartsAsync(attempt.UserId, attempt.Code, now, ct, except: attempt.Id);
        var standing = CourseExamRules.Standing(spec, earlier.Concat(parts.Where(p => p.At != null)), now);
        var passed = CourseExamRules.Passed(spec, standing);

        attempt.FinishedAtUtc = now;
        attempt.Passed = passed;
        attempt.Mistakes = parts.Sum(p => p.Total - p.Correct);
        attempt.FailedPart = CourseExamRules.FailedPart(spec, standing);

        var xp = 0;
        if (passed && !CourseExamRules.PassedExams(progress).ContainsKey(attempt.Code))
        {
            // XP — once: a pass that was reset on the stand and passed again still counts as the first.
            xp = quiet ? 0 : spec.PassXp;
            CourseExamRules.SetPassed(progress, attempt.Code, now);
        }

        if (quiet)
        {
            progress.UpdatedAtUtc = now;
            return (true, passed, 0);
        }

        var target = attempt.Code.ToLowerInvariant();
        if (passed) AddEvent(attempt.UserId, PassEvent, target, attempt.Mistakes, now);
        else AddEvent(attempt.UserId, FailEvent, $"{target}-{attempt.FailedPart}", parts.Sum(p => p.Total), now);

        // Counts as practice either way: the day is active, the streak goes on.
        progressCalculator.CreditPractice(progress, xp);
        return (true, passed, xp);
    }

    private async Task CloseStaleAsync(Guid userId, string code, MiniAppUserProgress progress, DateTime now, CancellationToken ct)
    {
        var stale = await dbContext.CourseExamAttempts.Where(a => a.UserId == userId && a.Code == code && a.FinishedAtUtc == null).ToListAsync(ct);
        foreach (var attempt in stale)
        {
            await CompleteAsync(attempt, ReadParts(attempt.PartsJson), progress, quiet: false, now, ct, force: true);
        }
    }

    /// <summary>Finished parts of the person's attempts that may still be kept.</summary>
    private async Task<List<ExamPartScore>> FinishedPartsAsync(Guid userId, string code, DateTime now, CancellationToken ct, Guid? except = null)
    {
        var spec = CourseExamRules.For(code);
        // a part is kept from the moment it was finished, and an attempt lasts no longer than the time it can be continued for
        var since = now.AddDays(-spec.ByParts!.KeepPassedPartsDays).AddHours(-spec.ByParts.ResumeHours);
        var rows = await dbContext.CourseExamAttempts.AsNoTracking()
            .Where(a => a.UserId == userId && a.Code == code && a.StartedAtUtc >= since && a.Id != except)
            .Select(a => a.PartsJson)
            .ToListAsync(ct);
        return rows.SelectMany(ReadParts).Where(p => p.At != null).ToList();
    }

    /// <summary>
    /// Ends an attempt with the score by part. Null — no such attempt of this person, or the report makes no sense.
    /// A repeated report of a finished attempt changes nothing and returns what was saved.
    /// </summary>
    public async Task<ExamFinishResult?> FinishAsync(
        Guid userId, string code, Guid attemptId, IReadOnlyList<ExamPartScore>? parts, DateTime now, CancellationToken ct)
    {
        // An exam by parts is not reported at the end: its answers are saved as it goes (SaveAsync).
        if (CourseExamRules.For(code).ByParts != null) return null;

        var attempt = await dbContext.CourseExamAttempts.FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == userId && a.Code == code, ct);
        if (attempt == null || !CourseExamRules.Valid(parts))
        {
            return null;
        }

        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        if (attempt.FinishedAtUtc != null)
        {
            return new ExamFinishResult(attempt.Passed == true, 0, progressCalculator.SerializeProgress(progress),
                await StateAsync(userId, code, progress, now, ct));
        }

        var passed = CourseExamRules.Passed(parts!);
        attempt.FinishedAtUtc = now;
        attempt.Passed = passed;
        attempt.Mistakes = CourseExamRules.Mistakes(parts!);
        attempt.FailedPart = CourseExamRules.FailedPart(parts!);
        attempt.PartsJson = JsonSerializer.Serialize(parts, Json);

        var xp = 0;
        if (passed)
        {
            // XP — once: a pass that was reset on the stand and passed again still counts as the first.
            if (!CourseExamRules.PassedExams(progress).ContainsKey(code))
            {
                xp = CourseExamRules.For(code).PassXp;
                CourseExamRules.SetPassed(progress, code, now);
            }

            AddEvent(userId, PassEvent, code.ToLowerInvariant(), attempt.Mistakes, now);
        }
        else
        {
            AddEvent(userId, FailEvent, $"{code.ToLowerInvariant()}-{attempt.FailedPart}", parts!.Sum(p => p.Total), now);
        }

        // Counts as practice either way: the day is active, the streak goes on.
        progressCalculator.CreditPractice(progress, xp);
        await dbContext.SaveChangesAsync(ct);

        return new ExamFinishResult(passed, xp, progressCalculator.SerializeProgress(progress),
            await StateAsync(userId, code, progress, now, ct));
    }

    /// <summary>Local stand only: today's attempts are forgotten.</summary>
    public async Task DevResetAttemptsAsync(Guid userId, string code, DateTime now, CancellationToken ct)
    {
        var since = CourseExamRules.DayStart(now);
        var today = await dbContext.CourseExamAttempts.Where(a => a.UserId == userId && a.Code == code && a.StartedAtUtc >= since).ToListAsync(ct);
        dbContext.CourseExamAttempts.RemoveRange(today);
        await dbContext.SaveChangesAsync(ct);
    }

    /// <summary>
    /// Local stand only: the exam is passed (or the pass is taken back) without playing it. No XP, no events.
    /// Taking back the pass of an exam by parts forgets the kept parts as well — otherwise it would stay passed.
    /// </summary>
    public async Task DevSetPassedAsync(Guid userId, string code, bool passed, DateTime now, CancellationToken ct)
    {
        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        CourseExamRules.SetPassed(progress, code, passed ? now : null);
        progress.UpdatedAtUtc = now;
        if (!passed && CourseExamRules.For(code).ByParts != null)
        {
            dbContext.CourseExamAttempts.RemoveRange(await dbContext.CourseExamAttempts.Where(a => a.UserId == userId && a.Code == code).ToListAsync(ct));
        }

        await dbContext.SaveChangesAsync(ct);
    }

    /// <summary>
    /// Local stand only, an exam by parts: the next part is passed without playing it (12 of 14) — the current part of the
    /// unfinished attempt, or, when there is none, the first part not passed (as a part kept from yesterday: today's attempts stay).
    /// No XP, no events. False — the exam is not taken by parts.
    /// </summary>
    public async Task<bool> DevPassPartAsync(Guid userId, string code, DateTime now, CancellationToken ct)
    {
        var spec = CourseExamRules.For(code);
        if (spec.ByParts is not { } rules) return false;

        var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, userId, ct);
        var state = await StateAsync(userId, code, progress, now, ct);
        var share = (rules.MinTotal + spec.Parts.Count - 1) / spec.Parts.Count;
        var marks = Enumerable.Range(0, rules.PartTasks).Select(i => i < share).ToList();
        ExamPartScore Done(string id) => new(id, share, rules.PartTasks) { Marks = marks, At = now };

        CourseExamAttempt attempt;
        List<ExamPartScore> parts;
        if (state.ByParts!.Open is { } open)
        {
            attempt = await dbContext.CourseExamAttempts.FirstAsync(a => a.Id == open.AttemptId, ct);
            parts = ReadParts(attempt.PartsJson).ToList();
            var at = parts.FindIndex(p => p.At == null);
            parts[at] = Done(parts[at].Id);
        }
        else
        {
            var id = state.ByParts.Next.FirstOrDefault();
            if (id == null) return true;
            attempt = new CourseExamAttempt { Id = Guid.NewGuid(), UserId = userId, Code = code, StartedAtUtc = CourseExamRules.DayStart(now).AddSeconds(-1) };
            dbContext.CourseExamAttempts.Add(attempt);
            parts = [Done(id)];
        }

        attempt.PartsJson = JsonSerializer.Serialize(parts, Json);
        await CompleteAsync(attempt, parts, progress, quiet: true, now, ct);
        await dbContext.SaveChangesAsync(ct);
        return true;
    }

    private async Task<CourseExamState> StateAsync(Guid userId, string code, MiniAppUserProgress? progress, DateTime now, CancellationToken ct)
    {
        var since = CourseExamRules.DayStart(now);
        var startedToday = await dbContext.CourseExamAttempts.CountAsync(a => a.UserId == userId && a.Code == code && a.StartedAtUtc >= since, ct);
        var last = await dbContext.CourseExamAttempts.AsNoTracking()
            .Where(a => a.UserId == userId && a.Code == code && a.FinishedAtUtc != null)
            .OrderByDescending(a => a.FinishedAtUtc)
            .FirstOrDefaultAsync(ct);

        var spec = CourseExamRules.For(code);
        return new CourseExamState(
            code,
            CourseExamRules.PassedExams(progress).TryGetValue(code, out var at) ? at : null,
            CourseExamRules.AttemptsLeft(spec, startedToday),
            spec.AttemptsPerDay,
            CourseExamRules.NextDay(now),
            spec.MistakesAllowed,
            spec.Tasks,
            spec.PassXp,
            last == null
                ? null
                : new CourseExamLast(last.Passed == true, last.Mistakes, last.FailedPart,
                    ReadParts(last.PartsJson).Select(p => p with { Marks = null, At = null }).ToList(), last.FinishedAtUtc!.Value))
        {
            ByParts = spec.ByParts == null ? null : await ByPartsAsync(userId, spec, now, ct)
        };
    }

    private async Task<ExamByPartsState> ByPartsAsync(Guid userId, ExamSpec spec, DateTime now, CancellationToken ct)
    {
        var rules = spec.ByParts!;
        var standing = CourseExamRules.Standing(spec, await FinishedPartsAsync(userId, spec.Code, now, ct), now);

        var resumeSince = now.AddHours(-rules.ResumeHours);
        var row = await dbContext.CourseExamAttempts.AsNoTracking()
            .Where(a => a.UserId == userId && a.Code == spec.Code && a.FinishedAtUtc == null && a.StartedAtUtc > resumeSince)
            .OrderByDescending(a => a.StartedAtUtc)
            .FirstOrDefaultAsync(ct);
        ExamOpenAttempt? open = null;
        if (row != null)
        {
            // The number of the attempt: the mini-app takes a new stretch of the stock of tasks for every attempt.
            var round = await dbContext.CourseExamAttempts.CountAsync(a => a.UserId == userId && a.Code == spec.Code && a.StartedAtUtc < row.StartedAtUtc, ct);
            open = new ExamOpenAttempt(row.Id, CourseExamRules.Seed(userId), round, row.StartedAtUtc, row.StartedAtUtc.AddHours(rules.ResumeHours),
                ReadParts(row.PartsJson).Select(p => new ExamOpenPart(p.Id, p.Marks ?? [], p.At != null)).ToList());
        }

        return new ExamByPartsState(rules.PartTasks, rules.MinPerPart, rules.MinTotal, rules.KeepPassedPartsDays, rules.ResumeHours,
            standing, CourseExamRules.Total(standing), open, CourseExamRules.PartsToTake(spec, standing));
    }

    private static IReadOnlyList<ExamPartScore> ReadParts(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return [];
        try
        {
            return JsonSerializer.Deserialize<List<ExamPartScore>>(json, Json) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }

    private void AddEvent(Guid userId, string name, string target, int? value, DateTime now) =>
        dbContext.AppEvents.Add(new AppEvent
        {
            Id = Guid.NewGuid(), UserId = userId, Event = name, Target = target, Value = value, CreatedAtUtc = now
        });
}
