// @ts-nocheck
// Фирменная сцена модуля «Нравится» — «Витрина» (план B1, раздел 8.1): лавка Нино в разрезе, как коробка-диорама.
// Задняя стена, боковые стенки уходят вглубь, полки с объёмом (верх и кромка), над лавкой — вывеска с лампочками.
// Один холст (createScene): неподвижное (стены, полки, вывеска без света, украшения по прогрессу) рисуется один раз
// в слой; в кадре — блик стекла, лампочки вывески (серия 3), монеты в банку (конец шага), искры у покупателя.
// Прогресс по модулю: каждый пройденный урок добавляет на верхние полки по баночке-сувениру (до 15).
// Частиц не больше 40, без filter и теней на холсте.
import { createScene, mulberry } from '../../lessonkit/scene/iso'
import type { Scene } from '../../lessonkit/scene/types'

const INK = '#2A1F18'
export interface ShopScene {
  scene: Scene
  /** Где стоят полки: доли высоты хоста (верх доски), чтобы DOM-вещи ложились на них. */
  shelves(): { y: number; x0: number; x1: number }[]
  /** Серия: над лавкой загорается вывеска. */
  sign(on: boolean): void
  /** Искры и кольцо над покупателем (координаты относительно хоста). */
  spark(x: number, y: number): void
  /** Конец шага: монеты летят в банку на прилавке, банка звенит. */
  cash(n: number): Promise<void>
  destroy(): void
}

const JARS = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57', '#F0506C', '#7A4A26']

export function makeShopScene(host: HTMLElement, o: { level: number; reduced?: boolean; rows?: number }): ShopScene {
  const rnd = mulberry(11)
  const rows = o.rows ?? 2
  let G = null, signOn = 0, signTo = 0, coins = [], sparks = [], rings = [], jarBump = 0, glint = 0, cashDone = null
  const jars = Array.from({ length: 15 }, (_, i) => ({ c: JARS[i % JARS.length], h: 0.6 + rnd() * 0.5, w: 0.8 + rnd() * 0.4 }))

  function geo(W, H) {
    const inset = Math.max(14, W * 0.07), top = Math.round(H * 0.17), floor = H - 4
    const back = { x0: inset, x1: W - inset, y0: top + 8, y1: floor - Math.round(H * 0.1) }
    const sh = []
    const span = back.y1 - back.y0
    for (let i = 0; i < rows; i++) sh.push({ y: Math.round(back.y0 + span * (i + 1) / (rows + 0.25)), x0: back.x0 + 4, x1: back.x1 - 4 })
    return { W, H, inset, top, floor, back, sh, jar: { x: W - inset - 26, y: floor - 6 } }
  }

  function paint(g, { W, H }) {
    G = geo(W, H)
    const { back, inset, top } = G
    // боковые стенки в глубину
    g.fillStyle = '#F4D9B4'; g.fillRect(0, 0, W, H)
    g.fillStyle = '#E9C796'
    g.beginPath(); g.moveTo(0, top); g.lineTo(back.x0, back.y0); g.lineTo(back.x0, back.y1); g.lineTo(0, H); g.closePath(); g.fill()
    g.beginPath(); g.moveTo(W, top); g.lineTo(back.x1, back.y0); g.lineTo(back.x1, back.y1); g.lineTo(W, H); g.closePath(); g.fill()
    // задняя стена: обои в полоску
    const wall = g.createLinearGradient(0, back.y0, 0, back.y1); wall.addColorStop(0, '#FFF1D6'); wall.addColorStop(1, '#F7DDB0')
    g.fillStyle = wall; g.fillRect(back.x0, back.y0, back.x1 - back.x0, back.y1 - back.y0)
    g.globalAlpha = 0.18; g.fillStyle = '#E0637A'
    for (let x = back.x0 + 6; x < back.x1; x += 18) g.fillRect(x, back.y0, 6, back.y1 - back.y0)
    g.globalAlpha = 1
    g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(back.x0, back.y0, back.x1 - back.x0, back.y1 - back.y0)
    g.beginPath(); g.moveTo(0, top); g.lineTo(back.x0, back.y0); g.moveTo(W, top); g.lineTo(back.x1, back.y0); g.moveTo(back.x0, back.y1); g.lineTo(0, H); g.moveTo(back.x1, back.y1); g.lineTo(W, H); g.stroke()
    // пол
    g.fillStyle = '#C98B4A'; g.beginPath(); g.moveTo(back.x0, back.y1); g.lineTo(back.x1, back.y1); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill(); g.stroke()
    g.globalAlpha = 0.25; g.strokeStyle = '#7A4A26'
    for (let i = 1; i < 6; i++) { const t = i / 6; g.beginPath(); g.moveTo(back.x0 + (back.x1 - back.x0) * t, back.y1); g.lineTo(W * t, H); g.stroke() }
    g.globalAlpha = 1; g.strokeStyle = INK
    // полки: верх доски уходит вглубь, кромка — к нам
    for (const s of G.sh) {
      const d = 7
      g.fillStyle = '#DDA86A'; g.beginPath(); g.moveTo(s.x0 - d, s.y + 2); g.lineTo(s.x1 + d, s.y + 2); g.lineTo(s.x1, s.y - 5); g.lineTo(s.x0, s.y - 5); g.closePath(); g.fill(); g.lineWidth = 1.6; g.stroke()
      g.fillStyle = '#A86E35'; g.fillRect(s.x0 - d, s.y + 2, s.x1 - s.x0 + d * 2, 7); g.strokeRect(s.x0 - d, s.y + 2, s.x1 - s.x0 + d * 2, 7)
      // кронштейны
      g.fillStyle = '#7A4A26'
      for (const x of [s.x0 + 10, s.x1 - 14]) { g.beginPath(); g.moveTo(x, s.y + 9); g.lineTo(x + 4, s.y + 9); g.lineTo(x + 4, s.y + 17); g.closePath(); g.fill() }
    }
    // сувениры-баночки: по одной за каждый пройденный урок (прогресс модуля) — на верхних краях полок
    const n = Math.min(15, o.level)
    const top0 = G.sh[0]
    for (let i = 0; i < n; i++) {
      const j = jars[i], s = i < 8 ? top0 : G.sh[1] ?? top0, slots = 8, k = i % 8
      const x = s.x0 + 8 + (s.x1 - s.x0 - 16) * (k / (slots - 1)), y = s.y - 6
      // на верхней полке они стоят у задней стенки: маленькие, чтобы не мешать вещам
      const w = 7 * j.w, h = 10 * j.h
      if (s !== top0) continue
      g.fillStyle = j.c; g.globalAlpha = 0.9; roundRect(g, x - w / 2, y - h - 10, w, h, 2); g.fill(); g.globalAlpha = 1; g.lineWidth = 1.2; g.stroke()
      g.fillStyle = '#FFF8E6'; g.fillRect(x - w / 2 - 1, y - h - 13, w + 2, 3); g.strokeRect(x - w / 2 - 1, y - h - 13, w + 2, 3)
    }
    // вывеска над лавкой: доска на цепочках, лампочки погашены
    const sx0 = W * 0.22, sx1 = W * 0.78, sy = 6, sh2 = top - 14
    g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx0 + 10, 0); g.lineTo(sx0 + 10, sy); g.moveTo(sx1 - 10, 0); g.lineTo(sx1 - 10, sy); g.stroke()
    g.fillStyle = '#7A2A22'; roundRect(g, sx0, sy, sx1 - sx0, sh2, 8); g.fill(); g.lineWidth = 2; g.stroke()
    g.fillStyle = '#5B1D17'; roundRect(g, sx0 + 5, sy + 4, sx1 - sx0 - 10, sh2 - 8, 5); g.fill()
    // на вывеске — витрина с одной вещью на подставке (как значок станции): без букв
    const cx = W / 2, cy = sy + sh2 / 2
    g.fillStyle = '#E8C25A'; g.beginPath(); g.moveTo(cx - 14, cy + 6); g.lineTo(cx + 14, cy + 6); g.lineTo(cx + 10, cy + 10); g.lineTo(cx - 10, cy + 10); g.closePath(); g.fill()
    g.fillStyle = '#FF6B85'; heartPath(g, cx, cy - 2, 0.8); g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#2A1F18'; g.stroke()
    G.bulbs = Array.from({ length: 9 }, (_, i) => [sx0 + 10 + (sx1 - sx0 - 20) * i / 8, sy + sh2 - 1])
    for (const [x, y] of G.bulbs) { g.fillStyle = '#B7A88E'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.lineWidth = 1; g.stroke() }
    // банка для выручки на прилавке справа
    const J = G.jar
    g.fillStyle = 'rgba(220,240,255,.55)'; roundRect(g, J.x - 14, J.y - 30, 28, 30, 6); g.fill(); g.lineWidth = 1.8; g.stroke()
    g.fillStyle = '#C98B4A'; g.fillRect(J.x - 15, J.y - 34, 30, 5); g.strokeRect(J.x - 15, J.y - 34, 30, 5)
  }

  function frame(g, dt, time, { W, H }) {
    if (!G) return false
    let moving = false
    // лавка живёт всегда: пылинки плывут в луче лампы, по выключенной вывеске бежит огонёк
    if (!o.reduced) {
      g.fillStyle = '#FFF3C2'
      for (let i = 0; i < 8; i++) {
        const ph = (time * 0.08 + i / 8) % 1
        g.globalAlpha = Math.sin(ph * Math.PI) * 0.4
        g.beginPath(); g.arc(W * (0.2 + 0.6 * ((i * 37) % 100) / 100) + Math.sin(time * 0.7 + i) * 8, H * (0.92 - ph * 0.75), 1.8, 0, 7); g.fill()
      }
      if (signOn < 1) { const [x, y] = G.bulbs[Math.floor(time * 3) % G.bulbs.length]; g.globalAlpha = 0.7; g.fillStyle = '#FFE9A6'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill() }
      g.globalAlpha = 1
      moving = true
    }
    // лампочки вывески
    if (signOn !== signTo) { signOn += Math.sign(signTo - signOn) * Math.min(Math.abs(signTo - signOn), dt * 2.2); moving = true }
    if (signOn > 0) {
      G.bulbs.forEach(([x, y], i) => {
        const a = Math.max(0, Math.min(1, signOn * G.bulbs.length - i))
        if (a <= 0) return
        const tw = 0.75 + 0.25 * Math.sin(time * 7 + i)
        g.globalAlpha = a * 0.35 * tw; g.fillStyle = '#FFD65A'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill()
        g.globalAlpha = a; g.fillStyle = i % 2 ? '#FFE9A6' : '#FFD65A'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill()
      })
      g.globalAlpha = 1
      if (signTo > 0) moving = true
    }
    // блик стекла по банке
    if (glint > 0) { glint = Math.max(0, glint - dt * 1.5); const J = G.jar; g.globalAlpha = glint * 0.8; g.fillStyle = '#fff'; g.fillRect(J.x - 10 + (1 - glint) * 18, J.y - 28, 4, 24); g.globalAlpha = 1; moving = true }
    // монеты в банке (выручка)
    const J = G.jar
    let stacked = 0
    for (const c of coins) {
      if (c.t < 1) {
        c.t = Math.min(1, c.t + dt * (o.reduced ? 99 : 1.6)); moving = true
        const u = c.t, x = c.x0 + (J.x - c.x0) * u, y = c.y0 + (J.y - 22 - c.y0) * u - Math.sin(u * Math.PI) * 60
        coin(g, x, y)
        if (c.t >= 1) { jarBump = 1; glint = 1 }
      } else stacked++
    }
    for (let i = 0; i < Math.min(stacked, 12); i++) coin(g, J.x - 6 + (i % 3) * 6, J.y - 4 - Math.floor(i / 3) * 4, 0.8)
    if (jarBump > 0) { jarBump = Math.max(0, jarBump - dt * 4); moving = true }
    // искры у покупателя
    rings = rings.filter(r => (r.t += dt * 1.6) < 1)
    for (const r of rings) { g.globalAlpha = 1 - r.t; g.strokeStyle = '#F0506C'; g.lineWidth = 3 * (1 - r.t) + 1; g.beginPath(); g.ellipse(r.x, r.y, 6 + r.t * 34, (6 + r.t * 34) * 0.6, 0, 0, 7); g.stroke() }
    sparks = sparks.filter(p => (p.t += dt) < p.life)
    for (const p of sparks) {
      p.vy += 140 * dt; p.x += p.vx * dt; p.y += p.vy * dt
      g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c
      if (p.h) { heartPath(g, p.x, p.y, 0.35); g.fill() } else { g.beginPath(); g.arc(p.x, p.y, 2.2, 0, 7); g.fill() }
    }
    g.globalAlpha = 1
    if (cashDone && coins.every(c => c.t >= 1)) { const f = cashDone; cashDone = null; setTimeout(f, 250) }
    return moving || rings.length > 0 || sparks.length > 0
  }

  const scene = createScene(host, { paint, frame, reduced: o.reduced, className: 'lt-shop-cv' })
  return {
    scene,
    shelves: () => (G ? G.sh.map(s => ({ y: s.y / G.H, x0: s.x0 / G.W, x1: s.x1 / G.W })) : []),
    sign(on) { signTo = on ? 1 : 0; scene.touch() },
    spark(x, y) {
      if (o.reduced) return
      rings.push({ x, y, t: 0 })
      for (let i = 0; i < 14 && sparks.length < 40; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 70 + Math.random() * 70; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.7 + Math.random() * 0.4, c: JARS[i % 5], h: i % 3 === 0 }) }
      scene.touch()
    },
    cash(n) {
      if (!G) return Promise.resolve()
      coins = Array.from({ length: Math.min(12, Math.max(1, n)) }, (_, i) => ({ x0: G.W * (0.2 + 0.05 * i), y0: G.H * 0.4, t: -i * 0.12 }))
      scene.touch()
      return new Promise(r => { cashDone = r; if (o.reduced) setTimeout(r, 100) })
    },
    destroy: () => scene.destroy(),
  }
}

function coin(g, x, y, s = 1) {
  g.fillStyle = '#D49B2A'; g.beginPath(); g.ellipse(x, y + 1.5 * s, 6 * s, 3 * s, 0, 0, 7); g.fill()
  g.fillStyle = '#FFE08A'; g.beginPath(); g.ellipse(x, y, 6 * s, 3 * s, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke()
}
function heartPath(g, x, y, s) {
  g.beginPath(); g.moveTo(x, y + 7 * s)
  g.bezierCurveTo(x - 12 * s, y - 1 * s, x - 9 * s, y - 12 * s, x, y - 5 * s)
  g.bezierCurveTo(x + 9 * s, y - 12 * s, x + 12 * s, y - 1 * s, x, y + 7 * s); g.closePath()
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}
