using System;
using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Application.MiniApp;
using Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Application.MiniApp.Commands;

public class ActivateProStars : IRequest<ActivateProStarsResult>
{
    public required Guid UserId { get; init; }
    public string? Payload { get; init; }
    public string? ChargeId { get; init; }
    public int? Amount { get; init; }
    public string? Currency { get; init; }

    public class Handler(ITraleDbContext dbContext, ILoggerFactory loggerFactory)
        : IRequestHandler<ActivateProStars, ActivateProStarsResult>
    {
        private readonly ILogger _logger = loggerFactory.CreateLogger<Handler>();

        public async Task<ActivateProStarsResult> Handle(ActivateProStars request, CancellationToken ct)
        {
            var user = await dbContext.Users.FirstOrDefaultAsync(u => u.Id == request.UserId, ct);
            if (user == null)
            {
                _logger.LogWarning("User {UserId} not found when activating Pro Stars", request.UserId);
                return ActivateProStarsResult.UserNotFound;
            }

            // A gift is paid for someone else (GiftService), never Pro for the payer.
            if (Gifts.GiftService.TryParseStarsPayload(request.Payload, out _))
            {
                _logger.LogWarning("Gift payload {Payload} reached ActivateProStars; nothing activated", request.Payload);
                return ActivateProStarsResult.AlreadyPro;
            }

            var planInfo = request.Payload != null ? SubscriptionPlans.ByPayload(request.Payload) : null;
            var now = DateTime.UtcNow;
            var wasAlreadyPro = user.IsPro;

            if (!wasAlreadyPro)
            {
                user.IsPro = true;
                user.ProPurchasedAtUtc = now;
            }
            else
            {
                _logger.LogInformation("User {UserId} already has Pro, recording payment anyway",
                    request.UserId);
            }

            if (planInfo != null)
            {
                // A shorter plan bought on top of an active longer one only adds days (SubscriptionPlans.KeptPlan).
                var keptPlan = SubscriptionPlans.KeptPlan(user, planInfo.Plan, now);
                user.SubscriptionPlan = keptPlan;

                if (planInfo.Plan == SubscriptionPlan.Lifetime)
                {
                    user.SubscribedUntil = null; // null = no expiration for lifetime
                }
                else if (keptPlan == SubscriptionPlan.Lifetime)
                {
                    // Already Pro for good: days bought on top change nothing.
                }
                else if (planInfo.DurationDays.HasValue)
                {
                    // Extend from the latest of: now, existing paid expiry, remaining free trial.
                    // Trial-period purchases stack instead of forfeiting the trial days.
                    var startFrom = now;
                    if (user.SubscribedUntil.HasValue && user.SubscribedUntil.Value > startFrom)
                        startFrom = user.SubscribedUntil.Value;
                    if (!wasAlreadyPro && user.TrialEndsAtUtc > startFrom)
                        startFrom = user.TrialEndsAtUtc;
                    user.SubscribedUntil = startFrom.AddDays(planInfo.DurationDays.Value);
                }
            }

            // Record payment transaction for analytics and refunds
            if (planInfo != null && !string.IsNullOrEmpty(request.ChargeId))
            {
                var existing = await dbContext.Payments
                    .FirstOrDefaultAsync(p => p.TelegramPaymentChargeId == request.ChargeId, ct);

                if (existing == null)
                {
                    var amount = request.Amount ?? planInfo.StarsPrice;
                    dbContext.Payments.Add(new Payment
                    {
                        Id = Guid.NewGuid(),
                        UserId = user.Id,
                        TelegramPaymentChargeId = request.ChargeId!,
                        PayloadId = request.Payload ?? planInfo.PayloadId,
                        Plan = planInfo.Plan,
                        Amount = amount,
                        Currency = request.Currency ?? "XTR",
                        PurchasedAtUtc = now
                    });
                    await MarkDiscountUsedAsync(user.Id, planInfo, amount, now, ct);
                }
            }

            await dbContext.SaveChangesAsync(ct);

            _logger.LogInformation("Pro Stars activated for user {UserId} plan {Plan}",
                request.UserId, planInfo?.Plan.ToString() ?? "legacy");

            // AlreadyPro only when user was already Pro AND no new payment payload arrived
            // (extension payments still report Success).
            return wasAlreadyPro && request.Payload == null
                ? ActivateProStarsResult.AlreadyPro
                : ActivateProStarsResult.Success;
        }

        /// <summary>
        /// A payment at the discounted price uses up the one-time discount after «Дорого»
        /// (<see cref="Feedback.PaywallFollowUpService"/>): it stops applying, and the app event says the offer worked
        /// (<c>Value</c> — stars paid). The price itself is in <see cref="Payment.Amount"/>.
        /// </summary>
        private async Task MarkDiscountUsedAsync(Guid userId, SubscriptionPlanInfo plan, int amount, DateTime now, CancellationToken ct)
        {
            if (!PriceSchedule.IsDeclineDiscountPrice(plan, amount)) return;
            var discount = await dbContext.PaywallFollowUps.FirstOrDefaultAsync(
                f => f.UserId == userId && f.Kind == PaywallFollowUpKind.Discount && f.DoneAtUtc == null, ct);
            if (discount == null) return;

            discount.DoneAtUtc = now;
            dbContext.AppEvents.Add(Feedback.PaywallFollowUpService.NewEvent(
                userId, Feedback.PaywallFollowUpService.Steps.OfferUsed, amount, now));
        }
    }
}

public enum ActivateProStarsResult
{
    Success,
    AlreadyPro,
    UserNotFound
}
