// Модуль «Как ты?» (like-feel) — раздел 9 плана B1. Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'like-feel',
  title: 'Как ты?',
  ka: 'როგორ ხარ?',
  parts: ['Мне холодно', 'Хочу пить, хочу есть', 'Позабочусь'],
  lessons: 15,
}
