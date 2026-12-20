using System.Collections.Generic;
using System.Text.Json;
using Domain.Entities;
using NUnit.Framework;
using Shouldly;
using Trale.MiniApp;

namespace Infrastructure.UnitTests.MiniApp;

// A lesson check passes at 75%: a quarter of the questions may be wrong (owner's decision 20.12.2026) —
// a mis-tap or a slip or two should not send the learner through the lesson again.
[TestFixture]
public class ProgressCalculatorLessonPassTests
{
    private static MiniAppUserProgress NewProgress() => new()
    {
        CompletedLessonsJson = "{}",
        SentenceBuilderProgressJson = "{}"
    };

    private static List<int> Completed(MiniAppUserProgress progress, string moduleId) =>
        JsonSerializer.Deserialize<Dictionary<string, List<int>>>(progress.CompletedLessonsJson)!
            .GetValueOrDefault(moduleId) ?? new List<int>();

    [Test]
    public void Alphabet_lesson_with_one_mistake_is_passed_and_pays_like_a_perfect_one()
    {
        var progress = NewProgress();

        var update = new ProgressCalculator().CalculateLessonCompletion(progress, "alphabet-progressive", 12, 3, 4);

        update.LessonCompleted.ShouldBeTrue();
        update.XpEarned.ShouldBe(20);
        Completed(progress, "alphabet-progressive").ShouldContain(12);
    }

    [Test]
    public void Alphabet_lesson_with_two_mistakes_is_not_passed()
    {
        var progress = NewProgress();

        var update = new ProgressCalculator().CalculateLessonCompletion(progress, "alphabet-progressive", 12, 2, 4);

        update.LessonCompleted.ShouldBeFalse();
        Completed(progress, "alphabet-progressive").ShouldBeEmpty();
    }

    [TestCase("verbs-of-movement", 5, 6, true)]
    [TestCase("verbs-of-movement", 4, 6, false)]
    [TestCase("cases", 8, 10, true)]
    [TestCase("cases", 7, 10, false)]
    [TestCase("cases", 2, 3, false)]
    public void Other_modules_pass_with_three_quarters_right(string moduleId, int correct, int total, bool passed)
    {
        var progress = NewProgress();

        var update = new ProgressCalculator().CalculateLessonCompletion(progress, moduleId, 3, correct, total);

        update.LessonCompleted.ShouldBe(passed);
    }
}
