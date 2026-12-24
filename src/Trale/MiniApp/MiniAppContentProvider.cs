using System;
using System.Collections.Generic;
using System.Linq;
using Application.Common.Interfaces.MiniApp;

namespace Trale.MiniApp;

/// <summary>
/// Serves catalog, theory and content for the Kutya Georgian mini-app.
/// All content lives here so the front-end doesn't hard-code it.
/// </summary>
public partial class MiniAppContentProvider : IMiniAppContentProvider, ITraleMiniAppContentProvider
{
    private readonly CatalogDto _catalog;
    private readonly Dictionary<int, List<AlphabetLetterDto>> _alphabetLessonLetters;
    private readonly List<StarterWordDto> _starterVocabulary;

    public MiniAppContentProvider()
    {
        _alphabetLessonLetters = BuildAlphabetLessonLetters();
        _starterVocabulary = BuildStarterVocabulary();
        _catalog = BuildCatalog();
    }

    public CatalogDto GetCatalog() => _catalog;

    public IReadOnlyList<LessonOutline> LessonOrder(string moduleId) =>
        _catalog.Modules.FirstOrDefault(m => m.Id == moduleId)?.Lessons
            .Select(l => new LessonOutline(l.Id, WithReading(l.Title), WithReading(l.Theory.Goal))).ToList()
        ?? (IReadOnlyList<LessonOutline>)[];

    public string? ModuleTitle(string moduleId) => _catalog.Modules.FirstOrDefault(m => m.Id == moduleId)?.Title;

    /// <summary>Every Georgian word gets its Cyrillic reading in brackets: «Слова: და (да), არა (ара)».</summary>
    public static string WithReading(string text) =>
        System.Text.RegularExpressions.Regex.Replace(text, "[\u10D0-\u10FF]+", m => $"{m.Value} ({CyrOf(m.Value)})");

    public List<AlphabetQuizQuestionDto> GetAlphabetLessonQuestions(int lessonId)
    {
        if (!_alphabetLessonLetters.TryGetValue(lessonId, out var letters))
        {
            return new();
        }

        // Only use letters from current + previous lessons as distractors — so the
        // user never sees letters they haven't encountered yet.
        var allLetters = _alphabetLessonLetters
            .Where(kv => kv.Key <= lessonId)
            .SelectMany(kv => kv.Value)
            .ToList();
        var random = new Random();
        var questions = new List<AlphabetQuizQuestionDto>();

        // Build 3 questions per letter: choice (both directions) + type (keyboard).
        foreach (var letter in letters)
        {
            // Question A: letter → translit (choice)
            questions.Add(BuildLetterToTranslit(letter, allLetters, random));
            // Question B: translit → letter (choice)
            questions.Add(BuildTranslitToLetter(letter, allLetters, random));
            // Question C: translit → type the letter (keyboard)
            questions.Add(BuildTypeTheLetter(letter));
        }

        return questions.OrderBy(_ => random.Next()).Take(Math.Min(12, questions.Count)).ToList();
    }

    public List<StarterWordDto> GetStarterVocabulary() => _starterVocabulary;

    private static AlphabetQuizQuestionDto BuildLetterToTranslit(
        AlphabetLetterDto target,
        List<AlphabetLetterDto> all,
        Random random)
    {
        var distractors = all
            .Where(l => l.Translit != target.Translit)
            .OrderBy(_ => random.Next())
            .Take(3)
            .Select(l => l.Translit)
            .ToList();

        var options = distractors.Append(target.Translit).OrderBy(_ => random.Next()).ToList();
        return new AlphabetQuizQuestionDto
        {
            Id = $"a-l2t-{target.Letter}",
            Question = $"Как читается буква {target.Letter} ?",
            Options = options,
            AnswerIndex = options.IndexOf(target.Translit),
            Explanation = $"{target.Letter} — {target.Translit}. Пример: {target.ExampleGe} ({target.ExampleRu})"
        };
    }

    private static AlphabetQuizQuestionDto BuildTranslitToLetter(
        AlphabetLetterDto target,
        List<AlphabetLetterDto> all,
        Random random)
    {
        var distractors = all
            .Where(l => l.Letter != target.Letter)
            .OrderBy(_ => random.Next())
            .Take(3)
            .Select(l => l.Letter)
            .ToList();

        var options = distractors.Append(target.Letter).OrderBy(_ => random.Next()).ToList();
        return new AlphabetQuizQuestionDto
        {
            Id = $"a-t2l-{target.Letter}",
            Question = $"Какая буква звучит как «{target.Translit}» ?",
            Options = options,
            AnswerIndex = options.IndexOf(target.Letter),
            Explanation = $"«{target.Translit}» — это {target.Letter}. Пример: {target.ExampleGe} ({target.ExampleRu})"
        };
    }

    private static AlphabetQuizQuestionDto BuildTypeTheLetter(AlphabetLetterDto target)
    {
        return new AlphabetQuizQuestionDto
        {
            Id = $"a-type-{target.Letter}",
            Question = $"Напиши букву «{target.Translit}» на клавиатуре",
            Options = new List<string> { target.Letter },
            AnswerIndex = 0,
            Explanation = $"«{target.Translit}» — это {target.Letter}. Пример: {target.ExampleGe} ({target.ExampleRu})",
            QuestionType = "type"
        };
    }

    private CatalogDto BuildCatalog()
    {
        return new CatalogDto
        {
            Modules = OnlyBuilt(new List<ModuleDto>
            {
                // Phase 1: Alphabet
                BuildAlphabetProgressiveModule(),
                // Phase 2: Survival
                BuildIntroModule(),
                // Phase 2.5: Numbers
                BuildNumbersModule(),
                // Phase 2.7: My day — first own sentences
                BuildMyDayModule(),
                // Phase 2.8: Around the city — ში/ზე, ით, დან, მდე, taxi and minibus
                BuildCityModule(),
                // Phase 2.9: Cafe and market — მინდა, ვყიდულობ, prices
                BuildCityFoodModule(),
                // Phase 2.95: Home and address — третий модуль «Города» (MiniAppContentProvider.CityHome.cs)
                BuildCityHomeModule(),
                // Phase 2.96: Comparisons — четвёртый модуль «Города» (MiniAppContentProvider.CityCompare.cs)
                BuildCityCompareModule(),
                // A2.2 «Что было» и A2.3 «Планы и просьбы»: каждый модуль живёт в своём файле
                // MiniAppContentProvider.<Module>.cs и попадает в каталог, только когда у него есть уроки
                // и файлы вопросов (см. OnlyBuilt). Строитель модуля эти строки не трогает.
                BuildPastYesterdayModule(),
                BuildPastWhoModule(),
                BuildPastWeekendModule(),
                BuildPlansTomorrowModule(),
                BuildPlansRequestsModule(),
                BuildPlansDirectionsModule(),
                BuildPlansDoctorModule(),
                // B1 «Раньше», «Нравится», «Если»: каждый модуль тоже в своём файле MiniAppContentProvider.<Module>.cs
                // и попадает в каталог, только когда у него есть уроки и файлы вопросов (см. OnlyBuilt).
                BuildBeforeChildModule(),
                BuildBeforeSuddenlyModule(),
                BuildBeforeRoadModule(),
                BuildLikeTasteModule(),
                BuildLikeFeelModule(),
                BuildLikeGiftModule(),
                BuildIfThenModule(),
                BuildIfDreamModule(),
                BuildIfWhyModule(),
                // B2 «Говорят», «Читаю настоящее», «Моё мнение»: так же, каждый в своём файле.
                BuildSayTurnsOutModule(),
                BuildSayNeverModule(),
                BuildSayToldModule(),
                BuildRealWhichModule(),
                BuildRealSignsModule(),
                BuildRealNewsModule(),
                BuildMindAgreeModule(),
                BuildMindShouldModule(),
                BuildMindDebateModule(),
                // Phase 3: Basic Grammar
                BuildPronounsModule(),
                BuildPresentTenseModule(),
                BuildCasesModule(),
                BuildPostpositionsModule(),
                BuildAdjectivesModule(),
                // Phase 4: Thematic Vocabulary
                BuildCafeModule(),
                BuildShoppingModule(),
                BuildTaxiModule(),
                BuildDoctorModule(),
                BuildEmergencyModule(),
                // Phase 5: Verb System
                BuildVerbClassesModule(),
                BuildVersionVowelsModule(),
                BuildPreverbsModule(),
                BuildImperfectModule(),
                BuildAoristModule(),
                BuildFutureTenseModule(),
                BuildPronounDeclensionModule(),
                BuildConditionalsModule(),
                BuildImperativeModule(),
                BuildVerbsOfMovementModule(),
                // Personal
                BuildMyVocabularyModule()
            }, ModuleRegistry.Get)
        };
    }

    /// <summary>
    /// The catalog without modules that are not built yet. It concerns only the modules that
    /// <see cref="ModuleRegistry"/> keeps by lesson files (A2): such a module shows the lessons that have
    /// both a description here and a questions file, and is not in the catalog at all while there are none.
    /// Every other module passes as it is.
    /// </summary>
    public static List<ModuleDto> OnlyBuilt(IEnumerable<ModuleDto> modules, Func<string, ModuleDefinition?> registry)
    {
        var built = new List<ModuleDto>();
        foreach (var module in modules)
        {
            if (!ModuleRegistry.ExistsByLessonFiles(module.Id))
            {
                built.Add(module);
                continue;
            }

            var withQuestions = registry(module.Id)?.MaxLessons ?? 0;
            module.Lessons = module.Lessons.Where(l => l.Id >= 1 && l.Id <= withQuestions).ToList();
            if (module.Lessons.Count > 0)
            {
                built.Add(module);
            }
        }

        return built;
    }

    private static ModuleDto BuildAlphabetProgressiveModule()
    {
        // Each lesson's Letters(...) block lists the letters it introduces for the
        // first time. The Profile "My Alphabet" widget unions those across completed
        // lessons to derive learned-letter progress — so every one of the 33 Georgian
        // letters has to appear in exactly one lesson's Letters(...) block here.
        // After each letters lesson come its words lessons (ids 12+, words.json → wordLessons): no Letters(...)
        // block there, so the letter count above is unchanged.
        return WithWordLessons(new ModuleDto
        {
            Id = "alphabet-progressive",
            Title = "Алфавит",
            Emoji = "🔤",
            Description = "33 буквы ქართული — от нуля до чтения",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Первые буквы", "ა დ რ", "Буквы ა, დ, რ", "Три буквы — и первые грузинские слова: и, нет, что.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Учим буквы по одной. Сначала они появляются внутри русских слов: «мაмა» — это просто «мама»."),
                        Letters("ა", "დ", "რ"),
                        List("ა — «а»: мაмა, кაшა", "დ — «д»: დом, воდა", "რ — «р»: რыбა, რადио"),
                        Paragraph("Грузинские слова урока:"),
                        List("და — и (читается «да»)", "არა — нет", "რა — что")
                    }),
                Lesson(2, "ე, ი, ს", "ე ი ს", "Буквы ე, ი, ს", "Ещё три буквы — это, он, где, мама.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Ещё три буквы, все звучат как русские."),
                        Letters("ე", "ი", "ს"),
                        List("ე — всегда «э»: мეтრо, დეло", "ი — «и»: кიно, რიс", "ს — «с»: სыრ, სად"),
                        Paragraph("Грузинские слова урока:"),
                        List("სად — где (читается «сад»)", "ეს — это", "ის — он, она", "არის — есть, является", "დედა — мама", "დიდი — большой"),
                        Example("ეს არის დედა", "это мама")
                    }),
                Lesson(3, "ვ, მ, ნ", "ვ მ ნ", "Буквы ვ, მ, ნ", "Три буквы — я, хочу, кто, папа.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Три буквы, тоже как в русском."),
                        Letters("ვ", "მ", "ნ"),
                        List("ვ — «в»: ვоდა, ვიлкა", "მ — «м»: მამა", "ნ — «н»: ნоს, бანან"),
                        Paragraph("Грузинские слова урока:"),
                        List("მამა — папа", "მე — я", "მინდა — хочу", "ვინ — кто", "სამი — три", "ვარ — (я) есть", "რამდენი — сколько"),
                        Example("არ მინდა", "не хочу")
                    }),
                Lesson(4, "ლ, ჩ, ხ", "ლ ჩ ხ", "Буквы ლ, ჩ, ხ", "Три буквы — дом, чай, мы, новый.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("ჩ — это «ч» с лёгким выдохом. Позже появится её короткая пара."),
                        Letters("ლ", "ჩ", "ხ"),
                        List("ლ — «л»: ლამпა, სоლь", "ჩ — «ч»: ჩაй, ჩასы", "ხ — «х»: ხლეб, ხელი — рука"),
                        Paragraph("Грузинские слова урока:"),
                        List("ჩაი — чай", "სახლი — дом", "ჩემი — мой", "ჩვენ — мы", "ახალი — новый", "ნახვამდის — до свидания", "ხვალ — завтра"),
                        Example("მე მინდა ჩაი", "я хочу чай")
                    }),
                Lesson(5, "თ, ო, შ", "თ ო შ", "Буквы თ, ო, შ", "Три буквы — числа и «ты».",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("თ — это «т» с лёгким выдохом, будто задуваешь спичку. Её короткая пара появится в восьмом уроке."),
                        Letters("თ", "ო", "შ"),
                        List("თ — «т» с выдохом: თбილისი", "ო — «о»: მოლოкო, რადიო", "შ — «ш»: შкოლა, შვილი — ребёнок"),
                        Paragraph("Грузинские слова урока:"),
                        List("ერთი — один", "ორი — два", "ათი — десять", "შენ — ты", "შენი — твой", "თავი — голова", "რადიო — радио")
                    }),
                Lesson(6, "ბ, გ, ქ", "ბ გ ქ", "Буквы ბ, გ, ქ", "Три буквы — машина, друг, спасибо.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("ქ — это «к» с лёгким выдохом. Поднеси ладонь ко рту: на ქ она чувствует воздух."),
                        Letters("ბ", "გ", "ქ"),
                        List("ბ — «б»: ბანანი — банан, ბარი — бар", "გ — «г»: გაз, გორა — холм", "ქ — «к» с выдохом: тაქსი"),
                        Paragraph("Грузинские слова урока:"),
                        List("მანქანა — машина", "ქალი — женщина", "ბავშვი — ребёнок", "მეგობარი — друг", "მადლობა — спасибо", "საქართველო — Грузия", "ქალაქი — город", "ექიმი — врач"),
                        Example("დიდი მადლობა", "большое спасибо")
                    }),
                Lesson(7, "კ, ც, წ", "კ ც წ", "Буквы კ, ც, წ", "Три буквы — да, хорошо, книга.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("კ — пара к ქ: тоже «к», но коротко, без выдоха. ც и წ — два «ц»: с выдохом и коротко."),
                        Letters("კ", "ც", "წ"),
                        List("კ — «к» коротко: კოт, კინო. Сравни: ქალი — женщина, კაცი — мужчина", "ც — «ц» с выдохом: ცხენი — лошадь, пიცა", "წ — «ц» коротко и резко: წიგნი"),
                        Paragraph("Грузинские слова урока:"),
                        List("კი — да", "კარგი — хороший, хорошо", "კაცი — мужчина", "წიგნი — книга", "სკოლა — школа", "ცივი — холодный", "კინო — кино"),
                        Example("კი, კარგი", "да, хорошо")
                    }),
                Lesson(8, "ტ, უ, ფ", "ტ უ ფ", "Буквы ტ, უ, ფ", "Три буквы — деньги, улица, метро, кафе.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("ტ — пара к თ: «т» коротко, без выдоха. ფ — «п» с выдохом; звука «ф» в грузинском нет, и в знакомых словах на его месте стоит ფ."),
                        Letters("ტ", "უ", "ფ"),
                        List("ტ — «т» коротко: მეტრო, ტელეფონი — телефон", "უ — «у»: სუп, ხუთი", "ფ — «п» с выдохом: ფოტო («пото»), კაფე"),
                        Paragraph("Грузинские слова урока:"),
                        List("ფული — деньги", "ხუთი — пять", "ქუჩა — улица", "იაფი — дешёвый", "კატა — кошка", "გუშინ — вчера", "მეტრო — метро", "კაფე — кафе")
                    }),
                Lesson(9, "პ, ღ, ძ", "პ ღ ძ", "Буквы პ, ღ, ძ", "Три буквы — хлеб, вино, собака.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("პ — пара к ფ: «п» коротко, без выдоха. ღ — мягкое «г» горлом, похоже на картавое «р». ძ — «дз» слитно."),
                        Letters("პ", "ღ", "ძ"),
                        List("პ — «п» коротко: პასპორტი — паспорт. Сравни: პური — хлеб, ფული — деньги", "ღ — мягкое «г»: ღვინო, დღე", "ძ — «дз»: ძюდო, ძმა"),
                        Paragraph("Грузинские слова урока:"),
                        List("პური — хлеб", "ღვინო — вино", "ძაღლი — собака", "დღე — день", "ძმა — брат", "ძვირი — дорогой"),
                        Example("პური და ღვინო", "хлеб и вино")
                    }),
                Lesson(10, "ზ, ყ, ჭ", "ზ ყ ჭ", "Буквы ზ, ყ, ჭ", "Три буквы — кофе, вода, сыр.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("ყ — «к» глубоко в горле. ჭ — пара к ჩ: «ч» коротко и резко. Если ყ сразу не выходит, читай её как «к» — тебя поймут."),
                        Letters("ზ", "ყ", "ჭ"),
                        List("ზ — «з»: ზებრა, ზღვა — море", "ყ — «к» в горле: ყავა, ყველი", "ჭ — «ч» коротко: ხაჭაპური, ჭიქა"),
                        Paragraph("Грузинские слова урока:"),
                        List("ყავა — кофе", "წყალი — вода", "ყველი — сыр", "ლამაზი — красивый", "ჭიქა — стакан", "ჭამს — ест"),
                        Example("ერთი ყავა და ერთი ჩაი", "один кофе и один чай")
                    }),
                Lesson(11, "Последние буквы", "ჟ ჯ ჰ", "Буквы ჟ, ჯ, ჰ", "Последние три буквы — и весь алфавит твой.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Три последние буквы. ჯ — одна буква на звук «дж», ჰ — едва слышный выдох."),
                        Letters("ჟ", "ჯ", "ჰ"),
                        List("ჟ — «ж»: ჟურნალი — журнал, ჟირაფი — жираф", "ჯ — «дж»: ჯინსы, გამარჯობა", "ჰ — лёгкое «х»: ჰო, ჰაერი"),
                        Paragraph("Грузинские слова урока:"),
                        List("გამარჯობა — здравствуй", "ოჯახი — семья", "ჰაერი — воздух", "ჰო — ага, да"),
                        Example("გამარჯობა!", "здравствуй!")
                    })
            }
        });
    }

    // Грузинская транскрипция кириллицей — как в мини-аппе (verbs/types.cyr). Буквы — кодами, чтобы проверка
    // «целиком грузинскими буквами — только настоящие слова» (alphabet/content.test.ts) не видела здесь «слова».
    private static readonly Dictionary<char, string> Cyr = "\u10D0\u10D1\u10D2\u10D3\u10D4\u10D5\u10D6\u10D7\u10D8\u10D9\u10DA\u10DB\u10DC\u10DD\u10DE\u10DF\u10E0\u10E1\u10E2\u10E3\u10E4\u10E5\u10E6\u10E7\u10E8\u10E9\u10EA\u10EB\u10EC\u10ED\u10EE\u10EF\u10F0"
        .Zip(new[] { "а", "б", "г", "д", "э", "в", "з", "т", "и", "к’", "л", "м", "н", "о", "п’", "ж", "р", "с", "т’", "у", "п", "к", "гх", "къ", "ш", "ч", "ц", "дз", "ц’", "ч’", "х", "дж", "х" })
        .ToDictionary(p => p.First, p => p.Second);

    private static string CyrOf(string word) => string.Concat(word.Select(c => Cyr.TryGetValue(c, out var r) ? r : c.ToString()));

    /// <summary>
    /// Уроки слов после уроков букв: «Слова: და, არა, რა». Каждое слово урок покажет отдельной сценой
    /// «Новое слово»; здесь — только каталог и короткая теория для «подробнее».
    /// </summary>
    private static ModuleDto WithWordLessons(ModuleDto module)
    {
        var lessons = new List<LessonDto>();
        foreach (var letters in module.Lessons)
        {
            lessons.Add(letters);
            foreach (var wl in AlphabetLessonWords.Default.WordLessons.Where(w => w.After == letters.Id))
            {
                var list = string.Join(", ", wl.Words.Select(w => w.Word));
                lessons.Add(Lesson(wl.Id, $"Слова: {list}", list, $"Новые слова: {list}",
                    "Прочитаешь новые слова целиком и запомнишь, что они значат.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Слова урока — каждое покажем отдельно:"),
                        List(wl.Words.Select(w => $"{w.Word} — {w.Translation} (читается «{CyrOf(w.Word)}»)").ToArray())
                    }));
            }
        }

        module.Lessons = lessons;
        return module;
    }

    // Уроки 1–10 — уровни с игрой в мини-аппе (numbers/engine.ts): теорию человек открывает руками в объясняторе
    // перед игрой, здесь — только список слов уровня (его же спрашивает проверка). Урок 11 — обычный.
    // Уроки 1–5 — игры в мини-аппе (myday/engine.ts): теорию человек видит внутри игры подсказками,
    // здесь — список фраз урока (её же спрашивает проверка).
    private static ModuleDto BuildNumbersModule()
    {
        return new ModuleDto
        {
            Id = "numbers",
            Title = "Числа",
            Emoji = "🔢",
            Description = "ერთი, ორი, სამი — от 1 до 99, двадцатками",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Один, два, три", "ერთი, ორი, სამი", "Числа 1–3", "Запомнить первые три слова.",
                    new List<TheoryBlockDto> { List("ერთი — 1 (эрти)", "ორი — 2 (ори)", "სამი — 3 (сами)") }),
                Lesson(2, "Четыре, пять, шесть", "ოთხი, ხუთი, ექვსი", "Числа 4–6", "Ещё три слова и повтор.",
                    new List<TheoryBlockDto> { List("ოთხი — 4 (отхи)", "ხუთი — 5 (хути)", "ექვსი — 6 (эквси)") }),
                Lesson(3, "Семь, восемь, девять, десять", "შვიდი... ათი", "Числа 7–10", "Последние четыре из первого десятка.",
                    new List<TheoryBlockDto> { List("შვიდი — 7 (швиди)", "რვა — 8 (рва)", "ცხრა — 9 (цхра)", "ათი — 10 (ати)") }),
                Lesson(4, "Обратный отсчёт", "ათი, ცხრა, რვა...", "Числа 1–10 по порядку", "Все десять по порядку и наоборот.",
                    new List<TheoryBlockDto> { List("ერთი — 1", "ორი — 2", "სამი — 3", "ოთხი — 4", "ხუთი — 5", "ექვსი — 6", "შვიდი — 7", "რვა — 8", "ცხრა — 9", "ათი — 10"), Example("ერთი ყავა, გთხოვთ", "Один кофе, пожалуйста") }),
                Lesson(5, "Десять и сверху", "თორმეტი = თ + ორ + მეტი", "Числа 11–19", "Правило: т + число + мэт’и.",
                    new List<TheoryBlockDto> { Paragraph("მეტი (мэт’и) — «сверху»: десятка и маленькое число на ней."), List("თერთმეტი — 11", "თორმეტი — 12", "თოთხმეტი — 14", "თხუთმეტი — 15", "თექვსმეტი — 16") }),
                Lesson(6, "Четыре хулигана", "ცამეტი, ჩვიდმეტი...", "13, 17, 18, 19", "Четыре числа, которые ломают правило.",
                    new List<TheoryBlockDto> { List("ცამეტი — 13 (цамэт’и)", "ჩვიდმეტი — 17 (чвидмэт’и)", "თვრამეტი — 18 (тврамэт’и)", "ცხრამეტი — 19 (цхрамэт’и)") }),
                Lesson(7, "Ящики по двадцать", "ოცი, ორმოცი, სამოცი", "Круглые числа 20–90", "Считать ящиками по двадцать.",
                    new List<TheoryBlockDto> { Paragraph("Грузины считают двадцатками, остаток — через და (да, «и»)."), List("ოცი — 20", "ოცდაათი — 30", "ორმოცი — 40", "ორმოცდაათი — 50", "სამოცი — 60", "სამოცდაათი — 70", "ოთხმოცი — 80", "ოთხმოცდაათი — 90") }),
                Lesson(8, "Двадцать и ещё", "ოცდასამი = ოც + და + სამი", "Числа 21–39", "Ящик, და и остаток до 19.",
                    new List<TheoryBlockDto> { List("ოცდაერთი — 21", "ოცდასამი — 23", "ოცდახუთი — 25", "ოცდათორმეტი — 32", "ოცდათხუთმეტი — 35", "ოცდაჩვიდმეტი — 37", "ოცდაცხრამეტი — 39") }),
                Lesson(9, "Большой рынок", "ორმოცდაშვიდი", "Любое число до 99", "Разбирать число на ящики и остаток.",
                    new List<TheoryBlockDto> { List("ორმოცდაშვიდი — 47", "ორმოცდათვრამეტი — 58", "სამოცდაოთხი — 64", "ოთხმოცდაცამეტი — 93") }),
                Lesson(10, "Ярмарка", "ოთხმოცდაცხრამეტი", "Всё до 99 вместе", "Без подсказок и быстрее.",
                    new List<TheoryBlockDto> { List("ორმოცდაათი — 50", "სამოცდათერთმეტი — 71", "ოთხმოცდაექვსი — 86", "ოთხმოცდაცხრამეტი — 99") }),
                Lesson(11, "100+, порядковые, дни", "ორასი, პირველი, ორშაბათი", "Большие числа, порядковые, дни", "Сотни, порядковые, дни недели.",
                    new List<TheoryBlockDto> { List("ასი — 100", "ორასი — 200", "სამასი — 300", "ათასი — 1000", "მილიონი — миллион"), Paragraph("Порядковые — приставка მე- + суффикс -ე:"), List("პირველი — 1-й", "მეორე — 2-й", "მესამე — 3-й", "მეოთხე — 4-й", "მეხუთე — 5-й"), List("ორშაბათი — пн", "სამშაბათი — вт", "ოთხშაბათი — ср", "ხუთშაბათი — чт", "პარასკევი — пт", "შაბათი — сб", "კვირა — вс"), Paragraph("Числа в покупках: ლარი — лари (валюта Грузии)."), Example("რამდენი ღირს?", "Сколько стоит?"), Example("ათი ლარი", "Десять лари") })
            }
        };
    }

    // Уроки 1–15 — игры в мини-аппе (city/engine.ts): правило показывает мультик внутри игры,
    // здесь — список слов и фраз урока (их же спрашивает короткая проверка). Урок 15 — финал модуля.
    private static ModuleDto BuildCityModule()
    {
        return new ModuleDto
        {
            Id = "city",
            Title = "По городу",
            Emoji = "🚕",
            Description = "წამიყვანეთ სადგურზე — такси, маршрутка, откуда и докуда",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Кафе, аптека, банк", "კაფე, აფთიაქი", "Первые места", "ში — и «где», и «куда».",
                    new List<TheoryBlockDto> { List("კაფე — кафе", "აფთიაქი — аптека", "ბანკი — банк", "ცენტრი — центр") }),
                Lesson(2, "Гостиница, музей, рынок", "სასტუმრო, ბაზარი", "Ещё четыре места", "Восемь мест города.",
                    new List<TheoryBlockDto> { List("სასტუმრო — гостиница", "მუზეუმი — музей", "ბაზარი — рынок", "სადგური — вокзал") }),
                Lesson(3, "Где ты?", "სად ხარ?", "Где ты", "Место с ში + ვარ.",
                    new List<TheoryBlockDto> { List("სად ხარ? — где ты?", "კაფეში ვარ — я в кафе", "ბანკში ვარ — я в банке", "ბაზარში ვარ — я на рынке") }),
                Lesson(4, "На вокзал, на площадь", "სადგურზე", "ზე — «на»", "На вокзал, на площадь, на улицу — ზე.",
                    new List<TheoryBlockDto> { List("სადგურზე — на вокзал", "გაჩერებაზე — на остановку", "მოედანზე — на площадь", "ქუჩაზე — на улицу") }),
                Lesson(5, "Где это?", "ახლოს, შორს", "Близко или далеко", "სად არის…? — где…?",
                    new List<TheoryBlockDto> { List("აქ — здесь", "იქ — там", "ახლოს არის — близко", "შორს არის — далеко") }),
                Lesson(6, "На чём едем", "ტაქსით", "Такси, автобус, метро", "თ на конце — «на чём».",
                    new List<TheoryBlockDto> { List("ტაქსით — на такси", "ავტობუსით — на автобусе", "მეტროთი — на метро", "ფეხით — пешком") }),
                Lesson(7, "Такси: куда едем", "წამიყვანეთ…", "Куда едем", "წამიყვანეთ — отвезите.",
                    new List<TheoryBlockDto> { List("წამიყვანეთ აფთიაქში — отвезите в аптеку", "წამიყვანეთ სადგურზე — отвезите на вокзал", "წამიყვანეთ პარკში — отвезите в парк") }),
                Lesson(8, "Такси: повороты", "მარჯვნივ, მარცხნივ", "Направо, налево, прямо", "Слушаешь пассажира и рулишь.",
                    new List<TheoryBlockDto> { List("მარჯვნივ — направо", "მარცხნივ — налево", "პირდაპირ — прямо") }),
                Lesson(9, "Такси: стоп", "აქ გააჩერეთ", "Остановите здесь", "Довезти пассажира до места.",
                    new List<TheoryBlockDto> { List("აქ გააჩერეთ — остановите здесь", "აქ — здесь", "მარჯვნივ — направо") }),
                Lesson(10, "Смена в такси", "ტაქსით მივდივარ", "Быстрее и без перевода", "Сказать, на чём едешь.",
                    new List<TheoryBlockDto> { List("ტაქსით მივდივარ — еду на такси", "მეტროთი მივდივარ — еду на метро", "პირდაპირ — прямо") }),
                Lesson(11, "Из дома", "სახლიდან", "დან — «из»", "ი остаётся + დან.",
                    new List<TheoryBlockDto> { List("სახლიდან — из дома", "ცენტრიდან — из центра", "სადგურიდან — с вокзала", "პარკიდან — из парка") }),
                Lesson(12, "До центра", "ცენტრამდე", "მდე — «до»", "ი → ა + მდე.",
                    new List<TheoryBlockDto> { List("ცენტრამდე — до центра", "სადგურამდე — до вокзала", "სახლამდე — до дома") }),
                Lesson(13, "С моря и до моря", "ზღვიდან, ზღვამდე", "Слова на -ა", "ზღვა → ზღვიდან, ზღვამდე; ბაზარი → ბაზრიდან.",
                    new List<TheoryBlockDto> { List("ზღვიდან — с моря", "ზღვამდე — до моря", "გაჩერებიდან — с остановки", "ბაზრიდან — с рынка") }),
                Lesson(14, "Касса вокзала", "თბილისიდან ბათუმამდე", "Из Тбилиси в Батуми", "Иду оттуда — მოვდივარ.",
                    new List<TheoryBlockDto> { List("თბილისიდან — из Тбилиси", "ბათუმამდე — до Батуми", "ქუთაისი — Кутаиси", "ბაზრიდან მოვდივარ — иду с рынка") }),
                Lesson(15, "Где я и куда еду", "финал", "Финал модуля", "Такси и маршрутка на слух, ответы Нино по-грузински.",
                    new List<TheoryBlockDto> { List("სადგურზე მივდივარ — иду на вокзал", "სახლიდან ცენტრამდე — из дома до центра", "წამიყვანეთ სადგურზე — отвезите на вокзал", "ბაზრიდან მოვდივარ — иду с рынка") })
            }
        };
    }

    // Вторая часть «Города»: уроки 1–15 — игры в мини-аппе (city/engine.ts, модуль city-food): кафе, рынок,
    // прогулка с Нино; урок 15 — финал «Встреча в центре». Здесь — слова и фразы урока для короткой проверки.
    private static ModuleDto BuildCityFoodModule()
    {
        return new ModuleDto
        {
            Id = "city-food",
            Title = "Кафе и рынок",
            Emoji = "☕",
            Description = "ყავა მინდა, პურს ვყიდულობ — заказать, спросить цену, купить",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Кафе: заказы", "ყავა, გთხოვთ", "За стойкой", "Заказ — название и გთხოვთ.",
                    new List<TheoryBlockDto> { List("ხინკალი — хинкали", "ლუდი — пиво", "ყავა, გთხოვთ — кофе, пожалуйста", "ხაჭაპური — хачапури") }),
                Lesson(2, "Хочу кофе", "ყავა მინდა", "Хочу", "После მინდა — без ს.",
                    new List<TheoryBlockDto> { List("ყავა მინდა — хочу кофе", "ხაჭაპური მინდა — хочу хачапури", "წყალი მინდა — хочу воду") }),
                Lesson(3, "Меню и счёт", "ანგარიში, გთხოვთ", "Меню, счёт, спасибо", "და — «и».",
                    new List<TheoryBlockDto> { List("მენიუ — меню", "ანგარიში — счёт", "მადლობა — спасибо", "ანგარიში, გთხოვთ — счёт, пожалуйста") }),
                Lesson(4, "Сколько стоит", "რამდენი ღირს?", "Цены в лари", "Ответ ценой по-грузински.",
                    new List<TheoryBlockDto> { List("რამდენი ღირს? — сколько стоит?", "ხუთი ლარი — 5 лари", "სამი ლარი — 3 лари", "ცხრა ლარი — 9 лари") }),
                Lesson(5, "Час пик", "ძვირია, იაფია", "Дорого, дёшево, вкусно", "Всё в кафе — быстрее.",
                    new List<TheoryBlockDto> { List("ძვირია — дорого", "იაფია — дёшево", "გემრიელია — вкусно") }),
                Lesson(6, "Рынок", "მომეცით პური", "Хлеб, сыр, фрукты, молоко", "მომეცით …, გთხოვთ — дайте …, пожалуйста.",
                    new List<TheoryBlockDto> { List("პური — хлеб", "ყველი — сыр", "ხილი — фрукты", "რძე — молоко") }),
                Lesson(7, "Покупаю", "პურს ვყიდულობ", "Хочу и покупаю", "Покупаешь — ს возвращается.",
                    new List<TheoryBlockDto> { List("პურს ვყიდულობ — покупаю хлеб", "პური მინდა — хочу хлеб", "ყველს ვყიდულობ — покупаю сыр") }),
                Lesson(8, "Торг", "ძვირია!", "Где дешевле", "Цены до двадцати.",
                    new List<TheoryBlockDto> { List("თხუთმეტი ლარი — 15 лари", "ძვირია — дорого", "იაფია — дёшево", "ოცი ლარი — 20 лари") }),
                Lesson(9, "На рынок и обратно", "ბაზრიდან მოვდივარ", "Рынок и маршрутка", "Туда — მივდივარ, оттуда — მოვდივარ.",
                    new List<TheoryBlockDto> { List("ბაზრიდან მოვდივარ — иду с рынка", "მომეცით ხილი, გთხოვთ — дайте фрукты, пожалуйста", "იაფია — дёшево") }),
                Lesson(10, "Список Нино", "რძე, ყველი, ხილი", "Рынок, потом кафе", "Всё без перевода.",
                    new List<TheoryBlockDto> { List("რძე — молоко", "ყველი — сыр", "ჩაი მინდა — хочу чай") }),
                Lesson(11, "Дорога по переписке", "მარჯვნივ", "Читаешь без перевода", "Повороты и места — текстом.",
                    new List<TheoryBlockDto> { List("მარჯვნივ — направо", "მარცხნივ — налево", "ავტობუსით მივდივარ — еду на автобусе") }),
                Lesson(12, "Всё на слух", "პური, ხინკალი", "Без текста", "Такси, маршрутка, рынок на слух.",
                    new List<TheoryBlockDto> { List("პური — хлеб", "ხინკალი — хинкали", "აქ გააჩერეთ — остановите здесь") }),
                Lesson(13, "Нино в городе", "ნინო ბაზარში", "Читаем текст", "Пять предложений про день Нино.",
                    new List<TheoryBlockDto> { List("ბაზარში პურს და ყველს ყიდულობს. — На рынке покупает хлеб и сыр.", "ყველი ძვირია, პური იაფია. — Сыр дорогой, хлеб дешёвый.", "საღამოს ტაქსით სახლში მიდის. — Вечером едет домой на такси.") }),
                Lesson(14, "Скоростной микс", "ყველს ვყიდულობ", "Всё, что знаешь", "На скорость.",
                    new List<TheoryBlockDto> { List("ყველს ვყიდულობ — покупаю сыр", "ლუდი — пиво", "რძე — молоко") }),
                Lesson(15, "Встреча в центре", "финал", "Финал модуля", "Такси, маршрутка, кафе и вопросы Нино по-грузински.",
                    new List<TheoryBlockDto> { List("ყავა მინდა — хочу кофе", "ხუთი ლარი — 5 лари", "პურს ვყიდულობ — покупаю хлеб", "ანგარიში, გთხოვთ — счёт, пожалуйста") })
            }
        };
    }

    private static ModuleDto BuildMyDayModule()
    {
        return new ModuleDto
        {
            Id = "my-day",
            Title = "Мой день",
            Emoji = "☀️",
            Description = "დილით ყავას ვსვამ — рассказать про свой день",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Утро", "ვიღვიძებ, ყავას ვსვამ", "Первые три дела", "Просыпаюсь, пью кофе, иду на работу.",
                    new List<TheoryBlockDto> { List("ვიღვიძებ — просыпаюсь", "ყავას ვსვამ — пью кофе", "სამსახურში მივდივარ — иду на работу") }),
                Lesson(2, "Ещё три дела", "ვიცვამ, ვსაუზმობ", "Всё утро", "Плюс три дела — и подписи к картинкам.",
                    new List<TheoryBlockDto> { List("ვიცვამ — одеваюсь", "ვსაუზმობ — завтракаю", "ჩაის ვსვამ — пью чай") }),
                Lesson(3, "На слух", "ყავას ვსვამ", "Узнать на слух", "Те же шесть дел — без текста.",
                    new List<TheoryBlockDto> { List("ვიღვიძებ — просыпаюсь", "ვიცვამ — одеваюсь", "ვსაუზმობ — завтракаю") }),
                Lesson(4, "Утро по порядку", "ვიღვიძებ, ვიცვამ…", "Что за чем", "Разложить утро Нино по шагам.",
                    new List<TheoryBlockDto> { List("ვიღვიძებ — просыпаюсь", "ვიცვამ — одеваюсь", "სამსახურში მივდივარ — иду на работу") }),
                Lesson(5, "Часы", "შვიდ საათზე", "В котором часу", "Число перед საათზე теряет -ი.",
                    new List<TheoryBlockDto> { List("ხუთ საათზე — в пять", "შვიდ საათზე — в семь", "რვა საათზე — в восемь") }),
                Lesson(6, "Часы на слух", "თერთმეტ საათზე", "Время на слух", "Стрелка по голосу, фраза по часам.",
                    new List<TheoryBlockDto> { List("თერთმეტ საათზე — в одиннадцать", "ექვს საათზე — в шесть", "ცხრა საათზე — в девять") }),
                Lesson(7, "Нино пишет", "ყავას ვსვამ", "Первая фраза", "Что пьёшь — с -ს.",
                    new List<TheoryBlockDto> { List("ყავას ვსვამ — пью кофе", "ჩაის ვსვამ — пью чай") }),
                Lesson(8, "Когда · что · делаю", "დილით ყავას ვსვამ", "Фраза растёт", "Когда · что · делаю.",
                    new List<TheoryBlockDto> { List("დილით ყავას ვსვამ — утром пью кофе", "დილით ჩაის ვსვამ — утром пью чай", "შვიდ საათზე ვიღვიძებ — в семь просыпаюсь") }),
                Lesson(9, "День", "ვმუშაობ, ვსადილობ", "Работа и обед", "Три дела днём.",
                    new List<TheoryBlockDto> { List("ვმუშაობ — работаю", "ვსადილობ — обедаю", "სახლში ვბრუნდები — возвращаюсь домой") }),
                Lesson(10, "Вечер", "ვისვენებ, ვიძინებ", "Вечер дома", "Три дела вечером.",
                    new List<TheoryBlockDto> { List("წიგნს ვკითხულობ — читаю книгу", "ვისვენებ — отдыхаю", "ვიძინებ — засыпаю") }),
                Lesson(11, "Время и место", "რვა საათზე სამსახურში მივდივარ", "День в фразах", "Во сколько и куда.",
                    new List<TheoryBlockDto> { List("რვა საათზე სამსახურში მივდივარ — в восемь иду на работу", "დილით ვსაუზმობ — утром завтракаю", "საღამოს ფილმს ვუყურებ — вечером смотрю фильм") }),
                Lesson(12, "Пью — люблю", "მიყვარს ყავა", "Люблю и пью", "После მიყვარს слово остаётся как есть.",
                    new List<TheoryBlockDto> { List("ყავას ვსვამ — пью кофе", "მიყვარს ყავა — люблю кофе") }),
                Lesson(13, "Не люблю", "არ მიყვარს ჩაი", "Не люблю", "არ — «не».",
                    new List<TheoryBlockDto> { List("არ მიყვარს ჩაი — не люблю чай", "საღამოს მუსიკას ვუსმენ — вечером слушаю музыку") }),
                Lesson(14, "Быстрый круг", "მიყვარს ყავა", "Всё вместе", "Всё, что уже знаешь, — на скорость.",
                    new List<TheoryBlockDto> { List("შვიდ საათზე ვიღვიძებ — в семь просыпаюсь", "მიყვარს ყავა — люблю кофе") }),
                Lesson(15, "Моё утро", "შვიდ საათზე ვიღვიძებ.", "Рассказать про своё утро", "Ответить Нино на четыре вопроса.",
                    new List<TheoryBlockDto> { List("შვიდ საათზე ვიღვიძებ — в семь просыпаюсь", "დილით ყავას ვსვამ — утром пью кофе", "საღამოს ფილმს ვუყურებ — вечером смотрю фильм") }),
                Lesson(16, "Еда", "ხაჭაპურს ვჭამ", "Ем и пью", "ვჭამ — ем.",
                    new List<TheoryBlockDto> { List("წყალს ვსვამ — пью воду", "ხაჭაპურს ვჭამ — ем хачапури", "ხილს ვჭამ — ем фрукты") }),
                Lesson(17, "Ем или пью", "ვჭამ / ვსვამ", "Не перепутать", "Еду едят, напитки пьют.",
                    new List<TheoryBlockDto> { List("ხილს ვჭამ — ем фрукты", "ღვინოს ვსვამ — пью вино", "დილით წყალს ვსვამ — утром пью воду") }),
                Lesson(18, "Дома вечером", "ვახშამს ვამზადებ", "Вечер дома", "Ужин, посуда, звонок маме.",
                    new List<TheoryBlockDto> { List("ვახშამს ვამზადებ — готовлю ужин", "ჭურჭელს ვრეცხავ — мою посуду", "დედას ვურეკავ — звоню маме") }),
                Lesson(19, "Для себя", "ქართულს ვსწავლობ", "Для себя", "Гуляю, тренируюсь, учу грузинский.",
                    new List<TheoryBlockDto> { List("ვსეირნობ — гуляю", "ვვარჯიშობ — тренируюсь", "ქართულს ვსწავლობ — учу грузинский") }),
                Lesson(20, "Большой круг", "повторение", "Всё вместе", "Двадцать одно дело — на слух и в фразах.",
                    new List<TheoryBlockDto> { List("დილით ხაჭაპურს ვჭამ — утром ем хачапури", "საღამოს ვახშამს ვამზადებ — вечером готовлю ужин") }),
                Lesson(21, "Куда иду", "მაღაზიაში მივდივარ", "Куда иду", "В магазин, на море, домой.",
                    new List<TheoryBlockDto> { List("მაღაზიაში მივდივარ — иду в магазин", "ზღვაზე მივდივარ — иду на море", "ექვს საათზე სახლში ვბრუნდები — в шесть возвращаюсь домой") }),
                Lesson(22, "Выходные", "შაბათს, კვირას", "Выходные", "Суббота и воскресенье.",
                    new List<TheoryBlockDto> { List("შაბათს — в субботу", "კვირას — в воскресенье", "შაბათს ზღვაზე მივდივარ — в субботу иду на море") }),
                Lesson(23, "Как часто", "ხშირად, ზოგჯერ", "Как часто", "Каждый день, часто, иногда.",
                    new List<TheoryBlockDto> { List("ყოველ დღე — каждый день", "ხშირად — часто", "ზოგჯერ — иногда") }),
                Lesson(24, "Про Нино", "ყავას სვამს", "Она, а не я", "Про себя — ვსვამ, про Нино — სვამს.",
                    new List<TheoryBlockDto> { List("ყავას ვსვამ — я пью кофе", "ყავას სვამს — она пьёт кофе", "მივდივარ — я иду, მიდის — она идёт") }),
                Lesson(25, "Нино спрашивает", "შაბათს სად მიდიხარ?", "Вопросы по-грузински", "Понять вопрос Нино и ответить.",
                    new List<TheoryBlockDto> { List("დილით რას ჭამ? — что ешь утром?", "შაბათს სად მიდიხარ? — куда идёшь в субботу?", "რომელ საათზე ბრუნდები სახლში? — во сколько возвращаешься домой?") }),
                Lesson(26, "На скорость", "повторение", "Быстро", "Всё, что знаешь, — на скорость.",
                    new List<TheoryBlockDto> { List("ხაჭაპურს ვჭამ — ем хачапури", "ღვინოს ვსვამ — пью вино") }),
                Lesson(27, "Длинный рассказ", "повторение", "Шесть дел подряд", "Чужой день на слух и по-грузински.",
                    new List<TheoryBlockDto> { List("მაღაზიაში მიდის — она идёт в магазин", "ქართულს სწავლობს — она учит грузинский") }),
                Lesson(28, "Мой день целиком", "повторение", "Девять фраз подряд", "Рассказать весь день.",
                    new List<TheoryBlockDto> { List("საღამოს დედას ვურეკავ — вечером звоню маме", "კვირას ვისვენებ — в воскресенье отдыхаю") }),
                Lesson(29, "Генеральная репетиция", "повторение", "Всё вперемешку", "Перед финалом.",
                    new List<TheoryBlockDto> { List("ხშირად ხილს ვჭამ — часто ем фрукты", "ზოგჯერ ღვინოს ვსვამ — иногда пью вино") }),
                Lesson(30, "Мой день", "финал", "Финал", "Нино спрашивает обо всём — по-грузински и вразнобой.",
                    new List<TheoryBlockDto> { List("რა გიყვარს? — что любишь?", "საუზმეზე რას ჭამ? — что ешь на завтрак?") })
            }
        };
    }

    private static ModuleDto BuildVerbClassesModule()
    {
        return new ModuleDto
        {
            Id = "verb-classes", Title = "Классы глаголов", Emoji = "🔀",
            Description = "переходные, непереходные, косвенные, стативные",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Класс 1: переходные", "წერს, ჭამს, ხედავს", "Переходные глаголы", "Глаголы с прямым дополнением.",
                    new List<TheoryBlockDto> { Paragraph("Класс 1 — действие направлено на объект. Паттерн: ვ- = я, -ს = он."), List("წერს — пишет", "ჭამს — ест", "სვამს — пьёт", "კითხულობს — читает", "ხედავს — видит", "აკეთებს — делает"), Example("მე ვწერ წერილს", "Я пишу письмо") }),
                Lesson(2, "Класс 2: непереходные", "მუშაობს, მიდის, ტირის", "Непереходные глаголы", "Глаголы без прямого дополнения.",
                    new List<TheoryBlockDto> { Paragraph("Класс 2 — действие без объекта. Подлежащее в именительном."), List("მუშაობს — работает", "თამაშობს — играет", "მიდის — идёт", "მოდის — приходит", "ცხოვრობს — живёт", "სწავლობს — учится"), Example("ის მუშაობს", "Он работает"), Paragraph("მიდის (идёт) и მოდის (приходит) — непереходные глаголы. Их полную систему направлений и времён вы изучите в модуле «Глаголы движения».") }),
                Lesson(3, "Класс 3: косвенные", "მიყვარს, მინდა, მშია", "Косвенные глаголы", "Подлежащее в дательном — «мне любится».",
                    new List<TheoryBlockDto> { Paragraph("Класс 3 — подлежащее ЧУВСТВУЕТ, а не ДЕЛАЕТ. Стоит в дательном."), List("მიყვარს — люблю (мне любится)", "მინდა — хочу (мне хочется)", "მშია — голоден (мне голодно)", "მცივა — холодно (мне холодно)", "მტკივა — болит (мне болит)", "მესმის — понимаю (мне слышится)"), Paragraph("Приставки лица: მ- = мне, გ- = тебе, უ- = ему/ей"), Example("მე მიყვარს საქართველო", "Я люблю Грузию") }),
                Lesson(4, "Класс 4: стативные", "უზის, უწევს, სძინავს", "Стативные глаголы", "Выражают состояние, не действие.",
                    new List<TheoryBlockDto> { List("უზის — сидит", "უწევს — лежит", "უდგას — стоит", "სძინავს — спит", "აცვია — одет (на нём)"), Example("მას სავარძელში უზის", "Он сидит в кресле") }),
                Lesson(5, "Повторение", "определи класс глагола", "Повторение — классы глаголов", "Определять класс любого глагола.",
                    new List<TheoryBlockDto> { Paragraph("Класс 1 = действие на объект. Класс 2 = действие без объекта. Класс 3 = чувства/состояния (дательный). Класс 4 = позиция."), Example("ვწერ — Класс 1 (переходный)", "მუშაობს — Класс 2 (непереходный)"), Example("მიყვარს — Класс 3 (косвенный)", "უზის — Класс 4 (стативный)") }),
                Lesson(6, "Глагол иметь: ქონა и ყოლა", "მაქვს / მყავს — для вещей и для живых",
                    "Глагол иметь — ქონა и ყოლა",
                    "Различать ქონა (для вещей) и ყოლა (для людей/животных) и правильно выбирать нужный глагол.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("В грузинском «иметь» — это два разных глагола Класса 3 (инверсные, подлежащее в дательном). Для ВЕЩЕЙ — ქონა (მაქვს), для ОДУШЕВЛЁННЫХ (людей, животных) — ყოლა (მყავს). Выбор обязателен: сказать «მყავს მანქანა» (одуш. форма про машину) — ошибка."),
                        Paragraph("ქონა — иметь (о вещах, времени, деньгах, чувствах):"),
                        List(
                            "მე მაქვს — у меня есть",
                            "შენ გაქვს — у тебя есть",
                            "მას აქვს — у него/неё есть",
                            "ჩვენ გვაქვს — у нас есть",
                            "თქვენ გაქვთ — у вас есть",
                            "მათ აქვთ — у них есть"),
                        Example("მე მაქვს მანქანა", "У меня есть машина"),
                        Example("მას აქვს დრო", "У него есть время"),
                        Example("გაქვს ფული?", "У тебя есть деньги?"),
                        Paragraph("ყოლა — иметь (о людях, животных):"),
                        List(
                            "მე მყავს — у меня есть (одуш.)",
                            "შენ გყავს — у тебя есть",
                            "მას ჰყავს — у него/неё есть",
                            "ჩვენ გვყავს — у нас есть",
                            "თქვენ გყავთ — у вас есть",
                            "მათ ჰყავთ — у них есть"),
                        Example("მე მყავს ძაღლი", "У меня есть собака"),
                        Example("მათ ჰყავთ ორი შვილი", "У них двое детей"),
                        Example("გყავს და?", "У тебя есть сестра?"),
                        Paragraph("Правило выбора:"),
                        List(
                            "Вещь, предмет, абстракция — ქონა: მანქანა, წიგნი, დრო, ფული, იდეა",
                            "Человек — ყოლა: დედა, მეგობარი, შვილი, ცოლი, ქმარი",
                            "Животное — ყოლა: ძაღლი, კატა, ცხენი, თევზი"),
                        Paragraph("Частая ошибка: сказать «მყავს მანქანა» (смешение). Правильно — «მაქვს მანქანა». И наоборот: «მაქვს ძაღლი» — ошибка; правильно «მყავს ძაღლი»."),
                        Paragraph("Отрицание как у обоих: «არ მაქვს ფული» (у меня нет денег), «არ მყავს და» (у меня нет сестры).")
                    }),
                Lesson(7, "Слушай и выбери", "წერს, ჭამს, მიყვარს, უზის...",
                    "Аудио: узнай класс глагола на слух",
                    "Услышать грузинский глагол и выбрать правильный вариант — тренировка всех 4 классов на слух.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанный глагол. Все 4 класса: переходные (Кл.1), непереходные (Кл.2), косвенные (Кл.3), стативные (Кл.4). Опора на звучание помогает автоматически узнавать глаголы в речи."),
                        List(
                            "Класс 1 — წერს, ჭამს, სვამს, კითხულობს, ხედავს",
                            "Класс 2 — მუშაობს, თამაშობს, ტირის, იცინის, მიდის, მოდის",
                            "Класс 3 — მიყვარს, მინდა, მესმის",
                            "Класс 4 — უზის")
                    })
            }
        };
    }

    private static ModuleDto BuildVersionVowelsModule()
    {
        return new ModuleDto
        {
            Id = "version-vowels", Title = "Версионные гласные", Emoji = "🎯",
            Description = "-უ- для кого-то, -ი- для себя",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Объектная версия (-უ-)", "ვუწერ — пишу для него", "Объектная версия", "Действие для кого-то.",
                    new List<TheoryBlockDto> { Paragraph("Гласная -უ- внутри глагола = действие для кого-то другого."), List("ვწერ → ვუწერ (пишу → пишу ему)", "ვაშენებ → ვუშენებ (строю → строю ему)", "ვხარშავ → ვუხარშავ (варю → варю ему)"), Example("დედას ვუხარშავ სადილს", "Маме варю обед") }),
                Lesson(2, "Субъектная версия (-ი-)", "ვიშენებ — строю себе", "Субъектная версия", "Действие для себя.",
                    new List<TheoryBlockDto> { List("ვაშენებ → ვიშენებ (строю → строю себе)", "ვყიდულობ → ვიყიდი (покупаю → покупаю себе)"), Example("სახლს ვიშენებ", "Строю себе дом") }),
                Lesson(3, "Нейтральная vs версии", "ვწერ / ვუწერ / ვიწერ", "Сравнение версий", "Различать нейтральную, объектную и субъектную.",
                    new List<TheoryBlockDto> {
                        List("ვწერ — пишу (нейтрально)", "ვუწერ — пишу ему/для него", "ვიწერ — записываю себе"),
                        Paragraph("Полная морфологическая цепочка: [приставка] + [маркер лица] + [версия] + [корень] + [окончание]"),
                        List(
                            "და-ვ-უ-წერ-ე = და (приставка) + ვ (я) + უ (для него) + წერ (корень) + ე (оконч. аориста)",
                            "შე-ვ-ი-შენ-ე = შე (приставка) + ვ (я) + ი (себе) + შენ (корень) + ე (оконч. аориста)"
                        ),
                        Paragraph("Без приставки: ვ-უ-წერ (я пишу ему). С приставкой: და-ვ-უ-წერ-ე (я написал ему). Версионная гласная всегда стоит между маркером лица и корнем — это место не меняется.")
                    }),
                Lesson(4, "Версии в контексте", "частые глаголы с версиями", "Версии в контексте", "Использовать версии с частыми глаголами.",
                    new List<TheoryBlockDto> {
                        Example("ვუკეთებ საჩუქარს", "Делаю ему подарок"),
                        Example("ვიკეთებ საქმეს", "Делаю себе дело"),
                        Paragraph("С приставками — те же версии, приставка встаёт перед всей цепочкой:"),
                        List(
                            "გა-ვ-უ-კეთ-ე = я сделал ему (аорист + объектная версия -უ-)",
                            "გა-ვ-ი-კეთ-ე = я сделал себе (аорист + субъектная версия -ი-)"
                        )
                    }),
                Lesson(5, "Повторение", "версии в предложениях", "Повторение — версионные гласные", "Свободно выбирать нужную версию.",
                    new List<TheoryBlockDto> { Paragraph("Нейтральная = просто действие. -უ- = для кого-то. -ი- = для себя."), Example("ვაშენებ სახლს (строю дом)", "ვუშენებ მეგობარს სახლს (строю другу дом)") }),
                Lesson(6, "Слушай и выбери", "ვუწერ, ვიშენებ, ვხარშავ...",
                    "Аудио: версионные гласные",
                    "Услышать форму и определить версию — нейтральная, -უ- (для кого-то) или -ი- (для себя).",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанную глагольную форму. Сосредоточься на гласной между ვ- и корнем: нет гласной = нейтрально, -უ- = для него/неё, -ი- = для себя."),
                        List(
                            "Нейтральная (без версии): ვწერ, ვაშენებ, ვხარშავ, ვაკეთებ, ვყიდულობ",
                            "Объектная (-უ-): ვუწერ, ვუშენებ, ვუხარშავ, ვუკეთებ, ვუყიდი",
                            "Субъектная (-ი-): ვიწერ, ვიშენებ, ვიხარშავ, ვიკეთებ, ვიყიდი"
                        )
                    })
            }
        };
    }

    private static ModuleDto BuildPreverbsModule()
    {
        return new ModuleDto
        {
            Id = "preverbs", Title = "Приставки направления", Emoji = "➡️",
            Description = "და- შე- გა- წა- მო- — завершённость и направление",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "და- შე- გა-", "завершение, внутрь, наружу", "და- შე- გა-", "Три базовые приставки.",
                    new List<TheoryBlockDto> { List("და- — завершение/вниз: დაწერა (написал)", "შე- — внутрь: შევიდა (вошёл)", "გა- — наружу: გავიდა (вышел)"), Example("ის შევიდა სახლში", "Он вошёл в дом") }),
                Lesson(2, "ა- ჩა- წა- მო-", "вверх, вниз, от, к", "ა- ჩა- წა- მო-", "Приставки направления.",
                    new List<TheoryBlockDto> { List("ა- — вверх: ავიდა (поднялся)", "ჩა- — вниз: ჩავიდა (спустился)", "წა- — прочь: წავიდა (ушёл)", "მო- — сюда: მოვიდა (пришёл)"), Example("ის წავიდა და აღარ მობრუნდა", "Он ушёл и не вернулся") }),
                Lesson(3, "მი- გადა-", "туда, через", "მი- და გადა-", "Оставшиеся приставки.",
                    new List<TheoryBlockDto> { List("მი- — туда (от говорящего): მივიდა (пошёл туда)", "გადა- — через: გადავიდა (перешёл)"), Paragraph("Каждый глагол имеет ОДНУ приставку. Нельзя подставлять произвольно!") }),
                Lesson(4, "Глагол + его приставка", "учим парами", "Глагол с приставкой", "Запоминать глагол вместе с его приставкой.",
                    new List<TheoryBlockDto> { List("და-წერა — написал", "წა-იკითხა — прочитал", "შე-ჭამა — съел", "და-ლია — выпил", "და-ინახა — увидел", "გა-აკეთა — сделал"), Paragraph("Приставка появляется в будущем и аористе. В настоящем её нет: წერს (пишет) → და-წერს (напишет).") }),
                Lesson(5, "Повторение", "подбери приставку", "Повторение — приставки", "Подбирать правильную приставку к глаголу.",
                    new List<TheoryBlockDto> { Example("წერს → დაწერა", "пишет → написал"), Example("კითხულობს → წაიკითხა", "читает → прочитал"), Example("ჭამს → შეჭამა", "ест → съел") }),
                Lesson(6, "Слушай и выбери", "გავიდა, შევიდა, ავიდა...",
                    "Аудио: приставки на слух",
                    "Слышать приставку в начале глагола и определять направление действия.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное слово. Приставки звучат чётко — на первом слоге глагола."),
                        List(
                            "გა- / შე- — наружу / внутрь: გა-ვ-იდ-ა vs შე-ვ-იდ-ა",
                            "ა- / ჩა- — вверх / вниз: ა-ვ-იდ-ა vs ჩა-ვ-იდ-ა",
                            "წა- / მო- — прочь / сюда: წა-ვ-იდ-ა vs მო-ვ-იდ-ა",
                            "მი- / გადა- — туда / через: მი-ვ-იდ-ა vs გადა-ვ-იდ-ა",
                            "და- — завершённость: და-წერ-ა, შე-ჭამ-ა")
                    })
            }
        };
    }

    private static ModuleDto BuildImperfectModule()
    {
        return new ModuleDto
        {
            Id = "imperfect", Title = "Имперфект (прошедшее «что делал?»)", Emoji = "🔄",
            Description = "ვწერდი — я писал (регулярно/долго)",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Образование", "добавляем -დ-", "Образование имперфекта", "Образовывать имперфект добавлением -დ-.",
                    new List<TheoryBlockDto> { Paragraph("Имперфект — это прошедшее «что делал?»: действие в прошлом, которое длилось или повторялось. «Писал», «работал», «играл» — тянулось или происходило не один раз. Это термин из грамматики, к нему вернёмся, а пока думай о нём как о «что делал». Маркер формы — суффикс -დ-."), List("ვწერ → ვწერდი (пишу → писал)", "მუშაობს → მუშაობდა (работает → работал)", "თამაშობს → თამაშობდა (играет → играл)") }),
                Lesson(2, "Спряжение", "все лица", "Спряжение имперфекта", "Спрягать в имперфекте.",
                    new List<TheoryBlockDto> { List("ვწერდი — я писал", "წერდი — ты писал", "წერდა — он писал", "ვწერდით — мы писали", "წერდით — вы писали", "წერდნენ — они писали") }),
                Lesson(3, "Употребление", "регулярные действия", "Когда имперфект?", "Отличать имперфект от аориста.",
                    new List<TheoryBlockDto> { Paragraph("Имперфект = «делал регулярно/долго». Аорист = «сделал один раз»."), Example("ყოველდღე ვწერდი — каждый день писал (имперфект)", "გუშინ დავწერე — вчера написал (аорист)") }),
                Lesson(4, "В контексте", "диалоги в прошлом", "Имперфект в контексте", "Использовать имперфект в рассказах о прошлом.",
                    new List<TheoryBlockDto> { Example("ბავშვობაში ყოველდღე ვთამაშობდი", "В детстве каждый день играл"), Example("ის სკოლაში კარგად სწავლობდა", "Он в школе хорошо учился") }),
                Lesson(5, "Повторение", "имперфект vs настоящее", "Повторение — имперфект", "Свободно переключаться между временами.",
                    new List<TheoryBlockDto> { Example("ახლა ვწერ — раньше ვწერდი", "сейчас пишу — раньше писал"), Example("ახლა მუშაობს — ადრე მუშაობდა", "сейчас работает — раньше работал") }),
                Lesson(6, "Слушай и выбери", "ვწერდი, მინდოდა, ვიყავი...",
                    "Аудио: имперфект на слух",
                    "Услышать форму имперфекта и выбрать правильный вариант — все три класса: переходные, непереходные, косвенные.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанную форму. Обращай внимание на ვ- (я), окончания -ა (он/она), -ით (вы мн.) и суффикс -დ- как маркер имперфекта."),
                        List(
                            "Класс 1 (переходные): ვწერდი, წერდი, წერდა, ვკითხულობდი, ვსვამდი, ვჭამდი",
                            "Класс 2 (непереходные): ვდიოდი, მოვდიოდი, გადიოდით",
                            "Класс 3 (косвенные): მინდოდა, მიყვარდა, მჭიროდა",
                            "Глагол ყოფნა (быть): ვიყავი, იყავი, იყავით")
                    })
            }
        };
    }

    private static ModuleDto BuildAoristModule()
    {
        return new ModuleDto
        {
            Id = "aorist", Title = "Аорист (прошедшее «что сделал?»)", Emoji = "⚡",
            Description = "კაცმა დაწერა — переворот падежей!",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Аорист непереходных", "ის წავიდა, ის იტირა", "Аорист Класса 2", "Аорист без смены падежа — начинаем с лёгкого.",
                    new List<TheoryBlockDto> { Paragraph("Аорист — это прошедшее «что сделал?»: одноразовое, законченное действие в прошлом. «Написал», «купил», «ушёл» — один раз произошло и закончилось. Это термин из грамматики, мы им будем пользоваться дальше, но запомни его как «что сделал»."), Paragraph("У непереходных (Класс 2 — те, что не имеют прямого объекта: уйти, заплакать, сесть) подлежащее в аористе ОСТАЁТСЯ в именительном. Никакого переворота."), List("ის წავიდა — он ушёл", "ის იტირა — он заплакал", "ის დაჯდა — он сел"), Example("ბიჭი წავიდა სკოლაში", "Мальчик ушёл в школу") }),
                Lesson(2, "Аорист переходных — ПЕРЕВОРОТ!", "კაცმა დაწერა", "Аорист Класса 1 — эргативный!", "Подлежащее переходного в аористе → эргативный (-მა)!",
                    new List<TheoryBlockDto> { Paragraph("Это ГЛАВНОЕ правило грузинского: в аористе переходных подлежащее уходит в ЭРГАТИВНЫЙ падеж!"), List("კაცი წერს → კაცმა დაწერა (пишет → написал)", "ქალი ყიდულობს → ქალმა იყიდა (покупает → купила)"), Example("კაცი წერს წერილს", "Мужчина пишет письмо (настоящее — именительный)"), Example("კაცმა დაწერა წერილი", "Мужчина написал письмо (аорист — эргативный!)") }),
                Lesson(3, "Частые аористы", "დაწერა, წაიკითხა, შეჭამა", "Частые формы аориста", "Запомнить аорист частых глаголов.",
                    new List<TheoryBlockDto> { List("დაწერა — написал", "წაიკითხა — прочитал", "შეჭამა — съел", "გააკეთა — сделал", "იყიდა — купил", "ნახა — увидел") }),
                Lesson(4, "Неправильные аористы", "თქვა, დალია, მისცა", "Неправильные аористы", "Глаголы с другой основой в аористе.",
                    new List<TheoryBlockDto> { Paragraph("Некоторые глаголы полностью меняют основу в аористе:"), List("ამბობს → თქვა (говорит → сказал)", "სვამს → დალია (пьёт → выпил)", "ხედავს → დაინახა (видит → увидел)", "აძლევს → მისცა (даёт → дал)") }),
                Lesson(5, "Повторение", "аорист в предложениях", "Повторение — аорист", "Свободно использовать аорист.",
                    new List<TheoryBlockDto> { Example("გუშინ ქალმა იყიდა პური", "Вчера женщина купила хлеб"), Example("ბავშვმა შეჭამა ვაშლი და დალია წვენი", "Ребёнок съел яблоко и выпил сок") }),
                Lesson(6, "«Я написал» — аорист 1л. и 2л.", "დავწერე / დაწერე", "«Я написал» — аорист 1л. и 2л.", "Говорить о своих прошлых действиях",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Ты уже знаешь -ვ- из настоящего времени: ვწერ = я пишу. В аористе — та же логика. დავწერე = я написал. Один маркер, одно значение: -ვ- всегда = «я»."),
                        List(
                            "1л.ед.: (მე) დავწერე — я написал",
                            "2л.ед.: (შენ) დაწერე — ты написал",
                            "3л.ед.: (მან) დაწერა — он/она написал(а)"
                        ),
                        Paragraph("Три лица — три окончания: -ე для 1л. и 2л., -ა для 3л. В настоящем -ვ- стоит снаружи (ვ-წერ). В аористе -ვ- внутри между приставкой и корнем: და-ვ-წერ-ე."),
                        List(
                            "1л.мн.: (ჩვენ) დავწერეთ — мы написали",
                            "2л.мн.: (თქვენ) დაწერეთ — вы написали",
                            "3л.мн.: (მათ) დაწერეს — они написали"
                        ),
                        List(
                            "გავაკეთე — я сделал",
                            "დავლიე — я выпил",
                            "წავიკითხე — я прочитал",
                            "ვიყიდე — я купил"
                        ),
                        Example("— გუშინ რა გააკეთე?", "— Что ты сделал вчера?"),
                        Example("— ვიარე ბაზარში და ვიყიდე პური", "— Я сходил на рынок и купил хлеб"),
                        Paragraph("Переворот эргатива работает и в 1л./2л.! «Я написал письмо»: მე остаётся в именительном — потому что у 1л./2л. именительный = эргативный (синкретизм). Только 3-е лицо меняет форму в эргативе: ის → მან (ед.ч.) и ისინი → მათ (мн.ч.).")
                    })
            }
        };
    }

    private static ModuleDto BuildFutureTenseModule()
    {
        return new ModuleDto
        {
            Id = "future-tense", Title = "Будущее время", Emoji = "🔮",
            Description = "Те же приставки — другое время",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "«Напишу» — будущее через приставку", "და-ვ-წერ — я напишу", "«Напишу» — будущее через приставку", "Освоить формулу: приставка + настоящая основа = будущее.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Ты уже знаешь -ვ- как «я пишу». Добавь приставку — и получишь «я напишу». Один элемент меняет время."),
                        List(
                            "1л.ед.: (მე) და-ვ-წერ — я напишу",
                            "2л.ед.: (შენ) და-წერ — ты напишешь",
                            "3л.ед.: (ის) და-წერ-ს — он/она напишет"
                        ),
                        Paragraph("Сравни: ვ-წერ (сейчас пишу) vs და-ვ-წერ (напишу). Тот же -ვ-, тот же корень — только приставка впереди."),
                        List(
                            "1л.мн.: (ჩვენ) და-ვ-წერ-თ — мы напишем",
                            "2л.мн.: (თქვენ) და-წერ-თ — вы напишете",
                            "3л.мн.: (ისინი) და-წერ-ენ — они напишут"
                        )
                    }),
                Lesson(2, "Четыре глагола", "წა-ვ-კითხ-ავ, შე-ვ-ჭამ, გა-ვ-ა-კ-ეთ-ებ", "Четыре частотных глагола", "Распространить паттерн на другие глаголы.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Тот же принцип — разные приставки у разных глаголов. Приставка зависит от глагола, а не от времени."),
                        List(
                            "писать:  ვ-წერ (сейчас)  →  და-ვ-წერ (напишу)",
                            "читать:  ვ-კითხ-ულ-ობ (сейчас)  →  წა-ვ-კითხ-ავ (прочитаю)",
                            "есть:    ვ-ჭამ (сейчас)  →  შე-ვ-ჭამ (съем)",
                            "делать:  ვ-ა-კ-ეთ-ებ (сейчас)  →  გა-ვ-ა-კ-ეთ-ებ (сделаю)"
                        ),
                        Paragraph("Какая именно приставка — зависит от глагола. Это нужно запоминать. Но формула одна для всех: приставка + та же основа."),
                        Example("მე ხვალ წა-ვ-კითხ-ავ", "Я прочитаю завтра"),
                        Example("ახლა ვ-ჭამ, ხვალ შე-ვ-ჭამ", "Сейчас ем, завтра съем")
                    }),
                Lesson(3, "Сейчас или потом?", "ახლა vs ხვალ", "Настоящее и будущее в контексте", "Различать настоящее и будущее время по временно́му контексту.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Грузинский требует точности: без приставки — только сейчас. С приставкой — будущий результат. Нет серой зоны."),
                        List(
                            "ვ-წერ — я пишу (прямо сейчас)",
                            "და-ვ-წერ — я напишу (в будущем)",
                            "ვ-ჭამ — я ем (прямо сейчас)",
                            "შე-ვ-ჭამ — я съем (в будущем)"
                        ),
                        Example("— ახლა რას აკეთებ?", "— Что сейчас делаешь?"),
                        Example("— ვ-წერ წერილს.", "— Пишу письмо."),
                        Example("— ხვალ?", "— А завтра?"),
                        Example("— და-ვ-წერ.", "— Напишу.")
                    }),
                Lesson(4, "В живой речи", "планы и намерения", "Будущее время в разговоре", "Использовать будущее время в реальных фразах и диалогах.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Будущее в живом разговоре: планы, намерения, обещания."),
                        List(
                            "გი-გ-ზავნ-ი — я тебе пришлю",
                            "და-ვ-ბრუნ-დ-ები — я вернусь",
                            "ვ-ი-სწ-ავლ-ი — я выучу",
                            "გა-ვ-ა-კ-ეთ-ებ — я сделаю",
                            "და-ვ-წერ — я напишу",
                            "შე-ვ-ჭამ — я съем",
                            "წა-ვ-ი-კ-ითხ-ავ — я прочитаю",
                            "ი-სწ-ავლ-ის — он/она выучит"
                        ),
                        Paragraph("Грузинский не имеет отдельного «будущего вспомогательного глагола» (как английское will). Время кодируется морфологически — в самом глаголе."),
                        Example("მე ხვალ კინოში მი-ვ-ი-დ-ი", "Завтра пойду в кино (VoM-глагол, для справки)")
                    }),
                Lesson(5, "Слушай и выбери", "დავწერ, მოვალ, შევჭამ...",
                    "Аудио: будущее время на слух",
                    "Услышать форму будущего времени и выбрать правильный вариант.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанную форму. Главный сигнал будущего — приставка перед корнем: «და-ვ-წერ», «შე-ვ-ჭამ», «გა-ვ-ა-კ-ეთ-ებ». Без приставки — только настоящее."),
                        List(
                            "1л.ед.: -ვ- после приставки — «я»: და-ვ-წერ, შე-ვ-ჭამ, გა-ვ-ა-კ-ეთ-ებ",
                            "3л.ед.: нет -ვ- — «он/она»: და-წერ-ს, შე-ჭამ-ს, გა-ა-კ-ეთ-ებ-ს",
                            "Глаголы движения: მო-ვ-ალ (приду), მო-ვ-ა (придёт), გა-ვ-ა (уйдёт)"
                        )
                    })
            }
        };
    }

    private static ModuleDto BuildPronounDeclensionModule()
    {
        return new ModuleDto
        {
            Id = "pronoun-declension", Title = "Склонение местоимений", Emoji = "📐",
            Description = "ის → მან / მას / მისი — все падежи",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "ის во всех падежах", "ის, მან, მას, მისი", "3-е лицо ед.ч. в падежах", "Склонять «он/она» по всем падежам.",
                    new List<TheoryBlockDto> { List("ის — именительный (он/она)", "მან — эргативный (он сделал)", "მას — дательный (ему)", "მისი — родительный (его)", "მისით — творительный (им/с ним)", "მისად — обстоятельственный"), Example("მან დაწერა წერილი", "Он написал письмо") }),
                Lesson(2, "Указательные в падежах", "ეს→ამან, ეგ→მაგან", "Указательные в падежах", "Склонять ეს, ეგ, ის.",
                    new List<TheoryBlockDto> { List("ეს → ამან (эрг.), ამას (дат.), ამის (род.)", "ეგ → მაგან, მაგას, მაგის", "ის → მან, მას, მისი") }),
                Lesson(3, "1-е и 2-е лицо", "ჩემი, შენი, ჩვენი", "Я/ты/мы/вы в падежах", "Склонять личные местоимения.",
                    new List<TheoryBlockDto> { Paragraph("მე, შენ — синкретизм: именительный = эргативный (форма не меняется). Дательный — особая форма:"), List("მე → ჩემს (мне, дат.) · ჩემი (мой, род.) · ჩემით (мной, твор.)", "შენ → შენს (тебе, дат.) · შენი (твой, род.) · შენით (тобой, твор.)", "ჩვენ → ჩვენს (нам, дат.) · ჩვენი (наш, род.)", "თქვენ → თქვენს (вам, дат.) · თქვენი (ваш, род.)"), Paragraph("Дательные формы (ჩემს, შენს…) используются с постпозициями (გარეშე, შემდეგ, გარდა…) и в конструкциях Class 3 глаголов: «ჩემს მიყვარს» (мне нравится).") }),
                Lesson(4, "3-е лицо мн.ч.", "ისინი → მათ; ესენი → ამათ", "Они/Эти/Те во мн.ч.", "Склонять «они», «эти», «те» по падежам.",
                    new List<TheoryBlockDto> {
                        List("ისინი — именительный (они)", "მათ — эргативный/дательный", "მათი — родительный (их)", "მათით — творительный"),
                        List("ეს → ესენი (им.), ამათ (эрг./дат.), ამათი (род.)", "ეგ → ეგენი (им.), მაგათ (эрг./дат.), მაგათი (род.)")
                    }),
                Lesson(5, "Повторение", "местоимения в контексте", "Повторение — склонение", "Использовать правильные формы в предложениях.",
                    new List<TheoryBlockDto> { Example("მან მას მისცა წიგნი", "Он ему дал книгу"), Example("ჩემი სახლი მისზე დიდია", "Мой дом больше его (дома)") }),
                Lesson(6, "Слушай и выбери", "მე, ჩემი, ჩემს, მას, მათი...",
                    "Аудио: склонение местоимений",
                    "Услышать падежную форму местоимения на слух и выбрать правильный вариант.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанную форму. Главное — различать падежи на слух: именительный (მე/შენ/ის), родительный (ჩემი/შენი/მისი), дательный (ჩემს/შენს/მას)."),
                        List(
                            "Именительный: მე, შენ, ის, ჩვენ, თქვენ, ისინი",
                            "Родительный: ჩემი, შენი, მისი, ჩვენი, თქვენი, მათი",
                            "Дательный: ჩემს, შენს, მას",
                            "Синкретизм мн.ч.: მათ = эргативный = дательный 3 л. мн.ч.")
                    })
            }
        };
    }

    private static ModuleDto BuildConditionalsModule()
    {
        return new ModuleDto
        {
            Id = "conditionals", Title = "Условные предложения", Emoji = "❓",
            Description = "თუ მოხვალ... / რომ მეცოდინა...",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Реальное условие (თუ)", "если придёшь...", "Реальные условия", "Строить предложения «если..., то...».",
                    new List<TheoryBlockDto> { Paragraph("თუ = если (реальное, возможное условие)."), Example("თუ მოხვალ, სადილს გაგიკეთებ", "Если придёшь, приготовлю обед"), Paragraph("(მოხვალ — будущее от «приходить»; форма с нестандартной основой -ხვ- — изучим в модуле «Глаголы движения»)"), Example("თუ კარგად ისწავლი, გამოცდას ჩააბარებ", "Если хорошо выучишь, сдашь экзамен") }),
                Lesson(2, "Ещё реальные условия", "თუ + будущее", "Практика реальных условий", "Больше примеров с თუ.",
                    new List<TheoryBlockDto> { Example("თუ წვიმს, ქოლგას წავიღებ", "Если дождь, возьму зонт"), Example("თუ დრო გექნება, მოდი ჩემთან", "Если будет время, приходи ко мне") }),
                Lesson(3, "Нереальное условие (რომ)", "если бы я знал...", "Нереальные условия", "Строить условия «если бы...».",
                    new List<TheoryBlockDto> {
                        Paragraph("რომ + условное наклонение (კონდიციონალი) = нереальное условие «если бы». Условное наклонение — отдельная форма, которая образуется добавлением суффикса -ოდ- к основе и особых личных окончаний."),
                        Paragraph("Парадигма кондиционала (на примере «знать»):"),
                        List(
                            "მე — მეცოდინა (я бы знал)",
                            "შენ — გეცოდინა (ты бы знал)",
                            "მას — ეცოდინა (он бы знал)",
                            "ჩვენ — გვეცოდინა (мы бы знали)",
                            "თქვენ — გეცოდინათ (вы бы знали)",
                            "მათ — ეცოდინათ (они бы знали)"),
                        Paragraph("Во второй части предложения (главное предложение) используется та же форма кондиционала: глагол с суффиксом -ოდ- и окончаниями -ი/-ოდი/-ოდა/-ოდით/-ოდნენ."),
                        Example("რომ მეცოდინა, გეტყოდი", "Если бы я знал, я бы тебе сказал"),
                        Example("რომ ფული მქონოდა, ვიყიდდი", "Если бы были деньги, я бы купил")
                    }),
                Lesson(4, "Цель (რომ + сослагательное)", "пришёл, чтобы...", "Целевые предложения", "Выражать цель — «чтобы».",
                    new List<TheoryBlockDto> { Paragraph("რომ + сослагательное = «чтобы»."), Example("მოვედი, რომ გნახო", "Я пришёл, чтобы тебя увидеть"), Example("ფეხით მივდივარ, რომ ფული დავზოგო", "Иду пешком, чтобы сэкономить деньги") }),
                Lesson(5, "Повторение", "реальное vs нереальное", "Повторение — условия", "Различать типы условий.",
                    new List<TheoryBlockDto> { Paragraph("თუ = реальное (может случиться). რომ = нереальное (не случилось / маловероятно)."), Example("თუ — Если придёшь, поедим вместе", "რომ — Если бы пришёл, поели бы вместе") }),
                Lesson(6, "Слушай и выбери", "ვწეროდი, მეცოდინა, გეტყოდი...",
                    "Аудио: условное наклонение на слух",
                    "Слышать суффикс -ოდ- кондиционала и отличать его от имперфекта на -დ-.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанную форму. Главный сигнал кондиционала — вставной -ო- перед суффиксом -დ-: ვ-წერ-ო-დი («писал бы») vs ვ-წერ-დი («писал»)."),
                        List(
                            "Союзы: თუ (реальное), რომ (нереальное / цель)",
                            "Имперфект: ვწერდი, წერდა — суффикс -დ- без -ო-",
                            "Кондиционал: ვწეროდი, წეროდა — суффикс -ოდ- (слышишь -о-)",
                            "Class 3 кондиционал: მეცოდინა, მქონოდა, გეტყოდი",
                            "ყოფნა кондиционал: ვიყოდი — я бы был",
                            "Сослагательное цели: გნახო (-ო на конце)")
                    })
            }
        };
    }

    private static ModuleDto BuildImperativeModule()
    {
        return new ModuleDto
        {
            Id = "imperative", Title = "Повелительное наклонение", Emoji = "📢",
            Description = "დაწერე! შეჭამე! — командуй по-грузински",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "«Напиши!» — императив 2л.ед.", "დაწერე, შეჭამე, წაიკითხე", "«Напиши!» — императив Class 1", "Строить команды от Class 1 глаголов.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Ты уже знаешь «я написал» — და-ვ-წერ-ე. Убери приставку и личные суффиксы — останется და-წერ-ე. Это и есть «напиши!»"),
                        List(
                            "დაწერე — напиши! (приставка და- + корень + -ე)",
                            "შეჭამე — съешь! (приставка შე- + корень)",
                            "გააკეთე — сделай! (приставка გა- + корень)",
                            "წაიკითხე — прочитай! (приставка წა- + корень)"
                        ),
                        Paragraph("Формула: приставка (из аориста) + корень + -ე. Та же приставка, что в будущем и аористе — только без -ვ- в начале и без личных окончаний."),
                        Example("Аорист 1л.: და-ვ-წერ-ე → «я написал»", "Императив 2л.: და-წერ-ე → «напиши!»"),
                        Paragraph("В этом уроке — Class 1 глаголы с одним правилом. VoM-глаголы и Class 3 — особая история, выучим позже.")
                    }),
                Lesson(2, "«Не пиши!» — отрицательный императив", "ნუ წერ, ნუ ჭამ", "«Не пиши!» — запрет через ნუ", "Строить запреты с частицей ნუ.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Запрет в грузинском — не просто «нет» + императив. Для запрета нужна частица ნუ и другая основа глагола."),
                        List(
                            "დაწერე — напиши!",
                            "ნუ წერ — не пиши! (ნუ + основа настоящего, без приставки)",
                            "შეჭამე — съешь!",
                            "ნუ ჭამ — не ешь!",
                            "ნუ დარეკ — не звони!"
                        ),
                        Paragraph("Аорист = завершённое действие → «сделай (это)». Имперфект-основа = незавершённый процесс → «не делай [вообще]». Грузинский запрет запрещает процесс, не результат."),
                        Example("ნუ + [основа настоящего] = запрет", "ნუ წერ! — не пиши!"),
                        Paragraph("Нельзя сказать «ნუ დაწერე» — это звучит как незаконченный запрет. Всегда: ნუ + форма без приставки.")
                    }),
                Lesson(3, "«Напишите!» — вежливый / 2л.мн. императив", "დაწერეთ, დაჯექით, გაჩერეთ", "«Напишите!» — вежливый через -ეთ", "Добавлять -ეთ для вежливости и мн.числа.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("В грузинском вежливость = обращение ко многим. Добавь -ეთ к императиву — и «напиши» становится «напишите» (вежливо)."),
                        List(
                            "დაწერე → დაწერეთ — напишите / напиши (вежливо)",
                            "შეჭამე → შეჭამეთ — съешьте / пожалуйста, съешьте",
                            "დაჯექი → დაჯექით — садитесь (к группе / вежливо к одному)"
                        ),
                        Paragraph("Тот же суффикс -ეთ/-თ ты видел в настоящем: წერ-თ (вы пишете). Грузинский использует один инструмент и для «вы» в глаголе, и для вежливости. Не новое правило — расширение того, что ты знаешь."),
                        Example("Таксисту: «გაჩერეთ!» — остановитесь, пожалуйста", "Официанту: «მოიტანეთ ანგარიში» — принесите счёт"),
                        Paragraph("Запрет вежливо: ნუ + форма с -ეთ: ნუ წერეთ → не пишите. Правило ნუ сохраняется.")
                    })
            }
        };
    }

    private static ModuleDto BuildVerbsOfMovementModule()
    {
        return new ModuleDto
        {
            Id = "verbs-of-movement",
            Title = "Глаголы движения",
            Emoji = "🚶",
            Description = "მივდივარ, მოვდივარ, წავედი — куда, откуда, зачем",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Знакомство с глаголами", "идти, приходить, уходить...",
                    "Знакомство с глаголами движения",
                    "Выучить значения основных глаголов: идти, приходить, возвращаться, входить, выходить.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Все формы ниже оканчиваются на -ლა. Это масдар (начальная форма глагола) — по сути отглагольное существительное, вроде русских «уход», «приход», «вход». Сами по себе они не сказуемые: სახლში წასვლა буквально значит «уход домой», а не «я ухожу»."),
                        List(
                            "წასვლა — идти, уходить",
                            "მოსვლა — приходить",
                            "დაბრუნება — возвращаться",
                            "შესვლა — входить",
                            "გასვლა — выходить",
                            "ასვლა — подниматься",
                            "ჩასვლა — спускаться",
                            "გადასვლა — переходить"),
                        Paragraph("Поэтому масдар почти всегда стоит со словом-помощником: მინდა (хочу), უნდა (нужно), მიყვარს (люблю). В вопросах урока ты увидишь именно этот шаблон — «მინდა + ___»."),
                        Example("მინდა სახლში წასვლა", "Хочу уйти домой"),
                        Example("მინდა მაღაზიაში შესვლა", "Хочу зайти в магазин"),
                        Paragraph("Финитные формы — «я иду» (მივდივარ), «он входит» (შედის), «они вышли» (გავიდნენ) — устроены иначе: спрягаются по лицу, числу и времени и сами по себе работают как сказуемое. С ними подробно знакомимся в уроке 3.")
                    }),

                Lesson(2, "Приставки направления", "მი-, მო-, წა-, შე-, გა-...",
                    "Приставки направления",
                    "Понимать движение по приставке: внутрь / наружу / вверх / вниз / к / от / через.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("В прошлом уроке мы выучили масдары — начальные формы на -ლა (წასვლა, შესვლა, ასვლა). Это, по сути, существительные от глаголов («уход», «вход», «подъём»), и они работают только со словами-помощниками (მინდა, უნდა, მიყვარს)."),
                        Paragraph("Начиная с этого урока появятся настоящие финитные формы — те, которые сами по себе образуют сказуемое: «идёт», «вошёл», «поднимется». В них две части: приставка направления + основа глагола. Систематически разберём их в уроке 3, а пока сфокусируемся на первой части — приставке."),
                        Paragraph("Приставка — ключ к смыслу движения. Она показывает, куда и относительно кого совершается действие. Примеры ниже уже на финитных формах, не пугайся новых окончаний — главное замечать саму приставку в начале:"),
                        List(
                            "მივ- — к цели (მივ-დივარ — иду туда)",
                            "მო- — к говорящему (მო-დის — идёт сюда)",
                            "წა- — от говорящего (წა-ვიდა — ушёл)",
                            "შე- — внутрь (შე-ვიდა — вошёл)",
                            "გა- — наружу (გა-ვიდა — вышел)",
                            "ა- — вверх (ა-ვიდა — поднялся)",
                            "ჩა- — вниз (ჩა-ვიდა — спустился)",
                            "გად- — через (გად-ა-ვიდა — перешёл)"),
                        Example("ის შევიდა ოთახში", "Он вошёл в комнату"),
                        Example("ის გავიდა ოთახიდან", "Он вышел из комнаты")
                    }),

                Lesson(3, "Настоящее время", "მივდივარ, მიდიხარ, მიდის",
                    "Настоящее время",
                    "Научиться образовывать формы настоящего времени.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("В уроке 2 мы увидели финитные формы с приставками направления (მივ-დივარ, მო-დის, შე-ვიდა). Сейчас разберём их систематически — на примере одного направления მი- (к цели) и всех шести лиц настоящего времени. Та же логика дальше работает для всех других приставок."),
                        Paragraph("В финитной форме настоящего времени глагол показывает И направление (через приставку), И лицо/число (через окончание):"),
                        List(
                            "მე — მივდივარ (я иду)",
                            "შენ — მიდიხარ (ты идёшь)",
                            "ის — მიდის (он/она идёт)",
                            "ჩვენ — მივდივართ (мы идём)",
                            "თქვენ — მიდიხართ (вы идёте)",
                            "ისინი — მიდიან (они идут)"),
                        Example("მე მივდივარ სახლში", "Я иду домой")
                    }),

                Lesson(4, "Закрепление настоящего", "მიდის, მოდის, შედის, გამოდის...",
                    "Закрепление настоящего времени",
                    "Закрепить все шесть направлений в настоящем времени, распознавать направление по приставке.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Настоящее время строится по схеме: приставка направления + див/დიხ/დის + личное окончание. Пары направлений:"),
                        List(
                            "მი- ↔ მო- (к цели ↔ к говорящему): მიდის / მოდის",
                            "შე- ↔ გა- (внутрь ↔ наружу): შედის / გამოდის",
                            "ა- ↔ ჩა- (вверх ↔ вниз): ადის / ჩადის"),
                        Paragraph("Личные окончания настоящего: 1л.ед. -ვ-…-ვარ, 2л.ед. -იხარ, 3л.ед. -ის, 1л.мн. -ვართ, 2л.мн. -იხართ, 3л.мн. -იან."),
                        Example("ის ყოველდღე მიდის სამსახურში", "Он каждый день ходит на работу"),
                        Example("შენ შედიხარ ოთახში", "Ты входишь в комнату")
                    }),

                Lesson(5, "Прошедшее (аорист) движения", "მოვედი, წახვედი, მივიდა",
                    "Прошедшее (аорист) движения",
                    "Базовые формы прошедшего (аориста) для глаголов движения.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Это тот же аорист, что и в модуле «Аорист» (урок 1 «Аорист непереходных»): глаголы движения — непереходные, поэтому подлежащее остаётся в именительном, эргативный падеж не нужен."),
                        Paragraph("Прошедшее образуется приставкой направления + основой + окончанием."),
                        List(
                            "მე — მივედი / მოვედი / წავედი",
                            "შენ — მიხვედი / მოხვედი / წახვედი",
                            "ის — მივიდა / მოვიდა / წავიდა",
                            "ჩვენ — მივედით / მოვედით / წავედით"),
                        Example("მე მოვედი სახლში", "Я пришёл домой")
                    }),

                Lesson(6, "Прошедшее: спряжение", "все лица и числа",
                    "Прошедшее: спряжение",
                    "Все лица и числа в прошедшем времени, маркеры 1л./2л., маркеры времени («вчера»).",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Полная парадигма аориста движения. Ключ к 2-му лицу — маркер -ხვ- вместо -ვ-."),
                        List(
                            "მე წავედი — я ушёл",
                            "შენ წახვედი — ты ушёл (-ხვ- = маркер 2л.)",
                            "ის წავიდა — он ушёл",
                            "ჩვენ წავედით — мы ушли",
                            "თქვენ წახვედით — вы ушли (-ხვ- = маркер 2л.)",
                            "ისინი წავიდნენ — они ушли"),
                        Paragraph("Маркер -ხვ- заменяет -ვ- во всех формах 2-го лица в прошедшем: წა-ხვ-ედი, შე-ხვ-ედი, მო-ხვ-ედი и т.д.")
                    }),

                Lesson(7, "Закрепление прошедшего", "диалоги и контекст",
                    "Закрепление прошедшего",
                    "Различать настоящее и прошедшее в диалогах.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Вопросы: სად (где), საიდან (откуда), საით (куда). Маркеры: გუშინ (вчера), დღეს (сегодня)."),
                        Example("— გუშინ სად იყავი?", "— Где ты был вчера?"),
                        Example("— სკოლაში წავედი.", "— Я ходил в школу.")
                    }),

                Lesson(8, "Будущее — основы", "წავალ, მოვალ, დავბრუნდები",
                    "Будущее — основы",
                    "Отличать будущее время от настоящего; понять особую основу -ვალ у глаголов движения.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Будущее делает акцент на результате: пойду / приду / дойду."),
                        List(
                            "მივდივარ → მივალ (иду → дойду)",
                            "მოვდივარ → მოვალ (прихожу → приду)",
                            "ვბრუნდები → დავბრუნდები (возвращаюсь → вернусь)"),
                        Paragraph("⚠️ Это исключение из правила FutureTense! Обычные глаголы берут ту же основу, что в настоящем: ვ-წერ → და-ვ-წერ. Глаголы движения — нет: настоящее მიდის, но будущее მი-ვ-ალ (основа -ვალ/-ხვალ совершенно иная). Если ты уже прошёл FutureTense — это не ошибка в твоей памяти, это особая основа движения.")
                    }),

                Lesson(9, "Будущее: склонение", "все лица в будущем",
                    "Будущее: склонение",
                    "Все лица в будущем времени.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "მე — მივალ / მოვალ / წავალ",
                            "შენ — მიხვალ / მოხვალ / წახვალ",
                            "ის — მივა / მოვა / წავა",
                            "ჩვენ — მივალთ / მოვალთ / წავალთ",
                            "თქვენ — მიხვალთ / მოხვალთ / წახვალთ",
                            "ისინი — მივლენ / მოვლენ / წავლენ")
                    }),

                Lesson(10, "Итоговое закрепление", "все времена в миксе",
                    "Итоговое закрепление",
                    "Все времена, лица и направления в миксе.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Финальный прогон. Следи за маркёрами времени и приставками направления."),
                        Example("გუშინ მე წავედი სკოლაში", "Вчера я ушёл в школу"),
                        Example("ხვალ ჩვენ დავბრუნდებით", "Завтра мы вернёмся")
                    }),

                Lesson(11, "Прошедшее несовершённое", "მივდიოდი — регулярные действия",
                    "Прошедшее несовершённое",
                    "Регулярные и повторяющиеся действия в прошлом.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("მივდიოდი — я ходил (много раз). Отличаем от одноразового მივედი. Важно: 1л. и 2л. различаются наличием -ვ-: у первого лица -ვ- есть, у второго нет."),
                        List(
                            "მე — მივდიოდი (1л. — с -ვ-)",
                            "შენ — მიდიოდი (2л. — без -ვ-!)",
                            "ის — მიდიოდა (3л.)",
                            "ჩვენ — მივდიოდით (1мн. — с -ვ-)",
                            "თქვენ — მიდიოდით (2мн. — без -ვ-)",
                            "ისინი — მიდიოდნენ (3мн.)"),
                        Paragraph("Та же схема — для всех приставок направления. Суффикс -იოდ- и маркеры лица неизменны; меняется только приставка: მო- (сюда), შე- (внутрь), გა- (наружу), ა- (вверх), ჩა- (вниз)."),
                        List(
                            "მო- → მოვდიოდი (я приходил)",
                            "შე- → შედიოდა (он входил)",
                            "გამო- → გამოდიოდა (она выходила)",
                            "ა- → ადიოდნენ (они поднимались)",
                            "ჩა- → ჩადიოდა (она спускалась)"),
                        Paragraph("Схема замены: [направление]-დ-იოდ-[маркер лица]. Например: მო-დ-იოდ-ი — ты приходил, შე-დ-იოდ-ა — он входил.")
                    }),

                Lesson(12, "Слушай и выбери", "მიდის, მოდის, წავიდა, მოვა...",
                    "Аудио: узнай глагол движения на слух",
                    "Услышать грузинский глагол движения и выбрать правильный вариант — тренировка всех трёх времён (настоящее, аорист, будущее) на слух.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанный глагол. Три временных парадигмы:"),
                        List(
                            "Настоящее — მიდის, მოდის, დადის, შედის, გადის, ადის, ჩადის, გამოდის, ბრუნდება",
                            "Аорист — წავიდა, მოვიდა, შევიდა, გამოვიდა",
                            "Будущее — წავა, მოვა"),
                        Paragraph("Опора на приставки: მი-/მო- (туда/сюда), შე-/გა- (внутрь/наружу), ა-/ჩა- (вверх/вниз). В аористе слышно -ვიდ-, в будущем — -ვა.")
                    })
            }
        };
    }

    private static ModuleDto BuildCasesModule()
    {
        return new ModuleDto
        {
            Id = "cases",
            Title = "Падежи",
            Emoji = "🧩",
            Description = "სახელობითი, მოთხრობითი, მიცემითი — кто, кому, чем",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Именительный падеж", "სახელობითი — кто? что?",
                    "Именительный падеж — სახელობითი",
                    "Понимать базовую форму существительных и её роль в предложении.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Именительный падеж (სახელობითი) — это словарная форма слова. Отвечает на вопросы ვინ? (кто?) и რა? (что?). Это та форма, которую ты видишь в словаре."),
                        List(
                            "კაცი — мужчина",
                            "ქალი — женщина",
                            "ბავშვი — ребёнок",
                            "სახლი — дом",
                            "წიგნი — книга",
                            "ძაღლი — собака"),
                        Paragraph("В настоящем времени подлежащее стоит в именительном падеже:"),
                        Example("კაცი მუშაობს", "Мужчина работает"),
                        Example("ბავშვი თამაშობს", "Ребёнок играет"),
                        Example("ძაღლი ჭამს", "Собака ест")
                    }),

                Lesson(2, "Эргативный падеж", "მოთხრობითი — подлежащее в аористе",
                    "Эргативный падеж — მოთხრობითი",
                    "Знать, когда и как подлежащее получает суффикс -მა.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Эргативный падеж (მოთხრობითი) — уникальная черта грузинского. Подлежащее переходного глагола в аористе (прошедшем совершённом) получает суффикс -მა."),
                        List(
                            "კაცი → კაცმა",
                            "ქალი → ქალმა",
                            "ბავშვი → ბავშვმა",
                            "დედა → დედამ (после гласной — -მ)",
                            "მამა → მამამ"),
                        Paragraph("Сравни настоящее и аорист:"),
                        Example("კაცი წერს წერილს", "Мужчина пишет письмо (настоящее — именительный)"),
                        Example("კაცმა დაწერა წერილი", "Мужчина написал письмо (аорист — эргативный)"),
                        Example("ქალმა იყიდა პური", "Женщина купила хлеб"),
                        Paragraph("Запомни: эргативный нужен только с переходными глаголами в аористе. Если глагол непереходный (спать, идти), подлежащее остаётся в именительном."),
                        Paragraph("Эргативный падеж особенно важен в аористе (прошедшем совершённом) — там эта форма встречается постоянно. Систему аориста мы изучим позже — сейчас достаточно запомнить форму на -მ.")
                    }),

                Lesson(3, "Дательный падеж", "მიცემითი — кому? чему?",
                    "Дательный падеж — მიცემითი",
                    "Образовывать дательный падеж и использовать его для косвенного дополнения.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Дательный падеж (მიცემითი) образуется суффиксом -ს. Отвечает на вопрос ვის? (кому?). Используется для косвенного дополнения и как подлежащее некоторых глаголов (хотеть, нравиться, иметь)."),
                        List(
                            "კაცი → კაცს",
                            "ქალი → ქალს",
                            "ბავშვი → ბავშვს",
                            "დედა → დედას",
                            "მეგობარი → მეგობარს (друг → другу)"),
                        Example("მე ვაძლევ წიგნს მეგობარს", "Я даю книгу другу"),
                        Example("დედას უყვარს ბავშვი", "Мама любит ребёнка (букв. «маме нравится»)"),
                        Example("კაცს სძინავს", "Мужчина спит (букв. «мужчине спится»)"),
                        Paragraph("Глаголы с подлежащим в дательном: უყვარს (любить), სურს (хотеть), სძინავს (спать), აქვს (иметь), ეშინია (бояться).")
                    }),

                Lesson(4, "Родительный падеж", "ნათესაობითი — чей? из чего?",
                    "Родительный падеж — ნათესაობითი",
                    "Выражать принадлежность и связь между словами через суффикс -ის.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Родительный падеж (ნათესაობითი) образуется суффиксом -ის. Отвечает на вопросы ვისი? (чей?) и რისი? (из чего?). Определение ставится перед определяемым словом."),
                        List(
                            "კაცი → კაცის",
                            "ქალი → ქალის",
                            "ბავშვი → ბავშვის",
                            "დედა → დედის",
                            "საქართველო → საქართველოს (Грузия — у слов на -ო суффикс -ს)"),
                        Example("კაცის სახლი", "Дом мужчины"),
                        Example("ქალის წიგნი", "Книга женщины"),
                        Example("საქართველოს დედაქალაქი", "Столица Грузии"),
                        Example("ბავშვის სათამაშო", "Игрушка ребёнка"),
                        Paragraph("Родительный также используется после послелогов: -ის შემდეგ (после), -ის გამო (из-за), -ის გარეშე (без).")
                    }),

                Lesson(5, "Творительный падеж", "მოქმედებითი — чем? с помощью чего?",
                    "Творительный падеж — მოქმედებითი",
                    "Выражать инструмент, средство и способ действия через суффикс -ით.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Творительный падеж (მოქმედებითი) образуется суффиксом -ით. Отвечает на вопрос რით? (чем?). Указывает на инструмент, средство, способ или путь."),
                        List(
                            "კალამი → კალმით (ручка → ручкой)",
                            "მანქანა → მანქანით (машина → машиной)",
                            "თვითმფრინავი → თვითმფრინავით (самолёт → самолётом)",
                            "ფეხი → ფეხით (нога → пешком)",
                            "ხელი → ხელით (рука → руками)"),
                        Example("მე ვწერ კალმით", "Я пишу ручкой"),
                        Example("ის მოდის მანქანით", "Он едет на машине"),
                        Example("ჩვენ მივდივართ ფეხით", "Мы идём пешком"),
                        Example("ის ჭამს ხელით", "Он ест руками")
                    }),

                Lesson(6, "Обстоятельственный падеж", "ვითარებითი — как? в качестве чего?",
                    "Обстоятельственный падеж — ვითარებითი",
                    "Выражать роль, состояние и превращение через суффикс -ად.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Обстоятельственный падеж (ვითარებითი) образуется суффиксом -ად. Отвечает на вопросы როგორ? (как?) и რად? (в качестве чего?). Передаёт образ действия, роль и превращение."),
                        List(
                            "მასწავლებელი → მასწავლებლად (учитель → учителем/в качестве учителя)",
                            "ექიმი → ექიმად (врач → врачом)",
                            "საჩუქარი → საჩუქრად (подарок → в подарок)",
                            "ქართული → ქართულად (грузинский → по-грузински)",
                            "რუსული → რუსულად (русский → по-русски)"),
                        Example("ის მუშაობს ექიმად", "Он работает врачом"),
                        Example("ეს მოგცეს საჩუქრად", "Это тебе дали в подарок"),
                        Example("ლაპარაკობ ქართულად?", "Ты говоришь по-грузински?"),
                        Example("ის მუშაობს მასწავლებლად", "Он работает учителем")
                    }),

                Lesson(7, "Звательный падеж", "წოდებითი — обращение",
                    "Звательный падеж — წოდებითი",
                    "Обращаться к людям по-грузински через суффикс -ო.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Звательный падеж (წოდებითი) образуется суффиксом -ო. Используется при прямом обращении к человеку. Часто встречается в разговорной речи и восклицаниях."),
                        List(
                            "კაცი → კაცო (мужчина → эй, мужчина!)",
                            "ქალი → ქალო (женщина → эй, женщина!)",
                            "ბიჭი → ბიჭო (парень → парень!)",
                            "გოგო → გოგო (девушка — уже оканчивается на -ო)",
                            "ძმა → ძმაო (брат → брат!)",
                            "მეგობარი → მეგობარო (друг → друг!)"),
                        Example("კაცო, მოდი აქ!", "Мужик, иди сюда!"),
                        Example("მეგობარო, როგორ ხარ?", "Друг, как дела?"),
                        Example("ბიჭო, რა გინდა?", "Парень, что тебе надо?"),
                        Paragraph("Звательный — самый простой падеж: одно правило, один суффикс. Но самый эмоциональный — через него звучит живая грузинская речь.")
                    }),

                Lesson(8, "Итоговое повторение", "все 7 падежей в контексте",
                    "Итоговое повторение — падежи в контексте",
                    "Различать все 7 падежей и свободно определять их в предложениях.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Все 7 грузинских падежей в одной таблице:"),
                        List(
                            "სახელობითი (именительный) — кто/что — კაცი",
                            "მოთხრობითი (эргативный) — -მა — კაცმა",
                            "მიცემითი (дательный) — -ს — კაცს",
                            "ნათესაობითი (родительный) — -ის — კაცის",
                            "მოქმედებითი (творительный) — -ით — კაცით",
                            "ვითარებითი (обстоятельственный) — -ად — კაცად",
                            "წოდებითი (звательный) — -ო — კაცო"),
                        Paragraph("Одно слово — все 7 падежей:"),
                        Example("კაცი მუშაობს", "Мужчина работает (именительный)"),
                        Example("კაცმა იყიდა პური", "Мужчина купил хлеб (эргативный)"),
                        Example("კაცს უყვარს ჩაი", "Мужчина любит чай (дательный)"),
                        Example("კაცის სახლი დიდია", "Дом мужчины большой (родительный)"),
                        Example("კაცო, მოდი!", "Мужик, иди сюда! (звательный)")
                    }),

                Lesson(9, "Аудио: падежи", "კაცი, კაცმა, კაცს — узнай форму на слух",
                    "Аудио: узнай падежную форму на слух",
                    "Распознавать падежные формы грузинских существительных на слух.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанную падежную форму. Тренируй слуховое распознавание именительного, эргативного, дательного, родительного и обстоятельственного падежей."),
                        List(
                            "კაცი / კაცმა / კაცს — именительный / эргативный / дательный",
                            "ქალი / ქალმა / ქალის — именительный / эргативный / родительный",
                            "სახლი / სახლში / სახლიდან — дом / в доме / из дома",
                            "ბავშვი / ბავშვს — именительный / дательный",
                            "წყლად — обстоятельственный (-ад)")
                    }),

                Lesson(10, "Конструктор предложений — эргатив и датив", "კაცმა წაიკითხა წიგნი",
                    "Конструктор предложений: эргатив и датив",
                    "Собирать предложения с эргативным субъектом аориста и дательным объектом.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Два ключевых маркера падежа:"),
                        List(
                            "-მა (-მ после гласной) — эргатив: субъект переходного глагола в аористе",
                            "-ს — датив: прямой объект в настоящем времени или адресат"),
                        Paragraph("Имена собственные склоняются по тем же правилам: ნინო → ნინომ (эргатив), ნინოს (датив)."),
                        Paragraph("Аорист (прошедшее совершённое): субъект в эргативе, объект в именительном."),
                        Example("კაცმა წაიკითხა წიგნი", "Мужчина прочитал книгу"),
                        Example("გოგომ გააღო კარი", "Девушка открыла дверь"),
                        Example("კატამ დაიჭირა თაგვი", "Кот поймал мышку"),
                        Example("სტუდენტმა დაწერა სტატია", "Студент написал статью"),
                        Example("ბაბუამ უამბო შვილიშვილს ისტორია", "Дед рассказал внуку историю"),
                        Example("მასწავლებელმა შეამოწმა ნამუშევრები", "Учитель проверил работы"),
                        Example("მეგობარმა აჩუქა ყვავილები დედას", "Друг подарил цветы маме"),
                        Paragraph("Настоящее время: субъект в именительном, прямой объект в дативе (-ს)."),
                        Example("მე ვჭამ ვაშლს", "Я ем яблоко"),
                        Example("მასწავლებელი წერს წერილს", "Учитель пишет письмо"),
                        Example("დედა ამზადებს ვახშამს", "Мама готовит ужин"),
                        Example("ბომბორა ხედავს ძაღლს", "Бомбора видит собаку")
                    })
            }
        };
    }

    private static ModuleDto BuildPronounsModule()
    {
        return new ModuleDto
        {
            Id = "pronouns",
            Title = "Местоимения",
            Emoji = "👤",
            Description = "მე, შენ, ის — личные, указательные, притяжательные",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Личные местоимения", "მე, შენ, ის, ჩვენ, თქვენ, ისინი",
                    "Личные местоимения",
                    "Выучить все 6 личных местоимений.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("В грузинском 6 личных местоимений. Они часто опускаются, потому что глагольная форма уже указывает на лицо."),
                        List(
                            "მე — я",
                            "შენ — ты",
                            "ის — он / она / оно",
                            "ჩვენ — мы",
                            "თქვენ — вы",
                            "ისინი — они"),
                        Example("მე ვარ სტუდენტი", "Я — студент"),
                        Example("ის არის ექიმი", "Он/она — врач")
                    }),
                Lesson(2, "Указательные местоимения и наречия места", "ეს, ეგ, ის — это, то; აქ, იქ — здесь, там",
                    "Указательные местоимения",
                    "Различать три степени удалённости.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("В грузинском три указательных местоимения — по степени удалённости от говорящего."),
                        List(
                            "ეს — это (рядом со мной)",
                            "ეგ — то (рядом с тобой)",
                            "ის — то (далеко от обоих)",
                            "ესენი — эти (множественное число от ეს)",
                            "აქ — здесь",
                            "იქ — там",
                            "აქეთ — сюда (направление к говорящему)",
                            "იქით — туда (направление от говорящего)"),
                        Example("ეს არის ჩემი წიგნი", "Это моя книга"),
                        Example("ის სახლი დიდია", "Тот дом большой"),
                        Example("ესენი ჩემი მეგობრები არიან", "Это мои друзья"),
                        Example("მოდი აქეთ, წავიდეთ იქით", "Иди сюда, пойдём туда")
                    }),
                Lesson(3, "Притяжательные местоимения", "ჩემი, შენი, მისი — мой, твой, его",
                    "Притяжательные местоимения",
                    "Выражать принадлежность через притяжательные местоимения.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ჩემი — мой",
                            "შენი — твой",
                            "მისი — его / её",
                            "ჩვენი — наш",
                            "თქვენი — ваш",
                            "მათი — их"),
                        Example("ეს არის ჩემი სახლი", "Это мой дом"),
                        Example("შენი ძაღლი ლამაზია", "Твоя собака красивая")
                    }),
                Lesson(4, "Вопросительные местоимения", "ვინ, რა, სად, როდის, რატომ",
                    "Вопросительные местоимения",
                    "Задавать вопросы по-грузински.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ვინ — кто",
                            "რა — что",
                            "სად — где",
                            "როდის — когда",
                            "რატომ — почему",
                            "როგორ — как",
                            "რომელი — который"),
                        Example("ვინ არის ის?", "Кто он/она?"),
                        Example("სად ცხოვრობ?", "Где ты живёшь?")
                    }),
                Lesson(5, "Повторение", "все местоимения в контексте",
                    "Повторение — местоимения в контексте",
                    "Использовать все виды местоимений в предложениях.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Соберём все местоимения вместе и потренируем их в контексте."),
                        Example("ეს ჩემი წიგნია, ის შენია", "Эта книга — моя, та — твоя"),
                        Example("ვინ არის ის? — ის არის ჩემი მეგობარი", "Кто он? — Он мой друг")
                    }),
                Lesson(6, "Слушай и выбери", "მე, შენ, ის, ჩვენი, ვინ, სად...",
                    "Аудио: узнай местоимение на слух",
                    "Услышать грузинское местоимение и выбрать правильный вариант.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное местоимение. Тренируй узнавание личных, указательных, притяжательных и вопросительных местоимений на слух."),
                        List(
                            "მე / შენ / ის / ჩვენ / თქვენ / ისინი — личные",
                            "ეს / ეგ / ის — указательные",
                            "ჩემი / შენი / მისი / ჩვენი / თქვენი / მათი — притяжательные",
                            "ვინ / რა / სად / როდის / როგორ / რატომ — вопросительные")
                    })
            }
        };
    }

    private static ModuleDto BuildPresentTenseModule()
    {
        return new ModuleDto
        {
            Id = "present-tense",
            Title = "Настоящее время",
            Emoji = "⏰",
            Description = "ვარ, მაქვს, ვაკეთებ — быть, иметь, делать",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Глагол «быть»", "ვარ, ხარ, არის — я есть, ты есть...",
                    "Глагол «быть» — ყოფნა",
                    "Спрягать глагол «быть» во всех лицах.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "მე ვარ — я есть",
                            "შენ ხარ — ты есть",
                            "ის არის — он/она есть",
                            "ჩვენ ვართ — мы есть",
                            "თქვენ ხართ — вы есть",
                            "ისინი არიან — они есть"),
                        Paragraph("Отрицание: არ перед глаголом."),
                        Example("მე არ ვარ ექიმი", "Я не врач"),
                        Example("ის სტუდენტია", "Он/она студент (краткая форма)")
                    }),
                Lesson(2, "Глагол «иметь»", "მაქვს / მყავს",
                    "Глагол «иметь» — ქონა и ყოლა",
                    "Говорить о владении и наличии — для вещей и для одушевлённых отдельно.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("«Иметь» в грузинском — это два разных глагола. Для вещей (неодушевлённых) используется ქონა, для людей и животных (одушевлённых) — ყოლა. В грузинском «иметь» строится как «у меня есть»: форма зависит от лица. Почему форма именно такая — разберём подробнее в модуле «Падежи»."),
                        Paragraph("ქონა — иметь (о вещах):"),
                        List(
                            "მე მაქვს — у меня есть",
                            "შენ გაქვს — у тебя есть",
                            "მას აქვს — у него/неё есть",
                            "ჩვენ გვაქვს — у нас есть",
                            "თქვენ გაქვთ — у вас есть",
                            "მათ აქვთ — у них есть"),
                        Example("მე მაქვს მანქანა", "У меня есть машина"),
                        Example("შენ გაქვს დრო?", "У тебя есть время?"),
                        Paragraph("ყოლა — иметь (о людях, животных):"),
                        List(
                            "მე მყავს — у меня есть (одуш.)",
                            "შენ გყავს — у тебя есть",
                            "მას ჰყავს — у него/неё есть",
                            "ჩვენ გვყავს — у нас есть",
                            "თქვენ გყავთ — у вас есть",
                            "მათ ჰყავთ — у них есть"),
                        Example("მე მყავს ძაღლი", "У меня есть собака"),
                        Example("მათ ჰყავთ ორი შვილი", "У них двое детей")
                    }),
                Lesson(3, "Базовые глаголы", "есть, пить, читать, писать, делать",
                    "Базовые глаголы в настоящем",
                    "Спрягать повседневные глаголы.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Грузинский глагол в настоящем времени содержит приставку лица и окончание."),
                        List(
                            "ვჭამ — я ем / ჭამს — он ест",
                            "ვსვამ — я пью / სვამს — он пьёт",
                            "ვკითხულობ — я читаю / კითხულობს — он читает",
                            "ვწერ — я пишу / წერს — он пишет",
                            "ვაკეთებ — я делаю / აკეთებს — он делает",
                            "ვლაპარაკობ — я говорю / ლაპარაკობს — он говорит"),
                        Example("მე ვჭამ პურს", "Я ем хлеб"),
                        Example("ის კითხულობს წიგნს", "Он/она читает книгу"),
                        Paragraph("Особая группа — «инверсные» глаголы (подлежащее в дательном, «мне хочется/любится»). Встретим подробно в модуле «Классы глаголов», но две самые частые формы запомним уже сейчас:"),
                        List(
                            "მინდა — я хочу (букв. «мне хочется»)",
                            "უნდა — он/она хочет (или «надо»)",
                            "მიყვარს — я люблю (букв. «мне любится»)",
                            "უყვარს — он/она любит (букв. «ему любится»)"),
                        Example("მე მინდა ყავა", "Я хочу кофе"),
                        Example("მე მიყვარს საქართველო", "Я люблю Грузию")
                    }),
                Lesson(4, "Спряжение", "ვ- для «я», -ს для «он»",
                    "Паттерны спряжения",
                    "Распознавать лицо глагола по приставке и суффиксу.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Главное правило: ვ- в начале = «я», -ს в конце = «он/она»."),
                        List(
                            "ვაკეთებ — я делаю",
                            "აკეთებ — ты делаешь",
                            "აკეთებს — он делает",
                            "ვაკეთებთ — мы делаем",
                            "აკეთებთ — вы делаете",
                            "აკეთებენ — они делают"),
                        Example("ვმუშაობ — я работаю", "მუშაობს — он работает")
                    }),
                Lesson(5, "Повторение", "глаголы в контексте",
                    "Повторение — глаголы в контексте",
                    "Свободно использовать глаголы настоящего времени.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Финальный прогон по всем глаголам. Следи за приставками и суффиксами."),
                        Example("მე ვარ ექიმი და ვმუშაობ საავადმყოფოში", "Я врач и работаю в больнице"),
                        Example("მას უყვარს ძაღლი", "Он любит собаку")
                    }),
                Lesson(6, "Слушай и выбери", "ვარ, ვწერ, მინდა, მაქვს...",
                    "Аудио: узнай глагол на слух",
                    "Услышать грузинский глагол настоящего времени и выбрать правильный вариант.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанный глагол. Тренируй узнавание форм настоящего времени на слух — приставки ვ- и суффиксы -ს становятся автоматическими."),
                        List(
                            "ვარ / ხარ / არის / ვართ / ხართ / არიან — быть",
                            "ვწერ / წერს — писать (1л. / 3л.)",
                            "ვჭამ / ჭამს — есть (1л. / 3л.)",
                            "ვსვამ / სვამს — пить (1л. / 3л.)",
                            "ვკითხულობ / კითხულობს — читать (1л. / 3л.)",
                            "მინდა / მიყვარს / მაქვს / მყავს — инверсные",
                            "ახლა / ყოველ დღეს — наречия времени")
                    }),
                Lesson(7, "Конструктор: подлежащее → дополнение → глагол", "подл.→доп.→глагол",
                    "Конструктор предложений: порядок слов",
                    "Собирать грузинские предложения в каноническом порядке: подлежащее, потом дополнение, потом глагол в конце.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Канонический порядок грузинского предложения: подлежащее → дополнение → глагол. Глагол стоит в конце."),
                        Paragraph("Класс 1 (переходные глаголы) — объект в дательном падеже (-ს):"),
                        List(
                            "ვკითხულობ / კითხულობს / ვკითხულობთ — я/он/мы читаю/читает/читаем (класс 1)",
                            "ვწერ / წერ / წერს — я/ты/он пишу/пишешь/пишет (класс 1)",
                            "ვხედავ / ვხედავთ / ხედავენ — я/мы/они вижу/видим/видят (класс 1)",
                            "ვაკეთებ / აკეთებს — я/он делаю/делает (класс 1)",
                            "ვსვამ / სვამს — я/он пью/пьёт (класс 1)",
                            "უსმენს — он/она слушает (класс 1)",
                            "უყურებს — он/она смотрит (класс 1)",
                            "თამაშობს / თამაშობენ — он/они играют (класс 1)"),
                        Paragraph("Класс 2 (непереходные глаголы) — без дательного объекта:"),
                        List(
                            "მიდის / მივდივარ — он/я иду/идёт (класс 2)",
                            "სძინავს — он спит (класс 2/3)"),
                        Example("მე წიგნს ვკითხულობ", "Я читаю книгу (подл.→доп.→глагол)"),
                        Example("ბომბორა სახლში მიდის", "Бомбора идёт домой (подл.→место→глагол)")
                    })
            }
        };
    }

    private static ModuleDto BuildPostpositionsModule()
    {
        return new ModuleDto
        {
            Id = "postpositions",
            Title = "Послелоги",
            Emoji = "📍",
            Description = "-ში, -ზე, -თან, -დან — в, на, у, из",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Место: -ში, -ზე, -თან", "в, на, у/рядом", "Послелоги места", "Говорить где что-то находится.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Грузинский использует послелоги (после слова, не перед ним). Три основных для места:"),
                        List("-ში — в, внутри: სახლში (в доме), ქალაქში (в городе)", "-ზე — на, о: მაგიდაზე (на столе), ამაზე (об этом)", "-თან — у, рядом, при: კართან (у двери), მეგობართან (у друга)"),
                        Example("მე ვცხოვრობ თბილისში", "Я живу в Тбилиси"),
                        Example("წიგნი მაგიდაზეა", "Книга на столе")
                    }),
                Lesson(2, "Направление: -დან, -მდე, -კენ", "из, до, к", "Послелоги направления", "Говорить откуда и куда.",
                    new List<TheoryBlockDto>
                    {
                        List("-დან — из, от: სახლიდან (из дома), სკოლიდან (из школы)", "-მდე — до: საღამომდე (до вечера), სახლამდე (до дома)", "-კენ — к, в сторону: სახლისკენ (к дому)"),
                        Example("მე მოვედი სკოლიდან", "Я пришёл из школы"),
                        Example("სახლამდე ხუთი წუთია", "До дома пять минут")
                    }),
                Lesson(3, "Позиция: ქვეშ, თავზე, უკან, წინ", "под, над, за, перед", "Послелоги позиции", "Описывать расположение предметов.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Эти послелоги требуют родительный падеж (-ის):"),
                        List("ქვეშ — под: მაგიდის ქვეშ (под столом)", "თავზე — сверху: სახლის თავზე (на крыше)", "უკან — за, позади: სახლის უკან (за домом)", "წინ — перед: სახლის წინ (перед домом)"),
                        Example("კატა მაგიდის ქვეშ არის", "Кошка под столом")
                    }),
                Lesson(4, "Абстрактные: გამო, გარდა, შესახებ", "из-за, кроме, о", "Абстрактные послелоги", "Выражать причину, исключение, тему.",
                    new List<TheoryBlockDto>
                    {
                        List("-ის გამო — из-за: წვიმის გამო (из-за дождя)", "-ის გარდა — кроме: შენის გარდა (кроме тебя)", "-ის შესახებ — о: საქართველოს შესახებ (о Грузии)", "-ის მაგივრად — вместо: ჩემს მაგივრად (вместо меня)", "-ის შემდეგ — после: სადილის შემდეგ (после обеда)"),
                        Example("წვიმის გამო არ წავედი", "Из-за дождя не пошёл")
                    }),
                Lesson(5, "Повторение", "послелоги в контексте", "Повторение — послелоги", "Свободно использовать все послелоги.",
                    new List<TheoryBlockDto>
                    {
                        Example("მე ვცხოვრობ თბილისში, ვაკეში", "Я живу в Тбилиси, в Ваке"),
                        Example("სკოლიდან სახლამდე ფეხით მივდივარ", "Из школы до дома иду пешком"),
                        Example("სადილის შემდეგ წიგნს ვკითხულობ", "После обеда читаю книгу")
                    }),
                Lesson(6, "Слушай и выбери", "სახლში, სკოლაში, ბანკში...",
                    "Аудио: узнай послелог на слух",
                    "Услышать грузинское слово с послелогом и выбрать правильный вариант.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное слово. Тренируй узнавание послелогов -ში, -ზე, -თან, -დან, -მდე, -კენ через реальные слова мест."),
                        List(
                            "სახლში — в доме (-ში)", "სკოლაში — в школе (-ში)",
                            "ქალაქში — в городе (-ში)", "მაღაზიაში — в магазине (-ში)",
                            "პარკში — в парке (-ში)", "ბანკში — в банке (-ში)",
                            "მეტროში — в метро (-ში)", "სახლიდან — из дома (-დან)",
                            "თბილისში — в Тбилиси (-ში)")
                    }),
                Lesson(7, "Конструктор предложений", "-ში, -ზე, -თან",
                    "Постпозиции: собери предложение",
                    "Собрать грузинское предложение из слов, применяя постпозиции места.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("-ში = в (внутри), -ზე = на (поверхность), -თან = у/рядом"),
                        List(
                            "-ში — в, внутри: სახლში (в доме)",
                            "-ზე — на: მაგიდაზე (на столе)",
                            "-თან — у, рядом: კართან (у двери)"),
                        Paragraph("Порядок слов: Субъект → Место → Глагол")
                    })
            }
        };
    }

    private static ModuleDto BuildAdjectivesModule()
    {
        return new ModuleDto
        {
            Id = "adjectives",
            Title = "Прилагательные",
            Emoji = "🎨",
            Description = "დიდი, ლამაზი, უფრო, ყველაზე — большой, красивый, сравнения",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Основные прилагательные", "დიდი, პატარა, კარგი, ცუდი", "Базовые прилагательные", "16 самых нужных прилагательных.",
                    new List<TheoryBlockDto>
                    {
                        List("დიდი — большой", "პატარა — маленький", "კარგი — хороший", "ცუდი — плохой", "ახალი — новый", "ძველი — старый", "ლამაზი — красивый", "მახინჯი — некрасивый", "ცხელი — горячий", "ცივი — холодный", "გრძელი — длинный", "მოკლე — короткий", "სწრაფი — быстрый", "ნელი — медленный", "ძვირი — дорогой", "იაფი — дешёвый"),
                        Paragraph("Прилагательное ставится ПЕРЕД существительным: დიდი სახლი (большой дом).")
                    }),
                Lesson(2, "Цвета", "წითელი, ლურჯი, მწვანე, შავი, თეთრი", "Цвета", "Называть цвета по-грузински.",
                    new List<TheoryBlockDto>
                    {
                        List("წითელი — красный", "ლურჯი — синий", "მწვანე — зелёный", "ყვითელი — жёлтый", "შავი — чёрный", "თეთრი — белый", "ცისფერი — голубой", "ვარდისფერი — розовый", "ნარინჯისფერი — оранжевый", "რუხი — серый"),
                        Example("ცისფერი ცა", "голубое небо"),
                        Example("წითელი ღვინო", "красное вино")
                    }),
                Lesson(3, "Сравнительная степень", "უფრო + прилагательное", "Сравнительная степень", "Сравнивать предметы и людей.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Формула: უფრო + прилагательное = «более» + прилагательное. «Чем» = суффикс -ზე."),
                        List("უფრო დიდი — больше/крупнее", "უფრო ლამაზი — красивее", "უფრო სწრაფი — быстрее", "უფრო იაფი — дешевле", "უფრო პატარა — меньше"),
                        Example("თბილისი უფრო დიდია ბათუმიზე", "Тбилиси больше Батуми"),
                        Example("ეს უფრო ძვირია", "Это дороже")
                    }),
                Lesson(4, "Превосходная степень + неправильные", "ყველაზე + прилагательное", "Превосходная степень", "Говорить «самый».",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Формула: ყველაზე + прилагательное = «самый» + прилагательное."),
                        List("ყველაზე დიდი — самый большой", "ყველაზე ლამაზი — самый красивый"),
                        Paragraph("Неправильные формы:"),
                        List("კარგი → უკეთესი → საუკეთესო (хороший → лучший → наилучший)", "ცუდი → უარესი → საუარესო (плохой → худший → наихудший)", "დიდი → უდიდესი (большой → величайший — эмфатическая превосходная)"),
                        Example("ეს საუკეთესო ხაჭაპურია!", "Это лучший хачапури!")
                    }),
                Lesson(5, "Повторение", "прилагательные в контексте", "Повторение — прилагательные", "Описывать мир вокруг.",
                    new List<TheoryBlockDto>
                    {
                        Example("საქართველო ლამაზი ქვეყანაა", "Грузия — красивая страна"),
                        Example("ეს უფრო გემრიელია მაგაზე", "Это вкуснее того"),
                        Example("ყველაზე ცივი თვე იანვარია", "Самый холодный месяц — январь")
                    }),

                Lesson(6, "Аудио: прилагательные", "დიდი, ლამაზი, ცხელი — узнай на слух",
                    "Аудио: узнай прилагательное на слух",
                    "Распознавать грузинские прилагательные на слух и понимать их значение.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное прилагательное. Тренируй слуховое узнавание самых частотных грузинских прилагательных."),
                        List(
                            "Размер: დიდი (большой) / პატარა (маленький) / გრძელი (длинный) / მოკლე (короткий)",
                            "Оценка: კარგი (хороший) / ცუდი (плохой) / ლამაზი (красивый) / მახინჯი (некрасивый)",
                            "Температура: ცხელი (горячий) / ცივი (холодный)",
                            "Сила: ძლიერი (сильный) / სუსტი (слабый)",
                            "Характер: მშვიდი (спокойный)"),
                        Paragraph("Два последних задания — на словосочетания: прилагательное + существительное."),
                        Example("დიდი სახლი", "большой дом"),
                        Example("კარგი კაცი", "хороший мужчина")
                    })
            }
        };
    }

    private static ModuleDto BuildCafeModule()
    {
        return new ModuleDto
        {
            Id = "cafe",
            Title = "В кафе",
            Emoji = "☕",
            Description = "მენიუ, შეკვეთა, ანგარიში — меню, заказ, счёт",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Основные слова", "მენიუ, ყავა, ჩაი, პური, ღვინო",
                    "Кафе и ресторан — слова",
                    "Базовый набор слов для кафе и ресторана.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "მენიუ — меню",
                            "შეკვეთა — заказ",
                            "ანგარიში — счёт",
                            "მიმტანი — официант",
                            "მაგიდა — стол",
                            "ყავა — кофе",
                            "ჩაი — чай",
                            "წყალი — вода",
                            "პური — хлеб",
                            "ყველი — сыр",
                            "ღვინო — вино",
                            "ლუდი — пиво"),
                        Example("ერთი ყავა, გთხოვთ", "Один кофе, пожалуйста")
                    }),
                Lesson(2, "Заказываем еду", "მინდა, გთხოვთ, მომიტანეთ",
                    "Заказываем еду",
                    "Научиться заказывать еду и напитки.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "მინდა — я хочу",
                            "გთხოვთ — пожалуйста",
                            "მომიტანეთ — принесите мне",
                            "ანგარიში, გთხოვთ — счёт, пожалуйста",
                            "კიდევ ერთი — ещё один"),
                        Example("მინდა ხაჭაპური, გთხოვთ", "Хочу хачапури, пожалуйста"),
                        Example("ანგარიში, გთხოვთ", "Счёт, пожалуйста")
                    }),
                Lesson(3, "Описываем еду", "ცხელი, ცივი, გემრიელი, ტკბილი",
                    "Какая еда?",
                    "Описывать вкус и температуру еды.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "გემრიელი — вкусный",
                            "ცხელი — горячий",
                            "ცივი — холодный",
                            "ტკბილი — сладкий",
                            "მწარე — горький / острый",
                            "მარილიანი — солёный",
                            "ახალი — свежий"),
                        Example("ეს ძალიან გემრიელია!", "Это очень вкусно!")
                    }),
                Lesson(4, "На базаре", "რამდენი ღირს, ძვირი, იაფი",
                    "На базаре",
                    "Торговаться и спрашивать цену.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "რამდენი ღირს? — сколько стоит?",
                            "ძვირი — дорого",
                            "იაფი — дёшево",
                            "მომეცით — дайте мне",
                            "ერთი კილო — один килограмм"),
                        Example("ეს რამდენი ღირს?", "Сколько это стоит?"),
                        Example("ძალიან ძვირია!", "Очень дорого!")
                    }),
                Lesson(5, "Повторение", "диалог в кафе",
                    "Повторение — в кафе",
                    "Вести диалог в кафе от входа до оплаты.",
                    new List<TheoryBlockDto>
                    {
                        Example("— გამარჯობა! მენიუ, გთხოვთ.", "— Здравствуйте! Меню, пожалуйста."),
                        Example("— მინდა ერთი ხაჭაპური და ერთი ყავა.", "— Хочу один хачапури и один кофе."),
                        Example("— ძალიან გემრიელი იყო! ანგარიში, გთხოვთ.", "— Было очень вкусно! Счёт, пожалуйста."),
                        List(
                            "შემოდით! — Заходите! (входите в кафе)",
                            "გამოდით! — Выходите!",
                            "მიმტანი წავიდა — Официант ушёл"),
                        Paragraph("Полную систему глаголов движения разберём в модуле «Глаголы движения».")
                    }),
                Lesson(6, "Слушай и выбери", "ყავა, ჩაი, ღვინო, მენიუ...",
                    "Аудио: в кафе",
                    "Услышать грузинское слово из кафе и выбрать правильный вариант — напитки, еда и сервисные слова.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное слово. Слова из повседневных ситуаций в кафе и ресторане — их важно узнавать на слух с первого раза."),
                        List(
                            "Напитки: ყავა, ჩაი, ღვინო, წყალი",
                            "Еда: პური, ხორცი, ყველი",
                            "Приёмы пищи: სადილი, საუზმე",
                            "Сервис: მენიუ, შეკვეთა, ანგარიში, მიმტანი",
                            "Описание: გემრიელი, ცხელი")
                    }),
                Lesson(7, "Конструктор: Я хочу…", "მინდა X",
                    "Конструктор предложений: заказ в кафе",
                    "Собирать простые фразы-заказы по шаблону «მინდა X».",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Шаблон заказа: მინდა + существительное в именительном падеже (без суффикса -ს). Я хочу = მინდა (букв. «мне хочется»)."),
                        List(
                            "მინდა — я хочу",
                            "ყავა — кофе",
                            "ჩაი — чай",
                            "წყალი — вода",
                            "ხაჭაპური — хачапури",
                            "ხინკალი — хинкали"),
                        Example("მე მინდა ყავა", "Я хочу кофе"),
                        Example("ერთი ყავა, გთხოვთ", "Один кофе, пожалуйста")
                    })
            }
        };
    }

    private static ModuleDto BuildTaxiModule()
    {
        return new ModuleDto
        {
            Id = "taxi",
            Title = "Такси и город",
            Emoji = "🚕",
            Description = "ტაქსი, გაჩერება, მარცხენა, მარჯვენა",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Транспорт", "ტაქსი, ავტობუსი, მეტრო, გაჩერება",
                    "Транспорт",
                    "Слова для передвижения по городу.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ტაქსი — такси",
                            "ავტობუსი — автобус",
                            "მეტრო — метро",
                            "გაჩერება — остановка",
                            "სადგური — станция / вокзал",
                            "ბილეთი — билет"),
                        Example("მეტროს გაჩერება სად არის?", "Где остановка метро?")
                    }),
                Lesson(2, "Направления", "მარცხენა, მარჯვენა, პირდაპირ",
                    "Направления",
                    "Объяснять и понимать направления.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "მარცხენა — левый / налево",
                            "მარჯვენა — правый / направо",
                            "პირდაპირ — прямо",
                            "მოუხვიე — поверни",
                            "გააჩერე — останови",
                            "შორს — далеко",
                            "ახლოს — близко"),
                        Example("მარჯვენაზე მოუხვიე", "Поверни направо")
                    }),
                Lesson(3, "Места в городе", "ქუჩა, მოედანი, ეკლესია, აფთიაქი",
                    "Места в городе",
                    "Названия городских объектов.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ქუჩა — улица",
                            "მოედანი — площадь",
                            "ხიდი — мост",
                            "ეკლესია — церковь",
                            "მუზეუმი — музей",
                            "პარკი — парк",
                            "აფთიაქი — аптека",
                            "საავადმყოფო — больница"),
                        Example("სად არის აფთიაქი?", "Где аптека?")
                    }),
                Lesson(4, "Фразы в дороге", "წამიყვანეთ, რამდენი ღირს, გააჩერეთ",
                    "Фразы в дороге",
                    "Просить отвезти, узнавать стоимость поездки.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "წამიყვანეთ — отвезите меня",
                            "რამდენი ღირს? — сколько стоит?",
                            "გააჩერეთ აქ — остановите здесь",
                            "სად არის...? — где находится...?"),
                        Example("წამიყვანეთ აეროპორტში", "Отвезите меня в аэропорт"),
                        Example("გააჩერეთ აქ, გთხოვთ", "Остановите здесь, пожалуйста")
                    }),
                Lesson(5, "Повторение", "ориентация в городе",
                    "Повторение — город и дорога",
                    "Свободно ориентироваться в городе.",
                    new List<TheoryBlockDto>
                    {
                        Example("— ტაქსი! წამიყვანეთ თავისუფლების მოედანზე.", "— Такси! Отвезите на площадь Свободы."),
                        Example("— პირდაპირ, მერე მარჯვენაზე.", "— Прямо, потом направо."),
                        Example("— რამდენი ღირს? — ხუთი ლარი.", "— Сколько стоит? — Пять лари.")
                    }),
                Lesson(6, "Слушай и выбери", "ტაქსი, მარცხნივ, მარჯვნივ, გაჩერება...",
                    "Аудио: такси и транспорт",
                    "Услышать грузинское слово такси/транспортной тематики и выбрать правильный вариант — транспорт, направления и городские объекты.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное слово. Слова для ориентации в городе — их важно узнавать на слух, когда ты в такси или на остановке."),
                        List(
                            "Транспорт: ტაქსი, ავტობუსი, მეტრო",
                            "Остановки: გაჩერება, სადგური",
                            "Направления: მარცხნივ, მარჯვნივ, პირდაპირ",
                            "Команды: გააჩერე, ჩაჯექი",
                            "Места: აეროპორტი, ქუჩა",
                            "Расстояние: შორს, ახლოს")
                    }),

                Lesson(7, "Конструктор: «Поехали в Батуми»", "წავიდეთ ბათუმში — место назначения",
                    "Конструктор предложений: место назначения",
                    "Собирать фразы о направлении с конструкцией «წავიდეთ X-ши». Место назначения — в конце.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Место назначения — в конце предложения, после глагола. Постпозиция -ши (-ში) показывает направление. Не путай: -ზე = на (поверхность), -თან = рядом."),
                        List(
                            "წავიდეთ ბათუმში — поехали в Батуми",
                            "-ши (-ში) = в / в направлении (куда едем)",
                            "-ზე = на (другая постпозиция, не назначение)",
                            "-тан (-თან) = рядом (не направление движения)"),
                        Example("წავიდეთ ბათუმში", "Поехали в Батуми"),
                        Example("ჩვენ ტაქსით ბათუმში", "Мы на такси в Батуми")
                    })
            }
        };
    }

    private static ModuleDto BuildDoctorModule()
    {
        return new ModuleDto
        {
            Id = "doctor",
            Title = "У врача",
            Emoji = "🏥",
            Description = "ექიმი, ტკივილი, წამალი — врач, боль, лекарство",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Части тела", "თავი, ხელი, ფეხი, მუცელი",
                    "Части тела",
                    "Называть части тела по-грузински.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "თავი — голова",
                            "ხელი — рука",
                            "ფეხი — нога",
                            "მუცელი — живот",
                            "ზურგი — спина",
                            "თვალი — глаз",
                            "ყური — ухо",
                            "კბილი — зуб",
                            "გული — сердце"),
                        Example("თავი მტკივა", "У меня болит голова")
                    }),
                Lesson(2, "Симптомы", "ტკივილი, სიცხე, ხველა, გაციება",
                    "Симптомы",
                    "Описывать симптомы болезни.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ტკივილი — боль",
                            "სიცხე / ცხელება — температура / жар",
                            "ხველა — кашель",
                            "გაციება — простуда",
                            "ალერგია — аллергия",
                            "თავბრუსხვევა — головокружение",
                            "გულისრევა — тошнота"),
                        Example("მე სიცხე მაქვს", "У меня температура")
                    }),
                Lesson(3, "В аптеке", "წამალი, აბი, მალამო, რეცეპტი",
                    "В аптеке",
                    "Покупать лекарства и объяснять, что нужно.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "წამალი — лекарство",
                            "აბი / ტაბლეტი — таблетка",
                            "მალამო — мазь",
                            "ბინტი — бинт",
                            "რეცეპტი — рецепт",
                            "აფთიაქი — аптека"),
                        Example("თავის ტკივილის წამალი გაქვთ?", "Есть лекарство от головной боли?")
                    }),
                Lesson(4, "Фразы у врача", "მტკივა, ავად ვარ, დამეხმარეთ",
                    "Фразы у врача",
                    "Объяснить врачу, что болит.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "მტკივა — болит (мне)",
                            "ავად ვარ — я болен/больна",
                            "ექიმი მჭირდება — мне нужен врач",
                            "დამეხმარეთ — помогите мне",
                            "სასწრაფო — скорая помощь"),
                        Example("აქ მტკივა", "Здесь болит"),
                        Example("ექიმი მჭირდება!", "Мне нужен врач!")
                    }),
                Lesson(5, "Повторение", "диалог у врача",
                    "Повторение — у врача",
                    "Вести диалог с врачом и в аптеке.",
                    new List<TheoryBlockDto>
                    {
                        Example("— რა გტკივათ?", "— Что у вас болит?"),
                        Example("— თავი და ყელი მტკივა. სიცხე მაქვს.", "— Голова и горло болят. Температура есть."),
                        Example("— აი რეცეპტი. წამალი აფთიაქიდან აიღეთ.", "— Вот рецепт. Лекарство возьмите в аптеке.")
                    }),
                Lesson(6, "Слушай и выбери", "თავი, მტკივა, სიცხე, ავად ვარ...",
                    "Аудио: у врача",
                    "Услышать грузинское слово медицинской тематики и выбрать правильный вариант — части тела и ключевые фразы у врача.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное слово или фразу. Медицинская лексика критична: турист в грузинской клинике должен понимать врача на слух."),
                        List(
                            "Части тела: თავი, ხელი, ფეხი, მუცელი, ზურგი, ყური, თვალი, კბილი, გული",
                            "Симптомы: სიცხე, ტკივილი, მტკივა",
                            "Фразы: ავად ვარ, თავი მტკივა, მუცელი მტკივა",
                            "Паттерн боли: [часть тела] + მტკივა")
                    })
            }
        };
    }

    private static ModuleDto BuildShoppingModule()
    {
        return new ModuleDto
        {
            Id = "shopping",
            Title = "Магазин",
            Emoji = "🛒",
            Description = "ხილი, ბოსტნეული, რამდენი ღირს — фрукты, овощи, цена",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Продукты", "ხორცი, თევზი, ხილი, ბოსტნეული",
                    "Продукты",
                    "Названия основных продуктов питания.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ხორცი — мясо",
                            "თევზი — рыба",
                            "ხილი — фрукты",
                            "ბოსტნეული — овощи",
                            "რძე — молоко",
                            "კვერცხი — яйцо",
                            "კარაქი — масло",
                            "შაქარი — сахар",
                            "მარილი — соль"),
                        Example("რძე და პური მინდა", "Хочу молоко и хлеб")
                    }),
                Lesson(2, "Напитки и блюда", "ხაჭაპური, ხინკალი, წვენი",
                    "Напитки и блюда",
                    "Названия грузинских блюд и напитков.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "წვენი — сок",
                            "ლიმონათი — лимонад",
                            "ხაჭაპური — хачапури",
                            "ხინკალი — хинкали",
                            "ლობიო — лобио (фасоль)",
                            "ჩურჩხელა — чурчхела",
                            "მწვადი — шашлык"),
                        Example("ხუთი ხინკალი, გთხოვთ", "Пять хинкали, пожалуйста")
                    }),
                Lesson(3, "Числа и цены", "ერთი-ათი, ლარი, თეთრი",
                    "Числа и цены",
                    "Считать до десяти и понимать цены.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ერთი — 1", "ორი — 2", "სამი — 3", "ოთხი — 4", "ხუთი — 5",
                            "ექვსი — 6", "შვიდი — 7", "რვა — 8", "ცხრა — 9", "ათი — 10"),
                        Paragraph("Валюта: ლარი (лари), თეთრი (тетри, 1/100 лари)."),
                        Example("ეს სამი ლარი ღირს", "Это стоит три лари")
                    }),
                Lesson(4, "Фразы в магазине", "მომეცით, რამდენი ღირს, ძვირი, იაფი",
                    "Фразы в магазине",
                    "Спрашивать цену и покупать.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "მომეცით — дайте мне",
                            "რამდენი ღირს? — сколько стоит?",
                            "ძვირი — дорого",
                            "იაფი — дёшево",
                            "ერთი კილო — один килограмм"),
                        Example("მომეცით ორი კილო პომიდორი", "Дайте два кило помидоров")
                    }),
                Lesson(5, "Повторение", "на базаре",
                    "Повторение — на базаре",
                    "Свободно покупать на базаре.",
                    new List<TheoryBlockDto>
                    {
                        Example("— ეს რამდენი ღირს?", "— Сколько это стоит?"),
                        Example("— ერთი კილო ორი ლარი.", "— Один килограмм — два лари."),
                        Example("— კარგი, მომეცით სამი კილო.", "— Хорошо, дайте три кило.")
                    }),

                Lesson(6, "Аудио: шоппинг", "ხორცი, ბოსტნეული, რა ღირს — узнай на слух",
                    "Аудио: узнай слово в магазине на слух",
                    "Распознавать грузинские слова из магазина и рынка на слух.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное слово. Тренируй слуховое узнавание самых частотных слов грузинского рынка."),
                        List(
                            "Продукты: ხორცი (мясо) / თევზი (рыба) / ხილი (фрукты) / ბოსტნეული (овощи)",
                            "Молочное: რძე (молоко) / კვერცხი (яйцо) / კარაქი (масло)",
                            "Специи и хлеб: შაქარი (сахар) / მარილი (соль) / პური (хлеб)",
                            "Напитки: ყავა (кофе) / ჩაი (чай)",
                            "Цены: რა ღირს (сколько стоит?) / იაფი (дёшево) / ძვირია (дорого)"),
                        Example("რა ღირს ეს?", "Сколько это стоит?"),
                        Example("ძვირია!", "Это дорого!")
                    }),

                Lesson(7, "Конструктор: «Сколько стоит?»", "რა ღირს ეს ჩაი — вопрос о цене",
                    "Конструктор предложений: вопрос о цене «რა ღირს»",
                    "Собирать вопросительные предложения о цене с конструкцией «რა ღირს».",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Вопрос о цене: «რა ღირს X?» — «Сколько стоит X?». Глагол ღირს (стоит) стоит сразу после вопросительного слова «რა»."),
                        List(
                            "რა ღირს? — сколько стоит?",
                            "ეს — это / этот (демонстратив)",
                            "ჩაი — чай (именительный, без -ს)",
                            "პური — хлеб",
                            "ლარი — лари (грузинская валюта)",
                            "ვყიდულობ — покупаю (Класс 1, 1-е лицо ед.ч.)"),
                        Example("რა ღირს ეს ჩაი?", "Сколько стоит этот чай?"),
                        Example("ვყიდულობ პურს", "Покупаю хлеб")
                    })
            }
        };
    }

    private static ModuleDto BuildIntroModule()
    {
        // «Знакомство» — история в шести актах. Все уроки собираются из
        // src/Trale/miniapp-src/src/intro/story.json скриптом tools/intro_story.py — правьте story.json.
        return new ModuleDto
        {
            Id = "intro",
            Title = "Знакомство",
            Emoji = "🤝",
            Description = "გამარჯობა, მე მქვია, საიდან ხარ",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Привет и пока", "გამარჯობა, ნახვამდის",
                    "Привет и пока",
                    "Здороваться и прощаться во дворе.",
                    new List<TheoryBlockDto>
                    {
                        List("გამარჯობა — здравствуй", "ნახვამდის — до свидания"),
                        Paragraph("Игра «Прогулка»: идёшь по улице, навстречу знакомые — поздоровайся и попрощайся.")
                    }),
                Lesson(2, "Утро и вечер", "დილა მშვიდობისა, საღამო მშვიდობისა",
                    "Утро и вечер",
                    "Здороваться по времени суток.",
                    new List<TheoryBlockDto>
                    {
                        List("დილა მშვიდობისა — доброе утро", "საღამო მშვიდობისა — добрый вечер"),
                        Example("დილა მშვიდობისა", "Доброе утро (დილა — утро, მშვიდობისა — мирного)"),
                        Example("საღამო მშვიდობისა", "Добрый вечер (საღამო — вечер, მშვიდობისა — мирного)"),
                        Paragraph("დილა — утро, საღამო — вечер. Вторая половина მშვიდობისა одна и та же. А გამარჯობა годится в любое время суток."),
                        Paragraph("Игра «Прогулка»: идёшь по улице, навстречу знакомые — поздоровайся и попрощайся.")
                    }),
                Lesson(3, "Как дела?", "როგორ ხარ?, კარგად, მადლობა",
                    "Как дела?",
                    "Спросить, как дела, и ответить.",
                    new List<TheoryBlockDto>
                    {
                        List("როგორ ხარ? — как дела?", "კარგად, მადლობა — хорошо, спасибо"),
                        Example("როგორ ხარ?", "Как дела? (როგორ — как, ხარ — ты есть)"),
                        Example("კარგად, მადლობა", "Хорошо, спасибо (კარგად — хорошо, მადლობა — спасибо)"),
                        Paragraph("Игра «Пекарня»: зашёл за шоти — поздоровайся, поговори о делах, попрощайся.")
                    }),
                Lesson(4, "А у тебя?", "კარგად, შენ?",
                    "А у тебя?",
                    "Ответить и спросить в ответ.",
                    new List<TheoryBlockDto>
                    {
                        List("კარგად, შენ? — хорошо, а ты?"),
                        Example("კარგად, შენ?", "Хорошо, а ты? (კარგად — хорошо, შენ — ты)"),
                        Paragraph("შენ — «ты». კარგად, შენ? — «хорошо, а ты?»: так вежливо ответить и сразу спросить в ответ."),
                        Paragraph("Игра «Пинг-понг»: разговор — розыгрыш; верни вопрос «а ты?», и мяч летит обратно.")
                    }),
                Lesson(5, "Спасибо и извините", "მადლობა, ბოდიში, კი",
                    "Спасибо и извините",
                    "Быть вежливым в тесном дворе.",
                    new List<TheoryBlockDto>
                    {
                        List("მადლობა — спасибо", "ბოდიში — извините", "კი — да", "არა — нет"),
                        Paragraph("Игра «Маршрутка»: спасибо за сдачу, извините на повороте, да или нет — твоя ли остановка.")
                    }),
                Lesson(6, "Прогулка по Батуми", "გაგიმარჯოს",
                    "Прогулка по Батуми",
                    "Повторить первый акт.",
                    new List<TheoryBlockDto>
                    {
                        List("გაგიმარჯოს — здравствуй и ты (ответ)"),
                        Paragraph("Игра «Прогулка»: идёшь по улице, навстречу знакомые — поздоровайся и попрощайся.")
                    }),
                Lesson(7, "Меня зовут", "მე მქვია, მე მქვია კარლოსი",
                    "Меня зовут",
                    "Назвать своё имя.",
                    new List<TheoryBlockDto>
                    {
                        List("მე მქვია — меня зовут…", "მე მქვია კარლოსი — меня зовут Карлос"),
                        Example("მე მქვია", "Меня зовут… (მე — я, მქვია — меня зовут)"),
                        Paragraph("Игра «Вечеринка на крыше»: гость представился — дай ему бейдж с его именем.")
                    }),
                Lesson(8, "Твоё имя по-грузински", "повторение",
                    "Твоё имя по-грузински",
                    "Записать своё имя и понять, откуда берётся ი.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Иностранное имя на согласную грузины договаривают гласной ი: Карлос → კარლოსი. Имя на гласную остаётся как есть: ნინო."),
                        List("ნინო — Нино", "ანა — Ана", "გიორგი — Гиорги", "კარლოსი — Карлос", "ლუკა — Лука", "მარიამი — Мариам", "თამარი — Тамари", "დავითი — Давити"),
                        Paragraph("Игра «Наклейки»: прилепи нужное окончание к слову — на бирку чемодана, открытку или бейдж."),
                        List("მე მქვია — меня зовут…", "მე მქვია კარლოსი — меня зовут Карлос", "გაგიმარჯოს — здравствуй и ты (ответ)", "არა — нет", "კი — да", "ბოდიში — извините", "მადლობა — спасибо", "კარგად, შენ? — хорошо, а ты?")
                    }),
                Lesson(9, "А тебя?", "რა გქვია?, გამარჯობა! მე მქვია ნინო. შენ?",
                    "А тебя?",
                    "Спросить имя.",
                    new List<TheoryBlockDto>
                    {
                        List("რა გქვია? — как тебя зовут?", "გამარჯობა! მე მქვია ნინო. შენ? — Привет! Меня зовут Нино. А тебя?"),
                        Example("რა გქვია?", "Как тебя зовут? (რა — что, გქვია — тебя зовут)"),
                        Paragraph("Игра «Ресепшн»: гости гестхауса представляются — найди бронь и выдай ключ.")
                    }),
                Lesson(10, "Приятно познакомиться", "სასიამოვნოა",
                    "Приятно познакомиться",
                    "Познакомиться по всем правилам.",
                    new List<TheoryBlockDto>
                    {
                        List("სასიამოვნოა — приятно познакомиться"),
                        Paragraph("Игра «Вечеринка на крыше»: гость представился — дай ему бейдж с его именем.")
                    }),
                Lesson(11, "Кто это?", "ვინ არის ეს?, ეს ჩემი მეგობარია",
                    "Кто это?",
                    "Спросить, кто это, и представить друга.",
                    new List<TheoryBlockDto>
                    {
                        List("ვინ არის ეს? — кто это?", "ეს ჩემი მეგობარია — это мой друг"),
                        Example("ვინ არის ეს?", "Кто это? (ვინ — кто, არის — есть, ეს — это)"),
                        Example("ეს ჩემი მეგობარია", "Это мой друг (ეს — это, ჩემი — мой, მეგობარია — друг (есть))"),
                        Paragraph("Игра «Вечеринка на крыше»: гость представился — дай ему бейдж с его именем.")
                    }),
                Lesson(12, "Знакомство в чате", "повторение",
                    "Знакомство в чате",
                    "Повторить второй акт.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Переписка с соседкой Нино: выбирай реплики, чтобы разговор был тёплым. Игра «Ресепшн»: гости гестхауса представляются — найди бронь и выдай ключ."),
                        List("მე მქვია — меня зовут…", "მე მქვია კარლოსი — меня зовут Карлос", "რა გქვია? — как тебя зовут?", "გამარჯობა! მე მქვია ნინო. შენ? — Привет! Меня зовут Нино. А тебя?", "სასიამოვნოა — приятно познакомиться", "ვინ არის ეს? — кто это?", "ეს ჩემი მეგობარია — это мой друг", "გაგიმარჯოს — здравствуй и ты (ответ)")
                    }),
                Lesson(13, "Откуда ты?", "საიდან ხარ?, მე ვარ საქართველოდან, მე ვარ ესპანეთიდან",
                    "Откуда ты?",
                    "Спросить, откуда человек, и понять ответ.",
                    new List<TheoryBlockDto>
                    {
                        List("საიდან ხარ? — откуда ты?", "მე ვარ საქართველოდან — я из Грузии", "მე ვარ ესპანეთიდან — я из Испании"),
                        Example("საიდან ხარ?", "Откуда ты? (საიდან — откуда, ხარ — ты есть)"),
                        Example("მე ვარ საქართველოდან", "Я из Грузии (მე — я, ვარ — есть, საქართველოდან — из Грузии)"),
                        Example("მე ვარ ესპანეთიდან", "Я из Испании (მე — я, ვარ — есть, ესპანეთიდან — из Испании)"),
                        Paragraph("Игра «Ресепшн»: гости гестхауса представляются — найди бронь и выдай ключ.")
                    }),
                Lesson(14, "Из Испании, из Франции", "საფრანგეთიდან",
                    "Из Испании, из Франции",
                    "Сказать «из» любой страны.",
                    new List<TheoryBlockDto>
                    {
                        List("საფრანგეთიდან — из Франции"),
                        Paragraph("-დან — «из». Прилипает к концу слова, слово остаётся целым: ესპანეთი → ესპანეთიდან, საქართველო → საქართველოდან."),
                        List("საქართველო → საქართველოდან — из Грузии", "ესპანეთი → ესპანეთიდან — из Испании", "საფრანგეთი → საფრანგეთიდან — из Франции"),
                        Paragraph("Игра «Наклейки»: прилепи нужное окончание к слову — на бирку чемодана, открытку или бейдж.")
                    }),
                Lesson(15, "Смена на ресепшене", "повторение",
                    "Смена на ресепшене",
                    "Самому спросить имя и страну.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Игра «Ресепшн»: гости гестхауса представляются — найди бронь и выдай ключ."),
                        List("საიდან ხარ? — откуда ты?", "მე ვარ საქართველოდან — я из Грузии", "მე ვარ ესპანეთიდან — я из Испании", "საფრანგეთიდან — из Франции", "ეს ჩემი მეგობარია — это мой друг", "ვინ არის ეს? — кто это?", "სასიამოვნოა — приятно познакомиться", "გამარჯობა! მე მქვია ნინო. შენ? — Привет! Меня зовут Нино. А тебя?")
                    }),
                Lesson(16, "Кто откуда", "повторение",
                    "Кто откуда",
                    "Понять на слух, кто откуда.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Игра «Посылки в подъезде»: соседи рассказывают о себе — раздай каждому его коробку."),
                        List("საიდან ხარ? — откуда ты?", "მე ვარ საქართველოდან — я из Грузии", "მე ვარ ესპანეთიდან — я из Испании", "საფრანგეთიდან — из Франции", "ეს ჩემი მეგობარია — это мой друг", "ვინ არის ეს? — кто это?", "სასიამოვნოა — приятно познакомиться", "გამარჯობა! მე მქვია ნინო. შენ? — Привет! Меня зовут Нино. А тебя?")
                    }),
                Lesson(17, "Соседка Нино", "სასიამოვნოა! საქართველო მოგწონს?",
                    "Соседка Нино",
                    "Повторить третий акт.",
                    new List<TheoryBlockDto>
                    {
                        List("სასიამოვნოა! საქართველო მოგწონს? — Приятно! Тебе нравится Грузия?"),
                        Paragraph("Переписка с соседкой Нино: выбирай реплики, чтобы разговор был тёплым.")
                    }),
                Lesson(18, "Я живу в Тбилиси", "მე ვცხოვრობ თბილისში, ვცხოვრობ ბათუმში",
                    "Я живу в Тбилиси",
                    "Сказать, где живёшь.",
                    new List<TheoryBlockDto>
                    {
                        List("მე ვცხოვრობ თბილისში — я живу в Тбилиси", "ვცხოვრობ ბათუმში — живу в Батуми"),
                        Example("მე ვცხოვრობ თბილისში", "Я живу в Тбилиси (მე — я, ვცხოვრობ — живу, თბილისში — в Тбилиси)"),
                        Example("ვცხოვრობ ბათუმში", "Живу в Батуми (ვცხოვრობ — живу, ბათუმში — в Батуми)"),
                        Paragraph("-ში — «в». Если слово кончается на ი, она уходит: ბათუმი → ბათუმში, თბილისი → თბილისში."),
                        List("თბილისი → თბილისში — в Тбилиси", "ბათუმი → ბათუმში — в Батуми", "ქუთაისი → ქუთაისში — в Кутаиси"),
                        Paragraph("Игра «Наклейки»: прилепи нужное окончание к слову — на бирку чемодана, открытку или бейдж.")
                    }),
                Lesson(19, "Таксист спрашивает", "ქუთაისში",
                    "Таксист спрашивает",
                    "Поговорить с таксистом о себе.",
                    new List<TheoryBlockDto>
                    {
                        List("ქუთაისში — в Кутаиси"),
                        Paragraph("Игра «Такси»: таксист расспрашивает по дороге — отвечай, и он сбросит цену.")
                    }),
                Lesson(20, "Студент, врач, учитель", "მე ვარ სტუდენტი, ექიმი, ის არის მასწავლებელი",
                    "Студент, врач, учитель",
                    "Сказать, кто ты, и понять, кем работают другие.",
                    new List<TheoryBlockDto>
                    {
                        List("მე ვარ სტუდენტი — я студент", "ექიმი — врач", "ის არის მასწავლებელი — он/она учитель"),
                        Example("მე ვარ სტუდენტი", "Я студент (მე — я, ვარ — есть, სტუდენტი — студент)"),
                        Example("ის არის მასწავლებელი", "Он/она учитель (ის — он/она, არის — есть, მასწავლებელი — учитель)"),
                        List("სტუდენტი — студент", "ექიმი — врач", "მასწავლებელი — учитель"),
                        Paragraph("Игра «Вечеринка на крыше»: гость представился — дай ему бейдж с его именем.")
                    }),
                Lesson(21, "Кем ты работаешь?", "შენ რა პროფესია გაქვს?",
                    "Кем ты работаешь?",
                    "Спросить про работу и понять, кто кем работает.",
                    new List<TheoryBlockDto>
                    {
                        List("შენ რა პროფესია გაქვს? — какая у тебя профессия?"),
                        Example("შენ რა პროფესია გაქვს?", "Какая у тебя профессия? (შენ — ты, რა — какая, პროფესია — профессия, გაქვს — у тебя есть)"),
                        List("სტუდენტი — студент", "ექიმი — врач", "მასწავლებელი — учитель"),
                        Paragraph("Игра «Посылки в подъезде»: соседи рассказывают о себе — раздай каждому его коробку.")
                    }),
                Lesson(22, "Я работаю", "ვმუშაობ",
                    "Я работаю",
                    "Рассказать о работе.",
                    new List<TheoryBlockDto>
                    {
                        List("ვმუშაობ — я работаю"),
                        Paragraph("Игра «Такси»: таксист расспрашивает по дороге — отвечай, и он сбросит цену.")
                    }),
                Lesson(23, "Нино пишет снова", "საქართველო ძალიან ლამაზია",
                    "Нино пишет снова",
                    "Разговор о городе и работе.",
                    new List<TheoryBlockDto>
                    {
                        List("საქართველო ძალიან ლამაზია — Грузия очень красивая"),
                        Example("საქართველო ძალიან ლამაზია", "Грузия очень красивая (საქართველო — Грузия, ძალიან — очень, ლამაზია — красивая)"),
                        Paragraph("Переписка с соседкой Нино: выбирай реплики, чтобы разговор был тёплым.")
                    }),
                Lesson(24, "Большая смена", "повторение",
                    "Большая смена",
                    "Повторить четвёртый акт.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Игра «Ресепшн»: гости гестхауса представляются — найди бронь и выдай ключ. Игра «Наклейки»: прилепи нужное окончание к слову — на бирку чемодана, открытку или бейдж."),
                        List("მე ვცხოვრობ თბილისში — я живу в Тбилиси", "ვცხოვრობ ბათუმში — живу в Батуми", "ქუთაისში — в Кутаиси", "მე ვარ სტუდენტი — я студент", "ექიმი — врач", "ის არის მასწავლებელი — он/она учитель", "შენ რა პროფესია გაქვს? — какая у тебя профессия?", "ვმუშაობ — я работаю")
                    }),
                Lesson(25, "Мама — это დედა", "დედა, მამა, ოჯახი",
                    "Мама — это დედა",
                    "Мама и папа по-грузински.",
                    new List<TheoryBlockDto>
                    {
                        List("დედა — мама", "მამა — папа", "ოჯახი — семья"),
                        Paragraph("Семейный альбом Нино: разложи фотографии по местам на семейном древе.")
                    }),
                Lesson(26, "Брат и сестра", "ძმა, და",
                    "Брат и сестра",
                    "Брат и сестра, и ловушка «და».",
                    new List<TheoryBlockDto>
                    {
                        List("ძმა — брат", "და — сестра"),
                        Paragraph("და — это и «сестра», и «и». Какое из двух, понятно по месту: между словами — «и», после «одна» — сестра."),
                        Paragraph("Семейный альбом Нино: разложи фотографии по местам на семейном древе.")
                    }),
                Lesson(27, "У меня есть брат", "მე მყავს ერთი ძმა და ერთი და, მე მყავს და, მე მყავს ძაღლი",
                    "У меня есть брат",
                    "Сказать, кто у тебя есть.",
                    new List<TheoryBlockDto>
                    {
                        List("მე მყავს ერთი ძმა და ერთი და — у меня есть один брат и одна сестра", "მე მყავს და — у меня есть сестра", "მე მყავს ძაღლი — у меня есть собака"),
                        Example("მე მყავს ერთი ძმა და ერთი და", "У меня есть один брат и одна сестра (მე — я, მყავს — у меня есть (о людях), ერთი — один, ძმა — брат, და — и, ერთი — одна, და — сестра)"),
                        Paragraph("В грузинском «у меня есть» — два разных глагола. მყავს — о людях и животных (от ყოლა), მაქვს — о вещах (от ქონა)."),
                        Paragraph("მყავს — о живых: დედა (мама), მამა (папа), ძმა (брат), და (сестра), ქმარი (муж), ცოლი (жена), ვაჟი (сын), ქალიშვილი (дочь), მეგობარი (друг), ძაღლი (собака), კატა (кошка), ბავშვი (ребёнок)"),
                        Paragraph("Игра «Фото и чемодан»: живых — на семейное фото (მყავს), вещи — в чемодан (მაქვს).")
                    }),
                Lesson(28, "У меня есть машина", "მე მაქვს მანქანა",
                    "У меня есть машина",
                    "Отличить «есть» для людей и для вещей.",
                    new List<TheoryBlockDto>
                    {
                        List("მე მაქვს მანქანა — у меня есть машина"),
                        Example("მე მაქვს მანქანა", "У меня есть машина (მე — я, მაქვს — у меня есть (о вещах), მანქანა — машина)"),
                        Paragraph("მაქვს — о вещах: მანქანა (машина), წიგნი (книга), სახლი (дом), ხაჭაპური (хачапури), ფული (деньги), ყავა (кофе), ჩაი (чай)"),
                        Paragraph("Игра «Фото и чемодан»: живых — на семейное фото (მყავს), вещи — в чемодан (მაქვს).")
                    }),
                Lesson(29, "Муж и жена, сын и дочь", "ქმარი, ცოლი, ვაჟი",
                    "Муж и жена, сын и дочь",
                    "Вся семья целиком.",
                    new List<TheoryBlockDto>
                    {
                        List("ქმარი — муж", "ცოლი — жена", "ვაჟი — сын", "ქალიშვილი — дочь"),
                        Paragraph("Семейный альбом Нино: разложи фотографии по местам на семейном древе.")
                    }),
                Lesson(30, "Семейный альбом", "повторение",
                    "Семейный альбом",
                    "Повторить пятый акт.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Семейный альбом Нино: разложи фотографии по местам на семейном древе. Игра «Фото и чемодан»: живых — на семейное фото (მყავს), вещи — в чемодан (მაქვს)."),
                        List("დედა — мама", "მამა — папа", "ოჯახი — семья", "ძმა — брат", "და — сестра", "მე მყავს ერთი ძმა და ერთი და — у меня есть один брат и одна сестра", "მე მყავს და — у меня есть сестра", "მე მყავს ძაღლი — у меня есть собака")
                    }),
                Lesson(31, "Мне нравится Грузия", "მიყვარს საქართველო, არ ვიცი",
                    "Мне нравится Грузия",
                    "Сказать, что тебе нравится.",
                    new List<TheoryBlockDto>
                    {
                        List("მიყვარს საქართველო — я люблю Грузию", "არ ვიცი — не знаю"),
                        Example("მიყვარს საქართველო", "Я люблю Грузию (მიყვარს — я люблю, საქართველო — Грузия)"),
                        Paragraph("Переписка с соседкой Нино: выбирай реплики, чтобы разговор был тёплым.")
                    }),
                Lesson(32, "Расскажи о себе", "повторение",
                    "Расскажи о себе",
                    "Собрать рассказ о себе.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Интервью для студенческой газеты: расскажи о себе — имя, откуда, где живёшь, кем работаешь, что любишь."),
                        List("მიყვარს საქართველო — я люблю Грузию", "არ ვიცი — не знаю", "ქალიშვილი — дочь", "ვაჟი — сын", "ცოლი — жена", "ქმარი — муж", "მე მაქვს მანქანა — у меня есть машина", "მე მყავს ძაღლი — у меня есть собака")
                    }),
                Lesson(33, "Супра", "გაუმარჯოს!, გაუმარჯოს საქართველოს!",
                    "Супра",
                    "Вечер у соседей: с каждым гостем свой разговор.",
                    new List<TheoryBlockDto>
                    {
                        List("გაუმარჯოს! — за здоровье! (тост)", "გაუმარჯოს საქართველოს! — да здравствует Грузия!"),
                        Paragraph("Супра у соседей: с каждым гостем свой разговор, а между ними — тосты, подними бокал.")
                    })
            }
        };
    }

    private static ModuleDto BuildEmergencyModule()
    {
        return new ModuleDto
        {
            Id = "emergency",
            Title = "SOS",
            Emoji = "🆘",
            Description = "დახმარება, პოლიცია, დავიკარგე — помощь, полиция, я потерялся",
            Lessons = new List<LessonDto>
            {
                Lesson(1, "Ключевые слова", "დახმარება, პოლიცია, საავადმყოფო",
                    "Ключевые слова",
                    "Самые важные слова для экстренных ситуаций.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "დახმარება — помощь",
                            "პოლიცია — полиция",
                            "საავადმყოფო — больница",
                            "ხანძარი — пожар",
                            "საშიშროება — опасность",
                            "ქურდი — вор",
                            "ავარია — авария",
                            "სასწრაფო — скорая"),
                        Example("დამეხმარეთ!", "Помогите!")
                    }),
                Lesson(2, "Потерял / нашёл", "დაკარგული, პასპორტი, საფულე, ტელეფონი",
                    "Потерял / нашёл",
                    "Сообщить о потере вещей.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "დაკარგული — потерянный",
                            "პასპორტი — паспорт",
                            "ტელეფონი — телефон",
                            "საფულე — кошелёк",
                            "ჩანთა — сумка",
                            "გასაღები — ключ"),
                        Example("საფულე დავკარგე", "Я потерял кошелёк"),
                        Example("ტელეფონი მომპარეს", "У меня украли телефон")
                    }),
                Lesson(3, "Просьба о помощи", "დამეხმარეთ, გამოიძახეთ, დავიკარგე",
                    "Просьба о помощи",
                    "Позвать на помощь и объяснить проблему.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "დამეხმარეთ — помогите мне",
                            "გამოიძახეთ პოლიცია — вызовите полицию",
                            "დავიკარგე — я потерялся",
                            "არ მესმის — я не понимаю"),
                        Example("დამეხმარეთ, დავიკარგე!", "Помогите, я потерялся!"),
                        Example("გამოიძახეთ სასწრაფო!", "Вызовите скорую!")
                    }),
                Lesson(4, "Важные фразы", "არ ვლაპარაკობ ქართულად, საელჩო",
                    "Важные фразы",
                    "Объяснить языковой барьер и найти помощь.",
                    new List<TheoryBlockDto>
                    {
                        List(
                            "ქართულად არ ვლაპარაკობ — я не говорю по-грузински",
                            "რუსულად ლაპარაკობთ? — вы говорите по-русски?",
                            "ინგლისურად ლაპარაკობთ? — вы говорите по-английски?",
                            "საელჩო — посольство",
                            "სად არის საელჩო? — где посольство?"),
                        Example("ბოდიში, ქართულად არ ვლაპარაკობ", "Извините, я не говорю по-грузински")
                    }),
                Lesson(5, "Повторение", "экстренные ситуации",
                    "Повторение — экстренные ситуации",
                    "Уверенно действовать в экстренной ситуации.",
                    new List<TheoryBlockDto>
                    {
                        Example("— დამეხმარეთ! საფულე მომპარეს!", "— Помогите! У меня украли кошелёк!"),
                        Example("— გამოიძახეთ პოლიცია, გთხოვთ.", "— Вызовите полицию, пожалуйста."),
                        Example("— ქართულად არ ვლაპარაკობ. რუსულად ლაპარაკობთ?", "— Я не говорю по-грузински. Вы говорите по-русски?")
                    }),
                Lesson(6, "Аудио: экстренные ситуации", "Слушай и выбирай",
                    "Аудио: экстренные ситуации",
                    "Узнавать экстренные слова на слух.",
                    new List<TheoryBlockDto>
                    {
                        Paragraph("Нажми ▶ и выбери услышанное слово или фразу. В реальной ситуации счёт идёт на секунды — эти слова нужно узнавать мгновенно."),
                        List(
                            "Службы: დახმარება, პოლიცია, საავადმყოფო, სასწრაფო",
                            "Опасность: ხანძარი, საშიშროება, ქურდი, ავარია",
                            "Фразы: დამეხმარეთ, დავიკარგე, გამოიძახეთ, არ მესმის",
                            "Документы: საფულე, პასპორტი, საელჩო")
                    })
            }
        };
    }

    private static ModuleDto BuildMyVocabularyModule()
    {
        return new ModuleDto
        {
            Id = "my-vocabulary",
            Title = "Мой словарь",
            Emoji = "📘",
            Description = "Слова из твоих переводов в боте — прогоняй их через квиз",
            Lessons = new List<LessonDto>()
        };
    }

    private static LessonDto Lesson(
        int id,
        string title,
        string shortText,
        string theoryTitle,
        string goal,
        List<TheoryBlockDto> blocks) => new()
    {
        Id = id,
        Title = title,
        Short = shortText,
        Theory = new LessonTheoryDto
        {
            Title = theoryTitle,
            Goal = goal,
            Blocks = blocks
        }
    };

    private static TheoryBlockDto Paragraph(string text) => new() { Type = "paragraph", Text = text };

    private static TheoryBlockDto List(params string[] items) => new()
    {
        Type = "list",
        Items = items.ToList()
    };

    private static TheoryBlockDto Example(string ge, string ru) => new()
    {
        Type = "example",
        Ge = ge,
        Ru = ru
    };

    /// <summary>
    /// Theory block of type "letters" — the Profile screen's "My Alphabet" widget
    /// scans these to decide which letters a lesson teaches. Resolves each symbol
    /// through the shared 33-letter catalog so name/translit/example stay in sync
    /// with the legacy alphabet module.
    /// </summary>
    private static TheoryBlockDto Letters(params string[] symbols) => new()
    {
        Type = "letters",
        Letters = symbols.Select(s =>
            AlphabetLetterCatalog.TryGetValue(s, out var dto)
                ? dto
                : throw new InvalidOperationException($"Unknown Georgian letter symbol: '{s}'"))
            .ToList()
    };

    private static readonly List<AlphabetLetterDto> AllAlphabetLetters = BuildAllAlphabetLetters();

    private static readonly Dictionary<string, AlphabetLetterDto> AlphabetLetterCatalog =
        AllAlphabetLetters.ToDictionary(l => l.Letter, l => l);

    private static List<AlphabetLetterDto> BuildAllAlphabetLetters()
    {
        // All 33 letters, each with name/translit/example.
        return new List<AlphabetLetterDto>
        {
            new("ა", "ან", "а", "არა", "нет"),
            new("ბ", "ბან", "б", "ბავშვი", "ребёнок"),
            new("გ", "გან", "г", "მეგობარი", "друг"),
            new("დ", "დონ", "д", "და", "и"),
            new("ე", "ენ", "э", "ეს", "это"),
            new("ვ", "ვინ", "в", "ვინ", "кто"),
            new("ზ", "ზენ", "з", "ლამაზი", "красивый"),
            new("თ", "თან", "т с выдохом", "ერთი", "один"),
            new("ი", "ინ", "и", "ის", "он, она"),
            new("კ", "კან", "к коротко", "კარგი", "хороший"),
            new("ლ", "ლას", "л", "სახლი", "дом"),
            new("მ", "მან", "м", "მამა", "папа"),
            new("ნ", "ნარ", "н", "მინდა", "хочу"),
            new("ო", "ონ", "о", "ორი", "два"),
            new("პ", "პარ", "п коротко", "პური", "хлеб"),
            new("ჟ", "ჟან", "ж", "ჟურნალი", "журнал"),
            new("რ", "რაე", "р", "რა", "что"),
            new("ს", "სან", "с", "სად", "где"),
            new("ტ", "ტარ", "т коротко", "მეტრო", "метро"),
            new("უ", "უნ", "у", "ხუთი", "пять"),
            new("ფ", "ფარ", "п с выдохом", "ფული", "деньги"),
            new("ქ", "ქან", "к с выдохом", "ქალი", "женщина"),
            new("ღ", "ღან", "г горлом", "ღვინო", "вино"),
            new("ყ", "ყარ", "к горлом", "ყავა", "кофе"),
            new("შ", "შინ", "ш", "შენ", "ты"),
            new("ჩ", "ჩინ", "ч с выдохом", "ჩაი", "чай"),
            new("ც", "ცან", "ц с выдохом", "კაცი", "мужчина"),
            new("ძ", "ძილ", "дз", "ძმა", "брат"),
            new("წ", "წილ", "ц коротко", "წიგნი", "книга"),
            new("ჭ", "ჭარ", "ч коротко", "ჭიქა", "стакан"),
            new("ხ", "ხან", "х", "ახალი", "новый"),
            new("ჯ", "ჯან", "дж", "ოჯახი", "семья"),
            new("ჰ", "ჰაე", "лёгкое х", "ჰო", "ага, да")
        };
    }

    private static Dictionary<int, List<AlphabetLetterDto>> BuildAlphabetLessonLetters()
    {
        // Chunk all 33 letters into groups: 5 per lesson, last lesson gets the remainder (3).
        var all = AllAlphabetLetters;
        var result = new Dictionary<int, List<AlphabetLetterDto>>();
        var lessonId = 1;
        const int perLesson = 5;
        for (var i = 0; i < all.Count; i += perLesson)
        {
            var chunk = all.Skip(i).Take(perLesson).ToList();
            result[lessonId++] = chunk;
        }
        return result;
    }

    private static List<StarterWordDto> BuildStarterVocabulary()
    {
        return new List<StarterWordDto>
        {
            new("გამარჯობა", "здравствуй / привет", "გამარჯობა, როგორ ხარ?", "/audio/vocabulary/gamarjoba.m4a"),
            new("მადლობა", "спасибо", "დიდი მადლობა!", "/audio/vocabulary/madloba.m4a"),
            new("კარგი", "хороший", "კარგი დღე!", "/audio/vocabulary/kargi.m4a"),
            new("ლამაზი", "красивый", "ლამაზი ყვავილი", "/audio/vocabulary/lamazi.m4a"),
            new("წყალი", "вода", "მინდა წყალი", "/audio/vocabulary/tsqali.m4a"),
            new("პური", "хлеб", "პური და ყველი", "/audio/vocabulary/puri.m4a"),
            new("ყავა", "кофе", "ერთი ყავა, გთხოვთ", "/audio/vocabulary/qava.m4a"),
            new("ჩაი", "чай", "ცხელი ჩაი", "/audio/vocabulary/chai.m4a"),
            new("სახლი", "дом", "ჩემი სახლი", "/audio/vocabulary/sakhli.m4a"),
            new("ქალი", "женщина", "ეს ქალი", "/audio/vocabulary/kali.m4a"),
            new("კაცი", "мужчина", "კარგი კაცი", "/audio/vocabulary/katsi.m4a"),
            new("ბავშვი", "ребёнок", "პატარა ბავშვი", "/audio/vocabulary/bavshvi.m4a"),
            new("დედა", "мама", "ჩემი დედა", "/audio/vocabulary/deda.m4a"),
            new("მამა", "папа", "ჩემი მამა", "/audio/vocabulary/mama.m4a"),
            new("ძაღლი", "собака", "კარგი ძაღლი", "/audio/vocabulary/dzaghli.m4a"),
            new("კატა", "кошка", "პატარა კატა", "/audio/vocabulary/kata.m4a"),
            new("ცა", "небо", "ლამაზი ცა", "/audio/vocabulary/tsa.m4a"),
            new("მზე", "солнце", "ცხელი მზე", "/audio/vocabulary/mze.m4a"),
            new("მთვარე", "луна", "სავსე მთვარე", "/audio/vocabulary/mtvare.m4a"),
            new("წიგნი", "книга", "კარგი წიგნი", "/audio/vocabulary/tsigni.m4a")
        };
    }
}

public interface ITraleMiniAppContentProvider : IMiniAppContentProvider
{
    CatalogDto GetCatalog();
    List<AlphabetQuizQuestionDto> GetAlphabetLessonQuestions(int lessonId);
}

public class CatalogDto
{
    public List<ModuleDto> Modules { get; set; } = new();
}

public class ModuleDto
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Emoji { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<LessonDto> Lessons { get; set; } = new();
}

public class LessonDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Short { get; set; } = string.Empty;
    public LessonTheoryDto Theory { get; set; } = new();
}

public class LessonTheoryDto
{
    public string Title { get; set; } = string.Empty;
    public string Goal { get; set; } = string.Empty;
    public List<TheoryBlockDto> Blocks { get; set; } = new();
}

public class TheoryBlockDto
{
    public string Type { get; set; } = string.Empty;
    public string Text { get; set; }
    public List<string> Items { get; set; }
    public string Ge { get; set; }
    public string Ru { get; set; }
    public List<AlphabetLetterDto> Letters { get; set; }
}

public class AlphabetLetterDto
{
    public string Letter { get; set; }
    public string Name { get; set; }
    public string Translit { get; set; }
    public string ExampleGe { get; set; }
    public string ExampleRu { get; set; }

    public AlphabetLetterDto() { }

    public AlphabetLetterDto(string letter, string name, string translit, string exampleGe, string exampleRu)
    {
        Letter = letter;
        Name = name;
        Translit = translit;
        ExampleGe = exampleGe;
        ExampleRu = exampleRu;
    }
}

public class AlphabetQuizQuestionDto
{
    public string Id { get; set; } = string.Empty;
    public string Question { get; set; } = string.Empty;
    public List<string> Options { get; set; } = new();
    public int AnswerIndex { get; set; }
    public string Explanation { get; set; } = string.Empty;
    /// <summary>"choice" (default) or "type" (user types answer on Georgian keyboard).</summary>
    public string QuestionType { get; set; } = "choice";
}

// StarterWordDto is now in Application.Common.Interfaces.MiniApp
