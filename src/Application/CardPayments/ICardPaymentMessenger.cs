namespace Application.CardPayments;

public enum ReceiptKind
{
    Photo,
    Document
}

public record SentReceipt(string FileId, int MessageId);

/// <summary>The bot's side of card payments: the receipt to the owner with the buttons, and the words to the person.</summary>
public interface ICardPaymentMessenger
{
    /// <summary>Sends the receipt to the owner with ✅ Подтвердить / ❌ Отклонить under it.</summary>
    Task<SentReceipt> SendReceiptToOwnerAsync(long ownerTelegramId, Guid requestId, Stream content, string fileName,
        ReceiptKind kind, string caption, CancellationToken ct);

    /// <summary>Replaces the caption of the owner's receipt message and takes the buttons away.</summary>
    Task EditOwnerReceiptAsync(long ownerTelegramId, int messageId, string caption, CancellationToken ct);

    /// <summary>A plain message; <paramref name="replyToMessageId"/> — as a reply to that message.</summary>
    Task SendTextAsync(long telegramId, string text, int? replyToMessageId, CancellationToken ct);
}
