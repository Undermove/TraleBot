using System;
using System.Text.Json.Serialization;
using Application;
using Infrastructure;
using Infrastructure.Monitoring;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Persistence;
using Trale.Common;
using Trale.HostedServices;

var builder = WebApplication.CreateBuilder(args);

const string aspNetCoreEnvironment = "ASPNETCORE_ENVIRONMENT";
string environmentName = Environment.GetEnvironmentVariable(aspNetCoreEnvironment);

builder.Configuration.AddJsonFile("appsettings.json")
        .AddJsonFile($"appsettings.{environmentName}.json", optional: true)
        .AddEnvironmentVariables();

var configuration = builder.Configuration;

builder.Services
    .AddControllers()
    .AddJsonOptions(options=>
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()))
    .AddNewtonsoftJson();

builder.Services.AddApplication();
builder.Services.AddPersistence(configuration);

builder.Services.AddInfrastructure(configuration);
builder.Services.AddSingleton<Trale.MiniApp.MiniAppContentProvider>();
builder.Services.AddSingleton<Trale.MiniApp.ITraleMiniAppContentProvider>(sp => sp.GetRequiredService<Trale.MiniApp.MiniAppContentProvider>());
builder.Services.AddSingleton<Application.Common.Interfaces.MiniApp.IMiniAppContentProvider>(sp => sp.GetRequiredService<Trale.MiniApp.MiniAppContentProvider>());
builder.Services.AddScoped<Application.Common.Interfaces.MiniApp.IProgressCalculator, Trale.MiniApp.ProgressCalculator>();
builder.Services.AddSingleton<Application.DailyTask.ICourseCatalog, Trale.MiniApp.MiniAppCourseCatalog>();
// «Задание дня» with the gift of the day is open to everyone (25.11.2026), and since 27.11.2026 its daily reminder goes to
// everyone who studied lately — on prod only: the stand's bot writes just to the listed people (the owner).
var isStand = Microsoft.Extensions.Hosting.HostEnvironmentEnvExtensions.IsEnvironment(builder.Environment, "local")
              || Microsoft.Extensions.Hosting.HostEnvironmentEnvExtensions.IsDevelopment(builder.Environment);
builder.Services.AddSingleton(sp =>
{
    var bot = sp.GetRequiredService<Infrastructure.Telegram.BotConfiguration>();
    var owner = bot.OwnerTelegramId != 0 ? bot.OwnerTelegramId : Trale.MiniApp.MiniAppCourseCatalog.DefaultOwnerTelegramId;
    return new Application.DailyTask.DailyTaskAudience(everyone: true, [owner], pushEveryone: !isStand);
});
builder.Services.AddSingleton<Application.Common.Interfaces.MiniApp.IAlphabetLessonWords, Trale.MiniApp.AlphabetLessonWords>();
builder.Services.AddSingleton<Application.Common.Interfaces.MiniApp.IIntroLessonWords, Trale.MiniApp.IntroLessonWords>();
builder.Services.AddSingleton<Application.DailyTask.ITreasureCatalog, Trale.MiniApp.TreasureCatalog>();
builder.Services.AddHostedService<CreateWebhook>();
builder.Services.AddHostedService<SeedVerbCatalog>();
builder.Services.AddHostedService<LoadVerbStories>();
builder.Services.AddHostedService<IdempotencyCleanupService>();
builder.Services.AddHostedService<Trale.HostedServices.PendingReferralsWorker>();
builder.Services.AddHostedService<ReturnPushWorker>();
builder.Services.AddHostedService<HourlyNotificationWorker>();
builder.Services.AddHostedService<CampaignSendWorker>();
builder.Services.AddSingleton(new Application.MiniApp.PriceSchedule());
// New Year promo «Подари грузинский»: until 7 January 2027, 23:59 Tbilisi.
builder.Services.AddSingleton(new Application.Gifts.GiftPromo());
builder.Services.AddHostedService<FinishTranslationsOnShutdown>();

// The address is 1402 everywhere (Docker, k8s, the dev bot). A second local instance — the real
// end-to-end suite, scripts/dev/run-real-e2e.sh — overrides it with configuration key "HostUrls"
// (env HostUrls=http://localhost:1411). Deliberately not ASPNETCORE_URLS: an image or a shell that
// happens to set it must not move the production port.
var hostUrls = builder.Configuration["HostUrls"];
builder.WebHost.UseUrls(string.IsNullOrWhiteSpace(hostUrls) ? "http://*:1402/" : hostUrls);
var app = builder.Build();

app.UsePrometheus();

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;

    try
    {
        var botDbContext = services.GetRequiredService<TraleDbContext>();
        await botDbContext.Database.MigrateAsync();
    }
    catch (Exception ex)
    {
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while migrating or initializing the database");
    }
}

app.UseMiddleware<ExceptionsMiddleware>();

// /verbs → /verbs/ is ours to do: the built-in redirect writes an absolute address with the scheme
// this process sees, and behind the proxy that is http — one more hop for every such link.
app.UseTrailingSlashRedirect();
app.UseDefaultFiles(new DefaultFilesOptions { RedirectToAppendTrailingSlash = false });
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = context =>
    {
        // Comic frames (/stories/<id>/<hash>/f1-800.webp) and the mini-app build (/assets/index-<hash>.js) live
        // under a content hash: the same URL never serves different bytes, so the browser may keep them for good.
        var path = context.Context.Request.Path;
        if (path.StartsWithSegments("/stories") || path.StartsWithSegments("/assets"))
        {
            context.Context.Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        }
        // A page names the build by its hash. Kept without asking, an old page after a release points at a
        // build that is gone, and the mini-app opens on a blank screen until reloaded — so pages are checked
        // every time (an unchanged one comes back as a short 304).
        else if (context.File.Name.EndsWith(".html", StringComparison.OrdinalIgnoreCase))
        {
            context.Context.Response.Headers.CacheControl = "no-cache";
        }
    }
});

app.MapControllers();
await app.RunAsync();

// ReSharper disable once ClassNeverInstantiated.Global
public partial class Program { }