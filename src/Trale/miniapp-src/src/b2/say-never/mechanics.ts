// Новые механики модуля «Ни разу не был» (концепция B2, B2.1): neverLevel «Я никогда не…» и scratchLevel «Скретч-карта».
// Механика — функция от набора: kit => (stage, opts, done) => { … }: всё нужное (слова, звук, подсказки) она берёт из kit,
// поэтому её запускают и другие модули (recall.use('say-never.<имя>', opts)), а слова с записями остаются её родными.
// Сами игры и их холсты — отдельным куском (play.ts), он грузится, когда шаг начинается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'

export interface NeverOpts {
  rounds: number
  /** Сколько гостей за столом. */
  seats?: 3 | 4
  /** pour — кто это делал, тому лимонад; bluff — гость говорит о себе: правда или враньё; author — фразу собираешь ты. */
  mode: 'pour' | 'bluff' | 'author'
  /** he — бабушка угадывает про других: угадала — пьёт она, нет — тот, о ком речь. */
  who?: 'me' | 'he'
  /** Только звук: фраза открывается после ошибки. */
  hear?: boolean
  /** Перевод под фразой. */
  ru?: boolean
  /** Дела (cues.ts, ACTS) или рассказы о других (HE); без них — любые. */
  pool?: string[]
  hint?: boolean
  lbl?: Lbl
}
export interface ScratchOpts {
  /** Сколько мест на карте и сколько из них с кладом. */
  places: number
  treasures: number
  /** geo — на фольге подписи, food — выдавлены рисунки, free — своя карта. */
  mode: 'geo' | 'food' | 'free'
  hear?: boolean
  ru?: boolean
  /** По сколько фраз подряд держать в голове (1). */
  batch?: number
  /** Места (cues.ts, PLACES); без них — любые. */
  pool?: string[]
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
const neverLevel = lazy<NeverOpts>((m) => m.neverLevel)
const scratchLevel = lazy<ScratchOpts>((m) => m.scratchLevel)

export const MECHANICS: ModuleMechanics = { neverLevel, scratchLevel }

const nv = (o: Omit<NeverOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => neverLevel(kit)(s, { ...o, lbl }, d), { mech: 'neverLevel' })
const sc = (o: Omit<ScratchOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => scratchLevel(kit)(s, { ...o, lbl }, d), { mech: 'scratchLevel' })
/** Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики. */
export const RECALL: Record<string, (kit: Kit) => Part> = {
  never: nv({ rounds: 1, seats: 4, mode: 'pour' }),
  lie: nv({ rounds: 2, seats: 3, mode: 'bluff' }),
  scratch: sc({ places: 3, treasures: 1, mode: 'geo' }),
}
