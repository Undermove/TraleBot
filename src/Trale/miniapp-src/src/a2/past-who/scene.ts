// @ts-nocheck — сцена на холсте; подписи — у makeRoom.
/* Фирменная сцена модуля «Кто это сделал» — «Квартира в разрезе» (план A2, раздел 6.1).
   Изометрический срез квартиры Нино: кухня (стол, буфет под окном) и прихожая (дверь, коврик, тумбочка, крючок с ключом,
   пробковая доска). Объём по делу: важно, ГДЕ лежит вещь и КТО к ней подходил — после верного хода сцена проигрывает,
   «что было на самом деле»: фишка-герой прыгает к вещи и делает своё дело, потом вещь со своим звуком встаёт на место.

   Отрисовка — общий цикл lessonkit/scene/iso.ts: один холст; стены, пол и вид в окне рисуются один раз в слой;
   мебель — заранее нарисованные спрайты; в кадре — только раскладка спрайтов, створки, фишки и до 40 частиц.
   Кадр идёт, только пока что-то движется. Замер — window.__sceneStats. Поверх холста — невидимые кнопки вещей. */
import { createScene, isoCamera, newCanvas } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { isoBombora } from '../../lessonkit/puppets'

const INK = '#2A1F18'
const ROOM = { w: 6, d: 5, up: 3.3, hall: 3.8 }
// Вещи: где лежит (x, y, z), на какой мебели, где встаёт тот, кто к ней подошёл, картинка и картинка «пусто»
const THINGS = {
  khach: { p: [3.0, 2.15, 0.86], on: 'table', stand: [3.8, 2.15], ic: 'khach', gone: 'ate', size: 1.0 },
  cup: { p: [1.75, 3.25, 0.86], on: 'table', stand: [1.75, 4.1], ic: 'coffee', gone: 'drank', size: 0.74 },
  bread: { p: [0.42, 1.4, 0.92], on: 'counter', stand: [1.32, 1.4], ic: 'bread', size: 0.8 },
  cheese: { p: [0.42, 3.9, 0.92], on: 'counter', stand: [1.25, 4.3], ic: 'cheese', size: 0.8 },
  key: { p: [5.66, 0.04, 1.22], stand: [5.5, 0.9], ic: 'key', size: 0.56, wall: true },
  bag: { p: [5.4, 2.45, 0], stand: [4.6, 2.9], ic: 'bag', size: 0.92 },
  phone: { p: [4.35, 3.85, 0.62], on: 'console', stand: [4.35, 4.72], ic: 'phone', size: 0.62 },
  window: { p: [0.02, 2.5, 1.85], stand: [1.32, 2.5], fixed: true },
  door: { p: [4.78, 0.02, 1.25], stand: [4.78, 0.9], fixed: true },
  in: { p: [4.78, 0.9, 0.05], stand: [4.78, 0.9], fixed: true },
}
const BOXES = {
  counter: { x0: 0.04, y0: 1.0, x1: 0.8, y1: 4.2, z: 0.9 },
  table: { x0: 1.35, y0: 1.75, x1: 3.35, y1: 3.6, z: 0.86 },
  console: { x0: 4.0, y0: 3.5, x1: 4.7, y1: 4.2, z: 0.62 },
}
const PAWN = { cat: '#9AA0A6', mom: '#D9A441', nino: '#E8604C', boy: '#3F7FD0', girl: '#5BAE62', man: '#34507A', woman: '#3E8E41' }
// Что за дело: как выглядит вещь до разгадки и что показывает повтор
export const KIND = { shechama: 'consume', dalia: 'consume', aigho: 'take', dakarga: 'take', iqida: 'bring', dado: 'bring', ipova: 'bring',
  gaagho: 'open', dakhura: 'close', tsavida: 'leave', movida: 'come' }

const lerp = (a, b, u) => a + (b - a) * u
const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2

// Картинки-SVG → спрайты (общие на всё приложение: рисуются один раз)
const SPRITES = new Map()
function svgSprite(svg, px, ready) {
  if (!svg) return null
  let s = SPRITES.get(svg)
  if (!s) {
    s = { cv: newCanvas(px, px), ok: false, wait: [] }
    SPRITES.set(svg, s)
    const img = new Image()
    img.onload = () => { s.cv.getContext('2d')?.drawImage(img, 0, 0, px, px); s.ok = true; s.wait.splice(0).forEach(f => f()) }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/^\s*<svg\b/, `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}"`))
  }
  if (!s.ok && ready) s.wait.push(ready)
  return s
}

/** Квартира в разрезе. host — блок с размерами (position: relative). o.icon(key) — SVG картинки, o.cozy — уют 0…3
 *  (растёт с частями модуля), o.kit — набор урока (звук, таймеры). Отдаёт кнопки вещей и ходы сцены. */
export function makeRoom(host, o) {
  const kit = o.kit, cozy = o.cozy ?? 0, reduced = !!kit?.reduced?.()
  let cam = null, scene = null, rewards = null, dpr = 1
  const state = { door: 0, window: 0, lamp: false, evening: false, feet: false, pins: 0, pinT: 1, feast: 0, solved: 0, busy: false }
  const things = Object.fromEntries(Object.entries(THINGS).map(([k, t]) => [k, { ...t, k, here: true, hot: false, isNew: false, carrier: null, pop: 1, off: [0, 0, 0] }]))
  const actors = [], parts = [], anims = []
  let hotT = 0
  const boxSprites = {}, pawns = {}
  const touch = () => scene?.touch()
  const sprite = (key, px = 128) => svgSprite(o.icon(key), px, touch)
  const tone = (...a) => kit?.tone?.(...a)
  const later = (f, ms) => kit ? kit.later(f, ms) : setTimeout(f, ms)

  /* ───────── звуки вещей: у каждой свой ───────── */
  const SND = {
    khach: () => { tone(1400, 0.05, 'triangle', 0.08); later(() => tone(1900, 0.09, 'triangle', 0.06), 70) },
    cup: () => { tone(900, 0.04, 'sine', 0.1); later(() => tone(1250, 0.1, 'sine', 0.07), 60) },
    bread: () => tone(150, 0.13, 'sine', 0.2, 90),
    cheese: () => tone(230, 0.1, 'triangle', 0.14, 150),
    key: () => [2200, 2700, 2400].forEach((f, i) => later(() => tone(f, 0.05, 'square', 0.03), i * 55)),
    bag: () => { tone(110, 0.16, 'sine', 0.22, 70); later(() => tone(700, 0.04, 'triangle', 0.03), 90) },
    phone: () => { tone(1568, 0.09, 'sine', 0.09); later(() => tone(1568, 0.12, 'sine', 0.09), 150) },
    window: () => tone(300, 0.26, 'sawtooth', 0.03, 540),
    door: () => tone(240, 0.24, 'sawtooth', 0.03, 380),
    shut: () => tone(180, 0.1, 'sine', 0.22, 80),
    knock: () => { tone(170, 0.05, 'square', 0.08); later(() => tone(170, 0.05, 'square', 0.08), 140) },
    munch: () => [0, 110, 220].forEach(ms => later(() => tone(420, 0.04, 'square', 0.04, 300), ms)),
    hop: () => tone(520, 0.05, 'triangle', 0.035, 700),
  }
  const sound = k => { (SND[k] ?? SND.bread)(); kit?.haptic?.('snap') }

  /* ───────── рисовалки ───────── */
  const P = (x, y, z = 0) => cam.P(x, y, z)
  const poly = (g, pts, fill, stroke, lw = 1.4) => {
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath()
    if (fill) { g.fillStyle = fill; g.fill() }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke() }
  }
  const grad = (g, [x0, y0], [x1, y1], stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o2, c]) => gr.addColorStop(o2, c)); return gr }
  // прямоугольник на левой стене (x = 0) и на правой (y = 0)
  const onL = (y0, y1, z0, z1) => [P(0, y0, z0), P(0, y1, z0), P(0, y1, z1), P(0, y0, z1)]
  const onR = (x0, x1, z0, z1) => [P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)]
  function box(g, { x0, y0, x1, y1, z0 = 0, z1 }, [top, left, right], line = '#6A4A2A') {
    poly(g, [P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)], left, line)
    poly(g, [P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0), P(x1, y0, z0)], right, line)
    poly(g, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], top, line)
  }

  // Неподвижное: пол, стены, окно с видом, дверной проём, доска, коврики. Один раз в слой.
  function paint(g) {
    const { w, d, up, hall } = ROOM
    // пол кухни — плитка в шашечку, прихожая — доски
    for (let x = 0; x < hall; x++) for (let y = 0; y < d; y++) {
      const x1 = Math.min(hall, x + 1)
      poly(g, [P(x, y), P(x1, y), P(x1, y + 1), P(x, y + 1)], (x + y) % 2 ? '#F2E3C4' : '#E7D2A8', '#D9C295', 0.6)
    }
    poly(g, [P(hall, 0), P(w, 0), P(w, d), P(hall, d)], grad(g, P(hall, 0), P(w, d), [[0, '#D6A66B'], [1, '#B98548']]), '#9A6B35', 0.8)
    g.strokeStyle = 'rgba(122,78,34,.45)'; g.lineWidth = 0.7
    for (let y = 0.5; y < d; y += 0.5) { g.beginPath(); g.moveTo(...P(hall, y)); g.lineTo(...P(w, y)); g.stroke() }
    // стены: свет слева сверху — левая светлее
    poly(g, onL(0, d, 0, up), grad(g, P(0, 0, up), P(0, d, 0), [[0, '#FBF1DC'], [1, '#F1E1C2']]), INK, 1.6)
    poly(g, onR(0, hall, 0, up), grad(g, P(0, 0, up), P(hall, 0, 0), [[0, '#F0E0BE'], [1, '#E6D2A9']]), INK, 1.6)
    poly(g, onR(hall, w, 0, up), grad(g, P(hall, 0, up), P(w, 0, 0), [[0, '#D3E4DC'], [1, '#BCD3CB']]), INK, 1.6)
    // плинтус и срез стен
    poly(g, onL(0, d, 0, 0.16), '#C9A36B'); poly(g, onR(0, w, 0, 0.16), '#B98F55')
    poly(g, [P(0, d, up), P(0, 0, up), P(w, 0, up), P(w, -0.16, up), P(-0.16, -0.16, up), P(-0.16, d, up)], '#8A6A48', INK, 1.4)
    poly(g, [P(0, d, 0), P(-0.16, d, 0), P(-0.16, d, up), P(0, d, up)], '#A9865E', INK, 1.2)
    poly(g, [P(w, 0, 0), P(w, -0.16, 0), P(w, -0.16, up), P(w, 0, up)], '#7C5C3C', INK, 1.2)
    // окно: вид на море днём или вечерний Батуми с огнями
    const W0 = 1.5, W1 = 3.5, Z0 = 1.15, Z1 = 2.6, wv = onL(W0, W1, Z0, Z1)
    g.save(); g.beginPath(); wv.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip()
    const [, top] = P(0, W0, Z1), [, bot] = P(0, W1, Z0)
    g.fillStyle = grad(g, [0, top], [0, bot], state.evening ? [[0, '#1B2550'], [0.55, '#5A3F7A'], [0.8, '#E88B5A'], [1, '#22335E']] : [[0, '#8FCBEF'], [0.6, '#CFEBF7'], [0.62, '#4FA3D1'], [1, '#2D7FB8']])
    g.fillRect(0, 0, cam.W, cam.H)
    if (state.evening) {
      const [mx, my] = P(0, 3.1, 2.35); g.fillStyle = '#FFF3C4'; g.beginPath(); g.arc(mx, my, cam.s * 0.11, 0, 7); g.fill()
      for (let i = 0; i < 9; i++) { const [lx, ly] = P(0, 1.6 + i * 0.22, 1.42 + (i % 3) * 0.1); g.fillStyle = i % 2 ? '#FFD65A' : '#FFE9A6'; g.fillRect(lx - 1.2, ly - 1.2, 2.4, 2.4) }
      poly(g, onL(1.5, 3.5, 1.15, 1.4), '#16203F')
    } else {
      const [sx, sy] = P(0, 3.05, 2.3); g.fillStyle = '#FFE680'; g.beginPath(); g.arc(sx, sy, cam.s * 0.13, 0, 7); g.fill()
    }
    g.restore()
    poly(g, wv, null, '#7A4E22', 3.2)
    poly(g, [P(0, W0 - 0.1, Z0), P(0.2, W0 - 0.1, Z0), P(0.2, W1 + 0.1, Z0), P(0, W1 + 0.1, Z0)], '#D9B27A', '#7A4E22', 1)
    if (cozy >= 1) for (const y of [1.78, 3.22]) { // уют после части I: цветы на окне
      const [fx, fy] = P(0.1, y, Z0)
      g.fillStyle = '#3E8E41'; for (const dx of [-5, 0, 5]) { g.beginPath(); g.ellipse(fx + dx, fy - 12, 3.4, 7, dx / 12, 0, 7); g.fill() }
      g.fillStyle = y < 2 ? '#E01A3C' : '#F5B820'; for (const [dx, dy] of [[-5, -18], [1, -21], [6, -16]]) { g.beginPath(); g.arc(fx + dx, fy + dy, 3, 0, 7); g.fill() }
      poly(g, [[fx - 6, fy - 8], [fx + 6, fy - 8], [fx + 4.5, fy], [fx - 4.5, fy]], '#C8683A', '#7A3A1A', 1)
    }
    if (cozy >= 2) [[0.45, 1.15, '#8FCBEF', '#F5B820'], [1.35, 2.05, '#F7D4DB', '#3E8E41']].forEach(([x0, x1, bg, dot]) => { // после части II: картины
      const fr = onR(x0, x1, 1.65, 2.35); poly(g, fr, bg, '#7A4E22', 3)
      const [cx, cy] = P((x0 + x1) / 2, 0, 1.95); g.fillStyle = dot; g.beginPath(); g.arc(cx, cy, cam.s * 0.1, 0, 7); g.fill()
      poly(g, [P(x0 + 0.05, 0, 1.68), P(x1 - 0.05, 0, 1.68), P((x0 + x1) / 2, 0, 1.95)], '#5E8F6A')
    })
    // пробковая доска «Дела»
    poly(g, onR(2.35, 3.5, 1.35, 2.4), '#CF9F62', '#7A4E22', 3)
    // дверной проём: за дверью светло
    poly(g, onR(4.25, 5.3, 0, 2.35), grad(g, P(4.25, 0, 2.35), P(5.3, 0, 0), state.evening ? [[0, '#2A3566'], [1, '#55407A']] : [[0, '#FFF6D8'], [1, '#F7DFA0']]), '#6A4A2A', 3)
    // крючок для ключа
    const [hx, hy] = P(5.66, 0, 1.5); g.fillStyle = '#8A6A48'; g.fillRect(hx - 5, hy - 2, 10, 4); g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.arc(hx, hy + 4, 2.4, 0, Math.PI); g.stroke()
    // коврик у двери и круглый ковёр под столом
    poly(g, [P(4.33, 0.6), P(5.23, 0.6), P(5.23, 1.2), P(4.33, 1.2)], '#C5553F', '#7A2E1E', 1.2)
    poly(g, [P(4.45, 0.7), P(5.11, 0.7), P(5.11, 1.1), P(4.45, 1.1)], null, '#F3C9A6', 1)
    const [rx, ry] = P(2.3, 2.7); g.fillStyle = cozy >= 1 ? '#D8ECD3' : '#EADBB8'; g.strokeStyle = cozy >= 1 ? '#3E8E41' : '#C9B58A'; g.lineWidth = 1.2
    g.beginPath(); g.ellipse(rx, ry, cam.s * 1.55, cam.s * 0.78, 0, 0, 7); g.fill(); g.stroke()
  }

  // Мебель — спрайты: рисуются один раз при раскладке
  function makeBox(name, draw) {
    const b = BOXES[name], pts = []
    for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [0, b.z + 0.1]) pts.push(P(x, y, z))
    const x0 = Math.floor(Math.min(...pts.map(p => p[0])) - 6), y0 = Math.floor(Math.min(...pts.map(p => p[1])) - 6)
    const w = Math.ceil(Math.max(...pts.map(p => p[0])) + 6) - x0, h = Math.ceil(Math.max(...pts.map(p => p[1])) + 6) - y0
    const cv = newCanvas(w * dpr, h * dpr), g = cv.getContext('2d')
    if (g) { g.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr); draw(g, b) }
    boxSprites[name] = { cv, x0, y0, w, h, b }
  }
  function makeSprites() {
    const WOOD = ['#E2B77A', '#C08A4C', '#A8723A']
    makeBox('counter', (g, b) => {
      box(g, { ...b, z1: b.z }, ['#F3E3C2', '#D7B988', '#C6A470'])
      for (const y of [1.8, 2.6, 3.4]) { g.strokeStyle = '#8A6A48'; g.lineWidth = 1; g.beginPath(); g.moveTo(...P(b.x1, y, 0.08)); g.lineTo(...P(b.x1, y, b.z - 0.06)); g.stroke() }
    })
    makeBox('table', (g, b) => {
      const leg = (x, y) => box(g, { x0: x - 0.07, x1: x + 0.07, y0: y - 0.07, y1: y + 0.07, z0: 0, z1: b.z - 0.1 }, WOOD)
      leg(b.x0 + 0.12, b.y0 + 0.12); leg(b.x1 - 0.12, b.y0 + 0.12); leg(b.x0 + 0.12, b.y1 - 0.12); leg(b.x1 - 0.12, b.y1 - 0.12)
      box(g, { ...b, z0: b.z - 0.11, z1: b.z }, cozy >= 3 ? ['#FFF8EA', '#EBD9C0', '#DCC7A8'] : ['#EBC48A', '#C08A4C', '#A8723A'])
      if (cozy >= 3) { // уют после части III: скатерть в красную клетку
        g.strokeStyle = 'rgba(224,26,60,.55)'; g.lineWidth = 1.6
        for (let x = b.x0 + 0.2; x < b.x1; x += 0.3) { g.beginPath(); g.moveTo(...P(x, b.y0, b.z)); g.lineTo(...P(x, b.y1, b.z)); g.stroke() }
        for (let y = b.y0 + 0.2; y < b.y1; y += 0.3) { g.beginPath(); g.moveTo(...P(b.x0, y, b.z)); g.lineTo(...P(b.x1, y, b.z)); g.stroke() }
      }
    })
    makeBox('console', (g, b) => box(g, { ...b, z1: b.z }, ['#CFE0F2', '#8FB2D9', '#6F96C4'], '#34507A'))
    // фишки героев: цветная подставка-конус и круглый портрет сверху
    for (const who of Object.keys(PAWN)) {
      const cv = newCanvas(120, 180), g = cv.getContext('2d'), tok = sprite(who, 128)
      const drawPawn = () => {
        if (!g) return
        g.clearRect(0, 0, 120, 180)
        const gr = g.createLinearGradient(20, 0, 100, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, PAWN[who]); gr.addColorStop(1, INK)
        g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 4; g.lineJoin = 'round'
        g.beginPath(); g.moveTo(42, 92); g.lineTo(20, 162); g.quadraticCurveTo(60, 180, 100, 162); g.lineTo(78, 92); g.closePath(); g.globalAlpha = 0.96; g.fill(); g.globalAlpha = 1; g.stroke()
        g.fillStyle = PAWN[who]; g.beginPath(); g.ellipse(60, 162, 40, 10, 0, 0, Math.PI); g.fill(); g.stroke()
        if (tok?.ok) g.drawImage(tok.cv, 6, 0, 108, 108)
        touch()
      }
      drawPawn(); if (tok && !tok.ok) tok.wait.push(drawPawn)
      pawns[who] = cv
    }
  }

  /* ───────── анимации: маленький планировщик поверх цикла сцены ───────── */
  const anim = (dur, fn) => new Promise(res => {
    if (reduced || !scene) { fn(1); res(); touch(); return }
    anims.push({ t: 0, dur, fn, res }); touch()
  })
  const pause = s => anim(s, () => {})
  const hop = (a, [x, y, z = 0], h = 0.55, dur = 0.3) => {
    const f = [a.x, a.y, a.z]
    if (x !== f[0] || y !== f[1]) a.flip = (x - y) < (f[0] - f[1])
    SND.hop()
    return anim(dur, u => { const e = ease(u); a.x = lerp(f[0], x, e); a.y = lerp(f[1], y, e); a.z = lerp(f[2], z, e) + Math.sin(u * Math.PI) * h; a.sq = u > 0.82 ? (1 - u) / 0.18 : 1 })
  }
  // идёт прыжками не длиннее ~1.3 клетки
  const go = async (a, to) => {
    const n = Math.max(1, Math.ceil(Math.hypot(to[0] - a.x, to[1] - a.y) / 1.3)), f = [a.x, a.y]
    for (let i = 1; i <= n; i++) await hop(a, [lerp(f[0], to[0], i / n), lerp(f[1], to[1], i / n), i === n ? (to[2] ?? 0) : 0], 0.42, 0.24)
  }
  const spawn = (who, [x, y, z = 0], alpha = 1) => { const a = { who, x, y, z, sq: 1, alpha, flip: false, say: '', carry: null }; actors.push(a); touch(); return a }
  const fade = (a, to, dur = 0.22) => { const f = a.alpha; return anim(dur, u => { a.alpha = lerp(f, to, u) }) }
  const drop = a => { const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); touch() }
  const burst = ([x, y], n, cols, up = 60) => {
    if (reduced) return
    for (let i = 0; i < n && parts.length < 40; i++) { const an = Math.random() * 6.28, v = 20 + Math.random() * 50; parts.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - up, t: 0, life: 0.5 + Math.random() * 0.4, r: 1.4 + Math.random() * 1.8, col: cols[i % cols.length] }) }
    touch()
  }
  const at = t => P(t.p[0], t.p[1], t.p[2] + (t.fixed ? 0 : 0.2))
  const popIn = t => { t.here = true; t.isNew = false; t.pop = 0; return anim(0.28, u => { t.pop = u < 0.6 ? u / 0.6 * 1.18 : lerp(1.18, 1, (u - 0.6) / 0.4) }) }
  const swing = (key, to, dur = 0.3) => { const f = state[key]; return anim(dur, u => { state[key] = lerp(f, to, ease(u)) }) }

  /* ───────── до разгадки: как выглядит вещь, с которой что-то случилось ───────── */
  function pre(thing, kind) {
    const t = things[thing]; if (!t) return
    if (kind === 'consume' || kind === 'take') { if (!t.fixed) t.here = false }
    else if (kind === 'bring') { if (!t.fixed) { t.here = true; t.isNew = true } }
    else if (kind === 'open') { if (thing === 'window' || thing === 'door') state[thing] = 1 }
    else if (kind === 'close') { if (thing === 'window' || thing === 'door') state[thing] = 0 }
    else if (kind === 'leave' || kind === 'come') { state.door = thing === 'door' ? 0.38 : state.door; if (thing === 'in') state.feet = true }
  }
  /** Новое дело: вещи-кандидаты подсвечены и выглядят «после происшествия». */
  function setup(list) {
    Object.values(things).forEach(t => { t.hot = false; t.isNew = false; t.here = true; t.carrier = null })
    state.door = 0; state.window = 0; state.feet = false; actors.length = 0
    list.forEach(({ thing, kind }) => { pre(thing, kind); if (things[thing]) things[thing].hot = true })
    hotT = 0; touch()
  }
  /** Тихо вернуть на место вещи-обманки. */
  function settle(list) {
    list.forEach(k => { const t = things[k]; if (!t) return; t.hot = false; t.isNew = false; if (!t.fixed && !t.here) void popIn(t); if (k === 'window' || k === 'door') void swing(k, 0); if (k === 'in') state.feet = false })
    touch()
  }

  /** Повтор «что было на самом деле»: герой подходит к вещи и делает своё дело; потом вещь встаёт на место. */
  async function replay({ thing, kind, who }) {
    const t = things[thing]; if (!t || !cam) return
    state.busy = true; t.hot = false
    const doorway = [4.78, 0.12], mat = [4.78, 0.9], mid = [4.2, 2.2]
    const cols = ['#F5B820', '#E01A3C', '#1B5FB0', '#3E8E41']
    try {
      if (kind === 'come') {
        SND.knock(); await pause(0.22); SND.door(); await swing('door', 1)
        const a = spawn(who, doorway, 0); await fade(a, 1, 0.15); await hop(a, mat, 0.6, 0.34)
        state.feet = true; sound('door'); a.say = '!'; await hop(a, mat, 0.5, 0.3); await swing('door', 0); SND.shut()
        rewards.bloom(...P(...mat), '#3E8E41'); await pause(0.35); a.say = ''; await fade(a, 0); drop(a); state.feet = false
      } else if (kind === 'leave') {
        state.door = 0.38
        const a = spawn(who, mid, 0); await fade(a, 1, 0.15); await go(a, mat); SND.door(); await swing('door', 1)
        await hop(a, doorway, 0.5, 0.3); await fade(a, 0, 0.18); drop(a); await swing('door', 0); SND.shut(); kit?.haptic?.('snap')
        rewards.bloom(...P(4.78, 0, 1.2), '#1B5FB0')
      } else if (kind === 'open' || kind === 'close') {
        state[thing] = kind === 'open' ? 0 : 1; touch()
        const a = spawn(who, mid, 0); await fade(a, 1, 0.15); await go(a, t.stand)
        await hop(a, t.stand, 0.5, 0.26); sound(kind === 'open' ? thing : 'shut'); await swing(thing, kind === 'open' ? 1 : 0, 0.34)
        burst(at(t), 8, cols); a.say = '!'; await pause(0.4); a.say = ''
        if (kind === 'open') { await swing(thing, 0, 0.3); sound('shut') } // вещь встаёт на место
        rewards.bloom(...at(t)); await fade(a, 0); drop(a)
      } else if (kind === 'bring') {
        t.here = false; t.isNew = false; touch()
        SND.door(); await swing('door', 1, 0.2)
        const a = spawn(who, doorway, 0); a.carry = t; await fade(a, 1, 0.12); await go(a, t.stand); void swing('door', 0, 0.25)
        a.carry = null; await popIn(t); sound(thing); burst(at(t), 10, cols); rewards.bloom(...at(t))
        a.say = '!'; await pause(0.4); a.say = ''; await fade(a, 0); drop(a)
      } else { // consume, take
        t.here = true; t.pop = 1; touch()
        const a = spawn(who, mid, 0); await fade(a, 1, 0.15); await go(a, t.stand)
        const top = t.on ? [t.p[0], t.p[1] + 0.02, t.p[2]] : t.stand
        if (kind === 'consume') {
          if (who === 'cat' && t.on) { a.layer = t.on; await hop(a, top, 0.7, 0.3) } else await hop(a, t.stand, 0.5, 0.24)
          SND.munch(); t.here = false; burst(at(t), 12, ['#E9A55A', '#F6C84A', '#FFF1B8'], 40); await pause(0.4)
          if (a.layer) { await hop(a, t.stand, 0.6, 0.28); a.layer = null }
        } else {
          await hop(a, t.stand, 0.5, 0.24); t.here = false; a.carry = t; sound(thing); await go(a, mid)
        }
        a.say = '!'; await pause(0.35); a.say = ''
        a.carry = null; await popIn(t); sound(thing); burst(at(t), 10, cols); rewards.bloom(...at(t)) // вещь возвращается на место
        await fade(a, 0); drop(a)
      }
    } finally { state.busy = false; state.solved++; touch() }
  }

  /** Серия из трёх: над столом загорается лампа, в окне — вечерний Батуми. */
  function glow(on) {
    if (state.lamp === on) return
    state.lamp = on; state.evening = on; scene?.repaint(); if (on) { kit?.fx?.level?.(); rewards.bloom(...P(2.35, 2.7, 1.9), '#FFD65A') }
  }
  /** «Дело закрыто»: на пробковую доску шлёпается ещё одно фото. */
  function pin(n) { state.pins = n; state.pinT = 0; tone(200, 0.1, 'sine', 0.2, 90); kit?.haptic?.('snap'); void anim(0.3, u => { state.pinT = u }) }
  /** Финал модуля: вся компания собирается за столом, под потолком загорается гирлянда. */
  async function feast() {
    setup([]); glow(true)
    const seats = [['mom', [0.95, 2.6]], ['nino', [1.9, 4.05]], ['boy', [2.9, 4.05]], ['cat', [3.8, 2.7]]]
    for (const [who, to] of seats) { const a = spawn(who, [4.6, 2.6], 0); void fade(a, 1, 0.12); await go(a, to); a.say = '!'; later(() => { a.say = ''; touch() }, 500) }
    state.feast = 1; touch(); await pause(0.2)
    rewards.garland(P(0, 4.9, 2.9), P(0, 0.1, 2.9), 9); rewards.garland(P(0.1, 0, 2.9), P(5.9, 0, 2.9), 10)
    later(() => rewards.confettiOver(), 500)
    for (let i = 0; i < 3; i++) { await Promise.all(actors.map(a => hop(a, [a.x, a.y], 0.45, 0.26))); await pause(0.12) }
  }

  /* ───────── кадр ───────── */
  const inFront = (x, y, b) => x >= b.x1 || y >= b.y1
  function drawThing(g, t) {
    if (t.fixed) return
    const s = cam.s * t.size * (t.pop ?? 1), [X, Y] = P(t.p[0], t.p[1], t.p[2])
    const sp = t.here ? sprite(t.ic) : t.gone ? sprite(t.gone) : null
    if (sp?.ok) g.drawImage(sp.cv, X - s / 2, Y - s * 0.86, s, s)
    else if (!t.here && !t.wall) { g.strokeStyle = 'rgba(42,31,24,.4)'; g.setLineDash([3, 3]); g.lineWidth = 1.2; g.beginPath(); g.ellipse(X, Y - 2, s * 0.36, s * 0.16, 0, 0, 7); g.stroke(); g.setLineDash([]) }
  }
  function drawHot(g, t, time) {
    const [X, Y] = at(t), pulse = hotT < 2.4 ? 0.5 + 0.5 * Math.sin(hotT * 7.8) : 1, r = cam.s * (t.fixed ? 0.55 : 0.5)
    g.globalAlpha = 0.35 + 0.5 * pulse; g.strokeStyle = '#F5B820'; g.lineWidth = 3
    g.beginPath(); g.ellipse(X, Y + (t.fixed ? 0 : cam.s * 0.12), r * (0.92 + 0.1 * pulse), r * (t.fixed ? 0.9 : 0.5) * (0.92 + 0.1 * pulse), 0, 0, 7); g.stroke(); g.globalAlpha = 1
    // метка «?» над вещью
    const ty = Y - cam.s * (t.fixed ? 0.75 : 0.72) - (hotT < 2.4 ? Math.abs(Math.sin(hotT * 3.9)) * 4 : 0)
    g.fillStyle = '#F5B820'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(X, ty, 8.5, 0, 7); g.fill(); g.stroke()
    g.fillStyle = INK; g.font = '800 12px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', X, ty + 0.5)
    if (t.isNew && hotT < 2.4) { g.fillStyle = '#fff'; g.beginPath(); g.arc(X + r * 0.7, Y - r * 0.6, 2 + pulse * 1.5, 0, 7); g.fill() }
  }
  function drawActor(g, a) {
    const [X, Y] = P(a.x, a.y, a.z), [GX, GY] = P(a.x, a.y, a.layer ? BOXES[a.layer].z : 0), k = cam.s / 46
    g.globalAlpha = 0.2 * a.alpha; g.fillStyle = '#0E2850'; g.beginPath(); g.ellipse(GX, GY, 13 * k, 4.5 * k, 0, 0, 7); g.fill()
    g.globalAlpha = a.alpha
    const w = 40 * k, h = 60 * k * (0.86 + 0.14 * a.sq)
    if (a.who === 'bombora') isoBombora().draw(g, X, Y, a.flip ? 1 : 0, 0, k * 1.35)
    else if (a.flip) { g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(pawns[a.who], -w / 2, Y - h + 4 * k, w, h); g.restore() }
    else g.drawImage(pawns[a.who], X - w / 2, Y - h + 4 * k, w, h)
    if (a.carry) { const sp = sprite(a.carry.ic), s = cam.s * a.carry.size * 0.8; if (sp?.ok) g.drawImage(sp.cv, X - s / 2, Y - h - s * 0.55, s, s) }
    if (a.say) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(X + 15 * k, Y - h - 2, 8, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#E01A3C'; g.font = '800 12px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.say, X + 15 * k, Y - h - 1.5) }
    g.globalAlpha = 1
  }
  function frame(g, dt, time) {
    let moving = false
    // планировщик
    for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt; const u = Math.min(1, a.t / a.dur); a.fn(u); if (u >= 1) { anims.splice(i, 1); a.res() } }
    if (anims.length) moving = true
    const hots = Object.values(things).filter(t => t.hot)
    if (hots.length && hotT < 2.4) { hotT += dt; moving = true }
    // створки окна (петли по краям, открываются в комнату)
    const W0 = 1.5, W1 = 3.5, Z0 = 1.15, Z1 = 2.6, half = 1, th = state.window * 1.25, sx = Math.sin(th) * half, cy = Math.cos(th) * half
    for (const [h0, dir] of [[W0, 1], [W1, -1]]) {
      const q = [P(0, h0, Z0), P(sx, h0 + dir * cy, Z0), P(sx, h0 + dir * cy, Z1), P(0, h0, Z1)]
      poly(g, q, state.evening ? 'rgba(160,180,230,.28)' : 'rgba(255,255,255,.34)', '#7A4E22', 2.4)
    }
    // дверь: петли слева, открывается в комнату
    const dth = state.door * 1.35, dx = 4.25 + Math.cos(dth) * 1.05, dy = Math.sin(dth) * 1.05
    poly(g, [P(4.25, 0, 0), P(dx, dy, 0), P(dx, dy, 2.35), P(4.25, 0, 2.35)], '#B9793F', '#6A3F1C', 1.8)
    poly(g, [P(lerp(4.25, dx, 0.15), lerp(0, dy, 0.15), 1.3), P(lerp(4.25, dx, 0.85), lerp(0, dy, 0.85), 1.3), P(lerp(4.25, dx, 0.85), lerp(0, dy, 0.85), 2.1), P(lerp(4.25, dx, 0.15), lerp(0, dy, 0.15), 2.1)], '#CE9254', '#6A3F1C', 1)
    const [kx, ky] = P(lerp(4.25, dx, 0.86), lerp(0, dy, 0.86), 1.08); g.fillStyle = '#F5B820'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(kx, ky, 2.6, 0, 7); g.fill(); g.stroke()
    // следы на коврике: кто-то пришёл
    if (state.feet) { g.fillStyle = 'rgba(42,31,24,.55)'; for (const [fx, fy] of [[4.69, 0.78], [4.87, 0.98]]) { const [X, Y] = P(fx, fy); g.beginPath(); g.ellipse(X, Y, 3.6, 2, 0.5, 0, 7); g.fill() } }
    // фото на пробковой доске
    for (let i = 0; i < Math.min(state.pins, 8); i++) {
      const last = i === state.pins - 1, u = last ? state.pinT : 1, [X, Y] = P(2.55 + (i % 4) * 0.25, 0, 2.15 - Math.floor(i / 4) * 0.42), s = cam.s * 0.2 * (last ? lerp(2.2, 1, ease(u)) : 1)
      g.save(); g.translate(X, Y); g.rotate(((i * 37) % 9 - 4) * 0.04); g.globalAlpha = last ? u : 1
      g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1; g.fillRect(-s / 2, -s / 2, s, s * 1.15); g.strokeRect(-s / 2, -s / 2, s, s * 1.15)
      g.fillStyle = ['#C9DBF0', '#F7D4DB', '#D8ECD3', '#F9EAC1'][i % 4]; g.fillRect(-s / 2 + 1.5, -s / 2 + 1.5, s - 3, s * 0.8 - 1.5)
      g.fillStyle = '#E01A3C'; g.beginPath(); g.arc(0, -s / 2, 1.8, 0, 7); g.fill(); g.restore(); g.globalAlpha = 1
    }
    // ключ на крючке
    const wall = Object.values(things).filter(t => t.wall); wall.forEach(t => { drawThing(g, t); if (t.hot) drawHot(g, t, time) })
    // мебель, вещи на ней и герои — по глубине
    const order = ['counter', 'table', 'console']
    const free = Object.values(things).filter(t => !t.on && !t.wall && !t.fixed)
    const pts = [...free.map(t => ({ t, x: t.p[0], y: t.p[1] })), ...actors.filter(a => !a.layer).map(a => ({ a, x: a.x, y: a.y }))].sort((p, q) => (p.x + p.y) - (q.x + q.y))
    const slot = p => { const i = order.findIndex(n => !inFront(p.x, p.y, BOXES[n])); return i < 0 ? order.length : i }
    const drawPt = p => { if (p.t) { drawThing(g, p.t); if (p.t.hot) drawHot(g, p.t, time) } else drawActor(g, p.a) }
    for (let i = 0; i <= order.length; i++) {
      pts.filter(p => slot(p) === i).forEach(drawPt)
      const n = order[i]; if (!n) break
      const b = boxSprites[n]; if (b) g.drawImage(b.cv, b.x0, b.y0, b.w, b.h)
      Object.values(things).filter(t => t.on === n).sort((p, q) => (p.p[0] + p.p[1]) - (q.p[0] + q.p[1])).forEach(t => { drawThing(g, t); if (t.hot) drawHot(g, t, time) })
      actors.filter(a => a.layer === n).forEach(a => drawActor(g, a))
    }
    for (const k of ['window', 'door', 'in']) if (things[k].hot) drawHot(g, things[k], time)
    // лампа над столом
    const [lx, ly] = P(2.35, 2.7, 1.95), [, ty] = P(2.35, 2.7, ROOM.up + 0.1)
    g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(lx, ty); g.lineTo(lx, ly - 10); g.stroke()
    if (state.lamp) { const gl = g.createRadialGradient(lx, ly + 6, 2, lx, ly + 6, cam.s * 1.5); gl.addColorStop(0, 'rgba(255,214,90,.55)'); gl.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = gl; g.fillRect(lx - cam.s * 1.5, ly - cam.s, cam.s * 3, cam.s * 2.6) }
    poly(g, [[lx - 6, ly - 10], [lx + 6, ly - 10], [lx + 15, ly + 4], [lx - 15, ly + 4]], state.lamp ? '#FFD65A' : '#E8DEC5', INK, 1.6)
    if (state.lamp) { g.fillStyle = '#FFF6D0'; g.beginPath(); g.ellipse(lx, ly + 4, 9, 3, 0, 0, 7); g.fill() }
    // частицы
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt; if (p.t >= p.life) { parts.splice(i, 1); continue }
      p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt
      g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill()
    }
    g.globalAlpha = 1
    return moving || parts.length > 0
  }

  /* ───────── кнопки вещей поверх холста ───────── */
  const btns = {}
  for (const k of Object.keys(THINGS)) {
    const b = document.createElement('button'); b.className = 'pw-hit'; b.type = 'button'; b.dataset.thing = k; b.disabled = true; b.setAttribute('aria-label', k)
    host.append(b); btns[k] = b
  }
  function placeBtns() {
    for (const [k, b] of Object.entries(btns)) {
      const t = things[k], [X, Y] = at(t), r = Math.max(22, cam.s * (k === 'door' ? 0.62 : 0.5))
      b.style.left = `${X - r}px`; b.style.top = `${Y - r - (t.fixed ? 0 : cam.s * 0.14)}px`; b.style.width = b.style.height = `${r * 2}px`
    }
  }

  scene = createScene(host, {
    reduced,
    layout(size) { dpr = size.dpr; cam = isoCamera(size.W, size.H, { w: ROOM.w, d: ROOM.d, up: ROOM.up + 0.3, sin: 0.6, pad: 9 }) },
    paint(g) { if (!boxSprites.table || boxSprites._s !== cam.s) { makeSprites(); boxSprites._s = cam.s; placeBtns() } paint(g) },
    frame,
  })
  rewards = makeRewards(scene, { fx: kit?.fx })
  const api = {
    el: host, scene, btns, things, setup, settle, replay, glow, pin, feast,
    /** Точка вещи на экране сцены (для руки-подсказки и наград). */
    at: k => at(things[k]),
    confetti: () => rewards.confettiOver(),
    pose: () => ({ door: state.door, window: state.window, lamp: state.lamp, actors: actors.map(a => ({ who: a.who, x: a.x, y: a.y })) }),
    state: () => ({ solved: state.solved, pins: state.pins, busy: state.busy, evening: state.evening, cozy, feast: state.feast, hot: Object.values(things).filter(t => t.hot).map(t => t.k) }),
    destroy() { scene.destroy(); Object.values(btns).forEach(b => b.remove()); if (window.__scene === api) delete window.__scene },
  }
  try { window.__scene = api } catch {}
  return api
}
