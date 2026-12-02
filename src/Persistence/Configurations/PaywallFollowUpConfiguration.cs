using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Configurations;

public class PaywallFollowUpConfiguration : IEntityTypeConfiguration<PaywallFollowUp>
{
    public void Configure(EntityTypeBuilder<PaywallFollowUp> builder)
    {
        builder.ToTable("PaywallFollowUps");
        builder.HasKey(f => f.Id);

        builder.HasOne(f => f.User)
            .WithMany()
            .HasForeignKey(f => f.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Property(f => f.Kind).HasConversion<int>();

        // One discount per person ever, one reminder row per person (asked again — the same row is reused):
        // two parallel answers end in a unique violation, not in two discounts.
        builder.HasIndex(f => new { f.UserId, f.Kind }).IsUnique();
        // The hourly worker looks for reminders not sent yet whose day has come.
        builder.HasIndex(f => new { f.Kind, f.DoneAtUtc, f.DueAtUtc });
    }
}
