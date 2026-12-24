// Модуль «Спор до конца» (mind-debate) — B2.3, концепция B2 (_plans/b2/00-concept.md). Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'mind-debate',
  title: 'Спор до конца',
  // «спор» — en.wiktionary.org/wiki/კამათი
  ka: 'კამათი',
  parts: ['Довод', 'С одной стороны…', 'Кошачий суд'],
  lessons: 15,
}
