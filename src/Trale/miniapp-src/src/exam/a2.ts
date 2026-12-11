import type { ModuleData } from '../lessonkit/data'
import { CITY_DATA } from '../city/engine'
import { cyr } from '../verbs/types'
import { clipUrl } from '../lessonkit/core'
// ↓ Единственное место слияния с модулями A2: заменить заглушку на настоящие данные (см. шапку a2.fixture.ts).
import { A2_MODULES as FIXTURE_MODULES, A2_MODULE_IDS } from './a2.fixture'
import { PAST_YESTERDAY_DATA } from '../a2/past-yesterday/data'
import { PAST_WHO_DATA } from '../a2/past-who/data'
import { PAST_WEEKEND_DATA } from '../a2/past-weekend/data'
import { PLANS_TOMORROW_DATA } from '../a2/plans-tomorrow/data'
import { PLANS_REQUESTS_DATA } from '../a2/plans-requests/data'
import { PLANS_DIRECTIONS_DATA } from '../a2/plans-directions/data'
import { PLANS_DOCTOR_DATA } from '../a2/plans-doctor/data'
import { CITY_HOME_DATA } from '../a2/city-home/data'
import { GAPS, MIXUPS, PLACES, POLITE, QA, REACT, REQUESTS, TALKS, TEXTS, THINGS, TIMES, VERBS, WHO, type Gap, type Qa, type ReadText, type Talk, type Verb } from './a2.content'
import { geoOpt, permutations, ruOpt, seeded, shuffle, uniqBy, type AnyTask, type BuildTask, type ChoiceTask, type DigitsTask, type FixTask, type MatchTask, type Option, type PartScoreOf, type Rng, type TypeTask } from './core'

// Экзамен «Рубеж A2»: из чего собирается попытка. Чистая логика без экрана (её гоняет a2.test.ts).
//
// Четыре части-умения по 14 заданий: «Слушаю» (только голос), «Читаю», «Пишу» (грузинская клавиатура),
// «Говорю» (ответ из плиток на время). Сюжет — один день в Тбилиси, часть на время суток.
// Задания порождаются из данных модулей A2 (ModuleData: слова и фразы с переводами и записями) и «Города»
// (CITY_DATA), а связи между словами, вопросы с ответами, тексты и разговоры написаны в a2.content.ts.
// Экзамен ищет слово в данных по грузинскому тексту, поэтому ключи модулей ему не важны.
//
// Задания не повторяются между попытками: у каждого вида заданий порядок запаса задаёт сид человека, а попытка
// номер N берёт из него N-й отрезок (см. pick). Сид и номер попытки приходят с сервера.
// Правила (пороги, попытки, сколько хранится сданная часть) — серверные: Application/Exams/CourseExamRules.cs.

export type A2Part = 'listen' | 'read' | 'write' | 'speak'
export type A2Kind =
  | 'l-where' | 'l-price' | 'l-when' | 'l-tense' | 'l-who' | 'l-ask' | 'l-talk'
  | 'r-sign' | 'r-match' | 'r-text' | 'r-gap'
  | 'w-shift' | 'w-dict' | 'w-fix' | 'w-reply'
  | 's-answer' | 's-say' | 's-taxi' | 's-cafe' | 's-react' | 's-day'
export type A2Task = AnyTask<A2Part, A2Kind>

export interface A2PartDef {
  id: A2Part
  title: string
  /** Что проверяет часть. */
  about: string
  /** Время суток сюжета и одна строка сюжета перед частью. */
  time: 'утро' | 'день' | 'вечер' | 'ночь'
  story: string
}

export const A2_PARTS: readonly A2PartDef[] = [
  { id: 'listen', title: 'Слушаю', about: 'понимаю на слух', time: 'утро', story: 'Утро в Тбилиси. Нино шлёт голосовые, в кафе принимают заказ, таксист уточняет дорогу. Текста не будет — только голос.' },
  { id: 'read', title: 'Читаю', about: 'понимаю написанное', time: 'день', story: 'День. Вывески, сообщения, записка на двери и открытка — всё по-грузински, без подсказок.' },
  { id: 'write', title: 'Пишу', about: 'пишу по-грузински', time: 'вечер', story: 'Вечер. Пора ответить на сообщения: пишешь сам, грузинскими буквами.' },
  { id: 'speak', title: 'Говорю', about: 'отвечаю в разговоре', time: 'ночь', story: 'Ужин с Нино. Она расспрашивает про день и планы — отвечай быстро, как в разговоре: на каждый ответ есть время.' },
]

/** Виды заданий по частям и сколько каждого в одной попытке: в каждой части 14, всего 56. */
export const A2_PLAN: readonly { part: A2Part; kinds: readonly (readonly [A2Kind, number])[] }[] = [
  { part: 'listen', kinds: [['l-where', 3], ['l-price', 1], ['l-when', 2], ['l-tense', 2], ['l-who', 2], ['l-ask', 2], ['l-talk', 2]] },
  { part: 'read', kinds: [['r-sign', 3], ['r-match', 3], ['r-text', 4], ['r-gap', 4]] },
  { part: 'write', kinds: [['w-shift', 4], ['w-dict', 3], ['w-fix', 3], ['w-reply', 4]] },
  { part: 'speak', kinds: [['s-answer', 5], ['s-say', 3], ['s-taxi', 1], ['s-cafe', 1], ['s-react', 2], ['s-day', 2]] },
]

/** Как называется вид задания — подпись на экране и на скриншотах. */
export const A2_KIND_TITLES: Readonly<Record<A2Kind, string>> = {
  'l-where': 'Куда', 'l-price': 'Сколько стоит', 'l-when': 'Когда', 'l-tense': 'Было, есть или будет', 'l-who': 'Кто это сделал', 'l-ask': 'Что просят', 'l-talk': 'Разговор',
  'r-sign': 'Вывески и сообщения', 'r-match': 'Фраза и перевод', 'r-text': 'Письмо', 'r-gap': 'Пропуск',
  'w-shift': 'Измени слово', 'w-dict': 'Диктант', 'w-fix': 'Найди ошибку', 'w-reply': 'Ответь на сообщение',
  's-answer': 'Ответь Нино', 's-say': 'Скажи сам', 's-taxi': 'В такси', 's-cafe': 'В кафе и на рынке', 's-react': 'Что ответишь', 's-day': 'Расскажи про день',
}

/** Зеркало серверных правил — для тестов пула и на случай, когда ответа сервера ещё нет. Главные — на сервере. */
export const A2_RULES = { partTasks: 14, minPerPart: 10, minTotal: 45, tasks: 56 } as const
/** Секунд на ответ в части «Говорю». */
export const SPEAK_SECONDS = 40
/** Сколько раз звучит запись в части «Слушаю»: сама и ещё один раз по кнопке. */
export const LISTEN_PLAYS = 2

// ───────────────────────── Данные: что есть в модулях ─────────────────────────

export interface Entry { ka: string; ru: string; mod: string; audio?: string }

const GEO = /[Ⴀ-ჿ]/
const strip = (w: string) => w.replace(/[.,!?—]/g, '')
/** Слова фразы без знаков. */
export const tokens = (ka: string): string[] => ka.split(/\s+/).map(strip).filter(Boolean)
/** Фраза без знаков: так её набирают и так сравнивают. */
export const plain = (ka: string) => tokens(ka).join(' ')

function hash(s: string): number {
  let h = 0x811c9dc5
  for (const ch of s) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) }
  return h >>> 0
}

const CITY = CITY_DATA as unknown as {
  PLACES: Record<string, string[]>
  WORD: Record<string, { ka: string; ru: string }>
  FOOD: Record<string, [string, string, number, string]>
  MARKET: Record<string, [string, string, number, string]>
  PHRASE: Record<string, string>
  PHRASE2: Record<string, string>
  CHECK: { ka?: string; q: string; audio?: string; words: string[] }[]
  FINAL2: { ka?: string; q: string; audio?: string; words: string[] }[]
}
const cityClip = (key: string) => `/audio/city/${key}.m4a`
const accRu = (ru: string) => (ru === 'вода' ? 'воду' : ru)
const GOODS = { ...CITY.FOOD, ...CITY.MARKET }

/** Перевод фразы «Города» по её ключу: в модуле переводы живут в коде сцен, а ключи устроены по правилу. */
function cityRu(key: string): string | null {
  const food = (k: string) => (GOODS[k] ? accRu(GOODS[k][1]) : null)
  let m: RegExpMatchArray | null
  if ((m = key.match(/^take_(\w+)$/)) && CITY.PLACES[m[1]]) return `отвезите ${CITY.PLACES[m[1]][3]}`
  if ((m = key.match(/^where_(\w+)$/)) && CITY.PLACES[m[1]]) return `где ${CITY.PLACES[m[1]][1]}?`
  if ((m = key.match(/^ord_2(f_\w+)$/)) && food(m[1])) return `два ${food(m[1])}, пожалуйста`
  if ((m = key.match(/^ord_(f_[a-z]+)_(f_[a-z]+)$/)) && food(m[1]) && food(m[2])) return `${food(m[1])} и ${food(m[2])}, пожалуйста`
  if ((m = key.match(/^ord_(f_[a-z]+)$/)) && food(m[1])) return `${food(m[1])}, пожалуйста`
  if ((m = key.match(/^give_(f_\w+)$/)) && food(m[1])) return `дайте ${food(m[1])}, пожалуйста`
  if ((m = key.match(/^want_(f_\w+)$/)) && food(m[1])) return `хочу ${food(m[1])}`
  if ((m = key.match(/^buy_(f_\w+)$/)) && food(m[1])) return `покупаю ${food(m[1])}`
  if ((m = key.match(/^cost_(f_\w+)$/)) && GOODS[m[1]]) return `сколько стоит ${GOODS[m[1]][1]}?`
  return ({ bill_please: 'счёт, пожалуйста', come_bazaar: 'иду с рынка', come_sea: 'иду с моря', var_bazaar: 'я на рынке', var_cafe: 'я в кафе' } as Record<string, string>)[key] ?? null
}
const CITY_FOOD_KEY = /^(f_|lari_|ord_|give_|want_|buy_|cost_|bill|ramdeni|q_want|q_more|q_buy|acc_)/

function buildIndex(mods: readonly ModuleData[]): Map<string, Entry> {
  const index = new Map<string, Entry>()
  const put = (e: Entry) => {
    const had = index.get(e.ka)
    if (!had) index.set(e.ka, e)
    else if (!had.audio && e.audio) had.audio = e.audio
  }
  // «Город»: слова и фразы с готовыми записями модуля.
  for (const [key, w] of Object.entries(CITY.WORD)) put({ ka: w.ka, ru: w.ru, mod: CITY_FOOD_KEY.test(key) ? 'city-food' : 'city', audio: cityClip(key) })
  for (const [key, ka] of Object.entries({ ...CITY.PHRASE, ...CITY.PHRASE2 })) {
    const ru = cityRu(key)
    if (ru) put({ ka, ru, mod: CITY_FOOD_KEY.test(key) ? 'city-food' : 'city', audio: cityClip(key) })
  }
  for (const q of [...CITY.CHECK, ...CITY.FINAL2]) if (q.ka && q.audio) put({ ka: q.ka, ru: q.q, mod: CITY_FOOD_KEY.test(q.audio) ? 'city-food' : 'city', audio: cityClip(q.audio) })
  // Модули A2: запись фразы — та, чей текст в AUDIO совпал с фразой; у слова с чужой записью (a: 'city:var_bank') — она.
  for (const m of mods) {
    const clip = new Map(Object.entries(m.AUDIO).map(([id, text]) => [text, `/audio/${m.id}/${id}.m4a`]))
    for (const e of [...Object.values(m.WORDS), ...Object.values(m.PHRASES)]) put({ ka: e.ka, ru: e.ru, mod: m.id, audio: e.a ? clipUrl(e.a, m.id) : clip.get(e.ka) })
  }
  return index
}

/** Настоящие данные всех семи модулей A2. */
const REAL_MODULES: ModuleData[] = [PAST_YESTERDAY_DATA, PAST_WHO_DATA, PAST_WEEKEND_DATA, PLANS_TOMORROW_DATA, PLANS_REQUESTS_DATA, PLANS_DIRECTIONS_DATA, PLANS_DOCTOR_DATA]
/** Какие модули экзамен пока берёт из заглушки (a2.fixture.ts) — после слияния всех семи список пуст. */
export const A2_FIXTURE_IDS: readonly string[] = A2_MODULE_IDS.filter((id) => !REAL_MODULES.some((m) => m.id === id))
/** Данные семи модулей A2 по порядку курса: настоящие, а для ещё не влитых — их часть заглушки. */
export const A2_MODULES: ModuleData[] = A2_MODULE_IDS.map((id) => REAL_MODULES.find((m) => m.id === id) ?? FIXTURE_MODULES.find((m) => m.id === id)!)
// Индекс: сначала настоящие данные (их перевод и запись главнее), затем заглушка всех семи — она добирает строки плана,
// которых в данных влитых модулей нет (см. тест «чего экзамену не хватает в данных модулей»).
// «Дом и адрес» (A2.1, на общем наборе): его слова и фразы с записями идут в индекс и в общий запас заданий, как у семи модулей A2.2–A2.3.
const INDEX = buildIndex([...A2_MODULES, CITY_HOME_DATA, ...FIXTURE_MODULES.filter((m) => !A2_FIXTURE_IDS.includes(m.id))])
const entry = (ka: string): Entry | undefined => INDEX.get(ka)
const must = (ka: string): Entry => {
  const e = INDEX.get(ka)
  if (!e) throw new Error(`Экзамен A2: фразы «${ka}» нет в данных модулей`)
  return e
}
const ruOf = (ka: string) => must(ka).ru
const modOf = (ka: string) => entry(ka)?.mod ?? 'past-yesterday'
/** Чего из написанного руками нет в данных модулей — для теста (после замены заглушки настоящими данными). */
export const has = (ka: string) => INDEX.has(ka)

/** Запись фразы: из папки модуля, если она там есть, иначе — своя запись экзамена (public/audio/exam-a2/). */
export const examClipId = (ka: string) => `c${hash(ka).toString(16).padStart(8, '0')}`
export function clipOf(ka: string): string {
  return entry(ka)?.audio ?? `/audio/exam-a2/${examClipId(ka)}.m4a`
}
const ownClip = (ka: string) => !entry(ka)?.audio

const ALL: readonly Entry[] = [...INDEX.values()]
const PHRASES: readonly Entry[] = uniqBy(ALL.filter((e) => tokens(e.ka).length >= 2), (e) => plain(e.ka))
const A2_ONLY = (e: Entry) => e.mod !== 'city' && e.mod !== 'city-food'

// ───────────────────────── Что с чем путают ─────────────────────────

/** Формы «Города»: место как есть, «в / на», «из» — и слова-ловушки из его проверок. */
const CITY_PLACE_GROUPS: string[][] = Object.values(CITY.PLACES).map((p) => [p[0], p[2], p[4]].filter(Boolean))
const CITY_TRAPS: string[][] = [...CITY.CHECK, ...CITY.FINAL2].map((q) => q.words.flatMap((w) => w.split(' ')))
const LOOKALIKE_PLACES: string[][] = [['ბაზარში', 'ბანკში'], ['კაფეში', 'კინოში'], ['სახლში', 'სახლიდან'], ['სადგურზე', 'სადგურში'], ['ზღვაზე', 'ზღვიდან'], ['მაღაზიაში', 'მუზეუმში']]

type Slot = 'now' | 'did' | 'will' | 'youDid' | 'youWill' | 'heDid' | 'weDid'
const SLOTS: readonly Slot[] = ['now', 'did', 'will', 'youDid', 'youWill', 'heDid', 'weDid']
/** Какие формы того же глагола идут в ловушки. «Сейчас» и «завтра» друг другу не ловушки: про завтра говорят и настоящим. */
const VERB_TRAPS: Record<Slot, readonly Slot[]> = {
  now: ['did', 'heDid', 'youDid'], did: ['now', 'will', 'heDid', 'youDid', 'weDid'], will: ['did', 'heDid', 'youWill', 'youDid'],
  youDid: ['did', 'youWill', 'heDid'], youWill: ['will', 'youDid', 'did'], heDid: ['did', 'will', 'weDid'], weDid: ['did', 'heDid', 'will'],
}
const formOf = new Map<string, { verb: Verb; slot: Slot }>()
for (const verb of VERBS) for (const slot of SLOTS) { const f = verb[slot]; if (f && !formOf.has(f[0])) formOf.set(f[0], { verb, slot }) }

const GROUPS: readonly (readonly string[])[] = [
  ...THINGS, ...WHO.map(([nom, erg]) => [nom, erg]), ...MIXUPS, ...LOOKALIKE_PLACES, ...CITY_PLACE_GROUPS,
  ...(['day', 'part', 'week'] as const).map((g) => TIMES.filter((t) => t[2] === g).map((t) => t[0])),
  ...POLITE.map(([a, b]) => [a, b]),
]

/** Слова, которые ученик путает с этим: другая форма того же глагола, с -ს и без, «кто» и «кто сделал», похожее место. */
export function trapsFor(word: string): string[] {
  const out: string[] = []
  const f = formOf.get(word)
  if (f) for (const s of VERB_TRAPS[f.slot]) { const x = f.verb[s]; if (x) out.push(x[0]) }
  for (const g of GROUPS) if (g.includes(word)) out.push(...g)
  for (const g of CITY_TRAPS) if (g.includes(word)) out.push(...g.filter((w) => w[0] === word[0]))
  return uniqBy(out.filter((w) => w !== word), (w) => w)
}

// ───────────────────────── Плитки и зачёт порядка слов ─────────────────────────

/** Слова, которые стоят вплотную к следующему: частица перед глаголом, признак перед предметом, час. */
const GLUE = new Set(['არ', 'ვერ', 'ნუ', 'ძალიან', 'კარგი', 'თბილი', 'ცივი', 'ერთი', 'ორი', 'მეორე', 'მესამე', 'შვიდ', 'რვა', 'ცხრა', 'დღეში', 'მეგობრებთან', 'რომელ'])

/**
 * Какие порядки слов засчитываются. Порядок в грузинской фразе свободный, но не весь: частица стоит перед глаголом,
 * признак — перед предметом. Поэтому переставляются куски, а не слова; фраза с «и» и вопрос — только как есть.
 */
export function answersOf(ka: string): string[][] {
  if (ka.includes('?') || tokens(ka).includes('და') || tokens(ka).length > 4) return [tokens(ka)]
  // части до и после запятой местами не меняются («дайте хлеб, пожалуйста»), слова внутри части — кусками
  const parts = ka.split(',').map((part) => {
    const chunks: string[][] = []
    let open = false
    for (const w of tokens(part)) {
      if (open) chunks[chunks.length - 1].push(w)
      else chunks.push([w])
      open = GLUE.has(w)
    }
    return permutations(chunks).map((p) => p.flat())
  })
  const all = parts.reduce<string[][]>((acc, variants) => acc.flatMap((a) => variants.map((v) => [...a, ...v])), [[]])
  return uniqBy(all, (a) => a.join(' '))
}

/** Плитки: слова ответа и ловушки к ним; ловушек не меньше двух — добор из слов соседних фраз модуля. */
function tilesOf(ka: string, rng: Rng, max = 8): string[] {
  const need = tokens(ka)
  const traps: string[] = []
  const rounds = need.map((w) => shuffle(trapsFor(w), rng))
  for (let i = 0; traps.length < max - need.length && rounds.some((r) => r.length > i); i++) {
    for (const r of rounds) if (r[i] && !need.includes(r[i]) && !traps.includes(r[i]) && traps.length < max - need.length) traps.push(r[i])
  }
  if (traps.length < 2) {
    const mod = modOf(ka)
    const spare = shuffle(PHRASES.filter((e) => e.mod === mod).flatMap((e) => tokens(e.ka)), rng).filter((w) => !need.includes(w) && !traps.includes(w))
    traps.push(...uniqBy(spare, (w) => w).slice(0, 2 - traps.length))
  }
  return shuffle(uniqBy([...need, ...traps], (w) => w), rng)
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const shown = (ka: string) => ({ text: ka, geo: true, tr: cyr(ka), ru: entry(ka)?.ru })
const plainOpt = (text: string): Option => geoOpt(text, false)

function choiceOf(right: Option, traps: Option[], rng: Rng): { options: Option[]; answer: number } {
  const options = shuffle([right, ...traps], rng)
  return { options, answer: options.indexOf(right) }
}

/** Сколько нужно ловушек — сначала из близких, потом из остальных; без повторов и без верного. */
function pickTraps<T>(right: T, near: readonly T[], rest: readonly T[], n: number, key: (x: T) => string, rng: Rng): T[] {
  const seen = new Set([key(right)])
  const out: T[] = []
  for (const x of [...shuffle(near, rng), ...shuffle(rest, rng)]) {
    if (out.length >= n) break
    if (!seen.has(key(x))) { seen.add(key(x)); out.push(x) }
  }
  return out
}

// ───────────────────────── 1. «Слушаю»: на экране нет ни грузинского текста, ни транскрипции ─────────────────────────

/** Слово места во фразе → как назвать место по-русски. */
const PLACE_LABEL = new Map<string, string>([
  ...Object.values(CITY.PLACES).flatMap((p) => [[p[2], p[1]], ...(p[4] ? [[p[4], p[1]]] : [])] as [string, string][]),
  ...PLACES.map(([ka, ru]) => [ka, ru] as [string, string]),
])
const placesIn = (ka: string) => tokens(ka).filter((w) => PLACE_LABEL.has(w))
const heard = (ka: string) => ({ text: cap(ruOf(ka)), geo: false })

const L_WHERE: readonly Entry[] = PHRASES.filter((e) => placesIn(e.ka).length === 1 && !e.ka.includes('?'))
function lWhere(e: Entry, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  const word = placesIn(e.ka)[0], label = PLACE_LABEL.get(word)!
  const all = uniqBy([...PLACE_LABEL.entries()], ([, ru]) => ru)
  // ловушки — места, которые начинаются на ту же букву: ключ не угадать по первому слогу
  const traps = pickTraps([word, label] as [string, string], all.filter(([ka]) => ka[0] === word[0]), all, 2, ([, ru]) => ru, rng)
  return {
    id: `l-where:${plain(e.ka)}`, part: 'listen', kind: 'l-where', type: 'choice', mod: e.mod,
    prompt: 'Послушай. О каком месте речь?', audio: clipOf(e.ka),
    ...choiceOf(ruOpt(label), traps.map(([, ru]) => ruOpt(ru)), rng), right: heard(e.ka),
  }
}

const PRICES: readonly number[] = Object.keys(CITY.WORD).filter((k) => /^lari_\d+$/.test(k)).map((k) => Number(k.slice(5)))
function lPrice(n: number): DigitsTask<A2Part, A2Kind> {
  return {
    id: `l-price:${n}`, part: 'listen', kind: 'l-price', type: 'digits', mod: 'city-food',
    prompt: 'Сколько лари просит продавец? Набери цифрами', audio: cityClip(`lari_${n}`), answer: String(n),
    right: { text: `${n} ₾`, geo: false },
  }
}

type When = { e: Entry; word: string; group: 'day' | 'week' | 'hour' }
const TIME_OF = new Map(TIMES.map((t) => [t[0], t]))
function whenOf(e: Entry): When | null {
  const words = tokens(e.ka)
  const hour = words.find((w, i) => TIME_OF.get(w)?.[2] === 'hour' && words[i + 1] === 'საათზე')
  if (hour) return { e, word: hour, group: 'hour' }
  for (const group of ['week', 'day'] as const) {
    const hits = words.filter((w) => TIME_OF.get(w)?.[2] === group)
    if (hits.length === 1) return { e, word: hits[0], group }
  }
  return null
}
const L_WHEN: readonly When[] = uniqBy(ALL.filter(A2_ONLY).map(whenOf).filter((x): x is When => x !== null), (x) => plain(x.e.ka))
const WHEN_ASK = { day: 'Послушай. Когда это?', week: 'Послушай. В какой день?', hour: 'Послушай. Во сколько?' }
function lWhen(x: When, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  const same = TIMES.filter((t) => t[2] === x.group)
  const right = TIME_OF.get(x.word)!
  const traps = pickTraps(right, [], same, 3, (t) => t[1], rng)
  // варианты по порядку (вчера → послезавтра, понедельник → воскресенье): так их читают на экзамене
  const options = same.filter((t) => t === right || traps.includes(t)).map((t) => ruOpt(t[1]))
  return {
    id: `l-when:${plain(x.e.ka)}`, part: 'listen', kind: 'l-when', type: 'choice', mod: x.e.mod,
    prompt: WHEN_ASK[x.group], audio: clipOf(x.e.ka), options, answer: options.findIndex((o) => o.text === right[1]), right: heard(x.e.ka),
  }
}

type Tense = { verb: Verb; slot: 'now' | 'did' | 'will' }
const TENSE_OPTIONS = ['уже было', 'сейчас', 'ещё будет'] as const
const TENSE_AT = { did: 0, now: 1, will: 2 } as const
const L_TENSE: readonly Tense[] = VERBS.filter((v) => [v.now, v.did, v.will].filter(Boolean).length >= 2)
  .flatMap((verb) => (['now', 'did', 'will'] as const).filter((s) => verb[s]).map((slot) => ({ verb, slot })))
function lTense(x: Tense): ChoiceTask<A2Part, A2Kind> {
  const [ka, ru] = x.verb[x.slot]!
  return {
    id: `l-tense:${ka}`, part: 'listen', kind: 'l-tense', type: 'choice', mod: modOf(ka),
    prompt: 'Послушай. Это уже было, идёт сейчас или ещё будет?', audio: clipOf(ka),
    options: TENSE_OPTIONS.map(ruOpt), answer: TENSE_AT[x.slot], right: { text: `${TENSE_OPTIONS[TENSE_AT[x.slot]]}: «${ru}»`, geo: false },
  }
}

const WHO_BY = new Map<string, { ru: string; did: boolean }>(WHO.flatMap(([nom, erg, ru]) => [[nom, { ru, did: false }], [erg, { ru, did: true }]] as [string, { ru: string; did: boolean }][]))
const CAME = new Set(VERBS.filter((v) => ['go', 'come', 'return', 'enter', 'up'].includes(v.id)).map((v) => v.heDid![0]))
/** Кто сделал: слово со значком «кто сделал», а без него — тот, кто пришёл или ушёл. Вопросы и обращения не берём. */
function doer(e: Entry): string | null {
  if (/[?,]/.test(e.ka)) return null
  const words = tokens(e.ka)
  const erg = words.filter((w) => WHO_BY.get(w)?.did)
  if (erg.length === 1) return erg[0]
  const nom = words.filter((w) => WHO_BY.has(w))
  return erg.length === 0 && nom.length === 1 && CAME.has(words[words.length - 1]) ? nom[0] : null
}
const L_WHO: readonly Entry[] = PHRASES.filter(A2_ONLY).filter((e) => doer(e) !== null)
function lWho(e: Entry, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  const right = WHO_BY.get(doer(e)!)!.ru
  // тот, кого увидели или кому позвонили, — первая ловушка: порядок слов в грузинском свободный
  const others = tokens(e.ka).map((w) => WHO_BY.get(w)?.ru).filter((ru): ru is string => !!ru && ru !== right)
  const traps = pickTraps(right, others, WHO.map((w) => w[2]), 2, (x) => x, rng)
  return {
    id: `l-who:${plain(e.ka)}`, part: 'listen', kind: 'l-who', type: 'choice', mod: e.mod,
    prompt: 'Послушай. Кто это сделал?', audio: clipOf(e.ka),
    ...choiceOf(ruOpt(right), traps.map(ruOpt), rng), right: heard(e.ka),
  }
}

const L_ASK: readonly { e: Entry; group: readonly string[] }[] = uniqBy(REQUESTS.flatMap((group) => group.map((ka) => ({ e: must(ka), group }))), (x) => x.e.ka)
function lAsk(x: { e: Entry; group: readonly string[] }, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  const near = x.group.filter((ka) => ka !== x.e.ka).map(must)
  const traps = pickTraps(x.e, near, L_ASK.map((a) => a.e), 2, (e) => e.ru, rng)
  return {
    id: `l-ask:${plain(x.e.ka)}`, part: 'listen', kind: 'l-ask', type: 'choice', mod: x.e.mod,
    prompt: 'Послушай. О чём тебя просят?', audio: clipOf(x.e.ka),
    ...choiceOf(ruOpt(x.e.ru), traps.map((e) => ruOpt(e.ru)), rng), right: heard(x.e.ka),
  }
}

function lTalk(t: Talk, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  const [right, ...traps] = t.options.map(ruOpt)
  return {
    id: `l-talk:${t.id}`, part: 'listen', kind: 'l-talk', type: 'choice', mod: modOf(t.lines[1]),
    prompt: `Послушай разговор. ${t.ask}`, audios: t.lines.map(clipOf),
    ...choiceOf(right, traps, rng), right: { text: cap(right.text), geo: false },
  }
}

// ───────────────────────── 2. «Читаю»: без звука и без транскрипции ─────────────────────────

const READABLE: readonly Entry[] = uniqBy(PHRASES.filter(A2_ONLY), (e) => e.ru)
const sharesWord = (a: Entry, b: Entry) => tokens(a.ka).some((w) => w.length > 2 && tokens(b.ka).includes(w))

function rSign(e: Entry, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  // ловушки — фразы с тем же словом: по одному знакомому слову ответ не выбрать
  const traps = pickTraps(e, READABLE.filter((x) => sharesWord(x, e)), READABLE.filter((x) => x.mod === e.mod), 2, (x) => x.ru, rng)
  return {
    id: `r-sign:${plain(e.ka)}`, part: 'read', kind: 'r-sign', type: 'choice', mod: e.mod,
    prompt: 'Прочитай. Что здесь написано?', stem: { text: e.ka, geo: true },
    ...choiceOf(ruOpt(e.ru), traps.map((x) => ruOpt(x.ru)), rng), right: shown(e.ka),
  }
}

function rMatch(e: Entry, rng: Rng): MatchTask<A2Part, A2Kind> {
  const mates = pickTraps(e, READABLE.filter((x) => x.mod === e.mod && sharesWord(x, e)), READABLE.filter((x) => x.mod === e.mod), 3, (x) => x.ru, rng)
  const left = shuffle([e, mates[0], mates[1]], rng)
  const options = shuffle([...left, mates[2]], rng)
  return {
    id: `r-match:${plain(e.ka)}`, part: 'read', kind: 'r-match', type: 'match', mod: e.mod,
    prompt: 'Соедини фразы с переводом. Один перевод лишний',
    left: left.map((x) => x.ka), options: options.map((x) => x.ru), answer: left.map((x) => options.indexOf(x)),
    right: { text: left.map((x) => `${x.ka} — ${x.ru}`).join('\n'), geo: true },
  }
}

const FACT_OPTIONS = [['yes', 'да'], ['no', 'нет'], ['none', 'не сказано']] as const
function rText(t: ReadText, rng: Rng, count: number): ChoiceTask<A2Part, A2Kind>[] {
  // утверждения идут в порядке текста; из шести берутся четыре
  const chosen = new Set(shuffle(t.facts.map((_, i) => i), rng).slice(0, count))
  return t.facts.map((f, i) => ({ f, i })).filter((x) => chosen.has(x.i)).map(({ f, i }) => ({
    id: `r-text:${t.id}:${i}`, part: 'read', kind: 'r-text', type: 'choice', mod: modOf(t.lines[0]),
    prompt: 'Прочитай. Так ли это по тексту?', title: t.title, text: [...t.lines], stem: { text: f[0], geo: false }, row: true,
    options: FACT_OPTIONS.map(([, ru]) => ruOpt(ru)), answer: FACT_OPTIONS.findIndex(([id]) => id === f[1]),
    right: { text: FACT_OPTIONS.find(([id]) => id === f[1])![1], geo: false },
  }))
}

const GAP = '___'
const gapped = (g: Gap, put: string) => { const words = g.p.split(/\s+/); const i = tokens(g.p).indexOf(g.w); words[i] = words[i].replace(g.w, put); return words.join(' ') }
function rGap(g: Gap, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  return {
    id: `r-gap:${plain(g.p)}`, part: 'read', kind: 'r-gap', type: 'choice', mod: modOf(g.p),
    prompt: g.hint ? `Какое слово пропущено? Смысл: «${ruOf(g.p)}»` : 'Какое слово пропущено?', stem: { text: gapped(g, GAP), geo: true },
    ...choiceOf(plainOpt(g.w), g.traps.map(plainOpt), rng), right: shown(g.p),
  }
}

// ───────────────────────── 3. «Пишу»: набор на грузинской клавиатуре, транскрипции-подсказки нет ─────────────────────────

interface Shift { from: readonly [string, string]; to: readonly [string, string]; arrow: string }
const SHIFT_PAIRS: readonly (readonly [Slot, Slot, string])[] = [
  ['now', 'did', 'вчера'], ['now', 'will', 'завтра'], ['did', 'will', 'завтра'], ['will', 'did', 'вчера'],
  ['did', 'youDid', 'ты'], ['will', 'youWill', 'ты'], ['did', 'weDid', 'мы'], ['did', 'heDid', 'он'],
]
const W_SHIFT: readonly Shift[] = [
  ...VERBS.flatMap((v) => SHIFT_PAIRS.filter(([a, b]) => v[a] && v[b]).map(([a, b, arrow]): Shift => ({ from: v[a]!, to: v[b]!, arrow }))),
  ...POLITE.map(([a, b, ru, ruPolite]): Shift => ({ from: [a, ru], to: [b, ruPolite], arrow: 'вежливо' })),
]
function wShift(s: Shift): TypeTask<A2Part, A2Kind> {
  return {
    id: `w-shift:${s.from[0]}>${s.to[0]}`, part: 'write', kind: 'w-shift', type: 'type', mod: modOf(s.to[0]),
    prompt: 'Измени слово: набери нужную форму', from: { text: s.from[0], geo: true, ru: s.from[1] }, arrow: s.arrow,
    ru: s.to[1], tr: '', answer: s.to[0], right: { text: s.to[0], geo: true, tr: cyr(s.to[0]), ru: s.to[1] },
  }
}

const lettersOf = (ka: string) => [...plain(ka).replace(/ /g, '')].length
/** Диктант: фразы из двух слов и формы «я вчера / я завтра» — их записи уже звучат в части «Слушаю». */
const W_DICT: readonly Entry[] = uniqBy([
  ...PHRASES.filter(A2_ONLY).filter((e) => tokens(e.ka).length === 2 && lettersOf(e.ka) <= 14 && !/[,?]/.test(e.ka)),
  ...VERBS.flatMap((v) => [v.did, v.will]).filter((f): f is NonNullable<typeof f> => !!f && lettersOf(f[0]) >= 5).map((f) => ({ ka: f[0], ru: f[1], mod: modOf(f[0]) })),
], (e) => plain(e.ka))
function wDict(e: Entry): TypeTask<A2Part, A2Kind> {
  return {
    id: `w-dict:${plain(e.ka)}`, part: 'write', kind: 'w-dict', type: 'type', mod: e.mod,
    prompt: 'Диктант. Набери то, что слышишь', audio: clipOf(e.ka), ru: e.ru, tr: '', answer: plain(e.ka),
    right: { text: plain(e.ka), geo: true, tr: cyr(plain(e.ka)), ru: e.ru },
  }
}

function wFix(g: Gap, rng: Rng): FixTask<A2Part, A2Kind> {
  const words = tokens(g.p), at = words.indexOf(g.w)
  const wrong = g.traps[Math.floor(rng() * g.traps.length)]
  return {
    id: `w-fix:${plain(g.p)}`, part: 'write', kind: 'w-fix', type: 'fix', mod: modOf(g.p),
    prompt: 'Одно слово неверное: нажми на него и исправь', ru: ruOf(g.p),
    words: words.map((w, i) => (i === at ? wrong : w)), at, answer: g.w, right: { text: plain(g.p), geo: true, tr: cyr(plain(g.p)), ru: ruOf(g.p) },
  }
}

interface Pair { q: string; a: string; tag: string }
const PAIRS: readonly Pair[] = QA.flatMap((x) => x.a.map((a) => ({ q: x.q, a, tag: x.tag })))
function wReply(p: Pair): TypeTask<A2Part, A2Kind> {
  const words = tokens(p.a), asked = tokens(p.q)
  // пропуск — слово, которого нет в вопросе (последнее такое): списать его из вопроса нельзя
  let at = words.length - 1
  for (let i = words.length - 1; i >= 0; i--) if (!asked.includes(words[i]) && words[i].length > 2) { at = i; break }
  const answer = words[at]
  return {
    id: `w-reply:${plain(p.q)}>${plain(p.a)}`, part: 'write', kind: 'w-reply', type: 'type', mod: modOf(p.a),
    prompt: 'Нино пишет. Допиши ответ', ask: { text: p.q, geo: true, ru: ruOf(p.q) }, before: words.slice(0, at), after: words.slice(at + 1),
    ru: ruOf(p.a), tr: '', answer, right: { text: plain(p.a), geo: true, tr: cyr(plain(p.a)), ru: ruOf(p.a) },
  }
}

// ───────────────────────── 4. «Говорю»: ответ из плиток на время ─────────────────────────

function build(kind: A2Kind, key: string, ka: string, prompt: string, rng: Rng, q?: string): BuildTask<A2Part, A2Kind> {
  return {
    id: `${kind}:${key}`, part: 'speak', kind, type: 'build', mod: modOf(ka), prompt, ru: ruOf(ka), seconds: SPEAK_SECONDS,
    ...(q ? { audio: clipOf(q), ask: { geo: q, tr: cyr(q), ru: ruOf(q) }, hidden: true } : {}),
    tiles: tilesOf(ka, rng), answers: answersOf(ka), right: { text: plain(ka), geo: true, tr: cyr(plain(ka)), ru: ruOf(ka) },
  }
}

const S_ANSWER: readonly Pair[] = PAIRS.filter((p) => tokens(p.a).length >= 2 && tokens(p.a).length <= 5)
const sAnswer = (p: Pair, rng: Rng) => build('s-answer', `${plain(p.q)}>${plain(p.a)}`, p.a, 'Нино спрашивает. Собери ответ', rng, p.q)

const hasTime = (e: Entry) => tokens(e.ka).some((w, i, all) => { const t = TIME_OF.get(w); return !!t && (t[2] !== 'hour' || all[i + 1] === 'საათზე') })
const sayable = (e: Entry) => { const n = tokens(e.ka).length; return n >= 2 && n <= 4 && !e.ka.includes('?') && trapsFor(tokens(e.ka)[n - 1]).length + trapsFor(tokens(e.ka)[0]).length >= 2 }
const S_SAY: readonly Entry[] = PHRASES.filter(A2_ONLY).filter((e) => sayable(e) && !hasTime(e))
const sSay = (e: Entry, rng: Rng) => build('s-say', plain(e.ka), e.ka, 'Скажи по-грузински', rng)

const cityKeys = (re: RegExp) => Object.entries({ ...CITY.PHRASE, ...CITY.PHRASE2 }).filter(([k]) => re.test(k)).map(([, ka]) => ka).filter(has).map(must)
const S_TAXI: readonly Entry[] = uniqBy([...cityKeys(/^take_/), ...(has('აქ გააჩერეთ') ? [must('აქ გააჩერეთ')] : [])], (e) => e.ka)
const sTaxi = (e: Entry, rng: Rng) => build('s-taxi', plain(e.ka), e.ka, 'Ты в такси. Скажи водителю', rng)
const S_CAFE: readonly Entry[] = uniqBy(cityKeys(/^(ord_|give_|buy_|bill_please)/), (e) => e.ka)
const sCafe = (e: Entry, rng: Rng) => build('s-cafe', plain(e.ka), e.ka, e.ka.includes('ვყიდულობ') ? 'Ты на рынке. Скажи, что покупаешь' : 'Ты в кафе или на рынке. Попроси', rng)

const S_DAY: readonly Entry[] = PHRASES.filter(A2_ONLY).filter((e) => { const n = tokens(e.ka).length; return n >= 2 && n <= 4 && !/[?,]/.test(e.ka) && hasTime(e) })
const sDay = (e: Entry, rng: Rng) => build('s-day', plain(e.ka), e.ka, 'Когда это было или будет? Собери фразу', rng)

const REPLIES: readonly Qa[] = uniqBy([...QA, ...REACT], (x) => x.q)
function sReact(x: Qa, rng: Rng): ChoiceTask<A2Part, A2Kind> {
  const right = x.a[Math.floor(rng() * x.a.length)]
  const other = uniqBy(REPLIES.filter((r) => r.tag !== x.tag && r.q !== x.q).flatMap((r) => r.a).filter((a) => !x.a.includes(a)), (a) => plain(a))
  const traps = pickTraps(right, [], other, 2, (a) => plain(a), rng)
  return {
    id: `s-react:${plain(x.q)}`, part: 'speak', kind: 's-react', type: 'choice', mod: modOf(right),
    prompt: 'Тебе говорят. Что ответишь?', audio: clipOf(x.q), stem: { text: x.q, geo: true, ru: ruOf(x.q) }, veil: true,
    ...choiceOf(plainOpt(plain(right)), traps.map((a) => plainOpt(plain(a))), rng), right: { text: plain(right), geo: true, tr: cyr(plain(right)), ru: ruOf(right) },
  }
}

// ───────────────────────── Сборка попытки ─────────────────────────

interface Kind<T> {
  pool: readonly T[]
  /** Сколько заданий даёт один элемент запаса (текст — четыре утверждения). */
  per?: number
  /** Что задание «занимает»: два задания об одной фразе в одну попытку не попадают. */
  use?: (x: T) => string
  make: (x: T, rng: Rng, per: number) => A2Task[]
}
const one = <T,>(pool: readonly T[], make: (x: T, rng: Rng) => A2Task, use?: (x: T) => string): Kind<T> => ({ pool, use, make: (x, rng) => [make(x, rng)] })

const KINDS: { [K in A2Kind]: Kind<any> } = {
  'l-where': one(L_WHERE, lWhere, (e) => plain(e.ka)),
  'l-price': one(PRICES, lPrice),
  'l-when': one(L_WHEN, lWhen, (x) => plain(x.e.ka)),
  'l-tense': one(L_TENSE, lTense, (x) => x.verb.id),
  'l-who': one(L_WHO, lWho, (e) => plain(e.ka)),
  'l-ask': one(L_ASK, lAsk, (x) => plain(x.e.ka)),
  'l-talk': one(TALKS, lTalk),
  'r-sign': one(READABLE, rSign, (e) => plain(e.ka)),
  'r-match': one(READABLE, rMatch, (e) => plain(e.ka)),
  'r-text': { pool: TEXTS, per: 4, make: rText },
  'r-gap': one(GAPS, rGap, (g) => plain(g.p)),
  'w-shift': one(W_SHIFT, wShift, (s) => formOf.get(s.to[0])?.verb.id ?? s.to[0]),
  'w-dict': one(W_DICT, wDict, (e) => plain(e.ka)),
  'w-fix': one(GAPS, wFix, (g) => plain(g.p)),
  'w-reply': one(PAIRS, wReply, (p) => plain(p.a)),
  's-answer': one(S_ANSWER, sAnswer, (p) => plain(p.a)),
  's-say': one(S_SAY, sSay, (e) => plain(e.ka)),
  's-taxi': one(S_TAXI, sTaxi, (e) => plain(e.ka)),
  's-cafe': one(S_CAFE, sCafe, (e) => plain(e.ka)),
  's-react': one(REPLIES, sReact, (x) => plain(x.q)),
  's-day': one(S_DAY, sDay, (e) => plain(e.ka)),
}

/** Сколько разных элементов в запасе каждого вида — для отчёта и теста. */
export const A2_POOL_SIZES: Readonly<Record<A2Kind, number>> = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.pool.length])) as Record<A2Kind, number>

/** Все задания вида (по одному на каждый элемент запаса) — для проверки запаса. */
export function allA2TasksOf(kind: A2Kind, seed: number): A2Task[] {
  const k = KINDS[kind]
  return k.pool.flatMap((x: unknown, i: number) => k.make(x, seeded(hash(`${seed}:${kind}:${i}`)), k.per ?? 1))
}

/**
 * Элементы запаса для попытки: порядок запаса задаёт сид человека, попытка номер round берёт из него свой отрезок.
 * Пока запаса хватает (он больше отрезка хотя бы вдвое), соседние попытки не пересекаются вовсе.
 */
function pick<T>(kind: A2Kind, k: Kind<T>, items: number, seed: number, round: number, used: Set<string>): T[] {
  const order = shuffle(k.pool, seeded(hash(`${seed}:${kind}`)))
  const out: T[] = []
  const start = (round * items) % order.length
  for (let i = 0; i < order.length && out.length < items; i++) {
    const x = order[(start + i) % order.length]
    const key = k.use?.(x)
    if (key && used.has(key)) continue
    if (key) used.add(key)
    out.push(x)
  }
  // запас меньше, чем нужно без повторов по фразам, — добираем подряд (на настоящих данных такого быть не должно; тест следит)
  for (let i = 0; out.length < items; i++) out.push(order[(start + i) % order.length])
  return out
}

/** Одна часть попытки: 14 заданий. seed — сид человека, round — номер его попытки (оба присылает сервер). */
export function buildA2Part(part: A2Part, seed: number, round: number): A2Task[] {
  const plan = A2_PLAN.find((p) => p.part === part)!
  const used = new Set<string>()
  return plan.kinds.flatMap(([kind, count]) => {
    const k = KINDS[kind], per = k.per ?? 1
    return pick(kind, k, Math.ceil(count / per), seed, round, used)
      .flatMap((x) => k.make(x, seeded(hash(`${seed}:${round}:${kind}:${k.pool.indexOf(x)}`)), per)).slice(0, count)
  })
}

/** Вся попытка: четыре части по порядку. */
export const buildA2Exam = (seed: number, round: number): A2Task[] => A2_PARTS.flatMap((p) => buildA2Part(p.id, seed, round))

// ───────────────────────── Счёт ─────────────────────────

export type A2PartScore = PartScoreOf<A2Part>

/** Сколько ошибок в части ещё можно сделать, чтобы её сдать. */
export const mistakesAllowed = (partTasks: number = A2_RULES.partTasks, minPerPart: number = A2_RULES.minPerPart) => partTasks - minPerPart

/** Часть закончена: отвечены все задания или ошибок уже больше, чем можно. */
export function partOver(marks: readonly boolean[], partTasks: number = A2_RULES.partTasks, minPerPart: number = A2_RULES.minPerPart): boolean {
  return marks.length >= partTasks || marks.filter((m) => !m).length > partTasks - minPerPart
}

/** Модули, которые стоит повторить: где ошибок больше — те первыми. */
export function modulesToReview(tasks: readonly A2Task[], marks: readonly (boolean | undefined)[]): string[] {
  const missed = new Map<string, number>()
  tasks.forEach((t, i) => { if (marks[i] === false && t.mod) missed.set(t.mod, (missed.get(t.mod) ?? 0) + 1) })
  return [...missed.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}

/** Доля верных ответов по модулю: [верных, всего] — для карточки «Что я умею на A2». */
export function scoreByModule(tasks: readonly A2Task[], marks: readonly (boolean | undefined)[]): Map<string, [number, number]> {
  const out = new Map<string, [number, number]>()
  tasks.forEach((t, i) => {
    if (marks[i] === undefined || !t.mod) return
    const s = out.get(t.mod) ?? [0, 0]
    out.set(t.mod, [s[0] + (marks[i] ? 1 : 0), s[1] + 1])
  })
  return out
}

// ───────────────────────── Озвучка и список для носителя ─────────────────────────

/** Все фразы, которые звучат в экзамене и для которых нет записи в папке модуля: их озвучивает сам экзамен. */
export function ownClips(): Record<string, string> {
  const texts = new Set<string>()
  const add = (ka: string) => { if (GEO.test(ka) && ownClip(ka)) texts.add(ka) }
  L_WHERE.forEach((e) => add(e.ka)); L_WHEN.forEach((x) => add(x.e.ka)); L_TENSE.forEach((x) => add(x.verb[x.slot]![0]))
  L_WHO.forEach((e) => add(e.ka)); L_ASK.forEach((x) => add(x.e.ka)); TALKS.forEach((t) => t.lines.forEach(add))
  W_DICT.forEach((e) => add(e.ka)); S_ANSWER.forEach((p) => add(p.q)); REPLIES.forEach((x) => add(x.q))
  return Object.fromEntries([...texts].map((ka) => [examClipId(ka), ka]))
}

/** Все руками написанные грузинские строки экзамена — для сверки с материалом. */
export function authoredStrings(): { phrases: string[]; words: string[] } {
  const phrases = [
    ...GAPS.map((g) => g.p), ...QA.flatMap((x) => [x.q, ...x.a]), ...REACT.flatMap((x) => [x.q, ...x.a]),
    ...REQUESTS.flat(), ...TEXTS.flatMap((t) => t.lines), ...TALKS.flatMap((t) => t.lines),
  ]
  const words = [
    ...VERBS.flatMap((v) => SLOTS.map((s) => v[s]?.[0]).filter((x): x is string => !!x)), ...POLITE.flatMap(([a, b]) => [a, b]),
    ...THINGS.flat(), ...WHO.flatMap(([a, b]) => [a, b]), ...PLACES.map((p) => p[0]), ...TIMES.map((t) => t[0]), ...MIXUPS.flat(),
    ...GAPS.flatMap((g) => [g.w, ...g.traps]), ...LOOKALIKE_PLACES.flat(), ...[...GLUE].flatMap((w) => w.split(' ')),
  ]
  return { phrases: uniqBy(phrases, (x) => x), words: uniqBy(words, (x) => x) }
}

/** Составное: тексты «Читаю» и разговоры «Слушаю» собраны из целых фраз материала, но целиком нигде не встречались. */
export const COMPOSED = { texts: TEXTS, talks: TALKS }
