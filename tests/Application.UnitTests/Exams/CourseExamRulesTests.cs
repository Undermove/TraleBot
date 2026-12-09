using Application.Exams;
using Domain.Entities;
using Shouldly;

namespace Application.UnitTests.Exams;

public class CourseExamRulesTests
{
    private static List<ExamPartScore> Parts(params (int correct, int total)[] scores) =>
        CourseExamRules.Parts.Select((id, i) => new ExamPartScore(id, scores[i].correct, scores[i].total)).ToList();

    [Test]
    public void Four_mistakes_over_all_thirty_tasks_still_pass()
    {
        var parts = Parts((5, 6), (6, 7), (5, 6), (5, 6), (5, 5));
        CourseExamRules.Valid(parts).ShouldBeTrue();
        CourseExamRules.Mistakes(parts).ShouldBe(4);
        CourseExamRules.Passed(parts).ShouldBeTrue();
        CourseExamRules.FailedPart(parts).ShouldBeNull();
    }

    [Test]
    public void The_fifth_mistake_fails_and_names_the_part_it_happened_on()
    {
        var parts = Parts((4, 6), (5, 7), (2, 3), (0, 0), (0, 0));
        CourseExamRules.Valid(parts).ShouldBeTrue();
        CourseExamRules.Passed(parts).ShouldBeFalse();
        CourseExamRules.FailedPart(parts).ShouldBe("numbers");
    }

    [Test]
    public void A_clean_but_unfinished_attempt_is_not_a_pass()
    {
        CourseExamRules.Passed(Parts((6, 6), (7, 7), (0, 0), (0, 0), (0, 0))).ShouldBeFalse();
    }

    [Test]
    public void Junk_reports_are_rejected()
    {
        CourseExamRules.Valid(null).ShouldBeFalse();
        CourseExamRules.Valid([]).ShouldBeFalse();
        CourseExamRules.Valid(Parts((7, 6), (7, 7), (6, 6), (6, 6), (5, 5))).ShouldBeFalse("more right answers than tasks");
        CourseExamRules.Valid(Parts((30, 30), (7, 7), (6, 6), (6, 6), (5, 5))).ShouldBeFalse("more tasks than the exam has");
        CourseExamRules.Valid(Parts((0, 0), (0, 0), (0, 0), (0, 0), (0, 0))).ShouldBeFalse("nothing answered");
        var wrongOrder = Parts((6, 6), (7, 7), (6, 6), (6, 6), (5, 5));
        wrongOrder.Reverse();
        CourseExamRules.Valid(wrongOrder).ShouldBeFalse();
    }

    [Test]
    public void Attempts_are_counted_by_the_utc_day()
    {
        var now = new DateTime(2026, 12, 9, 23, 30, 0, DateTimeKind.Utc);
        CourseExamRules.DayStart(now).ShouldBe(new DateTime(2026, 12, 9, 0, 0, 0, DateTimeKind.Utc));
        CourseExamRules.NextDay(now).ShouldBe(new DateTime(2026, 12, 10, 0, 0, 0, DateTimeKind.Utc));
        CourseExamRules.AttemptsLeft(0).ShouldBe(2);
        CourseExamRules.AttemptsLeft(2).ShouldBe(0);
        CourseExamRules.AttemptsLeft(5).ShouldBe(0);
    }

    [Test]
    public void The_pass_is_kept_apart_from_lessons_and_closes_the_modules_before_the_arch()
    {
        var progress = new MiniAppUserProgress { CompletedLessonsJson = "{}" };
        CourseExamRules.PassedExams(progress).ShouldBeEmpty();
        CourseExamRules.ClosedModules(progress).ShouldBeEmpty();

        var at = new DateTime(2026, 12, 9, 10, 0, 0, DateTimeKind.Utc);
        CourseExamRules.SetPassed(progress, CourseExamRules.A1, at);

        CourseExamRules.PassedExams(progress)[CourseExamRules.A1].ShouldBe(at);
        CourseExamRules.ClosedModules(progress).ShouldBe(new[] { "alphabet-progressive", "intro", "numbers", "my-day" }, ignoreOrder: true);
        progress.CompletedLessonsJson.ShouldBe("{}");

        CourseExamRules.SetPassed(progress, CourseExamRules.A1, null);
        progress.PassedExamsJson.ShouldBeNull();
    }

    [Test]
    public void The_code_is_read_in_any_case_and_unknown_exams_do_not_exist()
    {
        CourseExamRules.Normalize("a1").ShouldBe("A1");
        CourseExamRules.Normalize("A2").ShouldBeNull();
        CourseExamRules.Normalize(null).ShouldBeNull();
    }
}
