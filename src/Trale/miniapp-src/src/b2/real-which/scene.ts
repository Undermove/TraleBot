// @ts-nocheck
// Фирменная сцена модуля «Который» — «Дом с двенадцатью окнами» (план B2, шаг 2, раздел 1.2). Тбилисский двор вечером:
// фасад с окнами 2×2, 3×2, 3×3 или 3×4, в каждом окне сосед, над двором гирлянда (лампочка за каждый урок), внизу кот и
// вещь, которую надо вернуть. Ученик захлопывает ставни; лишний сосед исчезает (и иногда подглядывает в щёлку), тот самый —
// распахивает ставни обратно и возмущается. Вещь летит к хозяину по дуге. В финале двенадцать соседей пляшут во дворе.
// Один холст (createScene): небо, фасад и двор рисуются один раз в слой; в кадре — люди (по две готовые картинки), ставни,
// кот, вещь и не больше 60 искр. Анимации идут от времени сцены; при «меньше движения» всё сразу в конечном положении.
import { createScene, mulberry } from '../../lessonkit/scene/iso'
import { catBody } from '../../lessonkit/puppets'
import { fig, pet, chair, easel, umbShut, vase, cake, key, spark, gift, hat, fish, umbrella, INK } from './art'

const CORAL = '#E01A3C', SUN = '#FFD23F'
export const THINGS = ['gift', 'umb', 'key', 'hat', 'fish', 'cake']
const THING_SVG = {
  gift: gift(0, 16, 1), umb: umbrella(0, 24, 0.72, '#E01A3C'), key: key(-10, 0, 1.3), hat: hat(0, 8, 0.95), fish: fish(-3, 0, 1.05), cake: cake(0, 12, 1),
}
const thingSvg = (t) => `<svg viewBox="-30 -30 60 60">${THING_SVG[t]}</svg>`

const imgs = new Map()
function img(svg, w, h, onload) {
  const k = w + ':' + svg
  let im = imgs.get(k)
  if (im) { if (!im.complete) im.addEventListener('load', onload, { once: true }); return im }
  if (imgs.size > 260) imgs.clear()
  const el = new DOMParser().parseFromString(svg, 'text/html').body.querySelector('svg')
  if (el) { el.setAttribute('width', String(w)); el.setAttribute('height', String(h)) }
  im = new Image(); im.decoding = 'async'
  im.addEventListener('load', onload, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el ? new XMLSerializer().serializeToString(el) : svg)
  imgs.set(k, im)
  return im
}
/** Сосед в окне: r — высота к ширине окна, f — кадр. Признаки не спорят за место: животное слева, следы дел справа. */
export function windowSvg(p, r, f = 0) {
  const H = 92 * r, yb = -109 + H
  const g = [
    p.did === 'door' ? `<path d="M22 -100 h16 V10 h-16z" fill="#FFF3B0" stroke="${INK}" stroke-width="2"/><path d="M38 -100 L46 -108 V20 L38 10z" fill="#9A6434" stroke="${INK}" stroke-width="2"/>` : '',
    p.do === 'sit' ? chair(0, 0, 1).replace(/<g [^>]*>.*<\/g>/, '') + `<g fill="#C98B4A" stroke="${INK}" stroke-width="2.4"><path d="M-29 -96 h7 V20 h-7z M22 -96 h7 V20 h-7z M-29 -90 h58 v9 h-58z M-29 -72 h58 v8 h-58z M-29 -54 h58 v8 h-58z"/></g>` : '',
    `<g transform="translate(${p.has === 'umb' ? 7 : 0} 0)">${fig(p.kind, { act: p.do, has: p.has, f, c: p.c, noLegs: true })}</g>`,
    p.do === 'draw' ? easel(33, 2, 0.95) : '',
    p.has === 'dog' || p.has === 'cat' ? pet(p.has, -25, yb + 3, p.has === 'dog' ? 0.95 : 1.1, f) : '',
    p.did === 'key' ? `<g transform="translate(-25 -95)"><ellipse rx="19" ry="12" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="13" cy="14" r="2.6" fill="#fff" stroke="${INK}" stroke-width="1.5"/>${key(-6, 0, 0.78)}</g>` : '',
    p.did === 'found' ? umbShut(34, yb - 5, 0.95, '#1B5FB0', 8) + spark(24, yb - 46, 0.9) + spark(41, yb - 52, 0.7) : '',
    p.did === 'buy' ? vase(28, yb - 1, 0.86) : '', p.did === 'cake' ? cake(24, yb - 4, 0.82) : '',
    p.do === 'stand' ? `<g fill="none" stroke="${INK}" stroke-width="2.6"><path d="M-46 ${yb - 24} H46"/><path d="${[-38, -25, -12, 1, 14, 27, 40].map((x) => `M${x} ${yb - 24} V${yb}`).join(' ')}"/></g>` : '',
    p.did === 'win' ? `<rect x="-46" y="-109" width="92" height="${H}" fill="#9ED3FF" fill-opacity=".2"/><path d="M0 -109 V${yb} M-46 ${-109 + H * 0.42} H46" stroke="#FFFDF6" stroke-width="5"/><path d="M0 -109 V${yb} M-46 ${-109 + H * 0.42} H46" stroke="${INK}" stroke-width="1.2" opacity=".5"/><path d="M-38 -88 l13 -14 M-32 -78 l20 -22 M18 ${yb - 12} l14 -15" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>` : '',
  ]
  return `<svg viewBox="-46 -109 92 ${H}">${g.join('')}</svg>`
}
const danceSvg = (p, f) => `<svg viewBox="-50 -112 100 116">${fig(p.kind, { act: 'dance', has: p.has === 'dog' || p.has === 'cat' ? undefined : p.has, f, c: p.c })}</svg>`

const clamp01 = (t) => Math.max(0, Math.min(1, t))
const back = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }
const easeIn = (t) => t * t
const WALL = ['#F1C98F', '#EDB98E', '#F3D29C'], ROOM = ['#FFE7A8', '#CFE6F5', '#FAD4C8', '#D9EFC8', '#E6DAF3', '#FFDDB0']

export function makeHouse(host, o) {
  const wait = (ms) => (o.wait ? o.wait(o.reduced ? 0 : ms) : new Promise((r) => setTimeout(r, o.reduced ? 0 : ms)))
  const tone = (f, d, type = 'triangle', g = 0.05) => o.tone?.(f, d, type, g)
  let scene = null, geo = null, sparks = []
  const st = { cols: 2, rows: 2, win: [], thing: null, fly: null, cat: 'happy', catT: -9, party: -1, singT: -9, bulbT: -9, look: null, hatch: 0 }
  const touch = () => scene?.touch()
  const CAT = Object.fromEntries(['happy', 'cheer', 'surprised', 'think', 'sleep'].map((m) => { try { return [m, img(catBody(m), 160, 200, touch)] } catch { return [m, null] } }))
  const now = () => scene?.time() ?? 0
  const pr = (t0, d) => (o.reduced ? 1 : clamp01((now() - t0) / d))

  function layout({ W, H }) {
    const yard = Math.max(44, Math.min(74, H * 0.17)), top = Math.min(24, H * 0.06 + 4)
    const fh = H - yard - top, fx = Math.max(3, (W - 460) / 2), fw = W - fx * 2
    const cw = fw / st.cols, ch = fh / st.rows
    // окно: половины ставен торчат по бокам; высота не больше 1.25 ширины
    const w = Math.min(cw * 0.7, (ch - 13) * 1.35), h = Math.min(ch - 13, w * 1.22)
    geo = { W, H, yard, top, fx, fw, fh, cw, ch, w, h, ground: H - yard }
    st.win.forEach((q, i) => place(q, i))
  }
  function place(q, i) {
    if (!geo) return
    const c = i % st.cols, r = Math.floor(i / st.cols)
    q.x = geo.fx + geo.cw * (c + 0.5) - geo.w / 2; q.y = geo.top + geo.ch * r + (geo.ch - geo.h - 6) / 2 + 1; q.w = geo.w; q.h = geo.h
    bake(q)
  }
  function bake(q) {
    if (!q.p || !geo) return
    const r = geo.h / geo.w, w = Math.round(geo.w * 2), h = Math.round(geo.h * 2)
    q.im = [0, 1].map((f) => img(windowSvg(q.p, r, f), w, h, touch))
  }

  function paint(g) {
    const { W, H, top, fx, fw, ground, cw, ch } = geo
    const rnd = mulberry(5)
    const sky = g.createLinearGradient(0, 0, 0, ground); sky.addColorStop(0, '#2B3A67'); sky.addColorStop(1, '#F2A48A')
    g.fillStyle = sky; g.fillRect(0, 0, W, H)
    g.fillStyle = WALL[(o.lesson || 0) % 3]; g.strokeStyle = INK; g.lineWidth = 2.5
    g.fillRect(fx, top - 4, fw, ground - top + 4); g.strokeRect(fx, top - 4, fw, ground - top + 4)
    // кирпичики и этажные пояса
    g.fillStyle = 'rgba(120,60,20,.14)'
    for (let i = 0; i < 46; i++) g.fillRect(fx + 6 + rnd() * (fw - 26), top + 6 + rnd() * (ground - top - 14), 12, 4)
    g.fillStyle = '#C9804E'
    for (let r = 1; r < st.rows; r++) g.fillRect(fx + 1, top + ch * r - 1.5, fw - 2, 3)
    // карниз с черепицей
    g.fillStyle = '#C9503A'; g.fillRect(0, top - 9, W, 8); g.strokeRect(-3, top - 9, W + 6, 8)
    g.beginPath(); for (let x = 6; x < W; x += 12) { g.moveTo(x, top - 9); g.lineTo(x, top - 1) } g.lineWidth = 1.2; g.stroke()
    // комнаты и наличники
    st.win.forEach((q, i) => {
      g.fillStyle = '#FFFDF6'; g.lineWidth = 2.5; g.strokeStyle = INK
      g.beginPath(); g.roundRect(q.x - 4, q.y - 4, q.w + 8, q.h + 8, 4); g.fill(); g.stroke()
      g.fillStyle = ROOM[(i * 5 + st.cols) % 6]; g.fillRect(q.x, q.y, q.w, q.h)
      g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = q.x + 5; x < q.x + q.w - 4; x += 12) g.fillRect(x, q.y, 4, q.h)
      g.fillStyle = '#B9773A'; g.fillRect(q.x - 7, q.y + q.h + 1, q.w + 14, 6); g.lineWidth = 2; g.strokeRect(q.x - 7, q.y + q.h + 1, q.w + 14, 6)
    })
    // двор
    g.fillStyle = '#D9BE94'; g.fillRect(0, ground, W, H - ground)
    g.strokeStyle = 'rgba(120,80,40,.3)'; g.lineWidth = 1.5
    for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(rnd() * W, ground + 8 + rnd() * (H - ground - 10), 9 + rnd() * 8, 3, 0, 0, 7); g.stroke() }
    g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, ground); g.lineTo(W, ground); g.stroke()
    // куст и лавка
    const by = ground + geo.yard * 0.62
    g.lineWidth = 2; g.fillStyle = '#C98B4A'
    g.beginPath(); g.roundRect(W * 0.7, by - 14, W * 0.24, 6, 2); g.fill(); g.stroke()
    g.beginPath(); g.moveTo(W * 0.73, by - 8); g.lineTo(W * 0.73, by + 6); g.moveTo(W * 0.91, by - 8); g.lineTo(W * 0.91, by + 6); g.stroke()
  }

  function shutter(g, q, t) {
    // k: 0 — распахнуты, 1 — закрыты
    let k = q.shut ? 1 : 0
    if (t < q.t0) k = 1 - k
    else if (q.t0 > -5) { const e = pr(q.t0, q.shut ? 0.2 : 0.34); k = q.shut ? easeIn(e) : 1 - Math.min(1.12, back(e)) }
    const moving = !o.reduced && t < q.t0 + 0.36
    const wide = Math.min(q.w * 0.2, (geo.cw - q.w) / 2 - 2)
    const a = -wide + (q.w / 2 + wide) * Math.max(-0.1, k)
    const col = ['#3F8F7A', '#4E79A8', '#A8573F'][q.i % 3]
    for (const side of [0, 1]) {
      const x0 = side ? q.x + q.w : q.x, x1 = side ? x0 - a : x0 + a
      const l = Math.min(x0, x1), w = Math.abs(x1 - x0), d = (1 - k) * 4
      if (w < 1) continue
      g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 2
      g.beginPath()
      // дальний край чуть меньше — ставня повёрнута
      g.moveTo(x0, q.y - 1); g.lineTo(x1, q.y - 1 + d); g.lineTo(x1, q.y + q.h + 1 - d); g.lineTo(x0, q.y + q.h + 1); g.closePath(); g.fill(); g.stroke()
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.4; g.beginPath()
      for (let y = q.y + 9; y < q.y + q.h - 5; y += 7) { g.moveTo(l + w * 0.18, y); g.lineTo(l + w * 0.82, y) }
      g.stroke()
    }
    // подглядывает в щёлку
    if (q.shut && k >= 1 && !o.reduced) {
      const c = (t + q.i * 2.3) % 9
      if (c < 1.1 && t > q.t0 + 1.2) {
        const y = q.y + q.h * 0.4, bl = c > 0.5 && c < 0.62
        g.fillStyle = '#241A14'; g.beginPath(); g.roundRect(q.x + q.w / 2 - 15, y - 7, 30, 14, 5); g.fill()
        g.fillStyle = '#fff'; for (const s of [-7, 7]) { g.beginPath(); g.ellipse(q.x + q.w / 2 + s, y, 5, bl ? 0.8 : 5, 0, 0, 7); g.fill() }
        if (!bl) { g.fillStyle = INK; for (const s of [-7, 7]) { g.beginPath(); g.arc(q.x + q.w / 2 + s + Math.sin(c * 6) * 2, y + 0.5, 2.2, 0, 7); g.fill() } }
      }
    }
    return moving
  }

  function frame(g, dt, t) {
    if (!geo) return false
    const { W, H, top, ground } = geo
    let moving = !o.reduced
    const f = o.reduced ? 0 : Math.floor(t * 2.3) % 2
    // люди в окнах
    st.win.forEach((q) => {
      if (!q.p) return
      const open = !q.shut || t < q.t0 + 0.2
      if (open) {
        g.save(); g.beginPath(); g.rect(q.x, q.y, q.w, q.h); g.clip()
        let dy = 0, dx = 0
        if (!o.reduced) {
          if (t < q.jump + 0.9) dy = -Math.abs(Math.sin((t - q.jump) * 10)) * q.h * 0.08
          if (t < st.singT + 2.4) dy = -Math.abs(Math.sin(t * 7 + q.i)) * q.h * 0.07
          if (t < q.angry + 0.8) dx = Math.sin((t - q.angry) * 38) * 3
        }
        const im = q.im?.[(f + q.i) % 2]
        if (im?.complete && im.naturalWidth) g.drawImage(im, q.x + dx, q.y + dy, q.w, q.h)
        // занавески: мельк, когда соседи меняются вещами
        const c = o.reduced ? 0 : clamp01(1 - Math.abs((t - q.cur - 0.35) / 0.35))
        if (c > 0) { g.fillStyle = CORAL; g.fillRect(q.x, q.y, (q.w / 2) * c, q.h); g.fillRect(q.x + q.w - (q.w / 2) * c, q.y, (q.w / 2) * c, q.h) }
        g.restore()
      }
      shutter(g, q, t)
      if (q.angry > -5 && (o.reduced ? !q.shut && q.mark : t < q.angry + 1.3)) {
        const y = q.y + 2
        g.fillStyle = CORAL; g.strokeStyle = '#fff'; g.lineWidth = 2
        g.beginPath(); g.arc(q.x + q.w - 3, y + 6, 11, 0, 7); g.fill(); g.stroke()
        g.fillStyle = '#fff'; g.fillRect(q.x + q.w - 4.5, y, 3, 8); g.fillRect(q.x + q.w - 4.5, y + 10, 3, 3)
      }
    })
    // гирлянда: лампочка за урок
    g.strokeStyle = '#1F2A44'; g.lineWidth = 1.6; g.beginPath()
    const gx = (i) => 10 + (W - 20) * (i / 14), gy = (i) => 3 + Math.sin((i % 5) / 5 * Math.PI) * Math.min(9, top * 0.45)
    for (let i = 0; i < 15; i++) i ? g.lineTo(gx(i), gy(i)) : g.moveTo(gx(i), gy(i))
    g.stroke()
    for (let i = 0; i < 15; i++) {
      const on = i < (o.lesson || 0), col = [SUN, '#FF7A8F', '#8FE0FF', '#B8F28A'][i % 4]
      const tw = on && !o.reduced ? 0.8 + 0.2 * Math.sin(t * 3 + i * 1.7) : 1
      if (on) { g.globalAlpha = 0.28 * tw; g.fillStyle = col; g.beginPath(); g.arc(gx(i), gy(i) + 4, 8, 0, 7); g.fill(); g.globalAlpha = 1 }
      g.fillStyle = on ? col : '#5C6480'; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(gx(i), gy(i) + 4, 3.6, 0, 7); g.fill(); g.stroke()
    }
    // кот во дворе
    const ck = geo.yard / 200 * 1.02, cw = 160 * ck, chh = 200 * ck
    let cx = W * 0.5 - cw / 2, cy = H - chh - 1
    if (st.party < 0) {
      if (st.look && !o.reduced) cx += Math.sin(t * 5) * 8
      const cj = o.reduced ? 0 : t < st.catT + 0.8 ? -Math.abs(Math.sin((t - st.catT) * 9)) * 7 : 0
      const im = CAT[st.cat] || CAT.happy
      if (im?.complete && im.naturalWidth) g.drawImage(im, cx, cy + cj, cw, chh)
    }
    // вещь
    if (st.thing) {
      const s = geo.yard * 0.72, x0 = W * 0.2, y0 = H - s * 0.62
      let x = x0, y = y0, r = 0, k = 1
      if (st.fly) {
        const e = pr(st.fly.t0, 0.85), q = st.fly.q, tx = q.x + q.w * 0.5, ty = q.y + q.h * 0.72
        x = x0 + (tx - x0) * e; y = y0 + (ty - y0) * e - Math.sin(e * Math.PI) * Math.min(120, H * 0.22); r = e * Math.PI * 2; k = 1 - e * 0.2
        if (e >= 1) { r = 0; if (!st.fly.hit) { st.fly.hit = true; q.jump = t; burst(tx, ty) } }
      } else if (!o.reduced) y += Math.sin(t * 2.4) * 2
      const im = img(thingSvg(st.thing), 120, 120, touch)
      g.save(); g.translate(x, y); g.rotate(r); if (im.complete && im.naturalWidth) g.drawImage(im, -s * k / 2, -s * k / 2, s * k, s * k); g.restore()
    }
    // вечеринка: соседи во дворе в два ряда
    if (st.party >= 0) {
      const n = st.guests.length, per = Math.ceil(n / 2)
      st.guests.forEach((p, i) => {
        const row = i < per ? 0 : 1, c = row ? i - per : i, e = pr(st.party + i * 0.08, 0.5)
        const s = Math.min(W / (per * 0.72), H * 0.36), x = W * ((c + 0.5 + (row ? 0 : 0)) / per), y0 = ground + (row ? geo.yard * 0.96 : geo.yard * 0.36)
        const hop = o.reduced ? 0 : -Math.abs(Math.sin(t * 5 + i * 1.3)) * 9
        const im = p.im[(f + i) % 2]
        if (im.complete && im.naturalWidth) g.drawImage(im, x - s / 2, y0 - s * 1.12 + hop + (1 - back(e)) * 120, s, s * 1.16)
      })
      const im = CAT.cheer, s = geo.yard * 1.1
      if (im?.complete && im.naturalWidth) g.drawImage(im, W / 2 - s * 0.4, H - s - 2, s * 0.8, s)
    }
    // искры и ноты
    for (const p of sparks) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt }
    sparks = sparks.filter((p) => p.t < p.life)
    for (const p of sparks) {
      g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c
      if (p.note) { g.beginPath(); g.ellipse(p.x, p.y, 4, 3, 0, 0, 7); g.fill(); g.fillRect(p.x + 3, p.y - 12, 1.8, 12); g.fillRect(p.x + 3, p.y - 12, 6, 2.4) } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill() }
    }
    g.globalAlpha = 1
    return moving
  }
  function burst(x, y, n = 18) {
    if (o.reduced) return
    for (let i = 0; i < n && sparks.length < 60; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 90; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, gr: 150, r: 2 + Math.random() * 2, c: [SUN, CORAL, '#fff', '#8FE0FF'][i % 4], t: 0, life: 0.9 }) }
  }
  scene = createScene(host, { reduced: o.reduced, layout, paint, frame })
  const relayout = () => { if (scene.size.W) { layout(scene.size); scene.repaint() } }

  return {
    /** Новый дом: сетка и люди. */
    setHouse(cols, rows, people) {
      st.cols = cols; st.rows = rows; st.party = -1; st.singT = -9
      st.win = people.map((p, i) => ({ i, p, shut: false, t0: -9, jump: -9, angry: -9, cur: -9, mark: false }))
      if (scene.size.W) { layout(scene.size); scene.repaint() }
    },
    /** Окна в долях блока: для невидимых кнопок. */
    rects: () => st.win.map((q) => ({ x: q.x - 6, y: q.y - 4, w: q.w + 12, h: q.h + 10 })),
    onLayout(fn) { const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fn()) : null; ro?.observe(host); fn() },
    close(i, delay = 0) { const q = st.win[i]; if (q.shut) return; q.shut = true; q.mark = false; q.t0 = now() + delay; tone(180 + (i % 5) * 26, 0.07, 'square', 0.035); touch() },
    open(i, delay = 0) { const q = st.win[i]; if (!q.shut) return; q.shut = false; q.t0 = now() + delay; touch() },
    openAll(step = 0.05) { let k = 0; st.win.forEach((q, i) => { if (q.shut) { q.shut = false; q.t0 = now() + k++ * step } }); if (k) tone(420, 0.09, 'triangle', 0.05); touch() },
    isShut: (i) => !!st.win[i]?.shut,
    /** Закрыли того самого: ставни вылетают обратно, сосед возмущён, кот делает вид, что это не он. */
    async outrage(i) { const q = st.win[i]; q.shut = true; q.t0 = now(); touch(); await wait(230); q.shut = false; q.mark = true; q.t0 = now(); q.angry = now() + 0.12; st.cat = 'think'; tone(520, 0.08, 'square', 0.05); touch(); await wait(120); tone(390, 0.16, 'square', 0.05) },
    thing(t) { st.thing = t; st.fly = null; st.cat = 'happy'; st.look = null; touch() },
    /** Вещь летит к хозяину. */
    async fly(i) { st.fly = { t0: now(), q: st.win[i], hit: false }; st.cat = 'cheer'; st.catT = now(); tone(500, 0.5, 'sine', 0.05); touch(); await wait(900); tone(880, 0.12, 'triangle', 0.06); tone(1175, 0.2, 'triangle', 0.05) },
    /** Соседи меняются вещами: занавески, потом новый рисунок. */
    async swap(i, pi, j, pj) { const a = st.win[i], b = st.win[j]; a.cur = b.cur = now(); tone(300, 0.2, 'sine', 0.05); touch(); await wait(350); a.p = pi; b.p = pj; bake(a); bake(b); touch(); await wait(380) },
    /** Кот мечется взглядом между двумя окнами. */
    look(on) { st.look = on; st.cat = on ? 'think' : 'happy'; touch() },
    cat(m) { st.cat = CAT[m] ? m : 'happy'; st.catT = now(); touch() },
    hop(i) { st.win[i].jump = now(); touch() },
    /** Серия: дом поёт. */
    async sing() { st.singT = now(); st.cat = 'cheer'; [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.05), o.reduced ? 0 : i * 130)); if (!o.reduced) st.win.forEach((q, i) => sparks.length < 58 && sparks.push({ x: q.x + q.w / 2, y: q.y + 10, vx: (i % 3 - 1) * 14, vy: -34, gr: 0, r: 3, c: [CORAL, '#1B5FB0', SUN][i % 3], t: 0, life: 1.6, note: 1 })); touch(); await wait(1300) },
    /** Финал модуля: все во дворе. */
    async party(people) { st.guests = people.map((p) => ({ ...p, im: [0, 1].map((f) => img(danceSvg(p, f), 200, 232, touch)) })); st.thing = null; st.party = now(); this.sing(); if (geo) burst(geo.W / 2, geo.H * 0.6, 30); await wait(3400) },
    relayout, destroy: () => scene.destroy(),
  }
}
