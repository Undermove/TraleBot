// @ts-nocheck — сцена рисует на холсте; что отдаётся наружу — в интерфейсе Flat ниже.
/* Фирменная сцена модуля «Дом и адрес» — «Квартира Нино» в разрезе (план A2, раздел 12.1).
   Изометрическая квартира без потолка: четыре комнаты (ოთახი, სამზარეულო, საძინებელი, აბაზანა) за низкими
   перегородками. Объём по делу: «большой стол — в кухню, маленькая кровать — в спальню» — это вещь, её размер и место.

   Мир меняется от прогресса: обставленная квартира хранится между уроками (localStorage), коробки переезда
   в гостиной тают с каждой поставленной вещью, обставленная комната загорается тёплым светом, кот занимает диван
   (или кровать), в конце части — новоселье: тёплый свет из окон, гирлянда, гости (мама Нино входит в дверь
   с цветами, соседка с подарком), конфетти.

   Правила сцен (раздел 2.3 плана): один холст (lessonkit/scene/iso → createScene); неподвижное — пол, стены,
   перегородки, расставленная мебель, коробки — один раз в слой; в кадре только живое (падающая вещь, Бомбора, кот,
   свет, частицы); цикл стоит, пока ничего не движется; dpr ≤ 2; частиц ≤ 60; замер — window.__sceneStats.
   Поверх холста — невидимые кнопки комнат (их нажимает ученик и автоигрок). */
import { createScene, isoCamera, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { isoBombora, catBody } from '../../lessonkit/puppets'
import { DIM, EDGE, canvasPen, drawThing } from './furniture'
// гости новоселья — те же Нино и мама Нино, что на кухне «Сделай, пожалуйста»; соседка — та же кукла в другом платье
import { ART, person } from '../plans-requests/art'

const A = Math.SQRT1_2
const WX = 6, WY = 5, WALL = 1.9, PART = 0.5
/** Комнаты: прямоугольник на полу, цвет пола и место для вещей. */
export const ROOMS = {
  room: { x0: 0, x1: 3.2, y0: 0, y1: 2.6, floor: ['#E7B77C', '#D8A46A'], slots: [[1.0, 1.25], [2.25, 0.95], [1.9, 2.0]] },
  kitchen: { x0: 3.2, x1: 6, y0: 0, y1: 2.6, floor: ['#F4EEE2', '#D9CFBD'], slots: [[4.6, 1.4], [3.85, 0.85], [5.35, 2.05]] },
  bedroom: { x0: 0, x1: 3.6, y0: 2.6, y1: 5, floor: ['#C99A6A', '#B98A5B'], slots: [[1.2, 3.85], [2.75, 3.4], [2.6, 4.5]] },
  bath: { x0: 3.6, x1: 6, y0: 2.6, y1: 5, floor: ['#CFE6F2', '#A9CFE3'], slots: [[4.8, 3.75], [4.25, 3.25], [5.4, 4.45]] },
}
export const ROOM_IDS = Object.keys(ROOMS)
/** Перегородки: [x0, y0, x1, y1] — тонкие и низкие, с проходами. */
const PARTS = [[0, 2.6, 1.15, 2.6], [2.0, 2.6, 4.35, 2.6], [5.15, 2.6, 6, 2.6], [3.2, 0, 3.2, 0.8], [3.2, 1.75, 3.2, 2.6], [3.6, 2.6, 3.6, 3.35], [3.6, 4.2, 3.6, 5]]
export const KINDS = Object.keys(DIM)
const KEY = 'tralebot.cityHome.flat.v1'
const NEIGHBOUR = person('sosedi', { dress: '#3F7FD0', dressEdge: '#1F4A85', hair: '#B5651D' })
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t
const backOut = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2

// SVG-строка → картинка (одна на строку): кот рисуется SVG-куклой «Моего дня»
const IMAGES = new Map()
function svgImage(svg) {
  let img = IMAGES.get(svg)
  if (img) return img
  let s = svg
  try {
    const el = new DOMParser().parseFromString(svg, 'text/html').body.firstElementChild
    const vb = (el.getAttribute('viewBox') ?? '').split(/\s+/)
    if (vb.length === 4 && !el.getAttribute('width')) { el.setAttribute('width', vb[2]); el.setAttribute('height', vb[3]) }
    s = new XMLSerializer().serializeToString(el)
    if (!s.includes('http://www.w3.org/2000/svg')) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
  } catch {}
  img = new Image(); img.decoding = 'async'
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  IMAGES.set(svg, img)
  return img
}

export interface Thing { k: string; big?: boolean; old?: boolean; room: string; slot?: number }
export interface FlatOpts {
  /** Подписи комнат по-грузински поверх сцены: { room: ['ოთახი', 'комната'] }. Без них — комнату узнаёшь сам. */
  signs?: Record<string, [string, string]> | null
  /** Начальная обстановка вместо сохранённой (для тестов и снимков). */
  things?: Thing[]
  /** Номер урока (с нуля): от него зависят коробки переезда, если сохранения нет. */
  lesson?: number
  /** Не сохранять расстановку (раунды повторения в чужих модулях). */
  ephemeral?: boolean
  tone?: (f: number, d: number, type?: string, gain?: number, slide?: number) => void
  font?: string
  reduced?: boolean
}
export interface Flat {
  el: HTMLElement
  /** Невидимая кнопка: room:<id>, cat, bom. */
  hot(id: string): HTMLButtonElement
  hots(): HTMLButtonElement[]
  /** Комната под точкой экрана (clientX, clientY) — для перетаскивания. */
  roomAt(cx: number, cy: number): string | null
  /** Поставить вещь в комнату: падает сверху с отскоком; верно — комната загорается, если обставлена. */
  place(t: Thing): Promise<void>
  /** Вещь не туда: покачать комнату. */
  shake(room: string): void
  /** Свет в комнате (обставлена) и кот на диване. */
  light(room: string, on?: boolean): void
  /** Подсветить пол комнаты (мягкое свечение контура): куда ставить. null — снять. */
  aim(room: string | null): void
  /** Новоселье: тёплый свет, гирлянды, гости, конфетти. */
  party(): Promise<void>
  hop(): void
  sparkle(room: string, n?: number): void
  things(): Thing[]
  state(): any
  pose(): string
  demo(on: boolean): void
  destroy(): void
}

function load(lesson): Thing[] {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (Array.isArray(s)) return s.filter(t => DIM[t.k] && ROOMS[t.room]) } catch {}
  // сохранения нет (новый телефон, первый заход с середины модуля): обставлено столько, сколько пройдено уроков второй части
  const base: Thing[] = [{ k: 'table', big: true, room: 'kitchen' }, { k: 'bed', big: true, room: 'bedroom' }, { k: 'sofa', big: true, room: 'room' }, { k: 'tv', room: 'room' }, { k: 'chair', room: 'kitchen' }, { k: 'wardrobe', room: 'bedroom' }]
  return lesson >= 10 ? base : lesson >= 7 ? base.slice(0, 2) : []
}
function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list.map(({ k, big, old, room }) => ({ k, big, old, room })))) } catch {} }

export function makeFlat(host: HTMLElement, o: FlatOpts = {}): Flat {
  const wrap = document.createElement('div'); wrap.className = 'hscene'; host.append(wrap)
  const tone = o.tone ?? (() => {})
  const reduced = o.reduced ?? (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } })()
  let list: Thing[] = (o.things ?? load(o.lesson ?? 0)).map(t => ({ ...t }))
  // слоты: вещь занимает свободное место своей комнаты (не больше трёх вещей на комнату — старая уступает новой)
  const assign = () => {
    for (const id of ROOM_IDS) {
      const inRoom = list.filter(t => t.room === id)
      while (inRoom.length > 3) { const old = inRoom.shift(); list = list.filter(t => t !== old) }
      inRoom.forEach((t, i) => { t.slot = i })
    }
  }
  assign()
  const lit = new Set(ROOM_IDS.filter(r => list.some(t => t.room === r)))
  let cam = null, falling = null, party = 0, glowT = 0, demo = false, aimRoom = null, aimT = 0
  const guests = []
  let wall = WALL
  const shakes = {}, sparks = []
  const bom = { x: 2.4, y: 3.4, hop: 0, dir: 1, step: 0, walk: null }
  const cat = { at: null, t: 1 }
  const bomSprite = isoBombora()
  const boxesLeft = () => Math.max(0, 6 - list.length)

  /* ───── рисовалки ───── */
  const P = (x, y, z = 0) => cam.P(x, y, z)
  const poly = (g, pts, fill, stroke = EDGE, lw = 1) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill() } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke() } }
  const box = (g, x0, y0, x1, y1, z0, z1, c, lw = 1) => {
    poly(g, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], c.left, EDGE, lw)
    poly(g, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], c.right, EDGE, lw)
    poly(g, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], c.top, EDGE, lw)
  }
  // одна вещь: (x, y) — центр на полу, z — высота над полом (падение)
  const thing = (g, t, x, y, z = 0, sq = 1) => drawThing(canvasPen(g), P, t, x, y, cam.s, z, sq, lit.has(t.room))
  // коробка переезда
  function crate(g, x, y, z = 0, w = 0.62) {
    box(g, x - w / 2, y - w / 2, x + w / 2, y + w / 2, z, z + w * 0.8, { top: '#E3B676', left: '#C98F4E', right: '#A9703A' })
    poly(g, [P(x, y - w / 2, z + w * 0.8), P(x, y + w / 2, z + w * 0.8)], null, '#F5E6C8', 3)
  }
  const thingXY = t => ROOMS[t.room].slots[t.slot ?? 0]

  /* ───── неподвижное: один раз в слой ───── */
  function paint(g, size) {
    // пол-плита с торцами (модель в разрезе)
    const T = 0.22
    poly(g, [P(WX, 0, 0), P(WX, WY, 0), P(WX, WY, -T), P(WX, 0, -T)], '#B98A5B')
    poly(g, [P(0, WY, 0), P(WX, WY, 0), P(WX, WY, -T), P(0, WY, -T)], '#D9A066')
    // полы комнат
    for (const r of Object.values(ROOMS)) {
      poly(g, [P(r.x0, r.y0), P(r.x1, r.y0), P(r.x1, r.y1), P(r.x0, r.y1)], r.floor[0], EDGE, 1.2)
      g.save(); g.beginPath(); [P(r.x0, r.y0), P(r.x1, r.y0), P(r.x1, r.y1), P(r.x0, r.y1)].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip()
      g.strokeStyle = r.floor[1]; g.lineWidth = 1
      for (let x = r.x0 + 0.45; x < r.x1; x += 0.45) { const [a, b] = P(x, r.y0), [c, d] = P(x, r.y1); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() }
      if (r === ROOMS.kitchen || r === ROOMS.bath) for (let y = r.y0 + 0.45; y < r.y1; y += 0.45) { const [a, b] = P(r.x0, y), [c, d] = P(r.x1, y); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() }
      g.restore()
    }
    // стены: левая (x = 0) и правая (y = 0), с окнами и входной дверью
    poly(g, [P(0, 0, 0), P(0, WY, 0), P(0, WY, wall), P(0, 0, wall)], '#FBEBCB', EDGE, 1.4)
    poly(g, [P(0, 0, 0), P(WX, 0, 0), P(WX, 0, wall), P(0, 0, wall)], '#F3DBB0', EDGE, 1.4)
    poly(g, [P(0, 0, wall), P(0, WY, wall), P(-0.14, WY, wall), P(-0.14, -0.14, wall), P(WX, -0.14, wall), P(WX, 0, wall)], '#E9D2A4', EDGE, 1.2)
    // на новоселье за окнами закат: стёкла тёплые, от окон на пол ложатся светлые пятна
    const glass = party ? '#FFD98A' : '#BFE3F7'
    if (party) {
      g.save(); g.globalAlpha = 0.28; g.fillStyle = '#FFE7A0'
      for (const [y0, y1] of [[0.7, 1.9], [3.2, 4.4]]) poly(g, [P(0, y0), P(0, y1), P(1.3, y1 + 0.35), P(1.3, y0 + 0.35)], '#FFE7A0', null)
      for (const [x0, x1] of [[0.9, 2.2], [3.6, 4.5]]) poly(g, [P(x0, 0), P(x1, 0), P(x1 + 0.35, 1.3), P(x0 + 0.35, 1.3)], '#FFE7A0', null)
      g.restore()
    }
    const halo = pts => { if (!party) return; g.save(); g.globalAlpha = 0.35; poly(g, pts, null, '#FFC860', 7); g.restore() }
    const z0 = 0.8, z1 = 1.6 + (wall - WALL) * 0.55
    const winL = (y0, y1) => { const q = [P(0, y0, z0), P(0, y1, z0), P(0, y1, z1), P(0, y0, z1)]; halo(q); poly(g, q, glass, EDGE, 1.4); poly(g, [P(0, (y0 + y1) / 2, z0), P(0, (y0 + y1) / 2, z1)], null, '#FFFFFF', 2) }
    const winR = (x0, x1) => { const q = [P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)]; halo(q); poly(g, q, glass, EDGE, 1.4); poly(g, [P((x0 + x1) / 2, 0, z0), P((x0 + x1) / 2, 0, z1)], null, '#FFFFFF', 2) }
    winL(0.7, 1.9); winL(3.2, 4.4); winR(0.9, 2.2); winR(3.6, 4.5)
    poly(g, [P(5.0, 0, 0), P(5.75, 0, 0), P(5.75, 0, 1.45), P(5.0, 0, 1.45)], '#B9783A', EDGE, 1.4)
    const [kx, ky] = P(5.62, 0, 0.72); g.fillStyle = '#F5D27A'; g.beginPath(); g.arc(kx, ky, 2.2, 0, 7); g.fill()
    // номер квартиры на двери
    const [nx, ny] = P(5.37, 0, 1.2); g.fillStyle = '#FFFDF6'; g.fillRect(nx - 7, ny - 5, 14, 10); g.strokeStyle = EDGE; g.lineWidth = 1; g.strokeRect(nx - 7, ny - 5, 14, 10)
    g.fillStyle = EDGE; g.font = `700 8px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('12', nx, ny + 0.5)
    // ванна — часть комнаты, не вещь ученика
    box(g, 5.2, 2.75, 5.95, 3.95, 0, 0.5, { top: '#FFFFFF', left: '#E8EEF3', right: '#C9D5E2' })
    poly(g, [P(5.3, 2.85, 0.5), P(5.85, 2.85, 0.5), P(5.85, 3.85, 0.5), P(5.3, 3.85, 0.5)], '#9ED3F0', null)
    // кухонная тумба у стены — тоже часть квартиры
    box(g, 3.35, 0.05, 4.9, 0.55, 0, 0.82, { top: '#F7F1E4', left: '#E9DFCB', right: '#D2C4A8' })
    // перегородки, вещи и коробки — по глубине (дальние раньше)
    const items = []
    for (const [x0, y0, x1, y1] of PARTS) items.push({ d: (x0 + x1) / 2 + (y0 + y1) / 2 + 0.05, f: () => box(g, Math.min(x0, x1) - (x0 === x1 ? 0.06 : 0), Math.min(y0, y1) - (y0 === y1 ? 0.06 : 0), Math.max(x0, x1) + (x0 === x1 ? 0.06 : 0), Math.max(y0, y1) + (y0 === y1 ? 0.06 : 0), 0, PART, { top: '#FFF4DE', left: '#F0DDB8', right: '#DCC497' }) })
    for (const t of list) { if (falling?.t === t) continue; const [x, y] = thingXY(t); items.push({ d: x + y, f: () => thing(g, t, x, y) }) }
    const n = boxesLeft(), spots = [[0.6, 2.05], [1.25, 2.1], [0.6, 1.4], [2.75, 2.1], [0.6, 2.05], [1.25, 2.1]]
    for (let i = 0; i < n; i++) { const [x, y] = spots[i]; const up = i >= 4 ? 0.5 : 0; items.push({ d: x + y + up * 0.01, f: () => crate(g, x, y, up, up ? 0.5 : 0.62) }) }
    items.sort((a, b) => a.d - b.d).forEach(i => i.f())
  }

  /* ───── живое ───── */
  const catImg = svgImage(catBody('happy')), catSleep = svgImage(catBody('sleep'))
  function catSpot() {
    const sofa = list.find(t => t.k === 'sofa' && lit.has(t.room)) ?? list.find(t => t.k === 'bed' && lit.has(t.room))
    if (!sofa) return null
    const [x, y] = thingXY(sofa), k = sofa.big === false ? 0.72 : 1
    return [x + 0.15 * k, y + 0.05, DIM[sofa.k][2] * k * 0.55]
  }
  // гость: SVG-кукла ростом h (в клетках), подпрыгивает при ходьбе и радуется; в руках цветы или подарок
  function drawGuest(g, q, time) {
    const img = q.img
    if (!img.complete || !img.naturalWidth) return false
    const h = cam.s * q.h, w = h * 120 / 220, bob = q.walk ? Math.abs(Math.sin(time * 9)) * cam.s * 0.06 : Math.max(0, Math.sin(time * 4 + q.ph)) * cam.s * 0.04
    const [X, Y0] = P(q.x, q.y), Y = Y0 - bob
    g.save(); g.globalAlpha = q.a
    g.globalAlpha = q.a * 0.2; g.fillStyle = '#3A2412'; g.beginPath(); g.ellipse(X, Y0, w * 0.32, w * 0.1, 0, 0, 7); g.fill(); g.globalAlpha = q.a
    g.drawImage(img, X - w / 2, Y - h, w, h)
    const hx = X, hy = Y - h * 0.31
    if (q.hold === 'flowers') {
      // букет: бумажный кулёк и три цветка над руками
      const u = h * 0.06
      poly(g, [[hx - u * 0.5, hy + u * 1.4], [hx - u * 2, hy - u * 1.2], [hx + u * 2, hy - u * 1.2], [hx + u * 0.5, hy + u * 1.4]], '#FFF4DE', EDGE, 1.1)
      g.strokeStyle = '#2E8B57'; g.lineWidth = 1.4
      for (const [dx, dy, c] of [[-1.3, -2.6, '#E01A3C'], [0.1, -3.3, '#F5B820'], [1.4, -2.5, '#F0506C']]) {
        g.beginPath(); g.moveTo(hx, hy - u); g.lineTo(hx + dx * u, hy + dy * u); g.stroke()
        g.fillStyle = c; g.beginPath(); g.arc(hx + dx * u, hy + dy * u, u * 0.95, 0, 7); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 1; g.stroke(); g.strokeStyle = '#2E8B57'; g.lineWidth = 1.4
        g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(hx + dx * u, hy + dy * u, u * 0.32, 0, 7); g.fill()
      }
    } else if (q.hold === 'gift') {
      const b = h * 0.2
      g.fillStyle = '#E01A3C'; g.strokeStyle = EDGE; g.lineWidth = 1.2; g.fillRect(hx - b / 2, hy - b * 0.75, b, b * 0.8); g.strokeRect(hx - b / 2, hy - b * 0.75, b, b * 0.8)
      g.fillStyle = '#F5B820'; g.fillRect(hx - b * 0.08, hy - b * 0.75, b * 0.16, b * 0.8)
      g.beginPath(); g.ellipse(hx - b * 0.16, hy - b * 0.82, b * 0.16, b * 0.09, -0.4, 0, 7); g.ellipse(hx + b * 0.16, hy - b * 0.82, b * 0.16, b * 0.09, 0.4, 0, 7); g.fill(); g.stroke()
    }
    g.restore()
    return true
  }
  function frame(g, dt, time, size) {
    let moving = false
    // свет в обставленных комнатах — тёплое пятно на полу
    glowT = Math.min(1, glowT + dt * 1.5); if (glowT < 1) moving = true
    for (const id of lit) {
      const r = ROOMS[id], [cx, cy] = P((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2)
      const rad = cam.s * Math.min(r.x1 - r.x0, r.y1 - r.y0) * 0.75
      const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rad)
      gr.addColorStop(0, `rgba(255,214,90,${(party ? 0.46 : 0.34) * glowT})`); gr.addColorStop(1, 'rgba(255,214,90,0)')
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rad, rad * cam.SIN, 0, 0, 7); g.fill()
    }
    // куда ставить: пол комнаты мягко светится по контуру (первые секунды пульсирует, потом горит ровно)
    if (aimRoom) {
      aimT += dt; const pulse = aimT < 2.4 ? 0.5 + 0.5 * Math.sin(aimT * 6) : 0.75
      if (aimT < 2.4) moving = true
      const r = ROOMS[aimRoom], in_ = 0.06, q = [P(r.x0 + in_, r.y0 + in_), P(r.x1 - in_, r.y0 + in_), P(r.x1 - in_, r.y1 - in_), P(r.x0 + in_, r.y1 - in_)]
      g.save(); g.lineJoin = 'round'
      g.globalAlpha = 0.16 + 0.1 * pulse; poly(g, q, '#FFE08A', null)
      g.globalAlpha = 0.22 + 0.2 * pulse; poly(g, q, null, '#F5B820', 9)
      g.globalAlpha = 0.6 + 0.4 * pulse; poly(g, q, null, '#F5B820', 2.6)
      g.restore()
    }
    // промах: комната вздрагивает красным
    for (const [id, s] of Object.entries(shakes)) {
      shakes[id] = s - dt * 2.2
      if (shakes[id] <= 0) { delete shakes[id]; continue }
      moving = true
      const r = ROOMS[id], dx = Math.sin(time * 40) * 0.05 * shakes[id]
      g.globalAlpha = 0.28 * shakes[id]
      poly(g, [P(r.x0 + dx, r.y0), P(r.x1 + dx, r.y0), P(r.x1 + dx, r.y1), P(r.x0 + dx, r.y1)], '#E01A3C', '#9C0F28', 2)
      g.globalAlpha = 1
    }
    // вещь падает в комнату с отскоком
    if (falling) {
      moving = true
      falling.p = Math.min(1, falling.p + dt * 2.2)
      const [x, y] = thingXY(falling.t), p = falling.p
      const z = p < 0.6 ? lerp(2.6, 0, (p / 0.6) ** 2) : Math.abs(Math.sin((p - 0.6) / 0.4 * Math.PI)) * 0.22 * (1 - p)
      const sq = p > 0.6 && p < 0.75 ? 0.86 : 1
      if (!falling.thud && p >= 0.6) { falling.thud = true; tone(150, 0.12, 'sine', 0.2, 70); tone(420, 0.06, 'triangle', 0.08) }
      thing(g, falling.t, x, y, z, sq)
      if (p >= 1) { const f = falling; falling = null; scene.repaint(); f.done() }
    }
    // кот: на диване (или кровати), если там светло
    const spot = catSpot()
    if (spot) {
      cat.t = Math.min(1, cat.t + dt * 2); if (cat.t < 1) moving = true
      const [X, Y] = P(spot[0], spot[1], spot[2]), h = cam.s * 0.62, w = h * 0.8, sleep = party ? false : Math.sin(time * 0.5) > 0.6
      const img = sleep ? catSleep : catImg
      if (img.complete && img.naturalWidth) { g.globalAlpha = cat.t; g.drawImage(img, X - w / 2, Y - h, w, h); g.globalAlpha = 1 }
      else moving = true
    }
    // Бомбора ходит по квартире
    if (bom.walk) {
      moving = true
      const w = bom.walk; w.p = Math.min(1, w.p + dt / w.dur)
      bom.x = lerp(w.x0, w.x1, w.p); bom.y = lerp(w.y0, w.y1, w.p); bom.step = Math.floor(time * 8) % 2
      bom.dir = Math.abs(w.x1 - w.x0) >= Math.abs(w.y1 - w.y0) ? (w.x1 >= w.x0 ? 0 : 2) : (w.y1 >= w.y0 ? 1 : 3)
      if (w.p >= 1) { bom.walk = null; bom.step = 0; w.done?.() }
    }
    if (bom.hop > 0) { bom.hop = Math.max(0, bom.hop - dt * 2.6); moving = true }
    // Бомбора и гости — по глубине (дальние раньше)
    const people = [{ d: bom.x + bom.y, f: () => { const [bx, by] = P(bom.x, bom.y, Math.sin(bom.hop * Math.PI) * 0.35); bomSprite.draw(g, bx, by, bom.dir, bom.step, cam.s / 34) } }]
    for (const q of guests) {
      if (q.walk) {
        const w = q.walk; w.p = Math.min(1, w.p + dt / w.dur); moving = true
        q.x = lerp(w.x0, w.x1, w.p); q.y = lerp(w.y0, w.y1, w.p)
        if (w.p >= 1) { q.walk = null; w.done?.() }
      }
      if (q.a < 1) { q.a = Math.min(1, q.a + dt * 3); moving = true }
      people.push({ d: q.x + q.y, f: () => { if (!drawGuest(g, q, time)) moving = true } })
    }
    people.sort((a, b) => a.d - b.d).forEach(p => p.f())
    if (party) moving = true
    // искры
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.t += dt
      if (s.t > s.life) { sparks.splice(i, 1); continue }
      s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt
      g.globalAlpha = 1 - s.t / s.life; g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, 2.4, 0, 7); g.fill()
    }
    g.globalAlpha = 1
    if (sparks.length) moving = true
    if (demo) moving = true
    return moving
  }

  /* ───── кнопки комнат ───── */
  const hots = {}
  const mk = (id, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hhot'; b.dataset.id = id; b.setAttribute('aria-label', label); wrap.append(b); hots[id] = b; return b }
  for (const id of ROOM_IDS) {
    const b = mk('room:' + id, id)
    const sign = o.signs?.[id]
    if (sign) b.innerHTML = `<span class="hsign"><b lang="ka">${sign[0]}</b><small>${sign[1]}</small></span>`
  }
  const scene = createScene(wrap, {
    reduced, className: 'hcv',
    layout(size) {
      // высокое поле (390×844): смотрим чуть сверху — квартира выше и занимает высоту, а не плавает посередине
      // и стены выше: окна крупнее, сверху меньше пустоты
      const k = size.H / Math.max(1, size.W), sin = k > 1 ? clamp(0.56 + (k - 1) * 0.36, 0.56, 0.74) : 0.56
      wall = k > 1 ? clamp(WALL + (k - 1) * 2.2, WALL, 2.9) : WALL
      cam = isoCamera(size.W, size.H, { w: WX, d: WY, up: wall, sin, pad: 8 }); placeHots()
    },
    paint, frame,
  })
  const R = makeRewards(scene, {})

  function placeHots() {
    if (!cam) return
    for (const id of ROOM_IDS) {
      const r = ROOMS[id], pts = [P(r.x0, r.y0), P(r.x1, r.y0), P(r.x1, r.y1), P(r.x0, r.y1)]
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), L = Math.min(...xs), T = Math.min(...ys) - cam.s * 0.5, Rr = Math.max(...xs), B = Math.max(...ys)
      const b = hots['room:' + id]
      Object.assign(b.style, { left: L + 'px', top: T + 'px', width: Rr - L + 'px', height: B - T + 'px' })
      b.style.clipPath = `polygon(${pts.map(([x, y]) => `${x - L}px ${y - T}px`).join(',')}, ${pts[3][0] - L}px ${pts[3][1] - T}px)`
      // клик по ромбу пола с запасом вверх (над мебелью)
      b.style.clipPath = `polygon(${[[pts[0][0], pts[0][1] - cam.s * 0.5], [pts[1][0], pts[1][1] - cam.s * 0.5], pts[1], pts[2], pts[3], [pts[3][0], pts[3][1] - cam.s * 0.5]].map(([x, y]) => `${(x - L).toFixed(1)}px ${(y - T).toFixed(1)}px`).join(',')})`
      const sign = b.querySelector('.hsign')
      if (sign) { const [cx, cy] = P((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2); sign.style.left = cx - L + 'px'; sign.style.top = cy - T + 'px' }
    }
  }
  placeHots()

  const sparkle = (room, n = 14) => {
    if (!cam) return
    const r = ROOMS[room], [x, y] = P((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, 0.6)
    const cols = ['#F5B820', '#E01A3C', '#1B5FB0', '#2E8B57']
    for (let i = 0; i < n && sparks.length < 60; i++) { const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 90; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, life: 0.7 + Math.random() * 0.4, c: cols[i % 4] }) }
    scene.touch()
  }
  const walkTo = (x, y) => new Promise(res => {
    if (reduced) { bom.x = x; bom.y = y; scene.touch(); return res() }
    const dist = Math.hypot(x - bom.x, y - bom.y)
    bom.walk = { x0: bom.x, y0: bom.y, x1: x, y1: y, p: 0, dur: Math.max(0.25, dist / 3.2), done: res }; scene.touch()
  })

  const api: Flat = {
    el: wrap,
    hot: id => hots[id],
    roomAt(cx, cy) {
      if (!cam) return null
      const r = wrap.getBoundingClientRect(), [x, y] = cam.inv(cx - r.left, cy - r.top + cam.s * 0.25)
      return ROOM_IDS.find(id => { const q = ROOMS[id]; return x >= q.x0 - 0.15 && x <= q.x1 + 0.15 && y >= q.y0 - 0.15 && y <= q.y1 + 0.15 }) ?? null
    },
    hots: () => Object.values(hots),
    place(t) {
      return new Promise(res => {
        const n: Thing = { k: t.k, big: t.big !== false, old: !!t.old, room: t.room }
        list.push(n); assign()
        if (!o.ephemeral && !o.things) save(list)
        const fin = () => { lit.add(n.room); glowT = 0; sparkle(n.room, 10); res() }
        if (reduced) { scene.repaint(); return fin() }
        falling = { t: n, p: 0, done: fin, thud: false }
        tone(660, 0.08, 'triangle', 0.08, 880)
        const [x, y] = thingXY(n); void walkTo(lerp(bom.x, x, 0.5), lerp(bom.y, y, 0.5) + 0.4)
        scene.repaint()
      })
    },
    shake(room) { shakes[room] = 1; tone(160, 0.14, 'square', 0.06, 110); scene.touch() },
    light(room, on = true) { if (on) lit.add(room); else lit.delete(room); glowT = 0; scene.repaint() },
    async party() {
      // не вечерняя дымка, а наоборот: квартира теплее и ярче — закат в окнах, свет во всех комнатах
      party = 1; aimRoom = null; wrap.parentElement?.classList.add('hparty')
      const [a, b, c] = [P(0, 0.3, wall), P(0, WY - 0.3, wall), P(WX - 0.3, 0, wall)]
      R.garland(a, b, 9); R.garland(a, c, 10)
      for (const id of ROOM_IDS) lit.add(id)
      // гости: Нино и соседка с подарком уже в гостиной, мама Нино входит в дверь (кв. 12) с цветами
      const guest = (img, h, x, y, hold, a0 = 0) => { const q = { img, h, x, y, hold, a: reduced ? 1 : a0, ph: guests.length * 1.7, walk: null }; guests.push(q); return q }
      guest(svgImage(ART.nino), 1.4, 1.75, 1.95, null)
      guest(svgImage(NEIGHBOUR), 1.5, 2.65, 2.2, 'gift')
      const mama = guest(svgImage(ART.mama), 1.5, 5.37, 0.12, 'flowers')
      glowT = 0; scene.repaint(); tone(523, 0.12, 'triangle', 0.1); setTimeout(() => tone(659, 0.12, 'triangle', 0.1), 140); setTimeout(() => tone(784, 0.2, 'triangle', 0.1), 280)
      const enter = new Promise(res => {
        if (reduced) { mama.x = 4.15; mama.y = 1.8; return res() }
        mama.walk = { x0: 5.37, y0: 0.12, x1: 4.15, y1: 1.8, p: 0, dur: 1.3 / sceneSpeed(), done: res }
      })
      void walkTo(4.85, 2.15)
      scene.touch()
      await new Promise(r => setTimeout(r, reduced ? 50 : 700 / sceneSpeed()))
      const [fx, fy] = P(3, 2.5, 1.4); R.fireworks(fx, fy); R.confettiOver()
      await enter; bom.hop = 1; bom.dir = 1; scene.touch()
      await new Promise(r => setTimeout(r, reduced ? 50 : 400 / sceneSpeed()))
    },
    aim(room) { if (room === aimRoom) return; aimRoom = room && ROOMS[room] ? room : null; aimT = 0; scene.touch() },
    hop() { bom.hop = 1; scene.touch() },
    sparkle,
    things: () => list.map(t => ({ ...t })),
    state: () => ({ aim: aimRoom, guests: guests.length, things: list.map(({ k, big, old, room }) => ({ k, big, old, room })), lit: [...lit], boxes: boxesLeft(), party: !!party, size: [scene.size.W, scene.size.H] }),
    pose: () => `bom@${bom.x.toFixed(1)},${bom.y.toFixed(1)} things=${list.length} lit=${lit.size}`,
    demo(on) { demo = on; if (on) { void walkTo(4.5, 3.6).then(() => walkTo(1.2, 1.2)).then(() => walkTo(2.4, 3.4)) } scene.touch() },
    destroy() { scene.destroy(); wrap.remove() },
  }
  return api
}
/** Стереть сохранённую квартиру (тесты, «начать заново»). */
export const resetFlat = () => { try { localStorage.removeItem(KEY) } catch {} }
