import { LESSON_LETTERS, LESSON_WORDS, WORD_AUDIO } from '../alphabet/games/data'
import { INTRO_AUDIO, INTRO_WORD_AUDIO } from '../intro/audio'
import { ALIVE, CITIES, COUNTRIES, INTRO_LESSONS, THINGS, phrase } from '../intro/story'
import { numWord as numWordRaw } from '../numbers/engine'
import { MY_DAY_DATA } from '../myday/engine'
import { cyr } from '../verbs/types'

// Экзамен «Рубеж A1»: из чего собирается попытка. Чистая логика без экрана — её гоняют тесты и проверка пула
// (pool.test.ts): у каждого задания ровно один верный ответ, варианты не повторяются, записи существуют.
//
// Новых грузинских слов здесь нет: слова, фразы и формы берутся из данных четырёх модулей до арки A1 —
// алфавит (alphabet/games/data.ts), «Знакомство» (intro/story.json), «Числа» (numbers/engine.ts), «Мой день»
// (myday/engine.ts). По-русски — только формулировки заданий. Если данных для задания нет, пул меньше.
// Единственное место, где грузинские слова названы прямо, — правила зачёта ответов Нино (TALK): это плитки
// её вопросов из модуля, и pool.test.ts проверяет, что каждое слово правила есть среди плиток вопроса.
//
// Правила (сколько ошибок можно, сколько попыток в день) — серверные: Application/Exams/CourseExamRules.cs.

export type PartId = 'read' | 'meet' | 'numbers' | 'day' | 'talk'

export interface ExamPart {
  id: PartId
  title: string
  /** Что проверяет часть — строка под названием. */
  about: string
  /** Модуль, который стоит повторить, если часть не далась. */
  moduleId: string
  moduleTitle: string
}

export const EXAM_PARTS: readonly ExamPart[] = [
  { id: 'read', title: 'Читаю', about: 'буквы и слова', moduleId: 'alphabet-progressive', moduleTitle: 'Алфавит' },
  { id: 'meet', title: 'Знакомлюсь', about: 'фразы знакомства', moduleId: 'intro', moduleTitle: 'Знакомство' },
  { id: 'numbers', title: 'Числа', about: 'числа и цены до 99', moduleId: 'numbers', moduleTitle: 'Числа' },
  { id: 'day', title: 'Мой день', about: 'фразы про день', moduleId: 'my-day', moduleTitle: 'Мой день' },
  { id: 'talk', title: 'Разговор с Нино', about: 'вопрос на слух — твой ответ', moduleId: 'my-day', moduleTitle: 'Мой день' },
]

/** Виды заданий по частям и сколько каждого в одной попытке. Всего — 30 (CourseExamRules.Tasks на сервере). */
export const EXAM_PLAN: readonly { part: PartId; kinds: readonly (readonly [TaskKind, number])[] }[] = [
  { part: 'read', kinds: [['read-meaning', 2], ['read-ear', 2], ['read-type', 2]] },
  { part: 'meet', kinds: [['meet-say', 3], ['meet-ear', 2], ['meet-place', 1], ['meet-have', 1]] },
  { part: 'numbers', kinds: [['num-ear', 2], ['num-price', 1], ['num-word', 2], ['num-read', 1]] },
  { part: 'day', kinds: [['day-build', 3], ['day-who', 3]] },
  { part: 'talk', kinds: [['talk', 5]] },
]

export const EXAM_TASKS = EXAM_PLAN.reduce((n, p) => n + p.kinds.reduce((k, [, c]) => k + c, 0), 0)

export type TaskKind =
  | 'read-meaning' | 'read-ear' | 'read-type'
  | 'meet-say' | 'meet-ear' | 'meet-place' | 'meet-have'
  | 'num-ear' | 'num-price' | 'num-word' | 'num-read'
  | 'day-build' | 'day-who'
  | 'talk'

/** Вариант ответа. tr — кириллическая транскрипция под грузинским (там, где её показывают и модули). */
export interface Option { text: string; geo: boolean; tr?: string }

interface TaskBase {
  /** Стабильный ключ задания в пуле: вид + то, о чём оно. */
  id: string
  part: PartId
  kind: TaskKind
  /** Что сделать — по-русски. */
  prompt: string
  /** Запись, которая звучит в задании. */
  audio?: string
  /** Верный ответ словами — показывается после ошибки. */
  right: { text: string; geo: boolean; tr?: string; ru?: string }
}
/** Выбрать один вариант. */
export interface ChoiceTask extends TaskBase {
  type: 'choice'
  /** Крупно над вариантами: слово, число или фраза с пропуском. */
  stem?: { text: string; geo: boolean; tr?: string; ru?: string }
  options: Option[]
  answer: number
}
/** Набрать слово на грузинской клавиатуре. */
export interface TypeTask extends TaskBase { type: 'type'; ru: string; tr: string; answer: string }
/** Набрать число цифрами. */
export interface DigitsTask extends TaskBase { type: 'digits'; answer: string }
/** Собрать фразу из плиток; среди плиток есть лишние. */
export interface BuildTask extends TaskBase {
  type: 'build'
  /** Что сказать (русский смысл) — в части «Мой день». */
  ru?: string
  /** Вопрос Нино по-грузински — в части «Разговор с Нино». */
  ask?: { geo: string; tr: string; ru: string }
  tiles: string[]
  /** Все ответы, которые засчитываются (порядок слов в грузинском свободный, формы — нет). */
  answers: string[][]
}
export type ExamTask = ChoiceTask | TypeTask | DigitsTask | BuildTask

export type Rng = () => number

/** Детерминированный генератор для тестов и проверки пула. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(a: readonly T[], rng: Rng): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
const take = <T,>(a: readonly T[], n: number, rng: Rng): T[] => shuffle(a, rng).slice(0, n)
const uniqBy = <T,>(a: readonly T[], key: (x: T) => string): T[] => { const seen = new Set<string>(); return a.filter((x) => !seen.has(key(x)) && !!seen.add(key(x))) }
const letters = (s: string) => [...s].length
const geoOpt = (text: string, tr = true): Option => ({ text, geo: true, tr: tr ? cyr(text) : undefined })
const ruOpt = (text: string): Option => ({ text, geo: false })

/** Варианты: верный и ловушки вперемешку; answer — где оказался верный. */
function choice(right: Option, traps: Option[], rng: Rng): { options: Option[]; answer: number } {
  const options = shuffle([right, ...traps], rng)
  return { options, answer: options.indexOf(right) }
}

// ───────────────────────── 1. «Читаю» ─────────────────────────

interface Word { geo: string; ru: string }
/** Слова уроков алфавита, каждое один раз. */
export const ALPHABET_WORDS: readonly Word[] = uniqBy(LESSON_WORDS.flat().map(([geo, ru]) => ({ geo, ru })), (w) => w.geo)
export const ALPHABET_LETTERS = LESSON_LETTERS.flat().length

/** Слово → значение: читаешь грузинское слово (без транскрипции) и выбираешь перевод. */
const READ_MEANING: readonly Word[] = ALPHABET_WORDS.filter((w) => letters(w.geo) >= 3)
/** Слово на слух → написанное: варианты — грузинские слова похожей длины, без транскрипции. */
const READ_EAR: readonly Word[] = ALPHABET_WORDS.filter((w) => letters(w.geo) >= 3 && WORD_AUDIO[w.geo])
/**
 * Набрать слово: видно перевод и транскрипцию, слышно запись. Буквы, которые в транскрипции неотличимы от
 * соседей (ჰ — как ხ, ძ — как დ+ზ, ჯ — как დ+ჟ), в набор не идут: задание должно иметь один ответ.
 */
const READ_TYPE: readonly Word[] = ALPHABET_WORDS.filter((w) => letters(w.geo) >= 4 && letters(w.geo) <= 8 && !/[ჰძჯ ]/.test(w.geo))

function readMeaning(w: Word, rng: Rng): ChoiceTask {
  const traps = take(READ_MEANING.filter((x) => x.ru !== w.ru), 3, rng).map((x) => ruOpt(x.ru))
  return {
    id: `read-meaning:${w.geo}`, part: 'read', kind: 'read-meaning', type: 'choice',
    prompt: 'Прочитай слово. Что оно значит?', stem: { text: w.geo, geo: true },
    ...choice(ruOpt(w.ru), traps, rng), right: { text: w.ru, geo: false },
  }
}
function readEar(w: Word, rng: Rng): ChoiceTask {
  // ловушки — ближайшие по длине слова: по одной длине слово не угадать
  const near = shuffle(READ_EAR.filter((x) => x.geo !== w.geo), rng).sort((a, b) => Math.abs(letters(a.geo) - letters(w.geo)) - Math.abs(letters(b.geo) - letters(w.geo)))
  const traps = take(near.slice(0, 8), 3, rng).map((x) => geoOpt(x.geo, false))
  return {
    id: `read-ear:${w.geo}`, part: 'read', kind: 'read-ear', type: 'choice',
    prompt: 'Послушай. Какое слово прозвучало?', audio: WORD_AUDIO[w.geo],
    ...choice(geoOpt(w.geo, false), traps, rng), right: { text: w.geo, geo: true, tr: cyr(w.geo), ru: w.ru },
  }
}
function readType(w: Word): TypeTask {
  return {
    id: `read-type:${w.geo}`, part: 'read', kind: 'read-type', type: 'type',
    prompt: 'Набери это слово грузинскими буквами', audio: WORD_AUDIO[w.geo], ru: w.ru, tr: cyr(w.geo), answer: w.geo,
    right: { text: w.geo, geo: true, tr: cyr(w.geo), ru: w.ru },
  }
}

// ───────────────────────── 2. «Знакомлюсь» ─────────────────────────

/**
 * Ситуация по-русски → фраза. Ситуации написаны для фраз модуля, грузинский — из story.json.
 * apart — фразы, которые в этой ситуации тоже сошли бы за ответ: в ловушки к ней они не идут.
 */
const SAY: readonly { id: string; when: string; apart?: string[] }[] = [
  { id: 'rogor', when: 'Встретил знакомого. Спроси, как у него дела.' },
  { id: 'ra_gkvia', when: 'Знакомишься. Спроси, как человека зовут.' },
  { id: 'saidan', when: 'Знакомишься. Спроси, откуда человек.' },
  { id: 'sasiamovnoa', when: 'Тебе назвали имя. Скажи, что приятно познакомиться.' },
  { id: 'nakhvamdis', when: 'Уходишь. Попрощайся.' },
  { id: 'dila', when: 'Утро. Поздоровайся с соседкой.', apart: ['gagimarjos'] },
  { id: 'saghamo', when: 'Вечер. Поздоровайся с соседом.', apart: ['gagimarjos'] },
  { id: 'gagimarjos', when: `Тебе сказали «${phrase('gamarjoba').geo}». Ответь так, как отвечают в Грузии.`, apart: ['dila', 'saghamo'] },
  { id: 'madloba', when: 'Тебе помогли донести сумку. Поблагодари.', apart: ['kargad_madloba'] },
  { id: 'bodishi', when: 'Нечаянно толкнул человека в маршрутке. Извинись.' },
  { id: 'kargad_madloba', when: 'Тебя спросили, как дела. Всё хорошо — ответь и поблагодари.', apart: ['kargad_shen'] },
  { id: 'kargad_shen', when: 'Тебя спросили, как дела. Ответь и спроси то же в ответ.', apart: ['kargad_madloba'] },
  { id: 'ar_vici', when: 'Тебя спросили дорогу, а ты её не знаешь.' },
  { id: 'vin_aris', when: 'Рядом с подругой незнакомый человек. Спроси, кто это.' },
  { id: 'es_chemi_megobaria', when: 'Ты пришёл с другом. Представь его.' },
  { id: 'ra_profesia', when: 'Знакомишься. Спроси, какая у человека профессия.' },
  { id: 'studenti', when: 'Тебя спросили, кто ты по профессии. Ты студент.' },
  { id: 'miyvars_sakartvelo', when: 'Тебя спросили, нравится ли тебе здесь. Скажи, что любишь Грузию.' },
  { id: 'gaumarjos', when: 'За столом поднимают бокалы. Скажи тост.', apart: ['gaumarjos_sakartvelos'] },
]

function meetSay(s: (typeof SAY)[number], rng: Rng): ChoiceTask {
  const p = phrase(s.id)
  const traps = take(SAY.filter((x) => x.id !== s.id && !(s.apart ?? []).includes(x.id)), 3, rng).map((x) => geoOpt(phrase(x.id).geo))
  return {
    id: `meet-say:${s.id}`, part: 'meet', kind: 'meet-say', type: 'choice',
    prompt: s.when, ...choice(geoOpt(p.geo), traps, rng), right: { text: p.geo, geo: true, tr: cyr(p.geo), ru: p.ru },
  }
}

/** Фраза на слух → что сказали. Фразы уроков (не слова сцен), у которых есть запись; «меня зовут…» без имени не берём. */
const HEAR: readonly string[] = uniqBy(
  INTRO_LESSONS.flatMap((l) => l.new).filter((id) => INTRO_AUDIO[id] && id !== 'me_mkvia'),
  (id) => phrase(id).ru,
)
const wordsIn = (id: string) => phrase(id).geo.trim().split(/\s+/).length

function meetEar(id: string, rng: Rng): ChoiceTask {
  const p = phrase(id)
  // ловушки — такие же по размеру: фраза среди фраз, слово среди слов
  const same = HEAR.filter((x) => x !== id && (wordsIn(x) > 1) === (wordsIn(id) > 1))
  const traps = take(same, 3, rng).map((x) => ruOpt(phrase(x).ru))
  return {
    id: `meet-ear:${id}`, part: 'meet', kind: 'meet-ear', type: 'choice',
    prompt: 'Послушай. Что тебе сказали?', audio: INTRO_AUDIO[id],
    ...choice(ruOpt(p.ru), traps, rng), right: { text: p.geo, geo: true, tr: cyr(p.geo), ru: p.ru },
  }
}

/** Рамка «я из …» / «я живу в …» — начало фраз урока, место под слово — пропуск. */
const FROM_FRAME = phrase('sakartvelodan').geo.replace(COUNTRIES[0].from, '').trim()   // «მე ვარ»
const IN_FRAME = phrase('tbilisshi').geo.replace(CITIES[0].in, '').trim()              // «მე ვცხოვრობ»
const GAP = '___'

type Place = { key: string; frame: string; ru: string; right: string; traps: string[] }
/** «Из Грузии / в Батуми»: нужное окончание. Ловушки — слово без окончания и другие страны и города. */
const PLACES: readonly Place[] = [
  ...COUNTRIES.map((c): Place => ({
    key: c.from, frame: FROM_FRAME, ru: `я ${c.ruFrom}`, right: c.from,
    traps: [c.base, ...COUNTRIES.filter((x) => x !== c).map((x) => x.from)],
  })),
  ...CITIES.map((c): Place => ({
    key: c.in, frame: IN_FRAME, ru: `я живу в ${c.ru}`, right: c.in,
    traps: [c.base, ...CITIES.filter((x) => x !== c).map((x) => x.in)],
  })),
]

function meetPlace(p: Place, rng: Rng): ChoiceTask {
  const full = `${p.frame} ${p.right}`
  return {
    id: `meet-place:${p.key}`, part: 'meet', kind: 'meet-place', type: 'choice',
    prompt: `Закончи фразу: «${p.ru}»`, stem: { text: `${p.frame} ${GAP}`, geo: true, tr: `${cyr(p.frame)} …` },
    ...choice(geoOpt(p.right), p.traps.map((t) => geoOpt(t)), rng),
    right: { text: full, geo: true, tr: cyr(full), ru: p.ru },
  }
}

/** Два «у меня есть»: про живых — как в «მე მყავს ძაღლი», про вещи — как в «მე მაქვს მანქანა». */
const HAVE_ALIVE = phrase('myavs_dzaghli').geo.replace(/\s+\S+$/, '')   // «მე მყავს»
const HAVE_THING = phrase('makvs_manqana').geo.replace(/\s+\S+$/, '')   // «მე მაქვს»
type Have = { geo: string; ru: string; alive: boolean }
const HAVES: readonly Have[] = [...ALIVE.map((w) => ({ geo: w.geo, ru: w.ru, alive: true })), ...THINGS.map((w) => ({ geo: w.geo, ru: w.ru, alive: false }))]
const haveText = (h: Have, alive = h.alive) => `${alive ? HAVE_ALIVE : HAVE_THING} ${h.geo}`

function meetHave(h: Have, rng: Rng): ChoiceTask {
  // второе слово — из другой группы: тогда среди четырёх вариантов оба «есть» стоят с обоими словами
  const other = take(HAVES.filter((x) => x.alive !== h.alive), 1, rng)[0]
  const traps = [haveText(h, !h.alive), haveText(other), haveText(other, !other.alive)].map((t) => geoOpt(t))
  return {
    id: `meet-have:${h.geo}`, part: 'meet', kind: 'meet-have', type: 'choice',
    prompt: `Как сказать: «у меня есть ${h.ru}»?`,
    ...choice(geoOpt(haveText(h)), traps, rng), right: { text: haveText(h), geo: true, tr: cyr(haveText(h)), ru: `у меня есть ${h.ru}` },
  }
}

// ───────────────────────── 3. «Числа» ─────────────────────────

export const numWord = (n: number): string => (numWordRaw as (n: number) => string)(n)
export const numberAudio = (n: number) => `/audio/numbers/n/${n}.m4a`
/** Числа экзамена: 11–99 (первый десяток — разминка, его и так проверяют часы в «Моём дне»). */
const NUMBERS: readonly number[] = Array.from({ length: 89 }, (_, i) => i + 11)

/** Числа, с которыми легко спутать n: соседний десяток, соседняя двадцатка, тот же остаток в другой двадцатке. */
export function lookalikes(n: number, rng: Rng): number[] {
  const strong = [n - 10, n + 10, n - 20, n + 20].filter((x) => x >= 11 && x <= 99)
  const weak = [n - 1, n + 1, n - 30, n + 30, n - 40, n + 40].filter((x) => x >= 11 && x <= 99)
  return [...shuffle(strong, rng), ...shuffle(weak, rng)].slice(0, 3)
}
const digits = (n: number): Option => ({ text: String(n), geo: false })

function numEar(n: number, rng: Rng): ChoiceTask {
  return {
    id: `num-ear:${n}`, part: 'numbers', kind: 'num-ear', type: 'choice',
    prompt: 'Послушай. Какое это число?', audio: numberAudio(n),
    ...choice(digits(n), lookalikes(n, rng).map(digits), rng), right: { text: String(n), geo: false, ru: `${numWord(n)} · ${cyr(numWord(n))}` },
  }
}
function numPrice(n: number): DigitsTask {
  return {
    id: `num-price:${n}`, part: 'numbers', kind: 'num-price', type: 'digits',
    prompt: 'Продавец называет цену. Сколько лари? Набери цифрами', audio: numberAudio(n), answer: String(n),
    right: { text: `${n} ₾`, geo: false, ru: `${numWord(n)} · ${cyr(numWord(n))}` },
  }
}
function numWordTask(n: number, rng: Rng): ChoiceTask {
  return {
    id: `num-word:${n}`, part: 'numbers', kind: 'num-word', type: 'choice',
    prompt: 'Как это число по-грузински?', stem: { text: String(n), geo: false },
    ...choice(geoOpt(numWord(n)), lookalikes(n, rng).map((x) => geoOpt(numWord(x))), rng),
    right: { text: numWord(n), geo: true, tr: cyr(numWord(n)) },
  }
}
function numRead(n: number, rng: Rng): ChoiceTask {
  return {
    id: `num-read:${n}`, part: 'numbers', kind: 'num-read', type: 'choice',
    prompt: 'Прочитай. Какое это число?', stem: { text: numWord(n), geo: true, tr: cyr(numWord(n)) },
    ...choice(digits(n), lookalikes(n, rng).map(digits), rng), right: { text: String(n), geo: false },
  }
}

// ───────────────────────── 4. «Мой день» ─────────────────────────

interface DayPhrase { need: string[]; tiles: [string, string][]; ru: string; audio: string }
interface DayAct { ka: string; ru: string; she: string; sru: string }
interface NinoQuestion { ka: string; q: string; audio: string; words: string[] }
const DAY = MY_DAY_DATA as unknown as {
  ACT: Record<string, DayAct>
  HOURS: Record<number, [string, string]>
  FQ: NinoQuestion[]
  PHRASES: DayPhrase[]
}
export const dayAudio = (id: string) => `/audio/myday/${id}.m4a`

/** Все перестановки: порядок слов в грузинской фразе свободный, поэтому засчитывается любой. */
function permutations<T>(a: readonly T[]): T[][] {
  if (a.length <= 1) return [[...a]]
  return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((rest) => [x, ...rest]))
}

/** Фразы «когда · что · делаю» с плитками модуля: среди них ловушки — без -ს, «она» вместо «я», лишнее -ი у часа. */
const DAY_PHRASES: readonly DayPhrase[] = uniqBy(DAY.PHRASES, (p) => p.need.join(' '))

function dayBuild(p: DayPhrase, rng: Rng): BuildTask {
  return {
    id: `day-build:${p.audio}`, part: 'day', kind: 'day-build', type: 'build',
    prompt: 'Собери фразу про себя. Лишние плитки — ловушки', ru: p.ru,
    tiles: shuffle(p.tiles.map(([w]) => w), rng), answers: permutations(p.need),
    right: { text: p.need.join(' '), geo: true, tr: cyr(p.need.join(' ')), ru: p.ru },
  }
}

type Who = { key: string; act: DayAct; she: boolean }
/** «Я» или «она»: каждое дело модуля в обеих формах. */
const DAY_WHO: readonly Who[] = Object.entries(DAY.ACT).flatMap(([key, act]) => [{ key, act, she: false }, { key, act, she: true }])

function dayWho(w: Who, rng: Rng): ChoiceTask {
  const form = (a: DayAct, she: boolean) => (she ? a.she : a.ka)
  const other = take(Object.values(DAY.ACT).filter((a) => a !== w.act), 1, rng)[0]
  const right = form(w.act, w.she)
  const traps = [form(w.act, !w.she), form(other, w.she), form(other, !w.she)].map((t) => geoOpt(t))
  const ru = w.she ? w.act.sru : w.act.ru
  return {
    id: `day-who:${w.key}:${w.she ? 'she' : 'me'}`, part: 'day', kind: 'day-who', type: 'choice',
    prompt: w.she ? `Про Нино: «она ${ru}». Как это по-грузински?` : `Про себя: «я ${ru}». Как это по-грузински?`,
    ...choice(geoOpt(right), traps, rng), right: { text: right, geo: true, tr: cyr(right), ru: w.she ? `она ${ru}` : `я ${ru}` },
  }
}

// ───────────────────────── 5. «Разговор с Нино» ─────────────────────────

/** «В N часов», как на плитках модуля: число без -ი и слово «в час» — оно берётся с плитки первого вопроса. */
const AT_HOUR = DAY.FQ[0].words.find((w) => w.startsWith(`${DAY.HOURS[6][1]} `))!.split(' ')[1]
const hour = (h: number) => `${DAY.HOURS[h][1]} ${AT_HOUR}`

/**
 * Какие ответы на вопрос Нино засчитываются. Слова — только из плиток этого вопроса в модуле (FQ[].words).
 * sets — набор слов в любом порядке; fixed — слова строго в этом порядке (не «არ» стоит прямо перед глаголом).
 * drop — плитки модуля, которых в экзамене нет: с ними получился бы спорный, но не ошибочный ответ.
 */
interface TalkRule { sets: string[][]; fixed?: string[][]; drop?: string[] }
/** Каждый вариант из первого списка с каждым из второго, и так далее; пустая строка — «слова нет». */
const combos = (...slots: string[][]): string[][] =>
  slots.reduce<string[][]>((acc, slot) => acc.flatMap((a) => slot.map((w) => (w ? [...a, w] : a))), [[]])
const MAYBE = ''

const TALK: Record<string, TalkRule> = {
  // во сколько просыпаешься? — час и «просыпаюсь»
  f1: { sets: combos([hour(6), hour(7), hour(8)], ['ვიღვიძებ']) },
  // что пьёшь утром? — напиток с -ს и «пью», «утром» можно не повторять
  f2: { sets: combos([MAYBE, 'დილით'], ['ყავას', 'ჩაის', 'წყალს'], ['ვსვამ']) },
  // что ешь на завтрак?
  f3: { sets: combos([MAYBE, 'დილით'], ['ხაჭაპურს', 'ხილს'], ['ვჭამ']) },
  // во сколько идёшь на работу? — «на работу» можно не повторять
  f4: { sets: combos([hour(8), hour(9), hour(10)], [MAYBE, 'სამსახურში'], ['მივდივარ']) },
  // что делаешь вечером? — дело целиком или только глагол
  f5: { sets: [['ვახშამს', 'ვამზადებ'], ['ფილმს', 'ვუყურებ'], ['წიგნს', 'ვკითხულობ']].flatMap(([thing, verb]) => combos([MAYBE, 'საღამოს'], [MAYBE, thing], [verb])) },
  // куда идёшь в субботу? — «гуляю» убрано: «в субботу гуляю в парке» — не ошибка, но и не ответ на «куда идёшь»
  f6: { sets: combos([MAYBE, 'შაბათს'], ['ზღვაზე', 'მაღაზიაში', 'პარკში'], ['მივდივარ']), drop: ['ვსეირნობ'] },
  // часто тренируешься? — «часто / иногда / каждый день тренируюсь», просто «тренируюсь» или «не тренируюсь»
  f7: { sets: combos([MAYBE, 'ხშირად', 'ზოგჯერ', 'ყოველ დღე'], ['ვვარჯიშობ']), fixed: combos([MAYBE, 'ხშირად', 'ზოგჯერ', 'ყოველ დღე'], ['არ'], ['ვვარჯიშობ']) },
  // что любишь? — после «люблю» слово как есть, без -ს
  f8: {
    sets: combos(['მიყვარს'], ['ზღვა', 'მთა', 'ყავა', 'მუსიკა', 'ღვინო']),
    fixed: ['ზღვა', 'მთა', 'ყავა', 'მუსიკა', 'ღვინო'].flatMap((x) => [['არ', 'მიყვარს', x], [x, 'არ', 'მიყვარს']]),
  },
}
export const TALK_RULES: Readonly<Record<string, TalkRule>> = TALK

/** Вопросы Нино, для которых написано, что засчитывать. */
const TALK_QUESTIONS: readonly NinoQuestion[] = DAY.FQ.filter((q) => TALK[q.audio])

function talk(q: NinoQuestion, rng: Rng): BuildTask {
  const rule = TALK[q.audio]
  const answers = uniqBy([...rule.sets.flatMap(permutations), ...(rule.fixed ?? [])], (a) => a.join('|'))
  const sample = rule.sets[rule.sets.length - 1]
  return {
    id: `talk:${q.audio}`, part: 'talk', kind: 'talk', type: 'build',
    prompt: 'Нино спрашивает. Собери ответ про себя', audio: dayAudio(q.audio),
    ask: { geo: q.ka, tr: cyr(q.ka), ru: q.q },
    tiles: shuffle(q.words.filter((w) => !(rule.drop ?? []).includes(w)), rng), answers,
    right: { text: sample.join(' '), geo: true, tr: cyr(sample.join(' ')), ru: `Нино спросила: «${q.q}»` },
  }
}

// ───────────────────────── Сборка попытки ─────────────────────────

/** Пул каждого вида задания: из чего выбирать и как собрать задание. */
const KINDS: { [K in TaskKind]: { size: number; make: (count: number, rng: Rng) => ExamTask[] } } = {
  'read-meaning': { size: READ_MEANING.length, make: (n, r) => take(READ_MEANING, n, r).map((w) => readMeaning(w, r)) },
  'read-ear': { size: READ_EAR.length, make: (n, r) => take(READ_EAR, n, r).map((w) => readEar(w, r)) },
  'read-type': { size: READ_TYPE.length, make: (n, r) => take(READ_TYPE, n, r).map(readType) },
  'meet-say': { size: SAY.length, make: (n, r) => take(SAY, n, r).map((s) => meetSay(s, r)) },
  'meet-ear': { size: HEAR.length, make: (n, r) => take(HEAR, n, r).map((id) => meetEar(id, r)) },
  'meet-place': { size: PLACES.length, make: (n, r) => take(PLACES, n, r).map((p) => meetPlace(p, r)) },
  'meet-have': { size: HAVES.length, make: (n, r) => take(HAVES, n, r).map((h) => meetHave(h, r)) },
  'num-ear': { size: NUMBERS.length, make: (n, r) => take(NUMBERS, n, r).map((x) => numEar(x, r)) },
  'num-price': { size: NUMBERS.length, make: (n, r) => take(NUMBERS, n, r).map(numPrice) },
  'num-word': { size: NUMBERS.length, make: (n, r) => take(NUMBERS, n, r).map((x) => numWordTask(x, r)) },
  'num-read': { size: NUMBERS.length, make: (n, r) => take(NUMBERS, n, r).map((x) => numRead(x, r)) },
  'day-build': { size: DAY_PHRASES.length, make: (n, r) => take(DAY_PHRASES, n, r).map((p) => dayBuild(p, r)) },
  // в одной попытке одно дело не спрашивают дважды («я просыпаюсь» и «она просыпается»)
  'day-who': { size: DAY_WHO.length, make: (n, r) => (n >= DAY_WHO.length ? shuffle(DAY_WHO, r) : uniqBy(shuffle(DAY_WHO, r), (w) => w.key).slice(0, n)).map((w) => dayWho(w, r)) },
  'talk': { size: TALK_QUESTIONS.length, make: (n, r) => take(TALK_QUESTIONS, n, r).map((q) => talk(q, r)) },
}

/** Сколько разных заданий в пуле каждого вида — для отчёта и теста. */
export const POOL_SIZES: Readonly<Record<TaskKind, number>> = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.size])) as Record<TaskKind, number>

/** Все задания вида (по одному на каждый элемент пула) — для проверки пула. */
export const allTasksOf = (kind: TaskKind, rng: Rng): ExamTask[] => KINDS[kind].make(KINDS[kind].size, rng)

/** Одна попытка: 30 заданий, части по порядку, внутри вида — случайные задания из пула без повторов. */
export function buildExam(rng: Rng = Math.random): ExamTask[] {
  return EXAM_PLAN.flatMap((p) => p.kinds.flatMap(([kind, count]) => KINDS[kind].make(count, rng)))
}

// ───────────────────────── Проверка ответа и счёт ─────────────────────────

const norm = (s: string) => s.trim().replace(/\s+/g, ' ')

/** Верно ли: для выбора — номер варианта, для набора — текст, для плиток — слова по порядку. */
export function isRight(task: ExamTask, answer: number | string | string[]): boolean {
  if (task.type === 'choice') return answer === task.answer
  if (task.type === 'type') return typeof answer === 'string' && norm(answer) === task.answer
  if (task.type === 'digits') return typeof answer === 'string' && String(parseInt(answer, 10)) === task.answer
  return Array.isArray(answer) && task.answers.some((a) => a.length === answer.length && a.every((w, i) => w === answer[i]))
}

export interface PartScore { id: PartId; correct: number; total: number }

/** Счёт по частям: results[i] — как ответили на i-е задание (undefined — до него не дошли). */
export function scoreByPart(tasks: readonly ExamTask[], results: readonly (boolean | undefined)[]): PartScore[] {
  return EXAM_PARTS.map((p) => {
    const mine = tasks.map((t, i) => [t, results[i]] as const).filter(([t, r]) => t.part === p.id && r !== undefined)
    return { id: p.id, correct: mine.filter(([, r]) => r).length, total: mine.length }
  })
}

/** Что повторить: модули частей с ошибками, сначала те, где ошибок больше; каждый модуль один раз. */
export function toReview(parts: readonly PartScore[]): ExamPart[] {
  const missed = parts.filter((p) => p.total > p.correct).sort((a, b) => (b.total - b.correct) - (a.total - a.correct))
  return uniqBy(missed.map((s) => EXAM_PARTS.find((p) => p.id === s.id)!), (p) => p.moduleId)
}

/** «Что я умею» — карточка после сдачи. Числа сверены с данными модулей (33 буквы, счёт до 99). */
export const CAN_DO: readonly { title: string; text: string }[] = [
  { title: 'Читаю', text: `все ${ALPHABET_LETTERS} буквы грузинского алфавита и слова из них` },
  { title: 'Знакомлюсь', text: 'здороваюсь, называю имя, говорю, откуда я, где живу и кто у меня в семье' },
  { title: 'Считаю', text: `до ${NUMBERS[NUMBERS.length - 1]} и понимаю цену на слух` },
  { title: 'Рассказываю про свой день', text: 'что делаю утром, днём и вечером — и отвечаю на вопросы по-грузински' },
]
