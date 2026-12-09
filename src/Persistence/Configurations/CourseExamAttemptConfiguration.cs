using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Configurations;

public class CourseExamAttemptConfiguration : IEntityTypeConfiguration<CourseExamAttempt>
{
    public void Configure(EntityTypeBuilder<CourseExamAttempt> builder)
    {
        builder.HasKey(a => a.Id);

        builder.Property(a => a.Code).HasMaxLength(8).IsRequired();
        builder.Property(a => a.FailedPart).HasMaxLength(16);
        builder.Property(a => a.PartsJson).HasColumnType("text");

        builder.HasOne(a => a.User)
            .WithMany()
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // The day's limit and «the last attempt» are read by person and time.
        builder.HasIndex(a => new { a.UserId, a.Code, a.StartedAtUtc });
    }
}
