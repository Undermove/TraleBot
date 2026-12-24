// @ts-nocheck
// «Витрина» — фирменная сцена модуля (план B2, шаг 2, раздел 2.2): лавка, которую Бомбора сначала только разглядывает, потом
// снимает, чинит и открывает. Холст: неподвижное рисуется раз (paint), живое — табличка на пружине, маркиза, дым, прохожий,
// кот — в кадре (frame). Ученик дёргает шнурок: табличка крутится и садится нужной стороной, кот каждый урок шутит по-своему.
import { createScene, mulberry, spring } from '../../lessonkit/scene/iso'
import type { Kit } from '../../lessonkit/types'
import { catBody, bomboraBody } from '../../lessonkit/puppets'
import { lineOf } from './data'
import { INK, RED, man, paperHat, khach, loaf } from './art'

/** Сколько уроков пройдено → что на табличке. */
export const signKey = (passed: number): string => (passed >= 15 ? 's_soldall' : passed >= 10 ? 'open' : passed >= 6 ? 'soon' : passed === 5 ? 'repair' : 'rent')
const JOKES = ['Кот внутри. Как он туда попал?', 'Кот нарисовал на пыли рыбу', 'Кот делает вид, что он манекен', 'Кот примеряет паутину вместо шарфа', 'Кот показывает лавку покупателям', 'Кот красит. Себя', 'Кот заглянул под ткань и молчит', 'Кот дежурит у трубы: пахнет', 'Кот занял очередь. Он первый', 'Кот стащил ткань, но вернул', 'Кот вошёл раньше всех', 'Кот пробует хлеб. Для качества', 'Кот пересчитал противни. Одного нет', 'Кот перекрасился в полоску', 'Кот раздаёт автографы', 'Кот спит на муке']
const cache = new Map()
/** SVG-строка → картинка для холста: разбираем как HTML (у кукол бывают повторные атрибуты) и отдаём чистым XML. */
function img(svg, w, h, touch) {
  const key = w + ':' + svg
  const got = cache.get(key); if (got) { if (!got.ok) got.addEventListener('load', touch, { once: true }); return got }
  const el = new DOMParser().parseFromString(svg, 'text/html').body.querySelector('svg')
  if (el) { el.setAttribute('width', String(w)); el.setAttribute('height', String(h)) }
  const im = new Image(w, h); im.addEventListener('load', () => { im.ok = true; touch() }, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el ? new XMLSerializer().serializeToString(el) : svg); cache.set(key, im); return im
}
const fig = (g, vb = '-40 -112 80 116') => `<svg viewBox="${vb}">${g}</svg>`

function makeShop(host, o) {
  let scene = null, G = null
  const touch = () => scene?.touch()
  const st = { sign: signKey(o.from), next: signKey(o.passed), spin: -9, done: false }
  const swing = spring(0, 90, 5), CAT = {}
  for (const m of ['happy', 'cheer', 'surprised', 'think', 'sleep']) CAT[m] = img(catBody(m), 160, 200, touch)
  const BOM = { happy: img(bomboraBody('happy'), 200, 300, touch), cheer: img(bomboraBody('cheer'), 200, 300, touch), sleep: img(bomboraBody('sleep'), 200, 300, touch) }
  const WALK = ['w', 'gp', 'b', 'gm', 'm'].map((k) => img(fig(man(k, {})), 160, 232, touch)), HAT = img(fig(paperHat(0, 0, 1), '-34 -34 68 40'), 136, 80, touch)
  const again = () => scene?.repaint() // хлеб стоит на полке в неподвижном слое
  const KH = img(fig(khach(0, 0, 1), '-34 -20 68 36'), 136, 72, again), LO = img(fig(loaf(0, 0, 1), '-34 -20 68 36'), 136, 72, again)
  const dr = (g, im, x, y, w, h) => { if (im?.ok) g.drawImage(im, x, y, w, h) }
  const stage = () => (st.sign === 's_soldall' ? 4 : st.sign === 'open' ? 3 : st.sign === 'soon' ? 2 : st.sign === 'repair' ? 1 : 0)

  function layout({ W, H }) {
    const ground = H * 0.86, bw = Math.min(W - 16, 420), x = (W - bw) / 2, top = Math.max(58, H * 0.24)
    G = { W, H, ground, x, bw, top, win: { x: x + bw * 0.06, y: top + H * 0.15, w: bw * 0.5, h: ground - top - H * 0.15 - H * 0.1 }, door: { x: x + bw * 0.63, y: top + H * 0.17, w: bw * 0.3, h: ground - top - H * 0.17 } }
    // табличка — под маркизой, на двери
    G.sign = { x: G.door.x + G.door.w / 2, y: G.door.y + 10, w: Math.max(118, G.door.w * 1.12), h: 50 }
    if (G.sign.x + G.sign.w / 2 > W - 5) G.sign.x = W - 5 - G.sign.w / 2
    o.onLayout?.(G)
  }
  function paint(g) {
    const { W, H, ground, x, bw, top, win, door } = G, lv = stage(), rnd = mulberry(7)
    const sky = g.createLinearGradient(0, 0, 0, ground), pal = [['#B9C6D8', '#E6E0D8'], ['#A9D3EA', '#F2E6CC'], ['#9FD3F0', '#FFF0CC'], ['#8FCDF2', '#FFF3CF'], ['#3B4478', '#F2A48A']][lv]
    sky.addColorStop(0, pal[0]); sky.addColorStop(1, pal[1]); g.fillStyle = sky; g.fillRect(0, 0, W, H)
    g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'
    // дальние дома
    for (let i = 0; i < 5; i++) { const w = 60 + rnd() * 50, h = 60 + rnd() * 70, a = i * W / 4.4 - 24; g.fillStyle = `rgba(90,80,120,${0.12 + rnd() * 0.1})`; g.fillRect(a, ground - h - H * 0.3, w, h + H * 0.3) }
    // стена
    g.fillStyle = lv ? '#F1C98F' : '#D8C6A6'; g.fillRect(x, top, bw, ground - top); g.strokeRect(x, top, bw, ground - top)
    g.fillStyle = 'rgba(120,60,20,.13)'; for (let i = 0; i < 26; i++) g.fillRect(x + 6 + rnd() * (bw - 26), top + 8 + rnd() * (ground - top - 18), 14, 5)
    // крыша и труба
    g.fillStyle = '#A85A3A'; g.fillRect(x + bw * 0.78, top - 44, 24, 34); g.strokeRect(x + bw * 0.78, top - 44, 24, 34)
    g.fillStyle = '#C9503A'; g.beginPath(); g.moveTo(x - 8, top + 2); g.lineTo(x + 16, top - 24); g.lineTo(x + bw - 16, top - 24); g.lineTo(x + bw + 8, top + 2); g.closePath(); g.fill(); g.stroke()
    // вывеска: крендель; в 6–9 — под тканью, рисуется в кадре
    if (lv >= 2) { const sx = x + bw * 0.33; g.fillStyle = '#7A3E1E'; g.beginPath(); g.roundRect(sx - 62, top - 40, 124, 36, 9); g.fill(); g.stroke(); if (LO.ok) for (let i = 0; i < 3; i++) g.drawImage(i === 1 ? KH : LO, sx - 56 + i * 38, top - 33, 38, 20) }
    // окно
    g.fillStyle = lv >= 3 && lv < 4 ? '#FFE7A8' : lv === 4 ? '#F2C98A' : lv ? '#CFE0E8' : '#A8AFB0'; g.fillRect(win.x, win.y, win.w, win.h)
    if (lv >= 3) {
      const rows = 3; for (let r = 0; r < rows; r++) { const y = win.y + win.h * (0.3 + r * 0.27); g.fillStyle = '#B9773A'; g.fillRect(win.x + 4, y, win.w - 8, 6); g.lineWidth = 1.6; g.strokeRect(win.x + 4, y, win.w - 8, 6) }
      if (lv === 3) { const n = Math.min(12, 5 + (o.passed - 10) * 2), c = 4, w = (win.w - 14) / c; for (let i = 0; i < n; i++) dr(g, i % 3 ? KH : LO, win.x + 7 + (i % c) * w, win.y + win.h * (0.3 + Math.floor(i / c) * 0.27) - w * 0.5, w * 0.95, w * 0.5) }
    }
    if (lv === 1) { g.strokeStyle = '#A9764A'; g.lineWidth = 5; const a = win.x + win.w * 0.62, b = win.y + win.h; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 18, win.y + 14); g.moveTo(a + 46, b); g.lineTo(a + 28, win.y + 14); for (let i = 1; i < 5; i++) { g.moveTo(a + i * 3, b - i * win.h * 0.18); g.lineTo(a + 46 - i * 3, b - i * win.h * 0.18) } g.stroke(); g.strokeStyle = INK }
    // дверь
    g.lineWidth = 2.5; g.fillStyle = lv >= 2 ? '#3F8F7A' : '#8A7A66'; g.fillRect(door.x, door.y, door.w, door.h); g.strokeRect(door.x, door.y, door.w, door.h)
    g.fillStyle = lv >= 3 ? '#FFF0B8' : '#B9C6CC'; g.fillRect(door.x + door.w * 0.16, door.y + 64, door.w * 0.68, Math.max(8, door.h * 0.3)); g.strokeRect(door.x + door.w * 0.16, door.y + 64, door.w * 0.68, Math.max(8, door.h * 0.3))
    g.fillStyle = '#FFD23F'; g.beginPath(); g.arc(door.x + door.w * 0.85, door.y + door.h * 0.72, 4, 0, 7); g.fill(); g.stroke()
    // мостовая
    g.fillStyle = '#C9B79A'; g.fillRect(0, ground, W, H - ground); g.beginPath(); g.moveTo(0, ground); g.lineTo(W, ground); g.stroke()
    g.strokeStyle = 'rgba(120,80,40,.3)'; g.lineWidth = 1.5; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(rnd() * W, ground + 7 + rnd() * (H - ground - 8), 11, 3, 0, 0, 7); g.stroke() }
  }
  function glass(g) {
    const { win } = G, lv = stage()
    g.strokeStyle = INK; g.lineWidth = 2.5
    if (lv === 0) { // пыль и паутина
      g.fillStyle = 'rgba(190,180,160,.42)'; g.fillRect(win.x, win.y, win.w, win.h)
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 0.39; g.moveTo(win.x, win.y); g.lineTo(win.x + Math.cos(a) * 56, win.y + Math.sin(a) * 56) } for (const r of [18, 34, 50]) { g.moveTo(win.x + r, win.y); g.arc(win.x, win.y, r, 0, 1.57) } g.stroke()
      if (o.passed > 0) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; const fx = win.x + win.w * 0.72, fy = win.y + win.h * 0.24; g.beginPath(); g.ellipse(fx, fy, 17, 8, 0, 0, 7); g.moveTo(fx + 17, fy); g.lineTo(fx + 28, fy - 8); g.lineTo(fx + 28, fy + 8); g.closePath(); g.stroke() }
    }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(win.x + 12, win.y + 34); g.lineTo(win.x + 34, win.y + 12); g.moveTo(win.x + 12, win.y + 52); g.lineTo(win.x + 52, win.y + 12); g.stroke()
    g.strokeStyle = '#FFFDF6'; g.lineWidth = 7; g.strokeRect(win.x, win.y, win.w, win.h); g.strokeStyle = INK; g.lineWidth = 2.2; g.strokeRect(win.x - 4, win.y - 4, win.w + 8, win.h + 8); g.strokeRect(win.x + 3.5, win.y + 3.5, win.w - 7, win.h - 7)
  }
  function awning(g, t) {
    const { x, bw, top, H } = G, h = H * 0.1, n = 10, w = (bw + 12) / n, y = top + 2
    for (let i = 0; i < n; i++) {
      const a = x - 6 + i * w, d = o.reduced ? 0 : Math.sin(t * 1.7 + i * 0.7) * 2.4
      g.fillStyle = i % 2 ? '#FFFDF6' : RED; g.beginPath(); g.moveTo(a, y); g.lineTo(a + w, y); g.lineTo(a + w, y + h + d); g.quadraticCurveTo(a + w / 2, y + h + 13 + d, a, y + h + d); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke()
    }
  }
  function sign(g, t) {
    const p = G.sign, e = o.reduced ? 1 : Math.min(1, (t - st.spin) / 0.9), on = st.spin > -5
    if (on && e >= 0.5 && st.sign !== st.next) { st.sign = st.next; scene.repaint() }
    // три оборота, к концу медленнее; на четверти оборота видно ребро
    const ang = on && e < 1 ? (1 - Math.pow(1 - e, 2.2)) * Math.PI * 6 : 0, k = Math.abs(Math.cos(ang)), l = lineOf(st.sign)
    g.save(); g.translate(p.x, p.y); g.rotate(swing.value * 0.02 + (o.reduced ? 0 : Math.sin(t * 1.3) * 0.012))
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(-p.w * 0.32 * k, 16); g.lineTo(0, -6); g.lineTo(p.w * 0.32 * k, 16); g.stroke()
    g.scale(Math.max(0.04, k), 1)
    g.fillStyle = Math.cos(ang) >= 0 ? '#FFFDF6' : '#F5D9A0'; g.lineWidth = 2.6; g.beginPath(); g.roundRect(-p.w / 2, 15, p.w, p.h, 9); g.fill(); g.stroke()
    g.fillStyle = '#B3142F'; g.textAlign = 'center'; g.textBaseline = 'middle'
    const ws = l.ka.replace(/\.$/, '').split(' '), lines = ws.length > 1 ? [ws[0], ws.slice(1).join(' ')] : ws
    let fs = lines.length > 1 ? 16 : 20; g.font = `800 ${fs}px "Noto Sans Georgian", sans-serif`
    const mw = Math.max(...lines.map((x) => g.measureText(x).width)); if (mw > p.w - 12) { fs *= (p.w - 12) / mw; g.font = `800 ${fs}px "Noto Sans Georgian", sans-serif` }
    lines.forEach((x, i) => g.fillText(x, 0, 15 + p.h / 2 + (i - (lines.length - 1) / 2) * (fs + 3)))
    g.restore()
    // шнурок
    const sw = swing.value * 0.5, pull = on && t - st.spin < 0.25 ? 12 : 0
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y + 15 + p.h); g.quadraticCurveTo(p.x + sw, p.y + p.h + 28, p.x + sw, p.y + p.h + 40 + pull); g.stroke()
    g.fillStyle = '#FFD23F'; g.beginPath(); g.arc(p.x + sw, p.y + p.h + 46 + pull, 7, 0, 7); g.fill(); g.stroke()
  }
  function frame(g, dt, t) {
    const { W, H, ground, win, door, x, bw, top } = G, lv = stage(), k = Math.min(1.25, H / 400), happy = st.done
    swing.step(dt)
    // облака
    g.fillStyle = 'rgba(255,255,255,.85)'
    for (let i = 0; i < 2; i++) { const cx = ((i * 230 + t * 7) % (W + 120)) - 60, cy = 20 + i * 20; g.beginPath(); g.ellipse(cx, cy, 30, 9, 0, 0, 7); g.ellipse(cx + 10, cy - 7, 16, 9, 0, 0, 7); g.fill() }
    // дым — пахнет хлебом
    if (lv >= 2 && lv < 4) { for (let i = 0; i < 4; i++) { const q = ((t * 0.35 + i / 4) % 1); g.fillStyle = `rgba(255,255,255,${0.8 * (1 - q)})`; g.beginPath(); g.arc(x + bw * 0.78 + 12 + Math.sin(q * 6 + i) * 7, top - 48 - q * 44, 5 + q * 11, 0, 7); g.fill() } }
    // кто внутри
    g.save(); g.beginPath(); g.rect(win.x, win.y, win.w, win.h); g.clip()
    const ch = Math.min(win.h * 0.72, 104 * k), cw = ch * 0.8, hop = o.reduced ? 0 : Math.abs(Math.sin(t * (happy ? 6 : 1.6))) * (happy ? 9 : 2)
    if (lv === 1) { const bh = win.h * 0.96, bw2 = bh * 0.667, bx = win.x + win.w * 0.3; dr(g, BOM.cheer, bx - bw2 / 2, win.y + win.h - bh + 6 - hop * 0.4, bw2, bh); dr(g, HAT, bx - bw2 * 0.27, win.y + win.h - bh - bw2 * 0.02 - hop * 0.4, bw2 * 0.54, bw2 * 0.32) }
    const cx = lv === 4 ? win.x + win.w * 0.7 : win.x + win.w * (lv === 1 ? 0.76 : 0.5), mood = lv === 4 ? 'sleep' : happy ? 'cheer' : ['happy', 'think', 'surprised', 'happy'][o.passed % 4]
    if (lv === 4) { g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.ellipse(win.x + win.w * 0.45, win.y + win.h, win.w * 0.42, win.h * 0.3, 0, Math.PI, 0); g.fill(); g.stroke(); const bh = win.h * 0.8; dr(g, BOM.sleep, win.x + win.w * 0.3 - bh * 0.33, win.y + win.h * 0.24 + Math.sin(t * 1.5) * 1.5, bh * 0.667, bh) }
    dr(g, CAT[mood], cx - cw / 2, win.y + win.h - ch * (lv === 4 ? 1.1 : 0.96) - hop, cw, ch)
    g.restore(); glass(g); awning(g, t)
    // вывеска под тканью
    if (lv === 2) { const sx = x + bw * 0.33, w = 134; g.fillStyle = '#6FA8DC'; g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(sx - w / 2, top - 46); g.lineTo(sx + w / 2, top - 46); for (let i = 6; i >= 0; i--) g.lineTo(sx - w / 2 + (w / 6) * i, top + 2 + (i % 2 ? 7 : 0) + (o.reduced ? 0 : Math.sin(t * 2 + i) * 2)); g.closePath(); g.fill(); g.stroke() }
    sign(g, t)
    // очередь и прохожие
    const ph = 92 * k, pw = ph * 0.69
    if (lv === 3) for (let i = 0; i < 3; i++) dr(g, WALK[(i + o.passed) % 5], door.x - 26 * k - i * 34 * k - pw / 2, H - ph - 2 - (o.reduced ? 0 : Math.abs(Math.sin(t * 3 + i)) * 2), pw, ph)
    else { const q = o.reduced ? 0.12 : (t * 0.055 + 0.1) % 1, px = -40 + q * (W + 80); dr(g, WALK[o.passed % 5], px - pw / 2, H - ph - 2 - (o.reduced ? 0 : Math.abs(Math.sin(t * 7)) * 3), pw, ph) }
    if (happy && !o.reduced) { g.fillStyle = '#FFD23F'; for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 1.5, r = 40 + ((t - st.spin) * 60) % 60; g.beginPath(); g.arc(G.sign.x + Math.cos(a) * r, G.sign.y + 38 + Math.sin(a) * r * 0.7, 3, 0, 7); g.fill() } }
    void ground
    return !o.reduced
  }
  scene = createScene(host, { layout, paint, frame, reduced: o.reduced })
  return { pull() { st.spin = scene.time(); swing.velocity = 160; if (o.reduced) { st.sign = st.next; scene.repaint() } touch() }, cheer() { st.done = true; touch() }, destroy: () => scene.destroy() }
}

/** Витрина шагом: дёрнуть шнурок — табличка крутится, звучит, кот шутит. from — что висело до этого. */
export const vitrina = (kit: Kit) => (stage: HTMLElement, o: { passed: number; from?: number }, done: () => void) => {
  const { $, fx, later, haptic } = kit
  let alive = true, busy = false
  kit.fill(stage); stage.classList.add('sg-vit')
  const box = $('<div class="sg-win"><button class="sg-cord" data-go="1" aria-label="Потянуть за шнурок"></button><div class="cap"><span>Потяни за шнурок: что теперь на табличке?</span></div></div>'), cord = box.querySelector('.sg-cord'), cap = box.querySelector('.cap')
  stage.replaceChildren(box)
  const shop = makeShop(box, { passed: o.passed, from: o.from ?? o.passed, reduced: kit.reduced(), onLayout: (G) => Object.assign(cord.style, { left: `${G.sign.x - G.sign.w / 2}px`, top: `${G.sign.y - 6}px`, width: `${G.sign.w}px`, height: `${G.sign.h + 70}px` }) })
  const end = () => { alive = false; shop.destroy() }
  kit.onReset(end)
  cord.onclick = async () => {
    if (busy) return
    busy = true; cord.removeAttribute('data-go'); cap.hidden = true; shop.pull(); haptic('snap')
    for (let i = 0; i < 6; i++) later(() => alive && kit.tone(700 - i * 60, 0.05, 'square', 0.02), i * i * 26)
    await kit.wait(kit.reduced() ? 100 : 950); if (!alive) return
    const k = signKey(o.passed), l = lineOf(k); kit.say(k); fx.ok(); haptic('good'); shop.cheer()
    cap.hidden = false; cap.innerHTML = `<b lang="ka">${l.ka}</b><span>${l.ru[0].toUpperCase() + l.ru.slice(1).replace(/\.$/, '')}. ${JOKES[o.passed]}</span>`
    await kit.wait(2100); if (!alive) return
    end(); stage.classList.remove('sg-vit'); kit.unfill(stage); stage.replaceChildren(); done()
  }
}
