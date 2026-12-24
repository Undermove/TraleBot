// @ts-nocheck
// Сцена «До поезда и после»: поезд у перрона (или пустые рельсы), пассажиры в окнах, Бомбора, чемодан «в следующий раз».
// Вещи летят в окна и достаются пассажирам: овца надевает куртку, зонт раскрывается прямо в вагоне, мышь засыпает.
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { drawSprite, onSprite, preload } from './sprites'

const INK = '#2A1F18', TAU = 6.2832, VW = 340, VH = 236
const ITEM = [170, 192], BAG = [286, 222], CART = [232, 128]
const SEATS = [38, 100, 162, 224]
const ln = (g, w = 2, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round' }
const R = (g, x, y, w, h, c, lw = 2) => { g.fillStyle = c; g.fillRect(x, y, w, h); if (lw) { ln(g, lw); g.strokeRect(x, y, w, h) } }

export type Target = 'train' | 'bag' | 'bomb' | 'you' | 'nino' | 'cat' | 'hebomb'
export interface PlatformScene {
  train(here: boolean, fast?: boolean): Promise<void>
  thing(name: string | null): void
  guest(who: 'nino' | 'cat' | 'hebomb' | null): void
  fog(on: boolean): void
  carry(dx: number, dy: number): void
  /** Верно: вещь долетает; dive — «рыбкой» с двойным сальто. */
  send(to: Target, dive?: boolean): Promise<void>
  /** Неверно: в тележку мороженщика (поезда нет), к проводнику с часами (поезд стоит) или не тому человеку. */
  miss(kind: 'cart' | 'watch' | 'wrong'): Promise<void>
  /** Кот дёрнул стоп-кран: поезд пятится назад. */
  brake(): Promise<void>
  unpack(): Promise<void>
  yawn(): void
  party(): void
  /** Место на холсте в px: вещь, вагон, чемодан. */
  box(what: 'thing' | 'train' | 'bag'): { x: number; y: number; w: number; h: number }
  loaded(): number
  destroy(): void
}

export function createPlatform(host: HTMLElement, o: { lesson: number; reduced?: boolean; fx?: any }): PlatformScene {
  let G = null, tx = 0, tgoal = 0, tv = 0, fog = 0, fogGoal = 0, name = null, carry = [0, 0], fly = null, guest = null, guestT = 0, steam = 0, sparks = 0, watch = 0, joy = 0, cream = null, hanky = 0, brakeT = 0, shakeB = 0, party = 0
  const inTrain = [], bag = []
  preload(['b_happy', 'b_cheer', 'b_sad', 'b_think', 'c_happy', 'c_cheer', 'n_happy', 'n_cheer', 'n_wow', 'm_wait', 'm_happy', 'sheep', 'sheep_coat', 'mouse', 'cond', 'cond_cake', 'pigeon', 't_umbopen', 't_umbrella', 't_ticket', 't_phone', 't_window', 't_jacket', 't_bubble', 't_moon', 't_suitcase', 't_khach', 't_cake'])
  function layout({ W, H }) { const k = Math.min(W / VW, H / VH); G = { W, H, k, x: (W - VW * k) / 2, y: H - VH * k } }
  function paint(g, { W, H }) {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#7DC0F5'); s.addColorStop(0.6, '#E9F7FF'); g.fillStyle = s; g.fillRect(0, 0, W, H)
    g.translate(G.x, G.y); g.scale(G.k, G.k); const x0 = -G.x / G.k - 4, w = W / G.k + 8
    // высокий экран: над поездом — солнце, облака, воздушный шар и полосатый навес вокзала с часами
    const top = -G.y / G.k, room = -top
    if (room > 26) {
      if (room > 70) {
        g.fillStyle = '#F5B820'; ln(g, 1.8); g.beginPath(); g.arc(292, top + 62, 15, 0, TAU); g.fill(); g.stroke()
        const X = 222, Y = Math.min(-20, top + 92); g.fillStyle = '#E01A3C'; g.beginPath(); g.arc(X, Y, 19, 2.5, 0.64); g.lineTo(X + 5, Y + 26); g.lineTo(X - 5, Y + 26); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFF3DC'; g.beginPath(); g.ellipse(X, Y - 1, 7, 18, 0, 0, TAU); g.fill(); g.stroke(); R(g, X - 6, Y + 30, 12, 9, '#A8692E', 1.6); ln(g, 1.2); g.beginPath(); g.moveTo(X - 5, Y + 26); g.lineTo(X - 5, Y + 30); g.moveTo(X + 5, Y + 26); g.lineTo(X + 5, Y + 30); g.stroke()
      }
      for (const [x, d, q] of [[56, 62, 1], [150, 48, 0.7], [20, 98, 0.75]]) { if (d > room - 6) continue; g.save(); g.translate(x, top + d); g.scale(q, q); g.fillStyle = '#fff'; ln(g, 1.6); g.beginPath(); g.moveTo(-26, 10); g.arc(-20, 1, 10, 1.9, 4.6); g.arc(-3, -8, 13, 3.5, 5.9); g.arc(17, -1, 10, 4.7, 1.3); g.closePath(); g.fill(); g.stroke(); g.restore() }
      for (let i = 0, x = x0; x < x0 + w; i++, x += 20) { g.fillStyle = i % 2 ? '#FFFDF6' : '#E01A3C'; ln(g, 1.6); g.beginPath(); g.moveTo(x, top - 4); g.lineTo(x, top + 14); g.arc(x + 10, top + 14, 10, 3.14, 0, true); g.lineTo(x + 20, top - 4); g.closePath(); g.fill(); g.stroke() }
      if (room > 60) { ln(g, 3); g.beginPath(); g.moveTo(106, top + 22); g.lineTo(106, top + 34); g.stroke(); g.fillStyle = '#FFFDF6'; ln(g, 2.4); g.beginPath(); g.arc(106, top + 49, 15, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(106, top + 39); g.lineTo(106, top + 49); g.lineTo(113, top + 53); g.stroke() }
    }
    g.fillStyle = '#8FBF8A'; g.beginPath(); g.moveTo(x0, 130); g.lineTo(x0, 84); g.quadraticCurveTo(70, 34, 150, 78); g.quadraticCurveTo(240, 26, 350, 80); g.lineTo(x0 + w, 130); g.fill()
    for (const [x, h, c] of [[16, 26, '#FFF3DC'], [60, 34, '#F6D7A8'], [120, 24, '#CFE7F6'], [290, 30, '#FFF3DC']]) { R(g, x, 108 - h, 26, h, c, 1.4); g.fillStyle = '#C4472C'; g.beginPath(); g.moveTo(x - 4, 108 - h); g.lineTo(x + 13, 94 - h); g.lineTo(x + 30, 108 - h); g.closePath(); g.fill(); ln(g, 1.4); g.stroke(); g.fillStyle = '#9CCBEF'; g.fillRect(x + 6, 114 - h, 6, 7); g.fillRect(x + 15, 114 - h, 6, 7) }
    // дальний перрон с тележкой мороженщика
    R(g, x0, 118, w, 12, '#CDBFA6', 1.4)
    g.fillStyle = '#5E564C'; g.fillRect(x0, 130, w, 22); for (let x = x0; x < x0 + w; x += 16) { g.fillStyle = '#8A6A4A'; g.fillRect(x, 138, 9, 8) } ln(g, 2.6, '#E3E8EE'); for (const y of [139, 146]) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke() }
    R(g, x0, 150, w, 100, '#D9CBB0', 1.8); g.fillStyle = '#F5B820'; g.fillRect(x0, 154, w, 5); ln(g, 1, 'rgba(42,31,24,.18)'); for (let x = x0 + 20; x < x0 + w; x += 44) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x - 14, 240); g.stroke() } g.beginPath(); g.moveTo(x0, 196); g.lineTo(x0 + w, 196); g.stroke()
  }
  const eo = (k) => 1 - (1 - k) ** 3
  function puff(g, time, x, y, k, c = '#fff') { for (let i = 0; i < 6; i++) { const f = (time * 0.6 + i / 6) % 1; g.globalAlpha = (1 - f) * 0.75 * k; g.fillStyle = c; g.beginPath(); g.arc(x - f * 22 + Math.sin(i * 3) * 4, y - f * 30, 5 + f * 12, 0, TAU); g.fill() } g.globalAlpha = 1 }
  function cart(g, time) {
    const [x, y] = CART; R(g, x - 26, y - 22, 52, 20, '#F7D4DB', 1.8); g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(x - 34, y - 44); g.lineTo(x, y - 58); g.lineTo(x + 34, y - 44); g.closePath(); g.fill(); ln(g, 1.8); g.stroke(); ln(g, 2.4, '#8A5424'); g.beginPath(); g.moveTo(x, y - 44); g.lineTo(x, y - 22); g.stroke()
    for (const [dx, c] of [[-14, '#FFF3F5'], [0, '#F5B820'], [14, '#9CD5A0']]) { g.fillStyle = c; ln(g, 1.4); g.beginPath(); g.arc(x + dx, y - 25, 7, 3.14, 0); g.fill(); g.stroke() }
    for (const dx of [-16, 16]) { g.fillStyle = '#3A342F'; g.beginPath(); g.arc(x + dx, y - 1, 6, 0, TAU); g.fill() }
    if (cream) { const b = Math.sin(Math.min(1, cream.t * 2) * 3.14) * 8; drawSprite(g, 't_' + cream.name, x, y - 32 - b, 30, { mid: true, rot: 0.3 }); g.fillStyle = '#FFF3F5'; ln(g, 1.6); for (const [dx, dy] of [[-12, -30], [0, -26], [13, -31]]) { g.beginPath(); g.arc(x + dx, y + dy + b * 0.2, 8, 0, TAU); g.fill(); g.stroke() } drawSprite(g, 'pigeon', x + 46, y - 4 - Math.abs(Math.sin(time * 9)) * 6, 22) }
  }
  function trainCar(g, time) {
    if (Math.abs(tx) > 480) return
    const mv = Math.abs(tv) > 4, bob = mv ? Math.sin(time * 26) * 1.1 : Math.sin(time * 2) * 0.5
    g.save(); g.translate(tx + (shakeB ? Math.sin(time * 60) * 3 * shakeB : 0), bob)
    // паровозик
    R(g, 262, 66, 72, 70, '#1B5FB0', 2.4); R(g, 270, 74, 26, 26, '#CDE9FA', 2); g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(334, 92); g.lineTo(352, 136); g.lineTo(334, 136); g.closePath(); g.fill(); ln(g); g.stroke(); R(g, 306, 44, 16, 24, '#E01A3C', 2.2); R(g, 302, 38, 24, 8, '#7E0C20', 2); g.fillStyle = '#FFE48A'; g.beginPath(); g.arc(328, 84, 7, 0, TAU); g.fill(); ln(g); g.stroke(); drawSprite(g, 'mouse', 283, 100, 24)
    // вагон
    R(g, -4, 52, 262, 84, '#3E8E41', 2.4); R(g, -10, 43, 274, 11, '#22602A', 2); R(g, -4, 112, 262, 7, '#F5B820', 0)
    SEATS.forEach((x, i) => {
      const got = inTrain.filter((q) => q.seat === i), has = (n) => got.some((q) => q.name === n), late = got[got.length - 1], hop = late && late.t < 1 ? Math.sin(late.t * 3.14) * 7 : 0
      R(g, x - 27, 60, 54, 46, '#CDE9FA', 2.2)
      g.save(); g.beginPath(); g.rect(x - 26, 61, 52, 44); g.clip()
      const p = ['sheep', 'c_happy', 'm_wait', 'mouse'][i], y = [112, 124, 150, 116][i] - hop, h = [48, 64, 88, 56][i]
      drawSprite(g, i === 0 && has('jacket') ? 'sheep_coat' : i === 1 && got.length ? 'c_cheer' : i === 2 && got.length ? 'm_happy' : p, x, y, h, { rot: has('moon') ? 0.28 + Math.sin(time * 2) * 0.04 : 0 })
      if (has('window')) { ln(g, 5, '#8A5424'); g.strokeRect(x - 20, 64, 40, 38); ln(g, 1.4); g.strokeRect(x - 23, 61, 46, 44) }
      got.forEach((q, j) => { if (['jacket', 'umbrella', 'window', 'bubble'].includes(q.name)) return; drawSprite(g, 't_' + q.name, x - 14 + (j % 3) * 14, 98 - Math.floor(j / 3) * 12 + Math.sin(time * 5 + j) * 1.5, 21, { mid: true, rot: Math.sin(time * 4 + j) * 0.15 }) })
      g.restore()
      if (has('umbrella')) drawSprite(g, 't_umbopen', x + 6, 66 + Math.sin(time * 4) * 1.5, 40)
      if (has('bubble')) drawSprite(g, 't_bubble', x + 20, 52 + Math.sin(time * 6) * 2, 26)
      if (has('moon')) { ln(g, 2, '#1B5FB0'); const f = (time * 0.5) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.moveTo(x + 14, 58 - f * 18); g.lineTo(x + 21, 58 - f * 18); g.lineTo(x + 14, 65 - f * 18); g.lineTo(x + 21, 65 - f * 18); g.stroke(); g.globalAlpha = 1 }
    })
    for (const x of [22, 58, 196, 232, 284, 318]) { g.fillStyle = '#3A342F'; ln(g); g.beginPath(); g.arc(x, 138, 10, 0, TAU); g.fill(); g.stroke(); ln(g, 2.4, '#DCE3EA'); g.beginPath(); g.moveTo(x, 138); g.lineTo(x + Math.cos(tx * 0.1) * 7, 138 + Math.sin(tx * 0.1) * 7); g.stroke() }
    if ((mv || steam > 0) && fogGoal < 0.5) puff(g, time, 314, 36, mv ? 1 : Math.min(1, steam * 1.4), '#fff')
    if (sparks > 0 || brakeT > 0) { g.fillStyle = '#F5B820'; for (let i = 0; i < 10; i++) { const f = (time * 3 + i * 0.1) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.arc([22, 196, 284][i % 3] - f * 30, 146 - Math.sin(f * 3) * 12, 2.6, 0, TAU); g.fill() } g.globalAlpha = 1 }
    g.restore()
  }
  const seatOf = (n) => (n === 'jacket' ? 0 : n === 'moon' ? 3 : n === 'phone' ? 2 : n === 'ticket' ? 1 : [0, 1, 2, 3].sort((a, b) => inTrain.filter((q) => q.seat === a).length - inTrain.filter((q) => q.seat === b).length)[0])
  const scene = createScene(host, {
    reduced: o.reduced, className: 'ms-cv', layout, paint,
    frame(g, dt, time) {
      if (!G) return false
      const still = o.reduced
      if (still) { tx = tgoal; tv = 0; fog = fogGoal }
      else if (tx !== tgoal) { const d = tgoal - tx; if (tgoal === 0) { tv = d * 3.4; if (Math.abs(d) < 0.6) { tx = 0; tv = 0 } } else tv = Math.min(1100, Math.abs(tv) + dt * 620) * Math.sign(d); tx += tv * dt; if (tgoal !== 0 && (d > 0 ? tx >= tgoal : tx <= tgoal)) { tx = tgoal; tv = 0 } }
      fog += (fogGoal - fog) * Math.min(1, dt * 8)
      steam = Math.max(0, steam - dt); sparks = Math.max(0, sparks - dt); watch = Math.max(0, watch - dt); joy = Math.max(0, joy - dt); hanky = Math.max(0, hanky - dt); brakeT = Math.max(0, brakeT - dt); shakeB = Math.max(0, shakeB - dt); party = Math.max(0, party - dt)
      if (cream && (cream.t += dt) > 1.5) cream = null
      inTrain.forEach((q) => { q.t += dt * 2 }); guestT = Math.min(1, guestT + dt * 3)
      g.save(); g.translate(G.x, G.y); g.scale(G.k, G.k)
      cart(g, time); trainCar(g, time)
      if (fog > 0.01) { for (let i = 0; i < 9; i++) { const x = -20 + i * 46 + Math.sin(time * 0.6 + i) * 12, y = 74 + (i % 3) * 26 + Math.cos(time * 0.5 + i * 2) * 6; g.globalAlpha = fog; g.fillStyle = i % 2 ? '#F4F8FB' : '#E3EBF1'; g.beginPath(); g.arc(x, y, 52, 0, TAU); g.fill() } g.globalAlpha = fog; g.fillStyle = '#EDF3F7'; g.fillRect(-40, 27, 420, 117); g.globalAlpha = 1 }
      // проводник у края перрона
      drawSprite(g, 'cond', 322, 206, 72, { rot: watch ? Math.sin(time * 16) * 0.05 : 0 })
      if (watch) { g.fillStyle = '#FFFDF6'; ln(g, 2.4); g.beginPath(); g.arc(300, 146, 14 + Math.sin(time * 18), 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(300, 137); g.lineTo(300, 146); g.lineTo(307, 149); g.stroke() }
      // Бомбора и чемодан
      drawSprite(g, joy || party ? 'b_cheer' : hanky ? 'b_happy' : 'b_happy', 44, 228 - (joy || party ? Math.abs(Math.sin(time * 9)) * 9 : 0), 82)
      if (hanky) { g.fillStyle = '#fff'; ln(g, 1.6); g.save(); g.translate(74, 158); g.rotate(Math.sin(time * 9) * 0.5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(12, -12, 24, -4); g.lineTo(20, 14); g.quadraticCurveTo(10, 8, 0, 0); g.fill(); g.stroke(); g.restore() }
      bag.forEach((n, i) => { const m = Math.min(6, bag.length); if (i < bag.length - m) return; const j = i - (bag.length - m); drawSprite(g, 't_' + n, BAG[0] - 24 + (j % 3) * 22, BAG[1] - 28 - Math.floor(j / 3) * 12, 26, { mid: true, rot: (j - 1) * 0.25 }) })
      g.fillStyle = '#8A5424'; ln(g, 2.2); g.beginPath(); g.moveTo(BAG[0] - 40, BAG[1] - 26); g.lineTo(BAG[0] - 34, BAG[1] - 50); g.lineTo(BAG[0] + 34, BAG[1] - 50); g.lineTo(BAG[0] + 40, BAG[1] - 26); g.closePath(); g.globalAlpha = 0.28; g.fill(); g.globalAlpha = 1; g.stroke()
      R(g, BAG[0] - 42, BAG[1] - 26, 84, 32, '#A8692E', 2.4); g.fillStyle = '#6B3D14'; g.fillRect(BAG[0] - 28, BAG[1] - 25, 6, 30); g.fillRect(BAG[0] + 22, BAG[1] - 25, 6, 30); R(g, BAG[0] - 8, BAG[1] - 29, 16, 9, '#F5B820', 1.6)
      // о ком речь
      if (guest) drawSprite(g, guest === 'cat' ? (joy ? 'c_cheer' : 'c_happy') : guest === 'nino' ? (joy ? 'n_cheer' : 'n_happy') : 'b_think', 218, 214 + (1 - guestT) * 40 - (joy ? Math.abs(Math.sin(time * 9)) * 8 : 0), guest === 'cat' ? 58 : 78)
      // вещь
      if (fly) {
        fly.u = still ? 1 : Math.min(1, fly.u + dt / fly.dur); const k = fly.back ? fly.u : eo(fly.u), [ax, ay] = fly.from, [bx, by] = fly.to, x = ax + (bx - ax) * k, y = ay + (by - ay) * k - Math.sin(k * 3.14) * fly.arc
        if (fly.trail) for (let i = 1; i < 5; i++) { const q = Math.max(0, k - i * 0.05); g.globalAlpha = 0.5 - i * 0.1; g.fillStyle = '#F5B820'; g.beginPath(); g.arc(ax + (bx - ax) * q, ay + (by - ay) * q - Math.sin(q * 3.14) * fly.arc, 7 - i, 0, TAU); g.fill() } g.globalAlpha = 1
        drawSprite(g, 't_' + fly.name, x, y, 46 + (fly.size - 46) * k, { mid: true, rot: k * fly.spin })
        if (fly.u >= 1) { const f = fly; fly = null; f.end?.() }
      } else if (name) { g.fillStyle = 'rgba(42,31,24,.16)'; g.beginPath(); g.ellipse(ITEM[0], 220, 22, 4, 0, 0, TAU); g.fill(); drawSprite(g, 't_' + name, ITEM[0] + carry[0] / G.k, ITEM[1] + carry[1] / G.k + Math.sin(time * 3) * 3, 52, { mid: true, rot: Math.sin(time * 2.4) * 0.06 }) }
      if (brakeT > 0 || party) { drawSprite(g, 'c_cheer', 130, 44 - Math.abs(Math.sin(time * 10)) * 9, 44, { rot: Math.sin(time * 14) * 0.2 }) }
      g.restore()
      return true
    },
  })
  const rew = makeRewards(scene, { fx: o.fx }), un = onSprite(() => scene.touch())
  const pause = (ms) => new Promise((r) => setTimeout(r, ms / sceneSpeed()))
  const toss = (to, p = {}) => new Promise((res) => { fly = { name, from: [ITEM[0] + carry[0] / (G?.k ?? 1), ITEM[1] + carry[1] / (G?.k ?? 1)], to, u: 0, dur: 0.62, arc: 50, spin: 6.28, size: 30, end: res, ...p }; name = null; carry = [0, 0]; scene.touch(); if (o.reduced) setTimeout(() => scene.touch(), 0) })
  const land = (n) => { inTrain.push({ name: n, seat: seatOf(n), t: 0 }) }
  return {
    async train(here, fast) { const was = tgoal === 0; if (here === was) return; if (here) { tx = -520; tgoal = 0 } else { tv = 0; tgoal = 520 } scene.touch(); await pause(fast ? 700 : 1100) },
    thing(n) { name = n; carry = [0, 0]; scene.touch() },
    guest(w) { guest = w; guestT = 0; scene.touch() },
    fog(on) { fogGoal = on ? 1 : 0; scene.touch() },
    carry(x, y) { carry = [x, y]; scene.touch() },
    async send(to, dive) {
      const n = name, sp = dive ? 18.85 : 6.28, trail = !!dive
      if (to === 'train') { const s = seatOf(n); await toss([SEATS[s] + tx, 84], { spin: sp, trail, arc: dive ? 80 : 40 }); land(n) }
      else if (to === 'bag') { await toss([BAG[0], BAG[1] - 34], { spin: sp, trail }); bag.push(n); hanky = 1.4 }
      else if (to === 'you') { await toss([170, 150], { size: 210, spin: 0.5, arc: 0, dur: 0.8 }) }
      else { await toss(to === 'bomb' ? [64, 170] : [236, 168], { spin: sp, trail, arc: 36 }); }
      joy = 1.1; scene.touch(); await pause(450)
    },
    async miss(kind) {
      const n = name
      if (kind === 'cart') { await toss([CART[0], CART[1] - 26], { arc: 70, spin: 9 }); cream = { name: n, t: 0 }; scene.touch(); await pause(1400) }
      else if (kind === 'watch') { await toss([304, 170], { arc: 30 }); watch = 1.5; scene.touch(); await pause(900); name = n; await toss([...ITEM], { back: true, size: 46, arc: 40 }) }
      else { await toss([286, 150], { arc: 60, spin: 9 }); watch = 1; scene.touch(); await pause(700); name = n; await toss([...ITEM], { back: true, size: 46, arc: 40 }) }
      name = n; scene.touch()
    },
    async brake() { brakeT = 1.6; shakeB = 1.5; tx = 520; tgoal = 0; scene.touch(); await pause(1500) },
    async unpack() { const all = bag.splice(0); if (!all.length) all.push('khach'); for (const n of all.slice(-5)) { name = n; const s = seatOf(n); await toss([SEATS[s] + tx, 84], { from: [BAG[0], BAG[1] - 34], spin: 12.6, trail: true, dur: 0.34, arc: 60 }); land(n) } joy = 1.4; sparks = 1; scene.touch(); await pause(500) },
    yawn() { steam = 1.3; scene.touch() },
    party() { party = 1.6; sparks = 1.4; if (G) { rew.fireworks(G.W * 0.3, G.H * 0.25); rew.fireworks(G.W * 0.72, G.H * 0.2) } scene.touch() },
    box(what) { const b = what === 'thing' ? [ITEM[0] - 34, ITEM[1] - 34, 68, 68] : what === 'train' ? [0, 40, 340, 104] : [BAG[0] - 54, BAG[1] - 60, 106, 72]; return { x: G.x + b[0] * G.k, y: G.y + b[1] * G.k, w: b[2] * G.k, h: b[3] * G.k } },
    loaded: () => inTrain.length,
    destroy() { un(); scene.destroy() },
  }
}
