using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Configurations;

public class GiftCodeConfiguration : IEntityTypeConfiguration<GiftCode>
{
    public void Configure(EntityTypeBuilder<GiftCode> builder)
    {
        builder.ToTable("GiftCodes");
        builder.HasKey(g => g.Id);

        builder.HasOne(g => g.Buyer)
            .WithMany()
            .HasForeignKey(g => g.BuyerUserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Property(g => g.Code).IsRequired().HasMaxLength(16);
        builder.Property(g => g.BuyerName).HasMaxLength(64);
        builder.Property(g => g.Wish).HasMaxLength(140);
        builder.Property(g => g.PaymentChargeId).HasMaxLength(256);
        builder.Property(g => g.Plan).HasConversion<int>();

        builder.HasIndex(g => g.Code).IsUnique();
        // One payment makes one gift: a repeated successful_payment update finds the gift it already made.
        builder.HasIndex(g => g.PaymentChargeId).IsUnique().HasFilter("\"PaymentChargeId\" IS NOT NULL");
        builder.HasIndex(g => g.BuyerUserId);
    }
}
