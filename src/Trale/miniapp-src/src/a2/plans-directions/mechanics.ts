// Новые механики модуля «Туда и обратно» (план, раздел 10.2): houseLevel, flickLevel.
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки),
// она берёт из kit — так её смогут запустить и другие модули (recall.use('plans-directions.houseLevel', opts)),
// и слова с записями при этом останутся её родными. Этот файл попадает в общий бандл, поэтому он лёгкий:
// сами игры и сцена дома (play.ts, scene.ts, стили) грузятся лениво, когда шаг начинается.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import type { Dir } from './data'
import type { NodeId } from './scene'

/** Ход по дому. verb — ключ слова-движения; to — куда; остальное необязательно. */
export interface HouseMove {
  verb: string
  to: NodeId
  /** Откуда (по умолчанию — где герой стоит, либо ближайшее место, откуда такой ход возможен). */
  from?: NodeId
  /** Ключ слова-места перед глаголом: «ეზოში» + «შევდივარ». */
  place?: string
  /** Ключ готовой фразы из таблицы материала (DATA.PHRASES) — тогда текст и запись берутся из неё. */
  say?: string
  /** Чем подняться: лифт или лестница. */
  by?: 'lift' | 'stairs'
  /** Годится любое место в ту же сторону (фраза не называет, куда именно). */
  any?: boolean
}
export interface HouseOpts {
  moves: HouseMove[]
  /** now — ведёшь героя; past — герой уже на месте, показываешь, откуда пришёл; future — ведёшь пунктирного; mix — по форме слова. */
  tense?: 'now' | 'past' | 'future' | 'mix'
  /** Кого ведём: me — Бомбора, cat — кот, courier — курьер; eye — «сюда или туда»: ставишь кота-наблюдателя. */
  who?: 'me' | 'cat' | 'courier' | 'eye'
  /** Только на слух. */
  ear?: boolean
  /** Сколько ходов в одной фразе-цепочке. */
  chain?: 1 | 2 | 3
  lbl?: Lbl
  /** Без перевода под фразой. */
  ru?: boolean
  /** Праздник на крыше (финал модуля). */
  final?: boolean
  /** Стройка дома 0–4 (по умолчанию — по номеру урока модуля; в чужих уроках дом достроен). */
  build?: number
}
export interface FlickOpts {
  /** Серединка слова (или несколько — меняются от раунда к раунду). */
  core: 'ვდივარ' | 'ვედი' | 'ვალ' | 'დი' | 'დის' | string[]
  dirs: 2 | 4 | 5
  /** Вторым движением — к коту: в слово вклеивается მო. */
  here?: boolean
  lbl?: Lbl
  /** Какие направления (по умолчанию: 2 — внутрь и наружу, 4 — ещё вверх и вниз, 5 — ещё через). */
  set?: Dir[]
  rounds?: number
  /** Игра на время, секунд (рекорд сохраняется). */
  time?: number
  /** Гнёзда без подписей — только направления. */
  blind?: boolean
}

type Run<O> = (kit: Kit) => (stage: HTMLElement, opts: O, done: () => void) => void
// игра подгружается, когда шаг начинается; пока грузится — пустая сцена (доли секунды)
const lazy = <O,>(pick: (m: typeof import('./play')) => Run<O>): Mechanic<O> => (kit) => (stage, opts, done) => {
  let gone = false; kit.onReset(() => { gone = true })
  void import('./play').then((m) => { if (!gone && stage.isConnected) pick(m)(kit)(stage, opts, done) })
}
export const houseLevel: Mechanic<HouseOpts> = lazy<HouseOpts>((m) => m.houseLevel)
export const flickLevel: Mechanic<FlickOpts> = lazy<FlickOpts>((m) => m.flickLevel)

export const MECHANICS: ModuleMechanics = { houseLevel, flickLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const HOUSE_ROUNDS: HouseMove[] = [
  { verb: 'avdivar', to: 'L2', from: 'Y', say: 'p_meore_sartulze_avdivar' }, { verb: 'gavdivar', to: 'Y', from: 'R1', say: 'p_saxlidan_gavdivar' },
  { verb: 'gadavdivar', to: 'X', from: 'S', say: 'p_kuchaze_gadavdivar' }, { verb: 'chavdivar', to: 'Y', from: 'L2' },
]
const part = <O,>(mech: string, run: (kit: Kit) => (stage: HTMLElement, lbl: Lbl, done: () => void) => void) => (kit: Kit): Part => Object.assign(run(kit), { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  house: part('houseLevel', (kit) => (stage, lbl, done) => houseLevel(kit)(stage, { moves: [HOUSE_ROUNDS[Math.floor(Math.random() * HOUSE_ROUNDS.length)]], lbl }, done)),
  flick: part('flickLevel', (kit) => (stage, lbl, done) => flickLevel(kit)(stage, { core: 'ვდივარ', dirs: 4, rounds: 2, lbl }, done)),
}
