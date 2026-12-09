using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseExam : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PassedExamsJson",
                table: "MiniAppUserProgresses",
                type: "text",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CourseExamAttempts",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(8)", maxLength: 8, nullable: false),
                    StartedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    FinishedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Passed = table.Column<bool>(type: "boolean", nullable: true),
                    Mistakes = table.Column<int>(type: "integer", nullable: false),
                    FailedPart = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: true),
                    PartsJson = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseExamAttempts", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseExamAttempts_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CourseExamAttempts_UserId_Code_StartedAtUtc",
                table: "CourseExamAttempts",
                columns: new[] { "UserId", "Code", "StartedAtUtc" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CourseExamAttempts");

            migrationBuilder.DropColumn(
                name: "PassedExamsJson",
                table: "MiniAppUserProgresses");
        }
    }
}
