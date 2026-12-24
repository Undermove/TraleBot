// Модуль «Оказывается…» (say-turns-out) — B2.1, концепция B2 (_plans/b2/00-concept.md). Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'say-turns-out',
  title: 'Оказывается…',
  // «оказывается» — en.wiktionary.org/wiki/თურმე
  ka: 'თურმე',
  parts: ['Следы на кухне', 'Кто приходил?', 'Вот это да!'],
  lessons: 15,
}
