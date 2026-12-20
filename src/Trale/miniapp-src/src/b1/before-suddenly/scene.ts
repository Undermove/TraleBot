// @ts-nocheck
// Фирменная сцена модуля «И тут вдруг» — «Комикс» (план B1, раздел 6.1): Нино рисует комикс для детского журнала.
// Один холст (createScene): стол и лист комикса рисуются один раз в слой; в кадре — картинки кадров (серые эскизы
// кота → цветные после верной подписи), рамки (волнистая «дышит» — шло подолгу; звёздная вспышка — случилось разом),
// искры и капли награды, Нино с готовым выпуском (серия 3) и стопка журналов (урок = выпуск, растёт от прогресса).
// Частиц не больше 48, без filter и теней на холсте: серый эскиз — SVG-фильтр внутри картинки (рисуется один раз).
import { createScene, mulberry } from '../../lessonkit/scene/iso'

const INK = '#2A1F18', PAPER = '#FFFBEF', BLUE = '#1B5FB0', SUN = '#FFD23F', CORAL = '#E01A3C'
export type FrameKind = 'long' | 'once' | 'none'
export interface ComicRect { x: number; y: number; w: number; h: number; cap: number }
export interface ComicScene {
  /** Где кадры (CSS-пиксели относительно хоста): по ним встают подписи и кнопки. */
  rects(): ComicRect[]
  /** Рамка кадра: волнистая, вспышка или пунктир (ещё не решено). */
  frame(i: number, kind: FrameKind): void
  /** Кадр раскрашивается: эскиз кота → цвет. */
  color(i: number): void
  /** Подсветка кадра, который сейчас подписываем. */
  active(i: number): void
  /** Ошибка: кадр мигает нужной рамкой. */
  blink(i: number, kind: FrameKind): void
  /** Награда в кадре: капли (дождь), ноты-звонки, искры. */
  burst(i: number, kind?: 'rain' | 'snow' | 'spark'): void
  /** Серия 3: лист вздрагивает, справа выглядывает Нино с готовым выпуском. */
  cheer(): Promise<void>
  /** Конец комикса: кадры по очереди вспыхивают (on(i) — звук), лист сворачивается в журнал и ложится в стопку. */
  finish(on: (i: number) => Promise<void> | void): Promise<void>
  destroy(): void
}

const imgCache = new Map<string, HTMLImageElement>()
function img(svg: string, gray: boolean, onload: () => void) {
  const key = (gray ? 'g:' : 'c:') + svg
  let im = imgCache.get(key)
  if (im) { if (!im.complete) im.addEventListener('load', onload, { once: true }); return im }
  const inner = svg.replace(/^\s*<svg\b/, '<svg x="0" y="0" width="160" height="160"')
  // эскиз: обесцветить и высветлить — как карандашный набросок кота
  const s = gray
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><filter id="sk"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".62" intercept=".36"/><feFuncG type="linear" slope=".62" intercept=".34"/><feFuncB type="linear" slope=".62" intercept=".31"/></feComponentTransfer></filter></defs><g filter="url(#sk)">${inner}</g></svg>`
    : inner.replace(/^<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg"')
  im = new Image(); im.decoding = 'async'
  im.addEventListener('load', onload, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  imgCache.set(key, im)
  return im
}

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }

export function makeComicScene(host: HTMLElement, o: { arts: string[]; pages: number; reduced?: boolean; wait?: (ms: number) => Promise<void> }): ComicScene {
  const n = o.arts.length
  const rnd = mulberry(11)
  const P = o.arts.map(() => ({ kind: 'none' as FrameKind, col: 0, colTo: 0, blink: 0, blinkKind: 'none' as FrameKind, pop: 0 }))
  let G = null, act = -1, parts = [], ninoT = 0, ninoTo = 0, shake = 0, glow = -1, fin = null, stackAdd = 0
  const ims = o.arts.map((a) => ({ c: img(a, false, () => scene?.touch()), g: img(a, true, () => scene?.touch()) }))

  function geo(W, H) {
    // лист комикса чуть повёрнут; стопка журналов — справа внизу, на столе
    // слева на столе — полоска под стопку готовых выпусков
    const px = 40, py = 8, pw = W - 48, ph = H - 16
    const cols = n <= 3 ? n : n === 4 ? 2 : 3
    const rows = n <= 3 ? 1 : 2
    const gap = 6, inX = px + 8, inY = py + 8, iw = pw - 16, ih = ph - 16
    const ch = (ih - gap * (rows - 1)) / rows
    const R = []
    for (let i = 0; i < n; i++) {
      const row = rows === 1 ? 0 : i < cols ? 0 : 1
      const inRow = row === 0 ? Math.min(cols, n) : n - cols
      const col = row === 0 ? i : i - cols
      const cw = (iw - gap * (inRow - 1)) / inRow
      const cap = Math.max(22, Math.min(34, Math.round(ch * 0.3)))
      R.push({ x: Math.round(inX + col * (cw + gap)), y: Math.round(inY + row * (ch + gap)), w: Math.round(cw), h: Math.round(ch), cap })
    }
    return { W, H, px, py, pw, ph, R }
  }

  function paint(g, { W, H }) {
    G = geo(W, H)
    // стол
    const top = g.createLinearGradient(0, 0, 0, H); top.addColorStop(0, '#C98B4A'); top.addColorStop(1, '#9A6434'); g.fillStyle = top; g.fillRect(0, 0, W, H)
    g.globalAlpha = 0.1; g.strokeStyle = '#3B2414'; g.lineWidth = 1
    for (let i = 0; i < 7; i++) { const y = 10 + i * (H / 7); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 3); g.stroke() }
    g.globalAlpha = 1
    // лист: тень, бумага, поля
    const { px, py, pw, ph } = G
    g.fillStyle = 'rgba(42,31,24,.25)'; rr(g, px + 3, py + 5, pw, ph, 6); g.fill()
    g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2; rr(g, px, py, pw, ph, 6); g.fill(); g.stroke()
    // карандаш на столе
    g.save(); g.translate(W - 6, py + 22); g.rotate(1.9)
    g.fillStyle = SUN; g.strokeStyle = INK; g.lineWidth = 1.4; g.fillRect(0, -3, 26, 6); g.strokeRect(0, -3, 26, 6)
    g.fillStyle = '#F3D9A4'; g.beginPath(); g.moveTo(26, -3); g.lineTo(32, 0); g.lineTo(26, 3); g.closePath(); g.fill(); g.stroke()
    g.restore()
  }

  // ── рамки ──
  function wavy(g, r, t, amp) {
    const { x, y, w, h } = r, step = 2.5, pts = []
    const per = 2 * (w + h)
    for (let s = 0; s < per; s += step) {
      let px, py, nx, ny
      if (s < w) { px = x + s; py = y; nx = 0; ny = -1 } else if (s < w + h) { px = x + w; py = y + s - w; nx = 1; ny = 0 } else if (s < 2 * w + h) { px = x + w - (s - w - h); py = y + h; nx = 0; ny = 1 } else { px = x; py = y + h - (s - 2 * w - h); nx = -1; ny = 0 }
      const d = amp * Math.sin(s * 0.2 + t * 2.4)
      pts.push(px + nx * d, py + ny * d)
    }
    g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath()
  }
  function spikes(g, r, t, k) {
    const { x, y, w, h } = r, sp = 12, len = (4 + 2.2 * Math.sin(t * 7)) * k
    g.beginPath()
    const edge = (ax, ay, bx, by, nx, ny) => {
      const L = Math.hypot(bx - ax, by - ay), m = Math.max(2, Math.round(L / sp))
      for (let i = 0; i < m; i++) {
        const t0 = i / m, t1 = (i + 0.5) / m, t2 = (i + 1) / m
        g.lineTo(ax + (bx - ax) * t0, ay + (by - ay) * t0)
        g.lineTo(ax + (bx - ax) * t1 + nx * len, ay + (by - ay) * t1 + ny * len)
        g.lineTo(ax + (bx - ax) * t2, ay + (by - ay) * t2)
      }
    }
    g.moveTo(x, y); edge(x, y, x + w, y, 0, -1); edge(x + w, y, x + w, y + h, 1, 0); edge(x + w, y + h, x, y + h, 0, 1); edge(x, y + h, x, y, -1, 0); g.closePath()
  }

  function drawPanel(g, i, t) {
    const r = G.R[i], p = P[i]
    const kind = p.blink > 0 && Math.floor(p.blink * 6) % 2 === 0 ? p.blinkKind : p.kind
    const pop = p.pop > 0 ? 1 + 0.05 * Math.sin((1 - p.pop) * Math.PI) : 1
    g.save()
    if (pop !== 1) { g.translate(r.x + r.w / 2, r.y + r.h / 2); g.scale(pop, pop); g.translate(-(r.x + r.w / 2), -(r.y + r.h / 2)) }
    // подложка вспышки
    if (kind === 'once') { g.fillStyle = p.col > 0.5 ? '#FFE680' : '#FFF4C4'; spikes(g, r, t, 1); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke() }
    // кадр
    g.fillStyle = kind === 'long' ? '#EEF5FF' : '#FFFFFF'
    if (kind === 'long') { wavy(g, r, t, 2 + 0.9 * Math.sin(t * 1.3 + i)); g.fill() } else { g.fillRect(r.x, r.y, r.w, r.h) }
    // картинка: эскиз и цвет поверх
    const ih = r.h - r.cap - 4, s = Math.min(ih, r.w - 8), ix = r.x + (r.w - s) / 2, iy = r.y + 3 + (ih - s) / 2
    const im = ims[i]
    if (p.col < 1 && im.g.complete && im.g.naturalWidth) g.drawImage(im.g, ix, iy, s, s)
    if (p.col > 0 && im.c.complete && im.c.naturalWidth) { g.globalAlpha = p.col; g.drawImage(im.c, ix, iy, s, s); g.globalAlpha = 1 }
    // поле подписи
    g.fillStyle = p.col > 0.5 ? '#FFF6D6' : '#FBF6EA'; g.fillRect(r.x + 3, r.y + r.h - r.cap - 1, r.w - 6, r.cap - 2)
    // обводка кадра
    g.strokeStyle = INK
    if (kind === 'long') { g.lineJoin = 'round'; g.lineWidth = 2.4; wavy(g, r, t, 2 + 0.9 * Math.sin(t * 1.3 + i)); g.stroke(); g.strokeStyle = BLUE; g.lineWidth = 1.2; wavy(g, { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 6 }, t + 0.6, 1); g.stroke() }
    else if (kind === 'once') { g.lineWidth = 2.4; g.strokeRect(r.x, r.y, r.w, r.h) }
    else { g.lineWidth = 1.6; g.setLineDash([5, 4]); g.strokeStyle = '#9B8B72'; g.strokeRect(r.x, r.y, r.w, r.h); g.setLineDash([]) }
    // подсветка текущего
    if (i === act && p.col < 1) { g.strokeStyle = `rgba(245,184,32,${0.55 + 0.35 * Math.sin(t * 5)})`; g.lineWidth = 4; rr(g, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 6); g.stroke() }
    g.restore()
  }

  function drawNino(g, k, W, H) {
    if (k <= 0.01) return
    const x = W - 6 - 54 * k, y = H - 6
    g.save(); g.translate(x, y)
    // платье, голова, волосы, руки с журналом
    g.fillStyle = CORAL; g.strokeStyle = INK; g.lineWidth = 2
    g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(10, -28, 26, -30); g.quadraticCurveTo(42, -28, 44, 0); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#3A2412'; g.beginPath(); g.ellipse(26, -46, 15, 16, 0, 0, 7); g.fill(); g.stroke()
    g.fillStyle = '#FBE3D2'; g.beginPath(); g.ellipse(26, -43, 11, 12, 0, 0, 7); g.fill(); g.stroke()
    g.fillStyle = '#3A2412'; g.beginPath(); g.ellipse(26, -52, 12, 6, 0, Math.PI, 0); g.fill()
    g.fillStyle = INK; g.beginPath(); g.arc(22, -43, 1.5, 0, 7); g.arc(30, -43, 1.5, 0, 7); g.fill()
    g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(26, -39, 3.2, 0.2, Math.PI - 0.2); g.stroke()
    // журнал в руках: обложка с маленьким кадром
    g.save(); g.translate(2, -30); g.rotate(-0.18)
    g.fillStyle = '#1B5FB0'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, -14, -18, 26, 32, 3); g.fill(); g.stroke()
    g.fillStyle = PAPER; g.fillRect(-10, -13, 18, 13); g.fillStyle = SUN; g.beginPath(); g.arc(-1, -7, 4, 0, 7); g.fill()
    g.fillStyle = CORAL; g.fillRect(-10, 4, 18, 3)
    g.restore()
    g.fillStyle = '#FBE3D2'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(9, -26, 4, 0, 7); g.fill(); g.stroke()
    g.restore()
  }
  function drawStack(g, W, H, extra) {
    const k = Math.min(15, o.pages) + extra
    const COLS = ['#1B5FB0', CORAL, '#2E8B57', SUN, '#7A4AA0']
    const bx = 4, by = H - 10
    for (let i = 0; i < Math.ceil(k); i++) {
      const y = by - i * 3.4, a = i < Math.floor(k) ? 1 : k % 1
      g.globalAlpha = a
      g.fillStyle = COLS[i % COLS.length]; g.strokeStyle = INK; g.lineWidth = 1.2
      g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + 17, y - 3); g.lineTo(bx + 30, y); g.lineTo(bx + 13, y + 3); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#FFFBEF'; g.fillRect(bx + 12, y + 0.5, 3, 1.4)
    }
    g.globalAlpha = 1
  }

  const scene = createScene(host, {
    reduced: o.reduced,
    layout(size) { G = geo(size.W, size.H) },
    paint,
    frame(g, dt, t, { W, H }) {
      if (!G) return false
      let moving = !o.reduced
      const sh = shake > 0 ? Math.sin(t * 60) * 2 * shake : 0
      if (sh) g.translate(sh, 0)
      for (let i = 0; i < n; i++) {
        const p = P[i]
        if (p.col !== p.colTo) { p.col = Math.min(p.colTo, p.col + dt * 2.2); moving = true }
        if (p.blink > 0) { p.blink = Math.max(0, p.blink - dt); moving = true }
        if (p.pop > 0) { p.pop = Math.max(0, p.pop - dt * 2.5); moving = true }
        if (i !== glow) drawPanel(g, i, t)
      }
      if (glow >= 0) { // кадр, который читается сейчас (финал), — поверх остальных и крупнее
        const r = G.R[glow]; g.save(); g.translate(r.x + r.w / 2, r.y + r.h / 2); g.scale(1.06, 1.06); g.translate(-(r.x + r.w / 2), -(r.y + r.h / 2))
        g.fillStyle = 'rgba(255,210,63,.35)'; rr(g, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 10); g.fill(); drawPanel(g, glow, t); g.restore()
      }
      if (sh) g.translate(-sh, 0)
      if (shake > 0) { shake = Math.max(0, shake - dt * 3); moving = true }
      // частицы
      if (parts.length) {
        moving = true
        parts = parts.filter((q) => (q.life -= dt) > 0)
        for (const q of parts) {
          q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt
          g.globalAlpha = Math.min(1, q.life * 2)
          if (q.k === 'rain') { g.strokeStyle = '#2E7FD0'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - 2, q.y + 7); g.stroke() }
          else if (q.k === 'snow') { g.fillStyle = '#FFFFFF'; g.strokeStyle = '#8EC5FF'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, 2.6, 0, 7); g.fill(); g.stroke() }
          else { g.fillStyle = q.c; g.beginPath(); g.moveTo(q.x, q.y - 4); g.lineTo(q.x + 1.4, q.y - 1.4); g.lineTo(q.x + 4, q.y); g.lineTo(q.x + 1.4, q.y + 1.4); g.lineTo(q.x, q.y + 4); g.lineTo(q.x - 1.4, q.y + 1.4); g.lineTo(q.x - 4, q.y); g.lineTo(q.x - 1.4, q.y - 1.4); g.closePath(); g.fill() }
        }
        g.globalAlpha = 1
      }
      // стопка выпусков и Нино
      if (ninoT !== ninoTo) { ninoT += Math.sign(ninoTo - ninoT) * Math.min(Math.abs(ninoTo - ninoT), dt * 3.5); moving = true }
      drawStack(g, W, H, stackAdd)
      drawNino(g, ninoT, W, H)
      // финал: лист сворачивается в журнал и летит в стопку
      if (fin) {
        moving = true
        fin.t = Math.min(1, fin.t + dt * 1.6)
        const e = 1 - Math.pow(1 - fin.t, 3)
        const { px, py, pw, ph } = G
        const tx = 4 + 15, ty = H - 10 - Math.min(15, o.pages) * 3.4
        const w = pw * (1 - e) + 30 * e, h = ph * (1 - e) + 6 * e
        const x = px * (1 - e) + (tx - 15) * e, y = py * (1 - e) + (ty - 4) * e
        g.fillStyle = `rgba(255,251,239,${0.9 * (1 - e * 0.3)})`; g.strokeStyle = INK; g.lineWidth = 2
        rr(g, x, y, w, h, 6 * (1 - e) + 2); g.fill(); g.stroke()
        if (fin.t >= 1) { stackAdd = 1; const r = fin.res; fin = null; r() }
      }
      return moving
    },
  })

  return {
    rects: () => (G ? G.R.map((r) => ({ ...r })) : []),
    frame(i, kind) { P[i].kind = kind; scene.touch() },
    color(i) { P[i].colTo = 1; P[i].pop = 1; if (o.reduced) P[i].col = 1; scene.touch() },
    active(i) { act = i; scene.touch() },
    blink(i, kind) { P[i].blink = 1.1; P[i].blinkKind = kind; scene.touch() },
    burst(i, kind = 'spark') {
      if (!G) return
      const r = G.R[i], m = Math.min(14, 48 - parts.length)
      for (let j = 0; j < m; j++) {
        if (kind === 'rain' || kind === 'snow') parts.push({ k: kind, x: r.x + 6 + rnd() * (r.w - 12), y: r.y + rnd() * 10, vx: kind === 'snow' ? (rnd() - 0.5) * 16 : -10, vy: kind === 'snow' ? 18 + rnd() * 14 : 90 + rnd() * 50, g: 0, life: 0.6 + rnd() * 0.4 })
        else parts.push({ k: 'spark', c: [SUN, CORAL, '#2E8B57', BLUE][j % 4], x: r.x + r.w / 2, y: r.y + (r.h - r.cap) / 2, vx: (rnd() - 0.5) * 220, vy: -60 - rnd() * 140, g: 320, life: 0.7 + rnd() * 0.3 })
      }
      scene.touch()
    },
    async cheer() {
      shake = 1; ninoTo = 1; scene.touch()
      await (o.wait ? o.wait(o.reduced ? 0 : 1300) : new Promise((r) => setTimeout(r, o.reduced ? 0 : 1300)))
      ninoTo = 0; scene.touch()
    },
    async finish(on) {
      act = -1
      for (let i = 0; i < n; i++) { glow = i; scene.touch(); await on(i) }
      glow = -1; ninoTo = 1; scene.touch()
      if (o.reduced) { stackAdd = 1; scene.touch(); return }
      await new Promise((res) => { fin = { t: 0, res }; scene.touch() })
    },
    destroy: () => scene.destroy(),
  }
}
