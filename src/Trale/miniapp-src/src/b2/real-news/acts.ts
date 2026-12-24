// @ts-nocheck
// Сценки за окном редакции: наступило завтра — и двор показывает, чем кончилась новость. Одна функция — один кадр:
// (g, u, t, e) — u от 0 до 1 (ход сценки, потом держится 1), t — время в секундах, e — кто, где и в чём.
// Координаты двора — 320×220, земля около y = 200. Кукла высотой 150 — это 400 единиц рисунка вместе с местом под зонт.
import { drawSprite } from './sprites'

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const seg = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)))
const S = Math.sin, abs = Math.abs
const b = (mood, pose, items) => `b:${mood}:${pose}:${items.join('+')}`
const D = drawSprite

/* ── погода и мелочи ── */
const rain = (g, t, dry) => {
  g.strokeStyle = '#3E7FC4'; g.lineWidth = 2.400; g.lineCap = 'round'; g.beginPath()
  for (let i = 0; i < 44; i++) { const x = ((i * 71) % 420) - 50, y = ((i * 97 + t * 420) % 330) - 110; if (dry && abs(x - 160) < dry && y > 74) continue; g.moveTo(x, y); g.lineTo(x - 5, y + 15) }
  g.stroke()
}
const snow = (g, t) => { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const y = ((i * 83 + t * 50) % 330) - 110, x = ((i * 67) % 420) - 50 + S(t + i) * 9; g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, 7); g.fill() } }
const gust = (g, t) => {
  g.strokeStyle = '#fff'; g.lineWidth = 3.400; g.lineCap = 'round'
  for (let i = 0; i < 6; i++) { const x = ((i * 137 + t * 460) % 620) - 160, y = 10 + i * 30; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y); g.quadraticCurveTo(x + 92, y, x + 90, y - 12); g.stroke() }
  g.globalAlpha = 1
  for (let i = 0; i < 6; i++) D(g, 'i:leaf', ((i * 97 + t * 330) % 460) - 70, 60 + ((i * 53) % 130) + S(t * 6 + i) * 12, 15, { mid: 1, rot: t * 7 + i })
}
const confetti = (g, t, n = 30) => { const c = ['#E01A3C', '#F5B820', '#1B5FB0', '#3E8E41']; for (let i = 0; i < n; i++) { g.fillStyle = c[i % 4]; const x = ((i * 59) % 380) - 30 + S(t * 3 + i) * 8, y = ((i * 71 + t * 90) % 320) - 110; g.save(); g.translate(x, y); g.rotate(t * 4 + i); g.fillRect(-4, -2.500, 8, 5); g.restore() } }
const puddle = (g, x, y, w, c = '#7FB8E6') => { if (w < 1) return; g.fillStyle = c; g.strokeStyle = '#2A1F18'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, w, w * 0.2, 0, 0, 7); g.fill(); g.stroke() }
const water = (g, y, t) => { g.fillStyle = 'rgba(63,160,216,.78)'; g.beginPath(); g.moveTo(-70, 260); for (let x = -70; x <= 390; x += 20) g.lineTo(x, y + S(x * 0.05 + t * 3) * 4); g.lineTo(390, 260); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (let x = -70; x <= 390; x += 20) { const Y = y + S(x * 0.05 + t * 3) * 4; x === -70 ? g.moveTo(x, Y) : g.lineTo(x, Y) } g.stroke() }
const splash = (g, x, y, k) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.12 + (i / 13) * 0.76), r = 30 + (i % 4) * 22; D(g, 'i:drop', x + Math.cos(a) * r * k * 1.600, y + S(a) * r * k * 2.600 + 130 * k * k, 15, { mid: 1, a: 1.500 - k * 1.500 }) } }
const tumble = (g, t) => { const x = ((t * 80) % 480) - 80; D(g, 'i:leaf', x, 196 - abs(S(t * 4)) * 16, 20, { mid: 1, rot: t * 5 }) }
const jump = (t, i, h = 16) => abs(S(t * 5 + i * 1.300)) * h
const CROWD = [['n', 62], ['m', 104], ['g', 222], ['k', 262]]

export const ACTS = {
  /* ── радио: угадал ── */
  okUmb(g, u, t, e) {
    const near = ease(seg(u, 0.15, 0.6)), P = [['g', -40, 122], ['n', 350, 196], ['k', -90, 104], ['m', 400, 220], ['w', -140, 86]]
    P.forEach(([w, from, to], i) => { const x = from + (to - from) * near, run = near < 1; D(g, `${w}:${run ? 'wow:up' : i % 2 ? 'cheer' : 'happy'}`, x, 203 + (i % 2) * 4 - (run ? jump(t * 2, i, 7) : 0), w === 'k' ? 74 : 90) })
    D(g, b('cheer', 'rest', e.items), 160, 212, 196)
    const c = ease(seg(u, 0.66, 0.85)); if (c > 0) D(g, 'c:happy', 160 + (1 - c) * 120, 212 - S(c * 3.140) * 70, 54)
    rain(g, t, 74); return 1
  },
  okCoat(g, u, t, e) {
    const c = ease(seg(u, 0.35, 0.6)); if (c > 0) D(g, 'c:happy', 160, 96 - c * 18, 58)
    const near = ease(seg(u, 0.2, 0.55)); D(g, 'n:wow', 70 + near * 42 + S(t * 50) * 1.400, 208, 88); D(g, 'k:wow', 262 - near * 48 + S(t * 47) * 1.400, 208, 74)
    D(g, b('cheer', 'rest', e.items), 160, 214, 176); snow(g, t); return 1
  },
  okTrunks(g, u, t, e) {
    const j = seg(u, 0.2, 0.42), pool = () => { g.fillStyle = '#1B5FB0'; g.strokeStyle = '#2A1F18'; g.lineWidth = 3; g.beginPath(); g.ellipse(176, 200, 84, 21, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7FD0F5'; g.beginPath(); g.ellipse(176, 195, 74, 15, 0, 0, 7); g.fill(); g.stroke() }
    ;[['n', 44], ['g', 84], ['m', 284]].forEach(([w, x], i) => D(g, `${w}:cheer${u > 0.4 ? ':up' : ''}`, x, 196 - (u > 0.4 ? jump(t, i, 9) : 0), 84))
    pool()
    if (j < 1) { const x = 40 + j * 136, y = 196 - S(j * 3.140) * 110; D(g, b('cheer', 'up', e.items), x, y, 150, { rot: j * 6.280, piv: 0.4 }) }
    else { g.save(); g.beginPath(); g.rect(80, -160, 200, 354 + S(t * 3) * 2); g.clip(); D(g, b('cheer', 'up', e.items), 176, 232 + S(t * 3) * 4, 150); g.restore(); D(g, 'c:shades', 236, 200 + S(t * 3 + 1) * 3, 48) }
    splash(g, 176, 190, seg(u, 0.42, 0.75)); return 1
  },
  okWeight(g, u, t, e) {
    const k = ease(seg(u, 0.1, 0.4)); gust(g, t)
    ;[['n', 208, 142], ['k', 256, 128], ['g', 300, 146]].forEach(([w, x, y], i) => { const f = S(t * 9 + i) * 7; if (k > i * 0.25) D(g, `${w}:wow:up`, x + (1 - k) * 60, y + f, 84, { mid: 1, rot: 1.500 + S(t * 9 + i) * 0.12 }) })
    D(g, 'c:wow', 344 - k * 12, 120 + S(t * 9 + 3) * 9, 48, { mid: 1, rot: 1.400 }); D(g, b('happy', 'rest', e.items), 148, 212, 186); return 1
  },
  okCity(g, u, t, e) {
    CROWD.forEach(([w, x], i) => D(g, `${w}:cheer:up`, x, 205 - jump(t, i), w === 'k' ? 72 : 88))
    const y = e.stage ? 168 : 212; D(g, b('cheer', 'up', e.items.filter((k) => ['glasses', 'hat', 'coat', 'trunks'].includes(k))), 162, y - jump(t, 1, 22), 158)
    e.items.filter((k) => !['glasses', 'hat', 'coat', 'trunks'].includes(k)).forEach((k, i) => D(g, `i:${k}`, 208 + i * 30, y - 112 - jump(t, 1, 26), 40, { mid: 1, rot: S(t * 8) * 0.4 }))
    for (let i = 0; i < 5; i++) { const v = (t * 0.45 + i / 5) % 1; D(g, `i:${e.icon ?? 'note'}`, 30 + i * 66 + S(t * 2 + i) * 10, 170 - v * 190, 26, { mid: 1, a: 1.300 - v * 1.300, rot: S(t * 3 + i) * 0.4 }) }
    D(g, 'c:cheer', 296, 212, 50); confetti(g, t); return 1
  },
  /* ── радио: не угадал ── */
  soaked(g, u, t, e) {
    const lvl = 212 - ease(seg(u, 0.15, 0.85)) * 66, bob = u > 0.2 ? S(t * 3) * 3 : 0, up = Math.max(0, 206 - lvl) * 0.35
    D(g, b(u < 0.2 ? 'cheer' : 'hungry', 'rest', e.items), 142, 214 - up + bob, 176); water(g, lvl, t)
    for (let i = 0; i < 3; i++) { const v = (t * 0.7 + i / 3) % 1; if (u > 0.3) D(g, `i:fish${'rg'[i] ?? ''}`, 122 + i * 22 + v * 22, lvl + 14 - S(v * 3.140) * (e.items.includes('trunks') ? 74 : 48), 21, { mid: 1, rot: v * 3 - 1.500, flip: true }) }
    const x = 370 - ease(seg(u, 0.35, 1)) * 116; D(g, 'c:shades', x, lvl + 6 + S(t * 3 + 2) * 3, 58); D(g, 'i:bucket', x, lvl + 24 + S(t * 3 + 2) * 3, 46); rain(g, t); return 1
  },
  melt(g, u, t, e) {
    const go = seg(u, 0.5, 0.95), left = go > 0 ? e.items.filter((k) => k !== 'coat' && k !== 'hat') : e.items; puddle(g, 150, 208, 16 + ease(seg(u, 0.05, 0.6)) * 66)
    D(g, b(go > 0 ? 'sleep' : 'hungry', 'rest', left), 150, 212, 170, { sy: 1 - 0.14 * ease(seg(u, 0.05, 0.5)), sx: 1 + 0.1 * ease(seg(u, 0.05, 0.5)) })
    for (let i = 0; i < 5; i++) { const v = (t * 0.9 + i / 5) % 1; D(g, 'i:drop', 118 + i * 16, 118 + v * 84, 9, { mid: 1, a: 1 - v * 0.6 }) }
    if (go > 0 && (e.items.includes('coat') || e.items.includes('hat'))) D(g, e.items.includes('coat') ? 'walkcoat' : 'i:hat', 176 + go * 104, 212 - abs(S(t * 8)) * 6, e.items.includes('coat') ? 92 : 44, { rot: S(t * 8) * 0.08 })
    D(g, 'c:side', 60, 212, 60); D(g, 'n:wow', 30, 200, 80); return 1
  },
  freeze(g, u, t, e) {
    const cold = u < 0.4; D(g, cold ? b('hungry', 'rest', e.items) : `ice:${e.items.join('+')}`, 150 + (cold ? S(t * 60) * 2 : 0), 212, 176)
    if (!cold) { const x = 150 + Math.cos(t * 1.900) * 116, front = S(t * 1.900) > 0; D(g, 'c:cheer', x, 206 + S(t * 1.900) * 10, front ? 66 : 50, { rot: Math.cos(t * 1.900) * 0.22, flip: S(t * 1.900) > 0 }) }
    snow(g, t); return 1
  },
  fly(g, u, t, e) {
    gust(g, t); const k = seg(u, 0.18, 1); D(g, 'g:wow:up', 40, 204, 88); D(g, 'm:wow:up', 284, 204, 88); D(g, 'c:sign', 92, 212, 56)
    if (e.items.includes('umb')) D(g, b('hungry', 'rest', e.items), 130 + S(k * 5) * 44 + k * 26, 210 - ease(k) * 96 + S(t * 2) * 5, 168, { rot: 0.16 + S(t * 3) * 0.16, piv: 0.6 })
    else { const x = ((t * 190) % 520) - 100; D(g, b('hungry', 'up', e.items), x, 170, 150, { mid: 1, rot: t * 6 }) }
    return 1
  },
  oopsCity(g, u, t, e) {
    const loud = e.items.includes('horn') && t % 1.300 < 0.45
    CROWD.forEach(([w, x], i) => { const s = x < 160 ? -1 : 1; D(g, `${w}:${loud ? 'wow:up' : 'side'}`, x + (loud ? s * 10 : 0), 205, w === 'k' ? 72 : 88, { rot: loud ? s * 0.3 : 0 }) })
    D(g, b(e.items.includes('horn') ? 'cheer' : 'hungry', 'wave', e.items), 160, 212, 168, { sx: loud ? 1.080 : 1, sy: loud ? 0.94 : 1 })
    if (!e.items.includes('horn')) tumble(g, t); D(g, 'c:cry', 298, 214, 56, { rot: S(t * 12) * 0.06 }); return 1
  },
  /** Наши проиграли, платок пригодился: двор утешает, кот отдаёт свою рыбу. */
  hug(g, u, t, e) {
    const k = ease(seg(u, 0.1, 0.5)); D(g, b('hungry', 'rest', e.items), 160, 212, 160); [['n', 60, 116], ['g', 270, 206], ['k', 20, 92]].forEach(([w, a, z], i) => D(g, `${w}:happy${i === 1 ? '' : ':hold'}`, a + (z - a) * k, 208 - (k < 1 ? jump(t * 2, i, 5) : 0), w === 'k' ? 72 : 90))
    const c = ease(seg(u, 0.45, 0.8)); D(g, 'c:happy', 340 - c * 86, 214, 62); D(g, 'i:fish', 312 - c * 100, 190, 34, { mid: 1, rot: S(t * 4) * 0.15 }); return 1
  },
  bucket(g, u, t, e) {
    D(g, b('think', 'rest', ['bucket']), 124, 212, 168); D(g, 'c:fork', 214, 212, 84); tumble(g, t * 0.8)
    const v = seg(u, 0.55, 0.8); if (v > 0 && v < 1) D(g, 'i:leaf', 178 + S(v * 9) * 12, 10 + v * 150, 18, { mid: 1, rot: v * 6 }); return 1
  },
  /* ── газета: двор читает и верит ── */
  pOk(g, u, t, e) {
    const read = u < 0.35; [['g', 52], ['n', 106], ['m', 216], ['k', 266]].forEach(([w, x], i) => D(g, `${w}:${read ? 'happy:read' : 'cheer:up'}`, x, 206 - (read ? 0 : jump(t, i)), w === 'k' ? 76 : 94))
    D(g, b('cheer', read ? 'wave' : 'up', read ? ['paper'] : []), 160, 214 - (read ? 0 : jump(t, 2, 18)), 150)
    if (!read) { (e.icons ?? ['paper']).forEach((k, i) => { for (let j = 0; j < 2; j++) { const v = (t * 0.4 + i / 4 + j / 2) % 1; D(g, `i:${k}`, 40 + i * 70 + j * 34, 150 - v * 170, 27, { mid: 1, a: 1.300 - v * 1.300, rot: S(t * 3 + i) * 0.4 }) } }); confetti(g, t, 24) }
    return 1
  },
  pSun(g, u, t) {
    [['g', 44], ['n', 100], ['m', 160], ['w', 220], ['k', 274]].forEach(([w, x], i) => { const y = w === 'k' ? 16 : 0; D(g, 'canopy', x + 17, 176 + y + S(t * 2 + i) * 2, 84); D(g, `${w}:side`, x, 208, 94 - y) })
    D(g, 'c:shades', 128, 216, 48); return 1
  },
  pQueue(g, u, t) {
    const k = ease(seg(u, 0, 0.7)); ['b', 'w', 'o', '', 'b', 'o'].forEach((c, i) => D(g, `c:bag:${c}`, 78 + i * 46 + (1 - k) * 330, 212 + (i % 2) * 3 - (k < 1 ? jump(t * 2, i, 8) : 0), 68)); D(g, 'm:wow:up', 34, 204, 90); return 1
  },
  pHoax(g, u, t) {
    CROWD.forEach(([w, x], i) => D(g, `${w}:${i % 2 ? 'wow' : 'side'}`, x + (x < 160 ? -14 : 14), 206, w === 'k' ? 74 : 90))
    g.fillStyle = 'rgba(255,228,138,.45)'; g.beginPath(); g.moveTo(160, -160); g.lineTo(106, 212); g.lineTo(214, 212); g.fill(); D(g, 'c:sign', 160, 208 - jump(t, 0, 6), 118)
    if (S(t * 6) > 0.8) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-60, -160, 440, 420) } return 1
  },
  pMix(g, u, t) {
    [['g', 46], ['n', 96], ['m', 226], ['k', 274]].forEach(([w, x], i) => { D(g, `${w}:side`, x, 206, w === 'k' ? 74 : 90); D(g, 'i:paper', x + 4, 158 + (w === 'k' ? 8 : 0), 30, { mid: 1, rot: ease((S(t * 1.600 + i) + 1) / 2) * 3.140 }) })
    D(g, b('hungry', 'rest', ['trunks']), 160 + S(t * 30) * 0.8, 212, 158); return 1
  },
  pBlank(g, u, t) {
    CROWD.forEach(([w, x], i) => D(g, `${w}:happy:read`, x + (x < 160 ? -12 : 12), 206, w === 'k' ? 74 : 90)); D(g, 'c:shades', 160, 208, 112, { rot: S(t * 2) * 0.1 })
    for (let i = 0; i < 4; i++) D(g, 'i:paper', 110 + i * 33, 60 + S(t * 2 + i) * 6, 30, { mid: 1, rot: S(t + i) * 0.3 }); return 1
  },
}
/** Сколько идёт сценка, мс. */
export const MS = { okUmb: 3000, okCoat: 2600, okTrunks: 3000, okWeight: 2600, okCity: 2600, soaked: 3000, melt: 3000, freeze: 3000, fly: 2900, oopsCity: 2600, bucket: 3000, hug: 2800, pOk: 2500, pSun: 2500, pQueue: 2800, pHoax: 2600, pMix: 2600, pBlank: 2600 }
