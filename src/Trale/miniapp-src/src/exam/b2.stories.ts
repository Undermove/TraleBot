// Длинные записи экзамена «Рубеж B2»: четыре свидетеля («Кто где был») и развязка у двери. Только данные: их играет экран
// экзамена и озвучивает скрипт — node scripts/audio/gen-clips.mjs exam-b2 --story all --data src/exam/b2.stories.ts
// Строки — из b2.content.ts. Голоса соседа Луки в наборе нет: его читает рассказчик (teller).
import type { StoryDef } from '../lessonkit/data'
import { DOOR_LINES, MAPS } from './b2.content'

export const STORIES: StoryDef[] = [
  ...MAPS.map((m): StoryDef => ({ id: m.id, title: m.title, place: 'yard', bed: false, frames: [], lines: m.lines.map((l) => ({ who: m.voice, ka: l.ka, ru: l.ru, frame: 0 })) })),
  { id: 'door', title: 'Дверь', place: 'yard', bed: false, frames: [], lines: DOOR_LINES.map((l) => ({ who: l.who === 'all' ? 'teller' : l.who === 'bomb' ? 'bombora' : l.who, ka: l.ka, ru: l.ru, frame: 0 })) },
]
