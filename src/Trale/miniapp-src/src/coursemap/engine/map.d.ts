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
  /** Рубежи, которые можно сдавать сейчас (коды): у их арок на карточке есть кнопка. */
  exams?: string[]
  /** Нажали кнопку на карточке арки: открыть экзамен. */
  onExam?: (code: string) => void
  /** station — выбрана станция или арка, street — нырок на улицу, lesson / old-topic — тап по дому, exam — кнопка на карточке арки. */
  onEvent?: (name: 'station' | 'street' | 'lesson' | 'old-topic' | 'exam', stationId: string | null, extra?: unknown) => void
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
  /** Сыграть на карте сдачу рубежа: поездка к арке, гирлянды, станции до арки закрываются. false — сейчас нельзя (карта занята). */
  celebrate(code: string): boolean
  /**
   * Дальше после урока: дом на улице загорелся → улица едет к следующему → открывается урок (onOpen). Улица пройдена —
   * праздник на карте, транспорт едет к следующей станции, и урок открывается уже там; впереди несданный рубеж — встаём у его арки.
   * Любое касание останавливает: человек решил сам.
   */
  onward(from: { moduleId: string; lessonId: number }): void
  /** Рубежи, которые карта уже показывает сданными. */
  passedExams(): string[]
  /** Только сборка стенда. */
  lab?: { passExam(code: string): boolean; passed(): string[] }
}
export function createCourseMap(root: HTMLElement, opts: CourseMapOptions): CourseMap
