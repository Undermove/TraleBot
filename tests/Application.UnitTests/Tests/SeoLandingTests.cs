using Application.MiniApp;
using Shouldly;

namespace Application.UnitTests.Tests;

/// <summary>
/// A visitor from a page of the site lands on what the page was about: the tag of the page's link
/// (<c>?start=seo_&lt;section&gt;_&lt;slug&gt;</c>) says what the mini-app opens.
/// </summary>
public class SeoLandingTests
{
    [Test]
    public void A_verb_page_leads_to_that_verb()
    {
        var landing = SeoLandings.Resolve("seo_verbs_videt-khedavs")!;

        landing.Kind.ShouldBe(SeoLandingKind.Verb);
        landing.VerbId.ShouldBe("ხედავს");
        landing.Source.ShouldBe("seo_verbs_videt-khedavs");
        landing.Query.ShouldBe($"?screen=verb&verbId={Uri.EscapeDataString("ხედავს")}&src=seo_verbs_videt-khedavs");
    }

    [TestCase("seo_verbs_index")]
    [TestCase("seo_verbs_no-such-verb")]
    [TestCase("seo_grammar_verb-tenses")]
    [TestCase("seo_grammar_have")]
    public void The_verbs_index_an_unknown_verb_and_the_verb_tables_lead_to_the_verbs_section(string tag)
    {
        var landing = SeoLandings.Resolve(tag)!;

        landing.Kind.ShouldBe(SeoLandingKind.Verbs);
        landing.Query.ShouldBe($"?screen=verbs&src={tag}");
    }

    [TestCase("seo_grammar_postpositions", "city")]
    [TestCase("seo_grammar_verbs-of-motion", "verbs-of-movement")]
    [TestCase("seo_grammar_past-tense", "aorist")]
    [TestCase("seo_grammar_future-tense", "future-tense")]
    [TestCase("seo_words_numbers", "numbers")]
    [TestCase("seo_words_pronouns", "pronouns")]
    public void A_topic_page_leads_to_the_module_of_that_topic(string tag, string moduleId)
    {
        var landing = SeoLandings.Resolve(tag)!;

        landing.Kind.ShouldBe(SeoLandingKind.Module);
        landing.ModuleId.ShouldBe(moduleId);
        landing.ModuleTitle.ShouldNotBeNullOrWhiteSpace();
        landing.Query.ShouldBe($"?moduleId={moduleId}&src={tag}");
    }

    [TestCase("seo_grammar_index")]
    [TestCase("seo_grammar_cases")]
    public void The_grammar_hub_and_the_cases_lead_to_the_course(string tag)
    {
        SeoLandings.Resolve(tag)!.Query.ShouldBe($"?screen=course&src={tag}");
    }

    [TestCase("SEO_Verbs_Videt-Khedavs")]
    public void The_tag_is_matched_as_it_is_stored_lower_cased(string tag)
    {
        SeoLandings.Resolve(tag)!.VerbId.ShouldBe("ხედავს");
    }

    // The alphabet page and pages without a module of their own keep the common first step — the letter.
    [TestCase("seo_grammar_alphabet")]
    [TestCase("seo_alphabet")]
    [TestCase("seo_words_days")]
    [TestCase("seo_phrases_cafe")]
    [TestCase("seo_kak-skazat_spasibo")]
    [TestCase("threads")]
    [TestCase("site")]
    [TestCase("verbs_oct")]
    [TestCase("ref_123")]
    [TestCase("")]
    [TestCase(null)]
    [TestCase("seo_verbs_<script>")]
    public void Everything_else_keeps_the_common_first_step(string? tag)
    {
        SeoLandings.Resolve(tag).ShouldBeNull();
    }

    [Test]
    public void Every_verb_slug_of_the_site_resolves_to_a_verb()
    {
        var slugs = System.Text.Json.JsonSerializer.Deserialize<Dictionary<string, string>>(
            File.ReadAllText(Path.Combine(RepoRoot(), "site", "data", "verb-slugs.json")))!;

        slugs.Count.ShouldBeGreaterThan(100);
        foreach (var (lemma, slug) in slugs)
        {
            SeoLandings.Resolve($"seo_verbs_{slug}")!.VerbId.ShouldBe(lemma);
        }
    }

    private static string RepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir != null && !File.Exists(Path.Combine(dir.FullName, "TraleBot.sln"))) dir = dir.Parent;
        return dir!.FullName;
    }
}
