// @ts-nocheck — холст рисует сам, типы сцены — в lessonkit/scene/types.
// Фирменная сцена модуля «Что лучше?» — «Рынок у моря» (план, раздел 1). Один холст (createScene): небо, горы, море,
// полосатый навес и прилавок рисуются один раз в слой; в кадре — только весы (коромысло на пружине, чаши с вещами),
// монеты в банку, кольца и искры, чайка и блики на воде. Весы наклоняются туда, где дороже (или тяжелее).
// Прогресс по модулю: с каждым уроком на рынке прибавляется (ящики с фруктами, флажки, фонари, второй навес),
// с 10-го урока — вечер и горящие фонари, в финале — праздник. Частиц не больше 60, без filter и теней на холсте.
import { createScene } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'

const INK = '#2A1F18'
const FLAGS = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57', '#F0506C']

export interface PanSpot { x: number; y: number; r: number }
export interface Market {
  /** Где чаши в покое (CSS-пиксели хоста): под них ставятся зоны касания и подписи. */
  pans(): { l: PanSpot; r: PanSpot }
  /** Положить вещь на чашу: падает сверху и отскакивает. val — цена или вес (наклон весов). */
  put(side: 'l' | 'r', svg: string, val: number, label?: string): Promise<void>
  /** Снять вещь с чаши (улетает вверх). */
  take(side: 'l' | 'r'): void
  /** Весы встают по вещам на чашах. */
  settle(): void
  /** Весы дёрнулись «не туда» и вздрогнули. */
  wobble(): void
  /** Кольцо и искры у чаши. */
  bloom(side: 'l' | 'r'): void
  /** Монеты летят в банку. */
  coins(n: number): void
  /** Серия: гирлянда над прилавком. */
  lights(on: boolean): void
  /** Праздник: салют, конфетти, все фонари. */
  party(): Promise<void>
  state(): { tilt: number; l: number | null; r: number | null; coins: number; lesson: number; lights: boolean; size: [number, number] }
  destroy(): void
}

const imgCache = new Map<string, HTMLImageElement>()
function imgOf(svg: string): HTMLImageElement {
  let im = imgCache.get(svg)
  if (im) return im
  let s = svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
  s = s.replace(/<svg\b([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg\b([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', '<svg width="128" height="128"')
  im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  imgCache.set(svg, im)
  return im
}

export function makeMarket(host: HTMLElement, o: { lesson: number; reduced?: boolean; tone?: (f: number, d: number, t?: string, g?: number, s?: number) => void }): Market {
  const lesson = Math.max(1, Math.min(15, o.lesson || 1)), evening = lesson >= 10, festive = lesson >= 15
  let G = null, tilt = 0, vel = 0, target = 0, shake = 0, coinsN = 0, lightsOn = false, lightsT = 0
  const pan = { l: null, r: null }
  let flying = [], parts = [], rings = []
  let scene = null, R = null

  function geo(W, H) {
    const cx = W / 2, counter = H - Math.max(38, H * 0.16)
    const L = Math.min(W * 0.31, 140), hang = Math.max(54, Math.min(H * 0.26, 120)), pr = Math.min(62, L * 0.5)
    const py = Math.max(H * 0.2, counter - hang - 128)
    return { W, H, cx, counter, L, hang, pr, py, jar: { x: W - Math.max(30, W * 0.09), y: counter - 2 } }
  }
  const spot = (s, a = 0) => {
    const k = s === 'l' ? -1 : 1
    return { x: G.cx + k * G.L * Math.cos(a), y: G.py + k * G.L * Math.sin(a) + G.hang }
  }

  function paint(g, { W, H }) {
    G = geo(W, H)
    const { counter } = G
    // небо: днём голубое, вечером — закат
    const sky = g.createLinearGradient(0, 0, 0, counter)
    if (evening) { sky.addColorStop(0, '#2B2F6B'); sky.addColorStop(0.55, '#B65E7A'); sky.addColorStop(1, '#F7A06B') }
    else { sky.addColorStop(0, '#8FCBF0'); sky.addColorStop(1, '#E6F6FF') }
    g.fillStyle = sky; g.fillRect(0, 0, W, H)
    const horizon = counter - Math.max(46, H * 0.2)
    // солнце / луна
    g.fillStyle = evening ? '#FFE08A' : '#FFD65A'; g.beginPath(); g.arc(W * 0.62, Math.max(26, H * 0.09) + 62, evening ? 12 : 15, 0, 7); g.fill()
    // горы
    g.fillStyle = evening ? '#5B4E86' : '#9DB7D6'
    g.beginPath(); g.moveTo(0, horizon); g.lineTo(W * 0.12, horizon - 38); g.lineTo(W * 0.26, horizon - 14); g.lineTo(W * 0.4, horizon - 52); g.lineTo(W * 0.58, horizon - 10); g.lineTo(W * 0.74, horizon - 34); g.lineTo(W, horizon - 8); g.lineTo(W, horizon); g.closePath(); g.fill()
    g.fillStyle = evening ? '#E9E3FF' : '#FFFFFF'; g.globalAlpha = 0.8
    g.beginPath(); g.moveTo(W * 0.4, horizon - 52); g.lineTo(W * 0.36, horizon - 40); g.lineTo(W * 0.44, horizon - 42); g.closePath(); g.fill(); g.globalAlpha = 1
    // море
    const sea = g.createLinearGradient(0, horizon, 0, counter)
    sea.addColorStop(0, evening ? '#3B4C8C' : '#3E9BD6'); sea.addColorStop(1, evening ? '#2A3366' : '#1F6FB0')
    g.fillStyle = sea; g.fillRect(0, horizon, W, counter - horizon)
    G.horizon = horizon
    // навес: полосы и фестоны
    const aw = Math.max(26, H * 0.09)
    const stripes = Math.max(8, Math.round(W / 34))
    for (let i = 0; i < stripes; i++) { g.fillStyle = i % 2 ? '#FFF7E6' : '#E01A3C'; g.fillRect((W / stripes) * i, 0, W / stripes + 1, aw) }
    for (let i = 0; i < stripes; i++) { g.fillStyle = i % 2 ? '#FFF7E6' : '#E01A3C'; g.beginPath(); g.arc((W / stripes) * (i + 0.5), aw, W / stripes / 2, 0, Math.PI); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke() }
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, aw); g.lineTo(W, aw); g.stroke()
    G.aw = aw + W / stripes / 2
    // флажки по прогрессу: с каждым уроком на верёвке прибавляется флажок
    const nf = Math.min(14, lesson + 1)
    g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(6, G.aw + 6); g.quadraticCurveTo(W / 2, G.aw + 26, W - 6, G.aw + 6); g.stroke()
    for (let i = 0; i < nf; i++) {
      const u = (i + 0.5) / 14, x = 6 + (W - 12) * u, y = G.aw + 6 + Math.sin(u * Math.PI) * 10
      g.fillStyle = FLAGS[i % FLAGS.length]; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x, y + 11); g.closePath(); g.fill(); g.lineWidth = 1; g.stroke()
    }
    // фонари на столбах (с 5-го урока); вечером горят
    G.lamps = []
    if (lesson >= 5) for (const x of [W * 0.07, W * 0.93]) {
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, counter); g.lineTo(x, G.aw + 30); g.stroke()
      g.fillStyle = evening ? '#FFE08A' : '#F7EBD0'; g.beginPath(); g.arc(x, G.aw + 26, 7, 0, 7); g.fill(); g.lineWidth = 1.6; g.stroke()
      G.lamps.push([x, G.aw + 26])
    }
    // ящики с фруктами у прилавка: по одному за урок (до 6)
    const crates = Math.min(6, Math.ceil(lesson / 2))
    for (let i = 0; i < crates; i++) {
      const left = i % 2 === 0, k = Math.floor(i / 2), cw = 30, x = left ? 8 + k * (cw + 4) : W - 8 - cw - k * (cw + 4), y = counter - 20
      if (Math.abs(x + cw / 2 - G.cx) < G.L + G.pr + 10) continue
      g.fillStyle = '#C98B4A'; g.fillRect(x, y, cw, 20); g.strokeStyle = INK; g.lineWidth = 1.4; g.strokeRect(x, y, cw, 20)
      const fc = ['#E01A3C', '#F5B820', '#2E8B57', '#F0506C', '#FF9A3C', '#7A3FA0'][i]
      for (let j = 0; j < 3; j++) { g.fillStyle = fc; g.beginPath(); g.arc(x + 7 + j * 8, y - 2, 4.5, 0, 7); g.fill(); g.lineWidth = 1; g.stroke() }
    }
    // прилавок
    g.fillStyle = '#B9793F'; g.fillRect(0, counter, W, H - counter); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, counter); g.lineTo(W, counter); g.stroke()
    g.fillStyle = '#DDA86A'; g.fillRect(0, counter - 6, W, 8); g.strokeRect(-2, counter - 6, W + 4, 8)
    g.strokeStyle = '#8C5A31'; g.lineWidth = 2; for (let y = counter + 14; y < H; y += 14) { g.beginPath(); g.moveTo(10, y); g.lineTo(W - 10, y); g.stroke() }
    // стойка весов
    const { cx, py } = G
    g.fillStyle = '#7A4A26'; roundRect(g, cx - 30, counter - 14, 60, 12, 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke()
    const st = g.createLinearGradient(cx - 5, 0, cx + 5, 0); st.addColorStop(0, '#FFE9A6'); st.addColorStop(0.5, '#E0A93A'); st.addColorStop(1, '#9C6A12')
    g.fillStyle = st; g.fillRect(cx - 4, py, 8, counter - 14 - py); g.strokeRect(cx - 4, py, 8, counter - 14 - py)
    // банка для выручки
    const J = G.jar
    g.fillStyle = 'rgba(220,240,255,.6)'; roundRect(g, J.x - 15, J.y - 32, 30, 32, 6); g.fill(); g.lineWidth = 1.8; g.stroke()
    g.fillStyle = '#C98B4A'; g.fillRect(J.x - 16, J.y - 36, 32, 5); g.strokeRect(J.x - 16, J.y - 36, 32, 5)
  }

  // вещь в чаше: стоит на дне (низ картинки — ниже края чаши, передний край чаши рисуется поверх); t — падение сверху
  function thingBox(P, th) {
    const s = G.pr * 1.35
    const u = Math.min(1, th.t), dy = -(1 - u) * (1 - u) * 120
    const sq = th.t >= 1 && th.bump > 0 ? Math.sin(th.bump * Math.PI) * 0.12 : 0
    return { s, sq, x: P.x, bottom: P.y + G.pr * 0.3 + dy }
  }
  function drawThing(g, P, th) {
    const { s, sq, x, bottom } = thingBox(P, th)
    if (th.img.complete && th.img.naturalWidth) g.drawImage(th.img, x - s / 2 * (1 + sq), bottom - s * (1 - sq), s * (1 + sq), s * (1 - sq))
  }
  function drawLabel(g, P, th) {
    if (!th.label || th.t < 1) return
    const { s, bottom } = thingBox(P, th)
    g.font = '800 13px system-ui, sans-serif'; const w = g.measureText(th.label).width + 14, y = bottom - s - 6
    g.fillStyle = '#FFFDF6'; roundRect(g, P.x - w / 2, y - 10, w, 19, 9); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke()
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(th.label, P.x, y)
  }
  function drawChains(g, P, pivot) {
    g.strokeStyle = '#8C7A5E'; g.lineWidth = 1.6
    g.beginPath(); g.moveTo(pivot.x, pivot.y); g.lineTo(P.x - G.pr * 0.9, P.y); g.moveTo(pivot.x, pivot.y); g.lineTo(P.x + G.pr * 0.9, P.y); g.stroke()
  }
  function drawDish(g, P) {
    const dish = g.createLinearGradient(P.x - G.pr, 0, P.x + G.pr, 0); dish.addColorStop(0, '#FFE9A6'); dish.addColorStop(0.5, '#E0A93A'); dish.addColorStop(1, '#9C6A12')
    g.fillStyle = dish; g.beginPath(); g.moveTo(P.x - G.pr, P.y); g.lineTo(P.x + G.pr, P.y); g.quadraticCurveTo(P.x, P.y + G.pr * 0.62, P.x - G.pr, P.y); g.closePath(); g.fill()
    g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke()
  }

  function frame(g, dt, time, { W, H }) {
    if (!G) return false
    let moving = false
    // живой фон: блики на воде и чайка
    if (!o.reduced) {
      g.strokeStyle = evening ? 'rgba(255,224,138,.55)' : 'rgba(255,255,255,.6)'; g.lineWidth = 2
      for (let i = 0; i < 6; i++) {
        const x = ((i * 71 + time * 14) % (W + 40)) - 20, y = G.horizon + 8 + ((i * 13) % Math.max(10, G.counter - G.horizon - 16))
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y); g.stroke()
      }
      const gx = ((time * 22) % (W + 80)) - 40, gy = G.aw + 50 + Math.sin(time * 1.3) * 8, fl = Math.sin(time * 7) * 4
      g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(gx - 8, gy - fl); g.quadraticCurveTo(gx - 4, gy - 4, gx, gy); g.quadraticCurveTo(gx + 4, gy - 4, gx + 8, gy - fl); g.stroke()
      moving = true
    }
    // фонари вечером мерцают
    if (evening && G.lamps.length) for (const [x, y] of G.lamps) { g.globalAlpha = 0.25 + 0.08 * Math.sin(time * 3 + x); g.fillStyle = '#FFD65A'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); g.globalAlpha = 1 }
    // гирлянда серии
    if (lightsOn || lightsT > 0) {
      lightsT = Math.max(0, Math.min(1, lightsT + (lightsOn ? dt * 1.5 : -dt * 2)))
      const n = 11
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, x = 10 + (W - 20) * u, y = G.aw + 4 + Math.sin(u * Math.PI) * 6, on = lightsT * n > i
        if (!on) continue
        const tw = 0.7 + 0.3 * Math.sin(time * 6 + i)
        g.globalAlpha = 0.35 * tw; g.fillStyle = FLAGS[i % 4]; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill()
        g.globalAlpha = 1; g.fillStyle = FLAGS[i % 4]; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill()
      }
      moving = true
    }
    // коромысло на пружине
    const k = 60, d = 9
    const acc = -k * (tilt - target) - d * vel
    vel += acc * Math.min(dt, 0.05); tilt += vel * Math.min(dt, 0.05)
    if (Math.abs(vel) > 0.0005 || Math.abs(tilt - target) > 0.0005) moving = true
    else { tilt = target; vel = 0 }
    if (shake > 0) { shake = Math.max(0, shake - dt * 2.4); moving = true }
    const a = tilt + (shake > 0 ? Math.sin(shake * 40) * 0.05 * shake : 0)
    const { cx, py, L } = G
    const el = { x: cx - L * Math.cos(a), y: py - L * Math.sin(a) }, er = { x: cx + L * Math.cos(a), y: py + L * Math.sin(a) }
    const Pl = { x: el.x, y: el.y + G.hang }, Pr = { x: er.x, y: er.y + G.hang }
    drawChains(g, Pl, el); drawChains(g, Pr, er)
    for (const [side, P] of [['l', Pl], ['r', Pr]]) {
      const th = pan[side]
      if (th) {
        if (th.t < 1) { th.t = Math.min(1, th.t + dt * (o.reduced ? 99 : 3.2)); moving = true; if (th.t >= 1) { th.bump = 1; th.onLand?.() } }
        if (th.bump > 0) { th.bump = Math.max(0, th.bump - dt * 3.5); moving = true }
        drawThing(g, P, th)
      }
      drawDish(g, P)
      if (th) drawLabel(g, P, th)
    }
    // коромысло поверх цепочек
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(el.x, el.y); g.lineTo(er.x, er.y); g.stroke()
    g.strokeStyle = '#E0A93A'; g.lineWidth = 4; g.beginPath(); g.moveTo(el.x, el.y); g.lineTo(er.x, er.y); g.stroke(); g.lineCap = 'butt'
    // стрелка-указатель
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, py); g.lineTo(cx + Math.sin(a) * 26, py - Math.cos(a) * 26); g.stroke()
    g.fillStyle = '#F5B820'; g.beginPath(); g.arc(cx, py, 6, 0, 7); g.fill(); g.lineWidth = 1.6; g.stroke()
    // снятые вещи улетают
    flying = flying.filter(f => (f.t += dt * (o.reduced ? 99 : 4)) < 1)
    for (const f of flying) { const s = G.pr * 1.35 * (1 - f.t * 0.7); g.globalAlpha = (1 - f.t) * 0.8; if (f.img.complete) g.drawImage(f.img, f.x - s / 2, f.y + G.pr * 0.3 - s, s, s); g.globalAlpha = 1; moving = true }
    // монеты в банку и стопка в банке
    const J = G.jar
    let stacked = 0
    for (const c of parts) if (c.coin) {
      if (c.t < 1) { c.t = Math.min(1, c.t + dt * (o.reduced ? 99 : 1.8)); moving = true; const u = Math.max(0, c.t); coin(g, c.x0 + (J.x - c.x0) * u, c.y0 + (J.y - 24 - c.y0) * u - Math.sin(u * Math.PI) * 50) } else stacked++
    }
    for (let i = 0; i < Math.min(coinsN, 15); i++) coin(g, J.x - 7 + (i % 3) * 7, J.y - 5 - Math.floor(i / 3) * 4, 0.8)
    parts = parts.filter(p => p.coin ? p.t < 1 : (p.t += dt) < p.life)
    for (const p of parts) if (!p.coin) { p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 2.4, 0, 7); g.fill(); moving = true }
    g.globalAlpha = 1
    rings = rings.filter(r => (r.t += dt * 1.6) < 1)
    for (const r of rings) { g.globalAlpha = 1 - r.t; g.strokeStyle = r.c; g.lineWidth = 3 * (1 - r.t) + 1; g.beginPath(); g.ellipse(r.x, r.y, 8 + r.t * 44, (8 + r.t * 44) * 0.5, 0, 0, 7); g.stroke(); moving = true }
    g.globalAlpha = 1
    return moving
  }

  scene = createScene(host, { paint, frame, reduced: o.reduced, className: 'cc-market-cv' })
  R = makeRewards(scene, {})
  if (festive) R.dusk(false)

  function settle() {
    const l = pan.l?.val, r = pan.r?.val
    if (l == null && r == null) target = 0
    else if (r == null) target = -0.16
    else if (l == null) target = 0.16
    else { const m = Math.max(l, r, 1); target = Math.max(-0.3, Math.min(0.3, ((r - l) / m) * 0.42)); if (l === r) target = 0 }
    scene.touch()
  }
  const sideXY = s => { const P = spot(s, tilt); return [P.x, P.y - G.pr * 0.6] }
  const api: Market = {
    pans() {
      if (!G) return { l: { x: 0, y: 0, r: 0 }, r: { x: 0, y: 0, r: 0 } }
      const l = spot('l'), r = spot('r')
      return { l: { x: l.x, y: l.y, r: G.pr }, r: { x: r.x, y: r.y, r: G.pr } }
    },
    put(side, svg, val, label) {
      return new Promise(res => {
        const img = imgOf(svg)
        const th = { img, val, label, t: o.reduced ? 1 : 0, bump: 0, onLand: () => { o.tone?.(220 + Math.min(val, 12) * 40, 0.12, 'sine', 0.14, 120); settle(); res() } }
        pan[side] = th
        if (o.reduced) { settle(); res() }
        scene.touch()
      })
    },
    take(side) {
      const th = pan[side]
      if (!th || !G) return
      const P = spot(side, tilt); flying.push({ img: th.img, x: P.x, y: P.y, t: 0 }); pan[side] = null; settle()
    },
    settle,
    wobble() { shake = 1; o.tone?.(150, 0.2, 'sawtooth', 0.05, 110); scene.touch() },
    bloom(side) {
      if (!G) return
      const [x, y] = sideXY(side)
      rings.push({ x, y, t: 0, c: '#F5B820' })
      if (!o.reduced) for (let i = 0; i < 14 && parts.length < 60; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 70 + Math.random() * 80; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.6 + Math.random() * 0.4, c: FLAGS[i % 5] }) }
      scene.touch()
    },
    coins(n) {
      if (!G) return
      for (let i = 0; i < n && parts.length < 60; i++) parts.push({ coin: true, x0: G.cx + (Math.random() - 0.5) * 60, y0: G.py + G.hang - 20, t: -i * 0.15 })
      coinsN += n
      o.tone?.(1318, 0.08, 'triangle', 0.07)
      scene.touch()
    },
    lights(on) { lightsOn = on; scene.touch() },
    async party() {
      if (!G) return
      lightsOn = true
      if (evening) R.dusk(true)
      const pts = [[G.W * 0.25, G.H * 0.3], [G.W * 0.75, G.H * 0.26], [G.W * 0.5, G.H * 0.18]]
      for (const [x, y] of pts) { R.fireworks(x, y); o.tone?.(660, 0.18, 'triangle', 0.08, 990); await wait(o.reduced ? 50 : 420) }
      R.confettiOver(); scene.touch()
      await wait(o.reduced ? 100 : 900)
    },
    state: () => ({ tilt: +tilt.toFixed(3), l: pan.l?.val ?? null, r: pan.r?.val ?? null, coins: coinsN, lesson, lights: lightsOn, size: [G?.W ?? 0, G?.H ?? 0] }),
    destroy() { scene.destroy() },
  }
  return api
}

const wait = ms => new Promise(r => setTimeout(r, ms))
function coin(g, x, y, s = 1) {
  g.fillStyle = '#D49B2A'; g.beginPath(); g.ellipse(x, y + 1.5 * s, 6 * s, 3 * s, 0, 0, 7); g.fill()
  g.fillStyle = '#FFE08A'; g.beginPath(); g.ellipse(x, y, 6 * s, 3 * s, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke()
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}
