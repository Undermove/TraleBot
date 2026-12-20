// Модуль «И тут вдруг» (before-suddenly) — раздел 6 плана B1. Грузится лениво, когда ученик открывает урок.
// Памятка строителю — lessonkit/README.md (раздел «B1»); рабочий образец урока — lessonkit/demo/engine.ts.
import { createKit } from '../../lessonkit'
import type { LessonFactory } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import { STORIES, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
// свои механики на своём наборе: const albumLevel = MECHANICS.albumLevel(kit)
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
