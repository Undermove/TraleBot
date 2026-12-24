// Новые механики модуля «Оказывается…» (план B2.1, 1.2): torchLevel «Фонарик» и cameraLevel «Видел или догадался».
// Механика — функция от набора: kit => (stage, opts, done) => { … }: всё нужное (слова, звук, подсказки) она берёт из kit,
// поэтому её запускают и другие модули (recall.use('say-turns-out.<имя>', opts)), а слова с записями остаются её родными.
// Сами игры и их холсты — отдельным куском (play.ts), он грузится, когда шаг начинается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'

export interface TorchOpts {
  rounds: number
  /** find — найди две улики и собери вывод; hear — вывод звучит, ищешь улику, которая его доказывает;
   *  wow — луч находит красивое и вкусное, удивляешься; mix — похоже на двоих, решает третья улика. */
  mode: 'find' | 'hear' | 'wow' | 'mix'
  /** Сколько плиток-ловушек. */
  traps?: number
  /** Дела (cases.ts, CASES; для wow — WOWS); без них — любые. */
  cases?: string[]
  /** Показывать вывод по-русски, когда улики собраны. */
  ru?: boolean
  /** На сколько секунд хватает батарейки (25). */
  battery?: number
  /** Показать рукой первый ход. */
  hint?: boolean
  lbl?: Lbl
}
export interface CameraOpts {
  rounds: number
  /** stick — наклей готовые подписи; build — собери подпись из плиток; live — лента едет сама. */
  mode: 'stick' | 'build' | 'live'
  /** mix — на записи я, ты и кот. */
  who?: 'cat' | 'mix'
  /** Плёнки: отрезки (cases.ts, DEEDS), с «!» на конце — поступок виден целиком. Для live — одна лента. */
  films?: string[][]
  ru?: boolean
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
const torchLevel = lazy<TorchOpts>((m) => m.torchLevel)
const cameraLevel = lazy<CameraOpts>((m) => m.cameraLevel)

export const MECHANICS: ModuleMechanics = { torchLevel, cameraLevel }

const tr = (o: Omit<TorchOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => torchLevel(kit)(s, { ...o, lbl }, d), { mech: 'torchLevel' })
const cm = (o: Omit<CameraOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => cameraLevel(kit)(s, { ...o, lbl }, d), { mech: 'cameraLevel' })
/** Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики. */
export const RECALL: Record<string, (kit: Kit) => Part> = {
  torch: tr({ rounds: 1, mode: 'find', traps: 3, cases: ['cheese_cat', 'milk_cat', 'win_cat', 'fish_cat', 'key_bomb', 'cake_gran'] }),
  camera: cm({ rounds: 1, mode: 'stick' }),
}
