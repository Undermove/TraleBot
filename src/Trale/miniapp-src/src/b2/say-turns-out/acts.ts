// @ts-nocheck
// Театр улик: любой герой делает что угодно с любой вещью — сцена играет ровно то, что сказал ученик.
// «Кот съел сыр» — с набитыми щеками; «Нино съела окно» — с каменным лицом и тоже целиком. Одни и те же сценки
// показывают свет в «Фонарике» и вторая камера в «Видел или догадался». Координаты комнаты 300×190, пол — FL.
import { drawSprite } from './sprites'

export const VW = 300, VH = 190, FL = 174
const INK = '#2A1F18'
const HS = { cat: 92, nino: 112, gran: 108, bomb: 124, all: 104 }
const S = (who, mood) => ({ cat: { stone: 'c_happy', happy: 'c_happy', cheer: 'c_cheer', wow: 'c_wow', sleep: 'c_sleep', hush: 'c_look', fancy: 'c_towel' }, nino: { fancy: 'n_stone' }, gran: { fancy: 'g_stone' }, bomb: { happy: 'b_happy', stone: 'b_think', cheer: 'b_cheer', wow: 'b_cheer', sleep: 'b_sleep', hush: 'b_think', fancy: 'b_sleep' } }[who]?.[mood] ?? { nino: 'n_', gran: 'g_', all: 'n_' }[who] + mood)
/** Какие картинки нужны сценкам — заранее в растр. */
export const CAST = ['c_happy', 'c_cheer', 'c_wow', 'c_sleep', 'c_look', 'c_towel', 'c_side', 'n_happy', 'n_stone', 'n_cheer', 'n_hush', 'g_happy', 'g_stone', 'g_cheer', 'g_hush', 'b_happy', 'b_think', 'b_cheer', 'b_sleep', 'mousepop', 'mouse']
// рот: доля высоты от пола и цвет щёк
const MOUTH = { cat: 0.445, nino: 0.69, gran: 0.69, bomb: 0.555, all: 0.69 }, SKIN = { cat: '#9AA0A6', nino: '#F6CBA8', gran: '#F6CBA8', bomb: '#E6AE78', all: '#F6CBA8' }, CHEEK = { cat: 25, nino: 14, gran: 13, bomb: 24, all: 14 }
const cl = (v) => Math.max(0, Math.min(1, v)), seg = (u, a, b) => cl((u - a) / (b - a)), ease = (t) => t * t * (3 - 2 * t)
const back = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)
const line = (g, w = 2) => { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = g.lineJoin = 'round' }
const thingOf = (t) => 't_' + (t ?? 'q')
/** Кусок вещи: часть картинки (доли x0…x1), разъезжаются — «открыл», «разбил». */
function piece(g, name, x, y, h, x0, x1, dx, dy, rot) {
  g.save(); g.translate(x + dx, y + dy); g.rotate(rot); g.beginPath(); g.rect(-h / 2 + x0 * h, -h, (x1 - x0) * h, h); g.clip(); drawSprite(g, name, 0, 0, h); g.restore()
}
const puffs = (g, x, y, n, t, c = 'rgba(255,255,255,.9)') => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28, r = 10 + t * 34; g.globalAlpha = 1 - t; g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 9 * (1 - t * 0.5), 0, 7); g.fill() } g.globalAlpha = 1 }
const rays = (g, x, y, r, time, c = '#F5B820') => { g.strokeStyle = c; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * 0.785 + time; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9)); g.stroke() } }
const crumbs = (g, x, y, time, c = '#F5B820') => { g.fillStyle = c; for (let i = 0; i < 7; i++) { const t = (time * 1.7 + i * 0.37) % 1; g.beginPath(); g.arc(x + Math.sin(i * 2.4) * 30 * t, y + t * t * 56 - Math.sin(t * 3) * 8, 2.4, 0, 7); g.fill() } }
const text = (g, s, x, y, size, c = INK) => { g.font = `800 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y) }
export function zzz(g, x, y, time) { for (let i = 0; i < 3; i++) { const t = (time * 0.6 + i / 3) % 1; g.globalAlpha = Math.sin(t * 3.14); g.strokeStyle = '#1B5FB0'; g.lineWidth = 2.6; const s = 5 + t * 6, X = x + t * 26, Y = y - t * 40; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + s, Y); g.lineTo(X, Y + s); g.lineTo(X + s, Y + s); g.stroke() } g.globalAlpha = 1 }
function cheeks(g, who, x, y, k) { if (k <= 0) return; const w = CHEEK[who], c = SKIN[who]; line(g, 2); g.fillStyle = c; for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(x + sg * w * (0.75 + k * 0.25), y, 11 * k + 1, 9 * k + 1, 0, 0, 7); g.fill(); g.stroke() } }

const ACTS = {
  eat(g, a, u, time) {
    const { who, x, my, h } = a, bites = Math.min(4, Math.floor(seg(u, 0.12, 0.78) * 5)), chew = u > 0.12 ? Math.abs(Math.sin(time * 13)) : 0
    a.body(chew * 0.03, 1 + bites * 0.055)
    cheeks(g, who, x, my + 1, Math.min(1, bites * 0.3) * (0.85 + chew * 0.25))
    const k = 1 - bites / 4; if (k > 0) drawSprite(g, a.t, x, my + 16 + 22 * k * 0.4 + chew * 3, 58 * (0.4 + k * 0.6), { mid: true, sx: 0.35 + k * 0.65, rot: Math.sin(time * 7) * 0.08 })
    if (u > 0.12) crumbs(g, x, my + 14, time)
    if (u > 0.85) { const t = seg(u, 0.85, 1); g.globalAlpha = 1 - t * 0.7; line(g, 2); g.fillStyle = '#EAF3FD'; g.beginPath(); g.arc(x + 30 + t * 14, my - 16 - t * 22, 6 + t * 7, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1 }
  },
  drink(g, a, u, time) {
    const { x, my, who } = a, k = seg(u, 0.15, 0.8), sl = u > 0.15 && u < 0.8 ? Math.sin(time * 22) * 1.6 : 0
    a.body(0, 1 + k * 0.2)
    const tx = x + 62, ty = FL - 20
    // соломинка: пьётся всё, даже дверь
    line(g, 6.500); g.beginPath(); g.moveTo(x + 4, my + 2); g.lineTo(x + 34, my - 14); g.lineTo(tx, ty - 26); g.stroke(); g.strokeStyle = '#FF6B81'; g.lineWidth = 3.600; g.stroke()
    drawSprite(g, a.t, tx + sl, FL + 2, 56, { sx: 1 - k * 0.72, sy: 1 - k * 0.12, rot: sl * 0.02 })
    cheeks(g, who, x, my, u > 0.15 ? 0.5 + Math.abs(sl) * 0.16 : 0)
    if (u > 0.8) { line(g, 1.6); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 7, my - 3, 9, 4.500, 0.3, 0, 7); g.ellipse(x + 7, my - 3, 9, 4.500, -0.3, 0, 7); g.fill(); g.stroke() }
  },
  open(g, a, u, time) {
    const o = ease(seg(u, 0.25, 0.5)), X = 196, H = 92
    if (o > 0) { g.fillStyle = '#1C2550'; g.fillRect(X - o * 34, FL - 84, o * 68, 78); g.fillStyle = '#FFE48A'; g.beginPath(); g.arc(X + 8, FL - 62, 9 * o, 0, 7); g.fill() }
    piece(g, a.t, X, FL, H, 0, 0.5, -o * 38, 0, -o * 0.08); piece(g, a.t, X, FL, H, 0.5, 1, o * 38, 0, o * 0.08)
    // наружу вылетает мотылёк и садится герою на нос
    if (u > 0.45) { const t = ease(seg(u, 0.45, 0.85)), mx = X + (a.x - X) * t, my = FL - 50 + (a.my - 8 - FL + 50) * t - Math.sin(t * 3.1) * 40, f = Math.abs(Math.sin(time * 18)); line(g, 1.6); g.fillStyle = '#FFE48A'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(mx + s * 6 * f, my - 3, 7 * f + 1, 8, s * 0.5, 0, 7); g.fill(); g.stroke() } }
    a.body(0, 1, u > 0.8 ? 'wow' : null)
    if (u > 0.45) { const t = ease(seg(u, 0.45, 0.85)); if (t >= 1) { line(g, 1.6); g.fillStyle = '#FFE48A'; const f = 0.4 + Math.abs(Math.sin(time * 5)) * 0.6; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(a.x + s * 6 * f, a.my - 12, 7 * f + 1, 8, s * 0.5, 0, 7); g.fill(); g.stroke() } } }
  },
  close(g, a, u) {
    const o = 1 - ease(seg(u, 0.2, 0.42)), X = 196, sh = u > 0.42 && u < 0.62 ? Math.sin(u * 160) * 3 : 0
    if (o > 0) { g.fillStyle = '#1C2550'; g.fillRect(X - o * 34, FL - 84, o * 68, 78) }
    piece(g, a.t, X + sh, FL, 92, 0, 0.5, -o * 40, 0, -o * 0.1); piece(g, a.t, X + sh, FL, 92, 0.5, 1, o * 40, 0, o * 0.1)
    if (u > 0.42 && u < 0.8) puffs(g, X, FL - 46, 9, seg(u, 0.42, 0.8))
    a.body(u > 0.42 ? Math.abs(Math.sin(u * 30)) * 0.03 : 0, 1, u > 0.7 ? 'cheer' : null)
  },
  break(g, a, u, time) {
    const X = 206, f = seg(u, 0.22, 0.42), hit = u > 0.42, t = seg(u, 0.42, 1)
    g.fillStyle = '#8A5424'; line(g, 2); g.fillRect(X - 30, FL - 88, 60, 7); g.strokeRect(X - 30, FL - 88, 60, 7)
    if (!hit) drawSprite(g, a.t, X - 10 + f * 2 + ease(seg(u, 0, 0.22)) * 18, FL - 88 + f * f * 88, 44, { rot: f * 1.1 })
    else { for (let i = 0; i < 4; i++) { const b = Math.abs(Math.cos(t * 7 + i)) * 26 * (1 - t); piece(g, a.t, X + 8, FL, 46, i / 4, (i + 1) / 4, (i - 1.5) * 26 * Math.min(1, t * 2.4), -b, (i - 1.5) * t * 0.9) } if (t < 0.3) puffs(g, X + 8, FL - 14, 8, t / 0.3) }
    a.body(0, 1, hit ? 'hush' : null)
    if (hit) { g.globalAlpha = seg(u, 0.55, 0.7); text(g, '♪', a.x + 38 + Math.sin(time * 4) * 4, a.my - 18, 22, '#1B5FB0'); g.globalAlpha = 1 }
  },
  hide(g, a, u, time) {
    const X = 200, k = ease(seg(u, 0.12, 0.45)), lift = u < 0.5 ? Math.sin(seg(u, 0.05, 0.5) * 3.14) * 20 : 0
    if (k < 1) drawSprite(g, a.t, a.x + 34 + (X - a.x - 34) * k, FL + 4 - Math.sin(k * 3.14) * 20, 56, { rot: k * 0.8 })
    // коврик с подозрительным горбом
    const b = k >= 1 ? 26 + Math.sin(time * 6) * 1.500 : 5 + lift; line(g, 2.400); g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(X - 54, FL + 9); g.quadraticCurveTo(X - 28, FL + 6 - b * 0.4, X, FL + 4 - b * 1.500); g.quadraticCurveTo(X + 28, FL + 6 - b * 0.4, X + 54, FL + 9); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#F5B820'; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 40, FL + 5); g.quadraticCurveTo(X, FL + 6 - b * 1.200, X + 40, FL + 5); g.stroke()
    a.body(0, 1, k >= 1 ? 'hush' : null)
    if (k >= 1) { text(g, '♪', a.x + 34, a.my - 14 - Math.abs(Math.sin(time * 4)) * 7, 20, '#1B5FB0'); text(g, '♫', a.x - 36, a.my - 24 - Math.abs(Math.cos(time * 4)) * 7, 20, '#1B5FB0') }
  },
  lose(g, a, u, time) {
    // вещь вываливается сзади, мышь её уносит
    const go = ease(seg(u, 0, 0.55)); a.x = 90 + go * 116
    const drop = seg(u, 0.22, 0.38), X = 118, m = seg(u, 0.42, 0.95), mx = 320 - m * 2 * 202
    const caught = m > 0.5, X2 = caught ? X - (m - 0.5) * 2 * 210 : X
    if (u > 0.22) drawSprite(g, a.t, X2, FL + 3 - (caught ? 16 : Math.abs(Math.sin((1 - drop) * 4.700)) * 30 * (1 - drop)), 40, { rot: drop * 1.300 })
    a.body(Math.abs(Math.sin(time * 9)) * (go < 1 ? 0.03 : 0), 1, u > 0.7 ? 'stone' : null)
    if (m > 0) drawSprite(g, 'mouse', mx > X ? mx : X2, FL + 7 - Math.abs(Math.sin(time * 20)) * 5, 36, { flip: true })
    if (u > 0.72) text(g, '?', a.x, a.top - 4 - Math.abs(Math.sin(time * 5)) * 4, 28, '#E01A3C')
  },
  find(g, a, u, time) {
    const k = seg(u, 0.35, 0.6), up = back(k), X = a.x + 66 - 66 * k, Y = FL - 10 - (FL - 10 - a.top + 22) * (k > 0 ? up : 0)
    a.body(0, 1, u > 0.55 ? 'cheer' : null)
    if (u > 0.5) rays(g, X, Y, 32, time)
    if (k > 0) drawSprite(g, a.t, X, Y, 46, { mid: true, rot: Math.sin(time * 6) * 0.15 })
    if (u < 0.4) drawSprite(g, 't_lens', a.x + 40 + Math.sin(u * 22) * 22, FL - 24, 48, { mid: true })
  },
  buy(g, a, u, time) {
    const X = 212
    // монеты летят на прилавок, вещь прыгает в сумку
    line(g, 2.400); g.fillStyle = '#A8692E'; g.fillRect(X - 38, FL - 42, 92, 46); g.strokeRect(X - 38, FL - 42, 92, 46); g.fillStyle = '#F5B820'; g.fillRect(X - 38, FL - 42, 92, 8); g.strokeRect(X - 38, FL - 42, 92, 8)
    a.body(0, 1, u > 0.7 ? 'cheer' : null)
    for (let i = 0; i < 4; i++) { const t = seg(u, 0.05 + i * 0.07, 0.28 + i * 0.07); if (t > 0 && t < 1) { g.fillStyle = '#FFE48A'; line(g, 1.800); g.beginPath(); g.arc(a.x + 24 + (X - a.x - 24) * t, a.my + 24 - Math.sin(t * 3.14) * 44, 8, 0, 7); g.fill(); g.stroke() } }
    const j = ease(seg(u, 0.45, 0.72)), bx = a.x + 46
    if (j < 1) drawSprite(g, a.t, X + 6 + (bx - X - 6) * j, FL - 42 - Math.sin(j * 3.14) * 56 + 36 * j, 50 - j * 10)
    else drawSprite(g, a.t, bx, FL - 18, 40)
    g.fillStyle = '#F7D4DB'; g.beginPath(); g.moveTo(bx - 23, FL - 34); g.lineTo(bx + 23, FL - 34); g.lineTo(bx + 18, FL + 5); g.lineTo(bx - 18, FL + 5); g.closePath(); g.fill(); line(g, 2.200); g.stroke(); text(g, '✓', bx, FL - 8, 17, '#B0102C')
  },
  bring(g, a, u, time) {
    const k = ease(seg(u, 0, 0.55)); a.x = -40 + k * 176
    const step = k < 1 ? Math.abs(Math.sin(time * 9)) * 5 : 0
    a.body(step * 0.004, 1, 'cheer')
    drawSprite(g, a.t, a.x + Math.sin(time * 4) * 4, a.top + 12 - step, 60, { rot: Math.sin(time * 5) * (k < 1 ? 0.14 : 0.03) })
    if (u > 0.6) rays(g, a.x, a.top - 18, 40, time)
  },
  bake(g, a, u, time) {
    const X = 206, k = seg(u, 0.4, 0.6), h = Math.sin(time * 20) * (u < 0.4 ? 2.400 : 0)
    line(g, 2.400); g.fillStyle = '#E9EEF2'; g.fillRect(X - 38 + h, FL - 72, 78, 76); g.strokeRect(X - 38 + h, FL - 72, 78, 76); g.fillStyle = u < 0.42 ? '#F28A1E' : '#3A2A22'; g.fillRect(X - 28 + h, FL - 50, 58, 42); g.strokeRect(X - 28 + h, FL - 50, 58, 42); g.fillStyle = '#E01A3C'; for (const i of [-20, 0, 20]) { g.beginPath(); g.arc(X + i + h, FL - 61, 4, 0, 7); g.fill() }
    if (k > 0) { const s = back(k); drawSprite(g, a.t, X - 30 * s, FL - 12 - 66 * s, 46 + 18 * s, { mid: true }); for (let i = 0; i < 3; i++) { const t = (time * 0.8 + i / 3) % 1; g.globalAlpha = (1 - t) * 0.8; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(X - 48 + i * 18, FL - 108 - t * 26, 6, 0, 3.6); g.stroke() } g.globalAlpha = 1 }
    a.body(0, 1, k > 0 ? 'cheer' : null)
    // поварской колпак
    const y = a.top + (a.who === 'cat' ? 12 : a.who === 'bomb' ? 14 : 8); line(g, 2.200); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(a.x - 11, y - 18, 11, 10, 0, 0, 7); g.ellipse(a.x + 11, y - 18, 11, 10, 0, 0, 7); g.ellipse(a.x, y - 23, 12, 12, 0, 0, 7); g.fill(); g.stroke(); g.fillRect(a.x - 16, y - 14, 32, 14); g.strokeRect(a.x - 16, y - 14, 32, 14)
  },
  leave(g, a, u, time) {
    const k = ease(seg(u, 0.32, 0.95)), x0 = a.x; a.x = x0 + k * 210
    const X = x0 + 44
    a.body(k > 0 ? Math.abs(Math.sin(time * 8)) * 0.05 : 0, 1, k > 0 ? 'hush' : null, k > 0 ? Math.sin(time * 8) * 0.06 : 0)
    drawSprite(g, a.t, X, FL + 5 - (u < 0.25 ? 36 * (1 - ease(seg(u, 0.05, 0.25))) : 0), 48)
    if (u > 0.5) for (let i = 0; i < 3; i++) { const fx = x0 + 74 + i * 30; if (fx < a.x - 12) { g.globalAlpha = 0.5; drawSprite(g, 't_paws', fx, FL + 9, 14, { rot: 1.200 }); g.globalAlpha = 1 } }
  },
  write(g, a, u, time) {
    const X = 206, p = seg(u, 0.1, 0.8)
    a.body(0, 1, u > 0.85 ? 'cheer' : null)
    drawSprite(g, a.t, X, FL + 4, 86)
    g.strokeStyle = '#1B5FB0'; g.lineWidth = 3.400; g.lineCap = 'round'; g.beginPath(); const n = Math.floor(p * 60); let lx = X - 30, ly = FL - 62
    for (let i = 0; i <= n; i++) { const r = Math.floor(i / 20), t = (i % 20) / 20; lx = X - 28 + t * 56; ly = FL - 62 + r * 17 + Math.sin(i * 1.900) * 4; i % 20 === 0 ? g.moveTo(lx, ly) : g.lineTo(lx, ly) } g.stroke()
    // перо ростом с героя
    if (p < 1) { g.save(); g.translate(lx, ly); g.rotate(0.5 + Math.sin(time * 16) * 0.08); g.fillStyle = '#fff'; line(g, 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-18, -44, 4, -92); g.quadraticCurveTo(24, -44, 0, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(3, -80); g.stroke(); g.restore() }
  },
  go(g, a, u, time) {
    const k = ease(seg(u, 0.1, 0.85)), x0 = a.x - 30; a.x = x0 + k * 240
    a.body(Math.abs(Math.sin(time * 9)) * 0.03, 1, null, Math.sin(time * 9) * 0.05)
    drawSprite(g, 't_case', a.x + 30, FL + 2 - Math.abs(Math.sin(time * 9)) * 4, 40)
    g.globalAlpha = 0.5; for (let i = 0; i < 7; i++) { const X = x0 + i * 32; if (X < a.x - 16) drawSprite(g, 't_paws', X, FL + 10, 14, { rot: 1.200 }) } g.globalAlpha = 1
  },
  come(g, a, u, time) {
    const k = ease(seg(u, 0.05, 0.65)); a.x = -40 + k * 190
    a.body(k < 1 ? Math.abs(Math.sin(time * 9)) * 0.03 : 0, 1, k >= 1 ? 'cheer' : null, k < 1 ? Math.sin(time * 9) * 0.05 : 0)
    g.globalAlpha = 0.5; for (let i = 0; i < 6; i++) { const X = 6 + i * 26; if (X < a.x - 20) drawSprite(g, 't_paws', X, FL + 10, 14, { rot: 1.200 }) } g.globalAlpha = 1
  },
  be(g, a, u, time) {
    // «был здесь»: сидит в кресле — и исчезает, остаётся тёплое место
    const gone = seg(u, 0.72, 0.86); drawSprite(g, 't_armchair', a.x, FL + 6, 96)
    if (gone < 1) { g.globalAlpha = 1 - gone; a.y = FL - 12; a.body(Math.abs(Math.sin(time * 5)) * 0.02, 0.82, 'cheer'); g.globalAlpha = 1 }
    if (gone > 0) puffs(g, a.x, FL - 50, 10, seg(u, 0.72, 1), '#FFE9B8')
  },
  sleep(g, a, u, time) {
    drawSprite(g, 't_pillow', a.x, FL + 6, 64, { sx: 1.500 })
    a.body(Math.sin(time * 2.400) * 0.025, 1, 'sleep', 0.2)
    zzz(g, a.x + 26, a.top + 12, time)
    const b = 5 + Math.sin(time * 2.400) * 5; g.fillStyle = 'rgba(169,212,242,.8)'; line(g, 1.500); g.beginPath(); g.arc(a.x + 14 + b, a.my - 3, b + 2, 0, 7); g.fill(); g.stroke()
  },
  left(g, a, u, time) {
    // хозяйка ушла, а вещь скачет следом — и не успевает
    const k = ease(seg(u, 0.05, 0.6)), x0 = a.x; a.x = x0 + 20 + k * 230
    a.body(Math.abs(Math.sin(time * 9)) * 0.03, 1)
    const j = seg(u, 0.25, 0.72), X = x0 - 20 + j * 110
    drawSprite(g, a.t, X, FL + 4 - (j > 0 && j < 1 ? Math.abs(Math.sin(j * 9.400)) * 24 : 0), 64, { rot: j >= 1 ? 0.35 + Math.sin(time * 3) * 0.04 : 0 })
    if (j >= 1) { const t = (time * 0.9) % 1; g.fillStyle = '#5E9BE6'; g.globalAlpha = 1 - t; g.beginPath(); g.arc(X + 22, FL - 40 + t * 34, 4, 0, 7); g.fill(); g.globalAlpha = 1 }
  },
  forget(g, a, u, time) {
    a.body(0, 1, 'stone', Math.sin(time * 3) * 0.06)
    // листки календаря летят мимо
    for (let i = 0; i < 5; i++) { const t = (time * 0.35 + i * 0.2) % 1; drawSprite(g, 't_calq', 300 - t * 330, 40 + i * 26 + Math.sin(time * 3 + i) * 10, 30, { rot: time + i }) }
    text(g, '?', a.x, a.top - 2 - Math.abs(Math.sin(time * 4)) * 5, 30, '#E01A3C')
  },
  have(g, a, u, time) {
    a.body(Math.abs(Math.sin(time * 7)) * 0.04, 1, 'cheer')
    drawSprite(g, 't_cake', a.x + 74, FL + 4, 66)
    const y = a.top + (a.who === 'bomb' ? 14 : 8); g.fillStyle = '#1B5FB0'; line(g, 2.200); g.beginPath(); g.moveTo(a.x - 14, y); g.lineTo(a.x, y - 36); g.lineTo(a.x + 14, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#E01A3C'; g.beginPath(); g.arc(a.x, y - 36, 5, 0, 7); g.fill(); g.stroke()
    const C = ['#E01A3C', '#F5B820', '#1B5FB0', '#3E8E41']; for (let i = 0; i < 18; i++) { g.fillStyle = C[i % 4]; const Y = (time * 70 + i * 37) % 190; g.fillRect((i * 53) % 300, Y, 5, 7) }
  },
  know(g, a, u, time) {
    a.body(0, 1, 'hush')
    const t = 'т-с-с!'; line(g, 2); g.fillStyle = '#fff'; const X = a.x + 66, Y = a.my - 14 - Math.abs(Math.sin(time * 3)) * 3; g.beginPath(); g.ellipse(X, Y, 34, 19, 0, 0, 7); g.fill(); g.stroke(); text(g, t, X, Y + 6, 17)
  },
}
const VOID = ['lose', 'find', 'go', 'come', 'be', 'sleep', 'know']
/** Кадр сценки. o: { who, act, thing, u: 0…1, time, fancy — кот на приёме: полотенце, свеча; solo — без зрителей }. */
export function drawAct(g, o) {
  const { who, act, u, time } = o, h = HS[who], fancy = o.fancy && !VOID.includes(act)
  const a = { who, h, x: act === 'open' || act === 'close' || act === 'write' || act === 'buy' || act === 'bake' || act === 'break' || act === 'hide' ? 98 : 140, y: FL + 4, t: thingOf(o.thing) }
  const base = act === 'open' || act === 'eat' || act === 'drink' ? 'stone' : 'happy'
  Object.defineProperty(a, 'my', { get: () => a.y - h * MOUTH[who] }); Object.defineProperty(a, 'top', { get: () => a.y - h * (who === 'cat' ? 0.74 : who === 'bomb' ? 0.8 : 0.94) })
  a.body = (sq = 0, fat = 1, mood = null, rot = 0) => {
    const one = (w, x, hh) => drawSprite(g, S(w, fancy ? 'fancy' : mood ?? base), x, a.y, hh, { sx: fat * (1 + sq), sy: 1 - sq, rot })
    if (who === 'all') { drawSprite(g, 'g_' + (act === 'know' ? 'hush' : 'cheer'), a.x - 56, a.y, 100, { sy: 1 - sq }); drawSprite(g, act === 'know' ? 'c_look' : 'c_cheer', a.x + 50, a.y, 84, { sy: 1 - sq }) }
    one(who, a.x, h)
  }
  if (fancy) {
    // приём на высшем уровне: свеча и дорожка
    g.fillStyle = 'rgba(245,184,32,.18)'; g.beginPath(); g.arc(52, FL - 62, 46 + Math.sin(time * 8) * 3, 0, 7); g.fill()
    line(g, 2); g.fillStyle = '#fff'; g.fillRect(47, FL - 46, 10, 42); g.strokeRect(47, FL - 46, 10, 42); g.fillStyle = '#F5B820'; g.beginPath(); g.ellipse(52, FL - 7, 17, 5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#F28A1E'; g.beginPath(); g.ellipse(52 + Math.sin(time * 9), FL - 56, 4.500, 10, 0, 0, 7); g.fill(); g.stroke()
  }
  // зрители: кот изумлён, если это не он; за котом с попкорном следит мышь
  if (!o.solo) { if (who !== 'cat' && who !== 'all' && act !== 'go' && act !== 'left' && act !== 'leave' && act !== 'lose') drawSprite(g, 'c_wow', 262, FL + 8, 66, { sy: 1 + Math.sin(time * 6) * 0.02 }); else if (act !== 'lose') drawSprite(g, 'mousepop', 24, FL + 8 - Math.abs(Math.sin(time * 6)) * 3, 36) }
  ACTS[act]?.(g, a, u, time)
}
/** «Хвост отвалился»: огромная буква падает с потолка, кот играет с ней лапой. */
export function drawTail(g, o) {
  const { u, time, letter, who } = o, X = 158, k = seg(u, 0.05, 0.3), b = k < 1 ? k * k : 1 - Math.abs(Math.sin(seg(u, 0.3, 0.6) * 6.28)) * 0.14 * (1 - seg(u, 0.3, 0.6))
  drawSprite(g, S(who, 'stone'), 78, FL + 4, HS[who])
  g.save(); g.translate(X + seg(u, 0.6, 1) * 40, FL - 34 - (1 - b) * 170); g.rotate(Math.sin(time * 5) * 0.12 + seg(u, 0.6, 1) * 1.200); g.font = '800 84px "Noto Sans Georgian", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(letter, 0, 0); g.fillStyle = '#E01A3C'; g.fillText(letter, 0, 0); g.restore()
  if (u > 0.55) drawSprite(g, 'c_cheer', 236, FL + 6 - Math.abs(Math.sin(time * 10)) * 16, 74, { rot: Math.sin(time * 10) * 0.14 })
  else drawSprite(g, 'c_wow', 250, FL + 6, 74)
}
/** «Ты этого не видел»: сыщик в это время храпел в колпаке. */
export function drawSlept(g, o) {
  const { time, u } = o
  drawSprite(g, 't_pillow', 146, FL + 8, 74, { sx: 1.700 })
  drawSprite(g, 'b_sleep', 146, FL + 4, 122, { rot: 0.24, sy: 1 + Math.sin(time * 2.600) * 0.025 }); zzz(g, 176, 66, time)
  // у кота в это время танцы
  const x = 330 - u * 380; drawSprite(g, 'c_cheer', x, FL + 8 - Math.abs(Math.sin(time * 9)) * 12, 66, { rot: Math.sin(time * 9) * 0.15 })
}
/** «Ух ты»: удивился верно; или повесил торт на стену («красиво!»), или откусил от фонарика («вкусно!»). */
export function drawWow(g, o) {
  const { u, time, ic, kind } = o, t = ic.startsWith('c_') ? ic : 't_' + ic
  if (kind === 'frame') {
    const k = ease(seg(u, 0.1, 0.4)), X = 190, Y = FL - 104 * k - 6; drawSprite(g, 'b_think', 96, FL + 4, 124); drawSprite(g, t, X, Y + 26, 58)
    if (k >= 1) { line(g, 3); g.strokeStyle = '#B97A08'; g.lineWidth = 8; g.strokeRect(X - 42, Y - 40, 84, 74); line(g, 1.600); g.strokeRect(X - 47, Y - 45, 94, 84); g.strokeRect(X - 37, Y - 35, 74, 64); drawSprite(g, 'c_look', 256, FL + 8, 62) }
  } else if (kind === 'bite') {
    const lit = u > 0.45; if (lit) { const r = g.createRadialGradient(130, FL - 58, 8, 130, FL - 58, 88); r.addColorStop(0, 'rgba(255,210,90,.95)'); r.addColorStop(1, 'rgba(255,210,90,0)'); g.fillStyle = r; g.beginPath(); g.arc(130, FL - 58, 90, 0, 7); g.fill() }
    drawSprite(g, lit ? 'b_think' : 'b_happy', 130, FL + 4, 124, { sx: lit ? 1.120 : 1 }); if (!lit) drawSprite(g, t, 130, FL - 44, 54, { mid: true }); else { cheeks(g, 'bomb', 130, FL + 4 - 124 * 0.555, 1); rays(g, 130, FL - 58, 62, time) }
    drawSprite(g, 'c_wow', 250, FL + 8, 66)
  } else if (kind === 'bored') {
    drawSprite(g, 'b_sleep', 100, FL + 4, 120, { rot: 0.12 }); zzz(g, 128, 70, time); drawSprite(g, t, 200, FL + 4, 66)
  } else {
    const j = Math.abs(Math.sin(time * 7)) * 14; rays(g, 196, FL - 38, 48, time); drawSprite(g, t, 196, FL + 4, ic.startsWith('c_') ? 96 : 74, { sy: 1 + Math.sin(time * 7) * 0.03 })
    drawSprite(g, 'b_detwow', 94, FL + 4 - j, 128)
  }
}
