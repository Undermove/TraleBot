// Подразделы длинных модулей в списке уроков (ModuleMap): заголовок над первым уроком каждой части.
// Переехало из city/acts.ts (там остался реэкспорт). Части модулей A2 берутся из их meta.ts — модуль правит свой файл.
import { A2_MODULES, B1_MODULES, B2_MODULES } from './modules'

export const CITY_ACTS = [
  { from: 1, title: 'Где это?' },
  { from: 6, title: 'Такси' },
  { from: 11, title: 'Откуда и докуда' },
]

export const CITY_FOOD_ACTS = [
  { from: 1, title: 'Кафе' },
  { from: 6, title: 'Рынок и магазин' },
  { from: 11, title: 'Прогулка с Нино' },
]

/** Подразделы длинных модулей: заголовок над первым уроком каждой части. */
export const MODULE_SECTIONS: Record<string, { from: number; title: string }[]> = {
  city: CITY_ACTS,
  'city-food': CITY_FOOD_ACTS,
  ...Object.fromEntries([...A2_MODULES, ...B1_MODULES, ...B2_MODULES].map((m) => [m.id, m.parts.map((title, i) => ({ from: 1 + i * 5, title }))])),
}
