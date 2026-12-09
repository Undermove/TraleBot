#!/usr/bin/env bash
# Загружает снимок прогресса (см. export-progress-snapshot.sql) в ЛОКАЛЬНУЮ базу стенда.
# Повторный запуск заменяет прогресс этого пользователя. Подробности — scripts/local-stand/README.md.
#
#   scripts/local-stand/load-progress-snapshot.sh <снимок.json> [telegram-id] [--lifetime-pro] [--dry-run]
#
#   telegram-id     кому в локальной базе записать прогресс (по умолчанию — тот же, что в снимке)
#   --lifetime-pro  вдобавок выдать локальному пользователю вечный Pro (если по снимку доступа нет)
#   --dry-run       всё проверить и выполнить, но в конце откатить — база не меняется
#
# Подключение: переменные PGHOST / PGPORT / PGUSER / PGPASSWORD / PGDATABASE,
# по умолчанию — база из docker-compose-local.yml (localhost:5435, test, tralebot).

set -euo pipefail

usage() { sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 64; }
fail() { echo "ОШИБКА: $*" >&2; exit 1; }

SNAPSHOT_FILE=""
TARGET_TG=""
LIFETIME_PRO=false
DRY_RUN=false
for arg in "$@"; do
  case "$arg" in
    --lifetime-pro) LIFETIME_PRO=true ;;
    --dry-run) DRY_RUN=true ;;
    -h|--help) usage ;;
    -*) echo "Неизвестный ключ: $arg" >&2; usage ;;
    *)
      if [ -z "$SNAPSHOT_FILE" ]; then SNAPSHOT_FILE="$arg"
      elif [ -z "$TARGET_TG" ]; then TARGET_TG="$arg"
      else usage; fi ;;
  esac
done
[ -n "$SNAPSHOT_FILE" ] || usage
[ -f "$SNAPSHOT_FILE" ] || fail "файл снимка не найден: $SNAPSHOT_FILE"
if [ -n "$TARGET_TG" ] && ! [[ "$TARGET_TG" =~ ^[0-9]+$ ]]; then
  fail "Telegram ID должен быть числом, получено: $TARGET_TG"
fi

# --- Только локальная база -------------------------------------------------------------------
export PGHOST="${PGHOST:-localhost}"
export PGPORT="${PGPORT:-5435}"
export PGUSER="${PGUSER:-test}"
export PGPASSWORD="${PGPASSWORD:-123456}"
export PGDATABASE="${PGDATABASE:-tralebot}"
# Эти переменные могли бы увести psql на другой сервер в обход PGHOST.
unset PGHOSTADDR PGSERVICE PGSERVICEFILE

case "$PGHOST" in
  localhost|127.0.0.1|host.docker.internal) ;;
  *) fail "хост базы «${PGHOST}» не локальный. Скрипт пишет только в localhost / 127.0.0.1 / host.docker.internal." ;;
esac

# psql из `brew install libpq` не попадает в PATH сам (так же делает .claude/skills/db-readonly/query.sh).
export PATH="/usr/local/opt/libpq/bin:/opt/homebrew/opt/libpq/bin:$PATH"
command -v psql >/dev/null 2>&1 || fail "psql не найден. Установить: brew install libpq"

run_psql() { psql -X -q -v ON_ERROR_STOP=1 "$@"; }

run_psql -Atc 'select 1' >/dev/null 2>&1 || fail "не удалось подключиться к базе $PGUSER@$PGHOST:$PGPORT/$PGDATABASE.
Локальная база поднимается так: docker compose -f docker-compose-local.yml up -d
(таблицы создаёт бэкенд при первом запуске: dotnet run --project src/Trale --launch-profile TraleBot)."

# Вторая страховка от прода: туннель до него тоже выглядит как localhost. На стенде людей единицы.
MAX_USERS="${TRALE_STAND_MAX_USERS:-50}"
USERS_TOTAL="$(run_psql -Atc 'select count(*) from "Users"' 2>/dev/null)" \
  || fail "в базе нет таблицы \"Users\" — бэкенд ещё не запускался на этой базе (миграции накатывает он)."
if [ "$USERS_TOTAL" -gt "$MAX_USERS" ]; then
  fail "в базе $USERS_TOTAL пользователей — это не похоже на локальный стенд (порог $MAX_USERS, меняется TRALE_STAND_MAX_USERS)."
fi

# --- Снимок ----------------------------------------------------------------------------------
# Файл может быть «чистым» JSON или выводом psql с заголовком и «(1 row)» — берём от первой { до последней }.
SNAPSHOT="$(cat "$SNAPSHOT_FILE")"
case "$SNAPSHOT" in *"{"*"}"*) ;; *) fail "в файле $SNAPSHOT_FILE нет JSON-объекта (пустой результат запроса? проверь Telegram ID на проде)." ;; esac
SNAPSHOT="${SNAPSHOT#"${SNAPSHOT%%\{*}"}"
SNAPSHOT="${SNAPSHOT%"${SNAPSHOT##*\}}"}"
[ "${#SNAPSHOT}" -le 200000 ] || fail "снимок подозрительно большой (${#SNAPSHOT} символов) — это точно он?"

SNAPSHOT_INFO="$(run_psql -At -v snapshot="$SNAPSHOT" <<'SQL'
select coalesce(:'snapshot'::json ->> 'format', '') || '|' || coalesce(:'snapshot'::json ->> 'telegramId', '');
SQL
)" || fail "файл $SNAPSHOT_FILE не разбирается как JSON."
SNAPSHOT_FORMAT="${SNAPSHOT_INFO%%|*}"
SNAPSHOT_TG="${SNAPSHOT_INFO##*|}"
[ "$SNAPSHOT_FORMAT" = "tralebot-progress-snapshot/1" ] \
  || fail "неизвестный формат снимка: «${SNAPSHOT_FORMAT}» (ожидается tralebot-progress-snapshot/1)."

TARGET_TG="${TARGET_TG:-$SNAPSHOT_TG}"
[[ "$TARGET_TG" =~ ^[0-9]+$ ]] || fail "в снимке нет telegramId — передай Telegram ID вторым аргументом."

FOUND="$(run_psql -Atc "select count(*) from \"Users\" where \"TelegramId\" = $TARGET_TG")"
if [ "$FOUND" = "0" ]; then
  fail "в локальной базе нет пользователя с Telegram ID $TARGET_TG.
Он появляется, когда бот стенда впервые получает от этого аккаунта сообщение:
открой тест-бота (@traletest_bot) в Telegram с нужного аккаунта и отправь /start
(бэкенд и туннель при этом должны работать), затем запусти скрипт ещё раз."
fi
[ "$FOUND" = "1" ] || fail "в локальной базе $FOUND пользователей с Telegram ID $TARGET_TG — ожидался один."

if $DRY_RUN; then FINISH="rollback"; else FINISH="commit"; fi

# --- Загрузка одной транзакцией ----------------------------------------------------------------
# json (не jsonb): вложенные JSON-колонки возвращаются тем же текстом, что был на проде.
run_psql -v snapshot="$SNAPSHOT" -v tg="$TARGET_TG" -v lifetime_pro="$LIFETIME_PRO" -v finish="$FINISH" <<'SQL'
begin;

create temp table _snap on commit drop as
select d                              as doc,
       d -> 'Users'                   as usr,
       d -> 'UsersSettings'           as settings,
       d -> 'MiniAppUserProgresses'   as progress,
       d -> 'DailyTaskStates'         as daily,
       (select "Id" from "Users" where "TelegramId" = :'tg'::bigint) as user_id
from (select :'snapshot'::json as d) s;

-- Доступ (Pro / пробный период).
update "Users" u set
    "RegisteredAtUtc"     = coalesce((s.usr ->> 'RegisteredAtUtc')::timestamptz, u."RegisteredAtUtc"),
    "TrialBonusDays"      = coalesce((s.usr ->> 'TrialBonusDays')::int, 0),
    "BonusAccessUntilUtc" = (s.usr ->> 'BonusAccessUntilUtc')::timestamptz,
    "IsPro"               = coalesce((s.usr ->> 'IsPro')::boolean, false),
    "SubscriptionPlan"    = (s.usr ->> 'SubscriptionPlan')::int,
    "SubscribedUntil"     = (s.usr ->> 'SubscribedUntil')::timestamptz,
    "ProPurchasedAtUtc"   = (s.usr ->> 'ProPurchasedAtUtc')::timestamptz,
    "AccountType"         = coalesce((s.usr ->> 'AccountType')::int, 0)
from _snap s
where u."Id" = s.user_id and json_typeof(s.usr) = 'object';

-- --lifetime-pro: как GrantProService с планом Lifetime.
update "Users" u set
    "IsPro" = true,
    "SubscriptionPlan" = 5,
    "SubscribedUntil" = null,
    "ProPurchasedAtUtc" = coalesce(u."ProPurchasedAtUtc", now())
from _snap s
where u."Id" = s.user_id and :'lifetime_pro'::boolean;

update "UsersSettings" us set
    "CurrentLanguage" = (s.settings ->> 'CurrentLanguage')::int
from _snap s
where us."UserId" = s.user_id
  and json_typeof(s.settings) = 'object'
  and (s.settings ->> 'CurrentLanguage') is not null;

-- Прогресс мини-аппа: одна строка на пользователя, заменяется целиком.
delete from "MiniAppUserProgresses" p using _snap s where p."UserId" = s.user_id;

insert into "MiniAppUserProgresses" (
    "Id", "UserId",
    "Xp", "XpSpent", "Streak", "StreakFreezes", "LastPlayedAtUtc", "Level",
    "CompletedLessonsJson", "SentenceBuilderProgressJson", "OnboardingHintsJson",
    "ActivityDaysJson", "FrozenDaysJson", "GiftStashJson",
    "TotalTreatsGiven", "LastFedAtUtc", "LastTreatIndex",
    "XpBoostDay", "GiftDaysAtUtc", "GiftLessonDay",
    "Hearts", "MaxHearts", "HeartsUpdatedAtUtc",
    "CreatedAtUtc", "UpdatedAtUtc")
select
    gen_random_uuid(), s.user_id,
    coalesce((p ->> 'Xp')::int, 0),
    coalesce((p ->> 'XpSpent')::int, 0),
    coalesce((p ->> 'Streak')::int, 0),
    coalesce((p ->> 'StreakFreezes')::int, 0),
    (p ->> 'LastPlayedAtUtc')::timestamptz,
    p ->> 'Level',
    coalesce(p ->> 'CompletedLessonsJson', '{}'),
    coalesce(p ->> 'SentenceBuilderProgressJson', '{}'),
    p ->> 'OnboardingHintsJson',
    p ->> 'ActivityDaysJson',
    p ->> 'FrozenDaysJson',
    p ->> 'GiftStashJson',
    coalesce((p ->> 'TotalTreatsGiven')::int, 0),
    (p ->> 'LastFedAtUtc')::timestamptz,
    (p ->> 'LastTreatIndex')::int,
    (p ->> 'XpBoostDay')::date,
    (p ->> 'GiftDaysAtUtc')::timestamptz,
    (p ->> 'GiftLessonDay')::date,
    coalesce((p ->> 'Hearts')::int, 0),
    coalesce((p ->> 'MaxHearts')::int, 0),
    (p ->> 'HeartsUpdatedAtUtc')::timestamptz,
    coalesce((p ->> 'CreatedAtUtc')::timestamptz, now()),
    coalesce((p ->> 'UpdatedAtUtc')::timestamptz, now())
from _snap s, lateral (select s.progress as p) x
where json_typeof(s.progress) = 'object';

-- «Задание дня»: тоже одна строка на пользователя.
delete from "DailyTaskStates" t using _snap s where t."UserId" = s.user_id;

insert into "DailyTaskStates" (
    "Id", "UserId",
    "Accuracy", "LastErrors", "LastNew", "MissedJson", "CourseJson",
    "Day", "TaskJson", "DoneDay", "GiftJson",
    "CreatedAtUtc", "UpdatedAtUtc")
select
    gen_random_uuid(), s.user_id,
    (t ->> 'Accuracy')::int,
    coalesce((t ->> 'LastErrors')::int, 0),
    t ->> 'LastNew',
    coalesce(t ->> 'MissedJson', '[]'),
    coalesce(t ->> 'CourseJson', '{}'),
    (t ->> 'Day')::date,
    t ->> 'TaskJson',
    (t ->> 'DoneDay')::date,
    t ->> 'GiftJson',
    coalesce((t ->> 'CreatedAtUtc')::timestamptz, now()),
    coalesce((t ->> 'UpdatedAtUtc')::timestamptz, now())
from _snap s, lateral (select s.daily as t) x
where json_typeof(s.daily) = 'object';

-- Что получилось (доступ считается так же, как в Domain/Entities/User.cs).
\pset format unaligned
\pset tuples_only on
\pset fieldsep ''
select
    E'\nЗагружено для Telegram ID ' || u."TelegramId" || ' (снимок от ' || coalesce(s.doc ->> 'takenAtUtc', '?') || E')\n' ||
    '  опыт: ' || coalesce(p."Xp"::text, '—') || ', потрачено: ' || coalesce(p."XpSpent"::text, '—') ||
    ', серия: ' || coalesce(p."Streak"::text, '—') || ', заморозок: ' || coalesce(p."StreakFreezes"::text, '—') || E'\n' ||
    '  уровень: ' || coalesce(p."Level", 'не выбран') || E'\n' ||
    '  пройдено уроков: ' || coalesce((
        select sum(json_array_length(e.value))::text || ' в ' || count(*)::text || ' модулях'
        from json_each(p."CompletedLessonsJson"::json) e
        where json_typeof(e.value) = 'array'), '0') || E'\n' ||
    '  задание дня: ' || case when exists (select 1 from "DailyTaskStates" t where t."UserId" = u."Id") then 'есть' else 'нет' end || E'\n' ||
    '  доступ к платным модулям: ' || case
        when u."IsPro" and u."SubscriptionPlan" = 5 then 'да, вечный Pro'
        when u."IsPro" and u."SubscribedUntil" > now() then 'да, Pro до ' || to_char(u."SubscribedUntil" at time zone 'utc', 'YYYY-MM-DD')
        when u."IsPro" then 'НЕТ — подписка закончилась (запусти с --lifetime-pro)'
        when greatest(u."RegisteredAtUtc" + make_interval(days => 30 + u."TrialBonusDays"), coalesce(u."BonusAccessUntilUtc", '-infinity')) > now()
            then 'да, пробный период'
        else 'НЕТ — пробный период закончился (запусти с --lifetime-pro)'
    end
from "Users" u
join _snap s on s.user_id = u."Id"
left join "MiniAppUserProgresses" p on p."UserId" = u."Id";

:finish;
SQL

if $DRY_RUN; then
  echo "Пробный прогон (--dry-run): изменения откатаны, база не тронута."
else
  echo "Готово. Закрой и заново открой мини-апп — он перечитает прогресс."
fi
