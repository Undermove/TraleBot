using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Application.Common.Interfaces.MiniApp;
using Application.Onboarding;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.MiniApp.Queries;

public class GetMiniAppProfile : IRequest<GetMiniAppProfileResult>
{
    public required Guid UserId { get; init; }

    public class Handler(
        ITraleDbContext dbContext,
        IProgressCalculator progressCalculator)
        : IRequestHandler<GetMiniAppProfile, GetMiniAppProfileResult>
    {
        public async Task<GetMiniAppProfileResult> Handle(GetMiniAppProfile request, CancellationToken ct)
        {
            var user = await dbContext.Users
                .Include(u => u.Settings)
                .FirstOrDefaultAsync(u => u.Id == request.UserId, ct);

            if (user == null)
            {
                return new GetMiniAppProfileResult
                {
                    Authenticated = false
                };
            }

            var progress = await MiniAppHelpers.LoadOrCreateProgressAsync(dbContext, user.Id, ct);
            await dbContext.SaveChangesAsync(ct);

            var vocabCount = await dbContext.VocabularyEntries
                .Where(v => v.UserId == user.Id && v.Language == user.Settings.CurrentLanguage)
                .CountAsync(ct);

            var now = DateTime.UtcNow;
            // Entitlement state — single source of truth lives on User entity.
            var hasActivePro = user.HasActivePro(now);
            var isTrialActive = user.HasActiveTrial(now);
            var trialDaysLeft = user.TrialDaysLeft(now);
            var shouldShowReferralExtensionCta = user.ShouldShowReferralExtensionCta(now);

            // Owner has English fallback and debug tooling
            const long ownerTelegramId = 309149393;
            var isOwner = user.TelegramId == ownerTelegramId;

            // Contextual onboarding: the next gentle nudge for this user (or null), time-spread
            // so only one new hint surfaces per ~20h. The mini-app marks it seen when shown.
            var onboardingHint = OnboardingHints.ResolveActiveHint(
                OnboardingState.BuildSignals(progress, vocabCount),
                OnboardingState.Parse(progress.OnboardingHintsJson),
                now);

            // Came from a page of the site and has not chosen a level yet (never been past the first screen):
            // the mini-app opens what the page was about. See SeoLanding.
            var landing = string.IsNullOrEmpty(progress.Level) ? SeoLandings.Resolve(user.AcquisitionSource) : null;
            if (landing is { Kind: SeoLandingKind.Verb }
                && !await dbContext.Verbs.AnyAsync(v => v.Lemma == landing.VerbId, ct))
            {
                landing = landing.AsVerbsSection();
            }

            return new GetMiniAppProfileResult
            {
                Landing = landing,
                Authenticated = true,
                TelegramId = user.TelegramId,
                Language = user.Settings.CurrentLanguage.ToString(),
                VocabularyCount = vocabCount,
                Level = progress.Level,
                Progress = progressCalculator.SerializeProgress(progress),
                IsPro = hasActivePro,
                IsTrialActive = isTrialActive,
                TrialDaysLeft = trialDaysLeft,
                ShouldShowReferralExtensionCta = shouldShowReferralExtensionCta,
                SubscriptionPlan = user.SubscriptionPlan?.ToString(),
                SubscribedUntil = user.SubscribedUntil,
                IsOwner = isOwner,
                NotificationsEnabled = user.NotificationsEnabled,
                CourseMap = user.CourseMapEnabled,
                OnboardingHint = onboardingHint,
                UiHintsSeen = OnboardingState.UiHintsSeen(progress.OnboardingHintsJson)
            };
        }
    }
}

public class GetMiniAppProfileResult
{
    public bool Authenticated { get; init; }
    /// <summary>Where a first-time visitor from the site lands instead of the common first step; null — nowhere special.</summary>
    public SeoLanding? Landing { get; init; }
    public long TelegramId { get; init; }
    public string Language { get; init; }
    public int VocabularyCount { get; init; }
    public string Level { get; init; }
    public object Progress { get; init; }
    public bool IsPro { get; init; }
    public bool IsTrialActive { get; init; }
    public int TrialDaysLeft { get; init; }
    /// <summary>Mini-app should surface the "extend trial via referral" CTA in the banner/paywall.</summary>
    public bool ShouldShowReferralExtensionCta { get; init; }
    public string? SubscriptionPlan { get; init; }
    public DateTime? SubscribedUntil { get; init; }
    public bool IsOwner { get; init; }
    public bool NotificationsEnabled { get; init; }
    /// <summary>The owner switched the course map on for this person (see <see cref="Domain.Entities.User.CourseMapEnabled"/>).</summary>
    public bool CourseMap { get; init; }
    /// <summary>Active contextual-onboarding hint key for this user, or null. See Application.Onboarding.</summary>
    public string? OnboardingHint { get; init; }

    /// <summary>One-time interface hints the user has already seen (<c>ui:…</c> keys).</summary>
    public System.Collections.Generic.IReadOnlyList<string> UiHintsSeen { get; init; } = System.Array.Empty<string>();
}
