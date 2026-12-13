using System.Reflection;
using Application.Achievements.Services;
using Application.Admin;
using Application.Achievements.Services.Checkers;
using Application.Common.Interfaces.Achievements;
using Application.MiniApp.Commands;
using Application.MiniApp.Queries;
using Application.MiniApp.Services;
using Application.Common.Interfaces;
using Application.Notifications;
using Application.Notifications.Holidays;
using Application.Quizzes.Services;
using Application.Translation;
using Application.Translation.Languages;
using Application.Verbs;
using Domain.Quiz;
using Microsoft.Extensions.DependencyInjection;

namespace Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

        services.AddTransient<IQuizCreator, QuizCreator>();
        services.AddTransient<IQuizVocabularyEntriesAdvisor, QuizVocabularyEntriesAdvisor>();

        // Daily-return push targeting (#940). Bound to the interface the worker resolves.
        services.AddScoped<DailyReturnNotificationService>();
        services.AddScoped<IDailyReturnNotificationService>(
            sp => sp.GetRequiredService<DailyReturnNotificationService>());

        // Streak-milestone push (epic #894, §82, #995). HourlyNotificationWorker resolves the
        // interface; the concrete type is exposed too so tests / future direct callers can grab it.
        services.AddScoped<StreakNotificationService>();
        services.AddScoped<IStreakNotificationService>(
            sp => sp.GetRequiredService<StreakNotificationService>());

        // Coins-stale push (epic #894, §82, #994). Same registration shape as the streak service
        // so HourlyNotificationWorker can fan it out via DispatchSafelyAsync<ICoinsNotificationService>.
        services.AddScoped<CoinsNotificationService>();
        services.AddScoped<ICoinsNotificationService>(
            sp => sp.GetRequiredService<CoinsNotificationService>());

        // One reminder to a newcomer who started the bot and never opened the mini-app.
        services.AddScoped<FirstOpenReminderService>();
        services.AddScoped<IFirstOpenReminderService>(
            sp => sp.GetRequiredService<FirstOpenReminderService>());

        // Days 1, 3 and 7 of a newcomer who opened the mini-app: the next lesson to take.
        services.AddScoped<FirstWeekNudgeService>();
        services.AddScoped<IFirstWeekNudgeService>(
            sp => sp.GetRequiredService<FirstWeekNudgeService>());

        // Holiday catalog (#894 / #992). Pure stateless lookup — singleton.
        services.AddSingleton<IHolidayCalendarService, HolidayCalendarService>();

        // Holiday push dispatcher (#894 / §82, #993). Reads today's Tbilisi holiday from
        // the calendar service and fans out the celebratory push to opted-in active users
        // with a 24h per-day cooldown.
        services.AddScoped<HolidayNotificationService>();
        services.AddScoped<IHolidayNotificationService>(
            sp => sp.GetRequiredService<HolidayNotificationService>());

        services.AddTransient<ILanguageTranslator, LanguageTranslator>();
        services.AddScoped<ITranslationModule, EnglishTranslationModule>();
        // Georgian goes through the pipeline (verb base → cache → agents → the old module); the old
        // module stays registered as itself — it is the pipeline's last step and its fallback.
        services.AddScoped<GeorgianTranslationModule>();
        services.AddScoped<ITranslationModule, Translation.Pipeline.GeorgianTranslationPipeline>();
        services.AddScoped<Translation.Cache.TranslationCache>();
        services.AddScoped<Translation.Pipeline.VerbProposalResolver>();
        services.AddScoped<Translation.Pipeline.VerbGenerationService>();
        services.AddScoped<Translation.Pipeline.VerbRegenerationService>();
        services.AddScoped<Translation.Pipeline.ModelBudget>();
        services.AddScoped<Translation.Pipeline.TranslationRequester>();
        services.AddSingleton<TranslationJobs>();
        services.AddScoped<VerbBaseSearch>();
        services.AddSingleton<IVerbLexicon>(_ => VerbLexicon.Load(Path.Combine(AppContext.BaseDirectory, "Verbs")));
        services.AddScoped<RuntimeVerbStore>();
        services.AddScoped<VerbReplyHintQuery>();
        services.AddScoped<VerbTranslationCardQuery>();
        
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, BasicSmallTalkerChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, AdvancedSmallTalkerChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, YoungEggheadChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, StartingQuizzerChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, PerfectionistChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, SolverChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, JustAskChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, KnowByMyselfChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, MedalistChecker>(); 
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, SilverPrizeWinnerChecker>(); 
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, KingOfScoreChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, AmethystChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, EmeraldChecker>();
        services.AddScoped<IAchievementChecker<IAchievementTrigger>, MyselfVocabularyChecker>();
        services.AddTransient<IAchievementsService, AchievementsService>();

        // MiniApp services (per ARCHITECTURE.md, no MediatR)
        services.AddScoped<GetActivityDaysQuery>();
        services.AddScoped<GetUserVocabularyQuery>();
        services.AddScoped<VerbCatalogSeeder>();
        services.AddScoped<VerbQueries>();
        services.AddScoped<LessonVerbAnnotator>();
        services.AddScoped<DictionaryVerbsQuery>();
        services.AddScoped<VerbProgressService>();
        services.AddScoped<DailyTask.DailyTaskService>();
        // Today's "new" counts once it is done: lessons and verb sessions report it where they are saved.
        services.AddScoped<DailyTask.DailyOfferTracker>();
        services.AddScoped<Common.Interfaces.MiniApp.ILearningMilestones>(sp => sp.GetRequiredService<DailyTask.DailyOfferTracker>());
        services.AddScoped<DailyTask.DailyGiftService>();
        // «Рубеж A1»: the course exam — attempts, result, the date of the pass.
        services.AddScoped<Exams.CourseExamService>();
        // «Задание дня»: the daily reminder; HourlyNotificationWorker ticks it.
        services.AddScoped<DailyTask.DailyTaskReminderService>();
        services.AddScoped<DailyTask.IDailyTaskReminderService>(
            sp => sp.GetRequiredService<DailyTask.DailyTaskReminderService>());
        services.AddScoped<VerbLearningService>();
        services.AddScoped<MyVerbsQuery>();
        services.AddScoped<ModelMadeVerbsQuery>();
        services.AddScoped<VerbTenseReviewService>();
        services.AddScoped<VerbVerificationBackfill>();
        services.AddScoped<VerbQuizCreditService>();
        services.AddSingleton<VerbStoryCatalog>();
        services.AddSingleton(_ => VerbLevelCatalog.Load(Path.Combine(AppContext.BaseDirectory, "Verbs", "levels.json")));
        services.AddSingleton(_ => VerbFamilyCatalog.Load(Path.Combine(AppContext.BaseDirectory, "Verbs", "families.json")));
        services.AddScoped<VerbFamilyQuery>();
        services.AddScoped<VerbSectionQuery>();
        services.AddScoped<RecordVerbSectionVisitService>();
        services.AddScoped<Waitlist.JoinWaitlistService>();
        services.AddScoped<FeedTreatService>();

        // Acquisition attribution (per ARCHITECTURE.md, no MediatR)
        services.AddScoped<RecordAcquisitionSourceService>();

        // Referral services (per ARCHITECTURE.md, no MediatR)
        services.AddScoped<RecordReferralLinkService>();
        services.AddScoped<TryActivateReferralService>();
        services.AddScoped<ProcessPendingReferralsService>();
        services.AddScoped<GetReferralInfoQuery>();

        // Admin queries (services per ARCHITECTURE.md, no MediatR)
        services.AddScoped<GetAdminStatsQuery>();
        services.AddScoped<GetUserSignupsTimeseriesQuery>();
        services.AddScoped<GetRecentUsersQuery>();
        services.AddScoped<GetUserDetailQuery>();
        services.AddScoped<GetAdminOverviewQuery>();
        services.AddScoped<GetAdminUsersQuery>();
        services.AddScoped<GetAdminPaymentsQuery>();
        services.AddScoped<GrantProService>();
        services.AddScoped<CardPayments.CardPaymentService>();
        services.AddScoped<Gifts.GiftService>();
        services.AddScoped<CardPayments.ICardPaymentReminderService, CardPayments.CardPaymentReminderService>();
        services.AddScoped<RevokeProService>();
        services.AddScoped<CourseMapAccessService>();
        services.AddScoped<BroadcastService>();
        services.AddScoped<BroadcastCampaignService>();
        services.AddScoped<Application.Feedback.UserFeedbackService>();
        // After an answer to «Что смутило?»: the discount, the reminder in three days (hourly worker).
        services.AddScoped<Application.Feedback.PaywallFollowUpService>();
        services.AddScoped<Application.Feedback.IPaywallReminderService>(
            sp => sp.GetRequiredService<Application.Feedback.PaywallFollowUpService>());
        services.AddScoped<Application.Feedback.FeedbackReplyService>();

        return services;
    }
}