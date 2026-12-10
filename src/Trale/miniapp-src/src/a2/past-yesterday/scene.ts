// @ts-nocheck — рисование на холсте; подписи наружу — TrailScene ниже.
/* Фирменная сцена модуля «Вчера» — «Следы по Батуми» (план A2, раздел 5.1).
   Тот же объёмный Батуми 3×3, что у такси в «По городу» (мир строит city/diorama.buildWorld), но по городу идёт
   маленький Бомбора и оставляет светящиеся следы: прошедшее — это путь, который уже пройден и виден на земле.

   Чего нет в общей сцене lessonkit/scene/town.ts и что сделано здесь:
   — город меняется от прогресса по модулю: непройденные кварталы «глиняные» (бледные), каждый пройденный урок красит
     один квартал, дальше на улицах появляются гирлянды, финал идёт вечером;
   — дом «дом» (сахли) в центре города — у такси такого места нет;
   — следы светятся и проявляются по одному; в домах, где был, горят окна; серия зажигает фонари;
   — конец шага: вечер, путь дня — гирляндой, салют.
   Производительность (раздел 2.3 плана): один холст; земля и «глина» — один раз в слой; следы — в свой слой;
   кадр только раскладывает готовые спрайты и идёт, лишь пока что-то движется; devicePixelRatio ≤ 2; частиц ≤ 60. */
import { B, HW, SW, createScene, newCanvas, frameOf, sortDepth } from '../../lessonkit/scene/iso'
import { paintBox, paintTree, iconImage } from '../../lessonkit/scene/props'
import { makeRewards } from '../../lessonkit/scene/reward'
import { isoBombora, isoDir } from '../../lessonkit/puppets'
// buildWorld и запас земли (PAN, VM) общий набор не реэкспортирует — берём там же, где его берёт lessonkit/scene/town.ts
import { buildWorld, PAN, VM } from '../../city/diorama'

export interface TrailSceneOpts {
  /** Девять мест 3×3 по рядам (ключи «По городу» + home) и их картинки. */
  places: string[]
  icons: string[]
  names?: string[]
  /** Сколько уроков модуля пройдено (0…14): столько кварталов покрашено, с десятого — гирлянды на улицах. */
  stage: number
  /** Вечерний город с самого начала (финал модуля). */
  evening?: boolean
  start?: number
  reduced?: boolean
  fx?: { tick(): void; ok(): void; win(): void; level(): void }
}
export interface TrailScene {
  el: HTMLElement
  blks: HTMLButtonElement[]
  walkTo(i: number): Promise<void>
  at(): number
  mark(i: number, kind: 'ok' | 'bad'): void
  /** Бомбора чешет затылок: облачко «?». */
  puzzled(): void
  /** В доме места зажигаются окна. */
  light(i: number): void
  /** Фонари вдоль пройденного пути. */
  lamps(): void
  /** Конец шага: вечер, гирлянда по пути дня, салют. */
  finale(): Promise<void>
  pose(): { at: number; x: number; y: number; walking: boolean }
  state(): { been: number[]; lit: number[]; lamps: boolean; dusk: number; painted: number[]; prints: number }
  destroy(): void
}

const INK = '#15100A', FH = 12
/** В каком порядке красятся кварталы: дом, рынок, кафе, парк, банк, аптека, вокзал, музей, гостиница. */
export const PAINT_ORDER = [4, 7, 0, 6, 2, 1, 5, 8, 3]
export const paintedAt = (stage: number) => PAINT_ORDER.slice(0, Math.max(0, Math.min(9, stage)))
const CLAY = 'rgba(240,231,212,.8)', CLAY_LOT = 'rgba(236,226,205,.86)'
const BULBS = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57']

const front = (n: number): [number, number] => [(n % 3) * B + B / 2, (Math.floor(n / 3) + 1) * B - HW - SW / 2]
/** Путь по тротуарам от места a к месту b: вдоль своей улицы, по восточному тротуару до нужного ряда, вдоль него. */
export function route(a: number, b: number): [number, number][] {
  const A = front(a), Z = front(b)
  if (a === b) return [A]
  if (A[1] === Z[1]) return [A, Z]
  const xe = ((a % 3) + 1) * B - HW - SW / 2
  return [A, [xe, A[1]], [xe, Z[1]], Z]
}

// свечение — один раз в спрайт: в кадре только drawImage с globalAlpha (без теней и filter)
function glowSprite(r: number, col: string) {
  const c = newCanvas(r * 2, r * 2), g = c.getContext('2d')
  if (g) { const gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, col); gr.addColorStop(0.35, col.replace(/[\d.]+\)$/, '.55)')); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2) }
  return c
}

export function makeTrailScene(host: HTMLElement, o: TrailSceneOpts): TrailScene {
  const { places, icons, names = [], reduced = false, fx } = o
  const painted = new Set(paintedAt(o.stage))
  // гирлянды на улицах — награда за уроки после десятого: по одной улице за урок, к финалу — все
  const streets = Math.max(0, Math.min(4, o.stage - 9))
  const imgs = icons.map(iconImage)
  const blks = places.map((k, i) => { const b = document.createElement('button'); b.className = 'blk py-lot'; b.dataset.i = String(i); b.dataset.k = k; b.setAttribute('aria-label', names[i] ?? k); return b })
  host.classList.add('py-town'); host.append(...blks)
  const bom = isoBombora()
  const GLOW = glowSprite(24, 'rgba(255,214,90,1)'), GLOW_STEP = glowSprite(10, 'rgba(255,190,60,1)')

  let world = null, trailLayer = null, list = [], pins = [], clay = new Map(), wins = []
  let here = o.start ?? 4, pos = front(here), dir = 1, walked = 0, walk = null
  const been = [here], prints = [], marks = {}, lit = new Map(), legs = []
  let lampsOn = 0, lampsTo = 0, dusk = o.evening ? 1 : 0, duskTo = dusk, garland = o.evening ? 1 : 0, garlandTo = garland, huh = 0
  const W = { kind: 'walker', x0: 0, x1: 0, y0: 0, y1: 0, bias: 0.4 }
  const lotOf = n => { const i = n % 3, j = Math.floor(n / 3); return { lx0: i * B + HW + SW, ly0: j * B + HW + SW, lx1: (i + 1) * B - HW - SW, ly1: (j + 1) * B - HW - SW } }

  // «дом»: старый батумский дом с черепицей в юго-восточном углу участка, дерево во дворе
  function homeItems(n) {
    const { lx0, ly0, lx1, ly1 } = lotOf(n)
    const b = { x0: lx1 - 44, y0: ly1 - 32, x1: lx1 - 2, y1: ly1 - 2, h: 2 * FH, color: '#F5C9A8', roof: 'hip', roofColor: '#C9583A', old: true, shutter: '#2E8B57', wood: true, chimney: true }
    const box = { kind: 'box', ...b, hz: b.h + 16, blk: n, fp: b, paint: (g, cam) => paintBox(g, cam, b) }
    const tree = (x, y, r) => ({ kind: 'tree', x0: x - r * .5, x1: x + r * .5, y0: y - r * .5, y1: y + r * .5, hz: r * 3.6, r, x, y, blk: n, paint: (g, cam) => paintTree(g, cam, x, y, r) })
    return [box, tree(lx0 + 14, ly0 + 14, 8), tree(lx0 + 12, ly1 - 12, 7)]
  }
  const sprite = (it, cam, dpr) => {
    it.fr = frameOf(cam, it)
    const [x0, y0, x1, y1] = it.fr, c = newCanvas((x1 - x0) * dpr, (y1 - y0) * dpr), g = c.getContext('2d')
    if (g) { g.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr); it.paint(g, cam) }
    it.spr = c
  }
  // «глиняный» спрайт непройденного квартала: тот же силуэт, залитый светлой глиной (рисуется один раз)
  const clayOf = spr => {
    const c = newCanvas(spr.width, spr.height), g = c.getContext('2d')
    if (g) { g.drawImage(spr, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = CLAY; g.fillRect(0, 0, c.width, c.height) }
    return c
  }
  // окна дома места на экране: четырёхугольники южной и восточной стены (как их рисует paintBox)
  function windowsOf(fp, cam) {
    const out = [], { x0, y0, x1, y1, h } = fp, floors = Math.max(1, Math.round(h / FH)), sw = x1 - x0, ew = y1 - y0
    const ns = Math.max(1, Math.floor(sw / 10)), ne = Math.max(1, Math.floor(ew / 10))
    for (let f = fp.shop ? 1 : 0; f < floors; f++) {
      const z0 = f * FH + (fp.columns ? 4 : 3.5), z1 = f * FH + 9
      if (!fp.columns) for (let k = 0; k < ns; k++) { const u0 = x0 + (k + .25) * sw / ns, u1 = x0 + (k + .75) * sw / ns; out.push([cam.P(u0, y1, z0), cam.P(u1, y1, z0), cam.P(u1, y1, z1), cam.P(u0, y1, z1)]) }
      for (let k = 0; k < ne; k++) { const u0 = y0 + (k + .25) * ew / ne, u1 = y0 + (k + .75) * ew / ne; out.push([cam.P(x1, u0, z0), cam.P(x1, u1, z0), cam.P(x1, u1, z1), cam.P(x1, u0, z1)]) }
    }
    if (fp.shop) out.push([cam.P(x0 + 2.5, y1, 1.5), cam.P(x1 - 2.5, y1, 1.5), cam.P(x1 - 2.5, y1, 8), cam.P(x0 + 2.5, y1, 8)])
    return out
  }

  function placeButtons() {
    world.shapes.forEach((sh, i) => {
      const xs = sh.map(p => p[0]), ys = sh.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys)
      Object.assign(blks[i].style, { left: x0 + 'px', top: y0 + 'px', width: Math.max(...xs) - x0 + 'px', height: Math.max(...ys) - y0 + 'px',
        clipPath: `polygon(${sh.map(q => `${(q[0] - x0).toFixed(1)}px ${(q[1] - y0).toFixed(1)}px`).join(',')})` })
    })
    // ближние к зрителю кварталы — позже в DOM: их нажатие «сверху», как и дома
    blks.slice().sort((a, b) => (+a.dataset.i % 3) + Math.floor(+a.dataset.i / 3) - (+b.dataset.i % 3) - Math.floor(+b.dataset.i / 3)).forEach(b => host.append(b))
  }

  // след — на земле: тёплое пятно и отпечаток, один раз в свой слой
  function stamp(p) {
    const tg = trailLayer?.getContext('2d'); if (!tg || !world) return
    const { cam, dpr } = world, [X, Y] = cam.P(p[0], p[1]), r = 1.9 * cam.s + 0.9
    tg.setTransform(dpr, 0, 0, dpr, 0, 0)
    tg.globalAlpha = 0.85; tg.drawImage(GLOW_STEP, X - r * 3.2, Y - r * 3.2 * cam.SIN, r * 6.4, r * 6.4 * cam.SIN); tg.globalAlpha = 1
    tg.fillStyle = '#F28A1E'; tg.strokeStyle = 'rgba(122,69,23,.9)'; tg.lineWidth = 0.8
    tg.beginPath(); tg.ellipse(X, Y, r, r * cam.SIN, 0, 0, 7); tg.fill(); tg.stroke()
    tg.fillStyle = '#FFE08A'; tg.beginPath(); tg.ellipse(X - r * .2, Y - r * .2 * cam.SIN, r * .45, r * .45 * cam.SIN, 0, 0, 7); tg.fill()
  }
  function step(p, d) {
    // отпечатки — по очереди слева и справа от линии пути; каждый — тихий щелчок
    const n = prints.length, side = n % 2 ? 1 : -1, q = [p[0] - d[1] * 1.7 * side, p[1] + d[0] * 1.7 * side]
    prints.push(q); if (prints.length > 400) prints.shift()
    stamp(q); if (n % 2 === 0) fx?.tick()
  }

  // гирлянда вдоль ломаной на высоте фонаря: лампочки зажигаются по очереди (u — доля горящих)
  function drawGarland(g, cam, pts, u, z = 22) {
    let n = 0
    const total = pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0)
    const all = Math.max(1, Math.round(total / 13))
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 1) continue
      const spans = Math.max(1, Math.round(len / 52))
      for (let sI = 0; sI < spans; sI++) {
        const p0 = [a[0] + (b[0] - a[0]) * sI / spans, a[1] + (b[1] - a[1]) * sI / spans], p1 = [a[0] + (b[0] - a[0]) * (sI + 1) / spans, a[1] + (b[1] - a[1]) * (sI + 1) / spans]
        const A0 = cam.P(p0[0], p0[1], z), A1 = cam.P(p1[0], p1[1], z), sag = 5 * cam.s
        const at = t => [A0[0] + (A1[0] - A0[0]) * t, A0[1] + (A1[1] - A0[1]) * t + Math.sin(t * Math.PI) * sag]
        // столбики
        g.strokeStyle = INK; g.lineWidth = 1.2
        for (const q of [p0, p1]) { const f = cam.P(q[0], q[1]), t = cam.P(q[0], q[1], z); g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(t[0], t[1]); g.stroke() }
        g.lineWidth = 1; g.beginPath(); for (let k = 0; k <= 8; k++) { const q = at(k / 8); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]) } g.stroke()
        const nb = Math.max(2, Math.round(len / spans / 13))
        for (let k = 0; k < nb; k++) {
          const q = at((k + 0.5) / nb), on = n < u * all; n++
          if (on) { g.globalAlpha = 0.55; g.drawImage(GLOW, q[0] - 7, q[1] - 5, 14, 14); g.globalAlpha = 1 }
          g.fillStyle = on ? BULBS[n % 4] : '#CFC3A8'; g.beginPath(); g.arc(q[0], q[1] + 2, 2.3, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.7; g.stroke()
        }
      }
    }
  }
  // улицы с гирляндами (награда уроков 11–15): два ряда и два столбца тротуаров
  const STREETS = [
    [[HW + SW, 2 * B - HW - SW / 2], [3 * B - HW - SW, 2 * B - HW - SW / 2]],
    [[2 * B - HW - SW / 2, HW + SW], [2 * B - HW - SW / 2, 3 * B - HW - SW]],
    [[HW + SW, B - HW - SW / 2], [3 * B - HW - SW, B - HW - SW / 2]],
    [[B - HW - SW / 2, HW + SW], [B - HW - SW / 2, 3 * B - HW - SW]],
  ]

  const cmpDepth = (a, b) => {
    if (a.x1 <= b.x0) return -1; if (b.x1 <= a.x0) return 1
    if (a.y1 <= b.y0) return -1; if (b.y1 <= a.y0) return 1
    return (a.x0 + a.x1 + a.y0 + a.y1 + (a.bias || 0)) - (b.x0 + b.x1 + b.y0 + b.y1 + (b.bias || 0))
  }

  const scene = createScene(host, {
    reduced, className: 'dio',
    layout(size) {
      world = buildWorld(size.W, size.H, size.dpr, places)
      const cam = world.cam
      const home = places.indexOf('home'), extra = home >= 0 ? homeItems(home) : []
      extra.forEach(it => sprite(it, cam, size.dpr))
      list = sortDepth([...world.live, ...extra])
      // вывески: у «дома» — над крышей своего дома
      pins = world.pins.map((p, n) => {
        if (n !== home) return { ...p, at: [...p.at] }
        const fp = extra[0].fp, at = cam.P((fp.x0 + fp.x1) / 2, (fp.y0 + fp.y1) / 2, extra[0].hz); at[1] -= 5 + p.R
        return { ...p, fp, at }
      })
      clay = new Map(); wins = []
      for (const it of list) if (it.blk >= 0 && !painted.has(it.blk) && it.spr) clay.set(it, clayOf(it.spr))
      pins.forEach((p, n) => { wins[n] = p.fp ? windowsOf(p.fp, cam) : null })
      trailLayer = newCanvas(size.W * size.dpr, size.H * size.dpr)
      prints.forEach(stamp)
      placeButtons()
    },
    // неподвижное: земля и «глина» непройденных кварталов — один раз в слой
    paint(g, size) {
      if (!world) return
      const cam = world.cam
      g.drawImage(world.ground, -PAN, -VM, size.W + 2 * PAN, size.H + 2 * VM)
      for (let n = 0; n < 9; n++) {
        if (painted.has(n)) continue
        const i = n % 3, j = Math.floor(n / 3), q = [[i * B + HW, j * B + HW], [(i + 1) * B - HW, j * B + HW], [(i + 1) * B - HW, (j + 1) * B - HW], [i * B + HW, (j + 1) * B - HW]].map(([x, y]) => cam.P(x, y))
        g.fillStyle = CLAY_LOT; g.beginPath(); q.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill()
      }
    },
    frame(g, dt, time, size) {
      if (!world) return false
      const cam = world.cam
      let moving = false
      if (walk) {
        let left = 62 * dt
        while (walk && left > 0) {
          const to = walk.pts[walk.k], dx = to[0] - pos[0], dy = to[1] - pos[1], len = Math.hypot(dx, dy)
          if (len <= left) { pos = [...to]; left -= len; walk.k++; if (walk.k >= walk.pts.length) { const r = walk.resolve; walk = null; r() } continue }
          const d = [dx / len, dy / len]
          dir = isoDir(d[0], d[1]); pos = [pos[0] + d[0] * left, pos[1] + d[1] * left]; walked += left; left = 0
          if (walked >= prints.length * 6.5 + 6.5) step(pos, d)
        }
        moving = true
      }
      const ease = (v, to, sp) => v === to ? v : v + Math.sign(to - v) * Math.min(Math.abs(to - v), reduced ? 1 : dt * sp)
      dusk = ease(dusk, duskTo, 0.8); garland = ease(garland, garlandTo, 0.42); lampsOn = ease(lampsOn, lampsTo, 1.6)
      if (dusk !== duskTo || garland !== garlandTo || lampsOn !== lampsTo) moving = true

      if (trailLayer) g.drawImage(trailLayer, 0, 0, size.W, size.H)
      W.x0 = pos[0] - 1.5; W.x1 = pos[0] + 1.5; W.y0 = pos[1] - 1.5; W.y1 = pos[1] + 1.5
      // Бомбора встаёт в готовый порядок по глубине (список домов отсортирован один раз)
      let k = list.length; while (k > 0 && cmpDepth(list[k - 1], W) > 0) k--
      const [BX, BY] = cam.P(pos[0], pos[1])
      for (let n = 0; n <= list.length; n++) {
        if (n === k) bom.draw(g, BX, BY, dir, walk ? Math.floor(walked / 5) % 2 : 0, cam.s * 1.45)
        const it = list[n]; if (!it?.spr) continue
        g.drawImage(clay.get(it) ?? it.spr, it.fr[0], it.fr[1], it.fr[2] - it.fr[0], it.fr[3] - it.fr[1])
        // свет в окнах — сразу поверх своего дома
        if (it.kind === 'box' && it.blk >= 0 && lit.has(it.blk) && wins[it.blk]) {
          const t = lit.get(it.blk), a = Math.min(1, (time - t) * 2.2); if (a < 1) moving = true
          g.fillStyle = '#FFE08A'; g.strokeStyle = '#B36E06'; g.lineWidth = 0.6
          wins[it.blk].forEach((q, w) => { const al = Math.max(0, Math.min(1, a * wins[it.blk].length - w)); if (al <= 0) return; g.globalAlpha = al; g.beginPath(); q.forEach((p, m) => m ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke() })
          g.globalAlpha = 1
        }
      }
      g.drawImage(world.over, -PAN, -VM, size.W + 2 * PAN, size.H + 2 * VM)

      // вечер — поверх города, под вывесками и огнями
      if (dusk > 0) { g.globalAlpha = dusk * 0.4; g.fillStyle = '#16244A'; g.fillRect(0, 0, size.W, size.H); g.globalAlpha = 1 }
      // огни горят и вечером: следы, окна, фонари
      if (dusk > 0 && trailLayer) { g.globalAlpha = dusk; g.drawImage(trailLayer, 0, 0, size.W, size.H); g.globalAlpha = 1 }
      if (dusk > 0) for (const [n] of lit) {
        const p = pins[n]
        if (wins[n]) { g.globalAlpha = dusk * 0.9; g.fillStyle = '#FFE9A6'; wins[n].forEach(q => { g.beginPath(); q.forEach((pt, m) => m ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1])); g.closePath(); g.fill() }); g.globalAlpha = 1 }
        const c = cam.P(p.x, p.y, 6); g.globalAlpha = dusk * 0.5; g.drawImage(GLOW, c[0] - 30, c[1] - 24, 60, 48); g.globalAlpha = 1
      }
      // парк и рынок без дома-коробки: вместо окон — тёплые огоньки у земли
      for (const [n, t] of lit) if (!wins[n]) {
        const p = pins[n], a = Math.min(1, (time - t) * 2.2); if (a < 1) moving = true
        ;[[-14, -8], [10, -12], [-4, 12], [16, 8]].forEach(([dx, dy]) => { const c = cam.P(p.x + dx, p.y + dy, 4); g.globalAlpha = a * 0.9; g.drawImage(GLOW, c[0] - 9, c[1] - 9, 18, 18); g.globalAlpha = a; g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(c[0], c[1], 2, 0, 7); g.fill() })
        g.globalAlpha = 1
      }
      // фонари вдоль пройденного пути (серия из трёх)
      if (lampsOn > 0) for (const n of new Set(been)) {
        const i = n % 3, j = Math.floor(n / 3), c = cam.P(i * B + B - HW - 4, j * B + HW + (B - 2 * HW) * .5, 25)
        g.globalAlpha = lampsOn * 0.9; g.drawImage(GLOW, c[0] - 16, c[1] - 16, 32, 32); g.globalAlpha = 1
        g.fillStyle = '#FFF2B0'; g.beginPath(); g.arc(c[0], c[1], 2.8 * cam.s, 0, 7); g.fill()
      }
      // гирлянды: на улицах (прогресс по модулю) и по пути дня (конец шага)
      for (let s = 0; s < streets; s++) drawGarland(g, cam, STREETS[s], 1)
      if (garland > 0 && legs.length) drawGarland(g, cam, legs, garland, 26)

      // вывески мест — верхний слой
      pins.forEach((p, n) => {
        let [X, Y] = p.at; const R = p.R, m = marks[n]
        if (m && !reduced) { const u = (time - m.t) / 0.45; if (u < 1) { moving = true; if (m.kind === 'bad') X += Math.sin(u * Math.PI * 6) * 4 * (1 - u); else Y -= Math.sin(u * Math.PI) * 7 } }
        X = Math.max(R + 3, Math.min(size.W - R - 3, X))
        const ok = m?.kind === 'ok' || lit.has(n)
        g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.at[0], Y + R); g.lineTo(p.at[0], p.at[1] + R + 5); g.stroke()
        g.fillStyle = 'rgba(21,16,10,.25)'; g.beginPath(); g.arc(X + 1, Y + 2, R, 0, 7); g.fill()
        g.fillStyle = ok ? '#D8ECD3' : '#FFFDF6'; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill()
        g.lineWidth = ok ? 2.6 : 1.8; g.strokeStyle = ok ? '#2E8B57' : INK; g.stroke()
        const img = imgs[n]
        if (img?.complete && img.naturalWidth) g.drawImage(img, X - R * 0.78, Y - R * 0.78, R * 1.56, R * 1.56)
      })
      // «?» над Бомборой: не тот дом
      if (huh > 0) {
        const u = (time - huh) / 1.1
        if (u < 1) {
          moving = true
          const y = BY - 62 * cam.s - Math.sin(Math.min(1, u * 3) * Math.PI / 2) * 6, a = u > 0.75 ? (1 - u) * 4 : 1
          g.globalAlpha = a; g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(BX + 9, y, 9, 0, 7); g.fill(); g.stroke()
          g.fillStyle = '#1B5FB0'; g.font = `800 13px 'Manrope', system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', BX + 9, y + 0.5); g.globalAlpha = 1
        } else huh = 0
      }
      return moving
    },
  })
  const rewards = makeRewards(scene, { fx })
  imgs.forEach(im => { im.onload = () => scene.touch() })
  const pinAt = i => [pins[i].at[0], pins[i].at[1]]
  const sleep = ms => new Promise(r => setTimeout(r, ms / (typeof window !== 'undefined' && window.__fast ? 3 : 1)))

  const api = {
    el: host, blks,
    async walkTo(i) {
      while (walk) await sleep(40)
      if (i === here) return
      const pts = route(here, i)
      legs.push(...(legs.length ? pts.slice(1) : pts))
      here = i; been.push(i)
      if (reduced) {
        // без проходки: следы ложатся сразу, Бомбора встаёт у места
        for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; for (let s = 6.5; s < len; s += 6.5) step([a[0] + d[0] * s, a[1] + d[1] * s], d); dir = isoDir(d[0], d[1]) }
        pos = [...pts[pts.length - 1]]; scene.touch(); return
      }
      await new Promise(resolve => { walk = { pts, k: 1, resolve }; scene.touch() })
    },
    at: () => here,
    mark(i, kind) { marks[i] = { kind, t: scene.time() }; scene.touch() },
    puzzled() { huh = scene.time() || 0.001; scene.touch() },
    light(i) { if (!lit.has(i)) lit.set(i, scene.time()); rewards.bloom(...pinAt(i)); scene.touch() },
    lamps() { lampsTo = 1; scene.touch() },
    async finale() {
      duskTo = 1; garlandTo = 1; lampsTo = 1; scene.touch()
      if (reduced) return
      // три залпа над морем — в верхней трети сцены
      const { W: w, H: h } = scene.size
      for (const [u, v, u2, v2] of [[0.28, 0.2, 0.74, 0.3], [0.7, 0.14, 0.2, 0.34], [0.5, 0.24, 0.84, 0.16]]) { await sleep(520); rewards.fireworks(w * u, h * v); rewards.fireworks(w * u2, h * v2) }
      await sleep(1100)
    },
    pose: () => ({ at: here, x: pos[0], y: pos[1], walking: !!walk }),
    state: () => ({ been: [...been], lit: [...lit.keys()], lamps: lampsTo > 0, dusk: duskTo, painted: [...painted], prints: prints.length }),
    destroy() { scene.destroy() },
  }
  return api
}
