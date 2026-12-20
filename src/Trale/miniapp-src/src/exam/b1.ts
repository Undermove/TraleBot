import type { ModuleData, StoryDef, StoryFrame } from '../lessonkit/data'
import { clipUrl } from '../lessonkit/core'
import { cyr } from '../verbs/types'
import { B1_DATA, B1_STORIES, READY_MODULES, has, moduleReady } from './b1.modules'
import { STORIES as OWN_STORIES } from './b1.stories'
import {
  ANSWERS, B1_MODULE_IDS, COMICS, GAPS, LETTERS, LETTER_TASKS, LISTEN, NOTES, ORDERS, REACTS, SAYS, SHIFTS, TRAP_GROUPS,
  WHEN_LABEL, WHEN_PHRASES, WHOM_LABEL, WHOM_PHRASES, type Comic, type Gap, type LetterTask, type LetterText, type ListenDef, type OrderText, type WhenKind, type Whom,
} from './b1.content'
import { geoOpt, permutations, ruOpt, seeded, shuffle, uniqBy, type Answer, type AnyTask, type BuildTask, type ChoiceTask, type FixTask, type Option, type PartScoreOf, type Rng, type TaskBase, type TypeTask, isRight as coreIsRight } from './core'

// Экзамен «Рубеж B1»: из чего собирается попытка. Чистая логика без экрана (её гоняет b1.test.ts).
//
// Сюжет — неделя у Нино в деревне: четыре части по 15 заданий, по дню на часть. «Слушаю» — голосовые Нино и разговоры
// за столом (текста нет, только голос), «Читаю» — письма, записки и пропуски, «Пишу» — грузинская клавиатура и письмо
// другу с проверкой правилами (без ИИ), «Говорю» — ответ из плиток или набором и пересказ комикса.
// Материал — данные и истории девяти модулей B1 (b1.modules.ts) и таблица 17.10 плана; написанное руками — b1.content.ts.
// Модули «Если бы я…» и «Потому что и чтобы» экзамен берёт, когда они вольются: до того их строк нет в индексе материала,
// и задания с ними в запас не попадают (has()).
//
// Задания не повторяются между попытками: порядок запаса задаёт сид человека, попытка номер N берёт N-й отрезок (pick).
// Правила (пороги, попытки, сколько хранится сданная часть) — серверные: Application/Exams/CourseExamRules.cs.

export type B1Part = 'listen' | 'read' | 'write' | 'speak'
export type B1Kind =
  | 'l-voice' | 'l-talk' | 'l-when' | 'l-whom'
  | 'r-text' | 'r-order' | 'r-gap' | 'r-sign'
  | 'w-shift' | 'w-dict' | 'w-fix' | 'w-letter'
  | 's-answer' | 's-say' | 's-react' | 's-retell'

/** Запись истории: своя экзамена (exam-b1) или модуля. Несколько заданий об одной записи делят её (group). */
export interface Rec { dir: string; story: string; who: 'voice' | 'talk'; voices: string[]; voicesByLine: string[]; group: string; first: boolean }
/** Картинка варианта: время (тогда / один раз / сейчас / если бы) или герой. */
export type Pic = { when: WhenKind } | { whom: Whom }
/** Кадр комикса: история модуля и номер кадра; long — «подолгу» (волнистая рамка), иначе вспышка. */
export interface ComicFrame { src: string; story: string; at: number; long: boolean; n: number; of: number; group: string }

export interface B1Extra {
  rec?: Rec
  pics?: Pic[]
  comic?: ComicFrame
  /** Озвучка вариантов (что ответишь): запись каждого варианта. */
  optAudio?: string[]
}
export type B1Choice = ChoiceTask<B1Part, B1Kind> & B1Extra
export type B1Type = TypeTask<B1Part, B1Kind> & B1Extra
export type B1Build = BuildTask<B1Part, B1Kind> & B1Extra
export type B1Fix = FixTask<B1Part, B1Kind> & B1Extra
/** Разложить абзацы по порядку: paras — в показанном порядке, answer — какой из показанных идёт первым, вторым… */
export interface B1Order extends TaskBase<B1Part, B1Kind>, B1Extra { type: 'order'; title: string; paras: string[][]; answer: number[] }
/** Письмо другу: одно поле на четыре задания (group); n — какой пункт чек-листа это задание. */
export interface B1Letter extends TaskBase<B1Part, B1Kind>, B1Extra { type: 'letter'; letter: string; ask: string; topic: string; n: number; group: string; sample: string[] }
export type B1Task = B1Choice | B1Type | B1Build | B1Fix | B1Order | B1Letter

export interface B1PartDef {
  id: B1Part
  title: string
  about: string
  /** День недели в деревне и погода — в шапке части. */
  day: string
  weather: string
  story: string
}

export const B1_PARTS: readonly B1PartDef[] = [
  { id: 'listen', title: 'Слушаю', about: 'понимаю на слух', day: 'Понедельник', weather: 'дождь', story: 'Понедельник. Ты едешь к Нино в деревню, а она шлёт голосовые. Вечером — ужин с бабушкой и дедушкой. Текста не будет, только голос.' },
  { id: 'read', title: 'Читаю', about: 'понимаю написанное', day: 'Среда', weather: 'солнце', story: 'Среда. Письма, записки на холодильнике, старые открытки из альбома — всё по-грузински, без подсказок.' },
  { id: 'write', title: 'Пишу', about: 'пишу по-грузински', day: 'Пятница', weather: 'облачно', story: 'Пятница. Пора ответить на сообщения и написать другу письмо про неделю в деревне. Пишешь сам, грузинскими буквами.' },
  { id: 'speak', title: 'Говорю', about: 'отвечаю и рассказываю', day: 'Воскресенье', weather: 'ясно', story: 'Воскресенье, прощальный ужин. Нино расспрашивает про неделю, а потом просит пересказать смешную историю по картинкам.' },
]

/** Виды заданий по частям и сколько каждого в одной попытке (план, раздел 14.4): в каждой части 15, всего 60. */
export const B1_PLAN: readonly { part: B1Part; kinds: readonly (readonly [B1Kind, number])[] }[] = [
  { part: 'listen', kinds: [['l-voice', 6], ['l-talk', 4], ['l-when', 3], ['l-whom', 2]] },
  { part: 'read', kinds: [['r-text', 6], ['r-order', 2], ['r-gap', 5], ['r-sign', 2]] },
  { part: 'write', kinds: [['w-shift', 4], ['w-dict', 3], ['w-fix', 4], ['w-letter', 4]] },
  { part: 'speak', kinds: [['s-answer', 6], ['s-say', 3], ['s-react', 2], ['s-retell', 4]] },
]

export const B1_KIND_TITLES: Readonly<Record<B1Kind, string>> = {
  'l-voice': 'Голосовое', 'l-talk': 'Разговор', 'l-when': 'Когда это было', 'l-whom': 'Кому',
  'r-text': 'Письмо', 'r-order': 'По порядку', 'r-gap': 'Пропуск', 'r-sign': 'Записка',
  'w-shift': 'Измени слово', 'w-dict': 'Диктант', 'w-fix': 'Найди ошибку', 'w-letter': 'Письмо другу',
  's-answer': 'Ответь Нино', 's-say': 'Скажи сам', 's-react': 'Что ответишь', 's-retell': 'Расскажи по картинкам',
}

/** Зеркало серверных правил — для тестов и на случай, когда ответа сервера ещё нет. Главные — на сервере. */
export const B1_RULES = { partTasks: 15, minPerPart: 11, minTotal: 48, tasks: 60 } as const
/** Секунд на ответ в «Говорю» (план: дольше, чем в A2 — фразы длиннее). */
export const SPEAK_SECONDS = 60
/** Сколько раз можно включить запись в «Слушаю». */
export const LISTEN_PLAYS = 2

// ───────────────────────── Материал ─────────────────────────

const strip = (w: string) => w.replace(/[.,!?—«»:]/g, '')
export const tokens = (ka: string): string[] => ka.split(/\s+/).map(strip).filter(Boolean)
export const plain = (ka: string) => tokens(ka).join(' ')
function hash(s: string): number {
  let h = 0x811c9dc5
  for (const ch of s) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) }
  return h >>> 0
}

export interface Entry { ka: string; ru: string; mod: string; audio?: string }
/** Строки модулей с переводом и записью: слова, фразы, вопросы финала (без ответов), реплики историй. */
function buildIndex(): Map<string, Entry> {
  const index = new Map<string, Entry>()
  const put = (e: Entry) => {
    const k = plain(e.ka), had = index.get(k)
    if (!had) index.set(k, e)
    else if (!had.audio && e.audio) had.audio = e.audio
  }
  for (const id of B1_MODULE_IDS) {
    const m: ModuleData = B1_DATA[id]
    const clip = new Map(Object.entries(m.AUDIO).map(([key, text]) => [plain(text), `/audio/${m.id}/${key}.m4a`]))
    for (const e of [...Object.values(m.WORDS), ...Object.values(m.PHRASES)]) put({ ka: e.ka, ru: e.ru, mod: m.id, audio: e.a ? clipUrl(e.a, m.id) : clip.get(plain(e.ka)) })
    for (const q of m.QUESTIONS) put({ ka: q.ka, ru: q.ru, mod: m.id, audio: q.audio ? clipUrl(q.audio, m.id) : clip.get(plain(q.ka)) })
    for (const s of B1_STORIES[id] ?? []) for (const l of s.lines) put({ ka: l.ka, ru: l.ru, mod: m.id })
  }
  for (const s of OWN_STORIES) for (const l of s.lines) put({ ka: l.ka, ru: l.ru, mod: '' })
  return index
}
const INDEX = buildIndex()
const entry = (ka: string) => INDEX.get(plain(ka))
/** Перевод строки материала (или пусто). */
export const ruOf = (ka: string) => entry(ka)?.ru ?? ''

/** Запись фразы: из папки модуля, если она там есть, иначе своя запись экзамена (public/audio/exam-b1/). */
export const examClipId = (ka: string) => `c${hash(plain(ka)).toString(16).padStart(8, '0')}`
export const clipOf = (ka: string) => entry(ka)?.audio ?? `/audio/exam-b1/${examClipId(ka)}.m4a`
const needClip = new Set<string>()
/** Своя запись экзамена; reply — это ответ, его читает Бомбора (вопросы и фразы — Нино). */
const replies = new Set<string>()
const voiced = (ka: string, reply = false) => { if (!entry(ka)?.audio) { needClip.add(ka); if (reply) replies.add(plain(ka)) } return clipOf(ka) }

/** Модуль готов (влит) — или строка вообще не модульная. */
const ready = (mod: string) => !B1_MODULE_IDS.includes(mod as never) || moduleReady(mod)
/** Модули, из которых экзамен уже берёт задания. */
export const B1_READY = READY_MODULES

// ───────────────────────── Ловушки и плитки ─────────────────────────

const GROUPS = TRAP_GROUPS.map((g) => g.filter(has)).filter((g) => g.length >= 2)
/** Слова, которые ученик путает с этим: другая форма того же глагола, «мне / ему», с -ს и без. Только из материала. */
export function trapsFor(word: string): string[] {
  return uniqBy(GROUPS.filter((g) => g.includes(word)).flat().filter((w) => w !== word), (w) => w)
}

/** Слова, которые стоят вплотную к следующему: частица перед глаголом, признак перед предметом. */
const GLUE = new Set(['არ', 'ძალიან', 'ცოტა', 'კარგი', 'ახალი', 'ძველი', 'თბილი', 'ცხელ', 'დიდ', 'ყოველ', 'ერთ', 'ეს', 'ის', 'კარგად', 'ჩემი', 'მე'])
/** Какие порядки слов засчитываются: куски переставляются, части через запятую — нет; вопрос и фраза с «и» — как есть. */
export function answersOf(ka: string): string[][] {
  if (ka.includes('?') || tokens(ka).includes('და') || tokens(ka).length > 4) return [tokens(ka)]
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
  const all = parts.reduce<string[][]>((acc, v) => acc.flatMap((a) => v.map((x) => [...a, ...x])), [[]])
  return uniqBy(all, (a) => a.join(' '))
}

/** Плитки: слова ответа и ловушки к ним (2–4); не хватает — слова соседних фраз того же модуля. */
function tilesOf(ka: string, rng: Rng, extra: readonly string[] = [], max = 8): string[] {
  const need = tokens(ka)
  const traps: string[] = []
  const add = (w: string) => { if (w && has(w) && !need.includes(w) && !traps.includes(w) && traps.length < Math.min(4, max - need.length)) traps.push(w) }
  extra.forEach(add)
  const rounds = need.map((w) => shuffle(trapsFor(w), rng))
  for (let i = 0; rounds.some((r) => r.length > i); i++) for (const r of rounds) if (r[i]) add(r[i])
  if (traps.length < 2) {
    const mod = entry(ka)?.mod
    const spare = shuffle([...INDEX.values()].filter((e) => e.mod === mod && tokens(e.ka).length >= 2).flatMap((e) => tokens(e.ka)), rng)
    for (const w of spare) { if (traps.length >= 2) break; add(w) }
  }
  return shuffle(uniqBy([...need, ...traps], (w) => w), rng)
}

const choiceOf = (right: Option, traps: Option[], rng: Rng) => {
  const options = shuffle([right, ...traps], rng)
  return { options, answer: options.indexOf(right) }
}
const geo = (ka: string) => ({ text: plain(ka), geo: true, tr: cyr(plain(ka)), ru: ruOf(ka) })

// ───────────────────────── 1. «Слушаю»: только голос ─────────────────────────

const storyOf = (l: ListenDef): StoryDef | undefined => (l.src === 'exam-b1' ? OWN_STORIES.find((s) => s.id === l.story) : B1_STORIES[l.src]?.find((s) => s.id === l.story))
// вопрос о модуле, который ещё не влит, не задаётся (запись при этом звучит целиком: её строки — из таблицы 17.10)
const readyQs = (l: ListenDef): ListenDef => ({ ...l, qs: l.qs.filter((q) => ready(q.mod) && !!storyOf(l)?.lines[q.line]) })
const listenable = (l: ListenDef) => ready(l.src) && !!storyOf(l) && l.qs.length >= 2
const L_VOICE = LISTEN.filter((l) => l.who === 'voice').map(readyQs).filter(listenable)
const L_TALK = LISTEN.filter((l) => l.who === 'talk').map(readyQs).filter(listenable)

function listen(kind: 'l-voice' | 'l-talk') {
  return (l: ListenDef, rng: Rng, per: number): B1Task[] => {
    const s = storyOf(l)!
    const qs = shuffle(l.qs, rng).slice(0, per).sort((a, b) => a.line - b.line)
    const voices = uniqBy(s.lines.map((x) => x.who ?? 'nino'), (w) => w)
    return qs.map((q, i): B1Choice => ({
      id: `${kind}:${l.src}:${l.story}:${q.line}`, part: 'listen', kind, type: 'choice', mod: q.mod,
      prompt: q.ask, rec: { dir: l.src, story: l.story, who: l.who, voices, voicesByLine: s.lines.map((x) => x.who ?? 'nino'), group: `${l.src}:${l.story}`, first: i === 0 },
      ...choiceOf(ruOpt(q.options[0]), q.options.slice(1).map(ruOpt), rng),
      right: { text: s.lines[q.line].ru, geo: false },
    }))
  }
}

interface When { ka: string; when: WhenKind }
const L_WHEN: readonly When[] = (Object.keys(WHEN_PHRASES) as WhenKind[]).flatMap((when) => WHEN_PHRASES[when].filter(has).map((ka) => ({ ka, when })))
const WHEN_ORDER: readonly WhenKind[] = ['then', 'once', 'now', 'if']
const whenMod = (x: When) => entry(x.ka)?.mod || (x.when === 'if' ? 'if-dream' : x.when === 'once' ? 'before-suddenly' : 'before-child')
function lWhen(x: When): B1Choice {
  const options = WHEN_ORDER.map((w) => ruOpt(WHEN_LABEL[w]))
  return {
    id: `l-when:${plain(x.ka)}`, part: 'listen', kind: 'l-when', type: 'choice', mod: whenMod(x),
    prompt: 'Послушай. Когда это?', audio: voiced(x.ka), options, answer: WHEN_ORDER.indexOf(x.when),
    pics: WHEN_ORDER.map((when) => ({ when })), right: { text: ruOf(x.ka) || x.ka, geo: false },
  }
}

const WHOMS: readonly Whom[] = ['nino', 'old', 'grand', 'cat', 'mom', 'me']
const L_WHOM = WHOM_PHRASES.filter(([ka]) => has(ka))
function lWhom([ka, who]: readonly [string, Whom], rng: Rng): B1Choice {
  const traps = shuffle(WHOMS.filter((w) => w !== who), rng).slice(0, 3)
  const order = WHOMS.filter((w) => w === who || traps.includes(w))
  const verb = /სჭირდება|მჭირდება/.test(ka) ? 'нужно' : /ვიყიდე|ვუყიდე|ვუმზადებ|მოვუმზადე|ვაჩუქე|ტორტი|დავურეკე|ვუყიდი/.test(ka) ? 'для кого это' : 'нравится'
  return {
    id: `l-whom:${plain(ka)}`, part: 'listen', kind: 'l-whom', type: 'choice', mod: entry(ka)?.mod || 'like-taste',
    prompt: verb === 'нужно' ? 'Послушай. Кому это нужно?' : verb === 'нравится' ? 'Послушай. Кому это нравится?' : 'Послушай. Для кого это?',
    audio: voiced(ka), options: order.map((w) => ruOpt(WHOM_LABEL[w])), answer: order.indexOf(who), pics: order.map((whom) => ({ whom })),
    right: { text: ruOf(ka) || ka, geo: false },
  }
}

// ───────────────────────── 2. «Читаю» ─────────────────────────

const R_TEXT = LETTERS.filter((t) => t.paras.flat().every(has))
const YN: Record<'yes' | 'no' | 'none', string> = { yes: 'да', no: 'нет', none: 'не сказано' }
function rText(t: LetterText, rng: Rng, per: number): B1Task[] {
  // «не сказано» — не больше одного в попытке на письмо: так ответы не угадываются по частоте
  const none = shuffle(t.facts.filter((f) => f[1] === 'none'), rng).slice(0, 1)
  const facts = shuffle([...none, ...shuffle(t.facts.filter((f) => f[1] !== 'none'), rng).slice(0, per - none.length)], rng)
  return facts.map(([claim, truth, mod]): B1Choice => ({
    id: `r-text:${t.id}:${claim}`, part: 'read', kind: 'r-text', type: 'choice', mod,
    prompt: claim, title: t.title, text: t.paras.map((p) => p.join(' ')), row: true,
    options: (['yes', 'no', 'none'] as const).map((k) => ruOpt(YN[k])), answer: ['yes', 'no', 'none'].indexOf(truth), right: { text: YN[truth], geo: false },
  }))
}

const R_ORDER = ORDERS.filter((o) => o.paras.flat().every(has))
function rOrder(o: OrderText, rng: Rng): B1Order {
  // показанный порядок — любой, кроме верного
  let shown = shuffle([0, 1, 2, 3], rng)
  if (shown.every((x, i) => x === i)) shown = [1, 0, 3, 2]
  return {
    id: `r-order:${o.id}`, part: 'read', kind: 'r-order', type: 'order', mod: o.mod, title: o.title,
    prompt: 'Разложи части письма по порядку: нажимай по очереди, с первой', paras: shown.map((i) => [...o.paras[i]]),
    answer: [0, 1, 2, 3].map((i) => shown.indexOf(i)), right: { text: o.ru.join(' → '), geo: false },
  }
}

const gapOk = (g: Gap) => has(g.p) && has(g.w) && g.traps.every(has) && tokens(g.p).includes(g.w) && ready(g.mod)
const R_GAP = GAPS.filter(gapOk)
function rGap(g: Gap, rng: Rng): B1Choice {
  const words = tokens(g.p), at = words.indexOf(g.w)
  const stem = [...words.slice(0, at), '___', ...words.slice(at + 1)].join(' ')
  return {
    id: `r-gap:${plain(g.p)}`, part: 'read', kind: 'r-gap', type: 'choice', mod: g.mod,
    prompt: `Какое слово пропущено? ${ruOf(g.p) ? `«${ruOf(g.p).replace(/[.!]$/, '')}»` : ''}`.trim(), stem: { text: stem, geo: true },
    ...choiceOf(geoOpt(g.w, false), g.traps.map((w) => geoOpt(w, false)), rng), right: geo(g.p),
  }
}

const R_SIGN = NOTES.filter(([ka, , mod]) => has(ka) && ready(mod))
function rSign([ka, ru, mod]: readonly [string, string, string], rng: Rng): B1Choice {
  // ловушки — смыслы записок с общим словом (их путают), потом остальные
  const words = tokens(ka)
  const near = R_SIGN.filter(([k]) => k !== ka && tokens(k).some((w) => words.includes(w) && w.length > 2))
  const rest = R_SIGN.filter(([k]) => k !== ka && !near.some(([n]) => n === k))
  const traps = uniqBy([...shuffle(near, rng), ...shuffle(rest, rng)], ([, r]) => r).filter(([, r]) => r !== ru).slice(0, 2)
  return {
    id: `r-sign:${plain(ka)}`, part: 'read', kind: 'r-sign', type: 'choice', mod,
    prompt: 'Записка на холодильнике. Что в ней?', title: 'записка', stem: { text: ka, geo: true },
    ...choiceOf(ruOpt(ru), traps.map(([, r]) => ruOpt(r)), rng), right: geo(ka),
  }
}

// ───────────────────────── 3. «Пишу» ─────────────────────────

const W_SHIFT = uniqBy(SHIFTS.filter(([a, b, , mod]) => has(a) && has(b) && ready(mod)), ([a, b]) => `${a}>${b}`)
function wShift([from, to, arrow, mod]: readonly [string, string, string, string]): B1Type {
  return {
    id: `w-shift:${from}>${to}`, part: 'write', kind: 'w-shift', type: 'type', mod,
    prompt: 'Измени слово, как просит стрелка', from: { text: from, geo: true, ru: ruOf(from) }, arrow, ru: ruOf(to), tr: '', answer: strip(to),
    right: { text: strip(to), geo: true, tr: cyr(strip(to)), ru: ruOf(to) },
  }
}

/** Диктант: слово или фраза из двух слов модуля B1 с записью модуля. */
const W_DICT: readonly Entry[] = uniqBy([...INDEX.values()].filter((e) => e.audio?.startsWith(`/audio/${e.mod}/`) && e.mod && ready(e.mod) && !e.ka.includes('?') && tokens(e.ka).length <= 2 && [...plain(e.ka)].length >= 5 && [...plain(e.ka)].length <= 18), (e) => plain(e.ka))
function wDict(e: Entry): B1Type {
  return {
    id: `w-dict:${plain(e.ka)}`, part: 'write', kind: 'w-dict', type: 'type', mod: e.mod,
    prompt: 'Послушай и напиши', audio: e.audio, ru: e.ru, tr: '', answer: plain(e.ka), right: geo(e.ka),
  }
}

const W_FIX = R_GAP
function wFix(g: Gap, rng: Rng): B1Fix {
  const words = tokens(g.p), at = words.indexOf(g.w)
  const wrong = g.traps[Math.floor(rng() * g.traps.length)]
  return {
    id: `w-fix:${plain(g.p)}`, part: 'write', kind: 'w-fix', type: 'fix', mod: g.mod,
    prompt: 'Одно слово неверное: нажми на него и исправь', ru: ruOf(g.p),
    words: words.map((w, i) => (i === at ? wrong : w)), at, answer: g.w, right: geo(g.p),
  }
}

/** Пункты чек-листа письма (план 14.3): модуль, за который пункт считается. */
export const LETTER_CHECKS: readonly { label: string; mod: string }[] = [
  { label: 'было подолгу: …დი или …და', mod: 'before-child' },
  { label: 'сделал один раз', mod: 'before-suddenly' },
  { label: 'нравится или нужно', mod: 'like-taste' },
  { label: 'если: თუ или რომ', mod: 'if-then' },
]
function wLetter(t: LetterTask, _rng: Rng, per: number): B1Letter[] {
  return LETTER_CHECKS.slice(0, per).map((c, n) => ({
    id: `w-letter:${t.id}:${n}`, part: 'write', kind: 'w-letter', type: 'letter', mod: c.mod, letter: t.id, ask: t.ask, topic: t.topic, n, group: `w-letter:${t.id}`,
    prompt: t.ask, sample: [...t.sample], right: { text: c.label, geo: false },
  }))
}

// ───────────────────────── 4. «Говорю» ─────────────────────────

function build(kind: B1Kind, key: string, ka: string, prompt: string, rng: Rng, o: { q?: string; extra?: readonly string[]; mod?: string; comic?: ComicFrame; ru?: string } = {}): B1Build {
  return {
    id: `${kind}:${key}`, part: 'speak', kind, type: 'build', mod: o.mod ?? (entry(ka)?.mod || 'like-taste'), prompt, ru: o.ru ?? ruOf(ka), seconds: SPEAK_SECONDS,
    ...(o.q ? { audio: voiced(o.q), ask: { geo: o.q, tr: cyr(o.q), ru: ruOf(o.q) }, hidden: true } : {}),
    ...(o.comic ? { comic: o.comic } : {}),
    tiles: tilesOf(ka, rng, o.extra), answers: answersOf(ka), right: geo(ka),
  }
}

interface Ans { q: string; a: string; traps: readonly string[]; mod: string }
const S_ANSWER: readonly Ans[] = uniqBy([
  ...READY_MODULES.flatMap((id) => B1_DATA[id].QUESTIONS.map((q) => ({ q: q.ka, a: q.answer.join(' '), traps: q.traps ?? [], mod: id }))),
  ...ANSWERS,
].filter((x) => has(x.q) && has(x.a) && ready(x.mod) && tokens(x.a).length >= 1 && tokens(x.a).length <= 6), (x) => `${plain(x.q)}>${plain(x.a)}`)
const sAnswer = (x: Ans, rng: Rng) => build('s-answer', `${plain(x.q)}>${plain(x.a)}`, x.a, 'Нино спрашивает. Ответь', rng, { q: x.q, extra: x.traps.filter((w) => !tokens(x.a).includes(w)), mod: x.mod })

const S_SAY = SAYS.filter(([, ka, mod]) => has(ka) && ready(mod))
const sSay = ([ru, ka, mod]: readonly [string, string, string], rng: Rng) => build('s-say', plain(ka), ka, ru, rng, { mod, ru })

const S_REACT = REACTS.filter((x) => has(x.q) && has(x.a) && ready(x.mod))
function sReact(x: (typeof REACTS)[number], rng: Rng): B1Choice {
  // к вопросу «да или нет» ловушки — ответы на «что, где», и наоборот: ни одна не подходит по смыслу
  const pool = S_REACT.filter((r) => r.yn !== x.yn && plain(r.a) !== plain(x.a))
  const traps = uniqBy(shuffle(pool, rng), (r) => plain(r.a)).slice(0, 2).map((r) => r.a)
  const { options, answer } = choiceOf(geoOpt(plain(x.a), false), traps.map((a) => geoOpt(plain(a), false)), rng)
  return {
    id: `s-react:${plain(x.q)}`, part: 'speak', kind: 's-react', type: 'choice', mod: x.mod,
    prompt: 'Нино говорит. Что ответишь?', audio: voiced(x.q), stem: { text: x.q, geo: true, ru: ruOf(x.q) }, veil: true,
    options, answer, optAudio: options.map((o) => voiced(S_REACT.find((r) => plain(r.a) === o.text)?.a ?? o.text, true)), right: geo(x.a),
  }
}

const comicStory = (c: Comic) => B1_STORIES[c.src]?.find((s) => s.id === c.story)
const S_RETELL = COMICS.filter((c) => ready(c.src) && !!comicStory(c) && c.frames.every((f) => has(f.ka) && !!comicStory(c)!.frames[f.at]))
function sRetell(c: Comic, rng: Rng, per: number): B1Build[] {
  const others = c.frames.flatMap((f) => tokens(f.ka))
  return c.frames.slice(0, per).map((f, n) => build('s-retell', `${c.id}:${n}`, f.ka, n === 0 ? 'Расскажи историю Бомборы: одна фраза на картинку' : 'Что дальше? Фраза к этой картинке', rng, {
    mod: c.mod, ru: f.ru, extra: shuffle(others.filter((w) => !tokens(f.ka).includes(w)), rng).slice(0, 1),
    comic: { src: c.src, story: c.story, at: f.at, long: f.long, n, of: c.frames.length, group: `s-retell:${c.id}` },
  }))
}
/** Кадр истории модуля — экрану для комикса. */
export function comicFrame(c: ComicFrame): { frame: StoryFrame; css?: string; all: StoryFrame[]; ats: number[] } | null {
  const s = B1_STORIES[c.src]?.find((x) => x.id === c.story)
  const def = COMICS.find((x) => x.src === c.src && x.story === c.story)
  if (!s || !def) return null
  return { frame: s.frames[c.at], css: s.css, all: def.frames.map((f) => s.frames[f.at]), ats: def.frames.map((f) => f.at) }
}

// ───────────────────────── Сборка попытки ─────────────────────────

interface Kind<T> { pool: readonly T[]; per?: number; use?: (x: T) => string; make: (x: T, rng: Rng, per: number) => B1Task[] }
const one = <T,>(pool: readonly T[], make: (x: T, rng: Rng) => B1Task, use?: (x: T) => string): Kind<T> => ({ pool, use, make: (x, rng) => [make(x, rng)] })

const KINDS: { [K in B1Kind]: Kind<any> } = {
  'l-voice': { pool: L_VOICE, per: 2, make: listen('l-voice') },
  'l-talk': { pool: L_TALK, per: 2, make: listen('l-talk') },
  'l-when': one(L_WHEN, lWhen, (x) => plain(x.ka)),
  'l-whom': one(L_WHOM, lWhom, ([ka]) => plain(ka)),
  'r-text': { pool: R_TEXT, per: 3, make: rText },
  'r-order': one(R_ORDER, rOrder),
  'r-gap': one(R_GAP, rGap, (g) => plain(g.p)),
  'r-sign': one(R_SIGN, rSign, ([ka]) => plain(ka)),
  'w-shift': one(W_SHIFT, wShift, ([, to]) => to),
  'w-dict': one(W_DICT, wDict, (e) => plain(e.ka)),
  'w-fix': one(W_FIX, wFix, (g) => plain(g.p)),
  'w-letter': { pool: LETTER_TASKS, per: 4, make: wLetter },
  's-answer': one(S_ANSWER, sAnswer, (x) => plain(x.a)),
  's-say': one(S_SAY, sSay, ([, ka]) => plain(ka)),
  's-react': one(S_REACT, sReact, (x) => plain(x.q)),
  's-retell': { pool: S_RETELL, per: 4, make: sRetell },
}

/** Сколько разных элементов в запасе каждого вида — для теста и отчёта. */
export const B1_POOL_SIZES: Readonly<Record<B1Kind, number>> = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v.pool.length])) as Record<B1Kind, number>

/** Все задания вида (по элементу запаса) — для проверки запаса. */
export function allB1TasksOf(kind: B1Kind, seed: number): B1Task[] {
  const k = KINDS[kind]
  return k.pool.flatMap((x: unknown, i: number) => k.make(x, seeded(hash(`${seed}:${kind}:${i}`)), k.per ?? 1))
}

function pick<T>(kind: B1Kind, k: Kind<T>, items: number, seed: number, round: number, used: Set<string>): T[] {
  const order = shuffle(k.pool, seeded(hash(`${seed}:${kind}`)))
  const out: T[] = []
  const start = (round * items) % Math.max(1, order.length)
  for (let i = 0; i < order.length && out.length < items; i++) {
    const x = order[(start + i) % order.length]
    const key = k.use?.(x)
    if (key && used.has(key)) continue
    if (key) used.add(key)
    out.push(x)
  }
  for (let i = 0; out.length < items && order.length; i++) out.push(order[(start + i) % order.length])
  return out
}

/** Одна часть попытки: 15 заданий. seed — сид человека, round — номер его попытки (оба присылает сервер). */
export function buildB1Part(part: B1Part, seed: number, round: number): B1Task[] {
  const plan = B1_PLAN.find((p) => p.part === part)!
  const used = new Set<string>()
  return plan.kinds.flatMap(([kind, count]) => {
    const k = KINDS[kind], per = k.per ?? 1
    return pick(kind, k, Math.ceil(count / per), seed, round, used)
      .flatMap((x) => k.make(x, seeded(hash(`${seed}:${round}:${kind}:${k.pool.indexOf(x)}`)), per)).slice(0, count)
  })
}
export const buildB1Exam = (seed: number, round: number): B1Task[] => B1_PARTS.flatMap((p) => buildB1Part(p.id, seed, round))

// ───────────────────────── Проверка ответа ─────────────────────────

const normText = (s: string) => s.trim().replace(/[.,!?—«»:]/g, ' ').replace(/\s+/g, ' ').trim()
/** Верно ли. Плитки можно не собирать, а набрать («Наберу сам»): тогда сверяется текст. Абзацы — порядок номеров. */
export function isRight(task: B1Task, answer: Answer): boolean {
  if (task.type === 'order') return Array.isArray(answer) && answer.length === task.answer.length && task.answer.every((x, i) => x === answer[i])
  if (task.type === 'letter') return false
  if (task.type === 'build' && typeof answer === 'string') return task.answers.some((a) => a.join(' ') === normText(answer))
  if (task.type === 'type' && typeof answer === 'string') return normText(answer) === task.answer
  if (task.type === 'fix' && answer && typeof answer === 'object' && !Array.isArray(answer)) return answer.at === task.at && normText(answer.text) === task.answer
  return coreIsRight(task as AnyTask, answer)
}

// ───────────────────────── Письмо другу: проверка правилами ─────────────────────────

/** Формы «сделал один раз»: слова модулей с пометкой when: 'once' и список ниже (только те, что есть в материале). */
const ONCE_FORMS = new Set(B1_MODULE_IDS.flatMap((id) => Object.values(B1_DATA[id].WORDS).filter((w) => w.when === 'once').map((w) => plain(w.ka))).filter((w) => !w.includes(' ')))
for (const w of ['ჩამოვედი', 'ვნახე', 'დავლიე', 'ვიყიდე', 'ვუყიდე', 'შევჭამე', 'მოვედი', 'წავედი', 'ავედი', 'ჩავედი', 'გავედი', 'შევედი', 'დავბრუნდი', 'დავკარგე', 'ვიპოვე', 'დაიწყო', 'მოამზადა', 'მომეწონა', 'დავიღალე', 'დავინახე', 'დავისვენე', 'დავიძინე', 'გავიღვიძე', 'ვითამაშე', 'დარეკა', 'შეჭამა', 'ვაჩუქე', 'მოვუმზადე', 'დავურეკე', 'გადავედი', 'ვიცხოვრე', 'მაჩვენა', 'გაიცინა', 'ჩამოვარდა', 'შემოვიდა']) if (has(w)) ONCE_FORMS.add(w)
const LIKE_FORMS = new Set(['მომწონს', 'მოგწონს', 'მოსწონს', 'მომეწონა', 'მოგეწონა', 'მჭირდება', 'გჭირდება', 'სჭირდება', 'მიყვარს', 'გიყვარს', 'უყვარს', 'მიყვარდა', 'უყვარდა', 'მინდა'].filter(has))
const NOW_FORMS = new Set(['ვცხოვრობ', 'ვთამაშობ', 'მიყვარს', 'მყავს', 'მაქვს', 'დავდივარ', 'ვიღვიძებ', 'ვკითხულობ', 'ვმუშაობ'].filter(has))
const THEN_WORDS = new Set(['ბავშვობაში', 'ადრე', 'მაშინ'])
const THIRD = /^(ნინოს|ბებიას|ბაბუას|კატას|დედას|მამას|ძაღლს)$/
const FIRST_LIKE: Record<string, string> = { მომწონს: 'მოსწონს', მჭირდება: 'სჭირდება', მიყვარს: 'უყვარს' }

/** Слово письма: найдено правилом (ok и номер пункта), ошибка (bad + подсказка) или правила его не знают (unknown). */
export interface LetterWord { w: string; state: 'ok' | 'bad' | 'plain' | 'unknown'; hint?: string; check?: number }
export interface LetterResult { sentences: LetterWord[][]; checks: boolean[]; marks: boolean[] }

// «тогда, подолгу» — хвост დი / და; …ედი — это «пришёл, вошёл» (один раз), не «тогда»
const thenForm = (w: string) => w.length > 3 && /(დი|და|დით|დნენ)$/.test(w) && !/ედი$/.test(w) && !THEN_WORDS.has(w)
/** Проверить письмо: пункты чек-листа, подсветка слов. Меньше четырёх предложений — не больше двух пунктов. */
export function checkLetter(sentences: readonly string[]): LetterResult {
  const checks = [false, false, false, false]
  const out = sentences.map((s) => {
    const ws = tokens(s)
    const thenCtx = ws.some((w) => THEN_WORDS.has(w))
    return ws.map((w, i): LetterWord => {
      if (thenCtx && NOW_FORMS.has(w)) return { w, state: 'bad', hint: 'тут «тогда, подолгу»: форма на …დი или …და' }
      if (FIRST_LIKE[w] && i > 0 && THIRD.test(ws[i - 1] ?? '') ) return { w, state: 'bad', hint: `ему, ей: ${FIRST_LIKE[w]}` }
      if (FIRST_LIKE[w] && ws.some((x) => THIRD.test(x))) return { w, state: 'bad', hint: `ему, ей: ${FIRST_LIKE[w]}` }
      if (ONCE_FORMS.has(w)) { checks[1] = true; return { w, state: 'ok', check: 1 } }
      if (thenForm(w)) { checks[0] = true; return { w, state: 'ok', check: 0 } }
      if (LIKE_FORMS.has(w)) { checks[2] = true; return { w, state: 'ok', check: 2 } }
      if (w === 'თუ' || w === 'რომ') { checks[3] = true; return { w, state: 'ok', check: 3 } }
      return { w, state: has(w) ? 'plain' : 'unknown' }
    })
  })
  const full = sentences.filter((s) => tokens(s).length >= 2).length >= 4
  let left = full ? 4 : 2
  const marks = checks.map((c) => (c && left > 0 ? (left--, true) : false))
  return { sentences: out, checks, marks }
}

// ───────────────────────── Счёт ─────────────────────────

export type B1PartScore = PartScoreOf<B1Part>
export function partOver(marks: readonly boolean[], partTasks: number = B1_RULES.partTasks, minPerPart: number = B1_RULES.minPerPart): boolean {
  return marks.length >= partTasks || marks.filter((m) => !m).length > partTasks - minPerPart
}
/** Модули, которые стоит повторить: где ошибок больше — те первыми. */
export function modulesToReview(tasks: readonly B1Task[], marks: readonly (boolean | undefined)[]): string[] {
  const missed = new Map<string, number>()
  tasks.forEach((t, i) => { if (marks[i] === false && t.mod) missed.set(t.mod, (missed.get(t.mod) ?? 0) + 1) })
  return [...missed.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}
export function scoreByModule(tasks: readonly B1Task[], marks: readonly (boolean | undefined)[]): Map<string, [number, number]> {
  const out = new Map<string, [number, number]>()
  tasks.forEach((t, i) => {
    if (marks[i] === undefined || !t.mod) return
    const s = out.get(t.mod) ?? [0, 0]
    out.set(t.mod, [s[0] + (marks[i] ? 1 : 0), s[1] + 1])
  })
  return out
}

// ───────────────────────── Озвучка ─────────────────────────

/** Фразы, которые звучат в экзамене и у которых нет записи модуля: их озвучивает сам экзамен (b1.audio.ts). */
export function ownClips(): { audio: Record<string, string>; voices: Record<string, string> } {
  for (const kind of Object.keys(KINDS) as B1Kind[]) for (const seed of [1, 2, 3]) allB1TasksOf(kind, seed)
  // озвучивается фраза со знаками (вопрос звучит вопросом), имя записи — по фразе без знаков
  const orig = new Map([...needClip].map((ka) => [plain(ka), ka]))
  const all = [...orig.keys()].sort()
  return {
    audio: Object.fromEntries(all.map((ka) => [examClipId(ka), orig.get(ka)!])),
    voices: Object.fromEntries(all.filter((ka) => replies.has(ka)).map((ka) => [examClipId(ka), 'bombora'])),
  }
}

/** Всё грузинское, что экзамен показывает или озвучивает, — для сверки с материалом в тесте. */
export function shownStrings(tasks: readonly B1Task[]): string[] {
  const out: string[] = []
  for (const t of tasks) {
    if (t.type === 'choice') { t.options.filter((o) => o.geo).forEach((o) => out.push(o.text)); if (t.stem?.geo) out.push(t.stem.text.replace('___', '').trim()); t.text?.forEach((x) => out.push(x)) }
    if (t.type === 'type') { out.push(t.answer); if (t.from) out.push(t.from.text) }
    if (t.type === 'fix') out.push(...t.words, t.answer)
    if (t.type === 'build') { out.push(...t.tiles); if (t.ask) out.push(t.ask.geo) }
    if (t.type === 'order') out.push(...t.paras.flat())
  }
  return out
}
