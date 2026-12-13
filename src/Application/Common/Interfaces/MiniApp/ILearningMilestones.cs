using System;
using System.Threading;
using System.Threading.Tasks;

namespace Application.Common.Interfaces.MiniApp;

/// <summary>
/// Facts of learning that other features follow, reported where the fact is saved (a passed lesson, a finished
/// verb session). Listeners only stage changes on the caller's context: the caller saves them together with
/// the fact, so either both are stored or neither. Reporting the same fact again changes nothing.
/// </summary>
public interface ILearningMilestones
{
    /// <summary>A course lesson was passed for the first time.</summary>
    Task LessonPassedAsync(Guid userId, string moduleId, int lessonId, DateTime now, CancellationToken ct);

    /// <summary>A verb session was played to the end.</summary>
    Task VerbSessionFinishedAsync(Guid userId, string lemma, DateTime now, CancellationToken ct);
}
