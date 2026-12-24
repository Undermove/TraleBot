// @ts-nocheck
// Фирменная сцена модуля — «Ночной дом в разрезе» (план B2.1, 1.1): кухня, коридор и кладовка без передней стены.
// Темно; луч вырезает круг света, за ним тянутся тени вещей, кошачьи глаза горят и гаснут. Свет — и комната играет
// сценку (acts.ts). Темнота — маленькая маска с дыркой, растянутая на весь холст: один холст, один проход.
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { drawSprite, onSprite, preload } from './sprites'
import { CAST, VH, VW } from './acts'
import { HIDE, SPOTS, paintRoom } from './rooms'

const INK = '#2A1F18', ROOMS = ['kitchen', 'hall', 'pantry'], GAP = 8, UP = 160, MASK = 5
export interface HouseItem { ic: string; mark?: string; x: number; y: number; h: number; found?: boolean; gone?: boolean; fixed?: boolean }
export type Clip = (g: CanvasRenderingContext2D, u: number, time: number) => void
export interface House {
  room(name: string, items: HouseItem[]): Promise<void>
  /** Луч, px холста; null — висит и покачивается. */
  beam(x: number, y: number): void
  power(k: number): void
  spot(i: number): [number, number, number]
  lit(i: number): boolean
  /** Кот под лучом: 1 — да. */
  onCat(x: number, y: number): boolean
  scareCat(): void
  move(i: number, x: number, y: number): void
  hop(i: number): void
  light(on: boolean): Promise<void>
  play(clip: Clip, ms: number): Promise<void>
  point(i: number | null): void
  out(all?: boolean): Promise<void>
  destroy(): void
}
const ease = (t) => t * t * (3 - 2 * t)

export function createHouse(host: HTMLElement, o: { lesson: number; reduced?: boolean; fx?: any; onSay?: () => void }): House {
  let G = null, cur = 0, items = [], zoom = 0, zoomTo = 0, camX = 1.5, camTo = 1.5, dark = 1, darkTo = 1, clip = null, point = null, hold = null, power = 1, pow = 1
  let beam = { x: 0, y: 0, tx: 0, ty: 0, idle: true }, cat = { i: 0, freeze: 0, hide: 0, run: 0 }, flash = 0, focus = null
  const solved = {}, mask = document.createElement('canvas'), mg = mask.getContext('2d'), wait = []
  preload([...CAST, 'c_statue', 'c_vase', 'c_lamp', 't_paws'])
  const cx = (i) => GAP + i * (VW + GAP) + VW / 2, FULL = 3 * VW + 4 * GAP
  function layout({ W, H }) {
    const was = G && !beam.idle && focus != null && items[focus]
    const kr = Math.min(W / VW, H / 172), ko = Math.min((W - 26) / FULL, (H - 34) / (VH + 90))
    G = { W, H, kr, ko, q: Math.min(2, window.devicePixelRatio || 1), backs: {} }
    mask.width = Math.ceil(W / MASK); mask.height = Math.ceil(H / MASK)
    if (was) { const [x, y] = at(was.x, was.y); beam.x = beam.tx = x; beam.y = beam.ty = y }
    if (beam.idle) { beam.x = beam.tx = W * 0.5; beam.y = beam.ty = H * 0.5 }
  }
  const back = (i) => {
    if (G.backs[i]) return G.backs[i]
    const s = G.kr * G.q, c = document.createElement('canvas'); c.width = Math.ceil(VW * s); c.height = Math.ceil((VH + UP) * s)
    const g = c.getContext('2d'); if (g) { g.scale(s, s); g.translate(0, UP); paintRoom(g, ROOMS[i], { garland: o.lesson >= 13 }) }
    return (G.backs[i] = c)
  }
  const cam = () => { const z = ease(zoom), k = G.ko * Math.pow(G.kr / G.ko, z), mid = FULL / 2, x = mid + (cx(0) + camX * (VW + GAP) - mid) * z, base = G.H - (1 - z) * 16; return { k, x, y: (wy) => base - (VH - wy) * k, X: (wx) => G.W / 2 + (wx - x) * k, z } }
  // координаты вещи комнаты → px
  const at = (x, y) => { const c = cam(); return [c.X(cx(cur) - VW / 2 + x), c.y(y)] }
  const radius = () => Math.min(G.W, 380) * 0.2 * (0.42 + 0.58 * pow) * (power > 1 ? 1.35 : 1)
  function paint(g, { W, H }) {
    const a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#141B3F'); a.addColorStop(1, '#4A4F9A'); g.fillStyle = a; g.fillRect(0, 0, W, H)
    g.fillStyle = '#FFE48A'; g.beginPath(); g.arc(W * 0.86, H * 0.16, 15, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) g.fillRect((i * 97) % W, (i * 53) % (H * 0.6), i % 4 ? 1.500 : 2.400, i % 4 ? 1.500 : 2.400)
    g.fillStyle = '#22602A'; g.fillRect(0, H - 17, W, 20)
  }
  const settle = () => { while (wait.length) wait.shift()() }
  const scene = createScene(host, {
    reduced: o.reduced, className: 'st-cv', layout, paint,
    frame(g, dt, time, { W, H }) {
      if (!G) return false
      const step = o.reduced ? 1 : dt
      const go = (v, t, s) => { const d = t - v; return o.reduced || Math.abs(d) <= s * step ? t : v + Math.sign(d) * s * step }
      zoom = go(zoom, zoomTo, 1.900); camX = go(camX, camTo, 2.600); dark = go(dark, darkTo, 4.500); pow += (Math.min(1, power) - pow) * Math.min(1, dt * 6)
      if (o.reduced) pow = Math.min(1, power)
      if (zoom === zoomTo && camX === camTo && dark === darkTo) settle()
      const c = cam()
      if (beam.idle) { beam.tx = W / 2 + Math.sin(time * 0.9) * W * 0.17; beam.ty = H * 0.55 + Math.sin(time * 1.7) * 14 }
      beam.x += (beam.tx - beam.x) * Math.min(1, dt * 20); beam.y += (beam.ty - beam.y) * Math.min(1, dt * 20); if (o.reduced) { beam.x = beam.tx; beam.y = beam.ty }
      // ── дом ──
      const L = c.X(0), R = c.X(FULL), T = c.y(0), B = c.y(VH)
      if (c.z < 1) {
        const rh = 84 * c.k; g.lineJoin = 'round'
        g.fillStyle = '#9E0F28'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(L - 22 * c.k, T); g.lineTo(L + 90 * c.k, T - rh); g.lineTo(R - 90 * c.k, T - rh); g.lineTo(R + 22 * c.k, T); g.closePath(); g.fill(); g.stroke()
        g.fillStyle = '#C4472C'; g.fillRect(R - 230 * c.k, T - rh - 34 * c.k, 44 * c.k, 50 * c.k); g.strokeRect(R - 230 * c.k, T - rh - 34 * c.k, 44 * c.k, 50 * c.k)
        if (Object.keys(solved).length) drawSprite(g, 'c_cheer', L + 250 * c.k, T - rh + 5 * c.k - Math.abs(Math.sin(time * 5)) * 8 * c.k, 96 * c.k)
        g.fillStyle = '#6B3D14'; g.fillRect(L, T, R - L, B - T)
      }
      const top = -UP * c.z
      for (let i = 0; i < 3; i++) {
        const x = c.X(cx(i) - VW / 2), w = VW * c.k; if (x > W || x + w < 0) continue
        const b = back(i), sy = (UP + top) / (UP + VH)
        g.drawImage(b, 0, b.height * sy, b.width, b.height * (1 - sy), x, c.y(top), w, (VH - top) * c.k)
        if (i !== cur || c.z < 0.5) { g.fillStyle = solved[ROOMS[i]] ? `rgba(255,214,120,${0.24 * (1 - c.z)})` : 'rgba(14,16,42,.8)'; g.fillRect(x, c.y(top), w, (VH - top) * c.k) }
      }
      if (c.z < 0.5) { g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(L, T, R - L, B - T) }
      if (c.z >= 0.5) {
        const x0 = c.X(cx(cur) - VW / 2)
        g.save(); g.beginPath(); g.rect(x0, 0, VW * c.k, H); g.clip(); g.translate(x0, c.y(0)); g.scale(c.k, c.k)
        const bx = (beam.x - x0) / c.k, by = (beam.y - c.y(0)) / c.k, br = radius() / c.k
        if (clip) {
          clip.u = Math.min(1, clip.u + (o.reduced ? 1 : dt / clip.dur)); clip.draw(g, o.reduced ? 0.78 : clip.u, o.reduced ? 1.200 : time)
        } else {
          items.forEach((it, i) => {
            if (it.gone) return
            const d = Math.hypot(it.x - bx, it.y - by), on = d < br * 0.95 && dark > 0.4, h = it.h * (on || point === i ? 1.12 : 1)
            it.jump = Math.max(0, (it.jump ?? 0) - dt * 1.700); it.sx = it.sx ?? it.x; it.sy = it.sy ?? it.y; it.sx += (it.x - it.sx) * Math.min(1, dt * 7); it.sy += (it.y - it.sy) * Math.min(1, dt * 7); if (o.reduced) { it.sx = it.x; it.sy = it.y }
            const y = it.sy - Math.abs(Math.sin(it.jump * 9.400)) * 26 * it.jump, wob = on && !it.found ? Math.sin(time * 22) * 0.07 : 0
            // тень тянется от луча
            if (d < br * 1.500 && dark > 0.4) { const a = Math.atan2(it.y - by, it.x - bx), l = 7 + d * 0.22; drawSprite(g, 't_' + it.ic, it.sx + Math.cos(a) * l, y + Math.sin(a) * l * 0.5 + 3, h * (1.050 + d * 0.004), { mid: true, shadow: true, a: 0.34 }) }
            const pic = (n, x, yy, hh, r) => drawSprite(g, n.startsWith('c_') ? n : 't_' + n, x, yy, hh, { mid: true, rot: r })
            pic(it.ic, it.sx, y, h, wob); if (it.mark) pic(it.mark, it.sx + h * 0.56, y + h * 0.24, h * 0.62, -wob)
            if (it.found) { g.fillStyle = '#3E8E41'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(it.sx + h * 0.42, y - h * 0.42, 8, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(it.sx + h * 0.42 - 3.500, y - h * 0.42); g.lineTo(it.sx + h * 0.42 - 0.500, y - h * 0.42 + 3); g.lineTo(it.sx + h * 0.42 + 4, y - h * 0.42 - 3); g.stroke() }
            if (point === i) { g.strokeStyle = '#E01A3C'; g.lineWidth = 3.400; g.beginPath(); g.arc(it.sx, y, h * 0.72 + Math.sin(time * 8) * 3, 0, 7); g.stroke() }
          })
          const [hx, hy, name] = HIDE[ROOMS[cur]][cat.i], near = catLit(bx, by, br)
          cat.freeze = near ? 1 : Math.max(0, cat.freeze - dt * 1.600); cat.run = Math.max(0, cat.run - dt * 1.500)
          if (cat.run > 0) { const [ox, oy] = HIDE[ROOMS[cur]][1 - cat.i], t = 1 - cat.run; drawSprite(g, 'c_side', ox + (hx - ox) * t, oy - Math.abs(Math.sin(t * 14)) * 9, 72, { flip: hx > ox }) }
          else drawSprite(g, near || cat.freeze > 0 ? name : 'c_look', hx, hy + 8, 76, near ? { rot: Math.sin(time * 34) * 0.012 } : {})
        }
        g.restore()
        // ── темнота ──
        if (dark > 0.01 && mg) {
          const r = radius(), k = c.z >= 0.98 ? 1 : 0
          mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, mask.width, mask.height); mg.fillStyle = 'rgba(10,12,34,.955)'; mg.fillRect(0, 0, mask.width, mask.height)
          if (k) { mg.globalCompositeOperation = 'destination-out'; const X = beam.x / MASK, Y = beam.y / MASK, gr = mg.createRadialGradient(X, Y, 0, X, Y, r / MASK); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.72, 'rgba(0,0,0,.94)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); mg.fillStyle = gr; mg.beginPath(); mg.arc(X, Y, r / MASK, 0, 7); mg.fill() }
          g.globalAlpha = dark * Math.min(1, (c.z - 0.5) * 2 + 0.840); g.drawImage(mask, 0, 0, W, H); g.globalAlpha = 1
          if (k && dark > 0.5) {
            const tx = W / 2 + (beam.x - W / 2) * 0.35, ty = H + 16, a = Math.atan2(beam.y - ty, beam.x - tx), n = [Math.sin(a), -Math.cos(a)]
            g.globalAlpha = 0.13; g.fillStyle = '#FFE9A6'; g.beginPath(); g.moveTo(tx - n[0] * 7, ty - n[1] * 7); g.lineTo(beam.x - n[0] * r * 0.9, beam.y - n[1] * r * 0.9); g.lineTo(beam.x + n[0] * r * 0.9, beam.y + n[1] * r * 0.9); g.lineTo(tx + n[0] * 7, ty + n[1] * 7); g.fill(); g.globalAlpha = 1
            g.save(); g.translate(tx, ty - 8); g.rotate(a + Math.PI / 2); g.fillStyle = '#E01A3C'; g.strokeStyle = INK; g.lineWidth = 2; g.fillRect(-8, -6, 16, 34); g.strokeRect(-8, -6, 16, 34); g.fillStyle = '#F5B820'; g.beginPath(); g.moveTo(-9, -6); g.lineTo(-13, -20); g.lineTo(13, -20); g.lineTo(9, -6); g.closePath(); g.fill(); g.stroke(); g.restore()
            if (!clip) {
              // глаза в темноте: горят и жмурятся
              const [hx, hy] = HIDE[ROOMS[cur]][cat.i], [ex, ey] = at(hx, hy + 8 - 76 * 0.505), blink = Math.sin(time * 1.300) > 0.93 || cat.run > 0
              if (cat.freeze <= 0 && !blink) { for (const s of [-1, 1]) { g.fillStyle = '#C8F05A'; g.beginPath(); g.ellipse(ex + s * 5.400 * c.k, ey, 4.200 * c.k, 5.200 * c.k, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(ex + s * 5.400 * c.k + Math.max(-1.500, Math.min(1.500, (beam.x - ex) * 0.02)), ey, 1.300 * c.k, 4 * c.k, 0, 0, 7); g.fill() } }
              // ненайденное изредка поблёскивает
              items.forEach((it, i) => { if (it.found || it.gone || it.decoy) return; const t = (time * 0.42 + i * 0.37) % 1; if (t < 0.16) { const [X, Y] = at(it.x, it.y - it.h * 0.3), s = Math.sin(t / 0.16 * 3.14) * 7; g.strokeStyle = '#FFE9A6'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - s, Y); g.lineTo(X + s, Y); g.moveTo(X, Y - s); g.lineTo(X, Y + s); g.stroke() } })
            }
          }
        }
      }
      if (flash > 0) { flash = Math.max(0, flash - dt * 3.500); g.fillStyle = `rgba(255,246,210,${flash * 0.8})`; g.fillRect(0, 0, W, H); if (o.reduced) flash = 0 }
      if (clip && clip.u >= 1) { const d = clip.done; clip.done = null; d?.() }
      return true
    },
  })
  const catLit = (bx, by, br) => { const [hx, hy] = HIDE[ROOMS[cur]][cat.i]; return dark > 0.4 && Math.hypot(hx - bx, hy - 34 - by) < br + 14 }
  const rew = makeRewards(scene, { fx: o.fx })
  const un = onSprite(() => scene.touch())
  // сцена может стоять (спящая вкладка) — ждём и по таймеру
  const arrive = (ms) => new Promise((res) => { let ok = false; const f = () => { if (!ok) { ok = true; clearTimeout(t); res() } }; const t = setTimeout(f, ms / sceneSpeed()); wait.push(f); scene.touch() })
  const api = {
    async room(name, list) {
      const i = ROOMS.indexOf(name); clip = null; point = null; dark = darkTo = 1
      if (zoomTo === 1 && i !== cur) { zoomTo = 0; items = []; await arrive(900) }
      items = list; cur = i; focus = null; camX = camTo = i; beam.idle = true; cat = { i: Math.random() < 0.5 ? 0 : 1, freeze: 0, run: 0 }
      list.forEach((it) => { preload([it.ic.startsWith('c_') ? it.ic : 't_' + it.ic, ...(it.mark ? ['t_' + it.mark] : [])]) })
      if (zoom < 0.02 && !o.reduced) await new Promise((r) => setTimeout(r, 450 / sceneSpeed()))
      zoomTo = 1; await arrive(1100)
    },
    beam(x, y) { beam.idle = false; beam.tx = x; beam.ty = y; scene.touch() },
    power(k) { power = k; scene.touch() },
    spot(i) { const it = items[i], [x, y] = at(it.x, it.y); return [x, y, Math.max(46, it.h * G.kr)] },
    lit(i) { const [x, y] = at(items[i].x, items[i].y); return !beam.idle && Math.hypot(beam.tx - x, beam.ty - y) < radius() * 0.8 },
    onCat(x, y) { const [hx, hy] = HIDE[ROOMS[cur]][cat.i], [X, Y] = at(hx, hy - 30); return Math.abs(x - X) < 26 * G.kr && Math.abs(y - Y) < 36 * G.kr },
    scareCat() { cat.i = 1 - cat.i; cat.run = 1; cat.freeze = 0; scene.touch() },
    move(i, x, y) { items[i].x = x; items[i].y = y; scene.touch() },
    hop(i) { focus = i; items[i].jump = 1; scene.touch() },
    async light(on) { darkTo = on ? 0 : 1; if (on) flash = 1; point = null; if (!on) clip = null; await arrive(500) },
    play(draw, ms) { return new Promise((res) => { let ok = false; const f = () => { if (!ok) { ok = true; res() } }; clip = { draw, u: 0, dur: ms / 1000, done: f }; setTimeout(f, (ms + 900) / sceneSpeed()); scene.touch() }) },
    point(i) { point = i; if (i != null) focus = i; scene.touch() },
    async out(all) { solved[ROOMS[cur]] = 1; if (all) ROOMS.forEach((r) => { solved[r] = 1 }); clip = null; items = []; dark = darkTo = 0; zoomTo = 0; await arrive(900); if (all) { rew.confettiOver() } },
    destroy() { un(); settle(); scene.destroy() },
  }
  return api
}
