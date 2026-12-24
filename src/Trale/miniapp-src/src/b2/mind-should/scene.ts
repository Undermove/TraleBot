// @ts-nocheck
// Фирменная сцена модуля — чердак с проектором (план B2.3, 2.1): простыня-экран, на ней — вчерашний день (reels.ts),
// полка с починенными катушками, луч, зрители. Один холст; стены, балки, мебель и фон дня рисуются один раз.
// Чердак растёт по урокам: 1–5 светлеет, 6–10 приходят зрители (Нино, мышь, голубь), 11–15 — кресла и афиша.
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { drawSprite, onSprite, preload } from './sprites'
import { DAYS, SPRITES, VH, VW, paintBg } from './reels'
import type { Reel } from './cues'

const INK = '#2A1F18'
export interface Attic {
  /** Какие дни на плёнке (один или два подряд). */
  load(days: Reel[]): void
  /** Прокрутить к t (0…1 всей плёнки); now — сразу, без догоняния. */
  to(t: number, now?: boolean): void
  freeze(on: boolean): void
  shake(on: boolean): void
  /** Где дрожащая вещь: центр и размер кнопки, px. */
  spot(): [number, number, number]
  play(kind: 'good' | 'bad' | 'swap' | 'today', speed?: number): Promise<void>
  carry(dx: number, dy: number): void
  fling(dx: number, dy: number): void
  shelf(thing: string): void
  dance(): void
  party(): void
  thumb(c: HTMLCanvasElement, t: number): void
  destroy(): void
}

export function createAttic(host: HTMLElement, o: { lesson: number; reduced?: boolean; fx?: any }): Attic {
  const L = o.lesson, light = Math.min(1, (L + 1) / 5), viewers = L >= 5 ? Math.min(3, L - 4) : 0, seats = L >= 10
  let G = null, days: Reel[] = [], cur = 1, goal = 1, shaking = 0, shakeGoal = 0, frozen = false, clip = null, danceT = 0, star = 0, off = null, carry = [0, 0], fly = null
  const cans = [], bgs = {}
  preload(['c_cheer', 'c_happy', 'n_happy', 'n_cheer', 'mouse', 'pigeon', 'pigeon_fly', 't_ticket', ...SPRITES])
  const seg = (t) => { if (days.length < 2) return [days[0], t]; const i = t < 0.5 ? 0 : 1; return [days[i], Math.min(1, (t - i * 0.5) * 2)] }
  function layout({ W, H }) {
    const foot = Math.max(20, Math.min(46, H * 0.15)), top = 38
    const k = Math.min((W - 22) / VW, (H - foot - top) / VH), w = VW * k, h = VH * k
    G = { W, H, k, x: (W - w) / 2, y: top + (H - foot - top - h) / 2, w, h, foot }
    for (const d in bgs) delete bgs[d]
  }
  const bgOf = (id) => {
    if (bgs[id]) return bgs[id]
    const q = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = Math.ceil(G.w * q); c.height = Math.ceil(G.h * q)
    const g = c.getContext('2d'); if (g) { g.scale((G.k * q), (G.k * q)); paintBg(g, id) }
    return (bgs[id] = c)
  }
  function paint(g, { W, H }) {
    const a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, mixc('#4A3324', '#8A5E3A', light)); a.addColorStop(1, mixc('#6B4A30', '#C08C58', light)); g.fillStyle = a; g.fillRect(0, 0, W, H)
    g.strokeStyle = 'rgba(42,31,24,.28)'; g.lineWidth = 1.4; for (let y = 16; y < H; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
    // балки крыши
    g.strokeStyle = '#3A2414'; g.lineWidth = 9; g.beginPath(); g.moveTo(-6, H * 0.42); g.lineTo(W * 0.16, -6); g.moveTo(W + 6, H * 0.42); g.lineTo(W * 0.84, -6); g.stroke()
    // полка для катушек — балка над экраном
    g.fillStyle = '#5A3820'; g.strokeStyle = INK; g.lineWidth = 1.6; g.fillRect(G.x - 4, 25, G.w + 8, 5); g.strokeRect(G.x - 4, 25, G.w + 8, 5)
    // простыня на прищепках
    g.fillStyle = 'rgba(20,12,6,.35)'; g.fillRect(G.x + 3, G.y + 5, G.w + 2, G.h + 2)
    g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(G.x - 5, G.y - 4); g.lineTo(G.x + G.w + 5, G.y - 4); g.lineTo(G.x + G.w + 6, G.y + G.h + 5); for (let i = 5; i >= 0; i--) g.quadraticCurveTo(G.x + G.w * (i + 0.5) / 6, G.y + G.h + (i % 2 ? 9 : 4), G.x - 5 + (G.w + 10) * i / 6, G.y + G.h + 5); g.closePath(); g.fill(); g.stroke()
    // пол и афиша
    const fy = H - G.foot * 0.62; g.fillStyle = '#5A3820'; g.fillRect(0, fy + 6, W, H); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, fy + 6, W, 2)
    if (seats) for (let i = 0; i < 4; i++) { const x = W * (0.3 + i * 0.15), w = Math.min(38, W * 0.1); g.fillStyle = '#A01530'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.roundRect?.(x - w / 2, H - G.foot * 0.52, w, G.foot, 8); g.fill(); g.stroke() }
  }
  // кадр дня: рисуем в координатах 300×190
  function dayFrame(g, reel, t, time, sh) {
    const D = DAYS[reel.day]
    D.day({ g, time, hero: reel.hero, shake: sh, hideItem: !!fly || off === reel }, t)
  }
  const scene = createScene(host, {
    reduced: o.reduced, className: 'ms-cv', layout, paint,
    frame(g, dt, time, { W, H }) {
      if (!G || !days.length) return false
      cur += (goal - cur) * Math.min(1, dt * 16); if (Math.abs(goal - cur) < 0.0015 || o.reduced) cur = goal
      shaking += (shakeGoal - shaking) * Math.min(1, dt * 12); if (o.reduced) shaking = shakeGoal
      const [reel, t] = clip ? [clip.reel, 0] : seg(cur)
      g.save(); g.beginPath(); g.rect(G.x, G.y, G.w, G.h); g.clip()
      g.drawImage(bgOf(reel.day), G.x, G.y, G.w, G.h)
      g.translate(G.x, G.y); g.scale(G.k, G.k)
      if (clip) {
        clip.u = Math.min(1, clip.u + dt / clip.dur); if (o.reduced) clip.u = 0.8
        const D = DAYS[reel.day], ctx = { g, time, hero: reel.hero, shake: 0 }
        if (clip.kind === 'good') D.good(ctx, clip.u)
        else if (clip.kind === 'bad') D.bad(ctx, clip.u)
        else {
          // «не тому» — вещь улетает к коту, он с ней пляшет; «это же вчера» — вещь грустно машет и тает
          D.day({ g, time, hero: reel.hero, shake: 0, hideItem: true }, D.hit)
          const u = clip.u, [ix, iy] = D.at, name = 't_' + D.thing
          if (clip.kind === 'swap') { const k = Math.min(1, u / 0.35), x = ix + (264 - ix) * k, y = iy + (104 - iy) * k - Math.sin(k * 3.1) * 46, hop = u > 0.35 ? Math.abs(Math.sin(time * 9)) * 9 : 0; drawSprite(g, u > 0.35 ? 'c_cheer' : 'c_happy', 264, 176 - hop, 64); drawSprite(g, name, x, y - hop, 40, { mid: true, rot: k * 6.28 }) }
          else { g.globalAlpha = 0.35; g.fillStyle = '#B08A52'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; drawSprite(g, name, ix, iy - u * 30, 46, { mid: true, rot: Math.sin(time * 12) * 0.45, a: 1 - Math.max(0, u - 0.6) * 2.2 }) }
        }
      } else {
        dayFrame(g, reel, t, frozen ? 0.6 + Math.sin(time) * 0.02 : time, frozen ? 0.6 : shaking)
        if (fly || (off !== reel && (carry[0] || carry[1]))) {
          const D = DAYS[reel.day]; if (fly) { fly.t += dt; fly.x += fly.dx * dt * 520; fly.y += fly.dy * dt * 520 + fly.t * 4 }
          const [x, y] = fly ? [fly.x, fly.y] : [D.at[0] + carry[0] / G.k, D.at[1] + carry[1] / G.k]
          drawSprite(g, 't_' + D.thing, x, y, 46, { mid: true, rot: fly ? fly.t * 14 : 0.2 })
          if (fly && fly.t > 0.6) { fly = null; off = reel }
        }
        // хвост перемотки: тонкие полосы, пока плёнка летит
        const v = Math.abs(goal - cur); if (v > 0.04) { g.globalAlpha = Math.min(0.5, v * 2); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 5; i++) { const y = ((time * 340 + i * 41) % VH); g.moveTo(0, y); g.lineTo(VW, y) } g.stroke(); g.globalAlpha = 1 }
      }
      // кот пляшет на экране задом наперёд (серия 3)
      if (danceT > 0) { danceT -= dt; const x = 300 - ((time * 90) % 340); for (let i = 0; i < 3; i++) drawSprite(g, 'c_cheer', x + i * 58 - 60, 184 - Math.abs(Math.sin(time * 9 + i)) * 16, 48, { flip: true, rot: Math.sin(time * 9 + i) * 0.22 }) }
      g.restore()
      // старая плёнка: мерцание по краю
      g.strokeStyle = 'rgba(42,31,24,.8)'; g.lineWidth = 1.4; g.strokeRect(G.x, G.y, G.w, G.h)
      // катушки на полке
      cans.forEach((c, i) => { c.t = Math.min(1, c.t + dt * 2.6); if (o.reduced) c.t = 1; const s = 17, x = G.x + 14 + i * Math.min(26, (G.w - 20) / Math.max(1, cans.length)), y = 14 + (1 - c.t) * 40, r = s / 2 + 1.5; g.fillStyle = '#F5B820'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r * (1 + Math.sin(c.t * 3.14) * 0.6), 0, 7); g.fill(); g.stroke(); drawSprite(g, 't_' + c.thing, x, y, s * 0.82, { mid: true, rot: (1 - c.t) * 6 }) })
      if (star > 0) { star = Math.max(0.001, star - dt * 0.2); g.fillStyle = '#FFE48A'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); const X = G.x + G.w / 2, Y = G.y + G.h * 0.3, R = 26 + Math.sin(time * 5) * 3; for (let j = 0; j < 10; j++) { const q = (j / 10) * 6.283 - 1.57, rr = j % 2 ? R * 0.45 : R; g.lineTo(X + Math.cos(q) * rr, Y + Math.sin(q) * rr) } g.closePath(); g.fill(); g.stroke() }
      projector(g, W, H, time)
      audience(g, W, H, time)
      return true
    },
  })
  const rew = makeRewards(scene, { fx: o.fx })
  const un = onSprite(() => scene.touch())
  function projector(g, W, H, time) {
    const x = 26, y = H - 6, run = Math.abs(goal - cur) > 0.004 || clip || danceT > 0, spin = run ? time * 9 * (goal < cur ? -1 : 1) : 0, s = Math.min(1, G.foot / 40)
    g.save(); g.translate(x, y); g.scale(s, s)
    g.globalAlpha = 0.16; g.fillStyle = '#FFE9A6'; g.beginPath(); g.moveTo(24, -20); g.lineTo((G.x + G.w - x) / s, (G.y - y) / s + G.h * 0.6); g.lineTo((G.x + G.w * 0.2 - x) / s, (G.y + G.h - y) / s); g.closePath(); g.fill(); g.globalAlpha = 1
    g.fillStyle = '#1B5FB0'; g.strokeStyle = INK; g.lineWidth = 2; g.fillRect(-16, -28, 34, 20); g.strokeRect(-16, -28, 34, 20); g.fillStyle = '#F5B820'; g.fillRect(18, -24, 9, 11); g.strokeRect(18, -24, 9, 11)
    for (const [cx, dir] of [[-8, 1], [11, 1]]) { g.fillStyle = '#DCE3EA'; g.beginPath(); g.arc(cx, -37, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; for (let i = 0; i < 3; i++) { const a = spin * dir + i * 2.09; g.beginPath(); g.arc(cx + Math.cos(a) * 5, -37 + Math.sin(a) * 5, 1.9, 0, 7); g.fill() } }
    g.beginPath(); g.moveTo(-10, -8); g.lineTo(-14, 4); g.moveTo(12, -8); g.lineTo(16, 4); g.stroke(); g.restore()
  }
  function audience(g, W, H, time) {
    const joy = clip?.kind === 'good' || star > 0.3, b = (i) => (joy && !o.reduced ? Math.abs(Math.sin(time * 8 + i)) * 7 : 0), y = H + G.foot * 0.2, s = G.foot / 40
    drawSprite(g, joy ? 'c_cheer' : 'c_happy', W - 26, y - b(0), 48 * s)
    if (viewers > 0) drawSprite(g, joy ? 'n_cheer' : 'n_happy', W - 68, y + 26 * s - b(1), 74 * s)
    if (viewers > 1) drawSprite(g, 'mouse', W - 104, y - 4 - b(2), 30 * s)
    if (viewers > 2) drawSprite(g, joy ? 'pigeon_fly' : 'pigeon', W - 136, y - 4 - b(3), 32 * s, { flip: false })
  }
  return {
    load(d) { days = d; clip = null; off = null; fly = null; carry = [0, 0]; frozen = false; shaking = shakeGoal = 0; scene.touch() },
    to(t, now) { goal = t; if (now) cur = t; if (clip) clip = null; scene.touch() },
    freeze(on) { frozen = on; scene.touch() },
    shake(on) { shakeGoal = on ? 1 : 0; scene.touch() },
    spot() { const [reel] = seg(goal), [x, y] = DAYS[reel.day].at; return [G.x + x * G.k, G.y + y * G.k, Math.max(48, 54 * G.k)] },
    play(kind, speed = 1) {
      const [reel] = seg(goal), ms = { good: 2300, bad: 1900, swap: 1500, today: 1300 }[kind] / speed
      if (fly) { fly = null; off = reel } carry = [0, 0]
      return new Promise((res) => {
        const me = (clip = { kind, reel, u: 0, dur: ms / 1000 }); scene.touch()
        setTimeout(() => { if (kind !== 'good' && clip === me) clip = null; scene.touch(); res() }, ms / sceneSpeed())
      })
    },
    carry(x, y) { carry = [x, y]; scene.touch() },
    fling(dx, dy) { const [reel] = seg(goal), [x, y] = DAYS[reel.day].at; fly = { x: x + carry[0] / G.k, y: y + carry[1] / G.k, dx, dy, t: 0 }; scene.touch() },
    shelf(thing) { cans.push({ thing, t: 0 }); if (cans.length > 12) cans.shift(); scene.touch() },
    dance() { danceT = 1.6; scene.touch() },
    party() { star = 1; if (G) { rew.fireworks?.(G.W * 0.3, G.H * 0.3); rew.fireworks?.(G.W * 0.7, G.H * 0.25) } scene.touch() },
    thumb(c, t) {
      const q = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !G || !days.length) return
      c.width = w * q; c.height = h * q; const g = c.getContext('2d'), k = Math.max(w / VW, h / VH) * q; if (!g) return
      const [reel, tt] = seg(t); g.translate((w * q - VW * k) / 2, h * q - VH * k); g.scale(k, k); g.drawImage(bgOf(reel.day), 0, 0, VW, VH); dayFrame(g, reel, tt, 0.6, 0)
    },
    destroy() { un(); scene.destroy() },
  }
}
function mixc(a, b, t) { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), [x, y] = [p(a), p(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})` }
