using System.Collections.Frozen;
using System.Collections.Generic;

namespace Trale.MiniApp;

public record ModuleDefinition(string Id, string Directory, int MaxLessons);

/// <summary>
/// Single source of truth for module → question directory mapping.
/// Uses FrozenDictionary (.NET 8+) for optimal read performance on static data.
/// </summary>
public static class ModuleRegistry
{
    private static readonly FrozenDictionary<string, ModuleDefinition> Modules = new Dictionary<string, ModuleDefinition>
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
    }.ToFrozenDictionary();

    public static ModuleDefinition? Get(string moduleId)
    {
        return Modules.GetValueOrDefault(moduleId);
    }

    public static IReadOnlyCollection<string> AllModuleIds => Modules.Keys;
}
