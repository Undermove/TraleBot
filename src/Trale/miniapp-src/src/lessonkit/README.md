# lessonkit — памятка строителю модуля A2, B1 и B2

Общий набор урока-игры. Рабочий образец целиком — `lessonkit/demo/engine.ts` (его проходит `e2e/lessonkit-demo.spec.ts`).
Все примеры ниже компилируются: они лежат в `lessonkit/demo/readme.ts`.

## Твои файлы — только `src/a2/<id>/` (заготовки уже лежат)

| файл | что в нём |
|---|---|
| `meta.ts` | название, подпись, три части, `lessons`. Пока `lessons: 0` — модуля нет ни в уровнях, ни на карте, ни в «Задании дня». Поставь 15, когда уроки готовы (тест сверяет с числом уроков в `engine.ts`). |
| `data.ts` | `DATA: ModuleData` — `WORDS`, `PHRASES`, `QUESTIONS`, `AUDIO`. Только данные, без DOM и без набора: файл читают чужие разминки, экзамен и скрипт озвучки. Ключ слова = имя записи. Слово с чужой записью: `a: 'city:cafe'` — заново не озвучивается. |
| `art.ts` | `ART` — картинки, ключ → SVG 64×64. id градиентов с префиксом модуля. |
| `mechanics.ts` | `MECHANICS` (новые механики) и `RECALL` (по одному раунду для чужих смесей). Попадает в общий бандл — без тяжёлого. |
| `engine.ts` | `createKit`, план уроков, `export default kit.module(...)`. Грузится лениво. |

Ещё твои: `public/audio/<id>/`, `e2e/<id>.spec.ts`, `src/a2/<id>/*.test.ts`, на бэкенде `MiniAppContentProvider.<Module>.cs` (уроки `Lesson(N…)`) и `Lessons/Georgian<Module>/questions*.json` — модуль включается сам, когда файлы вопросов лежат подряд с первого.

Импорт — только из `../../lessonkit` (типы и `createKit`), `../../lessonkit/data` (типы данных), `../../lessonkit/clips` (`audioOf`). Движки `city/`, `myday/` напрямую не импортируй.

## Общие файлы не трогай

`lessonkit/**`, `city/**`, `myday/**`, `course/**`, `coursemap/**`, `types.ts`, `screens/**`, `e2e/lessonkit/**`, `ModuleRegistry.cs`, `MiniAppContentProvider.cs`, `CoursePlanner.cs`, `Trale.csproj`. Твой модуль во все реестры уже вписан. Если без правки общего файла никак — отдельный коммит с префиксом `lessonkit:`, только добавление, опубликованные подписи не менять.

## Набор

`createKit({ module, name, words, icons })` отдаёт `kit`: слова `kit.W(k)`, картинки `kit.IC(k)`, звук `kit.say(k)`, `kit.fx`, таймеры `kit.later / every / wait` (их ускоряет тест и гасит выход из игры — `setTimeout` не используй), подсказки `kit.tip / ghost`, `kit.draggable`, `kit.cyr` (транскрипция — только через неё), `kit.$`, `kit.onReset(fn)` для уборки. Чужое слово — по ключу с префиксом: `city:cafe`, `md:coffee`, `num:7`, `past-yesterday:gushin`; так же в любом `pool`.

Шаги: `kit.S.learnRow / bubbleRounds / labelLevel / pairsLevel / catchLevel / sortRounds / ninoStep / orderLevel / truthRounds / handRounds / readLevel / episode / mix`, своя механика — `kit.S.of(имя, fn, opts)`. Раунды для смеси: `kit.P.bubble / catch / sort / nino / truth / hand / of`. Параметры — в `lessonkit/types.ts`.

## Урок, разминка, случайный раунд

```ts
const PLAN: LessonFactory[] = [
  () => ({ act: 0, title: 'Я пошёл', sub: 'первое слово о вчера', levels: [
    // разминка: карточки прошлых модулей (ключи с префиксом), сид — дата и номер урока
    { review: true, name: 'Из «По городу»: на слух', run: S.bubbleRounds({ pool: recall.pick(['places'], 4), n: 3, rounds: 2, listen: true }) },
    { name: 'Мультик: туда', run: S.episode(EP_WENT) },
    { name: 'Два слова', run: S.learnRow(['gushin', 'tsavedi']) },
    { name: 'Штамп', run: S.of('stampLevel', stamp, { rows: ['tsavedi', 'gushin'] }) },
    // смесь: свой раунд, случайное повторение в родной механике темы, шаг «Города»
    { name: 'Смесь', run: kit.mix([P.sort(cards, ZONES), recall.random(), recall.city.where()]) },
    // чужая механика по имени; пока того модуля нет в сборке — запасной шаг (третий параметр или три картинки на слух)
    { name: 'Как у соседей', run: recall.use('past-who.whoLevel', { rounds: 2 }, S.pairsLevel(['gushin', 'tsavedi', 'movdivar'])) },
  ], end: { big: 'წავედი', text: 'Ты умеешь сказать, что пошёл.', items: kit.items(['gushin', 'tsavedi']) } }),
]
export default kit.module({ acts: ['Демо'], plan: PLAN, adds: [2] })
```

- Первый шаг каждого урока — `review: true`; соседние шаги — разные механики; не больше 4 новых единиц на урок (`adds`).
- `recall.pick(tags | null, n)` — ключи прошлого материала (теги: `letters greet numbers clock day places where taxi food prices` и теги слов A2 из `tags`). Берёт только модули раньше твоего; «Ещё раз» в тот же день даёт те же карточки.
- `recall.random()` — раунд для `mix`; несколько в одном уроке — `recall.random({ n: 1 })`, `{ n: 2 }`.
- Готовые шаги: `recall.city.taxi / where / bus / sign / shiZe / howWhere / fromTo`, `recall.cityFood.counter / price / cheap / wantBuy`, `recall.myDay.order / hand / truth / meShe` — годятся и шагом урока, и раундом смеси.
- `recall.use('модуль.механика', opts, запасной?)` — чужая механика на её родных словах и записях. Запасной шаг помечен `fallback`; перед сдачей их быть не должно (`checkModule` без `allowFallback`).
- Урок 15 — финал: `(ctx) => { kit.talkGame({ title, sub: ctx.sub, who, qs, rules, can, again: ctx.again, bank: ctx.bank, final: true }) }` — ничего не возвращает.

## Мультик

```ts
const EP_WENT: EpisodeDef = {
  title: 'Туда', calendar: true, cat: { x: 86 },
  props: [{ id: 'home', ic: 'home', x: 30, y: 6, w: 70 }],
  async run(a) {
    a.at(30); a.word('ვედი', '…пошёл')
    await a.rewind('Потяни солнце назад — будет вчера')
    await a.prefix({ add: 'წა', to: 'წავედი', toRu: 'я пошёл', toA: 'tsavedi', choice: ['მო', 'წა'], drag: 'Бомбора уходит. Какая приставка?' })
    a.split([{ t: 'წა', kind: 'pre', ru: 'туда' }, { t: 'ვედი', kind: 'mid' }], 'я пошёл')
    await a.wait(1200)
  },
}
```

Новые ходы: `a.prefix({ add, to, toRu, toA, drag, choice?, why?, space? })` — кусочек к началу; `a.split(parts | parts[][], ru?)` — слово кусочками; `a.cutAt(i, hint, { to, toRu, toA })` — буква из середины; `a.dropLast(hint, { word, to, toRu, toA })` — последняя буква; `a.rewind(hint, { dir, label })` — солнце и календарь. Старые (`word, morph, cut, mark, swap, tap, drag, note, move…`) — как в «Городе». Всё, что ждёт ученика, само ставит `data-go`.

## Своя механика

```ts
interface StampOpts { rows: string[]; lbl?: () => string }
const stampLevel: Mechanic<StampOpts> = (kit: Kit) => (stage, { rows, lbl }, done) => {
  let i = 0
  const round = () => {
    const w = kit.W(rows[i])
    // data-go — «это надо нажать сейчас»: по нему механику проходит автоигрок
    const b = kit.$(`<button class="cta" data-go="1"><b lang="ka">${w.ka}</b> <small>${kit.cyr(w.ka)}</small></button>`)
    b.onclick = () => { kit.fx.ok(); kit.say(rows[i]); i++; kit.later(i < rows.length ? round : done, 600) }
    stage.replaceChildren(kit.$(`<div class="round">${lbl ? lbl() : `${i + 1} из ${rows.length}`}</div>`), b)
  }
  round()
}
export const MECHANICS = { stampLevel }
export const RECALL: Record<string, (kit: Kit) => Part> = {
  stamp: (kit) => (stage, lbl, done) => stampLevel(kit)(stage, { rows: ['tsavedi'], lbl }, done),
}
```

Механика — функция от набора: всё берёт из `kit`, ничего не импортирует из `engine.ts`. В своём модуле: `const stamp = MECHANICS.stampLevel(kit)`. Подписи параметров — из плана, без правки плана не менять.

## Служебные атрибуты для автоигрока

Набор сам ставит на `.game`: `data-step`, `data-steps`, `data-mech`, `data-ended`, `data-fallback` (то же в `window.__lk`). От твоей механики нужно одно из двух:

1. верный элемент текущего хода помечен `data-go` (несколько подряд — `data-go="1"`, `"2"`…; снимай метку после хода) — автоигрок нажмёт сам;
2. либо свой обработчик: `playLessonFit(page, id, n, { handlers: [{ name, match: '.my-root', play: async (page) => { … } }] })` — для перетаскивания, удержания, холста.

Ход должен принимать и простое нажатие (как `draggable` с `tap`). В тестах `window.__fast = true` ускоряет таймеры набора втрое, `window.__lkDate` задаёт день для `recall`, `window.__lkSaid` копит адреса сыгранных записей.

## Сцены и метка времени

Сцены не входят в общий бандл — импортируй их только из `engine.ts` (и из функций механик, которые он подключает): `../../lessonkit/scene/iso` (`createScene`, `isoCamera`, `camera`, `spring`, `mulberry`, `shade`, `newCanvas`, `frameOf`, `sortDepth`), `scene/props` (рисовалки диорамы и спрайты карты, `drawSprite`), `scene/reward` (`makeRewards(scene, { fx: kit.fx })` → `bloom, fireworks, garland, lightWindows, dusk, confettiOver`), `scene/town` (`makeTownScene(host, { places, icons, actor: 'walker' | 'taxi' | null })` → `walkTo(i)`, `blks`, `mark`, `pinAt`, `trail`), `../../lessonkit/puppets` (`isoBombora()`, `isoDir`, куклы «Моего дня»). Образец — `lessonkit/demo/town.ts`.

`createScene(host, { layout, paint, frame })`: один холст; `paint` рисует неподвижное один раз в слой; `frame` рисует живое и отдаёт `true`, пока что-то движется, — иначе цикл стоит до `scene.touch()`. Поверх холста — невидимые кнопки (им и ставь `data-go`). `devicePixelRatio` ≤ 2, частиц ≤ 60, уборка — `kit.onReset(() => scene.destroy())`. Замер пишется сам в `window.__sceneStats`; в e2e: `throttleCpu(page, 4)` до урока и `sceneStats(page)` после — 95-й процентиль кадра ≤ 16 мс.

Картинка дела с меткой времени: `timed(svg, 'past' | 'future')` из `../../lessonkit` — одна SVG 64×64 («часы назад» или «лист календаря» слева сверху); сама метка — `timeBadge(kind)`. Клади в `ART`: `coffee_past: timed(BASE_ICONS.coffee, 'past')`.

## Озвучка

```
node scripts/audio/gen-clips.mjs <id> --dry     # что будет озвучено
node scripts/audio/gen-clips.mjs <id>           # озвучить недостающее → public/audio/<id>/*.m4a
node scripts/audio/gen-clips.mjs <id> --only gushin,tsavedi --force
```

Готовые файлы пропускаются, на «слишком много запросов» скрипт ждёт и повторяет. Лимит общий — не запускай озвучку одновременно с другими строителями дольше, чем нужно. Ключ скрипт читает сам; не открывай и не печатай его.

## Тесты — только свои

```
cd src/Trale/miniapp-src
npx tsc --noEmit -p .
npx vitest run src/a2/<id> src/lessonkit
npx playwright test <id>            # твой e2e/<id>.spec.ts; весь прогон не запускай
```

vitest: `checkModule(engine, DATA, { adds, material, hasClip })` из `lessonkit/testkit` → `expect(r.problems).toEqual([])`.
Playwright (образец — `e2e/lessonkit-demo.spec.ts`): `prepareGame(page)`, `mockGameApi(page, id, title)`, затем для каждого урока и каждого размера из `VIEWPORTS` (390×700, 390×600, 360×560, 320×600) `playLessonFit(page, id, n, { size })` — проходит урок и на каждом ходе проверяет, что страница не прокручивается. Замер сцены — `measureScene(page)` (сцена отдаёт `window.__sceneStats`).

## Правила продукта

Грузинский — только копией из плана и репозитория; транскрипция — `cyr()`; без эмодзи-иконок, Oswald, жизней и замков по порядку; термины грамматики ученику не писать; пишется «мини-апп».

## B1: что добавилось (план B1, раздел 4)

Модуль B1 живёт в `src/b1/<id>/` — те же файлы, что у A2, плюс `stories.ts` (истории и вопросы к ним, только данные). Пока модуль строится, в `meta.ts` стоит `soon: true` и `lessons: 0`: ученик его не видит (каталог фильтрует `HIDDEN_MODULE_IDS`), карта показывает станцию без кнопки. Когда уроки готовы — поставь `lessons: 15` и убери `soon`.

**«Истории на слух» — `S.storyListen(story, level, qs)`** (`story.ts`). История — `StoryDef` из `stories.ts`: кадры (`art` — SVG фона, `fg` — передний план, `pup` — кукла Бомборы с позой), 8–12 реплик (`who`, `ka`, `ru`, `frame`, `gloss` — перевод слов для ступени 1), свои движения сцен в `css` (классы `.ss.on …`). Вопросы — `STORY_QS[id][ступень]`: `{ ask, options, right, line, icons? | who? }`, `line` — реплика, которая отвечает; `who` — варианты «кто это сказал?» (лица рисуются сами). Ступени: 1 — комикс с караоке и переводом, 2 — без перевода (перевод долгим нажатием), 3 — картинки и точки-ритм, 4 — кадры на верёвку по порядку, 5 — голосовое (до трёх включений, `{ replay }`), после вопросов — комикс «вот что было». Озвучка: `node scripts/audio/gen-clips.mjs <id> --story all` пишет `public/audio/<id>/story-<id истории>.m4a`, вариант с фоном места `-bed.m4a` и `.json` со временем каждого слова — механика берёт его сама. Голос реплики — по `who` (таблица `VOICES` в скрипте). Пройденная история ложится на полку модуля (`shelfOf(id)`).

**«Пишу сам» — `S.writeLevel({ topic, ask, pics, min, need, rules, bank, fold })`** (`write.ts`). `ask` — ключ фразы модуля (звук и перевод из данных) или `{ ka, ru, a }`; `need` — чек-лист: строки `{ label, hasAny?, endsWith?, forms?, count? }` (формы — копией из `verbs.json` в данные модуля); `rules` — правила `review()` из `talk.ts` (`fix`, `ru`, `verbs`, `checks`) и обязательно `sample` — готовые предложения, которые закрывают чек-лист (их набирает автоигрок и проверяет тест). Незнакомое слово не ругается («это слово я не знаю — проверь сам»). Банк слов: уроки 1–5 — `bank`, 6–10 — `bank` и `fold: true`, 11–15 — без банка. Набор — своей грузинской клавиатурой (`keyboard.ts`); в финале `talkGame({ …, kbd: 'ka' })` — та же клавиатура.

**Мультик B1:** `a.sepia(on, hint?)` — кадр в сепию («тогда») и обратно; `a.stretch(hint)` — слово тянут в полосу («подолгу»); `a.flash(hint)` — вспышка и булавка («разом»); `a.swapAt(i, piece, { len, to, toRu, choice, hint })` — поменять букву или кусочек; `a.join({ left, glue, right, to, toRu, hint })` — склеить половинки фразы (со строкой — хвост к концу слова).

**Прочее:** метка времени `timed(svg, 'long')` — фотокарточка «раньше, подолгу»; `photo(svg, id)` — картинка дела в сепии в рамке; разминки из A2 одной строкой — `recall.pastYesterday.stamp()`, `.trail()`, `recall.plansTomorrow.timeline()`, `recall.plansRequests.do()`, `recall.plansDirections.house()`; веса повторения для B1 — прошлый модуль 40%, другие B1 30%, A2 20%, A1 10%.

**Тесты модуля B1:** к `checkModule` добавь `checkStories(STORIES, { qs: STORY_QS, hasFile, dir: id })` и для каждого `writeLevel` — `checkWriteOpts(opts)`; ожидается `[]`. Образец e2e — `e2e/lessonkit-b1.spec.ts` (демо-уроки 3–4: все пять ступеней и «Пишу сам»).

## B2: что добавилось

**Ловушки в разговоре — `talkQs` и `talkRules`** (`traps.ts`). Сам `review()` ловушек не видит: поставил ученик чужую плитку — в разборе «Всё верно». `talkRules` ставит последней проверку `trapCheck`: ответ верный, кроме одной плитки-ловушки, — она зачёркнута, рядом нужное слово и перевод обоих. Правила «Пишу сам» (`RULES`) не меняй: там свободная тема.

```ts
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
const ALSO: Record<string, string[]> = {}
export const TALK_QS = talkQs([...DATA.QUESTIONS, ...OLD_QS], ALSO) // все вопросы разговора, вместе с чужими; их же — в talkGame({ qs })
export const TALK_RULES = talkRules({ ...RULES, ru: { ...questionRu(OLD_QS, OLD_RU), ...RULES.ru } }, TALK_QS)
```

`OLD_RU` — ключ записи вопроса → переводы по порядку: слова ответа, потом ловушки.

- **У каждого слова ответов и ловушек есть перевод в `ru`, и у чужих вопросов тоже.** Иначе на верный ответ разбор пишет «Эти слова я не знаю», а под фразой стоит «…».
- Ответ собран из плиток вопроса, но ловушка в нём лишняя, их две или потерялось «не» (`არ`, `ვერ`…) — `trapCheck` зачёркивает лишнее и показывает верный ответ целиком. Порядок слов не проверяется; своих слов ученика (не из плиток) эта проверка не касается.
- `talkFits.ts` — ответы с ловушкой, которые всё равно грамотны и подходят («читал книгу» на «что ты делал?»): общий список для всех модулей, ключ — верный ответ. **Сомневаешься, ошибка ли, — впиши туда.** `checkTalk` перебирает все наборы плиток с ловушкой и показывает, что ещё засчитано. Исключения одного модуля — третий параметр `talkQs(вопросы, also, fits)`.
- Верных ответов нет — разбор пишет «Посмотри, как ответить…» без «0 из N» и похвалы.
- `also` — другие верные ответы из тех же плиток: грамотные и подходят к вопросу («как ты?» — «плохо»). Если улика прямо в вопросе («в углу бабушкин зонт»), это не исключение: поправляй.
- Верный ответ из одного слова или без слова-действия («მობრძანდით») принимается сам: `talkRules` знает все верные ответы.
- Проверка модуля (`fix`, `checks`) объясняет ошибку сама, если с её поправкой выходит верный ответ. Если нет — слово стоит не на своём месте, и говорит `trapCheck`.
- Свой `review` в `talkGame` получает вторым параметром вопросы: передай их третьим в `kit.review(text, TALK_RULES, qs)`, иначе поправка не знает, на какой вопрос отвечали.
- Тест: `checkTalk(kit.review, TALK_RULES, TALK_QS)` из `testkit.ts`, ожидается `[]`. Автоигрок e2e этого не ловит. Образцы — `b1/before-child`, `a2/past-who`.
- В `b2/say-never` и `b2/say-turns-out` — `trapCheck(вопросы, { fine })` напрямую: `fine` — ловушки, верные на любом месте.

Модуль B2 живёт в `src/b2/<id>/`, устройство то же, что у B1; список файлов и имён механик — `src/b2/README.md`.

**Разминки из B1 одной строкой** — один раунд родной механики на её словах и записях, годятся и шагом урока, и раундом смеси:
`recall.beforeChild.album() / shutter()`, `beforeSuddenly.stretch() / comic()`, `beforeRoad.train() / route()`,
`likeTaste.showcase() / taste()`, `likeFeel.cozy() / kind()`, `likeGift.wrap() / guests()`, `ifThen.forecast() / must()`,
`ifDream.balloon() / would()`, `ifWhy.chain() / argue()`. С параметрами — та же механика с твоими `opts`. Все восемнадцать проходит `e2e/lessonkit-b2.spec.ts`.

**Веса повторения для B2** (`recall.pick`, `recall.random`): прошлый модуль 35%, другие B2 25%, B1 25%, A2 10%, A1 5%. Пустая группа отдаёт свой вес остальным.
