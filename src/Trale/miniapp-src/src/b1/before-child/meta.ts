// Модуль «В детстве» (before-child) — раздел 5 плана B1. Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'before-child',
  title: 'В детстве',
  ka: 'ბავშვობაში',
  parts: ['Где я жил', 'Что я любил', 'Мой обычный день тогда'],
  lessons: 15,
}
