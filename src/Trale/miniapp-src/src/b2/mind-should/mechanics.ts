// Новые механики модуля «Надо было…» (концепция B2, B2.3): rewindLevel «Машина времени» и platformLevel «До поезда и после».
// Механика — функция от набора: kit => (stage, opts, done) => { … }: всё нужное (слова, звук, подсказки) она берёт из kit,
// поэтому её запускают и другие модули (recall.use('mind-should.<имя>', opts)), а слова с записями остаются её родными.
// Сами игры и их холсты — отдельным куском (play.ts), он грузится, когда шаг начинается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'

export interface RewindOpts {
  rounds: number
  /** show — нужный кадр подсвечен, find — миг ищешь сам, time — ловушка «ещё можно», other — «мне / тебе / ему»,
   *  double — две беды на одной плёнке, movie — киносеанс из счастливых концов. */
  mode: 'show' | 'find' | 'time' | 'other' | 'double' | 'movie'
  /** Катушки (cues.ts, REELS); без них — любые подходящие. */
  reels?: string[]
  /** На слух: вместо подсказки — голос. */
  ear?: boolean
  /** Показать рукой первый ход. */
  hint?: boolean
  lbl?: Lbl
}
export interface PlatformOpts {
  rounds: number
  /** show — фраза с переводом, поезд виден; ear — туман, фраза на слух; say — выбери слово сам; who — ещё и «кому». */
  mode: 'show' | 'ear' | 'say' | 'who'
  /** Кот дёргает стоп-кран: поезд возвращается, всё из чемодана летит обратно в вагон. */
  twist?: boolean
  /** Вещи (HAULS) или ходы «кто» (WHO_TURNS). */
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
const rewindLevel = lazy<RewindOpts>((m) => m.rewindLevel)
const platformLevel = lazy<PlatformOpts>((m) => m.platformLevel)

export const MECHANICS: ModuleMechanics = { rewindLevel, platformLevel }

const rw = (o: Omit<RewindOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => rewindLevel(kit)(s, { ...o, lbl }, d), { mech: 'rewindLevel' })
const pf = (o: Omit<PlatformOpts, 'lbl'>) => (kit: Kit): Part => Object.assign((s: HTMLElement, lbl: Lbl, d: () => void) => platformLevel(kit)(s, { ...o, lbl }, d), { mech: 'platformLevel' })
/** Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики. */
export const RECALL: Record<string, (kit: Kit) => Part> = {
  rewind: rw({ rounds: 1, mode: 'find', reels: ['umb', 'key', 'tick', 'win', 'call'] }),
  other: rw({ rounds: 1, mode: 'other', reels: ['umb_you', 'call_you', 'umb_he', 'call_nino'] }),
  platform: pf({ rounds: 3, mode: 'say' }),
}
