using Application.MiniApp;
using Telegram.Bot.Types;
using Telegram.Bot.Types.ReplyMarkups;

namespace Infrastructure.Telegram.CommonComponents;

/// <summary>
/// What a brand-new person hears from Bombora before the mini-app is opened: the one message after
/// /start and the one reminder a day later. Both carry a single button that opens the mini-app,
/// where a newcomer lands on the first step (level choice → the one-letter welcome lesson).
/// The promise is exactly what that lesson gives: one letter — how it looks, sounds and is called.
/// </summary>
public static class FirstStepMessage
{
    public const string ButtonLabel = "🚀 Узнать первую букву";
    public const string VerbsButtonLabel = "🚀 Открыть «Глаголы»";

    public const string TrialLine = "Первые 30 дней — всё бесплатно.";
    public const string ReferralTrialLine = "Тебе бонус за приглашение: 60 дней бесплатно вместо 30 🎁";

    public const string Promise =
        "Одна минута — и ты напишешь первую грузинскую букву и прочитаешь первое слово.";

    /// <summary>The link led to the «Глаголы» section: the button opens it, so the letter is not promised.</summary>
    public const string VerbsPromise = "По кнопке ниже — раздел «Глаголы».";

    /// <summary>The mini-app is switched off in this environment: there is no button to promise anything about.</summary>
    public const string NoMiniAppPromise = "Напиши мне любое слово или фразу — переведу и добавлю в твой словарь.";

    public const string ReminderText =
        "Это Бомбора 🐶 Первая грузинская буква всё ещё ждёт тебя — это одна минута. Заглянешь?";

    /// <summary>
    /// The person came from a page of the site (a verb, a grammar topic): the message says where the learning
    /// happens and that the button opens what the page was about — not the first letter.
    /// </summary>
    public static string LandingPromise(SeoLanding landing, string? verbName) =>
        "Учёба идёт в мини-аппе. " + landing.Kind switch
        {
            SeoLandingKind.Verb => $"По кнопке ниже — глагол «{verbName}»: его формы и короткие игры на них.",
            SeoLandingKind.Verbs => "По кнопке ниже — раздел «Глаголы»: формы по лицам и временам в коротких играх.",
            SeoLandingKind.Module => $"По кнопке ниже — тема «{landing.ModuleTitle}»: короткие уроки с упражнениями.",
            _ => "По кнопке ниже — курс: грамматика по темам, короткими уроками."
        };

    public static string LandingButtonLabel(SeoLanding landing, string? verbName) => landing.Kind switch
    {
        SeoLandingKind.Verb => $"Открыть глагол «{verbName}»",
        SeoLandingKind.Verbs => "Открыть «Глаголы»",
        SeoLandingKind.Module => $"Открыть «{landing.ModuleTitle}»",
        _ => "Открыть курс"
    };

    /// <summary>For someone who is already here and came again from a page of the site.</summary>
    public static string WelcomeBackLandingText(string userName, SeoLanding landing, string? verbName) =>
        $"გამარჯობა снова, {userName}! {LandingPromise(landing, verbName)["Учёба идёт в мини-аппе. ".Length..]}";

    /// <summary>The first message to a newcomer from a page of the site. No emoji: the text carries it.</summary>
    public static string LandingWelcomeText(string userName, bool referralBonus, SeoLanding landing, string? verbName) =>
        $"""
         გამარჯობა, {userName}! Это «гамарджоба» — «привет» по-грузински.

         Я Бомбора, помогу тебе с грузинским. {LandingPromise(landing, verbName)}

         {(referralBonus ? ReferralTrialLine : TrialLine)}
         """;

    /// <summary>One button under a message to a visitor from the site.</summary>
    public static InlineKeyboardMarkup LandingKeyboard(string miniAppUrl, SeoLanding landing, string? verbName) =>
        new(new[]
        {
            new[] { InlineKeyboardButton.WithWebApp(LandingButtonLabel(landing, verbName), new WebAppInfo { Url = miniAppUrl }) }
        });

    public static string WelcomeText(string userName, bool referralBonus, bool verbsSection = false, bool miniApp = true)
    {
        var promise = !miniApp ? NoMiniAppPromise : verbsSection ? VerbsPromise : Promise;
        return $"""
                გამარჯობა, {userName}! 👋 Это «гамарджоба» — «привет» по-грузински.

                Я Бомбора 🐶, помогу тебе с грузинским. {promise}

                {(referralBonus ? ReferralTrialLine : TrialLine)}
                """;
    }

    /// <summary>The single button under the first message and the reminder.</summary>
    public static InlineKeyboardMarkup Keyboard(string miniAppUrl, bool verbsSection = false) =>
        new(new[]
        {
            new[]
            {
                InlineKeyboardButton.WithWebApp(
                    verbsSection ? VerbsButtonLabel : ButtonLabel,
                    new WebAppInfo { Url = miniAppUrl })
            }
        });
}
