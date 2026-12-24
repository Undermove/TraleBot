// Материал модулей B2 для экзамена «Рубеж B2»: данные девяти модулей и таблица проверенных строк (b2.material.json).
import type { ModuleData } from '../lessonkit/data'
import { SAY_TURNS_OUT_DATA } from '../b2/say-turns-out/data'
import { SAY_NEVER_DATA } from '../b2/say-never/data'
import { SAY_TOLD_DATA } from '../b2/say-told/data'
import { REAL_WHICH_DATA } from '../b2/real-which/data'
import { REAL_SIGNS_DATA } from '../b2/real-signs/data'
import { REAL_NEWS_DATA } from '../b2/real-news/data'
import { MIND_AGREE_DATA } from '../b2/mind-agree/data'
import { MIND_SHOULD_DATA } from '../b2/mind-should/data'
import { MIND_DEBATE_DATA } from '../b2/mind-debate/data'
import MATERIAL from './b2.material.json'

export const B2_DATA: Readonly<Record<string, ModuleData>> = {
  'say-turns-out': SAY_TURNS_OUT_DATA, 'say-never': SAY_NEVER_DATA, 'say-told': SAY_TOLD_DATA,
  'real-which': REAL_WHICH_DATA, 'real-signs': REAL_SIGNS_DATA, 'real-news': REAL_NEWS_DATA,
  'mind-agree': MIND_AGREE_DATA, 'mind-should': MIND_SHOULD_DATA, 'mind-debate': MIND_DEBATE_DATA,
}
export const B2_MODULE_CODES = Object.keys(B2_DATA)
/** Строки с вердиктом OK из таблиц плана B2. */
export const MATERIAL_ROWS: readonly { ka: string; ru: string; mod: string; src: string }[] = MATERIAL.rows

/** Сравнение без знаков препинания и лишних пробелов. */
export const norm = (s: string) => s.replace(/[.,!?«»—:;…]/g, ' ').replace(/\s+/g, ' ').trim()

const lines = new Set<string>(), words = new Set<string>()
for (const r of MATERIAL_ROWS) {
  lines.add(norm(r.ka))
  for (const part of r.ka.split(/[,.!?—]/)) lines.add(norm(part))
  for (const w of norm(r.ka).split(' ')) words.add(w)
}
/** Строка есть в материале целиком или как его часть между знаками; одно слово — как слово любой строки. */
export function has(s: string): boolean {
  const n = norm(s)
  return !!n && (n.includes(' ') ? lines.has(n) : words.has(n))
}
/** Перевод строки таблицы. */
export const ruOf = (ka: string): string => MATERIAL_ROWS.find((r) => norm(r.ka) === norm(ka))?.ru ?? ''
