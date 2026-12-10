import { cyr } from '../verbs/types'

// Общее для экзаменов-рубежей (A1 — exam/a1.ts, A2 — exam/a2.ts): виды заданий, расклад по сиду, проверка ответа,
// счёт по частям. Чистая логика без экрана и без слов — слова и планы живут в файлах уровней.

/** Вариант ответа. tr — кириллическая транскрипция под грузинским (там, где её показывают и модули). */
export interface Option { text: string; geo: boolean; tr?: string }

/** Грузинский текст с транскрипцией и переводом — для показа верного ответа, вопроса, реплики. */
export interface Shown { text: string; geo: boolean; tr?: string; ru?: string }

export interface TaskBase<P extends string = string, K extends string = string> {
  /** Стабильный ключ задания в пуле: вид + то, о чём оно. */
  id: string
  part: P
  kind: K
  /** Что сделать — по-русски. */
  prompt: string
  /** Запись, которая звучит в задании. */
  audio?: string
  /** Несколько записей подряд (разговор): играют по очереди с паузой. */
  audios?: string[]
  /** Верный ответ словами — показывается после ошибки. */
  right: Shown
  /** Модуль, материал которого проверяет задание (A2): по нему собираются «что повторить» и «что я умею». */
  mod?: string
}

/** Выбрать один вариант. */
export interface ChoiceTask<P extends string = string, K extends string = string> extends TaskBase<P, K> {
  type: 'choice'
  /** Крупно над вариантами: слово, число или фраза с пропуском. */
  stem?: Shown
  /** Текст из нескольких предложений над заданием (часть «Читаю»): строки по порядку. */
  text?: string[]
  /** Варианты в одну строку (да / нет / не сказано). */
  row?: boolean
  /** Текст реплики (stem) скрыт, пока человек сам его не откроет: в «Говорю» реплику сначала слышат. */
  veil?: boolean
  /** Заголовок над текстом (что это: записка, открытка). */
  title?: string
  options: Option[]
  answer: number
}
/** Набрать слово на грузинской клавиатуре. */
export interface TypeTask<P extends string = string, K extends string = string> extends TaskBase<P, K> {
  type: 'type'
  ru: string
  /** Транскрипция-подсказка (A1). В A2 её нет: набор — это и есть проверка письма. */
  tr: string
  answer: string
  /** A2: что стоит над полем набора — исходная форма со стрелкой, сообщение Нино, готовые слова ответа. */
  from?: Shown
  arrow?: string
  ask?: Shown
  /** Слова ответа до и после пропуска. */
  before?: string[]
  after?: string[]
}
/** Набрать число цифрами. */
export interface DigitsTask<P extends string = string, K extends string = string> extends TaskBase<P, K> {
  type: 'digits'
  answer: string
  /** Что стоит после числа: «₾» (по умолчанию) или «:00». */
  unit?: string
}
/** Собрать фразу из плиток; среди плиток есть лишние. */
export interface BuildTask<P extends string = string, K extends string = string> extends TaskBase<P, K> {
  type: 'build'
  /** Что сказать (русский смысл). */
  ru?: string
  /** Вопрос собеседника по-грузински. */
  ask?: { geo: string; tr: string; ru: string }
  /** A2, «Говорю»: текст вопроса скрыт, пока человек сам его не откроет. */
  hidden?: boolean
  /** Секунд на ответ (A2, «Говорю»); время вышло — ошибка. */
  seconds?: number
  tiles: string[]
  /** Все ответы, которые засчитываются (порядок слов в грузинском свободный, формы — нет). */
  answers: string[][]
}
/** Соотнести подписи с вариантами: вариантов больше, чем подписей. Ответ — номер варианта для каждой подписи. */
export interface MatchTask<P extends string = string, K extends string = string> extends TaskBase<P, K> {
  type: 'match'
  left: string[]
  options: string[]
  answer: number[]
}
/** Найти во фразе неверное слово и набрать правильное. Ответ — { at, text }. */
export interface FixTask<P extends string = string, K extends string = string> extends TaskBase<P, K> {
  type: 'fix'
  ru: string
  words: string[]
  at: number
  answer: string
}
export type AnyTask<P extends string = string, K extends string = string> =
  | ChoiceTask<P, K> | TypeTask<P, K> | DigitsTask<P, K> | BuildTask<P, K> | MatchTask<P, K> | FixTask<P, K>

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

export function shuffle<T>(a: readonly T[], rng: Rng): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
export const take = <T,>(a: readonly T[], n: number, rng: Rng): T[] => shuffle(a, rng).slice(0, n)
export const uniqBy = <T,>(a: readonly T[], key: (x: T) => string): T[] => { const seen = new Set<string>(); return a.filter((x) => !seen.has(key(x)) && !!seen.add(key(x))) }
export const letters = (s: string) => [...s].length
export const geoOpt = (text: string, tr = true): Option => ({ text, geo: true, tr: tr ? cyr(text) : undefined })
export const ruOpt = (text: string): Option => ({ text, geo: false })

/** Варианты: верный и ловушки вперемешку; answer — где оказался верный. */
export function choice(right: Option, traps: Option[], rng: Rng): { options: Option[]; answer: number } {
  const options = shuffle([right, ...traps], rng)
  return { options, answer: options.indexOf(right) }
}

/** Все перестановки: порядок слов в грузинской фразе свободный, поэтому засчитывается любой. */
export function permutations<T>(a: readonly T[]): T[][] {
  if (a.length <= 1) return [[...a]]
  return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((rest) => [x, ...rest]))
}

/** Каждый вариант из первого списка с каждым из второго, и так далее; пустая строка — «слова нет». */
export const combos = (...slots: string[][]): string[][] =>
  slots.reduce<string[][]>((acc, slot) => acc.flatMap((a) => slot.map((w) => (w ? [...a, w] : a))), [[]])

const norm = (s: string) => s.trim().replace(/\s+/g, ' ')

export type Answer = number | string | string[] | number[] | { at: number; text: string } | null

/** Верно ли: для выбора — номер варианта, для набора — текст, для плиток — слова по порядку. */
export function isRight(task: AnyTask, answer: Answer): boolean {
  if (task.type === 'choice') return answer === task.answer
  if (task.type === 'type') return typeof answer === 'string' && norm(answer) === task.answer
  if (task.type === 'digits') return typeof answer === 'string' && String(parseInt(answer, 10)) === task.answer
  if (task.type === 'match') return Array.isArray(answer) && answer.length === task.answer.length && task.answer.every((x, i) => x === answer[i])
  if (task.type === 'fix') return !!answer && typeof answer === 'object' && !Array.isArray(answer) && answer.at === task.at && norm(answer.text) === task.answer
  return Array.isArray(answer) && task.answers.some((a) => a.length === answer.length && a.every((w, i) => w === answer[i]))
}

export interface PartScoreOf<P extends string = string> { id: P; correct: number; total: number }

/** Счёт по частям: results[i] — как ответили на i-е задание (undefined — до него не дошли). */
export function scoreParts<P extends string>(parts: readonly P[], tasks: readonly { part: P }[], results: readonly (boolean | undefined)[]): PartScoreOf<P>[] {
  return parts.map((id) => {
    const mine = tasks.map((t, i) => [t, results[i]] as const).filter(([t, r]) => t.part === id && r !== undefined)
    return { id, correct: mine.filter(([, r]) => r).length, total: mine.length }
  })
}
