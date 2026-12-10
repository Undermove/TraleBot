// @ts-nocheck
// Награды сцен в духе карты курса: кольцо, салют, гирлянда, свет в окнах, вечерняя дымка, конфетти.
// Всё рисуется на холсте сцены слоем поверх кадра; частиц не больше 60; без теней и filter — только globalAlpha.
// При prefers-reduced-motion награда встаёт сразу готовым кадром. Координаты — CSS-пиксели холста сцены.
import type { Rewards, Scene } from './types'

const COLS = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57', '#F0506C', '#FFFDF6']
const MAX = 60

export function makeRewards(scene: Scene, o: { fx?: { ok(): void; win(): void; level(): void } } = {}): Rewards {
  const still = scene.reduced
  let parts = [], rings = [], garlands = [], windows = [], dusk = 0, duskTo = 0
  const room = n => Math.max(0, Math.min(n, MAX - parts.length))

  const layer = (g, dt, time, size) => {
    let moving = false
    // дымка — под наградами
    if (dusk !== duskTo) { dusk += Math.sign(duskTo - dusk) * Math.min(Math.abs(duskTo - dusk), still ? 1 : dt * 0.9); moving = dusk !== duskTo }
    if (dusk > 0) { g.globalAlpha = dusk * 0.34; g.fillStyle = '#16244A'; g.fillRect(0, 0, size.W, size.H); g.globalAlpha = 1 }
    for (const w of windows) {
      w.t = Math.min(1, w.t + (still ? 1 : dt * 1.6)); if (w.t < 1) moving = true
      w.cells.forEach(([x, y, cw, ch], i) => {
        const a = Math.max(0, Math.min(1, w.t * w.cells.length - i))
        if (a <= 0) return
        g.globalAlpha = a * 0.35; g.fillStyle = '#FFD65A'; g.fillRect(x - 2, y - 2, cw + 4, ch + 4)
        g.globalAlpha = a; g.fillStyle = '#FFE9A6'; g.fillRect(x, y, cw, ch)
      })
      g.globalAlpha = 1
    }
    for (const G of garlands) {
      G.t = Math.min(1, G.t + (still ? 1 : dt * 0.9)); if (G.t < 1) moving = true
      const [x0, y0] = G.from, [x1, y1] = G.to, sag = Math.hypot(x1 - x0, y1 - y0) * 0.16
      const at = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag]
      g.strokeStyle = '#15100A'; g.lineWidth = 1.2; g.beginPath()
      for (let i = 0; i <= 16; i++) { const p = at(i / 16); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]) }
      g.stroke()
      for (let i = 0; i < G.n; i++) {
        const p = at((i + 0.5) / G.n), on = G.t * G.n > i
        if (on) { g.globalAlpha = 0.3; g.fillStyle = COLS[i % 4]; g.beginPath(); g.arc(p[0], p[1] + 3, 6, 0, 7); g.fill(); g.globalAlpha = 1 }
        g.fillStyle = on ? COLS[i % 4] : '#CFC3A8'; g.beginPath(); g.arc(p[0], p[1] + 3, 2.6, 0, 7); g.fill()
        g.strokeStyle = '#15100A'; g.lineWidth = 0.8; g.stroke()
      }
    }
    rings = rings.filter(r => (r.t += dt * 1.4) < 1)
    for (const r of rings) {
      g.globalAlpha = 1 - r.t; g.strokeStyle = r.col; g.lineWidth = 4 * (1 - r.t) + 1
      g.beginPath(); g.ellipse(r.x, r.y, 8 + r.t * 46, (8 + r.t * 46) * 0.55, 0, 0, 7); g.stroke(); g.globalAlpha = 1
    }
    parts = parts.filter(p => (p.t += dt) < p.life)
    for (const p of parts) {
      p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt
      g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.col
      if (p.kind === 'paper') { g.save(); g.translate(p.x, p.y); g.rotate(p.t * p.spin); g.fillRect(-3, -2, 6, 4); g.restore() }
      else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill() }
    }
    g.globalAlpha = 1
    return moving || rings.length > 0 || parts.length > 0
  }
  scene.overlays.push(layer)

  return {
    bloom(x, y, col = '#F5B820') { o.fx?.ok(); if (!still) rings.push({ x, y, t: 0, col }); scene.touch() },
    fireworks(x, y) {
      o.fx?.win()
      if (!still) for (let i = 0, n = room(24); i < n; i++) { const a = (i / n) * Math.PI * 2, v = 70 + Math.random() * 60; parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, grav: 160, t: 0, life: 0.9 + Math.random() * 0.4, r: 2 + Math.random() * 1.5, col: COLS[i % COLS.length] }) }
      scene.touch()
    },
    garland(from, to, bulbs = 8) { o.fx?.level(); garlands.push({ from, to, n: bulbs, t: 0 }); scene.touch() },
    lightWindows(house, n = 4) {
      const cols = Math.min(n, 2) || 1, rows = Math.ceil(n / cols), cw = house.w * 0.22, ch = house.h * 0.2, cells = []
      for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols); cells.push([house.x + house.w * (c + 1) / (cols + 1) - cw / 2, house.y + house.h * (r + 1) / (rows + 1) - ch / 2, cw, ch]) }
      windows.push({ cells, t: 0 }); scene.touch()
    },
    dusk(on) { duskTo = on ? 1 : 0; scene.touch() },
    confettiOver() {
      o.fx?.win()
      const W = scene.size.W
      if (!still) for (let i = 0, n = room(40); i < n; i++) parts.push({ kind: 'paper', x: Math.random() * W, y: -10 - Math.random() * 40, vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 60, grav: 40, t: 0, life: 2 + Math.random(), spin: 4 + Math.random() * 6, col: COLS[i % COLS.length] })
      scene.touch()
    },
    clear() { parts = []; rings = []; garlands = []; windows = []; dusk = duskTo = 0; scene.touch() },
  }
}
