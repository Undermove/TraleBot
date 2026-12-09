// ReSharper disable PropertyCanBeMadeInitOnly.Global
// ReSharper disable UnusedAutoPropertyAccessor.Global
namespace Domain.Entities;

/// <summary>
/// One attempt at a course exam («Рубеж A1»): when it started, how it ended and how each part went.
/// A started attempt counts against the day's limit even if it was never finished.
/// The date of the pass itself lives on <see cref="MiniAppUserProgress.PassedExamsJson"/>.
/// </summary>
public class CourseExamAttempt
{
    public Guid Id { get; set; }

    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;

    /// <summary>The exam: <c>A1</c>.</summary>
    public required string Code { get; set; }

    public DateTime StartedAtUtc { get; set; }

    /// <summary>Null — started and not finished (the app was closed, or the attempt is still going).</summary>
    public DateTime? FinishedAtUtc { get; set; }

    /// <summary>Null until the attempt is finished.</summary>
    public bool? Passed { get; set; }

    public int Mistakes { get; set; }

    /// <summary>The part the attempt ended on when it failed (<c>read</c>, <c>meet</c>, <c>numbers</c>, <c>day</c>, <c>talk</c>).</summary>
    public string? FailedPart { get; set; }

    /// <summary>JSON array <c>[{"id":"read","correct":5,"total":6}]</c> — the score by part; parts never reached have total 0.</summary>
    public string? PartsJson { get; set; }
}
