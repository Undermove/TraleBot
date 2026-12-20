// @ts-nocheck
// Фирменная сцена модуля «Если…» — «Прогноз» (план B1, раздел 11.1). Один холст (createScene) над набережной Батуми:
// неподвижное (море, колесо обозрения, дома, пальмы, бульвар, домик Нино) рисуется один раз в слой; небо — фон блока
// (CSS, цвет плавно меняется с погодой); в кадре — облака, дождь или снег, солнце, ветер, радуга, герои и пузырь с делом.
// Частиц не больше 60, без filter и теней на холсте.
// Пара защёлкнулась — погода над городом меняется, Нино и Бомбора делают то, что решили (идут гулять, раскрывают зонт,
// бегут домой…). Серия 3 — радуга. Город растёт по урокам: урок = день в календаре (лодки, колесо, башня, гирлянда).
import { createScene, sceneSpeed } from '../../lessonkit/scene/iso'
import { makeRewards } from '../../lessonkit/scene/reward'
import { isoBombora } from '../../lessonkit/puppets'
import type { Act, Sky } from './pairs'

export interface ForecastScene {
  /** Погода над городом. flash — мигнуть ей и вернуть прежнюю (ошибка). */
  weather(s: Sky, flash?: boolean): void
  /** Герои делают дело; icon — SVG пузыря над ними. */
  act(a: Act, icon?: string): Promise<void>
  /** Радуга (серия 3). */
  rainbow(): void
  /** Конец шага: салют и огни. */
  party(): void
  destroy(): void
}

const INK = '#2A1F18'
// небо: верх и низ градиента, затемнение города
export const SKY: Record<Sky, { top: string; bot: string; dim: number }> = {
  sun: { top: '#6FB8F2', bot: '#E4F4FF', dim: 0 },
  cloud: { top: '#A9C1D6', bot: '#E9EEF2', dim: 0.05 },
  rain: { top: '#7F93A8', bot: '#C9D3DC', dim: 0.14 },
  storm: { top: '#55627A', bot: '#98A4B4', dim: 0.26 },
  wind: { top: '#8CC8F5', bot: '#F2F7FA', dim: 0 },
  snow: { top: '#B8C8D8', bot: '#F4F7FA', dim: 0.06 },
  evening: { top: '#F39A6A', bot: '#FFE1BE', dim: 0.08 },
}
const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const xmlns = (s) => (s.includes('xmlns=') ? s : s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))

export function makeForecastScene(host: HTMLElement, o: { progress: number; reduced?: boolean; fx?: any }): ForecastScene {
  const prog = Math.max(0, Math.min(1, o.progress))
  const bomb = isoBombora()
  let G = null
  let sky: Sky = 'cloud', back: Sky | null = null, backT = 0
  const setSky = (s: Sky) => { host.style.setProperty('--it-sky', SKY[s].top); host.style.setProperty('--it-sky2', SKY[s].bot); host.dataset.sky = s }
  setSky('cloud')
  // облака: x — доля ширины, плывут медленно всегда (сцена живая, пока ученик думает)
  const clouds = [{ x: 0.1, y: 0.12, k: 1, v: 0.006 }, { x: 0.55, y: 0.06, k: 0.8, v: 0.009 }, { x: 0.82, y: 0.2, k: 0.65, v: 0.007 }]
  let cloudA = 0.7, dark = 0
  const drops = [] // дождь/снег
  let leaves = []
  let sunA = 0, rainbowT = 0, windT = 0
  // герои: Бомбора и Нино стоят на бульваре
  const hero = { bx: 0.36, nx: 0.46, tbx: 0.36, tnx: 0.46, hop: 0, umb: 0, phone: 0, away: 0, step: 0, stepT: 0 }
  let bubble = null // { img, t }
  let actAnim = null // { t, dur, res }
  const sparks = []

  function geo(W, H) {
    const hz = Math.round(H * 0.58), shore = Math.round(H * 0.74), walk = Math.round(H * 0.93)
    return { W, H, hz, shore, walk, k: Math.max(0.7, Math.min(1.25, H / 230)) }
  }
  // ── неподвижное: море, колесо, дома, пальмы, бульвар, домик Нино ──
  function paint(g, { W, H }) {
    const { hz, shore, walk, k } = G
    // море слева, у горизонта
    const sea = g.createLinearGradient(0, hz, 0, shore)
    sea.addColorStop(0, '#3E8FD8'); sea.addColorStop(1, '#1B5FB0')
    g.fillStyle = sea; g.fillRect(0, hz, W, shore - hz)
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6
    for (let i = 0; i < 7; i++) { const x = (i * 0.17 + 0.03) * W, y = hz + 6 + (i % 3) * 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 4, x + 12, y); g.quadraticCurveTo(x + 18, y - 4, x + 24, y); g.stroke() }
    // лодки — с урока 2
    if (prog > 0.05) for (const [fx, c] of [[0.12, '#E01A3C'], [0.24, '#F5B820']]) {
      const x = fx * W, y = hz + 12
      g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 1.4
      g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.lineTo(x + 8, y + 6); g.lineTo(x - 8, y + 6); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#FFFDF6'; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x, y - 16); g.lineTo(x + 9, y - 2); g.closePath(); g.fill(); g.stroke()
    }
    // колесо обозрения — с урока 4
    if (prog > 0.2) {
      const cx = W * 0.2, cy = hz - 26 * k, r = 26 * k
      g.strokeStyle = '#C9D6E3'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 14 * k, hz + 4); g.lineTo(cx, cy); g.lineTo(cx + 14 * k, hz + 4); g.stroke()
      g.strokeStyle = '#FFFDF6'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke()
      g.lineWidth = 1; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke() }
      const cols = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57']
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.fillStyle = cols[i % 4]; g.fillRect(cx + Math.cos(a) * r - 3, cy + Math.sin(a) * r - 2, 6, 6) }
    }
    // дома справа от моря: чем дальше в курсе, тем больше домов и огней
    const n = 4 + Math.round(prog * 4)
    const x0 = W * 0.36
    for (let i = 0; i < n; i++) {
      const w = (22 + (i * 7) % 14) * k, h = (34 + ((i * 23) % 40)) * k
      const x = x0 + (i / n) * (W - x0) * 0.98, y = shore - h
      const cols = ['#FFF3DC', '#F6D7A8', '#E8C9F0', '#CFE7F6', '#FBE1C9']
      g.fillStyle = cols[i % cols.length]; g.strokeStyle = INK; g.lineWidth = 1.4
      g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h)
      g.fillStyle = i % 2 ? '#C4472C' : '#8A5424'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + w / 2, y - 9 * k); g.lineTo(x + w + 3, y); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#9CCBEF'
      for (let r = 0; r < Math.floor(h / (12 * k)) - 1; r++) for (let c = 0; c < 2; c++) g.fillRect(x + 4 + c * (w / 2), y + 6 + r * 12 * k, w / 2 - 8, 6 * k)
    }
    // башня — с урока 7
    if (prog > 0.42) {
      const x = W * 0.66, h = 74 * k, y = shore - h
      g.fillStyle = '#E9EEF2'; g.strokeStyle = INK; g.lineWidth = 1.4
      g.beginPath(); g.moveTo(x - 6, shore); g.lineTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x + 6, shore); g.closePath(); g.fill(); g.stroke()
      g.fillStyle = '#1B5FB0'; g.beginPath(); g.arc(x, y + 4, 8 * k, 0, 7); g.fill(); g.stroke()
    }
    // бульвар
    const sand = g.createLinearGradient(0, shore, 0, H)
    sand.addColorStop(0, '#EBD3A3'); sand.addColorStop(1, '#D6B67C')
    g.fillStyle = sand; g.fillRect(0, shore, W, H - shore)
    g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, shore); g.lineTo(W, shore); g.stroke()
    g.strokeStyle = 'rgba(138,84,36,.25)'; g.lineWidth = 1
    for (let x = 10; x < W; x += 28) { g.beginPath(); g.moveTo(x, shore + 4); g.lineTo(x - 10, H); g.stroke() }
    // пальмы
    for (const fx of [0.08, 0.3, 0.58]) {
      const x = fx * W, y = shore + 6, h = 44 * k
      g.strokeStyle = '#7A4A26'; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - h / 2, x + 2, y - h); g.stroke()
      g.strokeStyle = '#3E8E41'; g.lineWidth = 3.4 * k; g.lineCap = 'round'
      for (const [dx, dy] of [[-18, 6], [18, 6], [-14, -8], [14, -8], [0, -12]]) { g.beginPath(); g.moveTo(x + 2, y - h); g.quadraticCurveTo(x + 2 + dx * 0.6 * k, y - h + dy * 0.2 * k - 6, x + 2 + dx * k, y - h + dy * k); g.stroke() }
      g.lineCap = 'butt'
    }
    // гирлянда над бульваром — с урока 11
    if (prog > 0.68) {
      g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(0, shore - 30 * k); g.quadraticCurveTo(W * 0.4, shore - 14 * k, W * 0.78, shore - 32 * k); g.stroke()
      const cols = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57']
      for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10, x = t * W * 0.78, y = (1 - t) * (1 - t) * (shore - 30 * k) + 2 * (1 - t) * t * (shore - 14 * k) + t * t * (shore - 32 * k); g.fillStyle = cols[i % 4]; g.beginPath(); g.arc(x, y + 3, 2.6, 0, 7); g.fill() }
    }
    // домик Нино справа на бульваре
    const hx = W * 0.86, hy = walk + 2, hw = 46 * k, hh = 40 * k
    g.fillStyle = '#FFF3DC'; g.strokeStyle = INK; g.lineWidth = 1.6
    g.fillRect(hx - hw / 2, hy - hh, hw, hh); g.strokeRect(hx - hw / 2, hy - hh, hw, hh)
    g.fillStyle = '#C4472C'; g.beginPath(); g.moveTo(hx - hw / 2 - 6, hy - hh); g.lineTo(hx, hy - hh - 24 * k); g.lineTo(hx + hw / 2 + 6, hy - hh); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#8A5424'; g.fillRect(hx + 4 * k, hy - 24 * k, 12 * k, 24 * k); g.strokeRect(hx + 4 * k, hy - 24 * k, 12 * k, 24 * k)
    g.fillStyle = '#9CCBEF'; g.fillRect(hx - 18 * k, hy - 30 * k, 14 * k, 12 * k); g.strokeRect(hx - 18 * k, hy - 30 * k, 14 * k, 12 * k)
    // труба
    g.fillStyle = '#8A5424'; g.fillRect(hx + 10 * k, hy - hh - 18 * k, 7 * k, 12 * k); g.strokeRect(hx + 10 * k, hy - hh - 18 * k, 7 * k, 12 * k)
    G.house = { x: hx - 18 * k, y: hy - 30 * k, w: 14 * k, h: 12 * k, door: hx + 10 * k, chim: { x: hx + 13 * k, y: hy - hh - 20 * k } }
  }

  // ── части кадра ──
  function cloudShape(g, x, y, k, col) {
    g.fillStyle = col
    g.beginPath(); g.arc(x, y, 12 * k, 0, 7); g.arc(x + 14 * k, y - 6 * k, 15 * k, 0, 7); g.arc(x + 30 * k, y, 11 * k, 0, 7); g.rect(x, y - 2 * k, 30 * k, 12 * k); g.fill()
  }
  function nino(g, x, y, k, wave) {
    // простая Нино сбоку: платье, голова, волосы; рука машет
    g.strokeStyle = INK; g.lineWidth = 1.4
    g.fillStyle = '#F6CBA8'; g.fillRect(x - 4 * k, y - 8 * k, 3 * k, 8 * k); g.fillRect(x + 1 * k, y - 8 * k, 3 * k, 8 * k)
    g.fillStyle = '#E01A3C'; g.beginPath(); g.moveTo(x - 6 * k, y - 26 * k); g.lineTo(x + 6 * k, y - 26 * k); g.lineTo(x + 9 * k, y - 8 * k); g.lineTo(x - 9 * k, y - 8 * k); g.closePath(); g.fill(); g.stroke()
    g.strokeStyle = '#F6CBA8'; g.lineWidth = 2.6 * k; g.lineCap = 'round'
    g.beginPath(); g.moveTo(x + 5 * k, y - 23 * k); g.lineTo(x + (wave ? 11 : 8) * k, y - (wave ? 34 : 15) * k); g.stroke()
    g.lineCap = 'butt'; g.strokeStyle = INK; g.lineWidth = 1.4
    g.fillStyle = '#3A2412'; g.beginPath(); g.arc(x, y - 32 * k, 7.5 * k, 0, 7); g.fill()
    g.fillRect(x - 7.5 * k, y - 32 * k, 3 * k, 10 * k)
    g.fillStyle = '#F6CBA8'; g.beginPath(); g.arc(x + 1 * k, y - 31 * k, 6 * k, 0, 7); g.fill(); g.stroke()
    g.fillStyle = INK; g.beginPath(); g.arc(x + 3 * k, y - 32 * k, 0.9 * k, 0, 7); g.fill()
  }
  function umbrella(g, x, y, k, a) {
    g.globalAlpha = a
    g.strokeStyle = '#5A3212'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26 * k); g.stroke()
    g.fillStyle = '#E01A3C'; g.strokeStyle = INK; g.lineWidth = 1.4
    g.beginPath(); g.moveTo(x - 30 * k, y + 2); g.quadraticCurveTo(x, y - 30 * k, x + 30 * k, y + 2); g.closePath(); g.fill(); g.stroke()
    g.globalAlpha = 1
  }
  function phone(g, x, y, k) {
    g.fillStyle = '#1B5FB0'; g.strokeStyle = INK; g.lineWidth = 1.2; g.fillRect(x, y, 7 * k, 12 * k); g.strokeRect(x, y, 7 * k, 12 * k)
    g.strokeStyle = '#E01A3C'; g.lineWidth = 1.6; g.beginPath(); g.arc(x + 9 * k, y + 2 * k, 5 * k, -1, 0.4); g.stroke(); g.beginPath(); g.arc(x + 9 * k, y + 2 * k, 9 * k, -1, 0.4); g.stroke()
  }

  let idle = 0
  const scene = createScene(host, {
    reduced: o.reduced,
    className: 'it-cv',
    layout(size) { G = geo(size.W, size.H) },
    paint,
    frame(g, dt, time, { W, H }) {
      if (!G) return false
      const d = dt * 1000
      const { hz, shore, walk, k } = G
      idle += d
      // облака плывут; в дождь — темнее и гуще
      const wantDark = SKY[sky].dim > 0.1 ? 1 : 0
      dark = lerp(dark, wantDark, Math.min(1, d / 600))
      cloudA = lerp(cloudA, sky === 'sun' || sky === 'evening' ? 0.55 : 0.95, Math.min(1, d / 600))
      for (const c of clouds) {
        c.x += (c.v * (sky === 'wind' ? 5 : 1) * d) / 1000
        if (c.x > 1.1) c.x = -0.3
        g.globalAlpha = cloudA
        const col = dark > 0.5 ? '#8A97A8' : '#FFFFFF'
        cloudShape(g, c.x * W, c.y * H + 14 * k, c.k * k * 1.2, col)
      }
      g.globalAlpha = 1
      // солнце
      sunA = lerp(sunA, sky === 'sun' || sky === 'wind' ? 1 : sky === 'evening' ? 0.8 : 0, Math.min(1, d / 500))
      if (sunA > 0.02) {
        const sx = sky === 'evening' ? W * 0.5 : W * 0.84, sy = sky === 'evening' ? hz - 6 : H * 0.17, r = 15 * k
        g.globalAlpha = sunA * 0.25; g.fillStyle = sky === 'evening' ? '#FF8A4C' : '#FFE27A'; g.beginPath(); g.arc(sx, sy, r * 1.8, 0, 7); g.fill()
        g.globalAlpha = sunA; g.fillStyle = sky === 'evening' ? '#FF8A4C' : '#FFD45A'; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill()
        g.strokeStyle = '#F5A623'; g.lineWidth = 2.4; g.beginPath()
        for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + time * 0.3; g.moveTo(sx + Math.cos(a) * r * 1.3, sy + Math.sin(a) * r * 1.3); g.lineTo(sx + Math.cos(a) * r * 1.7, sy + Math.sin(a) * r * 1.7) }
        g.stroke(); g.globalAlpha = 1
      }
      // радуга
      if (rainbowT > 0) {
        rainbowT = Math.max(0, rainbowT - d / 4200)
        const a = Math.min(1, rainbowT * 3, (1 - rainbowT) * 6)
        const cols = ['#E01A3C', '#F58A12', '#F5B820', '#2E8B57', '#1B5FB0', '#6A3FB8']
        g.lineWidth = 4 * k; g.globalAlpha = a * 0.75
        cols.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(W * 0.52, hz + 10, (W * 0.34) - i * 4 * k, Math.PI, 0); g.stroke() })
        g.globalAlpha = 1
      }
      // затемнение в грозу
      if (dark > 0.02) { g.globalAlpha = dark * SKY.storm.dim * (sky === 'storm' ? 1 : 0.6); g.fillStyle = '#1E2A44'; g.fillRect(0, 0, W, H); g.globalAlpha = 1 }
      // дождь и снег
      if (drops.length) {
        const snow = sky === 'snow'
        g.strokeStyle = 'rgba(220,235,255,.85)'; g.fillStyle = '#FFFFFF'; g.lineWidth = 1.4
        g.beginPath()
        for (let i = drops.length - 1; i >= 0; i--) {
          const p = drops[i]
          p.life -= d
          p.y += p.v * d; p.x += (snow ? Math.sin(time * 2 + i) * 0.02 : -0.08) * d
          if (p.y > H) { if (p.life > 0) { p.y = -10; p.x = Math.random() * W * 1.1 } else { drops.splice(i, 1); continue } }
          if (snow) { g.moveTo(p.x + 2, p.y); g.arc(p.x, p.y, 2, 0, 7) } else { g.moveTo(p.x, p.y); g.lineTo(p.x - 3, p.y + 10) }
        }
        if (snow) g.fill(); else g.stroke()
      }
      // ветер: листья и линии
      if (windT > 0) {
        windT = Math.max(0, windT - d / 3000)
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath()
        for (let i = 0; i < 4; i++) { const y = H * (0.2 + i * 0.12), x = ((time * 260 + i * 140) % (W + 200)) - 100; g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 8, x + 60, y) }
        g.stroke()
        g.fillStyle = '#3E8E41'
        for (const l of leaves) { l.x += l.vx * d; l.y += Math.sin(time * 4 + l.x * 0.05) * 0.04 * d; if (l.x > W + 10) l.x = -10; g.beginPath(); g.ellipse(l.x, l.y, 4, 2, l.x * 0.05, 0, 7); g.fill() }
      }
      // герои: подходят к цели
      const spd = d / 900
      const mv = (a, b) => (Math.abs(b - a) < spd * 0.4 ? b : a + Math.sign(b - a) * spd * 0.4)
      const walking = hero.bx !== hero.tbx || hero.nx !== hero.tnx
      hero.bx = mv(hero.bx, hero.tbx); hero.nx = mv(hero.nx, hero.tnx)
      hero.stepT += d; if (hero.stepT > 160) { hero.stepT = 0; hero.step ^= 1 }
      if (hero.hop > 0) hero.hop = Math.max(0, hero.hop - d / 700)
      const hy = Math.sin(hero.hop * Math.PI * 2) * 8 * k * (hero.hop > 0 ? 1 : 0)
      const awayA = 1 - hero.away
      if (awayA > 0.02) {
        g.globalAlpha = awayA
        const bx = hero.bx * W, nx = hero.nx * W, idleBob = Math.sin(time * 2.2) * 0.8
        bomb.draw(g, bx, walk - Math.abs(hy) + idleBob, hero.tbx < hero.bx - 0.001 ? 1 : 0, walking ? hero.step : 0, 1.15 * k)
        nino(g, nx, walk - Math.abs(hy) * 0.8, 1.05 * k, hero.hop > 0 || actAnim?.wave)
        if (hero.phone > 0) phone(g, bx + 8 * k, walk - 26 * k, k)
        g.globalAlpha = 1
        if (hero.umb > 0) umbrella(g, (bx + nx) / 2, walk - 52 * k - Math.abs(hy), k, hero.umb * awayA)
      }
      // дым из трубы — «готовлю обед»
      if (actAnim?.smoke && G.house) {
        g.fillStyle = '#FFFFFF'
        for (let i = 0; i < 4; i++) { const t = ((time * 0.6 + i / 4) % 1); g.globalAlpha = 0.8 * (1 - t); g.beginPath(); g.arc(G.house.chim.x + t * 10, G.house.chim.y - t * 26 * k, (3 + t * 6) * k, 0, 7); g.fill() }
        g.globalAlpha = 1
      }
      // пузырь с делом над героями
      if (bubble && bubble.img.complete && bubble.img.naturalWidth) {
        bubble.t = Math.min(1, bubble.t + d / 260)
        const s = 40 * k * ease(bubble.t), bx = Math.min(W - 30 * k, Math.max(30 * k, ((hero.bx + hero.nx) / 2) * W)), by = walk - 80 * k
        g.fillStyle = '#FFFDF6'; g.strokeStyle = INK; g.lineWidth = 1.6
        g.beginPath(); g.arc(bx, by, s * 0.68, 0, 7); g.fill(); g.stroke()
        g.beginPath(); g.moveTo(bx - 4, by + s * 0.64); g.lineTo(bx, by + s * 0.9); g.lineTo(bx + 5, by + s * 0.62); g.fill()
        g.drawImage(bubble.img, bx - s / 2, by - s / 2, s, s)
      }
      // искры
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.t += d / 700
        if (p.t >= 1) { sparks.splice(i, 1); continue }
        g.globalAlpha = 1 - p.t; g.fillStyle = p.c; g.beginPath(); g.arc(p.x + p.vx * p.t * 40, p.y + p.vy * p.t * 40 + p.t * p.t * 20, 2.6, 0, 7); g.fill()
      }
      g.globalAlpha = 1
      // мигнуть погодой и вернуть прежнюю
      if (back) { backT -= d; if (backT <= 0) { const b = back; back = null; apply(b) } }
      if (actAnim) {
        actAnim.t += d
        if (actAnim.t >= actAnim.dur) { const r = actAnim.res; actAnim = null; r?.() }
      }
      return true
    },
  })
  const rewards = makeRewards(scene, { fx: o.fx })
  function apply(s: Sky) {
    sky = s; setSky(s)
    drops.length = 0; leaves = []
    const reduced = o.reduced
    if ((s === 'rain' || s === 'storm' || s === 'snow') && !reduced) {
      const n = s === 'snow' ? 36 : s === 'storm' ? 56 : 42
      for (let i = 0; i < n; i++) drops.push({ x: Math.random() * (G?.W ?? 360) * 1.1, y: -Math.random() * (G?.H ?? 220), v: s === 'snow' ? 0.05 + Math.random() * 0.03 : 0.42 + Math.random() * 0.2, life: 2600 })
    }
    if (s === 'wind') { windT = 1; leaves = Array.from({ length: 6 }, (_, i) => ({ x: -i * 40, y: (G?.H ?? 220) * (0.3 + (i % 3) * 0.15), vx: 0.18 + i * 0.02 })) }
    scene.touch()
  }
  const imgOf = (svg) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xmlns(svg)); return im }

  return {
    weather(s, flash = false) {
      if (flash) { const was = back ?? sky; apply(s); back = was; backT = 900; return }
      back = null; apply(s)
    },
    act(a, icon) {
      if (!G) return Promise.resolve()
      bubble = icon ? { img: imgOf(icon), t: 0 } : null
      Object.assign(hero, { umb: 0, phone: 0, away: 0, hop: 0 })
      const home = 0.36, nhome = 0.46
      let dur = 1500
      const st: any = {}
      switch (a) {
        case 'umbrella': hero.umb = 1; hero.tbx = 0.42; hero.tnx = 0.5; break
        case 'walk': hero.tbx = 0.16; hero.tnx = 0.24; dur = 1800; break
        case 'phone': hero.phone = 1; hero.hop = 1; st.wave = true; break
        case 'home': hero.tbx = 0.84; hero.tnx = 0.9; dur = 1900; break
        case 'meet': hero.bx = 0.12; hero.tbx = 0.42; hero.nx = 0.8; hero.tnx = 0.5; st.wave = true; dur = 1800; break
        case 'cook': st.smoke = true; hero.tbx = 0.66; hero.tnx = 0.74; dur = 1700; break
        case 'metro': hero.tbx = 0.04; hero.tnx = 0.1; dur = 1800; break
        default: hero.hop = 1; st.wave = true
      }
      if (a === 'home') rewards.lightWindows({ x: G.house.x, y: G.house.y, w: G.house.w, h: G.house.h }, 1)
      return new Promise<void>((res) => {
        actAnim = { t: 0, dur: o.reduced ? 1 : dur / sceneSpeed(), res, ...st }
        scene.touch()
      }).then(() => {
        // к следующей паре герои возвращаются на место
        hero.tbx = home; hero.tnx = nhome; hero.umb = 0; hero.phone = 0
      })
    },
    rainbow() {
      rainbowT = 1
      const W = G?.W ?? 360
      const cols = ['#E01A3C', '#F5B820', '#1B5FB0', '#2E8B57']
      for (let i = 0; i < 16; i++) sparks.push({ x: W * 0.52, y: (G?.hz ?? 120) - 40, vx: Math.cos(i) * 1.6, vy: Math.sin(i) * 1.2 - 1, t: 0, c: cols[i % 4] })
      scene.touch()
    },
    party() {
      if (!G) return
      rewards.fireworks(G.W * 0.3, G.H * 0.25); rewards.fireworks(G.W * 0.72, G.H * 0.2)
      rewards.lightWindows({ x: G.house.x, y: G.house.y, w: G.house.w, h: G.house.h }, 1)
      scene.touch()
    },
    destroy: () => scene.destroy(),
  }
}
