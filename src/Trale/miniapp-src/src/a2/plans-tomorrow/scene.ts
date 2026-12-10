// «Улица недели» — фирменная сцена модуля «Завтра» (план A2, раздел 8.1).
// Улица из домов в 3/4: дом — день. «Сегодня» — дом с горящими окнами, прошедшие — цветные и тихие, будущие —
// бледные глиняные эскизы: время показано улицей, по которой идёшь вправо, и объём здесь значит «ещё не построено».
// Награды: дело прилетает в дом — он красится (отскок), в окне значок дела, над крышей флажок; серия — гирлянда
// между домами; конец шага — Бомбора идёт по улице, окна зажигаются по очереди; финал — дверь открывается.
//
// Один холст (lessonkit/scene/iso: createScene): небо, холмы и дорога рисуются один раз в слой, дома — заранее
// нарисованные спрайты, кадр только раскладывает их; цикл стоит, пока ничего не движется. Поверх — невидимые
// кнопки домов (по ним ходит ученик и автоигрок) и таблички дней (DOM — чтобы грузинский был чётким).
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import type { Scene } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { isoBombora } from '../../lessonkit/puppets'

export interface WeekHouse {
  key: string
  /** Табличка: грузинское слово дня. */
  label: string
  /** Перевод под табличкой (первые уроки). */
  sub?: string
  /** Название для кнопки (aria-label). */
  name: string
  state: 'past' | 'today' | 'future'
}
export interface WeekSceneOpts { houses: WeekHouse[]; reduced?: boolean; fx?: { ok(): void; win(): void; level(): void; tick(): void } }
export interface WeekScene {
  el: HTMLElement
  /** Невидимые кнопки домов (data-i — номер дома). */
  btns: HTMLButtonElement[]
  /** Дело прилетело: дом красится, в окне значок, над крышей флажок. */
  paint(i: number, iconSvg: string): void
  /** Не тот дом: выталкивает дело пружиной. */
  reject(i: number): void
  /** У дома часы с нужным часом. */
  clock(i: number, hour: number): void
  /** Гирлянда между домами a и b. */
  garland(a: number, b: number): void
  /** Бомбора проходит по улице, окна запланированных домов зажигаются по очереди. */
  parade(): Promise<void>
  /** В доме зажигается свет и открывается дверь — встреча состоялась. */
  open(i: number): Promise<void>
  /** Середина окна дома на экране (куда летит картинка дела). */
  windowAt(i: number): { x: number; y: number }
  state(): { n: number; today: number; painted: boolean[]; lit: boolean[]; clocks: (number | null)[]; garlands: number; open: number; walker: number | null }
  pose(): { houses: { x: number; y: number; w: number; h: number }[]; walker: [number, number] | null }
  scene: Scene
  destroy(): void
}

interface Pal { wall: string; side: string; roof: string; roofS: string; door: string; trim: string; glass: string }
// бледная глина — «ещё не построено» (как CLAY на карте курса)
const CLAY: Pal = { wall: '#F2EADA', side: '#DED3BB', roof: '#E7DDC8', roofS: '#D5C9AF', door: '#CFC3A8', trim: '#E9E0CC', glass: '#DCD1B8' }
const PALS: Pal[] = [
  { wall: '#FFD9A0', side: '#E0A85E', roof: '#E0503A', roofS: '#A8301E', door: '#7A4517', trim: '#FFF1D6', glass: '#6E8FB5' },
  { wall: '#BFE3F7', side: '#86B8D8', roof: '#1B5FB0', roofS: '#12437E', door: '#6B3D14', trim: '#F2FAFF', glass: '#5C7FA8' },
  { wall: '#FBE3EA', side: '#E3AEBD', roof: '#C2334F', roofS: '#8C1E35', door: '#6B3D14', trim: '#FFF5F8', glass: '#6E8FB5' },
  { wall: '#D8ECD3', side: '#A6CF9D', roof: '#3E8E41', roofS: '#2A682E', door: '#7A4517', trim: '#F3FBF1', glass: '#5C7FA8' },
  { wall: '#FFF0B8', side: '#E3C56A', roof: '#C67A1C', roofS: '#93570E', door: '#6B3D14', trim: '#FFFBE6', glass: '#6E8FB5' },
  { wall: '#E6DCF7', side: '#B9A6DE', roof: '#6A4FB0', roofS: '#47337E', door: '#5A3210', trim: '#F7F3FF', glass: '#5C7FA8' },
  { wall: '#FFD4C2', side: '#E39E84', roof: '#D2452E', roofS: '#9A2A18', door: '#6B3D14', trim: '#FFF0E8', glass: '#6E8FB5' },
]
const INK = '#15100A'
const outBack = (t: number) => { const c = 1.70158, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u }
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

/** Картинка дела для холста: наши картинки — самодостаточные SVG (свои градиенты, без классов). */
const images = new Map<string, HTMLImageElement>()
function iconOf(svg: string, onload: () => void): HTMLImageElement {
  let im = images.get(svg)
  if (!im) {
    im = new Image()
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/^<svg(?![^>]*xmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"').replace(/<svg /, '<svg width="128" height="128" '))
    images.set(svg, im)
  }
  if (!im.complete) im.addEventListener('load', onload, { once: true })
  return im
}

interface Geo { w: number; h: number; dx: number; dy: number; rh: number; by: number; pitch: number; x0: number; road: number; top: number }
interface House { def: WeekHouse; pale: HTMLCanvasElement; full: HTMLCanvasElement; p: number; to: number; lit: number; litTo: number; flag: number; push: number; pushV: number; icon: string | null; pop: number; hour: number | null; open: number; openTo: number }

// Дом в 3/4: фасад, правая стена, двускатная крыша, дверь-арка и большое окно (в нём потом значок дела).
// Опорная точка — левый нижний угол фасада в (PAD, PAD + rh + dy + h) спрайта.
const PAD = 8
function paintHouse(c: CanvasRenderingContext2D, G: Geo, pal: Pal, sketch: boolean) {
  const { w, h, dx, dy, rh } = G, x = PAD, y = PAD + rh + dy + h
  const poly = (pts: number[][], fill: string) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke() }
  c.lineJoin = 'round'; c.lineCap = 'round'
  c.strokeStyle = sketch ? 'rgba(122,107,82,.55)' : 'rgba(21,16,10,.55)'; c.lineWidth = sketch ? 1 : 1.2
  if (sketch) c.setLineDash([3, 3])
  // тень на земле
  c.save(); c.setLineDash([]); c.globalAlpha = sketch ? 0.08 : 0.16; c.fillStyle = '#46320F'; c.beginPath(); c.ellipse(x + w / 2 + dx / 2, y + 2, w / 2 + dx / 2 + 3, 4.5, 0, 0, 7); c.fill(); c.restore()
  // правая стена и фасад
  poly([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y - dy - h], [x + w, y - h]], pal.side)
  poly([[x, y], [x + w, y], [x + w, y - h], [x, y - h]], pal.wall)
  if (!sketch) { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(0.65, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x + 1, y - h + 1, w - 2, h - 2) }
  // окно на боковой стене
  const sw = dx * 0.42, sh = h * 0.24
  poly([[x + w + dx * 0.3, y - h * 0.5 - dy * 0.3], [x + w + dx * 0.3 + sw, y - h * 0.5 - dy * 0.3 - sw * (dy / dx)], [x + w + dx * 0.3 + sw, y - h * 0.5 - dy * 0.3 - sw * (dy / dx) - sh], [x + w + dx * 0.3, y - h * 0.5 - dy * 0.3 - sh]], pal.glass)
  // крыша: скат к зрителю и торец справа
  const rl = [x + dx / 2, y - h - dy / 2 - rh], rr = [x + w + dx / 2, y - h - dy / 2 - rh]
  poly([[x + w + 1.5, y - h], [x + w + dx + 1.5, y - h - dy], rr], pal.roofS)
  poly([[x - 2.5, y - h + 1], [x + w + 2.5, y - h + 1], rr, rl], pal.roof)
  if (!sketch) {
    c.save(); c.setLineDash([]); c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 0.8
    for (let k = 1; k < 4; k++) { const t = k / 4; c.beginPath(); c.moveTo(x - 2.5 + (rl[0] - x + 2.5) * t, y - h + 1 + (rl[1] - y + h - 1) * t); c.lineTo(x + w + 2.5 + (rr[0] - x - w - 2.5) * t, y - h + 1 + (rr[1] - y + h - 1) * t); c.stroke() }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(rl[0] + 2, rl[1] + 1.6); c.lineTo(rl[0] + w * 0.45, rl[1] + 1.6); c.stroke(); c.restore()
  }
  // карниз
  c.save(); c.setLineDash([]); c.fillStyle = pal.trim; c.fillRect(x - 1, y - h - 0.5, w + 2, 2.4); c.restore()
  // окно — рамка; стекло дорисовывает кадр (свет, значок дела)
  const wr = winRect(G, x, y)
  c.save(); c.setLineDash(sketch ? [3, 3] : [])
  c.fillStyle = pal.trim; rr4(c, wr.x - 2, wr.y - 2, wr.w + 4, wr.h + 4, 4); c.fill(); c.stroke()
  c.fillStyle = pal.glass; rr4(c, wr.x, wr.y, wr.w, wr.h, 3); c.fill()
  c.restore()
  // дверь-арка
  const d = doorRect(G, x, y)
  c.beginPath(); c.moveTo(d.x, d.y + d.h); c.lineTo(d.x, d.y + d.w / 2); c.arc(d.x + d.w / 2, d.y + d.w / 2, d.w / 2, Math.PI, 0); c.lineTo(d.x + d.w, d.y + d.h); c.closePath(); c.fillStyle = pal.door; c.fill(); c.stroke()
  if (!sketch) { c.fillStyle = '#F5D27A'; c.beginPath(); c.arc(d.x + d.w * 0.76, d.y + d.h * 0.58, Math.max(1, d.w * 0.09), 0, 7); c.fill() }
  c.setLineDash([])
}
function rr4(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath()
}
// окно занимает верх фасада, дверь — низ: у узких домов недели окно почти во весь фасад
const winRect = (G: Geo, x: number, y: number) => { const s = Math.min(G.w * 0.74, G.h * 0.52); return { x: x + (G.w - s) / 2, y: y - G.h + G.h * 0.08, w: s, h: s } }
const doorRect = (G: Geo, x: number, y: number) => { const dw = Math.min(G.w * 0.3, 16), dh = G.h * 0.3; return { x: x + (G.w - dw) / 2, y: y - dh, w: dw, h: dh } }

export function makeWeekScene(host: HTMLElement, o: WeekSceneOpts): WeekScene {
  const n = o.houses.length, today = o.houses.findIndex(h => h.state === 'today')
  host.classList.add('pt-street'); host.dataset.n = String(n)
  let G: Geo = { w: 40, h: 40, dx: 10, dy: 6, rh: 14, by: 100, pitch: 46, x0: 0, road: 40, top: 20 }
  let hs: House[] = []
  let walker: { x: number; step: number; to: number; done?: () => void; stop?: number } | null = null
  let garlands = 0, opened = -1, alive = true
  const bom = isoBombora()
  const btns = o.houses.map((h, i) => { const b = document.createElement('button'); b.className = 'pt-h'; b.dataset.i = String(i); b.dataset.day = h.key; b.setAttribute('aria-label', h.name); host.append(b); return b })
  const tags = o.houses.map((h, i) => {
    const t = document.createElement('div'); t.className = `pt-tag ${h.state}${n > 5 && i % 2 ? ' low' : ''}`
    t.innerHTML = `<b lang="ka">${h.label}</b>${h.sub ? `<small>${h.sub}</small>` : ''}`; host.append(t); return t
  })
  const hx = (i: number) => G.x0 + i * G.pitch

  const scene = createScene(host, {
    reduced: o.reduced,
    layout({ W, H, dpr }) {
      // сверху — таблички (у недели в два ряда), снизу — тротуар и дорога
      const top = n > 5 ? 54 : o.houses.some(h => h.sub) ? 40 : 26, road = Math.max(30, Math.min(54, H * 0.2))
      const pitch = Math.min((W - 8) / n, 118), dx = pitch * 0.17, dy = dx * 0.62
      const w = pitch - dx - Math.max(4, pitch * 0.1)
      const room = H - top - road - 10
      const h = Math.min(w * 1.02, room * 0.66), rh = Math.min(h * 0.42, room - h - dy)
      G = { w, h, dx, dy, rh, by: H - road, pitch, x0: (W - n * pitch) / 2 + (pitch - w - dx) / 2, road, top }
      const sw = Math.ceil((w + dx + PAD * 2) * dpr), sh = Math.ceil((h + rh + dy + PAD * 2) * dpr)
      const make = (pal: Pal, sketch: boolean) => { const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh; const c = cv.getContext('2d'); if (c) { c.scale(dpr, dpr); paintHouse(c, G, pal, sketch) } return cv }
      const old = hs
      hs = o.houses.map((def, i) => {
        const was = old[i], built = def.state !== 'future'
        return { def, pale: make(CLAY, true), full: make(PALS[i % PALS.length], false), p: was?.p ?? (built ? 1 : 0), to: was?.to ?? (built ? 1 : 0), lit: was?.lit ?? (def.state === 'today' ? 1 : 0), litTo: was?.litTo ?? (def.state === 'today' ? 1 : 0),
          flag: was?.flag ?? 0, push: 0, pushV: 0, icon: was?.icon ?? null, pop: was?.pop ?? 1, hour: was?.hour ?? null, open: was?.open ?? 0, openTo: was?.openTo ?? 0 }
      })
      // кнопки и таблички — над домами
      o.houses.forEach((_, i) => {
        const x = hx(i), b = btns[i], t = tags[i]
        Object.assign(b.style, { left: `${x - 3}px`, top: `${G.by - h - rh - dy - 4}px`, width: `${w + dx + 6}px`, height: `${h + rh + dy + 12}px` })
        // табличка — сразу над крышей своего дома (у недели — в два ряда, через одну)
        const tw = t.offsetWidth || 60, cx = Math.max(tw / 2 + 3, Math.min(W - tw / 2 - 3, x + (w + dx) / 2))
        t.style.left = `${cx}px`; t.style.top = `${Math.max(2, G.by - h - rh - dy - top - 2 + (n > 5 && i % 2 ? 0 : n > 5 ? 20 : 0))}px`
      })
    },
    paint(g, { W, H }) {
      // небо, солнце, море и дальние холмы
      const sky = g.createLinearGradient(0, 0, 0, G.by); sky.addColorStop(0, '#CDE9FA'); sky.addColorStop(0.7, '#EAF6F4'); sky.addColorStop(1, '#F7F1DC')
      g.fillStyle = sky; g.fillRect(0, 0, W, G.by)
      // солнце и облака — когда над крышами есть место
      const free = G.by - G.h - G.rh - G.dy - G.top
      if (free > 34) {
        const sx = W - 34, sy = Math.min(30, free * 0.5)
        g.fillStyle = 'rgba(255,214,102,.35)'; g.beginPath(); g.arc(sx, sy, 20, 0, 7); g.fill()
        g.fillStyle = '#FFD666'; g.beginPath(); g.arc(sx, sy, 13, 0, 7); g.fill()
        g.fillStyle = 'rgba(255,255,255,.85)'
        for (const [cx, cy, k] of [[W * 0.22, free * 0.42, 1], [W * 0.58, free * 0.22, 0.8]] as const) {
          g.beginPath(); g.arc(cx, cy, 9 * k, 0, 7); g.arc(cx + 11 * k, cy - 4 * k, 11 * k, 0, 7); g.arc(cx + 24 * k, cy, 9 * k, 0, 7); g.fill()
          g.fillRect(cx, cy, 24 * k, 9 * k)
        }
      }
      const hz = G.by - G.h * 0.42
      g.fillStyle = '#BFD8C0'; g.beginPath(); g.moveTo(0, hz)
      for (let i = 0; i <= 24; i++) { const t = i / 24; g.lineTo(t * W, hz - 10 - Math.sin(t * 5.2 + 0.6) * 9 - Math.sin(t * 11 + 2) * 4) }
      g.lineTo(W, G.by); g.lineTo(0, G.by); g.closePath(); g.fill()
      g.fillStyle = '#A9CBB0'; g.beginPath(); g.moveTo(0, hz + 8)
      for (let i = 0; i <= 24; i++) { const t = i / 24; g.lineTo(t * W, hz + 4 - Math.sin(t * 7.4 + 2.2) * 6) }
      g.lineTo(W, G.by); g.lineTo(0, G.by); g.closePath(); g.fill()
      // тротуар, бордюр и дорога, уходящая вправо
      g.fillStyle = '#EFE3C6'; g.fillRect(0, G.by - 3, W, G.road * 0.52 + 3)
      g.fillStyle = 'rgba(122,107,82,.22)'
      for (let x = -10; x < W; x += 22) g.fillRect(x, G.by - 3, 1, G.road * 0.52 + 3)
      g.fillStyle = '#CDBF9C'; g.fillRect(0, G.by + G.road * 0.52, W, 3)
      g.fillStyle = '#8C8478'; g.fillRect(0, G.by + G.road * 0.52 + 3, W, H)
      g.fillStyle = '#F6EEDB'
      for (let x = 6; x < W; x += 30) g.fillRect(x, G.by + G.road * 0.78, 15, 2.4)
      // деревца между домами
      for (let i = 0; i < n - 1; i++) {
        const x = hx(i) + G.w + G.dx + (G.pitch - G.w - G.dx) / 2, y = G.by - 1, r = Math.max(4, Math.min(8, G.pitch * 0.09))
        if (G.pitch - G.w - G.dx < 7) continue
        g.fillStyle = '#7A5A32'; g.fillRect(x - 0.8, y - r * 2, 1.6, r * 2)
        g.fillStyle = i < today ? '#6FAF62' : '#B9D6A6'; g.beginPath(); g.arc(x, y - r * 2.4, r, 0, 7); g.fill()
      }
    },
    frame(g, dt, time, { W }) {
      let moving = false
      const sp = (v: number, to: number, k: number) => (v === to ? v : Math.abs(to - v) < 0.004 ? to : v + (to - v) * Math.min(1, dt * k))
      hs.forEach((H, i) => {
        // покраска, свет, флажок, дверь
        if (H.p !== H.to) { H.p = o.reduced ? H.to : clamp(H.p + Math.sign(H.to - H.p) * dt * 2.2); moving = true }
        const lit = sp(H.lit, H.litTo, 5), fl = sp(H.flag, H.p >= 1 && H.icon ? 1 : 0, 6), op = sp(H.open, H.openTo, 4), pop = sp(H.pop, 1, 9)
        if (lit !== H.lit || fl !== H.flag || op !== H.open || pop !== H.pop) moving = true
        H.lit = lit; H.flag = fl; H.open = op; H.pop = pop
        // пружина «не тот дом»
        if (H.push !== 0 || H.pushV !== 0) {
          H.pushV += (-H.push * 260 - H.pushV * 13) * dt; H.push += H.pushV * dt
          if (Math.abs(H.push) < 0.05 && Math.abs(H.pushV) < 0.5) { H.push = 0; H.pushV = 0 } else moving = true
        }
        const x = hx(i) + H.push, y = G.by
        // отскок при покраске: дом вырастает из эскиза
        const s = H.p > 0 && H.p < 1 ? 0.9 + 0.1 * outBack(H.p) : 1
        g.save(); g.translate(x + G.w / 2, y); g.scale(s, s); g.translate(-(x + G.w / 2), -y)
        const sx = x - PAD, sy = y - G.h - G.rh - G.dy - PAD, sw = G.w + G.dx + PAD * 2, sh = G.h + G.rh + G.dy + PAD * 2
        if (H.p < 1) g.drawImage(H.pale, sx, sy, sw, sh)
        if (H.p > 0) { g.globalAlpha = clamp(H.p * 1.4); g.drawImage(H.full, sx, sy, sw, sh); g.globalAlpha = 1 }
        // прошедший день — цветной, но тихий: лёгкая вуаль
        if (H.def.state === 'past' && H.lit < 0.5) { g.globalAlpha = 0.16; g.fillStyle = '#F7F1DC'; g.fillRect(x - 1, y - G.h, G.w + 2, G.h); g.globalAlpha = 1 }
        const wr = winRect(G, x, y)
        // свет в окне: тёплое стекло и ореол
        if (H.lit > 0.01) {
          const tw = 0.92 + 0.08 * Math.sin(time * 3 + i * 1.7)
          g.globalAlpha = 0.28 * H.lit * tw; g.fillStyle = '#FFD65A'; rr4(g, wr.x - 6, wr.y - 6, wr.w + 12, wr.h + 12, 8); g.fill()
          g.globalAlpha = H.lit; g.fillStyle = '#FFE9A6'; rr4(g, wr.x, wr.y, wr.w, wr.h, 3); g.fill(); g.globalAlpha = 1
        }
        // значок дела в окне
        if (H.icon) {
          const im = iconOf(H.icon, () => scene.touch())
          if (im.complete && im.naturalWidth) {
            const k = 0.55 + 0.45 * outBack(clamp(H.pop)), sz = wr.w * 0.96 * k
            if (H.lit < 0.5) { g.fillStyle = '#FFFDF6'; rr4(g, wr.x, wr.y, wr.w, wr.h, 3); g.fill() }
            g.drawImage(im, wr.x + (wr.w - sz) / 2, wr.y + (wr.h - sz) / 2, sz, sz)
          } else moving = true
        }
        // дверь открыта: тёплый проём и свет на тротуаре
        if (H.open > 0.01) {
          const d = doorRect(G, x, y)
          g.globalAlpha = H.open; g.fillStyle = '#FFE9A6'
          g.beginPath(); g.moveTo(d.x, d.y + d.h); g.lineTo(d.x, d.y + d.w / 2); g.arc(d.x + d.w / 2, d.y + d.w / 2, d.w / 2, Math.PI, 0); g.lineTo(d.x + d.w, d.y + d.h); g.closePath(); g.fill()
          g.globalAlpha = 0.5 * H.open; g.beginPath(); g.moveTo(d.x, d.y + d.h); g.lineTo(d.x + d.w, d.y + d.h); g.lineTo(d.x + d.w + G.w * 0.3, y + G.road * 0.5); g.lineTo(d.x - G.w * 0.3, y + G.road * 0.5); g.closePath(); g.fill()
          g.globalAlpha = 1
          // створка, распахнутая наружу
          g.fillStyle = '#7A4517'; g.beginPath(); g.moveTo(d.x + d.w, d.y + d.w * 0.3); g.lineTo(d.x + d.w + d.w * 0.6 * H.open, d.y + d.w * 0.3 + 3); g.lineTo(d.x + d.w + d.w * 0.6 * H.open, d.y + d.h + 3); g.lineTo(d.x + d.w, d.y + d.h); g.closePath(); g.fill()
        }
        // флажок над крышей
        if (H.flag > 0.01) {
          const fx = x + G.w * 0.5 + G.dx / 2, fy = y - G.h - G.dy / 2 - G.rh, ph = Math.min(18, G.rh * 0.9 + 6) * outBack(clamp(H.flag))
          g.strokeStyle = INK; g.lineWidth = 1.3; g.beginPath(); g.moveTo(fx, fy + 1); g.lineTo(fx, fy - ph); g.stroke()
          const wv = Math.sin(time * 5 + i) * 1.4
          g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(fx, fy - ph); g.lineTo(fx + 10, fy - ph + 3.4 + wv); g.lineTo(fx, fy - ph + 7); g.closePath(); g.fill(); g.stroke()
        }
        // часы у дома: нужный час
        if (H.hour != null) {
          const cx = x + G.w - 2, cy = y - G.h - 2, r = Math.max(7, Math.min(10, G.w * 0.2)), a = (H.hour % 12) * Math.PI / 6
          g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke()
          g.lineWidth = 1.7; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * r * 0.55, cy - Math.cos(a) * r * 0.55); g.moveTo(cx, cy); g.lineTo(cx, cy - r * 0.78); g.stroke()
        }
        g.restore()
        if (H.flag > 0.01 && H.icon) moving = moving || !o.reduced && walker != null // флажки полощутся, пока идёт парад
      })
      // Бомбора идёт по тротуару слева направо; поравнялся с домом — в нём зажигается свет
      if (walker) {
        const v = Math.max(90, W / 2.6)
        walker.x = Math.min(walker.to, walker.x + v * dt); walker.step += dt * 7
        hs.forEach((H, i) => { if (H.icon && H.litTo < 1 && walker!.x > hx(i) + G.w * 0.5) { H.litTo = 1; o.fx?.tick() } })
        const arrived = walker.x >= walker.to
        bom.draw(g, walker.x, G.by + G.road * 0.36, 0, arrived ? 0 : Math.floor(walker.step) % 2, Math.max(0.8, Math.min(1.15, G.road / 44)))
        if (arrived) { const d = walker.done; walker.done = undefined; if (walker.stop == null) walker = null; d?.() } else moving = true
      }
      return moving
    },
  })
  const rewards = makeRewards(scene, { fx: o.fx })
  const roofAt = (i: number): [number, number] => [hx(i) + G.w * 0.5 + G.dx / 2, G.by - G.h - G.dy / 2 - G.rh + 2]

  const api: WeekScene = {
    el: host, btns, scene,
    paint(i, iconSvg) { const H = hs[i]; if (!H) return; H.to = 1; H.icon = iconSvg; H.pop = 0; rewards.bloom(hx(i) + G.w / 2, G.by - G.h * 0.5); tags[i].classList.add('on'); scene.touch() },
    reject(i) { const H = hs[i]; if (!H) return; H.pushV = 150; scene.touch() },
    clock(i, hour) { const H = hs[i]; if (H) { H.hour = hour; scene.touch() } },
    garland(a, b) { if (!hs[a] || !hs[b] || a === b) return; garlands++; rewards.garland(roofAt(Math.min(a, b)), roofAt(Math.max(a, b)), Math.max(5, Math.round(Math.abs(b - a) * G.pitch / 12))) },
    parade: () => new Promise<void>(res => {
      if (!alive) return res()
      if (o.reduced) { hs.forEach(H => { if (H.icon) H.lit = H.litTo = 1 }); scene.touch(); return res() }
      rewards.dusk(true)
      walker = { x: -16, step: 0, to: scene.size.W + 18, done: () => { rewards.confettiOver(); res() } }
      scene.touch()
      // страховка: вкладка в фоне не рисует кадры — шаг всё равно должен кончиться
      setTimeout(() => { if (walker?.done) { const d = walker.done; walker = null; hs.forEach(H => { if (H.icon) H.lit = H.litTo = 1 }); d() } }, 6000 / sceneSpeed())
    }),
    open: i => new Promise<void>(res => {
      const H = hs[i]; if (!H || !alive) return res()
      opened = i; H.to = 1; H.litTo = 1; H.openTo = 1; rewards.dusk(true)
      const fin = () => { rewards.fireworks(...roofAt(i)); rewards.confettiOver(); res() }
      if (o.reduced) { H.p = H.lit = H.open = 1; scene.touch(); return fin() }
      walker = { x: -16, step: 0, to: hx(i) + G.w * 0.5, stop: i, done: fin }
      scene.touch()
      setTimeout(() => { if (walker?.done) { const d = walker.done; walker.done = undefined; walker.x = walker.to; d() } }, 6000 / sceneSpeed())
    }),
    windowAt(i) { const r = host.getBoundingClientRect(), wr = winRect(G, hx(i), G.by); return { x: r.left + wr.x + wr.w / 2, y: r.top + wr.y + wr.h / 2 } },
    state: () => ({ n, today, painted: hs.map(H => H.to === 1 && H.def.state === 'future' || !!H.icon), lit: hs.map(H => H.litTo === 1), clocks: hs.map(H => H.hour), garlands, open: opened, walker: walker ? walker.x : null }),
    pose: () => ({ houses: hs.map((_, i) => ({ x: hx(i), y: G.by - G.h - G.rh - G.dy, w: G.w + G.dx, h: G.h + G.rh + G.dy })), walker: walker ? [walker.x, G.by + G.road * 0.36] : null }),
    destroy() { if (!alive) return; alive = false; walker = null; rewards.clear(); scene.destroy(); if ((window as any).__scene === api) delete (window as any).__scene },
  }
  ;(window as any).__scene = api
  return api
}
