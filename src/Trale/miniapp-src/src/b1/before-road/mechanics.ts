// Новые механики модуля «Дорога» (план B1, раздел 7.2): trainLevel («Поезд по Грузии») и routeLevel («Маршрут по рассказу»).
// Механика — функция от набора: kit => (stage, opts, done) => { … }; её могут запустить и другие модули
// (recall.use('before-road.trainLevel', opts)). Этот файл попадает в общий бандл, поэтому он лёгкий:
// игры, холст поезда, карта и стили (play.ts, scene.ts, before-road.css) грузятся лениво, когда шаг начинается.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import type { Pre, Who } from './rail'

export interface TrainOpts {
  /** Сколько веток на развилке (2–3). */
  forks: 2 | 3
  /** going — «шёл, ехал» (в пути), went — «дошёл» (с местом в фразе), mix — сначала приставка, потом вид. */
  tense: 'going' | 'went' | 'mix'
  /** Сколько развилок. */
  rounds: number
  /** Слово звучит, стрелки без букв — только направления. */
  ear?: boolean
  /** Какие приставки участвуют (по умолчанию все, для которых есть форма). */
  set?: Pre[]
  /** Про кого: я (по умолчанию) или он. */
  who?: Who
  /** Первая развилка с рукой-подсказкой. */
  hint?: boolean
  lbl?: Lbl
}
export interface RouteOpts {
  /** Сколько точек в маршруте (3–5); маршрут выбирается по stops, mode и back. */
  stops: number
  /** text — строки с текстом, ear — звучит строка, voice — сначала голосовое целиком, потом маршрут по памяти. */
  mode?: 'text' | 'ear' | 'voice'
  /** Маршрут заканчивается дома (вернулся). */
  back?: boolean
  /** Готовый маршрут по ключу ROUTES (r1…r6). */
  route?: string
  lbl?: Lbl
}

type Run<O> = (kit: Kit) => (stage: HTMLElement, opts: O, done: () => void) => void
const lazy = <O,>(pick: (m: typeof import('./play')) => Run<O>): Mechanic<O> => (kit) => (stage, opts, done) => {
  let gone = false; kit.onReset(() => { gone = true })
  void import('./play').then((m) => { if (!gone && stage.isConnected) pick(m)(kit)(stage, opts, done) })
}
export const trainLevel: Mechanic<TrainOpts> = lazy<TrainOpts>((m) => m.trainLevel)
export const routeLevel: Mechanic<RouteOpts> = lazy<RouteOpts>((m) => m.routeLevel)

export const MECHANICS: ModuleMechanics = { trainLevel, routeLevel }

// Раунды для повторения в следующих модулях (recall.random и разминки): одна-две развилки или короткий маршрут.
const part = (mech: string, run: (kit: Kit) => (stage: HTMLElement, lbl: Lbl, done: () => void) => void) => (kit: Kit): Part => Object.assign(run(kit), { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  train: part('trainLevel', (kit) => (stage, lbl, done) => trainLevel(kit)(stage, { forks: 2, tense: Math.random() < 0.5 ? 'going' : 'went', rounds: 2, lbl }, done)),
  route: part('routeLevel', (kit) => (stage, lbl, done) => routeLevel(kit)(stage, { stops: 3, mode: 'text', route: 'r1', lbl }, done)),
}
