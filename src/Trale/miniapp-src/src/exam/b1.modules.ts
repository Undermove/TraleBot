// Материал модулей B1 для экзамена «Рубеж B1»: данные (слова, фразы, вопросы финала), истории и таблица 17.10.
// Модули «Если бы я…» и «Потому что и чтобы» в main могут быть ещё пустыми заглушками — тогда их строк просто нет в индексе,
// и задания с ними не попадают в запас. Когда модуль вольётся, его строки появятся здесь сами.
import type { ModuleData, StoryDef } from '../lessonkit/data'
import { BEFORE_CHILD_DATA } from '../b1/before-child/data'
import { BEFORE_SUDDENLY_DATA } from '../b1/before-suddenly/data'
import { BEFORE_ROAD_DATA } from '../b1/before-road/data'
import { LIKE_TASTE_DATA } from '../b1/like-taste/data'
import { LIKE_FEEL_DATA } from '../b1/like-feel/data'
import { LIKE_GIFT_DATA } from '../b1/like-gift/data'
import { IF_THEN_DATA } from '../b1/if-then/data'
import { IF_DREAM_DATA } from '../b1/if-dream/data'
import { IF_WHY_DATA } from '../b1/if-why/data'
import { B1_STORIES } from '../b1/stories'
import MATERIAL from './b1.material.json'
import { B1_MODULE_IDS } from './b1.content'

export const B1_DATA: Readonly<Record<string, ModuleData>> = {
  'before-child': BEFORE_CHILD_DATA, 'before-suddenly': BEFORE_SUDDENLY_DATA, 'before-road': BEFORE_ROAD_DATA,
  'like-taste': LIKE_TASTE_DATA, 'like-feel': LIKE_FEEL_DATA, 'like-gift': LIKE_GIFT_DATA,
  'if-then': IF_THEN_DATA, 'if-dream': IF_DREAM_DATA, 'if-why': IF_WHY_DATA,
}
export { B1_STORIES }

/** Строки таблицы 17.10 (экзамен), с поправками «Проверки 20.12». */
export const EXAM_ROWS: readonly { ka: string; ru: string }[] = MATERIAL.rows

/** Сравнение без знаков препинания и лишних пробелов. */
export const norm = (s: string) => s.replace(/[.,!?«»—:;…]/g, ' ').replace(/\s+/g, ' ').trim()

/** Модуль B1 уже в main с материалом (не заглушка). */
export const moduleReady = (id: string) => {
  const d = B1_DATA[id]
  return !!d && Object.keys(d.WORDS).length + Object.keys(d.PHRASES).length > 0 && (B1_STORIES[id]?.length ?? 0) > 0
}
export const READY_MODULES = B1_MODULE_IDS.filter(moduleReady)

let index: { lines: Set<string>; words: Set<string> } | null = null
/** Все строки материала: целиком, по частям через запятую и по словам. */
function idx() {
  if (index) return index
  const lines = new Set<string>(), words = new Set<string>()
  const add = (s: string) => {
    if (!s) return
    const n = norm(s)
    lines.add(n)
    for (const part of s.split(/[,—]/)) lines.add(norm(part))
    for (const w of n.split(' ')) words.add(w)
  }
  for (const r of EXAM_ROWS) add(r.ka)
  for (const id of B1_MODULE_IDS) {
    const d = B1_DATA[id]
    for (const w of Object.values(d.WORDS)) add(w.ka)
    for (const p of Object.values(d.PHRASES)) add(p.ka)
    for (const q of d.QUESTIONS) { add(q.ka); add(q.answer.join(' ')) }
    for (const s of B1_STORIES[id] ?? []) for (const l of s.lines) add(l.ka)
  }
  index = { lines, words }
  return index
}
/** Строка есть в материале целиком (или как часть строки между запятыми); одно слово — как слово любой строки. */
export function has(s: string): boolean {
  const n = norm(s)
  if (!n) return false
  const { lines, words } = idx()
  return n.includes(' ') ? lines.has(n) : words.has(n) || lines.has(n)
}
