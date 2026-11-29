namespace Application.CardPayments;

/// <summary>
/// The exact sum of a transfer. The kopecks are picked at random and differ from every other pending
/// request, so the owner tells transfers apart in the bank app by the sum alone: 1490,37 ₽ is one
/// person, 1490,52 ₽ another (tetri likewise for lari: 50,37 ₾). Never ,00 — a round sum looks like a mistake and matches nothing.
/// </summary>
public static class CardPaymentAmounts
{
    public static long Pick(int priceRub, IReadOnlyCollection<long> takenKopecks, Random random)
    {
        if (priceRub <= 0) throw new ArgumentOutOfRangeException(nameof(priceRub));

        var taken = takenKopecks as ISet<long> ?? takenKopecks.ToHashSet();
        // All 99 kopeck values of a price in use is far beyond the volume this is for; then the next ruble up.
        for (var rub = (long)priceRub; ; rub++)
        {
            var free = Enumerable.Range(1, 99).Select(k => rub * 100 + k).Where(a => !taken.Contains(a)).ToList();
            if (free.Count > 0)
            {
                return free[random.Next(free.Count)];
            }
        }
    }

    /// <summary>"1490,37" (rubles) or "50,37" (lari) — hundredths after a comma.</summary>
    public static string Format(long kopecks) => $"{kopecks / 100},{kopecks % 100:00}";
}
