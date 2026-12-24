// Модуль «Сделано, закрыто» (real-signs) — B2.2, план B2, шаг 2 (_plans/b2/step-2.md, раздел 2). Этот файл лёгкий и попадает
// в общий бандл: в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'real-signs',
  title: 'Сделано, закрыто',
  // «закрыто» — Tatoeba #8459974, #8467349
  ka: 'დაკეტილია',
  parts: ['Дела в городе', 'Пекарня', 'Объявления'],
  lessons: 15,
}
