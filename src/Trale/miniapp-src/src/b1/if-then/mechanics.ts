// Новые механики модуля «Если…» (план B1, раздел 11.2): forecastLevel («Прогноз погоды») и mustLevel («Надо и можно»).
// Механика — функция от набора: kit => (stage, opts, done) => { … }; её могут запустить и другие модули
// (recall.use('if-then.forecastLevel', opts)). Этот файл попадает в общий бандл, поэтому он лёгкий:
// игры, холст Батуми и стили (play.ts, scene.ts, if-then.css) грузятся лениво, когда шаг начинается.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'

export interface ForecastOpts {
  /** Сколько пар «если… — то…» за шаг (дней в прогнозе). */
  halves: number
  /** text — левая половинка написана и переведена, ear — звучит, текста нет. */
  mode?: 'text' | 'ear'
  /** if — к левой половинке подобрать правую; then — правую собрать плитками; both — по смыслу найти обе. */
  side?: 'if' | 'then' | 'both'
  /** Из каких пар брать (ключи PAIRS); по умолчанию — все. */
  pool?: string[]
  /** Первая пара с рукой-подсказкой. */
  hint?: boolean
  lbl?: Lbl
}
export interface MustOpts {
  /** Сколько дел в плане. */
  rounds: number
  /** must — «надо», may — «можно?», mix — сначала поставить значок «надо» или «можно». */
  ask: 'must' | 'may' | 'mix'
  /** Фразу собрать плитками целиком (значок тоже плитка). */
  build?: boolean
  /** Дело звучит, русской подсказки нет. */
  ear?: boolean
  /** Из каких дел брать (ключи фраз DEEDS). */
  pool?: string[]
  hint?: boolean
  lbl?: Lbl
}

type Run<O> = (kit: Kit) => (stage: HTMLElement, opts: O, done: () => void) => void
const lazy = <O,>(pick: (m: typeof import('./play')) => Run<O>): Mechanic<O> => (kit) => (stage, opts, done) => {
  let gone = false; kit.onReset(() => { gone = true })
  void import('./play').then((m) => { if (!gone && stage.isConnected) pick(m)(kit)(stage, opts, done) })
}
export const forecastLevel: Mechanic<ForecastOpts> = lazy<ForecastOpts>((m) => m.forecastLevel)
export const mustLevel: Mechanic<MustOpts> = lazy<MustOpts>((m) => m.mustLevel)

export const MECHANICS: ModuleMechanics = { forecastLevel, mustLevel }

// Раунды для повторения в следующих модулях (recall.random и разминки): две пары прогноза или два дела.
const part = (mech: string, run: (kit: Kit) => (stage: HTMLElement, lbl: Lbl, done: () => void) => void) => (kit: Kit): Part => Object.assign(run(kit), { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  forecast: part('forecastLevel', (kit) => (stage, lbl, done) => forecastLevel(kit)(stage, { halves: 2, mode: 'text', side: 'if', pool: ['rain', 'sun', 'time', 'want', 'rain_f', 'taxi'], lbl }, done)),
  must: part('mustLevel', (kit) => (stage, lbl, done) => mustLevel(kit)(stage, { rounds: 2, ask: 'must', lbl }, done)),
}
