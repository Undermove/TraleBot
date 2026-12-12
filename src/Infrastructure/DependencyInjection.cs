using Application.Common;
using Application.Common.Exceptions;
using Application.Common.Interfaces;
using Application.Common.Interfaces.TranslationService;
using Application.MiniApp.Commands;
using Infrastructure.BackgroundJobs;
using Infrastructure.Logging;
using Infrastructure.Telegram.Services;
using Infrastructure.Monitoring;
using Infrastructure.Telegram;
using Infrastructure.Telegram.BotCommands;
using Infrastructure.Telegram.BotCommands.GeorgianModule;
using Infrastructure.Telegram.BotCommands.GeorgianModule.VerbsOfMovement;
using Infrastructure.Telegram.BotCommands.GeorgianModule.VerbsOfMovement.Lessons;
using Infrastructure.Telegram.BotCommands.GeorgianModule.VerbsOfMovement.Quiz;
using Infrastructure.Telegram.BotCommands.PaymentCommands;
using Infrastructure.Telegram.BotCommands.Quiz;
using Infrastructure.Telegram.BotCommands.TranslateCommands;
using Infrastructure.Telegram.Models;
using Infrastructure.Services;
using Infrastructure.Translation;
using Infrastructure.Translation.Agent;
using Infrastructure.Translation.GoogleTranslation;
using Infrastructure.Translation.OpenAiTranslation;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using OpenTelemetry.Metrics;
using Persistence;
using Telegram.Bot;

namespace Infrastructure;

public static class DependencyInjection
{
    /// <summary>The owner when <c>BotConfiguration:OwnerTelegramId</c> is not set — the same fallback the admin uses.</summary>
    private const long DefaultOwnerTelegramId = 309149393;

    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddScoped<ITraleDbContext>(provider => provider.GetService<TraleDbContext>() ?? throw new InvalidOperationException());
        services.AddMemoryCache();

        services.Configure<OpenAiConfig>(configuration.GetSection(OpenAiConfig.Name));
        services.Configure<GoogleApiConfig>(configuration.GetSection(GoogleApiConfig.Name));
        services.AddTransient<IGoogleApiTranslator, GoogleApiTranslator>();
        services.AddTransient<IParsingEnglishTranslator, WooordHuntParsingEnglishParsingEnglishTranslator>();
        services.AddTransient<IParsingUniversalTranslator, GlosbeParsingTranslationService>();
        services.AddTransient<IDictionaryLookup, GlosbeParsingTranslationService>();
        services.AddTransient<IAiTranslationService, OpenAiAzureTranslationService>();
        services.AddTranslationAgent(configuration);
        services.AddJobQueue();
        services.AddSingleton<Application.Translation.ITranslationReplies, BotTranslationReplies>();
        services.AddHttpClient();

        services.AddSingleton<IPrometheusResolver, PrometheusResolver>();
        services.AddSingleton<MonetizationMetrics>();
        services.AddOpenTelemetry()
            .WithMetrics(builder =>
            {
                builder.AddAspNetCoreInstrumentation();
                builder.AddHttpClientInstrumentation();
                builder.AddRuntimeInstrumentation();
                //builder.AddProcessInstrumentation();
                builder.AddPrometheusExporter();
                builder.AddMeter("Microsoft.AspNetCore.Hosting", "Microsoft.AspNetCore.Server.Kestrel");
                builder.AddMeter(MonetizationMetrics.MeterName);
            });
        
        var botConfig = configuration.GetSection(BotConfiguration.Configuration).Get<BotConfiguration>();
        if (botConfig == null)
        {
            throw new ConfigurationException(nameof(BotConfiguration));
        }
        services.AddSingleton(botConfig);
        // Paying for Pro by a bank transfer on the site (tralebot.com/pay); the owner approves in the bot.
        services.AddSingleton(configuration.GetSection(Application.CardPayments.CardPaymentOptions.Section)
            .Get<Application.CardPayments.CardPaymentOptions>() ?? new Application.CardPayments.CardPaymentOptions());
        services.AddSingleton(provider => new Application.CardPayments.CardPaymentOwner(
            provider.GetRequiredService<BotConfiguration>().OwnerTelegramId is var owner and not 0 ? owner : DefaultOwnerTelegramId,
            provider.GetRequiredService<BotConfiguration>().BotName));
        services.AddScoped<Application.CardPayments.ICardPaymentMessenger, TelegramCardPaymentMessenger>();
        // After the secrets above are registered: every log record is masked before it reaches a provider.
        services.AddLogSecretRedaction();
        // The Bot API URL carries the bot token, so this client must not use the default HttpClient
        // loggers (they print the URL): TelegramHttpLogger writes method, status and duration instead.
        services.AddSingleton<TelegramHttpLogger>();
        services.AddHttpClient(TelegramHttpLogger.HttpClientName)
            .RemoveAllLoggers()
            .AddLogger<TelegramHttpLogger>()
            .AddTypedClient<ITelegramBotClient>((httpClient, _) =>
            {
                TelegramBotClientOptions options = new(botConfig.Token.Trim());
                return new TelegramBotClient(options, httpClient);
            });

        services.AddScoped<IUserNotificationService, TelegramNotificationService>();
        services.AddScoped<IIdempotencyService, IdempotencyService>();
        services.AddScoped<ITelegramRefundClient, TelegramRefundClient>();
        services.AddScoped<Application.Admin.ITelegramMessageSender, Infrastructure.Telegram.Services.TelegramMessageSender>();
        services.AddScoped<Application.Admin.ICampaignMessageSender, Infrastructure.Telegram.Services.TelegramMessageSender>();
        services.AddScoped<Application.Feedback.IFeedbackReplySender, Infrastructure.Telegram.Services.TelegramMessageSender>();
        
        // Georgian quiz services
        services.AddScoped<IGeorgianQuizSessionService, GeorgianQuizSessionService>();
        services.AddSingleton<IGeorgianQuestionsLoaderFactory, GeorgianQuestionsLoaderFactory>();

        services.AddScoped<IDialogProcessor, TelegramDialogProcessor>();
        services.AddScoped<Infrastructure.Telegram.Inline.InlineTranslation>();
        services.AddScoped<IBotCommand, StartCommand>();
        services.AddScoped<IBotCommand, StopCommand>();
        // Before everything that reads the text as a word or a quiz answer: a button press is never one.
        services.AddScoped<IBotCommand, SurveyAnswerCommand>();
        services.AddScoped<IBotCommand, CardPaymentDecisionCommand>();
        services.AddScoped<IBotCommand, HelpCommand>();
        services.AddScoped<IBotCommand, HowToCommand>();
        services.AddScoped<IBotCommand, MenuCommand>();
        services.AddScoped<IBotCommand, CloseMenuCommand>();
        services.AddScoped<IBotCommand, AcceptStarsCheckoutCommand>();
        services.AddScoped<IBotCommand, ActivateProOnStarsPaymentCommand>();
        services.AddScoped<IBotCommand, AcceptCheckoutCommand>();
        services.AddScoped<IBotCommand, PayCommand>();
        services.AddScoped<IBotCommand, RequestInvoiceCommand>();
        services.AddScoped<IBotCommand, OfferTrialCommand>();
        services.AddScoped<IBotCommand, ActivateTrialCommand>();
        services.AddScoped<IBotCommand, VocabularyCommand>();
        services.AddScoped<IBotCommand, AchievementsCommand>();
        services.AddScoped<IBotCommand, NotificationsCommand>();
        services.AddScoped<IBotCommand, QuizCommand>();
        services.AddScoped<IBotCommand, ShowExampleCommand>();
        services.AddScoped<IBotCommand, StartQuizBotCommand>();
        services.AddScoped<IBotCommand, SetInitialLanguage>();
        services.AddScoped<IBotCommand, StopQuizBotCommand>();
        services.AddScoped<IBotCommand, RemoveEntryCommand>();
        services.AddScoped<IBotCommand, CheckQuizAnswerBotCommand>();
        services.AddScoped<IBotCommand, ChangeCurrentLanguageMenuCommand>();
        services.AddScoped<IBotCommand, ChangeCurrentLanguageCommand>();
        services.AddScoped<IBotCommand, ChangeCurrentLanguageAndDeleteVocabularyCommand>();
        services.AddScoped<IBotCommand, ChangeTranslationLanguageCommand>();
        services.AddScoped<IBotCommand, TranslateAndDeleteVocabularyCommand>();
        services.AddScoped<IBotCommand, TranslateToAnotherLanguageAndChangeCurrentLanguageBotCommand>();
        services.AddScoped<IBotCommand, TranslateManuallyCommand>();
        services.AddScoped<IBotCommand, TranslateCommand>();
        services.AddScoped<IBotCommand, GeorgianRepetitionModulesCommand>();
        services.AddScoped<IBotCommand, GeorgianVerbsOfMovementCommand>();
        services.AddScoped<IBotCommand, GeorgianVerbsLessonCommand>();
        for (var lessonId = 1; lessonId <= 11; lessonId++)
        {
            var capturedId = lessonId;
            services.AddScoped<IBotCommand>(sp => new GeorgianVerbsQuizStartCommand(
                capturedId,
                sp.GetRequiredService<ITelegramBotClient>(),
                sp.GetRequiredService<IGeorgianQuizSessionService>(),
                sp.GetRequiredService<IGeorgianQuestionsLoaderFactory>()));
        }
        services.AddScoped<IBotCommand, GeorgianVerbsQuizAnswerCommand>();
        return services;
    }
}