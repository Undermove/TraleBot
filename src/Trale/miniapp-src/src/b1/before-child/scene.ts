// @ts-nocheck
// Фирменная сцена модуля «В детстве» — «Фотоальбом» (план B1, раздел 5.1): стол под лампой, раскрытый альбом
// с уголками-держателями, справа — цветные фото «сейчас». Один холст (createScene): неподвижное (стол, альбом,
// вставленные фото, подписи) рисуется один раз в слой, в кадре — пылинки в луче лампы, блик по свежей карточке,
// переворот листа, закрытие альбома и тёплая вспышка лампы. Частиц не больше 24, без filter и теней на холсте.
// Сепия у фото «тогда» — SVG-фильтр внутри картинки (photo() из lessonkit/timeBadge), не canvas filter.
import { createScene, mulberry, sceneSpeed } from '../../lessonkit/scene/iso'
import type { Scene } from '../../lessonkit/scene/types'

const INK = '#2A1F18', PAPER = '#FBF4E2', PAPER2 = '#F1E6CB', LEATHER = '#7A2A22', LEATHER2 = '#5B1D17', GOLD = '#E8C25A'
export interface AlbumScene {
  scene: Scene
  /** Куда ляжет следующее фото «тогда» (CSS-пиксели относительно хоста). */
  slot(): { x: number; y: number; w: number; h: number }
  /** Куда ляжет следующее фото «сейчас» на столе. */
  table(): { x: number; y: number; w: number; h: number }
  /** Положить фото: в альбом (с подписью от руки) или на стол. */
  place(kind: 'album' | 'table', svg: string, caption?: string): void
  /** Перевернуть страницу (серия): на новом развороте ждут пустые рамки. */
  turn(): Promise<void>
  /** Конец шага: альбом закрывается, на обложке тиснение «Фото в альбоме: N», лампа теплеет. group — общая фотография (урок 15). */
  close(n: number, group?: string): Promise<void>
  /** Сколько страниц уже заполнено (по пройденным урокам) — толщина стопки слева. */
  pages: number
  destroy(): void
}

const imgCache = new Map<string, HTMLImageElement>()
function imageOf(svg: string, onload: () => void): HTMLImageElement {
  let im = imgCache.get(svg)
  if (im) { if (!im.complete) im.addEventListener('load', onload, { once: true }); return im }
  let s = svg.replace(/^\s*<svg\b/, (m) => m)
  if (!/xmlns=/.test(s.slice(0, 200))) s = s.replace(/^\s*<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg"')
  if (!/\swidth=/.test(s.slice(0, s.indexOf('>')))) s = s.replace(/^<svg\b/, '<svg width="160" height="160"')
  im = new Image(); im.decoding = 'async'
  im.addEventListener('load', onload, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
  imgCache.set(svg, im)
  return im
}

export function makeAlbumScene(host: HTMLElement, o: { pages: number; reduced?: boolean; frac?: number }): AlbumScene {
  const rnd = mulberry(7)
  // геометрия (считается в layout)
  let G = null
  let spread = [], tablePics = [], fresh = null, leaf = null, closing = null, warm = 0, warmTo = 0, closed = null, group = null
  const dust = Array.from({ length: 18 }, () => ({ x: rnd(), y: rnd(), v: 0.02 + rnd() * 0.04, a: rnd() * 6.28, r: 0.6 + rnd() * 1.1 }))
  const frac = o.frac ?? 0.66

  function geo(W, H) {
    const pad = 8, aw = Math.round(W * frac) - pad * 2, ah = Math.min(H - 18, Math.round(aw * 0.82))
    const ax = pad, ay = Math.max(10, Math.round((H - ah) / 2) + 4)
    const gut = ax + aw / 2, pw = aw / 2 - 6
    // по две рамки на странице, одна над другой
    const sw = Math.min(pw - 18, (ah - 56) / 2 * 1.05), sh = sw * 0.9
    const slots = []
    for (const side of [0, 1]) for (const row of [0, 1]) {
      const px = side ? gut + 6 : ax + 6
      const x = px + (pw - sw) / 2 + (side ? 2 : -2), y = ay + 10 + row * ((ah - 20) / 2) + ((ah - 20) / 2 - sh - 20) / 2
      slots.push({ x, y, w: sw, h: sh, rot: (rnd() - 0.5) * 0.06 })
    }
    const tx = Math.round(W * frac) + 4, tw = W - tx - 6
    return { W, H, ax, ay, aw, ah, gut, pw, slots, tx, tw, lamp: { x: W - Math.max(26, tw * 0.45), y: 0 } }
  }

  function paintDesk(g, { W, H }) {
    // стена и стол
    const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#3B2B22'); wall.addColorStop(1, '#5A3D2A'); g.fillStyle = wall; g.fillRect(0, 0, W, H)
    const top = g.createLinearGradient(0, H * 0.1, 0, H); top.addColorStop(0, '#B07A47'); top.addColorStop(1, '#8C5A31')
    g.fillStyle = top; g.fillRect(0, H * 0.06, W, H)
    // волокна дерева
    g.globalAlpha = 0.12; g.strokeStyle = '#3B2414'; g.lineWidth = 1
    for (let i = 0; i < 9; i++) { const y = H * 0.1 + i * H * 0.1; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 4, W * 0.6, y - 4, W, y + 2); g.stroke() }
    g.globalAlpha = 1
    // луч лампы
    const L = G.lamp, cone = g.createRadialGradient(L.x, L.y + 10, 4, L.x, L.y + H * 0.5, H * 0.95)
    cone.addColorStop(0, 'rgba(255,226,150,.55)'); cone.addColorStop(0.5, 'rgba(255,214,120,.18)'); cone.addColorStop(1, 'rgba(255,214,120,0)')
    g.fillStyle = cone; g.fillRect(0, 0, W, H)
  }
  function paintAlbum(g) {
    const { ax, ay, aw, ah, gut, pw } = G
    // тень альбома
    g.globalAlpha = 0.28; g.fillStyle = '#1A0F08'; g.beginPath(); g.ellipse(ax + aw / 2 + 4, ay + ah + 5, aw / 2 + 4, 8, 0, 0, 7); g.fill(); g.globalAlpha = 1
    // обложка
    g.fillStyle = LEATHER; g.strokeStyle = INK; g.lineWidth = 2.5
    rr(g, ax - 4, ay - 4, aw + 8, ah + 9, 8); g.fill(); g.stroke()
    // стопки листов: слева — пройденные уроки, справа — оставшиеся
    const L = Math.min(6, 1 + Math.round(o.pages / 3)), R = Math.max(1, 6 - L)
    for (let i = L; i > 0; i--) { g.fillStyle = i % 2 ? PAPER2 : '#E6D7B5'; rr(g, ax + 2 - i * 0.6, ay + 2 + i * 0.9, pw + 4, ah - 4, 4); g.fill() }
    for (let i = R; i > 0; i--) { g.fillStyle = i % 2 ? PAPER2 : '#E6D7B5'; rr(g, gut + 0 + i * 0.6, ay + 2 + i * 0.9, pw + 4, ah - 4, 4); g.fill() }
    // страницы
    for (const side of [0, 1]) {
      const x = side ? gut : ax + 2
      const pg = g.createLinearGradient(x, 0, x + pw + 4, 0)
      if (side) { pg.addColorStop(0, '#D9C9A6'); pg.addColorStop(0.12, PAPER); pg.addColorStop(1, PAPER2) } else { pg.addColorStop(0, PAPER2); pg.addColorStop(0.88, PAPER); pg.addColorStop(1, '#D9C9A6') }
      g.fillStyle = pg; g.strokeStyle = INK; g.lineWidth = 1.6; rr(g, x, ay, pw + 4, ah - 4, 4); g.fill(); g.stroke()
    }
    // корешок
    g.strokeStyle = 'rgba(42,31,24,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(gut + 1, ay + 3); g.lineTo(gut + 1, ay + ah - 7); g.stroke()
    // рамки и фото разворота
    G.slots.forEach((s, i) => {
      const p = spread[i]
      g.save(); g.translate(s.x + s.w / 2, s.y + s.h / 2); g.rotate(s.rot)
      if (p?.img?.complete && p.img.naturalWidth) {
        g.drawImage(p.img, -s.w / 2 - 4, -s.h / 2 - 6, s.w + 8, s.h + 10)
      } else {
        g.setLineDash([4, 3]); g.strokeStyle = 'rgba(122,84,40,.55)'; g.lineWidth = 1.4; g.strokeRect(-s.w / 2 + 3, -s.h / 2 + 3, s.w - 6, s.h - 6); g.setLineDash([])
      }
      // уголки-держатели
      g.fillStyle = '#2D201A'
      for (const [cx, cy, sx, sy] of [[-1, -1, 1, 1], [1, -1, -1, 1], [-1, 1, 1, -1], [1, 1, -1, -1]]) {
        const X = cx * s.w / 2, Y = cy * s.h / 2
        g.beginPath(); g.moveTo(X, Y); g.lineTo(X + sx * 11, Y); g.lineTo(X, Y + sy * 11); g.closePath(); g.fill()
      }
      g.restore()
      // подпись от руки
      if (p?.cap && p.t >= 1) caption(g, s, p.cap, 1)
    })
    if (group?.img?.complete) {
      const { gut: x, ay: y } = G
      g.save(); g.translate(x + pw / 2 + 4, y + ah / 2 - 2); g.rotate(0.03)
      g.drawImage(group.img, -pw / 2 + 2, -ah / 2 + 8, pw - 4, ah - 22); g.restore()
    }
  }
  function caption(g, s, text, a) {
    g.globalAlpha = a; g.fillStyle = '#4A2E18'; g.textAlign = 'center'; g.textBaseline = 'top'
    const max = s.w + 14, font = (px) => { g.font = `italic 600 ${px}px "Noto Sans Georgian", "BPG Glaho", sans-serif` }
    // длинная подпись — в две строки, каждая ужимается до ширины фото
    const words = text.split(' '), cut = Math.ceil(words.length / 2)
    let lines = [text]; font(10)
    if (g.measureText(text).width > max && words.length > 1) lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')]
    let size = 10; font(size)
    while (Math.max(...lines.map((l) => g.measureText(l).width)) > max && size > 6) { size -= 0.5; font(size) }
    lines.forEach((l, i) => g.fillText(l, s.x + s.w / 2, s.y + s.h + 3 + i * (size + 1)))
    g.globalAlpha = 1
  }
  function paintTable(g) {
    tablePics.forEach((p) => {
      if (!p.img.complete || !p.img.naturalWidth) return
      g.save(); g.translate(p.x + p.w / 2, p.y + p.h / 2); g.rotate(p.rot)
      g.globalAlpha = 0.3; g.fillStyle = '#1A0F08'; g.fillRect(-p.w / 2 + 3, -p.h / 2 + 4, p.w, p.h); g.globalAlpha = 1
      g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1.4; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h + 8); g.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h + 8)
      g.drawImage(p.img, -p.w / 2 + 3, -p.h / 2 + 3, p.w - 6, p.h - 4)
      g.restore()
    })
  }
  function paintLamp(g) {
    const { x } = G.lamp
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 8); g.stroke()
    g.fillStyle = '#1F5E4A'; g.strokeStyle = INK; g.lineWidth = 2
    g.beginPath(); g.moveTo(x - 20, 24); g.quadraticCurveTo(x - 18, 8, x, 8); g.quadraticCurveTo(x + 18, 8, x + 20, 24); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#FFE9A6'; g.beginPath(); g.ellipse(x, 24, 14, 4, 0, 0, 7); g.fill()
  }
  function paintClosed(g) {
    const { ax, ay, pw, ah } = G
    g.fillStyle = LEATHER; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, ax - 2, ay - 4, pw + 10, ah + 8, 7); g.fill(); g.stroke()
    g.strokeStyle = LEATHER2; g.lineWidth = 2; rr(g, ax + 6, ay + 4, pw - 6, ah - 8, 5); g.stroke()
    g.fillStyle = GOLD; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = '800 11px "Manrope", sans-serif'; g.fillText('Фото в альбоме', ax + pw / 2 + 3, ay + ah / 2 - 14)
    g.font = '800 26px "Manrope", sans-serif'; g.fillText(String(closed.n), ax + pw / 2 + 3, ay + ah / 2 + 10)
  }

  const scene = createScene(host, {
    reduced: o.reduced, className: 'bc-al-cv',
    layout({ W, H }) { G = geo(W, H); tablePics.forEach(layTable) },
    paint(g, size) {
      paintDesk(g, size)
      if (closed) paintClosed(g); else paintAlbum(g)
      paintTable(g); paintLamp(g)
    },
    frame(g, dt, time, { W, H }) {
      const k = sceneSpeed(); dt *= k
      let moving = true
      // пылинки в луче лампы
      const L = G.lamp
      g.fillStyle = '#FFF1C4'
      for (const d of dust) {
        d.y -= d.v * dt * 0.4; d.a += dt * 0.8; if (d.y < 0) d.y = 1
        const yy = 20 + d.y * (H - 30), spread2 = (yy / H) * W * 0.45, xx = L.x - spread2 / 2 + d.x * spread2 + Math.sin(d.a) * 3
        g.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(d.a * 0.7)); g.beginPath(); g.arc(xx, yy, d.r, 0, 7); g.fill()
      }
      g.globalAlpha = 1
      // подпись проступает и блик пробегает по свежему фото
      if (fresh) {
        fresh.t = Math.min(1, fresh.t + dt * 1.4)
        const s = G.slots[fresh.i]
        if (fresh.cap) caption(g, s, fresh.cap, fresh.t)
        const u = fresh.t * 1.4 - 0.2
        if (u < 1.2) {
          g.save(); g.beginPath(); g.rect(s.x - 4, s.y - 6, s.w + 8, s.h + 10); g.clip()
          const bx = s.x - 10 + u * (s.w + 30)
          const gl = g.createLinearGradient(bx - 14, 0, bx + 14, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,.75)'); gl.addColorStop(1, 'rgba(255,255,255,0)')
          g.fillStyle = gl; g.translate(bx, s.y + s.h / 2); g.rotate(0.35); g.fillRect(-14, -s.h, 28, s.h * 2); g.restore()
        }
        if (fresh.t >= 1) { spread[fresh.i].t = 1; fresh = null; scene.repaint() }
      }
      // переворот листа: правая страница уходит налево вокруг корешка
      if (leaf) {
        leaf.t = Math.min(1, leaf.t + dt / 0.6)
        const th = Math.PI * ease(leaf.t), c = Math.cos(th), lift = Math.sin(th) * 14
        const { gut, ay, ah, pw } = G, x2 = gut + (pw + 4) * c
        g.fillStyle = leaf.cover ? (c > 0 ? LEATHER : LEATHER2) : (c > 0 ? PAPER : PAPER2)
        g.strokeStyle = INK; g.lineWidth = 1.6
        g.beginPath(); g.moveTo(gut, ay); g.lineTo(x2, ay - lift); g.lineTo(x2, ay + ah - 4 + lift * 0.4); g.lineTo(gut, ay + ah - 4); g.closePath(); g.fill(); g.stroke()
        // тень на странице под листом
        g.globalAlpha = 0.18 * Math.sin(th); g.fillStyle = '#000'; g.fillRect(Math.min(gut, x2), ay, Math.abs(x2 - gut), ah - 4); g.globalAlpha = 1
        if (leaf.t >= 1) { const r = leaf.done; leaf = null; r() }
      }
      // тёплая вспышка лампы
      if (warm !== warmTo) { warm += Math.sign(warmTo - warm) * Math.min(Math.abs(warmTo - warm), dt * 1.6) }
      if (warm > 0) {
        const L2 = G.lamp, gw = g.createRadialGradient(L2.x, 24, 2, L2.x, 24, H * 0.9)
        gw.addColorStop(0, `rgba(255,214,120,${0.5 * warm})`); gw.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gw; g.fillRect(0, 0, W, H)
      }
      return moving
    },
  })

  function layTable(p) {
    const { tx, tw, H } = G, n = p.n
    const w = Math.min(tw - 10, 62), h = w * 0.86
    p.w = w; p.h = h
    p.x = tx + (tw - w) / 2 + ((n % 3) - 1) * Math.min(10, tw * 0.1)
    p.y = Math.min(H - h - 14, 44 + (n % 4) * (h * 0.55))
  }

  const api: AlbumScene = {
    scene, pages: o.pages,
    slot() { const i = spread.findIndex((x) => !x); const s = G.slots[i < 0 ? 0 : i]; return { x: s.x, y: s.y, w: s.w, h: s.h } },
    table() { const p = { n: tablePics.length }; layTable(p); return { x: p.x, y: p.y, w: p.w, h: p.h } },
    place(kind, svg, cap) {
      if (kind === 'album') {
        let i = spread.findIndex((x) => !x); if (i < 0) i = 0
        const p = { img: imageOf(svg, () => scene.repaint()), cap, t: o.reduced ? 1 : 0 }
        spread[i] = p
        if (!o.reduced) fresh = { i, t: 0, cap }
      } else {
        const p = { n: tablePics.length, rot: (rnd() - 0.5) * 0.4, img: imageOf(svg, () => scene.repaint()) }
        layTable(p); tablePics.push(p)
        if (tablePics.length > 6) tablePics.shift()
      }
      scene.repaint()
    },
    full() { return spread.filter(Boolean).length >= 4 },
    turn() {
      return new Promise((r) => {
        spread = []; fresh = null; scene.repaint()
        if (o.reduced) return r()
        leaf = { t: 0, done: r }; scene.touch()
      })
    },
    close(n, groupSvg) {
      return new Promise((r) => {
        const shut = () => {
          const fin = () => { closed = { n }; scene.repaint(); warmTo = 1; scene.touch(); setTimeout(() => { warmTo = 0; scene.touch(); r() }, o.reduced ? 0 : 700 / sceneSpeed()) }
          if (o.reduced) return fin()
          leaf = { t: 0, cover: true, done: fin }; scene.touch()
        }
        if (groupSvg) {
          spread = spread.slice(0, 2); group = { img: imageOf(groupSvg, () => scene.repaint()) }; scene.repaint()
          setTimeout(shut, o.reduced ? 0 : 1300 / sceneSpeed())
        } else shut()
      })
    },
    destroy() { scene.destroy() },
  } as AlbumScene & { full(): boolean }
  return api
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
