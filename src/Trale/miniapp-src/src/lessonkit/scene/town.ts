// @ts-nocheck
// Город уроков: тот же Батуми 3×3, что у такси в «По городу» (те же дома, вывески и камера), но по нему может идти
// Бомбора и оставлять следы. actor: 'taxi' — прежняя сцена такси как есть (makeTaxiScene), 'walker' — Бомбора пешком,
// null — просто город с нажимаемыми кварталами. Один холст, земля и следы — слоями, кадр идёт только пока Бомбора идёт.
import { B, HW, SW, PAN, VM, buildWorld, iconImage, makeTaxiScene, newCanvas, sortDepth } from '../../city/diorama'
import { isoBombora, isoDir } from '../puppets'
import { createScene } from './iso'
import type { TownOpts, TownScene } from './types'

const INK = '#15100A'
/** Где Бомбора стоит у места n (0…8): середина южного тротуара квартала. */
export const townFront = (n: number): [number, number] => [(n % 3) * B + B / 2, (Math.floor(n / 3) + 1) * B - HW - SW / 2]
/** Путь по тротуарам от места a к месту b: вдоль своей улицы, по восточному тротуару до нужного ряда, вдоль него. */
export function townRoute(a: number, b: number): [number, number][] {
  const A = townFront(a), Z = townFront(b)
  if (a === b) return [A]
  if (A[1] === Z[1]) return [A, Z]
  const xe = ((a % 3) + 1) * B - HW - SW / 2
  return [A, [xe, A[1]], [xe, Z[1]], Z]
}

export function makeTownScene(host: HTMLElement, o: TownOpts & { actor: 'taxi' }): ReturnType<typeof makeTaxiScene>
export function makeTownScene(host: HTMLElement, o: TownOpts): TownScene
export function makeTownScene(host, o) {
  const { places, icons, labels = null, names = [], actor = null, reduced = false } = o
  if (actor === 'taxi') return makeTaxiScene(host, { places, icons, labels, names, car: o.car, reduced })

  const imgs = icons.map(iconImage)
  const blks = places.map((k, i) => { const b = document.createElement('button'); b.className = 'lk-lot'; b.dataset.i = String(i); b.dataset.k = k; b.setAttribute('aria-label', names[i] ?? k); return b })
  host.classList.add('lk-town'); host.append(...blks)
  const KA = `800 11px 'Noto Sans Georgian', 'Manrope', sans-serif`, TR = `700 8.5px 'Manrope', 'Noto Sans Georgian', sans-serif`
  const bom = actor === 'walker' ? isoBombora() : null
  let world = null, trailLayer = null
  let here = o.start ?? 4, pos = townFront(here), dir = 1, walked = 0, walk = null
  const been = [here], prints = [], marks = {}
  const W = { kind: 'walker', x0: 0, x1: 0, y0: 0, y1: 0, bias: 0.4 }

  const pinWidth = (g, n) => {
    const R = world.pins[n].R, lab = labels?.[n]
    if (!lab) return 2 * R
    g.font = KA; const w1 = g.measureText(lab[0]).width; g.font = TR; const w2 = g.measureText(lab[1]).width
    return 2 * R + Math.max(w1, w2) + 9
  }
  const pinX = (p, w, Wd) => Math.max(w / 2 + 3, Math.min(Wd - w / 2 - 3, p.at[0]))

  function placeButtons() {
    world.shapes.forEach((sh, i) => {
      const xs = sh.map(p => p[0]), ys = sh.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys)
      Object.assign(blks[i].style, { left: x0 + 'px', top: y0 + 'px', width: Math.max(...xs) - x0 + 'px', height: Math.max(...ys) - y0 + 'px',
        clipPath: `polygon(${sh.map(q => `${(q[0] - x0).toFixed(1)}px ${(q[1] - y0).toFixed(1)}px`).join(',')})` })
    })
    // ближние к зрителю кварталы — позже в DOM: их нажатие «сверху», как и дома
    blks.slice().sort((a, b) => world.pins[+a.dataset.i].i + world.pins[+a.dataset.i].j - world.pins[+b.dataset.i].i - world.pins[+b.dataset.i].j).forEach(b => host.append(b))
  }
  // след — на земле: рисуется один раз в свой слой
  function stamp(p) {
    const tg = trailLayer?.getContext('2d'); if (!tg || !world) return
    const { cam, dpr } = world, [X, Y] = cam.P(p[0], p[1])
    tg.setTransform(dpr, 0, 0, dpr, 0, 0); tg.fillStyle = 'rgba(42,31,24,.5)'
    tg.beginPath(); tg.ellipse(X, Y, 1.9 * cam.s + 0.6, (1.9 * cam.s + 0.6) * cam.SIN, 0, 0, 7); tg.fill()
  }
  function step(p, d) {
    // отпечатки — по очереди слева и справа от линии пути
    const n = prints.length, side = n % 2 ? 1 : -1, off = [-d[1] * 1.7 * side, d[0] * 1.7 * side]
    const q = [p[0] + off[0], p[1] + off[1]]
    prints.push(q); if (prints.length > 400) prints.shift()
    stamp(q)
  }

  const scene = createScene(host, {
    reduced, className: 'dio',
    layout(size) {
      world = buildWorld(size.W, size.H, size.dpr, places)
      trailLayer = newCanvas(size.W * size.dpr, size.H * size.dpr)
      prints.forEach(stamp)
      placeButtons()
    },
    frame(g, dt, time, size) {
      if (!world) return false
      const cam = world.cam
      if (walk) {
        let left = 62 * dt
        while (walk && left > 0) {
          const to = walk.pts[walk.k], dx = to[0] - pos[0], dy = to[1] - pos[1], len = Math.hypot(dx, dy)
          if (len <= left) { pos = [...to]; left -= len; walk.k++; if (walk.k >= walk.pts.length) { const r = walk.resolve; walk = null; r() } continue }
          const d = [dx / len, dy / len]
          dir = isoDir(d[0], d[1]); pos = [pos[0] + d[0] * left, pos[1] + d[1] * left]; walked += left; left = 0
          if (walked >= prints.length * 6.5 + 6.5) step(pos, d)
        }
      }
      g.drawImage(world.ground, -PAN, -VM, size.W + 2 * PAN, size.H + 2 * VM)
      if (trailLayer) g.drawImage(trailLayer, 0, 0, size.W, size.H)
      let list = world.live
      if (bom) { W.x0 = pos[0] - 1.5; W.x1 = pos[0] + 1.5; W.y0 = pos[1] - 1.5; W.y1 = pos[1] + 1.5; list = sortDepth([...world.live, W]) }
      for (const it of list) {
        if (it === W) { const [X, Y] = cam.P(pos[0], pos[1]); bom.draw(g, X, Y, dir, walk ? Math.floor(walked / 5) % 2 : 0, cam.s * 0.9); continue }
        if (it.spr) g.drawImage(it.spr, it.fr[0], it.fr[1], it.fr[2] - it.fr[0], it.fr[3] - it.fr[1])
      }
      g.drawImage(world.over, -PAN, -VM, size.W + 2 * PAN, size.H + 2 * VM)
      // вывески мест — верхний слой
      let anim = false
      world.pins.forEach((p, n) => {
        let [X, Y] = p.at; const R = p.R, m = marks[n], w = pinWidth(g, n), lab = labels?.[n]
        if (m && !reduced) { const u = (time - m.t) / 0.45; if (u < 1) { anim = true; if (m.kind === 'bad') X += Math.sin(u * Math.PI * 6) * 4 * (1 - u); else Y -= Math.sin(u * Math.PI) * 7 } }
        X += pinX(p, w, size.W) - p.at[0]
        const x0 = X - w / 2, ok = m?.kind === 'ok'
        g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.at[0], Y + R); g.lineTo(p.at[0], p.at[1] + R + 5); g.stroke()
        g.fillStyle = 'rgba(21,16,10,.25)'; g.beginPath(); g.roundRect(x0 + 1, Y - R + 2, w, 2 * R, R); g.fill()
        g.fillStyle = ok ? '#D8ECD3' : '#FFFDF6'; g.beginPath(); g.roundRect(x0, Y - R, w, 2 * R, R); g.fill()
        g.lineWidth = ok ? 2.6 : 1.8; g.strokeStyle = ok ? '#2E8B57' : INK; g.stroke()
        const img = imgs[n]
        if (img?.complete && img.naturalWidth) g.drawImage(img, x0 + R - R * 0.78, Y - R * 0.78, R * 1.56, R * 1.56)
        if (lab) { g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = INK; g.font = KA; g.fillText(lab[0], x0 + 2 * R + 1, Y + 1); g.fillStyle = '#7A6B52'; g.font = TR; g.fillText(lab[1], x0 + 2 * R + 1, Y + 10) }
      })
      return !!walk || anim
    },
  })
  imgs.forEach(im => { im.onload = () => scene.touch() })
  if (typeof document !== 'undefined' && document.fonts?.load) document.fonts.load(`800 11px 'Noto Sans Georgian'`, 'ა').then(() => scene.touch()).catch(() => {})

  return {
    el: host, blks, scene,
    async walkTo(i) {
      while (walk) await new Promise(r => setTimeout(r, 40))
      if (i === here || !bom) { here = i; return }
      const pts = townRoute(here, i)
      here = i; been.push(i)
      if (reduced) {
        // без проходки: следы ложатся сразу, Бомбора встаёт у места
        for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; for (let s = 6.5; s < len; s += 6.5) step([a[0] + d[0] * s, a[1] + d[1] * s], d); dir = isoDir(d[0], d[1]) }
        pos = [...pts[pts.length - 1]]; scene.touch(); return
      }
      await new Promise(resolve => { walk = { pts, k: 1, resolve }; scene.touch() })
    },
    at: () => here,
    trail: () => [...been],
    clearTrail() { prints.length = 0; walked = 0; been.length = 0; been.push(here); const s = scene.size; trailLayer = newCanvas(s.W * s.dpr, s.H * s.dpr); scene.touch() },
    mark(i, kind) { marks[i] = { kind, t: scene.time() }; scene.touch() },
    pinAt: i => (world ? [world.pins[i].at[0], world.pins[i].at[1]] : [0, 0]),
    destroy() { scene.destroy() },
  }
}
