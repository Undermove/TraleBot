import type { LineItem } from './line'
import { stationsOf } from './line'

// Память карты на время работы мини-аппа. Пока идёт урок, экрана карты нет (он снят, холст освобождён),
// поэтому здесь лежит, куда вернуться и что человек видел перед уходом: по разнице карта покажет прогресс.

export interface CourseTrip {
  stationId: string
  moduleId: string
  /** Урок, в который ушли с улицы; у «старой темы» его нет — там открывается список уроков модуля. */
  lessonId?: number
}

type Seen = Record<string, { lessons: string[]; exits: Record<string, number> }>

let trip: CourseTrip | null = null
/** Что было пройдено на каждой станции, когда человек уходил с карты: ключи уроков и счётчики старых тем. */
let seen: Seen | null = null
let lastStation: string | null = null
let finished: { moduleId: string; lessonId: number } | null = null

export const courseSession = {
  /** С карты ушли в урок или в старую тему. */
  leave(target: CourseTrip, line: LineItem[]) {
    trip = target
    lastStation = target.stationId
    finished = null
    const now: Seen = {}
    for (const s of stationsOf(line)) {
      now[s.id] = { lessons: s.lessons.filter((l) => l.passed).map((l) => l.key), exits: Object.fromEntries(s.exits.map((x) => [x.id, x.done])) }
    }
    seen = now
  },
  /** Идёт ли поход с улицы в урок этого модуля: тогда «назад к модулю» ведёт на карту, а не в список уроков. */
  inLessonOf(moduleId: string): boolean {
    return trip !== null && trip.lessonId != null && trip.moduleId === moduleId
  },
  /** Куда открыть карту: на улицу станции, с которой ушли. null — открыть как обычно. */
  trip: () => trip,
  /** Ушли куда-то ещё (другая вкладка): на улицу возвращать уже не надо. Что было «до» — помним: карта покажет новое. */
  forgetTrip() { trip = null },
  /** Линия «как было перед уходом»: с неё карта начинает, чтобы новое пройденное расцвело на глазах. */
  before(line: LineItem[]): LineItem[] | null {
    if (!seen) return null
    const was = seen
    let changed = false
    const out = line.map((x) => {
      if (x.kind !== 'station' || !was[x.id]) return x
      const keys = new Set(was[x.id].lessons)
      const lessons = x.lessons.map((l) => ({ ...l, passed: l.passed && keys.has(l.key) }))
      const exits = x.exits.map((e) => ({ ...e, done: Math.min(e.done, was[x.id].exits[e.id] ?? e.done) }))
      const done = x.state === 'open' ? lessons.filter((l) => l.passed).length : x.done
      if (done !== x.done || exits.some((e, i) => e.done !== x.exits[i].done)) changed = true
      return { ...x, lessons, exits, done }
    })
    return changed ? out : null
  },
  /** Карта открылась и всё показала: поход закончен. */
  settle() { trip = null; seen = null },
  rememberStation(id: string) { lastStation = id },
  lastStation: () => lastStation,
  /** Урок дошёл до экрана итога (нужно служебной панели стенда: «последний урок станции пройден»). */
  noteResult(moduleId: string, lessonId: number) { finished = { moduleId, lessonId } },
  takeResult() { const f = finished; finished = null; return f },
}
