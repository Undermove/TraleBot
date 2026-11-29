using Application.Admin;
using Application.Common;
using Application.MiniApp;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Application.CardPayments;

/// <summary>A plan as sold for <paramref name="Currency"/>: prices in its whole units.</summary>
public record CardPaymentPlan(SubscriptionPlan Plan, string Title, int PriceRub, int RegularPriceRub, string Currency = CardCurrency.Rub);

public enum CreateCardPaymentOutcome { Created, Existing, Unavailable, UnknownUser, UnknownPlan, ReceiptAlreadySent, AlreadyLifetime }

public record CreateCardPaymentResult(CreateCardPaymentOutcome Outcome, CardPaymentRequest? Request = null);

public enum ReceiptOutcome { Sent, NoPendingRequest, AlreadySent }

public enum CardPaymentDecision { Done, NotAllowed, NotFound, AlreadyDecided }

/// <summary>
/// Paying for Pro by a bank transfer: the request with its unique sum, the receipt to the owner, the owner's
/// decision. Two currencies: rubles by СБП and lari by IBAN (<see cref="CardCurrency"/>), each with its own
/// prices and unique sums. Approving grants the plan the same way a gift from the admin does and records a
/// payment in the request's currency dated by the request, so the admin's payment list and counts see it and the old prices stay for whoever
/// asked before the rise. Prices follow the same rules as Stars in the mini-app (<see cref="PriceSchedule"/>).
/// </summary>
public class CardPaymentService(
    ITraleDbContext db,
    CardPaymentOptions options,
    CardPaymentOwner owner,
    PriceSchedule schedule,
    GrantProService grantPro,
    ICardPaymentMessenger messenger,
    ILoggerFactory loggerFactory)
{
    /// <summary>The currency of a payment made before lari were taken.</summary>
    public const string Currency = CardCurrency.Rub;
    public const string ApprovedText = "Pro включён до {0}. Спасибо!";
    public const string ApprovedForeverText = "Pro включён навсегда. Спасибо!";
    public const string RejectedText = "Не нашли перевод. Напишите в поддержку: t.me/TraleBotSupport";

    /// <summary>How long a receipt waits before the owner is reminded of it, once.</summary>
    public static readonly TimeSpan ReminderAfter = TimeSpan.FromHours(6);

    private static readonly SubscriptionPlan[] Order =
        [SubscriptionPlan.Month, SubscriptionPlan.Quarter, SubscriptionPlan.HalfYear, SubscriptionPlan.Year];

    private static readonly TimeSpan Tbilisi = TimeSpan.FromHours(4);

    private readonly ILogger _logger = loggerFactory.CreateLogger<CardPaymentService>();

    public bool IsAvailable => Currencies.Count > 0;

    /// <summary>The currencies one can pay in now: their transfer details are set and some plan has a price.</summary>
    public IReadOnlyList<string> Currencies =>
        options.Currencies().Where(c => Plans(oldPrices: false, c).Count > 0).ToList();

    public CardPaymentOptions Options => options;

    public PriceSchedule Schedule => schedule;

    /// <summary>The plans with their prices in <paramref name="currency"/> — the old ones when <paramref name="oldPrices"/>.</summary>
    public IReadOnlyList<CardPaymentPlan> Plans(bool oldPrices, string currency = CardCurrency.Rub) =>
        Order
            .Select(p => (Plan: p, Info: SubscriptionPlans.ByPlan(p), Price: options.Price(currency, p, oldPrices)))
            .Where(p => p.Info != null && p.Price > 0)
            .Select(p => new CardPaymentPlan(p.Plan, p.Info!.Title, p.Price,
                options.Price(currency, p.Plan, oldPrices: false), currency))
            .ToList();

    /// <summary>
    /// Whether this person pays the old prices now — the mini-app's rules for Stars (before the rise; paid
    /// before it and not refunded; the engaged offer running), plus: tried to buy with Stars before the rise
    /// (a <see cref="PriceSchedule.StarsInvoiceEvent"/> before it) or is on <see cref="CardPaymentOptions.KeepOldPricesTelegramIds"/>.
    /// </summary>
    public async Task<bool> UsesOldPricesAsync(User user, DateTime nowUtc, CancellationToken ct)
    {
        if (!schedule.HasRisen(nowUtc)) return true;
        if (options.KeepsOldPrices(user.TelegramId)) return true;
        if (await schedule.KeepsOldPricesAsync(db, user.Id, ct)) return true;
        var riseAt = schedule.RiseAtUtc;
        if (await db.AppEvents.AnyAsync(e => e.UserId == user.Id && e.Event == PriceSchedule.StarsInvoiceEvent
                                             && e.CreatedAtUtc < riseAt, ct)) return true;
        return await schedule.OfferEndsAtAsync(db, user.TelegramId, nowUtc, ct) != null;
    }

    public Task<User?> FindUserAsync(long telegramId, CancellationToken ct) =>
        db.Users.FirstOrDefaultAsync(u => u.TelegramId == telegramId, ct);

    /// <summary>What the page shows: the pending request, else the latest one decided in the last week.</summary>
    public async Task<CardPaymentRequest?> CurrentAsync(Guid userId, DateTime nowUtc, CancellationToken ct)
    {
        var requests = await db.CardPaymentRequests
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAtUtc)
            .Take(5)
            .ToListAsync(ct);
        return requests.FirstOrDefault(r => r.Status == CardPaymentStatus.Pending)
               ?? requests.FirstOrDefault(r => r.DecidedAtUtc >= nowUtc.AddDays(-7));
    }

    /// <summary>A pending request for the plan, in rubles.</summary>
    public Task<CreateCardPaymentResult> CreateAsync(long telegramId, SubscriptionPlan plan, string? displayName,
        string? username, DateTime nowUtc, Random random, CancellationToken ct) =>
        CreateAsync(telegramId, plan, CardCurrency.Rub, displayName, username, nowUtc, random, ct);

    /// <summary>
    /// A pending request for the plan in the currency. One per person: while no receipt is sent the plan and
    /// the currency may still be changed (the sum changes with them, at the prices decided when the request
    /// was made); after the receipt the request stays as it is until the owner decides.
    /// </summary>
    public async Task<CreateCardPaymentResult> CreateAsync(long telegramId, SubscriptionPlan plan, string currency,
        string? displayName, string? username, DateTime nowUtc, Random random, CancellationToken ct)
    {
        if (!IsAvailable || !Currencies.Contains(currency)) return new(CreateCardPaymentOutcome.Unavailable);
        if (!Order.Contains(plan) || options.Price(currency, plan, oldPrices: false) <= 0) return new(CreateCardPaymentOutcome.UnknownPlan);

        var user = await FindUserAsync(telegramId, ct);
        if (user == null) return new(CreateCardPaymentOutcome.UnknownUser);
        if (user.IsLifetime) return new(CreateCardPaymentOutcome.AlreadyLifetime);

        var pending = await db.CardPaymentRequests
            .FirstOrDefaultAsync(r => r.UserId == user.Id && r.Status == CardPaymentStatus.Pending, ct);
        if (pending != null)
        {
            if (pending.ReceiptUploadedAtUtc != null) return new(CreateCardPaymentOutcome.ReceiptAlreadySent, pending);
            if (pending.Plan == plan && pending.Currency == currency) return new(CreateCardPaymentOutcome.Existing, pending);
        }

        // Fixed when the request is first made: changing the plan or the currency later keeps the person's prices and the date.
        var oldPrices = pending?.UsesOldPrices ?? await UsesOldPricesAsync(user, nowUtc, ct);
        var price = options.Price(currency, plan, oldPrices);
        if (price <= 0) return new(CreateCardPaymentOutcome.UnknownPlan);

        for (var attempt = 0; ; attempt++)
        {
            var taken = await db.CardPaymentRequests
                .Where(r => r.Status == CardPaymentStatus.Pending && r.UserId != user.Id && r.Currency == currency)
                .Select(r => r.AmountKopecks)
                .ToListAsync(ct);
            var amount = CardPaymentAmounts.Pick(price, taken, random);

            var request = pending ?? new CardPaymentRequest
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                Status = CardPaymentStatus.Pending,
                CreatedAtUtc = nowUtc,
                UsesOldPrices = oldPrices,
            };
            request.Plan = plan;
            request.Currency = currency;
            request.PriceRub = price;
            request.AmountKopecks = amount;
            request.DisplayName = Trim(displayName, 256);
            request.TelegramUsername = Trim(username, 64);
            if (pending == null) db.CardPaymentRequests.Add(request);

            try
            {
                await db.SaveChangesAsync(ct);
                _logger.LogInformation(
                    "Card payment request {RequestId} for user {TelegramId}: {Plan}, {Amount} hundredths of {Currency}, old prices: {OldPrices}",
                    request.Id, telegramId, plan, amount, currency, oldPrices);
                return new(CreateCardPaymentOutcome.Created, request);
            }
            catch (DbUpdateException e) when (attempt < 3)
            {
                // Another request took the same sum (or the same person pressed twice) a moment earlier.
                _logger.LogWarning(e, "Card payment request of {TelegramId} clashed with another one; retrying", telegramId);
                db.Entry(request).State = EntityState.Detached;
                pending = await db.CardPaymentRequests
                    .FirstOrDefaultAsync(r => r.UserId == user.Id && r.Status == CardPaymentStatus.Pending, ct);
                if (pending != null) await db.Entry(pending).ReloadAsync(ct);
                if (pending?.ReceiptUploadedAtUtc != null) return new(CreateCardPaymentOutcome.ReceiptAlreadySent, pending);
                if (pending?.Plan == plan && pending.Currency == currency) return new(CreateCardPaymentOutcome.Existing, pending);
            }
        }
    }

    /// <summary>Sends the receipt of the person's pending request to the owner and remembers the file id. The file is not kept.</summary>
    public async Task<ReceiptOutcome> AttachReceiptAsync(long telegramId, Stream content, string fileName, ReceiptKind kind,
        DateTime nowUtc, CancellationToken ct)
    {
        var request = await db.CardPaymentRequests
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.User.TelegramId == telegramId && r.Status == CardPaymentStatus.Pending, ct);
        if (request == null) return ReceiptOutcome.NoPendingRequest;
        if (request.ReceiptUploadedAtUtc != null) return ReceiptOutcome.AlreadySent;

        var sent = await messenger.SendReceiptToOwnerAsync(owner.TelegramId, request.Id, content, fileName, kind,
            OwnerCaption(request), ct);
        request.ReceiptFileId = sent.FileId;
        request.OwnerMessageId = sent.MessageId;
        request.ReceiptUploadedAtUtc = nowUtc;
        await db.SaveChangesAsync(ct);
        _logger.LogInformation("Card payment {RequestId}: receipt sent to the owner", request.Id);
        return ReceiptOutcome.Sent;
    }

    public async Task<CardPaymentDecision> ApproveAsync(Guid requestId, long actorTelegramId, DateTime nowUtc, CancellationToken ct)
    {
        var (decision, request) = await DecideAsync(requestId, actorTelegramId, CardPaymentStatus.Approved, nowUtc, ct);
        if (decision != CardPaymentDecision.Done) return decision;

        var user = request!.User;
        // Dated by the request, not by the approval: whoever asked before the rise keeps the old prices for good
        // (PriceSchedule.KeepsOldPricesAsync). Saved together with the access by the grant below.
        db.Payments.Add(new Payment
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TelegramPaymentChargeId = $"card:{request.Id}",
            PayloadId = $"Card_Pro_{request.Plan}",
            Plan = request.Plan,
            Amount = checked((int)request.AmountKopecks),
            Currency = request.Currency,
            PurchasedAtUtc = request.CreatedAtUtc,
        });
        var granted = await grantPro.ExecuteAsync(user.TelegramId, request.Plan.ToString(), ct);
        if (granted != GrantProResult.Success)
        {
            _logger.LogError("Card payment {RequestId} approved, but Pro was not granted: {Result}", request.Id, granted);
            await db.SaveChangesAsync(ct);
        }

        await db.Entry(user).ReloadAsync(ct);

        await SafelyAsync(() => messenger.SendTextAsync(user.TelegramId, ApprovedMessage(user), null, ct), "approval to the user");
        await EditOwnerAsync(request, $"✅ Подтверждено {Local(nowUtc):dd.MM HH:mm}", ct);
        _logger.LogInformation("Card payment {RequestId} approved: {Plan} for {TelegramId}", request.Id, request.Plan, user.TelegramId);
        return CardPaymentDecision.Done;
    }

    public async Task<CardPaymentDecision> RejectAsync(Guid requestId, long actorTelegramId, DateTime nowUtc, CancellationToken ct)
    {
        var (decision, request) = await DecideAsync(requestId, actorTelegramId, CardPaymentStatus.Rejected, nowUtc, ct);
        if (decision != CardPaymentDecision.Done) return decision;

        await SafelyAsync(() => messenger.SendTextAsync(request!.User.TelegramId, RejectedText, null, ct), "rejection to the user");
        await EditOwnerAsync(request!, $"❌ Отклонено {Local(nowUtc):dd.MM HH:mm}", ct);
        _logger.LogInformation("Card payment {RequestId} rejected", request!.Id);
        return CardPaymentDecision.Done;
    }

    /// <summary>One reminder to the owner about each receipt left unchecked for <see cref="ReminderAfter"/>.</summary>
    public async Task<int> RemindOwnerAsync(DateTime nowUtc, CancellationToken ct)
    {
        var cutoff = nowUtc - ReminderAfter;
        var due = await db.CardPaymentRequests
            .Where(r => r.Status == CardPaymentStatus.Pending && r.ReceiptUploadedAtUtc != null
                        && r.ReceiptUploadedAtUtc <= cutoff && r.OwnerRemindedAtUtc == null)
            .OrderBy(r => r.ReceiptUploadedAtUtc)
            .ToListAsync(ct);

        var sent = 0;
        foreach (var request in due)
        {
            if (!await db.TryMarkCardPaymentRemindedAsync(request.Id, nowUtc, ct)) continue;
            var hours = (int)(nowUtc - request.ReceiptUploadedAtUtc!.Value).TotalHours;
            await SafelyAsync(() => messenger.SendTextAsync(owner.TelegramId,
                $"Чек ждёт проверки {hours} ч: {OwnerCaption(request)}", request.OwnerMessageId, ct), "reminder to the owner");
            sent++;
        }

        return sent;
    }

    /// <summary>«Имя @username · 1 год · 1490,37 ₽» (or «50,37 ₾ IBAN» for lari), plus «по старой цене» when the old price is kept after the rise.</summary>
    public string OwnerCaption(CardPaymentRequest request)
    {
        var who = string.Join(' ', new[]
        {
            string.IsNullOrWhiteSpace(request.DisplayName) ? null : request.DisplayName,
            string.IsNullOrWhiteSpace(request.TelegramUsername) ? null : "@" + request.TelegramUsername
        }.Where(s => s != null));
        if (who.Length == 0) who = $"id {request.User?.TelegramId}";
        var plan = SubscriptionPlans.ByPlan(request.Plan)?.Title ?? request.Plan.ToString();
        var sum = $"{CardPaymentAmounts.Format(request.AmountKopecks)} {CardCurrency.Symbol(request.Currency)}";
        if (request.Currency == CardCurrency.Gel) sum += " (лари, IBAN)";
        var caption = $"{who} · {plan} · {sum}";
        return AtOldPrice(request) ? caption + " · по старой цене" : caption;
    }

    /// <summary>Made after the rise at a price below the raised one — the owner sees why the sum is lower.</summary>
    public bool AtOldPrice(CardPaymentRequest request) =>
        request.UsesOldPrices && schedule.HasRisen(request.CreatedAtUtc)
                              && request.PriceRub < options.Price(request.Currency, request.Plan, oldPrices: false);

    private static string ApprovedMessage(User user) =>
        user.SubscriptionPlan == SubscriptionPlan.Lifetime || user.SubscribedUntil == null
            ? ApprovedForeverText
            : string.Format(ApprovedText, Local(user.SubscribedUntil.Value).ToString("dd.MM.yyyy"));

    private async Task<(CardPaymentDecision, CardPaymentRequest?)> DecideAsync(Guid requestId, long actorTelegramId,
        CardPaymentStatus status, DateTime nowUtc, CancellationToken ct)
    {
        if (owner.TelegramId == 0 || actorTelegramId != owner.TelegramId)
        {
            _logger.LogWarning("Card payment {RequestId}: decision by {TelegramId}, who is not the owner", requestId, actorTelegramId);
            return (CardPaymentDecision.NotAllowed, null);
        }

        var request = await db.CardPaymentRequests.Include(r => r.User).FirstOrDefaultAsync(r => r.Id == requestId, ct);
        if (request == null) return (CardPaymentDecision.NotFound, null);
        if (!await db.TryDecideCardPaymentAsync(requestId, status, nowUtc, ct)) return (CardPaymentDecision.AlreadyDecided, request);

        await db.Entry(request).ReloadAsync(ct);
        return (CardPaymentDecision.Done, request);
    }

    private async Task EditOwnerAsync(CardPaymentRequest request, string result, CancellationToken ct)
    {
        if (request.OwnerMessageId is not { } messageId) return;
        await SafelyAsync(() => messenger.EditOwnerReceiptAsync(owner.TelegramId, messageId,
            $"{OwnerCaption(request)}\n\n{result}", ct), "edit of the owner's message");
    }

    /// <summary>The decision is already saved: a message that does not go through must not undo it or fail the press.</summary>
    private async Task SafelyAsync(Func<Task> send, string what)
    {
        try
        {
            await send();
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            _logger.LogWarning(e, "Card payment: could not send the {What}", what);
        }
    }

    private static DateTime Local(DateTime utc) => utc + Tbilisi;

    private static string? Trim(string? value, int max) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim().Length > max ? value.Trim()[..max] : value.Trim();
}
