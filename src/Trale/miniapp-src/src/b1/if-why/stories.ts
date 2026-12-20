// «Истории на слух» модуля «Потому что и чтобы» (план B1, разделы 4.3 и 13): только данные. Их играет storyListen,
// читает экзамен «Рубеж B1» (b1/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs if-why --story all
// Реплика без номера Tatoeba (tat) собрана из материала — она ⚑, пометь комментарием.
import type { StoryDef, StoryQ } from '../../lessonkit/data'

// СТРОИТЕЛЮ: истории модуля (по одной на часть, 8–12 реплик, 2–3 голоса).
export const STORIES: StoryDef[] = []
// СТРОИТЕЛЮ: вопросы к историям по ступеням: { '<id истории>': { 1: [...], 2: [...] } }. line — реплика, которая отвечает.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {}
