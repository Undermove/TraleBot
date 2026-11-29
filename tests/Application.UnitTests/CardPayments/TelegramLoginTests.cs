using Application.CardPayments;
using Shouldly;

namespace Application.UnitTests.CardPayments;

/// <summary>The Telegram login on tralebot.com/pay and the short session after it.</summary>
public class TelegramLoginTests
{
    private const string Token = "123456:TEST-bot-token";
    private static readonly DateTime Now = new(2026, 11, 29, 12, 0, 0, DateTimeKind.Utc);

    private static Dictionary<string, string> Signed(DateTime authDate, string token = Token)
    {
        var fields = new Dictionary<string, string>
        {
            ["id"] = "777000111",
            ["first_name"] = "Анна",
            ["username"] = "anna",
            ["auth_date"] = new DateTimeOffset(authDate).ToUnixTimeSeconds().ToString(),
        };
        fields["hash"] = Convert.ToHexString(TelegramLoginWidget.ComputeHash(fields, token)).ToLowerInvariant();
        return fields;
    }

    [Test]
    public void A_fresh_login_signed_with_the_bot_token_is_accepted()
    {
        var user = TelegramLoginWidget.Verify(Signed(Now.AddMinutes(-1)), Token, Now);

        user.ShouldNotBeNull();
        user.Id.ShouldBe(777000111);
        user.Username.ShouldBe("anna");
        user.DisplayName.ShouldBe("Анна");
    }

    [Test]
    public void The_data_check_string_is_the_sorted_fields_without_hash()
    {
        // Known vector computed by hand: HMAC-SHA256("auth_date=1\nid=2", SHA256("t")).
        var fields = new Dictionary<string, string> { ["id"] = "2", ["auth_date"] = "1", ["hash"] = "x" };
        var expected = System.Security.Cryptography.HMACSHA256.HashData(
            System.Security.Cryptography.SHA256.HashData("t"u8.ToArray()), "auth_date=1\nid=2"u8.ToArray());

        TelegramLoginWidget.ComputeHash(fields, "t").ShouldBe(expected);
    }

    [Test]
    public void A_changed_field_is_refused()
    {
        var fields = Signed(Now.AddMinutes(-1));
        fields["id"] = "1";

        TelegramLoginWidget.Verify(fields, Token, Now).ShouldBeNull();
    }

    [Test]
    public void A_login_signed_with_another_token_is_refused()
    {
        TelegramLoginWidget.Verify(Signed(Now.AddMinutes(-1), "999:other"), Token, Now).ShouldBeNull();
    }

    [Test]
    public void A_missing_or_broken_hash_is_refused()
    {
        var fields = Signed(Now.AddMinutes(-1));
        fields["hash"] = "not-hex";
        TelegramLoginWidget.Verify(fields, Token, Now).ShouldBeNull();

        fields.Remove("hash");
        TelegramLoginWidget.Verify(fields, Token, Now).ShouldBeNull();
    }

    [Test]
    public void A_login_older_than_a_day_is_refused()
    {
        TelegramLoginWidget.Verify(Signed(Now.AddDays(-1).AddMinutes(-1)), Token, Now).ShouldBeNull();
        TelegramLoginWidget.Verify(Signed(Now.AddDays(-1).AddMinutes(1)), Token, Now).ShouldNotBeNull();
    }

    [Test]
    public void A_session_reads_back_until_it_expires_and_not_when_tampered()
    {
        var token = PaySession.Issue(new TelegramLoginUser(5, "Анна", null, "anna"), Token, Now);

        var data = PaySession.Read(token, Token, Now.AddHours(1));
        data.ShouldNotBeNull();
        data.TelegramId.ShouldBe(5);

        PaySession.Read(token, Token, Now.Add(PaySession.Lifetime).AddSeconds(1)).ShouldBeNull();
        PaySession.Read(token, "other:token", Now).ShouldBeNull();
        PaySession.Read("x" + token, Token, Now).ShouldBeNull();
        PaySession.Read(null, Token, Now).ShouldBeNull();
    }
}

public class CardPaymentAmountsTests
{
    [Test]
    public void The_sum_has_kopecks_and_skips_taken_ones()
    {
        var taken = Enumerable.Range(1, 98).Select(k => 1490L * 100 + k).ToList();

        CardPaymentAmounts.Pick(1490, taken, new Random(1)).ShouldBe(149099);
    }

    [Test]
    public void When_every_kopeck_of_the_price_is_taken_the_next_ruble_is_used()
    {
        var taken = Enumerable.Range(1, 99).Select(k => 199L * 100 + k).ToList();

        (CardPaymentAmounts.Pick(199, taken, new Random(1)) / 100).ShouldBe(200);
    }

    [Test]
    public void The_sum_is_written_as_a_bank_app_shows_it()
    {
        CardPaymentAmounts.Format(149037).ShouldBe("1490,37");
        CardPaymentAmounts.Format(19905).ShouldBe("199,05");
    }

    [Test]
    public void Config_prices_override_the_defaults_and_the_keep_list_is_parsed()
    {
        var options = new CardPaymentOptions
        {
            PricesRub = new() { ["Year"] = 1000 },
            RaisedPricesRub = new() { ["month"] = 350 },
            KeepOldPricesTelegramIds = " 12, 34;x, ,56 ",
        };

        options.PriceRub(Domain.Entities.SubscriptionPlan.Year, oldPrices: true).ShouldBe(1000);
        options.PriceRub(Domain.Entities.SubscriptionPlan.Year, oldPrices: false).ShouldBe(2190);
        options.PriceRub(Domain.Entities.SubscriptionPlan.Month, oldPrices: false).ShouldBe(350);
        options.PriceRub(Domain.Entities.SubscriptionPlan.Month, oldPrices: true).ShouldBe(199);
        options.KeepOldPricesIds().ShouldBe(new HashSet<long> { 12, 34, 56 }, ignoreOrder: true);
    }
}
