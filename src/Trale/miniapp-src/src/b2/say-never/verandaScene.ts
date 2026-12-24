// @ts-nocheck — холст: числа и координаты
// Веранда у бабушки: вечер, гирлянда, длинный стол. За гостями висят их фотографии, стаканы с лимонадом едут по доскам,
// как в салуне, и звенят. Каждый глоток меняет гостя: щёки, пузырьки, шапка набок, под конец он поёт. По краю растёт фикус —
// в него вежливо выливают лимонад, который налили не тому.
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { drawSprite, onSprite, preload, sprite } from './sprites'
import { THINGS } from './art'
import type { Guest } from './cues'

const INK = '#2A1F18', TAU = Math.PI * 2
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const JUICE = [['#FFF3A6', '#FFD42E'], ['#B7F2BD', '#3FBE63'], ['#FFC9D3', '#F0506C'], ['#FFE0B0', '#F58A12']]
/** Где у куклы макушка и щёки (доли высоты от ног) — для шапки, румянца и пузырьков. */
const FACE = { b: { top: 0.98, cheek: 0.6, dx: 0.19, mouth: 0.6, hat: 0.3 }, c: { top: 0.93, cheek: 0.55, dx: 0.17, mouth: 0.53, hat: 0.34 }, n: { top: 0.94, cheek: 0.7, dx: 0.09, mouth: 0.68, hat: 0.2 }, g: { top: 0.96, cheek: 0.7, dx: 0.09, mouth: 0.68, hat: 0.18 }, d: { top: 0.95, cheek: 0.7, dx: 0.09, mouth: 0.68, hat: 0 } }
const HATS = { b: '#1B5FB0', c: '#E01A3C', n: '#F5B820', g: '#2E8B57', d: '#8A5424' }

// фикус растёт весь урок, а не один шаг: рост живёт, пока открыт тот же урок
let vineLesson = -1, vineLevel = 0
export interface Seat { who: Guest; photos: string[] }

export function createVeranda(host: HTMLElement, o) {
  if (o.lesson !== vineLesson) { vineLesson = o.lesson; vineLevel = 0.1 }
  let seats = [], G = null, glass = null, glassN = 0, vine = vineLevel, blink = 0, cheers = 0, party = 0, moth = 0, drops = [], notes = [], fall = null, paw = null, jug = 0, flowers = 0, glow = []
  const layout = ({ W, H }) => {
    const n = Math.max(1, seats.length), cw = W / n
    // гостей много, а сцена высокая — фото висят друг под другом, зато крупно
    const col = cw < 100 && H > 310, ph = col ? clamp(Math.min(cw - 20, H * (H < 380 ? 0.15 : 0.165)), 40, 70) : clamp(Math.min((cw - 14) / 2, H * 0.205), 28, 70), pb = col ? ph * 2 + 1 : ph
    const yT = Math.round(clamp(H * 0.7, ph + 78, H - 62)), gh = Math.min((yT - ph * 0.72) / 0.78, 235)
    // фото висят парой прямо над своим гостем: на высоком экране верёвочки длиннее
    const py = Math.max(7, Math.min(yT - Math.min(gh, cw * 1.38) * 0.94 - pb - 16, H * 0.3))
    G = { W, H, cw, ph, py, yT, gh, col, x: (i) => cw * (i + 0.5), start: [W / 2, H - 14] }
  }
  function paint(g, { W, H }) {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3B3A78'); sky.addColorStop(0.5, '#C9617A'); sky.addColorStop(1, '#FFC98A'); g.fillStyle = sky; g.fillRect(0, 0, W, H)
    g.fillStyle = '#5B4A86'; g.beginPath(); g.moveTo(0, H * 0.52); g.lineTo(W * 0.2, H * 0.34); g.lineTo(W * 0.42, H * 0.5); g.lineTo(W * 0.68, H * 0.3); g.lineTo(W, H * 0.52); g.lineTo(W, H); g.lineTo(0, H); g.fill()
    g.fillStyle = '#3E6B4A'; g.beginPath(); g.moveTo(0, H * 0.58); g.quadraticCurveTo(W * 0.3, H * 0.44, W * 0.6, H * 0.56); g.quadraticCurveTo(W * 0.85, H * 0.6, W, H * 0.5); g.lineTo(W, H); g.lineTo(0, H); g.fill()
    // доски задней стенки и столбы веранды
    g.fillStyle = '#8A5A34'; g.fillRect(0, 0, W, 9); g.fillStyle = '#6B4222'; g.fillRect(0, 9, W, 3)
    for (const x of [0, W - 9]) { g.fillStyle = '#A8692E'; g.fillRect(x, 0, 9, G.yT); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(x, -2, 9, G.yT + 4) }
    g.fillStyle = '#6B4222'; g.fillRect(0, G.yT - 26, W, 5); for (let x = 16; x < W; x += 26) g.fillRect(x, G.yT - 26, 4, 30)
  }
  function table(g) {
    const { W, H, yT } = G, gr = g.createLinearGradient(0, yT, 0, H)
    gr.addColorStop(0, '#B9793C'); gr.addColorStop(1, '#E0A561'); g.fillStyle = gr
    g.fillRect(0, yT, W, H - yT); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, yT); g.lineTo(W, yT); g.stroke()
    g.strokeStyle = 'rgba(90,50,18,.45)'; g.lineWidth = 1.6
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(W / 2 + i * W * 0.11, yT); g.lineTo(W / 2 + i * W * 0.19, H); g.stroke() }
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, yT + 3, W, 4)
  }
  function drawGlass(g, x, y, s, lvl, tilt = 0, c = 0) {
    const [a, b] = JUICE[c % JUICE.length]
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s)
    g.fillStyle = 'rgba(42,31,24,.2)'; if (!tilt) { g.beginPath(); g.ellipse(2, 0, 15, 4, 0, 0, TAU); g.fill() }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-13, -38); g.lineTo(13, -38); g.lineTo(9.5, 0); g.lineTo(-9.5, 0); g.closePath(); g.fill()
    if (lvl > 0.02) {
      const h = 32 * lvl, w = 9.5 + 3.2 * lvl, gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr
      g.beginPath(); g.moveTo(-w, -h); g.lineTo(w, -h); g.lineTo(9, -1); g.lineTo(-9, -1); g.closePath(); g.fill()
      g.fillStyle = 'rgba(255,255,255,.85)'; const t = scene.time(); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc([-4, 3, 0][i], -((t * 14 + i * 11) % Math.max(6, h - 3)) - 2, 1.5, 0, TAU); g.fill() }
    }
    g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-13, -38); g.lineTo(13, -38); g.lineTo(9.5, 0); g.lineTo(-9.5, 0); g.closePath(); g.stroke()
    g.strokeStyle = '#E01A3C'; g.lineWidth = 3; g.beginPath(); g.moveTo(2, -20); g.lineTo(8, -50); g.lineTo(15, -52); g.stroke()
    g.fillStyle = a; g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.arc(-12, -38, 7, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-12, -38, 3, 0, TAU); g.fill()
    g.restore()
  }
  // тропинка фикуса: из горшка слева внизу вверх по столбу, по балке вправо и вниз по правому столбу
  const vineAt = (u) => { const { W, H, ph } = G, a = H - 40, b = W - 16, c = ph + 70, L = a + b + c; let d = u * L; if (d < a) return [9 + Math.sin(d * 0.07) * 4, H - 34 - d]; d -= a; if (d < b) return [8 + d, 7 + Math.sin(d * 0.06) * 4]; d -= b; return [W - 8 + Math.sin(d * 0.07) * 4, 7 + d] }
  function ficus(g, time) {
    const { H } = G, n = Math.floor(vine * 46), leaf = (x, y, r, k, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.fillStyle = f ? '#2E8B57' : '#4FAE62'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(9, -9, 20, 0); g.quadraticCurveTo(9, 9, 0, 0); g.fill(); g.stroke(); g.restore() }
    g.strokeStyle = '#6B4222'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) { const p = vineAt((i / 46)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]) } g.stroke()
    for (let i = 1; i <= n; i++) { const p = vineAt(i / 46), k = clamp((vine * 46 - i) * 0.6, 0.25, 0.85); leaf(p[0], p[1], (i % 2 ? -0.5 : 2.3) + Math.sin(time * 1.7 + i) * 0.12, k, i % 2) }
    if (flowers > 0) for (let i = 3; i <= n; i += 4) { const p = vineAt(i / 46), r = 6 * clamp(flowers * 3 - i / 12, 0, 1); if (r > 0) { g.fillStyle = '#FFFDF6'; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(p[0] + Math.cos(j * 1.257) * r * 0.75, p[1] + Math.sin(j * 1.257) * r * 0.75, r * 0.6, 0, TAU); g.fill() } g.fillStyle = '#F5B820'; g.beginPath(); g.arc(p[0], p[1], r * 0.45, 0, TAU); g.fill() } }
    g.fillStyle = '#C4472C'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-6, H - 36); g.lineTo(32, H - 36); g.lineTo(27, H - 2); g.lineTo(-1, H - 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#E8622A'; g.fillRect(-8, H - 40, 42, 8); g.strokeRect(-8, H - 40, 42, 8)
  }
  function garland(g, time) {
    const { W } = G, y0 = Math.max(3, G.py * 0.42), on = blink > 0 || party > 0
    g.strokeStyle = INK; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i <= 24; i++) { const x = (i / 24) * W, y = y0 + Math.abs(Math.sin((i / 24) * Math.PI * 3)) * 9; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke()
    for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = u * W, y = y0 + Math.abs(Math.sin(u * Math.PI * 3)) * 9 + 4, lit = on ? (Math.floor(time * 7) + i) % 2 : 1, c = ['#F5B820', '#F0506C', '#7DC0F5', '#7CCB7F'][i % 4]; if (lit) { g.globalAlpha = 0.28; g.fillStyle = c; g.beginPath(); g.arc(x, y, on ? 10 : 7, 0, TAU); g.fill(); g.globalAlpha = 1 } g.fillStyle = lit ? c : '#8E7A66'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill() }
  }
  function photos(g, s, i, time) {
    const { ph: w, py, col } = G, n = s.photos.length, x0 = G.x(i), sw = Math.sin(time * 1.1 + i * 1.9) * 0.012
    if (!n) return
    g.save(); g.translate(x0, 0); g.rotate(sw)
    // доска гостя на двух верёвочках: где чьи фото — видно без слов
    const bw = (col ? w : w * n) + 10, bh = (col ? w * n : w) + 10
    g.strokeStyle = '#F6DFA8'; g.lineWidth = 2; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * bw * 0.3, -6); g.lineTo(d * bw * 0.3, py); g.stroke() }
    g.fillStyle = '#C98B4A'; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.roundRect?.(-bw / 2, py, bw, bh, 7); g.fill(); g.stroke()
    s.photos.forEach((id, j) => {
      const hot = glow.includes(`${i}:${id}`), off = (j - (n - 1) / 2) * (w + 1), x = col ? 0 : off, y = col ? off : 0, r = (j % 2 ? 0.035 : -0.035) + (hot ? Math.sin(time * 9) * 0.08 : 0), k = hot ? 1.1 : 0.96
      g.save(); g.translate(x, py + bh / 2 + y); g.rotate(r); g.scale(k, k)
      g.fillStyle = '#FFFDF6'; g.strokeStyle = hot ? '#E01A3C' : INK; g.lineWidth = hot ? 3.4 : 1.6; g.fillRect(-w / 2, -w / 2, w, w); g.strokeRect(-w / 2, -w / 2, w, w)
      drawSprite(g, 't_' + id, 0, 0, w * 0.88, { mid: true })
      g.fillStyle = '#E01A3C'; g.beginPath(); g.arc(0, -w / 2 + 2, 2.6, 0, TAU); g.fill(); g.restore()
    })
    g.restore()
  }
  function guest(g, s, i, time, dt) {
    const F = FACE[s.who], x = G.x(i), h = Math.min(G.gh * (s.who === 'c' ? 0.86 : s.who === 'n' || s.who === 'g' || s.who === 'd' ? 1.04 : 1), G.cw * (s.who === 'c' ? 1.02 : 1.38))
    s.hop = Math.max(0, s.hop - dt); s.jolt = Math.max(0, s.jolt - dt * 2.4); s.hic = Math.max(0, s.hic - dt); s.sad = Math.max(0, s.sad - dt)
    const m = s.merry, hop = s.hop > 0 ? Math.abs(Math.sin(s.hop * 9)) * 10 : 0, sway = Math.sin(time * (1 + m * 0.35) + i * 1.7) * (0.012 + m * 0.02), y = G.yT + h * 0.3 - hop - s.hic * 12
    const singing = m >= 4 || party > 0, mood = s.drink ? 'happy' : s.sad > 0 ? 'think' : s.hop > 0 || singing ? 'cheer' : 'happy'
    g.save(); g.translate(x + s.jolt * Math.sin(time * 40) * 4, y); g.rotate(sway)
    drawSprite(g, `${s.who}_${mood}`, 0, 0, h)
    if (m > 0) { g.fillStyle = '#F0506C'; g.globalAlpha = 0.16 + m * 0.11; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * F.dx * h, -F.cheek * h, h * 0.05, h * 0.034, 0, 0, TAU); g.fill() } g.globalAlpha = 1 }
    // колпак: с каждым стаканом съезжает сильнее
    if (F.hat) { const hw = h * F.hat * 0.5, tl = m * 0.17 * (i % 2 ? 1 : -1); g.save(); g.translate(tl * h * 0.16, -F.top * h + 4 + Math.abs(tl) * h * 0.05); g.rotate(tl); g.fillStyle = HATS[s.who]; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(-hw * 0.6, 2); g.lineTo(0, -hw * 1.5); g.lineTo(hw * 0.6, 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFDF6'; g.beginPath(); g.arc(0, -hw * 1.5, hw * 0.2, 0, TAU); g.fill(); g.stroke(); g.restore() }
    g.restore()
    // пузырьки лимонада
    if (m > 0) for (let k = 0; k < Math.min(m, 4); k++) { const u = (time * 0.45 + k * 0.27 + i * 0.13) % 1; g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = '#fff'; g.lineWidth = 1.7; g.beginPath(); g.arc(x + Math.sin(u * 7 + k) * 9 + (k - 1.5) * 7, y - F.mouth * h - u * h * 0.42, 2 + u * 3.4, 0, TAU); g.stroke(); g.globalAlpha = 1 }
    if (singing && Math.random() < dt * 1.6 && notes.length < 12) notes.push({ x: x + h * 0.13, y: y - F.mouth * h, t: 0, k: Math.random() })
    if (s.hic > 0) label(g, x + G.cw * 0.12, y - F.top * h * 0.86, 'Ик!')
    if (s.word) label(g, x, G.yT - h * 0.62, s.word)
    if (s.drink) {
      s.drink.t += dt; const t = s.drink.t, up = clamp(t / 0.25, 0, 1) * clamp((1.25 - t) / 0.2, 0, 1), lvl = clamp(1 - (t - 0.25) / 0.7, 0, 1)
      drawGlass(g, x + h * 0.06, G.yT + 12 + (y - F.mouth * h + 24 - G.yT - 12) * up, 0.85, lvl, -up * (0.35 + (1 - lvl) * 1.2), s.drink.c)
      if (t >= 1.25) { const e = s.drink.end; s.drink = null; s.merry = Math.min(5, m + 1); s.hop = 0.7; s.empties++; e() }
    }
    for (let k = 0; k < Math.min(3, s.empties); k++) drawGlass(g, x - G.cw * 0.3 + k * 13, G.yT + 9, 0.42, 0, 0, 0)
  }
  const label = (g, x, y, t) => { g.font = '800 14px Rubik, system-ui, sans-serif'; const w = g.measureText(t).width + 16; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.roundRect?.(x - w / 2, y - 13, w, 24, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y) }

  let drawing = false
  const scene = createScene(host, {
    reduced: o.reduced, className: 'sn-cv', layout, paint,
    frame(g, dt, time) {
      if (!G) return false
      drawing = true
      blink = Math.max(0, blink - dt); party = Math.max(0, party - dt); cheers = Math.max(0, cheers - dt); jug = Math.max(0, jug - dt)
      if (vine < vineLevel) vine = Math.min(vineLevel, vine + dt * 0.22); if (flowers > 0 && flowers < 1) flowers = Math.min(1, flowers + dt * 0.8)
      garland(g, time); seats.forEach((s, i) => photos(g, s, i, time)); seats.forEach((s, i) => guest(g, s, i, time, dt)); table(g)
      seats.forEach((s, i) => { if (s.empties) for (let k = 0; k < Math.min(3, s.empties); k++) drawGlass(g, G.x(i) - G.cw * 0.32 + k * 13, G.yT + 22, 0.42, 0) })
      seats.forEach((s, i) => { if (s.drink) { const F = FACE[s.who]; void F } if (cheers > 0) { drawGlass(g, G.x(i) + 6, G.yT + 26 - Math.abs(Math.sin(cheers * 11 + i)) * 12, 0.62, 0.5, 0, i) } })
      ficus(g, time)
      // кувшин справа внизу: из него берётся каждый следующий стакан
      const jx = G.W - 26, jy = G.H - 4; g.save(); g.translate(jx, jy); g.rotate(jug > 0 ? -Math.sin((jug / 0.5) * Math.PI) * 0.5 : 0); g.fillStyle = 'rgba(255,255,255,.6)'; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-13, -44); g.quadraticCurveTo(-24, -14, -15, 0); g.lineTo(15, 0); g.quadraticCurveTo(24, -14, 13, -44); g.closePath(); g.fill(); g.save(); g.clip(); const lv = 38 * clamp(1 - glassN * 0.07, 0.15, 1); g.fillStyle = '#FFDE59'; g.fillRect(-26, -lv, 52, lv); g.fillStyle = '#FFF6B8'; g.beginPath(); g.arc(-3, -lv + 6, 6, 0, TAU); g.fill(); g.restore(); g.stroke(); g.beginPath(); g.arc(19, -22, 10, -1.3, 1.3); g.stroke(); g.restore()
      // стакан: лежит у края, летит или едет
      if (glass) {
        const q = glass
        if (q.go) {
          const m = q.go; m.t += dt
          if (m.kind === 'slide') {
            // настоящее трение: скорость падает равномерно; не доехал — кот подтолкнёт лапой
            if (!m.stop) { m.s += m.v * dt; m.v = Math.max(0, m.v - m.a * dt); if (m.v <= 0 && m.s < m.d - 2) { m.stop = 0.001; m.from = m.s; paw = { t: 0 }; o.onPaw?.() } }
            else { m.stop += dt; paw.t = m.stop; if (m.stop > 0.35) m.s = m.from + (m.d - m.from) * clamp((m.stop - 0.35) / 0.35, 0, 1) ** 1.6 }
            const u = clamp(m.s / m.d, 0, 1); q.x = m.x0 + (m.x1 - m.x0) * u; q.y = m.y0 + (m.y1 - m.y0) * u
            if (m.s >= m.d - 0.5) { const e = m.end, i = m.i; q.go = null; seats[i].jolt = clamp(m.v / 500, 0.35, 1); paw = null; e() }
          } else if (m.kind === 'pour') {
            // вежливо выливает в фикус: стакан плывёт к горшку, опрокидывается, листья лезут вверх
            const u = clamp(m.t / 0.6, 0, 1), k = u * u * (3 - 2 * u); q.x = m.x0 + (30 - m.x0) * k; q.y = m.y0 + (G.H - 66 - m.y0) * k - Math.sin(k * Math.PI) * 40
            const p = clamp((m.t - 0.6) / 0.6, 0, 1); q.tilt = -p * 1.9; q.lvl = 1 - p
            if (p > 0.1 && p < 0.95 && drops.length < 24) drops.push({ x: q.x - 14, y: q.y - 24, vy: 40 + Math.random() * 60, t: 0, c: JUICE[q.c][1] })
            if (m.t > 1.25) { const e = m.end; glass = null; vineLevel = Math.min(1, vineLevel + 0.17); e() }
          }
        }
        if (glass) { if (paw) drawSprite(g, 'paw', q.x, q.y + 74 - clamp(paw.t * 5, 0, 1) * 30, 90); drawGlass(g, q.x, q.y, clamp(1.05 - (G.H - 14 - q.y) / (G.H * 1.4), 0.7, 1.05), q.lvl, q.tilt, q.c) }
      }
      if (fall) { fall.t += dt; const u = clamp(fall.t / 0.7, 0, 1), y = fall.y0 + (G.yT + 18 - fall.y0) * u * u - Math.abs(Math.sin(clamp((fall.t - 0.7) / 0.5, 0, 1) * Math.PI)) * 14; drawSprite(g, 't_' + fall.id, fall.x + u * 14, y, Math.min(58, G.cw * 0.6), { mid: true, rot: u * 6.28 + 0.2 }) }
      drops = drops.filter((d) => (d.t += dt) < 0.5); for (const d of drops) { d.vy += 500 * dt; d.y += d.vy * dt; g.fillStyle = d.c; g.beginPath(); g.arc(d.x, d.y, 2.6, 0, TAU); g.fill() }
      notes = notes.filter((n) => (n.t += dt) < 1.6); for (const n of notes) { g.globalAlpha = 1 - n.t / 1.6; const x = n.x + Math.sin(n.t * 4) * 8, y = n.y - n.t * 42; g.fillStyle = n.k > 0.5 ? '#FFFDF6' : '#F5B820'; g.strokeStyle = g.fillStyle; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y, 4.6, 3.4, -0.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + 4, y - 14); g.lineTo(x + 10, y - 11); g.stroke(); g.globalAlpha = 1 }
      drawing = false
      return true
    },
  })
  // кадр и так просит следующий: touch() из самого кадра запустил бы второй цикл, потом четвёртый…
  const wake = scene.touch; scene.touch = () => { if (!drawing) wake() }
  const rew = makeRewards(scene, { fx: o.fx }), un = onSprite(() => scene.touch())
  const pause = (ms) => new Promise((r) => setTimeout(r, ms / sceneSpeed()))
  preload(['paw', ...Object.keys(THINGS).map((k) => 't_' + k)]); for (const w of 'bcngd') for (const m of ['happy', 'think', 'cheer']) sprite(`${w}_${m}`)
  const merry = {}
  return {
    seats(list) { seats.forEach((s) => { merry[s.who] = s.merry }); seats = list.map((s) => ({ ...s, merry: merry[s.who] ?? 0, empties: 0, hop: 0, jolt: 0, hic: 0, sad: 0, drink: null, word: '' })); glow = []; fall = null; layout(scene.size); scene.repaint() },
    fresh() { glassN++; jug = 0.5; glass = { x: G.start[0], y: G.start[1], lvl: 1, tilt: 0, c: glassN % JUICE.length, go: null }; scene.touch() },
    noGlass() { glass = null; scene.touch() },
    /** Палец ведёт стакан: он чуть сдвигается, пока не отпустили. */
    hold(dx, dy) { if (glass && !glass.go) { glass.x = clamp(G.start[0] + dx, 40, G.W - 50); glass.y = clamp(G.start[1] + dy, G.yT + 30, G.H - 8); scene.touch() } },
    /** Толчок со скоростью v (px/с); к какому гостю он направлен, решает aim. */
    slide(i, v) { return new Promise((res) => { if (!glass) return res(); const x1 = G.x(i) + 4, y1 = G.yT + 24, d = Math.max(20, Math.hypot(x1 - glass.x, y1 - glass.y)), a = 900; glass.go = { kind: 'slide', t: 0, i, s: 0, v: Math.max(v ?? Math.sqrt(2 * a * d) * 1.12, 60), a, d, x0: glass.x, y0: glass.y, x1, y1, end: res }; scene.touch() }) },
    aim(x, y, vx, vy) { let best = 0, b = 9; seats.forEach((_, i) => { const a = Math.atan2(G.x(i) - x, y - G.yT), c = Math.atan2(vx, -vy); if (Math.abs(a - c) < b) { b = Math.abs(a - c); best = i } }); return best },
    drink(i) { return new Promise((res) => { const c = glass?.c ?? 0; glass = null; seats[i].drink = { t: 0, c, end: res }; scene.touch() }) },
    refuse(i) { return new Promise((res) => { seats[i].sad = 2.2; if (!glass) return res(); glass.go = { kind: 'pour', t: 0, x0: glass.x, y0: glass.y, end: res }; scene.touch() }) },
    glow(list) { glow = list; scene.touch() },
    say(i, t) { seats.forEach((s, j) => { s.word = j === i ? t : '' }); scene.touch() },
    /** Из-за спины вруна выпадает улика. */
    evidence(i, id) { fall = { id, t: 0, x: G.x(i) + 10, y0: G.yT - G.gh * 0.45 }; seats[i].jolt = 1; seats[i].sad = 1.6; scene.touch() },
    hiccup(i) { if (seats[i]) seats[i].hic = 0.55; scene.touch() },
    clap() { blink = 3; cheers = 2; seats.forEach((s) => { s.hop = 0.8 }); scene.touch() },
    grow(d) { vineLevel = Math.min(1, vineLevel + d); scene.touch() },
    party() { party = 2.6; flowers = 0.01; vineLevel = Math.min(1, vineLevel + 0.12); seats.forEach((s) => { s.hop = 1.4 }); rew.fireworks(G.W * 0.28, G.H * 0.3); rew.fireworks(G.W * 0.72, G.H * 0.24); scene.touch() },
    box(i) { return { x: G.cw * i + 1, y: 2, w: G.cw - 2, h: G.yT + 6 } },
    glassBox() { return { x: G.start[0] - 42, y: G.start[1] - 58, w: 84, h: 72 } },
    ready: () => !!G, pause, vine: () => vineLevel,
    destroy() { un(); scene.destroy() },
  }
}
