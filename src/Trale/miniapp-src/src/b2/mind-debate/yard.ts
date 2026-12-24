// @ts-nocheck
// Двор с балконом — холст «Башни против лапы» (reasonTowerLevel). Башня — без движка: наклон одна пружина (angle, vel),
// удар лапой даёт импульс, исход известен заранее. Блок ложится туда, куда его бросили: криво сложил — криво стоит.
// Двор растёт по урокам: 1–5 строится скамья, с 6-го собирается публика; холодильник стоит в углу с первого урока и иногда гудит.
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { draw, onSprite, preload } from './sprites'

const INK = '#2A1F18', FONT = "'Noto Sans Georgian', 'Manrope', system-ui, sans-serif"
const FILL = { o: ['#5E9BE6', '#1B5FB0'], one: ['#F0A27C', '#C9582E'], ex: ['#FFE48A', '#E0A012'], plus: ['#94D696', '#3E8E41'], but: ['#FFFDF6', '#D9CBAA'], so: ['#FF6B81', '#B0102C'], cat: ['#C7CCD3', '#8E959E'], base: ['#D9CBAA', '#A8946A'] }
export interface TowerBlock { role: keyof typeof FILL; label: string; pic?: string }
export interface Yard {
  /** Новая башня из n блоков; base — подпись камня, на котором она стоит. */
  start(n: number, base?: string): void
  put(b: TowerBlock, x: number | null): Promise<number>
  /** Лапа: good — качнулась и стоит; pop — внутри пусто, вылетает голубь; hat — крыша коту на голову; back — блок отскочил Бомборе в лапы. */
  paw(kind: 'good' | 'pop' | 'hat' | 'back' | 'gift'): Promise<void>
  /** Кот построил вверх ногами; flip — перевернуть. */
  upside(blocks: TowerBlock[]): void
  flip(): Promise<void>
  climb(): Promise<void>
  rival(label: string): number
  topple(): void
  bite(): number
  arms(o: { pic: string; left: string; right: string } | null): void
  plate(side: 0 | 1): [number, number, number, number]
  load(side: 0 | 1, text: string, kind: 'ok' | 'up' | 'off'): Promise<void>
  level(): Promise<void>
  wave(): void
  party(): void
  destroy(): void
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
/** Текст в рамку: сам переносится и уменьшается. */
export function fitText(g, text, x, y, w, h, max = 14, color = INK) {
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'
  for (let s = max; s >= 9; s--) {
    g.font = `800 ${s}px ${FONT}`
    const lines = ['']; for (const word of text.split(' ')) { const t = lines[lines.length - 1]; const next = t ? t + ' ' + word : word; if (g.measureText(next).width > w && t) lines.push(word); else lines[lines.length - 1] = next }
    if ((lines.length * s * 1.12 <= h && lines.every((l) => g.measureText(l).width <= w)) || s === 9) { lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * s * 1.12)); return }
  }
}

export function createYard(host: HTMLElement, o: { lesson: number; reduced?: boolean; fx?: any; race?: boolean; arms?: boolean }): Yard {
  const L = o.lesson
  let G = null, blocks = [], n = 4, base = '', angle = 0, vel = 0, arm = null, hats = [], fly = [], puffs = [], bomb = { x: 0, y: 0, m: 'b_happy' }, cheese = 0, cheer = 0, bites = 0
  let rivals = [], rivalFall = 0, beam = null, turn = 0, upside = false, wave = 0, catLift = 0, catVel = 0
  const birds = Math.min(12, Math.max(1, L + 1))
  const wait = (ms) => new Promise((res) => setTimeout(res, (o.reduced ? ms * 0.5 : ms) / sceneSpeed()))
  preload(['b_happy', 'b_cheer', 'c_happy', 'c_cheer', 'pigeon', 'pigeon_fly', 'paw', 'n_happy', 'n_cheer', 'dog', ...['khach', 'fridge', 'sea', 'mount', 'cat', 'dooropen', 'sun', 'cloud', 'coin', 'train', 'bus', 'tree', 'bubble', 'sofa', 'khin', 'metro', 'flat'].map((k) => 't_' + k)])
  function layout({ W, H }) {
    const gy = H - 14, by = Math.max(66, H * 0.27)
    G = { W, H, gy, by, bx: W * 0.86, bw: Math.min(o.race ? 140 : 190, W * (o.race ? 0.36 : 0.46)), tx: W * (o.race ? 0.545 : 0.45), cat: o.race ? W * 0.075 : W * 0.11, rx: W * 0.235 }
    bomb.x = W * 0.755; bomb.y = gy
  }
  const bh = () => Math.min(62, (G.gy - 10 - G.by) / n)
  function paint(g, { W, H }) {
    const a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#8CCBF5'); a.addColorStop(1, '#EAF7FF'); g.fillStyle = a; g.fillRect(0, 0, W, H)
    g.fillStyle = '#A9D3A0'; g.beginPath(); g.moveTo(0, H * 0.72); g.quadraticCurveTo(W * 0.25, H * 0.5, W * 0.55, H * 0.68); g.quadraticCurveTo(W * 0.8, H * 0.58, W, H * 0.7); g.lineTo(W, H); g.lineTo(0, H); g.fill()
    // забор
    g.strokeStyle = INK; g.lineWidth = 1.5
    for (let x = 4; x < W * 0.74; x += 19) { g.fillStyle = '#E9D2A8'; g.beginPath(); g.moveTo(x, G.gy); g.lineTo(x, H * 0.72); g.lineTo(x + 7, H * 0.72 - 7); g.lineTo(x + 14, H * 0.72); g.lineTo(x + 14, G.gy); g.closePath(); g.fill(); g.stroke() }
    // дом с балконом
    const hx = W * 0.77; g.fillStyle = '#F6DDB0'; g.lineWidth = 2; g.fillRect(hx, 30, W, H); g.strokeRect(hx, 30, W, H); g.fillStyle = '#C4472C'; g.beginPath(); g.moveTo(hx - 10, 32); g.lineTo(hx + 12, 12); g.lineTo(W + 4, 12); g.lineTo(W + 4, 32); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#7A5230'; rr(g, hx + 14, G.by - 40, W - hx - 28, 42, 5); g.fill(); g.stroke()
    g.fillStyle = '#A8692E'; g.fillRect(hx - 16, G.by, W - hx + 20, 8); g.strokeRect(hx - 16, G.by, W - hx + 20, 8)
    // земля, скамья публики
    g.fillStyle = '#D8B98A'; g.fillRect(0, G.gy - 2, W, H); g.beginPath(); g.moveTo(0, G.gy - 2); g.lineTo(W, G.gy - 2); g.stroke()
    // провод
    g.strokeStyle = '#4A4038'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-4, 20); g.quadraticCurveTo(W * 0.4, 36, W * 0.79, 22); g.stroke()
    // балясины
    g.lineWidth = 1.4; for (let x = hx - 12; x < W; x += 11) { g.fillStyle = '#D9A066'; g.fillRect(x, G.by + 8, 5, 13); g.strokeRect(x, G.by + 8, 5, 13) }
  }
  const wireY = (x) => { const t = x / (G.W * 0.79); return 20 * (1 - t) * (1 - t) + 72 * t * (1 - t) + 22 * t * t }
  function face(g, b, w, h, rotated) {
    const [c1, c2] = FILL[b.role], gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 2
    if (b.role === 'so') { g.beginPath(); g.moveTo(-w / 2 - 9, 0); g.lineTo(-w / 2 + 16, -h + 1); g.lineTo(w / 2 - 16, -h + 1); g.lineTo(w / 2 + 9, 0); g.closePath() } else rr(g, -w / 2, -h + 1, w, h - 1.5, b.role === 'o' || b.role === 'base' ? 4 : 7)
    g.fill(); g.stroke()
    g.globalAlpha = 0.45; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-w / 2 + 18, -h + 5.5); g.lineTo(w / 2 - 34, -h + 5.5); g.stroke(); g.globalAlpha = 1
    const dark = b.role === 'ex' || b.role === 'but' || b.role === 'cat' || b.role === 'base', pic = b.pic && h > 17, ps = Math.min(h - 6, 36)
    if (rotated) { g.save(); g.rotate(Math.PI); g.translate(0, h) }
    fitText(g, b.label, pic ? -ps / 2 + 2 : 0, -h / 2 + 1, w - (pic ? ps + 14 : 14) - (b.role === 'so' ? 18 : 0), h - 5, 17, dark ? INK : '#FFFFFF')
    if (pic) draw(g, 't_' + b.pic, w / 2 - ps / 2 - (b.role === 'so' ? 13 : 4), -h / 2, ps, { mid: true })
    if (rotated) g.restore()
  }
  const posOf = (i) => { const k = i + 0.5; return [G.tx + (blocks[i]?.dx ?? 0) + Math.sin(angle) * k * bh() * 1.5, G.gy - 10 - i * bh()] }
  let inside = false
  // touch внутри кадра завёл бы второй цикл отрисовки: кадр и так идёт дальше
  const touch = () => { if (!inside) scene.touch() }
  const scene = createScene(host, {
    reduced: o.reduced, className: 'db-cv', layout, paint,
    frame(g, dt, time, size) { inside = true; try { return frame(g, dt, time, size) } finally { inside = false } },
  })
  function frame(g, dt, time, { W, H }) {
      if (!G) return false
      const h = bh(), joy = cheer > 0
      if (cheer > 0) cheer -= dt
      if (wave > 0) wave -= dt
      const kk = 90 / Math.max(1, blocks.length * 0.5); vel += (-kk * angle - 3.4 * vel) * dt; angle += vel * dt; if (o.reduced) angle = vel = 0
      // публика на проводе; холодильник гудит раз в несколько секунд — разгадка суда всё время на виду
      for (let i = 0; i < birds; i++) { const x = W * 0.05 + (i * W * 0.71) / 12, up = wave > 0 ? Math.max(0, Math.sin(time * 9 - i * 0.7)) * 10 : joy ? Math.abs(Math.sin(time * 8 + i)) * 5 : 0; draw(g, up > 3 ? 'pigeon_fly' : 'pigeon', x, wireY(x) + 1 - up, 19, { flip: i % 3 === 1 }) }
      const hum = time % 6 > 4.9 ? Math.sin(time * 70) * 1 : 0
      draw(g, 't_fridge', W - 20 + hum, G.gy + 1, Math.min(50, H * 0.2))
      if (hum) { g.strokeStyle = '#5E7A94'; g.lineWidth = 1.6; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(W - 38 - i * 6, G.gy - 32, 5 + i * 3, 2.4, 3.9); g.stroke() } }
      if (L >= 5 && !o.race && !beam) draw(g, joy ? 'n_cheer' : 'n_happy', W * 0.255, G.gy, Math.min(64, H * 0.26) + (joy ? Math.abs(Math.sin(time * 8)) * 4 : 0))
      // хачапури на балконе, ниточка сыра
      const kx = G.bx, ky = G.by - 8 - (cheese ? 14 : 0)
      if (beam) balance(g, dt, time)
      else tower(g, dt, h)
      if (o.race) other(g, dt)
      if (cheese > 0) {
        cheese = o.reduced ? 1 : Math.min(1, cheese + dt * 1.1)
        const cx = kx - 30, len = (G.gy - ky - 26) * Math.min(1, cheese * 1.3), sw = Math.sin(time * 3) * 12
        g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 12, ky); g.quadraticCurveTo(cx - 6 + sw * 0.4, ky + len * 0.5, cx + sw, ky + len); g.stroke(); g.strokeStyle = '#FFD75E'; g.lineWidth = 6.5; g.stroke()
        draw(g, 'c_cheer', cx + sw, ky + len + 26, 50, { rot: sw * 0.02 })
      }
      if (bites < 3) { g.save(); if (bites) { g.beginPath(); g.rect(kx - 30 + bites * 14, 0, 90, H); g.clip() } draw(g, 't_khach', kx, ky, 44, { mid: true, rot: cheese ? Math.sin(time * 6) * 0.08 : 0 }); g.restore() }
      cat(g, dt, time, joy)
      if (!beam) draw(g, bomb.m, bomb.x, bomb.y, bomb.h ?? Math.min(74, H * 0.28))
      // отлетевшие блоки, перья, голуби
      if (o.reduced) { fly = []; puffs = [] }
      fly = fly.filter((f) => { f.t += dt * (o.reduced ? 4 : 1); f.x += f.vx * dt; f.y += f.vy * dt; f.vy += f.g * dt; g.save(); g.translate(f.x, f.y); if (f.b) { g.rotate(f.t * f.spin); face(g, f.b, f.w, f.h) } else { g.restore(); g.save(); draw(g, f.s, f.x, f.y + Math.sin(f.t * 16) * 3, f.z, { mid: true, flip: f.vx > 0 }) } g.restore(); return f.t < f.life })
      puffs = puffs.filter((f) => { f.t += dt; const k = f.t / f.life; g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = f.c; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.ellipse(f.x + f.vx * f.t, f.y + f.vy * f.t + 60 * f.t * f.t, 5 * (1 - k * 0.4), 2.6, f.r + f.t * 4, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; return f.t < f.life })
      return true
  }
  const rew = makeRewards(scene, { fx: o.fx })
  const un = onSprite(() => touch())
  const feathers = (x, y, k = 12, c = ['#FFFDF6', '#A9B4D4', '#8E9AC0']) => { for (let i = 0; i < k; i++) puffs.push({ x, y, vx: Math.cos(i * 2.4) * (40 + (i % 4) * 22), vy: -50 - (i % 5) * 18, r: i, t: 0, life: 0.9 + (i % 3) * 0.2, c: c[i % c.length] }) }
  function tower(g, dt, h) {
    g.save()
    if (turn) { g.translate(G.tx, G.gy - 10 - (blocks.length * h) / 2); g.rotate(turn * Math.PI); g.translate(-G.tx, -(G.gy - 10 - (blocks.length * h) / 2)) }
    // камень-основание
    g.save(); g.translate(G.tx, G.gy); g.fillStyle = '#9A8A6C'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, -G.bw / 2 - 12, -10, G.bw + 24, 12, 4); if (!turn) { g.fill(); g.stroke(); if (base) { rr(g, -44, -14, 88, 18, 8); g.fillStyle = '#FFFDF6'; g.fill(); g.stroke(); fitText(g, base, 0, -4.500, 80, 16, 13) } } g.restore()
    blocks.forEach((b, i) => {
      b.t = Math.min(1, b.t + dt * 4.4); if (o.reduced) b.t = 1
      const [x, y] = posOf(i), fall = (1 - b.t) ** 2 * 90, sq = b.t >= 1 ? 1 + Math.max(0, 0.18 - b.land) * Math.sin(b.land * 30) : 1
      if (b.t >= 1) b.land += dt
      g.save(); g.translate(x, y - fall); g.rotate(angle * (i + 1) * 0.55 + (b.dx / G.bw) * 0.12); g.scale((b.grow ?? 1) * (2 - sq), (b.grow ?? 1) * sq); face(g, b, G.bw + (b.role === 'o' ? 18 : 0), h, upside); g.restore()
    })
    // где ляжет следующий — пунктир
    if (!upside && blocks.length < n && !arm && !cheese) { const [x, y] = [G.tx + Math.sin(angle) * blocks.length * h * 1.5, G.gy - 10 - blocks.length * h]; g.setLineDash([6, 5]); g.strokeStyle = 'rgba(42,31,24,.55)'; g.lineWidth = 2; rr(g, x - G.bw / 2, y - h + 2, G.bw, h - 3, 7); g.stroke(); g.setLineDash([]) }
    g.restore()
  }
  function other(g, dt) {
    const h = Math.min(30, (G.gy - 10 - G.by) / 5), w = Math.min(74, G.W * 0.2)
    if (rivalFall > 0) rivalFall = Math.max(0, rivalFall - dt)
    rivals.forEach((r, i) => { r.t = o.reduced ? 1 : Math.min(1, r.t + dt * 4); g.save(); g.translate(G.rx + Math.sin(i * 2.3) * 5, G.gy - 4 - i * h - (1 - r.t) * 40); g.rotate(Math.sin(i * 1.7) * 0.05); face(g, { role: 'cat', label: r.label }, w, h); g.restore() })
  }
  function cat(g, dt, time, joy) {
    catVel += (-260 * catLift - 7 * catVel) * dt; catLift += catVel * dt; if (o.reduced) catLift = 0
    let x = G.cat, y = G.gy, size = Math.min(o.race ? 62 : 84, G.H * 0.26)
    if (beam) { x = beam.cx; y = beam.cy } else if (o.race && rivals.length) { x = G.rx; y = G.gy - 4 - rivals.length * Math.min(30, (G.gy - 10 - G.by) / 5) + 3; size *= 0.86 }
    if (cheese > 0 && !beam) return
    let squash = 0
    if (arm) { arm.t += dt * (o.reduced ? 9 : 1); squash = arm.t < 0.32 ? Math.sin((arm.t / 0.32) * 1.57) * 0.14 : 0 }
    draw(g, joy || beam?.fun ? 'c_cheer' : 'c_happy', x, y - Math.max(0, catLift), size, { sx: 1 + squash, sy: 1 - squash, flip: true, rot: beam ? beam.a * 0.8 : 0 })
    hats.forEach((b, i) => { g.save(); g.translate(x, y - size * 0.86 - i * 13 + squash * 20 - Math.max(0, catLift)); g.rotate(-0.12 + i * 0.16); face(g, b, 62, 15); g.restore() })
    if (arm) {
      // замах — и тычок мягкой лапой
      const reach = G.tx - G.bw / 2 - 8 - (x + 10), k = arm.t < 0.32 ? -0.12 * Math.sin((arm.t / 0.32) * 1.57) : arm.t < 0.44 ? (arm.t - 0.32) / 0.12 : Math.max(0, 1 - (arm.t - 0.52) / 0.3), sx = x + 12, sy = y - size * 0.42, ex = sx + 14 + reach * k, ey = sy + (arm.y - sy) * Math.max(0, k)
      g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2 - 12 * (1 - Math.abs(k)), ex, ey); g.stroke(); g.strokeStyle = '#9AA0A6'; g.lineWidth = 11; g.stroke()
      draw(g, 'paw', ex + 4, ey, 32, { mid: true, rot: 1.2 })
      if (!arm.hit && arm.t >= 0.44) { arm.hit = 1; arm.on() }
      if (arm.t > 0.86) arm = null
    }
  }
  /* ── весы ── */
  function balance(g, dt, time) {
    const b = beam, { W, gy } = G, px = W * 0.46, py = Math.max(74, G.H * 0.36), arml = Math.min(W * 0.3, 118), tw = Math.min(W * 0.32, 122)
    const want = b.goal; b.v += (70 * (want - b.a) - 5.5 * b.v) * dt; b.a += b.v * dt; if (o.reduced) b.a = want
    // кот съезжает к тяжёлой стороне
    b.p += (Math.sign(b.a) * Math.min(1, Math.abs(b.a) * 5) - b.p) * (o.reduced ? 1 : Math.min(1, dt * 3.2))
    g.strokeStyle = INK; g.lineWidth = 2; g.fillStyle = '#A8692E'; g.beginPath(); g.moveTo(px - 7, py); g.lineTo(px - 13, gy); g.lineTo(px + 13, gy); g.lineTo(px + 7, py); g.closePath(); g.fill(); g.stroke()
    g.save(); g.translate(px, gy - 24); g.fillStyle = '#FFFDF6'; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.fill(); g.stroke(); draw(g, 't_' + b.pic, 0, 0, 32, { mid: true }); g.restore()
    const ca = Math.cos(b.a), sa = Math.sin(b.a), ends = [[px - ca * arml, py - sa * arml], [px + ca * arml, py + sa * arml]]
    ends.forEach(([ex, ey], i) => {
      const y = ey + 34, th = 38
      b.at[i] = [ex, y, tw, th]
      g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - tw / 2 + 6, y + th); g.moveTo(ex, ey); g.lineTo(ex + tw / 2 - 6, y + th); g.stroke()
      g.fillStyle = '#F5B820'; g.lineWidth = 2; rr(g, ex - tw / 2, y + th, tw, 8, 4); g.fill(); g.stroke()
      const it = b.items[i]
      if (it) { it.t = o.reduced ? 1 : Math.min(1, it.t + dt * 5); const lift = (1 - it.t) ** 2 * -50 + (it.off ?? 0); g.save(); g.translate(ex, y + th + lift); face(g, { role: i ? 'plus' : 'but', label: it.text }, tw - 8, th - 2); g.restore() }
      else { g.setLineDash([6, 5]); g.strokeStyle = 'rgba(42,31,24,.6)'; rr(g, ex - tw / 2 + 5, y + 4, tw - 10, th - 7, 7); g.stroke(); g.setLineDash([]) }
      draw(g, i ? 't_sun' : 't_cloud', ex, y - 13, 28, { mid: true })
      g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1.5; if (b.signs[i]) { rr(g, ex - tw / 2 - 2, y + th + 11, tw + 4, 18, 8); g.fill(); g.stroke(); fitText(g, b.signs[i], ex, y + th + 20.500, tw - 2, 17, 13) }
    })
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(...ends[0]); g.lineTo(...ends[1]); g.stroke(); g.strokeStyle = '#D9A066'; g.lineWidth = 7; g.stroke()
    b.cx = px + b.p * arml * 0.72 * ca; b.cy = py + b.p * arml * 0.72 * sa - 3
  }
  return {
    start(k, b = '') { n = k; base = b; blocks = []; upside = false; turn = 0; cheese = 0; angle = vel = 0; hats = []; beam = null; bomb = { x: G.W * 0.755, y: G.gy, m: 'b_happy' }; touch() },
    async put(b, x) {
      const r = host.getBoundingClientRect(), dx = x == null ? (blocks.length % 2 ? 3 : -2) : Math.max(-G.bw * 0.17, Math.min(G.bw * 0.17, (x - r.left - G.tx) * 0.5))
      blocks.push({ ...b, dx, t: 0, land: 0 }); touch(); await wait(300); vel += (dx / G.bw) * 0.7
      return Math.abs(dx) < 4 ? 0 : dx
    },
    paw(kind) {
      const i = blocks.length - 1, b = blocks[i], [x, y] = posOf(i), h = bh()
      const hit = () => {
        const drop = () => blocks.splice(blocks.indexOf(b), 1)
        if (kind === 'good') { vel += 0.55 + i * 0.12; catVel = 60 }
        else if (kind === 'pop') { b.grow = 1; vel += 0.5; const id = setInterval(() => { b.grow += 0.09 }, 16); setTimeout(() => { clearInterval(id); drop(); feathers(x, y - h / 2, 16); for (let j = 0; j < 2; j++) fly.push({ s: 'pigeon_fly', x, y: y - h, z: 30, vx: j ? 90 : -60, vy: -90, g: -40, t: 0, life: 1.7 }); touch() }, 170 / sceneSpeed()) }
        else if (kind === 'hat') { drop(); vel += 0.7; fly.push({ b, w: 70, h: 18, x, y, vx: (G.cat - x) / 0.6, vy: -170, g: 520, spin: -6, t: 0, life: 0.6 }); setTimeout(() => { if (hats.length > 2) hats.shift(); hats.push(b); catVel = -90; touch() }, 600 / sceneSpeed()) }
        else if (kind === 'gift') { drop(); fly.push({ b, w: 70, h: 20, x, y, vx: (G.rx - x) / 0.55, vy: -150, g: 480, spin: -5, t: 0, life: 0.55 }) }
        else { drop(); vel += 0.5; fly.push({ b, w: G.bw * 0.8, h: h * 0.8, x, y, vx: (G.W * 0.755 - x) / 0.7, vy: -210, g: 560, spin: 8, t: 0, life: 0.7 }); setTimeout(() => { bomb.m = 'b_cheer'; setTimeout(() => { bomb.m = 'b_happy'; touch() }, 500 / sceneSpeed()); touch() }, 560 / sceneSpeed()) }
      }
      if (o.race || o.reduced) { hit(); touch(); return wait(kind === 'good' ? 180 : 700) }
      arm = { t: 0, y: y - h / 2, on: hit }; touch()
      return wait(kind === 'good' ? 900 : kind === 'hat' ? 1350 : 1250)
    },
    upside(bs) { blocks = bs.map((b, i) => ({ ...b, dx: (i % 2 ? 5 : -5), t: 1, land: 1 })); upside = true; n = bs.length; angle = 0.05; touch() },
    async flip() { const t0 = performance.now(), ms = 620 / sceneSpeed(); await new Promise((res) => { const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); turn = k * k * (3 - 2 * k); touch(); if (k < 1) requestAnimationFrame(f); else res() }; f() }); const [x, y] = posOf(1); feathers(x, y, 14, ['#FFE48A', '#F0A27C', '#FF6B81']); blocks = []; upside = false; turn = 0; touch() },
    async climb() {
      const h = bh(), k = blocks.length; cheer = 9; bomb.m = 'b_cheer'; bomb.h = Math.min(58, G.H * 0.22)
      const hop = async (x, y, ms = 150) => { const [x0, y0] = [bomb.x, bomb.y], t0 = performance.now(), d = ms / sceneSpeed(); await new Promise((res) => { const f = () => { const u = Math.min(1, (performance.now() - t0) / d); bomb.x = x0 + (x - x0) * u; bomb.y = y0 + (y - y0) * u - Math.sin(u * 3.14) * 22; if (u < 1) requestAnimationFrame(f); else res() }; f() }) }
      if (!o.reduced) for (let i = 1; i <= k; i++) { await hop(G.tx + (i % 2 ? 26 : -8) + (blocks[i - 1]?.dx ?? 0), G.gy - 10 - i * h + (i < k ? 4 : 0)); o.fx?.tick() }
      await hop(G.bx - 36, G.by + 2, 260); o.fx?.pick(); cheese = 0.01; feathers(G.bx, G.by - 20, 8, ['#FFD75E', '#FFE9A6'])
      touch(); await wait(1300)
    },
    rival(label) { rivals.push({ label, t: 0 }); touch(); return rivals.length },
    topple() { const h = Math.min(30, (G.gy - 10 - G.by) / 5); rivals.forEach((r, i) => { if (i || rivals.length > 4) fly.push({ b: { role: 'cat', label: r.label }, w: 70, h: h - 2, x: G.rx, y: G.gy - i * h, vx: -50 + i * 34, vy: -90 - i * 20, g: 480, spin: 5 - i, t: 0, life: 0.9 }) }); rivals = rivals.slice(0, rivals.length > 4 ? 0 : 1); catVel = 120; feathers(G.rx, G.gy - 50, 8); touch() },
    bite() { if (bites < 2) bites++; feathers(G.bx - 20, G.by - 10, 7, ['#FFD75E', '#E9A55A']); touch(); return bites },
    arms(x) { beam = x ? { pic: x.pic, signs: [x.left, x.right], items: [null, null], a: 0, v: 0, goal: 0, p: 0, at: [[0, 0, 0, 0], [0, 0, 0, 0]], cx: G.W * 0.46, cy: G.H * 0.3 } : null; cheer = 0; touch() },
    plate(i) { return beam?.at[i] ?? [0, 0, 0, 0] },
    async load(i, text, kind) {
      const it = (beam.items[i] = { text, t: 0 }), dir = i ? 1 : -1; touch(); await wait(220)
      if (kind === 'ok') { beam.goal = beam.items[0] && beam.items[1] ? 0 : -0.24; beam.v += dir * 1.6; await wait(620); return }
      const was = beam.goal, [x, y] = beam.at[i]
      if (kind === 'up') { beam.goal = dir * 0.42; beam.v += dir * 5; await wait(200); catVel = 620; beam.fun = 1; await wait(620); beam.fun = 0 }
      else { beam.goal = dir * 0.3; await wait(260) }
      beam.items[i] = null; feathers(x, y + 10, 14); for (let j = 0; j < 2; j++) fly.push({ s: 'pigeon_fly', x, y, z: 30, vx: j ? 80 : -70, vy: -90, g: -40, t: 0, life: 1.6 }); beam.goal = was; touch(); await wait(520); void it
    },
    async level() { cheer = 2.4; beam.fun = 1; catVel = 260; if (G) rew.fireworks?.(G.W * 0.46, G.H * 0.2); touch(); await wait(1500); if (beam) beam.fun = 0 },
    wave() { wave = 2; touch() },
    party() { cheer = 3; wave = 2; if (G) { rew.fireworks?.(G.W * 0.25, G.H * 0.3); rew.fireworks?.(G.W * 0.6, G.H * 0.22) } touch() },
    destroy() { un(); scene.destroy() },
  }
}
