// Типы сцен уроков (lessonkit/scene).
export interface SceneSize { W: number; H: number; dpr: number }
export type Ctx = CanvasRenderingContext2D
/** Слой поверх кадра (награды): рисует себя и отвечает, движется ли ещё. */
export type Overlay = (g: Ctx, dt: number, time: number, size: SceneSize) => boolean | void
export interface SceneOpts {
  /** Размер сцены поменялся (до paint): здесь считают камеру. */
  layout?(size: SceneSize): void
  /** Неподвижное (земля, стены, мебель): рисуется один раз во внеэкранный слой. Координаты — CSS-пиксели. */
  paint?(g: Ctx, size: SceneSize): void
  /** Кадр: только живые спрайты. Вернуть true, пока что-то движется, — иначе цикл остановится до scene.touch(). */
  frame?(g: Ctx, dt: number, time: number, size: SceneSize): boolean | void
  /** prefers-reduced-motion: без цикла, кадр рисуется сразу при touch(). */
  reduced?: boolean
  /** Потолок devicePixelRatio (по умолчанию 2). */
  dprMax?: number
  className?: string
  destroy?(): void
}
export interface Scene {
  el: HTMLElement
  canvas: HTMLCanvasElement
  size: SceneSize
  overlays: Overlay[]
  /** Что-то изменилось — нарисовать кадр (и продолжать, пока frame отдаёт true). */
  touch(): void
  /** Перерисовать неподвижный слой (поменялось «неподвижное»: зажглись окна, выросла гирлянда). */
  repaint(): void
  layout(): boolean
  destroy(): void
  time(): number
  reduced: boolean
}
export interface SceneStats { frames: number; avg: number; p95: number; push(ms: number): void; reset(): void }
export interface IsoCamera {
  W: number; H: number; s: number; ox: number; oy: number; SIN: number; COS: number
  /** Мир → экран. */
  P(x: number, y: number, z?: number): [number, number]
  /** Экран → мир на земле. */
  inv(X: number, Y: number): [number, number]
}
/** Маленький Бомбора для сцен: 4 направления × 2 кадра шага. */
export interface IsoBombora {
  w: number; h: number
  /** dir: 0 — к зрителю вправо, 1 — к зрителю влево, 2 — от зрителя влево, 3 — от зрителя вправо; step: 0 | 1. */
  frame(dir: number, step: number): HTMLCanvasElement
  /** Нарисовать ногами в точке (X, Y) экрана; k — масштаб. */
  draw(g: Ctx, X: number, Y: number, dir: number, step: number, k?: number): void
}
export interface TownOpts {
  /** Девять мест Батуми 3×3 (ключи мест «По городу») и их картинки (SVG-строки). */
  places: string[]
  icons: string[]
  /** Подписи вывесок: [грузинский, транскрипция]. */
  labels?: ([string, string] | null)[] | null
  /** Названия для кнопок (aria-label). */
  names?: string[]
  /** Кто движется по городу: такси (как в «По городу»), Бомбора пешком или никто. */
  actor?: 'taxi' | 'walker' | null
  /** Для такси: где стоит машина — { x, y, h } (как у makeTaxiScene). */
  car?: { x: number; y: number; h: number; pose?: unknown }
  /** Для Бомборы: у какого места он стоит в начале (номер места 0…8). */
  start?: number
  reduced?: boolean
}
export interface TownScene {
  el: HTMLElement
  /** Невидимые кнопки кварталов (data-i — номер места): по ним нажимает ученик и автоигрок. */
  blks: HTMLButtonElement[]
  /** Бомбора идёт к месту i по тротуарам и оставляет следы. */
  walkTo(i: number): Promise<void>
  /** У какого места Бомбора сейчас. */
  at(): number
  /** Места, где он уже был, по порядку. */
  trail(): number[]
  clearTrail(): void
  /** Отметить место: верно (вывеска подпрыгивает) или нет (качается). */
  mark(i: number, kind: 'ok' | 'bad'): void
  /** Точка вывески места на экране — для наград (bloom, fireworks). */
  pinAt(i: number): [number, number]
  scene: Scene | null
  destroy(): void
}
export interface Rewards {
  /** Кольцо расходится от точки. */
  bloom(x: number, y: number, col?: string): void
  /** Салют из точки. */
  fireworks(x: number, y: number): void
  /** Гирлянда между двумя точками: лампочки зажигаются по очереди. */
  garland(from: [number, number], to: [number, number], bulbs?: number): void
  /** Тёплый свет в окнах: прямоугольник дома на экране. */
  lightWindows(house: { x: number; y: number; w: number; h: number }, n?: number): void
  /** Вечерняя дымка. */
  dusk(on: boolean): void
  /** Конфетти поверх сцены. */
  confettiOver(): void
  clear(): void
}
