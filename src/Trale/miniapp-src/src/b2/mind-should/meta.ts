// Модуль «Надо было…» (mind-should) — B2.3, концепция B2 (_plans/b2/00-concept.md). Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'mind-should',
  title: 'Надо было…',
  // «надо, должен» — en.wiktionary.org/wiki/უნდა
  ka: 'უნდა',
  parts: ['Мне надо было', 'Тебе надо было', 'Надо или надо было'],
  lessons: 15,
}
