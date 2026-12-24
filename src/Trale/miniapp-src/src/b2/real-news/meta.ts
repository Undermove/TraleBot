// Модуль «Новости» (real-news) — B2.2, концепция B2 (_plans/b2/00-concept.md). Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'real-news',
  title: 'Новости',
  // «новости» — en.wiktionary.org/wiki/ახალი_ამბები
  ka: 'ახალი ამბები',
  parts: ['Погода', 'Город', 'Спорт и выдумки'],
  lessons: 15,
}
