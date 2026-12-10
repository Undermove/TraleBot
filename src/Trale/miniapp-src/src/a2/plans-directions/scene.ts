// @ts-nocheck — сцена на холсте; подписи того, что отдаётся наружу, — в HouseScene ниже.
/* Фирменная сцена модуля «Туда и обратно» — батумский дом в разрезе (план A2, раздел 10.1).
   Объём здесь работает на смысл: приставка глагола и есть направление в пространстве — в дверь, из двери,
   вверх по лестнице, вниз, по мостику через улицу.

   Устройство (правила раздела 2.3 плана):
   — один <canvas>; неподвижное (небо, двор, дом, лестница, улица, магазин) рисуется один раз в два слоя —
     задний и передний (перила, которые стоят перед героем); кадр кладёт слои и поверх — героев и награды;
   — кадр идёт через requestAnimationFrame, только пока что-то движется; в покое цикл стоит;
   — devicePixelRatio не больше 2, частиц не больше 60;
   — время кадра копится в window.__sceneStats (среднее и 95-й процентиль) — его снимает e2e.
   Общего lessonkit/scene/* в основе пока нет (проверено по origin/feat/a2-base) — всё своё, общий набор не тронут. */
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { DIRS, type Dir } from './data'

export const FH = 4.8 // высота этажа в единицах мира
export type NodeId = 'S' | 'Y' | 'R1' | 'L2' | 'R2' | 'L3' | 'R3' | 'RF' | 'X' | 'SH'
/** Точки, где может стоять герой: [x, y, z] в мире. */
export const NODES: Record<NodeId, [number, number, number]> = {
  S: [16.1, 0, 0.9], Y: [11.2, 0, 0.8], R1: [3.4, 0, 1.3], L2: [8.9, FH, 0.8], R2: [3.4, FH, 1.3],
  L3: [7.5, 2 * FH, 0.8], R3: [3.4, 2 * FH, 1.3], RF: [3.2, 3 * FH, 1.2], X: [20.4, 0, 0.7], SH: [22.3, 0, 2.3],
}
export const NODE_RU: Record<NodeId, string> = { S: 'улица', Y: 'двор', R1: 'комната на первом этаже', L2: 'балкон второго этажа', R2: 'комната на втором этаже', L3: 'третий этаж', R3: 'комната на третьем этаже', RF: 'крыша', X: 'та сторона улицы', SH: 'магазин' }
export type PathKind = 'door' | 'stairs' | 'lift' | 'bridge'
/** Дорожки: дверь (первый узел — снаружи, второй — внутри), лестница и лифт (снизу вверх), мостик. */
export const PATHS: { id: string; kind: PathKind; nodes: NodeId[]; need: number }[] = [
  { id: 'gate', kind: 'door', nodes: ['S', 'Y'], need: 0 },
  { id: 'door1', kind: 'door', nodes: ['Y', 'R1'], need: 0 },
  { id: 'door2', kind: 'door', nodes: ['L2', 'R2'], need: 1 },
  { id: 'door3', kind: 'door', nodes: ['L3', 'R3'], need: 1 },
  { id: 'shop', kind: 'door', nodes: ['X', 'SH'], need: 0 },
  { id: 'stairs', kind: 'stairs', nodes: ['Y', 'L2', 'L3', 'RF'], need: 1 },
  { id: 'lift', kind: 'lift', nodes: ['R1', 'R2', 'R3'], need: 1 },
  { id: 'bridge', kind: 'bridge', nodes: ['S', 'X'], need: 2 },
]
/** Какой узел с какой стройки доступен: крыша — с третьей. */
const NODE_NEED: Partial<Record<NodeId, number>> = { L2: 1, R2: 1, L3: 1, R3: 1, RF: 3 }
export const nodeOpen = (n: NodeId, build: number) => build >= (NODE_NEED[n] ?? 0)

/** Направление хода a → b по дорожке (null — такой дорожки нет). */
export function moveOf(a: NodeId, b: NodeId, build = 9): { path: typeof PATHS[number]; dir: Dir } | null {
  for (const p of PATHS) {
    if (p.need > build) continue
    const i = p.nodes.indexOf(a), j = p.nodes.indexOf(b)
    if (i < 0 || j < 0 || i === j) continue
    const dir: Dir = p.kind === 'bridge' ? 'over' : p.kind === 'door' ? (j > i ? 'in' : 'out') : (j > i ? 'up' : 'down')
    return { path: p, dir }
  }
  return null
}
/** Куда можно дойти из узла одним ходом. */
export const reach = (a: NodeId, build = 9): NodeId[] => (Object.keys(NODES) as NodeId[]).filter((b) => b !== a && nodeOpen(b, build) && moveOf(a, b, build))
/** Откуда прийти в узел to ходом dir (ближайший по дорожке узел). */
export function originOf(to: NodeId, dir: Dir, build = 9): NodeId | null {
  let best: NodeId | null = null, gap = 99
  for (const a of reach(to, build)) {
    const m = moveOf(a, to, build)!
    if (m.dir !== dir) continue
    const g = Math.abs(m.path.nodes.indexOf(a) - m.path.nodes.indexOf(to))
    if (g < gap) { gap = g; best = a }
  }
  return best
}
/** Стройка по номеру урока (с нуля): часть I — двор и первый этаж; с урока 6 — этажи, лестница, лифт;
 *  с урока 8 — мостик; с урока 10 — крыша; часть III — соседний дом и гирлянды. */
export const buildOf = (lesson: number) => lesson < 5 ? 0 : lesson < 7 ? 1 : lesson < 9 ? 2 : lesson < 10 ? 3 : 4
/** Имя хода для автоигрока (план, 10.2). */
export const pathName = (dir: Dir) => ({ in: 'door-in', out: 'door-out', up: 'up', down: 'down', over: 'bridge' })[dir]

// Точки дорожки в мире: по ним идёт герой. Лестница — у задней стены, герой на площадках стоит ближе к нам.
const SX = [14.25, 11.5, 8.75, 6] // где марши лестницы касаются этажей
const BR = (t: number) => [16.6 + t * 3.4, Math.sin(Math.PI * t) * 1.7, 0.9] // мостик-арка
function route(a: NodeId, b: NodeId): number[][] {
  const m = moveOf(a, b); if (!m) return [NODES[a], NODES[b]]
  const A = NODES[a], B = NODES[b]
  if (m.path.kind === 'stairs') {
    const i = m.path.nodes.indexOf(a), j = m.path.nodes.indexOf(b), pts = [A], step = j > i ? 1 : -1
    for (let k = i; k !== j; k += step) {
      const lo = Math.min(k, k + step)
      const foot = [SX[lo], lo * FH, 2.5], top = [SX[lo + 1], (lo + 1) * FH, 2.5]
      if (step > 0) pts.push(foot, top); else pts.push(top, foot)
    }
    return [...pts, B]
  }
  if (m.path.kind === 'lift') return [A, [1.1, A[1], 2.2], [1.1, B[1], 2.2], B]
  if (m.path.kind === 'bridge') { const n = 8, f = a === 'S' ? (t) => t : (t) => 1 - t; return [A, ...Array.from({ length: n + 1 }, (_, k) => BR(f(k / n))), B] }
  if (m.path.id === 'gate') return [A, [15.35, 0, 1.0], B]
  if (m.path.id === 'shop') return [A, [21.4, 0, 1.4], B]
  return [A, [6.2, A[1], 1.6], B] // дверь в стене дома
}

// SVG-куклу рисуем на холсте как картинку. Куклы написаны для вставки в страницу (там допустим повтор атрибута),
// а картинке нужен строгий XML с xmlns и размером — поэтому прогоняем через разбор страницы и сериализацию.
const img = (svg: string) => {
  const i = new Image()
  try {
    const el = new DOMParser().parseFromString(svg, 'text/html').body.firstElementChild!
    const vb = (el.getAttribute('viewBox') ?? '0 0 200 300').split(/\s+/)
    el.setAttribute('width', vb[2]); el.setAttribute('height', vb[3])
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(el))
  } catch { /* останется запасной силуэт */ }
  return i
}
let SPR: { bom: HTMLImageElement; cat: HTMLImageElement } | null = null
const sprites = () => (SPR ??= { bom: img(bomboraBody('happy')), cat: img(catBody('happy')) })

const WALL = ['#F6D8B2', '#CDE6CF', '#DAD3EE'], WALL_D = ['#E2BC8C', '#A9CDB0', '#B9AEDD']
const WOOD = '#B9783C', WOOD_D = '#7C4A1E', STONE = '#E9E0CF', STONE_D = '#B7A98E', TEAL = '#2F8F8A', TEAL_D = '#1F6562', INK = '#3A2A1A'
const GARLAND = ['#F5B820', '#E01A3C', '#1B5FB0', '#3E8E41', '#F28A1E']

export interface HouseScene {
  el: HTMLElement
  /** Невидимые кнопки на местах: их нажимает ученик и автоигрок. */
  btn(n: NodeId): HTMLButtonElement
  size(): { w: number; h: number; u: number }
  at(n: NodeId): [number, number]
  /** Поставить героя: who — 'bom' | 'cat' | 'courier'; style — 'solid' | 'ghost' | 'plan'. */
  actor(id: string, o: { who?: string; node?: NodeId; style?: string; hidden?: boolean; dx?: number }): void
  /** Провести героя по дорожке; цвет следа — цвет приставки. */
  walk(id: string, to: NodeId, o?: { color?: string; fast?: boolean; from?: NodeId }): Promise<void>
  flash(a: NodeId, b: NodeId, color: string): void
  /** Стереть следы «вчерашнего» героя. */
  sweep(): void
  /** Перетаскивание героя пальцем: точка экрана → ближайшая точка дорожек из узла from. */
  drag(id: string, from: NodeId, x: number, y: number): NodeId | null
  release(id: string): void
  light(n: NodeId): void
  cheer(level: number): void
  finish(party?: boolean): void
  setBuild(b: number, animate?: boolean): void
  spin(on: boolean): void
  state(): Record<string, unknown>
  destroy(): void
}

export function makeHouse(host: HTMLElement, o: { build?: number; later?: (fn: () => void, ms: number) => void; tone?: (...a: any[]) => void; reduced?: boolean; view?: NodeId[] } = {}): HouseScene {
  const reduced = !!o.reduced, later = o.later ?? ((f, ms) => setTimeout(f, ms)), tone = o.tone ?? (() => {})
  let build = o.build ?? 4
  const el = document.createElement('div'); el.className = 'hs'
  const cv = document.createElement('canvas'); el.append(cv); host.append(el)
  const ctx = cv.getContext('2d')
  const btns = {}
  for (const n of Object.keys(NODES)) { const b = document.createElement('button'); b.className = 'hs-n'; b.dataset.n = n; b.setAttribute('aria-label', NODE_RU[n]); b.innerHTML = '<i></i>'; el.append(b); btns[n] = b }
  let W = 0, H = 0, u = 14, ox = 0, oy = 0, dpr = 1, back = null, front = null, alive = true
  const P = (x, y, z = 0) => [ox + (x + z * 0.42) * u, oy - (y + z * 0.3) * u]
  const PN = (n) => { const [x, y, z] = NODES[n]; return P(x, y, z) }
  const seen = (n) => { const [x, y] = PN(n); return x > 8 && x < W - 8 && y > 20 && y < H + 4 }
  const S = sprites()

  // ───── рисовалки ─────
  const poly = (c, pts, fill, stroke, lw = 1) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill() } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke() } }
  const line = (c, pts, stroke, lw = 1, dash) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = stroke; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]) }
  // коробка: перед, верх, правый бок
  const box = (c, x0, x1, y0, y1, z0, z1, f, t, s, st = 'rgba(58,42,26,.35)') => {
    poly(c, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], s, st)
    poly(c, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], t, st)
    poly(c, [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], f, st)
  }
  const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g }
  const win = (c, x, y, w, h, z, lit = false) => {
    const [a, b] = [P(x, y + h, z), P(x + w, y, z)]
    c.fillStyle = lit ? '#FFE08A' : grad(c, a[1], b[1], '#BFE3F7', '#EAF6FB'); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1])
    c.strokeStyle = WOOD_D; c.lineWidth = Math.max(1.2, u * 0.12); c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1])
    line(c, [[(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]]], WOOD_D, 1); line(c, [[a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2]], WOOD_D, 1)
  }
  const tree = (c, x, z, k = 1) => {
    const [bx, by] = P(x, 0, z), [tx, ty] = P(x, 3.2 * k, z)
    c.fillStyle = 'rgba(58,36,18,.16)'; c.beginPath(); c.ellipse(bx + u * 0.5, by, u * 1.5 * k, u * 0.35, 0, 0, 7); c.fill()
    line(c, [[bx, by], [tx, ty]], WOOD_D, u * 0.42)
    for (const [dx, dy, r, col] of [[0, -0.6, 1.7, '#3E8E41'], [-1.1, 0.3, 1.2, '#4E9A45'], [1.1, 0.2, 1.3, '#368038'], [0.2, -1.5, 1.1, '#6DB65A']]) { c.fillStyle = col; c.beginPath(); c.arc(tx + dx * u * k, ty + dy * u * k, r * u * k, 0, 7); c.fill() }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(tx - u * 0.6 * k, ty - u * 1.4 * k, u * 0.5 * k, 0, 7); c.fill()
  }
  // леса на месте недостроенного: стойки, настилы, раскосы
  const scaffold = (c, x0, x1, y0, y1) => {
    c.globalAlpha = 0.85
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 3) { line(c, [P(x, y0, 0.2), P(x, y1, 0.2)], '#A8743A', u * 0.16); line(c, [P(x, y0, 2.6), P(x, y1, 2.6)], '#8A5A28', u * 0.12) }
    for (let y = y0 + FH * 0.5; y <= y1 + 0.01; y += FH * 0.5) { poly(c, [P(x0, y, 0.2), P(x1, y, 0.2), P(x1, y, 2.6), P(x0, y, 2.6)], 'rgba(201,138,74,.55)', '#8A5A28'); }
    line(c, [P(x0, y0, 0.2), P(x1, y1, 0.2)], '#A8743A', u * 0.1); line(c, [P(x1, y0, 0.2), P(x0, y1, 0.2)], '#A8743A', u * 0.1)
    c.globalAlpha = 1
  }
  const rail = (c, x0, x1, y, z, col = TEAL) => {
    for (let x = x0; x <= x1 + 0.01; x += 0.55) line(c, [P(x, y, z), P(x, y + 1.05, z)], col, Math.max(1.4, u * 0.11))
    line(c, [P(x0, y + 1.1, z), P(x1, y + 1.1, z)], TEAL_D, Math.max(2, u * 0.2))
  }
  const flight = (c, k) => { // марш лестницы с этажа k на k+1, у задней стены
    const xa = SX[k], xb = SX[k + 1], ya = k * FH, n = 7, dx = (xa - xb) / n, dy = FH / n
    poly(c, [P(xa + 0.3, ya, 3), P(xb, ya + FH, 3), P(xb, ya + FH - 0.5, 3), P(xa + 0.3, ya - 0.0, 3)], STONE_D, null)
    for (let i = 0; i < n; i++) { const x1 = xa - i * dx, y1 = ya + (i + 1) * dy; box(c, x1 - dx, x1, y1 - dy, y1, 2, 3, i % 2 ? '#DCD2BE' : STONE, '#FBF6EA', STONE_D, 'rgba(58,42,26,.25)') }
    line(c, [P(xa, ya + 1.3, 2), P(xb, ya + FH + 1.3, 2)], '#A8361E', Math.max(2, u * 0.2))
    for (let i = 0; i <= n; i += 2) line(c, [P(xa - i * dx, ya + i * dy, 2), P(xa - i * dx, ya + i * dy + 1.3, 2)], '#A8361E', Math.max(1.4, u * 0.11))
  }
  const room = (c, k) => {
    const y = k * FH, top = y + FH - 0.35
    poly(c, [P(0, y, 3), P(6, y, 3), P(6, top, 3), P(0, top, 3)], grad(c, P(0, top, 3)[1], P(0, y, 3)[1], WALL[k], WALL_D[k]), 'rgba(58,42,26,.3)')
    poly(c, [P(0, y, 0), P(0, y, 3), P(0, top, 3), P(0, top, 0)], WALL_D[k], 'rgba(58,42,26,.3)')
    poly(c, [P(0, y, 0), P(6, y, 0), P(6, y, 3), P(0, y, 3)], grad(c, P(0, y, 3)[1], P(0, y, 0)[1], '#C98A4A', '#A56A32'), 'rgba(58,42,26,.3)')
    for (let x = 1.5; x < 6; x += 1.5) line(c, [P(x, y, 0), P(x, y, 3)], 'rgba(110,63,23,.35)', 1)
    win(c, 3.9, y + 1.5, 1.5, 1.8, 3)
    // лифт у задней стены
    if (build >= 1) { const [a, b] = [P(0.35, y + 3.2, 3), P(1.85, y, 3)]; c.fillStyle = grad(c, a[1], b[1], '#E6EDF3', '#9FB0BF'); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.strokeStyle = '#5F7488'; c.lineWidth = 1.4; c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); line(c, [[(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]]], '#5F7488', 1.2)
      c.fillStyle = DIRS.up.color; const [ix, iy] = P(0.8, y + 3.55, 3); c.beginPath(); c.moveTo(ix, iy); c.lineTo(ix + u * 0.25, iy - u * 0.4); c.lineTo(ix + u * 0.5, iy); c.fill()
      c.fillStyle = DIRS.down.color; c.beginPath(); c.moveTo(ix + u * 0.6, iy - u * 0.4); c.lineTo(ix + u * 0.85, iy); c.lineTo(ix + u * 1.1, iy - u * 0.4); c.fill() }
    // мебель: у каждого этажа своя
    if (k === 0) { box(c, 2.3, 3.6, y, y + 0.9, 2.2, 2.9, '#C4472C', '#E86A4A', '#8A2C18'); box(c, 2.3, 2.5, y, y + 1.5, 2.2, 2.9, '#C4472C', '#E86A4A', '#8A2C18') }
    if (k === 1) { box(c, 2.4, 3.7, y + 0.9, y + 1.05, 2.1, 2.9, WOOD, '#D9A066', WOOD_D); line(c, [P(2.6, y, 2.5), P(2.6, y + 0.9, 2.5)], WOOD_D, u * 0.14); line(c, [P(3.5, y, 2.5), P(3.5, y + 0.9, 2.5)], WOOD_D, u * 0.14); const [vx, vy] = P(3.05, y + 1.05, 2.5); c.fillStyle = '#E01A3C'; c.beginPath(); c.arc(vx, vy - u * 0.5, u * 0.28, 0, 7); c.fill(); line(c, [[vx, vy], [vx, vy - u * 0.4]], '#3E8E41', 1.5) }
    if (k === 2) { box(c, 2.3, 3.7, y, y + 0.7, 2.0, 2.9, '#E7EEF7', '#FFFFFF', '#B9C6D8'); box(c, 2.3, 2.7, y + 0.7, y + 0.95, 2.1, 2.8, '#fff', '#fff', '#D5DEEA') }
    const [lx, ly] = P(5.0, top, 1.5); line(c, [[lx, ly], [lx, ly + u * 0.7]], INK, 1); c.fillStyle = '#F5B820'; c.beginPath(); c.moveTo(lx - u * 0.45, ly + u * 1.2); c.lineTo(lx, ly + u * 0.6); c.lineTo(lx + u * 0.45, ly + u * 1.2); c.fill()
    // перекрытие над комнатой и стена с дверью (её наружная сторона смотрит на балкон)
    box(c, -0.25, 6.25, top, y + FH, 0, 3, '#F3E7D2', '#FBF6EA', STONE_D)
    poly(c, [P(6, y, 0), P(6, y, 3), P(6, top, 3), P(6, top, 0)], WALL_D[k], 'rgba(58,42,26,.4)')
    poly(c, [P(6, y, 1.0), P(6, y, 2.2), P(6, y + 3.1, 2.2), P(6, y + 3.1, 1.0)], '#3A2412', WOOD_D, Math.max(1.5, u * 0.16))
    poly(c, [P(6, y, 2.2), P(6.55, y, 2.55), P(6.55, y + 3.1, 2.55), P(6, y + 3.1, 2.2)], WOOD, WOOD_D)
    box(c, 5.78, 6, y, top, 0, 0.001, '#FBF1DE', '#FBF1DE', WALL_D[k])
  }

  function paintLayers(night) {
    const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x] }
    let c, back, front
    ;[back, c] = mk()
    // небо, солнце, облака, море и горы вдали (ночное небо дорисуем позади уже затемнённой картинки)
    const gy = P(0, 0, 4.2)[1]
    if (!night) {
      c.fillStyle = grad(c, 0, gy, '#9FD3F2', '#EAF6FB'); c.fillRect(0, 0, W, gy)
      c.fillStyle = '#FFE680'; c.beginPath(); c.arc(W * 0.86, Math.max(u * 2.2, gy * 0.14), u * 1.3, 0, 7); c.fill()
      c.fillStyle = 'rgba(255,255,255,.85)'; for (const [fx, fy, r] of [[0.58, 0.12, 1.1], [0.64, 0.1, 1.5], [0.7, 0.13, 1.0], [0.3, 0.06, 0.9], [0.35, 0.05, 1.2]]) { c.beginPath(); c.ellipse(W * fx, Math.max(u, gy * fy + u), r * u * 1.3, r * u * 0.6, 0, 0, 7); c.fill() }
    }
    c.fillStyle = '#9CC3A0'; c.beginPath(); c.moveTo(0, gy); for (let x = 0; x <= W; x += W / 12) c.lineTo(x, gy - u * (1.6 + 1.2 * Math.sin(x / W * 7 + 1))); c.lineTo(W, gy); c.fill()
    c.fillStyle = grad(c, gy - u * 0.9, gy, '#5FA8D3', '#8CC6E6'); c.fillRect(0, gy - u * 0.9, W, u * 0.9)
    // земля: тротуар, двор плиткой, улица
    c.fillStyle = grad(c, gy, H, '#E7DCC6', '#D3C5A8'); c.fillRect(0, gy, W, H - gy)
    poly(c, [P(-1, 0, -4), P(15.3, 0, -4), P(15.3, 0, 3.6), P(-1, 0, 3.6)], '#EDE4D0', null)
    for (let x = 6.5; x < 15.3; x += 1.25) line(c, [P(x, 0, -1.5), P(x, 0, 3.6)], 'rgba(142,127,99,.35)', 1)
    for (let z = -1; z < 3.6; z += 1.15) line(c, [P(6, 0, z), P(15.3, 0, z)], 'rgba(142,127,99,.35)', 1)
    poly(c, [P(17, 0, -6), P(19.6, 0, -6), P(19.6, 0, 9), P(17, 0, 9)], grad(c, gy, H, '#8C97A6', '#6B7584'), null)
    for (let z = -5; z < 9; z += 1.6) line(c, [P(18.3, 0, z), P(18.3, 0, z + 0.8)], 'rgba(255,255,255,.8)', Math.max(1.5, u * 0.14))
    // дальний план: соседний дом (часть III), дерево во дворе, забор
    if (build >= 4) { box(c, 20.2, 24.6, 0, 9.5, 5.2, 7.5, '#F2C7B8', '#C4472C', '#D9A493'); for (const yy of [1.2, 4.2, 7]) for (const xx of [20.9, 22.9]) win(c, xx, yy, 1.1, 1.5, 5.2, true); box(c, 19.9, 24.9, 9.5, 9.9, 5, 7.7, '#C4472C', '#E86A4A', '#8A2C18') }
    box(c, 6.3, 15.3, 0, 1.5, 3.6, 3.75, '#E7C9A0', '#F6E3C4', '#C49A5E')
    tree(c, 13.6, 3.1)
    // магазин через улицу — тоже в разрезе
    box(c, 19.9, 24.3, 0, 4.4, 3.4, 3.5, '#FFF0D6', '#FFF0D6', '#E2BE86')
    poly(c, [P(19.9, 0, 1.4), P(19.9, 0, 3.4), P(19.9, 4.4, 3.4), P(19.9, 4.4, 1.4)], '#EBCF9E', 'rgba(58,42,26,.3)')
    poly(c, [P(19.9, 0, 1.4), P(24.3, 0, 1.4), P(24.3, 0, 3.4), P(19.9, 0, 3.4)], '#D9C3A0', 'rgba(58,42,26,.3)')
    for (const yy of [1.2, 2.3, 3.3]) { box(c, 21.3, 24, yy, yy + 0.14, 3.0, 3.4, WOOD, '#D9A066', WOOD_D); for (let x = 21.5; x < 23.9; x += 0.55) { c.fillStyle = GARLAND[Math.round(x * 7 + yy * 3) % 5]; const [px, py] = P(x, yy + 0.14, 3.1); c.fillRect(px, py - u * 0.55, u * 0.34, u * 0.55) } }
    box(c, 19.7, 24.5, 4.4, 4.9, 1.2, 3.5, '#E01A3C', '#F2637A', '#A8122C')
    for (let x = 19.9; x < 24.4; x += 0.9) poly(c, [P(x, 4.4, 1.2), P(x + 0.45, 4.4, 1.2), P(x + 0.45, 3.9, 0.9), P(x, 3.9, 0.9)], '#fff', null)
    // дом: этажи, которые уже построены; остальное — в лесах
    const floors = build >= 1 ? 3 : 1
    for (let k = 0; k < floors; k++) room(c, k)
    if (build >= 1) {
      // балконы-галереи на столбах, лестница у задней стены
      for (const k of [1, 2]) { const xr = SX[k]; box(c, 6, xr, k * FH - 0.35, k * FH, 0, 3, '#F3E7D2', '#FBF6EA', STONE_D); rail(c, 6.3, xr, k * FH, 3) }
      for (const k of [0, 1, 2]) flight(c, k)
      for (const [x, k] of [[11.2, 1], [8.45, 2]]) box(c, x, x + 0.3, (k - 1) * FH, k * FH - 0.35, 0.1, 0.4, '#FBF6EA', '#fff', STONE_D)
      box(c, 8.45, 8.75, 0, FH - 0.35, 2.6, 2.9, '#FBF6EA', '#fff', STONE_D)
    } else scaffold(c, 0, 6, FH, 3 * FH)
    if (build >= 3) {
      // крыша-терраса: парапет, труба, антенна, горшки
      box(c, -0.3, 6.3, 3 * FH, 3 * FH + 0.5, 2.7, 3, '#C4472C', '#E86A4A', '#8A2C18'); box(c, -0.3, 0, 3 * FH, 3 * FH + 0.5, 0, 2.7, '#C4472C', '#E86A4A', '#8A2C18')
      box(c, 0.6, 1.4, 3 * FH, 3 * FH + 1.9, 2.0, 2.7, '#E2BE86', '#F6E3C4', '#C49A5E'); box(c, 0.45, 1.55, 3 * FH + 1.9, 3 * FH + 2.2, 1.9, 2.8, '#C4472C', '#E86A4A', '#8A2C18')
      line(c, [P(5.2, 3 * FH + 0.5, 2.8), P(5.2, 3 * FH + 3, 2.8)], INK, 1.5); line(c, [P(4.6, 3 * FH + 2.9, 2.8), P(5.8, 3 * FH + 2.9, 2.8)], INK, 1.5); line(c, [P(4.8, 3 * FH + 2.5, 2.8), P(5.6, 3 * FH + 2.5, 2.8)], INK, 1.5)
    } else if (build >= 1) scaffold(c, 0, 6, 3 * FH, 3 * FH + 2.2)
    // ворота двора: столбы и арка
    box(c, 15.2, 15.5, 0, 3.4, 2.3, 2.7, '#E2BE86', '#F6E3C4', '#C49A5E')
    if (build >= 2) { // мостик: настил-арка
      for (let i = 0; i < 12; i++) { const a = BR(i / 12), b = BR((i + 1) / 12); poly(c, [P(a[0], a[1], 0.2), P(b[0], b[1], 0.2), P(b[0], b[1], 1.7), P(a[0], a[1], 1.7)], i % 2 ? '#E9E0CF' : '#F4ECDD', 'rgba(58,42,26,.3)') }
      for (let i = 0; i <= 12; i += 2) { const a = BR(i / 12); line(c, [P(a[0], a[1], 1.7), P(a[0], a[1] + 1.1, 1.7)], '#A8361E', Math.max(1.4, u * 0.11)) }
      line(c, Array.from({ length: 13 }, (_, i) => { const a = BR(i / 12); return P(a[0], a[1] + 1.1, 1.7) }), '#C4472C', Math.max(2, u * 0.2))
    }
    if (night) {
      // вечер: всё нарисованное уходит в синюю полутень, позади — тёмное небо со звёздами и луной
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = grad(c, 0, H, 'rgba(14,22,70,.62)', 'rgba(26,24,74,.7)'); c.fillRect(0, 0, W, H)
      c.globalCompositeOperation = 'destination-over'
      const mx = W * 0.86, my = Math.max(u * 2.2, gy * 0.14)
      c.fillStyle = '#FFF6D2'; c.beginPath(); c.arc(mx, my, u * 1.1, 0, 7); c.fill()
      const halo = c.createRadialGradient(mx, my, u * 0.8, mx, my, u * 4.5); halo.addColorStop(0, 'rgba(255,246,210,.38)'); halo.addColorStop(1, 'rgba(255,246,210,0)'); c.fillStyle = halo; c.beginPath(); c.arc(mx, my, u * 4.5, 0, 7); c.fill()
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * gy * 0.92, r = 0.5 + rnd() * 1.2; c.fillStyle = `rgba(255,255,255,${0.45 + rnd() * 0.55})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
      c.fillStyle = grad(c, 0, gy, '#070B2C', '#3A3378'); c.fillRect(0, 0, W, gy)
      c.fillStyle = '#1B1A44'; c.fillRect(0, gy, W, H - gy)
      c.globalCompositeOperation = 'source-over'
    }
    // передний слой: то, что стоит перед героем
    ;[front, c] = mk()
    if (build >= 1) for (const k of [1, 2]) rail(c, 6.3, SX[k], k * FH, 0)
    if (build >= 3) rail(c, 0, 6.2, 3 * FH, 0, '#C4472C')
    box(c, 15.2, 15.5, 0, 3.4, -0.4, 0, '#E2BE86', '#F6E3C4', '#C49A5E')
    line(c, [P(15.35, 3.4, -0.2), P(15.35, 4.2, 1.2), P(15.35, 3.4, 2.5)], TEAL_D, Math.max(2, u * 0.22))
    if (build >= 2) {
      const arc = Array.from({ length: 13 }, (_, i) => { const a = BR(i / 12); return P(a[0], a[1], 0.2) })
      c.beginPath(); arc.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); const inner = Array.from({ length: 11 }, (_, i) => { const t = 0.08 + 0.84 * (1 - i / 10); return P(16.6 + t * 3.4, Math.sin(Math.PI * t) * 1.7 - 0.55, 0.2) }); inner.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = STONE; c.fill(); c.strokeStyle = STONE_D; c.lineWidth = 1; c.stroke()
      for (let i = 0; i <= 12; i += 2) { const a = BR(i / 12); line(c, [P(a[0], a[1], 0.2), P(a[0], a[1] + 1.1, 0.2)], '#A8361E', Math.max(1.4, u * 0.11)) }
      line(c, Array.from({ length: 13 }, (_, i) => { const a = BR(i / 12); return P(a[0], a[1] + 1.1, 0.2) }), '#C4472C', Math.max(2, u * 0.2))
    }
    // фонарь под аркой ворот
    { const [lx, ly] = P(15.35, 4.2, 1.2); line(c, [[lx, ly], [lx, ly + u * 0.5]], INK, 1.2); c.fillStyle = '#FFE08A'; c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.rect(lx - u * 0.28, ly + u * 0.5, u * 0.56, u * 0.7); c.fill(); c.stroke() }
    if (night) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(14,22,70,.6)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over' }
    return [back, front]
  }
  let nBack = null, nFront = null
  function paint() { ;[back, front] = paintLayers(false); nBack = nFront = null; if (duskTo > 0 || dusk > 0) [nBack, nFront] = paintLayers(true) }

  // ───── живое: герои, след, окна, соседи, гирлянды, частицы ─────
  const actors = {}
  let trail = null, flashes = [], lit = {}, cheerLv = 0, dusk = 0, duskTo = 0, garland = 0, parts = [], t0 = performance.now(), spinning = false, liftAt = null, pop = 0, wave = 0, raf = 0
  const footprints = []
  const stats = { times: [], frames: 0, avg: 0, p95: 0, reset() { this.times = []; this.frames = 0; this.avg = 0; this.p95 = 0 } }
  try { window.__sceneStats = stats } catch {}

  function drawActor(a, now) {
    if (a.hidden) return
    const [x, y] = a.pos, h = u * (a.who === 'cat' ? 2.1 : 3.0), bob = a.walking ? Math.abs(Math.sin(now / 90)) * u * 0.18 : 0
    ctx.save(); ctx.translate(x, y - bob)
    if (a.style !== 'solid') { ctx.globalAlpha = a.style === 'ghost' ? 0.5 : 0.72; ctx.strokeStyle = a.style === 'ghost' ? '#7A6B52' : '#1B5FB0'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(0, -h * 0.5, h * 0.42, h * 0.6, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]) }
    ctx.fillStyle = 'rgba(58,36,18,.22)'; ctx.beginPath(); ctx.ellipse(0, bob, h * 0.26, h * 0.07, 0, 0, 7); ctx.fill()
    if (a.face < 0) ctx.scale(-1, 1)
    if (a.walking) ctx.rotate(Math.sin(now / 90) * 0.07)
    const im = a.who === 'cat' ? S.cat : S.bom, w = h * (a.who === 'cat' ? 0.8 : 0.667)
    if (im.complete && im.naturalWidth) ctx.drawImage(im, -w / 2, -h * 0.985, w, h)
    else { ctx.fillStyle = a.who === 'cat' ? '#9AA0A6' : '#B9783C'; ctx.beginPath(); ctx.ellipse(0, -h * 0.5, w * 0.4, h * 0.5, 0, 0, 7); ctx.fill() }
    if (a.who === 'courier') { // курьер: жёлтая кепка и коробка
      ctx.fillStyle = '#F5B820'; ctx.strokeStyle = '#8A5A0C'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -h * 0.93, w * 0.36, h * 0.07, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillRect(0, -h * 0.94, w * 0.5, h * 0.035)
      ctx.fillStyle = '#C98A4A'; ctx.fillRect(w * 0.12, -h * 0.42, w * 0.5, h * 0.2); ctx.strokeRect(w * 0.12, -h * 0.42, w * 0.5, h * 0.2)
    }
    ctx.restore()
  }
  // тёплый свет с ореолом — складывается с картинкой, поэтому светит и в темноте
  const glow = (x, y, r, a, col = '255,214,110') => { if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${Math.min(1, a)})`); g.addColorStop(0.45, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over' }
  // салют: крупные вспышки-шары из лучей (до трёх разом, 16 лучей в каждой)
  let works = []
  const RGB = ['255,200,60', '255,90,120', '120,190,255', '140,230,140', '255,160,70']
  const drawWorks = (dt) => { works = works.filter((f) => { f.t += dt; const k = f.t / f.life; if (k >= 1) return false; if (k < 0) return true
    const e = 1 - Math.pow(1 - k, 3), R = f.r * e, a = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4
    if (k < 0.25) glow(f.x, f.y, f.r * 0.9, (1 - k / 0.25) * 0.8, f.c)
    for (let i = 0; i < 16; i++) { const ang = i / 16 * Math.PI * 2 + f.rot, rr = R * (i % 2 ? 1 : 0.62), x = f.x + Math.cos(ang) * rr, y = f.y + Math.sin(ang) * rr + k * k * f.r * 0.28
      const x2 = f.x + Math.cos(ang) * rr * 0.5, y2 = f.y + Math.sin(ang) * rr * 0.5 + k * k * f.r * 0.14; ctx.globalAlpha = a * 0.85; ctx.strokeStyle = `rgb(${f.c})`; ctx.lineWidth = Math.max(2, u * 0.2); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke(); ctx.globalAlpha = 1
      glow(x, y, u * 1.5, a, f.c); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, Math.max(2, u * 0.24), 0, 7); ctx.fill(); ctx.globalAlpha = 1 }
    return true }); return works.length > 0 }
  const person = (x, y, col, now, k) => { // сосед: машет рукой
    const s = u * 0.9, sw = Math.sin(now / 160 + k) * 0.5
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x - s * 0.5, y - s * 0.9); ctx.arc(x, y - s * 0.9, s * 0.5, Math.PI, 0); ctx.lineTo(x + s * 0.5, y); ctx.fill()
    ctx.fillStyle = '#F6D3B0'; ctx.beginPath(); ctx.arc(x, y - s * 1.75, s * 0.42, 0, 7); ctx.fill()
    ctx.strokeStyle = col; ctx.lineWidth = s * 0.22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + s * 0.4, y - s * 1.1); ctx.lineTo(x + s * (0.9 + sw * 0.3), y - s * (1.9 + sw * 0.2)); ctx.stroke()
  }

  function frame(now) {
    raf = 0; if (!alive) return
    const f0 = performance.now(), dt = Math.min(50, now - t0); t0 = now
    let busy = spinning
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    if (pop > 0) { pop = Math.max(0, pop - dt / 500); const s = 1 + Math.sin(pop * Math.PI) * 0.03; ctx.translate(W / 2, oy); ctx.scale(s, s); ctx.translate(-W / 2, -oy); busy = true }
    ctx.drawImage(back, 0, 0, W, H)
    if (dusk > 0.01 && nBack) { ctx.globalAlpha = dusk; ctx.drawImage(nBack, 0, 0, W, H); ctx.globalAlpha = 1 }
    // окна светятся: этаж, куда дошёл герой; вечером — все
    for (const k of [0, 1, 2]) { const a = Math.max(lit[k] ?? 0, dusk); if (a > 0.02 && (k === 0 || build >= 1)) { ctx.globalAlpha = a; const [p, q] = [P(3.9, k * FH + 3.3, 3), P(5.4, k * FH + 1.5, 3)]; ctx.fillStyle = '#FFD75A'; ctx.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); ctx.globalAlpha = 1; glow((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, u * 2.4, a * 0.4) } if (lit[k] > 0 && !duskTo) { lit[k] = Math.max(0, lit[k] - dt / 2600); busy = true } }
    // кабина лифта
    if (liftAt != null) { const [p, q] = [P(0.45, liftAt + 3.1, 3), P(1.75, liftAt, 3)]; ctx.fillStyle = '#FFF3C4'; ctx.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); ctx.strokeStyle = '#5F7488'; ctx.lineWidth = 2; ctx.strokeRect(p[0], p[1], q[0] - p[0], q[1] - p[1]) }
    // подсветка дорожек: верная — цветом приставки
    flashes = flashes.filter((f) => { f.t += dt; const k = f.t / f.ms; if (k >= 1) return false; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.strokeStyle = f.color; ctx.lineWidth = u * 0.55; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([u * 0.7, u * 0.6]); ctx.lineDashOffset = -f.t / 30; ctx.beginPath(); f.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; busy = true; return true })
    // след героя: ступени и дорожка загораются по пути
    if (trail) { trail.age += dt; const a = trail.done ? Math.max(0, 1 - (trail.age - trail.doneAt) / 1400) : 1; if (a <= 0) trail = null; else { ctx.globalAlpha = a * 0.85; ctx.fillStyle = trail.color; for (const [x, y] of trail.dots) { ctx.beginPath(); ctx.ellipse(x, y, u * 0.34, u * 0.15, 0, 0, 7); ctx.fill() } ctx.globalAlpha = 1; busy = true } }
    for (const p of footprints) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#7A6B52'; ctx.beginPath(); ctx.ellipse(p[0], p[1], u * 0.2, u * 0.1, 0.4, 0, 7); ctx.fill(); ctx.globalAlpha = 1 }
    // соседи на балконах и бельё-флажки (серия из трёх)
    if (cheerLv > 0 && build >= 1) {
      wave += dt; busy = true
      const [ax, ay] = P(9.6, FH, 2.2), [bx, by] = P(7.0, 2 * FH, 2.2)
      person(ax, ay, '#1B5FB0', now, 0); if (cheerLv > 1) person(bx, by, '#E01A3C', now, 2)
      const a = P(6.3, 2 * FH + 2.4, 0.2), b = P(13.6, 3.6, 3.1)
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + u * 1.2, b[0], b[1]); ctx.stroke()
      for (let i = 1; i < 7; i++) { const t = i / 7, x = (1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * (a[0] + b[0]) / 2 + t * t * b[0], y = (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * ((a[1] + b[1]) / 2 + u * 1.2) + t * t * b[1], sw = Math.sin(now / 300 + i) * u * 0.12
        ctx.fillStyle = GARLAND[i % 5]; ctx.beginPath(); ctx.moveTo(x - u * 0.3, y); ctx.lineTo(x + u * 0.3, y); ctx.lineTo(x + u * 0.25 + sw, y + u * 0.85); ctx.lineTo(x - u * 0.25 + sw, y + u * 0.85); ctx.fill() }
    }
    // герои — по глубине: кто ниже на экране, тот ближе
    const list = Object.values(actors).sort((a, b) => a.pos[1] - b.pos[1])
    for (const a of list) { if (a.walking) busy = true; drawActor(a, now) }
    ctx.drawImage(front, 0, 0, W, H)
    // вечер: дымка, гирлянда на крыше зажигается по лампочке
    if (dusk !== duskTo) { dusk += Math.sign(duskTo - dusk) * Math.min(Math.abs(duskTo - dusk), dt / 900); busy = true }
    if (dusk > 0.01) {
      if (nFront) { ctx.globalAlpha = dusk; ctx.drawImage(nFront, 0, 0, W, H); ctx.globalAlpha = 1 }
      // свет рисуется поверх вечера: окна, комнаты, фонарь у ворот, витрина магазина
      for (const k of [0, 1, 2]) if (k === 0 || build >= 1) { const [wx, wy] = P(4.65, k * FH + 2.4, 3); glow(wx, wy, u * 4.2, dusk * 0.55); const [rx, ry] = P(3.2, k * FH + 1.2, 1.5); glow(rx, ry, u * 3.4, dusk * 0.28) }
      { const [lx, ly] = P(15.35, 4.2, 1.2); ctx.globalAlpha = dusk; ctx.fillStyle = '#FFE9A0'; ctx.fillRect(lx - u * 0.28, ly + u * 0.5, u * 0.56, u * 0.7); ctx.globalAlpha = 1; glow(lx, ly + u * 0.85, u * 3.6, dusk * 0.7) }
      { const [sx, sy] = P(22.2, 2.2, 2.6); glow(sx, sy, u * 3.6, dusk * 0.4) }
      if (build >= 4) for (const yy of [1.2, 4.2, 7]) for (const xx of [20.9, 22.9]) { const [gx, gy2] = P(xx + 0.55, yy + 0.75, 5.2); glow(gx, gy2, u * 1.6, dusk * 0.5) }
      const n = 14; if (garland < n) { garland = Math.min(n, garland + dt / 110); busy = true }
      const yTop = build >= 3 ? 3 * FH + 2.6 : build >= 1 ? 3 * FH + 0.4 : FH + 0.4, a = P(-0.2, yTop, 0), b = P(6.3, yTop, 0)
      ctx.strokeStyle = 'rgba(21,16,10,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + u * 1.4, b[0], b[1]); ctx.stroke()
      for (let i = 0; i < Math.floor(garland); i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + 4 * t * (1 - t) * u * 0.7, tw = 0.75 + 0.25 * Math.sin(now / 200 + i * 1.7); ctx.globalAlpha = 0.3 * tw; ctx.fillStyle = GARLAND[i % 5]; ctx.beginPath(); ctx.arc(x, y, u * 0.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, u * 0.22, 0, 7); ctx.fill() }
      if (duskTo > 0) busy = true }
    if (works.length && drawWorks(dt)) busy = true
    // частицы (не больше 60): искры хода
    parts = parts.filter((p) => { p.t += dt; if (p.t > p.life) return false; p.vy += 0.0006 * dt * u; p.x += p.vx * dt; p.y += p.vy * dt; ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; busy = true; return true })
    const ft = performance.now() - f0
    stats.times.push(ft); if (stats.times.length > 240) stats.times.shift(); stats.frames++
    if (stats.frames % 10 === 0) { const s = [...stats.times].sort((a, b) => a - b); stats.avg = s.reduce((a, b) => a + b, 0) / s.length; stats.p95 = s[Math.min(s.length - 1, Math.floor(s.length * 0.95))] }
    if (busy) kick()
  }
  const kick = () => { if (!raf && alive) raf = requestAnimationFrame(frame) }
  const sparks = (x, y, n, color, power = 1) => { if (reduced) return; for (let i = 0; i < n && parts.length < 60; i++) { const a = Math.random() * 7, v = (0.04 + Math.random() * 0.1) * power; parts.push({ x, y, vx: Math.cos(a) * v * u / 10, vy: Math.sin(a) * v * u / 10 - 0.03 * u / 10, t: 0, life: 600 + Math.random() * 500, r: 1.5 + Math.random() * 2.2, c: color ?? GARLAND[i % 5] }) } }

  function layout() {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return
    W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1)
    // камера: по ширине — места, где идёт игра (o.view), по высоте — весь дом до крыши; сцена занимает всё место под фразой
    let x0 = -1, xw = 26.4
    const sceneH = 3 * FH + 3.4
    if (o.view?.length) {
      const xs = o.view.map((n) => NODES[n][0])
      const inHouse = o.view.some((n) => NODES[n][0] < 10 && n !== 'Y')
      x0 = inHouse ? -0.8 : Math.max(-0.8, Math.min(...xs) - 3.0)
      const x1 = Math.min(25.4, Math.max(...xs) + 2.0)
      xw = Math.max(12, x1 - x0); if (x0 + xw > 25.4) x0 = Math.max(-1, 25.4 - xw)
    }
    u = Math.min(W / xw, (H - 8) / (sceneH + 3.4))
    ox = (W - xw * u) / 2 - x0 * u
    oy = H - Math.max(2.6 * u, (H - sceneH * u) * 0.36)
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'
    paint()
    for (const n of Object.keys(NODES)) { const [x, y] = PN(n), b = btns[n], s = Math.max(40, u * 3.1); b.style.width = b.style.height = s + 'px'; b.style.left = x - s / 2 + 'px'; b.style.top = y - s * 0.78 + 'px'; b.hidden = !nodeOpen(n, build) || !seen(n) }
    for (const a of Object.values(actors)) if (!a.walking) { const [x, y] = PN(a.node); a.pos = [x + (a.dx ?? 0) * u, y] }
    kick()
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null
  ro?.observe(el); layout()
  S.bom.addEventListener('load', kick); S.cat.addEventListener('load', kick)

  const home = (a) => { const [x, y] = PN(a.node); return [x + (a.dx ?? 0) * u, y] }
  const screenRoute = (a, b) => route(a, b).map(([x, y, z]) => P(x, y, z))
  // ближайшая точка ломаной к точке экрана
  const nearest = (pts, x, y) => { let best = null; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), px = ax + dx * t, py = ay + dy * t, d = Math.hypot(px - x, py - y); if (!best || d < best.d) best = { d, p: [px, py] } } return best }

  const api: HouseScene = {
    el,
    btn: (n) => btns[n],
    size: () => ({ w: W, h: H, u }),
    at: (n) => PN(n),
    actor(id, { who, node, style, hidden, dx }) {
      const a = (actors[id] ??= { who: 'bom', node: 'Y', pos: PN('Y'), style: 'solid', face: 1, walking: false, hidden: false })
      if (who) a.who = who; if (style) a.style = style; if (hidden !== undefined) a.hidden = hidden
      if (dx !== undefined) a.dx = dx
      if (node) { a.node = node; a.pos = home(a); a.walking = false }
      kick()
    },
    walk(id, to, { color, fast, from } = {}) {
      const a = actors[id]; if (!a) return Promise.resolve()
      const start = from ?? a.node, pts = screenRoute(start, to), m = moveOf(start, to)
      // начинаем с той точки дорожки, где героя отпустил палец
      const near = nearest(pts, a.pos[0], a.pos[1]); let seg = 0
      if (near && from === undefined) { for (let i = 0; i < pts.length - 1; i++) { const n2 = nearest([pts[i], pts[i + 1]], a.pos[0], a.pos[1]); if (Math.abs(n2.d - near.d) < 0.5) { seg = i; break } } pts.splice(0, seg + 1, near.p) } else a.pos = pts[0]
      a.walking = true; trail = color ? { color, dots: [], age: 0, done: false, doneAt: 0 } : trail
      const speed = (fast || window.__fast ? 3 : 1) * u * (m?.path.kind === 'lift' ? 0.011 : 0.0085)
      if (reduced) { a.pos = PN(to); a.node = to; a.walking = false; kick(); return Promise.resolve() }
      return new Promise((res) => {
        let i = 0, last = performance.now(), gap = 0, fgap = 0
        const lift = m?.path.kind === 'lift'
        const step = () => {
          if (!alive) return res()
          const now = performance.now(); let d = Math.min(60, now - last) * speed; last = now
          while (d > 0 && i < pts.length - 1) { const [tx, ty] = pts[i + 1], dx = tx - a.pos[0], dy = ty - a.pos[1], L = Math.hypot(dx, dy); if (Math.abs(dx) > 0.5) a.face = dx > 0 ? 1 : -1
            if (L <= d) { a.pos = [tx, ty]; d -= L; i++ } else { a.pos = [a.pos[0] + dx / L * d, a.pos[1] + dy / L * d]; gap += d; fgap += d; d = 0 } }
          if (lift) { const mid = i === 1; a.hidden = mid; liftAt = mid ? NODES[start][1] + (NODES[to][1] - NODES[start][1]) * (1 - Math.hypot(pts[2][0] - a.pos[0], pts[2][1] - a.pos[1]) / (Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]) || 1)) : null }
          if (trail && color && gap > u * 0.8) { gap = 0; trail.dots.push([a.pos[0], a.pos[1]]); if (trail.dots.length % 2 === 0) tone(520 + trail.dots.length * 28, 0.04, 'triangle', 0.035) }
          if (a.style === 'ghost' && fgap > u * 0.7 && footprints.length < 40) { fgap = 0; footprints.push([a.pos[0], a.pos[1]]) }
          kick()
          if (i >= pts.length - 1) { a.node = to; a.walking = false; a.hidden = false; liftAt = null; if (trail) { trail.done = true; trail.doneAt = trail.age } kick(); return res() }
          requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      })
    },
    sweep() { footprints.length = 0; kick() },
    flash(a, b, color) { flashes.push({ pts: screenRoute(a, b), color, t: 0, ms: 1300 }); kick() },
    drag(id, from, x, y) {
      const a = actors[id]; if (!a) return null
      let best = null
      for (const n of reach(from, build)) { const r = nearest(screenRoute(from, n), x, y); if (r && (!best || r.d < best.d)) best = { ...r, n } }
      if (!best) return null
      a.pos = best.p; a.walking = true; kick()
      // куда героя дотащили: узел, к которому он ближе всего (свой — значит, никуда)
      let hit = null, hd = u * 2.4
      for (const n of reach(from, build)) { const [nx, ny] = PN(n), d = Math.hypot(nx - a.pos[0], ny - a.pos[1]); if (d < hd) { hd = d; hit = n } }
      return hit
    },
    release(id) { const a = actors[id]; if (a) { a.walking = false; a.pos = home(a); kick() } },
    light(n) { const k = Math.round(NODES[n][1] / FH); if (k < 3) lit[k] = 1; const [x, y] = PN(n); sparks(x, y - u, 10); kick() },
    cheer(level) { cheerLv = level; if (level && build >= 1) { const [x, y] = P(9.6, FH + 1.5, 2.2); sparks(x, y, 14) } kick() },
    finish(party) {
      duskTo = 1; garland = 0; pop = 1
      ;[523, 659, 784, 1047, 1319].forEach((f, i) => later(() => tone(f, 0.22, 'triangle', 0.07), 300 + i * 140))
      if (!nBack) [nBack, nFront] = paintLayers(true)
      if (party && !reduced) [0, 1, 2, 3, 4, 5, 6].forEach((i) => later(() => { if (!alive) return; works.push({ x: W * (0.2 + ((i * 0.37) % 0.62)), y: Math.max(u * 4, P(0, 3 * FH + 6.5, 0)[1] * (0.5 + (i % 3) * 0.3) + u * 3), r: u * (5 + (i % 3) * 1.4), t: 0, life: 1500, c: RGB[i % 5], rot: i * 0.4 }); tone(700 + (i % 4) * 140, 0.14, 'sine', 0.06); later(() => tone(180, 0.2, 'triangle', 0.05), 120); kick() }, 600 + i * 520))
      kick()
    },
    setBuild(b, animate) {
      if (b === build) return
      build = b; paint()
      for (const n of Object.keys(NODES)) btns[n].hidden = !nodeOpen(n, build) || !seen(n)
      if (animate) { pop = 1; const [x, y] = P(3, (b >= 3 ? 3 : 2) * FH, 1.5); sparks(x, y, 26, null, 1.8); [392, 523, 659].forEach((f, i) => later(() => tone(f, 0.14, 'triangle', 0.08), i * 110)) }
      kick()
    },
    spin(on) { spinning = on; kick() },
    state: () => ({ build, w: W, h: H, u, dusk: duskTo, cheer: cheerLv, actors: Object.fromEntries(Object.entries(actors).map(([k, a]) => [k, { node: a.node, who: a.who, style: a.style, walking: a.walking }])) }),
    destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); el.remove() },
  }
  return api
}
