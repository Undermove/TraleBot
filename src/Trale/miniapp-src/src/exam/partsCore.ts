// Правила рубежей из четырёх частей (B1, B2) — без экрана. Главные — на сервере: Application/Exams/CourseExamRules.cs.

/** Зеркало серверных правил — для тестов и на случай, когда ответа сервера ещё нет. */
export const PARTS_RULES = { partTasks: 15, minPerPart: 11, minTotal: 48, tasks: 60 } as const
/** Сколько раз можно включить запись в «Слушаю». */
export const LISTEN_PLAYS = 2

export const strip = (w: string) => w.replace(/[.,!?—«»:]/g, '')
export const tokens = (ka: string): string[] => ka.split(/\s+/).map(strip).filter(Boolean)
export const plain = (ka: string) => tokens(ka).join(' ')
/** Набранный текст без знаков и лишних пробелов. */
export const normText = (s: string) => s.trim().replace(/[.,!?—«»:]/g, ' ').replace(/\s+/g, ' ').trim()
export function hash(s: string): number {
  let h = 0x811c9dc5
  for (const ch of s) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) }
  return h >>> 0
}
/** Имя записи фразы в папке экзамена. */
export const examClipId = (ka: string) => `c${hash(plain(ka)).toString(16).padStart(8, '0')}`

/** Слово письма: найдено правилом (ok и номер пункта), ошибка (bad + подсказка) или правила его не знают (unknown). */
export interface LetterWord { w: string; state: 'ok' | 'bad' | 'plain' | 'unknown'; hint?: string; check?: number }
export interface LetterResult { sentences: LetterWord[][]; checks: boolean[]; marks: boolean[] }

export function partOver(marks: readonly boolean[], partTasks: number = PARTS_RULES.partTasks, minPerPart: number = PARTS_RULES.minPerPart): boolean {
  return marks.length >= partTasks || marks.filter((m) => !m).length > partTasks - minPerPart
}
/** Модули, которые стоит повторить: где ошибок больше — те первыми. */
export function modulesToReview(tasks: readonly { mod?: string }[], marks: readonly (boolean | undefined)[]): string[] {
  const missed = new Map<string, number>()
  tasks.forEach((t, i) => { if (marks[i] === false && t.mod) missed.set(t.mod, (missed.get(t.mod) ?? 0) + 1) })
  return [...missed.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}
export function scoreByModule(tasks: readonly { mod?: string }[], marks: readonly (boolean | undefined)[]): Map<string, [number, number]> {
  const out = new Map<string, [number, number]>()
  tasks.forEach((t, i) => {
    if (marks[i] === undefined || !t.mod) return
    const s = out.get(t.mod) ?? [0, 0]
    out.set(t.mod, [s[0] + (marks[i] ? 1 : 0), s[1] + 1])
  })
  return out
}
