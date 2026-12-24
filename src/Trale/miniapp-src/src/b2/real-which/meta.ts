// Модуль «Который» (real-which) — B2.2, план B2, шаг 2 (_plans/b2/step-2.md, раздел 1). Этот файл лёгкий и попадает
// в общий бандл: в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'real-which',
  title: 'Который',
  // «который» — en.wiktionary.org/wiki/რომელიც, Tatoeba #12293379
  ka: 'რომელიც',
  parts: ['Кто это?', 'У которого…', 'Который сделал'],
  lessons: 15,
}
