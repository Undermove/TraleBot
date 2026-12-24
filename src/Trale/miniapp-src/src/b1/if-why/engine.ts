// Модуль «Потому что и чтобы» (if-why) — раздел 13 плана B1, последний модуль уровня. Грузится лениво, когда ученик открывает урок.
// Сюжет: кот всё время спрашивает «почему?» и спорит. Бомбора отвечает доводами: «потому что…», «поэтому…», «чтобы…»,
// «я думаю, что…». Цепочка домино на столе падает, когда фраза собрана верно (chainLevel), спор с котом выигрывает тот,
// у кого доводов больше (catArgueLevel). Правила без терминов: «потому что» — сначала дело, потом причина; «поэтому» —
// наоборот; после «чтобы» (რომ) — форма «чтобы пошёл» (წავიდე), а не «пойду» (წავალ). Финал — мост к B2: длинные цепочки.
// Грузинский — копией из таблицы 17.9 плана и репозитория (material.json рядом).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA, CHAINS, TO_FORM } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { ChainOpts, CatArgueOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const chainLevel = MECHANICS.chainLevel(kit), catArgueLevel = MECHANICS.catArgueLevel(kit)
const chain = (o: ChainOpts): Step => S.of('chainLevel', chainLevel, o)
const argue = (o: CatArgueOpts): Step => S.of('catArgueLevel', catArgueLevel, o)
const chainPart = (o: Omit<ChainOpts, 'lbl'>): Part => P.of('chainLevel', chainLevel, o)
const arguePart = (o: Omit<CatArgueOpts, 'lbl'>): Part => P.of('catArgueLevel', catArgueLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ Мультики-правила: ученик сам двигает сюжет, фраза склеивается на глазах ═════════ */
const EP_WHY: EpisodeDef = {
  title: 'Кот спрашивает «почему?»', cat: { x: 84 }, props: [{ id: 'win', ic: 'win_close', x: 54, y: 10, w: 60 }, { id: 'wopen', ic: 'win_open', x: 54, y: 10, w: 60, off: true }],
  async run(a) {
    a.at(24); a.mood('think')
    await a.tap('win', 'Бомборе жарко. Открой окно')
    a.gone('win'); a.show('wopen'); a.mood('happy')
    a.word('ფანჯარა გავაღე', 'я открыл окно', 'c_open'); await a.wait(1400)
    a.cat('happy'); a.catSay('რატომ?', 'ratom'); await a.wait(1400)
    a.note(`Кот всё время спрашивает ${ka('რატომ?')} — «почему?»`); await a.wait(2400); a.unnote(); a.catHush()
    a.mood('think')
    await a.join({ left: 'ფანჯარა გავაღე,', right: 'მცხელა', glue: 'იმიტომ, რომ', to: 'ფანჯარა გავაღე, იმიტომ, რომ მცხელა.', toRu: 'я открыл окно, потому что мне жарко', toA: 'ch_b_hot',
      hint: `Ответь коту: перекинь мостик ${ka('იმიტომ, რომ')} — «потому что»` })
    a.note(`${ka('იმიტომ, რომ')} — «потому что». Сначала что сделал, потом — почему.`); await a.wait(3000); a.unnote()
    a.mood('cheer'); a.pose('jump'); a.cat('cheer')
    a.catSay('რა თქმა უნდა', 'ra_tkma_unda'); await a.wait(1800); a.catHush()
  },
}
const EP_TO: EpisodeDef = {
  title: 'Зачем Бомбора едет в город?', cat: { x: 84 }, props: [{ id: 'bus', ic: 'town', x: 58, y: 14, w: 64 }, { id: 'jacket', ic: 'shop_jacket', x: 60, y: 16, w: 56, off: true }],
  async run(a) {
    a.at(24); a.mood('happy')
    await a.tap('bus', 'Бомбора собрался в город. Нажми на автобус')
    a.word('ხვალ ქალაქში წავალ', 'завтра поеду в город', 'c_town'); await a.wait(1500)
    a.cat('happy'); a.catSay('რატომ?', 'ratom'); await a.wait(1300); a.catHush()
    a.note(`Ответ на «зачем?» начинается с ${ka('რომ')} — «чтобы».`); await a.wait(2600); a.unnote()
    a.word('წავალ', 'я пойду (потом)', 'tsaval'); await a.wait(1300)
    a.note(`${ka('წავალ')} — «пойду». А после ${ka('რომ')} нужно «чтобы пошёл»: хвост меняется.`); await a.wait(2800); a.unnote()
    await a.swapAt(3, 'იდე', { len: 2, to: 'წავიდე', toRu: '(чтобы) я пошёл', toA: 'tsavide', choice: ['იდე', 'ალ'], hint: `Поменяй ${ka('ალ')} на ${ka('იდე')}`,
      why: { 'ალ': `${ka('ალ')} — это «пойду потом». После ${ka('რომ')} — ${ka('იდე')}` } })
    a.gone('bus'); a.show('jacket')
    await a.join({ left: 'ხვალ ქალაქში წავალ,', right: 'ქურთუკი ვიყიდო', glue: 'რომ', to: 'ხვალ ქალაქში წავალ, რომ ქურთუკი ვიყიდო.', toRu: 'завтра поеду в город, чтобы купить куртку', toA: 'p_town_jacket',
      hint: `Зачем? За курткой! Склей: ${ka('რომ')} — «чтобы»` })
    a.note(`После ${ka('რომ')} — ${ka('ვიყიდო')} («чтобы купил»), а не ${ka('ვიყიდი')} («куплю»).`); await a.wait(3200); a.unnote()
    a.mood('cheer'); a.pose('wave'); a.cat('cheer')
    a.catSay('რატომაც არა?', 'ratomac_ara'); await a.wait(1800); a.catHush()
  },
}
const EP_THINK: EpisodeDef = {
  title: 'Кот думает вслух', cat: { x: 70 }, props: [{ id: 'door', ic: 'door_locked', x: 50, y: 8, w: 62 }],
  async run(a) {
    a.at(20); a.mood('happy'); a.cat('happy')
    await a.tap('door', 'Кот толкает дверь. Нажми на дверь — открыта?')
    a.mood('think')
    a.word('ვფიქრობ, რომ', 'я думаю, что', 'vpikrob_rom'); await a.wait(1500)
    a.note(`${ka('ვფიქრობ, რომ')} — «я думаю, что…». Тот же ${ka('რომ')}, только здесь он «что».`); await a.wait(2800); a.unnote()
    await a.join({ left: 'მე ვფიქრობ,', right: 'ეს კარი დაკეტილია', glue: 'რომ', to: 'მე ვფიქრობ, რომ ეს კარი დაკეტილია.', toRu: 'я думаю, что эта дверь заперта', toA: 'cl_door',
      hint: `Кот думает вслух. Склей мысль словом ${ka('რომ')}` })
    a.note(`Короче — ${ka('მგონი')}: «по-моему». А если не уверен — ${ka('ალბათ')}, «наверное».`); await a.wait(3000); a.unnote()
    a.word('მგონი', 'по-моему', 'mgoni'); await a.wait(1300)
    a.mood('cheer'); a.cat('cheer'); a.catSay('მართალი ხარ', 'martali_khar'); await a.wait(1600); a.catHush()
  },
}

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
// «потому что» или «поэтому»: на карточке фраза, мостик спрятан
const GLUE_ZONES = { l: { cap: 'потому что', ka: 'იმიტომ, რომ' }, r: { cap: 'поэтому', ka: 'ამიტომ' } }
/** «Нажми — услышишь» с длинными фразами: своя плотная сетка 2×2 (класс снимается после шага). */
const learn = (keys: string[]): Step => Object.assign((s: HTMLElement, d: () => void) => { s.classList.add('iw-learn'); S.learnRow(keys)(s, () => { s.classList.remove('iw-learn'); d() }) }, { mech: 'learnRow' }) as Step
const GLUE_CHAINS = CHAINS.filter((c) => c.parts.length === 3 && (c.glue === 'because' || c.glue === 'so') && c.parts[1] !== 'იმიტომ რომ')
const glueCards = (n: number): SortCard[] => many(GLUE_CHAINS, n).map((c) => ({
  frame: `${c.parts[0]} … ${c.parts[2]}`, ru: '', side: c.glue === 'because' ? 'l' : 'r',
  why: c.glue === 'because' ? `Сначала дело, потом причина: ${c.ru.toLowerCase()}` : `Сначала причина, потом что из неё вышло: ${c.ru.toLowerCase()}`,
}))
// «пойду» или «чтобы пошёл»: формы — копией из verbs.json (data.ts TO_FORM)
const FORM_RU: Record<string, [string, string]> = {
  'წავალ': ['пойду', 'чтобы пошёл'], 'ვიყიდი': ['куплю', 'чтобы купил'], 'შევჭამ': ['съем', 'чтобы съел'], 'დავლევ': ['выпью', 'чтобы выпил'], 'დავრეკავ': ['позвоню', 'чтобы позвонил'],
}
const FORM_ZONES = { l: { cap: 'потом, завтра', ka: 'წავალ' }, r: { cap: 'чтобы', ka: 'რომ წავიდე' } }
const formCards = (n: number): SortCard[] => many(Object.entries(TO_FORM).flatMap(([f, t]) => [[f, 'l'], [t, 'r']] as [string, 'l' | 'r'][]), n).map(([w, side]) => {
  const base = side === 'l' ? w : Object.keys(TO_FORM).find((k) => TO_FORM[k] === w)!
  return { frame: w, ru: '', side, why: side === 'l' ? `${ka(w)} — «${FORM_RU[base][0]}», просто потом` : `${ka(w)} — «${FORM_RU[base][1]}»: так говорят после ${ka('რომ')}` }
})
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse: true, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ Письмо Бомборы коту (урок 14) ═════════ */
const LETTER: [string, string, string][] = ['letter1', 'letter2', 'letter3', 'letter4', 'letter5', 'letter6'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, String(DATA.PHRASES[k].a)])
const LETTER_QS: [string, boolean][] = [['Бомбора считает кота умным', true], ['Завтра Бомбора поедет в город за курткой', true], ['Бомбора просит не звонить ему', false], ['Бомбора сделал то, что ему посоветовали', true]]

/* ═════════ «Пишу сам» и разбор ═════════ */
const RU: Record<string, string> = {}
for (const w of [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)]) {
  const parts = w.ka.replace(/[.,!?]/g, '').split(' ')
  if (parts.length === 1) RU[parts[0]] = w.ru
}
Object.assign(RU, { 'იმიტომ': 'потому', 'რომ': 'что / чтобы', 'ამიტომ': 'поэтому', 'მე': 'я', 'ფანჯარა': 'окно', 'გავაღე': 'я открыл', 'დახურე': 'закрой', 'ქურთუკი': 'куртку', 'ჩაიცვი': 'надень',
  'ვიყიდო': 'чтобы я купил', 'ვიყიდი': 'я куплю', 'ხვალ': 'завтра', 'ქალაქში': 'в город', 'წავალ': 'я пойду', 'წავიდე': 'чтобы я пошёл', 'სახლში': 'дома', 'ვართ': 'мы (есть)', 'დღეს': 'сегодня',
  'მინდა': 'хочу', 'დავიძინო': 'лечь спать', 'ქართულს': 'грузинский', 'ვსწავლობ': 'я учу', 'ქართველებს': 'с грузинами', 'ვესაუბრო': 'поговорить', 'ადრე': 'рано', 'დავწექი': 'я лёг', 'ავდგე': 'встать',
  'ვიცი': 'я знаю', 'ვფიქრობ': 'я думаю', 'ჭკვიანი': 'умный', 'ხარ': 'ты (есть)', 'კატამ': 'кот', 'ყველი': 'сыр', 'შეჭამა': 'съел', 'კატას': 'кот(у)', 'თევზი': 'рыба', 'უყვარს': 'любит',
  'დამირეკე': 'позвони мне', 'გითხრა': 'чтобы я тебе сказал', 'ვისწავლო': 'чтобы я учился', 'ვიყიდე': 'я купил', 'ქართული': 'грузинская', 'წიგნი': 'книга', 'მოვედი': 'я пришёл', 'გნახო': 'чтобы тебя увидеть' })
const VERBS = ['გავაღე', 'დახურე', 'ჩაიცვი', 'ვიყიდო', 'ვიყიდი', 'წავალ', 'წავიდე', 'ვართ', 'მინდა', 'ვსწავლობ', 'ვესაუბრო', 'დავწექი', 'ავდგე', 'ვიცი', 'ვფიქრობ', 'ხარ', 'შეჭამა', 'უყვარს',
  'დამირეკე', 'გითხრა', 'ვისწავლო', 'ვიყიდე', 'მოვედი', 'გნახო', 'მცივა', 'მცხელა', 'მშია', 'დავიღალე', 'ცივა', 'ცხელა', 'გემრიელია', 'ვეთანხმები']
const RULES: ReviewRules = {
  verbs: VERBS,
  verbsHint: 'Не хватает главного слова: открыл, хочу, учу, пойду…',
  ru: RU,
  topics: { to: '«Чтобы» (урок 6)', because: '«Потому что» (урок 2)' },
  praise: 'Ты объяснил «почему» и «зачем» без ошибок.',
  soft: true,
  checks: [
    // после რომ «чтобы» — не «пойду / куплю», а «чтобы пошёл / купил»
    (words, out, fixes, topics) => {
      words.forEach((w, j) => {
        const t = TO_FORM[w]
        if (!t || out[j] !== w) return
        const before = words.slice(0, j)
        if (!before.includes('რომ')) return
        out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`После ${ka('რომ')} («чтобы») — ${ka(t)}, а не ${ka(w)}`); topics.add('to')
      })
    },
    // «потому что» — двумя словами: იმიტომ რომ
    (words, out, fixes, topics) => {
      words.forEach((w, j) => {
        if (w !== 'იმიტომ' || words[j + 1] === 'რომ' || out[j] !== w) return
        out[j] = `${w} <ins>რომ</ins>`; fixes.push(`«Потому что» — ${ka('იმიტომ, რომ')}: без ${ka('რომ')} не договорено`); topics.add('because')
      })
    },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
const STATES = ['მცხელა', 'მცივა', 'დავიღალე', 'მშია', 'ცივა', 'ცხელა', 'გემრიელია']
const TO_FORMS = ['ვესაუბრო', 'ვიყიდო', 'ავდგე', 'ვისწავლო', 'გნახო', 'გითხრა', 'ვნახო', 'შემოვიდეს', ...Object.values(TO_FORM)]
// образцы — без запятых: на клавиатуре набора их нет, разбор их и не требует
export const WRITES: Record<string, WriteOpts> = {
  why: {
    topic: 'Почему? Ответь коту', ask: 'ratom', pics: ['f_hot', 'f_tired'], min: 2,
    need: [{ label: 'потому что: იმიტომ რომ', hasAny: ['იმიტომ'] }, { label: 'почему: жарко, холодно, устал…', hasAny: STATES, count: 2 }],
    rules: rules(['ფანჯარა გავაღე იმიტომ რომ მცხელა', 'მინდა დავიძინო იმიტომ რომ დავიღალე']),
    bank: ['იმიტომ', 'რომ', 'ფანჯარა', 'გავაღე', 'მინდა', 'დავიძინო', 'მცხელა', 'მცივა', 'დავიღალე'], fold: true,
  },
  to: {
    topic: 'Зачем? Расскажи коту', ask: 'ratom', pics: ['ka_book', 'shop_jacket', 'early'], min: 3,
    need: [{ label: 'чтобы: რომ', hasAny: ['რომ'] }, { label: 'после რომ — «чтобы»-форма', hasAny: TO_FORMS, count: 2 }],
    rules: rules(['ქართულს ვსწავლობ რომ ქართველებს ვესაუბრო', 'ხვალ ქალაქში წავალ რომ ქურთუკი ვიყიდო', 'ადრე დავწექი რომ ადრე ავდგე']),
    bank: ['რომ', 'ქართულს', 'ვსწავლობ', 'ხვალ', 'ქალაქში', 'წავალ', 'ქურთუკი', 'ვიყიდო', 'ადრე', 'დავწექი', 'ავდგე'], fold: true,
  },
  letter: {
    topic: 'Напиши коту письмо', ask: 'vitsi_rom', pics: ['smart', 'think', 'cat_fish'], min: 4,
    need: [{ label: 'я думаю / знаю, что', hasAny: ['ვფიქრობ', 'ვიცი', 'მგონი'] }, { label: 'потому что или чтобы', hasAny: ['იმიტომ', 'რომ', 'ამიტომ'] }],
    rules: rules(['ვიცი რომ ჭკვიანი ხარ', 'მგონი კატამ ყველი შეჭამა', 'კატას თევზი უყვარს', 'დამირეკე რომ გითხრა']),
    bank: ['ვიცი', 'რომ', 'მგონი', 'ჭკვიანი', 'ხარ', 'კატამ', 'ყველი', 'შეჭამა', 'დამირეკე', 'გითხრა'], fold: true,
  },
  final: {
    topic: 'Почему и зачем: расскажи Нино', ask: 'ratom', pics: ['f_cold', 'shop_jacket', 'think'], min: 4,
    need: [{ label: 'потому что или поэтому', hasAny: ['იმიტომ', 'ამიტომ'] }, { label: 'чтобы: რომ и «чтобы»-форма', hasAny: TO_FORMS }, { label: 'я думаю, по-моему, наверное', hasAny: ['ვფიქრობ', 'მგონი', 'ვიცი', 'ალბათ'] }],
    rules: rules(['დღეს ცივა ამიტომ სახლში ვართ', 'ხვალ ქალაქში წავალ რომ ქურთუკი ვიყიდო', 'მგონი კატამ ყველი შეჭამა', 'ქართულს ვსწავლობ რომ ქართველებს ვესაუბრო']),
  },
}

/* ═════════ Уроки: три части по пять ═════════ */
// разминка из «Если…» (if-then); запасной вариант — «Ответь по-доброму» из «Как ты?»
const fromIfThen = () => recall.use('if-then.mustLevel', { rounds: 2, ask: 'must' }, recall.use('like-feel.kindLevel', { rounds: 2, mode: 'pick', pool: ['mtsiva', 'mtskhela', 'mshia'] }))

const PLAN: LessonFactory[] = [
  // ── Часть I. Потому что ──
  () => ({ act: 0, title: 'Почему?', sub: 'რატომ? · იმიტომ, რომ', levels: [
    { review: true, name: 'Из «Если…»: что надо сделать', run: fromIfThen() },
    { name: 'Мультик: кот спрашивает «почему?»', run: S.episode(EP_WHY) },
    { name: 'Спор с котом: дай довод', run: argue({ rounds: 4, kinds: ['why'], part: 1, hint: true }) },
    { name: 'Почему — на слух', run: S.bubbleRounds({ pool: ['ratom', 'imitom_rom', 'r_hot', 'r_cold', 'r_tired'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'რატომ? — იმიტომ, რომ…', text: 'Почему? — რატომ? Потому что — იმიტომ, რომ: сначала что сделал, потом почему.', items: kit.items(['ratom', 'imitom_rom', 'r_hot', 'r_cold']) } }),

  () => ({ act: 0, title: 'Потому что', sub: 'რადგან · იმიტომ რომ', levels: [
    { review: true, name: 'Спор с котом: повтори', run: argue({ rounds: 2, kinds: ['why'], part: 1 }) },
    { name: 'Цепочка: потому что', run: chain({ links: 3, glue: ['because'], hint: true }) },
    { name: 'Так как, добрый, устал', run: learn(['radgan', 'p_kind', 'r_tired', 'r_hungry']) },
    { name: 'История «Кот и сыр»', run: S.storyListen(STORY.cheese, 1, STORY_QS.cheese[1]!) },
  ], end: { big: 'იმიტომ, რომ მშია', text: 'Кот съел сыр, потому что голоден. Так как — რადგან.', items: kit.items(['radgan', 'p_kind', 'r_tired', 'r_hungry']) } }),

  () => ({ act: 0, title: 'Поэтому', sub: 'ამიტომ', levels: [
    { review: true, name: 'Из «Как ты?»: позаботься', run: recall.use('like-feel.cozyLevel', { needs: 2, who: 'me', pool: ['tsiva', 'mtsiva', 'mtskhela'] }) },
    { name: 'Поэтому', run: learn(['amitom', 'tsiva_amitom', 'p_cold_home']) },
    { name: 'Цепочка: поэтому', run: chain({ links: 3, glue: ['so'], hint: true }) },
    { name: 'Потому что или поэтому', run: S.sortRounds({ cards: glueCards(5), zones: GLUE_ZONES, intro: 'Сначала дело, потом причина — «потому что», влево. Сначала причина — «поэтому», вправо' }) },
  ], end: { big: 'ცივა, ამიტომ…', text: 'Поэтому — ამიტომ: сначала причина, потом что из неё вышло. Холодно, поэтому мы дома.', items: kit.items(['amitom', 'tsiva_amitom', 'p_cold_home']) } }),

  () => ({ act: 0, title: 'Прав или нет', sub: 'მართალი ხარ · არ ვეთანხმები', levels: [
    { review: true, name: 'Потому что или поэтому: повтори', run: S.sortRounds({ cards: glueCards(4), zones: GLUE_ZONES, intro: '«Потому что» — влево, «поэтому» — вправо' }) },
    { name: 'Ты прав, согласен, не согласен', run: learn(['martali_khar', 'vetankhmebi', 'ar_vetankhmebi', 'zustad']) },
    { name: 'Спор с котом: прав или нет', run: argue({ rounds: 4, kinds: ['stance'], part: 1, hint: true }) },
    { name: 'Пишу сам: почему?', run: S.writeLevel(WRITES.why) },
  ], end: { big: 'არ ვეთანხმები!', text: 'Ты прав — მართალი ხარ, согласен — ვეთანხმები, не согласен — არ ვეთანხმები.', items: kit.items(['martali_khar', 'vetankhmebi', 'ar_vetankhmebi']) } }),

  () => ({ act: 0, title: 'Потому что и поэтому', sub: 'финал части', levels: [
    { review: true, name: 'Спор с котом', run: argue({ rounds: 3, kinds: ['why', 'stance'], part: 1 }) },
    { name: 'Цепочка на слух', run: chain({ links: 4, glue: ['because', 'so'], ear: true }) },
    { name: 'Да, но… хотя… всё равно', run: learn(['ki_magram', 'tumca', 'mainc', 'ra_tkma_unda']) },
    { name: 'История «Холодный день»', run: S.storyListen(STORY.cold, 2, STORY_QS.cold[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      chainPart({ links: 3, glue: ['because', 'so'], rounds: 1 }),
      sortPart(() => glueCards(2), GLUE_ZONES),
      arguePart({ rounds: 1, kinds: ['stance'], part: 1 }),
      recall.random(),
    ]) },
  ], end: () => ({ big: 'კი, მაგრამ…', text: 'Часть «Потому что» пройдена: объяснишь почему, скажешь «поэтому» и поспоришь с котом.', items: kit.items(['ki_magram', 'tumca']) }) }),

  // ── Часть II. Чтобы ──
  () => ({ act: 1, title: 'Чтобы', sub: 'რომ · წავიდე', levels: [
    { review: true, name: 'Из «Если…»: что надо сделать', run: fromIfThen() },
    { name: 'Мультик: зачем в город?', run: S.episode(EP_TO) },
    { name: 'Цепочка: чтобы', run: chain({ links: 3, glue: ['to'], hint: true }) },
    { name: 'Кто зачем пришёл', run: S.pairsLevel(['p_came_see', 'p_grandma', 'p_learn_talk', 'p_book']) },
  ], end: { big: 'მოვედი, რომ გნახო', text: 'Чтобы — რომ. После него «чтобы пошёл» — წავიდე, а не «пойду» — წავალ.', items: kit.items(['rom', 'tsavide']) } }),

  () => ({ act: 1, title: 'Учу, чтобы говорить', sub: 'ქართულს ვსწავლობ, რომ…', levels: [
    { review: true, name: 'Спор с котом: зачем?', run: argue({ rounds: 2, kinds: ['why'], part: 2 }) },
    { name: 'Учу, купил, лёг, открыл', run: learn(['p_learn_talk', 'p_book', 'p_early', 'p_window_air']) },
    { name: 'Цепочка: чтобы', run: chain({ links: 3, glue: ['to'] }) },
    { name: 'История «Зачем?»', run: S.storyListen(STORY.learn, 3, STORY_QS.learn[3]!) },
  ], end: { big: 'ქართულს ვსწავლობ, რომ ქართველებს ვესაუბრო', text: 'Учу грузинский, чтобы говорить с грузинами.', items: kit.items(['p_learn_talk']) } }),

  () => ({ act: 1, title: 'Пойду или чтобы пошёл', sub: 'წავალ · რომ წავიდე', levels: [
    { review: true, name: 'Цепочка: повтори', run: chain({ links: 3, glue: ['to'], rounds: 2 }) },
    { name: 'Позвони, поеду, тихо', run: learn(['p_call_tell', 'p_town_jacket', 'p_quiet', 'tsaval']) },
    { name: 'Спор с котом: собери довод', run: argue({ rounds: 3, mode: 'build', part: 2, hint: true }) },
    { name: 'Пойду или чтобы пошёл', run: S.sortRounds({ cards: formCards(6), zones: FORM_ZONES, intro: '«Пойду, куплю» — влево. «Чтобы пошёл, чтобы купил» — вправо' }) },
  ], end: { big: 'რომ ქურთუკი ვიყიდო', text: 'После რომ — ვიყიდო, წავიდე: «чтобы купил», «чтобы пошёл».', items: kit.items(['p_town_jacket']) } }),

  () => ({ act: 1, title: 'Почему и зачем', sub: 'იმიტომ, რომ · რომ', levels: [
    { review: true, name: 'Пойду или чтобы пошёл: повтори', run: S.sortRounds({ cards: formCards(4), zones: FORM_ZONES, intro: '«Пойду» — влево, «чтобы пошёл» — вправо' }) },
    { name: 'Цепочка: почему и зачем', run: chain({ links: 3, glue: ['because', 'so', 'to'] }) },
    { name: 'История «Куртка»', run: S.storyListen(STORY.jacket, 4, STORY_QS.jacket[4]!) },
    { name: 'Пишу сам: зачем?', run: S.writeLevel(WRITES.to) },
  ], end: { big: 'მოვედი, რომ ბებია ვნახო', text: 'Ты рассказал, зачем ты что-то делаешь. Я приехал, чтобы увидеть бабушку.', items: kit.items(['p_grandma', 'p_call_tell']) } }),

  // урок 10 — финал части II: длинные цепочки, потом мини-разговор из трёх вопросов
  (ctx) => {
    kit.talkGame({
      title: 'Почему и зачем', sub: ctx.sub, who: 'спрашивает «почему?»', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Длинная цепочка на слух', run: chain({ links: 5, glue: ['so'], ear: true, rounds: 2 }) },
        { name: 'Всё вместе', run: kit.mix([
          arguePart({ rounds: 1, kinds: ['why'], part: 2 }),
          sortPart(() => formCards(2), FORM_ZONES),
          chainPart({ links: 3, glue: ['to'], rounds: 1 }),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Я думаю, что… ──
  () => ({ act: 2, title: 'Я думаю, что…', sub: 'ვფიქრობ, რომ · მგონი', levels: [
    { review: true, name: 'Из «Нравится»: что тебе нравится', run: recall.use('like-taste.tasteLevel', { cards: 3, who: 'me' }) },
    { name: 'Мультик: кот думает вслух', run: S.episode(EP_THINK) },
    { name: 'Спор с котом: прав или нет', run: argue({ rounds: 4, kinds: ['stance'], part: 3, hint: true }) },
    { name: 'Думаю, по-моему, наверное', run: S.bubbleRounds({ pool: ['vpikrob_rom', 'mgoni', 'albat', 'imitom_rom', 'amitom'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'მგონი…', text: 'Я думаю, что — ვფიქრობ, რომ. По-моему — მგონი, наверное — ალბათ.', items: kit.items(['vpikrob_rom', 'mgoni', 'albat']) } }),

  () => ({ act: 2, title: 'Я знал, что…', sub: 'ვიცი, რომ', levels: [
    { review: true, name: 'Цепочка: думаю, что…', run: chain({ links: 3, glue: ['that'] }) },
    { name: 'Знаю, знал, не знал, думал', run: learn(['vitsi_rom', 'p_knew', 'p_didnt_know', 'p_thought_alone']) },
    { name: 'История «Кто съел ужин?»', run: S.storyListen(STORY.dinner, 5, STORY_QS.dinner[5]!) },
    { name: 'Цепочка подлиннее', run: chain({ links: 4, glue: ['that'] }) },
  ], end: { big: 'ვიცი, რომ…', text: 'Я знаю, что — ვიცი, რომ. Я знал, что это ошибка — მე ვიცოდი, რომ ეს შეცდომაა.', items: kit.items(['vitsi_rom', 'p_knew']) } }),

  () => ({ act: 2, title: 'Который и где', sub: 'რომელიც · სადაც', levels: [
    { review: true, name: 'Спор с котом: прав или нет', run: argue({ rounds: 2, kinds: ['stance'], part: 3 }) },
    { name: 'Который, где, то, что', run: learn(['romelits', 'p_chicken', 'sadats', 'p_house']) },
    { name: 'Цепочка: который и где', run: chain({ links: 3, glue: ['which'], hint: true }) },
    { name: 'Спор с котом: собери довод', run: argue({ rounds: 3, mode: 'build', part: 3 }) },
  ], end: { big: 'ეს ის სახლია, სადაც…', text: 'Который — რომელიც, где — სადაც, то, что — ის, რაც.', items: kit.items(['romelits', 'sadats', 'is_rats']) } }),

  () => ({ act: 2, title: 'Письмо коту', sub: 'читаем письмо', levels: [
    { review: true, name: 'Спор с котом на слух', run: argue({ rounds: 3, kinds: ['why', 'stance'], part: 3, ear: true }) },
    { name: 'Письмо Бомборы', run: S.readLevel({ title: 'Письмо Бомборы коту', text: LETTER, qs: LETTER_QS }) },
    { name: 'Пишу сам: письмо коту', run: S.writeLevel(WRITES.letter) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'ვიცი რომ ჭკვიანი ხარ', text: 'Ты прочитал письмо без перевода и написал своё.', items: kit.items(['p_smart', 'p_advised', 'p_got']) } }),

  // ── Урок 15. Финал: длинные цепочки, история, «Пишу сам», спор на слух, потом Нино спрашивает вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Потому что и чтобы', sub: ctx.sub, who: 'спрашивает «почему?» и «зачем?»', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Две цепочки в одной: поэтому… чтобы…', run: chain({ links: 5, glue: ['so'], rounds: 2 }) },
  { name: 'История «Куртка» на слух', run: S.storyListen(STORY.jacket, 5, STORY_QS.jacket[5]!) },
  { name: 'Пишу сам: почему и зачем', run: S.writeLevel(WRITES.final) },
  { name: 'Спор с котом на слух', run: argue({ rounds: 4, kinds: ['stance', 'why'], part: 3, ear: true }) },
]
const CAN = ['объясню, почему: იმიტომ, რომ…', 'скажу «поэтому» и «чтобы»', 'соглашусь или поспорю: მართალი ხარ, არ ვეთანხმები', 'скажу «я думаю, что…» и «который»']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем.
// Про окно и про сон сказано только под «перевести», а сам вопрос — просто «почему?»: подходит и «мне жарко», и «мне холодно»
const ALSO: Record<string, string[]> = {
  'იმიტომ, რომ მცხელა': ['ამიტომ რომ მცხელა', 'იმიტომ რომ მცივა', 'ამიტომ რომ მცივა'],
  'იმიტომ, რომ მცივა': ['ამიტომ რომ მცივა', 'იმიტომ რომ მცხელა', 'ამიტომ რომ მცხელა'],
  'რომ ადრე ავდგე': ['რომ ადრე ვისწავლო'],
  'დღეს ცივა, ამიტომ სახლში ვართ': ['დღეს ცივა იმიტომ სახლში ვართ'],
}
const MID_QS = talkQs([
  { ka: 'რატომ?', ru: 'почему (ты закрыл окно)?', audio: 'ratom', answer: ['იმიტომ,', 'რომ', 'მცივა'], traps: ['ამიტომ', 'მცხელა'] },
  { ka: 'რატომ?', ru: 'зачем (ты рано лёг)?', audio: 'ratom', answer: ['რომ', 'ადრე', 'ავდგე'], traps: ['ამიტომ', 'ვისწავლო'] },
  { ka: 'ცივა, ამიტომ', ru: 'холодно, поэтому… (надень куртку)', audio: 'tsiva_amitom', answer: ['ქურთუკი', 'ჩაიცვი'], traps: ['ფანჯარა', 'გავაღე'] },
], ALSO)
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: '', ru: 'Скажи: «сегодня холодно, поэтому мы дома»', answer: ['დღეს', 'ცივა,', 'ამიტომ', 'სახლში', 'ვართ'], traps: ['იმიტომ,', 'რომ'] },
], ALSO)
export const TALK_QS = [...MID_QS, ...OWN_QS]
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'ეს': 'это', 'კარი': 'дверь', 'დაკეტილია': 'заперта' } }, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 13). */
export const ADDS: number[] = [2, 2, 2, 3, 2, 1, 1, 1, 2, 0, 3, 2, 3, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
