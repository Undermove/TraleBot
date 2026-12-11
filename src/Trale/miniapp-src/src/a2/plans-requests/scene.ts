// @ts-nocheck — сцена рисует на холсте; подписи того, что отдаётся наружу, — в интерфейсе Kitchen ниже.
/* Фирменная сцена модуля «Сделай, пожалуйста» — изометрическая кухня мамы Нино (план A2, раздел 9.1).
   Объём по делу: просьбы — это «возьми отсюда, положи туда, открой это», то есть предмет и место.

   Правила сцен (раздел 2.3 плана):
   — один холст; поверх — только невидимые DOM-кнопки на местах попаданий (их нажимает ученик и автоигрок);
   — неподвижное (пол, стены, полка, плита, блюда прошлых уроков) рисуется один раз в слой при layout();
   — кадр идёт, только пока что-то движется («грязный флаг»), devicePixelRatio не больше 2;
   — частиц не больше 60; замер кадра — в window.__sceneStats (тот же объект, что у сцен общего набора).
   Спрайты (Бомбора, мама, кот, продукты) — SVG-картинки модуля, один раз растрированные в свои холсты. */
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { BASE_ICONS } from '../../lessonkit'
import { ART } from './art'
import './plans-requests.css'

const A = Math.SQRT1_2
const N = 4.6, WALLH = 2.7
const SHELF = { x0: 0.45, x1: 3.35, z: 1.55, d: 0.42 }, SLOTS = [0.9, 1.9, 2.9]
const COUNTER = { x0: 0.45, x1: 3.35, d: 0.5, h: 0.9 }
const DOOR = { x0: 3.55, x1: 4.5, h: 2.2 }
const WIN = { y0: 2.3, y1: 3.9, z0: 1.1, z1: 2.2 }
const STOVE = { x1: 0.85, y0: 0.7, y1: 1.9, h: 0.9 }
const TABLE = { x0: 2.2, x1: 3.5, y0: 2.0, y1: 3.0, h: 0.8 }
const CHAIR = [3.2, 3.45]
/** Места, где стоят герои. */
export const NODES = { home: [2.0, 3.9], here: [1.0, 2.4], chair: [3.2, 3.5], right: [4.4, 3.5], door: [4.0, 0.8], out: [4.0, -0.5],
  mhome: [1.75, 1.3], mmid: [3.0, 1.25], nino: [0.5, 2.95], cat: [4.1, 4.2], catNear: [3.7, 3.4] }
const EDGES = [['home', 'here'], ['home', 'right'], ['right', 'door'], ['door', 'out'], ['home', 'chair'], ['mhome', 'mmid'], ['mmid', 'door'], ['mhome', 'here'], ['nino', 'here'], ['nino', 'home'], ['door', 'here']]
const TABLE_SLOTS = [[2.5, 2.72], [3.22, 2.3], [3.2, 2.78], [2.5, 2.28]]
const SIZE = { bom: [1.3, 200 / 300], mama: [1.5, 120 / 220], nino: [1.4, 120 / 220], cat: [0.62, 160 / 200] }
const DISHES = ['khach', 'khinkali', 'bread', 'cheese', 'fruit', 'wine', 'tea', 'coffee', 'water', 'milk', 'beer', 'khach', 'khinkali', 'fruit']
const speed = () => (typeof window !== 'undefined' && window.__fast ? 3 : 1)
const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t
const ease = { out: t => 1 - (1 - t) ** 3, inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, lin: t => t }

// Замер кадра: последние 240 кадров всех сцен страницы (та же форма, что в lessonkit/scene/iso.ts)
function stats() {
  if (typeof window === 'undefined') return null
  // другая сцена (маршрутка «Выходных», дом, кабинет) кладёт сюда свой замер без push — тогда заводим свой
  if (typeof window.__sceneStats?.push !== 'function') {
    const ms = []
    const st = {
      frames: 0, avg: 0, p95: 0,
      push(v) { ms.push(v); if (ms.length > 240) ms.shift(); st.frames++; const a = [...ms].sort((x, y) => x - y); st.avg = ms.reduce((x, y) => x + y, 0) / ms.length; st.p95 = a[Math.min(a.length - 1, Math.floor(a.length * 0.95))] },
      reset() { ms.length = 0; st.frames = 0; st.avg = 0; st.p95 = 0 },
    }
    window.__sceneStats = st
  }
  return window.__sceneStats
}

// SVG-строка → картинка (одна на строку)
const IMAGES = new Map()
function svgImage(svg) {
  let img = IMAGES.get(svg)
  if (img) return img
  // куклы «Моего дня» написаны для HTML (в них бывают повторы атрибутов): разбираем как HTML и пишем заново уже строгим XML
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
const SPRITE_SVG = k => (k === 'bom' ? bomboraBody('happy') : k.startsWith('bom:') ? bomboraBody(k.slice(4)) : k === 'cat' ? catBody('happy') : k.startsWith('cat:') ? catBody(k.slice(4)) : ART[k] ?? BASE_ICONS[k] ?? '')

export interface KitchenOpts {
  /** Что стоит на полке (до трёх ключей картинок). */
  things?: string[]
  /** В кухне есть подруга Нино (уроки «вежливо»). */
  nino?: boolean
  cat?: boolean
  /** Сколько блюд прошлых уроков стоит на тумбе. */
  dishes?: number
  /** Стадия хачапури на столе: 0 — пусто, 1 — тесто, 2 — лодочка, 3 — с сыром, 4 — с яйцом. */
  stage?: number
  /** Синтезатор набора — звуки кухни. */
  tone?: (freq: number, dur: number, type?: string, gain?: number, slide?: number) => void
  /** Шрифт грузинских слов в облачках. */
  font?: string
  /** Картинка вещи по её ключу (ключ слова → ключ картинки). */
  ic?: (key: string) => string
}
export interface Kitchen {
  el: HTMLElement
  /** Невидимая кнопка места попадания: thing:<ключ>, bom, mama, nino, cat, table, chair, door, window, oven, here, out. */
  hot(id: string): HTMLButtonElement
  hots(): HTMLButtonElement[]
  state(): any
  pose(): string
  set(o: any): void
  [k: string]: any
}

export function makeKitchen(host: HTMLElement, o: KitchenOpts = {}): Kitchen {
  const wrap = document.createElement('div'); wrap.className = 'kscene'
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true')
  wrap.append(cv); host.append(wrap)
  const g = cv.getContext('2d')
  const st = stats()
  const tone = o.tone ?? (() => {})
  const icOf = k => o.ic?.(k) ?? k
  let Wd = 0, Hd = 0, dpr = 1, s = 40, SIN = 0.5, COS = 0.866, ox = 0, oy = 0
  let layer = null, alive = true, raf = 0, last = 0, dirty = true, demo = false

  const P = (x, y, z = 0) => [ox + (x - y) * A * s, oy + (x + y) * A * SIN * s - z * COS * s]

  /* ───── состояние мира ───── */
  const actor = (id, node, extra = {}) => ({ id, x: NODES[node][0], y: NODES[node][1], z: 0, node, hop: 0, tilt: 0, sx: 1, sq: 1, alpha: 1, hold: null, mood: '', sit: false, bub: null, on: true, ...extra })
  const W = {
    door: 0, win: 0, oven: 0, glow: 0, stage: o.stage ?? 0, stagePop: 1, dishes: o.dishes ?? 0, feast: 0, whisk: 0, whiskA: 0, lights: 0,
    bom: actor('bom', 'home'), mama: actor('mama', 'mhome'), nino: actor('nino', 'nino', { on: !!o.nino }), cat: actor('cat', 'cat', { on: o.cat !== false }),
    things: {},
  }
  const parts = [] // частицы: пар и искры
  const tweens = []

  /* ───── спрайты: SVG один раз растрируется в свой холст нужного размера ───── */
  const sprites = {}
  function sprite(key, w, h) {
    const pw = Math.max(2, Math.round(w * dpr)), ph = Math.max(2, Math.round(h * dpr)), id = `${key}|${pw}x${ph}`
    let sp = sprites[id]
    if (!sp) {
      sp = sprites[id] = { cv: null }
      const svg = SPRITE_SVG(key); if (!svg) return null
      const img = svgImage(svg)
      const done = () => { if (!alive) return; const c = document.createElement('canvas'); c.width = pw; c.height = ph; try { c.getContext('2d').drawImage(img, 0, 0, pw, ph); sp.cv = c } catch {} ; layer = null; touch() }
      if (img.complete && img.naturalWidth) done(); else img.addEventListener('load', done, { once: true })
    }
    return sp.cv
  }
  // нарисовать спрайт: низ по центру в точке (X, Y) экрана
  function put(gg, key, X, Y, w, h, { alpha = 1, sx = 1, sy = 1, rot = 0 } = {}) {
    const c = sprite(key, w, h); if (!c) return
    gg.save(); gg.translate(X, Y); if (rot) gg.rotate(rot); gg.scale(sx, sy); gg.globalAlpha *= alpha
    gg.drawImage(c, -w / 2, -h, w, h); gg.restore()
  }

  /* ───── рисовалки ───── */
  const poly = (gg, pts, fill, stroke, lw = 1) => { gg.beginPath(); pts.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); if (fill) { gg.fillStyle = fill; gg.fill() } if (stroke) { gg.strokeStyle = stroke; gg.lineWidth = lw; gg.stroke() } }
  const box = (gg, x0, y0, x1, y1, z0, z1, c) => {
    poly(gg, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], c.left, c.edge)
    poly(gg, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], c.right, c.edge)
    poly(gg, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], c.top, c.edge)
  }
  const WOOD = { top: '#E9BC84', left: '#C98F4E', right: '#A9703A', edge: '#6A3F18' }
  const WHITE = { top: '#FBF7EE', left: '#EDE4D2', right: '#D6C9B0', edge: '#8C7A5E' }

  function paintStatic() {
    const c = document.createElement('canvas'); c.width = Math.round(Wd * dpr); c.height = Math.round(Hd * dpr)
    const gg = c.getContext('2d'); gg.scale(dpr, dpr); gg.lineJoin = 'round'
    // стены: левая (x = 0) светлая, правая (y = 0) чуть темнее
    const wl = [P(0, 0, 0), P(0, N, 0), P(0, N, WALLH), P(0, 0, WALLH)], wr = [P(0, 0, 0), P(N, 0, 0), P(N, 0, WALLH), P(0, 0, WALLH)]
    poly(gg, wl, '#FBEBCB', '#C9A56A', 1.5); poly(gg, wr, '#F3DBB0', '#C9A56A', 1.5)
    // плитка-фартук над тумбой и у плиты
    poly(gg, [P(0, 0, 0.9), P(N, 0, 0.9), P(N, 0, 1.42), P(0, 0, 1.42)], '#F7F1E4')
    for (let x = 0; x < N; x += 0.46) poly(gg, [P(x, 0, 0.9), P(x, 0, 1.42)], null, '#D9CDB4', 1)
    poly(gg, [P(0, 0, 1.16), P(N, 0, 1.16)], null, '#D9CDB4', 1)
    poly(gg, [P(0, 0, 0.9), P(0, 2.1, 0.9), P(0, 2.1, 1.42), P(0, 0, 1.42)], '#FBF6EA')
    for (let y = 0; y < 2.1; y += 0.46) poly(gg, [P(0, y, 0.9), P(0, y, 1.42)], null, '#E2D7BF', 1)
    poly(gg, [P(0, 0, 1.42), P(N, 0, 1.42)], null, '#1B5FB0', 2); poly(gg, [P(0, 0, 1.42), P(0, 2.1, 1.42)], null, '#1B5FB0', 2)
    // пол: тёплая плитка в шашечку
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const t = N / 5
      poly(gg, [P(i * t, j * t), P((i + 1) * t, j * t), P((i + 1) * t, (j + 1) * t), P(i * t, (j + 1) * t)], (i + j) % 2 ? '#E8C89A' : '#F3DDB8', '#D4B07C', 0.6)
    }
    poly(gg, [P(0, 0), P(N, 0), P(N, N), P(0, N)], null, '#B98F58', 1.5)
    poly(gg, [P(0, 0, 0), P(0, 0, WALLH)], null, '#C9A56A', 1.5)
    // плинтус
    poly(gg, [P(0, 0, 0), P(N, 0, 0), P(N, 0, 0.12), P(0, 0, 0.12)], '#B9783A'); poly(gg, [P(0, 0, 0), P(0, N, 0), P(0, N, 0.12), P(0, 0, 0.12)], '#C98F4E')
    // окно в левой стене: рама и небо (створки — живые)
    const wq = (y0, y1, z0, z1) => [P(0, y0, z0), P(0, y1, z0), P(0, y1, z1), P(0, y0, z1)]
    poly(gg, wq(WIN.y0 - 0.1, WIN.y1 + 0.1, WIN.z0 - 0.1, WIN.z1 + 0.1), '#C98F4E', '#6A3F18', 1.2)
    const sky = gg.createLinearGradient(0, P(0, 0, WIN.z1)[1], 0, P(0, 0, WIN.z0)[1] + 40); sky.addColorStop(0, '#8CCBF2'); sky.addColorStop(1, '#E4F4FC')
    poly(gg, wq(WIN.y0, WIN.y1, WIN.z0, WIN.z1), sky)
    // за окном — горы и солнце
    gg.save(); gg.beginPath(); wq(WIN.y0, WIN.y1, WIN.z0, WIN.z1).forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); gg.clip()
    poly(gg, [P(0, WIN.y0, WIN.z0), P(0, WIN.y0 + 0.5, WIN.z0 + 0.6), P(0, WIN.y0 + 0.95, WIN.z0 + 0.3), P(0, WIN.y0 + 1.3, WIN.z0 + 0.75), P(0, WIN.y1, WIN.z0 + 0.2), P(0, WIN.y1, WIN.z0)], '#8FBF8A')
    const sun = P(0, WIN.y0 + 0.4, WIN.z1 - 0.3); gg.fillStyle = '#FFD75A'; gg.beginPath(); gg.arc(sun[0], sun[1], s * 0.13, 0, 7); gg.fill()
    gg.restore()
    poly(gg, [P(0, WIN.y0 - 0.18, WIN.z0 - 0.1), P(0.16, WIN.y0 - 0.18, WIN.z0 - 0.1), P(0.16, WIN.y1 + 0.18, WIN.z0 - 0.1), P(0, WIN.y1 + 0.18, WIN.z0 - 0.1)], '#E9BC84', '#6A3F18', 1)
    // дверь в правой стене: коробка и двор за ней (створка — живая)
    const dq = (x0, x1, z0, z1) => [P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)]
    poly(gg, dq(DOOR.x0 - 0.1, DOOR.x1 + 0.1, 0, DOOR.h + 0.1), '#8A5524', '#5A3212', 1.2)
    const yard = gg.createLinearGradient(0, P(DOOR.x0, 0, DOOR.h)[1], 0, P(DOOR.x1, 0, 0)[1]); yard.addColorStop(0, '#9FD5F5'); yard.addColorStop(0.6, '#DDF1FB'); yard.addColorStop(0.61, '#A9D48F'); yard.addColorStop(1, '#7DB86A')
    poly(gg, dq(DOOR.x0, DOOR.x1, 0, DOOR.h), yard)
    // коврики: «рядом с мамой» и у двери
    const rug = (n, rx, c1, c2) => { const [X, Y] = P(...NODES[n]); gg.save(); gg.translate(X, Y); gg.scale(1, SIN * 1.1); gg.beginPath(); gg.arc(0, 0, rx * s, 0, 7); gg.fillStyle = c1; gg.fill(); gg.lineWidth = 3; gg.strokeStyle = c2; gg.stroke(); gg.beginPath(); gg.arc(0, 0, rx * s * 0.6, 0, 7); gg.lineWidth = 2; gg.stroke(); gg.restore() }
    rug('here', 0.4, '#F7D4DB', '#E01A3C')
    poly(gg, [P(3.6, 0.45), P(4.45, 0.45), P(4.45, 1.05), P(3.6, 1.05)], '#C9DBF0', '#1B5FB0', 2)
    // тумба и полка у правой стены
    box(gg, COUNTER.x0, 0, COUNTER.x1, COUNTER.d, 0, COUNTER.h, WHITE)
    for (let i = 1; i < 3; i++) { const x = lerp(COUNTER.x0, COUNTER.x1, i / 3); poly(gg, [P(x, COUNTER.d, 0.06), P(x, COUNTER.d, COUNTER.h - 0.06)], null, '#B8A98A', 1) }
    for (let i = 0; i < 3; i++) { const x = lerp(COUNTER.x0, COUNTER.x1, (i + 0.5) / 3), [X, Y] = P(x, COUNTER.d, COUNTER.h * 0.62); gg.fillStyle = '#B9783A'; gg.beginPath(); gg.arc(X, Y, Math.max(1.6, s * 0.035), 0, 7); gg.fill() }
    box(gg, COUNTER.x0 - 0.04, 0, COUNTER.x1 + 0.04, COUNTER.d + 0.05, COUNTER.h, COUNTER.h + 0.07, WOOD)
    // блюда прошлых уроков копятся на тумбе
    const dn = Math.min(W.dishes, DISHES.length)
    for (let i = 0; i < dn; i++) { const row = i < 7 ? 0 : 1, k = i % 7, [X, Y] = P(COUNTER.x0 + 0.25 + k * 0.4 + row * 0.2, 0.14 + row * 0.22, COUNTER.h + 0.07); put(gg, DISHES[i], X, Y + s * 0.08, s * 0.4, s * 0.4) }
    for (const x of [SHELF.x0 + 0.2, SHELF.x1 - 0.2]) poly(gg, [P(x, 0, SHELF.z), P(x, SHELF.d * 0.8, SHELF.z), P(x, 0, SHELF.z - 0.3)], '#A9703A', '#6A3F18', 1)
    box(gg, SHELF.x0, 0, SHELF.x1, SHELF.d, SHELF.z - 0.07, SHELF.z, WOOD)
    // плита у левой стены: духовка смотрит в комнату, на плите кастрюля
    box(gg, 0, STOVE.y0, STOVE.x1, STOVE.y1, 0, STOVE.h, { top: '#DDE3EA', left: '#F4F6F8', right: '#E3E8EE', edge: '#7C8794' })
    for (const y of [STOVE.y0 + 0.3, STOVE.y1 - 0.3]) { const [X, Y] = P(0.42, y, STOVE.h); gg.save(); gg.translate(X, Y); gg.scale(1, SIN); gg.beginPath(); gg.arc(0, 0, s * 0.2, 0, 7); gg.fillStyle = '#3B3F46'; gg.fill(); gg.restore() }
    for (let i = 0; i < 3; i++) { const [X, Y] = P(STOVE.x1, lerp(STOVE.y0, STOVE.y1, (i + 1) / 4), STOVE.h - 0.09); gg.fillStyle = '#E01A3C'; gg.beginPath(); gg.arc(X, Y, Math.max(1.5, s * 0.03), 0, 7); gg.fill() }
    { const [X, Y] = P(0.42, STOVE.y0 + 0.3, STOVE.h); put(gg, 'moamzade', X, Y + s * 0.12, s * 0.62, s * 0.62) }
    return c
  }

  // стол и стул — отдельные слои: герои ходят и перед ними, и за ними
  let tableCv = null, chairCv = null, tableBox = null
  function paintFurniture() {
    const pad = 4
    const pts = [P(TABLE.x0, TABLE.y0, TABLE.h), P(TABLE.x1, TABLE.y0, TABLE.h), P(TABLE.x1, TABLE.y1, 0), P(TABLE.x0, TABLE.y1, 0), P(TABLE.x0, TABLE.y1, TABLE.h), P(TABLE.x1, TABLE.y1, TABLE.h)]
    const x0 = Math.min(...pts.map(p => p[0])) - pad, y0 = Math.min(...pts.map(p => p[1])) - pad, x1 = Math.max(...pts.map(p => p[0])) + pad, y1 = Math.max(...pts.map(p => p[1])) + pad
    tableBox = [x0, y0, x1 - x0, y1 - y0]
    tableCv = document.createElement('canvas'); tableCv.width = Math.ceil((x1 - x0) * dpr); tableCv.height = Math.ceil((y1 - y0) * dpr)
    const gg = tableCv.getContext('2d'); gg.scale(dpr, dpr); gg.translate(-x0, -y0); gg.lineJoin = 'round'
    const leg = (x, y) => box(gg, x - 0.06, y - 0.06, x + 0.06, y + 0.06, 0, TABLE.h - 0.1, { top: '#A9703A', left: '#B9783A', right: '#8A5524', edge: '#5A3212' })
    leg(TABLE.x0 + 0.1, TABLE.y0 + 0.1); leg(TABLE.x1 - 0.1, TABLE.y0 + 0.1); leg(TABLE.x0 + 0.1, TABLE.y1 - 0.1); leg(TABLE.x1 - 0.1, TABLE.y1 - 0.1)
    box(gg, TABLE.x0, TABLE.y0, TABLE.x1, TABLE.y1, TABLE.h - 0.1, TABLE.h, WOOD)
    // скатерть-дорожка
    poly(gg, [P(TABLE.x0 + 0.35, TABLE.y0, TABLE.h), P(TABLE.x1 - 0.35, TABLE.y0, TABLE.h), P(TABLE.x1 - 0.35, TABLE.y1, TABLE.h), P(TABLE.x0 + 0.35, TABLE.y1, TABLE.h)], '#FBF7EE', '#E01A3C', 1.2)
  }

  /* ───── кадр ───── */
  const KEY = a => a.x + a.y
  function thingPos(t) {
    if (t.drag) return null
    if (t.fly) return t.fly
    if (t.at === 'shelf') return [SLOTS[t.slot] ?? SLOTS[0], 0.21, SHELF.z]
    if (t.at === 'table') { const [x, y] = TABLE_SLOTS[t.slot ?? 0]; return [x, y, TABLE.h] }
    if (t.at === 'oven') return [STOVE.x1 + 0.1 + 0.35 * W.oven, (STOVE.y0 + STOVE.y1) / 2, 0.3]
    if (t.at?.startsWith('hand:')) { const a = W[t.at.slice(5)]; return [a.x + 0.22, a.y + 0.22, a.z + SIZE[a.id][0] * 0.3 + a.hop] }
    return null
  }
  function drawActor(a) {
    if (!a.on || a.alpha <= 0) return
    const [h, k] = SIZE[a.id], [X, Y] = P(a.x, a.y, a.z + a.hop)
    const key = a.id === 'bom' ? (a.mood ? 'bom:' + a.mood : 'bom') : a.id === 'cat' ? (a.mood ? 'cat:' + a.mood : 'cat') : a.id
    // тень на полу
    const [sx, sy] = P(a.x, a.y, 0); g.save(); g.globalAlpha = 0.16 * a.alpha; g.fillStyle = '#3A2412'; g.translate(sx, sy); g.scale(1, SIN); g.beginPath(); g.arc(0, 0, h * k * s * 0.42, 0, 7); g.fill(); g.restore()
    put(g, key, X, Y + (a.sit ? s * 0.1 : 0), h * k * s, h * s, { alpha: a.alpha, sx: a.sx * (2 - a.sq), sy: a.sq, rot: a.tilt })
  }
  function drawBubble(a) {
    if (!a.bub || !a.on) return
    const [h] = SIZE[a.id], [X, Y] = P(a.x, a.y, a.z + a.hop + h)
    g.save(); g.font = `800 ${Math.round(clamp(s * 0.32, 12, 18))}px ${o.font ?? 'system-ui, sans-serif'}`
    const w = g.measureText(a.bub.t).width + 16, bh = clamp(s * 0.5, 20, 28), k = ease.back(clamp(a.bub.p))
    let bx = clamp(X - w / 2, 3, Wd - w - 3); const by = Math.max(3, Y - bh - 4)
    g.translate(bx + w / 2, by + bh); g.scale(k, k); g.translate(-(bx + w / 2), -(by + bh))
    g.fillStyle = '#fff'; g.strokeStyle = '#15100A'; g.lineWidth = 1.8
    g.beginPath(); g.roundRect ? g.roundRect(bx, by, w, bh, 9) : g.rect(bx, by, w, bh); g.fill(); g.stroke()
    g.fillStyle = '#15100A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.bub.t, bx + w / 2, by + bh / 2 + 1)
    g.restore()
  }
  function frame(now) {
    raf = 0
    if (!alive) return
    const t0 = performance.now()
    const dt = Math.min(0.05, (now - (last || now)) / 1000) * speed(); last = now
    // движение
    for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += dt; const p = clamp(tw.t / tw.dur); tw.step(tw.ease(p), p); if (p >= 1) { tweens.splice(i, 1); tw.done() } }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g) p.vz -= p.g * dt; if (p.t >= p.life) parts.splice(i, 1) }
    if (W.whisk) W.whiskA += dt * W.whisk * 6
    if (demo) { const t = now / 1000 * speed(); W.bom.x = 2.4 + Math.cos(t) * 1.2; W.bom.y = 3.9 + Math.sin(t * 2) * 0.25; W.bom.hop = Math.abs(Math.sin(t * 6)) * 0.08; W.door = (Math.sin(t * 1.3) + 1) / 2; W.win = (Math.cos(t * 1.1) + 1) / 2; if (parts.length < 40 && Math.random() < 0.5) puff(1) }
    if (!layer) layer = paintStatic()
    if (!tableCv) paintFurniture()
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, Wd, Hd)
    g.drawImage(layer, 0, 0, Wd, Hd)
    g.lineJoin = 'round'
    // гирлянда огоньков под потолком — награда финала
    if (W.lights > 0) for (let i = 0; i < 14; i++) {
      const on = i / 14 < W.lights, u = (i + 0.5) / 14, sag = Math.sin(u * Math.PI * 3) ** 2 * 0.16
      const [X, Y] = i < 7 ? P(0, N - (i + 0.5) / 7 * N, WALLH - 0.25 - sag) : P((i - 6.5) / 7 * N, 0, WALLH - 0.25 - sag)
      g.globalAlpha = on ? 1 : 0.25; g.fillStyle = ['#E01A3C', '#F5B820', '#1B5FB0', '#3E8E41'][i % 4]; g.beginPath(); g.arc(X, Y, Math.max(2.5, s * 0.07), 0, 7); g.fill()
      if (on) { g.globalAlpha = 0.25; g.beginPath(); g.arc(X, Y, s * 0.16, 0, 7); g.fill() }
    }
    g.globalAlpha = 1
    // створки окна: распахиваются в комнату
    { const th = W.win * 0.8, L = (WIN.y1 - WIN.y0) / 2
      for (const [hy, dir] of [[WIN.y0, 1], [WIN.y1, -1]]) {
        const ex = Math.sin(th) * L, ey = hy + dir * Math.cos(th) * L
        const q = [P(0, hy, WIN.z0), P(ex, ey, WIN.z0), P(ex, ey, WIN.z1), P(0, hy, WIN.z1)]
        poly(g, q, 'rgba(207, 233, 248, .55)', '#B9783A', Math.max(2, s * 0.06))
        poly(g, [P(lerp(0, ex, 0.5), lerp(hy, ey, 0.5), WIN.z0), P(lerp(0, ex, 0.5), lerp(hy, ey, 0.5), WIN.z1)], null, '#C98F4E', 1.5)
        const a1 = P(lerp(0, ex, 0.15), lerp(hy, ey, 0.15), WIN.z1 - 0.12), a2 = P(lerp(0, ex, 0.4), lerp(hy, ey, 0.4), WIN.z1 - 0.12), a3 = P(lerp(0, ex, 0.15), lerp(hy, ey, 0.15), WIN.z1 - 0.5)
        poly(g, [a1, a2, a3], 'rgba(255, 255, 255, .6)')
      } }
    // створка двери: распахивается в комнату
    { const th = W.door * 1.75, L = DOOR.x1 - DOOR.x0, ex = DOOR.x0 + Math.cos(th) * L, ey = Math.sin(th) * L
      const q = [P(DOOR.x0, 0, 0), P(ex, ey, 0), P(ex, ey, DOOR.h), P(DOOR.x0, 0, DOOR.h)]
      poly(g, q, W.door > 0.5 ? '#A9703A' : '#C98F4E', '#5A3212', 1.4)
      const m = (u, v) => P(lerp(DOOR.x0, ex, u), lerp(0, ey, u), DOOR.h * v)
      poly(g, [m(0.18, 0.56), m(0.82, 0.56), m(0.82, 0.9), m(0.18, 0.9)], null, '#8A5524', 1.2); poly(g, [m(0.18, 0.1), m(0.82, 0.1), m(0.82, 0.46), m(0.18, 0.46)], null, '#8A5524', 1.2)
      const kn = m(0.84, 0.5); g.fillStyle = '#F5B820'; g.strokeStyle = '#8A5A08'; g.lineWidth = 1; g.beginPath(); g.arc(kn[0], kn[1], Math.max(2, s * 0.05), 0, 7); g.fill(); g.stroke() }
    // духовка: стекло, жар, дверца откидывается вниз
    { const y0 = STOVE.y0 + 0.14, y1 = STOVE.y1 - 0.14, z0 = 0.12, z1 = 0.68, x = STOVE.x1
      const glass = [P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)]
      poly(g, glass, '#2B2F36', '#7C8794', 1)
      if (W.glow > 0) { g.globalAlpha = W.glow * 0.9; poly(g, glass, '#FF9A2E'); g.globalAlpha = 1 }
      if (W.oven > 0.02) { const th = W.oven * 1.45, L = z1 - z0, ex = x + Math.sin(th) * L, ez = z0 + Math.cos(th) * L
        poly(g, [P(x, y0, z0), P(x, y1, z0), P(ex, y1, ez), P(ex, y0, ez)], '#E3E8EE', '#7C8794', 1.2) }
      else poly(g, [P(x, y0 + 0.08, z1 - 0.06), P(x, y1 - 0.08, z1 - 0.06)], null, '#C9D1DA', Math.max(2, s * 0.05)) }
    // вещи на полке и в духовке — у стен, раньше героев
    const things = Object.values(W.things)
    const drawThing = t => { const p = thingPos(t); if (!p) return; const [X, Y] = P(...p), k = (t.size ?? 0.66) * s * (t.pop ?? 1); put(g, t.ic, X, Y + k * 0.1, k, k, { alpha: t.alpha ?? 1, rot: t.rot ?? 0 }) }
    for (const t of things) if ((t.at === 'shelf' || t.at === 'oven') && !t.fly && !t.drag) drawThing(t)
    // герои, стол и стул — по глубине
    const list = [W.bom, W.mama, W.nino, W.cat].filter(a => a.on).map(a => ({ k: KEY(a), a }))
    list.push({ k: (TABLE.x0 + TABLE.x1 + TABLE.y0 + TABLE.y1) / 2, table: 1 }, { k: CHAIR[0] + CHAIR[1] - 0.02, chair: 1 })
    list.sort((p, q) => p.k - q.k)
    for (const it of list) {
      if (it.table) {
        g.drawImage(tableCv, tableBox[0], tableBox[1], tableBox[2], tableBox[3])
        // хачапури по стадиям и то, что положили на стол
        if (W.stage > 0 || W.feast) { const [X, Y] = P(2.85, 2.5, TABLE.h), k = s * 0.95 * W.stagePop; put(g, ['', 'dough', 'boat', 'boatCheese', 'khach'][W.feast ? 4 : W.stage], X, Y + k * 0.14, k, k) }
        if (W.feast > 0) [['khinkali', 0], ['wine', 1], ['bread', 2], ['cheese', 3]].forEach(([ic, i]) => { const [x, y] = TABLE_SLOTS[i], [X, Y] = P(x, y, TABLE.h), k = s * 0.5 * clamp(W.feast * 4 - i); if (k > 0) put(g, ic, X, Y + k * 0.1, k, k) })
        if (W.whisk || W.bowl) { const [X, Y] = P(2.5, 2.72, TABLE.h), k = s * 0.6; put(g, 'tepshi', X, Y + k * 0.2, k, k); put(g, 'kovzi', X + Math.cos(W.whiskA) * k * 0.14, Y - k * 0.08 + Math.sin(W.whiskA) * k * 0.06, k * 0.7, k * 0.7, { rot: Math.sin(W.whiskA) * 0.25 }) }
        for (const t of things) if (t.at === 'table' && !t.fly && !t.drag) drawThing(t)
      } else if (it.chair) { const [X, Y] = P(CHAIR[0], CHAIR[1]); put(g, 'skami', X, Y + s * 0.08, s * 0.8, s * 0.8) }
      else { drawActor(it.a); for (const t of things) if (t.at === 'hand:' + it.a.id && !t.fly && !t.drag) drawThing(t) }
    }
    // летящие вещи и то, что тащит палец, — поверх всего
    for (const t of things) { if (t.fly) drawThing(t); if (t.drag) { const k = (t.size ?? 0.66) * s * 1.25; put(g, t.ic, t.drag[0], t.drag[1] + k * 0.5, k, k, { rot: t.drag[2] ?? 0 }) } }
    // частицы: пар и искры
    for (const p of parts) {
      if (p.t < 0) continue // клуб пара ещё не вылетел: отрицательный радиус ронял кадр
      const [X, Y] = P(p.x, p.y, p.z), u = clamp(p.t / p.life)
      g.globalAlpha = (p.kind === 'steam' ? 0.6 : 1) * (1 - u); g.fillStyle = p.c
      g.beginPath(); g.arc(X, Y, Math.max(0.1, p.r * s * (p.kind === 'steam' ? 0.6 + u : 1 - u * 0.5)), 0, 7); g.fill()
    }
    g.globalAlpha = 1
    for (const a of [W.mama, W.nino, W.bom, W.cat]) drawBubble(a)
    st?.push(performance.now() - t0)
    dirty = false
    if (tweens.length || parts.length || W.whisk || demo) touch()
  }
  function touch() { dirty = true; if (!raf && alive) raf = requestAnimationFrame(frame) }

  /* ───── движение ───── */
  const tween = (dur, step, e = ease.inOut) => new Promise(done => {
    if (!alive) return done()
    if (still()) { step(1, 1); touch(); return done() }
    tweens.push({ t: 0, dur: Math.max(0.01, dur), step, ease: e, done }); touch()
  })
  const wait = ms => tween(ms / 1000, () => {})
  function puff(n = 6, at = [0.42, STOVE.y0 + 0.3, STOVE.h + 0.5]) {
    for (let i = 0; i < n && parts.length < 60; i++) parts.push({ kind: 'steam', x: at[0] + (Math.random() - 0.5) * 0.2, y: at[1] + (Math.random() - 0.5) * 0.2, z: at[2], vx: 0, vy: 0, vz: 0.5 + Math.random() * 0.4, t: -i * 0.12, life: 1.3 + Math.random() * 0.5, r: 0.12, c: '#fff' })
    touch()
  }
  function sparkle(x, y, z, n = 14) {
    const C = ['#F5B820', '#E01A3C', '#1B5FB0', '#3E8E41']
    for (let i = 0; i < n && parts.length < 60; i++) { const a = Math.random() * 6.28, v = 0.6 + Math.random() * 0.9; parts.push({ kind: 'spark', x, y, z, vx: Math.cos(a) * v * 0.5, vy: Math.sin(a) * v * 0.5, vz: 0.6 + Math.random() * 1.2, g: 3.2, t: 0, life: 0.55 + Math.random() * 0.3, r: 0.06, c: C[i % 4] }) }
    touch()
  }
  // путь по местам кухни (поиск в ширину)
  function route(from, to) {
    const prev = { [from]: null }, q = [from]
    while (q.length) { const n = q.shift(); if (n === to) break; for (const [a, b] of EDGES) { const m = a === n ? b : b === n ? a : null; if (m && !(m in prev)) { prev[m] = n; q.push(m) } } }
    if (!(to in prev)) return [to]
    const out = []; for (let n = to; n !== from; n = prev[n]) out.unshift(n)
    return out
  }
  async function walk(id, to, { fade } = {}) {
    const a = W[id]; if (a.node === to) return
    if (a.sit) await stand(id)
    for (const n of route(a.node, to)) {
      const [x0, y0] = [a.x, a.y], [x1, y1] = NODES[n], d = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(2, Math.round(d * 2.2))
      a.sx = (x1 - x0) - (y1 - y0) < 0 ? -1 : 1
      const out = n === 'out' || a.node === 'out'
      await tween(d / 2.6, (e, p) => { a.x = lerp(x0, x1, e); a.y = lerp(y0, y1, e); a.hop = Math.abs(Math.sin(p * Math.PI * steps)) * 0.09; a.tilt = Math.sin(p * Math.PI * steps * 2) * 0.04; if (out) a.alpha = n === 'out' ? 1 - p : p }, ease.lin)
      a.hop = 0; a.tilt = 0; a.node = n; tone(240, 0.03, 'sine', 0.03)
    }
    a.sx = 1; sync(); touch()
  }
  const jump = (id, h = 0.22, dur = 0.34) => tween(dur, (e, p) => { W[id].hop = Math.sin(p * Math.PI) * h; W[id].sq = 1 + Math.sin(p * Math.PI * 2) * 0.05 }, ease.lin).then(() => { W[id].hop = 0; W[id].sq = 1 })
  const nod = id => { tone(660, 0.07, 'triangle', 0.05); return tween(0.42, (e, p) => { W[id].sq = 1 - Math.sin(p * Math.PI * 2) * 0.05; W[id].hop = Math.max(0, Math.sin(p * Math.PI * 2)) * 0.05 }, ease.lin).then(() => { W[id].sq = 1; W[id].hop = 0 }) }
  const shake = id => tween(0.5, (e, p) => { W[id].tilt = Math.sin(p * Math.PI * 5) * 0.09 * (1 - p) }, ease.lin).then(() => { W[id].tilt = 0 })
  function bubble(id, t, ms = 1300) {
    const a = W[id]; const b = a.bub = { t, p: 0 }
    tween(0.22, e => { b.p = e }, ease.lin)
    if (ms) wait(ms).then(() => { if (a.bub === b) { a.bub = null; touch() } })
  }
  const mood = (id, m) => { W[id].mood = m; touch() }
  // вещь летит дугой из точки в точку
  async function fly(key, to, { up = 0.7, dur = 0.42 } = {}) {
    const t = W.things[key]; if (!t) return
    const from = thingPos(t) ?? [W.bom.x, W.bom.y, 0.5]
    Object.assign(t, to)
    const dest = thingPos({ ...t, fly: null, drag: null }) ?? from
    t.fly = from; t.drag = null
    await tween(dur, (e, p) => { t.fly = [lerp(from[0], dest[0], e), lerp(from[1], dest[1], e), lerp(from[2], dest[2], e) + Math.sin(p * Math.PI) * up]; t.rot = Math.sin(p * Math.PI) * 0.5 }, ease.inOut)
    t.fly = null; t.rot = 0; sync(); touch()
  }
  const freeTableSlot = () => { const used = Object.values(W.things).filter(t => t.at === 'table').map(t => t.slot); return [0, 1, 2, 3].find(i => !used.includes(i)) ?? 0 }
  const SOUND = { take: () => tone(520, 0.06, 'triangle', 0.07, 820), put: () => tone(180, 0.1, 'sine', 0.16, 110), clink: () => { tone(1400, 0.08, 'sine', 0.06); tone(2100, 0.12, 'sine', 0.04) },
    creak: () => tone(300, 0.22, 'sawtooth', 0.025, 520), shut: () => tone(150, 0.12, 'square', 0.05, 80), knock: () => { tone(220, 0.05, 'square', 0.05); setTimeout(() => tone(220, 0.05, 'square', 0.05), 160 / speed()) },
    gulp: () => tone(300, 0.16, 'sine', 0.1, 150), munch: () => { tone(240, 0.05, 'square', 0.04); setTimeout(() => tone(200, 0.05, 'square', 0.04), 140 / speed()) }, plop: () => tone(140, 0.16, 'sine', 0.14, 70), ding: () => { tone(1320, 0.3, 'sine', 0.08); tone(1980, 0.4, 'sine', 0.04) } }

  const api = {
    el: wrap, NODES,
    /* ── действия героев: каждое — обещание, которое исполнится, когда движение кончится ── */
    walk, jump, nod, shake, bubble, mood, wait, puff, sparkle,
    async take(id, key) { SOUND.take(); await fly(key, { at: 'hand:' + id }); W[id].hold = key },
    async putOnTable(id, key) { await fly(key, { at: 'table', slot: freeTableSlot() }, { up: 0.45 }); W[id].hold = null; SOUND.put(); const p = thingPos(W.things[key]); sparkle(p[0], p[1], p[2] + 0.2, 8) },
    async giveTo(id, key, to) { await fly(key, { at: 'hand:' + to }, { up: 0.5 }); if (W[id]) W[id].hold = null; W[to].hold = key; SOUND.clink() },
    async putBack(key) { const t = W.things[key]; if (!t) return; const owner = t.at?.startsWith('hand:') ? W[t.at.slice(5)] : null; await fly(key, { at: t.home ?? 'shelf', slot: t.homeSlot ?? t.slot }, { up: 0.5, dur: 0.36 }); if (owner) owner.hold = null },
    async consume(id, key, how = 'eat') {
      const t = W.things[key], a = W[id]
      if (t) { const from = thingPos(t) ?? [a.x, a.y, 0.5], [h] = SIZE[id]; t.fly = from
        await tween(0.4, (e, p) => { t.fly = [lerp(from[0], a.x + 0.05, e), lerp(from[1], a.y + 0.05, e), lerp(from[2], h * 0.6, e) + Math.sin(p * Math.PI) * 0.3]; t.pop = 1 - e * 0.5; t.rot = how === 'drink' ? -e * 0.9 : 0 })
        t.fly = null; t.at = 'gone'; t.pop = 1; t.rot = 0; if (a.hold === key) a.hold = null }
      if (id === 'bom') mood('bom', 'chewing')
      how === 'drink' ? SOUND.gulp() : SOUND.munch()
      await jump(id, 0.08, 0.5); if (id === 'bom') mood('bom', 'cheer'); sync()
    },
    setDoor: open => leaf('door', open),
    setWindow: open => leaf('win', open),
    async setOven(open) { const was = W.oven > 0.5; await leaf('oven', open); if (open && !was) puff(4, [STOVE.x1 + 0.2, (STOVE.y0 + STOVE.y1) / 2, 0.6]) },
    async sit(id) { await walk(id, 'chair'); const a = W[id]; a.sit = true; SOUND.plop(); await tween(0.25, (e, p) => { a.z = 0.34 * e; a.sq = 1 - Math.sin(p * Math.PI) * 0.08 }, ease.out); a.sq = 1; sync() },
    async sitFloor(id) { const a = W[id]; a.sit = true; SOUND.plop(); await tween(0.3, (e, p) => { a.sq = 1 - 0.16 * e }, ease.back); sync() },
    stand,
    knock: async id => { SOUND.knock(); await jump(id, 0.05, 0.3) },
    /** Бомбора делает вид: тянет пустые лапы и смотрит на них. */
    mime: async id => { mood(id, 'think'); await tween(0.5, (e, p) => { W[id].tilt = Math.sin(p * Math.PI) * 0.12 }, ease.lin); W[id].tilt = 0 },
    /** Кот тянется к столу и возвращается. */
    async catReach() { W.cat.mood = 'cheer'; const [x0, y0] = [W.cat.x, W.cat.y], [x1, y1] = NODES.catNear; await tween(0.5, e => { W.cat.x = lerp(x0, x1, e); W.cat.y = lerp(y0, y1, e); W.cat.hop = Math.sin(e * Math.PI) * 0.1 }); W.cat.hop = 0; W.cat.node = 'catNear'; sync() },
    async catBack() { const [x0, y0] = [W.cat.x, W.cat.y], [x1, y1] = NODES.cat; await tween(0.45, e => { W.cat.x = lerp(x0, x1, e); W.cat.y = lerp(y0, y1, e); W.cat.hop = Math.sin(e * Math.PI) * 0.16 }); W.cat.hop = 0; W.cat.mood = ''; W.cat.node = 'cat'; sync() },
    /* ── награды: мир кухни меняется от успехов ── */
    /** Следующая стадия хачапури на столе: пар из кастрюли, блюдо выскакивает с искрами. */
    async setStage(n) { if (n === W.stage) return; W.stage = clamp(n, 0, 4); puff(8); SOUND.ding(); sparkle(2.85, 2.5, TABLE.h + 0.3, 16); await tween(0.4, e => { W.stagePop = e }, ease.back); W.stagePop = 1 },
    /** Духовка разгорается (в ней печётся хачапури). */
    bake(on = true) { const a = W.glow; tween(0.6, e => { W.glow = lerp(a, on ? 1 : 0, e) }) },
    /** Финал: стол накрывается, огоньки зажигаются, гости собираются у стола. */
    async feast() {
      W.nino.on = true; W.nino.alpha = 0; W.cat.on = true
      SOUND.ding(); puff(10)
      tween(0.6, e => { W.nino.alpha = e })
      await tween(1.4, e => { W.feast = e; W.lights = e }, ease.out)
      sparkle(2.85, 2.5, TABLE.h + 0.4, 24); jump('bom', 0.3); jump('mama', 0.12); jump('nino', 0.2); await jump('cat', 0.25)
      mood('bom', 'cheer'); sync()
    },
    whisk(v) { W.whisk = v; W.bowl = true; touch() },
    /* ── расстановка ── */
    /** Поставить мир без анимации: { things: [ключи на полке], table: [ключи на столе], oven: ключ, door, window, ovenOpen, bom: место, mama: место, nino, cat, hold } */
    set(c = {}) {
      if (c.things || c.table || c.oven !== undefined) {
        W.things = {}; W.bom.hold = null; W.mama.hold = null; W.nino.hold = null
        ;(c.things ?? []).forEach((k, i) => { W.things[k] = { key: k, ic: icOf(k), at: 'shelf', slot: i, home: 'shelf', homeSlot: i } })
        ;(c.table ?? []).forEach((k, i) => { W.things[k] = { key: k, ic: icOf(k), at: 'table', slot: i, home: 'table', homeSlot: i, size: 0.56 } })
        if (c.oven) W.things[c.oven] = { key: c.oven, ic: icOf(c.oven), at: 'oven', home: 'oven', size: 0.5 }
      }
      if (c.hold) { const t = W.things[c.hold] ?? (W.things[c.hold] = { key: c.hold, ic: icOf(c.hold), home: 'shelf', homeSlot: 0 }); t.at = 'hand:bom'; W.bom.hold = c.hold }
      if (c.door !== undefined) W.door = c.door ? 1 : 0
      if (c.window !== undefined) W.win = c.window ? 1 : 0
      if (c.ovenOpen !== undefined) W.oven = c.ovenOpen ? 1 : 0
      if (c.nino !== undefined) W.nino.on = !!c.nino
      if (c.cat !== undefined) W.cat.on = !!c.cat
      if (c.stage !== undefined) W.stage = c.stage
      if (c.bowl !== undefined) { W.bowl = c.bowl; if (!c.bowl) W.whisk = 0 }
      for (const id of ['bom', 'mama', 'nino', 'cat']) if (c[id]) { const a = W[id]; a.node = c[id]; a.x = NODES[c[id]][0]; a.y = NODES[c[id]][1]; a.z = 0; a.sit = false; a.sq = 1; a.alpha = c[id] === 'out' ? 0 : 1; a.hop = 0; a.tilt = 0 }
      if (c.mood !== undefined) W.bom.mood = c.mood
      sync(); touch()
    },
    state: () => ({ door: W.door > 0.5, window: W.win > 0.5, oven: W.oven > 0.5, stage: W.stage, dishes: W.dishes, feast: W.feast > 0.5,
      bom: { at: W.bom.node, sit: W.bom.sit, hold: W.bom.hold }, mama: { at: W.mama.node, hold: W.mama.hold, sit: W.mama.sit }, nino: { on: W.nino.on, hold: W.nino.hold, sit: W.nino.sit },
      things: Object.fromEntries(Object.values(W.things).map(t => [t.key, t.at])), size: [Wd, Hd] }),
    pose: () => `bom@${W.bom.node}${W.bom.sit ? ':sit' : ''}${W.bom.hold ? ':' + W.bom.hold : ''} door:${W.door > 0.5 ? 1 : 0} win:${W.win > 0.5 ? 1 : 0} oven:${W.oven > 0.5 ? 1 : 0} stage:${W.stage}`,
    world: W,
    /** Для замера кадра: сцена сама двигается без остановки (Бомбора ходит, створки машут, идёт пар). */
    demo(on = true) { demo = on; touch() },
    busy: () => tweens.length > 0,
    hot, hots: () => Object.values(hotEls), sync, dragThing, swipeLeaf,
    destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); wrap.remove(); if (window.__scene?.kitchen === api) delete window.__scene },
  }
  // створка (дверь, окно, духовка) доезжает до «открыто» или «закрыто» оттуда, где её оставил палец
  async function leaf(key, open) {
    const a = W[key], to = open ? 1 : 0
    if (Math.abs(a - to) < 0.01) return
    open ? SOUND.creak() : SOUND.shut()
    await tween(0.2 + 0.3 * Math.abs(a - to), e => { W[key] = lerp(a, to, e) }, ease.out); sync()
  }
  async function stand(id) { const a = W[id]; if (!a.sit) return; a.sit = false; const z = a.z; await tween(0.2, e => { a.z = lerp(z, 0, e); a.sq = lerp(a.sq, 1, e) }); a.sq = 1; if (a.node === 'chair') await walk(id, 'home') }

  /* ───── невидимые кнопки на местах попаданий ───── */
  const hotEls = {}
  const LABEL = { bom: 'Бомбора', mama: 'мама Нино', nino: 'Нино', cat: 'кот', table: 'стол', chair: 'стул', door: 'дверь', window: 'окно', oven: 'духовка', here: 'место рядом с мамой', out: 'коврик у двери' }
  function hot(id) {
    if (hotEls[id]) return hotEls[id]
    const b = document.createElement('button'); b.type = 'button'; b.className = 'khot'; b.dataset.hot = id
    b.setAttribute('aria-label', LABEL[id] ?? id.replace('thing:', ''))
    wrap.append(b); hotEls[id] = b; sync()
    return b
  }
  function rectOf(id) {
    const around = (pts, pad = 0) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad] }
    if (id.startsWith('thing:')) { const t = W.things[id.slice(6)], p = t && thingPos({ ...t, fly: null, drag: null }); if (!p) return null; const [X, Y] = P(...p), k = Math.max(34, (t.size ?? 0.66) * s); return [X - k / 2, Y - k * 0.95, X + k / 2, Y + k * 0.15] }
    if (W[id]?.id) { const a = W[id]; if (!a.on || a.alpha <= 0) return null; const [h, k] = SIZE[id], [X, Y] = P(a.x, a.y, a.z); return [X - h * k * s * 0.42, Y - h * s * 0.96, X + h * k * s * 0.42, Y - (id === 'mama' && a.node === 'mhome' ? h * s * 0.3 : 0)] }
    if (id === 'table') { const c = P((TABLE.x0 + TABLE.x1) / 2, (TABLE.y0 + TABLE.y1) / 2, TABLE.h); return [c[0] - s * 0.5, c[1] - s * 0.24, c[0] + s * 0.5, c[1] + s * 0.26] }
    if (id === 'chair') { const [X, Y] = P(CHAIR[0], CHAIR[1]); return [X - s * 0.36, Y - s * 0.74, X + s * 0.36, Y + s * 0.04] }
    if (id === 'door') return around([P(DOOR.x0, 0, 0.5), P(DOOR.x1, 0, 0.5), P(DOOR.x0, 0, DOOR.h), P(DOOR.x1, 0, DOOR.h)])
    if (id === 'window') return around([P(0, WIN.y0, WIN.z0), P(0, WIN.y1, WIN.z0), P(0, WIN.y0, WIN.z1), P(0, WIN.y1, WIN.z1)], 2)
    if (id === 'oven') return around([P(STOVE.x1, STOVE.y0, 0), P(STOVE.x1, STOVE.y1, 0), P(STOVE.x1, STOVE.y0, 0.75), P(STOVE.x1, STOVE.y1, 0.75)], 2)
    if (id === 'here' || id === 'out') { const [X, Y] = P(...NODES[id === 'out' ? 'door' : 'here']); return [X - s * 0.46, Y - s * 0.26, X + s * 0.46, Y + s * 0.26] }
    return null
  }
  const Z = { door: 1, window: 1, oven: 1, table: 2, chair: 3, here: 3, out: 3, mama: 4, nino: 4, bom: 5, cat: 5 }
  function sync() {
    for (const [id, b] of Object.entries(hotEls)) {
      const r = Wd ? rectOf(id) : null
      if (!r) { b.style.display = 'none'; continue }
      b.style.display = ''; b.style.left = r[0] + 'px'; b.style.top = r[1] + 'px'; b.style.width = r[2] - r[0] + 'px'; b.style.height = r[3] - r[1] + 'px'
      b.style.zIndex = String(Z[id] ?? 6)
    }
  }
  /** Вещь тащат пальцем: она едет за ним по холсту. tap — короткое нажатие, drop(id) — отпустили над местом id (или null). */
  function dragThing(key, { targets, drop, tap }) {
    const b = hot('thing:' + key); let pid = null, sx = 0, sy = 0, moved = false, over = null
    const at = e => { const r = wrap.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    const hit = e => targets().find(id => { const el = hotEls[id]; if (!el || el.style.display === 'none') return false; const r = el.getBoundingClientRect(); return e.clientX >= r.left - 10 && e.clientX <= r.right + 10 && e.clientY >= r.top - 10 && e.clientY <= r.bottom + 10 }) ?? null
    b.onpointerdown = e => { if (b.disabled) return; pid = e.pointerId; try { b.setPointerCapture(pid) } catch {} ; [sx, sy] = [e.clientX, e.clientY]; moved = false; over = null }
    b.onpointermove = e => {
      if (e.pointerId !== pid) return
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { moved = true; SOUND.take() }
      if (!moved) return
      const t = W.things[key]; if (!t) return
      const [x, y] = at(e); t.drag = [x, y - 10, (e.clientX - sx) / 220]
      const h = hit(e); if (h !== over) { if (over) hotEls[over]?.classList.remove('over'); over = h; if (h) hotEls[h].classList.add('over') }
      touch()
    }
    const end = e => {
      if (e.pointerId !== pid) return; pid = null
      if (over) hotEls[over]?.classList.remove('over')
      const t = W.things[key]
      if (!moved) return tap?.()
      const [x, y] = at(e), h = hit(e)
      // отпустили мимо — вещь возвращается сама
      if (t) { const back = thingPos({ ...t, drag: null, fly: null }); t.drag = null; if (!h && back) { const from = [x, y], to = P(...back); t.drag = [from[0], from[1]]; tween(0.22, k => { t.drag = [lerp(from[0], to[0], k), lerp(from[1], to[1] - (t.size ?? 0.66) * s * 0.5, k)] }).then(() => { t.drag = null; touch() }) } }
      touch(); if (h) drop?.(h)
    }
    b.onpointerup = end; b.onpointercancel = end
  }
  /** Створку двери, окна или духовки смахивают пальцем (или нажимают): toggle(открыто?) зовётся, когда жест сделан. */
  function swipeLeaf(id, toggle) {
    const b = hot(id), key = id === 'window' ? 'win' : id
    let pid = null, sx = 0, base = 0, moved = false
    b.onpointerdown = e => { if (b.disabled || tweens.length > 6) return; pid = e.pointerId; try { b.setPointerCapture(pid) } catch {} ; sx = e.clientX; base = W[key] > 0.5 ? 1 : 0; moved = false }
    b.onpointermove = e => { if (e.pointerId !== pid) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) moved = true; if (moved) { W[key] = clamp(base ? 1 - Math.abs(dx) / 70 : Math.abs(dx) / 70); touch() } }
    const end = e => { if (e.pointerId !== pid) return; pid = null; const want = moved ? W[key] > 0.5 : !base; if (want !== !!base) toggle(want); else leaf(key, !!base) }
    b.onpointerup = end; b.onpointercancel = end
  }

  /* ───── размер ───── */
  function layout() {
    const w = Math.round(wrap.clientWidth), h = Math.round(wrap.clientHeight)
    if (!w || !h || (w === Wd && h === Hd)) return
    Wd = w; Hd = h; dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'
    const pad = 4, wu = 2 * N * A, hu = sn => 2 * N * A * sn + WALLH * Math.sqrt(1 - sn * sn)
    const sw = (w - 2 * pad) / wu
    let lo = 0.44, hi = 0.7
    if (hu(lo) * sw > h - 2 * pad) { SIN = lo; s = (h - 2 * pad) / hu(lo) }
    else { for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (hu(m) * sw <= h - 2 * pad) lo = m; else hi = m } SIN = lo; s = sw }
    COS = Math.sqrt(1 - SIN * SIN)
    ox = w / 2; oy = (h - hu(SIN) * s) / 2 + WALLH * COS * s
    layer = null; tableCv = null
    sync(); touch()
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null
  ro?.observe(wrap)
  layout()
  if (o.things) api.set({ things: o.things })
  try { window.__scene = { kitchen: api, pose: api.pose, state: api.state, do: () => false } } catch {}
  return api
}
