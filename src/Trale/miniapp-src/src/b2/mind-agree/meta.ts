// Модуль «Согласен, но…» (mind-agree) — B2.3, концепция B2 (_plans/b2/00-concept.md). Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'mind-agree',
  title: 'Согласен, но…',
  // «согласен с тобой» — Tatoeba #8979446
  ka: 'გეთანხმები',
  parts: ['Согласен, но…', 'Помягче', 'Договорились'],
  lessons: 15,
}
