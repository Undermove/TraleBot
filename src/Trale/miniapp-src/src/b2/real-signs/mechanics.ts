// Новые механики модуля «Сделано, закрыто» (план B2, шаг 2, раздел 2.3): errandLevel «Дела в городе» и bakeryLevel «Пекарня».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Слова, звук и подсказки она берёт из kit — так её запускают
// и другие модули (recall.use('real-signs.<имя>', opts)), а слова с записями остаются её родными.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { errandLevel } from './errand'
import { bakeryLevel } from './bakery'
import './real-signs.css'

export type { ErrandOpts } from './errand'
export type { BakeryOpts } from './bakery'
export const MECHANICS: ModuleMechanics = { errandLevel, bakeryLevel }

const part = (mech: string, run: (stage: HTMLElement, lbl: Lbl, done: () => void) => void): Part => Object.assign(run, { mech })
// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
export const RECALL: Record<string, (kit: Kit) => Part> = {
  errand: (kit) => part('errandLevel', (stage, lbl, done) => errandLevel(kit)(stage, { errands: 2, doors: 4, lbl }, done)),
  owner: (kit) => part('errandLevel', (stage, lbl, done) => errandLevel(kit)(stage, { owner: 1, lbl }, done)),
  bakery: (kit) => part('bakeryLevel', (stage, lbl, done) => bakeryLevel(kit)(stage, { stations: ['table', 'oven', 'pack', 'counter'], trays: 3, lbl }, done)),
}
