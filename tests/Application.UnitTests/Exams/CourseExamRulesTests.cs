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
        CourseExamRules.Normalize("a2").ShouldBe("A2");
        CourseExamRules.Normalize("b1").ShouldBe("B1");
        CourseExamRules.Normalize("C1").ShouldBeNull();
        CourseExamRules.Normalize(null).ShouldBeNull();
    }

    // ───────── «Рубеж A2»: four parts, each with its own threshold ─────────

    private static readonly ExamSpec A2 = CourseExamRules.A2Spec;
    private static readonly DateTime Now = new(2026, 12, 11, 12, 0, 0, DateTimeKind.Utc);

    private static ExamPartScore Done(string id, int correct, DateTime? at = null) => new(id, correct, 14) { At = at ?? Now };

    private static IReadOnlyList<ExamPartStanding> Standing(params ExamPartScore[] finished) => CourseExamRules.Standing(A2, finished, Now);

    [Test]
    public void The_numbers_of_a2_live_in_one_place()
    {
        A2.Parts.ShouldBe(new[] { "listen", "read", "write", "speak" });
        A2.Tasks.ShouldBe(56);
        A2.AttemptsPerDay.ShouldBe(2);
        A2.MistakesAllowed.ShouldBe(4);
        A2.ByParts!.PartTasks.ShouldBe(14);
        A2.ByParts.MinPerPart.ShouldBe(10);
        A2.ByParts.MinTotal.ShouldBe(45);
        A2.ByParts.KeepPassedPartsDays.ShouldBe(7);
        A2.ByParts.MistakesPerPart.ShouldBe(A2.MistakesAllowed);
        (A2.ByParts.PartTasks * A2.Parts.Count).ShouldBe(A2.Tasks);
        CourseExamRules.A1Spec.ByParts.ShouldBeNull();
        CourseExamRules.A1Spec.Tasks.ShouldBe(30);
    }

    [Test]
    public void A_part_ends_on_its_last_task_or_on_the_fifth_mistake()
    {
        var rules = A2.ByParts!;
        CourseExamRules.PartDone(rules, Enumerable.Repeat(true, 13).ToList()).ShouldBeFalse();
        CourseExamRules.PartDone(rules, Enumerable.Repeat(true, 14).ToList()).ShouldBeTrue();
        CourseExamRules.PartDone(rules, [false, false, false, false]).ShouldBeFalse();
        CourseExamRules.PartDone(rules, [false, false, true, false, false, false]).ShouldBeTrue();

        // Nothing counts after the mistake that ended the part, nor after the last task.
        CourseExamRules.CutAtEnd(rules, [false, false, false, false, false, true, true]).Count.ShouldBe(5);
        CourseExamRules.CutAtEnd(rules, Enumerable.Repeat(true, 20).ToList()).Count.ShouldBe(14);
        CourseExamRules.CutAtEnd(rules, [true, false]).Count.ShouldBe(2);
    }

    [Test]
    public void A_strong_part_does_not_pull_a_weak_one()
    {
        var standing = Standing(Done("listen", 9), Done("read", 14), Done("write", 14), Done("speak", 14));
        CourseExamRules.Total(standing).ShouldBe(51);
        CourseExamRules.Passed(A2, standing).ShouldBeFalse();
        CourseExamRules.FailedPart(A2, standing).ShouldBe("listen");
        CourseExamRules.PartsToTake(A2, standing).ShouldBe(new[] { "listen" });
    }

    [Test]
    public void Ten_in_every_part_is_not_enough_without_the_total_of_forty_five()
    {
        var standing = Standing(Done("listen", 10), Done("read", 11), Done("write", 12), Done("speak", 11));
        standing.ShouldAllBe(p => p.Passed);
        CourseExamRules.Passed(A2, standing).ShouldBeFalse();
        CourseExamRules.FailedPart(A2, standing).ShouldBe("total");
        // The way to the total is the weakest parts: those below the even share (12 of 14).
        CourseExamRules.PartsToTake(A2, standing).ShouldBe(new[] { "listen", "read", "speak" });

        var enough = Standing(Done("listen", 11), Done("read", 11), Done("write", 12), Done("speak", 11));
        CourseExamRules.Passed(A2, enough).ShouldBeTrue();
        CourseExamRules.FailedPart(A2, enough).ShouldBeNull();
        CourseExamRules.PartsToTake(A2, enough).ShouldBeEmpty();
    }

    [Test]
    public void A_part_is_kept_for_seven_days_and_the_best_result_counts()
    {
        var standing = Standing(
            Done("listen", 12, Now.AddDays(-6)), Done("listen", 10, Now.AddDays(-1)),
            Done("read", 13, Now.AddDays(-7).AddMinutes(-1)),
            Done("write", 8, Now.AddDays(-2)));

        standing.Single(p => p.Id == "listen").Best.ShouldBe(12);
        standing.Single(p => p.Id == "listen").KeptUntilUtc.ShouldBe(Now.AddDays(1));
        standing.Single(p => p.Id == "read").Best.ShouldBeNull("kept no longer");
        standing.Single(p => p.Id == "write").Passed.ShouldBeFalse();
        standing.Single(p => p.Id == "speak").Best.ShouldBeNull();
        CourseExamRules.PartsToTake(A2, standing).ShouldBe(new[] { "read", "write", "speak" });

        // A part that is still going is not a result.
        Standing(new ExamPartScore("listen", 9, 9)).Single(p => p.Id == "listen").Best.ShouldBeNull();
    }

    [Test]
    public void A_pass_of_a2_closes_the_modules_of_both_levels()
    {
        var progress = new MiniAppUserProgress { CompletedLessonsJson = "{}" };
        CourseExamRules.SetPassed(progress, CourseExamRules.A2, Now);

        var closed = CourseExamRules.ClosedModules(progress);
        closed.ShouldContain("past-yesterday");
        closed.ShouldContain("plans-doctor");
        closed.ShouldContain("plans-yard");
        closed.ShouldContain("city");
        closed.ShouldContain("my-day");
        closed.Count.ShouldBe(CourseExamRules.A1Modules.Count + CourseExamRules.A2Modules.Count);
        progress.CompletedLessonsJson.ShouldBe("{}");
    }

    [Test]
    public void The_seed_of_a_person_is_stable_and_not_negative()
    {
        var id = Guid.Parse("7a1c2f7e-58a1-4f0c-9d55-0d3f4d1f9c11");
        CourseExamRules.Seed(id).ShouldBe(CourseExamRules.Seed(id));
        CourseExamRules.Seed(Guid.Parse("ffffffff-ffff-ffff-ffff-ffffffffffff")).ShouldBeGreaterThanOrEqualTo(0);
    }

    // ───────── «Рубеж B1»: a week at Nino's, four parts of 15 ─────────

    private static readonly ExamSpec B1 = CourseExamRules.B1Spec;

    private static ExamPartScore DoneB1(string id, int correct) => new(id, correct, 15) { At = Now };

    [Test]
    public void The_numbers_of_b1_are_those_of_the_plan()
    {
        B1.Code.ShouldBe("B1");
        B1.Parts.ShouldBe(new[] { "listen", "read", "write", "speak" });
        B1.Tasks.ShouldBe(60);
        B1.AttemptsPerDay.ShouldBe(2);
        B1.PassXp.ShouldBe(600);
        B1.ByParts!.PartTasks.ShouldBe(15);
        B1.ByParts.MinPerPart.ShouldBe(11);
        B1.ByParts.MinTotal.ShouldBe(48);
        B1.ByParts.KeepPassedPartsDays.ShouldBe(7);
        B1.Modules.ShouldBe(new[] { "before-child", "before-suddenly", "before-road", "like-taste", "like-feel", "like-gift", "if-then", "if-dream", "if-why" });
        CourseExamRules.For("B1").ShouldBeSameAs(B1);
    }

    [Test]
    public void B1_is_passed_with_eleven_in_every_part_and_forty_eight_in_all()
    {
        var at48 = CourseExamRules.Standing(B1, new[] { DoneB1("listen", 12), DoneB1("read", 12), DoneB1("write", 12), DoneB1("speak", 12) }, Now);
        CourseExamRules.Total(at48).ShouldBe(48);
        CourseExamRules.Passed(B1, at48).ShouldBeTrue();

        // every part passed, but 47 in all — not yet; the next attempt takes the weakest parts again
        var at47 = CourseExamRules.Standing(B1, new[] { DoneB1("listen", 11), DoneB1("read", 12), DoneB1("write", 12), DoneB1("speak", 12) }, Now);
        at47.ShouldAllBe(p => p.Passed);
        CourseExamRules.Passed(B1, at47).ShouldBeFalse();

        // a strong total does not make up for a part under 11
        var weak = CourseExamRules.Standing(B1, new[] { DoneB1("listen", 10), DoneB1("read", 15), DoneB1("write", 15), DoneB1("speak", 15) }, Now);
        CourseExamRules.Total(weak).ShouldBe(55);
        CourseExamRules.Passed(B1, weak).ShouldBeFalse();
        CourseExamRules.PartsToTake(B1, weak).ShouldBe(new[] { "listen" });
        CourseExamRules.FailedPart(B1, weak).ShouldBe("listen");
    }

    [Test]
    public void A_part_of_b1_ends_on_the_fifth_mistake_or_after_fifteen_answers()
    {
        var rules = B1.ByParts!;
        CourseExamRules.PartDone(rules, Enumerable.Repeat(false, 4).ToArray()).ShouldBeFalse();
        CourseExamRules.PartDone(rules, Enumerable.Repeat(false, 5).ToArray()).ShouldBeTrue();
        CourseExamRules.PartDone(rules, Enumerable.Repeat(true, 14).ToArray()).ShouldBeFalse();
        CourseExamRules.PartDone(rules, Enumerable.Repeat(true, 15).ToArray()).ShouldBeTrue();
        CourseExamRules.CutAtEnd(rules, Enumerable.Repeat(false, 7).ToArray()).Count.ShouldBe(5);
    }

    [Test]
    public void A_pass_of_b1_closes_the_modules_of_all_three_levels()
    {
        var progress = new MiniAppUserProgress { CompletedLessonsJson = "{}" };
        CourseExamRules.SetPassed(progress, CourseExamRules.B1, Now);

        var closed = CourseExamRules.ClosedModules(progress);
        closed.ShouldContain("before-child");
        closed.ShouldContain("if-why");
        closed.ShouldContain("plans-doctor");
        closed.ShouldContain("plans-yard");
        closed.ShouldContain("my-day");
        closed.Count.ShouldBe(CourseExamRules.A1Modules.Count + CourseExamRules.A2Modules.Count + CourseExamRules.B1Modules.Count);
        progress.CompletedLessonsJson.ShouldBe("{}");
    }

    // ───────── «Рубеж B2»: the numbers of B1, +800 XP ─────────

    [Test]
    public void The_numbers_of_b2_are_those_of_the_plan()
    {
        var b2 = CourseExamRules.B2Spec;
        b2.Code.ShouldBe("B2");
        b2.Parts.ShouldBe(new[] { "listen", "read", "write", "speak" });
        b2.Tasks.ShouldBe(60);
        b2.AttemptsPerDay.ShouldBe(2);
        b2.MistakesAllowed.ShouldBe(4);
        b2.PassXp.ShouldBe(800);
        b2.ByParts.ShouldBe(new ExamByParts(PartTasks: 15, MinPerPart: 11, MinTotal: 48, KeepPassedPartsDays: 7, ResumeHours: 24));
        b2.Modules.ShouldBe(new[] { "say-turns-out", "say-never", "say-told", "real-which", "real-signs", "real-news", "mind-agree", "mind-should", "mind-debate" });
        CourseExamRules.For("B2").ShouldBeSameAs(b2);
        CourseExamRules.Normalize("b2").ShouldBe("B2");
    }

    [Test]
    public void B2_is_passed_with_eleven_in_every_part_and_forty_eight_in_all()
    {
        var b2 = CourseExamRules.B2Spec;
        CourseExamRules.Passed(b2, CourseExamRules.Standing(b2, new[] { DoneB1("listen", 12), DoneB1("read", 12), DoneB1("write", 12), DoneB1("speak", 12) }, Now)).ShouldBeTrue();
        CourseExamRules.Passed(b2, CourseExamRules.Standing(b2, new[] { DoneB1("listen", 11), DoneB1("read", 12), DoneB1("write", 12), DoneB1("speak", 12) }, Now)).ShouldBeFalse();
        CourseExamRules.Passed(b2, CourseExamRules.Standing(b2, new[] { DoneB1("listen", 10), DoneB1("read", 15), DoneB1("write", 15), DoneB1("speak", 15) }, Now)).ShouldBeFalse();
    }

    [Test]
    public void A_pass_of_b2_closes_the_modules_of_all_four_levels_and_a_pass_of_b1_leaves_b2_open()
    {
        var progress = new MiniAppUserProgress { CompletedLessonsJson = "{}" };
        CourseExamRules.SetPassed(progress, CourseExamRules.B1, Now);
        CourseExamRules.ClosedModules(progress).Overlaps(CourseExamRules.B2Modules).ShouldBeFalse();

        CourseExamRules.SetPassed(progress, CourseExamRules.B1, null);
        CourseExamRules.SetPassed(progress, CourseExamRules.B2, Now);
        var closed = CourseExamRules.ClosedModules(progress);
        closed.IsSupersetOf(CourseExamRules.A1Modules).ShouldBeTrue();
        closed.IsSupersetOf(CourseExamRules.A2Modules).ShouldBeTrue();
        closed.IsSupersetOf(CourseExamRules.B1Modules).ShouldBeTrue();
        closed.IsSupersetOf(CourseExamRules.B2Modules).ShouldBeTrue();
    }
}
