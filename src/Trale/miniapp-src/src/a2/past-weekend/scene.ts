// @ts-nocheck — рисовалки карты курса (coursemap/engine/*.js) без подписей типов; наружу сцена отдаёт TripScene (ниже).
/* Фирменная сцена модуля «Выходные» — «Поездка по маленькой Грузии».
   Наклонная карта-диорама: слева море и Батуми, в центре Кутаиси, справа Тбилиси, сверху хребет и горы, между ними
   деревня с виноградником. По дороге едет маршрутка. Объём по делу: «поехали — приехали — вернулись» видно как путь.

   Графика — готовая, с карты курса (coursemap/engine/art.js: ridge, hill, landmarks, house, tree, boatSprite, umbrella,
   glow), звук — её же синтезатор (sound.js). Сами файлы карты не меняются.

   Производительность (раздел 2.3 плана): один <canvas>; всё неподвижное печётся один раз — фон целиком и каждое место
   двумя слоями («бледное» и «цветное»); кадр раскладывает ~15 готовых картинок, поэтому хватает 2D-холста (WebGL карты
   нужен от ~150 спрайтов в кадре — здесь их на порядок меньше). Кадры идут, только пока что-то движется.
   devicePixelRatio ≤ 2, частиц ≤ 60. Замер — window.__sceneStats (среднее и 95-й процентиль времени кадра). */
import { sprite, mirror, house, tree, hill, ridge, landmarks, boatSprite, umbrella, glow, rng } from '../../coursemap/engine/art.js'
import { createSound } from '../../coursemap/engine/sound.js'

export type Place = 'bat' | 'sea' | 'vil' | 'kut' | 'mta' | 'tbi'
export type Riders = 'we' | 'i' | 'they'
export interface TripScene {
  /** Где на холсте стоят места (CSS-пиксели внутри host) — туда встают DOM-кнопки. */
  spots(): Record<Place, { x: number; y: number; r: number }>
  riders(who: Riders): void
  /** Маршрутка едет в место по дороге; обещание — когда доехала. */
  drive(to: Place): Promise<void>
  /** Ошибка: короткий сигнал, маршрутка остаётся. */
  honk(): void
  /** Место «расцветает»: кольцо, из бледного в цветное. */
  bloom(p: Place): void
  /** Серия: радуга над дорогой и кораблик по морю. */
  rainbow(): void
  /** Финал: вся страна цветная, фейерверк над тремя городами. */
  fireworks(): void
  shutter(): void
  where(): Place
  visited(): Place[]
  pose(): { at: Place; x: number; y: number; moving: boolean }
  state(): { visited: Place[]; riders: Riders; frames: number }
  /** Бесконечный круг по стране — для замера кадров. */
  demo(on: boolean): void
  destroy(): void
}

const NODES = { bat: [0.34, 0.86], sea: [0.19, 0.55], vil: [0.44, 0.49], kut: [0.6, 0.73], mta: [0.6, 0.29], tbi: [0.85, 0.52] }
// дороги: от — до — точка изгиба
const ROADS = [['bat', 'sea', [0.33, 0.66]], ['bat', 'kut', [0.47, 0.9]], ['kut', 'vil', [0.5, 0.62]], ['kut', 'mta', [0.7, 0.5]], ['kut', 'tbi', [0.74, 0.74]]]
const PALS = [
  { wall: '#FBE9D2', side: '#E7C9A6', roof: '#D9573B', roofS: '#B4442C', win: '#FFD24A', door: '#7A4A26', acc: '#B4442C', trim: '#F6DDBE' },
  { wall: '#FFF3C9', side: '#EBD38E', roof: '#C9603A', roofS: '#A4482A', win: '#FFD24A', door: '#7A4A26', acc: '#3E8E41', trim: '#F6E7B0' },
  { wall: '#E3EEF9', side: '#BFD3EA', roof: '#5E7FA8', roofS: '#46648A', win: '#FFD24A', door: '#5A4735', acc: '#1B5FB0', trim: '#D3E2F3' },
  { wall: '#F7D9D0', side: '#E3B4A6', roof: '#A8554A', roofS: '#873F36', win: '#FFD24A', door: '#5A4735', acc: '#E01A3C', trim: '#F1C8BC' },
]
const depth = (v) => 0.6 + 0.52 * v
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const outBack = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }

let arts = null
function artKit() {
  if (arts) return arts
  const lm = landmarks(['ა', 'ბ', 'გ', 'დ', 'ე', 'ვ', 'ზ', 'თ'])
  const mark = (name, live = true) => { const L = lm[name]; return sprite(L.w, L.h, L.ax, L.ay, (c) => { L.stat(c); if (live && L.live) L.live(c, { t: -1, a: 0 }) }) }
  const busOf = (who) => sprite(40, 26, 20, 23, (c) => {
    c.fillStyle = 'rgba(70,50,16,.2)'; c.beginPath(); c.ellipse(0, 0.5, 16, 3, 0, 0, 7); c.fill()
    const g = c.createLinearGradient(0, -19, 0, -3); g.addColorStop(0, '#FFE27A'); g.addColorStop(0.6, '#F5B820'); g.addColorStop(1, '#C98A0C')
    c.beginPath(); c.roundRect(-16, -19, 31, 16, [4, 7, 3, 3]); c.fillStyle = g; c.fill(); c.strokeStyle = '#8A5A08'; c.lineWidth = 0.9; c.stroke()
    c.fillStyle = '#E01A3C'; c.fillRect(-16, -8.4, 31, 1.8)
    const heads = who === 'we' ? ['#D49A5B', '#F2C9A0', '#9AA0A6'] : who === 'i' ? [null, null, '#D49A5B'] : ['#F2C9A0', '#EDB98C', null]
    ;[-13.4, -5.6, 2.2].forEach((x, i) => {
      c.fillStyle = '#CFE8FA'; c.beginPath(); c.roundRect(x, -17, 6.6, 6.6, 1.4); c.fill()
      if (heads[i]) { c.fillStyle = heads[i]; c.beginPath(); c.arc(x + 3.3, -12.6, 2.5, 0, 7); c.fill(); if (i === 1) { c.fillStyle = '#3A2412'; c.beginPath(); c.arc(x + 3.3, -13.6, 2.5, Math.PI, 0); c.fill() } if (heads[i] === '#D49A5B') { c.fillStyle = '#F26B5B'; c.fillRect(x + 1.3, -10.9, 4, 1.2) } }
    })
    c.fillStyle = '#BFE0F5'; c.beginPath(); c.moveTo(10, -17); c.lineTo(12.4, -17); c.lineTo(14.6, -11.4); c.lineTo(10, -11.4); c.closePath(); c.fill()
    ;[-9.5, 8.5].forEach((x) => { c.fillStyle = '#2A211B'; c.beginPath(); c.arc(x, -2.6, 3.3, 0, 7); c.fill(); c.fillStyle = '#C9C2B4'; c.beginPath(); c.arc(x, -2.6, 1.3, 0, 7); c.fill() })
    c.fillStyle = '#FFF3B0'; c.beginPath(); c.arc(14.6, -6, 1, 0, 7); c.fill()
  })
  const bus = {}
  for (const w of ['we', 'i', 'they']) { const r = busOf(w); bus[w] = { r, l: mirror(r) } }
  arts = {
    lm, bus,
    wheelBase: sprite(lm.wheel.w, lm.wheel.h, lm.wheel.ax, lm.wheel.ay, (c) => lm.wheel.stat(c)),
    alphabet: mark('alphabet'), bagrati: mark('bagrati'), tower: mark('tower'), narikala: mark('narikala'), bridge: mark('bridge'),
    gergeti: mark('gergeti'), svan: mark('svan'),
    houses: [
      house({ w: 22, h: 17, d: 12, roof: 'gable', cols: 2, chimney: true, pal: PALS[0], seed: 1 }),
      house({ w: 20, h: 24, d: 12, roof: 'hip', floors: 2, cols: 2, balcony: true, pal: PALS[1], seed: 2 }),
      house({ w: 24, h: 26, d: 13, roof: 'flat', floors: 2, cols: 3, balcony: true, pal: PALS[2], seed: 3 }),
      house({ w: 20, h: 16, d: 11, roof: 'gable', cols: 2, pal: PALS[3], seed: 4 }),
      house({ w: 26, h: 18, d: 13, roof: 'gable', cols: 3, chimney: true, awning: true, pal: PALS[1], seed: 5 }),
    ],
    trees: { round: [tree('round', true, 0), tree('round', true, 1)], palm: tree('palm', true), cyp: tree('cypress', true), pine: [tree('pine', true, 0), tree('pine', true, 1)] },
    umb: [umbrella('#E01A3C'), umbrella('#F5B820'), umbrella('#1B5FB0')], boat: boatSprite(false), ship: boatSprite(true),
  }
  return arts
}

// Что стоит в каждом месте: [спрайт, dx, dy, масштаб]; рисуется по порядку dy (дальнее раньше)
function layoutOf(A) {
  const H = A.houses, T = A.trees
  return {
    bat: [[A.alphabet, 16, -10, 0.36], [H[2], -4, 4, 0.95], [H[1], 20, 8, 0.9], [T.palm, -30, 6, 0.9], [T.palm, 34, 12, 0.8], [H[0], 6, 16, 0.95], [T.palm, -12, 20, 0.85]],
    sea: [[A.umb[0], -4, -2, 1.1], [A.umb[1], 10, 6, 1.1], [T.palm, 20, -6, 0.85], [A.umb[2], -2, 14, 1.1], [A.boat, -34, 4, 0.95]],
    vil: [[T.cyp, -24, -8, 0.8], [H[0], -8, -4, 0.9], [H[4], 14, 0, 0.85], [T.cyp, 30, -2, 0.75], [H[3], -22, 10, 0.85], [T.round[0], 4, 14, 0.7]],
    kut: [[A.bagrati, 0, -8, 0.34], [H[1], -26, 8, 0.85], [T.round[1], 26, 2, 0.8], [H[3], 22, 12, 0.85], [H[0], -4, 16, 0.85], [T.round[0], -36, 16, 0.75]],
    mta: [[A.gergeti, 4, 0, 0.36], [A.svan, -38, 10, 0.4], [T.pine[0], 34, 8, 0.8], [T.pine[1], 44, 14, 0.75], [T.pine[0], -14, 16, 0.8], [T.pine[1], 14, 18, 0.7]],
    tbi: [[A.tower, -12, -16, 0.27], [A.narikala, 14, -4, 0.3], [H[2], -24, 10, 0.85], [H[1], -4, 12, 0.9], [A.bridge, 16, 24, 0.3], [H[3], 22, 10, 0.8]],
  }
}

export function makeTripScene(host: HTMLElement, o: { visited?: Place[]; sound?: boolean } = {}): TripScene {
  const A = artKit(), LAY = layoutOf(A)
  const cv = document.createElement('canvas'); cv.className = 'pw-cv'
  host.prepend(cv)
  const ctx = cv.getContext('2d')
  const snd = createSound(); if (o.sound === false) snd.setOn(false)
  const unlock = () => snd.unlock(); host.addEventListener('pointerdown', unlock, { capture: true })
  let W = 0, H = 0, dpr = 1, k = 1, bg = null, dead = false
  const places = {}   // place → { x, y, s, pale, color, ox, oy, w, h, f (0 бледное … 1 цветное), pop }
  const lit = new Set(o.visited ?? [])
  let who = 'we', at = 'bat', pos = { x: 0, y: 0 }, dirX = 1, moving = null, raf = 0, last = 0, frames = 0, demo = false
  const parts = []    // искры и пыль: { x, y, vx, vy, life, max, col, r }
  const rings = []    // кольца расцвета: { x, y, t }
  let bow = 0, bowT = -1, sail = -1, flash = 0, wheelA = 0, wheelSpin = 0, shake = 0, fwLeft = 0, fwT = 0

  const px = (p) => ({ x: NODES[p][0] * W, y: NODES[p][1] * H })
  const curve = (a, b, c, n = 26) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]) } return out }
  const roadPts = (r) => curve(NODES[r[0]], NODES[r[1]], r[2]).map(([u, v]) => [u * W, v * H])
  // путь по дорогам: дерево с развилками в Батуми и Кутаиси
  function route(from, to) {
    const adj = {}; ROADS.forEach((r) => { (adj[r[0]] ??= []).push([r[1], r, false]); (adj[r[1]] ??= []).push([r[0], r, true]) })
    const seen = { [from]: null }, q = [from]
    while (q.length) { const n = q.shift(); if (n === to) break; for (const [m, r, rev] of adj[n]) if (!(m in seen)) { seen[m] = [n, r, rev]; q.push(m) } }
    const legs = []; for (let n = to; seen[n]; n = seen[n][0]) legs.unshift(seen[n])
    return legs.flatMap(([, r, rev]) => { const p = roadPts(r); return rev ? p.reverse() : p })
  }

  function bake() {
    const r = host.getBoundingClientRect(); W = Math.max(200, Math.round(r.width)); H = Math.max(180, Math.round(r.height))
    dpr = Math.min(2, window.devicePixelRatio || 1); k = Math.max(0.72, Math.min(1.5, Math.min(W / 350, H / 360)))
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'
    // ── фон: небо, хребет, земля, море, дороги — один раз
    bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr
    const c = bg.getContext('2d'); c.scale(dpr, dpr)
    const hz = H * 0.17
    let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#A9D8F5'); g.addColorStop(1, '#EAF5FB'); c.fillStyle = g; c.fillRect(0, 0, W, hz + 2)
    const far = ridge(W, Math.round(hz * 0.9), 7, { freqs: [3, 7, 13], amps: [1, 0.5, 0.25], rock: ['#B9C6D6', '#9FB0C6'], snow: 0.5, haze: 'rgba(234,245,251,.75)' })
    c.drawImage(far.img, 0, hz - far.h + 1, far.w, far.h)
    const near = ridge(W, Math.round(hz * 0.62), 19, { freqs: [2, 5, 11], amps: [1, 0.6, 0.3], rock: ['#A9BFA6', '#8FAB8E'], snow: 0.82, haze: 'rgba(226,236,212,.85)' })
    c.drawImage(near.img, 0, hz - near.h + 2, near.w, near.h)
    g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#DCE8C4'); g.addColorStop(0.5, '#E9E6C6'); g.addColorStop(1, '#F1E6C4'); c.fillStyle = g; c.fillRect(0, hz, W, H - hz)
    // мягкие холмы (никогда не треугольники) — рельеф, чтобы земля не была плоской
    const rr = rng(11)
    ;[[0.5, 0.28, 120, 26], [0.78, 0.3, 110, 30], [0.92, 0.36, 90, 22], [0.35, 0.33, 80, 16], [0.7, 0.4, 100, 18], [0.9, 0.86, 130, 26], [0.62, 0.95, 120, 18]].forEach(([u, v, w, h], i) => {
      const hl = hill(w * k, h * k, 3 + i * 5, i < 3 ? ['#CFE0B4', '#B7CE98', '#9DB982'] : ['#DDE6C8', '#CBD9AE', '#B5C89A'], i < 2 ? 0.34 : 0)
      c.drawImage(hl.img, u * W - hl.ax, v * H - hl.ay, hl.w, hl.h)
    })
    // море слева с волнистым берегом
    const coast = [[0.33, 0.17], [0.2, 0.3], [0.1, 0.43], [0.12, 0.6], [0.2, 0.73], [0.18, 0.88], [0.12, 1.02]]
    const shore = (off) => { c.beginPath(); c.moveTo(-2, hz); c.lineTo(coast[0][0] * W + off, hz); for (let i = 1; i < coast.length; i++) { const [u0, v0] = coast[i - 1], [u1, v1] = coast[i]; c.quadraticCurveTo(u0 * W + off + (i % 2 ? 10 : -8) * k, (v0 + v1) / 2 * H, u1 * W + off, v1 * H) } c.lineTo(-2, H + 2); c.closePath() }
    shore(7 * k); c.fillStyle = '#F6E7B6'; c.fill()                                   // пляж
    shore(2 * k); c.fillStyle = '#EAF7FC'; c.fill()                                   // пена
    shore(0); g = c.createLinearGradient(0, hz, W * 0.3, H); g.addColorStop(0, '#8CCBEB'); g.addColorStop(0.5, '#4FA9DE'); g.addColorStop(1, '#2C7FC2'); c.fillStyle = g; c.fill()
    c.save(); shore(0); c.clip(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.2
    for (let i = 0; i < 16; i++) { const x = rr() * W * 0.3, y = hz + 8 + rr() * (H - hz - 12), l = (6 + rr() * 8) * k; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2.4, x + l, y); c.stroke() }
    c.restore()
    // дороги: тёплая полоса со светлой серединой
    ROADS.forEach((r) => { const p = roadPts(r); const line = (w, col, dash) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = w * k; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]) }; line(9, 'rgba(120,96,56,.22)'); line(7, '#E9D7A8'); line(1.1, '#fff', [5 * k, 6 * k]) })
    // деревья вдоль дорог и по полям (бледная земля оживает от мест — сами деревья цветные, но мелкие)
    for (let i = 0; i < 26; i++) { const u = 0.3 + rr() * 0.68, v = 0.24 + rr() * 0.74; if (Object.values(NODES).some(([a, b]) => Math.hypot((a - u) * W, (b - v) * H) < 46 * k)) continue; if (ROADS.some((r) => roadPts(r).some(([x, y]) => Math.hypot(x - u * W, y - v * H) < 12 * k))) continue; const t = v < 0.4 ? A.trees.pine[i % 2] : i % 5 === 0 ? A.trees.cyp : A.trees.round[i % 2], s = depth(v) * 0.5 * k; c.globalAlpha = 0.8; c.drawImage(t.img, u * W - t.ax * s, v * H - t.ay * s, t.w * s, t.h * s); c.globalAlpha = 1 }
    // виноградник у деревни
    const [vu, vv] = NODES.vil; c.strokeStyle = '#8CC063'; c.lineWidth = 2.6 * k; c.setLineDash([4 * k, 2.4 * k])
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(vu * W - 44 * k + i * 4 * k, vv * H + (22 + i * 5) * k); c.lineTo(vu * W + 6 * k + i * 4 * k, vv * H + (18 + i * 5) * k); c.stroke() }
    c.setLineDash([])
    // ── места: каждое — два слоя, бледное и цветное
    for (const p of Object.keys(NODES)) {
      const { x, y } = px(p), s = depth(NODES[p][1]) * k, w = Math.ceil(150 * s), h = Math.ceil(150 * s), ox = Math.round(w / 2), oy = Math.round(h * 0.72)
      const color = document.createElement('canvas'); color.width = w * dpr; color.height = h * dpr
      const cc = color.getContext('2d'); cc.scale(dpr, dpr); cc.translate(ox, oy)
      // подложка-поляна, чтобы место читалось пятном
      cc.fillStyle = p === 'sea' ? 'rgba(246,231,182,.0)' : 'rgba(190,214,150,.55)'; cc.beginPath(); cc.ellipse(0, 10 * s, 52 * s, 24 * s, 0, 0, 7); cc.fill()
      ;[...LAY[p]].sort((a, b) => a[2] - b[2]).forEach(([sp, dx, dy, sc]) => { const q = sc * s; cc.drawImage(sp.img, dx * s - sp.ax * q, dy * s - sp.ay * q, sp.w * q, sp.h * q) })
      if (p === 'bat') { const q = 0.36 * s, sp = A.wheelBase; cc.drawImage(sp.img, -24 * s - sp.ax * q, -6 * s - sp.ay * q, sp.w * q, sp.h * q) }
      const pale = document.createElement('canvas'); pale.width = color.width; pale.height = color.height
      const pc = pale.getContext('2d'); pc.drawImage(color, 0, 0); pc.globalCompositeOperation = 'source-atop'; pc.fillStyle = 'rgba(236,228,208,.55)'; pc.fillRect(0, 0, pale.width, pale.height)
      const old = places[p]
      places[p] = { x, y, s, pale, color, ox, oy, w, h, f: old ? old.f : lit.has(p) ? 1 : 0, pop: 0 }
    }
    const here = px(at); pos = { x: here.x + 30 * k * depth(NODES[at][1]), y: here.y + 24 * k * depth(NODES[at][1]) }
  }
  const park = (p) => { const n = px(p), s = depth(NODES[p][1]) * k; return [n.x + 30 * s, n.y + 24 * s] }

  // ── замер кадров
  const times = []
  const stats = {
    get frames() { return times.length },
    get avg() { return times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0 },
    get p95() { if (!times.length) return 0; const s = [...times].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * 0.95))] },
    reset() { times.length = 0 },
  }
  try { window.__sceneStats = stats } catch { /* нет окна */ }

  const spark = (x, y, n, cols, power = 1) => { for (let i = 0; i < n && parts.length < 60; i++) { const a = Math.random() * 7, v = (30 + Math.random() * 70) * power; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30 * power, life: 0, max: 0.6 + Math.random() * 0.5, col: cols[i % cols.length], r: 1.4 + Math.random() * 1.6, g: 90 }) } }
  const GOLD = ['#F5B820', '#E01A3C', '#1B5FB0', '#3E8E41', '#fff']

  function update(dt) {
    let busy = false
    if (moving) {
      busy = true
      moving.t = Math.min(1, moving.t + dt / moving.dur)
      const e = ease(moving.t), f = e * (moving.pts.length - 1), i = Math.min(moving.pts.length - 2, Math.floor(f)), u = f - i
      const [x0, y0] = moving.pts[i], [x1, y1] = moving.pts[i + 1]
      const nx = x0 + (x1 - x0) * u, ny = y0 + (y1 - y0) * u
      if (Math.abs(nx - pos.x) > 0.05) dirX = nx > pos.x ? 1 : -1
      pos.x = nx; pos.y = ny
      const speed = Math.sin(moving.t * Math.PI); snd.hum(speed)
      if (speed > 0.4 && parts.length < 40 && Math.random() < 0.5) parts.push({ x: pos.x - dirX * 12 * k, y: pos.y - 2, vx: -dirX * 14, vy: -8, life: 0, max: 0.5, col: 'rgba(160,140,100,.5)', r: 2.2, g: 0 })
      if (moving.t >= 1) { const m = moving; moving = null; snd.hum(0); at = m.to; m.done() }
    }
    for (const p of Object.values(places)) { if (p.target !== undefined && p.f !== p.target) { p.f = Math.min(p.target, p.f + dt / 0.6); busy = true } if (p.pop > 0) { p.pop = Math.max(0, p.pop - dt / 0.7); busy = true } }
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt / 0.9; if (rings[i].t >= 1) rings.splice(i, 1); else busy = true }
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life += dt; if (q.life >= q.max) { parts.splice(i, 1); continue } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; busy = true }
    if (bowT >= 0) { bowT += dt; bow = bowT < 0.6 ? bowT / 0.6 : bowT > 3 ? Math.max(0, 1 - (bowT - 3) / 0.8) : 1; if (bowT > 3.8) { bowT = -1; bow = 0 } busy = true }
    if (sail >= 0) { sail += dt / 4.2; if (sail >= 1) sail = -1; busy = true }
    if (flash > 0) { flash = Math.max(0, flash - dt / 0.28); busy = true }
    if (shake > 0) { shake = Math.max(0, shake - dt / 0.4); busy = true }
    if (wheelSpin > 0) { wheelSpin = Math.max(0, wheelSpin - dt); wheelA += dt * 1.6; busy = true }
    if (fwLeft > 0) { fwT -= dt; if (fwT <= 0) { fwT = 0.42; fwLeft--; const p = ['bat', 'kut', 'tbi'][fwLeft % 3], n = px(p); parts.length = Math.min(parts.length, 40); spark(n.x, n.y - (70 + Math.random() * 30) * k, 20, GOLD, 1.5); snd.pop(); snd.note(fwLeft + 3, { vol: 0.05 }) } busy = true }
    return busy
  }

  function draw() {
    const c = ctx
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.drawImage(bg, 0, 0, W, H)
    // радуга над дорогой — под местами
    if (bow > 0) { const a = px('kut'), b = px('tbi'), cx = (a.x + b.x) / 2, cy = Math.max(a.y, b.y) + 6 * k, R = Math.hypot(b.x - a.x, b.y - a.y) * 0.62; c.lineWidth = 3 * k; ['#E01A3C', '#F28A1E', '#F5B820', '#3E8E41', '#1B5FB0', '#7A3FA0'].forEach((col, i) => { c.strokeStyle = col; c.globalAlpha = 0.6 * bow; c.beginPath(); c.arc(cx, cy, R - i * 3 * k, Math.PI, Math.PI + Math.PI * Math.min(1, bow * 1.2)); c.stroke() }); c.globalAlpha = 1 }
    // кораблик идёт вдоль берега
    if (sail >= 0) { const sp = A.ship, s = 0.42 * k, x = W * (0.03 + 0.05 * Math.sin(sail * 6)), y = H * (0.95 - sail * 0.68); c.globalAlpha = Math.min(1, sail * 6, (1 - sail) * 6); c.drawImage(sp.img, x - sp.ax * s, y - sp.ay * s + Math.sin(sail * 30) * 1.4, sp.w * s, sp.h * s); c.globalAlpha = 1 }
    for (const r of rings) { c.strokeStyle = `rgba(245,184,32,${(0.8 * (1 - r.t)).toFixed(3)})`; c.lineWidth = 3 * k * (1 - r.t) + 1; c.beginPath(); c.ellipse(r.x, r.y + 6 * k, (16 + r.t * 70) * k, (8 + r.t * 34) * k, 0, 0, 7); c.stroke() }
    // места и маршрутка — по глубине (что ниже, то ближе)
    const order = Object.keys(places).sort((a, b) => places[a].y - places[b].y); let busDrawn = false
    const drawBus = () => {
      busDrawn = true
      const sp = A.bus[who][dirX > 0 ? 'r' : 'l'], s = depth(pos.y / H) * k * 0.95
      const bob = moving ? Math.sin(performance.now() / 55) * 0.8 : 0, sx = shake > 0 ? Math.sin(shake * 40) * 3 * shake : 0
      c.drawImage(sp.img, pos.x + sx - sp.ax * s, pos.y + bob - sp.ay * s, sp.w * s, sp.h * s)
    }
    for (const name of order) {
      const p = places[name]
      if (!busDrawn && pos.y < p.y + 12 * k * p.s) drawBus()
      const sc = 1 + 0.1 * Math.sin(Math.min(1, 1 - p.pop) * Math.PI) * (p.pop > 0 ? 1 : 0), dw = p.w * sc, dh = p.h * sc, dx = p.x - p.ox * sc, dy = p.y - p.oy * sc
      if (p.f < 1) { c.globalAlpha = 1; c.drawImage(p.pale, dx, dy, dw, dh) }
      if (p.f > 0) { c.globalAlpha = p.f; c.drawImage(p.color, dx, dy, dw, dh); c.globalAlpha = 1 }
      if (name === 'bat') { const L = A.lm.wheel, q = 0.36 * p.s * sc; c.save(); c.translate(p.x - 24 * p.s * sc, p.y - 6 * p.s * sc); c.scale(q, q); c.globalAlpha = 0.3 + 0.7 * p.f; L.live(c, { a: wheelA, t: -1 }); c.restore(); c.globalAlpha = 1 }
      if (p.f >= 1 && p.pop > 0) glow(c, p.x, p.y - 24 * p.s, 5 * k, p.pop * 0.8)
    }
    if (!busDrawn) drawBus()
    for (const q of parts) { c.globalAlpha = Math.max(0, 1 - q.life / q.max); c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * k, 0, 7); c.fill() }
    c.globalAlpha = 1
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${(flash * 0.7).toFixed(3)})`; c.fillRect(0, 0, W, H) }
  }

  function frame(t) {
    raf = 0; if (dead) return
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60; last = t
    const t0 = performance.now()
    const busy = update(dt); draw()
    times.push(performance.now() - t0); if (times.length > 600) times.shift(); frames++
    if (busy || demo) raf = requestAnimationFrame(frame); else last = 0
  }
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame) }

  const api: TripScene = {
    spots() { const out = {}; for (const [p, q] of Object.entries(places)) out[p] = { x: q.x, y: q.y - 12 * q.s, r: 34 * q.s }; return out },
    riders(w) { who = w; kick() },
    drive(to) {
      return new Promise((done) => {
        if (to === at && !moving) return done()
        const [ex, ey] = park(to), pts = [[pos.x, pos.y], ...route(at, to), [ex, ey]]
        let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
        const fast = window.__fast ? 3 : 1
        if (reduced()) { pos = { x: ex, y: ey }; at = to; kick(); return done() }
        moving = { pts, t: 0, to, done, dur: Math.max(0.7, Math.min(2.2, len / (230 * k))) / fast }
        snd.whoosh(); kick()
      })
    },
    honk() { shake = 1; snd.horn(); kick() },
    bloom(p) {
      const q = places[p]; if (!q) return
      const first = !lit.has(p); lit.add(p); q.target = 1; q.pop = 1
      if (reduced()) q.f = 1
      rings.push({ x: q.x, y: q.y, t: 0 }); spark(q.x, q.y - 20 * q.s, first ? 16 : 8, GOLD)
      if (p === 'bat') wheelSpin = 2.4
      snd.chime(first ? 4 : 2, first ? 1 : 3); kick()
    },
    rainbow() { bowT = 0; sail = 0; snd.chord(); kick() },
    fireworks() { for (const p of Object.keys(places)) { lit.add(p); places[p].target = 1 } fwLeft = 9; fwT = 0.2; wheelSpin = 5; snd.peal(); kick() },
    shutter() { flash = 1; snd.tick(); snd.tone(1800, { vol: 0.05, dur: 0.06, type: 'square' }); kick() },
    where: () => at,
    visited: () => [...lit],
    pose: () => ({ at, x: pos.x, y: pos.y, moving: !!moving }),
    state: () => ({ visited: [...lit], riders: who, frames }),
    demo(on) {
      demo = on; if (!on) return
      const tour = ['sea', 'bat', 'kut', 'vil', 'kut', 'mta', 'kut', 'tbi', 'kut', 'bat']; let i = 0
      const next = () => { if (!demo || dead) return; const to = tour[i++ % tour.length]; api.drive(to).then(() => { api.bloom(to); if (i % 3 === 0) api.rainbow(); next() }) }
      next()
    },
    destroy() { dead = true; demo = false; cancelAnimationFrame(raf); ro?.disconnect(); host.removeEventListener('pointerdown', unlock, { capture: true }); snd.destroy(); cv.remove(); try { if (window.__scene === pub) delete window.__scene } catch { /* нет окна */ } },
  }
  const pub = { pose: api.pose, state: api.state, demo: api.demo }
  try { window.__scene = pub } catch { /* нет окна */ }
  bake(); draw()
  let ro = null
  if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(() => { const r = host.getBoundingClientRect(); if (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1) { bake(); kick(); host.dispatchEvent(new CustomEvent('pw-layout')) } }); ro.observe(host) }
  return api
}
