using Application.Gifts;
using Application.MiniApp.Commands;
using Infrastructure.Monitoring;
using Infrastructure.Telegram.Models;
using MediatR;
using Microsoft.Extensions.Logging;
using Telegram.Bot;
using Telegram.Bot.Types;
using Telegram.Bot.Types.Enums;
using Telegram.Bot.Types.ReplyMarkups;

namespace Infrastructure.Telegram.BotCommands.PaymentCommands;

/// <summary>
/// Handles successful_payment for Telegram Stars (XTR) — activates Pro for the user.
/// </summary>
public class ActivateProOnStarsPaymentCommand(
    ITelegramBotClient client,
    IMediator mediator,
    MonetizationMetrics metrics,
    GiftService gifts,
    BotConfiguration botConfig,
    ILoggerFactory loggerFactory) : IBotCommand
{
    private readonly ILogger _logger = loggerFactory.CreateLogger<ActivateProOnStarsPaymentCommand>();

    public Task<bool> IsApplicable(TelegramRequest request, CancellationToken ct)
    {
        return Task.FromResult(
            request.RequestType == UpdateType.Message &&
            request.SuccessfulPaymentCurrency == "XTR");
    }

    public async Task Execute(TelegramRequest request, CancellationToken token)
    {
        if (request.User == null)
        {
            _logger.LogWarning("Stars payment received but user is null for TelegramId {TelegramId}",
                request.UserTelegramId);
            return;
        }

        // A gift for someone else (promo «Подари грузинский»): the code starts to work, the buyer gets the bonus days.
        if (GiftService.TryParseStarsPayload(request.SuccessfulPaymentPayload, out var giftId))
        {
            await CompleteGiftAsync(request, giftId, token);
            return;
        }

        var result = await mediator.Send(
            new ActivateProStars
            {
                UserId = request.User.Id,
                Payload = request.SuccessfulPaymentPayload,
                ChargeId = request.SuccessfulPaymentChargeId,
                Amount = request.SuccessfulPaymentAmount,
                Currency = request.SuccessfulPaymentCurrency
            },
            token);

        switch (result)
        {
            case ActivateProStarsResult.Success:
                metrics.PurchaseSucceeded.Add(1, new KeyValuePair<string, object?>(
                    "payload", request.SuccessfulPaymentPayload ?? "unknown"));
                _logger.LogInformation("Pro activated via Stars for user {UserId}", request.User.Id);
                await client.SendTextMessageAsync(
                    request.UserTelegramId,
                    "⭐ Про-доступ активирован! Все модули мини-аппа открыты.\n\nვარსკვლავი = звезда",
                    cancellationToken: token);
                break;

            case ActivateProStarsResult.AlreadyPro:
                _logger.LogInformation("User {UserId} already has Pro, Stars payment received", request.User.Id);
                break;

            case ActivateProStarsResult.UserNotFound:
                _logger.LogWarning("User {UserId} not found for Stars payment", request.User.Id);
                break;
        }
    }

    private async Task CompleteGiftAsync(TelegramRequest request, Guid giftId, CancellationToken token)
    {
        var paid = await gifts.CompletePurchaseAsync(giftId, request.SuccessfulPaymentChargeId ?? $"stars:{giftId}",
            request.SuccessfulPaymentAmount ?? 0, request.SuccessfulPaymentCurrency ?? "XTR", DateTime.UtcNow, token);
        if (paid.Outcome != GiftPaidOutcome.Paid || paid.Gift == null)
        {
            _logger.LogWarning("Gift payment {GiftId}: {Outcome}", giftId, paid.Outcome);
            return;
        }

        metrics.PurchaseSucceeded.Add(1, new KeyValuePair<string, object?>("payload", "gift_" + paid.Gift.Plan));
        var link = GiftService.Link(botConfig.BotName, paid.Gift.Code);
        await client.SendTextMessageAsync(
            request.UserTelegramId,
            "Подарок оплачен, спасибо! А тебе от нас +30 дней Pro.\n\nНиже открытка со ссылкой — перешли её тому, кому даришь.",
            cancellationToken: token);

        // The card for the receiver: forwarded as is, with the link and the button.
        var caption = $"{GiftService.ShareText}\n\nОткрыть подарок: {link}";
        var button = new InlineKeyboardMarkup(InlineKeyboardButton.WithUrl("Открыть подарок", link));
        try
        {
            if (string.IsNullOrEmpty(botConfig.HostAddress)) throw new InvalidOperationException("no host for the card picture");
            await client.SendPhotoAsync(request.UserTelegramId, InputFile.FromUri($"{botConfig.NormalizedHost()}/gift/card.jpg?v=2"),
                caption: caption, replyMarkup: button, cancellationToken: token);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            _logger.LogWarning(e, "Gift {GiftId}: could not send the card picture, sending the text", giftId);
            await client.SendTextMessageAsync(request.UserTelegramId, caption, replyMarkup: button, cancellationToken: token);
        }
    }
}
