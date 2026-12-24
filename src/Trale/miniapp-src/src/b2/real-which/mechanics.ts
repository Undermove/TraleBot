// Новые механики модуля «Который» (план B2, шаг 2, раздел 1.3): lineupLevel «Угадай, кого загадали» и accordionLevel «Гармошка».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её запускают и другие модули (recall.use('real-which.<имя>', opts)),
// и слова с записями при этом остаются её родными. Сцены (scene.ts, folds.ts) грузятся отдельными кусками.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { lineupLevel } from './lineup'
import { accordionLevel } from './accordion'
import './real-which.css'

export type { LineupOpts } from './lineup'
export type { AccordionOpts } from './accordion'
export const MECHANICS: ModuleMechanics = { lineupLevel, accordionLevel }

/** Все признаки модуля — для повторения и экзамена. */
export const ALL_TRAITS = ['laugh', 'sing', 'draw', 'dance', 'news', 'coffee', 'sit', 'stand', 'sleep', 'hat', 'dress', 'glass', 'umb', 'book', 'flow', 'dog', 'cat', 'hair', 'door', 'win', 'key', 'found', 'cake', 'buy']
const part = (mech: string, run: (stage: HTMLElement, lbl: Lbl, done: () => void) => void): Part => Object.assign(run, { mech })
// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
export const RECALL: Record<string, (kit: Kit) => Part> = {
  lineup: (kit) => part('lineupLevel', (stage, lbl, done) => lineupLevel(kit)(stage, { rounds: 1, windows: 9, clues: 2, known: ALL_TRAITS, lbl }, done)),
  accordion: (kit) => part('accordionLevel', (stage, lbl, done) => accordionLevel(kit)(stage, { rounds: 1, mode: 'form', set: 'three', lbl }, done)),
}
