// Новые механики модуля «Новости» (план B2.2, 3.3): radioLevel «Радио» и frontPageLevel «Первая полоса».
// Механика — функция от набора: kit => (stage, opts, done) => { … }: слова, звук и подсказки она берёт из kit, поэтому её
// запускают и другие модули (recall.use('real-news.<имя>', opts)), а записи остаются её родными.
// Сами игры и их холст — отдельным куском (play.ts), он грузится, когда шаг начинается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'

export interface RadioOpts {
  /** Набор раундов (cases.ts, RADIO). */
  set: string
  /** Сколько раундов набора сыграть (по умолчанию все); для повторения — случайные. */
  rounds?: number
  any?: boolean
  /** Волну надо держать: стрелка дрейфует. */
  drift?: boolean
  /** Текст станции спрятан: слушаем, «Читать» — по кнопке. */
  hear?: boolean
  /** Перевод под пойманной новостью. */
  ru?: boolean
  /** Показать рукой первый ход. */
  hint?: boolean
  lbl?: Lbl
}
export interface FrontPageOpts {
  /** Набор раундов (cases.ts, PRESS). */
  set: string
  rounds?: number
  any?: boolean
  /** Переводы под заголовками. */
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
const radioLevel = lazy<RadioOpts>((m) => m.radioLevel)
const frontPageLevel = lazy<FrontPageOpts>((m) => m.frontPageLevel)

export const MECHANICS: ModuleMechanics = { radioLevel, frontPageLevel }

/** Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики. */
export const RECALL: Record<string, (kit: Kit) => Part> = {
  radio: (kit) => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => radioLevel(kit)(s, { set: 'any', rounds: 1, any: true, lbl }, d), { mech: 'radioLevel' }),
  press: (kit) => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => frontPageLevel(kit)(s, { set: 'any', rounds: 1, any: true, lbl }, d), { mech: 'frontPageLevel' }),
}
