// Модуль «Что лучше?» (city-compare) — четвёртый модуль ступени A2.1 «Город», после «Дома и адреса».
// План: ~/repos/tralebot-wt/_plans/city-compare-plan.md. Файл лёгкий и попадает в общий бандл: в нём только название,
// части и число готовых уроков. Остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'city-compare',
  title: 'Что лучше?',
  // «лучше» — Tatoeba #8459784
  ka: 'უკეთესი',
  parts: ['Дороже и больше', 'Чем?', 'Самый-самый'],
  lessons: 15,
}
