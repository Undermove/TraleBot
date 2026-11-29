using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Configurations;

public class CardPaymentRequestConfiguration : IEntityTypeConfiguration<CardPaymentRequest>
{
    public void Configure(EntityTypeBuilder<CardPaymentRequest> builder)
    {
        builder.ToTable("CardPaymentRequests");
        builder.HasKey(r => r.Id);

        builder.HasOne(r => r.User)
            .WithMany()
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Property(r => r.Plan).HasConversion<int>();
        builder.Property(r => r.Status).HasConversion<int>();
        builder.Property(r => r.Currency).IsRequired().HasMaxLength(8).HasDefaultValue("RUB");
        builder.Property(r => r.DisplayName).HasMaxLength(256);
        builder.Property(r => r.TelegramUsername).HasMaxLength(64);
        builder.Property(r => r.ReceiptFileId).HasMaxLength(256);

        // One pending request per person, and no two pending requests with the same amount in the same
        // currency: the kopecks (tetri) are what the owner matches a transfer by. A race between two requests ends
        // in a unique violation instead of two rows the owner cannot tell apart.
        builder.HasIndex(r => r.UserId)
            .IsUnique()
            .HasFilter($"\"Status\" = {(int)CardPaymentStatus.Pending}")
            .HasDatabaseName("IX_CardPaymentRequests_UserId_Pending");
        builder.HasIndex(r => new { r.Currency, r.AmountKopecks })
            .IsUnique()
            .HasFilter($"\"Status\" = {(int)CardPaymentStatus.Pending}")
            .HasDatabaseName("IX_CardPaymentRequests_Currency_AmountKopecks_Pending");
        builder.HasIndex(r => new { r.UserId, r.CreatedAtUtc });
    }
}
