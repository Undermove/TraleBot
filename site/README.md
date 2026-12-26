# site/ — статические страницы tralebot.com

Генератор публичных индексируемых страниц. Живёт рядом с мини-аппом, но по другим правилам —
см. раздел «Сайт vs мини-апп» в `../CLAUDE.md`.

| Раздел | Откуда берётся | Страниц |
|---|---|---|
| `/verbs/`, `/verbs/<slug>/` | `src/Trale/Verbs/verbs.json` — по странице на глагол + список | 178 + 1 |
| `/grammar/` | `content/grammar/*.md` (тексты) + пять таблиц из каталога глаголов (`lib/pages/grammar.mjs`) | 8 + 1 |
| `/phrases/` | теория уроков (`MiniAppContentProvider.cs`) и словари уроков (`Lessons/**/questions*.json`) | 7 + 1 |
| `/words/` | то же; `/words/chto-znachit/` — обратная таблица «как слышится → перевод» и истории слов из `treasures.json` | 6 + 1 |
| `/kak-skazat/`, `/kak-skazat/<slug>/` | `data/say.mjs` — фраза по-русски; грузинское находится в теории и словарях уроков (`lib/pages/say.mjs`). Нет фразы в уроках — нет страницы. Чего нет в уроках, берём из `Lessons/Treasures/treasures.json` и `data/open-phrases.json` (там у каждой фразы адрес открытого источника). Запись звука — обычный `<audio>`, без скрипта | 28 + 1 |
| `/perevodchik/` | «Русско-грузинский переводчик русскими буквами»: поиск по разговорнику из данных продукта (`lib/data/dictionary.mjs` → `slovar.json` рядом со страницей), грузинский текст → русскими буквами по таблице мини-аппа, кнопка в бота. Тексты и выбор фраз — `data/translator.mjs`, вёрстка — `lib/pages/translator.mjs`, скрипт — `lib/pages/translator.client.js` | 1 |
| `/learn/`, `/learn/<язык>/` | `data/learn.mjs` — английские страницы с формой вейт-листа (`lib/pages/learn.mjs`, свой каркас без русской навигации); форма уходит обычным POST на `/waitlist` | 5 + 1 + «спасибо» |
| `/en/`, `/en/<путь>/` | `content-en/**/*.md` — английские страницы (`lib/pages/en.mjs`, каркас и форма вейт-листа в `lib/en-layout.mjs`). На `/en/georgian-keyboard/` — онлайн-клавиатура (`lib/pages/keyboard.client.js`, раскладка `georgian-layout.js` общая с расширением Chrome) и политика расширения `#privacy`, на неё ссылается Chrome Web Store: адрес не менять. На `/en/georgian-alphabet/` есть тренажёр 33 букв и перевод букв в латиницу (`lib/pages/alphabet.client.js`) | 2 + 1 |

## Английские страницы

- Файл `content-en/<путь>.md` становится `/en/<путь>/`, `_index.md` — самой `/en/`. Папки внутри работают так же: `content-en/verbs/be.md` → `/en/verbs/be/`.
- Перевод русской страницы: `translates: /grammar/alphabet/` во front matter. Обе страницы получают `hreflang`.
- Обязательны `title`, `description`, `tag` (метка `seo_en_*` для бота и поле `src` вейт-листа), `updated`. Необязательны `h1`, `lead`, `card`, `label`, `join`, `order`.
- Виджеты в тексте: `{{trainer}}`, `{{letters}}`, `{{scripts}}`, `{{converter}}`, `{{alphabet-button}}`. Буквы, записи и штрихи берутся из данных мини-аппа (`lib/data/alphabet.mjs`), английские звуки и значения слов — из `data/en/alphabet.mjs`.
- Курс пока на русском, поэтому каждая страница говорит об этом прямо: главное действие — вейт-лист, ссылка в бота — для тех, кто читает по-русски. Когда выйдет английская версия, поменять текст в `lib/pages/en.mjs`.
- `duolingo-georgian.md` называет дату, когда мы проверили список курсов Duolingo. При правке проверить заново.

## Как это устроено

```
site/
  build.mjs              сборка: собирает страницы всех видов в один формат, пишет HTML и sitemap.xml
  indexnow.mjs           отправка URL из sitemap в IndexNow (Яндекс, Bing) — запускать после деплоя
  site.config.json       baseUrl, бот, токены верификации, generatedUpdated (lastmod страниц из данных), indexNowKey
  lib/template.mjs       HTML-каркас + инлайн CSS (Minankari)
  lib/frontmatter.mjs    парсер front matter
  lib/data/verbs.mjs     каталог глаголов: слаги, транскрипция, названия времён
  lib/data/theory.mjs    читает List/Example/Paragraph из MiniAppContentProvider.cs как данные
  lib/data/lessons.mjs   словари уроков (lexicon) из Lessons/**/questions*.json
  lib/pages/verbs.mjs    страница глагола и список /verbs/
  lib/pages/grammar.mjs  сводные таблицы: времена, прошедшее, будущее, глаголы движения, «у меня есть»
  lib/pages/reference.mjs вёрстка страниц разговорника и слов
  lib/data/dictionary.mjs словарик для /perevodchik/: все пары «русское — грузинское» из истории «Знакомства», теории, словарей уроков и каталога глаголов, со звуком, где запись есть
  lib/pages/translator.mjs страница-инструмент /perevodchik/ (единственная со скриптом) и её slovar.json
  data/reference.mjs     какие списки уроков на какой странице (/phrases/, /words/) + title/h1/description
  data/verb-slugs.json   замороженные слаги глаголов (лемма → slug)
  content/<раздел>/      тексты, написанные руками: _index.md — страница раздела, <slug>.md — темы
  static/                копируется в корень сайта как есть (og-картинки, ключ IndexNow, файлы верификации)
  test/                  node --test
```

Сборка пишет в `../src/Trale/wwwroot/` (тот же каталог, откуда ASP.NET отдаёт SPA): папки разделов,
`sitemap.xml`, файлы из `static/`. `index.html`, `assets/`, `audio/` мини-аппа не трогаются. В Docker
сборка идёт в первой (node) стадии сразу после `vite build`; данные для неё (`verbs.json`,
`MiniAppContentProvider.cs`, `Lessons/`) копируются в стадию отдельными `COPY` — список путей в
`DATA_FILES` в `build.mjs`.

Локально сборка переписывает отслеживаемый git'ом `src/Trale/wwwroot/sitemap.xml` и кладёт рядом папки
разделов. Перед коммитом: `git checkout -- src/Trale/wwwroot/sitemap.xml` и не добавлять сгенерированное.

## Страницы из данных: правила

- **Грузинское только из данных.** В `data/reference.mjs` и шаблонах нет ни одного грузинского слова:
  списки выбираются по модулю и номеру урока, фильтруются и переименовываются по русской стороне.
  Тест сверяет каждое грузинское слово на страницах с данными репозитория, а каждую форму на странице
  глагола — с `verbs.json` этого глагола.
- **Времена называются по смыслу** («Прошедшее: сделал»), учебный термин — один раз мелким шрифтом в
  `<span class="term">` («в учебниках — аорист»). Термин вне этого места роняет тест.
- **Транскрипция — кириллицей**, по тому же правилу, что `cyr()` в мини-аппе (тест сверяет таблицу букв).
- **Слаг глагола**: `<первый русский перевод транслитом>-<словарная форма латиницей>`, например
  `idti-midis`. Выпущенный слаг не меняется никогда: он записан в `data/verb-slugs.json`, и замок
  важнее правила — исправленный перевод не сдвинет URL. Новый глагол в каталоге: `npm run lock-slugs`
  и закоммитить файл (тест напомнит).
- **Скрипт есть только на `/perevodchik/`, `/en/georgian-alphabet/` и `/en/georgian-keyboard/`.** Вторая страница — тренажёр: без скрипта остаётся таблица букв. Про первую: Это инструмент: поиск по `slovar.json` и транскрипция в браузере. Скрипт инлайновый, к `/api` не ходит; текст для поисковика (таблица фраз, как читать, ответы) лежит в HTML и читается без JavaScript. Словарик собирается скриптом: каждая грузинская строка есть в файле продукта, из которого взята (`test/translator.test.mjs`). Кроме `DATA_FILES` страница читает `miniapp-src/src/intro/story.json`, `intro/audio.ts` и список файлов `miniapp-src/public/audio` (`DICTIONARY_FILES`) — как данные, ничего не импортируя.
- **lastmod** страниц из данных — `generatedUpdated` в `site.config.json`. Менять, когда меняются данные
  или шаблоны, иначе дата в sitemap врёт.
- Параллельные таблицы (`alt`) без перевода в данных показываются без русских фраз; таблица, совпадающая
  с основной, не показывается.

## После деплоя: IndexNow

```
cd site && node indexnow.mjs            # все URL из https://tralebot.com/sitemap.xml → Яндекс и Bing
node indexnow.mjs --dry-run             # только показать список
node indexnow.mjs --only /verbs/        # только один раздел
```

Скрипт сначала проверяет, что `https://tralebot.com/<ключ>.txt` отдаётся (ключ лежит в `static/`),
потом шлёт список. Ответ 200 или 202 — принято. Google в IndexNow не участвует: ему достаточно sitemap.

## Как добавить страницу с текстом

Это про тексты, написанные руками.

1. Создать `content/grammar/<slug>.md` (slug — латиница, цифры, дефис; он станет URL `/grammar/<slug>/`).
2. Front matter:

```
---
title: Заголовок для <title> и превью        # обязательно, уникальный
h1: Заголовок на странице                     # опционально, по умолчанию = title
description: 1–2 предложения для сниппета     # обязательно, уникальный
order: 20                                     # порядок в списке раздела
related: [cases, postpositions]               # slugs соседних страниц → блок «Смотрите также»
draft: true                                   # noindex + нет в sitemap; снять, когда текст готов
updated: 2026-09-14                           # lastmod в sitemap и dateModified в JSON-LD
source: откуда взяты факты                    # для ревью
---
```

3. Тело — Markdown (GFM): таблицы, списки, ссылки. Пример с переводом оформляется цитатой из двух абзацев:

```
> კაცი მუშაობს
>
> Мужчина работает
```

4. `npm run build && npm test`. Грузинский текст автоматически оборачивается в `<span lang="ka">`.

## Верификация в Search Console и Вебмастере

Либо meta-теги — заполнить `verification.google` / `verification.yandex` в `site.config.json`,
либо файловый способ — положить выданный файл в `static/`. См. `static/README.md`.

## Как добавить страницу из данных

- Разговорник или слова: новый объект в `data/reference.mjs` (раздел, slug, title, h1, description, блоки).
  Блок берёт список через `S.list(модуль, урок)`, `S.examples(модуль, урок)` или `S.lexicon(lesson_id)`.
- Сводная таблица по глаголам: новый блок в `lib/pages/grammar.mjs`.
- Перед публикацией сверить выбранные списки уроков с `verbs.json` или открытым источником: в уроках
  бывали ошибки. Что не сошлось — не публиковать, записать в `SEO-PLAN.md`.
