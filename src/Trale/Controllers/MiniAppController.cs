using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Application.Common.Interfaces.MiniApp;
using Application.DailyTask;
using Application.Exams;
using Application.Gifts;
using Application.MiniApp;
using Application.MiniApp.Commands;
using Application.MiniApp.Queries;
using Application.MiniApp.Services;
using Application.Translation;
using Application.Translation.Pipeline;
using Application.Verbs;
using Application.VocabularyEntries.Commands.TranslateAndCreateVocabularyEntry;
using Domain.Entities;
using Infrastructure.Monitoring;
using Infrastructure.Telegram;
using Infrastructure.Telegram.BotCommands.PaymentCommands;
using MediatR;
using Infrastructure.Telegram.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Telegram.Bot;
using Telegram.Bot.Types.Payments;
using Trale.MiniApp;
using Trale.Services;

namespace Trale.Controllers;

[ApiController]
[Route("api/miniapp")]
public class MiniAppController : Controller
{
    private const string InitDataHeader = "X-Telegram-Init-Data";

    private const int StarsProPrice = 150;

    /// <summary>
    /// Telegram user IDs that get a symbolic 1-star price on all subscription plans —
    /// used exclusively to validate the end-to-end Stars checkout flow against real
    /// Telegram infrastructure without paying full fare each time. All other users
    /// see the normal <see cref="SubscriptionPlans"/> prices.
    /// </summary>
    private static readonly HashSet<long> TestPricingTelegramIds = new()
    {
        309149393, // owner
        866427565,
    };

    private const int TestPricingStars = 1;

    private readonly IGeorgianQuestionsLoaderFactory _questionsLoaderFactory;
    private readonly ITraleDbContext _dbContext;
    private readonly BotConfiguration _botConfig;
    private readonly ITraleMiniAppContentProvider _content;
    private readonly IMediator _mediator;
    private readonly ITelegramBotClient _telegramBotClient;
    private readonly MonetizationMetrics _metrics;
    private readonly ILogger<MiniAppController> _logger;
    private readonly FeedTreatService _feedTreatService;
    private readonly RecordAcquisitionSourceService _acquisitionRecorder;

    public MiniAppController(
        IGeorgianQuestionsLoaderFactory questionsLoaderFactory,
        ITraleDbContext dbContext,
        BotConfiguration botConfig,
        ITraleMiniAppContentProvider content,
        IMediator mediator,
        ITelegramBotClient telegramBotClient,
        MonetizationMetrics metrics,
        ILogger<MiniAppController> logger,
        FeedTreatService feedTreatService,
        RecordAcquisitionSourceService acquisitionRecorder)
    {
        _questionsLoaderFactory = questionsLoaderFactory;
        _dbContext = dbContext;
        _botConfig = botConfig;
        _content = content;
        _mediator = mediator;
        _telegramBotClient = telegramBotClient;
        _metrics = metrics;
        _logger = logger;
        _feedTreatService = feedTreatService;
        _acquisitionRecorder = acquisitionRecorder;
    }

    [HttpGet("ping")]
    public IActionResult Ping() => Ok(new { ok = true, ts = DateTime.UtcNow });

    [HttpGet("content")]
    public IActionResult GetContent()
    {
        var catalog = _content.GetCatalog();
        return Ok(new
        {
            botUsername = _botConfig.BotName,
            miniAppEnabled = _botConfig.MiniAppEnabled,
            modules = catalog.Modules
        });
    }

    [HttpGet("modules/{moduleId}/lessons/{lessonId:int}/questions")]
    public async Task<IActionResult> GetModuleLessonQuestions(
        string moduleId,
        int lessonId,
        [FromServices] LessonVerbAnnotator verbAnnotator,
        CancellationToken ct)
    {
        // Legacy "alphabet" module uses the in-memory letter generator (7 auto-chunked lessons).
        // "alphabet-progressive" has its own curated lesson JSONs in Lessons/GeorgianAlphabetProgressive (11 letter lessons + word lessons 12+)
        // and flows through the generic ModuleRegistry path below — keeping the two in sync is
        // why lessons 8–10 used to 404.
        if (moduleId == "alphabet")
        {
            var alphabetQuestions = _content.GetAlphabetLessonQuestions(lessonId);
            if (alphabetQuestions.Count == 0)
            {
                return NotFound(new { error = "Unknown alphabet lesson" });
            }
            return Ok(alphabetQuestions);
        }

        var moduleDef = ModuleRegistry.Get(moduleId);
        if (moduleDef != null)
        {
            if (lessonId < 1 || lessonId > moduleDef.MaxLessons)
            {
                return NotFound(new { error = "Unknown lesson" });
            }
            var loader = _questionsLoaderFactory.CreateForModuleLesson(moduleDef.Directory, lessonId);
            var questions = loader.LoadQuestions();
            // Verbs are a layer over lessons too: a question that contains a known verb form carries
            // its parse, and the mini-app offers the verb card once the question is answered.
            var verbHits = await verbAnnotator.AnnotateAsync(
                await ResolveUserAsync(ct), questions.Select(LessonQuestionVerbs.ToTexts).ToList(), ct);
            return Ok(MapQuestions(questions, verbHits));
        }

        return NotFound(new { error = "Unknown module" });
    }

    /// <summary>
    /// The learner's Telegram profile photo for the avatar, when the mini-app did not get <c>photo_url</c> from Telegram.
    /// Fetched through the Bot API and served from here: the Telegram file link carries the bot token. Cached for a few
    /// hours per person; 404 — no photo, or the person's privacy settings hide it from bots.
    /// </summary>
    [HttpGet("me/photo")]
    public async Task<IActionResult> GetMyPhoto([FromServices] IMemoryCache cache, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });

        var key = $"tg-photo:{user.TelegramId}";
        if (!cache.TryGetValue(key, out byte[]? bytes))
        {
            bytes = null;
            try
            {
                var photos = await _telegramBotClient.GetUserProfilePhotosAsync(user.TelegramId, limit: 1, cancellationToken: ct);
                // The smallest size that still looks sharp in a 44 px circle on a retina screen.
                var size = photos.Photos.FirstOrDefault()?.OrderBy(p => p.Width).FirstOrDefault(p => p.Width >= 150)
                           ?? photos.Photos.FirstOrDefault()?.MaxBy(p => p.Width);
                if (size != null)
                {
                    var file = await _telegramBotClient.GetFileAsync(size.FileId, ct);
                    if (file.FilePath != null)
                    {
                        using var ms = new System.IO.MemoryStream();
                        await _telegramBotClient.DownloadFileAsync(file.FilePath, ms, ct);
                        bytes = ms.ToArray();
                    }
                }
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                _logger.LogInformation(ex, "Profile photo of {TelegramId} was not fetched", user.TelegramId);
            }

            cache.Set(key, bytes, TimeSpan.FromHours(bytes == null ? 1 : 6));
        }

        if (bytes == null) return NotFound();
        Response.Headers.CacheControl = "private, max-age=21600";
        return File(bytes, "image/jpeg");
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMe(CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Ok(new { authenticated = false });
        }

        var result = await _mediator.Send(new GetMiniAppProfile
        {
            UserId = user.Id
        }, ct);

        return Ok(new
        {
            authenticated = result.Authenticated,
            telegramId = result.TelegramId,
            language = result.Language,
            vocabularyCount = result.VocabularyCount,
            level = result.Level,
            progress = result.Progress,
            isPro = result.IsPro,
            isTrialActive = result.IsTrialActive,
            trialDaysLeft = result.TrialDaysLeft,
            shouldShowReferralExtensionCta = result.ShouldShowReferralExtensionCta,
            subscriptionPlan = result.SubscriptionPlan,
            subscribedUntil = result.SubscribedUntil,
            hasAccess = result.IsPro || result.IsTrialActive,
            isOwner = result.IsOwner,
            // The owner switched the new course map on for this person (admin user card) — on all their devices.
            courseMap = result.CourseMap,
            onboardingHint = result.OnboardingHint,
            // A first-time visitor from a page of the site: what to open instead of the common first step (seoLanding.ts).
            landing = result.Landing == null ? null : new
            {
                kind = result.Landing.Kind.ToString().ToLowerInvariant(),
                verbId = result.Landing.VerbId,
                moduleId = result.Landing.ModuleId,
                source = result.Landing.Source
            },
            // One-time interface hints already seen — so they do not come back after a reload or on another device.
            uiHintsSeen = result.UiHintsSeen
        });
    }

    [HttpGet("plans")]
    public async Task<IActionResult> GetPlans([FromServices] PriceSchedule prices, [FromServices] GiftPromo giftPromo, CancellationToken ct)
    {
        // Resolve caller so whitelisted test users see the 1⭐ test price in the
        // plan cards, matching what Purchase() will then charge them. Anonymous /
        // unresolved callers fall through to normal SubscriptionPlans prices.
        var user = await ResolveUserAsync(ct);
        var applyTestPricing = user != null && TestPricingTelegramIds.Contains(user.TelegramId);
        var now = DateTime.UtcNow;
        var quote = user != null
            ? await prices.QuoteAsync(_dbContext, user, now, ct)
            : new PriceQuote(prices, now, false, null, null);

        var plans = SubscriptionPlans.All.Select(p => new
        {
            id = p.Plan.ToString(),
            payloadId = p.PayloadId,
            // While the gift promo runs, half a year and a year cost no more than the gift price (GiftPromo.SelfPrice).
            stars = applyTestPricing ? TestPricingStars : giftPromo.SelfPrice(p.Plan, quote.Price(p), now),
            // The price for everyone after the rise — a card shows it crossed out when this person pays less.
            regularStars = SubscriptionPlans.RaisedPrice(p),
            // This person's price without the discount after «Дорого» — crossed out while the discount runs.
            fullStars = applyTestPricing ? TestPricingStars : Math.Max(quote.FullPrice(p), giftPromo.SelfPrice(p.Plan, quote.Price(p), now)),
            durationDays = p.DurationDays,
            title = p.Title,
            description = p.Description
        });
        return Ok(new
        {
            plans,
            // Until the rise — when prices go up; null after it.
            pricesRiseAtUtc = prices.HasRisen(now) ? (DateTime?)null : prices.RiseAtUtc,
            // Paid before the rise: the old prices stay for good, and the paywall thanks them.
            keepsOldPrices = quote.KeepsOldPrices,
            // The old prices for a while, offered to a newcomer who studies in earnest; null — no offer running.
            offerEndsAtUtc = quote.OfferEndsAtUtc,
            // The one-time discount after «Дорого» (PaywallFollowUpService); null — none running.
            discountEndsAtUtc = quote.DiscountEndsAtUtc,
            discountPercent = PriceSchedule.DeclineDiscountPercent,
            // The gift promo: until when (a banner with the countdown on the paywall); null after it.
            giftPromoEndsAtUtc = giftPromo.IsOn(now) ? giftPromo.EndsAtUtc : (DateTime?)null,
            serverNowUtc = now
        });
    }

    public class PurchaseRequest
    {
        public string Plan { get; set; } = string.Empty;
    }

    public class RefundRequest
    {
        public string? ChargeId { get; set; }
    }

    [HttpPost("refund")]
    public async Task<IActionResult> Refund([FromBody] RefundRequest req, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await _mediator.Send(new RefundProStars
        {
            UserId = user.Id,
            ChargeId = req.ChargeId
        }, ct);

        if (result == RefundProStarsResult.Success)
        {
            _metrics.RefundSucceeded.Add(1);
        }
        else
        {
            _metrics.RefundFailed.Add(1, new KeyValuePair<string, object?>("reason", result.ToString()));
        }

        return result switch
        {
            RefundProStarsResult.Success => Ok(new { ok = true }),
            RefundProStarsResult.PaymentNotFound => NotFound(new { error = "payment_not_found" }),
            RefundProStarsResult.AlreadyRefunded => BadRequest(new { error = "already_refunded" }),
            RefundProStarsResult.RefundWindowExpired => BadRequest(new { error = "refund_window_expired" }),
            RefundProStarsResult.TelegramError => StatusCode(502, new { error = "telegram_error" }),
            _ => StatusCode(500, new { error = "unknown" })
        };
    }

    [HttpPost("purchase")]
    public async Task<IActionResult> Purchase([FromBody] PurchaseRequest req, [FromServices] PriceSchedule prices,
        [FromServices] GiftPromo giftPromo, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        // Active-Pro users skip invoice creation; expired-Pro users CAN re-purchase to renew.
        if (user.HasActivePro())
        {
            return Ok(new { ok = true, alreadyPro = true });
        }

        if (!Enum.TryParse<SubscriptionPlan>(req.Plan, true, out var planEnum))
        {
            return BadRequest(new { error = "invalid_plan" });
        }

        var plan = SubscriptionPlans.ByPlan(planEnum);
        if (plan == null)
        {
            return BadRequest(new { error = "invalid_plan" });
        }

        // The price is decided here, from what the server knows — old prices, the old-prices offer, the discount
        // after «Дорого» and its end — never from the client.
        var now = DateTime.UtcNow;
        var quote = await prices.QuoteAsync(_dbContext, user, now, ct);
        plan = plan with { StarsPrice = giftPromo.SelfPrice(plan.Plan, quote.Price(plan), now) };

        if (TestPricingTelegramIds.Contains(user.TelegramId))
        {
            _logger.LogWarning(
                "Test pricing applied: user {TelegramId} ({UserId}) purchasing {Plan} at {Stars}⭐ instead of {OriginalStars}⭐",
                user.TelegramId, user.Id, plan.Plan, TestPricingStars, plan.StarsPrice);
            plan = plan with { StarsPrice = TestPricingStars };
        }

        try
        {
            // Create invoice link so that Telegram WebApp can open it natively inside the mini-app
            // via Telegram.WebApp.openInvoice(url).
            var link = await _telegramBotClient.CreateInvoiceLinkAsync(
                title: $"Про-доступ — {plan.Title}",
                description: plan.Description,
                payload: plan.PayloadId,
                providerToken: "",
                currency: "XTR",
                prices: new[] { new LabeledPrice(plan.Title, plan.StarsPrice) },
                cancellationToken: ct);

            _metrics.InvoiceCreated.Add(1, new KeyValuePair<string, object?>("plan", plan.Plan.ToString()));

            _logger.LogInformation("Stars invoice link created for user {UserId} plan {Plan}",
                user.Id, plan.Plan);
            await RecordStarsInvoiceAsync(user.Id, plan.Plan, ct);

            return Ok(new { ok = true, invoiceLink = link });
        }
        catch (Exception ex)
        {
            _metrics.PurchaseFailed.Add(1, new KeyValuePair<string, object?>("stage", "invoice_create"));
            _logger.LogError(ex, "Failed to create Stars invoice link for user {UserId}", user.Id);
            return StatusCode(500, new { error = "invoice_failed" });
        }
    }

    /// <summary>
    /// A try to buy with Stars, for the card page: whoever tried before the rise keeps the old prices there
    /// (<see cref="PriceSchedule.StarsInvoiceEvent"/>). Never fails the purchase.
    /// </summary>
    private async Task RecordStarsInvoiceAsync(Guid userId, SubscriptionPlan plan, CancellationToken ct)
    {
        try
        {
            _dbContext.AppEvents.Add(new AppEvent
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                Event = PriceSchedule.StarsInvoiceEvent,
                Target = plan.ToString().ToLowerInvariant(),
                CreatedAtUtc = DateTime.UtcNow
            });
            await _dbContext.SaveChangesAsync(ct);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            _logger.LogWarning(e, "Could not record the Stars invoice of user {UserId}", userId);
        }
    }

    // ---- New Year promo «Подари грузинский»: Pro as a gift for someone else (GiftService). ----

    /// <summary>The promo now: whether it runs, until when, the gift plans with their prices.</summary>
    [HttpGet("gifts/promo")]
    public async Task<IActionResult> GiftPromoInfo([FromServices] GiftPromo promo, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        var now = DateTime.UtcNow;
        var testPricing = user != null && TestPricingTelegramIds.Contains(user.TelegramId);
        return Ok(new
        {
            active = promo.IsOn(now),
            endsAtUtc = promo.EndsAtUtc,
            newYearUtc = promo.NewYearUtc,
            canOpenAtNewYear = promo.CanOpenAtNewYear(now),
            serverNowUtc = now,
            bonusDays = GiftService.GiverBonusDays,
            maxWishLength = GiftService.MaxWishLength,
            plans = GiftPromo.Plans.Select(p => new
            {
                id = p.ToString(),
                title = GiftPromo.Title(p),
                days = GiftPromo.Days(p),
                stars = testPricing ? TestPricingStars : GiftPromo.Stars(p),
            }),
        });
    }

    public class GiftPurchaseRequest
    {
        public string Plan { get; set; } = string.Empty;
        public string? Wish { get; set; }
        public bool OpenAtNewYear { get; set; }
    }

    /// <summary>A Stars invoice for a gift: the order is made first, the invoice carries its id only.</summary>
    [HttpPost("gifts/purchase")]
    public async Task<IActionResult> GiftPurchase([FromBody] GiftPurchaseRequest req, [FromServices] GiftService gifts, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        if (!Enum.TryParse<SubscriptionPlan>(req.Plan, true, out var plan)) return BadRequest(new { error = "invalid_plan" });

        var initData = Request.Headers.TryGetValue(InitDataHeader, out var values) ? values.ToString() : null;
        var order = await gifts.CreateOrderAsync(user, plan, req.Wish, req.OpenAtNewYear,
            TelegramInitDataValidator.TryGetFirstName(initData), DateTime.UtcNow, ct);
        if (order.Outcome == CreateGiftOutcome.PromoOver) return Conflict(new { error = "promo_over" });
        if (order.Outcome != CreateGiftOutcome.Created) return BadRequest(new { error = "invalid_plan" });

        var gift = order.Gift!;
        var stars = TestPricingTelegramIds.Contains(user.TelegramId) ? TestPricingStars : GiftPromo.Stars(plan);
        try
        {
            var title = $"Подарок: {GiftPromo.Title(plan)} Pro";
            var link = await _telegramBotClient.CreateInvoiceLinkAsync(
                title: title,
                description: $"{GiftPromo.Title(plan)} грузинского в TraleBot — в подарок. Тебе +{GiftService.GiverBonusDays} дней Pro.",
                payload: GiftService.StarsPayload(gift.Id),
                providerToken: "",
                currency: "XTR",
                prices: new[] { new LabeledPrice(title, stars) },
                cancellationToken: ct);
            _metrics.InvoiceCreated.Add(1, new KeyValuePair<string, object?>("plan", "gift_" + plan));
            _logger.LogInformation("Gift invoice link created for user {UserId}, gift {GiftId}", user.Id, gift.Id);
            return Ok(new { ok = true, invoiceLink = link, giftId = gift.Id });
        }
        catch (Exception ex)
        {
            _metrics.PurchaseFailed.Add(1, new KeyValuePair<string, object?>("stage", "gift_invoice_create"));
            _logger.LogError(ex, "Failed to create a gift invoice link for user {UserId}", user.Id);
            return StatusCode(500, new { error = "invoice_failed" });
        }
    }

    /// <summary>The gifts this person paid for, with their links — to send them again and see which were opened.</summary>
    [HttpGet("gifts/mine")]
    public async Task<IActionResult> MyGifts([FromServices] GiftService gifts, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        var mine = await gifts.PaidByAsync(user.Id, ct);
        return Ok(new
        {
            shareText = GiftService.ShareText,
            gifts = mine.Select(g => new
            {
                id = g.Id,
                code = g.Code,
                link = GiftService.Link(_botConfig.BotName, g.Code),
                plan = g.Plan.ToString(),
                title = GiftPromo.Title(g.Plan),
                days = g.Days,
                wish = g.Wish,
                opensAtUtc = g.OpensAtUtc,
                paidAtUtc = g.PaidAtUtc,
                redeemed = g.RedeemedByUserId != null,
            }),
        });
    }

    public class GiftRedeemRequest
    {
        public string? Code { get; set; }
    }

    /// <summary>
    /// The receiver opens the gift. <c>status</c>: redeemed, already-yours (opened before — the same screen again),
    /// not-yet (opens at <c>opensAtUtc</c>), own (the buyer's own link), used, not-found.
    /// </summary>
    [HttpPost("gifts/redeem")]
    public async Task<IActionResult> RedeemGift([FromBody] GiftRedeemRequest req, [FromServices] GiftService gifts, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        var now = DateTime.UtcNow;
        var result = await gifts.RedeemAsync(user, req.Code, now, ct);
        var g = result.Gift;
        return Ok(new
        {
            status = result.Outcome switch
            {
                RedeemGiftOutcome.Redeemed => "redeemed",
                RedeemGiftOutcome.AlreadyYours => "already-yours",
                RedeemGiftOutcome.NotYetOpen => "not-yet",
                RedeemGiftOutcome.OwnGift => "own",
                RedeemGiftOutcome.Used => "used",
                _ => "not-found",
            },
            // Who and what — only to whom the gift is (or will be) given.
            gift = g == null || result.Outcome is RedeemGiftOutcome.Used ? null : new
            {
                fromName = g.BuyerName,
                plan = g.Plan.ToString(),
                title = GiftPromo.Title(g.Plan),
                days = g.Days,
                wish = result.Outcome is RedeemGiftOutcome.NotYetOpen ? null : g.Wish,
                opensAtUtc = g.OpensAtUtc,
                link = result.Outcome == RedeemGiftOutcome.OwnGift ? GiftService.Link(_botConfig.BotName, g.Code) : null,
            },
            accessUntilUtc = result.AccessUntilUtc,
            serverNowUtc = now,
        });
    }

    public class TreatRequest
    {
        /// <summary>
        /// Index of the treat to purchase (0=Dzval/10xp, 1=Khorci/30xp, 2=Mtsvadi/60xp,
        /// 3=Churchkhela/100xp, 4=Supra/200xp).
        /// </summary>
        public int TreatIndex { get; set; }
    }

    [HttpPost("treat")]
    public async Task<IActionResult> FeedTreat([FromBody] TreatRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var response = await _feedTreatService.ExecuteAsync(user.Id, request.TreatIndex, ct);

        return response.Result switch
        {
            FeedTreatResult.Success => Ok(new
            {
                ok = true,
                xpSpent = response.XpSpent,
                totalTreatsGiven = response.TotalTreatsGiven,
                lastFedAtUtc = response.LastFedAtUtc,
                lastTreatIndex = response.LastTreatIndex
            }),
            FeedTreatResult.NotEnoughXp => BadRequest(new { error = "not_enough_xp" }),
            FeedTreatResult.InvalidTreatIndex => BadRequest(new { error = "invalid_treat_index" }),
            FeedTreatResult.UserNotFound => Unauthorized(new { error = "user_not_found" }),
            _ => StatusCode(500, new { error = "unknown" })
        };
    }

    public class SetLevelRequest
    {
        public string Level { get; set; } = string.Empty;
    }

    [HttpPost("level")]
    public async Task<IActionResult> SetLevel([FromBody] SetLevelRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await _mediator.Send(new SetUserLevel
        {
            UserId = user.Id,
            Level = request.Level
        }, ct);

        return result switch
        {
            SetUserLevelResult.Success s => Ok(new { level = s.Level }),
            SetUserLevelResult.InvalidLevel => BadRequest(new { error = "invalid_level" }),
            _ => BadRequest(new { error = "unknown" })
        };
    }

    public class SetNotificationsRequest
    {
        public bool Enabled { get; set; }
    }

    [HttpPost("notifications")]
    public async Task<IActionResult> SetNotifications([FromBody] SetNotificationsRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        user.NotificationsEnabled = request.Enabled;
        await _dbContext.SaveChangesAsync(ct);
        return Ok(new { notificationsEnabled = user.NotificationsEnabled });
    }

    public class LessonCompleteRequest
    {
        public string ModuleId { get; set; } = string.Empty;
        public int LessonId { get; set; }
        public int Correct { get; set; }
        public int Total { get; set; }
    }

    [HttpPost("progress/lesson-complete")]
    public async Task<IActionResult> CompleteLesson([FromBody] LessonCompleteRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await _mediator.Send(new CompleteLessonProgress
        {
            UserId = user.Id,
            ModuleId = request.ModuleId,
            LessonId = request.LessonId,
            Correct = request.Correct,
            Total = request.Total
        }, ct);

        return result switch
        {
            CompleteLessonProgressResult.Success s => Ok(new
            {
                xpEarned = s.XpEarned,
                progress = s.Progress
            }),
            CompleteLessonProgressResult.InvalidRequest => BadRequest(new { error = "invalid_request" }),
            _ => BadRequest(new { error = "unknown" })
        };
    }

    public class ProgressAnswerRequest
    {
        public bool Correct { get; set; }
    }

    [HttpPost("progress/answer")]
    public async Task<IActionResult> RecordAnswer([FromBody] ProgressAnswerRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await _mediator.Send(new RecordLessonAnswer
        {
            UserId = user.Id,
            Correct = request.Correct
        }, ct);

        return result switch
        {
            RecordLessonAnswerResult.Success s => Ok(new
            {
                xpEarned = s.XpEarned,
                progress = s.Progress
            }),
            _ => BadRequest(new { error = "unknown" })
        };
    }

    public class HintSeenRequest
    {
        public string HintKey { get; set; } = string.Empty;
    }

    [HttpPost("onboarding/hint-seen")]
    public async Task<IActionResult> MarkOnboardingHintSeen([FromBody] HintSeenRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var ok = await _mediator.Send(new Application.MiniApp.Commands.MarkOnboardingHintSeen
        {
            UserId = user.Id,
            HintKey = request.HintKey
        }, ct);

        return ok ? Ok(new { ok = true }) : BadRequest(new { error = "invalid_hint" });
    }

    [HttpGet("referral")]
    public async Task<IActionResult> Referral(
        [FromServices] Application.MiniApp.Queries.GetReferralInfoQuery query,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var info = await query.ExecuteAsync(user.Id, ct);
        if (info == null)
        {
            return NotFound();
        }

        var link = $"https://t.me/{_botConfig.BotName}?start=ref_{info.ReferrerTelegramId}";

        return Ok(new
        {
            link,
            shareText = info.ShareText,
            invitedCount = info.InvitedCount,
            activatedCount = info.ActivatedCount,
            earnedDays = info.EarnedDays,
            friendLine = info.FriendLine,
            rules = info.Rules,
            // "trial" | "accessEnded" | "pro" | "lifetime" — which reward applies right now.
            state = char.ToLowerInvariant(info.State.ToString()[0]) + info.State.ToString()[1..],
            bonusShortLabel = info.BonusShortLabel,
            inviteLine = info.InviteLine,
            capReached = info.CapReached
        });
    }

    public class CampaignOpenRequest
    {
        public string? Key { get; set; }
    }

    /// <summary>The mini-app was opened by the button of an owner broadcast (<c>?c=key</c> in the
    /// URL). Recorded once per recipient — this is how a campaign's opens are measured.</summary>
    [HttpPost("campaign-open")]
    public async Task<IActionResult> CampaignOpen(
        [FromBody] CampaignOpenRequest request,
        [FromServices] Application.Admin.BroadcastCampaignService campaigns,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var opened = await campaigns.MarkOpenedAsync(user.Id, request?.Key, ct);
        // `gift` is there only in the answer to the open that gave it — the mini-app says it once.
        return Ok(new
        {
            ok = true,
            gift = opened.Gift == null ? null : new { days = opened.Gift.Days, accessUntilUtc = opened.Gift.AccessUntilUtc }
        });
    }

    // ---- Feedback: "Что смутило?" at the paywall and "Написать автору". ----

    /// <summary>The paywall opened: is there a question to ask if it is closed without a purchase?
    /// Changes nothing.</summary>
    [HttpGet("feedback/paywall-question")]
    public async Task<IActionResult> PaywallQuestionDue(
        [FromServices] Application.Feedback.UserFeedbackService feedback, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        return Ok(new { due = await feedback.IsPaywallQuestionDueAsync(user.Id, ct) });
    }

    /// <summary>The paywall was closed without a purchase. The server decides whether to ask
    /// "Что смутило?" now: not for someone with paid access and not more often than once in
    /// 30 days — counted here, so another phone or a cleared browser does not ask again.</summary>
    [HttpPost("feedback/paywall-question")]
    public async Task<IActionResult> PaywallQuestion(
        [FromServices] Application.Feedback.UserFeedbackService feedback, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var questionId = await feedback.OfferPaywallQuestionAsync(user.Id, ct);
        return Ok(new { show = questionId != null, id = questionId });
    }

    public class PaywallAnswerRequest
    {
        public Guid Id { get; set; }
        /// <summary>expensive | not_now | unclear | other</summary>
        public string? Option { get; set; }
        public string? Text { get; set; }
    }

    [HttpPost("feedback/paywall-answer")]
    public async Task<IActionResult> PaywallAnswer(
        [FromBody] PaywallAnswerRequest request,
        [FromServices] Application.Feedback.UserFeedbackService feedback,
        [FromServices] Application.Feedback.PaywallFollowUpService followUps,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var outcome = await feedback.AnswerPaywallQuestionAsync(user.Id, request.Id, request.Option, request.Text, ct);
        if (outcome != Application.Feedback.FeedbackOutcome.Saved)
        {
            return FeedbackResult(outcome);
        }

        // The answer leads somewhere: «Дорого» — the one-time discount, «Непонятно» — what Pro gives and a question to
        // the author, «Пока не нужно» — one more question, what should change. Null — nothing more to show, just thanks.
        var followUp = await followUps.AfterAnswerAsync(user.Id, request.Option!, DateTime.UtcNow, ct);
        return Ok(new { ok = true, followUp });
    }

    /// <summary>«Напомнить через 3 дня?» → «да»: one bot message on that day at the person's usual hour, button into the
    /// paywall. <c>remindAtUtc</c> — the day it comes; null — not scheduled (the person has paid access).</summary>
    [HttpPost("feedback/paywall-reminder")]
    public async Task<IActionResult> PaywallReminder(
        [FromServices] Application.Feedback.PaywallFollowUpService followUps, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var remindAt = await followUps.ScheduleReminderAsync(user.Id, DateTime.UtcNow, ct);
        return Ok(new { ok = remindAt != null, remindAtUtc = remindAt });
    }

    /// <summary>The button of the catch-up message after «Дорого» (<c>offer=discount</c>): gives the one-time discount
    /// to someone the message was sent to. <c>endsAtUtc</c> — until when; null — nothing given.</summary>
    [HttpPost("feedback/paywall-discount")]
    public async Task<IActionResult> PaywallDiscount(
        [FromServices] Application.Feedback.PaywallFollowUpService followUps, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var endsAt = await followUps.ClaimOfferedDiscountAsync(user.Id, DateTime.UtcNow, ct);
        return Ok(new { ok = endsAt != null, endsAtUtc = endsAt });
    }

    /// <summary>The lesson result screen opened. The server decides whether to ask "Что мешает заниматься чаще?":
    /// once per person ever, to whoever studied on 2+ days of the last 14 — and remembers the show.</summary>
    [HttpPost("feedback/study-question")]
    public async Task<IActionResult> StudyQuestion(
        [FromServices] Application.Feedback.UserFeedbackService feedback, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var questionId = await feedback.OfferStudyQuestionAsync(user.Id, DateTime.UtcNow, ct);
        return Ok(new { show = questionId != null, id = questionId });
    }

    public class StudyAnswerRequest
    {
        public Guid Id { get; set; }
        /// <summary>freq_time | freq_forget | freq_boring | freq_hard | freq_done | freq_other | freq_skip</summary>
        public string? Option { get; set; }
        public string? Text { get; set; }
    }

    [HttpPost("feedback/study-answer")]
    public async Task<IActionResult> StudyAnswer(
        [FromBody] StudyAnswerRequest request,
        [FromServices] Application.Feedback.UserFeedbackService feedback, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        return FeedbackResult(await feedback.AnswerStudyQuestionAsync(user.Id, request.Id, request.Option, request.Text, ct));
    }

    public class FeedbackMessageRequest
    {
        public string? Text { get; set; }
        /// <summary>Key of the survey the person came from by "Написать подробнее".</summary>
        public string? Campaign { get; set; }
    }

    /// <summary>"Написать автору": a free message, at most 2000 characters and 5 a day.</summary>
    [HttpPost("feedback")]
    public async Task<IActionResult> LeaveFeedback(
        [FromBody] FeedbackMessageRequest request,
        [FromServices] Application.Feedback.UserFeedbackService feedback,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        return FeedbackResult(await feedback.LeaveMessageAsync(user.Id, request.Text, request.Campaign, ct));
    }

    // ---- Survey form: the questions of a survey broadcast, a page each. ----

    /// <summary>The recipient opened the survey's form: its questions and what they have answered so far.
    /// The first open is recorded. For a survey with a gift <c>gift</c> says where the person stands:
    /// the gift is promised for going through the form, or has been given and until when. 404 for
    /// anyone the survey was not sent to.</summary>
    [HttpPost("surveys/{key}/open")]
    public async Task<IActionResult> SurveyOpen(
        string key, [FromServices] Application.Feedback.UserFeedbackService feedback,
        [FromServices] Application.Admin.BroadcastCampaignService campaigns, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var state = await feedback.OpenSurveyAsync(user.Id, key, ct);
        if (state == null)
        {
            return NotFound(new { error = "not_found" });
        }

        var gift = await campaigns.OpenGiftSurveyAsync(user.Id, key, ct);
        return Ok(new
        {
            key = state.Key,
            survey = AdminController.MapSurvey(state.Form),
            finished = state.Finished,
            gift = MapSurveyGift(gift),
            answers = state.Answers.ToDictionary(a => a.Key, a => new { a.Value.Option, a.Value.Other, a.Value.Text })
        });
    }

    /// <summary><c>outcome</c>: "promised" | "needsAnswer" | "given" | "addedToSubscription" | "addedToFreeAccess" |
    /// "lifetime" | "offerEnded" | "notGiven"; null — a survey without a gift. <c>trial</c> — the owner's
    /// own trial of the survey: the screens are real, the days are not given.</summary>
    private static object? MapSurveyGift(Application.Admin.SurveyGiftState? gift) => gift == null ? null : new
    {
        outcome = char.ToLowerInvariant(gift.Outcome.ToString()[0]) + gift.Outcome.ToString()[1..],
        days = gift.Days,
        untilUtc = gift.UntilUtc,
        trial = gift.Trial
    };

    public class SurveyAnswerRequest
    {
        public string? QuestionId { get; set; }
        /// <summary>One of the question's options.</summary>
        public string? Option { get; set; }
        /// <summary>"Другое" — one's own answer; the words are in <see cref="Text"/>.</summary>
        public bool Other { get; set; }
        public string? Text { get; set; }
    }

    /// <summary>An answer to one question of the form — sent as the person moves to the next page.</summary>
    [HttpPost("surveys/{key}/answer")]
    public async Task<IActionResult> SurveyAnswer(
        string key, [FromBody] SurveyAnswerRequest request,
        [FromServices] Application.Feedback.UserFeedbackService feedback, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var outcome = await feedback.SaveSurveyAnswerAsync(
            user.Id, key, request.QuestionId, new Application.Feedback.SurveyAnswerInput(request.Option, request.Other, request.Text), ct);
        return outcome switch
        {
            Application.Feedback.SurveyAnswerOutcome.Rejected => NotFound(new { error = "not_found" }),
            Application.Feedback.SurveyAnswerOutcome.UnknownOption => BadRequest(new { error = "unknown_option" }),
            Application.Feedback.SurveyAnswerOutcome.TooLong => BadRequest(new { error = "too_long" }),
            Application.Feedback.SurveyAnswerOutcome.Empty => BadRequest(new { error = "empty" }),
            _ => Ok(new { ok = true })
        };
    }

    /// <summary>The person reached the last page of the form. A survey with a gift gives it here — to
    /// someone who answered at least one question, once — and <c>gift</c> says what the person has now.</summary>
    [HttpPost("surveys/{key}/finish")]
    public async Task<IActionResult> SurveyFinish(
        string key, [FromServices] Application.Feedback.UserFeedbackService feedback,
        [FromServices] Application.Admin.BroadcastCampaignService campaigns, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        if (!await feedback.FinishSurveyAsync(user.Id, key, ct))
        {
            return NotFound(new { error = "not_found" });
        }

        return Ok(new { ok = true, gift = MapSurveyGift(await campaigns.FinishGiftSurveyAsync(user.Id, key, ct)) });
    }

    /// <summary>The caller's conversation with the author — their texts and the answers that reached them,
    /// oldest first. Empty until the author has answered at least once.</summary>
    [HttpGet("feedback/thread")]
    public async Task<IActionResult> FeedbackThread(
        [FromServices] Application.Feedback.FeedbackReplyService replies, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var items = await replies.GetOwnThreadAsync(user.Id, take: 6, ct);
        return Ok(new { items = items.Select(i => new { i.FromOwner, i.Text, i.AtUtc }) });
    }

    private IActionResult FeedbackResult(Application.Feedback.FeedbackOutcome outcome) => outcome switch
    {
        Application.Feedback.FeedbackOutcome.Saved => Ok(new { ok = true }),
        Application.Feedback.FeedbackOutcome.TooOften => StatusCode(429, new { error = "too_often" }),
        Application.Feedback.FeedbackOutcome.NotFound => NotFound(new { error = "not_found" }),
        Application.Feedback.FeedbackOutcome.TooLong => BadRequest(new { error = "too_long" }),
        Application.Feedback.FeedbackOutcome.Empty => BadRequest(new { error = "empty" }),
        _ => BadRequest(new { error = "unknown_option" })
    };

    private static IEnumerable<object> MapQuestions(
        IReadOnlyList<QuizQuestionData> questions, IReadOnlyList<VerbFormHit> verbHits)
    {
        return questions.Select((q, i) => new
        {
            id = q.Id,
            lemma = q.Lemma,
            question = q.Question,
            options = q.Options,
            answerIndex = q.AnswerIndex,
            explanation = q.Explanation,
            questionType = q.QuestionType ?? "choice",
            audioUrl = q.AudioUrl,
            transcript = q.Transcript,
            targetSentence = q.SentenceBuilder != null
                ? new { ru = q.SentenceBuilder.TargetSentence.Ru }
                : (object?)null,
            level = q.SentenceBuilder?.Level,
            correctOrder = q.SentenceBuilder?.CorrectOrder,
            chipPool = q.SentenceBuilder?.ChipPool,
            presetPositions = q.SentenceBuilder?.PresetPositions
                .Select(p => new { position = p.Position, token = p.Token }),
            hints = q.SentenceBuilder?.Hints,
            verb = verbHits[i] == null ? null : VerbHitDto(verbHits[i])
        });
    }

    [HttpGet("activity-days")]
    public async Task<IActionResult> ActivityDays(
        [FromQuery] int days,
        [FromServices] Application.MiniApp.Queries.GetActivityDaysQuery query,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await query.ExecuteAsync(user.Id, days <= 0 ? 35 : days, ct);
        return Ok(new { dates = result.Dates, frozenDays = result.FrozenDays, streakFreezes = result.StreakFreezes });
    }

    [HttpGet("vocabulary")]
    public async Task<IActionResult> GetVocabulary(
        [FromServices] GetUserVocabularyQuery query,
        [FromServices] VerbQueries verbs,
        [FromServices] MyVerbsQuery myVerbsQuery,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await query.ExecuteAsync(user.Id, ct);

        // Verbs are a layer over the dictionary: a word or phrase that contains a known verb form
        // carries the parse. An entry that IS a verb form opens the verb view and shows the verb's
        // level; `verbs` is "my verbs" — one row per verb, saved in the dictionary or started elsewhere.
        var myVerbs = await myVerbsQuery.GetAsync(user.Id, result.Items.Select(i => (i.Word, i.Definition)).ToList(), ct);
        var entryVerbs = result.Items.Select((item, n) => (item.Id, Verb: myVerbs.Entries[n])).ToDictionary(e => e.Id, e => e.Verb);
        var starterHits = await verbs.FindInTextsAsync(
            result.StarterItems.SelectMany(i => new[] { i.Word, i.Definition }).ToList(), ct);
        object VerbOf(string word, string definition) =>
            MyVerbsQuery.Find(word, definition, starterHits) is { } found ? VerbHitDto(found.Hit) : null;

        return Ok(new
        {
            language = result.Language,
            items = result.Items.Select(i => new
            {
                id = i.Id,
                word = i.Word,
                definition = i.Definition,
                additionalInfo = i.AdditionalInfo,
                example = i.Example,
                dateAddedUtc = i.DateAddedUtc,
                successCount = i.SuccessCount,
                successReverseCount = i.SuccessReverseCount,
                failedCount = i.FailedCount,
                mastery = i.Mastery,
                isStarter = i.IsStarter,
                verb = entryVerbs[i.Id] == null ? null : DictionaryVerbDto(entryVerbs[i.Id])
            }),
            verbs = myVerbs.Verbs.Select(v => new
            {
                id = v.Lemma,
                title = v.Title,
                ru = v.Translation,
                level = VerbLevelRules.Key(v.Level),
                started = v.Started,
                saved = v.SavedForms.Select(VerbHitDto)
            }),
            starterItems = result.StarterItems.Select(i => new
            {
                id = i.Id,
                word = i.Word,
                definition = i.Definition,
                additionalInfo = i.AdditionalInfo,
                example = i.Example,
                dateAddedUtc = i.DateAddedUtc,
                successCount = i.SuccessCount,
                successReverseCount = i.SuccessReverseCount,
                failedCount = i.FailedCount,
                mastery = i.Mastery,
                isStarter = i.IsStarter,
                audioUrl = i.AudioUrl,
                verb = VerbOf(i.Word, i.Definition)
            })
        });
    }

    public class VocabularyQuizRequest
    {
        public List<Guid> WordIds { get; set; } = new();
        public string Mode { get; set; } = "custom"; // custom | all | new | weak | starter
        public int Count { get; set; } = 10;
    }

    [HttpPost("vocabulary/quiz")]
    public async Task<IActionResult> StartVocabularyQuiz([FromBody] VocabularyQuizRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await _mediator.Send(new GenerateVocabularyQuiz
        {
            UserId = user.Id,
            WordIds = request.WordIds,
            Mode = request.Mode,
            Count = request.Count
        }, ct);

        return Ok(new
        {
            questions = result.Questions.Select(q => new
            {
                id = q.Id,
                wordId = q.WordId,
                lemma = q.Lemma,
                question = q.Question,
                options = q.Options,
                answerIndex = q.AnswerIndex,
                explanation = q.Explanation,
                direction = q.Direction,
                isStarter = q.IsStarter
            }),
            wordPairs = result.WordPairs.Select(wp => new
            {
                wordId = wp.WordId,
                georgian = wp.Georgian,
                russian = wp.Russian,
                hint = wp.Hint
            }),
            allGeorgian = result.AllGeorgian,
            allRussian = result.AllRussian
        });
    }

    public class VocabularyAnswerRequest
    {
        public Guid? WordId { get; set; }
        public bool Correct { get; set; }
        public string Direction { get; set; } = "ge-to-ru";
    }

    [HttpPost("vocabulary/answer")]
    public async Task<IActionResult> RecordVocabularyAnswer(
        [FromBody] VocabularyAnswerRequest request, [FromServices] VerbQuizCreditService verbCredit, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        // A dictionary entry that is a single verb form stays in the quiz; a correct answer also counts for the verb.
        if (request.Correct && request.WordId != null && user.HasMiniAppAccess())
        {
            await verbCredit.CreditCorrectAnswerAsync(user, request.WordId.Value, DateTime.UtcNow, ct);
        }

        var result = await _mediator.Send(new RecordVocabularyAnswer
        {
            UserId = user.Id,
            WordId = request.WordId,
            Correct = request.Correct,
            Direction = request.Direction
        }, ct);

        return result switch
        {
            RecordVocabularyAnswerResult.Success s => Ok(new
            {
                id = s.Id,
                successCount = s.SuccessCount,
                successReverseCount = s.SuccessReverseCount,
                failedCount = s.FailedCount,
                mastery = s.Mastery
            }),
            RecordVocabularyAnswerResult.Skipped => Ok(new { skipped = true }),
            RecordVocabularyAnswerResult.NotFound => NotFound(),
            _ => BadRequest()
        };
    }

    public class AlphabetWordsRequest
    {
        public int LessonId { get; set; }
    }

    /// <summary>
    /// After a counted alphabet lesson: puts the lesson's Georgian words into the learner's dictionary
    /// (<see cref="Application.MiniApp.Commands.AddAlphabetLessonWords"/>). Which words and translations —
    /// the server's own list; the client only names the lesson. No translator, no limits, no paywall.
    /// Calling it again adds nothing.
    /// </summary>
    [HttpPost("vocabulary/alphabet-words")]
    public async Task<IActionResult> AddAlphabetLessonWords([FromBody] AlphabetWordsRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await _mediator.Send(new Application.MiniApp.Commands.AddAlphabetLessonWords
        {
            UserId = user.Id,
            LessonId = request.LessonId
        }, ct);
        return LessonWordsResult(result);
    }

    /// <summary>
    /// After a counted «Знакомство» lesson: puts its phrases and scene words into the learner's dictionary
    /// (<see cref="Application.MiniApp.Commands.AddIntroLessonWords"/>), the same way as the alphabet words.
    /// </summary>
    [HttpPost("vocabulary/intro-words")]
    public async Task<IActionResult> AddIntroLessonWords([FromBody] AlphabetWordsRequest request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var result = await _mediator.Send(new Application.MiniApp.Commands.AddIntroLessonWords
        {
            UserId = user.Id,
            LessonId = request.LessonId
        }, ct);
        return LessonWordsResult(result);
    }

    private IActionResult LessonWordsResult(Application.MiniApp.Commands.AddAlphabetLessonWordsResult result) => result switch
    {
        Application.MiniApp.Commands.AddAlphabetLessonWordsResult.Success s => Ok(new
        {
            words = s.Words.Select(w => new { word = w.Word, translation = w.Translation, added = w.Added }),
            added = s.AddedCount
        }),
        Application.MiniApp.Commands.AddAlphabetLessonWordsResult.LessonNotCompleted => Conflict(new { error = "lesson_not_completed" }),
        _ => NotFound(new { error = "unknown_lesson" })
    };

    public class LessonEventsRequest
    {
        public List<LessonEventDto>? Events { get; set; }
    }

    public class LessonEventDto
    {
        public string? ModuleId { get; set; }
        public int LessonId { get; set; }
        public int Step { get; set; }
        public string? StepKind { get; set; }
        public string? Event { get; set; }
        public int? Value { get; set; }
    }

    /// <summary>
    /// Lesson-flow events from the mini-app, a small batch at a time (<see cref="Application.MiniApp.Commands.RecordLessonEvents"/>):
    /// to see where people drop off inside a lesson. Unknown kinds are dropped silently, past the per-day cap
    /// nothing is stored; always 204 for a signed-in learner.
    /// </summary>
    [HttpPost("events")]
    public async Task<IActionResult> RecordLessonEvents([FromBody] LessonEventsRequest? request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var items = (request?.Events ?? [])
            .Take(Application.MiniApp.Commands.RecordLessonEvents.MaxBatch)
            .Where(e => e != null)
            .Select(e => new Application.MiniApp.Commands.LessonEventInput(e.ModuleId, e.LessonId, e.Step, e.StepKind, e.Event, e.Value))
            .ToList();
        if (items.Count > 0)
        {
            await _mediator.Send(new Application.MiniApp.Commands.RecordLessonEvents { UserId = user.Id, Items = items }, ct);
        }

        return NoContent();
    }

    public class AppEventsRequest
    {
        public List<AppEventDto>? Events { get; set; }
    }

    public class AppEventDto
    {
        public string? Event { get; set; }
        public string? Target { get; set; }
        public int? Value { get; set; }
        public string? Platform { get; set; }
        public string? StartParam { get; set; }
    }

    /// <summary>
    /// Mini-app events outside lessons, a small batch at a time (<see cref="Application.MiniApp.Commands.RecordAppEvents"/>):
    /// opened, loaded, screen shown, paywall, hidden. Unknown events are dropped silently, past the per-day cap
    /// nothing is stored; always 204 for a signed-in person.
    /// </summary>
    [HttpPost("app-events")]
    public async Task<IActionResult> RecordAppEvents([FromBody] AppEventsRequest? request, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var items = (request?.Events ?? [])
            .Take(Application.MiniApp.Commands.RecordAppEvents.MaxBatch)
            .Where(e => e != null)
            .Select(e => new Application.MiniApp.Commands.AppEventInput(e.Event, e.Target, e.Value, e.Platform, e.StartParam))
            .ToList();
        if (items.Count > 0)
        {
            await _mediator.Send(new Application.MiniApp.Commands.RecordAppEvents { UserId = user.Id, Items = items }, ct);
        }

        return NoContent();
    }

    [HttpDelete("vocabulary/{id}")]
    public async Task<IActionResult> DeleteVocabularyEntry(Guid id, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var entry = await _dbContext.VocabularyEntries.FindAsync([id], ct);
        if (entry == null)
        {
            return NotFound();
        }

        if (entry.UserId != user.Id)
        {
            return Forbid();
        }

        await _mediator.Send(new Application.VocabularyEntries.Commands.RemoveVocabularyEntry
        {
            VocabularyEntryId = id
        }, ct);

        return NoContent();
    }

    public class TranslateWordRequest
    {
        public string Word { get; set; } = string.Empty;
    }

    /// <summary>
    /// The translation runs as a job of its own (<see cref="TranslationJobs"/>): a verb the models have to
    /// write takes up to a minute or two, longer than a proxy keeps the request. An answer that is ready
    /// within a few seconds is returned as before; otherwise the status is <c>pending</c> and the
    /// mini-app asks <c>translate/status</c> until the answer is there. By then the job is on record in
    /// the database, so any instance can say what became of it.
    /// </summary>
    [HttpPost("translate")]
    public async Task<IActionResult> TranslateWord(
        [FromBody] TranslateWordRequest request,
        [FromServices] VerbQueries verbs,
        [FromServices] TranslationJobs jobs,
        [FromServices] IOptions<TranslationAgentOptions> options,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        if (string.IsNullOrWhiteSpace(request.Word) || request.Word.Trim().Length > LearningConstants.Vocabulary.MaxWordLength)
        {
            return BadRequest(new { error = "invalid_word" });
        }

        var word = request.Word.Trim();
        var learning = user.Settings.CurrentLanguage;
        var (job, elsewhere) = await jobs.StartOrJoinAsync(user.Id, word, ct);
        if (job == null)
        {
            // Another instance is on it.
            return Ok(new { status = "pending", verbLookup = elsewhere.VerbLookup });
        }

        var wait = Task.Delay(Math.Max(0, options.Value.MiniAppTranslateWaitMs), ct);
        if (await Task.WhenAny(job.Translation, wait) == job.Translation && job.QueuedId == null)
        {
            jobs.Forget(user.Id, word);
            return await TranslationAnswer(await job.Translation, word, learning, verbs, ct);
        }

        // Before the mini-app is told to ask again, the job is on record — the question may reach another instance.
        await Task.WhenAny(job.Completion, job.Queued).WaitAsync(ct);
        return await TranslationJobStatus(user.Id, word, learning, job, jobs, verbs, ct);
    }

    /// <summary>
    /// What became of a translation that answered <c>pending</c>. Never starts one. The instance that
    /// runs the job knows it first-hand; any other answers from the job's record in the database
    /// (<see cref="QueuedTranslation"/>) — pending, the answer, or a failure. With neither, the word
    /// saved to the dictionary is the answer, and the status is <c>pending</c> until then.
    /// </summary>
    [HttpPost("translate/status")]
    public async Task<IActionResult> TranslateWordStatus(
        [FromBody] TranslateWordRequest request,
        [FromServices] VerbQueries verbs,
        [FromServices] TranslationJobs jobs,
        CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var word = (request.Word ?? string.Empty).Trim();
        var learning = user.Settings.CurrentLanguage;
        var job = jobs.Find(user.Id, word);
        if (job != null)
        {
            return await TranslationJobStatus(user.Id, word, learning, job, jobs, verbs, ct);
        }

        var queued = await jobs.FindQueuedAsync(user.Id, word, ct);
        if (queued != null)
        {
            return await QueuedTranslationStatus(queued, word, learning, verbs, ct);
        }

        var typed = word.ToLowerInvariant();
        var saved = await _dbContext.VocabularyEntries
            .AsNoTracking()
            .Where(e => e.UserId == user.Id && e.Word == typed)
            .OrderByDescending(e => e.DateAddedUtc)
            .FirstOrDefaultAsync(ct);
        return saved == null
            ? Ok(new { status = "pending", verbLookup = false })
            : await TranslationAnswer(
                new CreateVocabularyEntryResult.TranslationSuccess(saved.Definition, saved.AdditionalInfo, saved.Example, saved.Id),
                word, learning, verbs, ct);
    }

    /// <summary>The state of a job this instance started. Once the job is on record, the record decides: a failed run may be followed by another.</summary>
    private async Task<IActionResult> TranslationJobStatus(
        Guid userId, string word, Language learning, TranslationJob job, TranslationJobs jobs, VerbQueries verbs, CancellationToken ct)
    {
        var queued = job.QueuedId is { } id ? await jobs.FindQueuedAsync(id, ct) : null;
        if (queued is { IsFinished: false } || (queued == null && !job.Translation.IsCompleted))
        {
            return Ok(new { status = "pending", verbLookup = job.VerbLookupStarted.IsCompleted || queued?.VerbLookup == true });
        }

        jobs.Forget(userId, word);
        if (job.Translation.IsCompletedSuccessfully && queued?.State != QueuedTranslationState.Failed)
        {
            return await TranslationAnswer(job.Translation.Result, word, learning, verbs, ct);
        }

        return queued == null ? Ok(new { status = "failure" }) : await QueuedTranslationStatus(queued, word, learning, verbs, ct);
    }

    /// <summary>The state of a job as its record in the database tells it — all an instance that does not run the job knows.</summary>
    private async Task<IActionResult> QueuedTranslationStatus(
        QueuedTranslation queued, string word, Language learning, VerbQueries verbs, CancellationToken ct)
    {
        if (!queued.IsFinished)
        {
            return Ok(new { status = "pending", verbLookup = queued.VerbLookup });
        }

        var saved = queued.VocabularyEntryId is { } entryId
            ? await _dbContext.VocabularyEntries.AsNoTracking().FirstOrDefaultAsync(e => e.Id == entryId, ct)
            : null;
        CreateVocabularyEntryResult result = queued.Outcome switch
        {
            _ when queued.State == QueuedTranslationState.Failed => new CreateVocabularyEntryResult.TranslationFailure(),
            QueuedTranslationOutcome.Success when saved != null =>
                new CreateVocabularyEntryResult.TranslationSuccess(saved.Definition, saved.AdditionalInfo, saved.Example, saved.Id),
            QueuedTranslationOutcome.Exists when saved != null =>
                new CreateVocabularyEntryResult.TranslationExists(saved.Definition, saved.AdditionalInfo, saved.Example, saved.Id),
            QueuedTranslationOutcome.NotAWord => new CreateVocabularyEntryResult.NotTranslatable(),
            QueuedTranslationOutcome.TooLong => new CreateVocabularyEntryResult.PromptLengthExceeded(),
            QueuedTranslationOutcome.Emoji => new CreateVocabularyEntryResult.EmojiDetected(),
            _ => new CreateVocabularyEntryResult.TranslationFailure()
        };
        return await TranslationAnswer(result, word, learning, verbs, ct);
    }

    private async Task<IActionResult> TranslationAnswer(
        CreateVocabularyEntryResult result, string word, Language learning, VerbQueries verbs, CancellationToken ct)
    {
        word = word.ToLowerInvariant();

        // A word that is a verb of the base — a Russian infinitive, a Georgian form — comes with its
        // card: the forms and what they say. The screen shows it instead of the bare translation.
        var card = result is CreateVocabularyEntryResult.TranslationSuccess or CreateVocabularyEntryResult.TranslationExists
            ? await Microsoft.Extensions.DependencyInjection.ServiceProviderServiceExtensions.GetRequiredService<VerbTranslationCardQuery>(HttpContext.RequestServices).FindForAsync(word, learning, ct)
            : null;

        // The verb of the saved entry, as the dictionary will show it: a known form in the word or in
        // its translation, or — for a verb asked by its infinitive — the name of its action.
        async Task<object> VerbIn(string definition)
        {
            var found = await verbs.FindInEntriesAsync([(word, definition)], ct);
            return found[0] is { } verb ? VerbHitDto(verb.Hit) : null;
        }

        return result switch
        {
            CreateVocabularyEntryResult.TranslationSuccess s => Ok(new
            {
                status = "success",
                word,
                definition = s.Definition,
                additionalInfo = s.AdditionalInfo,
                example = s.Example,
                vocabularyEntryId = s.VocabularyEntryId,
                verb = await VerbIn(s.Definition),
                verbCard = VerbCardDto(card)
            }),
            CreateVocabularyEntryResult.TranslationExists e => Ok(new
            {
                status = "exists",
                word,
                definition = e.Definition,
                additionalInfo = e.AdditionalInfo,
                example = e.Example,
                vocabularyEntryId = e.VocabularyEntryId,
                verb = await VerbIn(e.Definition),
                verbCard = VerbCardDto(card)
            }),
            CreateVocabularyEntryResult.TranslationFailure => Ok(new { status = "failure" }),
            // Gibberish or a message to the bot: nothing was translated or saved; the screen says so.
            CreateVocabularyEntryResult.NotTranslatable => Ok(new { status = "not_a_word" }),
            CreateVocabularyEntryResult.PromptLengthExceeded => BadRequest(new { status = "too_long" }),
            CreateVocabularyEntryResult.EmojiDetected => BadRequest(new { status = "emoji" }),
            _ => Ok(new { status = "failure" })
        };
    }

    // ── Verbs ────────────────────────────────────────────────────────────────
    // The "Глаголы" section sits behind the same entitlement as the rest of the mini-app
    // (trial or Pro): it is what people come for, so there is no free preview.

    [HttpGet("verbs")]
    public async Task<IActionResult> GetVerbs([FromServices] VerbQueries verbs, CancellationToken ct)
    {
        var denied = await DenyVerbsAccessAsync(ct);
        if (denied != null) return denied;

        var list = await verbs.ListAsync(ct);
        return Ok(new
        {
            verbs = list.Select(v => new
            {
                id = v.Lemma,
                title = v.Title,
                ru = v.Translation,
                kind = v.Kind,
                present = System.Text.Json.JsonSerializer.Deserialize<string[]>(v.PresentJson),
                status = RuntimeVerbStore.StatusName(v.Status)
            })
        });
    }

    [HttpGet("verbs/parse")]
    public async Task<IActionResult> ParseVerbForm(
        [FromQuery] string form,
        [FromServices] VerbQueries verbs,
        CancellationToken ct)
    {
        var denied = await DenyVerbsAccessAsync(ct);
        if (denied != null) return denied;

        var hits = await verbs.ParseAsync(form ?? string.Empty, ct);
        return Ok(new
        {
            hits = hits.Select(VerbHitDto)
        });
    }

    /// <summary>What the dashboard may say about verbs in its "what next" block.</summary>
    [HttpGet("verbs/summary")]
    public async Task<IActionResult> GetVerbsSummary(
        [FromServices] DictionaryVerbsQuery dictionaryVerbs, [FromServices] MyVerbsQuery myVerbs, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        if (!user.HasMiniAppAccess())
        {
            return StatusCode(402, new { error = "subscription_required" });
        }

        var next = await myVerbs.ContinueAsync(user.Id, ct);
        return Ok(new
        {
            dictionaryVerbs = await dictionaryVerbs.CountAsync(user, ct),
            // The verb being learned, most recently played first — "continue verb X" on the dashboard.
            continueVerb = next == null
                ? null
                : new { id = next.Lemma, title = next.Title, ru = next.Translation, level = VerbLevelRules.Key(next.Level) }
        });
    }

    public class VerbSectionOpenRequest
    {
        public string? Source { get; set; }
    }

    /// <summary>
    /// The «Глаголы» section in one call: the ladder (levels → packs → verbs) with the learner's
    /// level of every verb, their own verbs and what to do now. Open to a caller without trial/Pro
    /// too — the section must not be a dead end for them — but then it is an overview only: Russian
    /// names and counts, no Georgian and no verb ids; playing or opening a verb stays behind 402.
    /// </summary>
    [HttpGet("verbs/section")]
    public async Task<IActionResult> GetVerbSection([FromServices] VerbSectionQuery section, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var access = user.HasMiniAppAccess();
        var s = await section.GetAsync(user, AlphabetLessons, DateTime.UtcNow, ct);
        return Ok(new
        {
            hasAccess = access,
            total = s.Total,
            learned = s.Learned,
            currentLevel = s.CurrentLevelId,
            alphabetHint = s.AlphabetHint,
            examples = s.Examples,
            next = s.Next == null ? null : new
            {
                kind = s.Next.Kind,
                id = access ? s.Next.Lemma : null,
                title = access ? s.Next.Title : null,
                ru = s.Next.Translation,
                level = VerbLevelRules.Key(s.Next.Level),
                due = s.Next.Due,
                levelId = s.Next.LevelId,
                packId = s.Next.PackId,
                packTitle = s.Next.PackTitle,
                familyBase = s.Next.FamilyBaseName
            },
            myVerbs = s.MyVerbs.Select(v => new
            {
                id = access ? v.Lemma : null,
                title = access ? v.Title : null,
                ru = v.Translation,
                level = VerbLevelRules.Key(v.Level),
                generated = v.Generated,
                levelId = v.LevelId,
                packId = v.PackId
            }),
            levels = s.Levels.Select(l => new
            {
                id = l.Id,
                title = l.Title,
                // A family card: one verb with its direction prefixes instead of packs.
                families = l.Families.Select(f => new
                {
                    id = f.Id,
                    title = f.Title,
                    baseName = f.BaseName,
                    baseLearned = f.BaseLearned,
                    members = f.Members.Select(m => new
                    {
                        id = access ? m.Verb.Lemma : null,
                        title = access ? m.Verb.Title : null,
                        ru = m.Verb.Translation,
                        level = VerbLevelRules.Key(m.Verb.Level),
                        due = m.Verb.Due,
                        role = m.Role,
                        direction = m.Direction,
                        toward = m.Toward,
                        directionRu = m.DirectionRu,
                        inCard = m.InCard
                    })
                }),
                packs = l.Packs.Select(p => new
                {
                    id = p.Id,
                    title = p.Title,
                    verbs = p.Verbs.Select(v => new
                    {
                        id = access ? v.Lemma : null,
                        title = access ? v.Title : null,
                        ru = v.Translation,
                        level = VerbLevelRules.Key(v.Level),
                        due = v.Due
                    })
                })
            })
        });
    }

    /// <summary>The section was opened, and by what way (dashboard tile, broadcast button, a tagged link).</summary>
    [HttpPost("verbs/section/open")]
    public async Task<IActionResult> VerbSectionOpened(
        [FromBody] VerbSectionOpenRequest request, [FromServices] RecordVerbSectionVisitService visits, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        var source = await visits.ExecuteAsync(user.Id, request?.Source, DateTime.UtcNow, ct);
        return source == null ? BadRequest(new { error = "invalid_source" }) : Ok(new { ok = true });
    }

    /// <summary>
    /// A verb family for the prefix session: every member with its main forms and their plain
    /// meanings, the learner's level of each, and the introduction — the theory of the lessons
    /// about direction prefixes, as those lessons have it.
    /// </summary>
    [HttpGet("verbs/families/{id}")]
    public async Task<IActionResult> GetVerbFamily(string id, [FromServices] VerbFamilyQuery families, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;

        var view = await families.GetAsync(user, id, ct);
        if (view == null)
        {
            return NotFound(new { error = "Unknown family" });
        }

        var module = _content.GetCatalog().Modules.FirstOrDefault(m => m.Id == view.Family.LessonModule);
        return Content(VerbFamilyDto.Build(view, module).ToJsonString(VerbFamilyDto.JsonOptions), "application/json");
    }

    [HttpGet("verbs/{id}")]
    public async Task<IActionResult> GetVerb(
        string id, [FromServices] VerbQueries verbs, [FromServices] VerbFamilyQuery families, CancellationToken ct)
    {
        var denied = await DenyVerbsAccessAsync(ct);
        if (denied != null) return denied;

        var card = await verbs.GetCardJsonAsync(id, ct);
        if (card == null)
        {
            return NotFound(new { error = "Unknown verb" });
        }

        // Stored exactly as the mini-app expects it — served as is; a verb of a family also says what it is in the family.
        return Content(await families.DecorateCardAsync(card, id, ct), "application/json");
    }

    // ── Verb ladder: per-form learning progress ──────────────────────────────

    public class SaveVerbProgressRequest
    {
        public List<VerbProgressItem> Forms { get; set; }
    }

    public class VerbProgressItem
    {
        public string Tense { get; set; }
        public int Person { get; set; }
        public int Step { get; set; }
        public int Reviews { get; set; }
        /// <summary>When the learner answered (client clock) — saves are last-write-wins by it.</summary>
        public DateTimeOffset At { get; set; }
    }

    /// <summary>Verbs the user is learning, with counts and how many forms are due for repetition.</summary>
    [HttpGet("verbs/progress")]
    public async Task<IActionResult> GetVerbsInProgress([FromServices] VerbProgressService progress, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;

        var summary = await progress.GetSummaryAsync(user.Id, DateTime.UtcNow, ct);
        return Ok(new
        {
            dueForms = summary.DueForms,
            verbs = summary.Verbs.Select(v => new
            {
                id = v.Lemma,
                title = v.Title,
                ru = v.Translation,
                started = v.Started,
                mastered = v.Mastered,
                total = v.Total,
                due = v.Due,
                updatedAtUtc = v.UpdatedAtUtc
            })
        });
    }

    [HttpGet("verbs/{id}/progress")]
    public async Task<IActionResult> GetVerbProgress(string id, [FromServices] VerbProgressService progress, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;

        var state = await progress.GetAsync(user.Id, id, DateTime.UtcNow, ct);
        return state == null ? NotFound(new { error = "Unknown verb" }) : Ok(VerbProgressDto(state));
    }

    /// <summary>Saves answered ladder steps. Idempotent: the mini-app replays a batch until it gets through.</summary>
    [HttpPost("verbs/{id}/progress")]
    public async Task<IActionResult> SaveVerbProgress(
        string id,
        [FromBody] SaveVerbProgressRequest request,
        [FromServices] VerbProgressService progress,
        CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;

        if (request?.Forms == null || request.Forms.Count > VerbProgressService.MaxBatchSize)
        {
            return BadRequest(new { error = "invalid_forms" });
        }

        var steps = request.Forms
            .Where(f => f != null)
            .Select(f => new VerbFormStep(f.Tense, f.Person, f.Step, f.Reviews, f.At.UtcDateTime))
            .ToList();
        var state = await progress.SaveAsync(user.Id, id, steps, DateTime.UtcNow, ct);
        return state == null ? NotFound(new { error = "Unknown verb" }) : Ok(VerbProgressDto(state));
    }

    // ── Verb sessions: the verb as the learner's own thing ───────────────────

    public class VerbSessionRequest
    {
        public Guid SessionId { get; set; }
        /// <summary>The composed session (JSON); needed with the first report of a session.</summary>
        public Newtonsoft.Json.Linq.JToken Plan { get; set; }
        public int Scene { get; set; }
        public int Done { get; set; }
        public List<VerbProgressItem> Forms { get; set; }
        public bool Finished { get; set; }
        public List<string> Scenes { get; set; }
        public bool StoryCompleted { get; set; }
        public int ExamAsked { get; set; }
        public int ExamCorrect { get; set; }
    }

    /// <summary>
    /// Everything the verb view and the session director need about one verb for this learner:
    /// form progress, level, what was played before, the learner in general and the unfinished session.
    /// </summary>
    [HttpGet("verbs/{id}/learning")]
    public async Task<IActionResult> GetVerbLearning(string id, [FromServices] VerbLearningService learning, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;

        var state = await learning.GetAsync(user, id, AlphabetLessons, DateTime.UtcNow, ct);
        return state == null ? NotFound(new { error = "Unknown verb" }) : Ok(VerbLearningDto(state));
    }

    /// <summary>
    /// Reports where a session is: answered forms, position, and — once — that it is finished.
    /// Idempotent: the mini-app replays a report until it gets through; a finished session is credited once.
    /// </summary>
    [HttpPost("verbs/{id}/session")]
    public async Task<IActionResult> SaveVerbSession(
        string id,
        [FromBody] VerbSessionRequest request,
        [FromServices] VerbLearningService learning,
        CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;

        var forms = request?.Forms ?? new List<VerbProgressItem>();
        if (request == null || request.SessionId == Guid.Empty || forms.Count > VerbProgressService.MaxBatchSize)
        {
            return BadRequest(new { error = "invalid_session" });
        }

        var report = new VerbSessionReport(
            request.SessionId,
            request.Plan?.ToString(Newtonsoft.Json.Formatting.None),
            request.Scene,
            request.Done,
            forms.Where(f => f != null).Select(f => new VerbFormStep(f.Tense, f.Person, f.Step, f.Reviews, f.At.UtcDateTime)).ToList(),
            request.Finished,
            request.Scenes ?? new List<string>(),
            request.StoryCompleted,
            request.ExamAsked,
            request.ExamCorrect);
        var outcome = await learning.SaveAsync(user, id, report, AlphabetLessons, DateTime.UtcNow, ct);
        return outcome == null
            ? NotFound(new { error = "Unknown verb or session" })
            : Ok(new { state = VerbLearningDto(outcome.State), xpEarned = outcome.XpEarned, progress = outcome.Progress });
    }

    /// <summary>«Алфавит пройден» — пройдены уроки букв (1..11); уроки слов (12+) на это не влияют.</summary>
    private static int AlphabetLessons => LearningConstants.Modules.AlphabetLetterLessons;

    private static object VerbLearningDto(VerbLearningState s) => new
    {
        progress = VerbProgressDto(s.Progress),
        level = VerbLevelRules.Key(s.Level),
        memory = new
        {
            sessionsPlayed = s.Memory.SessionsPlayed,
            recentScenes = s.Memory.RecentScenes,
            storyCompleted = s.Memory.StoryCompleted,
            examPassed = s.Memory.ExamPassed
        },
        learner = new
        {
            level = s.Learner.Level,
            canType = s.Learner.CanType,
            dictionarySize = s.Learner.DictionarySize,
            dictionaryVerbs = s.Learner.DictionaryVerbs,
            verbsLearned = s.Learner.VerbsLearned
        },
        session = s.Session == null ? null : new
        {
            id = s.Session.Id,
            // Stored as the mini-app sent it; handed back as JSON, not as a string.
            plan = Newtonsoft.Json.Linq.JToken.Parse(s.Session.PlanJson),
            scene = s.Session.Scene,
            done = s.Session.Done
        },
        family = s.Family == null ? null : new
        {
            id = s.Family.Family.Id,
            role = s.Family.Member.Role,
            baseId = s.Family.Family.Base,
            baseName = s.Family.Family.BaseName,
            baseLearned = s.Family.BaseLearned,
            lessonDone = s.Family.LessonDone
        }
    };

    private static object VerbProgressDto(VerbProgressState s) => new
    {
        verbId = s.Lemma,
        canLearn = s.CanLearn,
        total = s.Total,
        forms = s.Forms.Select(f => new
        {
            tense = f.Tense,
            person = f.Person,
            step = f.Step,
            bestStep = f.BestStep,
            reviews = f.Reviews,
            nextDueAtUtc = f.NextDueAtUtc,
            due = f.Due
        })
    };

    /// <summary>The caller when they may use the verbs section; otherwise the response to return.</summary>
    // ── «Задание дня» ──────────────────────────────────────────────────────────

    /// <summary>
    /// Today's task, composed once a day from the learner's own forms and dictionary.
    /// <c>available: false</c> when there is nothing to build it from.
    /// </summary>
    [HttpGet("daily-task")]
    public async Task<IActionResult> GetDailyTask(
        [FromServices] DailyTaskService daily, [FromServices] DailyTaskAudience audience, [FromServices] IWebHostEnvironment env, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        return Ok(await daily.GetAsync(user, DateTime.UtcNow, IsStand(env), ct));
    }

    public class DailyResultRequest
    {
        public string Day { get; set; } = "";
        public List<string> WarmWrong { get; set; } = new();
        public List<string> PairWrong { get; set; } = new();
        public int Errors { get; set; }
        public int CheckErrors { get; set; }
        public int Seconds { get; set; }
        public List<string> BackWrong { get; set; } = new();
    }

    private static DailyReport? ToReport(DailyResultRequest request) =>
        request == null || request.WarmWrong.Count > 50 || request.PairWrong.Count > 50 || request.BackWrong.Count > 50
            ? null
            : new DailyReport(request.Day, request.WarmWrong, request.PairWrong, Math.Max(0, request.Errors), Math.Max(0, request.CheckErrors), request.BackWrong);

    /// <summary>The task is played to the end. Idempotent: a repeated report returns what was saved.</summary>
    [HttpPost("daily-task/result")]
    public async Task<IActionResult> SaveDailyTaskResult(
        [FromBody] DailyResultRequest request,
        [FromServices] DailyTaskService daily,
        [FromServices] DailyTaskAudience audience,
        [FromServices] IWebHostEnvironment env,
        CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();
        if (ToReport(request) is not { } report)
        {
            return BadRequest(new { error = "invalid_result" });
        }

        var saved = await daily.SaveResultAsync(user, report, DateTime.UtcNow, IsStand(env), ct);
        return saved == null
            ? Conflict(new { error = "stale_day" })
            : Ok(new { task = saved.Task, xpEarned = saved.XpEarned, progress = saved.Progress });
    }

    /// <summary>One more round after the task: the one being played or a new one; null — the task is not done or nothing is left.</summary>
    [HttpPost("daily-task/extra")]
    public async Task<IActionResult> GetDailyExtra(
        [FromServices] DailyTaskService daily, [FromServices] DailyTaskAudience audience, [FromServices] IWebHostEnvironment env, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        return Ok(new { extra = await daily.ExtraAsync(user, DateTime.UtcNow, IsStand(env), ct) });
    }

    /// <summary>The extra round is played out.</summary>
    [HttpPost("daily-task/extra/result")]
    public async Task<IActionResult> SaveDailyExtraResult(
        [FromBody] DailyResultRequest request,
        [FromServices] DailyTaskService daily,
        [FromServices] DailyTaskAudience audience,
        [FromServices] IWebHostEnvironment env,
        CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();
        if (ToReport(request) is not { } report)
        {
            return BadRequest(new { error = "invalid_result" });
        }

        var saved = await daily.SaveExtraAsync(user, report, DateTime.UtcNow, IsStand(env), ct);
        return saved == null
            ? Conflict(new { error = "stale_day" })
            : Ok(new { task = saved.Task, xpEarned = saved.XpEarned, progress = saved.Progress });
    }

    public class DailyOfferRequest
    {
        public string Day { get; set; } = "";
        public string Outcome { get; set; } = "";
    }

    /// <summary>The one-minute module check of today's "new" ended. "opened" from older mini-apps is accepted and counts nothing.</summary>
    [HttpPost("daily-task/offer")]
    public async Task<IActionResult> ReportDailyTaskOffer(
        [FromBody] DailyOfferRequest request,
        [FromServices] DailyTaskService daily,
        [FromServices] DailyTaskAudience audience,
        [FromServices] IWebHostEnvironment env,
        CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();
        if (request == null || request.Outcome is not ("opened" or "passed" or "failed"))
        {
            return BadRequest(new { error = "invalid_outcome" });
        }

        var task = await daily.ReportOfferAsync(user, request.Day, request.Outcome, DateTime.UtcNow, IsStand(env), ct);
        return task == null ? Conflict(new { error = "stale_day" }) : Ok(new { task });
    }

    public class DailyShiftRequest
    {
        public int Days { get; set; } = 1;
    }

    /// <summary>Local stand only: as if <c>days</c> days passed — the task of the "next day" is composed.</summary>
    [HttpPost("daily-task/dev/next-day")]
    public async Task<IActionResult> DailyTaskNextDay(
        [FromBody] DailyShiftRequest request,
        [FromServices] DailyTaskService daily,
        [FromServices] DailyTaskAudience audience,
        [FromServices] IWebHostEnvironment env,
        CancellationToken ct)
    {
        if (!IsStand(env)) return NotFound();
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        await daily.DevShiftAsync(user.Id, Math.Clamp(request?.Days ?? 1, 1, 60), ct);
        return Ok(new { task = await daily.GetAsync(user, DateTime.UtcNow, true, ct) });
    }

    public class ExamPartDto
    {
        public string Id { get; set; } = "";
        public int Correct { get; set; }
        public int Total { get; set; }
    }

    public class ExamFinishRequest
    {
        public Guid AttemptId { get; set; }
        public List<ExamPartDto> Parts { get; set; } = new();
    }

    public class ExamDevRequest
    {
        public string Action { get; set; } = "";
    }

    /// <summary>
    /// The course exam («Рубеж A1»): passed or not, attempts left today, how the last attempt went.
    /// Open to every signed-in person — no payment, no lessons required.
    /// </summary>
    [HttpGet("exam/{code}")]
    public async Task<IActionResult> GetExam(
        string code, [FromServices] CourseExamService exams, [FromServices] IWebHostEnvironment env, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        if (CourseExamRules.Normalize(code) is not { } exam) return NotFound();

        return Ok(new { state = await exams.GetStateAsync(user.Id, exam, DateTime.UtcNow, ct), dev = IsStand(env) });
    }

    /// <summary>Starts an attempt; 409 <c>no_attempts</c> when the day's limit is used up, <c>already_passed</c> when there is nothing to pass.</summary>
    [HttpPost("exam/{code}/start")]
    public async Task<IActionResult> StartExam(string code, [FromServices] CourseExamService exams, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        if (CourseExamRules.Normalize(code) is not { } exam) return NotFound();

        return await exams.StartAsync(user.Id, exam, DateTime.UtcNow, ct) switch
        {
            ExamStartResult.Started s => Ok(new { attemptId = s.AttemptId, state = s.State }),
            ExamStartResult.NoAttempts n => Conflict(new { error = "no_attempts", state = n.State }),
            ExamStartResult.AlreadyPassed p => Conflict(new { error = "already_passed", state = p.State }),
            _ => BadRequest(new { error = "unknown" })
        };
    }

    /// <summary>The attempt is over: the score by part. The server decides whether it is a pass. Idempotent.</summary>
    [HttpPost("exam/{code}/finish")]
    public async Task<IActionResult> FinishExam(
        string code, [FromBody] ExamFinishRequest request, [FromServices] CourseExamService exams, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        if (CourseExamRules.Normalize(code) is not { } exam) return NotFound();
        if (request?.Parts == null || request.Parts.Count > 10) return BadRequest(new { error = "invalid_result" });

        var parts = request.Parts.Select(p => new ExamPartScore(p.Id, p.Correct, p.Total)).ToList();
        var result = await exams.FinishAsync(user.Id, exam, request.AttemptId, parts, DateTime.UtcNow, ct);
        return result == null
            ? BadRequest(new { error = "invalid_result" })
            : Ok(new { passed = result.Passed, xpEarned = result.XpEarned, progress = result.Progress, state = result.State });
    }

    public class ExamPartMarksDto
    {
        public string Id { get; set; } = "";
        public List<bool> Marks { get; set; } = new();
    }

    public class ExamSaveRequest
    {
        public Guid AttemptId { get; set; }
        public List<ExamPartMarksDto> Parts { get; set; } = new();
    }

    /// <summary>
    /// An exam taken by parts («Рубеж A2»): saves the answers given so far, so the attempt can be continued;
    /// the report that ends the last part ends the attempt — the answer says whether the exam is passed.
    /// </summary>
    [HttpPost("exam/{code}/save")]
    public async Task<IActionResult> SaveExam(
        string code, [FromBody] ExamSaveRequest request, [FromServices] CourseExamService exams, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        if (CourseExamRules.Normalize(code) is not { } exam) return NotFound();
        if (request?.Parts == null || request.Parts.Count > 10 || request.Parts.Any(p => p.Marks == null || p.Marks.Count > 100))
        {
            return BadRequest(new { error = "invalid_result" });
        }

        var parts = request.Parts.Select(p => new ExamPartMarks(p.Id, p.Marks)).ToList();
        var result = await exams.SaveAsync(user.Id, exam, request.AttemptId, parts, DateTime.UtcNow, ct);
        return result == null
            ? BadRequest(new { error = "invalid_result" })
            : Ok(new { finished = result.Finished, passed = result.Passed, xpEarned = result.XpEarned, progress = result.Progress, state = result.State });
    }

    /// <summary>Local stand only: <c>reset-attempts</c>, <c>pass</c>, <c>reset-pass</c>.</summary>
    [HttpPost("exam/{code}/dev")]
    public async Task<IActionResult> ExamDev(
        string code,
        [FromBody] ExamDevRequest request,
        [FromServices] CourseExamService exams,
        [FromServices] IProgressCalculator calculator,
        [FromServices] IWebHostEnvironment env,
        CancellationToken ct)
    {
        if (!IsStand(env)) return NotFound();
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        if (CourseExamRules.Normalize(code) is not { } exam) return NotFound();

        var now = DateTime.UtcNow;
        switch (request?.Action)
        {
            case "reset-attempts": await exams.DevResetAttemptsAsync(user.Id, exam, now, ct); break;
            case "pass": await exams.DevSetPassedAsync(user.Id, exam, true, now, ct); break;
            case "reset-pass": await exams.DevSetPassedAsync(user.Id, exam, false, now, ct); break;
            case "pass-part":
                if (!await exams.DevPassPartAsync(user.Id, exam, now, ct)) return BadRequest(new { error = "invalid_action" });
                break;
            default: return BadRequest(new { error = "invalid_action" });
        }

        var progress = await _dbContext.MiniAppUserProgresses.AsNoTracking().FirstAsync(p => p.UserId == user.Id, ct);
        return Ok(new { state = await exams.GetStateAsync(user.Id, exam, now, ct), progress = calculator.SerializeProgress(progress) });
    }

    /// <summary>The gift of the day: odds by the streak, today's boxes, freezes in stock.</summary>
    [HttpGet("daily-gift")]
    public async Task<IActionResult> GetDailyGift(
        [FromServices] DailyGiftService gifts, [FromServices] DailyTaskAudience audience, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        return Ok(GiftResponse(user, await gifts.GetAsync(user.Id, DateTime.UtcNow, ct)));
    }

    public class DailyGiftOpenRequest
    {
        public int Box { get; set; }
    }

    /// <summary>Opens a box of today: the prize is drawn once and given; a repeated open returns the same prize.</summary>
    [HttpPost("daily-gift/open")]
    public async Task<IActionResult> OpenDailyGift(
        [FromBody] DailyGiftOpenRequest request,
        [FromServices] DailyGiftService gifts,
        [FromServices] ITreasureCatalog treasures,
        [FromServices] DailyTaskAudience audience,
        CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        var opened = await gifts.OpenAsync(user.Id, Math.Clamp(request?.Box ?? 0, 0, 1), DateTime.UtcNow, ct);
        if (opened is not { } o) return Conflict(new { error = "not_ready" });
        var (kind, id) = o.Box.Prize?.Split(':') is [var k, var v] ? (k, v) : ("", "");
        object? treasure = kind switch
        {
            "word" => treasures.Words.FirstOrDefault(w => w.Id == id),
            "card" => treasures.Cards.FirstOrDefault(c => c.Id == id),
            _ => null
        };
        return Ok(new { gift = GiftResponse(user, o.Gift), box = o.Box, treasure });
    }

    /// <summary>A hint from the gift of the day spent in an exercise. 409 — none left.</summary>
    [HttpPost("daily-gift/hint")]
    public async Task<IActionResult> UseGiftHint(
        [FromServices] DailyGiftService gifts, [FromServices] DailyTaskAudience audience, CancellationToken ct)
    {
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        var (ok, left) = await gifts.UseHintAsync(user.Id, DateTime.UtcNow, ct);
        return ok ? Ok(new { hints = left }) : Conflict(new { error = "no_hints", hints = 0 });
    }

    public class WearRequest
    {
        public string Slot { get; set; } = "";
        public string? Item { get; set; }
    }

    /// <summary>Bombora puts on a thing from the gift of the day (or takes the slot off).</summary>
    [HttpPost("bombora/wear")]
    public async Task<IActionResult> BomboraWear(
        [FromBody] WearRequest request, [FromServices] DailyGiftService gifts, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        var stash = await gifts.WearAsync(user.Id, request?.Slot ?? "", request?.Item, DateTime.UtcNow, ct);
        return stash == null ? BadRequest(new { error = "not_owned" }) : Ok(new { stash });
    }

    /// <summary>What Bombora has: things, furniture, words, postcards, hints.</summary>
    [HttpGet("bombora/stash")]
    public async Task<IActionResult> BomboraStash([FromServices] DailyGiftService gifts, [FromServices] ITreasureCatalog treasures, CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null) return Unauthorized(new { error = "not_authenticated" });
        var stash = await gifts.StashAsync(user.Id, ct);
        return Ok(new
        {
            stash,
            words = treasures.Words.Where(w => stash.Words.Contains(w.Id)),
            cards = treasures.Cards.Where(c => stash.Cards.Contains(c.Id)),
            wordsTotal = treasures.Words.Count,
            cardsTotal = treasures.Cards.Count
        });
    }

    /// <summary>Local stand only: today's boxes are closed again.</summary>
    [HttpPost("daily-gift/dev/reset")]
    public async Task<IActionResult> ResetDailyGift(
        [FromServices] DailyGiftService gifts, [FromServices] DailyTaskAudience audience, [FromServices] IWebHostEnvironment env, CancellationToken ct)
    {
        if (!IsStand(env)) return NotFound();
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        await gifts.DevResetAsync(user.Id, ct);
        return Ok(GiftResponse(user, await gifts.GetAsync(user.Id, DateTime.UtcNow, ct)));
    }

    /// <summary>
    /// The gift as the mini-app shows it. «Invite a friend» goes through the usual referral link and its rewards
    /// (the friend gets a longer trial, the inviter — days once the friend starts learning).
    /// </summary>
    private object GiftResponse(User user, DailyGiftDto gift) => new
    {
        gift.Day, gift.Streak, gift.Odds, gift.GuaranteedIn, gift.Freezes, gift.BoostToday, gift.BurnsAtUtc,
        boxes = gift.Boxes,
        canGetDays = !user.IsLifetime,
        firstGiftDays = gift.FirstDaysAhead && !user.IsLifetime ? DailyGiftService.FirstDays : 0,
        invite = new
        {
            link = $"https://t.me/{_botConfig.BotName}?start=ref_{user.TelegramId}",
            friendDays = Domain.Entities.User.TrialDays + Application.MiniApp.Commands.RecordReferralLinkService.RefereeTrialBonusDays,
            myDays = user.HasActivePro()
                ? Application.MiniApp.Commands.TryActivateReferralService.ReferrerProBonusDays
                : Application.MiniApp.Commands.TryActivateReferralService.ReferrerTrialBonusDays
        }
    };

    /// <summary>Local stand only: today's reminder (the same message the hourly worker sends) — now.</summary>
    [HttpPost("daily-task/dev/push")]
    public async Task<IActionResult> DailyTaskPush(
        [FromServices] DailyTaskReminderService reminder,
        [FromServices] DailyTaskAudience audience,
        [FromServices] IWebHostEnvironment env,
        CancellationToken ct)
    {
        if (!IsStand(env)) return NotFound();
        var (user, denied) = await ResolveVerbsUserAsync(ct);
        if (denied != null) return denied;
        if (!audience.Includes(user.TelegramId)) return NotFound();

        return Ok(new { ok = await reminder.RemindAsync(user, DateTime.UtcNow, force: true, ct) });
    }

    private static bool IsStand(IWebHostEnvironment env) => env.IsEnvironment("local") || env.IsDevelopment();

    private async Task<(User User, IActionResult Denied)> ResolveVerbsUserAsync(CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return (null, Unauthorized(new { error = "not_authenticated" }));
        }

        return user.HasMiniAppAccess()
            ? (user, null)
            : (null, StatusCode(402, new { error = "subscription_required" }));
    }

    /// <summary>
    /// Comic stories of a verb with their lines already resolved from the catalog. An empty list
    /// when the verb has none (or is unknown) — the verb card then simply shows no stories.
    /// </summary>
    [HttpGet("verbs/{id}/stories")]
    public async Task<IActionResult> GetVerbStories(string id, [FromServices] VerbStoryCatalog stories, CancellationToken ct)
    {
        var denied = await DenyVerbsAccessAsync(ct);
        if (denied != null) return denied;

        return Ok(new { stories = stories.ForVerb(id) });
    }

    /// <summary>The parse of a dictionary entry plus what makes it "a verb of mine": is it the form alone, and the verb's level.</summary>
    private static object DictionaryVerbDto(DictionaryVerbHit v) => new
    {
        form = v.Hit.Form,
        verbId = v.Hit.Lemma,
        title = v.Hit.Title,
        ru = v.Hit.Translation,
        tense = v.Hit.Tense,
        person = v.Hit.Person,
        meaning = v.Hit.Meaning,
        meaningNote = v.Hit.MeaningNote,
        actionName = v.Hit.ActionName,
        single = v.Single,
        level = VerbLevelRules.Key(v.Level)
    };

    /// <summary>
    /// The verb card of a translated word. Every Georgian word comes with its Cyrillic transcription;
    /// <c>caption</c> says who and when in plain words (no tense is called by its textbook name).
    /// </summary>
    private static object VerbCardDto(VerbTranslationCard card) => card == null ? null : new
    {
        kind = card.Kind switch
        {
            VerbCardKind.Form => "form",
            VerbCardKind.ActionName => "actionName",
            _ => "infinitive"
        },
        text = card.Text,
        transcription = card.Kind == VerbCardKind.Infinitive ? null : card.TextTranscription,
        moreVerbs = card.MoreVerbs,
        related = card.Related ?? [],
        verbs = card.Verbs.Select(v => new
        {
            verbId = v.Lemma,
            lemma = v.Lemma,
            lemmaTranscription = v.LemmaTranscription,
            actionName = v.ActionName,
            actionNameTranscription = v.ActionNameTranscription,
            ru = v.Translation,
            lines = v.Lines.Select(l => new
            {
                forms = l.Variants.Select(f => new
                {
                    form = f,
                    transcription = Application.Translation.Languages.GeorgianTranscriptionExtension.GetTranscription(f)
                }),
                tense = l.Tense,
                person = l.Person,
                meaning = l.Meaning,
                note = l.Note,
                caption = l.Caption
            })
        })
    };

    private static object VerbHitDto(VerbFormHit h) => new
    {
        form = h.Form,
        verbId = h.Lemma,
        title = h.Title,
        ru = h.Translation,
        tense = h.Tense,
        person = h.Person,
        // The form in plain Russian («я хотел(а)») and, rarely, a note that tells two tenses apart.
        meaning = h.Meaning,
        meaningNote = h.MeaningNote,
        // The entry is the name of the verb's action, not one of its forms: tense and person are the dictionary form's.
        actionName = h.ActionName
    };

    /// <summary>Null when the caller may use the verbs section; otherwise the response to return.</summary>
    private async Task<IActionResult> DenyVerbsAccessAsync(CancellationToken ct)
    {
        var user = await ResolveUserAsync(ct);
        if (user == null)
        {
            return Unauthorized(new { error = "not_authenticated" });
        }

        return user.HasMiniAppAccess()
            ? null
            : StatusCode(402, new { error = "subscription_required" });
    }

    private async Task<User> ResolveUserAsync(CancellationToken ct)
    {
        var initData = Request.Headers.TryGetValue(InitDataHeader, out var values)
            ? values.ToString()
            : null;

        var telegramId = TelegramInitDataValidator.ValidateAndGetUserId(initData, _botConfig.Token);
        if (telegramId == null)
        {
            return null;
        }

        var user = await _dbContext.Users
            .Include(u => u.Settings)
            .FirstOrDefaultAsync(u => u.TelegramId == telegramId.Value, ct);

        // First-touch attribution for users who arrive straight into the mini-app via
        // a t.me/bot/app?startapp=<source> deep-link. Only when the user has no source
        // yet; the service no-ops otherwise, so this stays a one-time write.
        if (user != null && string.IsNullOrEmpty(user.AcquisitionSource))
        {
            var startParam = TelegramInitDataValidator.TryGetStartParam(initData);
            if (startParam != null)
            {
                // A gift link (startapp=gift_<code>) is recorded as the gift, not its code.
                if (Application.Gifts.GiftService.CodeFromLink(startParam) != null) startParam = "gift";
                await _acquisitionRecorder.ExecuteAsync(user.Id, startParam, ct);
            }
        }

        return user;
    }
}
