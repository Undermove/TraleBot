// Модуль «Дорога» (before-road) — раздел 7 плана B1. Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'before-road',
  title: 'Дорога',
  ka: 'გზაში',
  parts: ['Ехал', 'Туда и обратно', 'Путешествие'],
  lessons: 15,
}
