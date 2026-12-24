// @ts-nocheck
// Фирменные сцены модуля «Согласен, но…» (план B2, step-3, раздел 1.1): двор на закате и длинный стол.
// makeRopeScene — «Канат»: кот слева, лужа посередине, Бомбора справа. Уступил — канат провис, кот кланяется; дёрнул — кот
//   летит в лужу и выныривает с новой «шляпой» (шляпы копятся стопкой). Поспешил — кот упёрся и тянет Бомбору к луже.
// makeKettleScene — «Остуди чайник»: чайник с лицом на столе. Резко — крышка в небо, у гостя слетает шляпа; приторно — на стол
//   падают добавки, и он прогибается; холодно не к месту — над гостем тучка; в меру — чайник мурлычет, гость доволен.
// Общий фон (paintYard): закат, холмы, забор, гирлянда — лампочек горит столько, сколько пройдено уроков и шагов.
// Один холст на сцену (createScene), фон рисуется один раз в слой, частиц не больше 60. Ходы ждут анимацию через wait;
// при «меньше движения» всё встаёт в конечное положение сразу.
import { createScene, mulberry } from '../../lessonkit/scene/iso'
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { ART, bom, cat, nino, bD, cD, nD, EYES, SHUT, UP, GRIN, SMILE } from './art'

const INK = '#2A1F18', CORAL = '#E01A3C', SUN = '#FFD23F', NAVY = '#1B5FB0', GREEN = '#2E8B57', FUR = '#E6AE78', GREY = '#9AA0A6', PINK = '#F2A7B0'
const clamp01 = (t) => Math.max(0, Math.min(1, t))
const lerp = (a, b, k) => a + (b - a) * k
const easeOut = (t) => 1 - (1 - t) ** 3
const back = (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2 }
const bounce = (t) => { if (t < 0.6) return (t / 0.6) ** 2; const k = (t - 0.6) / 0.4; return 1 - Math.sin(k * Math.PI) * 0.16 * (1 - k * 0.5) }

export type WrongKind = 'early' | 'off' | 'hug'
export interface RopeScene {
  round(o: { helper: number; ear?: boolean }): void
  /** Уступка верна: канат провис, кот кланяется. */
  slack(): Promise<void>
  /** Палец тянет «но»: канат натягивается за пальцем (0…1). */
  tug(k: number): void
  /** Рывок. power 0…1 — сила; last=false — помощник ещё держит. */
  yank(power: number, last?: boolean): Promise<void>
  wrong(kind: WrongKind): Promise<void>
  /** Наоборот: кот крутится волчком. */
  spin(): Promise<void>
  /** Кот медленно тянет, пока слушаешь (0…1). */
  creep(k: number): void
  /** Поворот: согласились — оба бросили канат. */
  peace(): Promise<void>
  /** Ничья: вместе подвигают стол. */
  table(): Promise<void>
  gear(on: boolean): void
  bulb(): void
  hats(): number
  destroy(): void
}
export interface KettleScene {
  guest(who: string, o?: { rude?: boolean }): void
  /** Ручка щёлкнула: чайник вздрагивает (без подсказки, куда крутить). */
  tick(): void
  boil(): Promise<void>
  flood(svg: string): Promise<void>
  chill(): Promise<void>
  /** Невпопад: чайник икает знаками вопроса, гость и Бомбора переглядываются. */
  huh(): Promise<void>
  purr(seat: boolean): Promise<void>
  jazz(): Promise<void>
  /** Терпение гостей: пар поднимается (0…1). */
  steam(k: number): void
  bulb(): void
  destroy(): void
}
interface SceneCtx { lesson: number; reduced?: boolean; tone?: (f: number, d: number, type?: string, g?: number, slide?: number) => void; wait: (ms: number) => Promise<void> }

const imgs = new Map()
function img(svg, w, h, onload) {
  const key = w + ':' + svg
  let im = imgs.get(key)
  if (im) { if (!im.complete) im.addEventListener('load', onload, { once: true }); return im }
  const el = new DOMParser().parseFromString(svg, 'text/html').body.querySelector('svg')
  if (el) { el.setAttribute('width', String(w)); el.setAttribute('height', String(h)) }
  im = new Image(); im.decoding = 'async'
  im.addEventListener('load', onload, { once: true })
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el ? new XMLSerializer().serializeToString(el) : svg)
  imgs.set(key, im)
  return im
}
const ok = (im) => im.complete && im.naturalWidth > 0
function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
function line(g, w = 1.6) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke() }
function ell(g, x, y, rx, ry, fill, lw = 1.4, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill() } if (lw) line(g, lw) }
function heart(g, x, y, s, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 5); g.bezierCurveTo(-9, -1, -5, -8, 0, -3); g.bezierCurveTo(5, -8, 9, -1, 0, 5); g.fillStyle = CORAL; g.fill(); line(g, 1.2 / s); g.restore() }

/* ═════════ звери-помощники и гости ═════════ */
const svg = (w, h, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`
const S1 = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`
const rg = (id, a, b) => `<radialGradient id="${id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`
const eye2 = (x1, x2, y, r = 2) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x1 - 0.6}" cy="${y - 0.8}" r=".7" fill="#fff"/><circle cx="${x2 - 0.6}" cy="${y - 0.8}" r=".7" fill="#fff"/>`
const MOUSE = svg(64, 64, rg('mas-m', '#F3E7DB', '#C9AE97'), `<path d="M14 52 q-12 0 -9 -14" fill="none" stroke="${PINK}" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="33" cy="46" rx="15" ry="15" fill="url(#mas-m)" ${S1}/><circle cx="19" cy="15" r="10" fill="url(#mas-m)" ${S1}/><circle cx="47" cy="15" r="10" fill="url(#mas-m)" ${S1}/><circle cx="19" cy="15" r="5.4" fill="${PINK}"/><circle cx="47" cy="15" r="5.4" fill="${PINK}"/><ellipse cx="33" cy="27" rx="16" ry="13" fill="url(#mas-m)" ${S1}/>${eye2(27, 39, 25)}<circle cx="33" cy="31" r="2.4" fill="${CORAL}"/><path d="M29 35 q4 3 8 0" fill="none" ${S1}/><path d="M16 30 l-8 -2 M16 33 l-8 2 M50 30 l8 -2 M50 33 l8 2" stroke="${INK}" stroke-width="1"/>`)
const PIGEON = svg(64, 64, rg('mas-p', '#DCE6F2', '#8FA6C4'), `<path d="M26 56 v6 M36 56 v6" stroke="${CORAL}" stroke-width="3" stroke-linecap="round"/><path d="M8 48 q-4 -6 4 -8 q-2 -22 20 -22 q20 2 20 22 q-2 18 -22 18 q-16 0 -22 -10z" fill="url(#mas-p)" ${S1}/><circle cx="40" cy="18" r="12" fill="url(#mas-p)" ${S1}/><path d="M30 27 q10 6 20 0" fill="none" stroke="#6BBF8A" stroke-width="4" stroke-linecap="round"/><path d="M51 17 l9 3 -9 4z" fill="#F5A623" ${S1}/>${eye2(38, 46, 15, 2.2)}<path d="M14 38 q12 -8 20 4 q-10 10 -20 -4z" fill="#7C94B5" ${S1}/>`)
const SHEEP = svg(64, 64, rg('mas-s', '#FFFFFF', '#E4DCCB'), `<g fill="url(#mas-s)" ${S1}><circle cx="18" cy="26" r="11"/><circle cx="46" cy="26" r="11"/><circle cx="32" cy="16" r="12"/><circle cx="20" cy="42" r="11"/><circle cx="44" cy="42" r="11"/></g><path d="M12 32 q-8 2 -8 8 q8 2 12 -4z M52 32 q8 2 8 8 q-8 2 -12 -4z" fill="#4A3B31" ${S1}/><ellipse cx="32" cy="36" rx="13" ry="15" fill="#5B4A3E" ${S1}/><circle cx="27" cy="33" r="3.4" fill="#fff"/><circle cx="37" cy="33" r="3.4" fill="#fff"/><circle cx="27.6" cy="33.6" r="1.7" fill="${INK}"/><circle cx="36.4" cy="33.6" r="1.7" fill="${INK}"/><path d="M28 43 q4 3 8 0" fill="none" stroke="${PINK}" stroke-width="2" stroke-linecap="round"/>`)
const HEDGE = svg(64, 64, rg('mas-h', '#F6DDBE', '#D9A873'), `<path d="M6 48 L4 36 L11 34 L8 22 L17 22 L18 10 L27 15 L33 5 L38 15 L47 10 L47 22 L57 22 L53 33 L60 37 L57 48 Q32 60 6 48z" fill="#7A5A44" ${S1}/><ellipse cx="32" cy="38" rx="17" ry="15" fill="url(#mas-h)" ${S1}/>${eye2(25, 39, 34, 2.4)}<ellipse cx="32" cy="41" rx="3.4" ry="2.6" fill="${INK}"/><path d="M27 46 q5 4 10 0" fill="none" ${S1}/>`)
const PARROT = (o) => `<g transform="translate(50 48)"><path d="M-22 40 Q-30 -6 -18 -26 Q0 -44 18 -26 Q30 -6 22 40z" fill="url(#mas-pr)" ${S1}/><path d="M-6 -34 q-8 -12 -16 -8 q6 4 8 12z M2 -36 q0 -14 10 -16 q-2 8 0 16z" fill="${SUN}" ${S1}/><ellipse cx="-9" cy="-10" rx="8" ry="10" fill="#fff" ${S1}/><ellipse cx="9" cy="-10" rx="8" ry="10" fill="#fff" ${S1}/><circle cx="-7" cy="-9" r="3.2" fill="${INK}"/><circle cx="7" cy="-9" r="3.2" fill="${INK}"/><path d="M-8 0 q8 -8 16 0 q0 ${o ? 12 : 8} -8 ${o ? 14 : 13} q-8 -4 -8 -13z" fill="#F5A623" ${S1}/>${o ? `<path d="M-5 14 q5 9 10 0z" fill="#7A2A20" ${S1}/>` : ''}<path d="M-22 4 q-14 14 -4 34 M22 4 q14 14 4 34" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/></g>`
/** Гость по пояс за столом: 100×130, голова сверху, туловище уходит под стол. */
function guestSvg(who, mood) {
  const eyes = mood === 'happy' ? SHUT : mood === 'shock' ? UP : EYES
  const mouth = mood === 'happy' ? GRIN : mood === 'sad' ? `<path d="M-4 9.5 q4 -4 8 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` : mood === 'shock' ? `<ellipse cy="9" rx="3" ry="3.6" fill="#7A2A20" stroke="${INK}" stroke-width="1.2"/>` : SMILE
  const torso = (fill, x = '') => `<path d="M20 130 Q18 84 38 80 H62 Q82 84 80 130z" fill="${fill}" ${S1}/>${x}`
  if (who === 'cat') return svg(100, 130, cD('mas-gc') + rg('mas-gb', '#C9CDD2', '#8E959C'), torso('url(#mas-gb)', `<path d="M34 80 q16 10 32 0" fill="none" stroke="${NAVY}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="88" r="5" fill="${SUN}" ${S1}/>`) + cat('mas-gc', { x: 50, y: 52, s: 1.85, eyes, mouth }))
  if (who === 'parrot') return svg(100, 130, rg('mas-pr', '#8EE0A0', '#2E9B57'), torso('#2E9B57') + PARROT(mood !== 'sad'))
  if (who === 'cook') return svg(100, 130, nD('mas-ck'), torso('#FFFFFF', `<path d="M36 80 L50 94 L64 80" fill="${CORAL}" ${S1}/><circle cx="50" cy="106" r="3" fill="${INK}"/><circle cx="50" cy="120" r="3" fill="${INK}"/>`) + `<circle cx="50" cy="50" r="29" fill="url(#mas-ck)" ${S1}/><circle cx="33" cy="57" r="5" fill="${PINK}" opacity=".8"/><circle cx="67" cy="57" r="5" fill="${PINK}" opacity=".8"/><g transform="translate(50 50) scale(1.7)">${eyes}<g transform="translate(0 3)">${mouth}</g></g><path d="M50 57 q-8 -6 -16 1 q-5 4 -10 0 q6 12 26 6 q20 6 26 -6 q-5 4 -10 0 q-8 -7 -16 -1z" fill="#4A3426" ${S1}/><circle cx="50" cy="55" r="4.4" fill="#F3AE86" ${S1}/>`)
  return svg(100, 130, nD('mas-gn'), torso(NAVY, `<path d="M38 80 q12 14 24 0" fill="#fff" ${S1}/>`) + nino('mas-gn', { x: 50, y: 50, s: 1.75, eyes, mouth }))
}
function guestHat(g, who, s) {
  if (who === 'cook') { g.beginPath(); g.moveTo(-15 * s, 0); g.lineTo(-15 * s, -12 * s); g.bezierCurveTo(-32 * s, -14 * s, -24 * s, -36 * s, -9 * s, -30 * s); g.bezierCurveTo(-5 * s, -42 * s, 12 * s, -40 * s, 12 * s, -29 * s); g.bezierCurveTo(28 * s, -33 * s, 30 * s, -13 * s, 15 * s, -12 * s); g.lineTo(15 * s, 0); g.closePath(); g.fillStyle = '#fff'; g.fill(); line(g, 1.8); return }
  const c = who === 'nino' ? '#F5D27A' : who === 'parrot' ? CORAL : '#5B4A3E'
  ell(g, 0, 0, 25 * s, 5.4 * s, c, 1.8); g.beginPath(); g.moveTo(-14 * s, -1 * s); g.quadraticCurveTo(-14 * s, -18 * s, 0, -18 * s); g.quadraticCurveTo(14 * s, -18 * s, 14 * s, -1 * s); g.closePath(); g.fillStyle = c; g.fill(); line(g, 1.8)
  g.strokeStyle = who === 'nino' ? CORAL : SUN; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-13 * s, -4 * s); g.quadraticCurveTo(0, -1 * s, 13 * s, -4 * s); g.stroke()
}

/* ═════════ двор на закате ═════════ */
function paintYard(g, W, H, hor, bulbs) {
  const sky = g.createLinearGradient(0, 0, 0, hor); sky.addColorStop(0, '#6C6FB8'); sky.addColorStop(0.5, '#F2958A'); sky.addColorStop(1, '#FFD79A')
  g.fillStyle = sky; g.fillRect(0, 0, W, hor)
  const gl = g.createRadialGradient(W * 0.5, hor * 0.86, 4, W * 0.5, hor * 0.86, W * 0.4); gl.addColorStop(0, 'rgba(255,244,200,.95)'); gl.addColorStop(0.16, 'rgba(255,220,140,.7)'); gl.addColorStop(1, 'rgba(255,200,120,0)')
  g.fillStyle = gl; g.fillRect(0, 0, W, hor)
  g.fillStyle = '#FFF3C4'; g.beginPath(); g.arc(W * 0.5, hor * 0.86, H * 0.065, 0, Math.PI * 2); g.fill()
  g.fillStyle = '#8A6AA8'; g.beginPath(); g.moveTo(0, hor); g.lineTo(0, hor * 0.7); g.quadraticCurveTo(W * 0.16, hor * 0.5, W * 0.33, hor * 0.82); g.quadraticCurveTo(W * 0.45, hor * 0.96, W * 0.6, hor * 0.86); g.quadraticCurveTo(W * 0.8, hor * 0.5, W, hor * 0.74); g.lineTo(W, hor); g.closePath(); g.fill()
  const gr = g.createLinearGradient(0, hor, 0, H); gr.addColorStop(0, '#8DBB62'); gr.addColorStop(1, '#5E9445'); g.fillStyle = gr; g.fillRect(0, hor, W, H - hor)
  // забор
  const fh = H * 0.13, n = Math.round(W / 22)
  g.fillStyle = '#C98F5C'; for (const dy of [0.25, 0.65]) { g.fillRect(0, hor - fh + fh * dy, W, 4); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(-2, hor - fh + fh * dy, W + 4, 4) }
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n; g.beginPath(); g.moveTo(x - 6, hor + 3); g.lineTo(x - 6, hor - fh + 5); g.lineTo(x, hor - fh - 3); g.lineTo(x + 6, hor - fh + 5); g.lineTo(x + 6, hor + 3); g.closePath(); g.fillStyle = i % 2 ? '#E2AC78' : '#D69E69'; g.fill(); line(g, 1.2) }
  // трава
  g.strokeStyle = 'rgba(40,80,30,.45)'; g.lineWidth = 1.5; const r = mulberry(7)
  for (let i = 0; i < 26; i++) { const x = r() * W, y = hor + 8 + r() * (H - hor - 12); g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 4, y - 5); g.moveTo(x, y); g.lineTo(x, y - 7); g.moveTo(x + 3, y); g.lineTo(x + 4, y - 5); g.stroke() }
  // гирлянда: горят лампочки пройденных уроков
  const gy = H * 0.3, N = 15; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-4, gy - 8); g.quadraticCurveTo(W / 4, gy + 18, W / 2, gy - 4); g.quadraticCurveTo(W * 0.75, gy + 18, W + 4, gy - 8); g.stroke()
  for (let i = 0; i < N; i++) {
    const [x, y] = bulbAt(i, W, H), on = i < bulbs
    if (on) { const b = g.createRadialGradient(x, y, 1, x, y, 13); b.addColorStop(0, 'rgba(255,236,150,.9)'); b.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = b; g.fillRect(x - 13, y - 13, 26, 26) }
    ell(g, x, y, 3.6, 4.8, on ? ['#FFE45C', '#FF9AA8', '#9BE3A5', '#8FC8FF'][i % 4] : '#6B5F6E', 1.1)
  }
}
function bulbAt(i, W, H) { const u = (i + 0.5) / 15, gy = H * 0.3, h = u < 0.5 ? u * 2 : u * 2 - 1, a = u < 0.5 ? gy - 8 : gy - 4, c = gy + 18, b = u < 0.5 ? gy - 4 : gy - 8; return [u * W, (1 - h) ** 2 * a + 2 * h * (1 - h) * c + h * h * b + 5] }

function particles(rnd) {
  let ps = []
  return {
    add(x, y, n, o) { ps = ps.slice(-(60 - n)); for (let i = 0; i < n; i++) { const a = (o.a ?? -Math.PI / 2) + (rnd() - 0.5) * (o.spread ?? 2), v = (o.v ?? 120) * (0.5 + rnd() * 0.7); ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 320, r: (o.r ?? 3) * (0.6 + rnd() * 0.7), c: o.c[i % o.c.length], k: o.kind, life: (o.life ?? 0.9) * (0.7 + rnd() * 0.5), t: 0, line: o.line }) } },
    draw(g, dt) { ps = ps.filter((p) => (p.t += dt) < p.life); for (const p of ps) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.t / p.life; if (p.k === 'heart') heart(g, p.x, p.y, p.r / 4, a); else if (p.k === 'note') { g.globalAlpha = a; ell(g, p.x, p.y, p.r, p.r * 0.75, p.c, 1.1); g.beginPath(); g.moveTo(p.x + p.r, p.y); g.lineTo(p.x + p.r, p.y - p.r * 3); g.lineTo(p.x + p.r * 2, p.y - p.r * 2.4); line(g, 1.8) } else { g.globalAlpha = p.k === 'puff' ? a * 0.6 : a; ell(g, p.x, p.y, p.r * (p.k === 'puff' ? 1 + p.t * 2 : 1), p.r * (p.k === 'puff' ? 1 + p.t * 2 : 1), p.c, p.line ? 1 : 0) } g.globalAlpha = 1 } return ps.length > 0 },
  }
}

/* ═════════ шляпы, с которыми выныривает кот ═════════ */
const HATS = ['lily', 'duck', 'slipper', 'khach', 'pot', 'crab']
function hat(g, k, s) {
  if (k === 'lily') { ell(g, 0, 0, 20 * s, 5 * s, '#5CB46A', 1.5); g.fillStyle = '#FFC1D6'; for (const a of [-0.7, 0, 0.7]) { g.save(); g.translate(0, -3 * s); g.rotate(a); ell(g, 0, -7 * s, 4 * s, 8 * s, '#FFC1D6', 1.3); g.restore() } return }
  if (k === 'duck') { ell(g, 0, -6 * s, 15 * s, 8 * s, SUN, 1.6); ell(g, 9 * s, -18 * s, 7.5 * s, 7.5 * s, SUN, 1.6); g.beginPath(); g.moveTo(16 * s, -19 * s); g.lineTo(24 * s, -17 * s); g.lineTo(16 * s, -14 * s); g.closePath(); g.fillStyle = '#F5802A'; g.fill(); line(g, 1.3); g.fillStyle = INK; g.beginPath(); g.arc(11 * s, -20 * s, 1.6 * s, 0, 7); g.fill(); return }
  if (k === 'slipper') { rr(g, -20 * s, -5 * s, 40 * s, 6 * s, 3 * s); g.fillStyle = '#8A5B34'; g.fill(); line(g, 1.5); g.beginPath(); g.moveTo(-2 * s, -4 * s); g.quadraticCurveTo(2 * s, -18 * s, 13 * s, -14 * s); g.quadraticCurveTo(21 * s, -11 * s, 20 * s, -4 * s); g.closePath(); g.fillStyle = CORAL; g.fill(); line(g, 1.5); ell(g, 10 * s, -15 * s, 4 * s, 4 * s, '#fff', 1.2); return }
  if (k === 'khach') { g.beginPath(); g.moveTo(-23 * s, -4 * s); g.quadraticCurveTo(0, -20 * s, 23 * s, -4 * s); g.quadraticCurveTo(0, 8 * s, -23 * s, -4 * s); g.closePath(); g.fillStyle = '#E8A94E'; g.fill(); line(g, 1.6); ell(g, 0, -5 * s, 13 * s, 5 * s, '#FFF1B8', 1.2); ell(g, 0, -5.5 * s, 4.4 * s, 3 * s, '#F59E0B', 1); return }
  if (k === 'pot') { rr(g, -14 * s, -18 * s, 28 * s, 19 * s, 4 * s); g.fillStyle = '#8FA6C4'; g.fill(); line(g, 1.6); ell(g, -17 * s, -10 * s, 4 * s, 4 * s, null, 2.4); ell(g, 17 * s, -10 * s, 4 * s, 4 * s, null, 2.4); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-9 * s, -14 * s, 3 * s, 10 * s); return }
  ell(g, 0, -6 * s, 14 * s, 8 * s, '#FF6A4D', 1.6); for (const x of [-1, 1]) { ell(g, x * 17 * s, -14 * s, 5.4 * s, 5.4 * s, '#FF6A4D', 1.5); g.beginPath(); g.moveTo(x * 5 * s, -13 * s); g.lineTo(x * 5 * s, -18 * s); line(g, 1.5); ell(g, x * 5 * s, -19 * s, 2.6 * s, 2.6 * s, '#fff', 1.2) }
}

/* ═════════ «Канат» ═════════ */
export function makeRopeScene(host: HTMLElement, o: SceneCtx): RopeScene {
  const rnd = mulberry(5), wait = (ms) => o.wait(o.reduced ? 0 : ms), tone = (...a) => o.tone?.(...a)
  let sc = null, geo = null, bulbs = Math.min(15, o.lesson - 1)
  const P = particles(rnd), touch = () => sc?.touch()
  const B = { happy: img(bomboraBody('happy'), 200, 300, touch), cheer: img(bomboraBody('cheer'), 200, 300, touch), think: img(bomboraBody('think'), 200, 300, touch) }
  const C = { happy: img(catBody('happy'), 160, 200, touch), cheer: img(catBody('cheer'), 160, 200, touch), sleep: img(catBody('sleep'), 160, 200, touch) }
  const HELP = [img(MOUSE, 128, 128, touch), img(PIGEON, 128, 128, touch)], KET = img(ART.tea, 96, 96, touch)
  // цели (T) и текущее (V): всё плавно едет к целям
  const T = { pull: 0, slack: 0, tense: 0.25, creep: 0, tug: 0, tab: 0 }, V = { ...T }
  const st = { cat: 'stand', ct: 0, bomMood: 'happy', catMood: 'happy', hats: [], gear: false, help: 0, q: -1, weed: -1, spin: -1, peace: false, power: 0, dip: -1, ripple: -1, pop: -1, claws: false, bomDip: -1, helpFly: -1 }
  const now = () => sc?.time() ?? 0
  const pr = (t0, d) => (t0 < 0 ? 0 : o.reduced ? 1 : clamp01((now() - t0) / d))
  const set = (x) => { Object.assign(T, x); if (o.reduced) Object.assign(V, T); touch() }

  function layout({ W, H }) {
    const gy = H * 0.88, ch = Math.min(H * 0.42, W * 0.36), bh = Math.min(H * 0.58, W * 0.5)
    geo = { W, H, gy, hor: H * 0.6, ch, cw: ch * 0.8, bh, bw: bh * 2 / 3, cx: W * 0.17, bx: W * 0.85, px: W * 0.5, prx: W * 0.135, pry: H * 0.055 }
  }
  function paint(g, { W, H }) { if (geo) paintYard(g, W, H, geo.hor, bulbs) }
  function drawTable(g) {
    const { W, H, hor } = geo, k = V.tab, w = lerp(W * 0.34, W * 0.6, k), x = W * 0.5 - w / 2, y = lerp(hor - H * 0.05, H * 0.66, k), s = lerp(1, 1.7, k)
    g.fillStyle = 'rgba(20,40,10,.22)'; g.beginPath(); g.ellipse(W / 2, y + H * 0.16 * s, w * 0.52, 7 * s, 0, 0, 7); g.fill()
    for (const lx of [x + 8 * s, x + w - 14 * s]) { rr(g, lx, y, 6 * s, H * 0.15 * s, 2); g.fillStyle = '#8A5528'; g.fill(); line(g, 1.4) }
    rr(g, x, y - 4 * s, w, 9 * s, 3); g.fillStyle = '#FFF6E6'; g.fill(); line(g, 1.6)
    g.fillStyle = CORAL; for (let i = 0; i < 6; i++) g.fillRect(x + 6 + i * (w - 12) / 6, y - 1 * s, (w - 12) / 14, 5 * s)
    if (ok(KET)) g.drawImage(KET, W / 2 - 13 * s, y - 28 * s, 26 * s, 26 * s)
    // за каждый верный ход на столе прибавляется тарелка
    const n = Math.min(6, st.hats.length + bulbs - (o.lesson - 1)); for (let i = 0; i < n; i++) { const px = x + w * (i < 3 ? 0.1 + i * 0.12 : 0.66 + (i - 3) * 0.12); ell(g, px, y - 6 * s, 7 * s, 2.6 * s, '#fff', 1.1); ell(g, px, y - 8.5 * s, 4.4 * s, 3 * s, ['#E8A94E', '#7CC36A', '#F2B25A'][i % 3], 1) }
  }
  function puddle(g, t) {
    const { px, gy, prx, pry } = geo, r = st.ripple >= 0 ? pr(st.ripple, 1) : 1
    ell(g, px, gy, prx, pry, '#4A97D6', 1.8); g.save(); g.beginPath(); g.ellipse(px, gy, prx - 1, pry - 1, 0, 0, 7); g.clip()
    ell(g, px - prx * 0.2, gy - pry * 0.3, prx * 0.7, pry * 0.4, '#7DBBEA', 0); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.8
    for (let i = 0; i < 2; i++) { const k = r < 1 ? (r + i * 0.4) % 1 : 0.35 + i * 0.3 + Math.sin(t * 1.6 + i) * 0.04; g.globalAlpha = r < 1 ? 1 - k : 0.55; g.beginPath(); g.ellipse(px, gy, prx * k, pry * k, 0, 0, 7); g.stroke() }
    g.restore(); g.globalAlpha = 1
  }
  // кот со стопкой шляп; (x, y) — ступни
  function drawCat(g, x, y, { rot = 0, sx = 1, sy = 1, mood, sink = 0 }) {
    const { ch, cw } = geo, u = ch / 200
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy)
    if (sink) { g.beginPath(); g.rect(-cw * 2, -ch * 3, cw * 4, ch * 3); g.clip(); g.translate(0, sink * ch) }
    const im = C[mood] ?? C.happy; if (ok(im)) g.drawImage(im, -cw / 2, -ch * 0.94, cw, ch)
    if (st.gear) {
      // маска и трубка: третий раз подряд кот подготовился
      const my = -ch * 0.94 + 76 * u; g.fillStyle = 'rgba(150,215,255,.5)'; rr(g, -32 * u, my - 15 * u, 64 * u, 27 * u, 11 * u); g.fill(); g.strokeStyle = CORAL; g.lineWidth = 5 * u; g.stroke(); g.lineWidth = 6 * u; g.beginPath(); g.moveTo(40 * u, my + 18 * u); g.quadraticCurveTo(56 * u, my + 14 * u, 52 * u, my - 46 * u); g.stroke()
      for (const f of [-1, 1]) { g.beginPath(); g.moveTo(f * 8 * u, -8 * u); g.lineTo(f * 46 * u, 4 * u); g.lineTo(f * 40 * u, -14 * u); g.closePath(); g.fillStyle = SUN; g.fill(); line(g, 1.4) }
    }
    const pop = st.pop >= 0 ? pr(st.pop, 0.35) : 1
    st.hats.slice(-4).forEach((k, i, a) => { const last = i === a.length - 1; g.save(); g.translate(0, -ch * 0.94 + (42 - i * 17) * u - (last ? (1 - bounce(pop)) * 60 * u : 0)); g.rotate((i % 2 ? 0.1 : -0.08) + Math.sin(now() * 3 + i) * 0.03 * i); hat(g, k, u * 1.45); g.restore() })
    g.restore()
  }
  function paw(g, x, y, c, r) { ell(g, x, y, r, r * 0.86, c, 1.5) }
  function frame(g, dt, t, { W, H }) {
    if (!geo) return false
    const f = Math.min(1, dt * 9); for (const k in T) V[k] += (T[k] - V[k]) * (k === 'tug' ? Math.min(1, dt * 24) : k === 'tab' ? Math.min(1, dt * 3) : f)
    const { gy, cx, bx, ch, cw, bh, bw, px } = geo
    drawTable(g); puddle(g, t)
    const tremble = V.tense > 0.6 ? Math.sin(t * 46) * 1.4 * V.tense : 0
    // Бомбора: чем сильнее тянет, тем больше откинулся
    const near = -V.pull // >0 — его тянут к луже
    const breathe = Math.sin(t * 2.1) * 0.8
    let bX = bx - (near > 0 ? near * W * 0.2 : near * W * 0.02) - V.creep * W * 0.1 + V.tug * W * 0.03, bRot = 0.04 + V.tug * 0.24 + (near > 0 ? -near * 0.12 : 0) - V.creep * 0.06, bY = gy + 6
    const bd = st.bomDip >= 0 ? pr(st.bomDip, 0.9) : 0; if (bd > 0 && bd < 1) bY -= Math.sin(bd * Math.PI) * H * 0.16
    if (st.peace) { bX = W * 0.74; bRot = Math.sin(t * 5) * 0.05; bY -= Math.abs(Math.sin(t * 5)) * 6 }
    // кот
    let cX = cx + V.pull * W * 0.11 - V.creep * W * 0.02 + V.tug * W * 0.03, cY = gy + 4, cR = -0.05 - V.creep * 0.12 + tremble * 0.004, cs = [1, 1], sink = 0, mood = st.catMood, hold = !st.peace
    const c = st.cat, k = c === 'fly' ? pr(st.ct, 0.7 + st.power * 0.6) : c === 'splash' ? pr(st.ct, 1.3) : c === 'climb' ? pr(st.ct, 0.6) : 0
    if (c === 'bow') { const b = pr(st.ct, 0.4); cR = Math.sin(b * Math.PI * 0.5) * 0.34; mood = 'sleep'; cs = [1, 1 - 0.06 * b] }
    if (c === 'fly') { cX = lerp(cx + V.pull * W * 0.11, px, k); cY = lerp(gy, gy, k) - Math.sin(k * Math.PI) * H * (0.26 + st.power * 0.26); cR = k * Math.PI * 2 * (1 + Math.round(st.power * 2)); cs = [0.9, 1.12]; mood = 'cheer'; hold = k < 0.12 }
    if (c === 'splash') { cX = px; cY = gy + 2; sink = 0.42 - Math.sin(clamp01(k * 2) * Math.PI) * 0.12; cR = Math.sin(k * 9) * 0.08 * (1 - k); hold = false; mood = k > 0.35 ? 'happy' : 'sleep' }
    if (c === 'climb') { cX = lerp(px, cx, k); cY = gy + 4 - Math.sin(k * Math.PI) * H * 0.16; hold = false; cR = -Math.sin(k * Math.PI) * 0.3 }
    if (c === 'sit') { cX = px; cY = gy + 2; sink = 0.36; cR = Math.sin(t * 4) * 0.06; hold = false; mood = 'cheer' }
    if (st.claws) { cR = -0.3; cs = [1.05, 0.93]; g.strokeStyle = '#4A3B20'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cX + cw * 0.2 + i * 5, gy + 2); g.lineTo(cX + cw * 0.34 + i * 7, gy + 9); g.stroke() } }
    if (st.q >= 0 && pr(st.q, 1.3) < 1) cR = Math.sin(pr(st.q, 1.3) * Math.PI) * -0.22
    if (st.spin >= 0 && pr(st.spin, 1) < 1) cs = [Math.cos(pr(st.spin, 1) * Math.PI * 6), 1]
    // помощники за котом
    for (let i = 0; i < st.help; i++) { const im = HELP[(i + (st.helpKind ?? 0)) % 2], s = ch * 0.5, fly = st.helpFly >= 0 ? pr(st.helpFly, 1.1) : 0; if (fly >= 1 || !ok(im)) continue; const hx = Math.max(s * 0.46, cX - cw * 0.55); g.save(); g.translate(lerp(hx, W * 0.62, fly), gy + 4 - Math.sin(fly * Math.PI) * H * 0.7); g.rotate(fly * 9 - 0.1); g.drawImage(im, -s / 2, -s, s, s); g.restore() }
    // канат
    const bhX = bX - bw * 0.3, bhY = bY - bh * 0.3
    if (hold) {
      const ax = cX + cw * 0.3, ay = cY - ch * 0.3, sag = lerp(H * 0.03, H * 0.24, V.slack) * (1 - V.tug * 0.9), mx = (ax + bhX) / 2, my = (ay + bhY) / 2 + sag + tremble
      const path = () => { g.beginPath(); g.moveTo(ax - cw * 0.55, ay + ch * 0.16); g.quadraticCurveTo(ax - cw * 0.2, ay + ch * 0.05, ax, ay); g.quadraticCurveTo(mx, my + sag * 0.6, bhX, bhY); g.quadraticCurveTo(bhX + bw * 0.24, bhY + 4, bhX + bw * 0.6, bhY + bh * 0.14) }
      path(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); path(); g.strokeStyle = '#D9AE6A'; g.lineWidth = 5.6; g.stroke(); path(); g.setLineDash([4, 6]); g.strokeStyle = '#A87B3C'; g.lineWidth = 5; g.stroke(); g.setLineDash([])
      // платок посередине: видно, чья берёт
      const ky = (ay + bhY) / 2 + (sag * 1.6) / 2; g.beginPath(); g.moveTo(mx - 7, ky); g.lineTo(mx + 7, ky); g.lineTo(mx + 5, ky + 17); g.lineTo(mx, ky + 12); g.lineTo(mx - 5, ky + 17); g.closePath(); g.fillStyle = CORAL; g.fill(); line(g, 1.5)
    } else if (!['fly'].includes(c)) { g.beginPath(); g.moveTo(px + geo.prx * 0.7, gy + 6); g.quadraticCurveTo(W * 0.68, gy + 14, bX - bw * 0.2, gy + 7); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#D9AE6A'; g.lineWidth = 5; g.stroke() }
    drawCat(g, cX, cY, { rot: cR, sx: cs[0], sy: cs[1], mood, sink })
    if (hold) paw(g, cX + cw * 0.3, cY - ch * 0.3, GREY, ch * 0.055)
    if (sink) { g.save(); g.beginPath(); g.rect(0, gy + 2, W, H); g.clip(); puddle(g, t); g.restore() }
    // Бомбора поверх каната
    g.save(); g.translate(bX, bY); g.rotate(bRot); const bi = B[st.bomMood]; if (ok(bi)) g.drawImage(bi, -bw / 2, -bh * 0.973 + breathe, bw, bh); g.restore()
    if (!st.peace) { paw(g, bhX, bhY, FUR, bh * 0.045); paw(g, bhX + bw * 0.16, bhY + 3, FUR, bh * 0.045) }
    if (bd > 0 && bd < 1) P.add(bX - bw * 0.2, gy, 1, { c: ['#7DBBEA', '#fff'], v: 90, r: 3, life: 0.5 })
    // «не о том»: вопрос над котом и перекати-поле
    const q = st.q >= 0 ? pr(st.q, 1.5) : 1
    if (q < 1) {
      const s = back(clamp01(q * 4)), a = q > 0.8 ? (1 - q) * 5 : 1; g.save(); g.globalAlpha = a; g.translate(cX + cw * 0.45, cY - ch * 0.98); g.scale(s, s); g.rotate(Math.sin(t * 8) * 0.12); g.font = `900 ${Math.round(H * 0.16)}px Nunito, sans-serif`; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText('?', 0, 0); g.fillStyle = SUN; g.fillText('?', 0, 0); g.restore()
      const wx = lerp(-20, W + 20, q), wy = gy + 8 - Math.abs(Math.sin(q * 16)) * H * 0.09; g.save(); g.translate(wx, wy); g.rotate(q * 18); g.strokeStyle = '#A87B3C'; g.lineWidth = 1.8; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(0, 0, 12, 4 + i * 1.3, i * 0.9, 0, 7); g.stroke() } g.restore()
    }
    P.draw(g, dt)
    return true
  }
  sc = createScene(host, { layout, paint, frame, reduced: o.reduced, className: 'ma-canvas' })

  const splash = (x, n = 26) => { P.add(x, geo.gy - 4, n, { c: ['#7DBBEA', '#4A97D6', '#FFFFFF'], v: 260, spread: 1.7, r: 4, life: 1, g: 520 }); st.ripple = now(); tone(180, 0.22, 'sine', 0.09, 70); tone(900, 0.12, 'triangle', 0.03, 300) }
  return {
    round({ helper, ear }) { Object.assign(st, { cat: 'stand', bomMood: 'happy', catMood: 'happy', help: helper ? 1 : 0, helpKind: helper - 1, helpFly: -1, claws: false, peace: false, q: -1, spin: -1 }); set({ pull: 0, slack: 0, tense: ear ? 0.7 : 0.35, creep: 0, tug: 0, tab: 0 }) },
    async slack() { st.cat = 'bow'; st.ct = now(); st.bomMood = 'cheer'; set({ slack: 1, tense: 0, creep: 0, pull: 0 }); tone(520, 0.16, 'sine', 0.05, 300); await wait(520) },
    tug(k) { st.bomMood = k > 0.5 ? 'cheer' : 'happy'; if (o.reduced) V.tug = k; T.tug = k; T.tense = k > 0.3 ? 0.5 + k * 0.5 : T.tense; touch() },
    async yank(power, last = true) {
      st.bomMood = 'cheer'; set({ slack: 0, tug: 1.15, tense: 1 }); tone(140, 0.12, 'sawtooth', 0.05, 320); await wait(130)
      if (!last) { st.cat = 'stand'; set({ pull: 0.9, tug: 0.5 }); tone(260, 0.2, 'square', 0.03, 180); P.add(geo.cx + geo.cw * 0.4, geo.gy, 12, { c: ['#C9B48A', '#E8DAB8'], v: 80, r: 4, life: 0.6, g: 60, kind: 'puff' }); await wait(550); set({ tug: 0.15 }); return }
      st.power = power; st.cat = 'fly'; st.ct = now(); if (st.help) st.helpFly = now(); set({ tense: 0, tug: 0.7 }); tone(320, 0.5 + power * 0.4, 'sine', 0.06, 1100)
      await wait(700 + power * 600)
      st.cat = 'splash'; st.ct = now(); splash(geo.px, 26 + Math.round(power * 14)); set({ tug: 0, pull: 0 })
      await wait(330); st.hats.push(HATS[st.hats.length % HATS.length]); st.pop = now(); tone(740, 0.1, 'triangle', 0.06); await wait(850)
      st.cat = 'climb'; st.ct = now(); P.add(geo.px - 10, geo.gy, 10, { c: ['#7DBBEA'], v: 130, r: 3 }); await wait(620); st.cat = 'stand'; touch()
    },
    async wrong(kind) {
      if (kind === 'off') { st.q = now(); touch(); tone(300, 0.14, 'triangle', 0.05, 420); await wait(140); tone(420, 0.2, 'triangle', 0.05, 330); await wait(1150); return }
      if (kind === 'early') { st.claws = true; st.bomMood = 'think'; set({ pull: -0.75, tense: 1, slack: 0, tug: 0 }); for (let i = 0; i < 4; i++) { tone(110 + i * 14, 0.12, 'sawtooth', 0.035, 90); await wait(170) } P.add(geo.cx + geo.cw * 0.4, geo.gy, 10, { c: ['#8A7A50'], v: 90, r: 3, life: 0.6 }); await wait(420); st.claws = false; st.bomMood = 'happy'; set({ pull: 0, tense: 0.35 }); await wait(260); return }
      st.catMood = 'cheer'; st.bomMood = 'think'; set({ pull: -1.15, tense: 1, slack: 0, tug: 0 }); P.add(geo.cx, geo.gy - geo.ch, 10, { c: [CORAL], kind: 'heart', v: 90, r: 5, g: -20, life: 1.2 }); tone(500, 0.5, 'sine', 0.05, 160); await wait(520)
      splash(geo.px + geo.prx * 0.6, 20); st.bomDip = now(); await wait(900); st.bomDip = -1; st.catMood = 'happy'; st.bomMood = 'happy'; set({ pull: 0, tense: 0.35 }); await wait(260)
    },
    async spin() { st.spin = now(); touch(); for (let i = 0; i < 6; i++) { tone(400 + i * 90, 0.08, 'triangle', 0.04); await wait(110) } await wait(340) },
    creep(k) { if (st.cat === 'stand') { T.creep = k; if (o.reduced) V.creep = k; T.tense = 0.4 + k * 0.6; touch() } },
    async peace() {
      st.peace = true; st.bomMood = 'cheer'; set({ slack: 1, tense: 0, tug: 0, pull: 0, creep: 0 }); tone(523, 0.12, 'triangle', 0.05); await wait(200)
      st.cat = 'fly'; st.power = 0; st.ct = now(); await wait(700); st.cat = 'sit'; splash(geo.px, 18); P.add(geo.px, geo.gy - geo.ch * 0.7, 12, { c: [CORAL], kind: 'heart', v: 110, r: 6, g: -20, life: 1.6 }); tone(659, 0.2, 'triangle', 0.05); await wait(1300); st.cat = 'climb'; st.ct = now(); await wait(620); st.cat = 'stand'; touch()
    },
    async table() { st.peace = true; st.bomMood = 'cheer'; st.catMood = 'cheer'; set({ tab: 1, slack: 1, tense: 0 }); for (let i = 0; i < 5; i++) { tone(150 + i * 20, 0.1, 'sawtooth', 0.025); await wait(230) } P.add(geo.px, geo.H * 0.5, 14, { c: [CORAL], kind: 'heart', v: 120, r: 6, g: -20, life: 1.6 }); await wait(700) },
    gear(on) { st.gear = on; touch() },
    bulb() { bulbs = Math.min(15, bulbs + 1); sc.repaint(); const [x, y] = bulbAt(bulbs - 1, geo.W, geo.H); P.add(x, y, 14, { c: [SUN, '#fff', '#FF9AA8'], v: 90, spread: 7, r: 3, life: 0.8, g: 40 }) },
    hats: () => st.hats.length,
    destroy() { sc?.destroy() },
  }
}

/* ═════════ «Остуди чайник» ═════════ */
const EXTRAS = [ART.dog, MOUSE, SHEEP, PIGEON, HEDGE]
export function makeKettleScene(host: HTMLElement, o: SceneCtx): KettleScene {
  const rnd = mulberry(9), wait = (ms) => o.wait(o.reduced ? 0 : ms), tone = (...a) => o.tone?.(...a)
  let sc = null, geo = null, bulbs = Math.min(15, o.lesson - 1)
  const P = particles(rnd), touch = () => sc?.touch(), now = () => sc?.time() ?? 0
  const pr = (t0, d) => (t0 < 0 ? 0 : o.reduced ? 1 : clamp01((now() - t0) / d))
  const G = {}; for (const w of ['cook', 'cat', 'nino', 'parrot']) { G[w] = {}; for (const m of ['calm', 'happy', 'shock', 'sad']) G[w][m] = img(guestSvg(w, m), 200, 260, touch) }
  const SEAT = EXTRAS.map((s) => img(s, 128, 128, touch))
  const B = { happy: img(bomboraBody('happy'), 200, 300, touch), cheer: img(bomboraBody('cheer'), 200, 300, touch), think: img(bomboraBody('think'), 200, 300, touch) }
  const T = { heat: 0, sag: 0, duck: 0, steam: 0.15, cold: 0 }, V = { ...T }
  const st = { who: null, mood: 'calm', bom: 'happy', in: -1, lid: -1, hatT: -1, seats: Math.min(3, o.lesson >= 10 ? 3 : 1), seatPop: -1, drop: null, dropT: -1, up: -1, purr: -1, jazz: -1, wob: -1, cloud: -1, huh: -1, rude: false }
  const set = (x) => { Object.assign(T, x); if (o.reduced) Object.assign(V, T); touch() }
  function layout({ W, H }) { const ty = H * 0.75; geo = { W, H, hor: H * 0.58, ty, gx: W * 0.17, gh: Math.min(H * 0.6, W * 0.46), bx: W * 0.85, bh: Math.min(H * 0.78, W * 0.62), kx: W * 0.51, k: Math.min(H * 0.0046, W * 0.0036) } }
  function paint(g, { W, H }) { if (geo) paintYard(g, W, H, geo.hor, bulbs) }
  const sagAt = (x) => { const u = (x / geo.W) * 2 - 1; return V.sag * geo.H * 0.09 * (1 - u * u) }
  function tableBack(g) {
    const { W, H, ty } = geo; g.beginPath(); g.moveTo(-4, ty - 6); g.quadraticCurveTo(W / 2, ty - 6 + V.sag * H * 0.18, W + 4, ty - 6); g.lineTo(W + 4, ty + H * 0.13); g.quadraticCurveTo(W / 2, ty + H * 0.13 + V.sag * H * 0.18, -4, ty + H * 0.13); g.closePath()
    const c = g.createLinearGradient(0, ty, 0, ty + H * 0.14); c.addColorStop(0, '#FFF8EA'); c.addColorStop(1, '#F0DDBB'); g.fillStyle = c; g.fill(); line(g, 2)
    g.save(); g.clip(); g.fillStyle = 'rgba(224,26,60,.8)'; const n = 9; for (let i = 0; i < n; i++) { const x = (i + 0.2) * W / n; g.beginPath(); g.moveTo(x + 6, ty - 8); g.lineTo(x + 14, ty - 8); g.lineTo(x + 12 + (x - W / 2) * 0.05, ty + H * 0.3); g.lineTo(x + (x - W / 2) * 0.05, ty + H * 0.3); g.fill() } g.restore()
    // край скатерти
    g.beginPath(); const y0 = ty + H * 0.13; g.moveTo(-4, y0); g.quadraticCurveTo(W / 2, y0 + V.sag * H * 0.18, W + 4, y0); g.lineTo(W + 4, H + 4); g.lineTo(-4, H + 4); g.closePath(); g.fillStyle = '#C9304A'; g.fill(); line(g, 2)
    g.fillStyle = '#FFF1D6'; for (let i = 0; i < 12; i++) { const x = (i + 0.5) * W / 12, y = y0 + V.sag * H * 0.09 * (1 - ((x / W) * 2 - 1) ** 2) * 1; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + 6, y + 13); g.lineTo(x, y + 20); g.lineTo(x - 6, y + 13); g.closePath(); g.fill() }
  }
  function kettle(g, t) {
    const { kx, ty, k, H } = geo, hot = V.heat, wob = st.wob >= 0 && pr(st.wob, 0.35) < 1 ? Math.sin(t * 60) * 0.05 : 0, purr = st.purr >= 0 && pr(st.purr, 2) < 1, jz = st.jazz >= 0
    const shake = hot > 0.5 ? Math.sin(t * 70) * 2.4 * hot : V.cold > 0.5 ? Math.sin(t * 50) * 1.5 : purr ? Math.sin(t * 40) * 0.7 : 0
    g.save(); g.translate(kx + shake, ty + H * 0.045 + sagAt(kx)); g.rotate(wob + (jz ? Math.sin(t * 8) * 0.08 : 0)); g.scale(k, k * (1 + Math.sin(t * 3) * 0.008))
    ell(g, 0, 2, 42, 7, 'rgba(60,20,10,.25)', 0)
    // горелка
    rr(g, -26, -8, 52, 11, 4); g.fillStyle = '#5B4A3E'; g.fill(); line(g, 2)
    for (let i = -1; i <= 1; i++) { const h = 7 + Math.sin(t * 13 + i * 2) * 2 + hot * 9; g.beginPath(); g.moveTo(i * 14 - 5, -8); g.quadraticCurveTo(i * 14, -8 - h * 1.7, i * 14 + 5, -8); g.fillStyle = V.cold > 0.4 ? '#9BD3F5' : i ? '#FF9A3C' : SUN; g.fill() }
    const mix = (a, b, m) => a.map((v, i) => Math.round(lerp(v, b[i], m))), base = [92, 160, 214], red = [232, 64, 50], ice = [178, 224, 248]
    const col = hot > 0 ? mix(base, red, clamp01(hot)) : mix(base, ice, clamp01(V.cold)), rgb = (c, d = 0) => `rgb(${c.map((v) => Math.max(0, Math.min(255, v + d))).join(',')})`
    // ручка, носик, корпус
    g.lineCap = 'round'; g.beginPath(); g.arc(0, -58, 34, Math.PI * 1.08, Math.PI * 1.92); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#8A5B34'; g.lineWidth = 7; g.stroke()
    g.beginPath(); g.moveTo(-32, -34); g.quadraticCurveTo(-52, -40, -56, -66); g.lineTo(-47, -68); g.quadraticCurveTo(-40, -54, -26, -54); g.closePath(); g.fillStyle = rgb(col, -14); g.fill(); line(g, 2.4)
    const gr = g.createRadialGradient(-12, -50, 4, 0, -36, 46); gr.addColorStop(0, rgb(col, 70)); gr.addColorStop(1, rgb(col, -18)); ell(g, 0, -37, 39 + hot * 3, 30 + hot * 2, gr, 2.6)
    g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 5; g.beginPath(); g.arc(-2, -36, 29, Math.PI * 1.08, Math.PI * 1.32); g.stroke()
    // лицо
    const ey = -38; g.strokeStyle = INK; g.lineWidth = 3
    if (purr || jz) { for (const x of [-13, 13]) { g.beginPath(); g.arc(x, ey + 2, 5, Math.PI * 1.1, Math.PI * 1.9); g.stroke() } g.beginPath(); g.moveTo(-6, ey + 9); g.quadraticCurveTo(-3, ey + 14, 0, ey + 9); g.quadraticCurveTo(3, ey + 14, 6, ey + 9); g.stroke() }
    else { for (const x of [-13, 13]) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, ey, 3.6, hot > 0.5 ? 3 : 4.6, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1, ey - 2, 1.3, 0, 7); g.fill(); if (hot > 0.3) { g.beginPath(); g.moveTo(x - Math.sign(x) * 7, ey - 5); g.lineTo(x + Math.sign(x) * 6, ey - 11); g.stroke() } } g.beginPath(); if (hot > 0.5) g.arc(0, ey + 16, 5, Math.PI * 1.1, Math.PI * 1.9); else if (V.cold > 0.5) { g.moveTo(-6, ey + 12); g.lineTo(-3, ey + 9); g.lineTo(0, ey + 12); g.lineTo(3, ey + 9); g.lineTo(6, ey + 12) } else { g.moveTo(-4, ey + 10); g.quadraticCurveTo(0, ey + 13, 4, ey + 10) } g.stroke() }
    g.fillStyle = 'rgba(255,120,130,.55)'; for (const x of [-24, 24]) { g.beginPath(); g.ellipse(x, ey + 8, 5, 3.4, 0, 0, 7); g.fill() }
    if (V.cold > 0.3) { g.fillStyle = '#E9F7FF'; for (let i = 0; i < 5; i++) { const x = -26 + i * 13; g.beginPath(); g.moveTo(x - 4, -14); g.lineTo(x + 4, -14); g.lineTo(x, -14 + (9 + (i % 2) * 6) * V.cold); g.closePath(); g.fill(); line(g, 1.2) } }
    // крышка: дребезжит, а на резкое — улетает
    const lp = st.lid >= 0 ? pr(st.lid, 1.5) : 0; let ly = -65 - (V.steam > 0.5 ? Math.abs(Math.sin(t * 22)) * 5 * V.steam : 0) - (jz ? Math.abs(Math.sin(t * 8)) * 8 : 0), lr = 0
    if (lp > 0 && lp < 1) { ly -= Math.sin(lp * Math.PI) * 230; lr = lp * Math.PI * 6 }
    g.save(); g.translate(0, ly); g.rotate(lr); g.beginPath(); g.moveTo(-22, 1); g.quadraticCurveTo(0, -14, 22, 1); g.closePath(); g.fillStyle = rgb(col, 20); g.fill(); line(g, 2.4); ell(g, 0, -10, 5, 5, SUN, 2); g.restore()
    // мурлычет: пар складывается в кошачью мордочку
    if (purr) { const p = pr(st.purr, 2), a = Math.sin(p * Math.PI); g.globalAlpha = a; g.save(); g.translate(0, -98 - p * 16); g.scale(0.7 + a * 0.4, 0.7 + a * 0.4); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(-18, -4); g.lineTo(-17, -24); g.lineTo(-6, -15); g.quadraticCurveTo(0, -17, 6, -15); g.lineTo(17, -24); g.lineTo(18, -4); g.quadraticCurveTo(16, 13, 0, 13); g.quadraticCurveTo(-16, 13, -18, -4); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-24, -2); g.lineTo(-36, -5); g.moveTo(-24, 4); g.lineTo(-36, 6); g.moveTo(24, -2); g.lineTo(36, -5); g.moveTo(24, 4); g.lineTo(36, 6); g.moveTo(-9, -4); g.lineTo(-4, -4); g.moveTo(4, -4); g.lineTo(9, -4); g.stroke(); g.restore(); g.globalAlpha = 1 }
    g.restore()
  }
  let puff = 0
  function frame(g, dt, t, { W, H }) {
    if (!geo) return false
    for (const k in T) V[k] += (T[k] - V[k]) * Math.min(1, dt * (k === 'sag' ? 6 : 8))
    const { ty, gx, gh, bx, bh } = geo, jz = st.jazz >= 0
    // соседи пришли посмотреть и расселись на заборе; на резкое слово — прячутся за него
    const s = Math.min(H * 0.18, W * 0.125), fy = geo.hor - H * 0.13
    g.save(); g.beginPath(); g.rect(0, 0, W, fy + 3); g.clip()
    for (let i = 0; i < Math.min(5, st.seats); i++) { const im = SEAT[i]; if (!ok(im)) continue; const x = W * [0.4, 0.63, 0.51, 0.3, 0.72][i], p = i === st.seats - 1 && st.seatPop >= 0 ? back(pr(st.seatPop, 0.5)) : 1; g.drawImage(im, x - s / 2, fy + 4 - s * 0.94 * p + V.duck * s * 0.9 - (jz ? Math.abs(Math.sin(t * 8 + i)) * 7 : Math.max(0, Math.sin(t * 2 + i * 2)) * 1.5), s, s) }
    g.restore()
    // Бомбора справа, гость слева
    const bi = B[st.bom], bw = bh * 2 / 3; if (ok(bi)) g.drawImage(bi, bx - bw / 2, ty - bh * 0.56 + Math.sin(t * 2.1) * 0.9 - (jz ? Math.abs(Math.sin(t * 8)) * 6 : 0), bw, bh)
    if (st.who) {
      const p = st.in >= 0 ? easeOut(pr(st.in, 0.4)) : 1, gw = gh / 1.3, im = G[st.who][st.mood], jump = st.mood === 'happy' ? -Math.abs(Math.sin(t * 7)) * 6 : 0, sh = st.mood === 'shock' ? Math.sin(t * 40) * 2 : 0, x = lerp(-gw, gx, p) + sh, y = ty - gh * 0.8 + jump + Math.sin(t * 1.9) * 0.8
      if (ok(im)) g.drawImage(im, x - gw / 2, y, gw, gh)
      const hp = st.hatT >= 0 ? pr(st.hatT, 1.5) : 0, u = gh / 130, fly = hp > 0 && hp < 1; g.save(); g.translate(x + (fly ? Math.sin(hp * 6) * 20 : 0), y + (st.who === 'cook' ? 25 : st.who === 'parrot' ? 18 : 20) * u - (fly ? Math.sin(hp * Math.PI) * H * 0.5 : 0)); g.rotate(fly ? hp * Math.PI * 4 : -0.06); guestHat(g, st.who, u * 0.95); g.restore()
      if (st.rude) { g.font = `900 ${Math.round(H * 0.09)}px Nunito, sans-serif`; g.fillStyle = CORAL; g.strokeStyle = INK; g.lineWidth = 4; const yy = y + Math.sin(t * 9) * 2; g.strokeText('!', x + gw * 0.4, yy + gh * 0.2); g.fillText('!', x + gw * 0.4, yy + gh * 0.2) }
      // тучка над гостем
      const c = st.cloud >= 0 ? pr(st.cloud, 1.7) : 1; if (c < 1) { const a = clamp01(Math.sin(c * Math.PI) * 2.4), cy = y - 2; g.globalAlpha = a; for (let i = 0; i < 6; i++) { const f = (t * 1.8 + i * 0.29) % 1; ell(g, x - gw * 0.34 + i * gw * 0.14, cy + 8 + f * gh * 0.34, 1.8, 5, '#6FB6F5', 0) } g.beginPath(); g.arc(x - 18, cy, 11, 0, 7); g.arc(x, cy - 7, 15, 0, 7); g.arc(x + 18, cy, 11, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x - 18, cy, 9, 0, 7); g.arc(x, cy - 7, 13, 0, 7); g.arc(x + 18, cy, 9, 0, 7); g.rect(x - 20, cy - 4, 40, 12); g.fillStyle = '#7F8EA3'; g.fill(); g.globalAlpha = 1 }
    }
    tableBack(g); kettle(g, t)
    // добавка: падает горкой и прогибает стол
    if (st.drop && ok(st.drop)) { const d = Math.min(H * 0.2, W * 0.14), up = st.up >= 0 ? easeOut(pr(st.up, 0.5)) : 0; for (let i = 0; i < 11; i++) { const q = st.dropT >= 0 ? (o.reduced ? 1 : clamp01((t - st.dropT - i * 0.07) / 0.45)) : 0; if (q <= 0) continue; const x = W * (0.09 + (i * 0.37 % 1) * 0.82), row = i % 3, ey = ty + H * 0.05 - row * d * 0.34 + sagAt(x); g.save(); g.translate(x, lerp(-d, ey, bounce(q)) - up * H * 1.2); g.rotate(((i * 0.7) % 1 - 0.5) * 0.7 + up * 3); g.drawImage(st.drop, -d / 2, -d * 0.7, d, d); g.restore() } }
    // невпопад: чайник икает вопросительными знаками
    const hq = st.huh >= 0 ? pr(st.huh, 1.7) : 1
    if (hq < 1) for (let i = 0; i < 3; i++) { const q = clamp01(hq * 1.9 - i * 0.3); if (q <= 0 || q >= 1) continue; const s2 = back(clamp01(q * 4)); g.save(); g.globalAlpha = q > 0.75 ? (1 - q) * 4 : 1; g.translate(geo.kx - 54 * geo.k + Math.sin(q * 7 + i) * 12 - i * 9, ty - 40 * geo.k - q * H * 0.32); g.scale(s2, s2); g.rotate(Math.sin(t * 7 + i) * 0.25); g.font = `900 ${Math.round(H * (0.11 + i * 0.02))}px Nunito, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText('?', 0, 0); g.fillStyle = i % 2 ? '#8FC8FF' : SUN; g.fillText('?', 0, 0); g.restore() }
    // пар из носика
    puff += dt; const rate = lerp(0.5, 0.06, clamp01(V.steam + V.heat)); if (puff > rate && V.cold < 0.5) { puff = 0; P.add(geo.kx - 52 * geo.k, ty + H * 0.045 - 68 * geo.k + sagAt(geo.kx), 1, { c: ['#FFFFFF'], kind: 'puff', a: -2, v: 40 + V.steam * 60 + V.heat * 80, spread: 0.6, r: 5 + V.steam * 4, life: 1.1, g: -40 }) }
    P.draw(g, dt)
    return true
  }
  sc = createScene(host, { layout, paint, frame, reduced: o.reduced, className: 'ma-canvas' })
  const calm = () => { st.mood = 'calm'; st.bom = 'happy'; set({ heat: 0, sag: 0, duck: 0, cold: 0, steam: 0.15 }) }
  return {
    guest(who, x = {}) { if (st.who !== who) { st.who = who; st.in = now() } st.rude = !!x.rude; st.purr = -1; st.jazz = -1; calm() },
    tick() { st.wob = now(); touch() },
    async boil() {
      st.lid = now(); st.hatT = now(); st.mood = 'shock'; st.bom = 'think'; set({ heat: 1, duck: 1, steam: 1 }); tone(300, 0.9, 'sawtooth', 0.05, 1500); tone(1900, 0.7, 'sine', 0.04, 2300)
      P.add(geo.kx, geo.ty - 60 * geo.k, 24, { c: ['#FFFFFF', '#FFE3DC'], kind: 'puff', v: 190, spread: 2.6, r: 8, g: -20, life: 1 }); await wait(1450); tone(160, 0.1, 'square', 0.06); calm(); await wait(350)
    },
    async flood(s) { st.drop = img(s, 128, 128, touch); st.dropT = now(); st.up = -1; st.mood = 'happy'; st.bom = 'think'; set({ sag: 1 }); for (let i = 0; i < 9; i++) { tone(170 - i * 6, 0.07, 'square', 0.035); await wait(85) } tone(120, 0.5, 'sawtooth', 0.04, 60); await wait(900); st.up = now(); set({ sag: -0.35 }); tone(200, 0.3, 'sine', 0.06, 800); await wait(500); st.drop = null; calm(); await wait(250) },
    async chill() { st.cloud = now(); st.mood = 'sad'; st.bom = 'think'; set({ cold: 1, steam: 0 }); tone(480, 0.35, 'triangle', 0.05, 380); await wait(300); tone(360, 0.5, 'triangle', 0.05, 260); await wait(1350); calm(); await wait(250) },
    async huh() { st.huh = now(); st.mood = 'shock'; st.bom = 'think'; for (let i = 0; i < 3; i++) { st.wob = now(); touch(); tone(520 + i * 60, 0.09, 'sine', 0.06, 880); await wait(430) } await wait(350); calm(); await wait(150) },
    async purr(seat) {
      st.purr = now(); st.mood = 'happy'; st.bom = 'cheer'; set({ steam: 0.1 }); for (let i = 0; i < 6; i++) { tone(i % 2 ? 92 : 78, 0.13, 'sawtooth', 0.03); await wait(110) }
      P.add(geo.kx, geo.ty - 90 * geo.k, 8, { c: [CORAL], kind: 'heart', v: 80, r: 5, g: -20, life: 1.3 }); if (seat && st.seats < 5) { st.seats++; st.seatPop = now(); tone(700, 0.12, 'triangle', 0.05, 980) } await wait(900)
    },
    async jazz() { st.jazz = now(); st.mood = 'happy'; st.bom = 'cheer'; const tune = [523, 622, 698, 740, 698, 622, 784, 1047]; for (let i = 0; i < tune.length; i++) { tone(tune[i], 0.14, 'triangle', 0.055); tone(2600, 0.02, 'square', 0.02); P.add(geo.W * (0.2 + (i % 4) * 0.2), geo.ty, 2, { c: [NAVY, CORAL, GREEN], kind: 'note', v: 110, r: 5, g: -30, spread: 0.8, life: 1.2 }); await wait(190) } await wait(300); st.jazz = -1; calm() },
    steam(k) { T.steam = 0.15 + k * 0.85; if (o.reduced) V.steam = T.steam; touch() },
    bulb() { bulbs = Math.min(15, bulbs + 1); sc.repaint(); const [x, y] = bulbAt(bulbs - 1, geo.W, geo.H); P.add(x, y, 14, { c: [SUN, '#fff', '#FF9AA8'], v: 90, spread: 7, r: 3, life: 0.8, g: 40 }) },
    destroy() { sc?.destroy() },
  }
}
