// @ts-nocheck
// Фирменная сцена модуля «Если бы я…» — «Воздушный шар над Грузией» (план B1, раздел 12.2).
// Один холст (createScene): небо — неподвижный слой; в кадре — шар с Бомборой, Нино и котом в корзине (покачивается),
// облака (плывут, при подъёме проносятся вниз), земля внизу — полоса из «мест мечты» (море, остров, горы, дом, деревня, город),
// которая уезжает влево, когда шар летит дальше. Верёвки от корзины к мешкам-кнопкам (DOM поверх холста).
// Мешок падает на землю и поднимает пыль; серия 3 — стая птиц; конец шага — закат.
// Прогресс по модулю: номер урока задаёт время суток неба (утро → день → вечер) и сколько флажков на корзине.
// Спрайты (облако, шар, участки земли) рисуются один раз во внеэкранные холсты; частиц не больше 60; без filter и теней.
import { createScene, mulberry, newCanvas } from '../../lessonkit/scene/iso'
import type { Scene } from '../../lessonkit/scene/types'

const INK = '#2A1F18'
type Land = 'sea' | 'island' | 'mount' | 'house' | 'village' | 'city' | 'sky' | 'rain'

export interface SkyScene {
  scene: Scene
  /** Мешки (DOM-кнопки) — к ним тянутся верёвки от корзины. */
  anchors(bags: HTMLElement[]): void
  /** Мешок оторвался: падает с места кнопки на землю. */
  dropBag(bag: HTMLElement): void
  /** Мешков больше нет: верёвки убрать. */
  clearRopes(): void
  /** Не тот мешок: шар качнуло. */
  wobble(): void
  /** Шар поднимается и летит к новому месту мечты. */
  rise(land: Land): Promise<void>
  /** Серия: стая птиц. */
  birds(): void
  /** Конец шага: закат. */
  sunset(): Promise<void>
  destroy(): void
}

// небо по урокам: утро → день → золотой вечер
const SKIES = [
  ['#9ED8FF', '#E6F6FF'], ['#8FD0FF', '#E0F3FF'], ['#7CC6FA', '#DDF1FF'], ['#72BFF6', '#D6EEFF'], ['#69B8F2', '#D2ECFF'],
  ['#62B1EE', '#CDE9FB'], ['#5DAAEA', '#D3E7F6'], ['#5BA4E4', '#DCE5F0'], ['#63A0DC', '#E8E2E6'], ['#6C9CD4', '#F2E0D6'],
  ['#7697CC', '#F7DCC8'], ['#8092C3', '#FAD6B8'], ['#8B8CB8', '#FCCFA6'], ['#9686AC', '#FDC796'], ['#A07FA0', '#FDBE86'],
]

export function makeSkyScene(host: HTMLElement, o: { level: number; reduced?: boolean; heads?: string[] }): SkyScene {
  const rnd = mulberry(7 + o.level)
  const lv = Math.max(1, Math.min(15, o.level | 0))
  let W = 0, H = 0
  let cloudSp = null, balloonSp = null, tiles = new Map()
  const lands: Land[] = [(['village', 'house', 'sea', 'mount', 'city'] as Land[])[lv % 5]]
  let worldX = 0, worldTo = 0, lift = 0, liftTo = 0, rising = 0, sway = 0, swayV = 0, bob = 0
  let dusk = 0, duskTo = 0, duskDone = null, riseDone = null
  let anchorPts = [], falling = [], puffs = [], flock = null
  const heads = []
  const clouds = Array.from({ length: 7 }, (_, i) => ({ x: rnd(), y: rnd() * 0.62, s: 0.5 + rnd() * 0.7, v: 0.006 + rnd() * 0.012, far: i < 3 }))

  // ── спрайты ──
  function sprite(w, h, draw) { const c = newCanvas(Math.ceil(w * 2), Math.ceil(h * 2)); const g = c.getContext('2d'); g.scale(2, 2); draw(g); return c }
  function makeCloud() {
    return sprite(120, 60, (g) => {
      g.fillStyle = '#FFFFFF'; g.strokeStyle = 'rgba(42,31,24,.18)'; g.lineWidth = 2
      g.beginPath()
      g.arc(30, 38, 18, Math.PI * 0.5, Math.PI * 1.5); g.arc(52, 24, 20, Math.PI, Math.PI * 1.9); g.arc(80, 26, 18, Math.PI * 1.15, Math.PI * 0.1); g.arc(94, 40, 14, Math.PI * 1.5, Math.PI * 0.5)
      g.closePath(); g.fill(); g.stroke()
      g.fillStyle = 'rgba(190,215,240,.55)'; g.fillRect(16, 46, 92, 10)
    })
  }
  // геометрия шара
  const G = () => {
    const r = Math.max(34, Math.min(W * 0.19, H * 0.15, 78))
    // мешки висят над землёй (bottom: 22%, высота ~64 px); корзина — чуть выше них
    const basketB = Math.max(r * 2.5 + 6, Math.min(H * 0.78 - 64 - 30, H * 0.52))
    return { r, cx: W / 2, cy: basketB - r * 1.55, bw: r * 1.05, bh: r * 0.5, basketB }
  }
  function makeBalloon() {
    const { r, bw, bh } = G()
    const w = r * 2.4, h = r * 3.4
    return { w, h, c: sprite(w, h, (g) => {
      const cx = w / 2, cy = r + 4
      // стропы
      g.strokeStyle = INK; g.lineWidth = 1.6
      g.beginPath(); g.moveTo(cx - r * 0.55, cy + r * 0.8); g.lineTo(cx - bw / 2 + 3, cy + r * 1.55); g.moveTo(cx + r * 0.55, cy + r * 0.8); g.lineTo(cx + bw / 2 - 3, cy + r * 1.55); g.stroke()
      // купол — полосы красный/жёлтый/синий
      const env = () => { g.beginPath(); g.moveTo(cx, cy - r); g.bezierCurveTo(cx + r * 1.35, cy - r, cx + r * 1.1, cy + r * 0.55, cx + r * 0.3, cy + r * 1.05); g.lineTo(cx - r * 0.3, cy + r * 1.05); g.bezierCurveTo(cx - r * 1.1, cy + r * 0.55, cx - r * 1.35, cy - r, cx, cy - r); g.closePath() }
      g.save(); env(); g.clip()
      const cols = ['#E01A3C', '#F5B820', '#E01A3C', '#1B5FB0', '#E01A3C', '#F5B820', '#E01A3C']
      const sw = (r * 2.4) / cols.length
      cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(cx - r * 1.2 + i * sw, cy - r - 2, sw + 1, r * 2.2) })
      const sh = g.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.1, cx, cy, r * 1.4); sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(42,31,24,.25)')
      g.fillStyle = sh; g.fillRect(cx - r * 1.3, cy - r - 2, r * 2.6, r * 2.2)
      g.restore()
      env(); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke()
      // корзина
      const bx = cx - bw / 2, by = cy + r * 1.55
      // головы в корзине: Нино слева, Бомбора в центре, кот справа
      const hs = bh * 1.9
      const put = (img, x, s) => { if (img?.complete && img.naturalWidth) g.drawImage(img, x - hs * s / 2, by - hs * s * 0.62, hs * s, hs * s) }
      put(heads[1], cx - bw * 0.32, 0.85); put(heads[2], cx + bw * 0.32, 0.8); put(heads[0], cx, 1)
      const bg = g.createLinearGradient(0, by, 0, by + bh); bg.addColorStop(0, '#E8B270'); bg.addColorStop(1, '#A86E35')
      g.fillStyle = bg; g.beginPath(); g.roundRect(bx, by, bw, bh, 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke()
      g.strokeStyle = 'rgba(42,31,24,.35)'; g.lineWidth = 1.2
      for (let x = bx + 6; x < bx + bw - 2; x += 7) { g.beginPath(); g.moveTo(x, by + 2); g.lineTo(x, by + bh - 2); g.stroke() }
      g.fillStyle = '#7A4A26'; g.fillRect(bx - 2, by - 2, bw + 4, 4)
      // флажки по прогрессу модуля
      const n = Math.min(lv, 15)
      for (let i = 0; i < n; i++) {
        const fx = bx + 3 + (i + 0.5) * ((bw - 6) / n), fy = by + bh - 1
        g.fillStyle = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57'][i % 4]
        g.beginPath(); g.moveTo(fx - 2.5, fy); g.lineTo(fx + 2.5, fy); g.lineTo(fx, fy + 5); g.closePath(); g.fill()
      }
    }) }
  }
  // участок земли: холмы + место мечты в середине
  function tile(land: Land) {
    if (tiles.has(land)) return tiles.get(land)
    const gh = groundH(), w = W
    const c = sprite(w, gh, (g) => {
      const top = gh * 0.32
      // дальние горы
      g.fillStyle = '#A9BCD6'
      g.beginPath(); g.moveTo(0, top + 10); for (let i = 0; i < 6; i++) g.lineTo((i + 0.5) * w / 6, top - 4 - (i % 3) * 6); g.lineTo(w, top + 10); g.lineTo(w, gh); g.lineTo(0, gh); g.fill()
      // поле
      const fg = g.createLinearGradient(0, top, 0, gh); fg.addColorStop(0, land === 'sea' || land === 'island' ? '#6FC0EE' : '#9FD47F'); fg.addColorStop(1, land === 'sea' || land === 'island' ? '#2C79C4' : '#5FA35A')
      g.fillStyle = fg
      g.beginPath(); g.moveTo(0, top + 14); g.quadraticCurveTo(w * 0.25, top, w * 0.5, top + 10); g.quadraticCurveTo(w * 0.75, top + 20, w, top + 14); g.lineTo(w, gh); g.lineTo(0, gh); g.closePath(); g.fill()
      g.beginPath(); g.moveTo(0, top + 14); g.quadraticCurveTo(w * 0.25, top, w * 0.5, top + 10); g.quadraticCurveTo(w * 0.75, top + 20, w, top + 14)
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke()
      const cx = w / 2, by = gh * 0.78, s = Math.min(gh * 0.5, 54) / 54
      g.lineWidth = 2; g.strokeStyle = INK; g.lineJoin = 'round'
      const house = (x, y, k, roof = '#E01A3C') => {
        g.fillStyle = '#FFF3D6'; g.fillRect(x - 12 * k, y - 16 * k, 24 * k, 16 * k); g.strokeRect(x - 12 * k, y - 16 * k, 24 * k, 16 * k)
        g.fillStyle = roof; g.beginPath(); g.moveTo(x - 15 * k, y - 15 * k); g.lineTo(x, y - 28 * k); g.lineTo(x + 15 * k, y - 15 * k); g.closePath(); g.fill(); g.stroke()
        g.fillStyle = '#9FD3F0'; g.fillRect(x - 7 * k, y - 11 * k, 5 * k, 5 * k); g.fillStyle = '#A86E35'; g.fillRect(x + 2 * k, y - 10 * k, 5 * k, 10 * k)
      }
      const tree = (x, y, k) => { g.fillStyle = '#8C5A31'; g.fillRect(x - 2 * k, y - 10 * k, 4 * k, 10 * k); g.fillStyle = '#3E8E4A'; g.beginPath(); g.arc(x, y - 14 * k, 8 * k, 0, Math.PI * 2); g.fill(); g.stroke() }
      const waves = (y) => { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (let x = 10; x < w; x += 34) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 4, x + 12, y); g.stroke() } g.strokeStyle = INK }
      if (land === 'sea') {
        waves(gh * 0.6); waves(gh * 0.85)
        g.fillStyle = '#FFF3D6'; g.beginPath(); g.moveTo(cx - 20 * s, by - 8 * s); g.lineTo(cx + 20 * s, by - 8 * s); g.lineTo(cx + 14 * s, by); g.lineTo(cx - 14 * s, by); g.closePath(); g.fill(); g.stroke()
        g.fillStyle = '#F5B820'; g.beginPath(); g.moveTo(cx, by - 9 * s); g.lineTo(cx, by - 34 * s); g.lineTo(cx + 16 * s, by - 12 * s); g.closePath(); g.fill(); g.stroke()
      } else if (land === 'island') {
        waves(gh * 0.88)
        g.fillStyle = '#F2D29C'; g.beginPath(); g.ellipse(cx, by, 40 * s, 10 * s, 0, Math.PI, 0); g.fill(); g.stroke()
        g.strokeStyle = '#8C5A31'; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(cx, by - 8 * s); g.quadraticCurveTo(cx - 4 * s, by - 26 * s, cx + 2 * s, by - 40 * s); g.stroke()
        g.strokeStyle = INK; g.lineWidth = 2; g.fillStyle = '#3E8E4A'
        for (const a of [-2.6, -1.9, -1.2, -0.5]) { g.beginPath(); g.ellipse(cx + 2 * s + Math.cos(a) * 12 * s, by - 40 * s + Math.sin(a) * 6 * s + 4 * s, 12 * s, 4 * s, a + Math.PI / 2 + 1.4, 0, Math.PI * 2); g.fill(); g.stroke() }
      } else if (land === 'mount') {
        g.fillStyle = '#7F98B5'; g.beginPath(); g.moveTo(cx - 60 * s, by); g.lineTo(cx - 14 * s, by - 52 * s); g.lineTo(cx + 6 * s, by - 26 * s); g.lineTo(cx + 22 * s, by - 44 * s); g.lineTo(cx + 64 * s, by); g.closePath(); g.fill(); g.stroke()
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(cx - 14 * s, by - 52 * s); g.lineTo(cx - 24 * s, by - 36 * s); g.lineTo(cx - 16 * s, by - 40 * s); g.lineTo(cx - 9 * s, by - 34 * s); g.lineTo(cx - 4 * s, by - 37 * s); g.closePath(); g.fill(); g.stroke()
      } else if (land === 'house') { house(cx, by, 1.5 * s); tree(cx + 38 * s, by, 1.2 * s) }
      else if (land === 'village') { house(cx - 30 * s, by, 1 * s); house(cx + 6 * s, by - 4 * s, 1.15 * s, '#C4202F'); tree(cx + 40 * s, by, 1 * s); tree(cx - 56 * s, by, 0.9 * s) }
      else if (land === 'city') {
        const bl = [[-44, 30, '#F2D29C'], [-22, 46, '#FFE08A'], [2, 38, '#BFE6FF'], [24, 54, '#F0B0A0'], [46, 34, '#D7C3F0']]
        for (const [dx, hh, c] of bl) { g.fillStyle = c; g.fillRect(cx + dx * s - 10 * s, by - hh * s, 20 * s, hh * s); g.strokeRect(cx + dx * s - 10 * s, by - hh * s, 20 * s, hh * s); g.fillStyle = 'rgba(42,31,24,.3)'; for (let y = by - hh * s + 6 * s; y < by - 6 * s; y += 9 * s) g.fillRect(cx + dx * s - 5 * s, y, 10 * s, 3 * s) }
      } else if (land === 'rain') {
        house(cx, by, 1.3 * s)
        g.fillStyle = '#C9D3DC'; g.beginPath(); g.ellipse(cx, by - 58 * s, 34 * s, 12 * s, 0, 0, Math.PI * 2); g.fill(); g.stroke()
        g.strokeStyle = '#2D78C4'; g.lineWidth = 2; for (let x = -24; x <= 24; x += 12) { g.beginPath(); g.moveTo(cx + x * s, by - 44 * s); g.lineTo(cx + x * s - 4 * s, by - 34 * s); g.stroke() }
      } else { tree(cx - 30 * s, by, 1 * s); tree(cx + 30 * s, by, 1.2 * s) }
    })
    tiles.set(land, c)
    return c
  }
  const groundH = () => Math.max(70, Math.round(H * 0.26))

  function paint(g, size) {
    W = size.W; H = size.H
    tiles = new Map(); cloudSp = makeCloud(); balloonSp = makeBalloon()
    const [a, b] = SKIES[lv - 1]
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, a); sky.addColorStop(1, b)
    g.fillStyle = sky; g.fillRect(0, 0, W, H)
    // солнце: чем дальше урок, тем ниже и теплее
    const sy = H * (0.12 + lv * 0.012), sx = W * 0.82
    const sg = g.createRadialGradient(sx, sy, 2, sx, sy, 46); sg.addColorStop(0, 'rgba(255,236,160,.95)'); sg.addColorStop(0.4, 'rgba(255,214,90,.55)'); sg.addColorStop(1, 'rgba(255,214,90,0)')
    g.fillStyle = sg; g.fillRect(sx - 50, sy - 50, 100, 100)
    g.fillStyle = '#FFD65A'; g.beginPath(); g.arc(sx, sy, 15, 0, Math.PI * 2); g.fill()
  }

  function frame(g, dt, t) {
    let moving = !o.reduced
    // качание шара: пружина
    swayV += (-sway * 30 - swayV * 4) * dt; sway += swayV * dt
    bob = o.reduced ? 0 : Math.sin(t * 1.6) * 3
    // земля едет, подъём
    worldX += (worldTo - worldX) * Math.min(1, dt * 2.6)
    lift += (liftTo - lift) * Math.min(1, dt * 2.6)
    if (rising > 0) { rising -= dt; if (rising <= 0 && riseDone) { const d = riseDone; riseDone = null; d() } }
    // облака: дальние — бледнее; при подъёме проносятся вниз
    const boost = rising > 0 ? 260 * Math.sin(Math.min(1, rising / 0.9) * Math.PI) : 0
    for (const c of clouds) {
      c.x -= c.v * dt; if (c.x < -0.3) c.x = 1.2
      c.y += (boost * (c.far ? 0.5 : 1) * dt) / H; if (c.y > 0.7) { c.y = -0.15; c.x = rnd() * 1.1 }
      const w = 120 * c.s * (c.far ? 0.7 : 1), h = 60 * c.s * (c.far ? 0.7 : 1)
      g.globalAlpha = c.far ? 0.55 : 0.92
      g.drawImage(cloudSp, c.x * W - w / 2, c.y * H, w, h)
    }
    g.globalAlpha = 1
    // земля: участки по местам мечты; с высотой опускается
    const gh = groundH(), gy = H - gh + lift
    const i0 = Math.floor(worldX / W)
    for (let i = Math.max(0, i0); i <= i0 + 1 && i < lands.length; i++) g.drawImage(tile(lands[i]), i * W - worldX, gy, W, gh)
    if (lands.length && (lands.length - 1) * W < worldX + W - 1) { /* последний участок дорисован */ }
    // шар
    const { r, cx, cy } = G()
    const bx = cx, by = cy + bob
    const ang = sway * 0.18
    // верёвки к мешкам: от низа корзины
    if (anchorPts.length) {
      const basketY = by + r * 1.55 + r * 0.5
      g.strokeStyle = '#7A4A26'; g.lineWidth = 2
      for (const p of anchorPts) {
        if (p.cut) continue
        const sx = bx + Math.sin(ang) * r * 1.6 + (p.x - bx) * 0.12
        g.beginPath(); g.moveTo(sx, basketY - 2); g.quadraticCurveTo((sx + p.x) / 2, (basketY + p.y) / 2 + 6, p.x, p.y); g.stroke()
      }
    }
    g.save(); g.translate(bx, by + r * 0.6); g.rotate(ang); g.drawImage(balloonSp.c, -balloonSp.w / 2, -r - 4 - r * 0.6, balloonSp.w, balloonSp.h); g.restore()
    // падающие мешки
    for (let i = falling.length - 1; i >= 0; i--) {
      const f = falling[i]
      f.vy += 900 * dt; f.y += f.vy * dt; f.rot += f.vr * dt
      const floor = gy + gh * 0.5
      if (f.y >= floor) {
        falling.splice(i, 1)
        for (let k = 0; k < 10 && puffs.length < 60; k++) { const a = Math.PI + rnd() * Math.PI, v = 30 + rnd() * 60; puffs.push({ x: f.x, y: floor, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, t: 0, life: 0.5 + rnd() * 0.3 }) }
        continue
      }
      g.save(); g.translate(f.x, f.y); g.rotate(f.rot)
      g.fillStyle = '#C9A26A'; g.strokeStyle = INK; g.lineWidth = 2
      g.beginPath(); g.moveTo(-10, -6); g.quadraticCurveTo(-14, 12, 0, 13); g.quadraticCurveTo(14, 12, 10, -6); g.closePath(); g.fill(); g.stroke()
      g.beginPath(); g.moveTo(-6, -7); g.lineTo(6, -7); g.stroke()
      g.restore()
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.t += dt
      if (p.t > p.life) { puffs.splice(i, 1); continue }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 40 * dt
      g.globalAlpha = 1 - p.t / p.life; g.fillStyle = '#E9D7B4'
      g.beginPath(); g.arc(p.x, p.y, 3 + p.t * 10, 0, Math.PI * 2); g.fill()
    }
    g.globalAlpha = 1
    // стая птиц
    if (flock) {
      flock.t += dt
      const k = flock.t / 3
      if (k > 1) flock = null
      else for (let i = 0; i < 5; i++) {
        const x = -30 + k * (W + 60) - Math.abs(i - 2) * 16, y = H * 0.18 + Math.abs(i - 2) * 10 + i * 2, wf = Math.sin(t * 12 + i) * 5
        g.strokeStyle = INK; g.lineWidth = 2
        g.beginPath(); g.moveTo(x - 8, y - wf); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 8, y - wf); g.stroke()
      }
    }
    // закат
    dusk += (duskTo - dusk) * Math.min(1, dt * 1.8)
    if (dusk > 0.01) {
      const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, 'rgba(160,90,150,0)'); sg.addColorStop(1, 'rgba(250,150,90,1)')
      g.globalAlpha = dusk * 0.55; g.fillStyle = sg; g.fillRect(0, 0, W, H); g.globalAlpha = 1
      if (duskDone && Math.abs(duskTo - dusk) < 0.03) { const d = duskDone; duskDone = null; d() }
    }
    return moving || falling.length > 0 || puffs.length > 0 || !!flock || rising > 0 || Math.abs(sway) > 0.002 || Math.abs(worldTo - worldX) > 0.5 || Math.abs(liftTo - lift) > 0.5 || !!duskDone
  }

  const scene = createScene(host, { paint, frame, reduced: o.reduced, className: 'idr-sky-cv' })
  // головы героев — картинками в корзину; загрузились — перерисовать шар
  ;(o.heads ?? []).forEach((svg, i) => {
    const img = new Image()
    img.onload = () => { if (W) { balloonSp = makeBalloon(); scene.touch() } }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    heads[i] = img
  })
  const rel = (el: HTMLElement) => { const h = host.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - h.left + r.width / 2, y: r.top - h.top + 4 } }

  return {
    scene,
    anchors(bags) {
      anchorPts = bags.map((b) => ({ ...rel(b), cut: false }))
      if (W) { balloonSp = makeBalloon() }
      scene.touch()
    },
    dropBag(bag) {
      const p = rel(bag)
      const a = anchorPts.find((q) => Math.abs(q.x - p.x) < 4); if (a) a.cut = true
      const r = bag.getBoundingClientRect()
      falling.push({ x: p.x, y: p.y + r.height / 2, vy: -60, rot: 0, vr: (rnd() - 0.5) * 6 })
      swayV += 0.6
      scene.touch()
    },
    wobble() { swayV += 2.4; scene.touch() },
    clearRopes() { anchorPts = []; scene.touch() },
    rise(land) {
      lands.push(land)
      worldTo = (lands.length - 1) * W
      liftTo = Math.min(liftTo + groundH() * 0.06, groundH() * 0.42)
      if (o.reduced) { worldX = worldTo; lift = liftTo; scene.touch(); return Promise.resolve() }
      rising = 0.9
      scene.touch()
      return new Promise((res) => { riseDone = res })
    },
    birds() { if (!o.reduced) { flock = { t: 0 }; scene.touch() } },
    sunset() {
      duskTo = 1
      if (o.reduced) { dusk = 1; scene.touch(); return Promise.resolve() }
      scene.touch()
      return new Promise((res) => { duskDone = res })
    },
    destroy() { scene.destroy() },
  }
}
