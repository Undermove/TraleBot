using Application.CardPayments;
using Infrastructure.Telegram.Models;
using Microsoft.Extensions.Logging;
using Telegram.Bot;
using Telegram.Bot.Types.Enums;

namespace Infrastructure.Telegram.BotCommands.PaymentCommands;

/// <summary>
/// The owner's ✅ Подтвердить / ❌ Отклонить under a receipt of a card payment (sent by
/// <see cref="Services.TelegramCardPaymentMessenger"/>). Only the owner may decide; a second press of
/// either button changes nothing — <see cref="CardPaymentService"/> takes the decision once.
/// </summary>
public class CardPaymentDecisionCommand(
    ITelegramBotClient client,
    CardPaymentService payments,
    ILoggerFactory loggerFactory) : IBotCommand
{
    private const string Prefix = "/cardpay|";
    private readonly ILogger _logger = loggerFactory.CreateLogger<CardPaymentDecisionCommand>();

    /// <summary>"/cardpay|a|&lt;guid&gt;" — 46 bytes, within Telegram's 64.</summary>
    public static string ApproveData(Guid requestId) => $"{Prefix}a|{requestId:N}";

    public static string RejectData(Guid requestId) => $"{Prefix}r|{requestId:N}";

    public Task<bool> IsApplicable(TelegramRequest request, CancellationToken ct) =>
        Task.FromResult(request.RequestType == UpdateType.CallbackQuery
                        && request.Text.StartsWith(Prefix, StringComparison.Ordinal));

    public async Task Execute(TelegramRequest request, CancellationToken token)
    {
        var parts = request.Text[Prefix.Length..].Split('|');
        if (parts.Length != 2 || !Guid.TryParse(parts[1], out var requestId) || parts[0] is not ("a" or "r"))
        {
            await AnswerPress(request, "Не понял кнопку", token);
            return;
        }

        var approve = parts[0] == "a";
        var decision = approve
            ? await payments.ApproveAsync(requestId, request.UserTelegramId, DateTime.UtcNow, token)
            : await payments.RejectAsync(requestId, request.UserTelegramId, DateTime.UtcNow, token);

        await AnswerPress(request, decision switch
        {
            CardPaymentDecision.Done => approve ? "Подтверждено, Pro включён" : "Отклонено",
            CardPaymentDecision.AlreadyDecided => "Уже решено раньше",
            CardPaymentDecision.NotFound => "Заявка не найдена",
            _ => "Нет доступа"
        }, token);
    }

    private async Task AnswerPress(TelegramRequest request, string text, CancellationToken token)
    {
        if (request.CallbackQueryId == null) return;
        try
        {
            await client.AnswerCallbackQueryAsync(request.CallbackQueryId, text, cancellationToken: token);
        }
        catch (Exception e)
        {
            _logger.LogWarning(e, "Card payment: could not answer the button press of {TelegramId}", request.UserTelegramId);
        }
    }
}
