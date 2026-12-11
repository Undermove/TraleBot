// Модуль «Сделай, пожалуйста» (plans-requests) — раздел 9 плана A2. Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'plans-requests',
  title: 'Сделай, пожалуйста',
  ka: 'გთხოვთ',
  parts: ['Иди сюда, дай мне', 'Сделай', 'Не надо. Можно?'],
  lessons: 15,
}
