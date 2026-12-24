// @ts-nocheck
// Фирменная сцена модуля — «Редакция»: приёмник, печатный станок, верёвка с вышедшими страницами (по одной за урок)
// и окно во двор. Наступает завтра — камера влетает в окно, и двор играет сценку (acts.ts). Один холст.
import { createScene, newCanvas } from '../../lessonkit/scene/iso'
import { ACTS, MS } from './acts'
import { drawSprite as D, onSprite, preload, ready, sprite } from './sprites'

export type ActName = keyof typeof MS
export interface ActEnv { place: string; items?: string[]; icon?: string; icons?: string[]; stage?: boolean }
export interface Studio {
  wear(items: string[]): void
  mood(m: string): void
  /** Насколько чисто слышна станция, 0–1: от приёмника идут волны. */
  signal(k: number): void
  cat(k: string, ms?: number): void
  /** Из приёмника вылетает вещь и попадает Бомборе по лбу. */
  bonk(icon: string): void
  /** Камера влетает в окно, двор играет сценку. */
  tomorrow(act: ActName, env: ActEnv): Promise<void>
  back(): Promise<void>
  /** Станок печатает: номер за номером летит в окно. */
  print(ms?: number): Promise<void>
  destroy(): void
}
const INK = '#2A1F18', WX = 122, WY = 32, F = 0.3
const ease = (t) => t * t * (3 - 2 * t)
/** Что на страницах: по картинке на урок. */
export const PAGES = ['rain', 'soon', 'heat', 'west', 'clouds', 'park', 'concertsoon', 'concert', 'streetjam', 'bridgesoon', 'won', 'win21', 'milk', 'library', 'cheesefest']

function rr(g, x, y, w, h, r, fill, lw = 2.400) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke() } }
/** Комната без людей и без окна: рисуется один раз в растр. */
function paintRoom(g) {
  const wall = g.createLinearGradient(0, -160, 0, 176); wall.addColorStop(0, '#F3CF8E'); wall.addColorStop(1, '#FBE9BF'); g.fillStyle = wall; g.fillRect(-60, -160, 440, 340)
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = -54; x < 380; x += 34) g.fillRect(x, -160, 13, 336)
  g.fillStyle = '#C98B4A'; g.fillRect(-60, 176, 440, 70); g.strokeStyle = INK; g.lineWidth = 2.400; g.beginPath(); g.moveTo(-60, 176); g.lineTo(380, 176); g.stroke(); g.globalAlpha = 0.4; g.beginPath(); g.moveTo(-60, 192); g.lineTo(380, 192); g.moveTo(-60, 210); g.lineTo(380, 210); g.stroke(); g.globalAlpha = 1
  g.fillStyle = '#D8505F'; g.beginPath(); g.ellipse(160, 208, 92, 15, 0, 0, 7); g.fill(); g.stroke()
  // тумба и приёмник
  rr(g, 10, 134, 92, 46, 4, '#A8692E'); rr(g, 17, 141, 36, 32, 3, '#C98B4A', 1.800); rr(g, 59, 141, 36, 32, 3, '#C98B4A', 1.800)
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(86, 82); g.lineTo(108, 52); g.stroke(); g.fillStyle = '#E01A3C'; g.beginPath(); g.arc(108, 52, 4, 0, 7); g.fill(); g.stroke()
  rr(g, 8, 80, 96, 55, 12, '#8A5424', 3); rr(g, 14, 86, 84, 43, 8, '#C98B4A', 1.600)
  g.fillStyle = '#FFF3DC'; g.beginPath(); g.arc(36, 107, 17, 0, 7); g.fill(); g.lineWidth = 2.400; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#8A5424'; g.beginPath(); for (let i = -2; i <= 2; i++) { const w = Math.sqrt(169 - i * i * 30); g.moveTo(36 - w, 107 + i * 5.500); g.lineTo(36 + w, 107 + i * 5.500) } g.stroke()
  rr(g, 59, 90, 34, 13, 3, '#FFE48A', 1.800)
  // станок
  rr(g, 232, 160, 82, 18, 3, '#3A4458', 2.600); rr(g, 240, 92, 66, 70, 8, '#1B5FB0', 3); rr(g, 247, 99, 52, 20, 5, '#FFFDF6', 2); rr(g, 246, 142, 54, 11, 2, '#22304E', 1.800)
  for (const [x, y] of [[258, 130], [288, 130]]) { g.fillStyle = '#DCE3EA'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.200; g.stroke() }
}

export function createStudio(host: HTMLElement, o: { lesson: number; reduced?: boolean; fx?: any; tone?: any; people?: boolean }): Studio {
  let zoom = 0, to = 0, act = null, env = { items: [] }, at = 0, items = [], mood = 'happy', signal = 0, catK = 'happy', catT = 0, bonk = null, hit = 0, press = 0, G = null, shown = 0, alive = true, waits = []
  const pages = PAGES.slice(0, Math.min(15, Math.max(0, o.lesson)))
  preload(['b:happy:rest:', 'b:hungry:rest:', 'c:happy', 'c:wow', 'n:happy', 'i:paper', 'pl:park', ...pages.map((k) => `pl:${k}`)])
  let room = null
  const fit = (W, H) => Math.max(Math.min(W / 300, H / 200), W / 436, H / 378)
  const layout = ({ W, H, dpr }) => {
    const k = fit(W, H); G = { W, H, k, k1: k / F }
    const q = Math.min(3, k * dpr); room = newCanvas(440 * q, 400 * q); const g = room.getContext('2d'); if (g) { g.scale(q, q); g.translate(60, 160); paintRoom(g) }
  }
  const scene = createScene(host, {
    reduced: o.reduced, className: 'rn-cv', layout,
    frame(g, dt, t, { W, H }) {
      if (!G) return false
      const step = o.reduced ? 9 : dt
      zoom = zoom < to ? Math.min(to, zoom + step * 1.700) : Math.max(to, zoom - step * 2.400)
      const e = ease(zoom), s = G.k * Math.pow(1 / F, e), p = s === G.k ? 0 : ((s - G.k) / (G.k1 - G.k)) * (G.k1 / s)
      const cx = 160 + (WX + 48 - 160) * p, by = 220 + (WY + 66 - 220) * p
      hit = Math.max(0, hit - step * 1.600); press = Math.max(0, press - step * 1000); catT -= step
      if (catT <= 0 && catK !== 'happy') catK = 'happy'
      g.save(); g.translate(W / 2, H); g.scale(s, s); g.translate(-cx, -by)
      const vis = 1 - Math.max(0, zoom - 0.6) / 0.4
      if (vis > 0 && room) {
        g.drawImage(room, -60, -160, 440, 400)
        // верёвка со страницами
        g.strokeStyle = INK; g.lineWidth = 1.400; g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(160, 14, 380, 0); g.stroke()
        pages.forEach((k, i) => { const x = 13 + i * 21, sw = Math.sin(t * 1.500 + i) * 0.04; g.save(); g.translate(x, 5 + Math.sin((i / 14) * 3.140) * 2); g.rotate(sw); g.fillStyle = '#FFFDF6'; g.fillRect(-9, 0, 18, 24); g.lineWidth = 1.200; g.strokeRect(-9, 0, 18, 24); const c = sprite(`pl:${k}`); if (c) g.drawImage(c.c, c.c.width * 0.14, c.c.height * 0.4, c.c.width * 0.72, c.c.height * 0.55, -7, 2, 14, 11); g.fillStyle = '#8E8267'; g.fillRect(-7, 15, 14, 1.500); g.fillRect(-7, 18, 10, 1.500); g.restore() })
        // ручка приёмника и волны
        g.fillStyle = '#F5B820'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(76, 117, 8, 0, 7); g.fill(); g.stroke()
        if (signal > 0.25) { g.lineWidth = 2.600; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const v = (t * 1.300 + i / 3) % 1; g.globalAlpha = (1 - v) * signal; g.strokeStyle = '#E01A3C'; g.beginPath(); g.arc(104, 104, 10 + v * 34, -0.8, 0.8); g.stroke() } g.globalAlpha = 1 }
        // рычаг станка
        const on = press > 0; g.strokeStyle = INK; g.lineCap = 'round'; const a = on ? Math.sin(t * 16) * 0.7 : -0.5; g.lineWidth = 6; g.beginPath(); g.moveTo(306, 118); g.lineTo(306 + Math.cos(a) * 20, 118 + Math.sin(a) * 20); g.stroke(); g.fillStyle = '#E01A3C'; g.beginPath(); g.arc(306 + Math.cos(a) * 20, 118 + Math.sin(a) * 20, 6, 0, 7); g.fill(); g.lineWidth = 2; g.stroke()
        if (on) for (let i = 0; i < 4; i++) { const v = (t * 1.800 + i / 4) % 1; D(g, 'i:paper', 272 - v * 104, 148 - v * 82 - Math.sin(v * 3.140) * 34, 26 - v * 10, { mid: 1, rot: v * 5 }) }
      }
      // окно
      g.save(); const m = Math.pow(Math.max(0, zoom - 0.62) / 0.38, 2) * 260; g.beginPath(); g.rect(WX - m, WY - m, 96 + 2 * m, 66 + 2 * m); g.clip(); g.translate(WX, WY); g.scale(F, F)
      const bg = sprite(`pl:${env.place ?? 'park'}`) ?? sprite('pl:park'); if (bg) g.drawImage(bg.c, -60, -160, 440, 400)
      if (act && zoom > 0.35) { if (zoom >= 0.95) at += o.reduced ? 1 : dt * 1000 / MS[act]; shown += dt; ACTS[act](g, Math.min(1, at), shown, env) }
      g.restore()
      if (vis > 0) {
        g.globalAlpha = vis; g.strokeStyle = '#8A5424'; g.lineWidth = 5; g.strokeRect(WX, WY, 96, 66); g.lineWidth = 2.600; g.beginPath(); g.moveTo(WX + 48, WY); g.lineTo(WX + 48, WY + 66); g.stroke(); rr(g, WX - 7, WY + 66, 110, 8, 2, '#A8692E', 2); g.globalAlpha = 1
        if (zoom < 0.7) {
          const sq = Math.sin(hit * 3.140) * 0.16; if (o.people !== false) D(g, 'n:happy', 214, 208, 84)
          D(g, `b:${hit > 0 ? 'hungry' : mood}:rest:${items.join('+')}`, 160, 216, 142, { sy: 1 - sq, sx: 1 + sq }); D(g, `c:${catK}`, 40, 84, 52, { rot: Math.sin(t * 2) * 0.03 })
          if (bonk) { bonk.k += step * 1.700; const k = bonk.k; if (k < 1) D(g, `i:${bonk.ic}`, 40 + k * 118, 100 - Math.sin(k * 3.140) * 60 + k * 24, 34, { mid: 1, rot: k * 9 }); else { if (!bonk.hit) { bonk.hit = 1; hit = 1; o.tone?.(150, 0.14, 'sine', 0.2, 70) } const j = k - 1; D(g, `i:${bonk.ic}`, 158 + j * 90, 124 - Math.sin(j * 3.140) * 40 + j * 90, 34, { mid: 1, rot: 9 + j * 7 }); if (k > 2) bonk = null } }
        }
      }
      g.restore()
      if (zoom === to && (to === 0 || at >= 1)) while (waits.length) waits.shift()()
      return true
    },
  })
  const off = onSprite(() => scene.touch())
  /** Дождаться сценки; если кадры не идут (вкладка в фоне), не висеть вечно. */
  const until = (ms) => new Promise((res) => { let k = 0; const f = () => { if (!k) { k = 1; res() } }; waits.push(f); setTimeout(f, ms); scene.touch() })
  return {
    wear(x) { items = x.slice(); scene.touch() }, mood(m) { mood = m; scene.touch() }, signal(k) { signal = k }, cat(k, ms = 1400) { catK = k; catT = ms / 1000; scene.touch() },
    bonk(ic) { bonk = { ic, k: 0 }; scene.touch() },
    async tomorrow(a, x) {
      env = { items: [], ...x }; at = 0; shown = 0
      const it = env.items.join('+'); preload([`pl:${env.place}`]); await ready([`pl:${env.place}`, `b:cheer:rest:${it}`, `b:hungry:rest:${it}`]); if (!alive) return
      act = a; to = 1; await until(MS[a] + 2600)
    },
    async back() { to = 0; await until(1500); act = null; env = { items: [] } },
    async print(ms = 1300) { press = ms; scene.touch(); await new Promise((r) => setTimeout(r, window.__fast ? ms / 3 : ms)) },
    destroy() { alive = false; off(); while (waits.length) waits.shift()(); scene.destroy() },
  }
}
