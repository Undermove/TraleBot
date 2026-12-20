// @ts-nocheck
// Фирменная сцена модуля «Для кого» — «Упаковка подарков» (план B1, раздел 10.1): канун Нового года у Бомборы.
// Один холст (createScene): стена, окно со снегом, пол, стол и ёлка рисуются один раз в слой; живое — снег за окном,
// огоньки гирлянды, открытая коробка на столе (вещь выглядывает), упаковка (бумага поднимается, лента крестом,
// бант с пружинкой, бирка с портретом), коробка уезжает под ёлку, хлопушка с серпантином (серия 3).
// Прогресс по модулю: под ёлкой уже лежат подарки прошлых уроков (урок = подарок), с 5-го урока горит гирлянда,
// с 10-го — снежинка на макушке. Частиц не больше 60, без filter и теней на холсте.
import { createScene, mulberry } from '../../lessonkit/scene/iso'

const INK = '#2A1F18'
export interface WrapScene {
  /** Где коробка на столе (CSS-пиксели относительно хоста): туда бросают бирку. */
  boxRect(): { x: number; y: number; w: number; h: number }
  /** Новая открытая коробка въезжает справа; item — картинка вещи (SVG-строка). */
  enter(item: string): Promise<void>
  /** Бирка с портретом заранее висит на коробке (режим «собери фразу»). */
  hang(tag: string | null): void
  /** Упаковать: бумага цвета pal, лента, бант (золотой — gold), бирка с портретом tag. */
  wrap(tag: string, pal: number, gold: boolean): Promise<void>
  /** Коробка с биркой едет под ёлку и ложится в кучу. */
  toPile(): Promise<void>
  /** Ошибка: коробка вздрагивает. */
  nudge(): void
  /** Серия: хлопушка над столом. */
  popper(): void
  /** Финал: гирлянда вспыхивает волной, кружит снег. */
  finale(): Promise<void>
  destroy(): void
}

const PAPERS = [['#FF6A5A', '#C42A1C', '#FFE08A'], ['#5AA7F0', '#1B5FB0', '#FFD23F'], ['#7CCB6A', '#2E8B3A', '#FFF6E0'], ['#B48AE0', '#6A3FA8', '#FFD23F'], ['#FFB3C8', '#E0577E', '#FFFFFF'], ['#6ADBD0', '#148A80', '#FF8A5A']]
const LIGHTS = ['#FF5A5A', '#FFD23F', '#5AD06A', '#5AA7F0', '#FF8AD0']

const imgCache = new Map()
function img(svg, onload) {
  let im = imgCache.get(svg)
  if (im) { if (!im.complete) im.addEventListener('load', onload, { once: true }); return im }
  const s = svg.replace(/^<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')
  im = new Image(); im.decoding = 'async'
  im.addEventListener('load', onload, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  imgCache.set(svg, im)
  return im
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
const back = (t) => { t = Math.min(1, Math.max(0, t)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }

export function makeWrapScene(host: HTMLElement, o: { pile: number; lesson: number; reduced?: boolean; wait?: (ms: number) => Promise<void> }): WrapScene {
  const rnd = mulberry(7)
  const wait = (ms) => (o.wait ? o.wait(ms) : new Promise((r) => setTimeout(r, ms)))
  let G = null
  // коробка на столе: x0 — смещение въезда/отъезда, p — упаковка 0…1, rib — лента, bow — бант, tagK — бирка
  const B = { on: false, x0: 0, y0: 0, s: 1, p: 0, rib: 0, bow: 0, tagK: 0, pal: 0, gold: false, item: null, tag: null, swing: 0, nud: 0, a: 1 }
  const anim = [] // { t, dur, step(e), done }
  const pile = Array.from({ length: Math.min(18, o.pile) }, (_, i) => ({ pal: i % PAPERS.length, gold: i % 4 === 3, k: 1 }))
  let parts = [], snow = [], lightsOn = o.lesson >= 4 ? 1 : 0.35, flash = 0, starOn = o.lesson >= 9

  function geo(W, H) {
    const floorY = Math.round(H * 0.58)
    const tableY = Math.round(H * 0.6)
    const s = Math.round(Math.min(H * 0.36, W * 0.24))
    const treeW = Math.min(W * 0.34, H * 0.72), treeX = W - treeW * 0.56, treeTop = Math.max(8, H * 0.06), treeBot = floorY + H * 0.1
    const win = { x: Math.round(W * 0.06), y: Math.round(H * 0.07), w: Math.round(Math.min(W * 0.3, 120)), h: Math.round(H * 0.4) }
    return { W, H, floorY, tableY, s, bx: Math.round(W * 0.34), by: Math.round(tableY + H * 0.1), treeW, treeX, treeTop, treeBot, win }
  }
  function pilePos(i) {
    const { treeX, treeW, treeBot, s } = G
    const r = mulberry(31 + i)
    const row = Math.floor(i / 6), col = i % 6
    const ps = Math.max(10, s * 0.42 - row * 2)
    return { x: treeX - treeW * 0.5 + 6 + col * (treeW * 0.95 / 6) + r() * 4, y: treeBot + 2 - row * ps * 0.62 + r() * 3, s: ps * (0.85 + r() * 0.3) }
  }

  function paint(g, { W, H }) {
    G = geo(W, H)
    // стена: тёплые обои с ромбиками
    const wall = g.createLinearGradient(0, 0, 0, G.floorY); wall.addColorStop(0, '#FBE3C4'); wall.addColorStop(1, '#F1CB98'); g.fillStyle = wall; g.fillRect(0, 0, W, G.floorY)
    g.fillStyle = 'rgba(224,160,96,.22)'
    for (let y = 10; y < G.floorY - 6; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < W; x += 22) { g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 3, y); g.lineTo(x, y + 3); g.lineTo(x - 3, y); g.fill() }
    // окно: вечернее небо и крыши
    const { win } = G
    const sky = g.createLinearGradient(0, win.y, 0, win.y + win.h); sky.addColorStop(0, '#1E2A66'); sky.addColorStop(1, '#4A5BA8'); g.fillStyle = sky; g.fillRect(win.x, win.y, win.w, win.h)
    g.fillStyle = '#FFF3C2'; g.beginPath(); g.arc(win.x + win.w * 0.74, win.y + win.h * 0.26, Math.max(4, win.w * 0.08), 0, 7); g.fill()
    g.fillStyle = '#2A3060'
    for (let i = 0; i < 4; i++) { const hx = win.x + i * win.w / 4, hh = win.h * (0.18 + (i % 2) * 0.1); g.fillRect(hx, win.y + win.h - hh, win.w / 4 - 2, hh) }
    g.fillStyle = '#FFE9A0'; for (let i = 0; i < 4; i++) g.fillRect(win.x + i * win.w / 4 + 5, win.y + win.h - win.h * 0.12, 4, 4)
    g.fillStyle = '#FFFFFF'; g.fillRect(win.x, win.y + win.h - 4, win.w, 4)
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(win.x, win.y, win.w, win.h)
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(win.x + win.w / 2, win.y); g.lineTo(win.x + win.w / 2, win.y + win.h); g.moveTo(win.x, win.y + win.h / 2); g.lineTo(win.x + win.w, win.y + win.h / 2); g.stroke()
    g.fillStyle = '#E9D3A8'; g.fillRect(win.x - 5, win.y + win.h, win.w + 10, 6); g.strokeRect(win.x - 5, win.y + win.h, win.w + 10, 6)
    // пол
    const fl = g.createLinearGradient(0, G.floorY, 0, H); fl.addColorStop(0, '#C9925A'); fl.addColorStop(1, '#9A6434'); g.fillStyle = fl; g.fillRect(0, G.floorY, W, H - G.floorY)
    g.strokeStyle = 'rgba(58,36,18,.25)'; g.lineWidth = 1.4
    for (let i = -2; i < 12; i++) { g.beginPath(); g.moveTo(i * W / 9, G.floorY); g.lineTo(i * W / 9 - 30, H); g.stroke() }
    g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, G.floorY); g.lineTo(W, G.floorY); g.stroke()
    // ёлка: три яруса с объёмом (светлый край слева, тёмный справа) и ствол в кадке
    const { treeX: tx, treeW: tw, treeTop: tt, treeBot: tb } = G
    g.fillStyle = '#8C5A31'; g.fillRect(tx - tw * 0.06, tb - (tb - tt) * 0.12, tw * 0.12, (tb - tt) * 0.12)
    g.fillStyle = '#C0392B'; g.beginPath(); g.moveTo(tx - tw * 0.16, tb - (tb - tt) * 0.08); g.lineTo(tx + tw * 0.16, tb - (tb - tt) * 0.08); g.lineTo(tx + tw * 0.12, tb + 2); g.lineTo(tx - tw * 0.12, tb + 2); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke()
    const tier = (y0, y1, w) => {
      const gr = g.createLinearGradient(tx - w / 2, 0, tx + w / 2, 0); gr.addColorStop(0, '#5DBB63'); gr.addColorStop(0.55, '#2E8B3A'); gr.addColorStop(1, '#1D5E27')
      g.fillStyle = gr; g.beginPath(); g.moveTo(tx, y0)
      g.quadraticCurveTo(tx - w * 0.2, y0 + (y1 - y0) * 0.5, tx - w / 2, y1)
      for (let k = 0; k <= 5; k++) { const x = tx - w / 2 + (w / 5) * k; g.quadraticCurveTo(x - w / 20, y1 + 5, x, y1) }
      g.quadraticCurveTo(tx + w * 0.2, y0 + (y1 - y0) * 0.5, tx, y0); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke()
    }
    const h = tb - tt - (tb - tt) * 0.12
    tier(tt + h * 0.42, tt + h, tw)
    tier(tt + h * 0.2, tt + h * 0.7, tw * 0.76)
    tier(tt + h * 0.02, tt + h * 0.42, tw * 0.5)
    // стол: столешница в перспективе, скатерть с каймой
    const { tableY: ty } = G, tW = W * 0.66
    g.fillStyle = 'rgba(42,31,24,.2)'; g.beginPath(); g.ellipse(tW * 0.5, H - 4, tW * 0.48, 8, 0, 0, 7); g.fill()
    g.fillStyle = '#7A4A26'; g.fillRect(tW * 0.1, ty + 10, 8, H - ty); g.fillRect(tW * 0.88, ty + 10, 8, H - ty)
    const cl = g.createLinearGradient(0, ty, 0, H); cl.addColorStop(0, '#FFFDF6'); cl.addColorStop(1, '#EADFC6')
    g.fillStyle = cl; g.beginPath(); g.moveTo(tW * 0.06, ty); g.lineTo(tW * 0.98, ty); g.lineTo(tW * 1.02, H - 14); g.lineTo(0, H - 14); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke()
    g.fillStyle = '#E01A3C'; g.fillRect(0, H - 22, tW * 1.02, 8); g.strokeRect(0, H - 22, tW * 1.02, 8)
    g.fillStyle = '#FFFFFF'; for (let x = 6; x < tW; x += 16) { g.beginPath(); g.arc(x, H - 18, 2, 0, 7); g.fill() }
    // рулон бумаги и катушка ленты на столе
    g.save(); g.translate(tW * 0.82, ty + (H - ty) * 0.32)
    g.fillStyle = '#5AA7F0'; rr(g, -26, -7, 44, 14, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke()
    g.strokeStyle = '#FFD23F'; g.lineWidth = 2; for (let k = -20; k < 16; k += 8) { g.beginPath(); g.moveTo(k, -7); g.lineTo(k + 5, 7); g.stroke() }
    g.fillStyle = '#FFE9C8'; g.beginPath(); g.ellipse(18, 0, 4, 7, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.stroke()
    g.restore()
    g.save(); g.translate(tW * 0.1, ty + (H - ty) * 0.3)
    g.fillStyle = '#E01A3C'; g.beginPath(); g.ellipse(0, 0, 11, 7, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke()
    g.fillStyle = '#FFF6C8'; g.beginPath(); g.ellipse(0, -1, 4, 2.6, 0, 0, 7); g.fill(); g.stroke()
    g.strokeStyle = '#E01A3C'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(10, 2); g.quadraticCurveTo(22, 8, 30, 2); g.stroke()
    g.restore()
    snow = Array.from({ length: 22 }, () => ({ x: rnd(), y: rnd(), v: 0.08 + rnd() * 0.12, r: 1 + rnd() * 1.6, w: rnd() * 6 }))
  }

  // ── коробка ──
  function drawBox(g, cx, by, s, st) {
    const pal = PAPERS[st.pal % PAPERS.length]
    const w = s, h = s * 0.78, d = s * 0.28 // фронт, высота, глубина (верх в перспективе)
    const x = cx - w / 2, y = by - h
    g.save()
    if (st.nud > 0) g.translate(Math.sin(st.nud * 40) * 4 * st.nud, 0)
    g.globalAlpha = st.a
    // тень
    g.fillStyle = 'rgba(42,31,24,.22)'; g.beginPath(); g.ellipse(cx + d * 0.3, by + 3, w * 0.62, 6, 0, 0, 7); g.fill()
    // картон: правый бок, фронт
    const card = '#D9A869', cardD = '#B07A40'
    g.fillStyle = cardD; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + d * 0.6, y - d * 0.5); g.lineTo(x + w + d * 0.6, by - d * 0.5); g.lineTo(x + w, by); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke()
    g.fillStyle = card; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h)
    // вещь выглядывает из открытой коробки (пока бумага не закрыла верх)
    if (st.item && st.item.complete && st.item.naturalWidth && st.p < 0.55) {
      const k = 1 - Math.min(1, st.p / 0.55), is = w * 0.78
      g.save(); g.beginPath(); g.rect(x - 10, y - is * 1.2, w + d + 20, is * 1.2 + h * 0.2); g.clip()
      g.drawImage(st.item, cx - is / 2, y - is * 0.62 * k - is * 0.02 + (1 - k) * is * 0.3, is, is); g.restore()
    }
    // открытые клапаны (складываются, пока идёт упаковка)
    const fl = Math.max(0, 1 - st.p * 1.6)
    if (fl > 0) {
      g.fillStyle = '#E8C08A'; g.strokeStyle = INK; g.lineWidth = 1.8
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - w * 0.28 * fl, y - h * 0.34 * fl); g.lineTo(x + w * 0.36, y - h * 0.34 * fl); g.lineTo(x + w * 0.42, y); g.closePath(); g.fill(); g.stroke()
      g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + w * 0.28 * fl, y - h * 0.34 * fl); g.lineTo(x + w * 0.64, y - h * 0.34 * fl); g.lineTo(x + w * 0.58, y); g.closePath(); g.fill(); g.stroke()
    }
    // бумага поднимается снизу (фронт и бок), потом закрывает верх
    if (st.p > 0) {
      const ph = h * Math.min(1, st.p / 0.6)
      const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1])
      g.fillStyle = gr; g.fillRect(x, by - ph, w, ph)
      g.fillStyle = pal[1]; g.beginPath(); g.moveTo(x + w, by - ph); g.lineTo(x + w + d * 0.6, by - ph - d * 0.5); g.lineTo(x + w + d * 0.6, by - d * 0.5); g.lineTo(x + w, by); g.closePath(); g.fill()
      // узор: горошек
      g.fillStyle = 'rgba(255,255,255,.55)'
      for (let yy = by - 8; yy > by - ph + 4; yy -= 12) for (let xx = x + 8 + ((by - yy) / 12 % 2) * 6; xx < x + w - 4; xx += 13) { g.beginPath(); g.arc(xx, yy, 2, 0, 7); g.fill() }
      g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, by - ph, w, ph)
      if (st.p > 0.6) {
        const k = Math.min(1, (st.p - 0.6) / 0.4)
        g.fillStyle = pal[0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + d * 0.6 * k, y - d * 0.5 * k); g.lineTo(x + d * 0.6 * k, y - d * 0.5 * k); g.closePath(); g.fill(); g.stroke()
        g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 4, y + 4, 4, h * 0.5)
      }
    }
    // лента крестом
    if (st.rib > 0) {
      const r = st.rib, rc = st.gold ? '#F5B820' : pal[2]
      g.fillStyle = rc; g.strokeStyle = INK; g.lineWidth = 1.4
      const vh = h * Math.min(1, r * 2)
      g.fillRect(cx - 5, y, 10, vh); g.strokeRect(cx - 5, y, 10, vh)
      if (r > 0.5) { const hw = w * Math.min(1, (r - 0.5) * 2); g.fillRect(cx - hw / 2, y + h * 0.42, hw, 9); g.strokeRect(cx - hw / 2, y + h * 0.42, hw, 9) }
      g.beginPath(); g.moveTo(cx - 5, y); g.lineTo(cx - 5 + d * 0.6, y - d * 0.5); g.lineTo(cx + 5 + d * 0.6, y - d * 0.5); g.lineTo(cx + 5, y); g.closePath(); g.fill(); g.stroke()
    }
    // бант с пружинкой
    if (st.bow > 0) {
      const k = back(st.bow), bx = cx + d * 0.3, byy = y - d * 0.25, rc = st.gold ? '#F5B820' : pal[2]
      g.save(); g.translate(bx, byy); g.scale(k, k)
      g.fillStyle = rc; g.strokeStyle = INK; g.lineWidth = 1.8
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-18, -18, -26, -2, -6, 2); g.closePath(); g.fill(); g.stroke()
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(18, -18, 26, -2, 6, 2); g.closePath(); g.fill(); g.stroke()
      g.beginPath(); g.arc(0, 0, 4.6, 0, 7); g.fill(); g.stroke()
      if (st.gold) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-12, -7, 2, 0, 7); g.fill() }
      g.restore()
    }
    // бирка с портретом на ниточке
    if (st.tag && st.tagK > 0 && st.tag.complete && st.tag.naturalWidth) {
      const k = ease(st.tagK), ts = s * 0.46, ax = cx + d * 0.3 + 4, ay = y - d * 0.25
      const sw = Math.sin(st.swing * 9) * 0.35 * st.swing
      g.save(); g.translate(ax, ay); g.rotate(0.5 + sw); g.globalAlpha = st.a * k
      g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(ts * 0.55, ts * 0.2); g.stroke()
      g.translate(ts * 0.55, ts * 0.2); g.rotate(-0.5)
      g.fillStyle = '#FFFDF6'; rr(g, 0, -ts * 0.5, ts * 1.05, ts, 6); g.fill(); g.lineWidth = 1.8; g.stroke()
      g.drawImage(st.tag, ts * 0.08, -ts * 0.46, ts * 0.92, ts * 0.92)
      g.restore()
    }
    g.restore()
  }

  function drawPileBox(g, p, i) {
    const { x, y, s } = pilePos(i), pal = PAPERS[p.pal % PAPERS.length], h = s * 0.72
    g.globalAlpha = p.k
    g.fillStyle = pal[1]; g.fillRect(x + s, y - h, s * 0.22, h)
    const gr = g.createLinearGradient(x, 0, x + s, 0); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); g.fillStyle = gr; g.fillRect(x, y - h, s, h)
    g.fillStyle = p.gold ? '#F5B820' : pal[2]; g.fillRect(x + s / 2 - 2, y - h, 4, h); g.fillRect(x, y - h * 0.55, s, 3.4)
    g.strokeStyle = INK; g.lineWidth = 1.4; g.strokeRect(x, y - h, s, h)
    g.beginPath(); g.arc(x + s / 2 - 3, y - h - 2, 3, 0, 7); g.arc(x + s / 2 + 3, y - h - 2, 3, 0, 7); g.fill(); g.stroke()
    g.globalAlpha = 1
  }

  function drawLights(g, t) {
    const { treeX: tx, treeW: tw, treeTop: tt, treeBot: tb } = G
    const h = tb - tt - (tb - tt) * 0.12
    const rows = [[0.32, 0.26], [0.56, 0.5], [0.86, 0.82]]
    let n = 0
    for (const [fy, fw] of rows) {
      const y0 = tt + h * fy, w = tw * fw
      g.strokeStyle = 'rgba(42,31,24,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx - w / 2, y0 - 4); g.quadraticCurveTo(tx, y0 + 8, tx + w / 2, y0 - 4); g.stroke()
      for (let k = 0; k <= 5; k++, n++) {
        const u = k / 5, x = tx - w / 2 + w * u, y = y0 - 4 + 12 * u * (1 - u) * 2
        const on = lightsOn * (0.55 + 0.45 * Math.sin(t * 3 + n * 1.7)) + flash
        g.fillStyle = LIGHTS[n % LIGHTS.length]; g.globalAlpha = Math.min(1, 0.35 + on * 0.65)
        g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill()
        if (on > 0.7) { g.globalAlpha = (on - 0.7) * 0.8; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill() }
        g.globalAlpha = 1
      }
    }
    // шары
    ;[[0.45, -0.18, '#E01A3C'], [0.66, 0.2, '#F5B820'], [0.74, -0.3, '#5AA7F0'], [0.95, 0.05, '#B48AE0']].forEach(([fy, fx, c]) => {
      const x = tx + tw * fx, y = tt + h * fy
      g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill(); g.stroke()
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 1.4, 0, 7); g.fill()
    })
    // снежинка на макушке (с 10-го урока или в финале)
    if (starOn) {
      g.save(); g.translate(tx, tt + 2); g.rotate(t * 0.4)
      g.strokeStyle = '#FFE07A'; g.lineWidth = 3.2; g.lineCap = 'round'
      for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.stroke() }
      g.fillStyle = '#FFF6C8'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill()
      g.restore()
    }
  }

  const items = { im: null, tag: null }
  const scene = createScene(host, {
    reduced: o.reduced,
    layout(size) { G = geo(size.W, size.H) },
    paint,
    frame(g, dt, t) {
      if (!G) return false
      // снег за окном
      const { win } = G
      g.save(); g.beginPath(); g.rect(win.x + 2, win.y + 2, win.w - 4, win.h - 8); g.clip(); g.fillStyle = '#FFFFFF'
      for (const f of snow) { f.y += f.v * dt; if (f.y > 1) { f.y = 0; f.x = rnd() } g.beginPath(); g.arc(win.x + (f.x * win.w + Math.sin(t + f.w) * 4), win.y + f.y * win.h, f.r, 0, 7); g.fill() }
      g.restore()
      if (flash > 0) flash = Math.max(0, flash - dt * 0.8)
      drawLights(g, t)
      for (let i = 0; i < pile.length; i++) drawPileBox(g, pile[i], i)
      // анимации
      for (let i = anim.length - 1; i >= 0; i--) {
        const a = anim[i]; a.t += dt; const e = Math.min(1, a.t / a.dur); a.step(e)
        if (e >= 1) { anim.splice(i, 1); a.done?.() }
      }
      if (B.swing > 0) B.swing = Math.max(0, B.swing - dt * 0.7)
      if (B.nud > 0) B.nud = Math.max(0, B.nud - dt * 2.5)
      if (B.on) { B.item = items.im; B.tag = items.tag; drawBox(g, G.bx + B.x0, G.by + B.y0, G.s * B.s, B) }
      // частицы хлопушки
      if (parts.length) {
        parts = parts.filter((q) => (q.life -= dt) > 0)
        for (const q of parts) {
          q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; q.vx *= 0.99; q.r += q.vr * dt
          g.globalAlpha = Math.min(1, q.life * 2); g.fillStyle = q.c
          if (q.s) { g.strokeStyle = q.c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x + 6, q.y + 4 * Math.sin(q.r), q.x + 12, q.y); g.stroke() }
          else { g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.fillRect(-3, -2, 6, 4); g.restore() }
        }
        g.globalAlpha = 1
      }
      return true // снег и огоньки живут всегда; кадр дешёвый (слой + ~60 мелких фигур)
    },
  })
  const play = (dur, step) => new Promise((res) => { if (o.reduced) { step(1); scene.touch(); res(); return } anim.push({ t: 0, dur, step, done: res }); scene.touch() })

  return {
    boxRect() {
      if (!G) return { x: 0, y: 0, w: 0, h: 0 }
      const s = G.s, h = s * 0.78
      return { x: G.bx - s / 2 - 6, y: G.by - h - s * 0.4, w: s + s * 0.3 + 12, h: h + s * 0.4 + 6 }
    },
    async enter(item) {
      items.im = img(item, () => scene.touch()); items.tag = null
      Object.assign(B, { on: true, x0: (G?.W ?? 400) * 0.7, y0: 0, s: 1, p: 0, rib: 0, bow: 0, tagK: 0, gold: false, a: 1, swing: 0 })
      B.pal = Math.floor(rnd() * PAPERS.length)
      await play(0.42, (e) => { B.x0 = (G?.W ?? 400) * 0.7 * (1 - back(e)) })
    },
    hang(tag) {
      if (!tag) { items.tag = null; B.tagK = 0; scene.touch(); return }
      items.tag = img(tag, () => scene.touch()); B.tagK = 1; B.swing = 1; scene.touch()
    },
    async wrap(tag, pal, gold) {
      items.tag = img(tag, () => scene.touch())
      B.pal = pal; B.gold = gold
      await play(0.55, (e) => { B.p = ease(e) })
      await play(0.35, (e) => { B.rib = e })
      B.bow = 0; await play(0.4, (e) => { B.bow = e })
      await play(0.3, (e) => { B.tagK = e; B.swing = 1 })
    },
    async toPile() {
      const i = pile.length, to = pilePos(i), sx = G.bx, sy = G.by
      await wait(o.reduced ? 0 : 350)
      await play(0.55, (e) => { const k = ease(e); B.x0 = (to.x + to.s / 2 - sx) * k; B.y0 = (to.y - sy) * k - Math.sin(Math.PI * e) * 40; B.s = 1 - (1 - to.s / G.s) * k })
      B.on = false
      pile.push({ pal: B.pal, gold: B.gold, k: 1 })
      if (pile.length > 18) pile.shift()
      scene.touch()
    },
    nudge() { B.nud = 1; scene.touch() },
    popper() {
      if (!G) return
      const x0 = G.bx, y0 = G.by - G.s
      const m = Math.min(28, 60 - parts.length)
      for (let j = 0; j < m; j++) parts.push({ x: x0, y: y0, vx: (rnd() - 0.5) * 340, vy: -160 - rnd() * 220, r: rnd() * 6, vr: (rnd() - 0.5) * 10, c: LIGHTS[j % LIGHTS.length], s: j % 4 === 0, life: 1 + rnd() * 0.5 })
      flash = 0.6; scene.touch()
    },
    async finale() {
      lightsOn = 1; starOn = true; flash = 1
      if (G) for (let j = 0; j < Math.min(30, 60 - parts.length); j++) parts.push({ x: G.treeX + (rnd() - 0.5) * G.treeW, y: G.treeTop + rnd() * 20, vx: (rnd() - 0.5) * 120, vy: -60 - rnd() * 100, r: rnd() * 6, vr: (rnd() - 0.5) * 8, c: LIGHTS[j % LIGHTS.length], s: j % 3 === 0, life: 1.2 + rnd() * 0.5 })
      scene.touch()
      await wait(o.reduced ? 0 : 1100)
    },
    destroy: () => scene.destroy(),
  }
}
