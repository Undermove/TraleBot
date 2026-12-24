// @ts-nocheck — холст: числа и координаты
// «Скретч-карта»: карта под серебряной фольгой. Палец стирает фольгу по-настоящему, стружка сыплется и лежит кучкой;
// под фольгой живая картинка (канатка едет, хинкали дымятся, волна набегает) или сонный кот с рулоном новой фольги.
// Границ на карте нет: места — отдельные островки.
import { createScene, newCanvas, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { drawSprite, onSprite, preload } from './sprites'
import { PLACES } from './cues'

const INK = '#2A1F18', TAU = Math.PI * 2, GX = 8, GY = 6
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
/** Примерно где место на карте (запад — слева, горы — сверху) — чтобы Батуми не оказался восточнее Кахети. */
const GEO = { svan: [0.3, 0.1], mta: [0.6, 0.05], sea: [0, 0.45], bat: [0.1, 0.95], tbil: [0.7, 0.6], kakh: [1, 0.65], snow: [0.85, 0], khink: [0.45, 0.6], kub: [0.35, 0.15], church: [0.9, 0.85], tar: [0.55, 0.98] }
export interface Spot { id: string; gold: boolean }

export function createMap(host: HTMLElement, o) {
  let spots = [], G = null, bits = [], heap = 0, glint = 0, cat = null, label = null
  const rows = (n) => n <= 3 ? [n] : n === 4 ? [2, 2] : n === 5 ? [2, 3] : n === 6 ? [3, 3] : n <= 8 ? [3, n - 5, 2].filter(Boolean) : [3, 3, 3]
  function layout({ W, H }) {
    const list = [...spots].sort((a, b) => GEO[a.id][1] - GEO[b.id][1]), R = rows(list.length), rh = (H - 14) / R.length
    let k = 0
    R.forEach((cnt, r) => {
      const row = list.slice(k, k + cnt).sort((a, b) => GEO[a.id][0] - GEO[b.id][0]); k += cnt
      row.forEach((s, c) => {
        const cw = (W - 12) / cnt, lab = 19, h = Math.min(rh - lab - 5, 128), w = Math.min(cw - 10, h * 1.5, 150)
        s.w = w; s.h = h; s.x = 6 + cw * (c + 0.5) + (r % 2 ? 4 : -4) * (cnt < 3 ? 1 : 0); s.y = 4 + rh * r + (rh - lab) / 2 + 1; s.foil = null
      })
    })
    G = { W, H }
  }
  // островок: неровный край, чтобы не было прямоугольников
  const blob = (g, w, h, k = 0) => { g.beginPath(); g.moveTo(-w / 2 + 12, -h / 2 + 2); g.quadraticCurveTo(0, -h / 2 - 5 + k, w / 2 - 12, -h / 2 + 3); g.quadraticCurveTo(w / 2 + 4, -h / 2 + 4, w / 2 - 1, 0); g.quadraticCurveTo(w / 2 + 3, h / 2 - 2, w / 2 - 14, h / 2 - 1); g.quadraticCurveTo(0, h / 2 + 5 - k, -w / 2 + 12, h / 2 - 2); g.quadraticCurveTo(-w / 2 - 4, h / 2 - 4, -w / 2 + 1, 0); g.quadraticCurveTo(-w / 2 - 4, -h / 2 + 4, -w / 2 + 12, -h / 2 + 2); g.closePath() }
  function paint(g, { W, H }) {
    g.fillStyle = '#F3E3BF'; g.fillRect(0, 0, W, H)
    g.strokeStyle = 'rgba(138,90,52,.18)'; g.lineWidth = 1.2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, (H * i) / 6); g.quadraticCurveTo(W / 2, (H * i) / 6 - 12, W, (H * i) / 6); g.stroke(); g.beginPath(); g.moveTo((W * i) / 6, 0); g.quadraticCurveTo((W * i) / 6 + 8, H / 2, (W * i) / 6, H); g.stroke() }
    // роза ветров
    g.save(); g.translate(W - 26, H - 26); g.globalAlpha = 0.5; g.fillStyle = '#C4472C'; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -17); g.lineTo(4, -4); g.lineTo(-4, -4); g.fill() } g.restore()
    // Кавказ сверху, море слева — как на старой карте
    g.globalAlpha = 0.45; g.fillStyle = '#C9A36B'; g.strokeStyle = '#8A5A34'; g.lineWidth = 1.6
    for (let i = 0; i < 9; i++) { const x = W * (0.12 + i * 0.1), h = 12 + (i * 7) % 9; g.beginPath(); g.moveTo(x - 13, 24); g.lineTo(x, 24 - h); g.lineTo(x + 13, 24); g.closePath(); g.fill(); g.stroke() }
    g.strokeStyle = '#5E9BE6'; g.lineWidth = 2.4; for (let i = 0; i < 9; i++) { const y = H * (0.3 + i * 0.07); g.beginPath(); g.moveTo(-6, y); g.quadraticCurveTo(4, y - 7, 12, y); g.quadraticCurveTo(20, y + 7, 28, y); g.stroke() }
    g.strokeStyle = '#C4472C'; g.lineWidth = 2; g.setLineDash?.([6, 7]); g.beginPath(); g.moveTo(W * 0.12, H * 0.86); g.bezierCurveTo(W * 0.4, H * 0.5, W * 0.6, H * 0.95, W * 0.9, H * 0.3); g.stroke(); g.setLineDash?.([]); g.globalAlpha = 1
  }
  // лист фольги одного места: металл, блики, выдавленный рисунок (еда)
  function foilOf(s) {
    const d = scene.size.dpr, c = newCanvas((s.w + 14) * d, (s.h + 14) * d), g = c.getContext('2d'); if (!g) return null
    g.scale(d, d); g.translate((s.w + 14) / 2, (s.h + 14) / 2)
    const gr = g.createLinearGradient(-s.w / 2, -s.h / 2, s.w / 2, s.h / 2); gr.addColorStop(0, '#F4F8FB'); gr.addColorStop(0.35, '#B7C3CF'); gr.addColorStop(0.5, '#E9F0F5'); gr.addColorStop(0.7, '#9FADBB'); gr.addColorStop(1, '#D9E2EA')
    blob(g, s.w + 4, s.h + 4); g.fillStyle = gr; g.fill(); g.save(); g.clip()
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (let i = -6; i < 9; i++) { g.beginPath(); g.moveTo(i * 17, -s.h); g.lineTo(i * 17 + 26, s.h); g.stroke() }
    if (o.emboss) { const m = Math.min(s.w, s.h) * 0.8, e = newCanvas(m * d, m * d), q = e.getContext('2d'); q.scale(d, d); drawSprite(q, 't_' + PLACES[s.id].thing, m / 2, m / 2, m * 0.96, { mid: true }); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#5D6B7A'; q.fillRect(0, 0, e.width, e.height); g.globalAlpha = 0.9; g.drawImage(e, -m / 2 + 1.5, -m / 2 + 2, m, m); q.fillStyle = '#C3CED8'; q.fillRect(0, 0, e.width, e.height); g.globalAlpha = 1; g.drawImage(e, -m / 2, -m / 2, m, m); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, e.width, e.height); q.scale(d, d); drawSprite(q, 't_' + PLACES[s.id].thing, m / 2, m / 2, m * 0.96, { mid: true }); g.globalAlpha = 0.3; g.globalCompositeOperation = 'luminosity'; g.drawImage(e, -m / 2, -m / 2, m, m) }
    g.restore(); return c
  }
  const loaded = () => spots.every((s) => { let ok = true; const g0 = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage() { ok = true }, globalAlpha: 1 }; ok = false; drawSprite(g0, 't_' + PLACES[s.id].thing, 0, 0, 10); return ok })
  function rub(s, x, y) {
    if (!s.foil) return 0
    const d = scene.size.dpr, g = s.foil.getContext('2d'), R = Math.max(13, s.h * 0.19), lx = x - s.x, ly = y - s.y, px = s.last?.[0] ?? lx, py = s.last?.[1] ?? ly
    g.setTransform(d, 0, 0, d, ((s.w + 14) / 2) * d, ((s.h + 14) / 2) * d); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = R * 2; g.beginPath(); g.moveTo(px, py); g.lineTo(lx + 0.1, ly); g.stroke()
    s.last = [lx, ly]
    const steps = Math.max(1, Math.ceil(Math.hypot(lx - px, ly - py) / 8))
    for (let q = 0; q <= steps; q++) { const cx = px + ((lx - px) * q) / steps, cy = py + ((ly - py) * q) / steps; for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) { const ex = (i + 0.5) / GX * s.w - s.w / 2, ey = (j + 0.5) / GY * s.h - s.h / 2; if (Math.hypot(ex - cx, ey - cy) < R) s.cells.add(i * GY + j) } }
    if (bits.length < 60) for (let i = 0; i < 2; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 60, r: Math.random() * 6, s: 2 + Math.random() * 3 })
    scene.touch()
    return s.cells.size / (GX * GY)
  }
  const tag = (g, x, y, t, o2 = {}) => { const f = o2.f ?? 13; g.font = `800 ${f}px "Noto Sans Georgian", Rubik, system-ui, sans-serif`; let w = g.measureText(t).width + 14, k = Math.min(1, (o2.max ?? 999) / w); g.save(); g.translate(clamp(x, (w * k) / 2 + 2, G.W - (w * k) / 2 - 2), y); g.scale(k, k); g.fillStyle = o2.bg ?? '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1.7; g.beginPath(); g.roundRect?.(-w / 2, -f * 0.78, w, f * 1.56, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0.5); g.restore() }
  function alive(g, s, time) {
    const { w, h } = s, id = s.id, m = Math.min(w, h)
    if (PLACES[id].food) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = -1; i < 2; i++) { const u = (time * 0.5 + i * 0.3 + 1) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(i * 11, -m * 0.24 - u * 16); g.quadraticCurveTo(i * 11 + 6, -m * 0.24 - u * 16 - 7, i * 11, -m * 0.24 - u * 16 - 14); g.stroke() } g.globalAlpha = 1 }
    else if (id === 'tbil' || id === 'svan' || id === 'mta') { const u = (Math.sin(time * 0.7) + 1) / 2, x0 = -w * 0.44, x1 = w * 0.44, y0 = h * 0.18, y1 = -h * 0.36, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 5); g.stroke(); g.fillStyle = '#F5B820'; g.fillRect(x - 8, y + 5, 16, 10); g.strokeRect(x - 8, y + 5, 16, 10); g.fillStyle = '#E9F7FF'; g.fillRect(x - 5, y + 7, 4, 4); g.fillRect(x + 1, y + 7, 4, 4) }
    else if (id === 'sea' || id === 'bat') { const u = (Math.sin(time * 1.6) + 1) / 2; g.fillStyle = 'rgba(94,155,230,.85)'; g.beginPath(); g.moveTo(-w / 2, h / 2); for (let i = 0; i <= 12; i++) g.lineTo(-w / 2 + (w * i) / 12, h / 2 - 6 - u * h * 0.16 + Math.sin(i * 1.4 + time * 4) * 3); g.lineTo(w / 2, h / 2); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i <= 12; i++) { const x = -w / 2 + (w * i) / 12, y = h / 2 - 6 - u * h * 0.16 + Math.sin(i * 1.4 + time * 4) * 3; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
    else if (id === 'snow') { g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { const u = (time * 0.35 + i * 0.13) % 1; g.beginPath(); g.arc(-w / 2 + ((i * 37) % w) + Math.sin(time + i) * 5, -h / 2 + u * h, 2.6, 0, TAU); g.fill() } }
  }
  function island(g, s, time, dt) {
    if (!s.foil && loaded()) s.foil = s.open || s.gone ? null : foilOf(s)
    if (s.peel > 0) s.peel = Math.min(1, s.peel + dt * 2.2)
    s.flash = Math.max(0, s.flash - dt); s.stick = Math.min(1, s.stick + dt * 2.6)
    g.save(); g.translate(s.x, s.y); if (s.flash > 0) g.scale(1 + Math.sin(s.flash * 12) * 0.04, 1 + Math.sin(s.flash * 12) * 0.04)
    g.fillStyle = 'rgba(42,31,24,.2)'; g.save(); g.translate(2, 4); blob(g, s.w + 4, s.h + 4); g.fill(); g.restore()
    blob(g, s.w + 3, s.h + 3); g.save(); g.clip()
    if (s.gold) { g.fillStyle = PLACES[s.id].food ? '#FFE9A6' : '#BFE3FF'; g.fillRect(-s.w, -s.h, s.w * 2, s.h * 2); drawSprite(g, 't_' + PLACES[s.id].thing, 0, 2 + (s.open ? Math.sin(time * 2 + s.x) * 1.5 : 0), PLACES[s.id].food ? Math.min(s.h * 1.02, s.w) : Math.max(s.h, s.w) * 1.16, { mid: true }); if (s.open) alive(g, s, time) }
    else { g.fillStyle = '#3A342F'; g.fillRect(-s.w, -s.h, s.w * 2, s.h * 2); drawSprite(g, 'c_sleep', 0, s.h * 0.78, s.h * 1.35) }
    g.restore()
    if (s.foil && !s.open) {
      g.globalAlpha = s.peel ? 1 - s.peel : 1; if (s.peel) g.translate(0, s.peel * 16)
      const k = s.stick < 1 ? 1.35 - 0.35 * s.stick : 1; g.save(); g.scale(k, k); if (s.stick < 1) g.globalAlpha *= s.stick
      g.drawImage(s.foil, -(s.w + 14) / 2, -(s.h + 14) / 2, s.w + 14, s.h + 14); g.restore()
      if (s.taped) { g.fillStyle = 'rgba(245,184,32,.85)'; for (const a of [-0.6, 0.6]) { g.save(); g.translate((a * s.w) / 1.5, -s.h * 0.34); g.rotate(a); g.fillRect(-13, -4, 26, 8); g.restore() } }
      if (glint > 0) { g.save(); blob(g, s.w + 3, s.h + 3); g.clip(); const u = (1 - glint) * (G.W + 200) - 100 - s.x; g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(u, -s.h); g.lineTo(u + 26, -s.h); g.lineTo(u - 10, s.h); g.lineTo(u - 36, s.h); g.fill(); g.restore() }
      if (s.peel >= 1) { s.open = true; s.foil = null }
    }
    g.globalAlpha = 1; g.restore()
    g.save(); g.translate(s.x, s.y); g.strokeStyle = s.open ? '#8A5A08' : 'rgba(42,31,24,.55)'; g.lineWidth = s.open ? 2.6 : 1.6; blob(g, s.w + 4, s.h + 4); g.stroke(); g.restore()
    if (s.flag) { const x = s.x + s.w * 0.24, y = s.y - s.h * 0.08; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 20); g.lineTo(x, y - 18); g.stroke(); g.fillStyle = '#E01A3C'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y - 18); g.quadraticCurveTo(x + 10, y - 24 + Math.sin(time * 5) * 3, x + 22, y - 15); g.quadraticCurveTo(x + 10, y - 12, x, y - 6); g.closePath(); g.fill(); g.stroke() }
    const ty = s.y + s.h / 2 + 10
    if (s.cap) tag(g, s.x, ty, s.cap, { bg: '#FFE48A', max: s.w + 14 }); else if (!o.emboss || s.open) tag(g, s.x, ty, PLACES[s.id].ka, { max: s.w + 14, bg: s.dim ? '#E3D5B4' : '#FFFDF6' })
  }
  let drawing = false
  const scene = createScene(host, {
    reduced: o.reduced, className: 'sn-cv', layout, paint,
    frame(g, dt, time) {
      if (!G) return false
      drawing = true
      glint = Math.max(0, glint - dt * 0.9)
      for (const s of spots) if (s.auto) { const a = s.auto; a.t = Math.min(1, a.t + dt * 1.9); const u = a.t * 5, i = Math.floor(u), f = u - i, L = -s.w * 0.44, x = i % 2 ? -L - f * s.w * 0.88 : L + f * s.w * 0.88; const c = rub(s, s.x + x, s.y - s.h * 0.4 + a.t * s.h * 0.8); a.tick?.(c); if (a.t >= 1) s.auto = null }
      spots.forEach((s) => island(g, s, time, dt))
      // стружка: падает и лежит кучкой внизу карты
      bits = bits.filter((b) => { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 7; if (b.y > G.H - 4 - heap * 0.1) { heap = Math.min(120, heap + 0.5); return false } return true })
      if (heap > 0) { const hh = heap * 0.13; g.fillStyle = '#B7C3CF'; g.strokeStyle = 'rgba(42,31,24,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(G.W * 0.5 - 30 - heap, G.H); for (let i = 0; i <= 14; i++) { const u = i / 14; g.lineTo(G.W * 0.5 - 30 - heap + (60 + heap * 2) * u, G.H - Math.sin(u * Math.PI) * hh - (i % 2) * 3) } g.lineTo(G.W * 0.5 + 30 + heap, G.H); g.fill(); g.stroke() }
      g.fillStyle = '#DCE5EC'; g.strokeStyle = '#7E8B98'; g.lineWidth = 0.8; for (const b of bits) { g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillRect(-b.s, -1.4, b.s * 2, 2.8); g.strokeRect(-b.s, -1.4, b.s * 2, 2.8); g.restore() }
      // кот: вылез, отряхнулся, заклеил
      if (cat) { cat.t += dt; const s = cat.s, up = clamp(cat.t / 0.35, 0, 1) * clamp((cat.dur - cat.t) / 0.3, 0, 1), shake = cat.t > 0.5 && cat.t < 1 ? Math.sin(cat.t * 50) * 0.09 : 0, h = clamp(s.h * 1.35, 74, 128); g.save(); g.beginPath(); g.rect(0, 0, G.W, s.y + s.h * 0.5); g.clip(); drawSprite(g, 'c_roll', s.x, s.y + s.h * 0.5 + h * (1 - up), h, { rot: shake }); g.restore(); tag(g, s.x, Math.max(14, s.y + s.h * 0.5 - h * up - 8), cat.word, { f: 14 }); if (cat.t >= cat.dur) { const e = cat.end; cat = null; e() } }
      drawing = false
      return true
    },
  })
  // кадр и так просит следующий: touch() из самого кадра запустил бы второй цикл, потом четвёртый…
  const wake = scene.touch; scene.touch = () => { if (!drawing) wake() }
  const rew = makeRewards(scene, { fx: o.fx }), un = onSprite(() => scene.touch())
  const pause = (ms) => new Promise((r) => setTimeout(r, ms / sceneSpeed()))
  const find = (id) => spots.find((s) => s.id === id)
  preload(['c_sleep', 'c_roll', ...Object.values(PLACES).map((p) => 't_' + p.thing)])
  return {
    spots(list) { spots = list.map((s) => ({ ...s, cells: new Set(), last: null, foil: null, open: false, peel: 0, flash: 0, stick: 1, cap: '', taped: false, auto: null })); if (scene.size.W) { layout(scene.size); scene.repaint() } },
    rub: (id, x, y) => rub(find(id), x, y),
    lift(id) { const s = find(id); if (s) s.last = null },
    /** Нажатие вместо пальца: фольга стирается сама, зигзагом. */
    auto(id, tick) { const s = find(id); s.last = null; if (o.reduced) { for (let i = 0; i <= 5; i++) { rub(s, s.x - s.w * 0.44, s.y - s.h * 0.4 + i * s.h * 0.16); tick(rub(s, s.x + s.w * 0.44, s.y - s.h * 0.4 + i * s.h * 0.16)) } return } s.auto = { t: 0, tick }; scene.touch() },
    async open(id) { const s = find(id); s.auto = null; s.peel = 0.01; for (let i = 0; i < 10 && bits.length < 60; i++) bits.push({ x: s.x + (Math.random() - 0.5) * s.w, y: s.y, vx: (Math.random() - 0.5) * 160, vy: -90 * Math.random(), r: 0, s: 3 }); if (o.reduced) { s.open = true; s.foil = null } rew.bloom(s.x, s.y); scene.touch(); await pause(520) },
    /** Кот вылезает, отряхивается и заклеивает место свежей фольгой. */
    cat(id, word) { return new Promise((end) => { const s = find(id); s.auto = null; cat = { s, t: 0, dur: 1.9, word, end: () => { s.foil = null; s.cells = new Set(); s.last = null; s.stick = 0; s.taped = true; s.flash = 1; end() } }; if (o.reduced) { cat.end(); cat = null } scene.touch() }) },
    seal(id) { const s = find(id); s.auto = null; s.foil = null; s.cells = new Set(); s.last = null; s.stick = 0; scene.touch() },
    cap(id, t) { find(id).cap = t; scene.touch() }, flag(id) { find(id).flag = true; scene.touch() }, flash(id) { find(id).flash = 1.2; scene.touch() },
    glint() { glint = 1; scene.touch() },
    party() { glint = 1; rew.confettiOver(); scene.touch() },
    box(id) { const s = find(id); return { x: s.x - s.w / 2 - 3, y: s.y - s.h / 2 - 3, w: s.w + 6, h: s.h + 6 } },
    pause, destroy() { un(); scene.destroy() },
  }
}
