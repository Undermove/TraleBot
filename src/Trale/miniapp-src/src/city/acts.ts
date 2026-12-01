// Подразделы модуля «По городу» в списке уроков (ModuleMap): акт и с какого урока он начинается
export const CITY_ACTS = [
  { from: 1, title: 'Где это?' },
  { from: 6, title: 'Такси' },
  { from: 11, title: 'Откуда и докуда' },
]

/** Подразделы длинных модулей: заголовок над первым уроком каждой части. */
export const MODULE_SECTIONS: Record<string, { from: number; title: string }[]> = {
  city: CITY_ACTS,
}
