// @ts-nocheck
// Двор-суд — холст «Кошачьего суда» (courtLevel): провод с двенадцатью голубями (слева за гуся, справа за кота), театр теней,
// гусь-прокурор в парике, судья-дедушка с половником, кот и холодильник в углу, который иногда гудит: разгадка всё время на виду.
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { draw, onSprite, preload } from './sprites'
import { SPOTS, type Replay } from './cases'

const INK = '#2A1F18'
export interface CourtScene {
  /** Свидетель говорит: в театре декорации мест, фигурка ждёт. */
  witness(spots: string[], fig: string): void
  /** Экран театра: прямоугольник для фото, которое открыла лупа. */
  screen(): [number, number, number, number]
  rect(i: number): [number, number, number, number]
  place(i: number, ok: boolean, open?: boolean): Promise<void>
  goose(mode: 'calm' | 'talk'): void
  slam(ok: boolean, kind: 'disagree' | 'nothing'): Promise<void>
  /** Улика на стол судье: верная — половник подпрыгнул, чужую жуёт гусь. */
  proof(ok: boolean): Promise<void>
  /** Немой повтор; light — свет включается, и виноватый виден в красках. */
  replay(r: Replay): void
  light(): Promise<void>
  hero(name: string | null): Promise<void>
  clear(): void
  /** Голоса голубей: сколько за кота. */
  votes(n: number, yawn?: boolean): void
  wave(): void
  verdict(): Promise<void>
  credits(): Promise<void>
  destroy(): void
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }

export function createCourt(host: HTMLElement, o: { reduced?: boolean; fx?: any }): CourtScene {
  let G = null, spots = [], fig = null, act = null, lit = 0, litTo = 0, hero = null, votes = 0, yawn = -1, yawnT = 0, wave = 0, wig = null, wigGone = 0, gooseM = 'calm', puffT = 0, ladle = 0, shock = 0, joy = 0, paper = null, puffs = [], cred = 0, openFridge = 0, chew = 0
  const birds = Array.from({ length: 12 }, (_, i) => ({ i, x: -1, tx: 0, t: 1, x0: 0 }))
  const wait = (ms) => new Promise((res) => setTimeout(res, (o.reduced ? ms * 0.5 : ms) / sceneSpeed()))
  preload(['judge', 'judge_wow', 'ladle', 'goose', 'goose_talk', 'goose_puff', 'wig', 'dog', 'pigeon', 'pigeon_fly', 'paw', 'b_happy', 'b_cheer', 'b_guilty', 'c_happy', 'c_cheer', 'c_sleep', 'n_happy', 'n_wow', ...['table', 'fridge', 'fridgeopen', 'window', 'windowopen', 'door', 'dooropen', 'sofa', 'tree', 'kennel', 'cake', 'key', 'cheese', 'fish', 'khach', 'sea', 'mount', 'train', 'flat', 'khin'].map((k) => 't_' + k)])
  function layout({ W, H }) {
    const th = Math.max(84, H * 0.5), tw = Math.min(W * 0.9, 340)
    G = { W, H, gy: H - 8, x: (W - tw) / 2, y: 46, w: tw, h: th, sp: Math.min(24, W * 0.043) }
    seat(true)
  }
  const wireY = (x) => { const t = x / G.W; return 29 + 22 * t * (1 - t) }
  function seat(now = false) {
    if (!G) return
    birds.forEach((b, i) => {
      const mine = i >= 12 - votes, tx = mine ? G.W - 12 - (11 - i) * G.sp : 12 + i * G.sp
      const x = i === yawn ? G.W * 0.5 : tx
      if (now || b.x < 0) { b.x = b.tx = x; b.t = 1 } else if (Math.abs(b.tx - x) > 1) { b.x0 = b.x; b.tx = x; b.t = -(i % 4) * 0.12 }
    })
  }
  function paint(g, { W, H }) {
    const a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#8CCBF5'); a.addColorStop(1, '#EAF7FF'); g.fillStyle = a; g.fillRect(0, 0, W, H)
    g.fillStyle = '#F6DDB0'; g.strokeStyle = INK; g.lineWidth = 2; g.fillRect(-4, H * 0.42, W + 8, H); g.strokeRect(-4, H * 0.42, W + 8, H)
    g.fillStyle = '#D8B98A'; g.fillRect(0, G.gy - 5, W, 20); g.beginPath(); g.moveTo(0, G.gy - 5); g.lineTo(W, G.gy - 5); g.stroke()
    g.strokeStyle = '#4A4038'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, wireY(0)); g.quadraticCurveTo(W / 2, 40, W, wireY(W)); g.stroke()
    // рама театра
    g.fillStyle = '#A8692E'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, G.x - 6, G.y - 2, G.w + 12, G.h + 10, 8); g.fill(); g.stroke()
  }
  const set = (i, n = spots.length) => { const w = G.w / n; return [G.x + w * (i + 0.5), G.y + G.h - 7, Math.min(w * 0.86, G.h * 0.8)] }
  const at = (id, i) => { const [x, y, s] = set(i); return id === 'table' ? [x, y - s * 0.55] : id === 'sofa' ? [x, y - s * 0.32] : id === 'window' ? [x, y - s * 0.1] : [x + (id === 'yard' ? s * 0.3 : 0), y] }
  const feathers = (x, y, k = 12, c = ['#FFFDF6', '#E6E9F0']) => { for (let i = 0; i < k; i++) puffs.push({ x, y, vx: Math.cos(i * 2.4) * (40 + (i % 4) * 22), vy: -50 - (i % 5) * 18, r: i, t: 0, life: 0.9 + (i % 3) * 0.2, c: c[i % c.length] }); touch() }

  let inside = false
  // touch внутри кадра завёл бы второй цикл отрисовки: кадр и так идёт дальше
  const touch = () => { if (!inside) scene.touch() }
  const scene = createScene(host, {
    reduced: o.reduced, className: 'db-cv', layout, paint,
    frame(g, dt, time, size) { inside = true; try { return frame(g, dt, time, size) } finally { inside = false } },
  })
  function frame(g, dt, time, { W, H }) {
      if (!G) return false
      // «меньше движения»: часы сцены стоят — всё сразу в готовом виде
      if (o.reduced) { if (fig?.at != null) fig.t = fig.ok ? 1 : 0.25; if (act) act.t = 2.3; if (hero) hero.t = 0.8; if (paper) paper.t = 1; birds.forEach((b) => { b.t = 1; b.x = b.tx }); puffs = []; wig = null; if (cred) cred = 3.6 }
      if (joy > 0) joy -= dt; if (wave > 0) wave -= dt; if (shock > 0) shock -= dt; if (ladle > 0) ladle -= dt; if (chew > 0) chew -= dt
      lit += Math.sign(litTo - lit) * Math.min(Math.abs(litTo - lit), dt * 3)
      theatre(g, dt, time)
      // провод
      for (const b of birds) {
        if (b.t < 1) { b.t = Math.min(1, b.t + dt * (o.reduced ? 9 : 1.7)); const u = Math.max(0, b.t); b.x = b.x0 + (b.tx - b.x0) * u }
        const fly = b.t < 1 && b.t > 0, up = fly ? Math.sin(b.t * 3.14) * 16 : wave > 0 ? Math.max(0, Math.sin(time * 9 - b.i * 0.7)) * 9 : joy > 0 ? Math.abs(Math.sin(time * 8 + b.i)) * 5 : 0
        draw(g, fly || up > 4 ? 'pigeon_fly' : 'pigeon', b.x, wireY(b.x) + 2 - up, 21, { flip: b.i < 12 - votes })
      }
      if (yawn >= 0) { yawnT += dt; const b = birds[yawn]; g.strokeStyle = INK; g.lineWidth = 1.8; for (let i = 0; i < 2; i++) { const k = (yawnT * 0.7 + i * 0.5) % 1, z = 4 + k * 3, x = b.x + 9 + k * 9, y = wireY(b.x) - 14 - k * 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + z, y); g.lineTo(x, y + z); g.lineTo(x + z, y + z); g.stroke() } if (yawnT > 2.6) { yawn = -1; seat() } }
      // нижний ряд: гусь, судья, кот, холодильник
      const hh = H - G.y - G.h - 8, low = Math.max(58, Math.min(118, hh + 14)), gy = G.gy
      const talk = gooseM === 'talk'
      puffT += ((talk ? 1 : 0) - puffT) * Math.min(1, dt * 7)
      const gh = low * (0.92 + puffT * 0.26), gx = W * 0.15, gn = chew > 0 ? (Math.sin(time * 22) > 0 ? 'goose_talk' : 'goose') : talk ? (Math.sin(time * 14) > -0.2 ? 'goose_puff' : 'goose_talk') : 'goose'
      draw(g, gn, gx, gy, gh, { flip: true, rot: talk ? Math.sin(time * 9) * 0.03 : 0 })
      if (wigGone > 0) wigGone -= dt
      else draw(g, 'wig', gx + gh * 0.075, gy - gh * 0.8 + (talk ? Math.sin(time * 14) * 1.5 : 0), gh * 0.24, { mid: true })
      
      const jx = W * 0.5, jh = low * 0.98
      draw(g, shock > 0 ? 'judge_wow' : 'judge', jx, gy - low * 0.22, jh * 0.86)
      const lift = ladle > 0 ? Math.sin(Math.min(1, ladle * 2.4) * 3.14) : 0
      draw(g, 'ladle', jx + jh * 0.42, gy - low * 0.3 - lift * 24, jh * 0.52, { rot: 0.5 + lift * 0.9 })
      g.fillStyle = '#A8692E'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, jx - W * 0.17, gy - low * 0.3, W * 0.34, low * 0.3 + 2, 5); g.fill(); g.stroke(); g.fillStyle = '#D9A066'; rr(g, jx - W * 0.19, gy - low * 0.34, W * 0.38, 8, 3); g.fill(); g.stroke()
      if (paper) { paper.t += dt; const k = Math.min(1, paper.t * 3.5), tx = paper.ok ? jx : gx, ty = paper.ok ? gy - low * 0.36 : gy - gh * 0.72; if (paper.ok || k < 1) { const s = 26 + (1 - k) * 30; g.save(); g.translate(jx + (tx - jx) * k, H + 20 + (ty - H - 20) * k); g.rotate(paper.ok ? -0.1 : k * 6); g.fillStyle = '#FFFDF6'; g.fillRect(-s / 2, -s / 2, s, s * 0.8); g.strokeRect(-s / 2, -s / 2, s, s * 0.8); g.fillStyle = '#9CCBEF'; g.fillRect(-s / 2 + 3, -s / 2 + 3, s - 6, s * 0.5); g.restore() } }
      const fx = W - 24, hum = !openFridge && time % 6 > 4.9 ? Math.sin(time * 70) : 0
      draw(g, openFridge ? 't_fridgeopen' : 't_fridge', fx + hum, gy, low * 0.86)
      if (hum) { g.strokeStyle = '#5E7A94'; g.lineWidth = 1.6; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(fx - 22 - i * 6, gy - low * 0.6, 5 + i * 3, 2.4, 3.9); g.stroke() } }
      draw(g, joy > 0 ? 'c_cheer' : 'c_happy', W * 0.785, gy - (joy > 0 ? Math.abs(Math.sin(time * 7)) * 8 : 0), low * 0.78, { rot: hum ? 0.08 : 0 })
      // парик слетает с гуся и садится коту на голову
      if (wig) { wig.t += dt; const k = Math.min(1, wig.t / 0.7), x1 = W * 0.785, y1 = gy - low * 0.79 - (joy > 0 ? Math.abs(Math.sin(time * 7)) * 8 : 0); draw(g, 'wig', gx + (x1 - gx) * k, gy - gh * 0.8 + (y1 - gy + gh * 0.8) * k - Math.sin(k * 3.14) * H * 0.3, low * 0.26, { mid: true, rot: k < 1 ? k * 12.56 : Math.sin(time * 5) * 0.05 }); if (wigGone <= 0) wig = null }
      if (cred > 0) credits(g, dt, time)
      puffs = puffs.filter((f) => { f.t += dt; const k = f.t / f.life; g.globalAlpha = Math.max(0, 1 - k); g.fillStyle = f.c; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.ellipse(f.x + f.vx * f.t, f.y + f.vy * f.t + 60 * f.t * f.t, 5 * (1 - k * 0.4), 2.6, f.r + f.t * 4, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; return f.t < f.life })
      return true
  }
  const rew = makeRewards(scene, { fx: o.fx }), un = onSprite(() => touch())

  function theatre(g, dt, time) {
    const { x, y, w, h } = G
    g.save(); rr(g, x, y + 4, w, h - 2, 4); g.clip()
    const c = g.createRadialGradient(x + w / 2, y + h * 0.5, 10, x + w / 2, y + h * 0.5, w * 0.62); c.addColorStop(0, lit > 0.5 ? '#FFFFFF' : '#FFF0BE'); c.addColorStop(1, lit > 0.5 ? '#CFE9FB' : '#E9A94A'); g.fillStyle = c; g.fillRect(x, y, w, h + 4)
    g.fillStyle = lit > 0.5 ? '#C98B4A' : '#5E3A1E'; g.fillRect(x, y + h - 9, w, 14)
    const dark = lit < 0.5
    if (act) replay(g, dt, time, dark)
    else {
      spots.forEach((id, i) => { const [sx, sy, s] = set(i), S = SPOTS[id], open = fig?.open === i; draw(g, open ? S.set + 'open' : S.set, sx, sy, s * (id === 'sofa' || id === 'table' ? 0.72 : 1), { dark, rot: open ? Math.sin(time * 5) * 0.03 : 0 }) })
      if (fig && fig.at != null && fig.open == null) {
        const f = fig, [fx, fy] = at(spots[f.at], f.at), big = /^(b_|c_|n_|dog)/.test(f.name), s = G.h * (big ? 0.62 : 0.34); f.t += dt
        let dx = 0, dy = -Math.max(0, 1 - f.t * 5) * 40, rot = 0, sx = 1
        if (!f.ok && f.t > 0.25) { const u = f.t - 0.25; if (f.gag === 'shiver') dx = Math.sin(u * 60) * 3; else if (f.gag === 'fall') { dy = -Math.sin(Math.min(1, u * 1.6) * 2.4) * 26 + u * u * 90; rot = u * 4 } else if (f.gag === 'bounce') { dy = -Math.abs(Math.sin(u * 7)) * 34 * Math.max(0, 1 - u * 0.5); rot = u * 5 } else if (f.gag === 'squash') { sx = Math.max(0.2, 1 - u * 3); dx = u * 6 } else { rot = u * 11; dy = -u * 70; dx = u * 60 } }
        else if (f.ok) { const u = Math.abs(Math.sin(f.t * 7)) * Math.max(0, 1 - f.t); dy -= u * 12 }
        draw(g, f.name, fx + dx, fy + dy, s, { rot, sx })
      }
    }
    if (hero) { hero.t += dt; const u = Math.min(1, hero.t * 2.2), out = Math.max(0, (hero.t - 1.3) * 2.6); draw(g, hero.name, x + w * 0.5 + Math.sin(hero.t * 26) * (hero.t > 0.5 && hero.t < 1.2 ? 4 : 0), y + h - 6 + (1 - u + out) * h, h * 0.74, { dark: false }); if (out > 1.1) hero = null }
    g.restore()
    // занавес: край ламбрекена
    const n = 9, cw = (w + 12) / n; g.strokeStyle = INK; g.lineWidth = 1.4
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#B0102C' : '#E01A3C'; g.beginPath(); g.moveTo(x - 6 + i * cw, y - 1); g.lineTo(x - 6 + (i + 1) * cw, y - 1); g.arc(x - 6 + (i + 0.5) * cw, y + 3, cw / 2, 0, 3.15); g.closePath(); g.fill(); g.stroke() }
  }
  function replay(g, dt, time, dark) {
    const { x, y, w, h } = G, A = act, fl = y + h - 7
    A.t += dt; if (A.frozen) A.t = Math.min(A.t, 2.6); else if (A.t > 4) A.t = 0
    const t = A.t, tx = x + w * 0.6, fridge = A.act === 'fridge', go = Math.min(1, t / 1.1), ax = x - 30 + (tx - w * 0.17 - x + 30) * go, bob = go < 1 ? Math.abs(Math.sin(t * 12)) * 4 : 0
    if (A.act === 'open') draw(g, t > 1.7 ? 't_windowopen' : 't_window', tx + w * 0.05, fl - h * 0.12, h * 0.66, { dark })
    else { draw(g, 't_table', fridge ? x + w * 0.3 : tx, fl, h * 0.46, { dark }) }
    if (fridge) draw(g, t > 1.5 ? 't_fridgeopen' : 't_fridge', x + w * 0.76, fl, h * 0.8, { dark })
    const ty = fl - h * 0.27, th = h * 0.32
    if (A.act === 'eat') { const left = t < 1.5 ? 1 : Math.max(0, 1 - (t - 1.5) / 0.9); if (left > 0) { g.save(); g.beginPath(); g.rect(tx - th + th * 2 * (1 - left), 0, th * 2, G.H); g.clip(); draw(g, A.thing, tx, ty, th, { dark }); g.restore() } if (t > 1.5 && t < 2.5) for (let i = 0; i < 4; i++) { g.fillStyle = dark ? '#3A2418' : '#F7CF8A'; g.beginPath(); g.arc(tx - 14 + ((i * 13 + t * 90) % 30), ty - 10 + ((t * 80 + i * 17) % 34), 2.4, 0, 7); g.fill() } }
    if (A.act === 'take') { const k = Math.max(0, Math.min(1, (t - 1.4) * 2)); draw(g, A.thing, tx + (ax - tx) * k, ty - Math.sin(k * 3) * 26, th * (1 - k * 0.45), { dark, mid: false }) }
    if (fridge) { // сам купил, сам убрал — и забыл
      const k = Math.min(1, t / 1.3); if (t < 1.6) draw(g, A.thing, x + (w * 0.7) * k, fl - h * 0.34, th * 0.8, { dark }) }
    const px = fridge ? x - 30 + (w * 0.52 + 30) * go : ax
    draw(g, !dark && A.act === 'eat' && A.actor[0] === 'b' ? 'b_guilty' : !dark && A.actor === 'n_happy' ? 'n_wow' : A.actor, px, fl - bob, h * 0.74, { dark, rot: A.act === 'eat' && t > 1.5 && t < 2.5 ? Math.sin(t * 20) * 0.05 : 0 })
  }
  function credits(g, dt, time) {
    cred += dt
    // по верёвке едут сценки курса, кот машет
    const list = ['t_flat', 't_train', 't_mount', 't_khin', 't_sea', 't_cake', 't_key', 't_fish'], { W } = G, y0 = G.y + G.h * 0.32
    g.save(); g.beginPath(); g.rect(G.x, G.y + 4, G.w, G.h - 2); g.clip(); g.fillStyle = '#FFF6D8'; g.fillRect(G.x, G.y, G.w, G.h + 4)
    g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, y0 - 18); g.lineTo(W, y0 - 18); g.stroke()
    list.forEach((k, i) => { const x = W + 40 + i * 74 - cred * 105, sw = Math.sin(time * 3 + i) * 0.1; if (x < -40 || x > W + 40) return; g.save(); g.translate(x, y0 - 18); g.rotate(sw); g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, -27, 3, 54, 58, 5); g.fill(); g.stroke(); draw(g, k, 0, 32, 42, { mid: true }); g.restore() })
    g.restore()
  }
  return {
    witness(s, name) { spots = s; fig = { name, at: null }; act = null; hero = null; litTo = 0; touch() },
    screen() { return [G.x, G.y + 4, G.w, G.h - 2] },
    rect(i) { const w = G.w / spots.length; return [G.x + w * i, G.y + 14, w, G.h - 14] },
    async place(i, ok, open) {
      fig = open ? { name: fig.name, open: i, at: i, ok, t: 0 } : { name: fig.name, at: i, ok, gag: SPOTS[spots[i]].gag, t: 0 }; touch(); await wait(ok ? 850 : 1200)
      if (!ok) { const [x, y] = set(i); feathers(x, y - 30, 7, ['#FFE48A', '#F7CF8A']); fig = { name: fig.name, at: null } } touch()
    },
    goose(m) { gooseM = m; touch() },
    async slam(ok, kind) {
      ladle = 0.42; const x = G.W * 0.15, y = G.gy - 96
      if (ok) { gooseM = 'calm'; wig = { t: 0 }; wigGone = 2.8; feathers(x, y + 20, 16); shock = 0.8 } else { gooseM = 'talk'; chew = 0.5 }
      touch(); await wait(ok ? 1050 : 700); if (o.reduced) { ladle = shock = chew = wigGone = 0; touch() }
    },
    async proof(ok) { paper = { ok, t: 0 }; touch(); await wait(300); if (ok) { ladle = 0.42; shock = 0.9; rew.bloom(G.W * 0.5, G.gy - 40) } else { chew = 1; feathers(G.W * 0.15, G.gy - 70, 10, ['#9CCBEF', '#FFFDF6']) } touch(); await wait(ok ? 750 : 900); if (!ok) paper = null },
    replay(r) { spots = []; fig = null; paper = null; act = { ...r, t: 0 }; litTo = 0; lit = 0; touch() },
    async light() { act.t = Math.max(1.9, Math.min(act.t, 2.3)); act.t = 2.3; act.frozen = 1; litTo = lit = 1; shock = 1.8; if (act.act === 'fridge') openFridge = 1; feathers(G.x + G.w * 0.6, G.y + 40, 10, ['#FFE48A', '#FFFDF6']); touch(); await wait(1500) },
    async hero(name) { if (!name) return; hero = { name, t: 0 }; touch(); await wait(900); if (o.reduced) { hero = null; touch() } },
    clear() { spots = []; fig = null; act = null; lit = litTo = 0; paper = null; touch() },
    votes(n, y) { votes = Math.max(0, Math.min(12, n)); if (y) { yawn = Math.min(11, 12 - votes); yawnT = 0 } else yawn = -1; seat(); touch() },
    wave() { wave = 2; wigGone = 3; wig = { t: 0 }; touch() },
    async verdict() { votes = 12; yawn = -1; seat(); joy = 3; wave = 2.4; ladle = 0.42; rew.fireworks?.(G.W * 0.28, G.H * 0.3); rew.fireworks?.(G.W * 0.72, G.H * 0.24); touch(); await wait(1900) },
    async credits() { cred = 0.01; joy = 9; openFridge = 1; touch(); await wait(8800); cred = 0 },
    destroy() { un(); scene.destroy() },
  }
}
