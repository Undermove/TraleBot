// Картинки, которые есть у всех модулей: «Мой день», «По городу», объёмная еда. Модуль добавляет свои (a2/<id>/art.ts).
import { ICON as MD_ICON, EAR, BACK } from '../myday/icons'
import { CITY_ICON } from '../city/icons'
import { FOOD_ART } from '../city/foodArt'

export const BASE_ICONS: Record<string, string> = { ...MD_ICON, ...CITY_ICON, ...FOOD_ART }
export { EAR, BACK }
