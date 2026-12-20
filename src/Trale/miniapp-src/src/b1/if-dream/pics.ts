// @ts-nocheck — SVG-строки картинок модуля «Если бы я…».
// Объёмные картинки 64×64 в духе city/foodArt.ts: заливка градиентом, тёмная обводка, блик и мягкая тень.
// Знак мечты («бы») — облачко-мысль в левом верхнем углу; «кто»: я — голова Бомборы, ты — Нино, он — кот (правый нижний угол).
// Все id градиентов — с префиксом idr-. Без букв и надписей.

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const rg = (id, a, b) => `<radialGradient id="${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`
const sh = (cx = 32, cy = 58, rx = 20) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.2" fill="${INK}" opacity=".16"/>`
const gloss = (x, y, rx = 4, ry = 2.4, r = -25) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".55"/>`
const g = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`

// общие градиенты: каждая картинка несёт свои defs (картинка может жить одна на странице)
const DEFS = `<defs>${lg('idr-roof', '#F0506C', '#B5122F')}${lg('idr-wall', '#FFF3D6', '#F2D29C')}${lg('idr-sea', '#5FB4EA', '#1B5FB0')}${lg('idr-sand', '#F7E0A8', '#E3B86A')}
${lg('idr-sky', '#BFE6FF', '#7CC2F0')}${lg('idr-mnt', '#8FA9C4', '#4D6A8A')}${lg('idr-gold', '#FFE08A', '#D49B2A')}${lg('idr-leaf', '#8FD07A', '#3E8E4A')}${lg('idr-fur', '#F2C08E', '#D9925A')}
${lg('idr-catf', '#B9BEC6', '#8A9099')}${lg('idr-red', '#FF6B6B', '#C4202F')}${lg('idr-blue', '#7FC0F0', '#2D78C4')}${lg('idr-wood', '#E8B270', '#A86E35')}${lg('idr-cloud', '#FFFFFF', '#DCE8F4')}
${lg('idr-bal', '#FFD65A', '#F5A020')}${rg('idr-ball', '#FF8A7A', '#C4202F')}${lg('idr-green', '#7FD3A0', '#2E8B57')}${lg('idr-plum', '#C9A3F0', '#7A4FB0')}</defs>`
const P = (inner) => S(DEFS + inner)

/* ═════════ знаки ═════════ */
// облачко-мысль «мечта, бы»
const thought = (x = 13, y = 13, s = 1) => g(x, y, s, `<circle cx="9" cy="13" r="1.6" fill="#fff" ${L2} stroke-width="1.1"/><circle cx="5" cy="9" r="2.4" fill="#fff" ${L2} stroke-width="1.2"/>
  <path d="M-8 4Q-13 4 -12 -1Q-13 -7 -6 -7Q-3 -12 3 -10Q8 -13 11 -7Q16 -6 14 -1Q16 5 9 4Q5 7 0 5Q-5 7 -8 4Z" fill="url(#idr-cloud)" ${L2}/><path d="M-2 -3l1 2 2 .3 -1.6 1.4 .5 2.2 -1.9 -1.1 -1.9 1.1 .5 -2.2 -1.6 -1.4 2 -.3z" fill="#F5B820"/>`)
// головы «кто»: я — Бомбора, ты — Нино, он — кот
const bombHead = (x, y, s = 1) => g(x, y, s, `<circle cx="-10" cy="-9" r="4.6" fill="#C98B4A" ${L2}/><circle cx="10" cy="-9" r="4.6" fill="#C98B4A" ${L2}/><circle r="12" fill="url(#idr-fur)" ${L2}/>
  <ellipse cx="1" cy="4" rx="6" ry="4.5" fill="#FDF6EA"/><circle cx="-4" cy="-1.5" r="1.6" fill="${INK}"/><circle cx="5" cy="-1.5" r="1.6" fill="${INK}"/><ellipse cx="1" cy="2.4" rx="1.8" ry="1.3" fill="${INK}"/><path d="M-2 5q3 3 6 0" fill="none" ${L2} stroke-width="1.3"/>`)
const ninoHead = (x, y, s = 1) => g(x, y, s, `<path d="M-12 -1Q-13 -16 0 -16Q13 -16 12 -1L13 11Q7 13 5 7L-5 7Q-7 13 -13 11Z" fill="#3A2412" ${L2}/><circle r="10" fill="#F6CBA8" ${L2}/>
  <path d="M-10 -2Q-9 -12 0 -11Q9 -12 10 -2Q5 -7 -1 -6Q-6 -6 -10 -2Z" fill="#3A2412"/><circle cx="-3.6" cy="1" r="1.4" fill="${INK}"/><circle cx="3.6" cy="1" r="1.4" fill="${INK}"/><path d="M-2.6 5q2.6 2.2 5.2 0" fill="none" ${L2} stroke-width="1.2"/>`)
const catHead = (x, y, s = 1) => g(x, y, s, `<path d="M-11 -4l-2 -12 9 6zM11 -4l2 -12 -9 6z" fill="#9AA0A8" ${L2}/><ellipse cy="1" rx="12" ry="10.5" fill="url(#idr-catf)" ${L2}/>
  <ellipse cx="-4.5" cy="0" rx="1.5" ry="2" fill="${INK}"/><ellipse cx="4.5" cy="0" rx="1.5" ry="2" fill="${INK}"/><path d="M-1.2 3.5h2.4l-1.2 1.6z" fill="#E98B9B"/><path d="M-8 10q8 3 16 0" fill="none" stroke="#1B5FB0" stroke-width="2.6" stroke-linecap="round"/>`)
const WHO = { me: (s = 0.72) => bombHead(51, 51, s), you: (s = 0.78) => ninoHead(51, 52, s), he: (s = 0.72) => catHead(51, 52, s) }

/* ═════════ вещи и места ═════════ */
const house = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-18 -2v22h36v-22" fill="url(#idr-wall)" ${L}/><path d="M-23 0L0 -20L23 0" fill="url(#idr-roof)" ${L}/><rect x="10" y="-20" width="6" height="10" fill="#A86E35" ${L2}/>
  <rect x="-5" y="6" width="10" height="14" rx="1.5" fill="#A86E35" ${L2}/><rect x="-14" y="2" width="7" height="7" rx="1" fill="#9FD3F0" ${L2}/><rect x="7" y="2" width="7" height="7" rx="1" fill="#9FD3F0" ${L2}/>${gloss(-12, -6, 3, 1.6)}`)
const coins = (x = 32, y = 44, s = 1) => g(x, y, s, `${[[-10, 6], [0, 6], [10, 6], [-5, -1], [5, -1], [0, -8]].map(([cx, cy]) => `<ellipse cx="${cx}" cy="${cy + 2}" rx="7" ry="3" fill="#B97F1A" ${L2}/><ellipse cx="${cx}" cy="${cy}" rx="7" ry="3" fill="url(#idr-gold)" ${L2}/>`).join('')}`)
const moneyBag = (x = 32, y = 36, s = 1) => g(x, y, s, `<path d="M-7 -16l7 4 7 -4 -3 7h-8z" fill="#C98B4A" ${L2}/><path d="M-6 -9Q-22 2 -18 14Q-14 22 0 22Q14 22 18 14Q22 2 6 -9z" fill="url(#idr-wood)" ${L}/>
  <ellipse cx="0" cy="8" rx="6" ry="6" fill="url(#idr-gold)" ${L2}/><path d="M0 4v8M-2 6h4" stroke="${INK}" stroke-width="1.4"/>${gloss(-10, 2, 3, 5, 20)}`)
const cub = (x, y, s = 1) => g(x, y, s, `<circle cx="-8" cy="-8" r="4" fill="#C98B4A" ${L2}/><circle cx="8" cy="-8" r="4" fill="#C98B4A" ${L2}/><circle r="10" fill="url(#idr-fur)" ${L2}/><ellipse cy="3.5" rx="5" ry="3.6" fill="#FDF6EA"/>
  <circle cx="-3.4" cy="-1" r="1.4" fill="${INK}"/><circle cx="3.4" cy="-1" r="1.4" fill="${INK}"/><ellipse cy="2" rx="1.5" ry="1.1" fill="${INK}"/>`)
const camera = (x = 32, y = 36, s = 1) => g(x, y, s, `<rect x="-20" y="-12" width="40" height="26" rx="5" fill="#3A3F4A" ${L}/><rect x="-10" y="-17" width="12" height="6" rx="2" fill="#3A3F4A" ${L2}/>
  <circle r="9" fill="#9AA0A8" ${L2}/><circle r="5.5" fill="url(#idr-blue)" ${L2}/>${gloss(-2, -2, 2, 1.2)}<rect x="12" y="-9" width="5" height="3" rx="1" fill="#F5B820"/>`)
const box = (x = 32, y = 38, s = 1) => g(x, y, s, `<path d="M-16 -6h32v20h-32z" fill="url(#idr-red)" ${L}/><path d="M-18 -12h36v7h-36z" fill="#FF8A8A" ${L}/><path d="M-3 -12v26M3 -12v26" stroke="#F5B820" stroke-width="3"/>
  <path d="M0 -12q-10 -10 -12 -2q4 3 12 2zM0 -12q10 -10 12 -2q-4 3 -12 2z" fill="#F5B820" ${L2}/>`)
const puppy = (x = 32, y = 36, s = 1) => g(x, y, s, `<path d="M-14 -10Q-22 -2 -16 8L-10 -4z" fill="#8C5A31" ${L2}/><path d="M14 -10Q22 -2 16 8L10 -4z" fill="#8C5A31" ${L2}/><ellipse cy="0" rx="13" ry="12" fill="url(#idr-wood)" ${L}/>
  <ellipse cy="6" rx="7" ry="5" fill="#FDF6EA" ${L2}/><circle cx="-5" cy="-2" r="1.8" fill="${INK}"/><circle cx="5" cy="-2" r="1.8" fill="${INK}"/><ellipse cy="4" rx="2.4" ry="1.7" fill="${INK}"/><path d="M0 9v3" ${L2}/><path d="M-1 12q1 3 2 0" fill="#F0506C"/>`)
const glass = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-12 -18h24l-3 36h-18z" fill="#E8F6FF" ${L}/><path d="M-11 -4h22l-2 22h-18z" fill="url(#idr-sky)"/><path d="M-12 -18h24l-3 36h-18z" fill="none" ${L}/>${gloss(-6, -8, 2, 6, 0)}`)
const cloud = (x = 32, y = 34, s = 1, fill = 'url(#idr-cloud)') => g(x, y, s, `<path d="M-16 8Q-26 8 -24 -1Q-25 -12 -12 -11Q-7 -20 4 -17Q14 -21 18 -10Q28 -9 25 1Q27 10 16 9Q9 14 0 10Q-9 14 -16 8Z" fill="${fill}" ${L}/>`)
const star = (x, y, s = 1, c = '#F5B820') => g(x, y, s, `<path d="M0 -8l2.4 5 5.6 .8 -4 3.9 1 5.5 -5 -2.6 -5 2.6 1 -5.5 -4 -3.9 5.6 -.8z" fill="${c}" ${L2}/>`)
const balloon = (x = 32, y = 30, s = 1) => g(x, y, s, `<path d="M0 -24C-16 -24 -20 -10 -18 -2C-16 8 -6 12 -4 16h8C6 12 16 8 18 -2C20 -10 16 -24 0 -24Z" fill="url(#idr-red)" ${L}/>
  <path d="M0 -24C-7 -20 -8 -4 -4 16M0 -24C7 -20 8 -4 4 16" fill="none" stroke="#F5B820" stroke-width="3.4"/><path d="M0 -24C-16 -24 -20 -10 -18 -2C-16 8 -6 12 -4 16h8C6 12 16 8 18 -2C20 -10 16 -24 0 -24Z" fill="none" ${L}/>
  <path d="M-4 16l-2 8M4 16l2 8" ${L2}/><rect x="-7" y="23" width="14" height="9" rx="2" fill="url(#idr-wood)" ${L2}/>${gloss(-9, -12, 3, 6, 15)}`)
const sea = (y = 40) => `<path d="M4 ${y}h56v14a6 6 0 0 1 -6 6h-44a6 6 0 0 1 -6 -6z" fill="url(#idr-sea)" ${L}/><path d="M8 ${y + 6}q4 -3 8 0t8 0t8 0t8 0t8 0t8 0" fill="none" stroke="#BFE6FF" stroke-width="2" stroke-linecap="round"/>`
const sun = (x = 48, y = 14, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#idr-gold)" ${L2}/>`
const seaside = () => `${sun(48, 14)}${sea(34)}<path d="M4 50q18 -10 36 -2q12 6 20 2v4a6 6 0 0 1 -6 6h-44a6 6 0 0 1 -6 -6z" fill="url(#idr-sand)" ${L}/>`
const island = () => `${sun(14, 14, 6)}${sea(38)}<path d="M18 44q14 -10 28 0z" fill="url(#idr-sand)" ${L2}/><path d="M33 42q-2 -14 2 -24" fill="none" stroke="#8C5A31" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M35 18q-12 -4 -16 4q8 -2 16 -4zM35 18q10 -8 16 0q-8 -1 -16 0zM35 18q4 -10 -4 -12q2 6 4 12zM35 18q12 0 12 10q-6 -6 -12 -10z" fill="url(#idr-leaf)" ${L2}/>`
const mount = () => `<path d="M2 54L22 18L34 36L42 24L62 54Z" fill="url(#idr-mnt)" ${L}/><path d="M22 18l-6 11 4 -2 3 3 3 -3 4 3zM42 24l-4 7 3 -1 2 2 2 -2 3 1z" fill="#fff" ${L2}/>${sh(32, 58, 26)}`
const book = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M0 -14Q-12 -20 -24 -14v28Q-12 8 0 14z" fill="url(#idr-blue)" ${L}/><path d="M0 -14Q12 -20 24 -14v28Q12 8 0 14z" fill="#7FC0F0" ${L}/>
  <path d="M-19 -8q8 -3 15 0M-19 -2q8 -3 15 0M-19 4q8 -3 15 0M5 -8q8 -3 15 0M5 -2q8 -3 15 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/>`)
const map = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-24 -14l16 -4 16 4 16 -4v28l-16 4 -16 -4 -16 4z" fill="#FFF3D6" ${L}/><path d="M-8 -18v28M8 -14v28" ${L2}/>
  <path d="M-20 0q6 -8 12 -2q8 6 14 -4q6 -6 12 2" fill="none" stroke="#2E8B57" stroke-width="3" stroke-linecap="round"/><path d="M10 -10a5 5 0 0 1 10 0c0 4 -5 9 -5 9s-5 -5 -5 -9z" fill="url(#idr-red)" ${L2}/><circle cx="15" cy="-10" r="1.8" fill="#fff"/>`)
const rainCloud = (x = 32, y = 18, s = 1) => g(x, y, s, `${cloud(0, 0, 0.8, '#C9D3DC')}<path d="M-10 12l-3 7M0 12l-3 7M10 12l-3 7" stroke="#2D78C4" stroke-width="2.6" stroke-linecap="round"/>`)
const car = (x = 32, y = 38, s = 1) => g(x, y, s, `<path d="M-24 6v-8q0 -4 4 -5l6 -9h22l8 9q8 1 8 6v7z" fill="url(#idr-blue)" ${L}/><path d="M-12 -14h8v8h-14zM-1 -14h8l7 8h-15z" fill="#DDEFFF" ${L2}/>
  <circle cx="-13" cy="8" r="6" fill="#3A3A3A" ${L2}/><circle cx="13" cy="8" r="6" fill="#3A3A3A" ${L2}/><circle cx="-13" cy="8" r="2" fill="#9AA0A8"/><circle cx="13" cy="8" r="2" fill="#9AA0A8"/>${gloss(-16, -2, 3, 1.4, 0)}`)
const suitcase = (x = 32, y = 36, s = 1) => g(x, y, s, `<path d="M-6 -16v-4h12v4" fill="none" ${L}/><rect x="-20" y="-16" width="40" height="30" rx="5" fill="url(#idr-red)" ${L}/><path d="M-10 -16v30M10 -16v30" stroke="#B5122F" stroke-width="3"/>
  <circle cx="-14" cy="14" r="3" fill="${INK}"/><circle cx="14" cy="14" r="3" fill="${INK}"/><circle cx="4" cy="-4" r="5" fill="url(#idr-green)" ${L2}/>${gloss(-14, -10, 3, 1.6)}`)
const bird = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-18 0Q-8 -10 4 -6Q14 -10 20 -4Q14 -2 12 2Q8 12 -4 10Q-14 8 -18 0Z" fill="url(#idr-blue)" ${L}/><path d="M-2 -4Q2 -18 14 -18Q8 -8 4 -2z" fill="#7FC0F0" ${L2}/>
  <circle cx="12" cy="-3" r="1.6" fill="${INK}"/><path d="M20 -4l6 1 -6 2" fill="#F5B820" ${L2}/><path d="M-18 0l-6 -4 2 7z" fill="url(#idr-blue)" ${L2}/>`)
const paws = (x = 32, y = 38, s = 1) => g(x, y, s, `<path d="M-22 10q4 -14 14 -16l8 6 -6 6q-6 6 -16 4z" fill="url(#idr-fur)" ${L}/><path d="M22 10q-4 -14 -14 -16l-8 6 6 6q6 6 16 4z" fill="url(#idr-catf)" ${L}/>
  <path d="M0 -10c-4 -6 -12 -2 -8 4l8 7 8 -7c4 -6 -4 -10 -8 -4z" fill="#F0506C" ${L2}/>`)
const clock = (x = 32, y = 34, s = 1) => g(x, y, s, `<circle r="20" fill="#FFF8E6" ${L}/><circle r="16" fill="none" stroke="#E3B86A" stroke-width="2"/><path d="M0 0v-11M0 0l8 5" ${L}/><circle r="2.4" fill="${INK}"/>
  ${[0, 90, 180, 270].map((a) => `<path d="M0 -17v3" ${L2} transform="rotate(${a})"/>`).join('')}${gloss(-9, -10, 3, 1.6)}`)
const wallet = (x = 32, y = 38, s = 1) => g(x, y, s, `<path d="M-20 -10h34q6 0 6 6v18q0 6 -6 6h-34z" fill="url(#idr-wood)" ${L}/><path d="M-20 -10q0 -8 8 -8h24" fill="none" ${L}/>
  <rect x="6" y="-2" width="16" height="10" rx="3" fill="#C98B4A" ${L2}/><circle cx="12" cy="3" r="2" fill="#F5B820"/><path d="M-14 -2q4 6 10 0" fill="none" ${L2} stroke-dasharray="2 3"/>`)
const gem = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-16 -8l8 -10h16l8 10 -16 24z" fill="url(#idr-plum)" ${L}/><path d="M-16 -8h32M-8 -18l4 10 4 -10 4 10 4 -10M-4 -8l4 24 4 -24" fill="none" ${L2}/>${gloss(-6, -12, 3, 1.6)}`)
const plate = (x = 32, y = 40, s = 1) => g(x, y, s, `<ellipse rx="24" ry="10" fill="#FDFAEF" ${L}/><ellipse rx="16" ry="6" fill="#EFE6D2"/><path d="M-10 -2q4 -10 12 -6q8 -6 10 4q-10 6 -22 2z" fill="#E8B270" ${L2}/><path d="M8 -6q4 -6 8 -2" fill="none" stroke="#6FAE5F" stroke-width="2.6" stroke-linecap="round"/>`)
const hammock = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-26 -12v30M26 -12v30" stroke="#8C5A31" stroke-width="4" stroke-linecap="round"/><path d="M-26 -8Q0 20 26 -8" fill="none" stroke="url(#idr-red)" stroke-width="8" stroke-linecap="round"/><path d="M-26 -8Q0 20 26 -8" fill="none" ${L2}/>
  <path d="M-10 -16q4 -4 8 0M2 -22q4 -4 8 0" fill="none" ${L2}/>`)
const note = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-6 10v-28l18 -4v28" fill="none" ${L}/><ellipse cx="-11" cy="10" rx="6" ry="4.6" fill="url(#idr-plum)" ${L2}/><ellipse cx="7" cy="6" rx="6" ry="4.6" fill="url(#idr-plum)" ${L2}/><path d="M-6 -12l18 -4" ${L} stroke-width="4"/>`)
const shoes = (x = 32, y = 36, s = 1) => g(x, y, s, `<path d="M-22 6q0 -10 8 -12l6 2q2 6 8 8v6h-22z" fill="url(#idr-red)" ${L}/><path d="M2 -2q0 -10 8 -12l6 2q2 6 8 8v6h-22z" fill="url(#idr-red)" ${L}/><path d="M-20 -12q2 -4 6 -2M6 -22q2 -4 6 -2" fill="none" ${L2}/>`)
const ball = (x = 32, y = 34, s = 1) => g(x, y, s, `<circle r="18" fill="url(#idr-ball)" ${L}/><path d="M-18 0q18 8 36 0M0 -18q-8 18 0 36" fill="none" stroke="#FFE08A" stroke-width="3"/>${gloss(-7, -8, 4, 2.4)}`)
const binoc = (x = 32, y = 36, s = 1) => g(x, y, s, `<rect x="-20" y="-6" width="16" height="22" rx="7" fill="#3A3F4A" ${L}/><rect x="4" y="-6" width="16" height="22" rx="7" fill="#3A3F4A" ${L}/><rect x="-4" y="-2" width="8" height="8" fill="#3A3F4A" ${L2}/>
  <circle cx="-12" cy="10" r="5" fill="url(#idr-blue)" ${L2}/><circle cx="12" cy="10" r="5" fill="url(#idr-blue)" ${L2}/><rect x="-18" y="-14" width="12" height="9" rx="3" fill="#5A606C" ${L2}/><rect x="6" y="-14" width="12" height="9" rx="3" fill="#5A606C" ${L2}/>`)
const cap = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-14 0v8q14 8 28 0v-8" fill="#3A3F4A" ${L}/><path d="M-26 -4L0 -16L26 -4L0 8Z" fill="#4A505C" ${L}/><path d="M18 -1v12" ${L2}/><circle cx="18" cy="13" r="3" fill="#F5B820" ${L2}/>`)
const plane = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-24 2l40 -10q8 -2 9 2q1 4 -7 6l-40 10z" fill="#FDFAEF" ${L}/><path d="M-2 -2l-8 -16h6l14 14zM-4 8l-4 12h5l9 -14z" fill="url(#idr-blue)" ${L2}/><path d="M-22 2l-4 -8h4l6 6z" fill="url(#idr-red)" ${L2}/>`)
const feet = (x = 32, y = 36, s = 1) => g(x, y, s, `<path d="M-14 14q-6 -10 -2 -20q4 -6 8 0q2 10 -6 20z" fill="url(#idr-fur)" ${L2}/><path d="M6 4q-6 -10 -2 -20q4 -6 8 0q2 10 -6 20z" fill="url(#idr-fur)" ${L2}/>
  <path d="M14 18h12l-4 -4M26 18l-4 4" fill="none" ${L2}/>`)
const arrow = (x = 50, y = 50) => g(x, y, 1, `<circle r="9" fill="#FFF8E6" ${L2}/><path d="M-5 0h9M1 -4l4 4 -4 4" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`)
const bag = (x = 32, y = 38, s = 1) => g(x, y, s, `<path d="M-7 -12q0 -8 7 -8t7 8" fill="none" ${L}/><path d="M-16 -12h32l3 28h-38z" fill="url(#idr-green)" ${L}/>${gloss(-9, -6, 3, 1.8)}<path d="M-6 0l4 4 8 -8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`)
const homeHeart = (x = 32, y = 36, s = 1) => g(x, y, s, `${house(0, 0, 0.95)}<path d="M0 -2c-3 -4 -9 -1 -6 3l6 5 6 -5c3 -4 -3 -7 -6 -3z" fill="#F0506C" ${L2}/>`)
const tag = (x = 48, y = 46) => g(x, y, 1, `<path d="M-6 -10h10l6 8 -6 8h-10z" fill="url(#idr-gold)" ${L2}/><circle cx="-2" cy="-2" r="2" fill="#fff" ${L2} stroke-width="1"/>`)
const tools = (x = 32, y = 34, s = 1) => g(x, y, s, `<path d="M-18 16l22 -22" stroke="#8C5A31" stroke-width="5" stroke-linecap="round"/><path d="M-2 -14l10 -4 6 6 -4 10z" fill="#9AA0A8" ${L2}/><path d="M18 16l-20 -20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M18 16l-20 -20" stroke="#5FB4EA" stroke-width="2.6" stroke-linecap="round"/><path d="M-6 -10q-6 -8 2 -10l4 4z" fill="#9AA0A8" ${L2}/>`)
const phoneHeart = (x = 32, y = 34, s = 1) => g(x, y, s, `<rect x="-12" y="-20" width="24" height="40" rx="5" fill="#3A3F4A" ${L}/><rect x="-9" y="-15" width="18" height="28" rx="2" fill="url(#idr-sky)"/><path d="M0 -4c-3 -4 -9 -1 -6 3l6 5 6 -5c3 -4 -3 -7 -6 -3z" fill="#F0506C" ${L2}/>`)
const ask = (inner) => `<path d="M10 10h44q6 0 6 6v24q0 6 -6 6h-26l-10 10v-10h-8q-6 0 -6 -6v-24q0 -6 6 -6z" fill="#FFF8E6" ${L}/>${inner}<circle cx="52" cy="14" r="7" fill="url(#idr-red)" ${L2}/><path d="M50 12q2 -3 4 0q0 2 -2 3v1" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`
const sky = () => `<rect x="4" y="6" width="56" height="50" rx="8" fill="url(#idr-sky)" ${L}/>${sun(46, 18, 6)}${cloud(24, 34, 0.55)}${cloud(44, 44, 0.4)}`
const dreamer = () => `${sh()}${bombHead(34, 40, 1.35)}${cloud(18, 14, 0.45)}${star(18, 13, 0.7)}`

/* ═════════ сборка: картинка + знак мечты + «кто» ═════════ */
const cal = () => `<g transform="translate(4 4) scale(.4)"><rect x="0" y="6" width="40" height="36" rx="4" fill="#fff" ${L}/><rect x="0" y="6" width="40" height="11" rx="4" fill="url(#idr-red)" ${L}/><path d="M12 28l6 6 10 -12" fill="none" stroke="${INK}" stroke-width="3.4"/></g>`
const dream = (inner) => P(`${inner}${thought()}`)
const dreamWho = (inner, who) => P(`${inner}${thought()}${WHO[who]()}`)

export const PICS: Record<string, string> = {
  // ── часть I ──
  wish: P(`${sh()}${star(32, 30, 2.6)}<path d="M8 54q10 -12 18 -16" fill="none" stroke="#F5B820" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5"/>${star(12, 14, 0.7, '#FFE08A')}${star(52, 50, 0.6, '#FFE08A')}`),
  dream_house: P(`${cloud(32, 30, 1.15)}${house(32, 30, 0.62)}${star(52, 12, 0.7)}`),
  money_bag: dream(`${sh()}${moneyBag(34, 34)}`),
  brother: dream(`${sh(32, 58, 24)}${cub(22, 40, 1.15)}${cub(44, 44, 0.85)}`),
  camera: dream(`${sh()}${camera(34, 38)}`),
  wish_box: dream(`${sh()}${box(34, 40)}`),
  wish_pet: dream(`${sh()}${puppy(34, 38)}`),
  miss_you: P(`${sh()}${phoneHeart(32, 34)}`),
  glass: P(`${sh()}${glass(32, 34)}<path d="M40 10q4 6 0 10q-4 -4 0 -10z" fill="url(#idr-blue)" ${L2}/>`),
  dream: P(`${cloud(32, 34, 1.2)}${star(24, 32, 0.9)}${star(40, 30, 0.7, '#FF8A8A')}${star(33, 22, 0.5, '#7FC0F0')}`),
  dreamer: P(dreamer()),
  balloon: P(`${sh(32, 60, 12)}${balloon(32, 28)}${star(52, 14, 0.6)}`),
  balloon_big: P(`${sky()}${balloon(32, 30, 0.9)}`),
  have_box: P(`${sh()}${box(32, 34)}${paws(32, 50, 0.7)}`),
  have_pet: P(`${sh()}${puppy(30, 38)}${WHO.me()}`),
  had_box: P(`${sh()}<rect x="8" y="10" width="48" height="44" rx="3" fill="#F3E4C4" ${L}/><g opacity=".75">${box(32, 34, 0.8)}</g>`),

  // ── часть II: «бы» ──
  go_me: dreamWho(`${sh()}${feet(30, 36)}`, 'me'),
  go_you: dreamWho(`${sh()}${feet(30, 36)}`, 'you'),
  go_he: dreamWho(`${sh()}${feet(30, 36)}`, 'he'),
  live_me: dreamWho(`${sh()}${homeHeart(30, 36, 0.9)}`, 'me'),
  live_you: dreamWho(`${sh()}${homeHeart(30, 36, 0.9)}`, 'you'),
  live_future: P(`${sh()}${homeHeart(34, 36, 0.9)}<g transform="translate(4 4) scale(.4)"><rect x="0" y="6" width="40" height="36" rx="4" fill="#fff" ${L}/><rect x="0" y="6" width="40" height="11" rx="4" fill="url(#idr-red)" ${L}/><path d="M12 28l6 6 10 -12" fill="none" stroke="${INK}" stroke-width="3.4"/></g>`),
  buy_future: P(`${sh()}${bag(34, 38)}${cal()}${WHO.me()}`),
  go_future: P(`${sh()}${feet(34, 36)}${cal()}${WHO.me()}`),
  buy_me: dreamWho(`${sh()}${bag(30, 38)}`, 'me'),
  buy_you: dreamWho(`${sh()}${bag(30, 38)}`, 'you'),
  dog_dream: dream(`${sh()}${puppy(32, 38)}${tag(50, 48)}`),
  house_buy: dream(`${sh()}${house(32, 36, 0.95)}${tag(52, 50)}`),
  see_dream: dream(`${sh()}${binoc(34, 38)}`),
  learn_dream: dream(`${sh()}${cap(34, 38)}`),
  travel: dream(`${sh(32, 58, 16)}${plane(34, 36)}`),
  ask_dream: P(ask(cloud(30, 28, 0.42))),
  ask_do: P(ask(tools(30, 28, 0.42))),
  ask_where: P(ask(homeHeart(30, 28, 0.42))),
  ask_go: P(ask(feet(30, 28, 0.42))),
  ask_buy: P(ask(bag(30, 28, 0.42))),
  eat_dream: dreamWho(`${sh()}${plate(30, 40)}`, 'he'),
  rest_dream: dream(`${sh()}${hammock(32, 36)}`),
  sing_dream: dream(`${sh()}${note(34, 34)}`),
  dance_dream: dream(`${sh()}${shoes(32, 38)}`),
  play_dream: dream(`${sh()}${ball(34, 36)}`),
  seaside: P(seaside()),
  island: P(island()),
  mount: P(mount()),
  sky: P(sky()),
  seaside_live: dream(`${seaside()}${homeHeart(30, 40, 0.5)}`),
  island_live: dream(`${island()}${homeHeart(46, 40, 0.42)}`),
  mount_live: dream(`${mount()}${homeHeart(32, 46, 0.45)}`),
  mount_go: dream(`${mount()}${arrow(50, 50)}`),
  sea_go: dream(`${seaside()}${arrow(50, 22)}`),
  rich_travel: P(`${sh()}${suitcase(28, 38, 0.9)}${gem(50, 18, 0.5)}${thought()}`),
  rich: P(`${sh()}${gem(32, 32, 1.3)}`),
  book_dream: dream(`${sh()}${book(34, 38)}`),
  map_go: dream(`${sh()}${map(32, 38)}${arrow(52, 54)}`),
  home_stay: dream(`${sh()}${house(32, 40, 0.85)}${rainCloud(44, 14, 0.6)}`),

  // ── часть III: «если бы» ──
  if_have: P(`${sh()}${box(26, 42, 0.8)}${cloud(42, 18, 0.55)}${star(42, 18, 0.6)}`),
  wallet_empty: P(`${sh()}${wallet(32, 38)}${thought()}`),
  house_coins: dream(`${sh(32, 58, 24)}${house(26, 34, 0.75)}${coins(48, 48, 0.55)}`),
  clock_dream: dream(`${sh()}${clock(34, 36)}`),
  book_time: dream(`${sh()}${book(28, 40, 0.8)}${clock(48, 20, 0.5)}`),
  help_dream: dream(`${sh()}${paws(32, 40)}`),
  map_dream: P(`${sh()}${map(32, 38)}${thought()}${star(52, 12, 0.6)}`),
  bird_fly: dream(`${sky()}${bird(34, 34, 0.8)}`),
  rain_home: dream(`${sh()}${house(30, 42, 0.8)}${rainCloud(36, 14, 0.75)}`),
  car_work: dream(`${sh()}${car(32, 40)}`),
  suitcase: dream(`${sh()}${suitcase(34, 38)}`),
  fly_away: dream(`${sh(32, 58, 14)}${bird(30, 36, 0.9)}${arrow(52, 18)}`),
  bird: P(`${sh(32, 56, 14)}${bird(32, 32, 1.1)}`),
  help_hands: P(`${sh()}${paws(32, 38, 1.1)}`),
  do_dream: dream(`${sh()}${tools(34, 36)}`),
}

/** Голова героя для сцен и мультиков (картинка 64×64). */
export const HEADS = { me: P(bombHead(32, 34, 2)), you: P(ninoHead(32, 34, 2.2)), he: P(catHead(32, 34, 2)) }
