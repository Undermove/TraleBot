using System.Security.Cryptography;
using System.Text;

namespace Application.CardPayments;

public record TelegramLoginUser(long Id, string? FirstName, string? LastName, string? Username)
{
    public string DisplayName => string.Join(' ', new[] { FirstName, LastName }.Where(s => !string.IsNullOrWhiteSpace(s)));
}

/// <summary>
/// Checks what the Telegram Login Widget hands the page
/// (https://core.telegram.org/widgets/login#checking-authorization): the hash is HMAC-SHA256 of the
/// fields other than <c>hash</c>, sorted by name as <c>key=value</c> lines, under the key SHA256(bot token).
/// Data older than a day is refused — a captured login must not open the page forever.
/// </summary>
public static class TelegramLoginWidget
{
    public static readonly TimeSpan MaxAge = TimeSpan.FromDays(1);

    /// <summary>Clock difference between Telegram and us that is still accepted for an auth_date "from the future".</summary>
    private static readonly TimeSpan FutureSkew = TimeSpan.FromMinutes(5);

    public static TelegramLoginUser? Verify(IReadOnlyDictionary<string, string> fields, string botToken, DateTime nowUtc)
    {
        if (string.IsNullOrWhiteSpace(botToken)
            || !fields.TryGetValue("hash", out var hash) || string.IsNullOrWhiteSpace(hash)
            || !fields.TryGetValue("id", out var idText) || !long.TryParse(idText, out var id)
            || !fields.TryGetValue("auth_date", out var authText) || !long.TryParse(authText, out var authUnix))
        {
            return null;
        }

        var expected = ComputeHash(fields, botToken);
        byte[] given;
        try
        {
            given = Convert.FromHexString(hash);
        }
        catch (FormatException)
        {
            return null;
        }

        if (!CryptographicOperations.FixedTimeEquals(expected, given))
        {
            return null;
        }

        var authDate = DateTimeOffset.FromUnixTimeSeconds(authUnix).UtcDateTime;
        if (nowUtc - authDate > MaxAge || authDate - nowUtc > FutureSkew)
        {
            return null;
        }

        return new TelegramLoginUser(id, fields.GetValueOrDefault("first_name"), fields.GetValueOrDefault("last_name"),
            fields.GetValueOrDefault("username"));
    }

    /// <summary>The hash Telegram puts in <c>hash</c> for these fields. Public for tests, which sign data the way Telegram does.</summary>
    public static byte[] ComputeHash(IReadOnlyDictionary<string, string> fields, string botToken)
    {
        var dataCheckString = string.Join('\n', fields
            .Where(f => f.Key != "hash")
            .OrderBy(f => f.Key, StringComparer.Ordinal)
            .Select(f => $"{f.Key}={f.Value}"));
        var secret = SHA256.HashData(Encoding.UTF8.GetBytes(botToken.Trim()));
        return HMACSHA256.HashData(secret, Encoding.UTF8.GetBytes(dataCheckString));
    }
}
