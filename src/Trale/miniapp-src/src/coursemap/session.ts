import type { LineItem } from './line'
import { stationsOf } from './line'

// Память карты на время работы мини-аппа. Пока идёт урок, экрана карты нет (он снят, холст освобождён),
// поэтому здесь лежит, куда вернуться и что карта показывала в прошлый раз: по разнице она покажет прирост.

export interface CourseTrip {
  stationId: string
  moduleId: string
  /** Урок, в который ушли с улицы; у «старой темы» его нет — там открывается список уроков модуля. */
  lessonId?: number
  /** Нажали «следующий урок»: карта покажет прирост и сама откроет следующий урок (engine/map.js, onward). */
  onward?: boolean
}

/** Что пройдено на каждой станции: ключи уроков и счётчики старых тем. */
type Seen = Record<string, { lessons: string[]; exits: Record<string, number> }>

const seenOf = (line: LineItem[]): Seen => {
  const now: Seen = {}
  for (const s of stationsOf(line)) {
    now[s.id] = { lessons: s.lessons.filter((l) => l.passed).map((l) => l.key), exits: Object.fromEntries(s.exits.map((x) => [x.id, x.done])) }
  }
  return now
}

let trip: CourseTrip | null = null
/** Что карта показывала в прошлый раз (а до первого показа — что было пройдено, когда мини-апп открылся). */
let shown: Seen | null = null
let lastStation: string | null = null
let finished: { moduleId: string; lessonId: number } | null = null

export const courseSession = {
  /** Мини-апп открылся: запоминаем, что уже пройдено. Всё, что прибавится до первого показа карты, она покажет приростом. */
  markOnce(line: LineItem[]) { if (!shown) shown = seenOf(line) },
  /** Карта показала это состояние: следующий прирост считается от него. */
  mark(line: LineItem[]) { shown = seenOf(line) },
  /** С улицы станции ушли в урок или в старую тему. */
  leave(target: CourseTrip) {
    trip = target
    lastStation = target.stationId
    finished = null
  },
  /** С итога урока — на улицу его станции, к этому дому: карта покажет прирост и переедет к следующему уроку. */
  backToStreet(target: CourseTrip) { trip = { ...target, onward: true }; lastStation = target.stationId },
  /** Идёт ли поход с улицы в урок этого модуля: тогда после урока карта откроется на улице, а не сверху. */
  inLessonOf(moduleId: string): boolean {
    return trip !== null && trip.lessonId != null && trip.moduleId === moduleId
  },
  /** Куда открыть карту: на улицу станции, с которой ушли. null — открыть сверху, на карте. */
  trip: () => trip,
  /** Ушли куда-то ещё (другая вкладка, урок не с улицы): на улицу возвращать уже не надо. */
  forgetTrip() { trip = null },
  /** Линия «как карта выглядела в прошлый раз» — если с тех пор что-то прибавилось. С неё карта начинает, чтобы прирост случился на глазах. */
  before(line: LineItem[]): LineItem[] | null {
    if (!shown) return null
    const was = shown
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
  /** Карта открылась там, куда вели: поход закончен. */
  settle() { trip = null },
  rememberStation(id: string) { lastStation = id },
  lastStation: () => lastStation,
  /** Урок дошёл до экрана итога (нужно служебной панели стенда: «последний урок станции пройден»). */
  noteResult(moduleId: string, lessonId: number) { finished = { moduleId, lessonId } },
  takeResult() { const f = finished; finished = null; return f },
}
