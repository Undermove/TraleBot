using Application.Gifts;
using Application.MiniApp;
using Application.MiniApp.Commands;
using Application.Verbs;
using Application.Quizzes.Commands.CreateSharedQuiz;
using Application.Users.Commands.CreateUser;
using Domain.Entities;
using Infrastructure.Telegram.BotCommands.Quiz;
using Infrastructure.Telegram.CommonComponents;
using Infrastructure.Telegram.Models;
using MediatR;
using Microsoft.Extensions.Logging;
using Telegram.Bot;
using Telegram.Bot.Types;
using Telegram.Bot.Types.ReplyMarkups;

namespace Infrastructure.Telegram.BotCommands;

public class StartCommand(
    ITelegramBotClient client,
    IMediator mediator,
    BotConfiguration botConfig,
    RecordReferralLinkService referralRecorder,
    RecordAcquisitionSourceService acquisitionRecorder,
    VerbQueries verbs,
    ILoggerFactory loggerFactory) : IBotCommand
{
    private const string ReferralPrefix = "ref_";

    /// <summary>
    /// <c>t.me/&lt;bot&gt;?start=verbs</c> or <c>…?start=verbs_&lt;tag&gt;</c>: the button under the answer opens
    /// the mini-app on the «Глаголы» section, and the tag travels with it (<c>src=…</c>) so the visit is
    /// recorded for people who already use the app too (see <c>VerbSectionVisit</c>).
    /// </summary>
    public const string VerbsSectionPayload = "verbs";

    public static bool IsVerbsSectionPayload(string? payload) =>
        payload != null
        && (payload.Equals(VerbsSectionPayload, StringComparison.OrdinalIgnoreCase)
            || payload.StartsWith(VerbsSectionPayload + "_", StringComparison.OrdinalIgnoreCase))
        && RecordAcquisitionSourceService.Sanitize(payload) != null;
    private readonly ILogger _logger = loggerFactory.CreateLogger<StartCommand>();

    public Task<bool> IsApplicable(TelegramRequest request, CancellationToken ct)
    {
        var commandPayload = request.Text;
        // /app is an alias for /start that gets surfaced as its own slash-command
        // entry on the bot's preview screen. Older users who don't notice the
        // bottom menu button get a clearer named entry point.
        return Task.FromResult(
            commandPayload.Contains(CommandNames.Start) ||
            commandPayload.Contains("/app"));
    }

    public async Task Execute(TelegramRequest request, CancellationToken token)
    {
        // New = registered by this very /start. Someone who had blocked the bot and came back is
        // reactivated by CreateUser but is not new: the first-step promise is not for them.
        var isNewUser = false;
        var user = request.User;
        if (request.User is not { IsActive: true })
        {
            var userCreatedResultType = await mediator.Send(new CreateUser {TelegramId = request.UserTelegramId}, token);
            user = userCreatedResultType switch
            {
                CreateUserResult.UserCreated created => created.User,
                CreateUserResult.UserExists exists => exists.User,
                _ => throw new ArgumentOutOfRangeException()
            };
            isNewUser = userCreatedResultType is CreateUserResult.UserCreated;
        }

        var commandWithArgs = request.Text.Split(' ');
        var referralRecorded = false;
        string? verbsSectionTag = null;
        // t.me/<bot>?start=gift_<code>: someone was given Pro (promo «Подари грузинский») — the button opens the gift.
        string? giftCode = null;
        // The link is from a page of the site (seo_…): the button opens what the page was about. See SeoLanding.
        SeoLanding? landing = null;
        string? landingVerb = null;
        if (ContainsArguments(commandWithArgs))
        {
            var arg = commandWithArgs[1];
            if (IsVerbsSectionPayload(arg))
            {
                verbsSectionTag = RecordAcquisitionSourceService.Sanitize(arg);
            }

            giftCode = GiftService.CodeFromLink(arg);
            if (giftCode != null)
            {
                // The source is the gift as such, not its code: first touch only, as for any tag.
                await acquisitionRecorder.ExecuteAsync(user!.Id, GiftSource, token);
            }
            else if (arg.StartsWith(ReferralPrefix, StringComparison.OrdinalIgnoreCase))
            {
                if (long.TryParse(arg.AsSpan(ReferralPrefix.Length), out var referrerTelegramId))
                {
                    var refResult = await referralRecorder.ExecuteAsync(user!.Id, referrerTelegramId, token);
                    // Promise the 60 days only when they were really given.
                    referralRecorded = refResult == RecordReferralLinkResult.Recorded;
                    _logger.LogInformation(
                        "Referral attempt from /start: user {User} referrer-tg {Referrer} → {Result}",
                        user.Id, referrerTelegramId, refResult);
                }
            }
            else if (Guid.TryParse(arg, out var shareableQuizId))
            {
                var result = await mediator.Send(new CreateQuizFromShareableCommand
                {
                    UserId = request.User?.Id ?? user!.Id,
                    ShareableQuizId = shareableQuizId
                }, token);

                await (result switch
                {
                    CreateQuizFromShareableResult.SharedQuizCreated created => SendFirstQuestion(request, token, created),
                    CreateQuizFromShareableResult.NotEnoughQuestionsForSharedQuiz _ => Task.CompletedTask,
                    _ => throw new ArgumentOutOfRangeException(nameof(result))
                });

                return;
            }
            else
            {
                // Any other payload is an acquisition source tag from a deep-link,
                // e.g. t.me/trale_bot?start=site. First-touch only — the service
                // ignores it if malformed or the user already has a source. Falls
                // through to the normal welcome flow below.
                var srcResult = await acquisitionRecorder.ExecuteAsync(user!.Id, arg, token);
                _logger.LogInformation(
                    "Acquisition source from /start: user {User} tag {Tag} → {Result}",
                    user.Id, arg, srcResult);

                landing = SeoLandings.Resolve(arg);
                if (landing is { Kind: SeoLandingKind.Verb })
                {
                    landingVerb = await verbs.GetTranslationAsync(landing.VerbId!, token);
                    // The page's verb is not in the mini-app: the section, not a card that would not open.
                    if (landingVerb == null) landing = landing.AsVerbsSection();
                }
            }
        }

        var miniAppQuery = verbsSectionTag != null ? $"?screen=verbs&src={verbsSectionTag}" : landing?.Query ?? "";
        var miniAppUrl = botConfig.MiniAppEnabled && !string.IsNullOrEmpty(botConfig.HostAddress)
            ? $"{botConfig.NormalizedHost()}/{miniAppQuery}"
            : null;

        if (giftCode != null && miniAppUrl != null)
        {
            var giftUrl = $"{botConfig.NormalizedHost()}/?screen=gift-open&code={giftCode}";
            await client.SendTextMessageAsync(
                request.UserTelegramId,
                GiftText(request.UserName, isNewUser),
                replyMarkup: new InlineKeyboardMarkup(InlineKeyboardButton.WithWebApp("Открыть подарок", new WebAppInfo { Url = giftUrl })),
                cancellationToken: token);
            return;
        }

        if (landing != null && miniAppUrl != null)
        {
            // One message, one button — to the verb or the topic the person came for. A newcomer also hears who
            // Bombora is and about the free days; someone who is already here — just where the button leads.
            await client.SendTextMessageAsync(
                request.UserTelegramId,
                isNewUser
                    ? FirstStepMessage.LandingWelcomeText(request.UserName, referralRecorded, landing, landingVerb)
                    : FirstStepMessage.WelcomeBackLandingText(request.UserName, landing, landingVerb),
                replyMarkup: FirstStepMessage.LandingKeyboard(miniAppUrl, landing, landingVerb),
                cancellationToken: token);
            return;
        }

        // /app is the focused launchpad: a single WebApp button, no chat-menu
        // fallback. /start keeps both buttons for returning users — the chat menu
        // is a useful secondary path for them. A newcomer gets one button only (below).
        var isAppLauncher = request.Text.Contains("/app", StringComparison.OrdinalIgnoreCase);

        var rows = new List<InlineKeyboardButton[]>();
        if (miniAppUrl != null)
        {
            rows.Add(new[]
            {
                InlineKeyboardButton.WithWebApp(
                    "🚀 Открыть приложение",
                    new WebAppInfo { Url = miniAppUrl })
            });
        }
        if (!isAppLauncher)
        {
            rows.Add(new[]
            {
                InlineKeyboardButton.WithCallbackData($"{CommandNames.MenuIcon} Меню в чате", CommandNames.Menu)
            });
        }
        var keyboard = new InlineKeyboardMarkup(rows);

        if (isNewUser)
        {
            // One short message from Bombora with one button: nothing else competes with opening
            // the mini-app. The chat menu and word translation stay available (/menu, any text).
            await client.SendTextMessageAsync(
                request.UserTelegramId,
                FirstStepMessage.WelcomeText(
                    request.UserName, referralRecorded, verbsSectionTag != null, miniApp: miniAppUrl != null),
                replyMarkup: miniAppUrl != null
                    ? FirstStepMessage.Keyboard(miniAppUrl, verbsSectionTag != null)
                    : keyboard,
                cancellationToken: token);
        }
        else
        {
            var isGeorgianMiniApp = miniAppUrl != null && user?.Settings?.CurrentLanguage == Language.Georgian;
            if (isGeorgianMiniApp)
            {
                var georgianRows = new List<InlineKeyboardButton[]>
                {
                    new[]
                    {
                        InlineKeyboardButton.WithWebApp(
                            "🚀 Открыть приложение",
                            new WebAppInfo { Url = miniAppUrl! })
                    }
                };
                if (!isAppLauncher)
                {
                    georgianRows.Add(new[]
                    {
                        InlineKeyboardButton.WithCallbackData($"{CommandNames.MenuIcon} Меню в чате", CommandNames.Menu)
                    });
                }
                var georgianKeyboard = new InlineKeyboardMarkup(georgianRows);

                await client.SendTextMessageAsync(
                    request.UserTelegramId,
$@"გამარჯობა снова, {request.UserName}! 👋

Пока тебя не было — мы открыли мини-апп.
Теперь Бомбора ждёт тебя прямо в Telegram:
алфавит, грамматика, твой словарь, квизы.

Жми «🏔 Бомбора» рядом с полем ввода — или кнопку ниже.

კარგი? — «Хорошо?» по-грузински 😄",
                    replyMarkup: georgianKeyboard,
                    cancellationToken: token);
            }
            else
            {
                await client.SendTextMessageAsync(
                    request.UserTelegramId,
$@"გამარჯობა снова, {request.UserName}! 👋

Напиши слово — переведу и добавлю в словарь. Или открой TraleBot, чтобы продолжить учиться.",
                    replyMarkup: keyboard,
                    cancellationToken: token);
            }
        }
    }

    private async Task SendFirstQuestion(TelegramRequest request, CancellationToken token, CreateQuizFromShareableResult.SharedQuizCreated sharedQuizCreated)
    {
        await client.SendTextMessageAsync(
            request.UserTelegramId,
            $"Начнем квиз! В него войдет {sharedQuizCreated.QuestionsCount} вопросов." +
            $"\r\n🏁На случай, если захочешь закончить квиз – вот команда {CommandNames.StopQuiz}",
            cancellationToken: token);

        await client.SendQuizQuestion(request, sharedQuizCreated.FirstQuestion, token);
    }

    /// <summary>The acquisition source of whoever came by a gift link.</summary>
    public const string GiftSource = "gift";

    public static string GiftText(string? name, bool isNewUser)
    {
        var hello = string.IsNullOrWhiteSpace(name) ? "გამარჯობა!" : $"გამარჯობა, {name}!";
        return isNewUser
            ? $"{hello} Тебе подарили грузинский — Pro в TraleBot, мини-аппе для изучения грузинского.\n\nЖми кнопку и открывай подарок."
            : $"{hello} Тебе подарок — Pro в TraleBot. Жми кнопку и открывай.";
    }

    private static bool ContainsArguments(string[] args)
    {
        return args.Length > 1;
    }
}