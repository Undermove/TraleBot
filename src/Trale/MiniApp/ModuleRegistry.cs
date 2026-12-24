using System;
using System.Collections.Frozen;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace Trale.MiniApp;

public record ModuleDefinition(string Id, string Directory, int MaxLessons);

/// <summary>
/// Single source of truth for module → question directory mapping.
/// Uses FrozenDictionary (.NET 8+) for optimal read performance on static data.
/// </summary>
public static class ModuleRegistry
{
    private static readonly Dictionary<string, ModuleDefinition> Fixed = new()
    {
        // 1..11 — уроки букв, 12..31 — уроки слов (scripts/alphabet-words/gen_word_lessons.py).
        ["alphabet-progressive"] = new("alphabet-progressive", "Lessons/GeorgianAlphabetProgressive", 31),
        ["numbers"] = new("numbers", "Lessons/GeorgianNumbers", 11),
        ["my-day"] = new("my-day", "Lessons/GeorgianMyDay", 30),
        ["city"] = new("city", "Lessons/GeorgianCity", 15),
        ["city-food"] = new("city-food", "Lessons/GeorgianCityFood", 15),
        ["verb-classes"] = new("verb-classes", "Lessons/GeorgianVerbClasses", 7),
        ["version-vowels"] = new("version-vowels", "Lessons/GeorgianVersionVowels", 6),
        ["preverbs"] = new("preverbs", "Lessons/GeorgianPreverbs", 6),
        ["imperfect"] = new("imperfect", "Lessons/GeorgianImperfect", 6),
        ["aorist"] = new("aorist", "Lessons/GeorgianAorist", 6),
        ["future-tense"] = new("future-tense", "Lessons/GeorgianFutureTense", 5),
        ["pronoun-declension"] = new("pronoun-declension", "Lessons/GeorgianPronounDeclension", 6),
        ["conditionals"] = new("conditionals", "Lessons/GeorgianConditionals", 6),
        ["imperative"] = new("imperative", "Lessons/GeorgianImperative", 3),
        ["postpositions"] = new("postpositions", "Lessons/GeorgianPostpositions", 7),
        ["adjectives"] = new("adjectives", "Lessons/GeorgianAdjectives", 6),
        ["cases"] = new("cases", "Lessons/GeorgianCases", 10),
        ["pronouns"] = new("pronouns", "Lessons/GeorgianPronouns", 6),
        ["present-tense"] = new("present-tense", "Lessons/GeorgianPresentTense", 7),
        ["cafe"] = new("cafe", "Lessons/GeorgianVocabCafe", 7),
        ["taxi"] = new("taxi", "Lessons/GeorgianVocabTaxi", 7),
        ["doctor"] = new("doctor", "Lessons/GeorgianVocabDoctor", 6),
        ["shopping"] = new("shopping", "Lessons/GeorgianVocabShopping", 7),
        ["intro"] = new("intro", "Lessons/GeorgianVocabIntro", 33),
        ["emergency"] = new("emergency", "Lessons/GeorgianVocabEmergency", 6),
        ["verbs-of-movement"] = new("verbs-of-movement", "Lessons/GeorgianVerbsOfMovement", 12),
    };

    /// <summary>
    /// Модули A2, B1 и B2, вписанные заранее (план A2, раздел 14.3; план B1, раздел 15). Здесь <c>MaxLessons</c> — потолок, а не обещание:
    /// модуль существует, только когда в его папке лежат файлы вопросов, и уроков в нём столько, сколько
    /// файлов идёт подряд с первого (questions.json, questions2.json, questions3.json, …).
    /// Папки нет или она пуста — модуля нет: ни в <see cref="Get"/>, ни в <see cref="AllModuleIds"/>,
    /// ни в каталоге ученика, ни в «Задании дня».
    /// Строитель модуля этот файл НЕ правит: он кладёт файлы вопросов в свою папку и заполняет уроки
    /// в своём файле MiniAppContentProvider.&lt;Module&gt;.cs.
    /// </summary>
    private static readonly ModuleDefinition[] ByLessonFiles =
    [
        new("city-home", "Lessons/GeorgianCityHome", 15),
        new("city-compare", "Lessons/GeorgianCityCompare", 15),
        new("past-yesterday", "Lessons/GeorgianPastYesterday", 15),
        new("past-who", "Lessons/GeorgianPastWho", 15),
        new("past-weekend", "Lessons/GeorgianPastWeekend", 15),
        new("plans-tomorrow", "Lessons/GeorgianPlansTomorrow", 15),
        new("plans-requests", "Lessons/GeorgianPlansRequests", 15),
        new("plans-directions", "Lessons/GeorgianPlansDirections", 15),
        new("plans-doctor", "Lessons/GeorgianPlansDoctor", 15),
        // Модули B1, вписанные заранее (план B1, раздел 15). Живут по тем же правилам, что и A2 выше.
        new("before-child", "Lessons/GeorgianBeforeChild", 15),
        new("before-suddenly", "Lessons/GeorgianBeforeSuddenly", 15),
        new("before-road", "Lessons/GeorgianBeforeRoad", 15),
        new("like-taste", "Lessons/GeorgianLikeTaste", 15),
        new("like-feel", "Lessons/GeorgianLikeFeel", 15),
        new("like-gift", "Lessons/GeorgianLikeGift", 15),
        new("if-then", "Lessons/GeorgianIfThen", 15),
        new("if-dream", "Lessons/GeorgianIfDream", 15),
        new("if-why", "Lessons/GeorgianIfWhy", 15),
        // Модули B2, вписанные заранее (концепция B2). Те же правила.
        new("say-turns-out", "Lessons/GeorgianSayTurnsOut", 15),
        new("say-never", "Lessons/GeorgianSayNever", 15),
        new("say-told", "Lessons/GeorgianSayTold", 15),
        new("real-which", "Lessons/GeorgianRealWhich", 15),
        new("real-signs", "Lessons/GeorgianRealSigns", 15),
        new("real-news", "Lessons/GeorgianRealNews", 15),
        new("mind-agree", "Lessons/GeorgianMindAgree", 15),
        new("mind-should", "Lessons/GeorgianMindShould", 15),
        new("mind-debate", "Lessons/GeorgianMindDebate", 15),
    ];

    private static readonly FrozenDictionary<string, ModuleDefinition> Modules =
        Resolve(AppContext.BaseDirectory).ToFrozenDictionary();

    public static ModuleDefinition? Get(string moduleId)
    {
        return Modules.GetValueOrDefault(moduleId);
    }

    public static IReadOnlyCollection<string> AllModuleIds => Modules.Keys;

    /// <summary>Ids of the modules that exist only while their lesson files do (see <see cref="ByLessonFiles"/>).</summary>
    public static IReadOnlyList<string> LessonFileModuleIds { get; } = ByLessonFiles.Select(m => m.Id).ToList();

    public static bool ExistsByLessonFiles(string moduleId) => LessonFileModuleIds.Contains(moduleId);

    /// <summary>
    /// The registry as it is for the lesson files under <paramref name="baseDirectory"/> (the application
    /// directory at run time): the fixed modules as written, the modules of <see cref="ByLessonFiles"/>
    /// only with lesson files, with as many lessons as there are files in a row.
    /// </summary>
    public static Dictionary<string, ModuleDefinition> Resolve(string baseDirectory)
    {
        var modules = new Dictionary<string, ModuleDefinition>(Fixed);
        foreach (var module in ByLessonFiles)
        {
            var lessons = LessonFilesInARow(Path.Combine(baseDirectory, module.Directory), module.MaxLessons);
            if (lessons > 0)
            {
                modules[module.Id] = module with { MaxLessons = lessons };
            }
        }

        return modules;
    }

    /// <summary>Same file names as GeorgianQuestionsLoaderFactory: lesson 1 — questions.json, lesson N — questionsN.json.</summary>
    private static int LessonFilesInARow(string directory, int max)
    {
        var lessons = 0;
        while (lessons < max
               && File.Exists(Path.Combine(directory, lessons == 0 ? "questions.json" : $"questions{lessons + 1}.json")))
        {
            lessons++;
        }

        return lessons;
    }
}
