using Shouldly;
using Trale.MiniApp;

namespace Infrastructure.UnitTests.MiniApp;

// The A2, B1 and B2 modules are written into the registries ahead of time (plan A2, section 14.3; plan B1,
// section 15). Such a module
// exists for the learner only while it has lessons: a description in MiniAppContentProvider.<Module>.cs
// and a questions file in its Lessons folder. These tests need no edits when a module gets built.
public class ModulesByLessonFilesTests
{
    private static readonly string[] A2 =
    [
        "city-home", "city-compare", "past-yesterday", "past-who", "past-weekend", "plans-tomorrow", "plans-requests", "plans-directions", "plans-doctor", "plans-yard"
    ];

    private static readonly string[] B1 =
    [
        "before-child", "before-suddenly", "before-road", "like-taste", "like-feel", "like-gift", "if-then", "if-dream", "if-why"
    ];

    private static readonly string[] B2 =
    [
        "say-turns-out", "say-never", "say-told", "real-which", "real-signs", "real-news", "mind-agree", "mind-should", "mind-debate"
    ];

    /// <summary>All modules written in ahead of time, A2, B1, then B2, in course order.</summary>
    private static readonly string[] AheadOfTime = [.. A2, .. B1, .. B2];

    private static readonly MiniAppContentProvider Content = new();

    private static ModuleDto Module(string id, int lessons) => new()
    {
        Id = id,
        Title = id,
        Lessons = Enumerable.Range(1, lessons).Select(i => new LessonDto { Id = i, Title = $"L{i}" }).ToList()
    };

    private static string LessonFile(int lesson) => lesson == 1 ? "questions.json" : $"questions{lesson}.json";

    /// <summary>A stand-in for the application directory: «Lessons/&lt;folder&gt;» with the given lesson files.</summary>
    private static string AppDirectoryWith(string folder, params int[] lessons)
    {
        var root = Path.Combine(AppContext.BaseDirectory, "modules-by-files-" + Guid.NewGuid().ToString("N"));
        var directory = Path.Combine(root, "Lessons", folder);
        Directory.CreateDirectory(directory);
        foreach (var lesson in lessons)
        {
            File.WriteAllText(Path.Combine(directory, LessonFile(lesson)), "{}");
        }

        return root;
    }

    [Test]
    public void All_A2_B1_and_B2_lesson_file_modules_are_registered_ahead_in_course_order() =>
        ModuleRegistry.LessonFileModuleIds.ShouldBe(AheadOfTime);

    [TestCaseSource(nameof(AheadOfTime))]
    public void A_module_shows_exactly_the_lessons_that_have_questions(string moduleId)
    {
        var withQuestions = ModuleRegistry.Get(moduleId)?.MaxLessons ?? 0;
        var shown = Content.GetCatalog().Modules.FirstOrDefault(m => m.Id == moduleId);

        (shown?.Lessons.Select(l => l.Id) ?? []).ShouldBe(Enumerable.Range(1, withQuestions),
            $"«{moduleId}»: the lessons in MiniAppContentProvider and the questions files in its Lessons folder must match");
    }

    [TestCaseSource(nameof(AheadOfTime))]
    public void A_module_without_lesson_files_does_not_exist_for_the_learner(string moduleId)
    {
        if (ModuleRegistry.Get(moduleId) != null)
        {
            Assert.Ignore($"«{moduleId}» is built: it has lesson files");
        }

        ModuleRegistry.AllModuleIds.ShouldNotContain(moduleId);
        Content.GetCatalog().Modules.Select(m => m.Id).ShouldNotContain(moduleId);
        Content.LessonOrder(moduleId).ShouldBeEmpty();
        Content.ModuleTitle(moduleId).ShouldBeNull();
        new MiniAppCourseCatalog(Content).Modules().Select(m => m.Id).ShouldNotContain(moduleId);
    }

    [Test]
    public void The_learner_never_gets_a_module_without_lessons()
    {
        // «Мой словарь» is the one module without lessons by design: its words are the learner's own.
        var empty = Content.GetCatalog().Modules.Where(m => m.Lessons.Count == 0).Select(m => m.Id);

        empty.ShouldBe(["my-vocabulary"]);
    }

    [Test]
    public void Without_lesson_files_the_registry_has_only_the_old_modules()
    {
        var root = AppDirectoryWith("GeorgianPastYesterday");
        try
        {
            var registry = ModuleRegistry.Resolve(root);

            registry.Keys.Intersect(AheadOfTime).ShouldBeEmpty();
            registry["city"].ShouldBe(new ModuleDefinition("city", "Lessons/GeorgianCity", 15));
            registry["city-food"].MaxLessons.ShouldBe(15);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
        }
    }

    [Test]
    public void Lesson_files_switch_the_module_on_with_as_many_lessons_as_there_are_files()
    {
        var root = AppDirectoryWith("GeorgianPastYesterday", 1, 2, 3);
        try
        {
            var registry = ModuleRegistry.Resolve(root);

            registry["past-yesterday"].ShouldBe(new ModuleDefinition("past-yesterday", "Lessons/GeorgianPastYesterday", 3));
            registry.Keys.Intersect(AheadOfTime).ShouldBe(["past-yesterday"]);

            var catalog = MiniAppContentProvider.OnlyBuilt(
                [Module("city-food", 15), Module("past-yesterday", 15), Module("past-who", 15)], registry.GetValueOrDefault);

            catalog.Select(m => m.Id).ShouldBe(["city-food", "past-yesterday"]);
            catalog[1].Lessons.Select(l => l.Id).ShouldBe([1, 2, 3]);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
        }
    }

    [Test]
    public void Lessons_count_up_to_the_first_missing_file_and_not_past_fifteen()
    {
        var gap = AppDirectoryWith("GeorgianPlansDoctor", 1, 2, 4, 5);
        var many = AppDirectoryWith("GeorgianPlansDoctor", Enumerable.Range(1, 17).ToArray());
        var noFirst = AppDirectoryWith("GeorgianPlansDoctor", 2, 3);
        try
        {
            ModuleRegistry.Resolve(gap)["plans-doctor"].MaxLessons.ShouldBe(2);
            ModuleRegistry.Resolve(many)["plans-doctor"].MaxLessons.ShouldBe(15);
            ModuleRegistry.Resolve(noFirst).ShouldNotContainKey("plans-doctor");
        }
        finally
        {
            Directory.Delete(gap, recursive: true);
            Directory.Delete(many, recursive: true);
            Directory.Delete(noFirst, recursive: true);
        }
    }

    [Test]
    public void Question_files_alone_do_not_show_a_module_whose_lessons_are_not_described()
    {
        ModuleDefinition? Registry(string id) => new(id, "Lessons/Any", 15);

        var catalog = MiniAppContentProvider.OnlyBuilt([Module("past-who", 0), Module("plans-tomorrow", 4)], Registry);

        catalog.Select(m => m.Id).ShouldBe(["plans-tomorrow"]);
        catalog[0].Lessons.Count.ShouldBe(4);
    }

    [Test]
    public void Other_modules_pass_into_the_catalog_as_they_are()
    {
        var catalog = MiniAppContentProvider.OnlyBuilt([Module("my-vocabulary", 0), Module("city", 15)], _ => null);

        catalog.Select(m => m.Id).ShouldBe(["my-vocabulary", "city"]);
        catalog[1].Lessons.Count.ShouldBe(15);
    }
}
