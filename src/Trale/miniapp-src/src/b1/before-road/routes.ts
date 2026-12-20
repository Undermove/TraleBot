// «Маршрут по рассказу» голосовым (routeLevel, mode: 'voice'): рассказ маршрута одним голосовым Бомборы.
// Только данные. Озвучка: node scripts/audio/gen-clips.mjs before-road --story all --data src/b1/before-road/routes.ts
// (пишет public/audio/before-road/story-route<N>.m4a и .json со временем каждой фразы).
// Тексты — фразы модуля из data.ts (⚑ ✔п, «Проверка 20.12»), по одной на точку маршрута.
import type { StoryDef } from '../../lessonkit/data'
import { DATA } from './data'
import { ROUTES } from './rail'

export const ROUTE_STORIES: Record<string, StoryDef> = Object.fromEntries(Object.entries(ROUTES).map(([k, r]) => [k, {
  id: r.id, title: r.title, place: 'train', bed: false,
  frames: [{ art: '', scene: r.title }],
  lines: r.lines.map((l) => ({ who: DATA.WORDS[l.key].voice === 'bombora' || DATA.WORDS[l.key].a ? 'bombora' : 'teller', frame: 0, ka: DATA.WORDS[l.key].ka + '.', ru: DATA.WORDS[l.key].ru })),
} satisfies StoryDef]))
/** Для скрипта озвучки (--data). */
export const STORIES: StoryDef[] = Object.values(ROUTE_STORIES)
