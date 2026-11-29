using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCardPaymentCurrency : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CardPaymentRequests_AmountKopecks_Pending",
                table: "CardPaymentRequests");

            migrationBuilder.AddColumn<string>(
                name: "Currency",
                table: "CardPaymentRequests",
                type: "character varying(8)",
                maxLength: 8,
                nullable: false,
                defaultValue: "RUB");

            migrationBuilder.CreateIndex(
                name: "IX_CardPaymentRequests_Currency_AmountKopecks_Pending",
                table: "CardPaymentRequests",
                columns: new[] { "Currency", "AmountKopecks" },
                unique: true,
                filter: "\"Status\" = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CardPaymentRequests_Currency_AmountKopecks_Pending",
                table: "CardPaymentRequests");

            migrationBuilder.DropColumn(
                name: "Currency",
                table: "CardPaymentRequests");

            migrationBuilder.CreateIndex(
                name: "IX_CardPaymentRequests_AmountKopecks_Pending",
                table: "CardPaymentRequests",
                column: "AmountKopecks",
                unique: true,
                filter: "\"Status\" = 0");
        }
    }
}
