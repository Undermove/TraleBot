// Модуль «Спор до конца» (mind-debate) — B2.3, концепция B2 (_plans/b2/00-concept.md). Грузится лениво, когда ученик открывает урок.
// Памятка строителю — b2/README.md и lessonkit/README.md (разделы «B1» и «B2»); рабочий образец урока — lessonkit/demo/engine.ts.
import { createKit } from '../../lessonkit'
import type { LessonFactory } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import { STORIES, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
// свои механики на своём наборе: const reasonTowerLevel = MECHANICS.reasonTowerLevel(kit)
void MECHANICS
// истории: S.storyListen(STORIES[0], 1, STORY_QS[STORIES[0].id][1]); «Пишу сам»: S.writeLevel({ topic, ask, pics, min, need, rules })
void STORIES; void STORY_QS

/* ───────── СТРОИТЕЛЮ: уроки модуля — сюда, по порядку (15 штук, три части по 5) ─────────
   Урок — функция: ctx => ({ act, title, sub, levels, end }). Первый шаг каждого урока — разминка (review: true).
   Урок 15 — финал: ctx => kit.talkGame({ … again: ctx.again, bank: ctx.bank, final: true }) — ничего не возвращает. */
const PLAN: LessonFactory[] = []
/** Сколько слов и фраз добавляет каждый урок в копилку (по числу уроков). */
const ADDS: number[] = []

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
