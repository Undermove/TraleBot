// @ts-nocheck
// Фирменная сцена модуля «Потому что и чтобы» — «Цепочка» (план B1, раздел 13.1): объёмное домино на столе.
// Стол виден спереди-сверху: столешница уходит в глубину, костяшки стоят дугой от Бомборы (слева) к цели (справа):
// лампа, коробка с рыбой для кота, колокольчик, флажок. Каждая костяшка — кусок фразы: причина, «потому что» / «поэтому» /
// «чтобы», следствие. Верная цепочка падает костяшка за костяшкой (с нарастающим «тук-тук») и в конце включает цель.
// Ошибка: цепочка падает и останавливается на неверном звене — та отскакивает, остальные встают обратно.
// Серия из трёх цепочек без ошибок — «петля»: кольцо маленьких костяшек вокруг цели падает по кругу.
// Конец шага — кот аплодирует лапами. Мир сцены меняется от прогресса: на полке за столом копятся награды уроков.
// Один холст (createScene): стена, полка с наградами и стол рисуются один раз в слой; в кадре — костяшки, цель, герои,
// искры (не больше 60). Анимации идут от времени сцены, а механика ждёт их через wait — при «меньше движения» всё
// встаёт в конечное положение сразу.
import { createScene, mulberry } from '../../lessonkit/scene/iso'
import { bomboraBody, catBody } from '../../lessonkit/puppets'

const INK = '#2A1F18', CORAL = '#E01A3C', SUN = '#FFD23F', NAVY = '#1B5FB0', CREAM = '#FFF8EA'
export type Goal = 'lamp' | 'fish' | 'bell' | 'flag'
export const GOALS: Goal[] = ['lamp', 'fish', 'bell', 'flag']
/** Цвета костяшек: обычная — слоновая кость с цветной полосой, «клей» (потому что / поэтому / чтобы) — золотая. */
export const DOT = ['#E01A3C', '#1B5FB0', '#2E8B57', '#8E44AD', '#F59E0B']

export interface DominoScene {
  /** Новая цепочка из n костяшек (glue — номера «клеевых»), цель в конце. */
  setChain(n: number, glue: number[], goal: Goal): void
  /** Костяшка i встаёт на место (пружинка). */
  place(i: number): void
  /** Ошибка на звене i: стоящие падают до него, неверная отскакивает, потом все встают обратно. */
  miss(i: number): Promise<void>
  /** Бомбора толкает первую — цепочка падает, на каждой костяшке onFall(i); в конце срабатывает цель. */
  run(onFall?: (i: number) => void): Promise<void>
  /** Серия 3: кольцо маленьких костяшек вокруг цели падает по кругу. */
  loop(): Promise<void>
  /** Конец шага: кот аплодирует. */
  applaud(): Promise<void>
  /** Награда за урок ложится на полку (видно сразу). */
  trophy(): void
  destroy(): void
}

const imgs = new Map<string, HTMLImageElement>()
function img(svg: string, w: number, h: number, onload: () => void) {
  const key = w + ':' + svg
  let im = imgs.get(key)
  if (im) { if (!im.complete) im.addEventListener('load', onload, { once: true }); return im }
  const el = new DOMParser().parseFromString(svg, 'text/html').body.querySelector('svg')
  if (el) { el.setAttribute('width', String(w)); el.setAttribute('height', String(h)) }
  const s = el ? new XMLSerializer().serializeToString(el) : svg
  im = new Image(); im.decoding = 'async'
  im.addEventListener('load', onload, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  imgs.set(key, im)
  return im
}
const easeOut = (t) => 1 - (1 - t) * (1 - t)
const easeIn = (t) => t * t
const clamp01 = (t) => Math.max(0, Math.min(1, t))
const back = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }

export function makeDominoScene(host: HTMLElement, o: { lesson: number; trophies: number; reduced?: boolean; tone?: (f: number, d: number, type?: string, g?: number) => void; wait?: (ms: number) => Promise<void> }): DominoScene {
  const rnd = mulberry(11)
  const wait = (ms) => (o.wait ? o.wait(o.reduced ? 0 : ms) : new Promise((r) => setTimeout(r, o.reduced ? 0 : ms)))
  const tone = (f, d, type = 'triangle', g = 0.05) => o.tone?.(f, d, type, g)
  let scene = null, geo = null
  // состояние: костяшки, цель, искры, герои
  const st = {
    n: 0, glue: new Set(), goal: 'lamp', dom: [], goalOn: -1, push: -1, loopT: -1, clapT: -1, catCheer: -1, bomJump: -1, trophies: o.trophies, trophyPop: -1,
  }
  let sparks = []
  const B = { happy: img(bomboraBody('happy'), 200, 300, () => scene?.touch()), cheer: img(bomboraBody('cheer'), 200, 300, () => scene?.touch()) }
  const CAT = { happy: img(catBody('happy'), 160, 200, () => scene?.touch()), cheer: img(catBody('cheer'), 160, 200, () => scene?.touch()) }
  const now = () => (scene ? scene.time() : 0)
  // при «меньше движения» время сцены стоит — всё сразу в конечном положении
  const pr = (t, t0, d) => (o.reduced ? 1 : clamp01((t - t0) / d))

  // ── геометрия: стол, дуга костяшек, места героев ──
  function layout({ W, H }) {
    const top = H * 0.5, front = H * 0.8
    const x0 = W * 0.2, x1 = W * 0.8
    geo = { W, H, top, front, x0, x1, base: (top + front) / 2 + H * 0.03 }
    place()
  }
  function place() {
    if (!geo) return
    const { W, H, x0, x1, base } = geo
    const n = Math.max(st.n, 1)
    const span = x1 - x0
    const gap = span / n
    const h = Math.min(H * 0.3, gap * 1.5, 70), w = Math.max(10, Math.min(h * 0.42, gap * 0.5))
    geo.dh = h; geo.dw = w; geo.gap = gap; geo.dd = w * 0.42
    geo.slots = Array.from({ length: n }, (_, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1)
      return { x: x0 + gap * (i + 0.5), y: base - Math.sin(t * Math.PI) * H * 0.05 }
    })
    // угол, на котором костяшка ложится на соседку
    geo.rest = Math.min(Math.PI / 2, Math.asin(Math.min(1, Math.max(0.2, (gap - w) / h))) + 0.05)
    geo.goalX = Math.min(W - 26, x1 + gap * 0.55); geo.goalY = base
    geo.bom = { x: W * 0.02, y: geo.top - H * 0.42, w: H * 0.4, h: H * 0.6 }
    geo.cat = { x: W - H * 0.36, y: geo.top - H * 0.36, w: H * 0.34, h: H * 0.425 }
  }

  // ── неподвижное: стена, окно, полка с наградами, стол ──
  function paint(g, { W, H }) {
    if (!geo) return
    const wall = g.createLinearGradient(0, 0, 0, geo.top)
    const eve = o.lesson >= 11
    wall.addColorStop(0, eve ? '#3F3A6E' : '#FBE7C2'); wall.addColorStop(1, eve ? '#5B4F86' : '#F3D49E')
    g.fillStyle = wall; g.fillRect(0, 0, W, geo.top)
    // окно: день, вечер (часть III — «я думаю, что…» — вечером, с луной)
    const wx = W * 0.4, wy = H * 0.05, ww = W * 0.2, wh = geo.top * 0.42
    g.fillStyle = '#C98B4A'; rr(g, wx - 5, wy - 5, ww + 10, wh + 10, 4); g.fill(); line(g)
    const sky = g.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, eve ? '#1D2550' : '#9ED3FF'); sky.addColorStop(1, eve ? '#3A4A8A' : '#E6F4FF')
    g.fillStyle = sky; g.fillRect(wx, wy, ww, wh); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(wx, wy, ww, wh)
    g.fillStyle = eve ? '#FFE9A6' : SUN; g.beginPath(); g.arc(wx + ww * 0.72, wy + wh * 0.32, Math.min(ww, wh) * 0.14, 0, Math.PI * 2); g.fill()
    g.strokeStyle = '#8C5A31'; g.lineWidth = 3; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke()
    // полка с наградами прошлых уроков
    paintShelf(g)
    // столешница (вид спереди-сверху) и передняя кромка
    const tg = g.createLinearGradient(0, geo.top, 0, geo.front)
    tg.addColorStop(0, '#D99A5B'); tg.addColorStop(1, '#B9773A')
    g.beginPath(); g.moveTo(W * 0.04, geo.top); g.lineTo(W * 0.96, geo.top); g.lineTo(W, geo.front); g.lineTo(0, geo.front); g.closePath()
    g.fillStyle = tg; g.fill(); line(g, 2)
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2
    for (let i = 1; i < 5; i++) { const y = geo.top + (geo.front - geo.top) * i / 5; g.beginPath(); g.moveTo(W * 0.04 * (1 - i / 5), y); g.lineTo(W - W * 0.04 * (1 - i / 5), y); g.stroke() }
    g.fillStyle = '#8A5528'; g.fillRect(0, geo.front, W, H - geo.front); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, geo.front); g.lineTo(W, geo.front); g.stroke()
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, geo.front + 3, W, 4)
    // места костяшек: пунктир на столе
    g.setLineDash([4, 4]); g.strokeStyle = 'rgba(42,31,24,.35)'; g.lineWidth = 1.5
    for (const s of geo.slots ?? []) { g.beginPath(); g.ellipse(s.x - geo.dw / 2 + geo.dw / 2, s.y + 1, geo.dw * 0.75, geo.dw * 0.28, 0, 0, Math.PI * 2); g.stroke() }
    g.setLineDash([])
  }
  function paintShelf(g) {
    const { W } = geo, y = geo.top * 0.62, x0 = W * 0.66, x1 = W * 0.98
    g.fillStyle = '#9A6434'; rr(g, x0, y, x1 - x0, 6, 2); g.fill(); line(g, 1.4)
    const n = Math.min(st.trophies, 15), step = (x1 - x0 - 8) / 8
    for (let i = 0; i < n; i++) {
      const row = i < 8 ? 0 : 1, k = row ? i - 8 : i
      const tx = x0 + 8 + k * step, ty = row ? y - 24 : y
      if (row && k === 0) { g.fillStyle = '#9A6434'; rr(g, x0, y - 24, x1 - x0, 5, 2); g.fill(); line(g, 1.2) }
      trophyIcon(g, tx, ty - 1, GOALS[i % 4], Math.min(step * 0.9, 12))
    }
    // слева — маленькая полка с книгами
    const bx = W * 0.05, by = geo.top * 0.55
    g.fillStyle = '#9A6434'; rr(g, bx, by, W * 0.22, 5, 2); g.fill(); line(g, 1.2)
    const cols = ['#E01A3C', '#1B5FB0', '#2E8B57', '#F5B820']
    for (let i = 0; i < 4; i++) { g.fillStyle = cols[i]; rr(g, bx + 6 + i * 9, by - 16 + (i % 2) * 3, 7, 16 - (i % 2) * 3, 1.5); g.fill(); line(g, 1) }
  }
  function trophyIcon(g, x, y, kind, s) {
    g.save(); g.translate(x, y)
    if (kind === 'lamp') { g.fillStyle = '#FFF3B0'; g.beginPath(); g.arc(0, -s * 0.9, s * 0.5, 0, Math.PI * 2); g.fill(); line(g, 1); g.fillStyle = '#9AA0A6'; g.fillRect(-s * 0.25, -s * 0.45, s * 0.5, s * 0.45) }
    else if (kind === 'fish') { g.fillStyle = '#5AA7F0'; g.beginPath(); g.ellipse(0, -s * 0.5, s * 0.55, s * 0.3, 0, 0, Math.PI * 2); g.fill(); line(g, 1); g.beginPath(); g.moveTo(s * 0.5, -s * 0.5); g.lineTo(s * 0.85, -s * 0.8); g.lineTo(s * 0.85, -s * 0.2); g.closePath(); g.fill(); line(g, 1) }
    else if (kind === 'bell') { g.fillStyle = SUN; g.beginPath(); g.moveTo(-s * 0.45, 0); g.quadraticCurveTo(-s * 0.45, -s, 0, -s); g.quadraticCurveTo(s * 0.45, -s, s * 0.45, 0); g.closePath(); g.fill(); line(g, 1) }
    else { g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-s * 0.3, 0); g.lineTo(-s * 0.3, -s * 1.1); g.stroke(); g.fillStyle = CORAL; g.beginPath(); g.moveTo(-s * 0.3, -s * 1.1); g.lineTo(s * 0.5, -s * 0.85); g.lineTo(-s * 0.3, -s * 0.6); g.closePath(); g.fill(); line(g, 1) }
    g.restore()
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
  function line(g, w = 1.6) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.stroke() }

  // ── костяшка: передняя грань, верх и бок; поворот вокруг правого нижнего угла ──
  function domino(g, i, x, y, th, scale = 1, alpha = 1) {
    const { dw, dh, dd } = geo
    const w = dw * scale, h = dh * scale, d = dd * scale
    const glue = st.glue.has(i)
    g.save(); g.globalAlpha = alpha; g.translate(x + w / 2, y); g.rotate(th)
    const ox = d * 0.8, oy = -d * 0.55
    // бок и верх
    g.beginPath(); g.moveTo(0, 0); g.lineTo(ox, oy); g.lineTo(ox, oy - h); g.lineTo(0, -h); g.closePath()
    g.fillStyle = glue ? '#C9961F' : '#CDBB9E'; g.fill(); line(g, 1.3)
    g.beginPath(); g.moveTo(-w, -h); g.lineTo(-w + ox, -h + oy); g.lineTo(ox, -h + oy); g.lineTo(0, -h); g.closePath()
    g.fillStyle = glue ? '#FFE58A' : '#FFFDF6'; g.fill(); line(g, 1.3)
    // передняя грань
    const fg = g.createLinearGradient(-w, -h, 0, 0)
    fg.addColorStop(0, glue ? '#FFF3B0' : '#FFFFFF'); fg.addColorStop(1, glue ? '#F5C842' : '#EFE4CF')
    rr(g, -w, -h, w, h, Math.min(4, w * 0.2)); g.fillStyle = fg; g.fill(); line(g, 1.6)
    g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w * 0.82, -h / 2); g.lineTo(-w * 0.18, -h / 2); g.stroke()
    const c = glue ? INK : DOT[i % DOT.length], r = Math.max(1.6, w * 0.11)
    g.fillStyle = c
    const pip = (px, py) => { g.beginPath(); g.arc(-w / 2 + px * w * 0.24, py, r, 0, Math.PI * 2); g.fill() }
    const k = (i % 3) + 1
    if (k === 1) pip(0, -h * 0.75); else if (k === 2) { pip(-1, -h * 0.84); pip(1, -h * 0.66) } else { pip(-1, -h * 0.86); pip(0, -h * 0.75); pip(1, -h * 0.64) }
    if (glue) { g.fillStyle = CORAL; g.beginPath(); g.arc(-w / 2, -h * 0.25, r * 1.2, 0, Math.PI * 2); g.fill() } else { pip(0, -h * 0.25) }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-w + 2, -h + 3, 2, h * 0.4)
    g.restore()
  }

  // ── цель на конце стола ──
  function drawGoal(g, t) {
    const x = geo.goalX, y = geo.goalY, s = Math.min(geo.dh, 60)
    const on = st.goalOn >= 0 ? pr(t, st.goalOn, 0.5) : 0
    // рычажок: в него упирается последняя костяшка
    g.fillStyle = '#9AA0A6'; rr(g, x - s * 0.36, y - 4, s * 0.72, 5, 2); g.fill(); line(g, 1.2)
    if (st.goal === 'lamp') {
      if (on) { const gl = g.createRadialGradient(x, y - s * 0.95, 2, x, y - s * 0.95, s * 1.4); gl.addColorStop(0, `rgba(255,236,150,${0.85 * on})`); gl.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y - s * 0.95, s * 1.4, 0, Math.PI * 2); g.fill() }
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y - s * 0.7); g.stroke()
      g.fillStyle = '#C98B4A'; g.beginPath(); g.ellipse(x, y - 3, s * 0.22, s * 0.07, 0, 0, Math.PI * 2); g.fill(); line(g, 1.2)
      g.beginPath(); g.moveTo(x - s * 0.34, y - s * 0.66); g.lineTo(x - s * 0.18, y - s * 1.1); g.lineTo(x + s * 0.18, y - s * 1.1); g.lineTo(x + s * 0.34, y - s * 0.66); g.closePath()
      g.fillStyle = on ? '#FFF3B0' : '#E8DEC8'; g.fill(); line(g, 1.6)
    } else if (st.goal === 'fish') {
      const lid = on ? -1.9 * easeOut(on) : 0
      g.fillStyle = '#C98B4A'; rr(g, x - s * 0.4, y - s * 0.5, s * 0.8, s * 0.46, 3); g.fill(); line(g, 1.6)
      g.strokeStyle = '#8A5528'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.3); g.lineTo(x + s * 0.4, y - s * 0.3); g.stroke()
      if (on) { const fy = y - s * 0.5 - s * 0.55 * Math.sin(Math.min(1, on) * Math.PI * 0.85) - 6; g.save(); g.translate(x, fy); g.rotate(-0.4 + on * 0.6); g.fillStyle = '#5AA7F0'; g.beginPath(); g.ellipse(0, 0, s * 0.28, s * 0.14, 0, 0, Math.PI * 2); g.fill(); line(g, 1.4); g.beginPath(); g.moveTo(s * 0.26, 0); g.lineTo(s * 0.44, -s * 0.12); g.lineTo(s * 0.44, s * 0.12); g.closePath(); g.fill(); line(g, 1.2); g.fillStyle = INK; g.beginPath(); g.arc(-s * 0.16, -s * 0.03, 1.8, 0, Math.PI * 2); g.fill(); g.restore() }
      g.save(); g.translate(x - s * 0.42, y - s * 0.5); g.rotate(lid); g.fillStyle = '#B9773A'; rr(g, 0, -s * 0.1, s * 0.84, s * 0.1, 2); g.fill(); line(g, 1.4); g.restore()
    } else if (st.goal === 'bell') {
      const sw = on ? Math.sin(t * 18) * 0.5 * (1 - on * 0.6) : 0
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x - s * 0.3, y - 4); g.lineTo(x - s * 0.3, y - s * 1.15); g.lineTo(x + s * 0.3, y - s * 1.15); g.lineTo(x + s * 0.3, y - 4); g.stroke()
      g.save(); g.translate(x, y - s * 1.1); g.rotate(sw)
      g.fillStyle = SUN; g.beginPath(); g.moveTo(-s * 0.24, s * 0.5); g.quadraticCurveTo(-s * 0.24, 0, 0, 0); g.quadraticCurveTo(s * 0.24, 0, s * 0.24, s * 0.5); g.closePath(); g.fill(); line(g, 1.6)
      g.fillStyle = INK; g.beginPath(); g.arc(0, s * 0.55, 3, 0, Math.PI * 2); g.fill(); g.restore()
      if (on > 0 && on < 1) { g.strokeStyle = `rgba(245,158,11,${1 - on})`; g.lineWidth = 2; for (const r of [s * 0.5, s * 0.7]) { g.beginPath(); g.arc(x, y - s * 0.85, r * (0.6 + on), -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(x, y - s * 0.85, r * (0.6 + on), Math.PI - 0.8, Math.PI + 0.8); g.stroke() } }
    } else {
      const up = on ? easeOut(on) : 0
      g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x, y - s * 1.3); g.stroke()
      const fy = y - s * 0.4 - up * s * 0.85
      g.fillStyle = CORAL; g.beginPath(); g.moveTo(x, fy); g.quadraticCurveTo(x + s * 0.3, fy + 4 + Math.sin(t * 6) * 3, x + s * 0.55, fy + 8); g.lineTo(x, fy + s * 0.32); g.closePath(); g.fill(); line(g, 1.4)
      g.fillStyle = SUN; g.beginPath(); g.arc(x, y - s * 1.32, 3, 0, Math.PI * 2); g.fill(); line(g, 1)
    }
  }

  // ── кадр ──
  function frame(g, dt, t, { W, H }) {
    if (!geo) return false
    // Бомбора за столом слева (дышит; толкает — подпрыгивает)
    const bj = st.bomJump >= 0 ? pr(t, st.bomJump, 0.6) : 1
    const by = -Math.sin(bj * Math.PI) * 10 + Math.sin(t * 2.2) * 1.2
    const bimg = bj < 1 || (st.goalOn >= 0 && t - st.goalOn < 1.6) ? B.cheer : B.happy
    if (bimg.complete) g.drawImage(bimg, geo.bom.x, geo.bom.y + by, geo.bom.w * 0.667, geo.bom.h)
    // кот справа: радуется, когда сработала цель, и аплодирует в конце
    const cheer = (st.catCheer >= 0 && t - st.catCheer < 1.8) || st.clapT >= 0
    const cy = cheer ? -Math.abs(Math.sin(t * 7)) * 6 : Math.sin(t * 1.7 + 1) * 1
    const cimg = cheer ? CAT.cheer : CAT.happy
    if (cimg.complete) g.drawImage(cimg, geo.cat.x, geo.cat.y + cy, geo.cat.w, geo.cat.h)
    if (st.clapT >= 0) clap(g, t)
    // стол перекрывает ноги героев: передняя полоса столешницы поверх
    g.fillStyle = 'rgba(0,0,0,0)'
    // костяшки
    const order = st.dom.map((d, i) => i)
    for (const i of order) {
      const d = st.dom[i], s = geo.slots[i]
      if (!d || !s) continue
      let th = d.th, sc = 1, a = 1, dx = 0, dy = 0
      if (d.state === 'empty') continue
      if (d.state === 'pop') { const p = pr(t, d.t0, 0.35); sc = back(p) * 0.98 + 0.02; if (p >= 1) d.state = 'up' }
      if (d.state === 'fall') { const p = pr(t, d.t0, d.dur); th = d.from + (d.to - d.from) * easeIn(p); d.th = th; if (p >= 1) { d.state = d.after ?? 'down'; d.th = d.to } }
      if (d.state === 'rise') { const p = pr(t, d.t0, 0.4); th = d.from * (1 - easeOut(p)); d.th = th; if (p >= 1) { d.state = 'up'; d.th = 0 } }
      if (d.state === 'fly') { const p = pr(t, d.t0, 0.6); dx = p * 40; dy = -Math.sin(p * Math.PI) * 50 + p * 20; th = p * 4; a = 1 - p; if (p >= 1) d.state = 'empty' }
      if (d.state === 'wobble') { const p = pr(t, d.t0, 0.5); th = Math.sin(p * Math.PI * 4) * 0.18 * (1 - p); if (p >= 1) { d.state = 'up'; d.th = 0 } }
      domino(g, i, s.x - geo.dw / 2 + dx, s.y + dy, th, sc, a)
    }
    drawGoal(g, t)
    // петля: кольцо маленьких костяшек вокруг цели
    if (st.loopT >= 0) drawLoop(g, t)
    // искры
    sparks = sparks.filter((p) => t - p.t0 < p.life)
    for (const p of sparks) {
      const k = (t - p.t0) / p.life
      g.globalAlpha = 1 - k; g.fillStyle = p.c
      g.beginPath(); g.arc(p.x + p.vx * (t - p.t0), p.y + p.vy * (t - p.t0) + 160 * (t - p.t0) ** 2, p.r * (1 - k * 0.5), 0, Math.PI * 2); g.fill()
    }
    g.globalAlpha = 1
    // новая награда на полке подсвечивается
    if (st.trophyPop >= 0 && t - st.trophyPop < 1.2) {
      const k = (t - st.trophyPop) / 1.2, { W: w } = geo
      g.strokeStyle = `rgba(255,210,63,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.82, geo.top * 0.55, 10 + k * 26, 0, Math.PI * 2); g.stroke()
    }
    return true // тихое дыхание героев: сцена живая всегда, пока на экране
  }
  function clap(g, t) {
    const k = Math.abs(Math.sin((t - st.clapT) * 9))
    const cx = geo.cat.x + geo.cat.w * 0.5, cy = geo.cat.y + geo.cat.h * 0.62
    const off = 4 + k * 12
    for (const sx of [-1, 1]) {
      g.fillStyle = '#9AA0A6'; g.beginPath(); g.ellipse(cx + sx * off, cy, 7, 9, sx * 0.4, 0, Math.PI * 2); g.fill(); line(g, 1.4)
      g.fillStyle = '#F2A7B0'; g.beginPath(); g.ellipse(cx + sx * off, cy + 2, 3, 3.5, 0, 0, Math.PI * 2); g.fill()
    }
    if (k < 0.2) { g.strokeStyle = SUN; g.lineWidth = 2; for (const a of [-0.9, -0.3, 0.3, 0.9]) { g.beginPath(); g.moveTo(cx + Math.sin(a) * 18, cy - 14 - Math.cos(a) * 4); g.lineTo(cx + Math.sin(a) * 26, cy - 20 - Math.cos(a) * 8); g.stroke() } }
  }
  const LOOP_N = 12
  function drawLoop(g, t) {
    const cx = (geo.x0 + geo.x1) / 2, cy = geo.base - geo.H * 0.02, rx = (geo.x1 - geo.x0) * 0.42, ry = (geo.front - geo.top) * 0.36
    const p = t - st.loopT
    for (let j = 0; j < LOOP_N; j++) {
      const a = (j / LOOP_N) * Math.PI * 2 - Math.PI / 2
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry
      const tFall = 0.3 + j * 0.09
      const th = p < tFall ? 0 : Math.min(1.3, (p - tFall) * 8)
      const appear = clamp01(p / 0.25)
      g.save(); g.translate(x, y); g.rotate(Math.cos(a) * th * 0.9); g.scale(1, Math.cos(Math.min(th, 1.3) * 0.9) * appear)
      g.fillStyle = j % 2 ? '#FFE58A' : '#FFFFFF'; rr(g, -4, -14, 8, 14, 2); g.fill(); line(g, 1.1)
      g.restore()
    }
    if (p > 3) st.loopT = -1
  }
  function burst(x, y, n = 18, cols = [SUN, CORAL, NAVY, '#2E8B57']) {
    const t = now()
    sparks = sparks.slice(-60 + n)
    for (let k = 0; k < n; k++) { const a = rnd() * Math.PI * 2, v = 60 + rnd() * 120; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: 2 + rnd() * 2.4, c: cols[k % cols.length], t0: t, life: 0.7 + rnd() * 0.5 }) }
    scene?.touch()
  }

  scene = createScene(host, { layout, paint, frame, reduced: o.reduced, className: 'iw-canvas' })

  return {
    setChain(n, glue, goal) {
      st.n = n; st.glue = new Set(glue); st.goal = goal; st.goalOn = -1; st.loopT = -1
      st.dom = Array.from({ length: n }, () => ({ state: 'empty', th: 0, t0: 0 }))
      place(); scene.repaint()
    },
    place(i) {
      const d = st.dom[i]; if (!d) return
      d.state = 'pop'; d.th = 0; d.t0 = now(); scene.touch()
    },
    async miss(i) {
      const t = now(), step = 0.12
      const up = st.dom.map((d, k) => (k < i && d.state !== 'empty' ? k : -1)).filter((k) => k >= 0)
      // неверная встаёт на место i, чтобы на неё упали
      st.dom[i] = { state: 'pop', th: 0, t0: t }
      up.forEach((k, j) => { const d = st.dom[k]; Object.assign(d, { state: 'fall', from: 0, to: geo.rest * 0.85, t0: t + 0.2 + j * step, dur: 0.16, after: 'leaned' }) })
      scene.touch()
      await wait(260 + up.length * 120 + 160)
      const bad = st.dom[i]; Object.assign(bad, { state: 'wobble', t0: now() })
      tone(140, 0.18, 'square', 0.04)
      await wait(420)
      Object.assign(bad, { state: 'fly', t0: now() })
      await wait(300)
      for (const k of up) Object.assign(st.dom[k], { state: 'rise', from: st.dom[k].th, t0: now() })
      scene.touch()
      await wait(450)
      st.dom[i] = { state: 'empty', th: 0, t0: 0 }
    },
    async run(onFall) {
      const n = st.dom.length, step = 0.15, t = now()
      st.bomJump = t
      tone(330, 0.08, 'triangle', 0.05)
      st.dom.forEach((d, k) => Object.assign(d, { state: 'fall', from: 0, to: k === n - 1 ? Math.PI / 2 - 0.08 : geo.rest, t0: t + 0.25 + k * step, dur: 0.18 }))
      scene.touch()
      for (let k = 0; k < n; k++) {
        await wait(k === 0 ? 250 + 150 : step * 1000)
        tone(392 + k * 70, 0.07, 'square', 0.035); onFall?.(k)
      }
      await wait(220)
      st.goalOn = now(); st.catCheer = now()
      burst(geo.goalX, geo.goalY - geo.dh * 0.8, 22)
      ;[784, 988, 1175].forEach((f, j) => setTimeout(() => tone(f, 0.16, 'triangle', 0.05), o.reduced ? 0 : j * 90))
      await wait(700)
    },
    async loop() {
      st.loopT = now(); scene.touch()
      for (let j = 0; j < LOOP_N; j++) setTimeout(() => tone(523 + j * 45, 0.05, 'triangle', 0.035), o.reduced ? 0 : 300 + j * 90)
      await wait(1500)
      burst((geo.x0 + geo.x1) / 2, geo.base - geo.H * 0.1, 26)
      await wait(400)
    },
    async applaud() {
      st.clapT = now(); scene.touch()
      for (let j = 0; j < 4; j++) setTimeout(() => tone(1200 + (j % 2) * 200, 0.03, 'square', 0.03), o.reduced ? 0 : j * 170)
      burst(geo.cat.x + geo.cat.w / 2, geo.cat.y + geo.cat.h * 0.3, 16)
      await wait(1200)
    },
    trophy() {
      st.trophies = Math.min(15, st.trophies + 1); st.trophyPop = now(); scene.repaint()
    },
    destroy() { scene?.destroy() },
  }
}
