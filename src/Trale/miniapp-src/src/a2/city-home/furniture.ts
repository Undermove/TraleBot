// @ts-nocheck — рисование мебели «пером»: одно и то же для холста сцены и для SVG-картинок модуля.
// Вещь в изометрии: стол, стул, кровать, диван, телевизор, холодильник, шкаф, лампа; большая или маленькая,
// новая (блик) или старая (выцвела, трещинка). Сцена (scene.ts) и картинки (art.ts) рисуют одинаково.

export const DIM = { table: [1.15, 0.8, 0.72], chair: [0.5, 0.5, 0.95], bed: [1.05, 1.6, 0.75], sofa: [1.5, 0.7, 0.8], tv: [0.95, 0.34, 1.05], fridge: [0.62, 0.6, 1.55], wardrobe: [1.0, 0.5, 1.6], lamp: [0.4, 0.4, 1.3] }
export const PAL = {
  table: { top: '#E9BC84', left: '#C98F4E', right: '#A9703A' },
  chair: { top: '#F2A35E', left: '#D9803A', right: '#B5632A' },
  bed: { top: '#E7EEF6', left: '#C9D5E2', right: '#A9B8C9', cover: '#1B5FB0', coverL: '#154C8E', frame: '#A9703A' },
  sofa: { top: '#E8566E', left: '#C93B53', right: '#A52C41' },
  tv: { top: '#3B3F46', left: '#2A2D33', right: '#1F2126', stand: '#C98F4E' },
  fridge: { top: '#FFFFFF', left: '#EEF1F4', right: '#D3D9E0' },
  wardrobe: { top: '#D9A066', left: '#B9783A', right: '#94602C' },
  lamp: { top: '#FFE9A6', left: '#F5B820', right: '#D99A0E' },
}
export const EDGE = '#3A2412'
const lerp = (a, b, t) => a + (b - a) * t

/** Выцветший цвет для «старой» вещи. */
export function fade(hex, k = 0.42) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = (r + g + b) / 3
  const f = c => Math.round(lerp(c, m * 0.92 + 18, k)).toString(16).padStart(2, '0')
  return '#' + f(r) + f(g) + f(b)
}

export interface Pen {
  /** Многоугольник по точкам экрана. */
  poly(pts: number[][], fill: string | null, stroke?: string | null, lw?: number, alpha?: number): void
  /** Эллипс (блик). */
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, fill: string, alpha?: number): void
}
export interface ThingDraw { k: string; big?: boolean; old?: boolean }

/** Нарисовать вещь пером. P — мир → экран, unit — пикселей на единицу мира, z — высота над полом (падение), lit — свет в комнате. */
export function drawThing(pen: Pen, P, t: ThingDraw, x: number, y: number, unit: number, z = 0, sq = 1, lit = false) {
  const k = t.big === false ? 0.72 : 1
  const tall = t.k === 'lamp' || t.k === 'fridge' || t.k === 'wardrobe'
  const [w0, d0, h0] = DIM[t.k], w = w0 * k, d = d0 * k, h = h0 * (tall ? (t.big === false ? 0.78 : 1) : k) * sq
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2
  const p = PAL[t.k], c = t.old ? Object.fromEntries(Object.entries(p).map(([key, v]) => [key, fade(v)])) : p
  const box = (a0, b0, a1, b1, z0, z1, col, lw = 1) => {
    pen.poly([P(a0, b1, z0), P(a1, b1, z0), P(a1, b1, z1), P(a0, b1, z1)], col.left, EDGE, lw)
    pen.poly([P(a1, b0, z0), P(a1, b1, z0), P(a1, b1, z1), P(a1, b0, z1)], col.right, EDGE, lw)
    pen.poly([P(a0, b0, z1), P(a1, b0, z1), P(a1, b1, z1), P(a0, b1, z1)], col.top, EDGE, lw)
  }
  const line = (pts, col, lw) => pen.poly(pts, null, col, lw)
  // тень
  pen.poly([P(x0 - 0.06, y0 - 0.02), P(x1 + 0.08, y0 - 0.02), P(x1 + 0.08, y1 + 0.1), P(x0 - 0.06, y1 + 0.1)], '#2A1A0C', null, 0, 0.18 * Math.max(0, 1 - z / 2))
  const Z = z
  switch (t.k) {
    case 'table': {
      const l = 0.08
      for (const [lx, ly] of [[x0 + 0.05, y0 + 0.05], [x1 - 0.05 - l, y0 + 0.05], [x0 + 0.05, y1 - 0.05 - l], [x1 - 0.05 - l, y1 - 0.05 - l]]) box(lx, ly, lx + l, ly + l, Z, Z + h - 0.08, c)
      box(x0, y0, x1, y1, Z + h - 0.08, Z + h, c)
      break
    }
    case 'chair': {
      const l = 0.06
      for (const [lx, ly] of [[x0 + 0.04, y0 + 0.04], [x1 - 0.04 - l, y0 + 0.04], [x0 + 0.04, y1 - 0.04 - l], [x1 - 0.04 - l, y1 - 0.04 - l]]) box(lx, ly, lx + l, ly + l, Z, Z + h * 0.45, c)
      box(x0, y0, x1, y0 + 0.08, Z + h * 0.45, Z + h, c)
      box(x0, y0, x1, y1, Z + h * 0.45, Z + h * 0.52, c)
      break
    }
    case 'bed': {
      const fr = { top: c.frame, left: c.frame, right: fade(c.frame, 0.3) }
      box(x0, y0, x1, y0 + 0.1, Z, Z + h, fr)
      box(x0, y0 + 0.1, x1, y1, Z, Z + h * 0.36, fr)
      box(x0 + 0.04, y0 + 0.1, x1 - 0.04, y1 - 0.03, Z + h * 0.36, Z + h * 0.52, c)
      box(x0 + 0.12, y0 + 0.16, x1 - 0.12, y0 + 0.42, Z + h * 0.52, Z + h * 0.62, { top: '#FFFFFF', left: '#EDEFF3', right: '#D6DAE1' })
      box(x0 + 0.03, y0 + 0.62, x1 - 0.03, y1 - 0.02, Z + h * 0.52, Z + h * 0.58, { top: c.cover, left: c.coverL, right: c.coverL })
      break
    }
    case 'sofa': {
      box(x0, y0, x1, y1, Z, Z + h * 0.48, c)
      box(x0, y0, x1, y0 + 0.2, Z + h * 0.48, Z + h, c)
      box(x0, y0 + 0.2, x0 + 0.16, y1, Z + h * 0.48, Z + h * 0.72, c)
      box(x1 - 0.16, y0 + 0.2, x1, y1, Z + h * 0.48, Z + h * 0.72, c)
      const mid = (x0 + x1) / 2
      line([P(mid, y0 + 0.22, Z + h * 0.48), P(mid, y1, Z + h * 0.48)], fade(c.left, 0.2), 1.2)
      break
    }
    case 'tv': {
      box(x0, y0, x1, y1, Z, Z + 0.42, { top: c.stand, left: fade(c.stand, 0.1), right: fade(c.stand, 0.25) })
      const yy = (y0 + y1) / 2, mx = (x0 + x1) / 2
      box(mx - 0.05, yy - 0.05, mx + 0.05, yy + 0.05, Z + 0.42, Z + 0.46, c)
      box(x0 + 0.05, yy - 0.03, x1 - 0.05, yy + 0.03, Z + 0.46, Z + h, c)
      const on = lit && !t.old
      pen.poly([P(x0 + 0.1, yy + 0.031, Z + 0.52), P(x1 - 0.1, yy + 0.031, Z + 0.52), P(x1 - 0.1, yy + 0.031, Z + h - 0.06), P(x0 + 0.1, yy + 0.031, Z + h - 0.06)], on ? '#6FB6F0' : '#14161A', null)
      pen.poly([P(x0 + 0.16, yy + 0.032, Z + h - 0.12), P(x0 + 0.42, yy + 0.032, Z + h - 0.12), P(x0 + 0.3, yy + 0.032, Z + 0.62)], '#FFFFFF', null, 0, on ? 0.5 : 0.18)
      break
    }
    case 'fridge': {
      box(x0, y0, x1, y1, Z, Z + h, c)
      line([P(x0, y1 + 0.001, Z + h * 0.62), P(x1, y1 + 0.001, Z + h * 0.62)], '#8C97A6', 1.2)
      line([P(x1 - 0.1, y1 + 0.002, Z + h * 0.7), P(x1 - 0.1, y1 + 0.002, Z + h * 0.9)], '#5A6470', 2.4)
      line([P(x1 - 0.1, y1 + 0.002, Z + h * 0.3), P(x1 - 0.1, y1 + 0.002, Z + h * 0.52)], '#5A6470', 2.4)
      break
    }
    case 'wardrobe': {
      box(x0, y0, x1, y1, Z, Z + h, c)
      const mx = (x0 + x1) / 2
      line([P(mx, y1 + 0.001, Z + 0.08), P(mx, y1 + 0.001, Z + h - 0.08)], EDGE, 1.2)
      line([P(mx - 0.06, y1 + 0.002, Z + h * 0.5), P(mx - 0.06, y1 + 0.002, Z + h * 0.62)], '#F5D27A', 2.2)
      line([P(mx + 0.06, y1 + 0.002, Z + h * 0.5), P(mx + 0.06, y1 + 0.002, Z + h * 0.62)], '#F5D27A', 2.2)
      break
    }
    case 'lamp': {
      const dark = { top: '#5A3A1A', left: '#3A2412', right: '#2A1A0C' }
      box(x - 0.14, y - 0.14, x + 0.14, y + 0.14, Z, Z + 0.05, dark)
      box(x - 0.025, y - 0.025, x + 0.025, y + 0.025, Z + 0.05, Z + h * 0.75, dark)
      const [ax, ay] = P(x, y, Z + h), [bx, by] = P(x, y, Z + h * 0.72), r = 0.22 * unit
      pen.poly([[ax - r * 0.55, ay], [ax + r * 0.55, ay], [bx + r, by], [bx - r, by]], lit ? '#FFE07A' : c.left, EDGE, 1)
      break
    }
  }
  // «старая»: трещинка; «новая»: блик
  const [tx, ty] = P(x + w * 0.18, y + d * 0.5, Z + h)
  if (t.old) line([[tx - 5, ty - 1], [tx - 1, ty + 1.5], [tx + 3, ty - 1]], '#5A3A1A', 1)
  else pen.ellipse(tx - 4, ty - 1, 3.2, 1.1, -0.45, '#FFFFFF', 0.75)
}

/** Перо для холста. */
export const canvasPen = (g): Pen => ({
  poly(pts, fill, stroke = EDGE, lw = 1, alpha = 1) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    if (fill) g.closePath()
    const a = g.globalAlpha; g.globalAlpha = a * alpha
    if (fill) { g.fillStyle = fill; g.fill() }
    if (stroke && lw) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke() }
    g.globalAlpha = a
  },
  ellipse(x, y, rx, ry, rot, fill, alpha = 1) { const a = g.globalAlpha; g.globalAlpha = a * alpha; g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); g.globalAlpha = a },
})

/** Вещь как SVG 64×64 (картинка слова): та же изометрия, что в сцене. */
export function thingSvg(t: ThingDraw, name = t.k): string {
  const out: string[] = []
  const f = (n: number) => n.toFixed(1)
  const pen: Pen = {
    poly(pts, fill, stroke = EDGE, lw = 1, alpha = 1) {
      const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('') + (fill ? 'Z' : '')
      out.push(`<path d="${d}" fill="${fill ?? 'none'}"${stroke && lw ? ` stroke="${stroke}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${alpha < 1 ? ` opacity="${alpha.toFixed(2)}"` : ''}/>`)
    },
    ellipse(x, y, rx, ry, rot, fill, alpha = 1) { out.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${(rot * 57.3).toFixed(0)} ${f(x)} ${f(y)})" fill="${fill}" opacity="${alpha}"/>`) },
  }
  // камера под вещь: её габарит целиком в 64×64 с полями
  const k = t.big === false ? 0.72 : 1
  const [w0, d0, h0] = DIM[t.k], w = w0 * k, d = d0 * k, h = h0 * k
  const SIN = 0.56, COS = Math.sqrt(1 - SIN * SIN), A = Math.SQRT1_2
  const spanX = (w + d) * A, spanY = (w + d) * A * SIN + h * COS
  // маленькая вещь рисуется мельче: размер виден на картинке (большой стол и маленький стол рядом)
  const s = Math.min(52 / Math.max(spanX, 1.1), 50 / Math.max(spanY, 1.1)) * (t.big === false ? 0.74 : 1)
  const P = (x, y, z = 0) => [32 + (x - y) * A * s, 33 + h * COS * s / 2 + (x + y) * A * SIN * s - z * COS * s]
  drawThing(pen, P, t, 0, 0, s, 0, 1, true)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="ch-${name}">${out.join('')}</svg>`
}
