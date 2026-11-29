namespace Application.CardPayments;

/// <summary>Hourly tick of <c>HourlyNotificationWorker</c>: the owner gets one reminder about a receipt left unchecked.</summary>
public interface ICardPaymentReminderService
{
    Task DispatchAsync(CancellationToken ct);
}

public class CardPaymentReminderService(CardPaymentService payments) : ICardPaymentReminderService
{
    public Task DispatchAsync(CancellationToken ct) => payments.RemindOwnerAsync(DateTime.UtcNow, ct);
}
