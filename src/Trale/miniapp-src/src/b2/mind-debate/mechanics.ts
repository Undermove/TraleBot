// Новые механики модуля «Спор до конца» (концепция B2, B2.3): reasonTowerLevel «Башня против лапы» и courtLevel «Кошачий суд».
// Механика — функция от набора: kit => (stage, opts, done) => { … }: всё нужное (слова, звук, подсказки) она берёт из kit,
// поэтому её запускают и другие модули (recall.use('mind-debate.<имя>', opts)), а слова с записями остаются её родными.
// Сами игры и их холсты — отдельным куском (play.ts), он грузится, когда шаг начинается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import type { Role } from './towers'
import type { Act } from './cases'

export interface TowerOpts {
  /** Сколько башен (или весов) построить. */
  towers: number
  /** shape — подсказана роль, words — решают слова-связки, spy — среди блоков чужие, race — кот строит рядом, arms — весы. */
  mode: 'shape' | 'words' | 'spy' | 'race' | 'arms'
  /** Темы (towers.ts: TOWERS или ARMS); если их столько же, сколько башен, — по порядку. */
  pool?: string[]
  /** Какие роли уже знакомы: остальных блоков в башне нет. */
  parts?: Role[]
  /** Кот начал с вывода: первую башню сначала переворачиваем. */
  flip?: boolean
  /** Перевод на плитках. */
  ru?: boolean
  /** Показать рукой первый ход. */
  hint?: boolean
  lbl?: Lbl
}
export interface CourtOpts {
  /** Дело (cases.ts). Несколько — подряд. */
  cases: string[]
  acts: Act[]
  /** На слух: показания и улика голосом, текст открывает «Ещё раз». */
  ear?: boolean
  /** Перевод под фразами. */
  ru?: boolean
  /** Титры в конце (урок 15). */
  credits?: boolean
  hint?: boolean
  lbl?: Lbl
}
type Play = typeof import('./play')
type Level<O> = (kit: Kit) => (stage: HTMLElement, o: O, done: () => void) => void
const lazy = <O,>(pick: (m: Play) => Level<O>): Level<O> => (kit) => (stage, o, done) => {
  let gone = false
  kit.onReset(() => { gone = true })
  void import('./play').then((m) => { if (!gone && stage.isConnected) pick(m)(kit)(stage, o, done) })
}
const reasonTowerLevel = lazy<TowerOpts>((m) => m.reasonTowerLevel)
const courtLevel = lazy<CourtOpts>((m) => m.courtLevel)

export const MECHANICS: ModuleMechanics = { reasonTowerLevel, courtLevel }

const tw = (o: Omit<TowerOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => reasonTowerLevel(kit)(s, { ...o, lbl }, d), { mech: 'reasonTowerLevel' })
const ct = (o: Omit<CourtOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => courtLevel(kit)(s, { ...o, lbl }, d), { mech: 'courtLevel' })
/** Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики. */
export const RECALL: Record<string, (kit: Kit) => Part> = {
  tower: tw({ towers: 1, mode: 'spy', pool: ['sea', 'cat', 'khach'] }),
  arms: tw({ towers: 1, mode: 'arms', pool: ['food', 'street', 'flat', 'sea'] }),
  proof: ct({ cases: ['window'], acts: ['proof', 'object'] }),
}
