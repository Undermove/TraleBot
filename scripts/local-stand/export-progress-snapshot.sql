-- Снимок прогресса одного пользователя мини-аппа — одним JSON-документом.
-- ТОЛЬКО ЧТЕНИЕ: один SELECT, ничего не меняет. Выполняется на проде под ролью agent_ro.
--
-- Telegram ID подставляется вместо :telegram_id —
--   psql:      psql -At -v telegram_id=123456789 -f scripts/local-stand/export-progress-snapshot.sql
--   query.sh:  .claude/skills/db-readonly/query.sh "$(sed 's/:telegram_id/123456789/' scripts/local-stand/export-progress-snapshot.sql)"
--
-- В снимок НЕ попадают: личный словарь, квизы, платежи, источник привлечения, прогресс по глаголам.
-- Имени и username в таблице "Users" нет вовсе. Ключи внутри групп — настоящие имена колонок,
-- имена групп — настоящие имена таблиц. Колонки, где в базе лежит JSON строкой (…Json), отдаются
-- вложенным JSON, чтобы снимок читался глазами; пустая строка превращается в null.
-- Пользователя с таким Telegram ID нет — запрос вернёт ноль строк.

select json_build_object(
    'format', 'tralebot-progress-snapshot/1',
    'takenAtUtc', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'telegramId', u."TelegramId",

    -- Доступ: Pro и пробный период (см. User.HasActivePro / HasActiveTrial).
    'Users', json_build_object(
        'RegisteredAtUtc',     u."RegisteredAtUtc",
        'TrialBonusDays',      u."TrialBonusDays",
        'BonusAccessUntilUtc', u."BonusAccessUntilUtc",
        'IsPro',               u."IsPro",
        'SubscriptionPlan',    u."SubscriptionPlan",   -- 1 Month, 2 Quarter, 3 HalfYear, 4 Year, 5 Lifetime
        'SubscribedUntil',     u."SubscribedUntil",
        'ProPurchasedAtUtc',   u."ProPurchasedAtUtc",
        'AccountType',         u."AccountType"         -- 0 Free, 1 Premium
    ),

    'UsersSettings', (
        select json_build_object('CurrentLanguage', s."CurrentLanguage")  -- 0 English, 1 Georgian, 2 Russian
        from "UsersSettings" s
        where s."UserId" = u."Id"
    ),

    -- Всё, из чего собирается progress и level в ответе /api/miniapp/me. null — мини-апп ни разу не открывали.
    'MiniAppUserProgresses', (
        select json_build_object(
            'Xp',                          p."Xp",
            'XpSpent',                     p."XpSpent",
            'Streak',                      p."Streak",
            'StreakFreezes',               p."StreakFreezes",
            'LastPlayedAtUtc',             p."LastPlayedAtUtc",
            'Level',                       p."Level",   -- 'beginner' | 'intermediate' | null
            'CompletedLessonsJson',        nullif(btrim(p."CompletedLessonsJson"), '')::json,
            'SentenceBuilderProgressJson', nullif(btrim(p."SentenceBuilderProgressJson"), '')::json,
            'OnboardingHintsJson',         nullif(btrim(p."OnboardingHintsJson"), '')::json,
            'ActivityDaysJson',            nullif(btrim(p."ActivityDaysJson"), '')::json,
            'FrozenDaysJson',              nullif(btrim(p."FrozenDaysJson"), '')::json,
            'GiftStashJson',               nullif(btrim(p."GiftStashJson"), '')::json,
            'TotalTreatsGiven',            p."TotalTreatsGiven",
            'LastFedAtUtc',                p."LastFedAtUtc",
            'LastTreatIndex',              p."LastTreatIndex",
            'XpBoostDay',                  p."XpBoostDay",
            'GiftDaysAtUtc',               p."GiftDaysAtUtc",
            'GiftLessonDay',               p."GiftLessonDay",
            'Hearts',                      p."Hearts",
            'MaxHearts',                   p."MaxHearts",
            'HeartsUpdatedAtUtc',          p."HeartsUpdatedAtUtc",
            'CreatedAtUtc',                p."CreatedAtUtc",
            'UpdatedAtUtc',                p."UpdatedAtUtc"
        )
        from "MiniAppUserProgresses" p
        where p."UserId" = u."Id"
    ),

    -- «Задание дня»: в CourseJson — чем закончились минутные проверки модулей. null — заданий ещё не было.
    'DailyTaskStates', (
        select json_build_object(
            'Accuracy',     t."Accuracy",
            'LastErrors',   t."LastErrors",
            'LastNew',      t."LastNew",
            'MissedJson',   nullif(btrim(t."MissedJson"), '')::json,
            'CourseJson',   nullif(btrim(t."CourseJson"), '')::json,
            'Day',          t."Day",
            'TaskJson',     nullif(btrim(t."TaskJson"), '')::json,
            'DoneDay',      t."DoneDay",
            'GiftJson',     nullif(btrim(t."GiftJson"), '')::json,
            'CreatedAtUtc', t."CreatedAtUtc",
            'UpdatedAtUtc', t."UpdatedAtUtc"
        )
        from "DailyTaskStates" t
        where t."UserId" = u."Id"
    )
) as snapshot
from "Users" u
where u."TelegramId" = :telegram_id;
