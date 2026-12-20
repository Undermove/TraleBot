// @ts-nocheck — кадры историй модуля «И тут вдруг»: SVG-строки 320×220 (фон под куклой Бомборы и передний план).
// Живые сцены: дождь льёт, снег сыплет, телевизор мерцает, телефон дрожит и звенит, пар идёт от чая, кот крадётся.
// Классы движений — с префиксом bs-, играют только на открытом кадре (.ss.on). Надписей на кадрах нет.
import { catBody } from '../../lessonkit/puppets'
import type { StoryFrame } from '../../lessonkit/data'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const rg = (id, a, b, ao = 1, bo = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${ao}"/><stop offset="1" stop-color="${b}" stop-opacity="${bo}"/></radialGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

/* ── люди и звери ── */
function nino(x, y, s = 1, { arms = 'down', extra = '', sit = false, laugh = false, coat = '#E01A3C' } = {}) {
  const A = { down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'], wave: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -76 22 -94'], hold: ['M-12 -60 Q-20 -46 -6 -42', 'M12 -60 Q20 -46 6 -42'],
    phone: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -66 10 -80'], up: ['M-12 -60 Q-22 -76 -22 -94', 'M12 -60 Q22 -76 22 -94'] }[arms]
  const dy = sit ? 14 : 0
  const mouth = laugh ? `<path d="M-5 -75 q5 7 10 0z" fill="#C0392B" ${L2} stroke-width="1.4"/>` : `<path d="M-4 -74 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/>`
  const eyes = laugh ? `<path d="M-7 -81 q2 -3 4 0M3 -81 q2 -3 4 0" fill="none" ${L2} stroke-width="1.6"/>` : `<circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/>`
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${sit ? limb('M-7 -14 V-3', '#F6CBA8', 5.5) + limb('M7 -14 V-3', '#F6CBA8', 5.5) : limb('M-7 -28 V-3', '#F6CBA8', 5.5) + limb('M7 -28 V-3', '#F6CBA8', 5.5)}
    <ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <g transform="translate(0 ${dy})">
      <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54 Z" fill="#3A2412" ${L2}/>
      ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
      <path d="M-13 -64 Q0 -69 13 -64 L22 -26 Q0 -21 -22 -26 Z" fill="${coat}" ${L}/>
      <rect x="-4" y="-70" width="8" height="8" fill="#F6CBA8"/>
      <circle cx="0" cy="-81" r="14" fill="#F6CBA8" ${L} stroke-width="2.5"/>
      ${eyes}${mouth}<circle cx="-10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>
      <path d="M-14 -83 Q-13 -97 0 -96 Q13 -97 14 -83 Q7 -91 -1 -89 Q-8 -89 -14 -83 Z" fill="#3A2412"/>${extra}
    </g></g>`
}
const handPhone = `<g transform="translate(9 -86) rotate(-14)"><rect x="-4" y="-7" width="9" height="15" rx="2" fill="#2E3A4A" ${L2} stroke-width="1.4"/></g>`
const cat = (x, y, s = 1, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${catBody('happy').replace('<svg class="ct" viewBox="0 0 160 200" aria-hidden="true">', '<svg x="-40" y="-100" width="80" height="100" viewBox="0 0 160 200" overflow="visible">')}</g></g>`
const catSleep = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${catBody('sleep').replace('<svg class="ct" viewBox="0 0 160 200" aria-hidden="true">', '<svg x="-40" y="-100" width="80" height="100" viewBox="0 0 160 200" overflow="visible">')}</g>`

/* ── погода ── */
const rain = (n = 34, cls = 'bs-rain', x0 = 0, w = 320, h = 220) => `<g class="${cls}" stroke="#7FB2E6" stroke-width="2" stroke-linecap="round" opacity=".85">${Array.from({ length: n }, (_, i) => {
  const x = x0 + ((i * 53) % w), y = (i * 37) % h, d = (i % 7) * 0.11
  return `<path style="animation-delay:-${d.toFixed(2)}s" d="M${x} ${y - h} l-4 12M${x} ${y} l-4 12"/>` }).join('')}</g>`
const snow = (n = 26, cls = 'bs-snow', x0 = 0, w = 320, h = 220) => `<g class="${cls}" fill="#fff">${Array.from({ length: n }, (_, i) => {
  const x = x0 + ((i * 47) % w), y = (i * 29) % h, r = 1.6 + (i % 3) * 0.8
  return `<g style="animation-delay:-${((i % 9) * 0.5).toFixed(1)}s"><circle cx="${x}" cy="${y - h}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r}"/></g>` }).join('')}</g>`
const cloud = (x, y, s = 1, col = '#fff', cls = 'bs-drift') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 q-2 -16 16 -16 q6 -14 22 -8 q14 -6 20 8 q16 0 14 16z" fill="${col}" ${L2}/></g></g>`
const sun = (cx, cy, r = 16) => `<g transform="translate(${cx} ${cy})"><g class="bs-rays"><g stroke="#F5B820" stroke-width="4" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${(r + 5) * Math.cos(a)} ${(r + 5) * Math.sin(a)}L${(r + 11) * Math.cos(a)} ${(r + 11) * Math.sin(a)}"/>` }).join('')}</g></g><circle r="${r}" fill="#F5B820" ${L}/></g>`
const moon = (x, y) => `<path transform="translate(${x} ${y})" d="M0 -12 a12 12 0 1 0 10 18 a10 10 0 1 1 -10 -18z" fill="#FFF3C2" ${L2} stroke-width="1.5"/>`

/* ── вещи ── */
const steam = (x, y, cls = 'bs-steam') => `<g transform="translate(${x} ${y})"><g class="${cls}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".9"><path d="M-5 0 q-5 -8 0 -16 q5 -8 0 -16"/><path d="M5 2 q-5 -8 0 -16 q5 -8 0 -16"/></g></g>`
const cup = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 -18 h24 l-3 18 h-18z" fill="#FFFDF6" ${L2}/><path d="M12 -14 q8 0 6 7 q-2 5 -7 4" fill="none" ${L2}/><ellipse cx="0" cy="-17" rx="11" ry="2.6" fill="#B5652B"/>${steam(0, -22)}</g>`
const phone = (x, y, s = 1, ring = true) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${ring ? 'bs-ring' : ''}"><rect x="-10" y="-18" width="20" height="34" rx="4" fill="#2E3A4A" ${L2}/><rect x="-7" y="-14" width="14" height="22" rx="1.5" fill="${ring ? '#9FE3B0' : '#7A8BA0'}"/>${ring ? '<circle cx="0" cy="-4" r="4" fill="#3E8E41"/>' : ''}</g>
  ${ring ? `<g class="bs-waves" fill="none" stroke="#E01A3C" stroke-width="2.5" stroke-linecap="round"><path d="M-16 -14 q-6 8 0 16"/><path d="M-22 -18 q-9 12 0 24"/><path d="M16 -14 q6 8 0 16"/><path d="M22 -18 q9 12 0 24"/></g>` : ''}</g>`
const tv = (x, y, on = true) => `<g transform="translate(${x} ${y})"><rect x="-38" y="-52" width="76" height="50" rx="6" fill="#3A3F4A" ${L}/><rect class="${on ? 'bs-flick' : ''}" x="-32" y="-46" width="64" height="38" rx="3" fill="${on ? '#8FD3FF' : '#55606E'}"/>
  ${on ? `<g class="bs-flick2"><circle cx="-10" cy="-30" r="7" fill="#F5B820"/><path d="M-30 -12 q14 -14 26 -6 q14 -12 32 2" fill="#3E8E41"/></g>` : ''}<path d="M-12 -2 l-8 10 M12 -2 l8 10" ${L2}/></g>`
const lamp = (x, y, id) => `<g transform="translate(${x} ${y})"><circle r="70" fill="url(#${id})" class="bs-glow"/><path d="M0 -${y}V-14" stroke="${INK}" stroke-width="2.5"/><path d="M-18 0 L-10 -16 H10 L18 0Z" fill="#F5B820" ${L2}/><circle cx="0" cy="3" r="4" fill="#FFF6C8"/></g>`
const windowBox = (x, y, w, h, sky, inner = '', id = '') => `<g transform="translate(${x} ${y})"><clipPath id="${id}-c"><rect width="${w}" height="${h}"/></clipPath><rect width="${w}" height="${h}" fill="${sky}" ${L}/><g clip-path="url(#${id}-c)">${inner}</g><path d="M${w / 2} 0v${h}M0 ${h / 2}h${w}" ${L}/><rect x="-4" y="${h}" width="${w + 8}" height="6" fill="#E9D3A8" ${L2}/></g>`
const sofa = (x, y, col = '#1B5FB0') => `<g transform="translate(${x} ${y})"><rect x="-70" y="-50" width="140" height="34" rx="12" fill="${col}" ${L}/><rect x="-80" y="-30" width="160" height="30" rx="10" fill="${col}" ${L}/><rect x="-86" y="-40" width="20" height="40" rx="8" fill="${col}" ${L}/><rect x="66" y="-40" width="20" height="40" rx="8" fill="${col}" ${L}/></g>`
const floor = (y, c = '#E2B57E', c2 = '#CFA06A') => `<rect y="${y}" width="320" height="${220 - y}" fill="${c}"/><path d="M0 ${y}h320" ${L}/><g stroke="${c2}" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 46 + 10} ${y + 4}l-8 ${220 - y}"/>`).join('')}</g>`
const wall = (id, a, b) => `<defs>${lg(id, a, b)}</defs><rect width="320" height="220" fill="url(#${id})"/>`
const stove = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-40" y="-56" width="80" height="56" fill="#F3F0E8" ${L}/><rect x="-32" y="-40" width="64" height="30" rx="3" fill="#3A3F4A" ${L2}/><circle cx="-20" cy="-60" r="3" fill="${INK}"/><circle cx="20" cy="-60" r="3" fill="${INK}"/>
  <g transform="translate(0 -58)"><path d="M-24 0 v-22 h48 v22z" fill="#9AA6B2" ${L2}/><rect x="-28" y="-26" width="56" height="6" rx="3" fill="#7F8B97" ${L2}/><path d="M-6 -26 h12 v-5 h-12z" fill="${INK}"/>${steam(-8, -32)}${steam(10, -30, 'bs-steam bs-late')}</g></g>`
const table = (x, y, w = 110, top = '#C98B4A') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-8" width="${w}" height="10" rx="3" fill="${top}" ${L}/><path d="M${-w / 2 + 8} 2 v30 M${w / 2 - 8} 2 v30" ${L}/></g>`
const cheese = (x, y, s = 1, bite = false) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0 L16 0 L16 -12 L-16 -18Z" fill="#FFD23F" ${L2}/>${bite ? '<path d="M16 -14 q-7 2 -6 8 q-5 1 -10 -2" fill="#C98B4A" stroke="none"/>' : ''}<circle cx="-6" cy="-8" r="2.4" fill="#E8B21E"/><circle cx="6" cy="-5" r="2" fill="#E8B21E"/></g>`
const bread = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 q-4 -18 22 -18 q26 0 22 18z" fill="#D9963F" ${L2}/><path d="M-12 -12 l4 6M0 -14 l4 6M12 -12 l4 6" stroke="#9C5E1F" stroke-width="2" stroke-linecap="round"/></g>`
const apple = (x, y, s = 1, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle r="9" fill="#E01A3C" ${L2}/><path d="M0 -9 q2 -5 5 -6" fill="none" ${L2}/><path d="M2 -11 q6 -4 9 0 q-5 3 -9 0z" fill="#3E8E41"/></g></g>`
const key = (x, y, s = 1, cls = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><circle cx="-8" cy="0" r="7" fill="#F5B820" ${L2}/><circle cx="-8" cy="0" r="2.6" fill="#FFF8E6"/><path d="M-1 0 h16 v5 M10 0 v4" fill="none" stroke="#F5B820" stroke-width="4" stroke-linecap="round"/><path d="M-1 0 h16 v5 M10 0 v4" fill="none" ${L2} stroke-width="1.2"/></g></g>`
const spark = (x, y, cls = 'bs-glint') => `<g transform="translate(${x} ${y})"><path class="${cls}" d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5Z" fill="#FFF3A0" ${L2} stroke-width="1.2"/></g>`
const door = (x, y, open = false, col = '#9A6434') => `<g transform="translate(${x} ${y})"><rect x="-28" y="-120" width="56" height="120" fill="${open ? '#FFF1C8' : '#5A3A1E'}" ${L}/>${open
  ? `<g class="bs-door"><path d="M-28 -120 L-46 -112 L-46 8 L-28 0Z" fill="${col}" ${L}/></g>` : `<rect x="-24" y="-116" width="48" height="112" fill="${col}" ${L2}/><circle cx="16" cy="-58" r="3.5" fill="#F5B820" ${L2} stroke-width="1.2"/>`}</g>`
const knockMarks = (x, y) => `<g transform="translate(${x} ${y})" class="bs-knock" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"><path d="M0 0 q-6 -6 -12 -4"/><path d="M2 -10 q-6 -8 -14 -8"/><path d="M4 8 q-6 2 -12 6"/></g>`
const puff = (x, y, d = 0) => `<g transform="translate(${x} ${y})"><circle class="bs-puff" style="animation-delay:${d}s" r="6" fill="#fff" opacity=".9"/></g>`
const think = (x, y, inner) => `<g transform="translate(${x} ${y})" class="bs-bubble"><circle cx="-34" cy="38" r="4" fill="#fff" ${L2}/><circle cx="-24" cy="26" r="6" fill="#fff" ${L2}/><ellipse cx="0" cy="0" rx="44" ry="30" fill="#fff" ${L2}/>${inner}</g>`
const houses = (y, rain = false) => `<g>${[[10, 70, '#F0DCB0'], [86, 92, '#E8C8A0'], [180, 64, '#D8E0C8'], [250, 84, '#F3D0C0']].map(([x, h, c]) =>
  `<rect x="${x}" y="${y - h}" width="66" height="${h}" fill="${rain ? '#B8B4C4' : c}" ${L}/><g fill="${rain ? '#FFE9A0' : '#9FC8F0'}">${[0, 1].map((r) => [0, 1].map((k) => `<rect x="${x + 10 + k * 28}" y="${y - h + 12 + r * 26}" width="16" height="16" ${L2}/>`).join('')).join('')}</g>`).join('')}</g>`
const street = (y, wet = false) => `<rect y="${y}" width="320" height="${220 - y}" fill="${wet ? '#8E8A9C' : '#D9CBB0'}"/><path d="M0 ${y}h320" ${L}/><path d="M0 ${y + 24}h320" stroke="${wet ? '#ABA7B8' : '#C8B898'}" stroke-width="3" stroke-dasharray="20 14"/>
  ${wet ? `<g class="bs-puddle">${[[60, y + 36], [210, y + 30], [280, y + 44]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="26" ry="5" fill="#A9C6E6" ${L2} stroke-width="1.4"/>`).join('')}</g>` : ''}`
const umbrella = (x, y, col = '#E01A3C') => `<g transform="translate(${x} ${y})"><path d="M-30 0 Q0 -32 30 0 q-7.5 -6 -15 0 q-7.5 -6 -15 0 q-7.5 -6 -15 0 q-7.5 -6 -15 0z" fill="${col}" ${L2}/><path d="M0 -16 V34 q0 6 -6 6" fill="none" ${L2}/></g>`
const cafeBack = (id, rainy = false) => `<defs>${lg(id, '#FBE3C4', '#F1CB98')}${rg(id + '-g', '#FFE9A0', '#FFE9A0', .7, 0)}</defs><rect width="320" height="220" fill="url(#${id})"/>
  <g stroke="#E8BE86" stroke-width="2" opacity=".6">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 34 + 6} 0v150"/>`).join('')}</g>
  ${windowBox(18, 26, 96, 74, rainy ? '#6F7FA0' : '#BFE3FF', rainy ? rain(18, 'bs-rain', 0, 96, 74) : cloud(20, 30, 0.6), id + 'w')}
  <g transform="translate(150 22)"><rect width="70" height="44" rx="4" fill="#3A2A1E" ${L2}/><g fill="#FFF3C2"><circle cx="16" cy="16" r="5"/><rect x="28" y="12" width="30" height="4" rx="2"/><rect x="28" y="22" width="22" height="4" rx="2"/><circle cx="16" cy="32" r="4"/></g></g>
  ${lamp(260, 50, id + '-g')}`

/* ═════════ История 1 «Тихий вечер» (урок 2, ступень 1) ═════════ */
const EVENING = [
  { scene: 'Вечер на кухне: Бомбора готовит ужин, из кастрюли идёт пар, за окном темно',
    pup: { mood: 'happy', pose: 'rest', left: 52, bottom: 12, h: 74 },
    art: S(`${wall('bs-e1w', '#FBE7C2', '#F3D49E')}<defs>${rg('bs-e1g', '#FFE9A0', '#FFE9A0', .75, 0)}</defs>
      ${windowBox(30, 24, 80, 70, '#2E2A66', `${moon(60, 20)}<g fill="#FFF3C2">${[[12, 14], [24, 50], [54, 48], [68, 12]].map(([a, b], i) => `<circle class="bs-star" style="animation-delay:${i * .4}s" cx="${a}" cy="${b}" r="1.6"/>`).join('')}</g>`, 'bs-e1')}
      <g transform="translate(220 40)"><rect width="80" height="10" fill="#C98B4A" ${L2}/>${[0, 1, 2].map((i) => `<rect x="${8 + i * 24}" y="-22" width="14" height="22" rx="3" fill="${['#E01A3C', '#3E8E41', '#F5B820'][i]}" ${L2}/>`).join('')}</g>
      ${lamp(160, 30, 'bs-e1g')}${floor(176)}`),
    fg: S(`${stove(250, 200)}<g transform="translate(60 196)">${table(0, 0, 90)}${bread(-16, -8, .8)}${apple(18, -16, .9)}</g>`) },
  { scene: 'Гостиная: Бомбора на диване смотрит телевизор, экран мерцает',
    pup: { mood: 'happy', pose: 'rest', left: 30, bottom: 18, h: 70 },
    art: S(`${wall('bs-e2w', '#E8E4F4', '#D2CBE8')}
      <g opacity=".5">${Array.from({ length: 9 }, (_, i) => `<circle cx="${i * 40 + 12}" cy="${30 + (i % 2) * 40}" r="4" fill="#BCB3DC"/>`).join('')}</g>
      ${floor(170, '#B98E62', '#A47B52')}${sofa(90, 194)}
      <g transform="translate(250 180)"><rect x="-50" y="0" width="100" height="18" fill="#7A4A26" ${L}/>${tv(0, 0)}</g>
      <path class="bs-tvlight" d="M210 140 L120 210 L320 210 L290 140Z" fill="#BFE6FF" opacity=".25"/>`),
    fg: S(`${catSleep(150, 214, .55)}`) },
  { scene: 'Вдруг на столике зазвонил телефон: дрожит и звенит, Бомбора отвечает',
    pup: { mood: 'think', pose: 'point', extra: 'phone', left: 30, bottom: 18, h: 70 },
    art: S(`${wall('bs-e3w', '#E8E4F4', '#D2CBE8')}${floor(170, '#B98E62', '#A47B52')}${sofa(90, 194)}
      <g transform="translate(250 180)"><rect x="-50" y="0" width="100" height="18" fill="#7A4A26" ${L}/>${tv(0, 0, false)}</g>
      <g class="bs-zap"><path d="M160 40 l14 18 -8 2 12 20" fill="none" stroke="#E01A3C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`),
    fg: S(`<g transform="translate(176 206)">${table(0, 0, 60, '#7A4A26')}</g>${phone(176, 186, 1)}`) },
  { scene: 'Звонок в дверь: на пороге Нино с улыбкой, Бомбора машет ей',
    pup: { mood: 'cheer', pose: 'wave', left: 22, bottom: 10, h: 74 },
    art: S(`${wall('bs-e4w', '#FBE7C2', '#F3D49E')}${floor(180)}
      ${door(220, 182, true)}<g class="bs-in">${nino(222, 214, 0.92, { arms: 'wave' })}</g>
      <g class="bs-hearts" fill="#E01A3C">${[[180, 60], [262, 40]].map(([a, b], i) => `<circle style="animation-delay:${i * .6}s" cx="${a}" cy="${b}" r="5"/>`).join('')}</g>`) },
]

/* ═════════ История 2 «Снежный вечер» (урок 5, ступень 2) ═════════ */
const SNOW = [
  { scene: 'Днём на улице: Нино спрашивает Бомбору, где он был вчера',
    pup: { mood: 'happy', pose: 'rest', left: 20, bottom: 10, h: 72 },
    art: S(`<defs>${lg('bs-s1', '#CFE8FF', '#F2F8FF')}</defs><rect width="320" height="220" fill="url(#bs-s1)"/>${sun(270, 36)}${cloud(30, 50, .9)}
      ${houses(168)}<rect y="168" width="320" height="52" fill="#F5F7FA"/><path d="M0 168h320" ${L}/>
      <g fill="#fff" ${L2} stroke-width="1.6">${[[40, 168], [140, 170], [230, 168]].map(([a, b]) => `<path d="M${a - 20} ${b} q20 -14 40 0z"/>`).join('')}</g>
      ${nino(230, 214, 0.92, { arms: 'hold', coat: '#1B5FB0' })}`) },
  { scene: 'Вчера вечером: за окном сыплет снег, холодно, Бомбора кутается в плед',
    pup: { mood: 'think', pose: 'rest', left: 52, bottom: 12, h: 70 },
    art: S(`${wall('bs-s2w', '#DCE6F2', '#C3D2E6')}
      ${windowBox(28, 22, 110, 90, '#29356A', `${snow(22, 'bs-snow', 0, 110, 90)}<path d="M0 78 q30 -10 60 0 t60 0 v20 h-120z" fill="#fff"/>`, 'bs-s2')}
      ${windowBox(186, 22, 110, 90, '#29356A', `${snow(22, 'bs-snow bs-late', 0, 110, 90)}<path d="M0 80 q30 -8 60 0 t60 0 v20 h-120z" fill="#fff"/>`, 'bs-s2b')}
      ${floor(176, '#C9B08A', '#B39A74')}`),
    fg: S(`<g class="bs-shiver" style="transform-origin:166px 200px"><path d="M120 220 Q120 140 166 136 Q212 140 212 220Z" fill="#E01A3C" opacity=".88" ${L}/><path d="M130 180 h72 M128 200 h76" stroke="#fff" stroke-width="4" stroke-dasharray="6 6"/></g>
      <g class="bs-chatter" fill="none" stroke="#7FB2E6" stroke-width="2.5" stroke-linecap="round"><path d="M104 120 l-8 -4 M104 132 l-10 0 M228 120 l8 -4 M228 132 l10 0"/></g>`) },
  { scene: 'Бомбора у стола под лампой пишет письмо, рядом раскрытая книга',
    pup: { mood: 'happy', pose: 'point', left: 20, bottom: 12, h: 70 },
    art: S(`${wall('bs-s3w', '#FBE7C2', '#F3D49E')}<defs>${rg('bs-s3g', '#FFE9A0', '#FFE9A0', .75, 0)}</defs>
      ${windowBox(206, 22, 92, 74, '#29356A', snow(16, 'bs-snow', 0, 92, 74), 'bs-s3')}${lamp(150, 40, 'bs-s3g')}${floor(176)}`),
    fg: S(`<g transform="translate(170 200)">${table(0, 0, 150)}
      <g transform="translate(-30 -10)"><rect x="-24" y="-6" width="48" height="8" fill="#FFFDF6" ${L2} transform="skewX(-20)"/><g class="bs-write"><path d="M10 -8 l14 -22" stroke="#1B5FB0" stroke-width="4" stroke-linecap="round"/><path d="M10 -8 l14 -22" ${L2} stroke-width="1"/></g></g>
      <g transform="translate(38 -10)"><path d="M-26 0 L0 4 L26 0 L26 -16 L0 -12 L-26 -16Z" fill="#7A3E22" ${L2}/><path d="M-24 -2 L0 2 V-12 Q-12 -20 -24 -16Z M24 -2 L0 2 V-12 Q12 -20 24 -16Z" fill="#FBF1D8" ${L2} stroke-width="1.4"/><g class="bs-page" style="transform-origin:0 -5px"><path d="M24 -2 L0 2 V-12 Q12 -20 24 -16Z" fill="#FFF8E6" ${L2} stroke-width="1.4"/></g></g></g>`) },
  { scene: 'У себя дома Нино смотрит телевизор, за окном тоже снег',
    art: S(`${wall('bs-s4w', '#F7DDE3', '#EEC6D0')}${windowBox(30, 22, 92, 74, '#29356A', snow(16, 'bs-snow', 0, 92, 74), 'bs-s4')}${floor(172, '#C9A38A', '#B48E76')}${sofa(110, 200, '#7E5BA6')}
      ${nino(100, 196, 1, { sit: true, arms: 'hold', coat: '#3E8E41' })}<g transform="translate(260 176)"><rect x="-46" y="0" width="92" height="18" fill="#7A4A26" ${L}/>${tv(0, 0)}</g>`) },
  { scene: 'Бомбора уснул на диване, рядом спит кот, за окном луна и снег',
    pup: { mood: 'sleep', pose: 'sleep', left: 24, bottom: 16, h: 66 },
    art: S(`${wall('bs-s5w', '#3B3F6E', '#2A2E58')}${windowBox(200, 20, 96, 80, '#1C2248', `${moon(70, 22)}${snow(14, 'bs-snow', 0, 96, 80)}`, 'bs-s5')}${floor(170, '#6B5A7E', '#5C4C70')}${sofa(90, 196, '#4A5BA0')}
      <g class="bs-zzz" fill="#FFF3C2" font-family="sans-serif" font-weight="800"><path d="M130 70 h10 l-10 12 h10" fill="none" stroke="#FFF3C2" stroke-width="3" stroke-linejoin="round"/><path d="M146 52 h7 l-7 9 h7" fill="none" stroke="#FFF3C2" stroke-width="2.5" stroke-linejoin="round"/></g>`),
    fg: S(`${catSleep(200, 214, .55)}`) },
]

/* ═════════ История 3 «Дождь» (урок 7 — ступень 3, урок 15 — ступень 5) ═════════ */
const RAIN = [
  { scene: 'Бомбора идёт по солнечной улице, светит солнце',
    pup: { mood: 'happy', pose: 'rest', walk: true, left: 30, bottom: 8, h: 72 },
    art: S(`<defs>${lg('bs-r1', '#9FD2FF', '#E8F5FF')}</defs><rect width="320" height="220" fill="url(#bs-r1)"/>${sun(262, 40, 18)}${cloud(40, 42, .8)}${houses(164)}${street(164)}
      <g class="bs-bird"><path d="M120 50 q6 -6 11 0 q5 -6 11 0" fill="none" ${L2} stroke-width="2.2"/></g>`) },
  { scene: 'Вдруг набежали тучи и пошёл дождь, Бомбора мокнет и мёрзнет',
    pup: { mood: 'think', pose: 'stretch', left: 30, bottom: 8, h: 72 },
    art: S(`<defs>${lg('bs-r2', '#5E6A8A', '#9AA3B8')}</defs><rect width="320" height="220" fill="url(#bs-r2)"/>${cloud(20, 46, 1.4, '#8A90A4')}${cloud(170, 36, 1.6, '#7A8096', 'bs-drift bs-late')}
      <g class="bs-flash"><path d="M232 50 l-12 22 h10 l-8 22" fill="none" stroke="#FFF3A0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
      ${houses(164, true)}${street(164, true)}${rain(40)}`) },
  { scene: 'Бомбора зашёл в кафе и пьёт горячий чай, а за окном льёт',
    pup: { mood: 'happy', pose: 'rest', left: 22, bottom: 12, h: 70 },
    art: S(`${cafeBack('bs-r3', true)}${floor(176, '#B98E62', '#A47B52')}`),
    fg: S(`<g transform="translate(150 204)">${table(0, 0, 120)}${cup(0, -8, 1.1)}<g transform="translate(36 -10)"><circle r="9" fill="#E8B21E" ${L2}/><path d="M-5 -2 q5 4 10 0" fill="none" stroke="#9C5E1F" stroke-width="2"/></g></g>`) },
  { scene: 'Вдруг дверь кафе открылась: вошла Нино с мокрым зонтом',
    pup: { mood: 'cheer', pose: 'wave', left: 18, bottom: 12, h: 70 },
    art: S(`${cafeBack('bs-r4', true)}${floor(176, '#B98E62', '#A47B52')}${door(250, 180, true)}
      <g class="bs-in">${nino(252, 214, 0.9, { arms: 'hold', coat: '#E01A3C' })}${umbrella(272, 128, '#1B5FB0')}</g>
      <g class="bs-bell"><path d="M222 56 q10 -14 20 0 v4 h-20z" fill="#F5B820" ${L2}/><circle cx="232" cy="64" r="3" fill="${INK}"/></g>
      <g class="bs-drip" fill="#7FB2E6">${[0, 1, 2].map((i) => `<circle style="animation-delay:${i * .3}s" cx="${270 + i * 14}" cy="140" r="2.4"/>`).join('')}</g>`),
    fg: S(`<g transform="translate(120 204)">${table(0, 0, 100)}${cup(0, -8, 1)}</g>`) },
]

/* ═════════ История 4 «Кот и сыр» (урок 9, ступень 4) ═════════ */
const CHEESE = [
  { scene: 'Днём Бомбора на рынке купил хлеб и сыр',
    pup: { mood: 'cheer', pose: 'rest', left: 20, bottom: 8, h: 72 },
    art: S(`<defs>${lg('bs-c1', '#CFE8FF', '#F6FBFF')}</defs><rect width="320" height="220" fill="url(#bs-c1)"/>${sun(40, 36)}
      <g transform="translate(150 60)"><path d="M0 0 h160 l-10 30 h-140z" fill="#E01A3C" ${L}/><path d="M20 30 l-10 -30 M50 30 l-6 -30 M80 30 v-30 M110 30 l6 -30 M140 30 l10 -30" stroke="#fff" stroke-width="7"/><path d="M0 0 h160 l-10 30 h-140z" fill="none" ${L}/><path d="M14 30 v90 M146 30 v90" ${L}/></g>
      <rect x="150" y="140" width="160" height="40" fill="#C98B4A" ${L}/>${bread(190, 140)}${cheese(240, 140, 1.2)}${apple(282, 132)}${apple(296, 134, .9)}
      ${street(180)}`) },
  { scene: 'Вечером Бомбора готовит ужин, сыр лежит на столе, кот крадётся к нему',
    pup: { mood: 'happy', pose: 'rest', left: 58, bottom: 12, h: 72 },
    art: S(`${wall('bs-c2w', '#FBE7C2', '#F3D49E')}${windowBox(28, 24, 80, 66, '#F29C6B', sun(40, 70, 14), 'bs-c2')}${floor(176)}`),
    fg: S(`${stove(270, 200)}<g transform="translate(90 200)">${table(0, 0, 120)}${cheese(-20, -8, 1.2)}${bread(20, -8, .8)}
      <g transform="translate(40 -30)"><path d="M-14 0 q14 10 28 0 v-4 h-28z" fill="#FFFDF6" ${L2}/>${apple(-5, -8, .8)}${apple(6, -10, .8)}</g></g>
      <g class="bs-sneak">${cat(24, 216, .6)}</g>`) },
  { scene: 'Вдруг зазвонил телефон: Бомбора отвернулся и разговаривает с Нино',
    pup: { mood: 'think', pose: 'point', extra: 'phone', left: 62, bottom: 12, h: 72 },
    art: S(`${wall('bs-c3w', '#FBE7C2', '#F3D49E')}${windowBox(28, 24, 80, 66, '#C65C4A', '', 'bs-c3')}${floor(176)}
      <g class="bs-waves" fill="none" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"><path d="M250 70 q8 10 0 20"/><path d="M262 62 q12 18 0 36"/></g>`),
    fg: S(`<g transform="translate(90 200)">${table(0, 0, 120)}${cheese(-20, -8, 1.2)}${bread(20, -8, .8)}<g transform="translate(40 -30)"><path d="M-14 0 q14 10 28 0 v-4 h-28z" fill="#FFFDF6" ${L2}/>${apple(-5, -8, .8)}${apple(6, -10, .8)}</g></g>
      <g transform="translate(40 176)" class="bs-peek">${cat(0, 0, .6)}</g>`) },
  { scene: 'Кот на столе ест сыр, а с края стола падает яблоко',
    pup: { mood: 'think', pose: 'point', left: 66, bottom: 12, h: 72 },
    art: S(`${wall('bs-c4w', '#FBE7C2', '#F3D49E')}${windowBox(28, 24, 80, 66, '#8A4A5A', '', 'bs-c4')}${floor(176)}
      <g class="bs-pow"><path d="M188 60 l8 -14 4 12 12 -8 -4 14 14 2 -14 6 6 12 -14 -6 -6 14 -4 -14 -14 4 8 -12 -12 -6 14 -2z" fill="#FFD23F" ${L2}/></g>`),
    fg: S(`<g transform="translate(90 200)">${table(0, 0, 120)}${bread(20, -8, .8)}<g transform="translate(40 -30)"><path d="M-14 0 q14 10 28 0 v-4 h-28z" fill="#FFFDF6" ${L2}/>${apple(-5, -8, .8)}</g></g>
      <g transform="translate(66 192)">${cheese(0, 0, 1.1, true)}</g><g class="bs-chew">${cat(60, 196, .62)}</g>
      ${apple(150, 160, 1, 'bs-fall')}`) },
  { scene: 'Пришла Нино и смеётся, а кот убегает с сыром',
    pup: { mood: 'cheer', pose: 'jump', left: 12, bottom: 12, h: 70 },
    art: S(`${wall('bs-c5w', '#FBE7C2', '#F3D49E')}${floor(176)}${door(250, 178, true)}${nino(250, 214, 0.9, { laugh: true, arms: 'up' })}
      <g class="bs-ha" fill="none" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"><path d="M214 70 l-10 -6 M212 84 h-12 M286 70 l10 -6 M288 84 h12"/></g>`),
    fg: S(`<g class="bs-run">${cat(150, 214, .6)}<g transform="translate(176 178)">${cheese(0, 0, .7, true)}</g></g>
      <g class="bs-dust" fill="#E8D4B0">${[0, 1, 2].map((i) => `<circle style="animation-delay:${i * .15}s" cx="${110 - i * 14}" cy="${208 - i * 2}" r="${6 - i}"/>`).join('')}</g>`) },
]

/* ═════════ История 5 «Потерянный ключ» (урок 12, ступень 5) ═════════ */
const KEY = [
  { scene: 'Холодное утро: Бомбора идёт по улице, изо рта идёт пар',
    pup: { mood: 'think', pose: 'rest', walk: true, left: 30, bottom: 8, h: 72 },
    art: S(`<defs>${lg('bs-k1', '#BFD4EE', '#EEF3FA')}</defs><rect width="320" height="220" fill="url(#bs-k1)"/>${sun(270, 50, 14)}${cloud(30, 40, .8, '#F4F6FA')}
      ${houses(164)}${street(164)}<g fill="#D6E6F6">${[[60, 190], [180, 200], [260, 186]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="18" ry="3"/>`).join('')}</g>
      ${puff(150, 92)}${puff(156, 84, .5)}${puff(162, 76, 1)}`) },
  { scene: 'В кафе тепло: Бомбора пьёт чай и кладёт ключ на столик',
    pup: { mood: 'happy', pose: 'rest', left: 22, bottom: 12, h: 70 },
    art: S(`${cafeBack('bs-k2')}${floor(176, '#B98E62', '#A47B52')}`),
    fg: S(`<g transform="translate(150 204)">${table(0, 0, 120)}${cup(-14, -8, 1.1)}${key(30, -14, 1)}</g>`) },
  { scene: 'Дома у двери: Бомбора шарит по карманам, ключа нет. Нино удивлена',
    pup: { mood: 'think', pose: 'stretch', left: 40, bottom: 10, h: 74 },
    art: S(`${wall('bs-k3w', '#E9DCC8', '#DCC9AE')}${door(90, 186)}<rect x="60" y="186" width="60" height="6" fill="#B98E62" ${L2}/>${floor(186, '#C9B08A', '#B39A74')}
      ${nino(262, 214, 0.92, { arms: 'hold', coat: '#3E8E41' })}
      <g class="bs-q" fill="#E01A3C" font-family="sans-serif"><path d="M190 46 q0 -14 12 -14 q12 0 12 11 q0 7 -9 11 v6" fill="none" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/><circle cx="205" cy="74" r="3.5"/></g>`) },
  { scene: 'Бомбора вспоминает: кафе, столик, чашка — и ключ рядом с ней',
    pup: { mood: 'think', pose: 'point', left: 20, bottom: 10, h: 74 },
    art: S(`${wall('bs-k4w', '#E9DCC8', '#DCC9AE')}${floor(186, '#C9B08A', '#B39A74')}${nino(270, 214, 0.92, { arms: 'phone', coat: '#3E8E41' })}
      ${think(180, 74, `${cup(-14, 14, .8)}${key(16, 8, .9, 'bs-glint')}<path d="M-34 18 h68" ${L2}/>`)}`) },
  { scene: 'Снова в кафе: ключ блестит на столике, Бомбора радуется',
    pup: { mood: 'cheer', pose: 'jump', left: 20, bottom: 12, h: 72 },
    art: S(`${cafeBack('bs-k5')}${floor(176, '#B98E62', '#A47B52')}`),
    fg: S(`<g transform="translate(160 204)">${table(0, 0, 110)}${key(0, -12, 1.4, 'bs-bob')}${spark(-18, -34)}${spark(24, -40, 'bs-glint bs-late')}</g>`) },
]

export const FRAMES: Record<'evening' | 'snow' | 'rain' | 'cheese' | 'key', StoryFrame[]> = { evening: EVENING, snow: SNOW, rain: RAIN, cheese: CHEESE, key: KEY }

export const STORY_CSS = `
.ss.on .bs-rain path { animation: bs-rain .55s linear infinite; }
@keyframes bs-rain { from { transform: translate(0, 0) } to { transform: translate(-12px, 220px) } }
.ss.on .bs-snow g { animation: bs-snow 4.5s linear infinite; }
@keyframes bs-snow { from { transform: translate(0, 0) } to { transform: translate(8px, 220px) } }
.ss.on .bs-drift { animation: bs-drift 7s ease-in-out infinite alternate; }
@keyframes bs-drift { to { transform: translateX(16px) } }
.ss.on .bs-rays { animation: bs-spin 12s linear infinite; }
@keyframes bs-spin { to { transform: rotate(360deg) } }
.ss.on .bs-steam path { animation: bs-steam 1.8s ease-in infinite; } .ss.on .bs-steam path:nth-child(2) { animation-delay: .7s; }
@keyframes bs-steam { 0% { transform: translateY(6px); opacity: 0 } 30% { opacity: .95 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .bs-late, .ss.on .bs-late path { animation-delay: -1.1s !important; }
.ss.on .bs-ring { animation: bs-ring .16s linear infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes bs-ring { from { transform: rotate(-9deg) } to { transform: rotate(9deg) } }
.ss.on .bs-waves { animation: bs-waves .9s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bs-waves { 0% { opacity: 1; transform: scale(.8) } 100% { opacity: 0; transform: scale(1.3) } }
.ss.on .bs-flick { animation: bs-flick 1.3s steps(2) infinite; }
@keyframes bs-flick { 0% { fill: #8FD3FF } 50% { fill: #B6F0C2 } }
.ss.on .bs-flick2 { animation: bs-flick2 2.6s ease-in-out infinite alternate; }
@keyframes bs-flick2 { to { transform: translateX(8px) } }
.ss.on .bs-tvlight { animation: bs-tvl 1.3s steps(2) infinite; }
@keyframes bs-tvl { 50% { opacity: .12 } }
.ss.on .bs-glow { animation: bs-glow 3s ease-in-out infinite; }
@keyframes bs-glow { 50% { opacity: .75 } }
.ss.on .bs-star { animation: bs-star 2s ease-in-out infinite; }
@keyframes bs-star { 50% { opacity: .2 } }
.ss.on .bs-zap { animation: bs-zap .5s steps(2) infinite; }
@keyframes bs-zap { 50% { opacity: 0 } }
.bs-in { transform: translateX(30px); opacity: 0; transition: transform .9s cubic-bezier(.3,1.3,.5,1), opacity .5s; } .ss.on .bs-in { transform: none; opacity: 1; }
.bs-door { transform-box: fill-box; transform-origin: right center; }
.ss.on .bs-door { animation: bs-door .8s ease-out both; }
@keyframes bs-door { from { transform: scaleX(.1) } }
.ss.on .bs-hearts circle { animation: bs-up 2s ease-out infinite; }
@keyframes bs-up { 0% { transform: translateY(10px); opacity: 0 } 30% { opacity: 1 } 100% { transform: translateY(-24px); opacity: 0 } }
.ss.on .bs-shiver { animation: bs-shiver .14s linear infinite alternate; }
@keyframes bs-shiver { to { transform: translateX(1.6px) } }
.ss.on .bs-chatter { animation: bs-zap .3s steps(2) infinite; }
.ss.on .bs-write { animation: bs-write .5s ease-in-out infinite alternate; }
@keyframes bs-write { to { transform: translate(-14px, 2px) } }
.ss.on .bs-page { animation: bs-page 2.4s ease-in-out infinite; }
@keyframes bs-page { 40%, 100% { transform: scaleX(-1) } }
.ss.on .bs-zzz { animation: bs-up 2.6s ease-out infinite; }
.ss.on .bs-bird { animation: bs-bird 6s linear infinite; }
@keyframes bs-bird { from { transform: translateX(-140px) } to { transform: translateX(220px) } }
.ss.on .bs-flash { animation: bs-flash 2.4s steps(1) infinite; }
@keyframes bs-flash { 0%, 8%, 16% { opacity: 1 } 4%, 12%, 20%, 100% { opacity: 0 } }
.ss.on .bs-puddle ellipse { animation: bs-pud 1.2s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bs-pud { 50% { transform: scaleX(1.12) } }
.ss.on .bs-bell { animation: bs-ring .2s linear 6 alternate; transform-box: fill-box; transform-origin: top center; }
.ss.on .bs-drip circle { animation: bs-drip 1s ease-in infinite; }
@keyframes bs-drip { from { transform: translateY(0); opacity: 1 } to { transform: translateY(40px); opacity: 0 } }
.ss.on .bs-sneak { animation: bs-sneak 4s ease-in-out infinite alternate; }
@keyframes bs-sneak { to { transform: translateX(18px) } }
.ss.on .bs-peek { animation: bs-peek 1.6s ease-in-out infinite alternate; }
@keyframes bs-peek { to { transform: translate(40px, 176px) } }
.ss.on .bs-chew { animation: bs-chew .3s ease-in-out infinite alternate; }
@keyframes bs-chew { to { transform: translateY(2px) } }
.ss.on .bs-fall { animation: bs-fall 1.4s cubic-bezier(.5,0,1,1) infinite; }
@keyframes bs-fall { 0% { transform: translateY(-60px) } 70% { transform: translateY(42px) } 80% { transform: translateY(34px) } 90%, 100% { transform: translateY(42px) } }
.ss.on .bs-pow { animation: bs-pow 1.4s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bs-pow { 0%, 60% { transform: scale(0) } 75% { transform: scale(1.1) } 100% { transform: scale(1); opacity: 0 } }
.ss.on .bs-run { animation: bs-run 2.2s ease-in infinite; }
@keyframes bs-run { from { transform: translateX(0) } to { transform: translateX(-200px) } }
.ss.on .bs-dust circle { animation: bs-up 1s ease-out infinite; }
.ss.on .bs-ha { animation: bs-zap .4s steps(2) infinite; }
.ss.on .bs-puff { animation: bs-puff 2.4s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bs-puff { 0% { transform: scale(.4); opacity: 0 } 20% { opacity: .9 } 100% { transform: translate(18px, -26px) scale(1.6); opacity: 0 } }
.ss.on .bs-q { animation: bs-hop 1s ease-in-out infinite; }
@keyframes bs-hop { 50% { transform: translateY(-6px) } }
.bs-bubble { transform-box: fill-box; transform-origin: left bottom; }
.ss.on .bs-bubble { animation: bs-pop .6s cubic-bezier(.3,1.6,.5,1) both; }
@keyframes bs-pop { from { transform: scale(.2); opacity: 0 } }
.ss.on .bs-glint { animation: bs-glint 1.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bs-glint { 0%, 100% { transform: scale(.5) rotate(0); opacity: .4 } 50% { transform: scale(1.2) rotate(45deg); opacity: 1 } }
.ss.on .bs-bob { animation: bs-hop 1.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ss.on [class^="bs-"], .ss.on [class*=" bs-"], .ss.on [class^="bs-"] * { animation: none !important; } }
`
