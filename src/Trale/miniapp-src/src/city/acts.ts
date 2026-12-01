// Подразделы модуля «По городу» в списке уроков (ModuleMap): акт и с какого урока он начинается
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
}
