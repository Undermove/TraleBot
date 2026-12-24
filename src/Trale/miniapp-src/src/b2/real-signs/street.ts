// Улица для «Дел в городе»: какие двери стоят, что на них написано и есть ли верный маршрут. Без DOM — это проверяет и тест.
// Время — в часах (13.5 = 13:30); каждая дверь стоит полчаса. У каждого дела есть верная дверь и, пока хватает места, двойник
// с закрывающей табличкой: значок лавки говорит только «что тут», а пустят ли — скажет одна табличка.
import { DOORS, KINDS, type DoorSign, type Kind } from './data'

export interface Door { kind: Kind; sign: DoorSign; seen?: boolean }
export interface Street { doors: Door[]; needs: Kind[]; start: number; end: number }
export interface StreetOpts { errands: number; doors: number; level: number; /** Перерыв с часу до двух или магазин до семи. */ clock?: 'break' | 'evening'; /** Лишних получасов в дне. */ slack?: number; /** Таблички, которые обязаны встретиться (новое урока). */ must?: string[]; /** Нужные дела (второй день — только оставшиеся). */ needs?: Kind[]; /** Без таких табличек. */ skip?: string[] }

const mix = <T,>(a: T[]): T[] => a.map((x) => [Math.random(), x] as [number, T]).sort((p, q) => p[0] - q[0]).map((x) => x[1])
export const isOpen = (d: Door, t: number): boolean => (d.sign.when ? d.sign.when(t) : !!d.sign.open)

/** Кратчайший верный маршрут: номера дверей. null — без потери времени не выйдет. */
export function solve(doors: Door[], left: Kind[], t: number): number[] | null {
  if (!left.length) return []
  // сначала двери с часами: их проще пропустить
  const order = doors.map((_, i) => i).sort((a, b) => +!!doors[b].sign.when - +!!doors[a].sign.when)
  for (const i of order) {
    if (!left.includes(doors[i].kind) || !isOpen(doors[i], t)) continue
    const rest = solve(doors, left.filter((k) => k !== doors[i].kind), t + 0.5)
    if (rest) return [i, ...rest]
  }
  return null
}
/** Куда идти сейчас: по верному маршруту, а если он упущен — к нужной двери (откроется позже или завтра). */
export function nextDoor(doors: Door[], left: Kind[], t: number): number {
  const p = solve(doors, left, t)
  if (p?.length) return p[0]
  const open = doors.findIndex((d) => left.includes(d.kind) && isOpen(d, t))
  return open >= 0 ? open : doors.findIndex((d) => left.includes(d.kind) && !!d.sign.when)
}

export function makeStreet(o: StreetOpts): Street {
  for (let tries = 0; ; tries++) {
    const fam = Math.random() < 0.5 ? 'dak' : 'dakh'
    const pool = mix(DOORS.filter((d) => d.lvl <= o.level && (!d.fam || d.fam === fam) && !o.skip?.includes(d.key)))
    const forced: Kind[] = o.clock === 'break' ? ['post'] : o.clock === 'evening' ? ['bread'] : []
    const needs = o.needs ?? [...new Set([...forced, ...mix(KINDS)])].slice(0, o.errands)
    const used = new Set<string>(), doors: Door[] = []
    const put = (kind: Kind, s?: DoorSign) => { if (!s) return false; used.add(s.key); doors.push({ kind, sign: s }); return true }
    for (const k of needs) {
      const timed = k === forced[0] && !o.needs ? pool.find((d) => d.timed === o.clock) : undefined
      put(k, timed ?? pool.find((d) => d.kind === k && d.open && !used.has(d.key)))
    }
    const traps = [...pool.filter((d) => !d.open && !d.when && o.must?.includes(d.key)), ...pool.filter((d) => !d.open && !d.when && !o.must?.includes(d.key))]
    // двойники по очереди: у каждого дела — своя закрытая дверь, потом вторая
    for (let turn = 0; doors.length < o.doors && turn < 12; turn++) {
      const k = mix(needs).sort((a, b) => doors.filter((d) => d.kind === a).length - doors.filter((d) => d.kind === b).length)[0]
      put(k, traps.find((d) => !used.has(d.key) && (d.kind === k || d.kind === '*')))
    }
    const n = needs.length
    const early = Math.random() < 0.5 || n < 2
    const start = o.needs ? 10 : o.clock === 'break' ? (early ? 12.5 : 14 - 0.5 * (1 + Math.floor(Math.random() * Math.min(2, n - 1)))) : o.clock === 'evening' ? 18.5 : 10 + Math.floor(Math.random() * 4) / 2
    const st: Street = { doors: mix(doors), needs, start, end: start + (n + (o.slack ?? 0)) * 0.5 }
    if (st.doors.length === o.doors && solve(st.doors, needs, start)) return st
    if (tries > 300) throw new Error(`улица не собралась: ${JSON.stringify(o)}`)
  }
}
/** Порыв ветра: у ещё не сделанного дела открытая и закрытая таблички меняются местами. null — менять нечего. */
export function swapSigns(st: Street, left: Kind[]): [number, number] | null {
  for (const k of mix(left)) {
    const a = st.doors.findIndex((d) => d.kind === k && d.sign.open), b = st.doors.findIndex((d) => d.kind === k && !d.sign.open && !d.sign.when && !d.seen)
    if (a >= 0 && b >= 0) { [st.doors[a].sign, st.doors[b].sign] = [st.doors[b].sign, st.doors[a].sign]; return [a, b] }
  }
  return null
}
