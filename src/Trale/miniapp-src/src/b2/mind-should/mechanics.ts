// Новые механики модуля «Надо было…» (концепция B2, B2.3): rewindLevel, platformLevel — «Машина времени», «До поезда и после».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('mind-should.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
import type { Kit, ModuleMechanics, Part } from '../../lessonkit/types'

// СТРОИТЕЛЮ: механики модуля. Имена — из шапки: экзамен и соседи зовут их по имени, не переименовывай.
export const MECHANICS: ModuleMechanics = {}

// СТРОИТЕЛЮ: раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики
// на материале модуля. Пример: { one: kit => (stage, lbl, done) => MECHANICS.rewindLevel(kit)(stage, { rounds: 1, lbl }, done) }
export const RECALL: Record<string, (kit: Kit) => Part> = {}
