# src/b2 — модули уровня B2

Каждая папка — один модуль (`_plans/b2/00-concept.md`). Заготовки уже вписаны во все реестры, строитель правит только своё.
Общие правила — `_plans/b1-builder-brief.md`, набор — `lessonkit/README.md` (разделы «B1» и «B2»).

## Твои файлы

| где | что |
|---|---|
| `src/b2/<id>/` | `meta.ts`, `data.ts`, `art.ts`, `mechanics.ts`, `stories.ts`, `engine.ts` (заготовки лежат), плюс свои `scene.ts`, `<id>.css`, `material.json`, `<id>.test.ts` |
| `public/audio/<id>/` | записи: `node scripts/audio/gen-clips.mjs <id>` и `… <id> --story all` |
| `e2e/<id>.spec.ts` | автоигрок, 15 уроков, четыре размера |
| `src/Trale/MiniApp/MiniAppContentProvider.<Pascal>.cs` | уроки `Lesson(1, …)` … `Lesson(15, …)` |
| `src/Trale/Lessons/Georgian<Pascal>/` | `questions.json`, `questions2.json` … `questions15.json`; в сборку и в тест «слово из вопроса было в теории» попадают сами |

| id | станция | механики (имена не менять) |
|---|---|---|
| `say-turns-out` | `say` | `torchLevel`, `cameraLevel` |
| `say-never` | `say` | `neverLevel`, `scratchLevel` |
| `say-told` | `say` | `phoneLevel`, `gossipLevel` |
| `real-which` | `real` | `lineupLevel`, `accordionLevel` |
| `real-signs` | `real` | `errandLevel`, `bakeryLevel` |
| `real-news` | `real` | `radioLevel`, `frontPageLevel` |
| `mind-agree` | `mind` | `ropeLevel`, `coolLevel` |
| `mind-should` | `mind` | `rewindLevel`, `platformLevel` |
| `mind-debate` | `mind` | `reasonTowerLevel`, `courtLevel` |

«Башня доводов» зовётся `reasonTowerLevel`, а не `towerLevel`: это имя уже занял модуль A2 `city-compare` (тест `b2.test.ts` ловит повторы).

## Как включить модуль

В `meta.ts`: `lessons: 15` и убрать `soon`. До этого ученик модуля не видит, даже если сервер уже отдаёт его уроки:
каталог фильтрует `HIDDEN_MODULE_IDS`, станция стоит на карте с названием и обещанием, без кнопки.
Когда готов первый модуль станции `say`, прежний `pronoun-declension` уходит с её улицы и из счёта ступени B2.1 —
так же было с прежними темами на станциях B1.

Названия частей (`parts`) в `meta.ts` предварительные — уточни. Тексты по частям в `course/skills.ts` и обещание
в `course/levels.ts` написаны по концепции; разошлись с уроками — поправь только свою строку.

## Разговор с Нино (уроки 10 и 15)

В `rules` разговора последней стоит `trapCheck(вопросы, { fine })`, иначе ловушка получает «Всё верно». У каждого слова ответов и ловушек,
включая вопросы из прошлых модулей, есть перевод (`questionRu`). В тесте модуля — `checkTalk(…)` → `[]`.
Подробно — `lessonkit/README.md`, «Ловушки в разговоре».

## Грузинский

Подписи модулей (`ka`) взяты из Викисловаря и Tatoeba, источник — в комментарии рядом. Для уроков — `material.json` со ссылкой на каждую строку.
