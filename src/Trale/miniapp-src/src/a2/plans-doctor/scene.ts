// Фирменная сцена модуля «Врач и срочное»: объёмная мягкая кукла Бомборы на кушетке, которую поворачивают пальцем.
// Объём здесь по делу: спина сзади — чтобы найти ზურგი, куклу надо повернуть.
// Один холст. Комната (стена, окно, кушетка, тумбочка, открытки) рисуется один раз в слой при layout();
// кадр — слой + кукла + то, что живёт (грелка, плед, чай, кот, искры). Кадры идут, только пока что-то движется.
// Кукла — не шесть спрайтов, а одна фигура с углом поворота: лицо, шарф, хвост и лапы считаются от угла,
// между «лицом» и «спиной» поворот непрерывный (пропорции — из myday/puppets.ts: плечи шириной с шарф).
// Тема мягкая: никаких уколов и боли на картинке — грустные брови, тёплая грелка, плед, чай, кот.

const INK = '#2A1F18', FUR = '#E6AE78', FUR_DARK = '#C98B4A', FUR_LIGHT = '#F1C898', CREAM = '#FDF6EA', CORAL = '#E01A3C', CORAL_DEEP = '#A61026'
const TAU = Math.PI * 2
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }

export type Mood = 'sick' | 'ok' | 'happy'
export type Side = 'front' | 'back'
export interface CareSceneOpts {
  /** Открытки «выздоравливай» на стене: по одной за пройденный урок. */
  cards?: number
  /** Комната врача или набережная (финал модуля). */
  backdrop?: 'room' | 'quay'
  scarf?: boolean
  /** Готовые картинки (SVG-строки): грелка, градусник, чай, кот. */
  sprites?: Partial<Record<'heater' | 'thermo' | 'tea' | 'cat', string>>
  onPick?: (part: string) => void
  onTurn?: (side: Side) => void
}
export interface CareScene {
  el: HTMLElement
  /** Невидимые кнопки на местах попаданий: часть тела → кнопка. */
  zone(part: string): HTMLButtonElement | null
  turnBtn: HTMLButtonElement
  setActive(parts: string[]): void
  /** Повернуть куклу: без параметра — на другую сторону. */
  turn(side?: Side): void
  side(): Side
  visible(part: string): boolean
  /** Ближайшее место попадания к точке экрана (для перетаскивания). */
  zoneAt(clientX: number, clientY: number): string | null
  mood(m: Mood): void
  /** Тёплое пятнышко «здесь болит» (null — убрать). */
  pulse(part: string | null): void
  apply(part: string, tool: 'heater' | 'thermo'): void
  clearPads(): void
  /** Не туда: Бомбора мотает головой и показывает лапой, где болит. */
  wrong(part: string): void
  /** Серия: кот приносит плед, на тумбочке появляется чай. */
  comfort(): void
  /** Конец шага: Бомбора выздоровел — румянец, встаёт и тянется. */
  finale(): void
  pose(): { yaw: number; side: Side; mood: Mood; pads: string[]; comfort: boolean; done: boolean }
  /** Крутить куклу без остановки (для замера кадров). */
  spin(on: boolean): void
  destroy(): void
}

interface Pt { x: number; y: number; vis: boolean }

// Места попаданий в координатах куклы (200×300) от угла поворота. s = sin, c = cos угла (0 — лицом).
function zonesAt(yaw: number): Record<string, Pt> {
  const s = Math.sin(yaw), c = Math.cos(yaw), front = c > 0.3, back = c < -0.3
  return {
    tavi: { x: 100, y: 58, vis: true },
    quri: { x: 100 + 52 * Math.sin(1.15 + yaw), y: 38, vis: true },
    tvali: { x: 100 + 50 * s - 22 * c, y: 100, vis: front },
    kbili: { x: 100 + 50 * s + 6 * c, y: 130, vis: front },
    qeli: { x: 100 + 40 * s, y: 166, vis: front },
    mutseli: { x: 100 + 30 * s, y: 210, vis: front },
    zurgi: { x: 100 - 30 * s, y: 198, vis: back },
    kheli: { x: 100 + 50 * c, y: 218, vis: true },
    pekhi: { x: 100 - 28 * c, y: 284, vis: true },
  }
}

const svgImage = (svg: string | undefined, w: number, h: number): HTMLImageElement | null => {
  if (!svg || typeof Image === 'undefined') return null
  // через разбор HTML: у кукол набора бывают повторы атрибутов, строгий XML картинки их не прощает
  let src = svg.replace(/^<svg/, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"`)
  try {
    const box = document.createElement('div'); box.innerHTML = svg
    const el = box.firstElementChild
    if (el) { el.setAttribute('width', String(w)); el.setAttribute('height', String(h)); src = new XMLSerializer().serializeToString(el) }
  } catch { /* останется строка как есть */ }
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src)
  return im
}

/* ───────── кукла ───────── */
interface DollState { yaw: number; mood: Mood; scarf: boolean; shake: number; breathe: number; hop: number; arms: number; point: { x: number; y: number } | null; blush: number }

function ear(ctx: CanvasRenderingContext2D, x: number, d: number, inner: boolean) {
  ctx.beginPath(); ctx.moveTo(x - 19 * d, 56); ctx.quadraticCurveTo(x - 25 * d, 20, x + 11 * d, 36); ctx.lineTo(x + 19 * d, 66); ctx.closePath()
  ctx.fillStyle = FUR_DARK; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke()
  if (!inner) return
  ctx.beginPath(); ctx.moveTo(x - 9 * d, 52); ctx.quadraticCurveTo(x - 13 * d, 32, x + 7 * d, 42); ctx.lineTo(x + 11 * d, 62); ctx.closePath()
  ctx.fillStyle = CREAM; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke()
}
function limb(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.lineCap = 'round'
  ctx.strokeStyle = INK; ctx.lineWidth = 25; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x2, y2 + 2, 14, 0, TAU); ctx.fill()
  ctx.strokeStyle = FUR; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
  ctx.fillStyle = FUR; ctx.beginPath(); ctx.arc(x2, y2 + 2, 10.5, 0, TAU); ctx.fill()
  ctx.strokeStyle = INK
}
function leg(ctx: CanvasRenderingContext2D, x: number, front: boolean) {
  ctx.beginPath(); ctx.moveTo(x - 12, 214); ctx.lineTo(x - 13, 276); ctx.quadraticCurveTo(x - 17, 278, x - 17, 285)
  ctx.quadraticCurveTo(x - 17, 292, x - 9, 292); ctx.lineTo(x + 9, 292); ctx.quadraticCurveTo(x + 17, 292, x + 17, 285)
  ctx.quadraticCurveTo(x + 17, 278, x + 13, 276); ctx.lineTo(x + 12, 214); ctx.closePath()
  ctx.fillStyle = FUR; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke()
  if (front) { ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 5, 292); ctx.lineTo(x - 5, 286); ctx.moveTo(x + 5, 292); ctx.lineTo(x + 5, 286); ctx.stroke() }
}
function torso(ctx: CanvasRenderingContext2D, w: number) {
  const X = (x: number) => 100 + (x - 100) * w
  ctx.beginPath(); ctx.moveTo(X(46), 152); ctx.quadraticCurveTo(X(48), 176, X(60), 196); ctx.quadraticCurveTo(X(66), 214, X(68), 228)
  ctx.quadraticCurveTo(X(76), 240, 100, 240); ctx.quadraticCurveTo(X(124), 240, X(132), 228); ctx.quadraticCurveTo(X(134), 214, X(140), 196)
  ctx.quadraticCurveTo(X(152), 176, X(154), 152); ctx.closePath()
}

function drawDoll(ctx: CanvasRenderingContext2D, d: DollState) {
  const yaw = d.yaw, s = Math.sin(yaw), c = Math.cos(yaw), front = c > 0
  const w = 0.76 + 0.24 * Math.abs(c) // сбоку кукла уже
  ctx.save()
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK
  // тень под ногами
  ctx.fillStyle = 'rgba(42,31,24,.12)'; ctx.beginPath(); ctx.ellipse(100, 294, 46, 5, 0, 0, TAU); ctx.fill()
  ctx.translate(0, -d.hop)
  ctx.translate(100, 240); ctx.scale(1 - d.breathe * 0.02, 1 + d.breathe * 0.035); ctx.translate(-100, -240)

  const tail = () => {
    const bx = 100 + 30 * Math.sin(Math.PI + yaw), tx = 100 + 54 * Math.sin(Math.PI - 0.9 + yaw)
    const path = () => { ctx.beginPath(); ctx.moveTo(bx, 226); ctx.quadraticCurveTo(tx, 230, tx + (tx - bx) * 0.08, 204) }
    ctx.strokeStyle = INK; ctx.lineWidth = 9; path(); ctx.stroke()
    ctx.strokeStyle = FUR; ctx.lineWidth = 3; path(); ctx.stroke(); ctx.strokeStyle = INK
  }
  // лапа: плечо на боку; дальняя рисуется раньше туловища, ближняя — поверх
  const arm = (e: 1 | -1) => {
    const sx = 100 + e * 44 * c * w, sy = 166
    let ex = sx + e * 5 * Math.sign(c || 1), ey = 216
    if (d.arms > 0) { ex = sx + e * (5 + 16 * d.arms) * Math.sign(c || 1); ey = 216 - 104 * d.arms }
    if (d.point && e === (d.point.x >= 100 ? 1 : -1) * (c >= 0 ? 1 : -1)) {
      const dx = d.point.x - sx, dy = d.point.y - sy, l = Math.hypot(dx, dy) || 1, k = Math.min(52, l) / l
      ex = sx + dx * k; ey = sy + dy * k
    }
    limb(ctx, sx, sy, ex, ey)
  }
  const armZ = (e: 1 | -1) => -e * s // глубина плеча: > 0 — ближе к зрителю

  if (front) tail()
  for (const e of [1, -1] as const) if (armZ(e) < -0.02) arm(e)
  // туловище: обводка под ногами, мех поверх их верхушек — ноги растут из тела
  torso(ctx, w); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 7; ctx.stroke()
  leg(ctx, 100 - 28 * c * w, front); leg(ctx, 100 + 28 * c * w, front)
  torso(ctx, w); ctx.fillStyle = FUR; ctx.fill()
  ctx.save(); torso(ctx, w); ctx.clip()
  if (c > 0.05) { // светлое пузо — только спереди
    ctx.fillStyle = FUR_LIGHT; ctx.beginPath(); ctx.ellipse(100 + 30 * s, 204, 26 * c, 28, 0, 0, TAU); ctx.fill()
  } else if (c < -0.05) { // спина: линия вдоль и лопатки
    const bx = 100 - 30 * s, k = -c
    ctx.strokeStyle = FUR_DARK; ctx.globalAlpha = 0.75; ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(bx, 178); ctx.lineTo(bx, 226); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(bx - 22 * k, 186); ctx.quadraticCurveTo(bx - 14 * k, 194, bx - 20 * k, 204)
    ctx.moveTo(bx + 22 * k, 186); ctx.quadraticCurveTo(bx + 14 * k, 194, bx + 20 * k, 204); ctx.stroke()
    ctx.globalAlpha = 1; ctx.strokeStyle = INK
  }
  ctx.restore()
  if (!front) tail()
  for (const e of [1, -1] as const) if (!(armZ(e) < -0.02)) arm(e)

  // голова: качается при «не туда»
  ctx.save()
  ctx.translate(100, 150); ctx.rotate(d.shake * 0.12); ctx.translate(-100 + d.shake * 5, -150)
  const earX = (e: number) => 100 + 54 * Math.sin(e * 1.15 + yaw)
  for (const e of [1, -1]) { const x = earX(e); ear(ctx, x, x >= 100 ? -1 : 1, c > 0.25) }
  const rx = 60 + 6 * Math.abs(c)
  ctx.beginPath(); ctx.ellipse(100, 108, rx, 60, 0, 0, TAU); ctx.fillStyle = FUR; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke()
  ctx.save(); ctx.beginPath(); ctx.ellipse(100, 108, rx - 1.5, 58.5, 0, 0, TAU); ctx.clip()
  if (c > 0.05) {
    // лицо — «наклейка» на шаре: уезжает к краю и сжимается
    ctx.translate(100 + 50 * s, 0); ctx.scale(c, 1); ctx.translate(-100, 0)
    ctx.beginPath(); ctx.moveTo(50, 118); ctx.quadraticCurveTo(42, 142, 58, 152); ctx.quadraticCurveTo(72, 160, 86, 154); ctx.quadraticCurveTo(94, 148, 100, 148)
    ctx.quadraticCurveTo(106, 148, 114, 154); ctx.quadraticCurveTo(128, 160, 142, 152); ctx.quadraticCurveTo(158, 142, 150, 118); ctx.quadraticCurveTo(138, 108, 122, 114)
    ctx.quadraticCurveTo(110, 120, 100, 120); ctx.quadraticCurveTo(90, 120, 78, 114); ctx.quadraticCurveTo(62, 108, 50, 118); ctx.closePath()
    ctx.fillStyle = CREAM; ctx.fill(); ctx.lineWidth = 3; ctx.stroke()
    ctx.lineWidth = 3
    const m = d.mood
    // брови: грустные — «домиком», обычные — ровные
    ctx.beginPath()
    if (m === 'sick') { ctx.moveTo(69, 89); ctx.lineTo(82, 83); ctx.moveTo(118, 83); ctx.lineTo(131, 89) } else { ctx.moveTo(70, 86); ctx.lineTo(82, 84); ctx.moveTo(118, 84); ctx.lineTo(130, 86) }
    ctx.stroke()
    ctx.fillStyle = INK
    if (m === 'happy') { ctx.beginPath(); ctx.moveTo(72, 101); ctx.quadraticCurveTo(80, 94, 88, 101); ctx.moveTo(112, 101); ctx.quadraticCurveTo(120, 94, 128, 101); ctx.stroke() }
    else {
      const r = m === 'sick' ? 4.6 : 5.5
      ctx.beginPath(); ctx.arc(80, 101, r, 0, TAU); ctx.arc(122, 101, r, 0, TAU); ctx.fill()
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(82, 99, 1.8, 0, TAU); ctx.arc(124, 99, 1.8, 0, TAU); ctx.fill()
      if (m === 'sick') { ctx.strokeStyle = FUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(72, 95); ctx.lineTo(88, 96); ctx.moveTo(114, 96); ctx.lineTo(130, 95); ctx.stroke(); ctx.strokeStyle = INK }
    }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(100, 116, 6, 4.5, 0, 0, TAU); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(98, 114.5, 1.3, 1, 0, 0, TAU); ctx.fill()
    ctx.lineWidth = 2.8; ctx.beginPath()
    if (m === 'sick') { ctx.moveTo(92, 127); ctx.quadraticCurveTo(101, 121, 110, 127); ctx.stroke() }
    else if (m === 'happy') { ctx.moveTo(88, 122); ctx.quadraticCurveTo(101, 138, 114, 122); ctx.quadraticCurveTo(101, 128, 88, 122); ctx.closePath(); ctx.fillStyle = CORAL_DEEP; ctx.fill(); ctx.stroke() }
    else { ctx.moveTo(90, 120); ctx.quadraticCurveTo(101, 128, 112, 120); ctx.stroke() }
    // румянец: у выздоровевшего — яркий
    const b = d.blush
    ctx.fillStyle = CORAL; ctx.globalAlpha = 0.12 + 0.4 * b
    ctx.beginPath(); ctx.arc(56, 132, 5 + 2.5 * b, 0, TAU); ctx.arc(144, 132, 5 + 2.5 * b, 0, TAU); ctx.fill(); ctx.globalAlpha = 1
  } else if (c < -0.05) {
    // затылок: вихор
    ctx.translate(100 - 50 * s, 0); ctx.scale(-c, 1); ctx.translate(-100, 0)
    ctx.strokeStyle = FUR_DARK; ctx.lineWidth = 3.5; ctx.beginPath()
    ctx.moveTo(88, 84); ctx.quadraticCurveTo(96, 74, 100, 88); ctx.moveTo(100, 82); ctx.quadraticCurveTo(108, 72, 112, 88); ctx.moveTo(94, 98); ctx.quadraticCurveTo(101, 92, 108, 98); ctx.stroke()
  }
  ctx.restore()
  ctx.strokeStyle = INK
  if (d.scarf) {
    const X = (x: number) => 100 + (x - 100) * w
    ctx.beginPath(); ctx.moveTo(X(46), 146); ctx.quadraticCurveTo(100, 184, X(154), 146); ctx.lineTo(X(156), 162); ctx.quadraticCurveTo(100, 202, X(44), 162); ctx.closePath()
    ctx.fillStyle = CORAL; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke()
    const kz = Math.cos(yaw - 0.3)
    if (kz > 0.1) { // узелок и хвостики шарфа — на груди
      ctx.save(); ctx.translate(100 + 56 * Math.sin(yaw - 0.3) + 17 * kz, 0); ctx.scale(Math.max(kz, 0.3), 1); ctx.translate(-83, 0)
      ctx.lineWidth = 3; ctx.fillStyle = CORAL
      ctx.beginPath(); ctx.moveTo(78, 174); ctx.quadraticCurveTo(66, 192, 68, 214); ctx.lineTo(83, 211); ctx.quadraticCurveTo(82, 193, 88, 178); ctx.closePath(); ctx.fill(); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(86, 176); ctx.quadraticCurveTo(84, 196, 94, 212); ctx.lineTo(106, 205); ctx.quadraticCurveTo(98, 193, 100, 177); ctx.closePath(); ctx.fill(); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(74, 168); ctx.quadraticCurveTo(84, 162, 92, 170); ctx.quadraticCurveTo(90, 180, 82, 180); ctx.quadraticCurveTo(74, 180, 74, 168); ctx.closePath(); ctx.fill(); ctx.stroke()
      ctx.restore()
    }
  }
  ctx.restore()
  ctx.restore()
}

/* ───────── комната и набережная: рисуются один раз в слой ───────── */
const CARD_COLORS = ['#F7D4DB', '#C9DBF0', '#D8ECD3', '#F9EAC1', '#FBE3EC', '#DCEBFA']
function paintCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, i: number) {
  const h = w * 0.74
  ctx.save(); ctx.translate(x, y); ctx.rotate(((i * 37) % 11 - 5) * 0.02)
  ctx.fillStyle = 'rgba(42,31,24,.14)'; ctx.fillRect(-w / 2 + 1.5, -h / 2 + 2.5, w, h)
  ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h)
  ctx.fillStyle = CARD_COLORS[i % CARD_COLORS.length]; ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4)
  // рисунок открытки: солнце, цветок, звезда, лодочка, шарф — по кругу
  const k = i % 5, r = w * 0.17
  if (k === 0) { ctx.fillStyle = '#F5B820'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill() }
  else if (k === 1) { ctx.fillStyle = '#E9A9C0'; for (let a = 0; a < 5; a++) { ctx.beginPath(); ctx.arc(Math.cos(a * 1.257) * r, Math.sin(a * 1.257) * r, r * 0.6, 0, TAU); ctx.fill() } ctx.fillStyle = '#F5B820'; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, TAU); ctx.fill() }
  else if (k === 2) { ctx.fillStyle = '#F28A1E'; ctx.beginPath(); for (let a = 0; a < 10; a++) { const rr = a % 2 ? r * 0.5 : r * 1.2, t = a * 0.628 - 1.57; ctx.lineTo(Math.cos(t) * rr, Math.sin(t) * rr) } ctx.closePath(); ctx.fill() }
  else if (k === 3) { ctx.fillStyle = '#1B5FB0'; ctx.beginPath(); ctx.moveTo(-r * 1.3, r * 0.2); ctx.lineTo(r * 1.3, r * 0.2); ctx.lineTo(r * 0.8, r); ctx.lineTo(-r * 0.8, r); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -r * 1.2); ctx.lineTo(r, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill() }
  else { ctx.strokeStyle = CORAL; ctx.lineWidth = r * 0.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 0.3); ctx.quadraticCurveTo(0, r, r * 1.2, -r * 0.3); ctx.stroke() }
  ctx.fillStyle = CORAL; ctx.beginPath(); ctx.arc(0, -h / 2 + 1, 2.2, 0, TAU); ctx.fill() // кнопка
  ctx.restore()
}
const rr = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { ctx.beginPath(); (ctx as any).roundRect ? (ctx as any).roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h) }

interface Lay { W: number; H: number; k: number; ox: number; oy: number; floor: number; stand: { x: number; y: number; w: number } }
function layout(W: number, H: number): Lay {
  // кукла 200×300 занимает почти всю высоту; ноги стоят чуть выше низа
  const k = Math.min((H * 0.9) / 300, (W * 0.78) / 200)
  const ox = W / 2 - 100 * k, oy = H * 0.965 - 296 * k
  const floor = oy + 262 * k
  return { W, H, k, ox, oy, floor, stand: { x: Math.max(30 * k, W / 2 - 150 * k), y: oy + 232 * k, w: 46 * k } }
}
function paintRoom(ctx: CanvasRenderingContext2D, L: Lay, cards: number) {
  const { W, H, k, ox, oy, floor } = L
  const wall = ctx.createLinearGradient(0, 0, 0, floor); wall.addColorStop(0, '#FBEFD6'); wall.addColorStop(1, '#F3DDB4')
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, floor)
  const fl = ctx.createLinearGradient(0, floor, 0, H); fl.addColorStop(0, '#D9B27C'); fl.addColorStop(1, '#C0935A')
  ctx.fillStyle = fl; ctx.fillRect(0, floor, W, H - floor)
  ctx.fillStyle = '#B98A52'; ctx.fillRect(0, floor, W, 3 * k)
  ctx.fillStyle = '#EAD2A2'; ctx.fillRect(0, floor - 9 * k, W, 9 * k) // плинтус
  // окно справа: небо и солнце
  const wx = W - 74 * k, wy = 16 * k, ww = 58 * k, wh = 70 * k
  ctx.fillStyle = INK; rr(ctx, wx - 3 * k, wy - 3 * k, ww + 6 * k, wh + 6 * k, 8 * k); ctx.fill()
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, '#BFE4FB'); sky.addColorStop(1, '#E6F4FD')
  ctx.fillStyle = sky; rr(ctx, wx, wy, ww, wh, 5 * k); ctx.fill()
  ctx.fillStyle = '#F5B820'; ctx.beginPath(); ctx.arc(wx + ww * 0.68, wy + wh * 0.3, 9 * k, 0, TAU); ctx.fill()
  ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(wx + ww * 0.34, wy + wh * 0.62, 14 * k, 6 * k, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1
  ctx.fillStyle = INK; ctx.fillRect(wx + ww / 2 - 1.5 * k, wy, 3 * k, wh); ctx.fillRect(wx, wy + wh / 2 - 1.5 * k, ww, 3 * k)
  // открытки «выздоравливай»: копятся слева от окна, по одной за урок
  const cw = 26 * k, cols = Math.max(2, Math.floor((ox - 4 * k) / (cw + 6 * k)))
  for (let i = 0; i < cards; i++) {
    const col = i % cols, row = Math.floor(i / cols)
    paintCard(ctx, 8 * k + cw / 2 + col * (cw + 6 * k), 16 * k + cw * 0.37 + row * (cw * 0.74 + 8 * k), cw, i)
  }
  // кушетка: сиденье (верх светлее — объём), передняя стенка, ножки
  const cx = W / 2, sw = Math.min(W * 0.92, 330 * k), top = oy + 224 * k
  ctx.fillStyle = 'rgba(42,31,24,.14)'; ctx.beginPath(); ctx.ellipse(cx, oy + 296 * k, sw * 0.5, 7 * k, 0, 0, TAU); ctx.fill()
  ctx.fillStyle = '#6E5A44'; ctx.fillRect(cx - sw / 2 + 12 * k, oy + 268 * k, 9 * k, 28 * k); ctx.fillRect(cx + sw / 2 - 21 * k, oy + 268 * k, 9 * k, 28 * k)
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5 * k; ctx.lineJoin = 'round'
  const fr = ctx.createLinearGradient(0, top + 14 * k, 0, top + 50 * k); fr.addColorStop(0, '#4FA7A0'); fr.addColorStop(1, '#2F7F7A')
  ctx.fillStyle = fr; rr(ctx, cx - sw / 2, top + 12 * k, sw, 36 * k, 9 * k); ctx.fill(); ctx.stroke()
  const tp = ctx.createLinearGradient(0, top, 0, top + 20 * k); tp.addColorStop(0, '#A6DDD6'); tp.addColorStop(1, '#6FC0B8')
  ctx.fillStyle = tp; ctx.beginPath(); ctx.moveTo(cx - sw / 2 + 12 * k, top); ctx.lineTo(cx + sw / 2 - 12 * k, top); ctx.lineTo(cx + sw / 2, top + 20 * k); ctx.lineTo(cx - sw / 2, top + 20 * k); ctx.closePath(); ctx.fill(); ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(cx - sw / 2 + 22 * k, top + 5 * k); ctx.lineTo(cx - sw * 0.12, top + 5 * k); ctx.stroke()
  // тумбочка слева (на ней появится чай)
  const s = L.stand
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5 * k
  const st = ctx.createLinearGradient(0, s.y, 0, s.y + 60 * k); st.addColorStop(0, '#F6E7C6'); st.addColorStop(1, '#D9BE8A')
  ctx.fillStyle = st; rr(ctx, s.x - s.w / 2, s.y, s.w, 64 * k, 5 * k); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#FFF6DF'; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.w / 2 + 3 * k, 6 * k, 0, 0, TAU); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#A8780A'; ctx.beginPath(); ctx.arc(s.x, s.y + 30 * k, 3 * k, 0, TAU); ctx.fill()
}
function paintQuay(ctx: CanvasRenderingContext2D, L: Lay) {
  const { W, H, k, oy, floor } = L
  const sky = ctx.createLinearGradient(0, 0, 0, floor); sky.addColorStop(0, '#8CC8F2'); sky.addColorStop(0.6, '#FFD9A8'); sky.addColorStop(1, '#FFC08A')
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, floor)
  ctx.fillStyle = '#FFE9A0'; ctx.beginPath(); ctx.arc(W * 0.78, floor - 62 * k, 20 * k, 0, TAU); ctx.fill()
  const sea = ctx.createLinearGradient(0, floor - 52 * k, 0, floor); sea.addColorStop(0, '#3F8FD0'); sea.addColorStop(1, '#1B5FB0')
  ctx.fillStyle = sea; ctx.fillRect(0, floor - 52 * k, W, 52 * k)
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2 * k; ctx.lineCap = 'round'
  for (let i = 0; i < 6; i++) { const x = (i * 71 + 20) % 100 / 100 * W, y = floor - (44 - i * 7) * k; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18 * k, y); ctx.stroke() }
  ctx.fillStyle = 'rgba(255,233,160,.5)'; ctx.fillRect(W * 0.78 - 14 * k, floor - 52 * k, 28 * k, 52 * k)
  const fl = ctx.createLinearGradient(0, floor, 0, H); fl.addColorStop(0, '#EAD9BC'); fl.addColorStop(1, '#CDB58C')
  ctx.fillStyle = fl; ctx.fillRect(0, floor, W, H - floor)
  // перила набережной
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.moveTo(0, floor - 26 * k); ctx.lineTo(W, floor - 26 * k); ctx.stroke()
  ctx.lineWidth = 3 * k; for (let x = 10 * k; x < W; x += 34 * k) { ctx.beginPath(); ctx.moveTo(x, floor - 26 * k); ctx.lineTo(x, floor + 2 * k); ctx.stroke() }
  // пальма слева
  const px = 34 * k, py = floor
  ctx.strokeStyle = '#8A5A2A'; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 10 * k, oy + 120 * k, px + 4 * k, oy + 40 * k); ctx.stroke()
  ctx.strokeStyle = '#3E8E41'; ctx.lineWidth = 8 * k
  for (const [dx, dy] of [[-40, 6], [-28, -22], [0, -34], [30, -22], [42, 8]]) { ctx.beginPath(); ctx.moveTo(px + 4 * k, oy + 40 * k); ctx.quadraticCurveTo(px + dx * 0.6 * k, oy + (40 + dy - 14) * k, px + dx * k, oy + (40 + dy + 10) * k); ctx.stroke() }
  ctx.fillStyle = 'rgba(42,31,24,.14)'; ctx.beginPath(); ctx.ellipse(W / 2, oy + 296 * k, 70 * k, 7 * k, 0, 0, TAU); ctx.fill()
}

/* ───────── сцена ───────── */
export function makeCareScene(host: HTMLElement, o: CareSceneOpts = {}): CareScene {
  const still = reduced()
  const el = document.createElement('div'); el.className = 'pd-care'
  const canvas = document.createElement('canvas'); el.append(canvas)
  const ctx = canvas.getContext('2d')
  const turnBtn = document.createElement('button'); turnBtn.className = 'pd-turn'; turnBtn.setAttribute('aria-label', 'Повернуть Бомбору')
  turnBtn.innerHTML = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 14a10 6 0 0 1 20 0" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M22 9l5 5-6 3" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 19a10 6 0 0 1-20 0" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".45"/></svg>'
  el.append(turnBtn)
  const zones: Record<string, HTMLButtonElement> = {}
  const NAMES = Object.keys(zonesAt(0))
  for (const p of NAMES) { const b = document.createElement('button'); b.className = 'pd-zone'; b.dataset.zone = p; b.tabIndex = -1; b.setAttribute('aria-label', p); zones[p] = b; el.append(b) }
  host.append(el)

  const sprites = {
    heater: svgImage(o.sprites?.heater, 96, 96), thermo: svgImage(o.sprites?.thermo, 96, 96),
    tea: svgImage(o.sprites?.tea, 96, 96), cat: svgImage(o.sprites?.cat, 160, 200),
  }
  let L = layout(300, 300), layer: HTMLCanvasElement | null = null, dpr = 1
  let active = new Set<string>(NAMES)
  const doll: DollState = { yaw: 0, mood: 'sick', scarf: o.scarf !== false, shake: 0, breathe: 0, hop: 0, arms: 0, point: null, blush: 0 }
  let target = 0, spinning = false, dead = false, raf = 0, dirty = true
  let pads: { part: string; tool: 'heater' | 'thermo'; t0: number }[] = []
  let pulsePart: string | null = null, hint: { part: string; until: number } | null = null
  let comfortT = 0, comfortOn = false, finaleT = 0, finaleOn = false
  let shakeUntil = 0, breatheAt = 0
  const sparks: { x: number; y: number; vx: number; vy: number; life: number; c: string }[] = []
  const SPARK = ['#F5B820', '#E01A3C', '#1B5FB0', '#3E8E41', '#FFFFFF']
  const stats = { times: [] as number[], get frames() { return this.times.length }, get avg() { return this.times.reduce((a, b) => a + b, 0) / Math.max(1, this.times.length) },
    get p95() { const t = [...this.times].sort((a, b) => a - b); return t[Math.floor(t.length * 0.95)] ?? 0 }, reset() { this.times.length = 0 } }
  try { (window as any).__sceneStats = stats } catch { /* нет окна */ }

  const toScreen = (p: { x: number; y: number }) => ({ x: L.ox + p.x * L.k, y: L.oy + p.y * L.k })
  const sideOf = (yaw: number): Side => Math.cos(yaw) >= 0 ? 'front' : 'back'
  const zp = () => zonesAt(doll.yaw)

  function placeZones() {
    const z = zp(), size = clamp(40 * L.k, 30, 46)
    for (const p of NAMES) {
      const b = zones[p], on = active.has(p) && z[p].vis
      b.hidden = !on
      const s = toScreen(z[p])
      b.style.width = b.style.height = size + 'px'
      b.style.left = s.x - size / 2 + 'px'; b.style.top = s.y - size / 2 + 'px'
    }
  }
  function relayout() {
    const r = el.getBoundingClientRect(), W = Math.max(120, Math.round(r.width)), H = Math.max(120, Math.round(r.height))
    dpr = Math.min(2, (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) || 1)
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) { canvas.width = W * dpr; canvas.height = H * dpr }
    L = layout(W, H)
    // неподвижное — один раз в слой
    layer = document.createElement('canvas'); layer.width = W * dpr; layer.height = H * dpr
    const lc = layer.getContext('2d')
    if (lc) { lc.scale(dpr, dpr); if (o.backdrop === 'quay') paintQuay(lc, L); else paintRoom(lc, L, o.cards ?? 0) }
    placeZones(); kick()
  }

  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
  function kick() { dirty = true; if (!raf && !dead && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(frame) }
  function burst(x: number, y: number, n: number) {
    if (still) return
    for (let i = 0; i < n && sparks.length < 56; i++) { const a = Math.random() * TAU, v = 1.4 + Math.random() * 3; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, life: 1, c: SPARK[i % SPARK.length] }) }
  }

  function frame(t: number) {
    raf = 0
    if (dead || !ctx) return
    const t0 = now()
    let moving = false
    // поворот: пружинка к цели (лицом или спиной)
    if (spinning) { doll.yaw = (doll.yaw + 0.05) % TAU; moving = true }
    else if (!dragging) {
      const d = target - doll.yaw
      if (Math.abs(d) > 0.004) { doll.yaw += still ? d : d * 0.2; moving = true } else doll.yaw = target
    }
    // покачивание головой
    if (t < shakeUntil) { doll.shake = Math.sin((shakeUntil - t) / 70) * Math.min(1, (shakeUntil - t) / 300); moving = true } else doll.shake = 0
    // выдох после помощи
    if (breatheAt) { const p = (t - breatheAt) / 600; if (p < 1) { doll.breathe = Math.sin(p * Math.PI); moving = true } else { doll.breathe = 0; breatheAt = 0 } }
    if (hint && t > hint.until) { hint = null; doll.point = null }
    if (hint) moving = true
    if (pulsePart) moving = true
    if (comfortOn && comfortT < 1) { comfortT = Math.min(1, comfortT + (still ? 1 : 0.03)); moving = true }
    if (finaleOn) {
      if (finaleT < 1) { finaleT = Math.min(1, finaleT + (still ? 1 : 0.018)); moving = true }
      doll.blush = Math.min(1, finaleT * 2)
      // встал и потянулся: лапы вверх, два подскока
      doll.arms = still ? 1 : clamp(finaleT * 3, 0, 1)
      doll.hop = still ? 0 : Math.abs(Math.sin(finaleT * Math.PI * 3)) * 16 * (1 - finaleT)
    }
    for (const p of pads) if (t - p.t0 < 500) moving = true
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.16; s.life -= 0.028; if (s.life <= 0) sparks.splice(i, 1) }
    if (sparks.length) moving = true

    draw(t)
    placeZones()
    stats.times.push(now() - t0); if (stats.times.length > 240) stats.times.shift()
    dirty = false
    if (moving && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(frame)
  }

  function draw(t: number) {
    if (!ctx) return
    const { W, H, k } = L
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (layer) ctx.drawImage(layer, 0, 0, W, H); else ctx.clearRect(0, 0, W, H)
    const z = zp()
    // чай на тумбочке — выезжает снизу
    if (comfortOn && sprites.tea?.complete) {
      const e = 1 - Math.pow(1 - comfortT, 3), w = 40 * k
      ctx.globalAlpha = e; ctx.drawImage(sprites.tea, L.stand.x - w / 2, L.stand.y - w * 0.86 - (1 - e) * 10 * k, w, w); ctx.globalAlpha = 1
      // пар
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.2 * k; ctx.lineCap = 'round'
      for (const dx of [-5, 4]) { ctx.beginPath(); ctx.moveTo(L.stand.x + dx * k, L.stand.y - w * 0.8); ctx.quadraticCurveTo(L.stand.x + (dx + 5) * k, L.stand.y - w * 0.98, L.stand.x + dx * k, L.stand.y - w * 1.14); ctx.stroke() }
    }
    ctx.save(); ctx.translate(L.ox, L.oy); ctx.scale(k, k)
    drawDoll(ctx, doll)
    // плед на коленях: кот принёс
    if (comfortOn) {
      const e = 1 - Math.pow(1 - comfortT, 3), y0 = 236 + (1 - e) * 70
      ctx.globalAlpha = Math.min(1, e * 1.4)
      ctx.beginPath(); ctx.moveTo(40, y0 + 6); ctx.quadraticCurveTo(100, y0 - 12, 160, y0 + 6); ctx.lineTo(168, y0 + 46); ctx.quadraticCurveTo(100, y0 + 58, 32, y0 + 46); ctx.closePath()
      const g = ctx.createLinearGradient(0, y0 - 8, 0, y0 + 52); g.addColorStop(0, '#4C8AD6'); g.addColorStop(1, '#1B5FB0')
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke()
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4
      for (let x = 46; x < 170; x += 26) { ctx.beginPath(); ctx.moveTo(x, y0 - 12); ctx.lineTo(x - 6, y0 + 60); ctx.stroke() }
      for (let y = y0 + 10; y < y0 + 56; y += 18) { ctx.beginPath(); ctx.moveTo(30, y); ctx.quadraticCurveTo(100, y - 12, 170, y); ctx.stroke() }
      ctx.restore(); ctx.globalAlpha = 1
    }
    // пятнышко «здесь болит» и подсказка «не туда»
    const ring = (p: Pt, col: string, phase: number) => {
      if (!p.vis) return
      const r = 16 + 7 * Math.sin(phase)
      ctx.globalAlpha = 0.28; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, r + 5, 0, TAU); ctx.fill()
      ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1
    }
    if (pulsePart && z[pulsePart]) ring(z[pulsePart], '#F5B820', t / 260)
    if (hint && z[hint.part]) ring(z[hint.part], '#F28A1E', t / 130)
    // грелки и градусник на своих местах
    for (const p of pads) {
      const zz = z[p.part]; if (!zz || !zz.vis) continue
      const a = clamp((t - p.t0) / 420, 0, 1), e = still ? 1 : 1 + 0.35 * Math.sin(a * Math.PI) * (1 - a), sz = 42 * e
      const im = p.tool === 'thermo' ? sprites.thermo : sprites.heater
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#FFB36B'; ctx.beginPath(); ctx.arc(zz.x, zz.y, 26, 0, TAU); ctx.fill(); ctx.globalAlpha = 1
      if (im?.complete && im.naturalWidth) ctx.drawImage(im, zz.x - sz / 2, zz.y - sz / 2, sz, sz)
      else { ctx.fillStyle = '#F0603F'; ctx.beginPath(); ctx.arc(zz.x, zz.y, 15 * e, 0, TAU); ctx.fill() }
    }
    ctx.restore()
    // кот приходит справа и садится рядом
    if (comfortOn && sprites.cat?.complete && sprites.cat.naturalWidth) {
      const e = 1 - Math.pow(1 - comfortT, 3), cw = 78 * k, ch = cw * 1.25
      const x = W + cw - (cw + Math.min(W * 0.26, 96 * k)) * e, bob = still ? 0 : Math.abs(Math.sin(comfortT * 14)) * 5 * k * (1 - comfortT)
      ctx.drawImage(sprites.cat, x - cw / 2, L.oy + 296 * k - ch - bob, cw, ch)
    }
    for (const s of sparks) { ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.c; ctx.fillRect(s.x - 2.5, s.y - 2.5, 5, 5) }
    ctx.globalAlpha = 1
    void H
  }

  /* ───── палец: горизонтальный свайп поворачивает куклу ───── */
  let dragging = false, downX = 0, yaw0 = 0, pid: number | null = null, swallow = false
  const onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('.pd-turn')) return
    pid = e.pointerId; downX = e.clientX; yaw0 = doll.yaw; dragging = false; swallow = false
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    const dx = e.clientX - downX
    if (!dragging && Math.abs(dx) > 10) { dragging = true; try { el.setPointerCapture(pid) } catch { /* не страшно */ } }
    if (dragging) { doll.yaw = yaw0 + dx / (L.W * 0.3) * Math.PI * 0.5; kick() }
  }
  const settle = () => {
    // ближайшая сторона: лицом (0) или спиной (π), по кратчайшей дуге
    const n = Math.round(doll.yaw / Math.PI)
    target = n * Math.PI
    o.onTurn?.(sideOf(target)); kick()
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    pid = null
    if (dragging) { dragging = false; swallow = true; settle(); setTimeout(() => { swallow = false }, 60) }
  }
  const onClick = (e: MouseEvent) => {
    if (swallow) { e.stopPropagation(); return }
    const t = e.target as HTMLElement
    if (t.closest('.pd-turn')) { api.turn(); return }
    const zb = t.closest('.pd-zone') as HTMLElement | null
    const part = zb?.dataset.zone ?? api.zoneAt(e.clientX, e.clientY)
    if (part) o.onPick?.(part)
  }
  el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp); el.addEventListener('click', onClick)
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => relayout()) : null
  ro?.observe(el)
  for (const im of Object.values(sprites)) if (im) im.onload = () => kick()

  const api: CareScene = {
    el, turnBtn,
    zone: (p) => zones[p] ?? null,
    setActive(parts) { active = new Set(parts); placeZones() },
    turn(side) {
      const cur = sideOf(target), want = side ?? (cur === 'front' ? 'back' : 'front')
      if (want !== cur) target += Math.PI
      o.onTurn?.(want); kick()
    },
    side: () => sideOf(target),
    visible: (p) => !!zonesAt(target)[p]?.vis,
    zoneAt(cx, cy) {
      const r = el.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, z = zp()
      let best: string | null = null, bd = 46 * Math.max(1, L.k)
      for (const p of NAMES) { if (!active.has(p) || !z[p].vis) continue; const s = toScreen(z[p]), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = p } }
      return best
    },
    mood(m) { doll.mood = m; kick() },
    pulse(p) { pulsePart = p; kick() },
    apply(part, tool) {
      pads.push({ part, tool, t0: now() }); doll.mood = 'ok'; doll.point = null; hint = null; pulsePart = null; breatheAt = now()
      const s = toScreen(zp()[part] ?? { x: 100, y: 150 }); burst(s.x, s.y, 16); kick()
    },
    clearPads() { pads = []; kick() },
    wrong(part) {
      shakeUntil = now() + 700
      const z = zonesAt(target)[part]
      hint = { part, until: now() + 1800 }
      doll.point = z?.vis ? { x: z.x, y: z.y } : null
      kick()
    },
    comfort() { if (comfortOn) return; comfortOn = true; comfortT = 0; kick() },
    finale() {
      if (finaleOn) return
      finaleOn = true; finaleT = 0; doll.mood = 'happy'; pulsePart = null; hint = null; doll.point = null; pads.length = 0
      if (sideOf(target) === 'back') target += Math.PI
      const s = toScreen({ x: 100, y: 110 }); burst(s.x, s.y, 28); setTimeout(() => !dead && (burst(s.x - 40, s.y + 30, 14), burst(s.x + 40, s.y + 30, 14), kick()), 350)
      kick()
    },
    pose: () => ({ yaw: doll.yaw, side: sideOf(target), mood: doll.mood, pads: pads.map(p => p.part), comfort: comfortOn, done: finaleOn }),
    spin(on) { spinning = on; if (!on) settle(); kick() },
    destroy() {
      dead = true; if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf)
      ro?.disconnect(); el.remove()
    },
  }
  relayout()
  return api
}

/** Для тестов: где места попаданий при таком угле поворота. */
export const __zonesAt = zonesAt
