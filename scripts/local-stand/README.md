# Локальный стенд со своим настоящим прогрессом

Зачем: открыть мини-апп на локальном стенде (тест-бот `@traletest_bot`) и увидеть его так, как он
выглядит у тебя на проде — с твоим опытом, серией, пройденными уроками и доступом.

Что здесь лежит:

| Файл | Что делает |
|---|---|
| `export-progress-snapshot.sql` | Один запрос **только на чтение**. По Telegram ID отдаёт снимок прогресса одним JSON. Выполняется на проде. |
| `load-progress-snapshot.sh` | Загружает снимок в **локальную** базу. В чужую базу писать отказывается. |

## 1. Поднять стенд

Нужны: Docker, .NET SDK 11, Node, ngrok, psql (`brew install libpq`).

Один раз — конфиг. Файла `src/Trale/appsettings.local.json` в свежем worktree нет, а без него бэкенд
не знает ни бота, ни базу. Скопируй его из worktree, где стенд уже поднимался, либо создай из
`src/Trale/appsettings.example.json`. Какие ключи должны быть заполнены:

- `BotConfiguration:BotName` — имя тест-бота;
- `BotConfiguration:Token` — токен тест-бота (не прод-бота);
- `BotConfiguration:HostAddress` — адрес туннеля, см. шаг 4;
- `BotConfiguration:WebhookToken` — любая случайная строка;
- `BotConfiguration:PaymentProviderToken`;
- `BotConfiguration:MiniAppEnabled` — `true`, иначе у бота не будет кнопки меню, открывающей мини-апп;
- `OpenAiConfiguration:ApiKey`, `GoogleTranslateApiConfiguration:ApiKeyBase64`;
- `ConnectionStrings:TraleBotDb` — локальная база из `docker-compose-local.yml`:
  хост `localhost`, порт `5435`, пользователь `test`, база `tralebot`.

Файл не занесён в `.gitignore` — следи, чтобы он не попал в коммит.

Дальше, из корня репозитория:

```bash
# 1. База (контейнер tralebot-db-1, порт 5435)
docker compose -f docker-compose-local.yml up -d

# 2. Мини-апп → src/Trale/wwwroot. VITE_COURSE_LAB=1 — сборка стенда: новая карта на вкладке «Курс»
#    включена владельцу сразу, и на ней есть служебная панель «стенд» (см. ниже).
cd src/Trale/miniapp-src && npm install && VITE_COURSE_LAB=1 npm run build && cd -

# 3. Туннель — в отдельном терминале
ngrok http 1402
```

4. Адрес туннеля (`https://….ngrok-free.app`) вписать в `appsettings.local.json` →
   `BotConfiguration:HostAddress`. Адрес меняется при каждом новом запуске ngrok.

```bash
# 5. Бэкенд на :1402 (профиль TraleBot включает окружение local — оно и подхватывает appsettings.local.json)
dotnet run --project src/Trale --launch-profile TraleBot
```

При старте бэкенд сам накатывает миграции на базу, ставит вебхук тест-бота на адрес туннеля и,
если `MiniAppEnabled` = `true`, кнопку меню, открывающую мини-апп.

6. В Telegram открыть `@traletest_bot`, отправить `/start` (так в локальной базе появляется твой
   пользователь), затем открыть мини-апп кнопкой меню.

После правок фронтенда — снова `VITE_COURSE_LAB=1 npm run build`, перезапустить бэкенд, закрыть и открыть мини-апп.
Сборка переписывает `src/Trale/wwwroot/index.html`, он под git — в коммит его не бери.

Вариант без Telegram и без туннеля, для быстрых проверок в браузере: `scripts/dev/run-local-backend.sh`
(своя база в контейнере `tralebot-local-dev`, порт 5441) и `python3 scripts/dev/local-miniapp-url.py` —
печатает ссылку для входа тестовым пользователем с Telegram ID 777. Снимок можно загрузить и туда,
см. ниже.

### Карта курса на стенде

Карту видит только владелец (Telegram ID владельца задан в бэкенде, `GetMiniAppProfile.cs`), поэтому на
стенд надо зайти своим аккаунтом. В сборке стенда (`VITE_COURSE_LAB=1`) карта включена ему сразу; в обычной
сборке — тумблером: профиль → админка → «Ещё» → «Система» → «Карта на вкладке „Курс“».

Слева под шапкой карты в сборке стенда есть кнопка «стенд» — служебная панель:

- «Сдать рубеж A1 / A2 / B1 / B2» — проигрывает сдачу экзамена: волна до арки, гирлянды, смена транспорта;
- «Закрыть эту станцию, кроме последнего урока» — у выбранной станции остаётся один непройденный урок:
  зайди на улицу, пройди его — карта сама поднимется и отпразднует станцию;
- «Показать окошко „что нового“ ещё раз»;
- «Сбросить служебное состояние» — вернуть настоящий прогресс.

Всё это живёт в localStorage браузера (ключ `course-map-lab`), на сервер и в базу ничего не пишется.
В обычную сборку (`npm run build` без переменной, она же идёт на прод) панель не попадает совсем.

## 2. Снять снимок на проде (только чтение)

Через скилл `db-readonly` (роль `agent_ro`, запись в ней запрещена самой базой). Подставь свой Telegram ID:

```bash
.claude/skills/db-readonly/query.sh \
  "$(sed 's/:telegram_id/123456789/' scripts/local-stand/export-progress-snapshot.sql)" \
  > /tmp/my-progress.json
```

В файле будет заголовок psql и строка `(1 row)` вокруг JSON — так и оставь, загрузчик их отбросит.
Если там `(0 rows)` — пользователя с таким Telegram ID на проде нет.

То же напрямую через psql, если подключение уже есть: `psql -At -v telegram_id=123456789 -f scripts/local-stand/export-progress-snapshot.sql`.

## 3. Загрузить в локальную базу

```bash
scripts/local-stand/load-progress-snapshot.sh /tmp/my-progress.json
```

Потом закрыть и заново открыть мини-апп.

- Второй аргумент — Telegram ID локального пользователя, если он не тот, что в снимке:
  `load-progress-snapshot.sh /tmp/my-progress.json 777`.
- `--lifetime-pro` — вдобавок выдать локальному пользователю вечный Pro. Нужен, если по снимку доступа
  нет (скрипт в конце пишет, есть ли доступ к платным модулям).
- `--dry-run` — всё проверить и выполнить, но в конце откатить. База не меняется.
- Повторный запуск заменяет прогресс этого пользователя целиком; других пользователей не трогает.
- Пользователя скрипт не создаёт. Если его ещё нет — скажет об этом; отправь `/start` тест-боту и повтори.

Куда пишет: по умолчанию в базу из `docker-compose-local.yml` (`localhost:5435`, `test`, `tralebot`).
Другое подключение — переменными `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`. Например, база
из `scripts/dev/run-local-backend.sh`:

```bash
PGPORT=5441 PGUSER=dev PGPASSWORD=dev scripts/local-stand/load-progress-snapshot.sh /tmp/my-progress.json 777
```

Две страховки от записи не туда: хост должен быть `localhost`, `127.0.0.1` или `host.docker.internal`,
и в базе должно быть не больше 50 пользователей (туннель до прода тоже выглядит как `localhost`;
порог меняется переменной `TRALE_STAND_MAX_USERS`).

## Формат снимка

```json
{
  "format": "tralebot-progress-snapshot/1",
  "takenAtUtc": "2026-12-09T12:00:00Z",
  "telegramId": 123456789,
  "Users": {
    "RegisteredAtUtc": "2026-01-15T09:30:00+00:00",
    "TrialBonusDays": 0,
    "BonusAccessUntilUtc": null,
    "IsPro": true,
    "SubscriptionPlan": 5,
    "SubscribedUntil": null,
    "ProPurchasedAtUtc": "2026-04-19T10:00:00+00:00",
    "AccountType": 0
  },
  "UsersSettings": { "CurrentLanguage": 1 },
  "MiniAppUserProgresses": {
    "Xp": 1200, "XpSpent": 300, "Streak": 7, "StreakFreezes": 1,
    "LastPlayedAtUtc": "2026-12-08T18:00:00+00:00",
    "Level": "beginner",
    "CompletedLessonsJson": { "alphabet": [1, 2, 3], "numbers": [1] },
    "SentenceBuilderProgressJson": {},
    "OnboardingHintsJson": null,
    "ActivityDaysJson": ["2026-12-08T18:00:00Z"],
    "FrozenDaysJson": null,
    "GiftStashJson": null,
    "TotalTreatsGiven": 3, "LastFedAtUtc": null, "LastTreatIndex": null,
    "XpBoostDay": null, "GiftDaysAtUtc": null, "GiftLessonDay": null,
    "Hearts": 0, "MaxHearts": 0, "HeartsUpdatedAtUtc": null,
    "CreatedAtUtc": "2026-01-15T09:31:00+00:00",
    "UpdatedAtUtc": "2026-12-08T18:00:00+00:00"
  },
  "DailyTaskStates": {
    "Accuracy": 80, "LastErrors": 1, "LastNew": "lesson",
    "MissedJson": [], "CourseJson": {},
    "Day": "2026-12-08", "TaskJson": null, "DoneDay": "2026-12-08", "GiftJson": null,
    "CreatedAtUtc": "2026-11-25T08:00:00+00:00",
    "UpdatedAtUtc": "2026-12-08T18:00:00+00:00"
  }
}
```

(Значения в примере выдуманные.)

- Имена групп — имена таблиц, ключи внутри — имена колонок. Значения переносятся как есть.
- Колонки с окончанием `Json` в базе хранятся текстом; в снимке они вложенным JSON, чтобы читать и
  править руками. Загрузчик кладёт их обратно текстом.
- `MiniAppUserProgresses` или `DailyTaskStates` равны `null` — у пользователя на проде такой строки нет;
  локальная строка тогда удаляется.
- Числа-перечисления: `SubscriptionPlan` — 1 месяц, 2 квартал, 3 полгода, 4 год, 5 навсегда;
  `AccountType` — 0 Free, 1 Premium; `CurrentLanguage` — 0 English, 1 Georgian, 2 Russian.
- Снимок можно править руками — например, убрать модуль из `CompletedLessonsJson`, чтобы посмотреть
  карту с меньшим прогрессом.

Чего в снимке нет: личного словаря, квизов, платежей, источника привлечения и прогресса раздела
«Глаголы» (его строки ссылаются на каталог глаголов по `VerbId`, а не на пользователя напрямую — переносить их отдельная задача).
Счётчик слов в ответе `/api/miniapp/me` (`vocabularyCount`) поэтому на стенде останется локальным.
