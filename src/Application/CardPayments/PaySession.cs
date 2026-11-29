using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace Application.CardPayments;

/// <summary>
/// The site's short session after a Telegram login on <c>/pay</c>: who logged in and until when, signed with
/// a key derived from the bot token (no new secret to keep). Lives in an HttpOnly cookie.
/// </summary>
public static class PaySession
{
    public static readonly TimeSpan Lifetime = TimeSpan.FromHours(3);

    public record Data(long TelegramId, string? Name, string? Username, long ExpiresUnix);

    public static string Issue(TelegramLoginUser user, string botToken, DateTime nowUtc)
    {
        var data = new Data(user.Id, user.DisplayName, user.Username,
            new DateTimeOffset(nowUtc.Add(Lifetime), TimeSpan.Zero).ToUnixTimeSeconds());
        var payload = Base64Url(JsonSerializer.SerializeToUtf8Bytes(data));
        return payload + "." + Base64Url(Sign(payload, botToken));
    }

    public static Data? Read(string? token, string botToken, DateTime nowUtc)
    {
        if (string.IsNullOrEmpty(token) || string.IsNullOrWhiteSpace(botToken)) return null;
        var dot = token.IndexOf('.');
        if (dot <= 0) return null;
        var payload = token[..dot];
        try
        {
            var signature = FromBase64Url(token[(dot + 1)..]);
            if (!CryptographicOperations.FixedTimeEquals(signature, Sign(payload, botToken))) return null;
            var data = JsonSerializer.Deserialize<Data>(FromBase64Url(payload));
            if (data == null || DateTimeOffset.FromUnixTimeSeconds(data.ExpiresUnix).UtcDateTime <= nowUtc) return null;
            return data;
        }
        catch (Exception e) when (e is FormatException or JsonException)
        {
            return null;
        }
    }

    private static byte[] Sign(string payload, string botToken)
    {
        var key = HMACSHA256.HashData(SHA256.HashData(Encoding.UTF8.GetBytes(botToken.Trim())),
            "tralebot-pay-session"u8.ToArray());
        return HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(payload));
    }

    private static string Base64Url(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static byte[] FromBase64Url(string text)
    {
        var s = text.Replace('-', '+').Replace('_', '/');
        return Convert.FromBase64String(s.PadRight(s.Length + (4 - s.Length % 4) % 4, '='));
    }
}
