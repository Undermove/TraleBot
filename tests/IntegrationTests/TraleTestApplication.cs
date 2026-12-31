using Application.Common;
using Infrastructure.BackgroundJobs;
using Infrastructure.Monitoring;
using Infrastructure.Telegram;
using IntegrationTests.Fakes;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using Persistence;
using Telegram.Bot;

namespace IntegrationTests;

public class TraleTestApplication : WebApplicationFactory<Program>
{
	private readonly string _connectionString;
	private readonly Action<IServiceCollection>? _configure;

	/// <param name="configure">Last word on the services — runs after the test defaults below.</param>
	public TraleTestApplication(string connectionString, Action<IServiceCollection>? configure = null)
	{
		_connectionString = connectionString;
		_configure = configure;
	}

	protected override IHost CreateHost(IHostBuilder builder)
	{
		builder.ConfigureServices(services =>
		{
			// Remove AppDbContext
			var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<TraleDbContext>));
			if (descriptor != null) services.Remove(descriptor);

			// Add a database context (AppDbContext) using a database from dotnet-testcontainers for testing.
			services.AddDbContext<ITraleDbContext, TraleDbContext>(options =>
				options.UseNpgsql(_connectionString));

			// Remove TelegramBotClient to test telegram calls
			services.RemoveAll(typeof(ITelegramBotClient));
			services.AddSingleton<ITelegramBotClient, TelegramClientFake>();
			
			// add test bot configuration
			services.RemoveAll(typeof(BotConfiguration));
			services.AddSingleton(new BotConfiguration
			{
				Token = null!,
				HostAddress = null!,
				WebhookToken = "test_token",
				PaymentProviderToken = null!,
				BotName = "traletestmock_bot"
			});

			services.RemoveAll<IPrometheusResolver>();
			services.AddSingleton<IPrometheusResolver, PrometheusResolverFake>();

			// The New Year gift promo is off unless a test turns it on: its prices would otherwise
			// replace the regular ones while it runs by the real clock.
			services.RemoveAll<Application.Gifts.GiftPromo>();
			services.AddSingleton(new Application.Gifts.GiftPromo { EndsAtUtc = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc) });

			// The campaign sender would send, from every test application at once, campaigns that a test
			// sends itself; a test that needs it adds it back.
			foreach (var worker in services.Where(d => d.ImplementationType == typeof(Trale.HostedServices.CampaignSendWorker)).ToList())
				services.Remove(worker);

			// Hangfire's wake-up signal is one for the whole process, and here many applications share it: a job
			// often wakes a worker of somebody else's queue and then lies until the next look. So look often.
			services.RemoveAll<JobQueuePolling>();
			services.AddSingleton(new JobQueuePolling(TimeSpan.FromMilliseconds(500)));

			_configure?.Invoke(services);
		});
		return base.CreateHost(builder);
	}
}