using System.Net;
using System.Text.Json;
using FluentAssertions;
using Trale.MiniApp;

namespace IntegrationTests.MiniApp;

/// <summary>
/// The A2 modules are registered ahead of time and exist only while they have lesson files
/// (<see cref="ModuleRegistry.LessonFileModuleIds"/>). What the learner's mini-app gets from the API
/// must agree with that: no empty module in the catalog, no questions for a module that is not built.
/// Needs no edits when a module gets built.
/// </summary>
public class ModulesByLessonFilesApiTests : TestBase
{
    private static IEnumerable<string> A2() => ModuleRegistry.LessonFileModuleIds;

    [Test]
    public async Task Content_has_no_module_without_lessons_besides_my_vocabulary()
    {
        var client = _testServer.CreateClient();

        using var doc = JsonDocument.Parse(await client.GetStringAsync("/api/miniapp/content"));

        var empty = doc.RootElement.GetProperty("modules").EnumerateArray()
            .Where(m => m.GetProperty("lessons").GetArrayLength() == 0)
            .Select(m => m.GetProperty("id").GetString())
            .ToList();
        empty.Should().Equal("my-vocabulary");
    }

    [TestCaseSource(nameof(A2))]
    public async Task Content_shows_a_module_only_with_the_lessons_that_have_questions(string moduleId)
    {
        var client = _testServer.CreateClient();
        var withQuestions = ModuleRegistry.Get(moduleId)?.MaxLessons ?? 0;

        using var doc = JsonDocument.Parse(await client.GetStringAsync("/api/miniapp/content"));

        var lessons = doc.RootElement.GetProperty("modules").EnumerateArray()
            .Where(m => m.GetProperty("id").GetString() == moduleId)
            .SelectMany(m => m.GetProperty("lessons").EnumerateArray())
            .Select(l => l.GetProperty("id").GetInt32())
            .ToList();
        lessons.Should().Equal(Enumerable.Range(1, withQuestions),
            because: $"«{moduleId}» is in the catalog only with lessons that have a questions file");
    }

    [TestCaseSource(nameof(A2))]
    public async Task Questions_of_a_module_without_lesson_files_are_not_served(string moduleId)
    {
        if (ModuleRegistry.Get(moduleId) != null)
        {
            Assert.Ignore($"«{moduleId}» is built: it has lesson files");
        }

        var client = _testServer.CreateClient();

        var response = await client.GetAsync($"/api/miniapp/modules/{moduleId}/lessons/1/questions");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
