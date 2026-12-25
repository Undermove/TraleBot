using System.Reflection;
using System.Text.Json;

namespace Application.MiniApp;

public enum SeoLandingKind
{
    /// <summary>One verb: its card over the «Глаголы» section.</summary>
    Verb,
    /// <summary>The «Глаголы» section.</summary>
    Verbs,
    /// <summary>One module of the course.</summary>
    Module,
    /// <summary>The «Курс» tab with all modules.</summary>
    Course
}

/// <summary>
/// Where a visitor from a page of the site lands in the mini-app. The pages link to the bot as
/// <c>t.me/&lt;bot&gt;?start=seo_&lt;section&gt;_&lt;slug&gt;</c> (site/lib/template.mjs); the tag used to be stored as the
/// acquisition source only, and the person got the common first step (one letter) whatever page they
/// came from. Now the tag also says what to open: the button under the answer to /start carries
/// <see cref="Query"/>, and the profile (<c>/api/miniapp/me</c>) repeats it for those who open the mini-app
/// by the menu button, where the address has no parameters. The mini-app side is <c>seoLanding.ts</c>.
/// </summary>
public record SeoLanding(
    SeoLandingKind Kind, string Source, string? VerbId = null, string? ModuleId = null, string? ModuleTitle = null)
{
    /// <summary>The query the mini-app is opened with — the same links it already understands, plus the tag.</summary>
    public string Query => Kind switch
    {
        SeoLandingKind.Verb => $"?screen=verb&verbId={Uri.EscapeDataString(VerbId!)}&src={Source}",
        SeoLandingKind.Verbs => $"?screen=verbs&src={Source}",
        SeoLandingKind.Module => $"?moduleId={ModuleId}&src={Source}",
        _ => $"?screen=course&src={Source}"
    };

    /// <summary>The verb of the page is not in the mini-app: the section instead.</summary>
    public SeoLanding AsVerbsSection() => this with { Kind = SeoLandingKind.Verbs, VerbId = null };
}

public static class SeoLandings
{
    private const string Prefix = "seo_";

    /// <summary>
    /// Pages of /grammar/ and /words/ that have a module of the same subject. A page without one
    /// (the alphabet, days of the week, …) keeps the common first step — it is about letters anyway.
    /// Titles are the modules' own (MiniAppContentProvider), shortened where the module's is long.
    /// </summary>
    private static readonly Dictionary<string, (string ModuleId, string Title)> Modules = new()
    {
        ["grammar_postpositions"] = ("city", "По городу"),
        ["grammar_verbs-of-motion"] = ("verbs-of-movement", "Глаголы движения"),
        ["grammar_past-tense"] = ("aorist", "Прошедшее время"),
        ["grammar_future-tense"] = ("future-tense", "Будущее время"),
        ["words_numbers"] = ("numbers", "Числа"),
        ["words_pronouns"] = ("pronouns", "Местоимения"),
    };

    /// <summary>Pages the whole course answers, not one module: the hub, and the cases — they are taught across the modules.</summary>
    private static readonly HashSet<string> CoursePages = ["grammar_index", "grammar_cases"];

    /// <summary>Pages built from the verb tables: their call to action promises the verb games.</summary>
    private static readonly HashSet<string> VerbPages = ["grammar_verb-tenses", "grammar_have", "verbs_index"];

    /// <summary>Site slug of a verb page → the verb's id in the mini-app (its lemma). Source: site/data/verb-slugs.json.</summary>
    private static readonly Lazy<IReadOnlyDictionary<string, string>> VerbBySlug = new(LoadVerbSlugs);

    /// <summary>The landing a source tag leads to, or null — the common first step.</summary>
    public static SeoLanding? Resolve(string? tag)
    {
        var source = Commands.RecordAcquisitionSourceService.Sanitize(tag);
        if (source == null || !source.StartsWith(Prefix, StringComparison.Ordinal)) return null;
        var page = source[Prefix.Length..];

        if (Modules.TryGetValue(page, out var module))
            return new SeoLanding(SeoLandingKind.Module, source, ModuleId: module.ModuleId, ModuleTitle: module.Title);
        if (VerbPages.Contains(page)) return new SeoLanding(SeoLandingKind.Verbs, source);
        if (CoursePages.Contains(page)) return new SeoLanding(SeoLandingKind.Course, source);
        if (page.StartsWith("verbs_", StringComparison.Ordinal))
        {
            return VerbBySlug.Value.TryGetValue(page["verbs_".Length..], out var lemma)
                ? new SeoLanding(SeoLandingKind.Verb, source, VerbId: lemma)
                : new SeoLanding(SeoLandingKind.Verbs, source);
        }

        return null;
    }

    private static IReadOnlyDictionary<string, string> LoadVerbSlugs()
    {
        using var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Application.MiniApp.verb-slugs.json")
            ?? throw new InvalidOperationException("verb-slugs.json is not embedded");
        var byLemma = JsonSerializer.Deserialize<Dictionary<string, string>>(stream) ?? new();
        // The file is lemma → slug; tags arrive lower-cased, slugs are lower-case already.
        return byLemma.ToDictionary(p => p.Value.ToLowerInvariant(), p => p.Key);
    }
}
