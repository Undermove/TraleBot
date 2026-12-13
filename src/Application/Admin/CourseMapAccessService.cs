using System.Threading;
using System.Threading.Tasks;
using Application.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Application.Admin;

/// <summary>
/// Owner-only (checked by the admin controller): switches the new course map on or off for one person.
/// Sets the value rather than flipping it, so a repeated request changes nothing.
/// </summary>
public class CourseMapAccessService(ITraleDbContext db, ILogger<CourseMapAccessService> logger)
{
    /// <summary>False — no such user.</summary>
    public async Task<bool> ExecuteAsync(long telegramId, bool on, CancellationToken ct)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.TelegramId == telegramId, ct);
        if (user == null) return false;
        if (user.CourseMapEnabled == on) return true;

        user.CourseMapEnabled = on;
        await db.SaveChangesAsync(ct);
        logger.LogInformation("Admin turned the course map {State} for user {TelegramId}", on ? "on" : "off", telegramId);
        return true;
    }
}
