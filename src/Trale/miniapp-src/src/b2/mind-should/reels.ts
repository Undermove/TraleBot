// @ts-nocheck
// Катушки «Машины времени»: каждый вчерашний день — функция от t (0 — утро, 1 — беда), поэтому его можно крутить
// пальцем туда и обратно, и дождь честно улетает в тучу. good — как стало, когда фразу сказали верно, bad — смешная
// неверная версия дня; обе — функции от u 0…1. Сцена — 300×190, земля y = 172.
import { drawSprite } from './sprites'
import type { DayId, Hero } from './cues'

const INK = '#2A1F18', TAU = Math.PI * 2
export const VW = 300, VH = 190
const GY = 174
export const ph = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
const mix = (a, b, k) => a + (b - a) * k

/* ═════════ фоны (рисуются один раз в слой) ═════════ */
const ln = (g, w = 2) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round' }
const rect = (g, x, y, w, h, c, lw = 2) => { g.fillStyle = c; g.fillRect(x, y, w, h); if (lw) { ln(g, lw); g.strokeRect(x, y, w, h) } }
const grad = (g, x, y, w, h, a, b) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, w, h) }
const SKY = { day: ['#7DC0F5', '#E9F7FF'], rain: ['#7F93A8', '#C9D3DC'], snow: ['#B4C7DA', '#F2F7FB'], evening: ['#E9825A', '#FFDFB5'], night: ['#1C2550', '#47508A'] }
function hills(g, x, w, sky) {
  g.save(); g.beginPath(); g.rect(x, 0, w, VH); g.clip()
  grad(g, x, 0, w, 150, ...SKY[sky])
  g.fillStyle = sky === 'snow' ? '#DDE8F0' : sky === 'night' ? '#2C3A5E' : '#8FBF8A'
  g.beginPath(); g.moveTo(x - 10, 150); g.quadraticCurveTo(x + w * 0.25, 92, x + w * 0.55, 140); g.quadraticCurveTo(x + w * 0.8, 104, x + w + 20, 138); g.lineTo(x + w + 20, 160); g.lineTo(x - 10, 160); g.fill()
  for (const [f, hh, c] of [[0.3, 30, '#FFF3DC'], [0.52, 38, '#F6D7A8'], [0.76, 27, '#CFE7F6']]) {
    const hx = x + w * f; rect(g, hx, 148 - hh, 24, hh, c, 1.4)
    g.fillStyle = '#C4472C'; g.beginPath(); g.moveTo(hx - 4, 148 - hh); g.lineTo(hx + 12, 134 - hh); g.lineTo(hx + 28, 148 - hh); g.closePath(); g.fill(); ln(g, 1.4); g.stroke()
    g.fillStyle = sky === 'night' || sky === 'evening' ? '#FFD45A' : '#9CCBEF'; g.fillRect(hx + 5, 154 - hh, 6, 7); g.fillRect(hx + 14, 154 - hh, 6, 7)
  }
  grad(g, x, 148, w, VH - 148, sky === 'snow' ? '#FFFFFF' : '#C9C0AE', sky === 'snow' ? '#D5E2EC' : '#A89E8C'); ln(g, 1.6); g.beginPath(); g.moveTo(x, 148); g.lineTo(x + w, 148); g.stroke()
  g.restore()
}
function wall(g, x, w, c = '#FBE3BC') {
  rect(g, x, -4, w, 154, c, 0)
  g.fillStyle = 'rgba(168,105,46,.10)'; for (let i = x + 8; i < x + w; i += 18) g.fillRect(i, 0, 7, 150)
  grad(g, x, 150, w, VH - 150, '#D69A58', '#A8692E'); g.strokeStyle = 'rgba(60,30,10,.25)'; g.lineWidth = 1; for (const y of [160, 173]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke() }
  rect(g, x, 145, w, 6, '#FFF6E4', 1.4)
}
function frameWin(g, x, y, w, h, sky = 'day') {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); grad(g, x, y, w, h, ...SKY[sky]); g.fillStyle = '#8FBF8A'; g.beginPath(); g.ellipse(x + w * 0.4, y + h + 6, w * 0.6, h * 0.35, 0, 0, TAU); g.fill(); g.restore()
  ln(g, 5); g.strokeStyle = '#8A5424'; g.strokeRect(x, y, w, h); ln(g, 1.4); g.strokeRect(x - 3, y - 3, w + 6, h + 6)
}
const table = (g, x, w, y = 134) => { rect(g, x, y, w, 7, '#A8692E'); rect(g, x + 6, y + 7, 6, GY - y - 6, '#8A5424', 1.6); rect(g, x + w - 12, y + 7, 6, GY - y - 6, '#8A5424', 1.6) }
const half = (sky, room) => (g) => {
  hills(g, 150, 150, sky); wall(g, 0, 152, sky === 'night' ? '#8C86B0' : '#FBE3BC'); room?.(g)
  rect(g, 149, -4, 9, 60, '#8A5424', 1.8); rect(g, 145, 52, 17, 6, '#A8692E', 1.8)
}
const BG: Record<string, (g) => void> = {
  half_rain: half('rain', (g) => { rect(g, 108, 68, 34, 5, '#8A5424', 1.6); frameWin(g, 22, 34, 44, 44, 'rain') }),
  half_wake: half('day', (g) => { rect(g, 100, 104, 34, 6, '#A8692E', 1.6); rect(g, 104, 110, 26, GY - 111, '#C98B4A', 1.6); frameWin(g, 46, 22, 44, 44) }),
  half_snow: half('snow', (g) => { frameWin(g, 22, 30, 44, 44, 'snow') }),
  half_eve: half('evening', (g) => { table(g, 52, 62, 126); frameWin(g, 16, 30, 40, 44, 'evening') }),
  half_door: half('rain', (g) => { frameWin(g, 22, 30, 44, 44, 'rain'); g.fillStyle = '#C4472C'; ln(g, 1.6); g.beginPath(); g.ellipse(74, 176, 46, 7, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#F5B820'; g.beginPath(); g.ellipse(74, 176, 37, 4.5, 0, 0, TAU); g.stroke() }),
  kitchen: (g) => {
    wall(g, 0, 300, '#FFEFD2'); frameWin(g, 20, 26, 50, 50)
    rect(g, 186, 92, 68, 82, '#E9EEF2'); rect(g, 194, 116, 52, 40, '#3A2A22', 2.2); for (const x of [200, 214, 228, 240]) { g.fillStyle = '#E01A3C'; g.beginPath(); g.arc(x, 104, 3.4, 0, TAU); g.fill() }
    rect(g, 104, 26, 60, 5, '#8A5424', 1.6); for (const [x, c] of [[110, '#E01A3C'], [126, '#1B5FB0'], [142, '#3E8E41']]) rect(g, x, 12, 11, 14, c, 1.4)
  },
  dining: (g) => { wall(g, 0, 300, '#FFEFD2'); frameWin(g, 24, 22, 52, 52); g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(206, 0); g.lineTo(190, 26); g.lineTo(232, 26); g.lineTo(216, 0); g.fill(); ln(g, 1.6); g.stroke() },
  room: (g) => { wall(g, 0, 300); rect(g, 24, 34, 40, 34, '#FFFDF6'); g.fillStyle = '#8FBF8A'; g.beginPath(); g.moveTo(28, 64); g.lineTo(42, 44); g.lineTo(60, 64); g.fill() },
  night: (g) => { wall(g, 0, 300, '#8C86B0'); frameWin(g, 130, 20, 48, 46, 'night') },
  two: (g) => { wall(g, 0, 148, '#CFE7F6'); wall(g, 152, 148, '#F9DDE4'); table(g, 34, 52, 126); rect(g, 146, -4, 8, VH + 8, '#8A5424', 1.8); frameWin(g, 246, 24, 38, 40) },
  station: (g) => { hills(g, 0, 300, 'day'); rect(g, 16, 66, 62, 86, '#F6D7A8'); rect(g, 26, 82, 42, 30, '#2C2F55', 1.8); rect(g, 10, 56, 74, 12, '#E01A3C'); rect(g, 22, 112, 50, 6, '#A8692E', 1.6); g.fillStyle = '#6E6458'; g.fillRect(0, 160, 300, 30); ln(g, 3); g.strokeStyle = '#DCE3EA'; g.beginPath(); g.moveTo(92, 163); g.lineTo(300, 163); g.stroke(); rect(g, -4, 168, 308, 26, '#CDBFA6', 1.8); g.strokeStyle = '#F5B820'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 173); g.lineTo(300, 173); g.stroke() },
}

/* ═════════ помощники кадра ═════════ */
export interface D { g: any; time: number; hero: Hero; shake: number; hideItem?: boolean }
const PRE = { bomb: 'b_', nino: 'n_', cat: 'c_' }
const HH = { bomb: 78, nino: 84, cat: 58 }
const S = (d, n, x, y, h, o = {}) => drawSprite(d.g, n, x, y, h, o)
/** Герой дня; hop — подпрыгивает. */
function H(d, mood, x, y = GY, o = {}) { const hop = o.hop ? -Math.abs(Math.sin(d.time * 7)) * 9 : 0; S(d, PRE[d.hero] + mood, x, y + hop, (o.h ?? HH[d.hero]), o) }
/** Вещь, из-за которой всё пошло не так: дрожит рядом с нужным кадром. */
function item(d, n, x, y, h, o = {}) { if (d.hideItem) return; const k = d.shake; S(d, 't_' + n, x + (k ? Math.sin(d.time * 38) * 2.2 * k : 0), y, h * (1 + 0.12 * k), { ...o, mid: true, rot: (o.rot ?? 0) + (k ? Math.sin(d.time * 31) * 0.09 * k : 0) }) }
function cloud(d, x, y, k = 1, c = '#8A97A8') { const g = d.g; g.fillStyle = c; ln(g, 2); g.beginPath(); g.arc(x - 26 * k, y + 4 * k, 13 * k, 1.6, 4.4); g.arc(x - 6 * k, y - 9 * k, 17 * k, 3.4, 5.7); g.arc(x + 20 * k, y - 2 * k, 15 * k, 4.4, 1.5); g.closePath(); g.fill(); g.stroke() }
// капли: место каждой — чистая функция от phase, поэтому при перемотке они летят вверх
function rain(d, x0, x1, y0, y1, phase, a = 1, n = 22, snow = false) {
  if (a <= 0) return
  const g = d.g; g.globalAlpha = a; g.strokeStyle = snow ? '#fff' : '#3F86D0'; g.fillStyle = '#fff'; g.lineWidth = snow ? 4 : 2.4; g.lineCap = 'round'; g.beginPath()
  for (let i = 0; i < n; i++) { const f = (((phase * (0.8 + (i % 4) * 0.14) + i * 0.37) % 1) + 1) % 1, x = x0 + ((i * 47.3) % (x1 - x0)) + (snow ? Math.sin(f * 7 + i) * 6 : -f * 6), y = mix(y0, y1, f); g.moveTo(x, y); g.lineTo(snow ? x + 0.1 : x - 1.5, y + (snow ? 0 : 8)) }
  g.stroke(); g.globalAlpha = 1
}
function puff(d, x, y, k, c = '#6A5F5A', up = 46) { const g = d.g; for (let i = 0; i < 6; i++) { const f = ((d.time * 0.45 + i / 6) % 1); g.globalAlpha = (1 - f) * 0.6 * k; g.fillStyle = c; g.beginPath(); g.arc(x + Math.sin(f * 5 + i) * 7, y - f * up * k, 4 + f * 11 * k, 0, TAU); g.fill() } g.globalAlpha = 1 }
function zzz(d, x, y) { const g = d.g; ln(g, 2.4); g.strokeStyle = '#1B5FB0'; for (let i = 0; i < 3; i++) { const f = ((d.time * 0.4 + i / 3) % 1), s = 4 + f * 6, X = x + f * 16, Y = y - f * 28; g.globalAlpha = 1 - f; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + s, Y); g.lineTo(X, Y + s); g.lineTo(X + s, Y + s); g.stroke() } g.globalAlpha = 1 }
function notes(d, x, y, n = 4) { const g = d.g; for (let i = 0; i < n; i++) { const f = ((d.time * 0.5 + i / n) % 1), X = x + Math.sin(f * 6 + i * 2) * 12 + (i - n / 2) * 9, Y = y - f * 40; g.globalAlpha = 1 - f; g.fillStyle = ['#E01A3C', '#1B5FB0', '#3E8E41', '#A8780A'][i % 4]; g.beginPath(); g.ellipse(X, Y, 4, 3, -0.4, 0, TAU); g.fill(); g.fillRect(X + 2.6, Y - 13, 1.8, 13); g.fillRect(X + 2.6, Y - 13, 7, 3) } g.globalAlpha = 1 }
function stars(d, x, y, u) { const g = d.g; g.fillStyle = '#F5B820'; ln(g, 1.2); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = 16 + u * 42; g.globalAlpha = Math.max(0, 1 - u); const X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.8; g.beginPath(); for (let j = 0; j < 10; j++) { const q = (j / 10) * TAU - 1.57, R = j % 2 ? 2.4 : 5.6; g.lineTo(X + Math.cos(q) * R, Y + Math.sin(q) * R) } g.closePath(); g.fill(); g.stroke() } g.globalAlpha = 1 }
function bed(d, x, sleeper = true, mood = 'sleep') {
  const g = d.g
  rect(g, x - 40, 128, 8, 46, '#8A5424'); rect(g, x - 36, 148, 82, 18, '#FFFDF6'); rect(g, x + 42, 142, 7, 32, '#8A5424')
  g.fillStyle = '#fff'; ln(g, 2); g.beginPath(); g.ellipse(x - 20, 146, 15, 7, 0, 0, TAU); g.fill(); g.stroke()
  if (sleeper) { g.save(); g.beginPath(); g.rect(x - 70, 60, 74, 95); g.clip(); H(d, mood, x + 6, 178, { rot: -1.45, h: HH[d.hero] * 0.86 }); g.restore() }
  g.fillStyle = '#1B5FB0'; const b = sleeper ? Math.sin(d.time * 2.4) * 2 : -6; g.beginPath(); g.moveTo(x - 4, 164); g.quadraticCurveTo(x + 2, 132 - b, x + 24, 138 - b / 2); g.quadraticCurveTo(x + 44, 142, x + 46, 166); g.closePath(); g.fill(); ln(g, 2); g.stroke()
  if (sleeper && mood === 'sleep') zzz(d, x - 12, 114)
}
function bus(d, x, who = null) { S(d, 't_bus', x, GY + 6, 88, { sx: 1.25 }); if (who) { const g = d.g; g.save(); g.beginPath(); g.rect(x - 20, 95, 46, 32); g.clip(); H(d, who, x + 4, 158, { h: 66 }); g.restore() } }
function door(d, x, open) { const g = d.g, w = mix(5, 36, open); g.fillStyle = '#C98B4A'; ln(g, 2); g.beginPath(); g.moveTo(x, 58); g.lineTo(x + w, 58 + open * 7); g.lineTo(x + w, GY + open * 6); g.lineTo(x, GY); g.closePath(); g.fill(); g.stroke(); if (open > 0.4) { g.fillStyle = '#F5B820'; g.beginPath(); g.arc(x + w - 7, 122, 3, 0, TAU); g.fill() } }
function ice(d, x, k) { const g = d.g; if (k <= 0) return; g.globalAlpha = 0.62 * k; g.fillStyle = '#A9D4F2'; const h = 92 * k; g.beginPath(); g.moveTo(x - 32, GY + 3); g.lineTo(x - 34, GY - h * 0.8); g.lineTo(x - 14, GY - h); g.lineTo(x + 20, GY - h * 0.94); g.lineTo(x + 34, GY - h * 0.7); g.lineTo(x + 32, GY + 3); g.closePath(); g.fill(); g.globalAlpha = k; ln(g, 2); g.strokeStyle = '#5E9BCB'; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 23, GY - h * 0.68); g.lineTo(x - 23, GY - h * 0.3); g.stroke(); g.globalAlpha = 1 }
function train(d, x, who = null) {
  const g = d.g
  rect(g, x - 76, 82, 160, 74, '#3E8E41', 2.4); rect(g, x - 82, 74, 172, 10, '#22602A', 2); rect(g, x - 76, 130, 160, 6, '#F5B820', 0)
  for (const wx of [-62, -18, 26]) { rect(g, x + wx, 92, 34, 30, '#CDE9FA', 2) }
  if (who) { g.save(); g.beginPath(); g.rect(x - 17, 93, 32, 28); g.clip(); H(d, who, x - 1, 152, { h: 64 }); g.restore() }
  for (const wx of [-52, -22, 30, 60]) { g.fillStyle = '#3A342F'; ln(g, 2); g.beginPath(); g.arc(x + wx, 158, 9, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#DCE3EA'; g.beginPath(); g.arc(x + wx + Math.cos(x * 0.1) * 4, 158 + Math.sin(x * 0.1) * 4, 2.6, 0, TAU); g.fill() }
}
function clock(d, x, y, turn, r = 15) { const g = d.g; g.fillStyle = '#FFFDF6'; ln(g, 2.4); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); ln(g, 2.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(turn * TAU) * r * 0.72, y - Math.cos(turn * TAU) * r * 0.72); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(turn * TAU / 12) * r * 0.45, y - Math.cos(turn * TAU / 12) * r * 0.45); g.stroke() }
function crescent(d, x, y, r, a) { const g = d.g; g.globalAlpha = a; g.fillStyle = '#FFE48A'; ln(g, 1.4); g.beginPath(); g.arc(x, y, r, 0.6, 4.6); g.quadraticCurveTo(x - r * 0.1, y + r * 0.2, x + r * 0.83, y + r * 0.56); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = 1 }
const tableFg = (d, x, w, y) => table(d.g, x, w, y)

/* ═════════ дни ═════════ */
export interface Day { bg: string; hit: number; at: [number, number]; thing: string; day(d: D, t: number): void; good(d: D, u: number): void; bad(d: D, u: number): void }
const foods = (n: string, hero = 0): Pick<Day, 'day' | 'good' | 'bad'> => ({
  day(d, t) {
    const eaten = ph(t, 0.12, 0.92) * 5, left = 5 - Math.floor(eaten + 0.02), fat = 1 + eaten * 0.17
    // еда летит из стопки в рот — и обратно, если крутить назад
    tableFg(d, 172, 104, 134)
    for (let i = 0; i < left; i++) if (!(i === left - 1 && d.shake > 0)) S(d, 't_' + n, 224, 136 - i * 15, 34)
    if (left > 0 && t > 0.1 && t < 0.92) { const f = eaten % 1; if (d.shake > 0) item(d, n, 176, 104, 40); else S(d, 't_' + n, mix(210, 122, f), 112 - Math.sin(f * 3.1) * 26, 30 * (1 - f * 0.5), { mid: true, rot: f * 3 }) }
    H(d, t > 0.86 ? 'sad' : eaten % 1 > 0.7 ? 'cheer' : 'happy', 100, GY, { sx: fat, sy: 1 - (fat - 1) * 0.08 })
    if (t > 0.9) puff(d, 100, 90, 0.4, '#8FBF8A', 24)
    if (d.hero !== 'cat') S(d, 'c_happy', 34, GY, 48)
    if (d.hero === 'cat') S(d, t > 0.8 ? 'b_sad' : 'b_happy', 34, GY, 70)
  },
  good(d, u) {
    tableFg(d, 172, 104, 134)
    for (let i = 0; i < 4; i++) S(d, 't_' + n, 200 + (i % 2) * 48, 136 - (i > 1 ? 15 : 0), 34)
    H(d, 'cheer', 106, GY, { hop: true }); S(d, 'n_cheer', 150, GY, 82); S(d, d.hero === 'cat' ? 'b_cheer' : 'c_cheer', 46, GY - Math.abs(Math.sin(d.time * 7 + 1)) * 8, d.hero === 'cat' ? 74 : 52)
    notes(d, 110, 86); if (u < 0.4) stars(d, 106, 130, u / 0.4)
  },
  // круглый, как мяч: катится домой, а друзья отпрыгивают
  bad(d, u) {
    tableFg(d, 172, 104, 134); const x = mix(60, 330, u)
    S(d, d.hero === 'cat' ? 'b_think' : 'c_happy', 226, GY - Math.max(0, Math.sin(ph(u, 0.35, 0.9) * 3.14)) * 74, d.hero === 'cat' ? 72 : 52)
    d.g.fillStyle = 'rgba(42,31,24,.18)'; d.g.beginPath(); d.g.ellipse(x, GY + 2, 34, 5, 0, 0, TAU); d.g.fill()
    H(d, 'sad', x, GY - Math.abs(Math.sin(u * 16)) * 8, { sx: 1.85, sy: 0.95, rot: u * 12 })
  },
})
export const DAYS: Record<DayId, Day> = {
  umb: {
    bg: 'half_rain', hit: 0.2, at: [125, 90], thing: 'umbrella',
    day(d, t) {
      const x = mix(mix(40, 98, ph(t, 0, 0.16)), 226, ph(t, 0.26, 0.58)), wet = ph(t, 0.62, 0.95), cx = mix(345, 234, ph(t, 0.3, 0.6))
      item(d, 'umbrella', 125, 92, 42)
      if (wet > 0) { d.g.globalAlpha = wet; d.g.fillStyle = '#7FB8E6'; d.g.beginPath(); d.g.ellipse(228, GY + 3, 44 * wet, 6, 0, 0, TAU); d.g.fill(); d.g.globalAlpha = 1 }
      S(d, wet > 0.3 ? 'c_cheer' : 'c_happy', 280, GY, 46); d.g.fillStyle = '#E01A3C'; ln(d.g, 2); d.g.beginPath(); d.g.moveTo(252, 122); d.g.lineTo(300, 114); d.g.lineTo(300, 124); d.g.lineTo(256, 132); d.g.closePath(); d.g.fill(); d.g.stroke()
      H(d, wet > 0.25 ? 'sad' : t > 0.5 ? 'think' : 'happy', x, GY, { sy: 1 - wet * 0.06, sx: 1 - wet * 0.05 })
      rain(d, 178, 262, 40, GY, t * 9 + d.time * 0.9 * (t > 0.9 ? 1 : 0), ph(t, 0.56, 0.68))
      cloud(d, cx, 30, 1.15, wet > 0.2 ? '#6C7888' : '#8A97A8')
    },
    good(d, u) {
      const cx = mix(228, 272, ph(u, 0.35, 0.6))
      S(d, u > 0.5 ? 'c_wet' : 'c_cheer', 280, GY, 46)
      H(d, 'cheer', 206, GY, { hop: u > 0.5 }); S(d, 't_umbopen', 206, 112, 66)
      rain(d, 172, 300, 44, u > 0.5 ? GY : 96, d.time * 1.4, 1, 26); cloud(d, cx, 28, 1.3, '#6C7888')
      if (u > 0.5) notes(d, 206, 60, 3)
    },
    bad(d, u) {
      const melt = ph(u, 0.35, 1); S(d, 'c_cheer', 276, GY - Math.abs(Math.sin(d.time * 8)) * 6, 46)
      H(d, 'think', 206); S(d, 't_cake', 206, 118, 48, { sy: 1 - melt * 0.55, sx: 1 + melt * 0.35 }); d.g.fillStyle = '#FFF3F5'; ln(d.g, 1.6)
      for (const x of [184, 200, 224]) { d.g.beginPath(); d.g.ellipse(x, 116 + melt * 18, 4, 5 + melt * 12, 0, 0, TAU); d.g.fill(); d.g.stroke() }
      rain(d, 172, 300, 44, GY, d.time * 1.5); cloud(d, 224, 28, 1.3, '#6C7888')
    },
  },
  wake: {
    bg: 'half_wake', hit: 0.24, at: [116, 86], thing: 'alarm',
    day(d, t) {
      const up = t > 0.68, x = mix(60, 218, ph(t, 0.7, 0.94)), bx = t < 0.5 ? mix(360, 232, ph(t, 0.1, 0.34)) : mix(232, 380, ph(t, 0.52, 0.76))
      bus(d, bx); if (t > 0.5 && t < 0.8) puff(d, bx - 62, GY, 0.8, '#8E9AA8', 20)
      bed(d, 58, !up); item(d, 'alarm', 116, 86, 38)
      if (t > 0.16 && t < 0.42 && !d.shake) { ln(d.g, 2.4); d.g.strokeStyle = '#E01A3C'; for (const s of [-1, 1]) { d.g.beginPath(); d.g.arc(116, 82, 26 + Math.sin(d.time * 20) * 2, s > 0 ? -0.6 : 2.5, s > 0 ? 0.6 : 3.7); d.g.stroke() } }
      if (up) H(d, 'sad', x, GY - Math.abs(Math.sin(t * 60)) * (t < 0.94 ? 8 : 0))
    },
    good(d, u) {
      bed(d, 58, false); S(d, 't_alarm', 116, 104, 36)
      if (u < 0.42) { bus(d, 236); H(d, 'cheer', mix(70, 214, ph(u, 0.02, 0.38)), GY, { hop: true }) }
      else { const x = mix(236, 252, ph(u, 0.6, 1)); bus(d, x, 'cheer'); notes(d, x, 86, 3); S(d, 'c_happy', 182, GY - Math.abs(Math.sin(d.time * 9)) * 8, 44) }
    },
    // бежит за автобусом в пижаме, а автобус всё ездит кругами
    bad(d, u) { bed(d, 58, false); const q = (u * 2) % 1; bus(d, mix(200, 420, q)); puff(d, mix(140, 350, q), GY, 0.8, '#8E9AA8', 16); S(d, 'b_pj', mix(90, 250, ph(q, 0.05, 1)), GY - Math.abs(Math.sin(u * 40)) * 10, 78, { rot: 0.12 }); S(d, 'c_cheer', 128, GY, 42) },
  },
  burnt: {
    bg: 'kitchen', hit: 0.3, at: [142, 82], thing: 'bubble',
    day(d, t) {
      const b = ph(t, 0.35, 0.85), g = d.g
      g.save(); g.beginPath(); g.rect(195, 117, 50, 38); g.clip(); g.fillStyle = `rgba(245,138,30,${0.35 + Math.sin(d.time * 5) * 0.06})`; g.fillRect(195, 117, 50, 38); S(d, 't_cake', 220, 155, 34, { a: 1 - b }); S(d, 't_burnt', 220, 155, 38, { a: b }); g.restore()
      if (t < 0.55) S(d, 'n_happy', mix(-24, 330, ph(t, 0.08, 0.55)), GY, 84)
      if (b > 0.15) puff(d, 220, 94, b * 1.3, '#4A403B', 60)
      if (t > 0.86) S(d, 'n_wow', 278, GY, 84)
      H(d, t > 0.86 ? 'sad' : t > 0.6 ? 'think' : 'happy', 104); if (d.hero === 'cat') S(d, t > 0.86 ? 'b_sad' : 'b_happy', 46, GY, 74); else S(d, 'c_happy', 40, GY, 46)
      if (t > 0.1 && t < 0.52) { item(d, 'bubble', 142, 82, d.shake ? 40 : 18); }
      if (t > 0.7 && t < 0.86) S(d, 't_bubble', 142, 94, 20 * ph(t, 0.7, 0.8), { a: 0.6 })
    },
    good(d, u) {
      H(d, 'cheer', 100, GY, { hop: u > 0.5 }); S(d, 't_bubble', 140, 92, 34, { a: 1 - ph(u, 0.35, 0.5) }); if (d.hero === 'cat') S(d, 'b_cheer', 46, GY, 74); else S(d, u > 0.5 ? 'c_bib' : 'c_happy', 40, GY, 50)
      const k = ph(u, 0.3, 0.6); S(d, u > 0.3 ? 'n_cheer' : 'n_happy', mix(270, 206, ph(u, 0, 0.3)), GY, 84); S(d, 't_cake', mix(220, 154, k), mix(155, 140 + 18, k) - Math.sin(k * 3.14) * 60, mix(34, 58, k)); if (u > 0.6) { stars(d, 154, 130, (u - 0.6) / 0.4); notes(d, 154, 80) }
    },
    bad(d, u) {
      puff(d, 220, 94, 1.2, '#4A403B', 60); H(d, 'think', 116); const x = mix(20, 66, ph(u, 0, 0.4)); S(d, d.hero === 'cat' ? 'b_cheer' : 'c_bib', x, GY, d.hero === 'cat' ? 74 : 62)
      const b = Math.sin(d.time * 8) * 3; S(d, 't_coal', x + 30, 142 + b, 30, { mid: true }); d.g.fillStyle = '#fff'; ln(d.g, 2); d.g.beginPath(); d.g.ellipse(x + 30, 157 + b, 22, 5, 0, 0, TAU); d.g.fill(); d.g.stroke(); ln(d.g, 3); d.g.beginPath(); d.g.moveTo(x + 44, 110 + b); d.g.lineTo(x + 34, 134 + b); d.g.stroke(); S(d, 'n_wow', 270, GY, 84)
    },
  },
  win: {
    bg: 'room', hit: 0.3, at: [150, 74], thing: 'window',
    day(d, t) {
      const g = d.g, open = ph(t, 0.4, 0.5), f = ph(t, 0.52, 0.86)
      windowBig(d, open, t); if (d.shake) item(d, 'window', 150, 74, 76)
      rect(g, 222, 40, 3, 96, '#8A5424', 1.4); rect(g, 208, 136, 32, 5, '#8A5424', 1.6)
      if (t < 0.52) S(d, 'parrot', 224, 80 + Math.sin(d.time * 4) * 1.5, 40); else if (f < 1) S(d, Math.sin(t * 90) > 0 ? 'parrot_fly' : 'parrot', mix(224, 152, f), mix(80, 62, f) - Math.sin(f * 3.1) * 26, mix(42, 12, f), { flip: true })
      H(d, t > 0.86 ? 'sad' : t > 0.55 ? 'think' : 'happy', 84); S(d, t > 0.7 ? 'c_cheer' : 'c_happy', 262, GY, 50)
    },
    good(d, u) { windowBig(d, 0, 0); rect(d.g, 222, 40, 3, 96, '#8A5424', 1.4); rect(d.g, 208, 136, 32, 5, '#8A5424', 1.6); S(d, Math.sin(d.time * 14) > 0.3 ? 'parrot_fly' : 'parrot', 224, 80 - Math.abs(Math.sin(d.time * 7)) * 7, 46); notes(d, 220, 50, 5); H(d, 'cheer', 92, GY, { hop: true }); S(d, 'c_cheer', 268, GY - Math.abs(Math.sin(d.time * 7 + 1)) * 7, 50); if (u < 0.3) stars(d, 150, 74, u / 0.3) },
    bad(d, u) { windowBig(d, 1, 0.8); H(d, 'think', 60); tableFg(d, 160, 110, 134); const k = ph(u, 0, 0.35); S(d, u < 0.35 ? 'pigeon_fly' : 'pigeon', mix(150, 204, k), mix(74, 136, k) - Math.sin(k * 3) * 20, mix(24, 54, k), { rot: u > 0.4 ? Math.max(0, Math.sin(d.time * 9)) * 0.35 : 0 }); S(d, 't_khach', 246, 138, 28 * (1 - ph(u, 0.45, 1) * 0.7)); S(d, 'pigeon', 176, 136, 40 * ph(u, 0.45, 0.6), { flip: true }); S(d, 'c_happy', 286, GY, 46) },
  },
  coat: {
    bg: 'half_snow', hit: 0.2, at: [112, 128], thing: 'jacket',
    day(d, t) { const x = mix(46, 226, ph(t, 0.24, 0.6)), k = ph(t, 0.66, 0.95); chair(d, 112); item(d, 'jacket', 112, 126, 44); S(d, k > 0.4 ? 'c_cheer' : 'c_happy', 20, GY, 42); H(d, k > 0 ? 'sad' : 'happy', x + (k > 0 && k < 1 ? Math.sin(d.time * 40) * 2 : 0)); rain(d, 160, 300, 6, GY, t * 4 + d.time * 0.25, 1, 24, true); ice(d, x, k) },
    good(d, u) { chair(d, 112); S(d, 'snowman', 268, GY, 88 * ph(u, 0, 0.35)); S(d, d.hero === 'bomb' ? 'b_coat' : PRE[d.hero] + 'cheer', 214, GY - Math.abs(Math.sin(d.time * 7)) * 9, 80); S(d, 'c_sad', 174, GY, 44); if (u > 0.45) { d.g.save(); d.g.translate(174, GY); d.g.scale(0.6, 0.6); d.g.translate(-174, -GY); ice(d, 174, ph(u, 0.45, 0.7)); d.g.restore() } rain(d, 160, 300, 6, GY, d.time * 0.4, 1, 24, true) },
    bad(d, u) { chair(d, 112); S(d, 'b_cloth', 214, GY + Math.sin(d.time * 30) * 1.2, 82, { rot: Math.sin(d.time * 4) * 0.06 }); S(d, 't_tea', 236 + Math.sin(u * 9) * 3, mix(96, 176, ph(u, 0.2, 0.55)), 24, { rot: u * 7 }); S(d, 'c_cheer', 30, GY - Math.abs(Math.sin(d.time * 8)) * 8, 46); rain(d, 160, 300, 6, GY, d.time * 0.5, 1, 24, true) },
  },
  key: {
    bg: 'half_eve', hit: 0.2, at: [84, 112], thing: 'key',
    day(d, t) { const x = mix(40, 218, ph(t, 0.24, 0.54)), op = ph(t, 0.18, 0.3) * (1 - ph(t, 0.56, 0.64)); item(d, 'key', 84, 114, 34); S(d, 'c_sleep', 28, GY, 40); if (t < 0.56) door(d, 154, op); H(d, t > 0.66 ? 'sad' : 'happy', x - ph(t, 0.7, 0.8) * 22); if (t >= 0.56) door(d, 154, op); if (t > 0.58 && t < 0.7) stars(d, 160, 110, ph(t, 0.58, 0.7)); if (t > 0.8) { crescent(d, 262, 52 - ph(t, 0.8, 1) * 14, 11, ph(t, 0.8, 0.9)) } },
    good(d, u) { const x = mix(220, 100, ph(u, 0.35, 0.75)), op = ph(u, 0.2, 0.4); S(d, 'c_cheer', 28, GY, 42); door(d, 154, op); H(d, 'cheer', x, GY, { hop: true }); if (u < 0.36) S(d, 't_key', x - 32, 124 + Math.sin(d.time * 12) * 3, 30, { mid: true, rot: Math.sin(d.time * 12) * 0.4 }); if (u > 0.3 && u < 0.6) stars(d, 160, 112, (u - 0.3) / 0.3); if (u > 0.7) { S(d, 't_tea', 84, 128, 30); notes(d, 90, 84, 3) } },
    bad(d, u) { door(d, 154, 0); const p = Math.abs(Math.sin(d.time * 10)); H(d, 'think', 214); S(d, 't_fish', 184 - p * 14, 126, 34, { mid: true }); S(d, 'c_cheer', mix(320, 262, ph(u, 0, 0.35)), GY - p * 5, 48); if (p > 0.85) { ln(d.g, 2); d.g.strokeStyle = '#E01A3C'; d.g.beginPath(); d.g.moveTo(166, 104); d.g.lineTo(172, 96); d.g.moveTo(166, 146); d.g.lineTo(172, 154); d.g.stroke() } if (u > 0.6) S(d, 'c_happy', 288, GY, 40) },
  },
  tick: {
    bg: 'station', hit: 0.22, at: [48, 97], thing: 'ticket',
    day(d, t) { const tx = mix(212, 420, ph(t, 0.74, 0.98)); train(d, tx); item(d, 'ticket', 48, 98, 32); const x = mix(mix(20, 96, ph(t, 0.04, 0.34)), 146, ph(t, 0.34, 0.5)) - ph(t, 0.62, 0.72) * 34; S(d, 'cond', 184, GY + 8, 82, { rot: t > 0.55 && t < 0.72 ? Math.sin(d.time * 14) * 0.05 : 0 }); if (t > 0.54 && t < 0.72) { d.g.save(); S(d, 't_ticket', 158, 74, 30, { mid: true }); ln(d.g, 5); d.g.strokeStyle = '#E01A3C'; d.g.beginPath(); d.g.moveTo(144, 88); d.g.lineTo(172, 60); d.g.stroke(); d.g.restore() } H(d, t > 0.6 ? 'sad' : 'happy', x, GY + 8); if (t > 0.74 && t < 0.98) puff(d, tx - 80, 90, 0.8, '#fff', 30) },
    good(d, u) { const tx = mix(212, 236, ph(u, 0.5, 1)); train(d, tx, u > 0.34 ? 'cheer' : null); if (u < 0.34) H(d, 'cheer', mix(90, 190, ph(u, 0, 0.32)), GY + 8, { hop: true }); S(d, 'cond', 120, GY + 8, 82); S(d, 't_ticket', 146, 118 - Math.abs(Math.sin(d.time * 6)) * 5, 24, { mid: true }); S(d, 'c_happy', 50, GY + 8, 46); if (u > 0.4) { notes(d, tx, 76); puff(d, tx - 80, 90, 0.7, '#fff', 30) } },
    // едет в чемодане кота
    bad(d, u) { const tx = mix(230, 250, ph(u, 0.7, 1)); train(d, tx); const x = mix(30, 150, ph(u, 0, 0.75)), hop = Math.abs(Math.sin(u * 26)) * 7; S(d, 'cond', 178, GY + 8, 82); d.g.save(); d.g.beginPath(); d.g.rect(x - 60, 60, 80, 90 - hop); d.g.clip(); H(d, 'think', x - 24, 196 - hop - Math.sin(u * 13) * 5, { h: 80 }); d.g.restore(); S(d, 't_suitcase', x - 24, GY + 8 - hop, 44); S(d, 'c_cheer', x + 18, GY + 8 - hop, 52) },
  },
  much: { bg: 'dining', hit: 0.44, at: [176, 104], thing: 'khach', ...foods('khach') },
  cake: { bg: 'dining', hit: 0.44, at: [176, 104], thing: 'slice', ...foods('slice') },
  blab: {
    bg: 'room', hit: 0.4, at: [140, 78], thing: 'secret',
    day(d, t) { const wow = t > 0.6; S(d, 't_gift', 40, GY, 46); if (t > 0.2 && t < 0.66) { if (d.shake) item(d, 'secret', 140, 78, 54); else S(d, 't_secret', 140, 78, 50 * ph(t, 0.2, 0.5), { mid: true }) } H(d, t > 0.72 ? 'sad' : t > 0.24 && t < 0.62 ? 'cheer' : 'happy', 92); S(d, wow ? 'n_wow' : 'n_happy', 214, GY - (wow && t < 0.8 ? Math.abs(Math.sin(d.time * 9)) * 8 : 0), 88); if (t > 0.78) { S(d, 't_gift', 254, GY, 40 * ph(t, 0.78, 0.9), { rot: 0.3 }) } S(d, 'c_happy', 280, GY, 40) },
    good(d, u) { const k = ph(u, 0.3, 0.55); H(d, 'cheer', 84, GY, { hop: u > 0.4 }); S(d, k > 0.8 ? 'n_cheer' : 'n_happy', 210, GY, 88); S(d, 't_gift', mix(60, 162, k), GY - Math.sin(k * 3.1) * 40, 50); S(d, 'c_cheer', 270, GY, 46); if (u > 0.5) { stars(d, 162, 130, (u - 0.5) * 2); notes(d, 190, 74, 5) } },
    // Нино всё слышала: она сидела в шкафу
    bad(d, u) { const g = d.g, o = ph(u, 0.25, 0.45); H(d, 'cheer', 74); S(d, 't_secret', 124, 78, 48, { mid: true, a: 1 - ph(u, 0.3, 0.45) }); rect(g, 180, 60, 84, 114, '#6B3D14'); if (o > 0) { g.save(); g.beginPath(); g.rect(181, 61, 82, 112); g.clip(); S(d, 'n_wow', 222, GY + 4 - Math.abs(Math.sin(d.time * 9)) * 5 * o, 96); g.restore() } const w = 42 * (1 - o * 0.8); rect(g, 180, 60, w, 114, '#C98B4A'); rect(g, 264 - w, 60, w, 114, '#C98B4A'); S(d, 't_gift', 26, GY, 40) },
  },
  sleep: {
    bg: 'night', hit: 0.36, at: [58, 118], thing: 'moon',
    day(d, t) { const m = ph(t, 0.66, 0.85), g = d.g; crescent(d, mix(142, 166, ph(t, 0, 0.6)), 42, 7, 1 - m); bed(d, 60, false); if (d.shake) item(d, 'moon', 58, 118, 44); S(d, 't_tv', 256, GY, 66); if (t < 0.68) { g.globalAlpha = 0.22 + Math.sin(d.time * 11) * 0.06; g.fillStyle = '#A9D4F2'; g.beginPath(); g.moveTo(226, 130); g.lineTo(130, 84); g.lineTo(130, 180); g.closePath(); g.fill(); g.globalAlpha = 1 } if (m > 0) { g.globalAlpha = m * 0.42; g.fillStyle = '#FFE9A6'; g.fillRect(0, 0, 300, 190); g.globalAlpha = 1 } H(d, t > 0.7 ? 'sleep' : t < 0.3 ? 'happy' : 'cheer', 150, GY, { rot: m ? Math.sin(d.time * 1.6) * 0.16 * m : 0, sy: 1 - m * 0.05 }); if (t > 0.76) zzz(d, 166, 92); S(d, 't_khach', 196, GY, 20) },
    good(d, u) { const m = ph(u, 0.4, 0.6), g = d.g; if (m > 0) { g.globalAlpha = m * 0.5; g.fillStyle = '#FFE9A6'; g.fillRect(0, 0, 300, 190); g.globalAlpha = 1 } S(d, 't_tv', 256, GY, 60); if (u < 0.5) bed(d, 60, true); else { bed(d, 60, false); H(d, 'cheer', 140, GY, { hop: true }); notes(d, 140, 84, 5); if (u < 0.75) stars(d, 140, 130, (u - 0.5) * 4) } S(d, u < 0.5 ? 'c_sleep' : 'c_cheer', 206, GY, 46) },
    // уснул прямо в тарелке
    bad(d, u) { const g = d.g; g.globalAlpha = 0.45; g.fillStyle = '#FFE9A6'; g.fillRect(0, 0, 300, 190); g.globalAlpha = 1; const k = ph(u, 0.1, 0.35); H(d, 'sleep', 112 + k * 14, GY - k * 4, { rot: k * 0.85 }); tableFg(d, 128, 120, 136); g.fillStyle = '#fff'; ln(g, 2); g.beginPath(); g.ellipse(176, 135, 30, 7, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#E8622A'; g.beginPath(); g.ellipse(176, 134, 22, 4, 0, 0, TAU); g.fill(); if (k > 0.9) { zzz(d, 178, 108); g.strokeStyle = '#E8622A'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const f = (d.time * 0.8 + i / 3) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.arc(166 + i * 10, 130 - f * 16, 2 + f * 5, 0, TAU); g.stroke() } g.globalAlpha = 1 } S(d, 'c_happy', 270, GY, 50); S(d, 'n_wow', 40, GY, 82) },
  },
  call: {
    bg: 'two', hit: 0.3, at: [60, 104], thing: 'phone',
    day(d, t) { item(d, 'phone', 60, 108, 38); H(d, t > 0.86 ? 'sad' : t > 0.4 ? 'sleep' : 'happy', 116 - ph(t, 0.1, 0.3) * 8, GY); if (t > 0.42 && t < 0.84) zzz(d, 126, 92); clock(d, 204, 36, t * 9); S(d, t > 0.5 ? 'm_sad' : 'm_wait', 218, GY, 86); S(d, 't_phone', 266, GY - 26, 28); rect(d.g, 248, 148, 36, 26, '#A8692E'); const g = d.g; if (t > 0.6) { S(d, 't_cake', 180, GY, 28 * ph(t, 0.6, 0.7)) } },
    good(d, u) { H(d, 'cheer', 104, GY, { hop: true }); S(d, 't_phone', 60, 126, 36, { rot: Math.sin(d.time * 26) * 0.1 }); rect(d.g, 248, 148, 36, 26, '#A8692E'); S(d, 't_phone', 266, GY - 26, 28, { rot: Math.sin(d.time * 26) * 0.12 }); S(d, 'm_happy', 214, GY - Math.abs(Math.sin(d.time * 6)) * 7, 86); clock(d, 204, 36, 0.2); notes(d, 60, 90, 3); notes(d, 250, 100, 4); if (u < 0.35) stars(d, 60, 106, u / 0.35) },
    // звонит в чайник
    bad(d, u) { H(d, 'think', 100); S(d, 't_kettle', 134, 122, 40, { mid: true, rot: -0.4 + Math.sin(d.time * 10) * 0.08 }); puff(d, 150, 104, 0.9, '#fff', 40); S(d, 't_phone', 60, 126, 34); clock(d, 204, 36, u * 4); rect(d.g, 248, 148, 36, 26, '#A8692E'); S(d, 't_phone', 266, GY - 26, 28); S(d, 'm_sad', 214, GY, 86); S(d, 'c_cheer', 24, GY - Math.abs(Math.sin(d.time * 8)) * 6, 42) },
  },
  come: {
    bg: 'dining', hit: 0.24, at: [130, 46], thing: 'alarm',
    day(d, t) { const n = 4 - Math.floor(ph(t, 0.3, 0.84) * 4.02), late = ph(t, 0.84, 0.95); if (d.shake) item(d, 'alarm', 130, 46, 44); else clock(d, 130, 46, t * 5, 19); S(d, t > 0.8 ? 'b_think' : 'b_happy', 176, GY, 76); tableFg(d, 168, 112, 134); for (let i = 0; i < n; i++) S(d, 't_slice', 196 + i * 20, 136, 26); S(d, n < 4 ? 'c_cheer' : 'c_happy', 284, GY, 56, { sx: 1 + (4 - n) * 0.16 }); H(d, 'sad', mix(-40, 72, late)) },
    good(d, u) { clock(d, 130, 46, 0.1, 19); H(d, 'cheer', mix(-30, 96, ph(u, 0, 0.3)), GY, { hop: true }); S(d, 'b_cheer', 160, GY - Math.abs(Math.sin(d.time * 7 + 1)) * 8, 76); tableFg(d, 186, 96, 134); S(d, 't_cake', 232, 137, 54); S(d, 'c_bib', 286, GY, 52); notes(d, 130, 84, 5); if (u > 0.3 && u < 0.7) stars(d, 232, 110, (u - 0.3) / 0.4) },
    // пришла, когда все уже спят
    bad(d, u) { const g = d.g; g.fillStyle = 'rgba(28,37,80,.45)'; g.fillRect(0, 0, 300, 190); clock(d, 130, 46, u * 3, 19); S(d, 'b_sleep', 170, GY, 74, { rot: 0.18 }); tableFg(d, 186, 96, 134); S(d, 'c_sleep', 236, 136, 48, { sx: 1.4 }); zzz(d, 180, 92); zzz(d, 240, 82); H(d, 'think', mix(-30, 70, ph(u, 0, 0.35))); S(d, 't_gift', mix(-4, 98, ph(u, 0, 0.35)), GY, 34) },
  },
  late: {
    bg: 'station', hit: 0.22, at: [112, 134], thing: 'suitcase',
    day(d, t) { const tx = mix(216, 430, ph(t, 0.5, 0.78)); clock(d, 112, 44, t * 3, 15); train(d, tx); if (t > 0.5 && t < 0.8) puff(d, tx - 80, 90, 0.8, '#fff', 30); const go = ph(t, 0.7, 0.9); if (t < 0.68) item(d, 'suitcase', 112, 158, 38); H(d, t > 0.88 ? 'sad' : t > 0.3 ? 'sleep' : 'happy', mix(70, 176, go), GY + 8 - (go > 0 && go < 1 ? Math.abs(Math.sin(t * 60)) * 8 : 0)); if (t > 0.34 && t < 0.68) zzz(d, 82, 90); if (t >= 0.68) S(d, 't_suitcase', mix(112, 206, go), GY + 8, 36); S(d, 'c_happy', 34, GY + 8, 42) },
    good(d, u) { const tx = mix(212, 236, ph(u, 0.5, 1)); train(d, tx, u > 0.32 ? 'cheer' : null); if (u < 0.32) { H(d, 'cheer', mix(80, 196, ph(u, 0, 0.3)), GY + 8, { hop: true }) } S(d, 'c_sad', 70, GY + 8, 46); if (u > 0.34) { notes(d, tx, 76); puff(d, tx - 80, 90, 0.7, '#fff', 30) } clock(d, 112, 44, 0.2, 15) },
    // догоняет поезд верхом на чемодане
    bad(d, u) { train(d, mix(230, 330, u)); const x = mix(20, 190, u), h = Math.abs(Math.sin(u * 30)) * 6; S(d, 't_suitcase', x, GY + 8 - h, 36, { rot: 0.1 }); H(d, 'cheer', x, GY - 22 - h, { h: 66, rot: 0.12 }); puff(d, x - 30, GY + 6, 0.8, '#CDBFA6', 14); S(d, 'c_cheer', mix(-10, 130, u), GY + 8 - h, 40) },
  },
  home: {
    bg: 'half_door', hit: 0.22, at: [172, 112], thing: 'house',
    day(d, t) { const x = mix(mix(60, 128, ph(t, 0, 0.18)), 232, ph(t, 0.26, 0.55)), wet = ph(t, 0.6, 0.9); if (d.shake) item(d, 'house', 172, 110, 46); H(d, wet > 0.2 ? 'sad' : 'happy', x, GY, { sy: 1 - wet * 0.1 }); S(d, 'b_happy', 40, GY, 74); rain(d, 164, 300, 40, GY, t * 9 + d.time * 0.9 * (t > 0.9 ? 1 : 0), ph(t, 0.5, 0.62), 28); cloud(d, mix(350, 232, ph(t, 0.25, 0.55)), 28, 1.4, '#6C7888') },
    good(d, u) { rain(d, 164, 300, 40, GY, d.time * 1.4, 1, 28); cloud(d, 232, 28, 1.4, '#6C7888'); S(d, 'b_happy', 40, GY, 74); H(d, u > 0.5 ? 'sleep' : 'cheer', 96, GY, { hop: u < 0.5 }); S(d, 't_tea', 128, GY, 28); S(d, 'pigeon', 216, GY, 34); notes(d, 96, 96, 3); if (u < 0.35) stars(d, 96, 130, u / 0.35) },
    bad(d, u) { rain(d, 164, 300, 40, GY, d.time * 1.5, 1, 28); cloud(d, 232, 28, 1.4, '#6C7888'); const x = 220 + Math.sin(u * 7) * 26; H(d, 'sad', x, GY - 14, { rot: Math.sin(d.time * 4) * 0.1 }); S(d, 't_umbopen', x, GY + 14, 52, { rot: 3.14 + Math.sin(d.time * 4) * 0.1 }); d.g.fillStyle = 'rgba(94,155,230,.75)'; d.g.fillRect(160, 164, 140, 26); S(d, 'b_think', 40, GY, 74) },
  },
  door: {
    bg: 'half_door', hit: 0.34, at: [176, 116], thing: 'door',
    day(d, t) { const op = 1 - ph(t, 0.42, 0.54), wet = ph(t, 0.62, 0.9), bx = mix(40, 126, ph(t, 0.12, 0.36)) - ph(t, 0.56, 0.72) * 60; S(d, wet > 0.2 ? 'c_sad' : 'c_happy', mix(286, 208, ph(t, 0.5, 0.7)), GY, 52); if (d.shake) item(d, 'door', 176, 116, 104); else door(d, 154, op); S(d, t > 0.62 ? 'b_sleep' : 'b_happy', bx, GY, 78); if (t > 0.5 && t < 0.62) stars(d, 160, 110, ph(t, 0.5, 0.62)); if (t > 0.72) { zzz(d, 76, 92); if (Math.sin(d.time * 5) > 0) { ln(d.g, 2); d.g.beginPath(); d.g.moveTo(178, 118); d.g.lineTo(170, 112); d.g.moveTo(178, 128); d.g.lineTo(168, 128); d.g.stroke() } } rain(d, 164, 300, 40, GY, t * 9 + d.time * 0.9 * (t > 0.9 ? 1 : 0), ph(t, 0.5, 0.62), 28); cloud(d, mix(350, 232, ph(t, 0.3, 0.55)), 28, 1.4, '#6C7888') },
    good(d, u) { rain(d, 164, 300, 40, GY, d.time * 1.4, 1, 28); cloud(d, 232, 28, 1.4, '#6C7888'); door(d, 154, 1 - ph(u, 0.45, 0.6)); const x = mix(230, 108, ph(u, 0.05, 0.42)); S(d, 'c_cheer', x, GY - Math.abs(Math.sin(d.time * 8)) * 8, 54); S(d, 'b_cheer', 48, GY - (u > 0.5 ? Math.abs(Math.sin(d.time * 7)) * 8 : 0), 78); if (u > 0.5) { notes(d, 80, 84, 4); S(d, 't_fish', 132, GY, 24) } },
    // дверь захлопнулась — и оба снаружи
    bad(d, u) { door(d, 154, 1 - ph(u, 0.15, 0.3)); S(d, 'b_think', mix(130, 210, ph(u, 0, 0.18)), GY, 78); S(d, 'c_sad', 264, GY, 52); if (u > 0.28 && u < 0.5) stars(d, 160, 110, (u - 0.28) / 0.22); rain(d, 164, 300, 40, GY, d.time * 1.5, 1, 28); cloud(d, 232, 28, 1.4, '#6C7888'); S(d, 'mouse', 60, GY - Math.abs(Math.sin(d.time * 7)) * 8, 34); S(d, 't_tea', 92, GY, 26) },
  },
}
function chair(d, x) { const g = d.g; rect(g, x - 22, 92, 6, 82, '#8A5424', 1.8); rect(g, x - 22, 138, 44, 7, '#A8692E', 1.8); rect(g, x + 16, 145, 6, 29, '#8A5424', 1.8) }
function windowBig(d, open, t) {
  const g = d.g; frameWin(g, 116, 36, 68, 76); if (open < 0.5) { ln(g, 4); g.strokeStyle = '#8A5424'; g.beginPath(); g.moveTo(150, 36); g.lineTo(150, 112); g.moveTo(116, 72); g.lineTo(184, 72); g.stroke() }
  const w = open * 9 * Math.sin(d.time * 5 + t * 20); g.fillStyle = '#F7D4DB'; ln(g, 1.8); for (const s of [-1, 1]) { const x = 150 + s * 46; g.beginPath(); g.moveTo(x, 28); g.lineTo(x - s * 22, 28); g.quadraticCurveTo(x - s * (14 - w), 80, x - s * (6 - w * 2), 122); g.lineTo(x + s * 4, 122); g.closePath(); g.fill(); g.stroke() } rect(g, 98, 25, 104, 5, '#A8692E', 1.4)
}
export const paintBg = (g, id: DayId) => BG[DAYS[id].bg](g)
export const SPRITES = ['b_happy', 'b_sad', 'b_cheer', 'b_think', 'b_sleep', 'b_coat', 'b_pj', 'b_cloth', 'c_happy', 'c_cheer', 'c_sleep', 'c_sad', 'c_wet', 'c_bib', 'c_think', 'n_happy', 'n_sad', 'n_cheer', 'n_wow', 'n_think', 'n_sleep', 'm_happy', 'm_sad', 'm_wait', 'cond', 'parrot', 'parrot_fly', 'pigeon', 'pigeon_fly', 'mouse', 'snowman',
  ...['umbrella', 'umbopen', 'cake', 'alarm', 'bus', 'burnt', 'bubble', 'coal', 'window', 'khach', 'slice', 'jacket', 'tea', 'key', 'moon', 'fish', 'ticket', 'suitcase', 'gift', 'secret', 'tv', 'phone', 'kettle', 'house', 'door'].map((x) => 't_' + x)]
