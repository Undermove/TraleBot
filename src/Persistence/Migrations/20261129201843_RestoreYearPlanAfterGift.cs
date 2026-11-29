using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RestoreYearPlanAfterGift : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Paid a year by card on 30.11.2026, then a gift month from the admin overwrote the plan with
            // «1 месяц» (fixed in GrantProService.KeptPlan). The dates were right; only the plan is put back.
            migrationBuilder.Sql(
                "UPDATE \"Users\" SET \"SubscriptionPlan\" = 4 WHERE \"TelegramId\" = 1338863303 AND \"SubscriptionPlan\" = 1;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
