// «Истории на слух» модуля «Оказывается…» (концепция B2, B2.1; устройство — план B1, раздел 4.3): только данные. Их играет storyListen,
// читает экзамен «Рубеж B2» (b2/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs say-turns-out --story all
// Реплика без номера Tatoeba (tat) собрана из проверенного материала — пометь комментарием, из чего.
import type { StoryDef, StoryQ } from '../../lessonkit/data'

// СТРОИТЕЛЮ: истории модуля (по одной на часть, 8–12 реплик, 2–3 голоса).
export const STORIES: StoryDef[] = []
// СТРОИТЕЛЮ: вопросы к историям по ступеням: { '<id истории>': { 1: [...], 2: [...] } }. line — реплика, которая отвечает.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {}
