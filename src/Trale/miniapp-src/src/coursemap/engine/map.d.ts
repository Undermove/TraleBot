import type { LineItem } from '../line'

export interface CourseMapHouse {
  stationId: string
  kind: 'lesson' | 'exit'
  moduleId: string
  lessonId?: number
  index?: number
}
export interface CourseMapOptions {
  line: LineItem[]
  stats?: { streak: number; xp: number }
  sound?: boolean
  /** Станция, у которой открыть карту (иначе — первая начатая и не пройденная). */
  startAt?: string | null
  /** Открыть сразу улицу станции startAt, у этого дома (вернулись из урока). */
  street?: { moduleId: string; lessonId?: number } | null
  onOpen?: (house: CourseMapHouse) => void
  /** station — выбрана станция или арка, street — нырок на улицу, lesson / old-topic — тап по дому. */
  onEvent?: (name: 'station' | 'street' | 'lesson' | 'old-topic', stationId: string | null, extra?: unknown) => void
  onSound?: (on: boolean) => void
}
export interface CourseMap {
  update(line: LineItem[], o?: { animate?: boolean }): void
  setStats(s: { streak: number; xp: number }): void
  pause(): void
  resume(): void
  destroy(): void
  /** Ручки для сценариев e2e: где что на экране, чем занята карта. */
  hooks: Record<string, (...a: any[]) => any>
  /** Только сборка стенда. */
  lab?: { passExam(code: string): boolean; passed(): string[] }
}
export function createCourseMap(root: HTMLElement, opts: CourseMapOptions): CourseMap
