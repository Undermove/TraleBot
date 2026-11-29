using Application.CardPayments;
using Infrastructure.Telegram.BotCommands.PaymentCommands;
using Telegram.Bot;
using Telegram.Bot.Types;
using Telegram.Bot.Types.ReplyMarkups;

namespace Infrastructure.Telegram.Services;

public class TelegramCardPaymentMessenger(ITelegramBotClient client) : ICardPaymentMessenger
{
    public async Task<SentReceipt> SendReceiptToOwnerAsync(long ownerTelegramId, Guid requestId, Stream content,
        string fileName, ReceiptKind kind, string caption, CancellationToken ct)
    {
        var buttons = new InlineKeyboardMarkup(new[]
        {
            InlineKeyboardButton.WithCallbackData("✅ Подтвердить", CardPaymentDecisionCommand.ApproveData(requestId)),
            InlineKeyboardButton.WithCallbackData("❌ Отклонить", CardPaymentDecisionCommand.RejectData(requestId)),
        });

        Message message;
        if (kind == ReceiptKind.Photo)
        {
            // A photo Telegram will not take as a photo (too large a side, odd proportions) still reaches the owner, as a file.
            var buffer = new MemoryStream();
            await content.CopyToAsync(buffer, ct);
            try
            {
                buffer.Position = 0;
                message = await client.SendPhotoAsync(ownerTelegramId, InputFile.FromStream(buffer, fileName),
                    caption: caption, replyMarkup: buttons, cancellationToken: ct);
            }
            catch (global::Telegram.Bot.Exceptions.ApiRequestException)
            {
                buffer.Position = 0;
                message = await client.SendDocumentAsync(ownerTelegramId, InputFile.FromStream(buffer, fileName),
                    caption: caption, replyMarkup: buttons, cancellationToken: ct);
            }
        }
        else
        {
            message = await client.SendDocumentAsync(ownerTelegramId, InputFile.FromStream(content, fileName),
                caption: caption, replyMarkup: buttons, cancellationToken: ct);
        }

        var fileId = message.Photo?.MaxBy(p => p.FileSize ?? p.Width * p.Height)?.FileId
                     ?? message.Document?.FileId
                     ?? "";
        return new SentReceipt(fileId, message.MessageId);
    }

    public Task EditOwnerReceiptAsync(long ownerTelegramId, int messageId, string caption, CancellationToken ct) =>
        // Without reply_markup Telegram takes the buttons away.
        client.EditMessageCaptionAsync(ownerTelegramId, messageId, caption, cancellationToken: ct);

    public Task SendTextAsync(long telegramId, string text, int? replyToMessageId, CancellationToken ct) =>
        client.SendTextMessageAsync(telegramId, text, replyToMessageId: replyToMessageId,
            allowSendingWithoutReply: true, disableWebPagePreview: true, cancellationToken: ct);
}
