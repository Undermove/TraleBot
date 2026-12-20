// @ts-nocheck
// Фирменная сцена модуля «Дорога» — «Поезд по Грузии» (план B1, раздел 7.1). Один холст (createScene):
// неподвижное (небо, хребты, земля, рельсы развилки, то, куда ведёт каждая ветка) рисуется один раз в слой;
// в кадре — только поезд, пар и награды. Частиц не больше 40, без filter и теней на холсте.
//
// Развилка: главный путь слева доходит до стрелки, дальше 2–3 ветки ведут туда, куда велит приставка:
//   up — вверх на гору, down — вниз к морю и городку, over — через реку по мосту, in — внутрь вокзала,
//   out — наружу из-под навеса в поле, there — вдаль, к городу на горизонте, here — к нам, где машет Нино.
// Неверная ветка заканчивается тупиком: поезд упирается в упор, Бомбора выглядывает, поезд пятится назад.
// Конец шага — «лента пути» от Тбилиси (справа) до Батуми (слева, у моря): поезд проезжает одну станцию за урок;
// к уроку 15 он в Батуми, над морем закат.
import { createScene, mulberry, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'

export type Dir = 'up' | 'down' | 'over' | 'in' | 'out' | 'there' | 'here'
export interface Branch { dir: Dir; lane: 0 | 1 | 2 }
export interface RailScene {
  /** Новая развилка: ветки по полосам (0 — верх, 1 — середина, 2 — низ). Поезд въезжает слева и ждёт у стрелки. */
  round(branches: Branch[]): Promise<void>
  /** Где на экране начало ветки i (для кнопки-стрелки) — CSS-пиксели относительно хоста. */
  switchAt(i: number): { x: number; y: number }
  /** Ехать по ветке i: ok — до конца, иначе в тупик и обратно к стрелке. */
  drive(i: number, ok: boolean, onMid?: () => void): Promise<void>
  /** Колечко пара (big — серия) и огни в окнах. */
  puff(big?: boolean): void
  /** Лента пути: поезд проезжает станцию from → to (номера уроков с нуля, всего 15). */
  ribbon(from: number, to: number): Promise<void>
  /** Где сейчас голова поезда (для наград и подсказок). */
  head(): { x: number; y: number }
  destroy(): void
}

const INK = '#2A1F18'
const sp = () => sceneSpeed()
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const lerp = (a, b, t) => a + (b - a) * t

/** Небо по прогрессу модуля: утро → день → вечер (урок 15 — закат). */
function skyOf(p) {
  const K = [[0, ['#FFD9A8', '#FFF3DC']], [0.45, ['#8CC8F5', '#E4F4FF']], [0.8, ['#F7B27A', '#FFE3C2']], [1, ['#F0705A', '#FFC98A']]]
  let a = K[0], b = K[K.length - 1]
  for (let i = 0; i < K.length - 1; i++) if (p >= K[i][0] && p <= K[i + 1][0]) { a = K[i]; b = K[i + 1] }
  const t = (p - a[0]) / Math.max(0.0001, b[0] - a[0])
  const mix = (c1, c2) => '#' + [1, 3, 5].map((j) => Math.round(lerp(parseInt(c1.slice(j, j + 2), 16), parseInt(c2.slice(j, j + 2), 16), t)).toString(16).padStart(2, '0')).join('')
  return [mix(a[1][0], b[1][0]), mix(a[1][1], b[1][1])]
}

export function makeRailScene(host: HTMLElement, o: { progress: number; reduced?: boolean; fx?: any; onLayout?: () => void }): RailScene {
  let G = null // геометрия
  let branches: Branch[] = []
  let paths = [] // для каждой ветки: [{x,y,s}] от начала главного пути до конца ветки
  let mode: 'fork' | 'ribbon' = 'fork'
  let rib = null // { from, to, t }
  // поезд: s — расстояние головы по пути, path — номер ветки (-1 — главный путь)
  const tr = { s: -60, path: 0, lit: 0, peek: 0, shake: 0, buffer: -1, bufferS: 0 }
  let anim = null // { from, to, dur, t, path, res, onMid, mid }
  const puffs = []
  const ringFx = []
  const prog = Math.max(0, Math.min(1, o.progress))

  function geo(W, H) {
    const yMain = Math.round(H * 0.6)
    const F = { x: Math.round(W * 0.3), y: yMain }
    const ends = [{ x: W + 30, y: Math.round(H * 0.2) }, { x: W + 30, y: Math.round(H * 0.56) }, { x: W + 30, y: Math.round(H * 0.94) }]
    return { W, H, F, yMain, ends, k: Math.max(0.78, Math.min(1.15, W / 380)) }
  }
  // ветка: кубическая кривая от стрелки до края; путь = главный путь + ветка, равномерные отсчёты длины
  function buildPaths() {
    const { W, F, ends } = G
    paths = branches.map((b) => {
      const e = ends[b.lane]
      let c1 = { x: F.x + W * 0.2, y: F.y }, c2 = { x: e.x - W * 0.28, y: e.y }
      if (b.dir === 'there') { c1 = { x: F.x + W * 0.25, y: F.y }; c2 = { x: e.x - W * 0.3, y: e.y + 6 } }
      const pts = []
      for (let x = -80; x < F.x; x += 6) pts.push({ x, y: F.y })
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, u = 1 - t
        pts.push({ x: u * u * u * F.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * e.x, y: u * u * u * F.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * e.y })
      }
      let s = 0
      pts.forEach((p, i) => { if (i) s += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y); p.s = s - 80 })
      return pts
    })
  }
  const atS = (path, s) => {
    const pts = paths[path] ?? paths[0]
    if (!pts) return { x: 0, y: 0, a: 0 }
    if (s <= pts[0].s) return { x: pts[0].x + (s - pts[0].s), y: pts[0].y, a: 0 }
    for (let i = 1; i < pts.length; i++) if (pts[i].s >= s) {
      const p = pts[i - 1], q = pts[i], t = (s - p.s) / Math.max(0.001, q.s - p.s)
      return { x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), a: Math.atan2(q.y - p.y, q.x - p.x) }
    }
    const p = pts[pts.length - 2], q = pts[pts.length - 1]
    return { x: q.x, y: q.y, a: Math.atan2(q.y - p.y, q.x - p.x) }
  }
  const forkS = () => (paths[0] ? paths[0].find((p) => p.x >= G.F.x)?.s ?? 0 : 0)
  const endS = (i) => paths[i][paths[i].length - 1].s

  /* ───────── неподвижное ───────── */
  function paintSky(g, W, H) {
    const [a, b] = skyOf(prog)
    const sky = g.createLinearGradient(0, 0, 0, H * 0.5); sky.addColorStop(0, a); sky.addColorStop(1, b)
    g.fillStyle = sky; g.fillRect(0, 0, W, H)
    // солнце: утром высоко справа, к закату опускается к морю слева
    const sx = lerp(W * 0.82, W * 0.12, prog), sy = lerp(H * 0.12, H * 0.3, prog * prog)
    const halo = g.createRadialGradient(sx, sy, 2, sx, sy, 46); halo.addColorStop(0, 'rgba(255,240,180,.9)'); halo.addColorStop(1, 'rgba(255,240,180,0)')
    g.fillStyle = halo; g.fillRect(sx - 50, sy - 50, 100, 100)
    g.fillStyle = prog > 0.85 ? '#FF8A4C' : '#FFD45A'; g.beginPath(); g.arc(sx, sy, 13, 0, 7); g.fill()
    // облака
    g.fillStyle = 'rgba(255,255,255,.85)'
    for (const [cx, cy, r] of [[W * 0.18, H * 0.1, 9], [W * 0.55, H * 0.07, 7], [W * 0.68, H * 0.16, 6]]) {
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.arc(cx + r, cy - r * 0.5, r * 0.9, 0, 7); g.arc(cx + r * 2, cy, r * 0.8, 0, 7); g.fill()
    }
  }
  function ridge(g, W, y0, amp, col, seed, snow = false) {
    const r = mulberry(seed)
    g.fillStyle = col; g.beginPath(); g.moveTo(0, y0 + amp)
    const peaks = []
    for (let x = 0; x <= W + 40; x += 40) { const y = y0 - r() * amp; peaks.push([x, y]); g.lineTo(x, y); g.lineTo(x + 20, y0 + amp * 0.2 - r() * amp * 0.4) }
    g.lineTo(W + 40, G.H); g.lineTo(0, G.H); g.closePath(); g.fill()
    if (snow) { g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y] of peaks) if (y < y0 - amp * 0.55) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 8); g.lineTo(x + 7, y + 8); g.closePath(); g.fill() } }
  }
  function paintGround(g, W, H) {
    const rnd = mulberry(11)
    ridge(g, W, H * 0.3, H * 0.12, '#A9B7C9', 3, true)
    ridge(g, W, H * 0.4, H * 0.08, '#8FB48A', 5)
    const gr = g.createLinearGradient(0, H * 0.42, 0, H); gr.addColorStop(0, '#A8D77F'); gr.addColorStop(1, '#5EA44F')
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, H * 0.46); g.bezierCurveTo(W * 0.3, H * 0.42, W * 0.6, H * 0.5, W, H * 0.45); g.lineTo(W, H); g.lineTo(0, H); g.fill()
    // кустики
    for (let i = 0; i < 9; i++) { const x = rnd() * W, y = H * 0.5 + rnd() * H * 0.45; g.fillStyle = i % 2 ? '#4E9A45' : '#6DB35A'; g.beginPath(); g.arc(x, y, 4 + rnd() * 3, 0, 7); g.arc(x + 4, y - 2, 3 + rnd() * 2, 0, 7); g.fill() }
  }
  // что в конце ветки (b) по направлению; e — конец ветки на экране, m — середина
  function paintDest(g, b, i) {
    const { W, H } = G, pts = paths[i], e = pts[pts.length - 1], m = pts[Math.floor(pts.length * 0.78)]
    const L = 2.4
    g.lineJoin = 'round'
    if (b.dir === 'up') {
      // гора под веткой, вершина со снегом, флажок
      g.fillStyle = '#8C9CAB'; g.strokeStyle = INK; g.lineWidth = L
      g.beginPath(); g.moveTo(W * 0.52, H * 0.62); g.lineTo(W * 0.86, H * 0.06); g.lineTo(W + 10, H * 0.24); g.lineTo(W + 10, H * 0.62); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#6E7E90'; g.beginPath(); g.moveTo(W * 0.86, H * 0.06); g.lineTo(W + 10, H * 0.24); g.lineTo(W + 10, H * 0.62); g.lineTo(W * 0.9, H * 0.62); g.closePath(); g.fill()
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W * 0.86, H * 0.06); g.lineTo(W * 0.81, H * 0.15); g.lineTo(W * 0.85, H * 0.13); g.lineTo(W * 0.89, H * 0.16); g.lineTo(W * 0.93, H * 0.13); g.closePath(); g.fill()
      g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.86, H * 0.06); g.lineTo(W * 0.86, H * -0.04); g.stroke()
      g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(W * 0.86, H * -0.04); g.lineTo(W * 0.92, H * -0.01); g.lineTo(W * 0.86, H * 0.02); g.fill()
    } else if (b.dir === 'down') {
      // внизу — море и белые домики с красными крышами
      const y0 = H * 0.8
      const sea = g.createLinearGradient(0, y0, 0, H); sea.addColorStop(0, '#3C8DD6'); sea.addColorStop(1, '#174F93')
      g.fillStyle = sea; g.beginPath(); g.moveTo(W * 0.62, H); g.quadraticCurveTo(W * 0.75, y0 - 4, W + 10, y0); g.lineTo(W + 10, H); g.fill()
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5
      for (let k = 0; k < 3; k++) { const y = y0 + 8 + k * 7, x = W * 0.8 + k * 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 3, x + 8, y); g.quadraticCurveTo(x + 12, y + 3, x + 16, y); g.stroke() }
      for (const [x, y] of [[W * 0.7, H * 0.78], [W * 0.78, H * 0.74], [W * 0.66, H * 0.86]]) house(g, x, y, 0.9)
    } else if (b.dir === 'over') {
      // речка под веткой: короткий поток сверху вниз, только у моста (другие ветки её не пересекают)
      const x0 = W * 0.6
      const a0 = pts.find((p) => p.x >= x0 + 10) ?? m
      g.lineCap = 'round'
      g.strokeStyle = '#3C8DD6'; g.lineWidth = 26
      g.beginPath(); g.moveTo(x0 + 2, a0.y - 58); g.bezierCurveTo(x0 - 10, a0.y - 20, x0 + 24, a0.y + 20, x0 + 12, a0.y + 58); g.stroke()
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.6
      for (let k = -2; k <= 2; k++) { if (!k) continue; const y = a0.y + k * 20; g.beginPath(); g.moveTo(x0 + 2, y); g.lineTo(x0 + 10, y + 3); g.stroke() }
      g.lineCap = 'butt'
      // мост: арка и перила
      const a = pts.find((p) => p.x >= x0 - 26) ?? m, c = pts.find((p) => p.x >= x0 + 46) ?? m
      g.strokeStyle = '#A8361E'; g.lineWidth = 3
      g.beginPath(); g.moveTo(a.x, a.y + 4); g.quadraticCurveTo((a.x + c.x) / 2, (a.y + c.y) / 2 + 26, c.x, c.y + 4); g.stroke()
      g.lineWidth = 2
      for (let k = 1; k < 6; k++) { const t = k / 6, x = lerp(a.x, c.x, t), y = lerp(a.y, c.y, t); g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x, y + 4 + Math.sin(t * Math.PI) * 18); g.stroke() }
      g.beginPath(); g.moveTo(a.x, a.y - 8); g.lineTo(c.x, c.y - 8); g.stroke()
    } else if (b.dir === 'in') {
      // вокзал: путь уходит в тёмную арку
      const x = e.x - 92, y = e.y
      g.fillStyle = '#F2DDB0'; g.strokeStyle = INK; g.lineWidth = L
      g.beginPath(); g.rect(x, y - 54, 90, 60); g.fill(); g.stroke()
      g.fillStyle = '#C4472C'; g.beginPath(); g.moveTo(x - 8, y - 52); g.lineTo(x + 45, y - 78); g.lineTo(x + 98, y - 52); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#2A2228'; g.beginPath(); g.moveTo(x + 8, y + 6); g.lineTo(x + 8, y - 26); g.arc(x + 30, y - 26, 22, Math.PI, 0); g.lineTo(x + 52, y + 6); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#FDFAEF'; g.beginPath(); g.arc(x + 45, y - 62, 6, 0, 7); g.fill(); g.stroke()
      g.beginPath(); g.moveTo(x + 45, y - 66); g.lineTo(x + 45, y - 62); g.lineTo(x + 48, y - 60); g.stroke()
      g.fillStyle = '#BFE3F7'; for (const wx of [x + 62, x + 76]) { g.fillRect(wx, y - 40, 10, 14); g.strokeRect(wx, y - 40, 10, 14) }
    } else if (b.dir === 'out') {
      // навес вокзала позади, ветка выходит наружу к солнечному полю и дороге
      const x = m.x - 30, y = m.y
      g.strokeStyle = INK; g.lineWidth = L
      g.fillStyle = '#8A5424'; g.fillRect(x - 2, y - 46, 6, 46); g.strokeRect(x - 2, y - 46, 6, 46)
      g.fillStyle = '#C4472C'; g.beginPath(); g.moveTo(x - 30, y - 46); g.lineTo(x + 14, y - 50); g.lineTo(x + 14, y - 42); g.lineTo(x - 30, y - 38); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = 'rgba(255,230,140,.5)'; g.beginPath(); g.arc(e.x - 40, e.y - 30, 28, 0, 7); g.fill()
      for (let k = 0; k < 5; k++) { g.fillStyle = ['#E01A3C', '#F5B820', '#fff'][k % 3]; g.beginPath(); g.arc(e.x - 70 + k * 12, e.y - 8 + (k % 2) * 6, 2.6, 0, 7); g.fill() }
    } else if (b.dir === 'there') {
      // вдали — город на горизонте: башенки
      const x = e.x - 70, y = e.y - 4
      g.strokeStyle = INK; g.lineWidth = 1.6
      for (const [dx, h, c] of [[0, 18, '#D9C7A6'], [10, 30, '#BFD3E6'], [22, 22, '#E8D9BE'], [32, 40, '#C9D9EA'], [44, 16, '#E8D9BE']]) { g.fillStyle = c; g.fillRect(x + dx, y - h, 10, h); g.strokeRect(x + dx, y - h, 10, h) }
    } else if (b.dir === 'here') {
      // к нам: платформа впереди, Нино машет
      const x = e.x - 74, y = e.y - 8
      g.fillStyle = '#D8C7A6'; g.strokeStyle = INK; g.lineWidth = 2
      g.beginPath(); g.rect(x - 10, y - 4, 70, 10); g.fill(); g.stroke()
      nino(g, x + 28, y - 4, 1)
    }
  }
  function house(g, x, y, k) {
    g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = INK; g.lineWidth = 1.8
    g.fillStyle = '#FFF3DC'; g.fillRect(-9, -12, 18, 12); g.strokeRect(-9, -12, 18, 12)
    g.fillStyle = '#C4472C'; g.beginPath(); g.moveTo(-12, -11); g.lineTo(0, -21); g.lineTo(12, -11); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#7FB8E6'; g.fillRect(-5, -9, 4, 4); g.fillRect(2, -9, 4, 4); g.restore()
  }
  function nino(g, x, y, k) {
    g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = INK; g.lineWidth = 1.6
    g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-5, -16); g.lineTo(5, -16); g.lineTo(7, 0); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#F6CBA8'; g.beginPath(); g.arc(0, -22, 6, 0, 7); g.fill(); g.stroke()
    g.fillStyle = '#3A2412'; g.beginPath(); g.arc(0, -24, 6.2, Math.PI, 0); g.fill()
    g.strokeStyle = '#F6CBA8'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(5, -14); g.lineTo(11, -26); g.stroke()
    g.restore()
  }
  // рельсы вдоль пути: щебень, шпалы, два рельса
  function paintTrack(g, pts, from = 0) {
    const draw = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i === from ? g.moveTo(p.x, p.y) : i > from && g.lineTo(p.x, p.y))); g.stroke() }
    draw(13 * G.k, '#B9A27E')
    g.strokeStyle = '#7A5A3A'; g.lineWidth = 3
    let acc = 0
    for (let i = Math.max(1, from); i < pts.length; i++) {
      const p = pts[i], q = pts[i - 1], d = Math.hypot(p.x - q.x, p.y - q.y); acc += d
      if (acc < 9) continue; acc = 0
      const a = Math.atan2(p.y - q.y, p.x - q.x), nx = -Math.sin(a) * 7 * G.k, ny = Math.cos(a) * 7 * G.k
      g.beginPath(); g.moveTo(p.x - nx, p.y - ny); g.lineTo(p.x + nx, p.y + ny); g.stroke()
    }
    for (const off of [-3.6, 3.6]) {
      g.strokeStyle = '#5B636E'; g.lineWidth = 1.8; g.beginPath()
      pts.forEach((p, i) => { if (i < from) return; const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)], a = Math.atan2(q.y - r.y, q.x - r.x); const x = p.x - Math.sin(a) * off * G.k, y = p.y + Math.cos(a) * off * G.k; i === from ? g.moveTo(x, y) : g.lineTo(x, y) })
      g.stroke()
    }
  }
  function paintFork(g, size) {
    const { W, H } = size
    paintSky(g, W, H); paintGround(g, W, H)
    if (!paths.length) return
    branches.forEach((b, i) => paintDest(g, b, i))
    const fi = paths[0].findIndex((p) => p.x >= G.F.x)
    branches.forEach((_, i) => paintTrack(g, paths[i], Math.max(0, fi - 1)))
    paintTrack(g, paths[0].slice(0, fi + 1))
    // будка стрелочника у развилки
    const F = G.F
    g.strokeStyle = INK; g.lineWidth = 2; g.fillStyle = '#F2DDB0'; g.fillRect(F.x - 40, F.y - 34, 18, 16); g.strokeRect(F.x - 40, F.y - 34, 18, 16)
    g.fillStyle = '#1B5FB0'; g.beginPath(); g.moveTo(F.x - 43, F.y - 33); g.lineTo(F.x - 31, F.y - 42); g.lineTo(F.x - 19, F.y - 33); g.closePath(); g.fill(); g.stroke()
  }
  // лента пути: Тбилиси справа, Батуми слева у моря, 15 станций
  const STOPS = 15
  const ribX = (i) => lerp(G.W * 0.88, G.W * 0.14, i / (STOPS - 1))
  const ribY = (i) => G.H * 0.62 + Math.sin(i * 0.5) * Math.min(14, G.H * 0.04)
  function paintRibbon(g, size) {
    const { W, H } = size
    paintSky(g, W, H)
    ridge(g, W, H * 0.34, H * 0.14, '#A9B7C9', 9, true)
    const gr = g.createLinearGradient(0, H * 0.4, 0, H); gr.addColorStop(0, '#A8D77F'); gr.addColorStop(1, '#5EA44F')
    g.fillStyle = gr; g.fillRect(0, H * 0.44, W, H)
    // море слева
    const sea = g.createLinearGradient(0, H * 0.4, 0, H); sea.addColorStop(0, '#4C9BE0'); sea.addColorStop(1, '#174F93')
    g.fillStyle = sea; g.beginPath(); g.moveTo(0, H * 0.42); g.bezierCurveTo(W * 0.1, H * 0.46, W * 0.04, H * 0.8, W * 0.12, H); g.lineTo(0, H); g.fill()
    const pts = Array.from({ length: STOPS }, (_, i) => ({ x: ribX(i), y: ribY(i) }))
    const line = []
    for (let i = 0; i < STOPS - 1; i++) for (let t = 0; t < 1; t += 0.1) line.push({ x: lerp(pts[i].x, pts[i + 1].x, t), y: lerp(pts[i].y, pts[i + 1].y, t) })
    line.push(pts[STOPS - 1])
    paintTrack(g, line)
    pts.forEach((p, i) => {
      const done = i <= rib.from
      g.fillStyle = done ? '#F5B820' : '#FDFAEF'; g.strokeStyle = INK; g.lineWidth = 2
      g.beginPath(); g.arc(p.x, p.y - 14, i === 0 || i === STOPS - 1 ? 6 : 4, 0, 7); g.fill(); g.stroke()
    })
    // Тбилиси и Батуми — домики
    house(g, pts[0].x + 10, pts[0].y - 24, 1.1); house(g, pts[0].x + 24, pts[0].y - 20, 0.9)
    house(g, pts[STOPS - 1].x - 4, pts[STOPS - 1].y - 24, 1.1); house(g, pts[STOPS - 1].x + 12, pts[STOPS - 1].y - 20, 0.9)
  }

  /* ───────── живое ───────── */
  function drawTrain(g) {
    if (mode === 'fork' && !paths.length) return null
    const rb = mode === 'ribbon'
    const k = rb ? G.k * 0.8 : G.k
    const step = rb ? 1 / Math.max(1, Math.hypot(ribX(1) - ribX(0), ribY(1) - ribY(0))) : 1
    const parts = [{ s: tr.s, kind: 'loco' }, { s: tr.s - 40 * k * step, kind: 'car' }, { s: tr.s - 74 * k * step, kind: 'car' }]
    let headP = null
    for (const p of parts.reverse()) {
      const q = rb ? ribAt(p.s) : atS(tr.path, p.s)
      g.save(); g.translate(q.x, q.y + (tr.shake ? Math.sin(tr.shake * 40) * 1.5 : 0)); g.rotate(q.a); g.scale(rb ? -k : k, k)
      if (p.kind === 'loco') { drawLoco(g); headP = q } else drawCar(g)
      g.restore()
    }
    return headP
  }
  function drawLoco(g) {
    g.strokeStyle = INK; g.lineWidth = 1.6; g.lineJoin = 'round'
    g.fillStyle = '#2A1F18'; g.fillRect(-18, -6, 36, 4)
    g.fillStyle = '#C8302A'; g.fillRect(-18, -26, 16, 20); g.strokeRect(-18, -26, 16, 20)
    g.fillStyle = '#8A1A14'; g.fillRect(-20, -30, 20, 5); g.strokeRect(-20, -30, 20, 5)
    g.fillStyle = tr.lit ? '#FFD45A' : '#CFEAFB'; g.fillRect(-15, -22, 10, 8); g.strokeRect(-15, -22, 10, 8)
    g.fillStyle = '#2C66B4'; g.beginPath(); g.moveTo(-2, -18); g.lineTo(14, -18); g.quadraticCurveTo(19, -18, 19, -13); g.lineTo(19, -6); g.lineTo(-2, -6); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#2A1F18'; g.fillRect(6, -25, 6, 7); g.fillRect(4.5, -27, 9, 3)
    g.fillStyle = '#FFD45A'; g.beginPath(); g.arc(19.5, -12, 2.4, 0, 7); g.fill(); g.stroke()
    for (const cx of [-13, -3, 10]) { g.fillStyle = '#2A2228'; g.beginPath(); g.arc(cx, -4, 4.2, 0, 7); g.fill(); g.fillStyle = '#C9CED6'; g.beginPath(); g.arc(cx, -4, 1.4, 0, 7); g.fill() }
    // Бомбора выглядывает из окна кабины
    if (tr.peek > 0) {
      const up = Math.min(1, tr.peek)
      g.save(); g.translate(-10, -22 - 8 * up)
      g.fillStyle = '#F5A3B5'; g.beginPath(); g.arc(0, 0, 6.5, 0, 7); g.fill(); g.stroke()
      g.fillStyle = INK; g.beginPath(); g.arc(-2.2, -1, 1, 0, 7); g.arc(2.2, -1, 1, 0, 7); g.fill()
      g.beginPath(); g.arc(0, 3, 1.6, 0, 7); g.stroke()
      g.restore()
    }
  }
  function drawCar(g) {
    g.strokeStyle = INK; g.lineWidth = 1.6
    g.fillStyle = '#2A1F18'; g.fillRect(-16, -6, 32, 3)
    g.fillStyle = '#C8302A'; g.beginPath(); g.roundRect ? g.roundRect(-17, -24, 34, 18, 3) : g.rect(-17, -24, 34, 18); g.fill(); g.stroke()
    g.fillStyle = '#3A2A22'; g.fillRect(-18, -27, 36, 3)
    g.fillStyle = tr.lit ? '#FFD45A' : '#CFEAFB'
    for (const wx of [-13, -3, 7]) { g.fillRect(wx, -20, 7, 7); g.strokeRect(wx, -20, 7, 7) }
    g.strokeStyle = 'rgba(255,246,226,.75)'; g.beginPath(); g.moveTo(-15, -9); g.lineTo(15, -9); g.stroke()
    for (const cx of [-10, 10]) { g.fillStyle = '#2A2228'; g.beginPath(); g.arc(cx, -3, 3.4, 0, 7); g.fill() }
  }
  function drawBuffer(g) {
    if (tr.buffer < 0) return
    const q = atS(tr.buffer, tr.bufferS)
    g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(G.k, G.k)
    g.strokeStyle = INK; g.lineWidth = 1.8
    g.fillStyle = '#8A5424'; g.fillRect(2, -16, 6, 16); g.strokeRect(2, -16, 6, 16)
    for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#fff' : '#E01A3C'; g.fillRect(-2, -16 + k * 4, 14, 4) }
    g.strokeRect(-2, -16, 14, 12)
    g.restore()
  }
  const ribAt = (s) => {
    // s по ленте — от 0 (Тбилиси) до STOPS-1 (Батуми), дробно
    const i = Math.max(0, Math.min(STOPS - 1.001, s)), a = Math.floor(i), t = i - a
    const x = lerp(ribX(a), ribX(a + 1), t), y = lerp(ribY(a), ribY(a + 1), t)
    // поезд едет влево: рисуем его отражённым (scale -1), угол — от следующей станции к этой
    return { x, y, a: Math.atan2(ribY(a) - ribY(a + 1), ribX(a) - ribX(a + 1)) }
  }

  let lastHead = { x: 0, y: 0 }
  let idleT = 0
  const scene = createScene(host, {
    reduced: o.reduced,
    className: 'br-rail-cv',
    layout(size) { G = geo(size.W, size.H); if (branches.length) buildPaths(); o.onLayout?.() },
    paint(g, size) { if (mode === 'ribbon') paintRibbon(g, size); else paintFork(g, size) },
    frame(g, dt) {
      let moving = false
      const d = dt * 1000 // dt — секунды, уже с учётом sceneSpeed
      if (anim) {
        anim.t = Math.min(1, anim.t + d / anim.dur)
        tr.s = lerp(anim.from, anim.to, ease(anim.t))
        if (mode === 'fork' && anim.t > 0.1 && Math.random() < 0.5 && puffs.length < 30) puffs.push({ x: lastHead.x + 6, y: lastHead.y - 28 * G.k, r: 3, a: 0.9, vx: -0.02, vy: -0.03 })
        if (!anim.mid && anim.t >= 0.65) { anim.mid = true; anim.onMid?.() }
        if (anim.t >= 1) { const r = anim.res; anim = null; r() }
        moving = true
      }
      // поезд ждёт у стрелки и пыхтит: колечки пара из трубы раз в полсекунды (живая сцена, пока ученик думает)
      idleT += d
      if (!anim && (mode === 'ribbon' || paths.length) && idleT > 520 && puffs.length < 30) { idleT = 0; puffs.push({ x: lastHead.x + (mode === 'ribbon' ? -4 : 6) * G.k, y: lastHead.y - 28 * G.k * (mode === 'ribbon' ? 0.7 : 1), r: 2.5, a: 0.8, vx: -0.012, vy: -0.022 }) }
      if (!anim && (mode === 'ribbon' || paths.length)) moving = true
      if (tr.shake > 0) { tr.shake = Math.max(0, tr.shake - d / 500); moving = true }
      if (tr.peek > 0 && tr.peekT > 0) { tr.peekT -= d; if (tr.peekT <= 0) tr.peek = 0; moving = true }
      drawBuffer(g)
      const h = drawTrain(g); if (h) lastHead = h
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]; p.x += p.vx * d; p.y += p.vy * d; p.r += d * 0.012; p.a -= d * 0.0012
        if (p.a <= 0) { puffs.splice(i, 1); continue }
        g.globalAlpha = p.a; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill()
        moving = true
      }
      for (let i = ringFx.length - 1; i >= 0; i--) {
        const r = ringFx[i]; r.t += d / 900
        if (r.t >= 1) { ringFx.splice(i, 1); continue }
        g.globalAlpha = 1 - r.t; g.strokeStyle = '#fff'; g.lineWidth = 4 * (1 - r.t) + 1
        g.beginPath(); g.ellipse(r.x, r.y - r.t * 26, 6 + r.t * r.R, 4 + r.t * r.R * 0.6, 0, 0, 7); g.stroke()
        moving = true
      }
      g.globalAlpha = 1
      return moving
    },
  })
  const rewards = makeRewards(scene, { fx: o.fx })
  const go = (from, to, dur, onMid?) => new Promise<void>((res) => { anim = { from, to, dur: o.reduced ? 1 : dur, t: 0, res, onMid, mid: false }; scene.touch() })

  return {
    async round(bs) {
      branches = bs; mode = 'fork'; tr.buffer = -1; tr.lit = 0
      if (!G) { scene.layout(); G = G ?? geo(host.clientWidth || 360, host.clientHeight || 260) }
      buildPaths(); scene.repaint()
      tr.path = 0
      await go(-140 * G.k, forkS() - 8 * G.k, 900)
    },
    switchAt(i) {
      const pts = paths[i] ?? []
      const fi = pts.findIndex((p) => p.x >= G.F.x + G.W * 0.42)
      const p = pts[Math.max(0, fi)] ?? { x: 0, y: 0 }
      return { x: p.x, y: p.y }
    },
    async drive(i, ok, onMid) {
      tr.path = i
      const fs = forkS(), es = endS(i)
      if (ok) { await go(tr.s, es + 120 * G.k, 1500, onMid); return }
      // тупик: упор на середине ветки
      tr.buffer = i; tr.bufferS = fs + (es - fs) * 0.42
      await go(tr.s, tr.bufferS - 22 * G.k, 800)
      tr.shake = 1; tr.peek = 1; tr.peekT = 1400; o.fx?.bad?.(); scene.touch()
      await new Promise((r) => setTimeout(r, o.reduced ? 0 : 700 / sp()))
      await go(tr.s, fs - 8 * G.k, 700)
      tr.buffer = -1; tr.path = 0; scene.touch()
    },
    puff(big = false) {
      tr.lit = 1
      ringFx.push({ x: lastHead.x + 6, y: lastHead.y - 30 * G.k, t: 0, R: big ? 40 : 22 })
      if (big) { ringFx.push({ x: lastHead.x + 6, y: lastHead.y - 40 * G.k, t: -0.25, R: 30 }); rewards.bloom(lastHead.x, lastHead.y - 20, '#FFD45A') }
      scene.touch()
    },
    async ribbon(from, to) {
      mode = 'ribbon'; rib = { from, to }; tr.lit = 1; tr.peek = 0
      scene.repaint()
      await go(from, to, 1600)
      rib.from = to; scene.repaint()
      const p = { x: ribX(to), y: ribY(to) }
      if (to >= STOPS - 1) { rewards.dusk(true); rewards.fireworks(p.x, p.y - 40); rewards.fireworks(G.W * 0.3, G.H * 0.25) } else rewards.bloom(p.x, p.y - 14, '#F5B820')
      scene.touch()
      await new Promise((r) => setTimeout(r, o.reduced ? 0 : 900 / sp()))
    },
    head: () => ({ ...lastHead }),
    destroy: () => scene.destroy(),
  }
}
