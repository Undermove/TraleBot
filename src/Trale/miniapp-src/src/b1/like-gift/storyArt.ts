// @ts-nocheck — кадры историй модуля «Для кого»: SVG-строки 320×220 (фон под куклой Бомборы и передний план).
// Канун Нового года у Бомборы: ёлка с мигающими огоньками, снег за окном, подарки, пар от ужина, кот лезет в коробки.
// Классы движений — с префиксом lg-, играют только на открытом кадре (.ss.on). Надписей на кадрах нет.
// Без религиозных символов: на ёлке шары, гирлянда и снежинка.
import { catBody } from '../../lessonkit/puppets'
import type { StoryFrame } from '../../lessonkit/data'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const rg = (id, a, b, ao = 1, bo = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${ao}"/><stop offset="1" stop-color="${b}" stop-opacity="${bo}"/></radialGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

/* ── люди и кот ── */
const ARMS = { down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'], wave: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -76 22 -94'], hold: ['M-12 -60 Q-20 -46 -6 -42', 'M12 -60 Q20 -46 6 -42'],
  phone: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -66 10 -80'], up: ['M-12 -60 Q-22 -76 -22 -94', 'M12 -60 Q22 -76 22 -94'], give: ['M-12 -60 Q-26 -54 -34 -50', 'M12 -60 Q20 -46 19 -34'] }
/** Нино: тёмные волосы, пальто цвета coat. */
function nino(x, y, s = 1, { arms = 'down', extra = '', coat = '#E01A3C', smile = true } = {}) {
  const A = ARMS[arms]
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${limb('M-7 -28 V-3', '#F6CBA8', 5.5)}${limb('M7 -28 V-3', '#F6CBA8', 5.5)}
    <ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54 Z" fill="#3A2412" ${L2}/>
    ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-13 -64 Q0 -69 13 -64 L22 -26 Q0 -21 -22 -26 Z" fill="${coat}" ${L}/>
    <rect x="-4" y="-70" width="8" height="8" fill="#F6CBA8"/>
    <circle cx="0" cy="-81" r="14" fill="#F6CBA8" ${L} stroke-width="2.5"/>
    <circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/>
    ${smile ? `<path d="M-5 -75 q5 6 10 0z" fill="#C0392B" ${L2} stroke-width="1.4"/>` : `<path d="M-4 -74 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/>`}
    <circle cx="-10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>
    <path d="M-14 -83 Q-13 -97 0 -96 Q13 -97 14 -83 Q7 -91 -1 -89 Q-8 -89 -14 -83 Z" fill="#3A2412"/>${extra}</g>`
}
/** Мама Бомборы: седой пучок, очки, тёплая кофта. Голова-шар в духе Бомборы — она тоже из его семьи. */
function mom(x, y, s = 1, { arms = 'down', extra = '' } = {}) {
  const A = ARMS[arms]
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${limb('M-7 -28 V-3', '#6B4A8A', 6)}${limb('M7 -28 V-3', '#6B4A8A', 6)}
    <ellipse cx="-8" cy="-2" rx="6.5" ry="3.6" fill="#7A3E22" ${L2} stroke-width="1.2"/><ellipse cx="8" cy="-2" rx="6.5" ry="3.6" fill="#7A3E22" ${L2} stroke-width="1.2"/>
    ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-15 -64 Q0 -70 15 -64 L24 -24 Q0 -18 -24 -24 Z" fill="#B07AD0" ${L}/>
    <path d="M-10 -60 L-12 -30 M10 -60 L12 -30" stroke="#fff" stroke-width="2" stroke-dasharray="3 4" opacity=".8"/>
    <circle cx="0" cy="-82" r="15" fill="#F6CBA8" ${L} stroke-width="2.5"/>
    <path d="M-15 -86 Q-14 -100 0 -99 Q14 -100 15 -86 Q8 -93 0 -91 Q-8 -93 -15 -86 Z" fill="#D8D8E0" ${L2} stroke-width="1.4"/>
    <circle cx="0" cy="-103" r="7" fill="#D8D8E0" ${L2} stroke-width="1.4"/>
    <g fill="none" ${L2} stroke-width="1.6"><circle cx="-6" cy="-82" r="4.4"/><circle cx="6" cy="-82" r="4.4"/><path d="M-1.6 -82 h3.2"/></g>
    <circle cx="-6" cy="-82" r="1.4" fill="${INK}"/><circle cx="6" cy="-82" r="1.4" fill="${INK}"/>
    <path d="M-5 -74 q5 5 10 0" fill="none" ${L2} stroke-width="1.6"/><circle cx="-11" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="11" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>${extra}</g>`
}
const catSvg = (mood) => catBody(mood).replace('<svg class="ct" viewBox="0 0 160 200" aria-hidden="true">', '<svg x="-40" y="-100" width="80" height="100" viewBox="0 0 160 200" overflow="visible">')
const cat = (x, y, s = 1, cls = '', mood = 'happy') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${catSvg(mood)}</g></g>`

/* ── комната и праздник ── */
const wall = (id, a, b) => `<defs>${lg(id, a, b)}</defs><rect width="320" height="220" fill="url(#${id})"/>
  <g fill="${INK}" opacity=".06">${Array.from({ length: 40 }, (_, i) => `<path d="M${(i % 10) * 34 + 10} ${Math.floor(i / 10) * 40 + 16} l4 4 -4 4 -4 -4z"/>`).join('')}</g>`
const floor = (y, c = '#C9925A', c2 = '#B07A44') => `<rect y="${y}" width="320" height="${220 - y}" fill="${c}"/><path d="M0 ${y}h320" ${L}/><g stroke="${c2}" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 46 + 10} ${y + 4}l-8 ${220 - y}"/>`).join('')}</g>`
const snow = (n, w, h, cls = 'lg-snow') => `<g class="${cls}" fill="#fff">${Array.from({ length: n }, (_, i) => {
  const x = (i * 47) % w, y = (i * 29) % h, r = 1.4 + (i % 3) * 0.7
  return `<g style="animation-delay:-${((i % 9) * 0.5).toFixed(1)}s"><circle cx="${x}" cy="${y - h}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r}"/></g>` }).join('')}</g>`
const windowBox = (x, y, w, h, id, night = true) => `<g transform="translate(${x} ${y})"><clipPath id="${id}-c"><rect width="${w}" height="${h}"/></clipPath>
  <rect width="${w}" height="${h}" fill="${night ? '#24306A' : '#BFE3FF'}" ${L}/><g clip-path="url(#${id}-c)">${night ? `<circle cx="${w * 0.75}" cy="${h * 0.25}" r="8" fill="#FFF3C2"/>` : ''}
  <path d="M0 ${h - 12} q${w / 4} -8 ${w / 2} 0 t${w / 2} 0 v20 h-${w}z" fill="#fff"/>${snow(Math.round(w / 8), w, h)}</g>
  <path d="M${w / 2} 0v${h}M0 ${h / 2}h${w}" ${L2}/><rect x="-4" y="${h}" width="${w + 8}" height="6" fill="#E9D3A8" ${L2}/></g>`
const LIGHTS = ['#FF5A5A', '#FFD23F', '#5AD06A', '#5AA7F0', '#FF8AD0']
/** Ёлка: ярусы, гирлянда мигает (lg-blink), шары, снежинка на макушке крутится. */
function tree(x, y, h = 150) {
  const w = h * 0.62
  const tier = (y0, y1, ww) => `<path d="M${x} ${y0} Q${x - ww * 0.2} ${(y0 + y1) / 2} ${x - ww / 2} ${y1} ${Array.from({ length: 5 }, (_, k) => `Q${x - ww / 2 + (ww / 5) * (k + 0.5)} ${y1 + 6} ${x - ww / 2 + (ww / 5) * (k + 1)} ${y1}`).join(' ')} Q${x + ww * 0.2} ${(y0 + y1) / 2} ${x} ${y0}Z" fill="url(#lg-tr)" ${L}/>`
  const top = y - h
  const lights = [[0.34, 0.28], [0.58, 0.5], [0.86, 0.8]].map(([fy, fw], r) => {
    const yy = top + h * fy, ww = w * fw
    return `<path d="M${x - ww / 2} ${yy - 4} Q${x} ${yy + 10} ${x + ww / 2} ${yy - 4}" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"/>` +
      Array.from({ length: 6 }, (_, k) => { const u = k / 5, lx = x - ww / 2 + ww * u, ly = yy - 4 + 14 * u * (1 - u) * 2
        return `<circle class="lg-blink" style="animation-delay:${((r * 6 + k) * 0.23 % 1.4).toFixed(2)}s" cx="${lx}" cy="${ly}" r="3.2" fill="${LIGHTS[(r * 6 + k) % 5]}"/>` }).join('')
  }).join('')
  const balls = [[0.46, -0.16, '#E01A3C'], [0.7, 0.2, '#F5B820'], [0.76, -0.28, '#5AA7F0'], [0.97, 0.06, '#B48AE0']].map(([fy, fx, c]) =>
    `<circle cx="${x + w * fx}" cy="${top + h * fy}" r="5" fill="${c}" ${L2} stroke-width="1.4"/><circle cx="${x + w * fx - 1.6}" cy="${top + h * fy - 1.6}" r="1.4" fill="#fff" opacity=".8"/>`).join('')
  return `<defs>${lg('lg-tr', '#5DBB63', '#1D5E27', 1, 0)}</defs><rect x="${x - 6}" y="${y - 14}" width="12" height="14" fill="#8C5A31" ${L2}/>
    <path d="M${x - 20} ${y - 4} h40 l-5 18 h-30z" fill="#C0392B" ${L2}/>
    ${tier(top + h * 0.4, y - 8, w)}${tier(top + h * 0.18, top + h * 0.68, w * 0.76)}${tier(top, top + h * 0.4, w * 0.5)}${lights}${balls}
    <g transform="translate(${x} ${top})"><g class="lg-spin">${[0, 60, 120].map((a) => `<path transform="rotate(${a})" d="M-9 0 H9" stroke="#FFD23F" stroke-width="3.4" stroke-linecap="round"/>`).join('')}<circle r="3" fill="#FFF6C8"/></g></g>`
}
/** Подарок: коробка с лентой и бантом. */
const gift = (x, y, w, h, a, rib, cls = '') => `<g transform="translate(${x} ${y})"><g class="${cls}"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${a}" ${L2}/>
  <rect x="-3" y="${-h}" width="6" height="${h}" fill="${rib}"/><rect x="${-w / 2}" y="${-h * 0.58}" width="${w}" height="5" fill="${rib}"/>
  <path d="M0 ${-h} q-10 -12 -14 -4 q0 4 14 4 q10 -12 14 -4 q0 4 -14 4" fill="${rib}" ${L2} stroke-width="1.4"/><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="none" ${L2}/></g></g>`
const pile = (x, y) => gift(x - 22, y, 30, 24, '#E01A3C', '#FFE08A') + gift(x + 12, y, 36, 30, '#1B5FB0', '#FFD23F') + gift(x - 6, y - 24, 24, 18, '#3E8E41', '#FFF6E0') + gift(x + 40, y, 22, 16, '#B48AE0', '#FFD23F')
const table = (x, y, w = 110, top = '#C98B4A') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-8" width="${w}" height="10" rx="3" fill="${top}" ${L}/><path d="M${-w / 2 + 8} 2 v30 M${w / 2 - 8} 2 v30" ${L}/></g>`
const cloth = (x, y, w = 130) => `<g transform="translate(${x} ${y})"><path d="M${-w / 2} -8 H${w / 2} L${w / 2 + 6} 26 H${-w / 2 - 6}Z" fill="#FFFDF6" ${L}/><path d="M${-w / 2 - 4} 16 H${w / 2 + 4}" stroke="#E01A3C" stroke-width="5"/></g>`
const steam = (x, y) => `<g transform="translate(${x} ${y})"><g class="lg-steam" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".9"><path d="M-5 0 q-5 -8 0 -16 q5 -8 0 -16"/><path d="M5 2 q-5 -8 0 -16 q5 -8 0 -16"/></g></g>`
const flowers = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 L-14 -30 M0 0 V-34 M6 0 L14 -30" ${L2}/><path d="M-12 0 L-16 -18 H16 L12 0Z" fill="#FFF6E6" ${L2}/>
  ${[[-14, -32, '#E0406A'], [0, -38, '#FFD23F'], [14, -32, '#7A48C8'], [-6, -26, '#FF8AD0'], [8, -26, '#E01A3C']].map(([a, b, c]) => `<g transform="translate(${a} ${b})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cy="-3.6" rx="2.8" ry="3.8" transform="rotate(${r})" fill="${c}" ${L2} stroke-width=".8"/>`).join('')}<circle r="2" fill="#FFF3A0"/></g>`).join('')}</g>`
const cake = (x, y, s = 1, candles = true) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="2" rx="30" ry="5" fill="#F3F6F8" ${L2}/><path d="M-24 -26 V0 Q0 8 24 0 V-26Z" fill="#F7D3A8" ${L2}/>
  <ellipse cy="-26" rx="24" ry="7" fill="#FFF0F4" ${L2}/><path d="M-24 -14 Q0 -6 24 -14" stroke="#C0502A" stroke-width="3"/>
  ${[-12, 0, 12].map((cx) => `<circle cx="${cx}" cy="-27" r="2.6" fill="#E01A3C"/>`).join('')}
  ${candles ? [-12, 0, 12].map((cx, i) => `<rect x="${cx - 1.8}" y="-42" width="3.6" height="13" fill="${['#5AA7F0', '#F5B820', '#7CCB6A'][i]}" ${L2} stroke-width="1"/><path class="lg-flame" style="animation-delay:${i * .15}s" d="M${cx} -44 q-3 -4 0 -9 q3 5 0 9z" fill="#FFB020"/>`).join('') : ''}</g>`
const book = (x, y, s = 1, col = '#1B5FB0') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-16" y="-22" width="32" height="22" rx="2" fill="${col}" ${L2}/><rect x="-13" y="-4" width="28" height="4" fill="#FFFDF6"/><path d="M-10 -15 h18" stroke="#FFD23F" stroke-width="3"/></g>`
const scarf = (x, y, s = 1, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M-30 -10 Q0 -22 30 -10 L28 0 Q0 -10 -28 0Z" fill="#E01A3C" ${L2}/><path d="M10 -6 L18 30 L8 32 L2 -4Z" fill="#E01A3C" ${L2}/>
  <path d="M4 6 L14 4 M6 16 L16 14 M8 26 L17 24" stroke="#fff" stroke-width="3"/><path d="M-22 -12 L-20 -4 M-10 -15 L-9 -6 M2 -16 L1 -7 M14 -15 L13 -6" stroke="#5AA7F0" stroke-width="3.4"/></g></g>`
const letter = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-20" y="-14" width="40" height="28" rx="2" fill="#FFFDF6" ${L2}/><path d="M-20 -12 L0 4 L20 -12" fill="#F3E7CC" ${L2}/><circle cy="4" r="4" fill="#E01A3C" ${L2} stroke-width="1"/></g>`
const phone = (x, y, s = 1, ring = true, msg = false) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${ring ? 'lg-ring' : ''}"><rect x="-10" y="-18" width="20" height="34" rx="4" fill="#2E3A4A" ${L2}/><rect x="-7" y="-14" width="14" height="22" rx="1.5" fill="${msg ? '#E8F6FF' : '#9FE3B0'}"/>
  ${msg ? `<path d="M-5 -10 h10 q2 0 2 2 v4 q0 2 -2 2 h-6 l-3 3 v-3 q-1 0 -1 -2 v-4 q0 -2 2 -2z" fill="#3E8E41"/>` : '<circle cx="0" cy="-4" r="4" fill="#3E8E41"/>'}</g>
  ${ring ? `<g class="lg-waves" fill="none" stroke="#E01A3C" stroke-width="2.5" stroke-linecap="round"><path d="M-16 -14 q-6 8 0 16"/><path d="M16 -14 q6 8 0 16"/></g>` : ''}</g>`
const confetti = (n = 14) => `<g class="lg-conf">${Array.from({ length: n }, (_, i) => `<rect style="animation-delay:-${(i * 0.27 % 2.4).toFixed(2)}s" x="${(i * 61) % 310 + 5}" y="${(i * 23) % 60}" width="6" height="4" rx="1" fill="${LIGHTS[i % 5]}"/>`).join('')}</g>`
const sparkle = (x, y, d = 0) => `<g transform="translate(${x} ${y})"><path class="lg-glint" style="animation-delay:${d}s" d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2Z" fill="#FFF3A0" ${L2} stroke-width="1.1"/></g>`
const think = (x, y, inner) => `<g transform="translate(${x} ${y})" class="lg-bubble"><circle cx="-30" cy="34" r="4" fill="#fff" ${L2}/><circle cx="-20" cy="24" r="6" fill="#fff" ${L2}/><ellipse rx="40" ry="28" fill="#fff" ${L2}/>${inner}</g>`
const room = (id) => `${wall(id + 'w', '#FBE3C4', '#F1CB98')}${windowBox(22, 20, 84, 70, id)}${floor(170)}`
const stall = (x, y, col, goods) => `<g transform="translate(${x} ${y})"><path d="M0 0 h96 l-6 22 h-84z" fill="${col}" ${L}/><path d="M16 22 l-6 -22 M40 22 l-3 -22 M64 22 l3 -22 M88 22 l6 -22" stroke="#fff" stroke-width="6"/><path d="M0 0 h96 l-6 22 h-84z" fill="none" ${L}/>
  <path d="M8 22 v72 M88 22 v72" ${L}/><rect x="0" y="70" width="96" height="24" fill="#C98B4A" ${L}/>${goods}</g>`
const lamps = (y) => `<path d="M0 ${y} Q80 ${y + 18} 160 ${y} T320 ${y}" fill="none" stroke="${INK}" stroke-width="1.4"/>${Array.from({ length: 11 }, (_, i) => { const x = i * 32 + 4; const yy = y + 9 * Math.sin((x / 160) * Math.PI) ** 2
  return `<circle class="lg-blink" style="animation-delay:${(i * .19).toFixed(2)}s" cx="${x}" cy="${yy + 4}" r="3.4" fill="${LIGHTS[i % 5]}"/>` }).join('')}`

/* ═════════ История 1 «Список подарков» (урок 2, ступень 1) ═════════ */
const LIST = [
  { scene: 'Вечер у ёлки: на столе гора подарков, кот обнюхивает коробку',
    pup: { mood: 'happy', pose: 'rest', left: 16, bottom: 10, h: 72 },
    art: S(`${room('lg-l1')}${tree(254, 186, 150)}${pile(250, 196)}`),
    fg: S(`<g transform="translate(150 200)">${table(0, 0, 110)}${gift(-26, -8, 30, 24, '#E0577E', '#FFFFFF')}${gift(16, -8, 34, 28, '#F5B820', '#E01A3C', 'lg-wiggle')}</g>${cat(120, 214, .5, 'lg-sniff')}`) },
  { scene: 'Бомбора показывает букет: это маме, на бирке её портрет',
    pup: { mood: 'cheer', pose: 'point', left: 14, bottom: 10, h: 72 },
    art: S(`${room('lg-l2')}${tree(270, 186, 130)}${think(210, 56, mom(0, 24, .42))}`),
    fg: S(`<g transform="translate(150 200)">${table(0, 0, 90)}${flowers(0, -8, 1.3)}</g>${sparkle(126, 120)}${sparkle(178, 112, .5)}`) },
  { scene: 'На столе торт со свечами — для Нино, свечи колышутся',
    pup: { mood: 'happy', pose: 'rest', left: 14, bottom: 10, h: 72 },
    art: S(`${room('lg-l3')}${tree(270, 186, 130)}${think(206, 54, nino(0, 26, .42, { coat: '#1B5FB0' }))}`),
    fg: S(`<g transform="translate(150 200)">${table(0, 0, 90)}${cake(0, -8, 1.1)}</g>`) },
  { scene: 'Кот просит подарок себе, Бомбора протягивает маленькую коробку',
    pup: { mood: 'cheer', pose: 'wave', left: 12, bottom: 10, h: 72 },
    art: S(`${room('lg-l4')}${tree(270, 186, 130)}${confetti()}`),
    fg: S(`${gift(160, 168, 26, 20, '#6ADBD0', '#FF8A5A', 'lg-hop')}${cat(200, 214, .6, 'lg-beg')}`) },
]

/* ═════════ История 2 «Утро» (урок 5, ступень 2) ═════════ */
const MORNING = [
  { scene: 'Утро на кухне: Бомбора жарит себе яичницу, кот смотрит со стула',
    pup: { mood: 'happy', pose: 'rest', left: 58, bottom: 10, h: 72 },
    art: S(`${wall('lg-m1w', '#FFF1D6', '#F6DDB0')}${windowBox(26, 20, 84, 70, 'lg-m1', false)}${floor(172)}
      <g transform="translate(262 196)"><rect x="-40" y="-56" width="80" height="56" fill="#F3F0E8" ${L}/><rect x="-32" y="-40" width="64" height="30" rx="3" fill="#3A3F4A" ${L2}/>
      <g transform="translate(-4 -60)"><ellipse rx="22" ry="7" fill="#3A4452" ${L2}/><path d="M18 -2 L40 -8" ${L}/><ellipse cx="-4" cy="-2" rx="9" ry="4" fill="#fff"/><circle cx="-4" cy="-3" r="3.2" fill="#FFB020"/>${steam(0, -8)}</g></g>`),
    fg: S(`${cat(60, 214, .55)}`) },
  { scene: 'Бомбора за столом пишет маме письмо, перо бегает по бумаге',
    pup: { mood: 'think', pose: 'point', left: 14, bottom: 10, h: 70 },
    art: S(`${wall('lg-m2w', '#FFF1D6', '#F6DDB0')}${windowBox(206, 20, 90, 70, 'lg-m2', false)}${floor(172)}${think(150, 56, mom(0, 24, .42))}`),
    fg: S(`<g transform="translate(170 202)">${table(0, 0, 130)}<g transform="translate(0 -10)">${letter(0, -4, .9)}<g class="lg-write"><path d="M16 -8 l14 -22" stroke="#1B5FB0" stroke-width="4" stroke-linecap="round"/></g></g></g>`) },
  { scene: 'Бомбора мастерит маме подарок: вырезает бумажную снежинку',
    pup: { mood: 'happy', pose: 'point', left: 14, bottom: 10, h: 70 },
    art: S(`${wall('lg-m3w', '#FFF1D6', '#F6DDB0')}${windowBox(206, 20, 90, 70, 'lg-m3', false)}${floor(172)}`),
    fg: S(`<g transform="translate(170 202)">${table(0, 0, 130)}
      <g transform="translate(0 -36)"><g class="lg-spin">${[0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M-22 0 H22" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-22 0 H22" stroke="#9FC8F0" stroke-width="2"/><path d="M12 0 l6 -6 M12 0 l6 6 M-12 0 l-6 -6 M-12 0 l-6 6" stroke="#9FC8F0" stroke-width="2"/></g>`).join('')}</g></g>
      <g transform="translate(-44 -12) rotate(-20)"><circle cx="-5" cy="6" r="4" fill="none" stroke="#E01A3C" stroke-width="2.4"/><circle cx="5" cy="6" r="4" fill="none" stroke="#E01A3C" stroke-width="2.4"/><path d="M-3 3 L4 -14 M3 3 L-4 -14" stroke="#9AA6B2" stroke-width="3" stroke-linecap="round"/></g>
      ${gift(48, -8, 28, 20, '#FFB3C8', '#FFFFFF')}</g>${sparkle(150, 120)}${sparkle(200, 110, .6)}`) },
  { scene: 'Кот тянет лапу к подарку, Бомбора смеётся: это маме',
    pup: { mood: 'cheer', pose: 'wave', left: 12, bottom: 10, h: 70 },
    art: S(`${wall('lg-m4w', '#FFF1D6', '#F6DDB0')}${windowBox(206, 20, 90, 70, 'lg-m4', false)}${floor(172)}${think(150, 56, mom(0, 24, .42))}`),
    fg: S(`<g transform="translate(170 202)">${table(0, 0, 130)}${gift(10, -8, 32, 24, '#FFB3C8', '#FFFFFF', 'lg-wiggle')}</g>${cat(236, 214, .6, 'lg-beg')}`) },
]

/* ═════════ История 3 «Подарки под ёлкой» (урок 7 — ступень 3, урок 15 — ступень 5) ═════════ */
const TREE = [
  { scene: 'Нино пришла с подарком и протягивает его Бомборе у ёлки',
    pup: { mood: 'cheer', pose: 'rest', left: 14, bottom: 10, h: 72 },
    art: S(`${room('lg-t1')}${tree(160, 180, 150)}${lamps(14)}`),
    fg: S(`${nino(248, 214, .92, { arms: 'give', coat: '#1B5FB0', extra: gift(-40, -46, 22, 18, '#E01A3C', '#FFD23F', 'lg-hop') })}`) },
  { scene: 'Бомбора развернул подарок: красный шарф, он машет им',
    pup: { mood: 'cheer', pose: 'jump', left: 14, bottom: 10, h: 74 },
    art: S(`${room('lg-t2')}${tree(240, 180, 140)}${lamps(14)}${confetti()}`),
    fg: S(`${scarf(140, 140, 1.4, 'lg-flutter')}${nino(270, 214, .86, { arms: 'up', coat: '#1B5FB0' })}`) },
  { scene: 'Нино показывает книгу — её купил ей папа',
    pup: { mood: 'happy', pose: 'rest', left: 10, bottom: 10, h: 68 },
    art: S(`${room('lg-t3')}${tree(270, 180, 130)}${lamps(14)}${think(140, 50, `<g transform="translate(0 6)"><circle r="16" fill="#F6CBA8" ${L2}/><path d="M-14 -4 q14 -16 28 0" fill="#6B4A2A"/><circle cx="-5" cy="0" r="1.6" fill="${INK}"/><circle cx="5" cy="0" r="1.6" fill="${INK}"/><path d="M-6 6 q6 4 12 0" fill="none" ${L2} stroke-width="1.4"/><path d="M-8 9 q8 6 16 0" fill="#6B4A2A"/></g>`)}`),
    fg: S(`${nino(200, 214, .92, { arms: 'hold', coat: '#1B5FB0', extra: `<g transform="translate(0 -40)">${book(0, 0, .9, '#3E8E41')}</g>` })}`) },
  { scene: 'Бомбора дарит Нино коробку с бантом, вокруг летит конфетти',
    pup: { mood: 'cheer', pose: 'point', left: 12, bottom: 10, h: 72 },
    art: S(`${room('lg-t4')}${tree(160, 180, 150)}${lamps(14)}${confetti(18)}`),
    fg: S(`${gift(170, 190, 34, 28, '#B48AE0', '#FFD23F', 'lg-hop')}${nino(256, 214, .92, { arms: 'up', coat: '#1B5FB0' })}${sparkle(150, 140)}${sparkle(210, 130, .4)}`) },
]

/* ═════════ История 4 «Рынок подарков» (урок 9, ступень 4) ═════════ */
const MARKET = [
  { scene: 'Новогодний базар: у книжного прилавка Бомбора выбирает книгу для Нино',
    pup: { mood: 'happy', pose: 'point', left: 10, bottom: 8, h: 70 },
    art: S(`<defs>${lg('lg-k1', '#1E2A66', '#4A5BA8')}</defs><rect width="320" height="220" fill="url(#lg-k1)"/>${snow(18, 320, 220)}${lamps(10)}
      ${stall(170, 60, '#1B5FB0', [book(22, 70, .9, '#E01A3C'), book(48, 70, .9, '#3E8E41'), book(74, 70, .9, '#F5B820')].join(''))}
      <rect y="170" width="320" height="50" fill="#F3F6FA"/><path d="M0 170h320" ${L}/>`) },
  { scene: 'Цветочный прилавок: Бомбора покупает маме букет',
    pup: { mood: 'happy', pose: 'rest', left: 10, bottom: 8, h: 70 },
    art: S(`<defs>${lg('lg-k2', '#1E2A66', '#4A5BA8')}</defs><rect width="320" height="220" fill="url(#lg-k2)"/>${snow(18, 320, 220)}${lamps(10)}
      ${stall(170, 60, '#E0406A', [flowers(24, 70, .9), flowers(50, 70, 1), flowers(76, 70, .9)].join(''))}
      <rect y="170" width="320" height="50" fill="#F3F6FA"/><path d="M0 170h320" ${L}/>${think(110, 46, mom(0, 24, .4))}`) },
  { scene: 'Кондитерская: Бомбора несёт торт, кот выглядывает из сумки',
    pup: { mood: 'cheer', pose: 'rest', left: 10, bottom: 8, h: 70 },
    art: S(`<defs>${lg('lg-k3', '#1E2A66', '#4A5BA8')}</defs><rect width="320" height="220" fill="url(#lg-k3)"/>${snow(18, 320, 220)}${lamps(10)}
      ${stall(170, 60, '#F5B820', [cake(30, 70, .6, false), cake(70, 70, .6, false)].join(''))}
      <rect y="170" width="320" height="50" fill="#F3F6FA"/><path d="M0 170h320" ${L}/>`),
    fg: S(`<g transform="translate(140 206)"><path d="M-20 -30 h40 l-4 30 h-32z" fill="#FFB36A" ${L2}/></g>${cat(140, 186, .42, 'lg-peek')}`) },
  { scene: 'Дома кот смотрит на покупки: а мне?',
    pup: { mood: 'think', pose: 'rest', left: 12, bottom: 10, h: 70 },
    art: S(`${room('lg-k4')}${tree(272, 180, 120)}`),
    fg: S(`<g transform="translate(160 200)">${table(0, 0, 120)}${book(-34, -8, .8, '#E01A3C')}${flowers(0, -8, .9)}${cake(36, -8, .6, false)}</g>${cat(258, 214, .6, 'lg-beg', 'sleep')}`) },
  { scene: 'Бомбора достаёт коробку для кота, кот прыгает от радости',
    pup: { mood: 'cheer', pose: 'wave', left: 12, bottom: 10, h: 70 },
    art: S(`${room('lg-k5')}${tree(272, 180, 120)}${confetti()}`),
    fg: S(`${gift(170, 178, 28, 22, '#6ADBD0', '#FF8A5A', 'lg-hop')}${cat(214, 214, .62, 'lg-jump')}`) },
]

/* ═════════ История 5 «Кто кому звонил» (урок 12, ступень 5) ═════════ */
const CALLS = [
  { scene: 'Бомбора звонит маме: у мамы в окошке-мысли телефон у уха',
    pup: { mood: 'happy', pose: 'point', extra: 'phone', left: 12, bottom: 10, h: 72 },
    art: S(`${room('lg-c1')}${think(220, 60, mom(0, 26, .42, { arms: 'phone' }))}`),
    fg: S(`${phone(150, 150, 1)}`) },
  { scene: 'Потом звонит телефон: это Нино зовёт Бомбору на обед',
    pup: { mood: 'cheer', pose: 'point', extra: 'phone', left: 12, bottom: 10, h: 72 },
    art: S(`${room('lg-c2')}${think(220, 60, nino(0, 26, .42, { arms: 'phone', coat: '#1B5FB0' }))}`),
    fg: S(`<g transform="translate(150 200)">${table(0, 0, 70)}</g>${phone(150, 176, 1)}`) },
  { scene: 'На телефоне новое сообщение от Нино, экран светится',
    pup: { mood: 'happy', pose: 'rest', left: 12, bottom: 10, h: 72 },
    art: S(`${room('lg-c3')}${tree(272, 180, 120)}`),
    fg: S(`<g transform="translate(160 200)">${table(0, 0, 70)}</g>${phone(160, 174, 1.4, false, true)}${sparkle(184, 130)}${sparkle(136, 140, .5)}`) },
  { scene: 'Вечером Бомбора готовит маме ужин, а рядом торт для Нино',
    pup: { mood: 'happy', pose: 'rest', left: 52, bottom: 10, h: 72 },
    art: S(`${wall('lg-c4w', '#FBE3C4', '#F1CB98')}${windowBox(22, 20, 84, 70, 'lg-c4')}${floor(172)}`),
    fg: S(`<g transform="translate(262 198)"><rect x="-40" y="-56" width="80" height="56" fill="#F3F0E8" ${L}/><g transform="translate(0 -58)"><path d="M-22 0 v-20 h44 v20z" fill="#9AA6B2" ${L2}/><rect x="-26" y="-24" width="52" height="6" rx="3" fill="#7F8B97" ${L2}/>${steam(0, -28)}</g></g>
      <g transform="translate(70 202)">${table(0, 0, 90)}${cake(0, -8, .8)}</g>`) },
  { scene: 'Праздничный стол накрыт, кот сидит у своей миски и ждёт подарок',
    pup: { mood: 'cheer', pose: 'wave', left: 10, bottom: 10, h: 72 },
    art: S(`${room('lg-c5')}${tree(272, 180, 120)}${lamps(12)}`),
    fg: S(`<g transform="translate(170 200)">${cloth(0, -8, 140)}</g>${gift(150, 186, 22, 18, '#FFB36A', '#5AA7F0', 'lg-hop')}${cat(214, 214, .58, 'lg-beg')}`) },
]

/** Стена в «Гостях» (guestsLevel): окно со снегом и ёлка с подарками, фон прозрачный — пол и стену рисует CSS. */
export const ROOM_DECO = `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${windowBox(120, 30, 84, 70, 'lg-rd')}${tree(262, 196, 170)}${pile(258, 200)}</svg>`

export const FRAMES: Record<'list' | 'morning' | 'tree' | 'market' | 'calls', StoryFrame[]> = { list: LIST, morning: MORNING, tree: TREE, market: MARKET, calls: CALLS }

export const STORY_CSS = `
.ss.on .lg-snow g { animation: lg-snow 5s linear infinite; }
@keyframes lg-snow { to { transform: translateY(220px) } }
.ss.on .lg-blink { animation: lg-blink 1.4s ease-in-out infinite; }
@keyframes lg-blink { 50% { opacity: .25 } }
.ss.on .lg-spin { animation: lg-spin 6s linear infinite; }
@keyframes lg-spin { to { transform: rotate(360deg) } }
.ss.on .lg-steam { animation: lg-steam 1.6s ease-in-out infinite alternate; }
@keyframes lg-steam { to { transform: translateY(-6px); opacity: .4 } }
.lg-wiggle, .lg-hop, .lg-flutter { transform-box: fill-box; transform-origin: center bottom; }
.ss.on .lg-wiggle { animation: lg-wiggle .5s ease-in-out infinite alternate; }
@keyframes lg-wiggle { from { transform: rotate(-4deg) } to { transform: rotate(4deg) } }
.ss.on .lg-hop { animation: lg-hop .9s ease-in-out infinite; }
@keyframes lg-hop { 50% { transform: translateY(-8px) } }
.ss.on .lg-sniff { animation: lg-sniff 2.4s ease-in-out infinite alternate; }
@keyframes lg-sniff { to { transform: translateX(14px) } }
.ss.on .lg-beg { animation: lg-hop 1.2s ease-in-out infinite; }
.ss.on .lg-jump { animation: lg-jump .8s cubic-bezier(.3,0,.5,1) infinite; }
@keyframes lg-jump { 50% { transform: translateY(-22px) } }
.ss.on .lg-peek { animation: lg-peek 1.8s ease-in-out infinite alternate; }
@keyframes lg-peek { from { transform: translateY(8px) } to { transform: translateY(-4px) } }
.ss.on .lg-flutter { animation: lg-flutter .7s ease-in-out infinite alternate; }
@keyframes lg-flutter { from { transform: rotate(-6deg) } to { transform: rotate(6deg) } }
.ss.on .lg-flame { animation: lg-flame .3s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center bottom; }
@keyframes lg-flame { to { transform: scale(.8, 1.15) } }
.ss.on .lg-write { animation: lg-write .5s ease-in-out infinite alternate; }
@keyframes lg-write { to { transform: translate(-12px, 2px) } }
.ss.on .lg-ring { animation: lg-ring .12s linear infinite alternate; }
@keyframes lg-ring { from { transform: rotate(-6deg) } to { transform: rotate(6deg) } }
.ss.on .lg-waves { animation: lg-blink .6s steps(2) infinite; }
.ss.on .lg-conf rect { animation: lg-conf 2.4s linear infinite; }
@keyframes lg-conf { from { transform: translateY(-40px) rotate(0) } to { transform: translateY(200px) rotate(540deg) } }
.ss.on .lg-glint { animation: lg-glint 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes lg-glint { 0%, 100% { transform: scale(.5) rotate(0); opacity: .4 } 50% { transform: scale(1.2) rotate(45deg); opacity: 1 } }
.lg-bubble { transform-box: fill-box; transform-origin: left bottom; }
.ss.on .lg-bubble { animation: lg-pop .6s cubic-bezier(.3,1.6,.5,1) both; }
@keyframes lg-pop { from { transform: scale(.2); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .ss.on [class^="lg-"], .ss.on [class*=" lg-"], .ss.on [class^="lg-"] * { animation: none !important; } }
`
