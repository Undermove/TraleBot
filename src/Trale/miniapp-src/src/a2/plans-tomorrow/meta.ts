// Модуль «Завтра» (plans-tomorrow) — раздел 8 плана A2. Этот файл лёгкий и попадает в общий бандл:
// в нём только название, части и число готовых уроков. Всё остальное грузится лениво (engine.ts).
import type { ModuleMeta } from '../../lessonkit/meta'

export const META: ModuleMeta = {
  id: 'plans-tomorrow',
  title: 'Завтра',
  ka: 'ხვალ',
  parts: ['Буду и пойду', 'Сделаю', 'Договоримся'],
  lessons: 15,
}
