// Новые механики модуля «Потому что и чтобы» (план B1, раздел 13.2): chainLevel, catArgueLevel.
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('if-why.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
import type { Kit, ModuleMechanics, Part } from '../../lessonkit/types'

// СТРОИТЕЛЮ: механики модуля. Подписи параметров — из плана, менять их без правки плана нельзя.
export const MECHANICS: ModuleMechanics = {}

// СТРОИТЕЛЮ: раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики
// на материале модуля. Пример: { album: kit => (stage, lbl, done) => MECHANICS.albumLevel(kit)(stage, { rounds: 1, lbl }, done) }
export const RECALL: Record<string, (kit: Kit) => Part> = {}
