// @ts-nocheck — рисование на canvas, по образцу engine.ts.
// Диорама такси для уроков 6–10 модуля «По городу» (перенос из лаборатории motion-lab: taxi-to-sea/03-diorama).
// Батуми как модель для настольной игры: земля, дальние кварталы и море рисуются один раз в большой canvas;
// кварталы урока (кафе, аптека, банк…) — заранее нарисованные спрайты домов с вывеской-кружком; такси —
// маленькая объёмная модель: поворот по дуге, крен на пружинах, поворотник, стоп-сигналы; ошибка — гудок и дым.
// Камера стоит на месте и показывает все девять мест сразу: место выбирают тапом по дому.
// Логику урока (что спрашивать, как проверять) знает engine.ts; здесь только картинка и движение.

// ───────── Улицы: шаг квартала, полосы, стоп-линии ─────────
export const B = 150, HW = 21, LANE = 10.5, SW = 8, FH = 12
export const STOP = HW + 21                       // от центра перекрёстка до середины машины на стоп-линии
export const HV = [[0, -1], [1, 0], [0, 1], [-1, 0]] // куда смотрит машина: север, восток, юг, запад
const CK = 1.1                                   // модель такси из лаборатории, чуть меньше
const right = h => [-h[1], h[0]]
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k]
export const stopPos = (C, h) => add(add(C, h, -STOP), right(h), LANE)

export function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Один перегон: от стоп-линии (или от того места, где стоит машина) через перекрёсток C с поворотом dir
// (-1 налево, 0 прямо, 1 направо) до стоп-линии следующего перекрёстка. Поворот — дуга: направо тесная, налево широкая.
export function leg(from, C, h, dir) {
  const h2 = dir === 0 ? h : dir === 1 ? right(h) : [h[1], -h[0]]
  const e1 = add(add(C, h, -HW), right(h), LANE)
  const e2 = add(add(C, h2, HW), right(h2), LANE)
  const segs = [{ type: 'line', a: from, b: e1 }]
  if (dir === 0) segs.push({ type: 'line', a: e1, b: e2 })
  else {
    const r = dir === 1 ? HW - LANE : HW + LANE, k = 0.5523 * r
    segs.push({ type: 'bez', a: e1, c1: add(e1, h, k), c2: add(e2, h2, -k), b: e2, cap: dir === 1 ? 44 : 60 })
  }
  const C2 = add(C, h2, B)
  segs.push({ type: 'line', a: e2, b: stopPos(C2, h2) })
  return { segs, C2, h2 }
}

function point(sg, t) {
  if (sg.type === 'line') return [sg.a[0] + (sg.b[0] - sg.a[0]) * t, sg.a[1] + (sg.b[1] - sg.a[1]) * t]
  const u = 1 - t, { a, c1, c2, b } = sg
  return [u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0],
    u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]]
}

// Путь — точки через ~1.5 единицы, у каждой скорость (разгон и торможение физичные) и время.
// at(t) → { x, y, ang, v, acc, steer }
export function plan(segs, { vmax = 125, acc = 200, vmin = 5 } = {}) {
  const P = []
  for (const sg of segs) {
    const len = sg.type === 'line' ? Math.hypot(sg.b[0] - sg.a[0], sg.b[1] - sg.a[1]) : 1.2 * Math.hypot(sg.b[0] - sg.a[0], sg.b[1] - sg.a[1])
    const n = Math.max(2, Math.ceil(len / 1.5))
    for (let i = P.length ? 1 : 0; i <= n; i++) { const p = point(sg, i / n); P.push({ x: p[0], y: p[1], cap: sg.cap ?? vmax }) }
  }
  let s = 0
  P.forEach((p, i) => { if (i) s += Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y); p.s = s })
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 2)], b = P[Math.min(P.length - 1, i + 2)]
    p.ang = Math.atan2(b.y - a.y, b.x - a.x); p.v = Math.min(vmax, p.cap)
  })
  P[0].v = 0; P[P.length - 1].v = 0
  for (let i = 1; i < P.length; i++) P[i].v = Math.min(P[i].v, Math.sqrt(P[i - 1].v ** 2 + 2 * acc * (P[i].s - P[i - 1].s)))
  for (let i = P.length - 2; i >= 0; i--) P[i].v = Math.min(P[i].v, Math.sqrt(P[i + 1].v ** 2 + 2 * acc * 1.25 * (P[i + 1].s - P[i].s)))
  let t = 0
  P.forEach((p, i) => { if (i) t += (p.s - P[i - 1].s) / Math.max(vmin, (p.v + P[i - 1].v) / 2); p.t = t })
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 3)]
    let d = b.ang - a.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI
    p.steer = (b.s - a.s) > 0 ? d / (b.s - a.s) : 0
  })
  const T = t
  function at(time) {
    if (time <= 0) return { ...P[0], acc: 0 }
    if (time >= T) return { ...P[P.length - 1], v: 0, acc: 0 }
    let lo = 0, hi = P.length - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].t <= time) lo = m; else hi = m }
    const A = P[lo], Bp = P[hi], f = (time - A.t) / Math.max(1e-6, Bp.t - A.t)
    let da = Bp.ang - A.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI
    return { x: A.x + (Bp.x - A.x) * f, y: A.y + (Bp.y - A.y) * f, ang: A.ang + da * f, v: A.v + (Bp.v - A.v) * f, acc: (Bp.v - A.v) / Math.max(1e-6, Bp.t - A.t), steer: A.steer }
  }
  return { at, T, P }
}

// Пружина (как spring в лаборатории): крен и клевок кузова
function spring(value, stiffness, damping) {
  return { value, target: value, velocity: 0, step(dt) {
    const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n
    for (let i = 0; i < n; i++) { const a = -stiffness * (this.value - this.target) - damping * this.velocity; this.velocity += a * h; this.value += this.velocity * h }
  } }
}

// ───────── Камера: вся доска 3×3 влезает по ширине; на высоком экране смотрим круче сверху ─────────
// Смотрим с юго-востока. Наклон от изометрии (sin 0.58) до крутого (0.78): чем круче, тем меньше дома
// закрывают дорогу за собой (0.78 — предел: круче дома становятся плоскими). Угловые перекрёстки чуть за краем — к ним камера подъезжает сама (PAN).
const A = Math.SQRT1_2
export const PAN = 44, VM = 90 // запас земли вбок (камера подъезжает) и по высоте (экран вытянулся — город просто сдвигается)
export function camera(W, H) {
  const ext = 3 * B - 2 * HW + 14, top = -60, bot = 6 * B + 60, up = 64
  let s = (W / 2 - 2) / (ext * A)
  const need = (k, sn) => (bot - top) * A * sn * k + up * Math.sqrt(1 - sn * sn) * k
  let SIN = 0.78
  while (SIN > 0.58 && need(s, SIN) > H - 6) SIN -= 0.01
  if (need(s, SIN) > H - 6) s = (H - 6) / need(1, SIN)
  const COS = Math.sqrt(1 - SIN * SIN)
  const ox = W / 2, oy = (H - need(s, SIN)) / 2 + up * COS * s - top * A * SIN * s
  const P = (x, y, z = 0) => [ox + (x - y) * A * s, oy + ((x + y) * A * SIN - z * COS) * s]
  // обратно: точка экрана → мир на земле
  const inv = (X, Y) => { const u = (X - ox) / (A * s), v = (Y - oy) / (A * SIN * s); return [(u + v) / 2, (v - u) / 2] }
  return { W, H, s, ox, oy, P, inv, SIN, COS }
}

// ───────── Цвета (палитра приложения) ─────────
const INK = '#15100A'
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const shade = (h, k) => '#' + hex(h).map(c => Math.round(Math.max(0, Math.min(255, k > 0 ? c + (255 - c) * k : c * (1 + k)))).toString(16).padStart(2, '0')).join('')
const PASTEL = ['#F9EAC1', '#F7D4DB', '#C9DBF0', '#FDFAEF', '#DCEBD2', '#F3D9B5', '#EBD9F0', '#F5C9A8']
const TERRA = ['#C9583A', '#B8553F', '#D0683F']
const SHUT = ['#2E8B57', '#1B5FB0', '#8A5A3B', '#3F7F6E']
const AWN = ['#E01A3C', '#1B5FB0', '#2E8B57', '#C68F10']
const FILL = { paper: '#FFFDF6', white: '#fff', ink: INK, gold: '#F5B820', ruby: '#E01A3C', navy: '#1B5FB0', navyw: '#C9DBF0', leafw: '#D8ECD3', leaf: '#3E8E41', road: '#DCD2BA', dough: '#F3E3C3', cheese: '#F7C948', coffee: '#6B3F1D', amber: '#E9A23B', wine: '#9E1B3A', glass: '#EAF3F8' }

// Иконка места (та же, что в уроке) → картинка для canvas: классы f-* превращаем в заливку
function iconImage(svg) {
  const s = svg.replace(/class="([^"]*)"/g, (_, cls) => cls.split(/\s+/).map(c => c === 'ns' ? 'stroke="none"' : FILL[c.replace(/^f-/, '')] ? `fill="${FILL[c.replace(/^f-/, '')]}"` : '').join(' '))
    .replace(/currentColor/g, INK).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ')
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  return img
}

// ───────── Рисование: всё в экранных координатах камеры ─────────
function polyOn(g) {
  return (ps, fill, stroke, lw = 1.2) => {
    g.beginPath(); ps.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath()
    if (fill) { g.fillStyle = fill; g.fill() }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke() }
  }
}

// Дом-коробка: освещённая южная стена, тёмная восточная, черепица или плоская крыша, окна, ставни, балконы, маркиза
function paintBox(g, cam, b) {
  const { x0, y0, x1, y1, h } = b, P = cam.P, s = cam.s, poly = polyOn(g)
  const lit = b.color, dark = shade(b.color, -0.2)
  poly([P(x1, y0), P(x1 + h * .45, y0 + h * .12), P(x1 + h * .45, y1 + h * .12), P(x1, y1)], 'rgba(14,50,100,.2)')
  poly([P(x1, y0), P(x1, y1), P(x1, y1, h), P(x1, y0, h)], dark, INK)
  poly([P(x0, y1), P(x1, y1), P(x1, y1, h), P(x0, y1, h)], lit, INK)
  poly([P(x0, y1), P(x1, y1), P(x1, y1, 2.5), P(x0, y1, 2.5)], shade(lit, -0.3))
  const floors = Math.max(1, Math.round(h / FH)), sw = x1 - x0, ew = y1 - y0
  const win = (wall, u0, u1, z0, z1, glass) => {
    const pt = (u, z) => (wall === 's' ? P(u, y1, z) : P(x1, u, z))
    poly([pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)], glass, INK, .7)
  }
  const ns = Math.max(1, Math.floor(sw / 10)), ne = Math.max(1, Math.floor(ew / 10))
  if (b.columns) {
    // колонны и фронтон: банк, музей
    const n = Math.max(3, Math.floor(sw / 8))
    for (let k = 0; k <= n; k++) { const u = x0 + 3 + k * (sw - 6) / n; poly([P(u - 1.3, y1 + .3, 2.5), P(u + 1.3, y1 + .3, 2.5), P(u + 1.3, y1 + .3, h - 4), P(u - 1.3, y1 + .3, h - 4)], '#FFFDF6', INK, .6) }
    poly([P(x0, y1 + .3, h - 4), P(x1, y1 + .3, h - 4), P(x1, y1 + .3, h - 1), P(x0, y1 + .3, h - 1)], shade(lit, -0.15), INK, .7)
    for (let k = 0; k < ne; k++) for (let f = 0; f < floors; f++) win('e', y0 + (k + .25) * ew / ne, y0 + (k + .75) * ew / ne, f * FH + 4, f * FH + 9, '#2C4266')
  } else {
    for (let f = (b.shop ? 1 : 0); f < floors; f++) {
      const z0 = f * FH + 3.5, z1 = f * FH + 9
      for (let k = 0; k < ns; k++) {
        const u0 = x0 + (k + .25) * sw / ns, u1 = x0 + (k + .75) * sw / ns
        if (b.old && f > 0) {
          const su = (u1 - u0) * .45
          poly([P(u0 - su, y1, z0), P(u0, y1, z0), P(u0, y1, z1), P(u0 - su, y1, z1)], b.shutter, INK, .5)
          poly([P(u1, y1, z0), P(u1 + su, y1, z0), P(u1 + su, y1, z1), P(u1, y1, z1)], b.shutter, INK, .5)
        }
        win('s', u0, u1, z0, z1, (k + f) % 3 ? '#35507A' : '#4A6A94')
        if (b.old && f > 0 && (k + f) % 2 === 0) {
          const d = 3.5, bz = f * FH + 2, rail = b.wood ? '#7A4A2C' : INK
          poly([P(u0 - 1.5, y1, bz), P(u1 + 1.5, y1, bz), P(u1 + 1.5, y1 + d, bz), P(u0 - 1.5, y1 + d, bz)], shade(lit, -0.25), INK, .6)
          poly([P(u0 - 1.5, y1 + d, bz), P(u1 + 1.5, y1 + d, bz), P(u1 + 1.5, y1 + d, bz + 3.6), P(u0 - 1.5, y1 + d, bz + 3.6)], b.wood ? 'rgba(201,144,100,.8)' : 'rgba(255,255,255,.2)', rail, .7)
        }
      }
      for (let k = 0; k < ne; k++) win('e', y0 + (k + .25) * ew / ne, y0 + (k + .75) * ew / ne, z0, z1, (k + f) % 2 ? '#2C4266' : '#3A5578')
    }
  }
  if (b.clock) {
    // часы на фасаде вокзала
    const c = P((x0 + x1) / 2, y1 + .3, h * .62), r = Math.max(3, 5 * s)
    g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.ellipse(c[0], c[1], r, r * 1.05, 0, 0, 7); g.fill(); g.stroke()
    g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0], c[1] - r * .7); g.moveTo(c[0], c[1]); g.lineTo(c[0] + r * .5, c[1] + r * .1); g.stroke()
    const n = Math.max(2, Math.floor(sw / 12))
    for (let k = 0; k < n; k++) { const u0 = x0 + 4 + k * (sw - 8) / n, u1 = u0 + (sw - 8) / n * .7; poly([P(u0, y1, 2.5), P(u1, y1, 2.5), P(u1, y1, h * .4), P(u0, y1, h * .4)], '#4A6A94', INK, .6) }
  }
  if (b.shop) {
    const u0 = x0 + 2.5, u1 = x1 - 2.5
    poly([P(u0, y1, 1.5), P(u1, y1, 1.5), P(u1, y1, 8), P(u0, y1, 8)], '#F3C76B', INK, .7)
    const n = Math.max(3, Math.round((u1 - u0) / 4.5))
    for (let k = 0; k < n; k++) { const a = u0 + k * (u1 - u0) / n, bb = u0 + (k + 1) * (u1 - u0) / n; poly([P(a, y1, 10), P(bb, y1, 10), P(bb, y1 + 5, 7.5), P(a, y1 + 5, 7.5)], k % 2 ? '#FDFAEF' : b.awning) }
    poly([P(u0, y1, 10), P(u1, y1, 10), P(u1, y1 + 5, 7.5), P(u0, y1 + 5, 7.5)], null, INK, .8)
  } else if (!b.columns && !b.clock) {
    const uc = (x0 + x1) / 2
    poly([P(uc - 2.5, y1, 1), P(uc + 2.5, y1, 1), P(uc + 2.5, y1, 8), P(uc - 2.5, y1, 8)], '#8A5A3B', INK, .7)
  }
  poly([P(x0 - 1, y1 + 1, h - 2), P(x1 + 1, y1 + 1, h - 2), P(x1 + 1, y1 + 1, h), P(x0 - 1, y1 + 1, h)], shade(lit, -0.3), INK, .6)
  if (b.roof === 'hip') {
    const rh = Math.min(sw, ew) * .32, r = b.roofColor
    const ridge = sw >= ew ? [[x0 + ew / 2, (y0 + y1) / 2], [x1 - ew / 2, (y0 + y1) / 2]] : [[(x0 + x1) / 2, y0 + sw / 2], [(x0 + x1) / 2, y1 - sw / 2]]
    const R1 = P(ridge[0][0], ridge[0][1], h + rh), R2 = P(ridge[1][0], ridge[1][1], h + rh)
    const Aa = P(x0, y0, h), Bp = P(x1, y0, h), Cc = P(x1, y1, h), D = P(x0, y1, h)
    poly([Aa, Bp, R2, R1], shade(r, -0.1), INK, .9)
    poly([Aa, D, R1], shade(r, 0.15), INK, .9)
    poly([Bp, Cc, R2], shade(r, -0.28), INK, .9)
    poly([D, Cc, R2, R1], shade(r, 0.08), INK, .9)
    g.strokeStyle = shade(r, -0.35); g.lineWidth = .5
    for (let t = .25; t < 1; t += .25) { const a = [D[0] + (R1[0] - D[0]) * t, D[1] + (R1[1] - D[1]) * t], bb = [Cc[0] + (R2[0] - Cc[0]) * t, Cc[1] + (R2[1] - Cc[1]) * t]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.stroke() }
    g.strokeStyle = shade(r, 0.5); g.lineWidth = 1.2; g.beginPath(); g.moveTo(R1[0], R1[1]); g.lineTo(R2[0], R2[1]); g.stroke()
    if (b.chimney) { const cx = x0 + sw * .3, cy = y0 + ew * .35; poly([P(cx, cy + 3, h + rh * .7), P(cx + 3, cy + 3, h + rh * .7), P(cx + 3, cy + 3, h + rh + 5), P(cx, cy + 3, h + rh + 5)], '#B8553F', INK, .6) }
  } else {
    const roof = b.roofColor && b.roof === 'flat-color' ? b.roofColor : shade(lit, 0.2)
    poly([P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)], roof, INK, 1.1)
    poly([P(x0 + 2, y0 + 2, h), P(x1 - 2, y0 + 2, h), P(x1 - 2, y1 - 2, h), P(x0 + 2, y1 - 2, h)], shade(roof, -0.12), shade(roof, -0.35), .5)
    if (b.kit) {
      const rnd = mulberry(Math.round(x0 * 7 + y0 * 13))
      for (let k = 0; k < 2; k++) {
        const px = x0 + 4 + rnd() * (sw - 12), py = y0 + 4 + rnd() * (ew - 12)
        if (rnd() < .5) { const c0 = P(px + 3, py + 3, h), r0 = 3 * s; g.fillStyle = '#E9EEF2'; g.strokeStyle = INK; g.lineWidth = .7; g.beginPath(); g.ellipse(c0[0], c0[1] - 4 * s, r0 * 1.2, r0 * .6, 0, 0, 7); g.rect(c0[0] - r0 * 1.2, c0[1] - 4 * s, r0 * 2.4, 4 * s); g.fill(); g.stroke() }
        else poly([P(px, py, h + 1), P(px + 8, py, h + 1), P(px + 8, py + 5, h + 4), P(px, py + 5, h + 4)], '#2C4E86', INK, .6)
      }
    }
    if (b.pool) poly([P(x0 + 4, y0 + 4, h), P(x1 - 4, y0 + 4, h), P(x1 - 4, y0 + (y1 - y0) * .45, h), P(x0 + 4, y0 + (y1 - y0) * .45, h)], '#5DB7D9', INK, .7)
    if (b.cross) {
      // зелёный крест аптеки на крыше — без надписей
      const c = P(x1 - 6, y1 - 6, h + 9), k = Math.max(1.6, 2.6 * s)
      g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); const c0 = P(x1 - 6, y1 - 6, h); g.moveTo(c0[0], c0[1]); g.lineTo(c[0], c[1] + 3 * k); g.stroke()
      g.fillStyle = '#2E8B57'; g.lineWidth = .9; g.beginPath(); g.rect(c[0] - k, c[1] - 3 * k, 2 * k, 6 * k); g.rect(c[0] - 3 * k, c[1] - k, 6 * k, 2 * k); g.fill(); g.stroke()
      g.fillStyle = '#2E8B57'; g.fillRect(c[0] - k + .6, c[1] - k - .4, 2 * k - 1.2, 2 * k + .8)
    }
  }
  if (b.pyramid) {
    // шатёр часовой башни
    const top = P((x0 + x1) / 2, (y0 + y1) / 2, h + 12)
    poly([P(x0, y1, h), P(x1, y1, h), top], '#F5B820', INK, .8)
    poly([P(x1, y0, h), P(x1, y1, h), top], '#C68F10', INK, .8)
    const c = P((x0 + x1) / 2, y1 + .3, h - 6), r = Math.max(2.4, 3.4 * s)
    g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = .9; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); g.stroke()
  }
}

function paintTree(g, cam, x, y, r) {
  const [X, Y] = cam.P(x, y), k = cam.s * r
  g.fillStyle = 'rgba(14,50,100,.2)'; g.beginPath(); g.ellipse(X + k * .6, Y, k * 1.1, k * .5, 0, 0, 7); g.fill()
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - k * 1.3); g.stroke()
  g.strokeStyle = '#8A5A3B'; g.lineWidth = 1.6; g.stroke()
  const blobs = [[0, -2, 1], [-.75, -1.65, .72], [.75, -1.65, .72], [-.35, -2.6, .7], [.45, -2.5, .66]].map(([a, b, q]) => [X + a * k, Y + b * k, q * k])
  blobs.forEach(([bx, by, rr]) => { g.fillStyle = INK; g.beginPath(); g.arc(bx, by, rr + 1.2, 0, 7); g.fill() })
  blobs.forEach(([bx, by, rr]) => { g.fillStyle = '#5E9E4E'; g.beginPath(); g.arc(bx, by, rr, 0, 7); g.fill() })
  blobs.forEach(([bx, by, rr]) => { g.fillStyle = '#3F7F45'; g.beginPath(); g.arc(bx + rr * .3, by + rr * .3, rr * .55, 0, 7); g.fill() })
  blobs.slice(0, 4).forEach(([bx, by, rr]) => { g.fillStyle = '#8CC46A'; g.beginPath(); g.arc(bx - rr * .3, by - rr * .35, rr * .38, 0, 7); g.fill() })
}

function paintFountain(g, cam, x, y, r) {
  const P = cam.P, k = cam.s, [X, Y] = P(x, y)
  g.fillStyle = '#E8DCC0'; g.strokeStyle = INK; g.lineWidth = 1.1
  g.beginPath(); g.ellipse(X, Y - 2 * k, r * A * k * 1.4, r * A * cam.SIN * k * 1.4, 0, 0, 7); g.fill(); g.stroke()
  g.fillStyle = '#7EC2D2'; g.beginPath(); g.ellipse(X, Y - 2.4 * k, r * A * k * 1.1, r * A * cam.SIN * k * 1.1, 0, 0, 7); g.fill()
  g.strokeStyle = '#FDFAEF'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X, Y - 3 * k); g.quadraticCurveTo(X - 3 * k, Y - 14 * k, X - 6 * k, Y - 4 * k); g.moveTo(X, Y - 3 * k); g.quadraticCurveTo(X + 3 * k, Y - 14 * k, X + 6 * k, Y - 4 * k); g.stroke()
}

function paintStall(g, cam, b) {
  const { x0, y0, x1, y1 } = b, P = cam.P, poly = polyOn(g)
  // прилавок с фруктами
  poly([P(x0, y1), P(x1, y1), P(x1, y1, 5), P(x0, y1, 5)], '#C9905F', INK, .8)
  poly([P(x1, y0), P(x1, y1), P(x1, y1, 5), P(x1, y0, 5)], '#A8713F', INK, .8)
  poly([P(x0, y0, 5), P(x1, y0, 5), P(x1, y1, 5), P(x0, y1, 5)], '#E8C48F', INK, .8)
  const fr = ['#E9A23B', '#3E8E41', '#E01A3C', '#F5B820']
  for (let k = 0; k < 6; k++) { const p = P(x0 + 3 + (k % 3) * (x1 - x0 - 6) / 2, y0 + 3 + Math.floor(k / 3) * (y1 - y0 - 6), 6); g.fillStyle = fr[(k + b.n) % 4]; g.beginPath(); g.arc(p[0], p[1], Math.max(1.4, 2 * cam.s), 0, 7); g.fill() }
  // полосатая крыша-навес на столбиках
  g.strokeStyle = INK; g.lineWidth = 1
  for (const [x, y] of [[x0, y1], [x1, y1], [x1, y0]]) { const a = P(x, y, 5), c = P(x, y, 13); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke() }
  const n = 4
  for (let k = 0; k < n; k++) { const a = x0 - 1 + k * (x1 - x0 + 2) / n, c = x0 - 1 + (k + 1) * (x1 - x0 + 2) / n; poly([P(a, y0 - 1, 15), P(c, y0 - 1, 15), P(c, y1 + 2, 12), P(a, y1 + 2, 12)], k % 2 ? '#FDFAEF' : b.col) }
  poly([P(x0 - 1, y0 - 1, 15), P(x1 + 1, y0 - 1, 15), P(x1 + 1, y1 + 2, 12), P(x0 - 1, y1 + 2, 12)], null, INK, .9)
}

function paintUmb(g, cam, x, y, col) {
  const [X, Y] = cam.P(x, y), k = cam.s
  g.fillStyle = '#FDFAEF'; g.strokeStyle = INK; g.lineWidth = .8; g.beginPath(); g.ellipse(X, Y - 4 * k, 5 * k, 2.5 * k, 0, 0, 7); g.fill(); g.stroke()
  g.lineWidth = 1.3; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - 15 * k); g.stroke()
  for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? '#FDFAEF' : col; g.beginPath(); g.moveTo(X, Y - 19 * k); g.lineTo(X - 11 * k + q * 3.67 * k, Y - 12 * k); g.lineTo(X - 11 * k + (q + 1) * 3.67 * k, Y - 12 * k); g.fill(); g.lineWidth = .7; g.stroke() }
}

function paintLamp(g, cam, x, y) {
  const [X, Y] = cam.P(x, y), k = cam.s
  g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - 24 * k); g.stroke()
  g.fillStyle = '#FCD76D'; g.beginPath(); g.arc(X, Y - 25 * k, 2.6 * k, 0, 7); g.fill(); g.lineWidth = .9; g.stroke()
}

// Палитра земли по кварталам
const LOT = { park: '#8DBF73', square: '#EFE6D2', bazaar: '#E9D5B0', green: '#8DBF73', plain: '#EADFC4' }
function paintGround(g, cam, blocks, rnd, bounds) {
  const { s, ox, oy, SIN } = cam, [X0, Y0, X1, Y1] = bounds
  g.save(); g.transform(A * s, A * SIN * s, -A * s, A * SIN * s, ox, oy)
  const rect = (x, y, w, h, fill, stroke, lw = 1.2) => { g.fillStyle = fill; g.fillRect(x, y, w, h); if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw / s; g.strokeRect(x, y, w, h) } }
  const rr = (x, y, w, h, r, fill, stroke, lw = 1.4) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw / s; g.stroke() } }
  // море, пляж и бульвар — за верхним краем города
  const SEA_ROAD = -B, PROM = 46, BEACH = 34, SHORE = SEA_ROAD - HW - PROM - BEACH
  const sea = g.createLinearGradient(0, SHORE, 0, SHORE - 500)
  sea.addColorStop(0, '#7EC2D2'); sea.addColorStop(.3, '#4E98CF'); sea.addColorStop(1, '#1B5FB0')
  rect(X0, Y0, X1 - X0, SHORE - Y0, sea)
  for (let k = 0; k < 60; k++) { const x = X0 + rnd() * (X1 - X0), y = Math.max(Y0, SHORE - 600) + rnd() * (SHORE - 20 - Math.max(Y0, SHORE - 600)); g.strokeStyle = 'rgba(201,219,240,.6)'; g.lineWidth = 1.1 / s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 3, x + 12, y); g.quadraticCurveTo(x + 18, y + 3, x + 24, y); g.stroke() }
  rect(X0, SHORE, X1 - X0, BEACH, '#D9CDB4')
  for (let k = 0; k < 500; k++) { g.fillStyle = ['#BFB197', '#E8E0CE', '#A89A80', '#CDBEA0'][k % 4]; g.beginPath(); g.ellipse(X0 + rnd() * (X1 - X0), SHORE + 3 + rnd() * (BEACH - 5), 1 + rnd() * 1.4, .8 + rnd() * .8, 0, 0, 7); g.fill() }
  g.fillStyle = '#FDFAEF'; g.fillRect(X0, SHORE - 2, X1 - X0, 3.5)
  const py = SEA_ROAD - HW - PROM
  rect(X0, py, X1 - X0, PROM, '#EFE5CF')
  rect(X0, py + 20, X1 - X0, 11, '#C8704F')
  g.strokeStyle = INK; g.lineWidth = 1.2 / s; g.beginPath(); g.moveTo(X0, py); g.lineTo(X1, py); g.moveTo(X0, SEA_ROAD - HW); g.lineTo(X1, SEA_ROAD - HW); g.stroke()
  // асфальт
  rect(X0, SEA_ROAD - HW, X1 - X0, Y1 - SEA_ROAD + HW, '#5B5F6B')
  for (let k = 0; k < 500; k++) { g.fillStyle = rnd() < .5 ? '#676B77' : '#50545D'; g.fillRect(X0 + rnd() * (X1 - X0), SEA_ROAD + rnd() * (Y1 - SEA_ROAD), 1.4, 1.4) }
  // кварталы: тротуар по краю, внутри двор/парк/площадь
  for (const bl of blocks) {
    const bx = bl.i * B + HW, by = bl.j * B + HW, bs = B - 2 * HW
    rr(bx, by, bs, bs, 10, '#E8DCC0', INK, 1.3)
    g.strokeStyle = '#D6C6A3'; g.lineWidth = .5 / s
    for (let t = 7; t < bs; t += 8) { g.beginPath(); g.moveTo(bx + t, by + 2); g.lineTo(bx + t, by + SW); g.moveTo(bx + t, by + bs - SW); g.lineTo(bx + t, by + bs - 2); g.moveTo(bx + 2, by + t); g.lineTo(bx + SW, by + t); g.moveTo(bx + bs - SW, by + t); g.lineTo(bx + bs - 2, by + t); g.stroke() }
    rect(bx + SW, by + SW, bs - 2 * SW, bs - 2 * SW, LOT[bl.lot] || LOT.plain, '#C9B994', .8)
    if (bl.lot === 'square' || bl.lot === 'bazaar') {
      // брусчатка
      g.strokeStyle = bl.lot === 'square' ? '#DCCFB2' : '#D6BE93'; g.lineWidth = .6 / s
      for (let t = 6; t < bs - 2 * SW; t += 6) { g.beginPath(); g.moveTo(bx + SW + t, by + SW + 1); g.lineTo(bx + SW + t, by + bs - SW - 1); g.moveTo(bx + SW + 1, by + SW + t); g.lineTo(bx + bs - SW - 1, by + SW + t); g.stroke() }
    }
    if (bl.lot === 'park') {
      // дорожки парка
      g.strokeStyle = '#E8DCC0'; g.lineWidth = 5; g.beginPath(); g.moveTo(bx + SW, by + bs / 2); g.lineTo(bx + bs - SW, by + bs / 2); g.moveTo(bx + bs / 2, by + SW); g.lineTo(bx + bs / 2, by + bs - SW); g.stroke()
    }
  }
  // разметка: пунктир посередине, зебры у перекрёстков, стоп-линии
  const i0 = Math.floor(X0 / B) - 1, i1 = Math.ceil(X1 / B) + 1, j0 = -1, j1 = Math.ceil(Y1 / B) + 1
  g.strokeStyle = '#F4EEDD'; g.lineWidth = 1.4 / s; g.setLineDash([8, 7])
  for (let k = i0; k <= i1; k++) for (let j = j0; j <= j1; j++) { g.beginPath(); g.moveTo(k * B, j * B + HW + 18); g.lineTo(k * B, (j + 1) * B - HW - 18); g.stroke() }
  for (let j = j0 + 1; j <= j1; j++) for (let k = i0; k <= i1; k++) { g.beginPath(); g.moveTo(k * B + HW + 18, j * B); g.lineTo((k + 1) * B - HW - 18, j * B); g.stroke() }
  g.setLineDash([]); g.strokeStyle = '#F5B820'; g.beginPath(); g.moveTo(X0, SEA_ROAD); g.lineTo(X1, SEA_ROAD); g.stroke()
  g.fillStyle = 'rgba(244,238,221,.92)'
  for (let k = i0; k <= i1; k++) for (let j = j0; j <= j1; j++) {
    const cx = k * B, cy = j * B
    for (let q = 0; q < 7; q++) {
      g.fillRect(cx - HW + 3 + q * 6, cy + HW + 2, 3.2, 11); if (j > j0) g.fillRect(cx - HW + 3 + q * 6, cy - HW - 13, 3.2, 11)
      g.fillRect(cx + HW + 2, cy - HW + 3 + q * 6, 11, 3.2); g.fillRect(cx - HW - 13, cy - HW + 3 + q * 6, 11, 3.2)
    }
  }
  g.strokeStyle = '#F4EEDD'; g.lineWidth = 2.2 / s
  for (let k = 0; k <= 3; k++) for (let j = 0; j <= 3; j++) {
    const C = [k * B, j * B]
    for (const h of HV) { const r = right(h), a = add(C, h, -(HW + 15)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + r[0] * HW, a[1] + r[1] * HW); g.stroke() }
  }
  g.restore()
}

// ───────── Мир: кварталы и что в них стоит ─────────
// Каждая вещь: след на земле (x0..x1, y0..y1) для порядка глубины, высота hz и paint(g, cam).
function boxItem(b) { return { kind: 'box', ...b, hz: b.h + (b.roof === 'hip' ? 16 : 6) + (b.cross ? 14 : 0) + (b.pyramid ? 14 : 0), paint: (g, cam) => paintBox(g, cam, b) } }
const treeItem = (x, y, r) => ({ kind: 'tree', x0: x - r * .5, x1: x + r * .5, y0: y - r * .5, y1: y + r * .5, hz: r * 3.6, r, x, y, paint: (g, cam) => paintTree(g, cam, x, y, r) })
const umbItem = (x, y, col) => ({ kind: 'umb', x0: x - 3, x1: x + 3, y0: y - 3, y1: y + 3, hz: 24, paint: (g, cam) => paintUmb(g, cam, x, y, col) })
const lampItem = (x, y) => ({ kind: 'lamp', x0: x - 1, x1: x + 1, y0: y - 1, y1: y + 1, hz: 30, paint: (g, cam) => paintLamp(g, cam, x, y) })
const fountItem = (x, y, r) => ({ kind: 'fount', x0: x - r, x1: x + r, y0: y - r, y1: y + r, hz: 16, paint: (g, cam) => paintFountain(g, cam, x, y, r) })
const stallItem = b => ({ kind: 'stall', ...b, hz: 18, paint: (g, cam) => paintStall(g, cam, b) })

// Дом места урока: крупный, узнаваемый, в юго-восточном углу участка (так меньше закрывает дорогу за собой)
function placeItems(k, i, j, rnd) {
  const lx0 = i * B + HW + SW, ly0 = j * B + HW + SW, lx1 = (i + 1) * B - HW - SW, ly1 = (j + 1) * B - HW - SW
  const cx = (lx0 + lx1) / 2, cy = (ly0 + ly1) / 2
  const old = o => ({ old: true, shutter: SHUT[Math.floor(rnd() * SHUT.length)], wood: rnd() < .5, roofColor: TERRA[Math.floor(rnd() * 3)], ...o })
  const it = [], pin = { x: cx, y: cy, z: 30 }
  const main = (o) => { const b = boxItem(o); it.push(b); pin.x = (o.x0 + o.x1) / 2; pin.y = (o.y0 + o.y1) / 2; pin.z = b.hz; pin.fp = o }
  if (k === 'cafe') {
    main(old({ x0: lx1 - 42, y0: ly1 - 30, x1: lx1 - 2, y1: ly1 - 2, h: 2 * FH, color: '#F9EAC1', roof: 'hip', shop: true, awning: '#E01A3C', chimney: true }))
    it.push(umbItem(lx0 + 10, ly1 - 8, '#E01A3C'), umbItem(lx0 + 12, ly1 - 26, '#1B5FB0'), treeItem(lx0 + 14, ly0 + 14, 8))
  } else if (k === 'pharmacy') {
    main({ x0: lx1 - 40, y0: ly1 - 34, x1: lx1 - 2, y1: ly1 - 2, h: 2 * FH, color: '#FDFAEF', roof: 'flat', shop: true, awning: '#2E8B57', cross: true })
    it.push(treeItem(lx0 + 13, ly0 + 13, 8), treeItem(lx0 + 12, ly1 - 12, 7))
  } else if (k === 'bank') {
    main({ x0: lx1 - 50, y0: ly1 - 34, x1: lx1 - 2, y1: ly1 - 2, h: 3 * FH, color: '#C9DBF0', roof: 'flat', columns: true })
    it.push(treeItem(lx0 + 12, ly0 + 12, 7))
  } else if (k === 'hotel') {
    main({ x0: lx1 - 38, y0: ly1 - 32, x1: lx1 - 2, y1: ly1 - 2, h: 4 * FH, color: '#F7D4DB', roof: 'flat', pool: true })
    it.push(treeItem(lx0 + 12, ly1 - 12, 8), umbItem(lx0 + 14, ly0 + 22, '#F5B820'))
  } else if (k === 'museum') {
    main({ x0: lx1 - 58, y0: ly1 - 32, x1: lx1 - 2, y1: ly1 - 2, h: 2 * FH + 4, color: '#FDFAEF', roof: 'hip', roofColor: '#E3B23C', columns: true })
    it.push(treeItem(lx0 + 12, ly0 + 12, 7))
  } else if (k === 'station') {
    main({ x0: lx0 + 4, y0: ly1 - 28, x1: lx1 - 2, y1: ly1 - 2, h: 22, color: '#F3D9B5', roof: 'flat-color', roofColor: '#4E7FBF', clock: true })
    it.push(lampItem(lx0 + 10, ly0 + 12), lampItem(lx1 - 10, ly0 + 12))
  } else if (k === 'park') {
    ;[[.2, .2], [.8, .22], [.22, .8], [.8, .78], [.5, .14]].forEach(([u, v]) => it.push(treeItem(lx0 + (lx1 - lx0) * u, ly0 + (ly1 - ly0) * v, 9 + rnd() * 2)))
    it.push(fountItem(cx, cy, 9)); pin.x = cx; pin.y = cy; pin.z = 30
  } else if (k === 'bazaar') {
    ;[[lx0 + 6, ly1 - 22, '#E01A3C'], [lx0 + 28, ly1 - 22, '#F5B820'], [lx0 + 50, ly1 - 22, '#2E8B57'], [lx0 + 17, ly0 + 18, '#1B5FB0'], [lx0 + 40, ly0 + 18, '#E01A3C']].forEach(([x, y, col], n) => it.push(stallItem({ x0: x, y0: y, x1: x + 14, y1: y + 12, col, n })))
    pin.x = cx; pin.y = cy; pin.z = 22
  } else if (k === 'square') {
    main({ x0: cx + 4, y0: cy + 4, x1: cx + 16, y1: cy + 16, h: 46, color: '#FDFAEF', roof: 'flat', pyramid: true })
    it.push(fountItem(cx - 14, cy - 12, 8), treeItem(lx0 + 8, ly1 - 8, 6), treeItem(lx1 - 8, ly0 + 8, 6))
  }
  return { items: it, pin, lot: k === 'park' ? 'park' : k === 'square' ? 'square' : k === 'bazaar' ? 'bazaar' : 'plain' }
}

// Обычный квартал вокруг: ряд домов вдоль южной улицы и столбик вдоль восточной, двор с деревом
function houseItems(i, j, rnd) {
  const lx0 = i * B + HW + SW, ly0 = j * B + HW + SW, lx1 = (i + 1) * B - HW - SW, ly1 = (j + 1) * B - HW - SW
  if ((i * 5 + j * 3 + 40) % 7 === 0) {
    return { lot: 'green', items: [[.25, .25], [.75, .3], [.3, .75], [.72, .72]].map(([u, v]) => treeItem(lx0 + (lx1 - lx0) * u, ly0 + (ly1 - ly0) * v, 8 + rnd() * 2)) }
  }
  const it = []
  const mk = () => ({ color: PASTEL[Math.floor(rnd() * PASTEL.length)], old: true, shutter: SHUT[Math.floor(rnd() * SHUT.length)], wood: rnd() < .5, roof: rnd() < .8 ? 'hip' : 'flat', roofColor: TERRA[Math.floor(rnd() * 3)], chimney: rnd() < .4, awning: AWN[Math.floor(rnd() * 4)], kit: true })
  let x = lx0
  while (x < lx1 - 10) { const w = Math.min(lx1 - x, 20 + rnd() * 14); it.push(boxItem({ x0: x, y0: ly1 - 24, x1: x + w, y1: ly1, ...mk(), h: (2 + Math.floor(rnd() * 2)) * FH, shop: rnd() < .4 })); x += w }
  it.push(boxItem({ x0: lx1 - 22, y0: ly0 + 22, x1: lx1, y1: ly1 - 24, ...mk(), h: 2 * FH }))
  it.push(treeItem(lx0 + 20, ly0 + 22, 8))
  return { lot: 'plain', items: it }
}

// глубина для непересекающихся следов: кто на «низкой» стороне по оси — тот дальше
function cmp(a, b) {
  if (a.x1 <= b.x0) return -1; if (b.x1 <= a.x0) return 1
  if (a.y1 <= b.y0) return -1; if (b.y1 <= a.y0) return 1
  return (a.x0 + a.x1 + a.y0 + a.y1 + (a.bias || 0)) - (b.x0 + b.x1 + b.y0 + b.y1 + (b.bias || 0))
}
const sortDepth = list => {
  // простая вставка сохраняет порядок равных и терпит нетранзитивность лучше, чем sort()
  const out = []
  for (const it of list) { let k = out.length; while (k > 0 && cmp(out[k - 1], it) > 0) k--; out.splice(k, 0, it) }
  return out
}

const HAZE = 'rgba(251,246,236,.3)'
function hazeOver(g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = HAZE; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore() }
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c }

// Экранная рамка вещи (по углам следа и высоте) — для спрайта и для проверки «закрывает ли дом машину»
function frameOf(cam, it) {
  const pts = []
  for (const [x, y] of [[it.x0, it.y0], [it.x1, it.y0], [it.x1, it.y1], [it.x0, it.y1]]) { pts.push(cam.P(x, y), cam.P(x, y, it.hz)) }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
  const pad = it.kind === 'tree' ? it.r * cam.s * 1.4 : it.kind === 'umb' ? 12 * cam.s : 4
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad]
}

// Мир для размера W×H: земля с дальними кварталами (рисуется один раз), спрайты ближних домов, места урока.
// Кэшируется: следующая поездка того же урока берёт готовое.
const cache = new Map()
function buildWorld(W, H, dpr, places) {
  const key = `${W}x${H}@${dpr}:${places.join(',')}`
  if (cache.has(key)) return cache.get(key)
  const cam = camera(W, H), rnd = mulberry(7)
  // какие кварталы попадают в кадр
  const corners = [[-PAN, -VM], [W + PAN, -VM], [-PAN, H + VM], [W + PAN, H + VM]].map(([X, Y]) => cam.inv(X, Y))
  const X0 = Math.min(...corners.map(c => c[0])) - B, X1 = Math.max(...corners.map(c => c[0])) + B
  const Y0 = Math.min(...corners.map(c => c[1])) - B, Y1 = Math.max(...corners.map(c => c[1])) + B
  const blocks = [], back = [], front = [], live = [], pins = []
  for (let j = -1; j * B < Y1; j++) for (let i = Math.floor(X0 / B); i * B < X1; i++) {
    // виден ли квартал хоть краем
    const ps = [[i * B, j * B], [(i + 1) * B, j * B], [i * B, (j + 1) * B], [(i + 1) * B, (j + 1) * B]].map(([x, y]) => cam.P(x, y))
    if (Math.max(...ps.map(p => p[0])) < -PAN - 20 || Math.min(...ps.map(p => p[0])) > W + PAN + 20 || Math.max(...ps.map(p => p[1])) < -VM - 60 || Math.min(...ps.map(p => p[1])) > H + VM + 80) continue
    const inner = i >= 0 && i < 3 && j >= 0 && j < 3
    const near = inner || (j === 3 && i >= -1 && i <= 3) || (i === 3 && j >= -1 && j <= 3)
    let made
    if (inner) { const n = j * 3 + i; made = placeItems(places[n], i, j, rnd); pins[n] = { ...made.pin, i, j, k: places[n] } }
    else made = houseItems(i, j, rnd)
    blocks.push({ i, j, lot: made.lot })
    const dest = near ? live : (i >= 4 || j >= 4) ? front : back
    for (const it of made.items) { it.blk = inner ? j * 3 + i : -1; dest.push(it) }
    // деревья вдоль южного и восточного тротуара (северные закрывали бы машину)
    if (near) {
      const bx = i * B + HW, by = j * B + HW, bs = B - 2 * HW
      for (const t of [.3, .72]) dest.push(treeItem(bx + bs * t, by + bs - 4, 6.5))
      dest.push(lampItem(bx + bs - 4, by + bs * .5))
    }
  }
  const dpx = dpr
  // земля шире кадра на PAN с каждой стороны — камера подъезжает к угловым перекрёсткам
  const ground = newCanvas((W + 2 * PAN) * dpx, (H + 2 * VM) * dpx), gg = ground.getContext('2d')
  const over = newCanvas((W + 2 * PAN) * dpx, (H + 2 * VM) * dpx), og = over.getContext('2d')
  if (gg) {
    gg.setTransform(dpx, 0, 0, dpx, PAN * dpx, VM * dpx)
    paintGround(gg, cam, blocks, rnd, [X0, Y0, X1, Y1])
    for (const it of sortDepth(back)) it.paint(gg, cam)
    // воздушная перспектива: всё вокруг доски урока светлее и тише, сама доска — чёткая
    const b0 = cam.P(-HW, -HW), b1 = cam.P(3 * B + HW, -HW), b2 = cam.P(3 * B + HW, 3 * B + HW), b3 = cam.P(-HW, 3 * B + HW)
    gg.save(); gg.beginPath(); gg.rect(-PAN, -VM, W + 2 * PAN, H + 2 * VM); gg.moveTo(...b0); gg.lineTo(...b1); gg.lineTo(...b2); gg.lineTo(...b3); gg.closePath()
    gg.fillStyle = HAZE; gg.fill('evenodd'); gg.restore()
  }
  if (og) { og.setTransform(dpx, 0, 0, dpx, PAN * dpx, VM * dpx); for (const it of sortDepth(front)) it.paint(og, cam); hazeOver(og) }
  // ближние — спрайтами: их порядок с машиной меняется
  for (const it of live) {
    it.fr = frameOf(cam, it)
    const [fx0, fy0, fx1, fy1] = it.fr
    const c = newCanvas((fx1 - fx0) * dpx, (fy1 - fy0) * dpx), g = c.getContext('2d')
    if (g) { g.setTransform(dpx, 0, 0, dpx, -fx0 * dpx, -fy0 * dpx); it.paint(g, cam); if (it.blk < 0) hazeOver(g) }
    it.spr = c
  }
  // вывеска-кружок над домом места; кружок стоит чуть впереди дома, чтобы рисоваться после него
  const R = Math.max(11, Math.min(14, 22 * cam.s))
  for (const p of pins) {
    const fp = p.fp ?? { x0: p.x - 2, y0: p.y - 2, x1: p.x + 2, y1: p.y + 2 }
    p.R = R; p.at = cam.P(p.x, p.y, p.z); p.at[1] -= 5 + R
    Object.assign(p, { kind: 'pin', x0: fp.x0, y0: fp.y0, x1: fp.x1, y1: fp.y1, bias: 0.5 })
    p.fr = [p.at[0] - R - 2, p.at[1] - R - 2, p.at[0] + R + 2, p.at[1] + R + 8]
  }
  // зона нажатия квартала: ромб участка, поднятый до верха вывески
  const shapes = pins.map(p => {
    const x0 = p.i * B + HW, y0 = p.j * B + HW, x1 = (p.i + 1) * B - HW, y1 = (p.j + 1) * B - HW
    const t = cam.P(x0, y0), r = cam.P(x1, y0), b = cam.P(x1, y1), l = cam.P(x0, y1)
    const lift = Math.max(t[1] - (p.at[1] - p.R - 4), 0)
    return [[t[0], t[1] - lift], [r[0], r[1] - lift], r, b, l, [l[0], l[1] - lift]]
  })
  const world = { cam, ground, over, live, pins, shapes, dpr }
  if (cache.size > 3) cache.delete(cache.keys().next().value)
  cache.set(key, world)
  return world
}

// ───────── Такси: коробки, повёрнутые по курсу; кузов клюёт и кренится на пружинах ─────────
function drawTaxi(g, cam, T, st, outline) {
  const ca = Math.cos(T.ang), sa = Math.sin(T.ang), P = cam.P, s = cam.s
  const L = (f, sd, z) => { const wx = T.x + (ca * f - sa * sd) * CK, wy = T.y + (sa * f + ca * sd) * CK; return P(wx, wy, (z + f * st.pitch * 0.03 + sd * st.roll * 0.06) * CK) }
  if (outline) {
    // контур поверх дома: выпуклая оболочка кузова и кабины
    const pts = []
    for (const [f, sd] of [[-21, -11], [21, -11], [21, 11], [-21, 11]]) pts.push(L(f, sd, 3), L(f, sd, 11))
    for (const [f, sd] of [[-11, -9], [9, -9], [9, 9], [-11, 9]]) pts.push(L(f, sd, 18))
    for (const [f, sd] of [[-5, -5], [3, -5], [3, 5], [-5, 5]]) pts.push(L(f, sd, 22.5))
    const hull = convexHull(pts)
    g.beginPath(); hull.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath()
    g.lineJoin = 'round'; g.strokeStyle = '#FDFAEF'; g.lineWidth = 4; g.stroke()
    g.strokeStyle = INK; g.lineWidth = 1.6; g.setLineDash([4, 3]); g.stroke(); g.setLineDash([])
    g.strokeStyle = '#F5B820'; g.lineWidth = 1; g.stroke()
    return
  }
  const poly = (ps, fill, lw = 1.1) => { g.beginPath(); ps.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke() }
  const vis = (nf, ns) => (ca * nf - sa * ns) + (sa * nf + ca * ns) > 0.02
  // золотое пятно под такси: машину легко найти на карте
  { const c = P(T.x, T.y), rx = 30 * CK * A * s * 1.4, ry = rx * cam.SIN; const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], rx); gr.addColorStop(0, 'rgba(245,184,32,.55)'); gr.addColorStop(1, 'rgba(245,184,32,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(c[0], c[1], rx, ry, 0, 0, 7); g.fill() }
  g.fillStyle = 'rgba(14,40,80,.3)'; g.beginPath()
  ;[[-22, -11], [22, -11], [22, 11], [-22, 11]].forEach(([f, sd], i) => { const wx = T.x + (ca * f - sa * sd) * CK + 3, wy = T.y + (sa * f + ca * sd) * CK + 1; const p = P(wx, wy); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]) }); g.fill()
  for (const [f, sd] of [[13, 11], [-13, 11], [13, -11], [-13, -11]]) {
    if (!vis(0, Math.sign(sd))) continue
    const c = L(f, sd, 3.4), d = 3.4 * s * CK
    g.fillStyle = INK; g.beginPath(); g.ellipse(c[0], c[1], d * 1.05, d, 0, 0, 7); g.fill()
    g.fillStyle = '#9A9384'; g.beginPath(); g.ellipse(c[0], c[1], d * .45, d * .45, 0, 0, 7); g.fill()
  }
  const box = (f0, f1, s0, s1, z0, z1, cols) => {
    const faces = [{ n: [1, 0], q: [[f1, s0], [f1, s1]], c: cols.front }, { n: [-1, 0], q: [[f0, s1], [f0, s0]], c: cols.back }, { n: [0, 1], q: [[f1, s1], [f0, s1]], c: cols.side }, { n: [0, -1], q: [[f0, s0], [f1, s0]], c: cols.side2 }]
    faces.forEach(fc => { if (!vis(fc.n[0], fc.n[1])) return; const [[a, b], [c, d]] = fc.q; poly([L(a, b, z0), L(c, d, z0), L(c, d, z1), L(a, b, z1)], fc.c) })
    poly([L(f0, s0, z1), L(f1, s0, z1), L(f1, s1, z1), L(f0, s1, z1)], cols.top)
  }
  box(-21, 21, -11, 11, 3, 11, { front: '#E0A417', back: '#D69A12', side: '#F5B820', side2: '#C68F10', top: '#FCD76D' })
  const dot = (f, sd, z, c, r = 1.8) => { const p = L(f, sd, z); g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], r * s * CK * 1.1, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = .6; g.stroke() }
  if (vis(1, 0)) { dot(21, -7, 7.5, '#FDFAEF', 2); dot(21, 7, 7.5, '#FDFAEF', 2) }
  if (vis(-1, 0)) { dot(-21, -7, 7.5, st.brake ? '#FF3B4E' : '#A61026', 2); dot(-21, 7, 7.5, st.brake ? '#FF3B4E' : '#A61026', 2) }
  if (st.brake && vis(-1, 0)) { const p = L(-25, 0, 7); g.fillStyle = 'rgba(255,59,78,.28)'; g.beginPath(); g.ellipse(p[0], p[1], 13 * s, 6 * s, 0, 0, 7); g.fill() }
  for (const side of st.blink) {
    const sd = side > 0 ? 11 : -11
    for (const f of [20, -20]) { const p = L(f, sd, 8); g.fillStyle = 'rgba(245,184,32,.5)'; g.beginPath(); g.arc(p[0], p[1], 6 * s, 0, 7); g.fill(); g.fillStyle = '#FFE9A8'; g.beginPath(); g.arc(p[0], p[1], 2.2 * s, 0, 7); g.fill() }
  }
  for (const sd of [11, -11]) if (vis(0, Math.sign(sd))) for (let k = 0; k < 8; k++) { const f0 = -14 + k * 3.5; poly([L(f0, sd, 6), L(f0 + 3.5, sd, 6), L(f0 + 3.5, sd, 8), L(f0, sd, 8)], k % 2 ? '#FDFAEF' : INK, .2) }
  const glass = '#9FC3E6'
  box(-11, 9, -9, 9, 11, 18, { front: glass, back: glass, side: glass, side2: glass, top: '#F8C944' })
  for (const sd of [9, -9]) if (vis(0, Math.sign(sd))) { const a = L(-1, sd, 11), b = L(-1, sd, 18); g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke() }
  box(-5, 3, -5, 5, 18, 22.5, { front: '#E01A3C', back: '#E01A3C', side: '#E01A3C', side2: '#A61026', top: '#F0506C' })
}

function convexHull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo = [], up = []
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q) }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q) }
  return lo.slice(0, -1).concat(up.slice(0, -1))
}

function taxiFrame(cam, T) {
  const ca = Math.cos(T.ang), sa = Math.sin(T.ang), xs = [], ys = []
  for (const [f, sd] of [[-21, -11], [21, -11], [21, 11], [-21, 11]]) for (const z of [0, 23]) {
    const p = cam.P(T.x + (ca * f - sa * sd) * CK, T.y + (sa * f + ca * sd) * CK, z * CK); xs.push(p[0]); ys.push(p[1])
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}

// ───────── Сцена урока ─────────
// host — .mapwrap; places — 9 ключей мест (по строкам 3×3); icons — svg мест; labels — подписи [ka, транскрипция] или null;
// car — состояние машины урока {x, y, h} (перекрёсток и курс); сцена хранит в car.pose, где машина стоит на самом деле.
export function makeTaxiScene(host, { places, icons, labels = null, names = [], car, reduced = false }) {
  const imgs = icons.map(iconImage)
  const cv = document.createElement('canvas'); cv.className = 'dio'; cv.setAttribute('aria-hidden', 'true')
  host.append(cv)
  const blks = places.map((k, i) => { const b = document.createElement('button'); b.className = 'blk'; b.dataset.i = String(i); b.setAttribute('aria-label', names[i] ?? k); b.innerHTML = '<i class="hl"></i><i class="hp"></i>'; host.append(b); return b })
  const g = cv.getContext('2d')
  const KA = `800 11px 'Noto Sans Georgian', 'Manrope', sans-serif`, TR = `700 8.5px 'Manrope', 'Noto Sans Georgian', sans-serif`
  let world = null, W = 0, H = 0, dpr = 1, dy = 0

  // машина: где стоит и куда смотрит
  let node = [car.x, car.y], h = car.h
  const startPose = () => { const p = stopPos([node[0] * B, node[1] * B], HV[h]); return { x: p[0], y: p[1], ang: Math.atan2(HV[h][1], HV[h][0]) } }
  const T = { kind: 'taxi', ...(car.pose ?? startPose()), x0: 0, x1: 0, y0: 0, y1: 0 }
  const st = { pitch: 0, roll: 0, brake: true, blink: [] }
  const pitch = spring(0, 120, 7), roll = spring(0, 140, 8)
  let drive = null, time = 0, shake = 0, puffs = [], signal = 0, hazard = false
  const pan = spring(0, 10, 6.5)
  // камера сдвигается вбок, только когда машина у самого края кадра
  const panTarget = () => { if (!world) return 0; const x = world.cam.P(T.x, T.y)[0], m = 34; return Math.max(-PAN, Math.min(PAN, x > W - m ? W - m - x : x < m ? m - x : 0)) }
  let panShown = null
  const placeBlks = () => { const v = Math.round(pan.value * 2) / 2, key = v + ',' + dy; if (key === panShown) return; panShown = key; blks.forEach(b => { b.style.transform = v || dy ? `translate(${v}px, ${dy}px)` : '' }) }
  const marks = {}
  // светофор у стоп-линии: красный, пока стоим; зелёный — поехали
  const lights = []
  const putLight = () => { const C = [node[0] * B, node[1] * B], hv = HV[h], r = right(hv); const x = C[0] - hv[0] * (HW + 6) + r[0] * (HW + 6), y = C[1] - hv[1] * (HW + 6) + r[1] * (HW + 6); lights.length = 0; lights.push({ kind: 'light', x, y, x0: x - 1, x1: x + 1, y0: y - 1, y1: y + 1, green: false, born: time }) }
  if (!car.pose?.parked) putLight()
  // пешеходы на тротуарах кварталов урока
  const rnd = mulberry(11), peds = []
  const PC = ['#E01A3C', '#1B5FB0', '#F5B820', '#FDFAEF', '#2E8B57', '#F0506C']
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const bx = i * B + HW + SW / 2, by = j * B + HW + SW / 2, se = B - 2 * HW - SW
    const path = (i + j) % 2 ? [[bx + 6, by + se], [bx + se - 6, by + se]] : [[bx + se, by + 6], [bx + se, by + se - 6]]
    peds.push({ kind: 'ped', path, t: rnd() * 2, sp: 7 + rnd() * 6, col: PC[(i + j * 3) % PC.length], hair: ['#3A2B1F', INK, '#C68F10'][(i + j) % 3], stop: 0, x0: 0, x1: 0, y0: 0, y1: 0 })
  }

  function layout() {
    const w = Math.round(host.clientWidth), hh = Math.round(host.clientHeight)
    if (!w || !hh || (w === W && hh === H)) return false
    const sameWidth = w === W && world
    W = w; H = hh; dpr = Math.min(3, window.devicePixelRatio || 1)
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'
    // поменялась только высота (облачко пассажира выросло) — тот же город, тот же масштаб, сдвиг по вертикали
    if (sameWidth && Math.abs(H - world.cam.H) <= VM) { dy = Math.round((H - world.cam.H) / 2); panShown = null; placeBlks(); return true }
    world = buildWorld(W, H, dpr, places); dy = 0
    pan.value = pan.target = panTarget(); panShown = null; placeBlks()
    placeButtons()
    return true
  }
  // таблички не налезают друг на друга: дальняя поднимается над ближней (ножка удлиняется)
  const pinOff = places.map(() => 0)
  function spreadPins() {
    const placed = []
    const order = world.pins.map((p, n) => n).sort((a, b) => (world.pins[b].i + world.pins[b].j) - (world.pins[a].i + world.pins[a].j))
    for (const n of order) {
      const p = world.pins[n], w = pinWidth(n), x = pinX(p, w)
      let top = p.at[1] - p.R
      for (let k = 0; k < 9; k++) {
        const hit = placed.find(r => x - w / 2 < r[2] + 2 && x + w / 2 > r[0] - 2 && top < r[3] + 2 && top + 2 * p.R > r[1] - 2)
        if (!hit) break
        top = hit[1] - 2 - 2 * p.R
      }
      top = Math.max(top, p.at[1] - p.R - 40, 2)
      pinOff[n] = top - (p.at[1] - p.R)
      placed.push([x - w / 2, top, x + w / 2, top + 2 * p.R])
    }
  }
  function placeButtons() {
    if (!world) return
    spreadPins()
    // кнопки мест — поверх кварталов, форма — ромб участка с домом (чтобы соседи не перехватывали нажатие)
    world.shapes.forEach((sh, i) => {
      const xs = sh.map(p => p[0]), ys = sh.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys)
      const b = blks[i], [lot, pin] = b.children, p = world.pins[i]
      Object.assign(b.style, { left: x0 + 'px', top: y0 + 'px', width: Math.max(...xs) - x0 + 'px', height: Math.max(...ys) - y0 + 'px' })
      lot.style.clipPath = `polygon(${sh.map(q => `${(q[0] - x0).toFixed(1)}px ${(q[1] - y0).toFixed(1)}px`).join(',')})`
      // вывеска тоже нажимается (она рисуется поверх соседних кварталов)
      const w = pinWidth(i)
      Object.assign(pin.style, { left: pinX(p, w) - w / 2 - x0 + 'px', top: p.at[1] + pinOff[i] - p.R - y0 + 'px', width: w + 'px', height: 2 * p.R + 'px' })
    })
    // ближние к зрителю кварталы — позже в DOM, чтобы их нажатие было «сверху», как и дома
    blks.slice().sort((a, b) => world.pins[+a.dataset.i].i + world.pins[+a.dataset.i].j - world.pins[+b.dataset.i].i - world.pins[+b.dataset.i].j).forEach(b => host.append(b))
  }

  function pedPos(p) { const [[x0, y0], [x1, y1]] = p.path, u = p.t % 2, f = u < 1 ? u : 2 - u; return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f] }
  function drawPed(p) {
    const [x, y] = pedPos(p), [X, Y] = world.cam.P(x, y), k = world.cam.s * 1.05
    const len = Math.hypot(p.path[1][0] - p.path[0][0], p.path[1][1] - p.path[0][1]) || 1, step = p.stop > 0 ? 0 : Math.sin(p.t * len / 3)
    g.fillStyle = 'rgba(14,40,80,.25)'; g.beginPath(); g.ellipse(X + 2, Y, 4 * k, 1.6 * k, 0, 0, 7); g.fill()
    g.strokeStyle = INK; g.lineWidth = 2.4 * k; g.lineCap = 'round'
    g.beginPath(); g.moveTo(X - k, Y - 6 * k); g.lineTo(X - k + step * 1.6 * k, Y); g.moveTo(X + k, Y - 6 * k); g.lineTo(X + k - step * 1.6 * k, Y); g.stroke()
    g.lineCap = 'butt'; g.fillStyle = p.col; g.beginPath(); g.roundRect(X - 3 * k, Y - 13 * k, 6 * k, 8 * k, 2 * k); g.fill(); g.lineWidth = .9; g.stroke()
    g.fillStyle = '#E8B48A'; g.beginPath(); g.arc(X, Y - 15.5 * k, 2.6 * k, 0, 7); g.fill(); g.stroke()
    g.fillStyle = p.hair; g.beginPath(); g.arc(X, Y - 16.5 * k, 2.6 * k, Math.PI, 0); g.fill()
  }
  function drawLight(L) {
    const [X, Y] = world.cam.P(L.x, L.y), k = world.cam.s, pop = Math.min(1, (time - L.born) / .25)
    const hgt = (22 + 16) * k * (reduced ? 1 : (0.6 + 0.4 * pop))
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - hgt + 14 * k); g.stroke()
    g.fillStyle = '#2B2E35'; g.beginPath(); g.roundRect(X - 4 * k, Y - hgt, 8 * k, 16 * k, 2); g.fill(); g.lineWidth = .9; g.stroke()
    g.fillStyle = L.green ? '#5A1A22' : '#FF3B4E'; g.beginPath(); g.arc(X, Y - hgt + 4.5 * k, 2.4 * k, 0, 7); g.fill()
    g.fillStyle = L.green ? '#3DDC84' : '#163B26'; g.beginPath(); g.arc(X, Y - hgt + 11.5 * k, 2.4 * k, 0, 7); g.fill()
    if (L.green) { g.fillStyle = 'rgba(61,220,132,.35)'; g.beginPath(); g.arc(X, Y - hgt + 11.5 * k, 6 * k, 0, 7); g.fill() }
  }
  // вывеска места: кружок с картинкой на ножке над крышей; с подписями — табличка «картинка + слово»
  function pinWidth(n) {
    const R = world.pins[n].R, lab = labels?.[n]
    if (!lab || !g) return 2 * R
    g.font = KA; const w1 = g.measureText(lab[0]).width; g.font = TR; const w2 = g.measureText(lab[1]).width
    return 2 * R + Math.max(w1, w2) + 9
  }
  // табличка не вылезает за край карты: сдвигается внутрь, ножка остаётся у дома
  const pinX = (p, w) => Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, p.at[0]))
  function drawPin(p) {
    const n = places.indexOf(p.k), m = marks[n], img = imgs[n]
    let [X, Y] = p.at; const R = p.R
    if (m?.kind === 'bad') { const u = (time - m.t) / .45; if (u < 1) X += Math.sin(u * Math.PI * 6) * 4 * (1 - u) }
    const dest = blks[n].classList.contains('dest')
    if (dest) { const u = reduced ? 1 : Math.min(1, (time - (m?.t ?? time)) / .35); Y -= Math.sin(u * Math.PI) * 6 }
    const lab = labels?.[n], w = pinWidth(n)
    p.w = w; X += pinX(p, w) - p.at[0]; Y += pinOff[n]
    const x0 = X - w / 2
    // ножка до крыши
    g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.at[0], Y + R); g.lineTo(p.at[0], p.at[1] + R + 5); g.stroke()
    g.fillStyle = 'rgba(21,16,10,.25)'; g.beginPath(); g.roundRect(x0 + 1, Y - R + 2, w, 2 * R, R); g.fill()
    g.fillStyle = dest ? '#F7D4DB' : '#FFFDF6'; g.beginPath(); g.roundRect(x0, Y - R, w, 2 * R, R); g.fill()
    g.lineWidth = dest ? 3 : 1.8; g.strokeStyle = dest ? '#E01A3C' : INK; g.stroke()
    if (img?.complete && img.naturalWidth) g.drawImage(img, x0 + R - R * .78, Y - R * .78, R * 1.56, R * 1.56)
    if (lab) {
      g.textAlign = 'left'; g.textBaseline = 'alphabetic'
      g.fillStyle = INK; g.font = KA; g.fillText(lab[0], x0 + 2 * R + 1, Y + 1)
      g.fillStyle = '#7A6B52'; g.font = TR; g.fillText(lab[1], x0 + 2 * R + 1, Y + 10)
    }
  }

  function render() {
    if (!g || !world) return
    if (reduced) { pan.value = pan.target = panTarget(); placeBlks() }
    const cam = world.cam
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height)
    g.drawImage(world.ground, Math.round((pan.value - PAN) * dpr), Math.round((dy - VM) * dpr))
    g.setTransform(dpr, 0, 0, dpr, Math.round(pan.value * dpr), Math.round(dy * dpr))
    // место, куда едем: подсветка участка
    for (let n = 0; n < blks.length; n++) if (blks[n].classList.contains('dest')) {
      const p = world.pins[n], x0 = p.i * B + HW, y0 = p.j * B + HW, x1 = (p.i + 1) * B - HW, y1 = (p.j + 1) * B - HW
      const pts = [cam.P(x0, y0), cam.P(x1, y0), cam.P(x1, y1), cam.P(x0, y1)]
      g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath()
      g.strokeStyle = '#E01A3C'; g.lineWidth = 3.5 + (reduced ? 0 : Math.sin(time * 5) * 1.2); g.stroke()
    }
    const sh = shake > 0 ? Math.sin(time * 80) * 2.2 : 0
    T.x0 = T.x - 12; T.x1 = T.x + 12; T.y0 = T.y - 12; T.y1 = T.y + 12
    peds.forEach(p => { const [x, y] = pedPos(p); p.x0 = x - 1.5; p.x1 = x + 1.5; p.y0 = y - 1.5; p.y1 = y + 1.5 })
    const list = sortDepth([...world.live, ...peds, ...lights, T])
    const tf = taxiFrame(cam, T)
    let covered = false, after = false
    for (const it of list) {
      if (it === T) {
        g.save(); g.translate(sh, 0); drawTaxi(g, cam, T, st, false); g.restore(); after = true; continue
      }
      let dy = 0
      if (it.blk >= 0 && marks[it.blk]?.kind === 'bad') { const u = (time - marks[it.blk].t) / .45; if (u < 1) dy = -Math.sin(u * Math.PI) * 5 * (1 - u * .5) }
      if (it.spr) g.drawImage(it.spr, it.fr[0], it.fr[1] + dy, it.fr[2] - it.fr[0], it.fr[3] - it.fr[1])
      else if (it.kind === 'ped') drawPed(it)
      else if (it.kind === 'light') drawLight(it)
      // дом (или вывеска) после машины, и рамки пересекаются: машину может быть не видно
      if (after && it.fr && it.kind !== 'lamp' && overlap(it.fr, tf)) covered = occludes(cam, it, T) || covered
    }
    g.drawImage(world.over, -PAN, -VM, W + 2 * PAN, world.cam.H + 2 * VM)
    // вывески мест и подписи — верхний слой, их всегда видно; если закрыли машину — её контур поверх
    for (const p of world.pins) { drawPin(p); if (!covered && overlap(pinFrame(p), tf)) covered = true }
    if (covered) drawTaxi(g, cam, T, st, true)
    // выхлоп и дым при ошибке
    puffs.forEach(p => {
      const k = Math.max(0, p.t); if (k <= 0) return
      const q = cam.P(p.x + p.vx * k * 20, p.y + p.vy * k * 20, 6 + k * 10)
      g.globalAlpha = Math.max(0, 1 - k * k); g.fillStyle = '#DCD6CB'; g.strokeStyle = INK; g.lineWidth = 1.1; g.beginPath(); g.arc(q[0], q[1], (6 + k * 14) * cam.s, 0, 7); g.fill(); g.stroke()
      g.fillStyle = '#F4F1EA'; g.beginPath(); g.arc(q[0] - 2 * cam.s, q[1] - 2 * cam.s, (2.5 + k * 6) * cam.s, 0, 7); g.fill()
    })
    g.globalAlpha = 1
    if (shake > 0) {
      const k = 1 - shake / .5, a = T.ang, q = cam.P(T.x + Math.cos(a) * 24, T.y + Math.sin(a) * 24, 10)
      g.strokeStyle = INK; g.lineWidth = 2.4; g.lineCap = 'round'; g.globalAlpha = 1 - k
      for (const r of [10, 19, 28]) { g.beginPath(); g.arc(q[0], q[1] - 6 * cam.s, (r + k * 16) * cam.s, -2.3, -0.8); g.stroke() }
      g.lineCap = 'butt'
      g.globalAlpha = 1
    }
  }
  const overlap = (a, b) => a[0] < b[2] - 2 && a[2] > b[0] + 2 && a[1] < b[3] - 2 && a[3] > b[1] + 2
  const pinFrame = p => { const w = p.w ?? 2 * p.R, x = pinX(p, w), y = p.at[1] + pinOff[places.indexOf(p.k)]; return [x - w / 2, y - p.R, x + w / 2, p.at[1] + p.R + 5] }
  // настоящее перекрытие: верх дома выше машины на экране, а сам дом ближе к зрителю
  function occludes(cam, it, Tt) {
    const top = cam.P((it.x0 + it.x1) / 2, (it.y0 + it.y1) / 2, it.hz)[1], car = cam.P(Tt.x, Tt.y, 4)[1]
    return top < car
  }

  let raf = 0, last = 0, alive = true
  function frame(dt) {
    time += dt
    if (drive) {
      drive.t += dt
      if (drive.light && drive.t > -0.45 && lights[0]) lights[0].green = true
      const s = drive.pl.at(Math.max(0, drive.t))
      T.x = s.x; T.y = s.y; T.ang = s.ang
      const v = s.v, acc = drive.t < 0 ? (drive.t > -0.18 ? -70 : 0) : s.acc
      st.brake = acc < -20 || v === 0
      pitch.target = Math.max(-3, Math.min(3, acc * 0.012))
      roll.target = Math.max(-2.4, Math.min(2.4, -Math.max(-.5, Math.min(.5, s.steer * 18)) * v * v * 0.0005))
      if (drive.t >= drive.pl.T) { const r = drive.resolve; drive = null; st.brake = true; roll.target = 0; pitch.target = 0; r() }
    }
    const on = Math.sin(time * Math.PI * 3) > 0
    st.blink = hazard ? (on ? [1, -1] : []) : (drive?.dir || signal) && on ? [drive?.dir || signal] : []
    pitch.step(dt); roll.step(dt); st.pitch = pitch.value; st.roll = roll.value
    pan.target = panTarget(); pan.step(dt); placeBlks()
    if (shake > 0) shake -= dt
    puffs = puffs.filter(p => (p.t += dt) < 1)
    peds.forEach(p => { if (p.stop > 0) p.stop -= dt; else { const len = Math.hypot(p.path[1][0] - p.path[0][0], p.path[1][1] - p.path[0][1]) || 1; p.t += dt * p.sp / len } })
    render()
  }
  const tick = t => {
    if (!alive) return
    if (!cv.isConnected) { if (time > 0.5) { alive = false; return } }
    const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 1 / 60; last = t
    frame(dt); raf = requestAnimationFrame(tick)
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (layout() && reduced) render() }) : null
  ro?.observe(host)
  layout()
  imgs.forEach(im => { im.onload = () => reduced && render() })
  if (typeof document !== 'undefined' && document.fonts?.load) document.fonts.load(`800 11px 'Noto Sans Georgian'`, 'ა').then(() => { if (!alive) return; placeButtons(); if (reduced) render() }).catch(() => {})
  if (reduced) render(); else raf = requestAnimationFrame(tick)

  const save = (parked = false) => { car.pose = { x: T.x, y: T.y, ang: T.ang, parked } }
  function go(segs, opts = {}) {
    if (reduced) {
      const e = segs[segs.length - 1].b, a = segs[segs.length - 1].a
      T.x = e[0]; T.y = e[1]; T.ang = opts.ang ?? Math.atan2(e[1] - a[1], e[0] - a[0]); render()
      return new Promise(r => setTimeout(r, 120))
    }
    const pl = plan(segs, { vmax: opts.vmax || 125, acc: 200 })
    return new Promise(resolve => { drive = { pl, t: -(opts.delay ?? 0.55), resolve, dir: opts.dir ?? 0, light: !!opts.light } })
  }
  // первый заезд урока: такси подъезжает к стоп-линии снизу
  if (!car.pose && !reduced) {
    const p = startPose(), hv = HV[h], from = [p.x - hv[0] * 90, p.y - hv[1] * 90]
    T.x = from[0]; T.y = from[1]
    go([{ type: 'line', a: from, b: [p.x, p.y] }], { delay: 0.05, vmax: 90 }).then(() => save())
  }

  return {
    el: host, blks,
    pose: () => ({ x: T.x, y: T.y, ang: T.ang, node: [...node], h }),
    // поворот на перекрёстке впереди: -1 налево, 0 прямо, 1 направо; машина доезжает до следующей стоп-линии
    async drive(dir) {
      signal = 0; hazard = false
      while (drive) await new Promise(r => setTimeout(r, 50))
      const C = [node[0] * B, node[1] * B], L = leg([T.x, T.y], C, HV[h], dir)
      const nh = (h + dir + 4) % 4
      if (reduced && lights[0]) lights[0].green = true
      await go(L.segs, { dir, light: true, ang: Math.atan2(HV[nh][1], HV[nh][0]) })
      h = nh; node = [node[0] + HV[nh][0], node[1] + HV[nh][1]]
      T.ang = Math.atan2(HV[h][1], HV[h][0])
      putLight(); save(); if (reduced) render()
    },
    // «остановите здесь»: прижаться к тротуару, мигает аварийка
    async park() {
      signal = 0
      while (drive) await new Promise(r => setTimeout(r, 50))
      const hv = HV[h], r = right(hv), from = [T.x, T.y], to = [T.x + hv[0] * 10 + r[0] * 6, T.y + hv[1] * 10 + r[1] * 6]
      lights.length = 0; hazard = true
      await go([{ type: 'bez', a: from, c1: [from[0] + hv[0] * 6, from[1] + hv[1] * 6], c2: [to[0] - hv[0] * 5, to[1] - hv[1] * 5], b: to }], { delay: 0.05, vmax: 40, ang: T.ang })
      T.ang = Math.atan2(hv[1], hv[0]); save(true); if (reduced) render()
    },
    // ошибка: гудок, кузов дёргается, из выхлопной — дым, прохожие замирают; машина остаётся на месте
    honk() {
      shake = 0.5; pitch.velocity -= 30
      const ca = Math.cos(T.ang), sa = Math.sin(T.ang)
      for (let k = 0; k < 4; k++) puffs.push({ x: T.x - ca * 22, y: T.y - sa * 22, vx: -ca * 1.2 + (k - 1.5) * .45, vy: -sa * 1.2 + (k - 1.5) * .45, t: reduced ? .35 : -k * .1 })
      peds.forEach(p => { p.stop = .9 })
      if (reduced) { render(); setTimeout(() => { puffs = []; shake = 0; render() }, 700) }
    },
    // поворотник заранее (когда пассажир сам называет поворот)
    signal(dir) { signal = dir === -1 || dir === 1 ? dir : 0; if (reduced) render() },
    mark(i, kind) { marks[i] = { kind, t: time }; if (reduced) render() },
    destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect() },
  }
}

// Для общих сцен уроков (lessonkit/scene): те же рисовалки и мир, что у такси. Поведение такси не меняется.
export { spring, shade, newCanvas, frameOf, sortDepth, buildWorld, iconImage, paintBox, paintTree, paintLamp, paintUmb, paintStall, paintFountain }
