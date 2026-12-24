// @ts-nocheck
// Экран кухонной камеры (cameraLevel): что записалось — то и видно. Поступок виден целиком («видел») или кот закрыл
// объектив, слышен только звук, а потом — одни следы («понял по следам»). Вторая камера показывает правду (acts.ts).
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { CAST, FL, VH, VW, drawAct } from './acts'
import { drawSprite, onSprite, preload } from './sprites'
import { paintRoom } from './rooms'
import { DEEDS } from './cases'

const INK = '#2A1F18'
export interface Seg { id: string; saw: boolean; key: string }
export const roomOf = (id) => { const a = DEEDS[id].act; return ['eat', 'drink', 'open', 'break', 'bake', 'bring'].includes(a) ? 'kitchen' : ['sleep', 'buy'].includes(a) ? 'pantry' : 'hall' }
export const SOUND = { eat: 'хрум-хрум', drink: 'буль-буль', open: 'скри-и-ип', close: 'бум!', break: 'дзынь!', hide: 'шур-шур', go: 'топ-топ', come: 'топ-топ', buy: 'дзинь-дзинь', bring: 'топ-топ', bake: 'пш-ш-ш', left: 'шлёп', lose: 'дзынь…', find: 'ага!', sleep: 'хр-р-р' }
const COVERS = ['paw', 'hat', 'photo']
export interface Cctv {
  film(segs: Seg[], who: boolean): void
  /** Где стоит плёнка: отрезок и доля 0…1. */
  at(i: number, u: number): void
  thumb(c: HTMLCanvasElement, i: number, u: number): void
  jam(on: boolean): void
  /** Вторая камера: сценка отрезка. */
  reveal(i: number, ms: number, silent: boolean): Promise<void>
  bow(): Promise<void>
  destroy(): void
}
const backs = {}
function backOf(room, W) {
  const w = Math.min(900, Math.ceil(W)), key = room + w; if (backs[key]) return backs[key]
  const c = document.createElement('canvas'); c.width = w; c.height = Math.ceil((w * (VH + 60)) / VW); const g = c.getContext('2d'); if (g) { g.scale(w / VW, w / VW); g.translate(0, 60); paintRoom(g, room) }
  return (backs[key] = c)
}
const back = (g, room, W) => { const b = backOf(room, W); g.drawImage(b, 0, -60, VW, VH + 60) }
function cover(g, kind, k, time) {
  // k: 0 — объектив открыт, 1 — закрыт
  if (kind === 'paw') {
    const y = VH + 130 - k * 176, x = 150 + Math.sin(time * 5) * 5 * k; g.fillStyle = '#9AA0A6'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 128, VH + 80); g.quadraticCurveTo(x - 178, y - 60, x - 104, y - 100); g.quadraticCurveTo(x, y - 168, x + 104, y - 100); g.quadraticCurveTo(x + 178, y - 60, x + 128, VH + 80); g.fill(); g.stroke()
    g.fillStyle = '#F2A7B0'; for (const [dx, dy, rx, ry] of [[0, 8, 58, 42], [-82, -42, 23, 27], [-30, -74, 24, 29], [30, -74, 24, 29], [82, -42, 23, 27]]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill(); g.stroke() }
  } else if (kind === 'hat') {
    const y = -210 + k * 210; g.fillStyle = '#A8692E'; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(-10, y - 60, 320, 250); g.strokeStyle = '#6B3D14'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-10 + i * 54, y - 60); g.lineTo(-40 + i * 54, y + 170); g.stroke() } for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-10, y - 40 + i * 48); g.quadraticCurveTo(150, y - 20 + i * 48, 310, y - 40 + i * 48); g.stroke() }
    g.fillStyle = '#E01A3C'; g.strokeStyle = INK; g.fillRect(-10, y + 128, 320, 34); g.strokeRect(-10, y + 128, 320, 34); drawSprite(g, 'c_cheer', 250, y + 250 + Math.sin(time * 6) * 4, 100)
  } else {
    // фото пустой кухни на скотче — и хвост из-под него
    g.save(); g.translate(150, 95 - (1 - k) * 230); g.rotate(-0.05 + Math.sin(time * 2.500) * 0.02); g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 3; g.fillRect(-140, -92, 280, 186); g.strokeRect(-140, -92, 280, 186); g.save(); g.beginPath(); g.rect(-128, -80, 256, 150); g.clip(); g.translate(-128, -80); g.scale(256 / VW, 256 / VW); back(g, 'kitchen', 400); g.restore(); g.font = '700 15px system-ui'; g.fillStyle = INK; g.textAlign = 'center'; g.fillText('тут никого нет, честно', 0, 87)
    g.fillStyle = 'rgba(245,184,32,.8)'; for (const [x, y, r] of [[-132, -86, -0.7], [132, -86, 0.7]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-26, -8, 52, 16); g.restore() } g.restore()
    if (k > 0.8) { const s = Math.sin(time * 6) * 16; g.strokeStyle = INK; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(240, VH + 6); g.quadraticCurveTo(272, 160, 256 + s, 122); g.stroke(); g.strokeStyle = '#9AA0A6'; g.lineWidth = 11; g.stroke() }
  }
}
const say = (g, s, x, y, size, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `800 ${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#FFFDF6'; g.strokeText(s, 0, 0); g.fillStyle = '#B0102C'; g.fillText(s, 0, 0); g.restore() }
function after(g, d, room, time) {
  const [a, m] = d.after, win = a === 'winopen', door = a === 'dooropen' || a === 'door'
  if (win) drawSprite(g, 't_winopen', 42, 72, 74, { mid: true }); else if (door) drawSprite(g, 't_' + a, 252, FL - 2, 112); else drawSprite(g, 't_' + a, 150, FL + 4, 76)
  if (m === 'paws') for (let i = 0; i < 3; i++) drawSprite(g, 't_paws', (door ? 90 : win ? 86 : 214) + i * 34, FL - 2 + (i % 2) * 8, 30, { rot: 1.200 }); else drawSprite(g, 't_' + m, door ? 170 : 226, FL + 4, 46, { rot: Math.sin(time * 3) * 0.06 })
}
/** Кадр записи. */
function rec(g, seg, u, time, i, W) {
  const d = DEEDS[seg.id], room = roomOf(seg.id); back(g, room, W)
  if (seg.saw) { drawAct(g, { who: d.who, act: d.act, thing: d.thing, u, time, solo: true }); return }
  if (u < 0.2) { const t = u / 0.2, x = 150; drawSprite(g, d.who === 'cat' ? 'c_look' : 'c_side', x, FL + 8, 84 + t * 90); cover(g, COVERS[i % 3], t * t, time) }
  else if (u < 0.55) { g.save(); const sh = Math.sin(time * 30) * 1.500; g.translate(sh, 0); cover(g, COVERS[i % 3], 1, time); g.restore(); const s = SOUND[d.act] ?? '…'; say(g, s, 150 + Math.sin(time * 7) * 6, 64 + Math.sin(time * 11) * 3, 34, -0.08) }
  else { after(g, d, room, time); if (u < 0.66) cover(g, COVERS[i % 3], 1 - (u - 0.55) / 0.11, time) }
}
export function createCctv(host: HTMLElement, o: { reduced?: boolean; fx?: any }): Cctv {
  let segs = [], who = false, cur = 0, pos = 0, clip = null, jam = false, G = null, silent = false, bow = null
  preload(CAST)
  const scene = createScene(host, {
    reduced: o.reduced, className: 'st-cv',
    layout({ W, H }) { G = { W, H, k: Math.min(W / VW, H / 172) } },
    paint(g, { W, H }) { g.fillStyle = '#101426'; g.fillRect(0, 0, W, H) },
    frame(g, dt, time, { W, H, dpr }) {
      if (!G || !segs.length) return false
      const k = G.k, x0 = (W - VW * k) / 2, y0 = H - VH * k
      g.save(); g.beginPath(); g.rect(Math.max(0, x0), 0, Math.min(W, VW * k), H); g.clip(); g.translate(x0, y0); g.scale(k, k)
      const px = VW * k * dpr
      if (bow) { back(g, 'kitchen', px); bow.t += dt; const b = Math.abs(Math.sin(bow.t * 3)); drawSprite(g, 'c_gent', 150, FL + 6, 128, { sy: 1 - b * 0.14, rot: Math.sin(bow.t * 3) * 0.1 }); drawSprite(g, 'mousepop', 60, FL + 8, 44); for (let i = 0; i < 4; i++) drawSprite(g, 't_bow', 60 + i * 60, 40 + ((bow.t * 90 + i * 40) % 130), 20, { mid: true, rot: bow.t * 3 + i }) }
      else if (clip) {
        const s = segs[clip.i], d = DEEDS[s.id]; clip.u = Math.min(1, clip.u + (o.reduced ? 1 : dt / clip.dur)); back(g, roomOf(s.id), px)
        drawAct(g, { who: d.who, act: d.act, thing: d.thing, u: o.reduced ? 0.7 : clip.u, time: s.saw ? time * 0.5 : silent ? time * 1.500 : time, fancy: !s.saw })
      } else rec(g, segs[cur], jam ? 0.4 + Math.sin(time * 14) * 0.03 : pos, jam && !o.reduced ? Math.floor(time * 7) % 2 * 0.12 : time, cur, px)
      g.restore()
      // помехи, рамка записи
      if (silent) { g.globalCompositeOperation = 'color'; g.fillStyle = '#A07A3C'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(42,31,24,.35)'; g.lineWidth = 1.500; for (let i = 0; i < 3; i++) { const x = ((Math.floor(time * 9) * 73 + i * 131) % W); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, H); g.stroke() } }
      else { g.fillStyle = 'rgba(16,20,38,.10)'; for (let y = (time * 26) % 5; y < H; y += 5) g.fillRect(0, y, W, 1.200) }
      if (jam) { g.fillStyle = 'rgba(224,26,60,.14)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.5)'; const y = (time * 260) % H; g.fillRect(0, y, W, 7) }
      const second = !!clip || !!bow; g.fillStyle = 'rgba(16,20,38,.72)'; g.fillRect(8, 8, second ? 92 : 84, 22); g.fillStyle = second ? '#7CCB7F' : Math.sin(time * 5) > -0.3 ? '#FF6B81' : 'rgba(255,107,129,.2)'; g.beginPath(); g.arc(20, 19, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 12px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(second ? 'Камера 2' : 'Камера 1', 31, 23.500)
      const say2 = DEEDS[segs[clip?.i ?? cur]?.id]?.say
      if (who && say2 && !bow) {
        // кто говорит: я — о себе, кот — тебе, Нино — о коте
        const R = Math.min(38, H * 0.17), X = W - R - 9, Y = R + 9; g.fillStyle = say2 === 'me' ? '#F9EAC1' : say2 === 'you' ? '#C9DBF0' : '#F7D4DB'; g.strokeStyle = INK; g.lineWidth = 2.400; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(X, Y, R - 1, 0, 7); g.clip()
        drawSprite(g, say2 === 'me' ? 'b_happy' : say2 === 'you' ? 'c_cheer' : 'n_happy', X, Y + R * (say2 === 'he' ? 2.300 : 1.900), R * (say2 === 'he' ? 3.300 : say2 === 'you' ? 3 : 3.200)); g.restore()
        g.fillStyle = '#FFFDF6'; const t = say2 === 'me' ? 'Бомбора: я…' : say2 === 'you' ? 'Кот: ты…' : 'Нино: кот…', w = say2 === 'me' ? 90 : 74; g.fillRect(W - w - 6, Y + R + 3, w, 20); g.strokeRect(W - w - 6, Y + R + 3, w, 20); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(t, W - w / 2 - 6, Y + R + 17)
      }
      if (clip && clip.u >= 1) { const d = clip.done; clip.done = null; d?.() }
      return true
    },
  })
  const rew = makeRewards(scene, { fx: o.fx }), un = onSprite(() => scene.touch())
  return {
    film(s, w) { segs = s; who = w; cur = 0; pos = 0; clip = null; bow = null; silent = false; scene.touch() },
    at(i, u) { cur = i; pos = u; if (clip) clip = null; scene.touch() },
    thumb(c, i, u) { const W = c.clientWidth, H = c.clientHeight, q = Math.min(2, window.devicePixelRatio || 1); if (!W) return; c.width = W * q; c.height = H * q; const g = c.getContext('2d'); if (!g) return; const k = Math.max(W / 220, H / 172); g.scale(q, q); g.translate(W / 2 - 150 * k, H - VH * k); g.scale(k, k); rec(g, segs[i], u, 0.3, i, 300) },
    jam(on) { jam = on; scene.touch() },
    reveal(i, ms, s) { silent = s; bow = null; return new Promise((res) => { let ok = false; const f = () => { if (!ok) { ok = true; res() } }; clip = { i, u: 0, dur: ms / 1000, done: f }; setTimeout(f, (ms + 900) / sceneSpeed()); scene.touch() }) },
    async bow() { clip = null; silent = false; preload(['c_gent', 't_bow']); bow = { t: 0 }; rew.confettiOver(); await new Promise((r) => setTimeout(r, 1700 / sceneSpeed())) },
    destroy() { un(); scene.destroy() },
  }
}
