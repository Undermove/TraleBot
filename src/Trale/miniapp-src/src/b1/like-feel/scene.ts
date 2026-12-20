// @ts-nocheck
// Фирменная сцена модуля «Как ты?» — «Комната Бомборы» (план B1, раздел 9.1): объёмная комната в разрезе (окно,
// холодильник, чайник на столе, кровать, вентилятор). Бомбора стоит посреди комнаты, рядом сидит кот. Объём работает
// на смысл: окно можно открыть и закрыть, вентилятор крутится, лампа светит, плед ложится на плечи.
// Один холст (createScene): стены, пол и мебель рисуются один раз в слой; в кадре — окно, вентилятор, лампа, Бомбора,
// кот, частицы (снег, капли, искры, ноты — не больше 60). Комната обрастает уютом от урока к уроку (урок = вещь).
// Бомбора и кот — те же куклы, что в мультиках (SVG → картинка один раз на настроение).
import { createScene, isoCamera, mulberry } from '../../lessonkit/scene/iso'
import { bomboraBody, catBody } from '../../lessonkit/puppets'

const INK = '#2A1F18', CORAL = '#E01A3C', SUN = '#FFD23F', BLUE = '#1B5FB0'
export type SceneFeel = 'cold' | 'coldOut' | 'hot' | 'hotOut' | 'hungry' | 'thirsty' | 'sleepy' | 'tired' | 'scared' | null
export interface Rect { x: number; y: number; w: number; h: number }
export interface CozyScene {
  rects(): { bombora: Rect; window: Rect; cat: Rect; fan: Rect; lamp: Rect }
  /** Как сейчас Бомбора: ощущение (иней и дрожь, капли пота, Zz…) и сила (после ошибки — сильнее). */
  feel(f: SceneFeel, strong?: boolean): void
  mood(m: 'happy' | 'think' | 'cheer' | 'sleep' | 'hungry'): void
  /** Дать вещь: картинка вещи у Бомборы (плед на плечах, кружка в лапе) + тёплые искры. */
  give(icon: string | null, kind?: 'wrap' | 'hand'): void
  /** Окно: открыто (ветер и снег или свежий воздух) или закрыто. */
  window(open: boolean): void
  fan(on: boolean): void
  lamp(on: boolean): void
  /** Полутьма (вечер): в ней Бомборе страшно, пока не зажжёшь лампу. */
  dim(on: boolean): void
  /** Кот говорит (облачко у кота) — чуть подпрыгивает. */
  catHop(): void
  /** Серия 3: Бомбора напевает — ноты летят. */
  song(): void
  /** Промах: Бомбора ёжится (или обмахивается) — встряхнуть. */
  shake(): void
  /** Конец шага: темнеет, Бомбора засыпает, кот укрывает его пледом. */
  sleepEnd(): Promise<void>
  destroy(): void
}

const imgs = new Map<string, HTMLImageElement>()
function img(svg: string, w: number, h: number, onload: () => void) {
  const key = w + ':' + svg
  let im = imgs.get(key)
  if (im) { if (!im.complete) im.addEventListener('load', onload, { once: true }); return im }
  // картинка SVG строже разметки (повтор атрибута, лишний закрывающий тег ломают её): пропустить через разбор HTML
  // и собрать заново строгим XML — так кукла в холсте та же, что в мультиках
  const el = new DOMParser().parseFromString(svg, 'text/html').body.querySelector('svg')
  if (el) { el.setAttribute('width', String(w)); el.setAttribute('height', String(h)) }
  const s = el ? new XMLSerializer().serializeToString(el) : svg
  im = new Image(); im.decoding = 'async'
  im.addEventListener('load', onload, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  imgs.set(key, im)
  return im
}

// мир комнаты: 10 × 9 клеток, стены высотой 6
const RW = 9, RD = 7.5, UP = 5
const MOODS = ['happy', 'think', 'cheer', 'sleep', 'hungry']

export function makeCozyScene(host: HTMLElement, o: { lesson: number; icons: Record<string, string>; reduced?: boolean; wait?: (ms: number) => Promise<void> }): CozyScene {
  const rnd = mulberry(7)
  const wait = (ms) => (o.wait ? o.wait(o.reduced ? 0 : ms) : new Promise((r) => setTimeout(r, o.reduced ? 0 : ms)))
  let cam = null, scene = null
  const st = {
    feel: null, strong: 0, mood: 'think', item: null, itemKind: 'hand', itemT: 0, win: 0, winTo: 0, fan: false, fanA: 0, lamp: 0, lampTo: 0,
    jump: 0, shake: 0, night: 0, nightTo: 0, catHop: 0, cover: 0, coverTo: 0, glow: 0,
  }
  let parts = []
  const B = Object.fromEntries(MOODS.map((m) => [m, img(bomboraBody(m), 200, 300, () => scene?.touch())]))
  const CAT = { happy: img(catBody('happy'), 160, 200, () => scene?.touch()), sleep: img(catBody('sleep'), 160, 200, () => scene?.touch()) }
  const icon = (k) => (k && o.icons[k] ? img(o.icons[k], 64, 64, () => scene?.touch()) : null)
  const BLANKET = icon('blanket')

  // ── геометрия ──
  const P = (x, y, z = 0) => cam.P(x, y, z)
  const poly = (g, pts, fill, stroke = INK, lw = 1.6) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill() } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke() } }
  // ящик: верх, левая (по оси y) и правая (по оси x) грани
  function box(g, x, y, z, w, d, h, [top, left, right], lw = 1.4) {
    poly(g, [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], right, INK, lw)
    poly(g, [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], left, INK, lw)
    poly(g, [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top, INK, lw)
  }
  const BOM = { x: 4.8, y: 4.4 }, CATP = { x: 7.2, y: 6.0 }, WIN = { x0: 4.6, x1: 7.6, z0: 1.9, z1: 4.2 }
  const FAN = { x: 8.2, y: 2.6 }, LAMP = { x: 0.9, y: 3.0 }
  function bomRect() {
    const [X, Y] = P(BOM.x, BOM.y), h = cam.s * 4.4, w = h * (200 / 300)
    return { x: X - w / 2, y: Y - h, w, h }
  }
  function catRect() { const [X, Y] = P(CATP.x, CATP.y), h = cam.s * 2.2, w = h * 0.8; return { x: X - w / 2, y: Y - h, w, h } }
  function bounds(pts) { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) } }
  const winRect = () => bounds([P(WIN.x0, 0, WIN.z0), P(WIN.x1, 0, WIN.z0), P(WIN.x1, 0, WIN.z1), P(WIN.x0, 0, WIN.z1)])
  const fanRect = () => { const [X, Y] = P(FAN.x, FAN.y), r = cam.s * 0.9; return { x: X - r, y: Y - r * 3, w: r * 2, h: r * 3.2 } }
  const lampRect = () => { const [X, Y] = P(LAMP.x, LAMP.y), r = cam.s * 0.8; return { x: X - r, y: Y - r * 3.6, w: r * 2, h: r * 3.8 } }

  // ── неподвижное: стены, пол, мебель, уют по урокам ──
  function paint(g, { W, H }) {
    cam = isoCamera(W, H, { w: RW, d: RD, up: UP, sin: 0.5, pad: 4 })
    // фон за комнатой
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#FBF1DE'); bg.addColorStop(1, '#F1E0C0'); g.fillStyle = bg; g.fillRect(0, 0, W, H)
    // пол — паркет
    poly(g, [P(0, 0), P(RW, 0), P(RW, RD), P(0, RD)], '#D9A66A', INK, 2)
    g.save(); g.strokeStyle = 'rgba(122,74,38,.28)'; g.lineWidth = 1
    for (let i = 1; i < RW; i++) { const a = P(i, 0), b = P(i, RD); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke() }
    g.restore()
    // стены: левая (x = 0) и правая (y = 0)
    poly(g, [P(0, 0), P(0, RD), P(0, RD, UP), P(0, 0, UP)], '#F4D9B0', INK, 2)
    poly(g, [P(0, 0), P(RW, 0), P(RW, 0, UP), P(0, 0, UP)], '#FBE7C8', INK, 2)
    // плинтус
    poly(g, [P(0, 0), P(0, RD), P(0, RD, 0.25), P(0, 0, 0.25)], '#C98B4A', null)
    poly(g, [P(0, 0), P(RW, 0), P(RW, 0, 0.25), P(0, 0, 0.25)], '#B87A3E', null)
    // обои: мелкий узор на правой стене
    g.save(); g.fillStyle = 'rgba(201,139,74,.18)'
    for (let x = 0.6; x < RW; x += 1.2) for (let z = 1; z < UP; z += 1.2) { if (x > WIN.x0 - 0.4 && x < WIN.x1 + 0.4 && z > WIN.z0 - 0.4 && z < WIN.z1 + 0.4) continue; const [X, Y] = P(x, 0, z); g.beginPath(); g.arc(X, Y, 1.6, 0, 7); g.fill() }
    g.restore()
    // холодильник у правой стены
    box(g, 0.4, 0.2, 0, 1.7, 1.5, 4.4, ['#F4F7FB', '#DCE4EE', '#EEF2F7'])
    { const [X1, Y1] = P(2.1, 1.0, 3.4), [X2, Y2] = P(2.1, 1.0, 2.4); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X1, Y1); g.lineTo(X2, Y2); g.stroke()
      const a = P(2.1, 0.2, 3), b = P(2.1, 1.7, 3); g.lineWidth = 1.2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke() }
    // стол с чайником
    box(g, 2.6, 0.2, 1.4, 2.4, 1.6, 0.25, ['#C98B4A', '#9A6434', '#B07A3E'])
    for (const [x, y] of [[2.75, 1.65], [4.85, 1.65]]) { const a = P(x, y, 0), b = P(x, y, 1.4); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke() }
    { const [X, Y] = P(3.8, 1.0, 1.65), r = cam.s * 0.45
      g.fillStyle = '#E01A3C'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.ellipse(X, Y - r * 0.8, r, r * 0.85, 0, 0, 7); g.fill(); g.stroke()
      g.beginPath(); g.moveTo(X + r * 0.8, Y - r); g.lineTo(X + r * 1.5, Y - r * 1.5); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(X, Y - r * 1.75, 2, 0, 7); g.fill() }
    // кровать у левой стены
    box(g, 0.1, 4.4, 0, 2.6, 3.0, 0.9, ['#F3ECDA', '#D9CDB4', '#E6DCC4'])
    box(g, 0.1, 4.4, 0.9, 2.6, 2.0, 0.25, ['#8E6FC4', '#6E55A4', '#7D62B4'])
    box(g, 0.2, 6.5, 0.9, 1.3, 0.85, 0.35, ['#FFFFFF', '#E6E8F2', '#F2F3F8'])
    box(g, 0, 4.3, 0, 0.25, 3.2, 2.2, ['#B07A3E', '#9A6434', '#C98B4A'])
    // уют по урокам
    const L = Math.min(15, Math.max(0, o.lesson))
    if (L >= 1) { const [X, Y] = P(4.8, 4.6); g.fillStyle = '#E57373'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X, Y, cam.s * 2.2, cam.s * 1.05, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#FFE2C2'; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, cam.s * 1.6, cam.s * 0.75, 0, 0, 7); g.stroke() }
    if (L >= 2) picture(g, 0, 2.4, 3.4, '#7FC2F2')
    if (L >= 3) plant(g, 8.4, 0.6)
    if (L >= 4) curtains(g)
    if (L >= 5) shelf(g)
    if (L >= 6) { const [X, Y] = P(1.4, 6.2, 1.25); g.fillStyle = SUN; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X, Y, cam.s * 0.45, cam.s * 0.3, 0, 0, 7); g.fill(); g.stroke() }
    if (L >= 7) clock(g)
    if (L >= 8) flowers(g)
    if (L >= 9) picture(g, 0, 5.4, 3.0, '#9ED98A')
    if (L >= 10) plant(g, 8.5, 6.9, '#2E8B57')
    if (L >= 11) catBed(g)
    if (L >= 12) garland(g)
    if (L >= 13) picture(g, 1, 2.6, 3.4, '#F2A7B0', true)
    if (L >= 14) { const [X, Y] = P(6.2, 6.6); g.fillStyle = '#8E6FC4'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X, Y, cam.s * 0.9, cam.s * 0.45, 0, 0, 7); g.fill(); g.stroke() }
  }
  function picture(g, axis, a, z, col, photo = false) {
    const pts = axis === 0 ? [P(0, a, z), P(0, a + 1.3, z), P(0, a + 1.3, z + 1.1), P(0, a, z + 1.1)] : [P(a, 0, z), P(a + 1.2, 0, z), P(a + 1.2, 0, z + 1), P(a, 0, z + 1)]
    poly(g, pts, '#C98B4A', INK, 1.4)
    const c = pts.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0])
    g.fillStyle = col; g.beginPath(); g.ellipse(c[0], c[1], cam.s * 0.45, cam.s * 0.38, 0, 0, 7); g.fill()
    if (photo) { g.fillStyle = '#E6AE78'; g.beginPath(); g.arc(c[0], c[1] - 2, cam.s * 0.2, 0, 7); g.fill() } else { g.fillStyle = SUN; g.beginPath(); g.arc(c[0] + 3, c[1] - 3, cam.s * 0.12, 0, 7); g.fill() }
  }
  function plant(g, x, y, col = '#3E8E41') {
    box(g, x - 0.35, y - 0.35, 0, 0.7, 0.7, 0.7, ['#C9583A', '#A8432A', '#B84E33'])
    const [X, Y] = P(x, y, 0.7); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 1.3
    for (const [dx, dy, r] of [[0, -cam.s * 0.9, 0.5], [-cam.s * 0.45, -cam.s * 0.5, 0.42], [cam.s * 0.45, -cam.s * 0.55, 0.42]]) { g.beginPath(); g.ellipse(X + dx, Y + dy, cam.s * r * 0.7, cam.s * r, 0, 0, 7); g.fill(); g.stroke() }
  }
  function curtains(g) {
    for (const [a, b] of [[WIN.x0 - 0.5, WIN.x0 + 0.1], [WIN.x1 - 0.1, WIN.x1 + 0.5]]) poly(g, [P(a, 0, WIN.z1 + 0.5), P(b, 0, WIN.z1 + 0.5), P(b, 0, WIN.z0 - 0.4), P(a, 0, WIN.z0 - 0.6)], '#E57373', INK, 1.2)
    const a = P(WIN.x0 - 0.6, 0, WIN.z1 + 0.55), b = P(WIN.x1 + 0.6, 0, WIN.z1 + 0.55); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke()
  }
  function shelf(g) {
    box(g, 0, 2.2, 2.3, 0.5, 2.0, 0.15, ['#C98B4A', '#9A6434', '#B07A3E'])
    const cols = ['#1B5FB0', CORAL, '#2E8B57', SUN, '#8E6FC4']
    for (let i = 0; i < 5; i++) box(g, 0.05, 2.3 + i * 0.36, 2.45, 0.35, 0.35, 0.7 + (i % 2) * 0.15, [cols[i], cols[i], cols[i]], 1)
  }
  function clock(g) { const [X, Y] = P(0, 3.6, 4.2); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.ellipse(X, Y, cam.s * 0.42, cam.s * 0.5, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - cam.s * 0.3); g.moveTo(X, Y); g.lineTo(X + cam.s * 0.22, Y); g.stroke() }
  function flowers(g) {
    box(g, WIN.x0 + 0.2, 0, WIN.z0 - 0.15, WIN.x1 - WIN.x0 - 0.4, 0.4, 0.12, ['#FFFFFF', '#E6DCC4', '#EEE6D2'], 1)
    for (let i = 0; i < 3; i++) { const [X, Y] = P(WIN.x0 + 0.8 + i * 1, 0.2, WIN.z0); g.fillStyle = [CORAL, SUN, '#F2A7B0'][i]; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(X, Y - cam.s * 0.25, cam.s * 0.2, 0, 7); g.fill(); g.stroke() }
  }
  function catBed(g) { const [X, Y] = P(7.3, 6.4); g.fillStyle = '#7FC2F2'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X, Y, cam.s * 1.1, cam.s * 0.55, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#DFF1FF'; g.beginPath(); g.ellipse(X, Y, cam.s * 0.75, cam.s * 0.35, 0, 0, 7); g.fill() }
  function garland(g) {
    const cols = [CORAL, SUN, BLUE, '#2E8B57']
    for (let i = 0; i <= 12; i++) { const t = i / 12, [X, Y] = i <= 6 ? P(0, RD * (1 - t * 2), UP - 0.3 - Math.sin(t * 12) * 0.15) : P(RW * (t - 0.5) * 2, 0, UP - 0.3 - Math.sin(t * 12) * 0.15); g.fillStyle = cols[i % 4]; g.beginPath(); g.arc(X, Y, 2.6, 0, 7); g.fill() }
  }

  // ── живое ──
  function drawWindow(g, t) {
    const k = st.win
    // проём: небо по ощущению
    const sky = st.feel === 'coldOut' || st.feel === 'cold' ? ['#9FB8D6', '#E6F2FF'] : st.feel === 'hotOut' || st.feel === 'hot' ? ['#FFD27A', '#FFF3C9'] : st.night > 0.5 ? ['#1D2550', '#3B3F7A'] : ['#9ED3FF', '#E8F6FF']
    const q = [P(WIN.x0, 0, WIN.z0), P(WIN.x1, 0, WIN.z0), P(WIN.x1, 0, WIN.z1), P(WIN.x0, 0, WIN.z1)]
    const gr = g.createLinearGradient(0, q[2][1], 0, q[0][1]); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1])
    poly(g, q, gr, INK, 2.4)
    if (st.feel === 'hotOut' || st.feel === 'hot') { const [X, Y] = P(WIN.x0 + 0.9, 0, WIN.z1 - 0.8); g.fillStyle = SUN; g.beginPath(); g.arc(X, Y, cam.s * 0.45, 0, 7); g.fill() }
    if (st.feel === 'coldOut' || st.feel === 'cold') { g.fillStyle = '#fff'; poly(g, [P(WIN.x0, 0, WIN.z0), P(WIN.x1, 0, WIN.z0), P(WIN.x1, 0, WIN.z0 + 0.4), P(WIN.x0, 0, WIN.z0 + 0.6)], '#fff', null) }
    // створки: закрыты — в плоскости стены, открыты — повёрнуты внутрь комнаты
    const mid = (WIN.x0 + WIN.x1) / 2
    const sash = (x0, x1, open) => {
      const dx = (x1 - x0) * (1 - 0.65 * open), dy = (x1 - x0) * 0.9 * open
      const pts = x0 < x1 ? [P(x0, 0, WIN.z0), P(x0 + dx, dy, WIN.z0), P(x0 + dx, dy, WIN.z1), P(x0, 0, WIN.z1)] : [P(x0, 0, WIN.z0), P(x0 - dx, dy, WIN.z0), P(x0 - dx, dy, WIN.z1), P(x0, 0, WIN.z1)]
      g.globalAlpha = 0.55; poly(g, pts, '#DFF1FF', null); g.globalAlpha = 1; poly(g, pts, null, '#8C5A31', 3)
    }
    sash(WIN.x0, mid, k); sash(WIN.x1, mid, k)
    if (k > 0.5 && (st.feel === 'coldOut' || st.feel === 'cold')) { // ветер из окна
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.lineCap = 'round'
      for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1, [X, Y] = P(mid - 0.6 + i * 0.6, 0.6 + ph * 3, WIN.z0 + 1.6 - i * 0.4); g.globalAlpha = 1 - ph; g.beginPath(); g.moveTo(X - 10, Y); g.quadraticCurveTo(X, Y - 6, X + 10, Y); g.stroke() }
      g.globalAlpha = 1
    }
  }
  function drawFan(g, t) {
    const [X, Y] = P(FAN.x, FAN.y), r = cam.s * 0.8
    g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - r * 1.6); g.stroke()
    g.fillStyle = '#E8E4F4'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X, Y, r * 0.7, r * 0.3, 0, 0, 7); g.fill(); g.stroke()
    const cy = Y - r * 2.2
    g.fillStyle = '#F3FAFF'; g.beginPath(); g.arc(X, cy, r, 0, 7); g.fill(); g.stroke()
    g.save(); g.translate(X, cy); g.rotate(st.fanA); g.fillStyle = '#5AA7F0'
    for (let i = 0; i < 3; i++) { g.rotate((Math.PI * 2) / 3); g.beginPath(); g.ellipse(0, -r * 0.48, r * 0.25, r * 0.45, 0, 0, 7); g.fill(); g.stroke() }
    g.fillStyle = CORAL; g.beginPath(); g.arc(0, 0, r * 0.16, 0, 7); g.fill(); g.restore()
    if (st.fan) { g.strokeStyle = 'rgba(142,197,255,.9)'; g.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const ph = (t * 2 + i / 3) % 1; g.globalAlpha = 1 - ph; g.beginPath(); g.arc(X - r * (1.2 + ph * 3), cy + (i - 1) * 6, 6, -0.8, 0.8); g.stroke() } g.globalAlpha = 1 }
  }
  function drawLamp(g) {
    const [X, Y] = P(LAMP.x, LAMP.y), r = cam.s * 0.7
    if (st.lamp > 0.01) { const gl = g.createRadialGradient(X, Y - r * 3, 2, X, Y - r * 3, r * 6); gl.addColorStop(0, `rgba(255,233,160,${0.75 * st.lamp})`); gl.addColorStop(1, 'rgba(255,233,160,0)'); g.fillStyle = gl; g.beginPath(); g.arc(X, Y - r * 3, r * 6, 0, 7); g.fill() }
    g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - r * 2.6); g.stroke()
    g.fillStyle = '#C98B4A'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X, Y, r * 0.7, r * 0.3, 0, 0, 7); g.fill(); g.stroke()
    g.fillStyle = st.lamp > 0.5 ? '#FFF3B0' : '#F3E6C4'; g.beginPath(); g.moveTo(X - r, Y - r * 2.4); g.lineTo(X - r * 0.55, Y - r * 3.7); g.lineTo(X + r * 0.55, Y - r * 3.7); g.lineTo(X + r, Y - r * 2.4); g.closePath(); g.fill(); g.stroke()
  }
  function drawBombora(g, t) {
    const R = bomRect()
    let dx = 0, dy = 0, sx = 1, sy = 1
    const f = st.feel, k = 1 + st.strong
    if ((f === 'cold' || f === 'coldOut' || f === 'scared') && !st.item) dx = Math.sin(t * 46) * 1.4 * k
    if (st.shake > 0) dx += Math.sin(t * 70) * 5 * st.shake
    if (f === 'tired' && !st.item) { sy = 0.95; sx = 1.03 }
    if (st.jump > 0) { const p = 1 - st.jump; dy = -Math.sin(p * Math.PI) * R.h * 0.16; sy *= 1 + 0.05 * Math.sin(p * Math.PI) }
    else if (!o.reduced && st.night < 0.8) dy = Math.sin(t * 2.2) * 1.2
    // тень
    g.fillStyle = 'rgba(42,31,24,.18)'; g.beginPath(); g.ellipse(R.x + R.w / 2, R.y + R.h - 2, R.w * 0.32, R.w * 0.08, 0, 0, 7); g.fill()
    const im = B[st.mood] ?? B.happy
    if (im.complete && im.naturalWidth) {
      g.save(); g.translate(R.x + R.w / 2 + dx, R.y + R.h + dy); g.scale(sx, sy); g.drawImage(im, -R.w / 2, -R.h, R.w, R.h); g.restore()
    }
    // вещь у Бомборы
    if (st.item) {
      const ic = icon(st.item), e = Math.min(1, st.itemT)
      if (ic?.complete && ic.naturalWidth) {
        const s = (st.itemKind === 'wrap' ? R.w * 0.95 : R.w * 0.5) * (0.6 + 0.4 * e)
        const x = st.itemKind === 'wrap' ? R.x + R.w / 2 - s / 2 + dx : R.x + R.w * 0.78 - s / 2 + dx
        const y = st.itemKind === 'wrap' ? R.y + R.h * 0.5 + dy : R.y + R.h * 0.55 + dy
        g.drawImage(ic, x, y, s, s)
      }
    }
    // укрыт пледом (конец шага)
    if (st.cover > 0.01 && BLANKET?.complete) { const s = R.w * 1.05; g.globalAlpha = Math.min(1, st.cover * 1.4); g.drawImage(BLANKET, R.x + R.w / 2 - s / 2 + dx, R.y + R.h * (1.05 - 0.55 * st.cover), s, s * 0.9); g.globalAlpha = 1 }
  }
  function drawCat(g, t) {
    const R = catRect()
    const hop = st.catHop > 0 ? -Math.sin((1 - st.catHop) * Math.PI) * R.h * 0.2 : 0
    // к концу кот подходит к Бомборе с пледом
    const go = st.cover > 0 ? Math.min(1, st.cover * 1.6) : 0
    const BR = bomRect(), x = R.x + (BR.x + BR.w * 0.9 - R.x) * go
    const im = st.night > 0.8 ? CAT.sleep : CAT.happy
    g.fillStyle = 'rgba(42,31,24,.16)'; g.beginPath(); g.ellipse(x + R.w / 2, R.y + R.h - 2, R.w * 0.36, R.w * 0.1, 0, 0, 7); g.fill()
    if (im.complete && im.naturalWidth) g.drawImage(im, x, R.y + hop, R.w, R.h)
  }
  // частицы ощущений и наград
  function emit(dt) {
    const R = bomRect(), f = st.feel
    if (st.item || st.night > 0.8) return
    const rate = (f === 'cold' || f === 'coldOut' ? 9 : f === 'hot' || f === 'hotOut' ? 5 : f === 'sleepy' || f === 'hungry' || f === 'thirsty' || f === 'tired' || f === 'scared' ? 1.3 : 0) * (1 + st.strong)
    if (!rate || parts.length > 44) return
    if (rnd() > rate * dt) return
    const W = cam.W
    if (f === 'cold' || f === 'coldOut') {
      const fromWin = f === 'coldOut' && st.win > 0.5, wr = winRect()
      parts.push({ k: 'snow', x: fromWin ? wr.x + rnd() * wr.w : R.x - 20 + rnd() * (R.w + 40), y: fromWin ? wr.y + wr.h * 0.7 : R.y - 10, vx: fromWin ? -20 - rnd() * 30 : (rnd() - 0.5) * 14, vy: 22 + rnd() * 20, g: 0, life: 2.2 })
    } else if (f === 'hot' || f === 'hotOut') parts.push({ k: 'drop', x: R.x + R.w * (0.3 + rnd() * 0.4), y: R.y + R.h * 0.18, vx: (rnd() - 0.5) * 30, vy: -20, g: 160, life: 0.9 })
    else if (f === 'sleepy') parts.push({ k: 'z', x: R.x + R.w * 0.75, y: R.y + R.h * 0.1, vx: 12, vy: -18, g: 0, life: 1.8, s: 8 + rnd() * 6 })
    else if (f === 'hungry') parts.push({ k: 'rumble', x: R.x + R.w * 0.5, y: R.y + R.h * 0.68, vx: 0, vy: 0, g: 0, life: 0.6 })
    else if (f === 'thirsty') parts.push({ k: 'glass', x: R.x + R.w * 0.95, y: R.y + R.h * 0.15, vx: 4, vy: -8, g: 0, life: 1.6 })
    else if (f === 'tired') parts.push({ k: 'drop', x: R.x + R.w * 0.3, y: R.y + R.h * 0.18, vx: -10, vy: -10, g: 120, life: 0.8 })
    else if (f === 'scared') parts.push({ k: 'shiver', x: R.x + (rnd() > 0.5 ? -6 : R.w + 6), y: R.y + R.h * (0.3 + rnd() * 0.3), vx: 0, vy: 0, g: 0, life: 0.5 })
    void W
  }
  function drawParts(g, dt) {
    parts = parts.filter((q) => (q.life -= dt) > 0)
    for (const q of parts) {
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt
      g.globalAlpha = Math.min(1, q.life * 2)
      if (q.k === 'snow') { g.fillStyle = '#fff'; g.strokeStyle = '#8EC5FF'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, 2.8, 0, 7); g.fill(); g.stroke() }
      else if (q.k === 'drop') { g.fillStyle = '#8EC5FF'; g.strokeStyle = BLUE; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x, q.y - 5); g.quadraticCurveTo(q.x + 4, q.y + 1, q.x, q.y + 3); g.quadraticCurveTo(q.x - 4, q.y + 1, q.x, q.y - 5); g.fill(); g.stroke() }
      else if (q.k === 'z') { g.strokeStyle = BLUE; g.lineWidth = 2; const s = q.s; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + s, q.y); g.lineTo(q.x, q.y + s); g.lineTo(q.x + s, q.y + s); g.stroke() }
      else if (q.k === 'rumble') { g.strokeStyle = CORAL; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.arc(q.x, q.y, 18 + (0.6 - q.life) * 30, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.stroke() } }
      else if (q.k === 'glass') { g.fillStyle = 'rgba(232,244,255,.9)'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(q.x - 6, q.y - 8); g.lineTo(q.x + 6, q.y - 8); g.lineTo(q.x + 4, q.y + 8); g.lineTo(q.x - 4, q.y + 8); g.closePath(); g.fill(); g.stroke() }
      else if (q.k === 'shiver') { g.strokeStyle = '#5AA7F0'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x - 4, q.y); g.lineTo(q.x + 4, q.y); g.stroke() }
      else if (q.k === 'note') { g.fillStyle = q.c; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.ellipse(q.x, q.y, 4.5, 3.4, -0.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(q.x + 4, q.y - 1); g.lineTo(q.x + 4, q.y - 14); g.lineTo(q.x + 10, q.y - 11); g.stroke() }
      else { g.fillStyle = q.c; g.beginPath(); g.moveTo(q.x, q.y - 4); g.lineTo(q.x + 1.4, q.y - 1.4); g.lineTo(q.x + 4, q.y); g.lineTo(q.x + 1.4, q.y + 1.4); g.lineTo(q.x, q.y + 4); g.lineTo(q.x - 1.4, q.y + 1.4); g.lineTo(q.x - 4, q.y); g.lineTo(q.x - 1.4, q.y - 1.4); g.closePath(); g.fill() }
    }
    g.globalAlpha = 1
  }
  const ease = (v, to, sp, dt) => (v === to ? v : v < to ? Math.min(to, v + dt * sp) : Math.max(to, v - dt * sp))

  scene = createScene(host, {
    reduced: o.reduced,
    layout(size) { cam = isoCamera(size.W, size.H, { w: RW, d: RD, up: UP, sin: 0.5, pad: 4 }) },
    paint,
    frame(g, dt, t, { W, H }) {
      if (!cam) return false
      let moving = !o.reduced && st.night < 0.8 // Бомбора дышит
      st.win = ease(st.win, st.winTo, 3, dt); st.lamp = ease(st.lamp, st.lampTo, 3, dt); st.night = ease(st.night, st.nightTo, 0.9, dt); st.cover = ease(st.cover, st.coverTo, 0.8, dt)
      if (st.win !== st.winTo || st.lamp !== st.lampTo || st.night !== st.nightTo || st.cover !== st.coverTo) moving = true
      if (st.fan) { st.fanA += dt * 14; moving = true }
      if (st.jump > 0) { st.jump = Math.max(0, st.jump - dt * 2.2); moving = true }
      if (st.shake > 0) { st.shake = Math.max(0, st.shake - dt * 2.5); moving = true }
      if (st.catHop > 0) { st.catHop = Math.max(0, st.catHop - dt * 2.5); moving = true }
      if (st.itemT < 1 && st.item) { st.itemT = Math.min(1, st.itemT + dt * 3); moving = true }
      if (st.feel && !st.item) moving = true
      emit(dt)
      drawWindow(g, t)
      drawLamp(g)
      // глубина: кот впереди Бомборы, вентилятор справа сзади
      drawFan(g, t)
      drawBombora(g, t)
      drawCat(g, t)
      if (parts.length) { moving = true; drawParts(g, dt) }
      if (st.night > 0.01) { g.fillStyle = `rgba(20,24,60,${0.42 * st.night})`; g.fillRect(0, 0, W, H); if (st.lamp > 0.3) drawLamp(g) }
      return moving
    },
  })

  const sparks = (n = 14, colors = [SUN, CORAL, '#FFB27A', '#FFF3B0']) => {
    const R = bomRect(), m = Math.min(n, 60 - parts.length)
    for (let j = 0; j < m; j++) parts.push({ k: 'spark', c: colors[j % colors.length], x: R.x + R.w / 2, y: R.y + R.h * 0.4, vx: (rnd() - 0.5) * 200, vy: -40 - rnd() * 120, g: 240, life: 0.8 + rnd() * 0.3 })
  }
  return {
    rects: () => ({ bombora: cam ? bomRect() : { x: 0, y: 0, w: 0, h: 0 }, window: cam ? winRect() : { x: 0, y: 0, w: 0, h: 0 }, cat: cam ? catRect() : { x: 0, y: 0, w: 0, h: 0 }, fan: cam ? fanRect() : { x: 0, y: 0, w: 0, h: 0 }, lamp: cam ? lampRect() : { x: 0, y: 0, w: 0, h: 0 } }),
    feel(f, strong = false) {
      st.feel = f; st.strong = strong ? 1 : 0; st.item = null; st.itemT = 0
      if (!f) { scene.touch(); return }
      st.mood = f === 'hungry' ? 'hungry' : f === 'sleepy' ? 'sleep' : 'think'
      if (f === 'coldOut') { st.winTo = 1 }
      if (f === 'hotOut' || f === 'hot') { st.winTo = 0; st.fan = false }
      if (f === 'cold') { st.winTo = 0 }
      if (f === 'scared') st.lampTo = 0
      scene.touch()
    },
    mood(m) { st.mood = m; scene.touch() },
    give(ic, kind = 'hand') { st.item = ic ?? '__'; st.itemKind = kind; st.itemT = 0; st.mood = 'cheer'; st.jump = 1; sparks(); scene.touch() },
    window(open) { st.winTo = open ? 1 : 0; scene.touch() },
    fan(on) { st.fan = on; scene.touch() },
    lamp(on) { st.lampTo = on ? 1 : 0; scene.touch() },
    dim(on) { st.nightTo = on ? 0.62 : 0; scene.touch() },
    catHop() { st.catHop = 1; scene.touch() },
    song() { const R = bomRect(); for (let j = 0; j < 8 && parts.length < 60; j++) parts.push({ k: 'note', c: [SUN, CORAL, '#5AA7F0', '#7CC36A'][j % 4], x: R.x + R.w * (0.5 + (rnd() - 0.5) * 0.6), y: R.y + R.h * 0.2, vx: (rnd() - 0.5) * 50, vy: -40 - rnd() * 40, g: 0, life: 1.6 + j * 0.08 }); st.jump = 1; scene.touch() },
    shake() { st.shake = 1; st.strong = 1; scene.touch() },
    async sleepEnd() {
      st.feel = null; st.item = null; st.fan = false; st.winTo = 0; st.nightTo = 1; st.lampTo = 1; scene.touch()
      await wait(700); st.mood = 'sleep'; st.coverTo = 1; scene.touch()
      await wait(1300)
      parts.push({ k: 'z', x: bomRect().x + bomRect().w * 0.7, y: bomRect().y, vx: 10, vy: -16, g: 0, life: 1.8, s: 10 }); scene.touch()
      await wait(500)
    },
    destroy: () => scene.destroy(),
  }
}
