// @ts-nocheck
// Фирменная сцена модуля «Он сказал, что…» — «Двор на верёвках» (план B2, step-1, раздел 3.1): старый двор, окна, верёвки, бельё.
// makePhoneScene — «Испорченный телефон»: новость бежит по верёвкам из окна в окно, последний внизу исполняет то, что до него дошло.
// makeGossipScene — «Передай дальше»: Бомбора шлёт корзинку попугаю, рассказчику в очках или отправляет в ней кота.
// Один холст (createScene), фон рисуется один раз в слой, частиц не больше 60. Во дворе светится столько окон, сколько пройдено
// уроков. Ходы ждут анимацию через промисы; при «меньше движения» всё сразу встаёт в конечное положение.
import { createScene, mulberry } from '../../lessonkit/scene/iso'
import { BUST, NOSE, drawSprite as D, onSprite, preload } from './sprites'

const INK = '#2A1F18', RED = '#E01A3C', SUN = '#FFD23F', NAVY = '#1B5FB0', GREEN = '#2E8B57', GOLD = '#F5B820'
const PIN = { o: RED, tko: NAVY, metki: GOLD }
const clamp = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t))
const lerp = (a, b, k) => a + (b - a) * k
const seg = (k, a, b) => clamp((k - a) / (b - a))
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)
const back = (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2 }
const hop = (t, n = 1) => Math.abs(Math.sin(t * Math.PI * n))
const PI2 = Math.PI * 2

function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
const stroke = (g, w = 1.8, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke() }
const fillS = (g, c, w = 1.8) => { g.fillStyle = c; g.fill(); if (w) stroke(g, w) }
const text = (g, s, x, y, size, c = INK, a = 1) => { g.save(); g.globalAlpha *= a; g.font = `800 ${size}px Manrope, "Noto Sans Georgian", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size / 5; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); g.restore() }

/* ═════════ двор: небо, крыши, стены ═════════ */
const FLAGS = [RED, SUN, GREEN, NAVY, '#F48FA4']
function sky(g, W, H, lesson) {
  const s = g.createLinearGradient(0, 0, 0, H), late = lesson % 5 === 0
  s.addColorStop(0, late ? '#5B6BB5' : '#8FD0F5'); s.addColorStop(1, late ? '#FFC38A' : '#FFF1D6')
  g.fillStyle = s; g.fillRect(0, 0, W, H)
  const r = mulberry(7)
  // дальние крыши
  for (let x = -10, i = 0; x < W + 20; i++) { const w = 34 + r() * 26, h = H * (0.24 + r() * 0.2); g.fillStyle = late ? '#8C7FA8' : ['#E7C9A0', '#DDB890', '#EBD3B2'][i % 3]; g.fillRect(x, H - h - 20, w, h + 20); g.beginPath(); g.moveTo(x - 4, H - h - 20); g.lineTo(x + w / 2, H - h - 36); g.lineTo(x + w + 4, H - h - 20); g.closePath(); g.fillStyle = late ? '#6E5D92' : '#C9785A'; g.fill(); x += w }
}
/** Гирлянда флажков: по флажку на пройденный урок. */
function flags(g, x0, y0, x1, y1, n, sway = 0) {
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 16, x1, y1); stroke(g, 1.3)
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / 15, u = 1 - k, my = Math.max(y0, y1) + 16, x = u * u * x0 + 2 * u * k * ((x0 + x1) / 2) + k * k * x1, y = u * u * y0 + 2 * u * k * my + k * k * y1, d = Math.sin(sway + i) * 1.6; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x + d, y + 9); g.closePath(); fillS(g, FLAGS[i % 5], 1) }
}
function wall(g, x, y, w, h, c) {
  const s = g.createLinearGradient(x, 0, x + w, 0); s.addColorStop(0, c[0]); s.addColorStop(1, c[1]); g.fillStyle = s; g.fillRect(x, y, w, h)
  const r = mulberry(Math.round(x + w)); g.fillStyle = 'rgba(120,70,30,.13)'
  for (let i = 0; i < (w * h) / 900; i++) { const bx = x + r() * (w - 14), by = y + r() * (h - 8); rr(g, bx, by, 12, 5, 1.5); g.fill() }
}
/** Окно: проём, рама, подоконник. */
function win(g, x, y, w, h, on = true, c = '#5A86B5') {
  rr(g, x, y, w, h, 7); fillS(g, on ? '#FFE9B8' : '#7E95B0', 0)
  g.fillStyle = on ? 'rgba(255,190,90,.35)' : 'rgba(40,60,90,.3)'; g.fillRect(x + 3, y + h * 0.62, w - 6, h * 0.38 - 2)
  g.fillStyle = c; g.beginPath(); g.moveTo(x + 3, y + 3); g.quadraticCurveTo(x + w * 0.2, y + h * 0.3, x + 3, y + h * 0.62); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + w - 3, y + 3); g.quadraticCurveTo(x + w * 0.8, y + h * 0.3, x + w - 3, y + h * 0.62); g.closePath(); g.fill()
  rr(g, x, y, w, h, 7); stroke(g, 5, '#7B4A21'); rr(g, x - 2.500, y - 2.500, w + 5, h + 5, 9); stroke(g, 1.4)
}
const sill = (g, x, y, w) => { rr(g, x - 5, y, w + 10, 7, 3); fillS(g, '#B4713A', 1.5) }
/** Кукла в окне по пояс. o: dy — подпрыгнула, pin — прищепка на носу, dim. */
function bust(g, x, y, w, h, who, mood, o = {}) {
  g.save(); rr(g, x + 2, y - (o.out ?? 0), w - 4, h - 2 + (o.out ?? 0), 6); g.clip()
  const s = (h * 0.92) / BUST[who], by = y + h * 0.1 + s + (o.dy ?? 0)
  D(g, `${who}_${mood}`, x + w / 2 + (o.dx ?? 0), by, s, { flip: o.flip, rot: o.rot })
  if (o.pin) pin(g, x + w / 2 + (o.dx ?? 0), by - s + s * NOSE[who], h * 0.3, o.pinC ?? RED, Math.sin((o.t ?? 0) * 9) * 0.12)
  g.restore()
}
function pin(g, x, y, s, c, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s / 20, s / 20)
  g.beginPath(); g.moveTo(-5, -10); g.lineTo(-1, -10); g.lineTo(-1, -1); g.lineTo(-2, 1); g.lineTo(-1, 10); g.lineTo(-5, 10); g.closePath(); fillS(g, c, 1.6)
  g.beginPath(); g.moveTo(5, -10); g.lineTo(1, -10); g.lineTo(1, -1); g.lineTo(2, 1); g.lineTo(1, 10); g.lineTo(5, 10); g.closePath(); fillS(g, c, 1.6)
  g.beginPath(); g.moveTo(-6, -1); g.lineTo(6, -1); stroke(g, 2.4); g.restore()
}
/** Верёвка с провисом; возвращает точку в доле k. */
function rope(g, a, b, sag, wob = 0, c = '#F3E2BE') {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag + wob
  g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my + sag, b.x, b.y); stroke(g, 4.4); stroke(g, 2, c)
}
const on = (a, b, sag, k) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag * 2, u = 1 - k; return { x: u * u * a.x + 2 * u * k * mx + k * k * b.x, y: u * u * a.y + 2 * u * k * my + k * k * b.y } }
function laundry(g, a, b, sag, t, n, wind = 1) {
  const kinds = ['#fff', RED, '#7DBBEA', SUN]
  for (let i = 0; i < n; i++) {
    const p = on(a, b, sag, (i + 1) / (n + 1)), d = Math.sin(t * 1.7 + i * 1.3) * 3 * wind, c = kinds[i % 4]
    g.beginPath()
    if (i % 3 === 1) { g.moveTo(p.x - 4, p.y); g.lineTo(p.x + 4, p.y); g.lineTo(p.x + 4 + d, p.y + 11); g.lineTo(p.x + 10 + d, p.y + 14); g.lineTo(p.x + 8 + d, p.y + 18); g.lineTo(p.x - 4 + d, p.y + 17) } else { g.moveTo(p.x - 8, p.y); g.lineTo(p.x + 8, p.y); g.lineTo(p.x + 7 + d, p.y + 18); g.quadraticCurveTo(p.x + d, p.y + 21, p.x - 9 + d, p.y + 18) }
    g.closePath(); fillS(g, c, 1.3); pin(g, p.x, p.y + 1, 8, '#D89A54')
  }
}
function zzz(g, x, y, t, s = 11) { for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; text(g, 'Z', x + k * 20 + Math.sin(k * 6) * 3, y - k * 26, s * (0.6 + k * 0.6), NAVY, 1 - k) } }

/** Частицы: искры, капли, листья, сердца — не больше 60. */
function dust(rnd) {
  const P = []
  return {
    add(kind, x, y, n = 8, o = {}) { for (let i = 0; i < n && P.length < 60; i++) { const a = o.a ?? rnd() * PI2, v = (o.v ?? 60) * (0.5 + rnd()); P.push({ kind, x, y, vx: Math.cos(a + (rnd() - 0.5) * (o.spread ?? 0)) * v, vy: Math.sin(a + (rnd() - 0.5) * (o.spread ?? 0)) * v - (o.up ?? 30), t: 0, d: 0.7 + rnd() * 0.6, c: FLAGS[Math.floor(rnd() * 5)], r: rnd() * 6 }) } },
    draw(g, dt) {
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.t += dt; if (p.t > p.d) { P.splice(i, 1); continue }
        p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.t / p.d
        g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.r + p.t * 4)
        if (p.kind === 'drop') { g.beginPath(); g.ellipse(0, 0, 2.6, 4, 0, 0, PI2); fillS(g, '#5AB0F0', 0.8) } else if (p.kind === 'heart') { g.rotate(-p.r - p.t * 4); text(g, '♥', 0, 0, 14, RED) } else if (p.kind === 'note') { g.rotate(-p.r - p.t * 4); text(g, p.r > 3 ? '♪' : '♫', 0, 0, 15, NAVY) } else if (p.kind === 'q') { g.rotate(-p.r - p.t * 4); text(g, '?', 0, 0, 17, RED) } else { g.fillStyle = p.c; g.fillRect(-3, -2, 6, 4) }
        g.restore()
      }
      return P.length > 0
    },
  }
}

/** Общий таймер ходов: run(сек, кадр(k)) → промис; при «меньше движения» сразу конец. */
function clocks(get) {
  const L = []
  return {
    run(d, f) { return new Promise((res) => { if (get().reduced) { f(1); get().touch(); res(); return } L.push({ t: 0, d, f, res }); f(0); get().touch() }) },
    step(dt) { for (const c of [...L]) { c.t += dt; const k = clamp(c.t / c.d); c.f(k); if (k >= 1) { L.splice(L.indexOf(c), 1); c.res() } } return L.length > 0 },
    clear() { L.splice(0).forEach((c) => c.res()) },
  }
}

/* ═════════ «Испорченный телефон» ═════════ */
export type Who = 'bom' | 'cat' | 'nino' | 'gran' | 'tell' | 'curl' | 'boy' | 'par' | 'dog'
export interface Spot { x: number; y: number; w: number; h: number }
export interface PhoneScene {
  round(o: { speaker: Who; chain: Who[]; doer: Who }): void
  /** Где окна (0 — первый), верёвки и земля — под невидимые кнопки. */
  spots(): { win: Spot[]; wire: Spot[] }
  /** Новость бежит по двору; onAt(i) — дошла до окна i. */
  send(ms: number, onAt?: (i: number) => void): Promise<void>
  act(name: string): Promise<void>
  listen(k: number): Promise<void>
  caught(i: number): Promise<void>
  innocent(i: number): Promise<void>
  shake(): Promise<void>
  tune(): void
  destroy(): void
}
interface Ctx { lesson: number; reduced?: boolean; tone?: (f: number, d: number, type?: string, g?: number, slide?: number) => void; onLayout?: () => void }

export function makePhoneScene(host: HTMLElement, ctx: Ctx): PhoneScene {
  const rnd = mulberry(ctx.lesson * 13 + 5), P = dust(rnd)
  let W = 0, H = 0, G = 0, wins = [], wires = [], R = null, sc = null, act = null, news = null, ring = null, pinned = -1, hopAt = {}, jolt = 0
  const C = clocks(() => sc)
  function place() {
    if (!R || !W) return
    const n = R.chain.length + 1, cols = n <= 4 ? 2 : 3
    G = Math.max(78, H * 0.31)
    const top = 14, rowH = (H - G - top) / 2, cw = W / cols, w = Math.min(cols === 2 ? 92 : 76, cw - 44), h = Math.min(rowH - 22, w * 0.98)
    wins = Array.from({ length: n }, (_, i) => { const row = i < cols ? 0 : 1, c = row ? cols - 1 - (i - cols) : i; return { x: cw * (c + 0.5) - w / 2, y: top + row * rowH + (rowH - 14 - h) / 2, w, h } })
    wires = wins.slice(1).map((b, i) => { const a = wins[i], turn = Math.abs(a.x - b.x) < 4; return turn ? { a: { x: a.x + w + 1, y: a.y + h * 0.7 }, b: { x: b.x + w + 1, y: b.y + h * 0.3 }, turn, sag: 0 } : a.x < b.x ? { a: { x: a.x + w, y: a.y + h * 0.5 }, b: { x: b.x, y: b.y + h * 0.5 }, sag: 7 } : { a: { x: a.x, y: a.y + h * 0.5 }, b: { x: b.x + w, y: b.y + h * 0.5 }, sag: 7 } })
    const l = wins[n - 1]; wires.push({ a: { x: l.x + w / 2, y: l.y + h + 6 }, b: { x: l.x + w / 2, y: H - G * 0.72 }, sag: 0, last: true })
    ctx.onLayout?.()
  }
  const way = (w, k) => (w.turn ? { x: w.a.x + Math.sin(k * Math.PI) * 20, y: lerp(w.a.y, w.b.y, k) } : on(w.a, w.b, w.sag, k))
  function drawWire(g, w, i, t) {
    const buzz = ring?.i === i ? Math.sin(t * 60) * 4 * (1 - ring.k) : 0
    if (w.turn) { g.beginPath(); g.moveTo(w.a.x, w.a.y); g.quadraticCurveTo(w.a.x + 40 + buzz, (w.a.y + w.b.y) / 2, w.b.x, w.b.y); stroke(g, 4.4); stroke(g, 2, '#F3E2BE') } else rope(g, w.a, w.b, ring?.i === i ? w.sag * ring.k : w.sag, buzz)
  }
  sc = createScene(host, {
    className: 'sd-cv', reduced: ctx.reduced,
    layout(s) { W = s.W; H = s.H; place() },
    paint(g) {
      wall(g, 0, 0, W, H - G + 8, ['#F0D3A4', '#DFB37F'])
      g.fillStyle = '#C9785A'; g.fillRect(0, 0, W, 7); g.beginPath(); g.moveTo(0, 7); g.lineTo(W, 7); stroke(g, 1.6)
      // земля двора: плитка
      const s = g.createLinearGradient(0, H - G, 0, H); s.addColorStop(0, '#D9C3A0'); s.addColorStop(1, '#B99B72'); g.fillStyle = s; g.fillRect(0, H - G + 8, W, G)
      g.beginPath(); g.moveTo(0, H - G + 8); g.lineTo(W, H - G + 8); stroke(g, 1.8)
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, H - G + 24 + i * i * 9 + i * 8); g.lineTo(W, H - G + 24 + i * i * 9 + i * 8); stroke(g, 1, 'rgba(90,60,30,.28)') }
      flags(g, 0, 8, W, 8, clamp(ctx.lesson, 1, 15))
      // клумбы по краям
      for (const x of [16, W - 16]) { g.beginPath(); g.ellipse(x, H - G + 10, 20, 9, 0, Math.PI, 0); fillS(g, GREEN, 1.4); for (let i = -1; i < 2; i++) { g.beginPath(); g.arc(x + i * 9, H - G + 2 - Math.abs(i - 0.3) * 2, 3.4, 0, PI2); fillS(g, FLAGS[(i + 2) % 5], 1) } }
      if (R) wins.forEach((b) => win(g, b.x, b.y, b.w, b.h, true, '#8C6BB5'))
    },
    frame(g, dt, t) {
      if (!R) return false
      const busy = C.step(dt); let live = busy
      g.save(); if (jolt) g.translate(Math.sin(t * 50) * 4 * jolt, 0)
      const all = [R.speaker, ...R.chain]
      wins.forEach((b, i) => {
        const who = all[i], h0 = hopAt[i] ?? 0
        bust(g, b.x, b.y, b.w, b.h, who, pinned === i ? 'wow' : i === 0 ? 'happy' : h0 > 0.02 ? 'cheer' : 'happy', { dy: -h0 * 9, dx: Math.sin(t * 1.6 + i * 2) * 1.3, pin: pinned === i, t })
        sill(g, b.x, b.y + b.h, b.w)
        // номер банки на подоконнике
        if (i) D(g, 't_can', b.x + b.w - 9, b.y + b.h + 3, 19)
      })
      wires.forEach((w, i) => drawWire(g, w, i, t))
      if (news) { const p = way(wires[news.i], news.k); D(g, 't_note', p.x, p.y, 34, { mid: true, rot: Math.sin(t * 14) * 0.3 }) }
      // земля: последний и то, что он натворил
      const S = { g, t, k: act?.k ?? 0, W, H, y: H - 8, s: G * 0.98, x: W / 2, P, dt, who: R.doer }
      g.save(); g.beginPath(); g.rect(0, H - G * 1.25, W, G * 1.25); g.clip()
      if (act) ACTS[act.name](S); else D(g, `${R.doer}_happy`, clamp(wires.at(-1).b.x, W * 0.2, W * 0.8), S.y - hop(t * 0.6) * 2, S.s)
      g.restore()
      const parts = P.draw(g, dt); g.restore()
      return live || parts || true
    },
    destroy() { off(); C.clear() },
  })
  const off = onSprite(() => sc?.touch())
  const say = (f, d = 0.09) => ctx.tone?.(f, d, 'triangle', 0.04)
  return {
    round(o) {
      R = o; act = null; news = null; ring = null; pinned = -1; hopAt = {}
      preload([...new Set([o.speaker, ...o.chain, o.doer])].flatMap((w) => [`${w}_happy`, `${w}_cheer`, `${w}_wow`])); preload(['t_can', 't_note'])
      place(); sc.repaint()
    },
    spots: () => ({ win: wins, wire: wires.map((w) => { const p = way(w, 0.5); return { x: p.x - 22, y: p.y - 20, w: 44, h: 40 } }) }),
    async send(ms, onAt) {
      act = null
      for (let i = 0; i < wires.length; i++) {
        await C.run(ms / 1000, (k) => { news = { i, k: ease(k) } })
        const at = i + 1; say(330 + i * 70); onAt?.(at)
        if (at < wins.length) void C.run(0.4, (k) => { hopAt[at] = Math.sin(k * Math.PI) })
      }
      news = null; sc.touch()
    },
    async act(name) { preloadAct(name); act = { name, k: 0 }; await C.run(2.1, (k) => { act = { name, k } }) },
    async listen(i) { say(660, 0.2); await C.run(0.55, (k) => { ring = { i, k } }); ring = null },
    async caught(i) { pinned = i; say(880, 0.12); say(220, 0.3); P.add('conf', wins[i].x + wins[i].w / 2, wins[i].y + 20, 16); await C.run(0.8, (k) => { hopAt[i] = hop(k, 2) }) },
    async innocent(i) { await C.run(0.6, (k) => { hopAt[i] = hop(k, 2) * 0.7 }) },
    async shake() { say(160, 0.2); await C.run(0.4, (k) => { jolt = 1 - k }); jolt = 0 },
    tune() { wins.forEach((b) => P.add('note', b.x + b.w / 2, b.y + 10, 3, { up: 60 })); sc.touch() },
    destroy() { sc?.destroy(); C.clear() },
  }
}

/* ── что творит последний: k — ход сцены 0…1 (потом держится конец), t — время ── */
const table = (g, x, y, w) => { rr(g, x - w / 2, y - 26, w, 9, 4); fillS(g, '#C9803E'); g.beginPath(); g.moveTo(x - w * 0.42, y - 17); g.lineTo(x - w * 0.42, y); g.moveTo(x + w * 0.42, y - 17); g.lineTo(x + w * 0.42, y); stroke(g, 5); stroke(g, 2.4, '#C9803E') }
const drop = (k) => 1 - back(clamp(k))
const door = (S, open, x) => D(S.g, open ? 't_door_open' : 't_door_shut', x, S.y + 2, S.s * 1.02)
const ACTS = {
  // «сейчас приду»: стол на двадцать человек за секунду
  feast(S) {
    const { g, k, W, y, s, t } = S, food = ['t_khach', 't_khinkali', 't_bread', 't_cake']
    D(g, 'gran_cheer', W / 2 + Math.sin(t * 9) * W * 0.36 * (1 - seg(k, 0.8, 1)), y - 12 - hop(t * 3) * 5, s * 0.92)
    table(g, W / 2, y, W * 0.9)
    for (let i = 0; i < 20; i++) { const a = seg(k, i * 0.035, i * 0.035 + 0.2); if (!a) continue; const row = i < 10 ? 0 : i < 17 ? 1 : 2, n = [10, 7, 3][row], j = i - [0, 10, 17][row]; D(g, food[(i * 7) % 4], W / 2 + (j - (n - 1) / 2) * (W * 0.8) / 10, y - 25 - row * 15 - drop(a) * 60, 25) }
  },
  nap(S) { const { g, y, s, t, W, k } = S; D(g, 't_calendar', W * 0.76, y - s * 0.25, s * 0.5 * back(seg(k, 0.1, 0.5))); D(g, 'gran_sleep', W * 0.42, y + Math.sin(t * 2) * 1.5, s, { rot: Math.sin(t * 1.2) * 0.05 }); zzz(g, W * 0.5, y - s * 0.85, t) },
  pyjama(S) { const { g, y, s, t, W, k } = S; D(g, 't_clock3', W * 0.5, y - s * 0.4, s * 0.45); D(g, 'nino_wow', lerp(-30, W * 0.22, ease(seg(k, 0, 0.5))), y - hop(k, 6) * 4 * (1 - k), s); const r = Math.sin(t * 1.2) * 0.05; D(g, 'gran_sleep', W * 0.78, y, s, { rot: r }); D(g, 't_nightcap', W * 0.785, y - s * 0.8, s * 0.32); zzz(g, W * 0.86, y - s * 0.8, t) },
  greet(S) { const { g, y, s, W, k, t } = S; D(g, 't_clock3', W * 0.5, y - s * 0.62, s * 0.36); D(g, 'nino_cheer', lerp(-30, W * 0.27, ease(seg(k, 0, 0.5))), y - hop(t) * 3, s); D(g, 'gran_cheer', W * 0.74, y - hop(t + 0.5) * 3, s); D(g, 't_khach', W * 0.5, y - 2, 34 * back(seg(k, 0.4, 0.7))) },
  bigfish(S) { const { g, y, s, W, k, t } = S, x = lerp(W + 60, W * 0.46, ease(k)); D(g, 'bom_wow', x, y - hop(t * 2) * 4, s * 0.9, { rot: Math.sin(t * 7) * 0.05 }); D(g, 't_fish', x - 4, y - s * 0.62 + Math.sin(t * 7) * 2, s * 1.05, { mid: true, rot: Math.sin(t * 9) * 0.12 }); if (k < 1 && Math.random() < 0.2) S.P.add('drop', x, y - s * 0.5, 1) },
  bread(S) { const { g, y, s, W, k, t } = S, x = lerp(W + 40, W * 0.5, ease(k)); D(g, 'bom_cheer', x, y - hop(t * 2) * 3, s); D(g, 't_bread', x + 2, y - s * 1.0 + 10 - hop(t * 2) * 3, 46, { mid: true }) },
  fishaway(S) { const { g, y, s, W, k, t } = S, a = seg(k, 0.15, 0.8); D(g, 'nino_cheer', W * 0.68, y, s); D(g, a > 0.3 ? 'cat_wow' : 'cat_happy', W * 0.28, y, s * 0.8); if (a < 1) D(g, 't_fish', lerp(W * 0.6, -40, a), y - s * 0.7 - Math.sin(a * Math.PI) * s * 0.35, 46, { mid: true, rot: -a * 9 }); else g.save(), text(g, '…', W * 0.28, y - s * 0.86, 24), g.restore() },
  fishgive(S) { const { g, y, s, W, k, t } = S, a = ease(seg(k, 0.1, 0.6)); D(g, 'nino_happy', W * 0.7, y, s); D(g, a === 1 ? 'cat_cheer' : 'cat_happy', W * 0.3, y - (a === 1 ? hop(t * 1.5) * 5 : 0), s * 0.8); D(g, 't_fish', lerp(W * 0.6, W * 0.42, a), y - 2, 40); if (a === 1 && k < 0.99 && Math.random() < 0.15) S.P.add('heart', W * 0.3, y - s * 0.8, 1, { up: 60 }) },
  fishrain(S) { const { g, y, s, W, k, t } = S; D(g, 'nino_cheer', W * 0.82, y, s); D(g, 'cat_wow', W * 0.38, y, s * 0.8); for (let i = 0; i < 18; i++) { const a = seg(k, i * 0.04, i * 0.04 + 0.25); if (!a) continue; const row = i < 7 ? 0 : i < 13 ? 1 : 2, n = [7, 6, 5][row], j = i - [0, 7, 13][row]; D(g, 't_fish', W * 0.38 + (j - (n - 1) / 2) * 21, y + 5 - row * 15 - (1 - a) * (1 - a) * 150, 30, { rot: Math.sin(i * 3) * 0.5, flip: i % 2 }) } if (k === 1) text(g, '!', W * 0.38, y - s * 0.9 + Math.sin(t * 6) * 2, 20, RED) },
  milk(S) { const { g, y, s, W, k, t } = S; D(g, 'nino_happy', W * 0.7, y, s); D(g, 'cat_cheer', W * 0.32, y - hop(t) * 3, s * 0.8); D(g, 't_milk', W * 0.5, y, 44 * back(seg(k, 0.1, 0.5))) },
  wind(S) { const { g, y, s, W, k, t } = S; door(S, true, W * 0.86); for (let i = 0; i < 7; i++) { const x = W - ((t * 420 + i * 97) % (W + 80)); g.beginPath(); g.moveTo(x, y - 12 - i * 13); g.quadraticCurveTo(x - 20, y - 20 - i * 13, x - 46, y - 12 - i * 13); stroke(g, 2.4, 'rgba(255,255,255,.85)') } const a = ease(seg(k, 0.2, 1)); D(g, 'bom_wow', lerp(W * 0.6, W * 0.2, a) + Math.sin(t * 9) * 4, y - a * s * 0.22, s * 0.86, { rot: -a * 1.15 + Math.sin(t * 8) * 0.08 }); D(g, 't_nightcap', lerp(W * 0.6, -20, seg(k, 0.1, 0.7)), y - s * 0.7, 26, { rot: t * 8 }) },
  shut(S) { const { g, y, s, W, k, t } = S; door(S, k < 0.3, W * 0.8); D(g, 'bom_happy', W * 0.42, y, s); D(g, 't_tea', W * 0.6, y - 2, 36 * back(seg(k, 0.4, 0.8))) },
  bump(S) { const { g, y, s, W, k, t } = S, hit = k > 0.45; door(S, k < 0.4, W * 0.5); D(g, 'bom_happy', W * 0.8, y, s); D(g, hit ? 'nino_wow' : 'nino_happy', lerp(-20, W * 0.3, ease(seg(k, 0, 0.45))) + (hit ? Math.sin(t * 20) * 3 * (1 - k) : 0), y, s); const c = seg(k, 0.45, 0.55); D(g, 't_cake', lerp(-20, W * 0.3, ease(seg(k, 0, 0.45))) + 14 * (1 - c), y - lerp(s * 0.35, s * 0.66, c), 36, { rot: c * 1.4, mid: true }) },
  welcome(S) { const { g, y, s, W, k, t } = S, x = lerp(-20, W * 0.34, ease(k)); door(S, k > 0.15, W * 0.55); D(g, 'bom_cheer', W * 0.8, y - hop(t) * 4, s); D(g, 'nino_happy', x, y - hop(k, 6) * 3, s); D(g, 't_cake', x + 20, y - s * 0.32, 34, { mid: true }) },
  dance(S) { const { g, y, s, W, k, t } = S; D(g, 'nino_sad', W * 0.18 + Math.sin(t * 1.4) * W * 0.09, y, s * 0.9, { flip: Math.cos(t * 1.4) < 0 }); D(g, 't_glasses', W * 0.18 + Math.sin(t * 1.4) * W * 0.09, y - s * 0.68, 25, { mid: true }); D(g, Math.floor(t * 3) % 2 ? 'bom_cheer' : 'bom_happy', W * 0.66 + Math.sin(t * 5) * 14, y - hop(t * 1.6) * 9, s, { rot: Math.sin(t * 5) * 0.2, flip: Math.sin(t * 2.5) > 0 }); if (Math.random() < 0.06) S.P.add('note', W * 0.66, y - s * 0.8, 1, { up: 60 }) },
  here(S) { const { g, y, s, W, k, t } = S; D(g, 'bom_cheer', W * 0.66, y - hop(t * 1.4) * 10, s); D(g, 't_star', W * 0.66, y - s * 1.02 - hop(t * 1.4) * 10, 24, { mid: true, rot: t }); D(g, 'nino_cheer', lerp(-30, W * 0.34, ease(seg(k, 0.2, 0.9))), y - hop(k, 8) * 4, s) },
  hammock(S) { const { g, y, s, W, k, t } = S, r = Math.sin(t * 1.6) * 6; g.beginPath(); g.moveTo(W * 0.42, y); g.lineTo(W * 0.42, y - s * 0.8); g.moveTo(W * 0.94, y); g.lineTo(W * 0.94, y - s * 0.8); stroke(g, 7); stroke(g, 4, '#8A5424'); D(g, 'bom_sleep', W * 0.68 + r, y + s * 0.02, s * 0.86, { rot: -Math.PI / 2 }); g.beginPath(); g.moveTo(W * 0.42, y - s * 0.7); g.quadraticCurveTo(W * 0.68 + r, y + s * 0.16, W * 0.94, y - s * 0.7); g.quadraticCurveTo(W * 0.68 + r, y - s * 0.08, W * 0.42, y - s * 0.7); fillS(g, RED); zzz(g, W * 0.52, y - s * 0.6, t); D(g, 'nino_sad', W * 0.17, y, s * 0.95); D(g, 't_clock8', W * 0.31, y - s * 0.55, 30, { mid: true, rot: k * 25 }) },
  run(S) { const { g, y, s, W, k, t } = S, x = lerp(W + 30, W * 0.6, ease(seg(k, 0, 0.7))); D(g, 'nino_cheer', W * 0.34, y - (k > 0.7 ? hop(t) * 4 : 0), s); D(g, 'bom_cheer', x, y - hop(k, 9) * 6, s, { rot: -0.12 * (1 - k) }); if (k > 0.7 && k < 1 && Math.random() < 0.25) S.P.add('heart', W * 0.47, y - s * 0.8, 1, { up: 70 }) },
  rescue(S) { const { g, y, s, W, k, t } = S, x = lerp(W + 40, W * 0.6, ease(seg(k, 0, 0.55))), w = seg(k, 0.55, 0.8); D(g, 't_ladder', x + 30, y - 2, s * 1.02, { rot: 0.18 }); D(g, 'bom_wow', x, y - hop(k, 8) * 5 * (1 - k), s * 0.95); D(g, 't_helmet', x, y - s * 0.74, s * 0.4); D(g, w ? 'nino_wow' : 'nino_happy', W * 0.22, y, s); D(g, 't_bucket', x - 34, y - s * 0.55, 32, { mid: true, rot: -w * 1.7 }); if (w && w < 1) S.P.add('drop', x - 44, y - s * 0.6, 3, { a: Math.PI, spread: 0.7, v: 130, up: 50 }); if (k === 1) for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; g.beginPath(); g.ellipse(W * 0.22 - 18 + i * 12, y - s * 0.5 + u * s * 0.45, 2.6, 4, 0, 0, PI2); fillS(g, '#5AB0F0', 0.8) } },
  phone(S) { const { g, y, s, W, k, t } = S; D(g, 'bom_cheer', W * 0.68, y, s); D(g, 'nino_cheer', W * 0.24, y - hop(t) * 3, s); D(g, 't_phone', W * 0.46, y - 4, 44, { rot: Math.sin(t * 30) * 0.08 * (1 - k) }); if (Math.random() < 0.05) S.P.add('note', W * 0.46, y - 46, 1, { up: 60 }) },
  catcake(S) { const { g, y, s, W, k, t } = S, a = seg(k, 0.1, 0.45), f = ease(seg(k, 0.45, 1)); D(g, 'nino_wow', W * 0.78, y, s); D(g, 'cat_cheer', W * 0.36, y, s * 0.82, { sx: 1 + f * 0.95 + Math.sin(t * 3) * 0.03 }); if (a < 1) D(g, 't_cake', lerp(W * 0.68, W * 0.36, a), y - s * 0.35 - Math.sin(a * Math.PI) * 30, 42 * (1 - a * 0.3), { mid: true, rot: a * 3 }); else if (k < 0.7 && Math.random() < 0.4) S.P.add('conf', W * 0.36, y - s * 0.4, 2) },
  cakesafe(S) { const { g, y, s, W, k, t } = S; D(g, 'nino_cheer', W * 0.62, y, s); D(g, 't_cake', W * 0.42, y - 1, 46); D(g, 't_clock8', W * 0.84, y - s * 0.45, 38, { mid: true }); D(g, 'cat_sad', W * 0.18, y, s * 0.72, { rot: Math.sin(t * 2) * 0.04 }) },
}
const ACT_PRE = { feast: ['gran_cheer', 't_khach', 't_khinkali', 't_bread', 't_cake'], nap: ['gran_sleep', 't_calendar'], pyjama: ['gran_sleep', 'nino_wow', 't_clock3', 't_nightcap'], greet: ['nino_cheer', 't_clock3', 't_khach'], wind: ['t_door_open', 't_nightcap'], shut: ['t_door_shut', 't_door_open', 't_tea'], bump: ['t_door_shut', 't_door_open', 't_cake', 'nino_wow', 'nino_happy'], welcome: ['t_door_open', 't_cake', 'nino_happy'], dance: ['nino_sad', 't_glasses'], here: ['t_star', 'nino_cheer'], hammock: ['bom_sleep', 'nino_sad', 't_clock8'], run: ['nino_cheer'], rescue: ['t_ladder', 't_helmet', 't_bucket', 'nino_wow', 'nino_happy'], phone: ['nino_cheer', 't_phone'], catcake: ['cat_cheer', 't_cake', 'nino_wow'], cakesafe: ['cat_sad', 't_cake', 't_clock8'], bread: ['t_bread'], bigfish: ['t_fish'], fishaway: ['t_fish', 'cat_wow', 'cat_happy'], fishgive: ['t_fish', 'cat_cheer', 'cat_happy'], fishrain: ['t_fish', 'cat_wow'], milk: ['t_milk', 'cat_cheer'] }
const preloadAct = (n) => preload(ACT_PRE[n] ?? [])
/** Какие сцены умеет последний — для проверки данных. */
export const ACT_NAMES = Object.keys(ACTS)

/* ═════════ «Передай дальше» ═════════ */
export type Oops = 'bare' | 'offended' | 'cough' | 'knot' | 'wrong' | 'glasses' | 'you' | 'norom' | 'whose' | 'empty'
export interface GossipScene {
  round(o: { src: Who; right: [Who, Who?]; to: number; cat?: boolean; cake?: boolean }): void
  /** Что лежит в корзинке: прищепка (o, tko, metki), რომ. */
  load(o: { quote?: boolean; tail?: string | null; rom?: boolean }): void
  /** Куда смотрит верёвка: 0 — верхнее окно, 1 — нижнее. */
  aim(to: number): void
  /** Корзинка едет сама (0…1), пока думаешь. */
  creep(k: number): void
  ride(): Promise<void>
  ok(gift: string, treat?: string): Promise<void>
  oops(kind: Oops, gift?: string): Promise<void>
  /** Крикнул сам: кот слезает со стола. */
  shout(ok: boolean): Promise<void>
  fly(): void
  destroy(): void
}
const NAMES = { par: 'Попугай', tell: 'Рассказчик', nino: 'Нино', gran: 'Бабушка' }
export function makeGossipScene(host: HTMLElement, ctx: Ctx): GossipScene {
  const P = dust(mulberry(ctx.lesson * 31 + 3))
  let W = 0, H = 0, R = null, sc = null, bk = 0, load = {}, mood = {}, ex = null, fat = 0, wrap = 0, gust = 0, cakeCat = 0
  const C = clocks(() => sc)
  const lw = () => W * 0.3, box = (i) => { const w = Math.min(W * 0.235, H * 0.42), h = Math.min(H * 0.375, w * 1.05); return { x: W - w - 10, y: i ? H * 0.56 : H * 0.075, w, h } }
  const srcBox = () => { const b = box(0); return { ...b, x: 10 } }
  const from = () => ({ x: W * 0.285, y: H * 0.61 }), to = (i = R?.to ?? 0) => { const b = box(i); return { x: b.x - 3, y: b.y + b.h * 0.42 } }
  const sag = () => 10 + (load.quote ? 5 : 0) + (R?.cat ? 5 : 0)
  const bomX = () => W * 0.15
  sc = createScene(host, {
    className: 'sd-cv', reduced: ctx.reduced,
    layout(s) { W = s.W; H = s.H; ctx.onLayout?.() },
    paint(g) {
      sky(g, W, H, ctx.lesson)
      const b = box(0), l = b.w + 20
      wall(g, 0, 0, l, H, ['#F0D3A4', '#DFB37F']); wall(g, W - l, 0, l, H, ['#E7B9A0', '#D99B82'])
      for (const x of [l, W - l]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); stroke(g, 2) }
      flags(g, l, 4, W - l, 4, clamp(ctx.lesson, 1, 15))
      g.fillStyle = '#C9B08A'; g.fillRect(l, H - 12, W - 2 * l, 12); g.beginPath(); g.moveTo(l, H - 12); g.lineTo(W - l, H - 12); stroke(g, 1.6)
      const s = srcBox(); win(g, s.x, s.y, s.w, s.h); win(g, b.x, b.y, b.w, b.h, true, '#2A8A83'); const c = box(1); win(g, c.x, c.y, c.w, c.h, true, '#8C6BB5')
    },
    frame(g, dt, t) {
      const live = C.step(dt)
      if (!R) return false
      // дальняя верёвка с бельём: порыв ветра поднимает его выше крыш
      const l = box(0).w + 20, a = { x: l, y: H * 0.3 }, c = { x: W - l, y: H * 0.2 }
      g.save(); g.globalAlpha = 0.9; if (gust) g.translate(0, -gust * H * 0.1); rope(g, a, c, 5); laundry(g, a, c, 5, t * (1 + gust * 6), clamp(2 + Math.floor(ctx.lesson / 3), 2, 6), 1 + gust * 4); g.restore()
      // первый: чья новость
      const s = srcBox(); bust(g, s.x, s.y, s.w, s.h, R.src, mood.src ?? 'happy', { dy: Math.sin(t * 1.8) * 1.5 - (mood.src === 'cheer' ? hop(t * 1.4) * 5 : 0) }); sill(g, s.x, s.y + s.h, s.w)
      // соседи
      R.right.forEach((who, i) => {
        if (!who) return
        const b = box(i), act = i === R.to, m = mood[i] ?? (act ? 'happy' : 'sleep'), e = ex?.at === i ? ex : null
        bust(g, b.x, b.y, b.w, b.h, who, m, { flip: e?.flip, dy: Math.sin(t * 1.7 + i) * 1.5 - (m === 'cheer' ? hop(t * 1.5) * 5 : 0), dx: e?.shake ? Math.sin(t * 34) * 3 * (1 - e.k) : 0, rot: e?.tilt ? Math.sin(t * 5) * 0.12 : 0 })
        sill(g, b.x, b.y + b.h, b.w)
        text(g, NAMES[who] ?? '', b.x + b.w / 2, b.y + b.h + 4, 11, act ? INK : '#7A6B52')
        if (!act && m === 'sleep') zzz(g, b.x + b.w * 0.6, b.y + 18, t + i, 9)
      })
      // стол с тортом и кот (урок «Я же сказал!»)
      if (R.cake) { const x = W * 0.52, y = H - 8; table(g, x, y, W * 0.22); D(g, 't_cake', x + 8, y - 25, H * 0.15); const j = cakeCat; D(g, j ? 'cat_sad' : 'cat_cheer', x - W * 0.09 - j * W * 0.06, y - (j ? 0 : 20) - hop(j) * 26, H * 0.24, { rot: j ? 0 : 0.18 + Math.sin(t * 3) * 0.05 }) }
      // Бомбора на балконе
      const by = H - 14, bh = H * 0.5
      const say = ex?.kind === 'shout'
      D(g, fat > 0.5 ? 'bom_wow' : say ? 'bom_wow' : ex?.kind === 'ride' ? 'bom_point' : mood.bom ?? 'bom_happy', bomX(), by - (mood.bom === 'bom_cheer' ? hop(t * 1.5) * 5 : 0), bh, { sx: 1 + fat * 0.55 })
      if (wrap) D(g, 't_blanket', bomX(), by - bh * 0.08, bh * 0.66 * wrap)
      rr(g, 3, by - 22, l - 1, 24, 4); fillS(g, '#8A5B34', 1.6); for (let x = 9; x < l - 2; x += 9) { g.beginPath(); g.moveTo(x, by - 18); g.lineTo(x, by - 2); stroke(g, 2.4, '#C9803E') }
      // верёвка и корзинка
      const A = from(), Bx = to(), wob = ex?.kind === 'knot' ? Math.sin(t * 40) * 6 * (1 - ex.k) : 0
      rope(g, A, Bx, sag(), wob); g.beginPath(); g.arc(A.x, A.y, 5, 0, PI2); fillS(g, '#C9D3DD', 1.6); g.beginPath(); g.arc(Bx.x, Bx.y, 5, 0, PI2); fillS(g, '#C9D3DD', 1.6)
      const p = on(A, Bx, sag(), bk), sw = Math.sin(t * 3) * 0.05 + (ex?.kind === 'ride' ? Math.sin(t * 11) * 0.12 : 0) + (ex?.kind === 'knot' ? ex.k * PI2 * 2 : 0), bs = clamp(H * 0.19, 34, 50)
      if (ex?.kind === 'knot') { g.beginPath(); for (let i = 0; i < 26; i++) g.lineTo(p.x + Math.cos(i * 1.9) * (12 + (i % 5) * 4), p.y + Math.sin(i * 2.3) * (9 + (i % 4) * 4)); stroke(g, 4.4); stroke(g, 2, '#F3E2BE') }
      g.save(); g.translate(p.x, p.y); g.rotate(sw)
      if (R.cat) D(g, ex?.kind === 'ride' ? 'cat_cheer' : 'cat_happy', 0, bs * 0.72, bs * 1.15)
      if (load.quote) D(g, 't_note', -bs * 0.1, bs * 0.62, bs * 0.7)
      if (load.gift) D(g, 't_' + load.gift, 0, bs * 0.66, bs * 0.8)
      D(g, 't_basket', 0, bs + 2, bs)
      if (load.rom) { rr(g, -17, bs * 0.55, 34, 15, 4); fillS(g, '#FFFDF4', 1.5); text(g, 'რომ', 0, bs * 0.55 + 8, 11, NAVY) }
      if (load.tail) pin(g, bs * 0.32, bs * 0.45, 24, PIN[load.tail], 0.2)
      g.restore()
      if (ex?.draw) ex.draw(g, ex.k, t)
      const parts = P.draw(g, dt)
      return live || parts || true
    },
    destroy() { off(); C.clear() },
  })
  const off = onSprite(() => sc?.touch())
  const tone = (f, d = 0.1, type = 'triangle') => ctx.tone?.(f, d, type, 0.04)
  const play = async (d, e) => { ex = { ...e, k: 0 }; const mine = ex; await C.run(d, (k) => { mine.k = k }); if (ex === mine) ex = null }
  const goBack = () => C.run(0.55, (k) => { bk = 1 - ease(k) })
  const arc = (g, name, a, b, k, h, size) => { const u = ease(k); D(g, name, lerp(a.x, b.x, u), lerp(a.y, b.y, u) - Math.sin(u * Math.PI) * h, size, { mid: true, rot: k * 5 }) }
  const mid = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })
  return {
    round(o) {
      R = o; bk = 0; load = {}; mood = {}; ex = null; fat = 0; wrap = 0; cakeCat = 0
      preload([o.src, ...o.right.filter(Boolean)].flatMap((w) => ['happy', 'cheer', 'wow', 'sleep', 'sad'].map((m) => `${w}_${m}`))); preload(['bom_happy', 'bom_wow', 'bom_cheer', 'bom_point', 't_basket', 't_note', 'cat_happy', 'cat_cheer', 't_cake', 'cat_sad'])
      sc.touch()
    },
    load(o) { Object.assign(load, o); sc.touch() },
    aim(i) { if (R) R.to = i; sc.touch() },
    creep(k) { bk = k; sc.touch() },
    async ride() { tone(420, 0.25); const k0 = bk; await play(0.7, { kind: 'ride', draw: (g, k) => { bk = lerp(k0, 1, ease(k)) } }); bk = 1 },
    async ok(gift, treat = 'khinkali') {
      const i = R.to; mood[i] = 'cheer'; load.quote = false; load.tail = null; load.rom = false
      const S = mid(srcBox()), B = mid(box(i)); preload(['t_' + gift, 't_' + treat]); tone(660); tone(880, 0.2)
      if (R.cat) { P.add('heart', B.x, B.y - 10, 4, { up: 70 }); load.gift = treat; await C.run(0.7, () => {}); await goBack() } else {
        await play(0.85, { draw: (g, k) => arc(g, 't_' + gift, B, S, k, H * 0.2, H * 0.17) })
        mood.src = 'cheer'; P.add('conf', S.x, S.y, 10); load.gift = treat; await goBack()
      }
      mood.bom = 'bom_cheer'; P.add('conf', bomX(), H * 0.5, 10); await C.run(0.45, () => {}); load.gift = null
    },
    async oops(kind, gift = 'khinkali') {
      const i = R.to, B = mid(box(i)), M = { x: bomX(), y: H * 0.62 }, bh = H * 0.5
      preload(['t_' + gift, 't_button', 't_glasses', 't_blanket', 't_book'])
      load.quote = false; load.tail = null; load.rom = false
      const food = ['khinkali', 'fish', 'khach', 'milk', 'cake', 'bread', 'tea'].includes(gift)
      if (kind === 'bare' || kind === 'glasses') {
        // соседи решили, что это ты: кормят, пока не лопнет пуговица, или кутают в плед
        mood[i] = 'wow'; if (kind === 'glasses') await play(0.9, { at: i, tilt: true, draw: (g, k, t) => D(g, 't_glasses', B.x + Math.sin(t * 14) * 5, B.y + 12, 34, { mid: true }) })
        mood[i] = 'cheer'
        if (gift === 'blanket') { await play(0.8, { draw: (g, k) => arc(g, 't_blanket', B, M, k, H * 0.2, 46) }); await C.run(0.45, (k) => { wrap = back(k) }); mood.src = 'sad'; await C.run(0.7, () => {}) } else {
          await play(1.7, { draw: (g, k) => { for (let n = 0; n < 6; n++) { const a = seg(k, n * 0.13, n * 0.13 + 0.28); if (a > 0 && a < 1) arc(g, 't_' + gift, B, M, a, H * 0.25, H * 0.15) } if (food) fat = seg(k, 0.25, 0.95) } })
          mood.src = 'sad'
          if (food) { tone(180, 0.15, 'square'); P.add('conf', M.x, M.y, 8); await play(0.8, { draw: (g, k) => D(g, 't_button', M.x + k * W * 0.6, M.y - Math.sin(k * 2.4) * H * 0.5, 20, { mid: true, rot: k * 14 }) }) }
        }
      } else if (kind === 'norom') {
        // рассказчик листает книгу, а в строчке дыра: слова верные, не хватает одного
        mood[i] = 'wow'; tone(520, 0.12, 'triangle')
        await play(1.6, { at: i, tilt: true, draw: (g, k, t) => { const y = B.y + 20 - hop(k, 3) * 4; D(g, 't_book', B.x, y, H * 0.17, { mid: true, rot: Math.sin(t * 9) * 0.06 }); g.save(); g.setLineDash([5, 4]); rr(g, B.x - 23, y - H * 0.15, 46, 22, 7); fillS(g, '#DCE8F7', 0); stroke(g, 2.2, NAVY); g.restore(); text(g, '?', B.x, y - H * 0.15 + 12, 15, NAVY) } })
      } else if (kind === 'you') { mood[i] = 'cheer'; mood.src = 'sad'; await play(1.3, { at: i, draw: (g, k, t) => D(g, 't_' + gift, B.x, B.y + 16 - hop(k, 4) * 5, H * 0.2 * (1 - seg(k, 0.75, 1) * 0.7), { mid: true }) }) } else if (kind === 'offended') { mood[i] = 'sad'; tone(240, 0.2, 'square'); await play(1.2, { at: i, shake: true, flip: true, draw: (g, k) => { for (let n = 0; n < 3; n++) { const r = 8 + ((k * 3 + n / 3) % 1) * 20; g.beginPath(); g.arc(B.x - 30, B.y - 20, r, 0, PI2); stroke(g, 2, `rgba(224,26,60,${1 - r / 30})`) } } }) } else if (kind === 'cough') {
        mood[i] = 'wow'; await play(0.7, { at: i, shake: true }); tone(140, 0.25, 'square')
        await play(0.9, { at: i, draw: (g, k) => { g.save(); g.translate(lerp(B.x, W * 0.42, k), B.y - Math.sin(k * Math.PI) * H * 0.25 + k * H * 0.3); g.rotate(-k * 9); rr(g, -22, -11, 44, 22, 5); fillS(g, '#FFFDF4', 1.8); text(g, 'რომ', 0, 1, 14, NAVY); g.restore() } }); P.add('conf', B.x - 24, B.y, 5)
      } else if (kind === 'knot') { bk = 0.5; tone(200, 0.3, 'square'); await play(1.2, { kind: 'knot' }) } else if (kind === 'wrong') { mood.src = 'wow'; mood[i] = 'wow'; const S = srcBox(); await play(1.1, { draw: (g, k, t) => text(g, '!', S.x + S.w - 6, S.y + 6 + Math.sin(t * 20) * 3, 26, RED) }) } else if (kind === 'whose') { mood[i] = 'wow'; P.add('q', B.x, B.y - 10, 5, { up: 60 }); await play(1.2, { at: i, tilt: true, draw: (g, k, t) => { text(g, '?', B.x - 26, B.y - 18 + Math.sin(t * 6) * 3, 22, RED) } }) } else if (kind === 'empty') { mood[i] = 'sad'; await play(1, { at: i, tilt: true, draw: (g, k, t) => text(g, '…', B.x - 34, B.y + 4, 24) }) }
      await goBack(); if (fat || wrap) { const f = fat, w = wrap; await C.run(0.35, (k) => { fat = f * (1 - k); wrap = w * (1 - k) }) }
      mood = {}; load = {}; sc.touch()
    },
    async shout(good) {
      tone(300, 0.3, 'sawtooth'); const x0 = bomX() + W * 0.1, y0 = H * 0.68
      await play(0.8, { kind: 'shout', draw: (g, k) => { for (let n = 0; n < 4; n++) { const r = ((k * 1.6 + n / 4) % 1) * W * 0.34; g.beginPath(); g.arc(x0, y0, r, -0.7, 0.7); stroke(g, 4, `rgba(224,26,60,${1 - r / (W * 0.36)})`) } } })
      if (good) { await C.run(0.6, (k) => { cakeCat = ease(k) }); mood.bom = 'bom_cheer'; P.add('conf', W * 0.52, H * 0.7, 10); await C.run(0.5, () => {}) }
    },
    fly() { P.add('note', W / 2, H * 0.35, 8, { up: 60 }); void C.run(1.6, (k) => { gust = Math.sin(k * Math.PI) }); sc.touch() },
    destroy() { sc?.destroy(); C.clear() },
  }
}
