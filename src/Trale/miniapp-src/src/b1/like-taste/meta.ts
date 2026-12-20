// Модуль «Нравится» (like-taste) — раздел 8 плана B1. Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'like-taste',
  title: 'Нравится',
  ka: 'მომწონს',
  parts: ['Мне нравится', 'Мне нужно', 'Помню и забыл'],
  lessons: 15,
}
