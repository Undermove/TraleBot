using System.Net;
using Application.Common.Interfaces;
using Application.MiniApp.Commands;
using Application.Notifications.Holidays;
using Domain.Entities;
using Infrastructure.Telegram.CommonComponents;
using Infrastructure.Telegram.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Telegram.Bot;
using Telegram.Bot.Exceptions;
using Telegram.Bot.Types;
using Telegram.Bot.Types.Enums;
using Telegram.Bot.Types.ReplyMarkups;

namespace Infrastructure.Telegram.Services;

public class TelegramNotificationService : IUserNotificationService
{
    /// <summary>Pause between bulk sends. Telegram allows ~30 msg/s globally; 50 ms = 20 msg/s leaves headroom.</summary>
    internal static readonly TimeSpan BulkSendDelay = TimeSpan.FromMilliseconds(50);

    private readonly ITelegramBotClient _client;
    private readonly BotConfiguration _botConfig;
    private readonly ILogger<TelegramNotificationService> _logger;

    public TelegramNotificationService(
        ITelegramBotClient client,
        BotConfiguration botConfig,
        ILogger<TelegramNotificationService>? logger = null)
    {
        _client = client;
        _botConfig = botConfig;
        _logger = logger ?? NullLogger<TelegramNotificationService>.Instance;
    }

    public async Task NotifyAboutUnlockedAchievementAsync(Achievement achievement, CancellationToken ct)
    {
        var userTelegramId = achievement.User.TelegramId;

        await _client.SendTextMessageAsync(
            userTelegramId,
            "✅Открыто новое достижение!",
            cancellationToken: ct);

        await _client.SendTextMessageAsync(
            userTelegramId,
            achievement.Icon,
            cancellationToken: ct);

        var keyboard = new InlineKeyboardMarkup(new[]
        {
            new[]
            {
                InlineKeyboardButton.WithCallbackData("📊Посмотреть все достижения", $"{CommandNames.Achievements}")
            }
        });

        await _client.SendTextMessageAsync(
            userTelegramId,
            $"{achievement.Icon}{achievement.Name} – {achievement.Description}",
            replyMarkup: keyboard,
            cancellationToken: ct);
    }

    public async Task SendDailyReturnPushAsync(
        Domain.Entities.User user,
        string moduleName,
        string moduleId,
        int lessonId,
        string variant,
        int availableXp,
        CancellationToken ct)
    {
        var text = BuildDailyReturnPushText(moduleName, variant, availableXp)
                   + "\n\n" + GeorgianDidYouKnow.Pick();
        var keyboard = BuildDailyReturnPushKeyboard(variant, moduleId, lessonId);

        try
        {
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "Daily return push for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation(
                "Daily return push for {TelegramId} blocked (403); marking user inactive",
                user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    // Cheapest treat in the shop (Дзвали / косточка). Mirrors
    // FeedTreatService.TreatPrices[0]; kept local to avoid an Application ref here.
    private const int CheapestTreatXp = 10;

    /// <summary>
    /// Builds the push copy. The module name is only ever placed inside «…» quotes
    /// (a title position that doesn't decline), so it stays grammatical for any
    /// module — plural ("Глаголы"), singular ("Кафе") alike. The "feed"/"earn"
    /// variants lean on the real mechanic: XP earned in lessons buys treats for Bombora.
    /// </summary>
    internal static string BuildDailyReturnPushText(string moduleName, string variant, int availableXp)
    {
        var quoted = $"«{moduleName}»";
        return variant switch
        {
            // You already have enough XP for a treat — nudge to come feed Bombora.
            "feed" when availableXp >= CheapestTreatXp =>
                $"Бомбора заждалась угощения 🐶 У тебя ⭐ {availableXp} XP — хватит на лакомство. Зайдёшь покормить?",
            // Not enough XP yet (or "earn") — invite to do a lesson and earn it.
            "feed" or "earn" =>
                "Бомбора проголодалась 🐶 Пройди урок, заработай XP и угости её косточкой 🦴",
            // Continue a specific module by name.
            "module" =>
                $"Продолжим {quoted}? 📖 Бомбора ждёт",
            // Soft "miss you" nudge (default).
            _ =>
                "Бомбора по тебе скучает 🐶 Заглянешь на пару минут?",
        };
    }

    public async Task SendStreakMilestonePushAsync(Domain.Entities.User user, int milestone, CancellationToken ct)
    {
        var text = BuildStreakMilestoneText(milestone);
        var keyboard = BuildStreakMilestoneKeyboard();

        try
        {
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "Streak milestone push for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation(
                "Streak milestone push for {TelegramId} blocked (403); marking user inactive",
                user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    /// <summary>
    /// Push copy for the streak milestones. Each milestone gets the Georgian numeral
    /// in script plus a methodist note: 30 spells out the vigesimal breakdown (20+10),
    /// 100 explicitly contrasts the "simple hundred" ასი with the vigesimal tens.
    /// Unknown milestones fall back to a neutral congratulations.
    /// </summary>
    internal static string BuildStreakMilestoneText(int milestone) => milestone switch
    {
        7 => "7 дней без перерыва! По-грузински: შვიდი დღე — семь дней. Так держать!",
        30 => "30 дней без перерыва! По-грузински: ოცდაათი (20+10) დღე — тридцать дней. " +
              "В грузинском десятки — виджезимальные: 20+10 = 30.",
        100 => "100 дней! По-грузински: ასი დღე — сто дней. ასი — одна сотня, простая форма " +
               "(контраст с виджезимальным 30).",
        _ => $"{milestone} дней без перерыва! Так держать 🎉",
    };

    private InlineKeyboardMarkup BuildStreakMilestoneKeyboard()
    {
        var url = _botConfig.NormalizedHost() + "/?src=push_streak";
        return new InlineKeyboardMarkup(new[]
        {
            new[]
            {
                InlineKeyboardButton.WithWebApp("Открыть мини-апп", new WebAppInfo { Url = url })
            }
        });
    }

    public async Task SendCoinsStalePushAsync(Domain.Entities.User user, int availableXp, CancellationToken ct)
    {
        var text = BuildCoinsStalePushText(availableXp);
        var keyboard = BuildCoinsStaleKeyboard();

        try
        {
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "Coins-stale push for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation(
                "Coins-stale push for {TelegramId} blocked (403); marking user inactive",
                user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    /// <summary>
    /// AC2b copy. Carries the Georgian phrase, Russian-letter transliteration and translation
    /// so users who can't read Mkhedruli still get the joke; the XP hint anchors the nudge in
    /// concrete numbers ("у тебя 80 XP — хватит на угощение").
    /// </summary>
    internal static string BuildCoinsStalePushText(int availableXp) =>
        $"У тебя ⭐ {availableXp} XP — хватит на угощение для Бомборы 🦴\n" +
        "ბომბორა გახარდება! — Бомбора гахардэба! — Бомбора обрадуется!\n" +
        "Заглянешь покормить?";

    private InlineKeyboardMarkup BuildCoinsStaleKeyboard()
    {
        var url = $"{_botConfig.NormalizedHost()}/?screen=feed&src=push_coins";
        return new InlineKeyboardMarkup(new[]
        {
            new[]
            {
                InlineKeyboardButton.WithWebApp("Покормить Бомбору 🦴", new WebAppInfo { Url = url })
            }
        });
    }

    public async Task SendHolidayPushAsync(Domain.Entities.User user, Holiday holiday, CancellationToken ct)
    {
        var text = BuildHolidayPushText(holiday);
        var keyboard = BuildHolidayPushKeyboard();

        try
        {
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "Holiday push for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation(
                "Holiday push for {TelegramId} blocked (403); marking user inactive",
                user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    // Spec §82 §«Структура пуша»: Russian name on its own line, then Georgian phrase,
    // then transliteration — translation. Easter already carries the traditional phrase
    // ("ქრისტე აღდგა!"), so the same template works without an Easter-specific branch.
    internal static string BuildHolidayPushText(Holiday holiday)
    {
        var title = string.IsNullOrEmpty(holiday.Title) ? holiday.RussianName : holiday.Title;
        var fact = string.IsNullOrEmpty(holiday.Fact) ? "" : $"\n\n{holiday.Fact}";
        return
            $"{holiday.Emoji} {title}{fact}\n\n" +
            $"А поздравить близких в Грузии можно так:\n" +
            $"{holiday.GeorgianPhrase}\n" +
            $"{holiday.Transliteration} — {holiday.Translation}\n\n" +
            $"А чтобы запомнить — отметь день небольшим упражнением 😀";
    }

    private InlineKeyboardMarkup BuildHolidayPushKeyboard()
    {
        var url = _botConfig.NormalizedHost() + "/?src=push_holiday";
        return new InlineKeyboardMarkup(new[]
        {
            new[]
            {
                InlineKeyboardButton.WithWebApp("Открыть мини-апп", new WebAppInfo { Url = url })
            }
        });
    }

    public async Task SendReferralBonusGrantedAsync(
        Domain.Entities.User referrer, ReferralBonusKind bonus, int days, DateTime accessUntilUtc, CancellationToken ct)
    {
        var text = BuildReferralBonusText(bonus, days, accessUntilUtc);
        if (text == null) return;
        var keyboard = BuildReferralBonusKeyboard();

        try
        {
            await _client.SendTextMessageAsync(
                chatId: referrer.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "Referral bonus message for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                referrer.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await _client.SendTextMessageAsync(
                chatId: referrer.TelegramId,
                text: text,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation(
                "Referral bonus message for {TelegramId} blocked (403); marking user inactive",
                referrer.TelegramId);
            referrer.IsActive = false;
        }
    }

    private static readonly string[] MonthsGenitive =
    {
        "января", "февраля", "марта", "апреля", "мая", "июня",
        "июля", "августа", "сентября", "октября", "ноября", "декабря"
    };

    // Learners are mostly in Georgia (UTC+4, no DST) — the other pushes use Tbilisi time too.
    private static readonly TimeSpan TbilisiOffset = TimeSpan.FromHours(4);

    /// <summary>
    /// Copy of the "your friend started" message: says exactly what was granted and until when,
    /// so it never promises more than <see cref="TryActivateReferralService"/> gave. Null when
    /// there is nothing to announce (Lifetime).
    /// </summary>
    internal static string? BuildReferralBonusText(ReferralBonusKind bonus, int days, DateTime accessUntilUtc)
    {
        var local = accessUntilUtc + TbilisiOffset;
        var until = $"{local.Day} {MonthsGenitive[local.Month - 1]}";
        return bonus switch
        {
            ReferralBonusKind.FreeWeek =>
                $"Твой друг начал заниматься — тебе открыта неделя, до {until}.",
            ReferralBonusKind.TrialExtended =>
                $"Твой друг начал заниматься — твой пробный период стал длиннее на {days} дней, до {until}.",
            ReferralBonusKind.ProExtended =>
                $"Твой друг начал заниматься — твоя подписка стала длиннее на {days} дней, до {until}.",
            _ => null,
        };
    }

    public async Task SendFirstOpenReminderAsync(Domain.Entities.User user, CancellationToken ct)
    {
        // No mini-app in this environment — there is nothing to open, so nothing to remind about.
        if (!_botConfig.MiniAppEnabled || string.IsNullOrEmpty(_botConfig.HostAddress)) return;

        var keyboard = FirstStepMessage.Keyboard(_botConfig.NormalizedHost() + "/?src=push_first_open");

        try
        {
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: FirstStepMessage.ReminderText,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "First-open reminder for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await _client.SendTextMessageAsync(
                chatId: user.TelegramId,
                text: FirstStepMessage.ReminderText,
                replyMarkup: keyboard,
                cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation(
                "First-open reminder for {TelegramId} blocked (403); marking user inactive",
                user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    public async Task SendPinChatTipAsync(Domain.Entities.User user, string text, CancellationToken ct)
    {
        try
        {
            await _client.SendTextMessageAsync(chatId: user.TelegramId, text: text, cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation("Pin-chat tip for {TelegramId} blocked (403); marking user inactive", user.TelegramId);
            user.IsActive = false;
        }
    }

    public Task SendEngagedOfferAsync(Domain.Entities.User user, string text, string button, CancellationToken ct) =>
        SendPaywallLinkAsync(user, text, button, "push_engaged_offer", ct);

    public Task SendPaywallReminderAsync(Domain.Entities.User user, string text, string button, CancellationToken ct) =>
        SendPaywallLinkAsync(user, text, button, "push_paywall_reminder", ct);

    public Task SendPaywallDiscountAsync(Domain.Entities.User user, string text, string button, bool claims, CancellationToken ct) =>
        SendPaywallLinkAsync(user, text, button, claims ? "push_paywall_discount&offer=discount" : "push_paywall_discount_last", ct);

    /// <summary>The picture of the «подарок закончился» message (mini-app public/push/gift-ended.jpg).</summary>
    internal const string GiftEndedPicture = "/push/gift-ended.jpg";

    public Task SendGiftEndedOfferAsync(Domain.Entities.User user, string text, string button, CancellationToken ct) =>
        SendPaywallLinkAsync(user, text, button, "push_gift_ended", ct, GiftEndedPicture);

    /// <summary>
    /// A message with one web-app button that opens the paywall, tagged <paramref name="src"/>. With
    /// <paramref name="picture"/> (a path on the host) the text is the picture's caption; when Telegram cannot fetch
    /// the picture, the text goes alone — the words matter more than it.
    /// </summary>
    private async Task SendPaywallLinkAsync(
        Domain.Entities.User user, string text, string button, string src, CancellationToken ct, string? picture = null)
    {
        if (!_botConfig.MiniAppEnabled || string.IsNullOrEmpty(_botConfig.HostAddress)) return;

        var host = _botConfig.NormalizedHost();
        var keyboard = new InlineKeyboardMarkup(new[]
        {
            new[] { InlineKeyboardButton.WithWebApp(button, new WebAppInfo { Url = $"{host}/?paywall=1&src={src}" }) }
        });

        async Task Send()
        {
            if (picture != null)
            {
                try
                {
                    await _client.SendPhotoAsync(
                        chatId: user.TelegramId, photo: InputFile.FromUri(host + picture), caption: text,
                        replyMarkup: keyboard, cancellationToken: ct);
                    return;
                }
                catch (ApiRequestException ex) when (ex.ErrorCode == 400)
                {
                    _logger.LogWarning("Paywall message {Src} picture {Picture} failed: {Error}", src, picture, ex.Message);
                }
            }
            await _client.SendTextMessageAsync(chatId: user.TelegramId, text: text, replyMarkup: keyboard, cancellationToken: ct);
        }

        try
        {
            await Send();
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "Paywall message {Src} for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                src, user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await Send();
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation("Paywall message {Src} for {TelegramId} blocked (403); marking user inactive", src, user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    public async Task SendFirstWeekNudgeAsync(Domain.Entities.User user, Application.Notifications.FirstWeekNudge nudge, CancellationToken ct)
    {
        if (!_botConfig.MiniAppEnabled || string.IsNullOrEmpty(_botConfig.HostAddress)) return;

        var url = $"{_botConfig.NormalizedHost()}/?screen=practice&moduleId={Uri.EscapeDataString(nudge.ModuleId)}&lessonId={nudge.LessonId}&src=push_first_week_d{nudge.Day}";
        var keyboard = new InlineKeyboardMarkup(new[]
        {
            new[] { InlineKeyboardButton.WithWebApp("Открыть урок", new WebAppInfo { Url = url }) }
        });

        try
        {
            await _client.SendTextMessageAsync(chatId: user.TelegramId, text: nudge.Text, replyMarkup: keyboard, cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "First-week message for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await _client.SendTextMessageAsync(chatId: user.TelegramId, text: nudge.Text, replyMarkup: keyboard, cancellationToken: ct);
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation("First-week message for {TelegramId} blocked (403); marking user inactive", user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    /// <summary>Pictures of Bombora for the «Задание дня» reminder (mini-app public/push/daily/1..N.jpg): a different one each day.</summary>
    private const int DailyPushPictures = 8;

    public async Task SendDailyTaskReminderAsync(Domain.Entities.User user, Application.DailyTask.DailyPush push, CancellationToken ct)
    {
        if (!_botConfig.MiniAppEnabled || string.IsNullOrEmpty(_botConfig.HostAddress)) return;

        var host = _botConfig.NormalizedHost();
        var keyboard = new InlineKeyboardMarkup(new[]
        {
            new[] { InlineKeyboardButton.WithWebApp(push.Button, new WebAppInfo { Url = $"{host}/?screen=daily&src=push_daily_task" }) }
        });
        // The headline is the first line, so the chat list shows it next to the picture.
        var caption = $"<b>{WebUtility.HtmlEncode(push.Headline)}</b>\n{WebUtility.HtmlEncode(push.Line)}";
        var picture = $"{host}/push/daily/{Random.Shared.Next(DailyPushPictures) + 1}.jpg";

        async Task Send()
        {
            try
            {
                await _client.SendPhotoAsync(
                    chatId: user.TelegramId, photo: InputFile.FromUri(picture), caption: caption,
                    parseMode: ParseMode.Html, replyMarkup: keyboard, cancellationToken: ct);
            }
            catch (ApiRequestException ex) when (ex.ErrorCode == 400)
            {
                // Telegram could not fetch the picture — the words matter more than it.
                _logger.LogWarning("Daily task reminder picture {Picture} failed: {Error}", picture, ex.Message);
                await _client.SendTextMessageAsync(
                    chatId: user.TelegramId, text: caption, parseMode: ParseMode.Html, replyMarkup: keyboard, cancellationToken: ct);
            }
        }

        try
        {
            await Send();
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 429)
        {
            var retryAfterSeconds = ex.Parameters?.RetryAfter ?? 1;
            _logger.LogInformation(
                "Daily task reminder for {TelegramId} hit rate limit; retrying after {RetryAfter}s",
                user.TelegramId, retryAfterSeconds);
            await Task.Delay(TimeSpan.FromSeconds(retryAfterSeconds), ct);
            await Send();
        }
        catch (ApiRequestException ex) when (ex.ErrorCode == 403)
        {
            _logger.LogInformation("Daily task reminder for {TelegramId} blocked (403); marking user inactive", user.TelegramId);
            user.IsActive = false;
            return;
        }

        await Task.Delay(BulkSendDelay, ct);
    }

    private InlineKeyboardMarkup? BuildReferralBonusKeyboard()
    {
        if (!_botConfig.MiniAppEnabled || string.IsNullOrEmpty(_botConfig.HostAddress)) return null;
        var url = _botConfig.NormalizedHost() + "/?src=push_referral";
        return new InlineKeyboardMarkup(new[]
        {
            new[]
            {
                InlineKeyboardButton.WithWebApp("Открыть мини-апп", new WebAppInfo { Url = url })
            }
        });
    }

    private InlineKeyboardMarkup BuildDailyReturnPushKeyboard(string variant, string moduleId, int lessonId)
    {
        var host = _botConfig.NormalizedHost();
        // Deep-link straight to the relevant screen, not just into the app: the
        // "feed" nudge opens the dashboard (where Bombora is fed), every other
        // variant jumps right into the lesson via ?screen=practice.
        string url, label;
        if (variant == "feed")
        {
            url = $"{host}/?screen=feed&src=push_return_feed";
            label = "Покормить Бомбору 🦴";
        }
        else
        {
            url = $"{host}/?screen=practice&moduleId={moduleId}&lessonId={lessonId}&src=push_return_{variant}";
            label = "Продолжить урок 📖";
        }
        return new InlineKeyboardMarkup(new[]
        {
            new[]
            {
                InlineKeyboardButton.WithWebApp(label, new WebAppInfo { Url = url })
            }
        });
    }
}
