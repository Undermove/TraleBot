// Объёмные картинки модуля «Выходные» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тёплая тень, контур в цвет предмета. Эмодзи и букв нет.
// Места (море, горы, деревня, города, кино, театр, дом) нарисованы квадратными «видами» во весь кадр:
// они же — фон снимка в «Собери кадр». id градиентов — с префиксом pw-.
import { bomboraBody, catBody } from '../../lessonkit/puppets'

const svg = (name: string, defs: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="pw-${name}"><defs>${defs}</defs>${body}</svg>`
const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="pw-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.36, cy = 0.3, r = 0.85) =>
  `<radialGradient id="pw-${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const u = (id: string) => `url(#pw-${id})`
const shadow = (cx = 32, cy = 58, rx = 20) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.4" fill="#3A2412" opacity=".2"/>`

// «Вид»: квадрат со скруглением, небо и земля; всё внутри обрезано по рамке
const SKY = lin('sky', [[0, '#8FCBF2'], [0.7, '#D8EEFA'], [1, '#F4F7EA']])
const clip = (id: string) => `<clipPath id="pw-c-${id}"><rect x="2" y="2" width="60" height="60" rx="11"/></clipPath>`
const view = (name: string, defs: string, body: string, sky = 'sky') =>
  svg(name, SKY + clip(name) + defs, `<g clip-path="url(#pw-c-${name})"><rect x="2" y="2" width="60" height="60" fill="${u(sky)}"/>${body}</g><rect x="2.6" y="2.6" width="58.8" height="58.8" rx="10.4" stroke="#3A2412" stroke-opacity=".22" stroke-width="1.2"/>`)
const sun = (x: number, y: number, r = 6) => `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#FFE680" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${u('sun')}"/>`
const SUN = rad('sun', [[0, '#FFF6C2'], [0.6, '#FFD23E'], [1, '#F0A012']])
const cloud = (x: number, y: number, s = 1, fill = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="9" ry="4.4" fill="${fill}"/><ellipse cx="-3" cy="-3" rx="5" ry="4" fill="${fill}"/><ellipse cx="3.4" cy="-2.2" rx="4" ry="3.2" fill="${fill}"/></g>`
const pine = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-.8" y="-3" width="1.6" height="4" fill="#7A5634"/><path d="M0 -17 L5.5 -3 H-5.5Z" fill="#3F7D62"/><path d="M0 -17 L0 -3 H-5.5Z" fill="#5E9A78"/></g>`
const hut = (x: number, y: number, s = 1, wall = '#FBF1DC', roof = '#D9573B') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0 V-9 H8 V0Z" fill="${wall}"/><path d="M3 0 V-9 H8 V0Z" fill="#000" opacity=".1"/><path d="M-10 -8.4 L0 -16 L10 -8.4Z" fill="${roof}"/><path d="M0 -16 L10 -8.4 H3Z" fill="#000" opacity=".16"/><rect x="-5.4" y="-6.6" width="3.2" height="3.4" fill="#FFD24A"/><path d="M1 0 V-5 a1.8 1.8 0 0 1 3.6 0 V0Z" fill="#7A4A26"/></g>`

// Друг: голова, волосы, свитер — объёмная фигурка
const pal = (x: number, y: number, s: number, hair: string, top: string, id: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 26 C-9 14 -5 9 0 9 C5 9 9 14 9 26Z" fill="${top}"/><path d="M2 9.4 C6 10 9 15 9 26 H3Z" fill="#000" opacity=".14"/><circle cx="0" cy="0" r="8" fill="${u('skin' + id)}"/><path d="M-8 -1 C-9 -9 -3 -11 1 -10 C6 -10 9 -6 8 -1 C5 -4 1 -6 -2 -6 C-5 -6 -7 -4 -8 -1Z" fill="${hair}"/><circle cx="-2.8" cy="1" r="1" fill="#2A1A10"/><circle cx="2.8" cy="1" r="1" fill="#2A1A10"/><path d="M-2.4 4 q2.4 2 4.8 0" stroke="#8A4A2A" stroke-width="1" stroke-linecap="round"/></g>`
const SKINS = rad('skina', [[0, '#FFE2C4'], [1, '#EDB98C']]) + rad('skinb', [[0, '#F7D2AE'], [1, '#D9A070']])
const nest = (inner: string, x: number, y: number, w: number, h: number) => inner.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `)
const bombora = (x: number, y: number, h: number) => nest(bomboraBody('happy'), x, y, h * 2 / 3, h)
const cat = (x: number, y: number, h: number) => nest(catBody('happy'), x, y, h * 0.8, h)

// Маршрутка: жёлтый бок, окна, колёса
const BUS = lin('bus', [[0, '#FFE27A'], [0.55, '#F5B820'], [1, '#C98A0C']]) + lin('glass', [[0, '#E8F6FF'], [1, '#8FC4EA']])
const bus = (flip = false) => `<g${flip ? ' transform="translate(64 0) scale(-1 1)"' : ''}>${shadow(32, 51, 24)}<path d="M8 22 H44 C51 22 56 29 57 37 V46 H8 Q6 46 6 44 V24 Q6 22 8 22Z" fill="${u('bus')}" stroke="#8A5A08" stroke-width="1.2"/><rect x="10" y="25.5" width="9" height="9" rx="1.6" fill="${u('glass')}"/><rect x="21" y="25.5" width="9" height="9" rx="1.6" fill="${u('glass')}"/><rect x="32" y="25.5" width="9" height="9" rx="1.6" fill="${u('glass')}"/><path d="M43.5 25.5 H46 C49.5 26 52.6 30 53.4 34.5 H43.5Z" fill="${u('glass')}"/><rect x="6" y="38" width="51" height="2.6" fill="#E01A3C"/><path d="M9 24 H42" stroke="#FFF6C8" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><circle cx="18" cy="47" r="5.4" fill="#2A211B"/><circle cx="18" cy="47" r="2.2" fill="#C9C2B4"/><circle cx="45" cy="47" r="5.4" fill="#2A211B"/><circle cx="45" cy="47" r="2.2" fill="#C9C2B4"/><circle cx="55.6" cy="41.6" r="1.5" fill="#FFF3B0"/></g>`
const arrow = (x: number, y: number, dir: 1 | -1, col = '#3E8E41') => `<g transform="translate(${x} ${y}) scale(${dir} 1)"><path d="M-9 -3 H1 V-7.5 L10 0 L1 7.5 V3 H-9Z" fill="${col}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></g>`
const cross = (cx = 46, cy = 18, r = 10) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${u('no')}" stroke="#8E1024" stroke-width="1"/><path d="M${cx - r * 0.45} ${cy - r * 0.45} L${cx + r * 0.45} ${cy + r * 0.45} M${cx + r * 0.45} ${cy - r * 0.45} L${cx - r * 0.45} ${cy + r * 0.45}" stroke="#fff" stroke-width="${r * 0.3}" stroke-linecap="round"/>`
const NO = rad('no', [[0, '#FF8A9B'], [0.6, '#E01A3C'], [1, '#A30F28']])
const leaf = (n: number, hot: number[]) => `${shadow(32, 58, 20)}<rect x="10" y="12" width="44" height="44" rx="7" fill="${u('paper')}" stroke="#B9AE98" stroke-width="1.2"/><path d="M10 19 a7 7 0 0 1 7 -7 H47 a7 7 0 0 1 7 7 V24 H10Z" fill="${u('calred')}"/><rect x="19" y="8" width="3.4" height="9" rx="1.7" fill="#5A4735"/><rect x="41.6" y="8" width="3.4" height="9" rx="1.7" fill="#5A4735"/>${Array.from({ length: n }, (_, i) => { const c = i % 7, r = Math.floor(i / 7); return `<rect x="${14.5 + c * 5.2}" y="${29 + r * 8}" width="3.8" height="5.4" rx="1.2" fill="${hot.includes(i) ? '#E01A3C' : '#D9D0BC'}"/>` }).join('')}`
const PAPER = lin('paper', [[0, '#FFFFFF'], [1, '#EFE8D8']]) + lin('calred', [[0, '#F0506C'], [1, '#C4142F']])

export const ART: Record<string, string> = {
  // ───────── места: виды во весь кадр ─────────
  sea: view('sea', SUN + lin('sea', [[0, '#3FA7E0'], [1, '#1B6FB8']]) + lin('sand', [[0, '#FBE7B0'], [1, '#E9C77C']]),
    sun(46, 16, 6) + cloud(16, 14, 0.8) +
    `<rect x="2" y="30" width="60" height="20" fill="${u('sea')}"/><path d="M4 35 q5 -3 10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="#BFE6FA" stroke-width="1.3" opacity=".9"/><path d="M0 41 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#9AD3F2" stroke-width="1.2" opacity=".8"/>` +
    `<path d="M2 62 V48 C16 42 30 50 44 46 C52 44 58 45 62 46 V62Z" fill="${u('sand')}"/><path d="M2 49 C16 43 30 51 44 47 C52 45 58 46 62 47" stroke="#fff" stroke-width="1.6" opacity=".85"/>` +
    `<path d="M16 58 L22 40" stroke="#7A5634" stroke-width="1.4"/><path d="M11 44 C14 34 28 32 33 41 C26 38 18 39 11 44Z" fill="#E01A3C"/><path d="M18.5 36.6 C22 36 26 37 28.6 39 C24 38.4 21 38.6 18.5 36.6Z" fill="#fff"/>`),
  mta: view('mta', SUN + lin('rock', [[0, '#9AA9BA'], [1, '#6F8499']]) + lin('meadow', [[0, '#A9CF7A'], [1, '#7FB25A']]),
    sun(12, 13, 4.6) + cloud(50, 12, 0.7) +
    `<path d="M2 50 L20 16 L31 34 L43 10 L62 46 V62 H2Z" fill="${u('rock')}"/><path d="M43 10 L62 46 V62 H44Z" fill="#000" opacity=".13"/><path d="M20 16 L31 34 L27 50 H22Z" fill="#000" opacity=".1"/>` +
    `<path d="M20 16 L14 27.5 L18 25.6 L20.6 28.6 L23.4 25.4 L26.6 27 Z" fill="#fff"/><path d="M43 10 L35.4 23.6 L39.4 21.6 L42.6 25 L46 21.4 L50.6 24.6 Z" fill="#fff"/>` +
    `<path d="M2 50 C18 42 40 48 62 43 V62 H2Z" fill="${u('meadow')}"/>` + pine(12, 56, 1) + pine(22, 59, 0.8) + pine(50, 57, 1.05) + pine(41, 60, 0.75)),
  vil: view('vil', SUN + lin('hillv', [[0, '#BFDD8C'], [1, '#86B95E']]) + lin('vine', [[0, '#8CC063'], [1, '#5E9A45']]),
    sun(50, 13, 5) + cloud(18, 12, 0.75) +
    `<path d="M2 40 C14 28 30 30 40 36 C50 30 58 32 62 34 V62 H2Z" fill="${u('hillv')}"/>` +
    hut(20, 41, 1.25) + hut(40, 38, 0.9, '#F6E6C8', '#B9573B') +
    `<path d="M48 40 C47 30 49 24 50 22 C51 24 53 30 52 40Z" fill="#3F7D62"/>` +
    [0, 1, 2, 3].map((i) => `<path d="M${4 + i * 2} ${47 + i * 4.2} H${60 - i * 2}" stroke="${u('vine')}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="5 2.4"/>`).join('') +
    `<circle cx="14" cy="52.6" r="1.4" fill="#7A3FA0"/><circle cx="34" cy="56.8" r="1.4" fill="#7A3FA0"/><circle cx="50" cy="52.6" r="1.4" fill="#7A3FA0"/><circle cx="24" cy="61" r="1.4" fill="#7A3FA0"/>`),
  kut: view('kut', SUN + lin('stone', [[0, '#F3E3B4'], [1, '#D2B982']]) + lin('dome', [[0, '#A9C2B6'], [1, '#6F8F84']]) + lin('hillk', [[0, '#C8DDA0'], [1, '#93B96A']]),
    sun(12, 13, 4.6) + cloud(50, 14, 0.7) +
    `<path d="M2 46 C16 34 48 34 62 46 V62 H2Z" fill="${u('hillk')}"/>` +
    `<rect x="14" y="34" width="36" height="14" fill="${u('stone')}"/><path d="M12 34 H52 L47 28 H17Z" fill="${u('dome')}"/><rect x="24" y="22" width="16" height="26" fill="${u('stone')}"/><path d="M33 22 H40 V48 H33Z" fill="#000" opacity=".1"/><path d="M22 22.6 L32 13 L42 22.6Z" fill="${u('stone')}"/><path d="M22 22.6 L32 13 L42 22.6" stroke="#6F8F84" stroke-width="1.6"/>` +
    `<rect x="27.4" y="4.5" width="9.2" height="10.5" fill="${u('stone')}"/><path d="M26 5 L32 -3.5 L38 5Z" fill="${u('dome')}"/><path d="M28.8 7 v5 M31.2 7 v5 M33.6 7 v5" stroke="#B49A60" stroke-width="1"/><path d="M30 48 V40 a2 2 0 0 1 4 0 V48Z" fill="#5A4735"/><rect x="17" y="38" width="2" height="5" fill="#B49A60"/><rect x="45" y="38" width="2" height="5" fill="#B49A60"/><path d="M31 30 v-4 a1 1 0 0 1 2 0 v4Z" fill="#B49A60"/>` +
    pine(8, 54, 0.9) + pine(56, 55, 0.9)),
  tbi: view('tbi', SUN + lin('hillt', [[0, '#C8DDA0'], [1, '#8DB565']]) + lin('wall', [[0, '#EBD9A8'], [1, '#C9AE73']]),
    sun(52, 12, 4.6) +
    `<path d="M2 38 C14 22 34 20 44 30 C52 26 58 30 62 34 V62 H2Z" fill="${u('hillt')}"/>` +
    `<path d="M19 26 V5" stroke="#DCE3EC" stroke-width="2.6"/><path d="M19 5 V-1" stroke="#E01A3C" stroke-width="1.4"/><path d="M28 27 L19.6 9" stroke="#C3CEDC" stroke-width="1.6"/><ellipse cx="19" cy="12" rx="4.6" ry="1.6" fill="#F4F6F9" stroke="#1B5FB0" stroke-width=".8"/><rect x="16" y="16.5" width="6" height="2.2" fill="#E01A3C"/>` +
    `<path d="M34 34 V28 h2 v2 h2 v-2 h2 v2 h2 v-2 h2 v2 h2 v-2 h2 V36Z" fill="${u('wall')}"/><rect x="40" y="24" width="5" height="11" fill="${u('wall')}"/><path d="M39.4 24 h6.2 l-3.1 -3.4Z" fill="#B9573B"/>` +
    [[8, 50, '#F2B8A0'], [22, 53, '#F9EAC1'], [36, 50, '#C9DBF0'], [50, 53, '#D8ECD3']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><rect x="-6" y="-12" width="12" height="14" fill="${c}"/><path d="M-7 -12 H7 L5 -16 H-5Z" fill="#B9573B"/><rect x="-6.6" y="-6.4" width="13.2" height="1.6" fill="#7A5634"/><path d="M-5.6 -6.4 v-3 M-2.8 -6.4 v-3 M0 -6.4 v-3 M2.8 -6.4 v-3 M5.6 -6.4 v-3" stroke="#7A5634" stroke-width=".7"/><rect x="-3.6" y="-3.4" width="2.6" height="3.4" fill="#FFD24A"/><rect x="1.2" y="-3.4" width="2.6" height="3.4" fill="#FFD24A"/></g>`).join('') +
    `<rect x="2" y="54" width="60" height="8" fill="#93B96A"/>`),
  bat: view('bat', SUN + lin('seab', [[0, '#3FA7E0'], [1, '#1B6FB8']]) + lin('prom', [[0, '#F6EEDD'], [1, '#DCCFB2']]),
    sun(12, 12, 4.4) + cloud(50, 10, 0.6) +
    `<rect x="2" y="38" width="60" height="10" fill="${u('seab')}"/><path d="M4 42 q5 -2.4 10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="#BFE6FA" stroke-width="1.1"/>` +
    `<rect x="2" y="47" width="60" height="15" fill="${u('prom')}"/>` +
    `<g transform="translate(23 30)"><circle r="16" stroke="#fff" stroke-width="2.2"/><circle r="16" stroke="#9FB0C6" stroke-width=".7"/>${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, x = Math.cos(a) * 16, y = Math.sin(a) * 16; return `<path d="M0 0 L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#7FA6D6" stroke-width=".8"/><rect x="${(x - 2.2).toFixed(1)}" y="${(y - 0.4).toFixed(1)}" width="4.4" height="4.4" rx="1.2" fill="${['#E01A3C', '#F5B820', '#1B5FB0', '#fff'][i % 4]}" stroke="#3A2412" stroke-opacity=".25" stroke-width=".5"/>` }).join('')}<circle r="2.4" fill="#E01A3C"/><path d="M-8 18 L0 0 L8 18" stroke="#C9D3E0" stroke-width="2"/></g>` +
    `<rect x="46.6" y="14" width="4.8" height="34" fill="#DCE4EE"/><path d="M45 44 q4 -6 8 -12 M45 32 q4 -6 8 -12" stroke="#E01A3C" stroke-width="1.6"/><path d="M53 44 q-4 -6 -8 -12 M53 32 q-4 -6 -8 -12" stroke="#F5B820" stroke-width="1.6"/><circle cx="49" cy="11" r="4.6" fill="${u('sun')}" opacity=".0"/><circle cx="49" cy="11" r="4.6" fill="#E3EAF2" stroke="#9FB0C6" stroke-width=".8"/><circle cx="47.6" cy="9.6" r="1.4" fill="#fff"/>` +
    `<g transform="translate(8 50)"><path d="M0 0 q1 -8 .4 -14" stroke="#8E6B4A" stroke-width="1.6"/>${[-70, -30, 10, 50, 90, 130].map((d) => `<path d="M.4 -14 q5 -5 9 0 q-5 -2 -9 0Z" fill="#5E9A55" transform="rotate(${d - 30} .4 -14)"/>`).join('')}</g>`),
  saxli: view('saxli', lin('skyh', [[0, '#FBE3B0'], [1, '#F6CFA0']]) + lin('wallh', [[0, '#FFF4DE'], [1, '#F1DDB6']]) + lin('roofh', [[0, '#E0694A'], [1, '#B4442C']]) + rad('lamp', [[0, '#FFF7C8'], [0.6, '#FFD24A'], [1, '#F0A012']], 0.5, 0.5, 0.6),
    `<rect x="2" y="50" width="60" height="12" fill="#A9CF7A"/><rect x="13" y="28" width="38" height="26" fill="${u('wallh')}"/><path d="M38 28 H51 V54 H38Z" fill="#000" opacity=".07"/><path d="M8 30 L32 9 L56 30Z" fill="${u('roofh')}"/><path d="M32 9 L56 30 H44Z" fill="#000" opacity=".14"/><rect x="41" y="12" width="5" height="9" fill="#B4442C"/>` +
    `<rect x="18" y="34" width="11" height="11" rx="1.4" fill="${u('lamp')}" stroke="#8A5A2A" stroke-width="1.2"/><path d="M23.5 34 V45 M18 39.5 H29" stroke="#8A5A2A" stroke-width="1"/><path d="M35 54 V40 a5 5 0 0 1 10 0 V54Z" fill="#8A5A2A"/><circle cx="42.6" cy="47.6" r="1" fill="#FFD24A"/><path d="M18 46 h11" stroke="#E01A3C" stroke-width="2.2" stroke-linecap="round"/>`, 'skyh'),
  kino: view('kino', lin('dark', [[0, '#2B2440'], [1, '#17132A']]) + rad('screen', [[0, '#FFFFFF'], [0.7, '#DDEBFF'], [1, '#A9C6F2']], 0.5, 0.4, 0.7) + lin('seat', [[0, '#E84B5F'], [1, '#A81A30']]),
    `<path d="M32 30 L2 62 H62Z" fill="#fff" opacity=".08"/><rect x="9" y="8" width="46" height="26" rx="2.4" fill="${u('screen')}" stroke="#0E0B1C" stroke-width="1.6"/><path d="M16 28 L26 18 L32 24 L38 16 L48 28Z" fill="#8FB7E8" opacity=".8"/><circle cx="44" cy="15" r="2.6" fill="#FFD24A"/>` +
    [0, 1].map((r) => Array.from({ length: 5 - r }, (_, i) => `<path d="M${5 + r * 6 + i * 12} ${62 - r * 0} v${-9 - (1 - r) * 0} a4.6 4.6 0 0 1 9.2 0 v9Z" transform="translate(0 ${-r * 11})" fill="${u('seat')}" stroke="#6E0F1F" stroke-width=".8"/>`).join('')).reverse().join(''), 'dark'),
  teatri: view('teatri', lin('stage', [[0, '#3A1D22'], [1, '#22100F']]) + lin('curt', [[0, '#F0506C'], [0.5, '#C4142F'], [1, '#8E1024']], 1, 0) + lin('floor', [[0, '#E9C58A'], [1, '#B98A4E']]) + rad('spot', [[0, '#FFF7C8'], [1, '#FFF7C800']], 0.5, 0.5, 0.5),
    `<ellipse cx="32" cy="40" rx="18" ry="20" fill="${u('spot')}" opacity=".55"/><path d="M2 50 H62 V62 H2Z" fill="${u('floor')}"/><path d="M10 54 H54 M6 58 H58" stroke="#8A5A2A" stroke-width=".7" opacity=".6"/>` +
    `<path d="M2 2 H24 C22 20 16 36 6 50 H2Z" fill="${u('curt')}"/><path d="M62 2 H40 C42 20 48 36 58 50 H62Z" fill="${u('curt')}"/><path d="M8 4 C9 20 7 34 3 46 M14 4 C14 18 12 30 8 40 M56 4 C55 20 57 34 61 46 M50 4 C50 18 52 30 56 40" stroke="#6E0F1F" stroke-width="1.1" opacity=".7"/>` +
    `<path d="M2 2 H62 V10 C54 14 48 8 42 12 C36 16 28 16 22 12 C16 8 10 14 2 10Z" fill="#C4142F" stroke="#8E1024" stroke-width=".8"/><path d="M2 10 C10 14 16 8 22 12 C28 16 36 16 42 12 C48 8 54 14 62 10" stroke="#F5B820" stroke-width="1.6"/>` +
    `<ellipse cx="32" cy="52" rx="9" ry="2.2" fill="#000" opacity=".25"/><path d="M27 51 V40 l5 -3 l5 3 V51Z" fill="#F5B820" stroke="#8A5A08" stroke-width=".8"/><circle cx="32" cy="33" r="3.4" fill="#FFE2C4" stroke="#8A5A2A" stroke-width=".6"/>`, 'stage'),

  // ───────── кто: один, компания, друзья ─────────
  solo: svg('solo', '', shadow(32, 60, 16) + bombora(11, 1, 62)),
  solo_go: svg('solo_go', '', shadow(26, 60, 14) + bombora(4, 1, 62) + arrow(50, 44, 1)),
  gang: svg('gang', SKINS, shadow(32, 60, 26) + pal(11, 27, 1.05, '#3A2412', '#E01A3C', 'a') + bombora(17, 8, 54) + cat(42, 34, 27)),
  friends: svg('friends', SKINS, shadow(32, 60, 22) + pal(21, 22, 1.3, '#3A2412', '#1B5FB0', 'a') + pal(43, 25, 1.25, '#B9573B', '#3E8E41', 'b')),
  together: svg('together', SKINS + rad('ring', [[0.72, '#FFE68000'], [0.86, '#FFD23E'], [1, '#F0A01200']], 0.5, 0.5, 0.5),
    `<circle cx="32" cy="32" r="30" fill="${u('ring')}"/>` + shadow(32, 58, 20) + pal(21, 24, 1.15, '#3A2412', '#E01A3C', 'a') + pal(43, 24, 1.15, '#B9573B', '#1B5FB0', 'b') + `<path d="M27 46 q5 5 10 0" stroke="#EDB98C" stroke-width="4" stroke-linecap="round"/>`),
  ask: svg('ask', lin('bub', [[0, '#FFFFFF'], [1, '#E6EEF8']]), shadow(30, 58, 18) + `<path d="M8 14 Q8 8 14 8 H50 Q56 8 56 14 V38 Q56 44 50 44 H30 L18 55 V44 H14 Q8 44 8 38Z" fill="${u('bub')}" stroke="#1B5FB0" stroke-width="2"/><path d="M25.5 21 C25.5 14 38.5 14 38.5 21.4 C38.5 26 32 26 32 31" stroke="#1B5FB0" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="37.4" r="2.5" fill="#1B5FB0"/>`),

  // ───────── маршрутка ─────────
  bus_go: svg('bus_go', BUS, bus() + arrow(48, 13, 1)),
  bus_come: svg('bus_come', BUS, bus(true) + arrow(16, 13, -1, '#1B5FB0')),
  no_go: svg('no_go', BUS + NO, bus() + cross(46, 16, 11)),
  no: svg('no', NO, shadow(32, 56, 18) + cross(32, 31, 22)),

  // ───────── календарь ─────────
  weekend: svg('weekend', PAPER, leaf(21, [5, 6, 12, 13, 19, 20])),
  sat: svg('sat', PAPER, leaf(7, [5])),
  sun7: svg('sun7', PAPER, leaf(7, [6])),

  // ───────── что делали ─────────
  ball: svg('ball', rad('ball', [[0, '#FFFFFF'], [0.7, '#EDEFF2'], [1, '#AEB6C2']]), shadow(32, 57, 18) + `<circle cx="32" cy="32" r="22" fill="${u('ball')}" stroke="#2A2F38" stroke-width="1.6"/><path d="M32 22 L41 28.6 L37.6 39 H26.4 L23 28.6Z" fill="#2A2F38"/><path d="M32 22 V11 M41 28.6 L51.6 25 M37.6 39 L44 48.4 M26.4 39 L20 48.4 M23 28.6 L12.4 25" stroke="#2A2F38" stroke-width="1.6"/><path d="M24 11.6 L32 11 L40 11.6 M51.6 25 L53.4 33 L50 41 M44 48.4 L37 52.6 M20 48.4 L27 52.6 M12.4 25 L10.6 33 L14 41" stroke="#2A2F38" stroke-width="1.4" opacity=".7"/><ellipse cx="24" cy="20" rx="6" ry="3.4" fill="#fff" opacity=".8" transform="rotate(-30 24 20)"/>`),
  mtsvadi: svg('mtsvadi', rad('meat', [[0, '#D98A54'], [0.6, '#A8552A'], [1, '#6E3012']]) + rad('plate', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6),
    shadow(32, 57, 26) + `<ellipse cx="32" cy="46" rx="28" ry="10" fill="${u('plate')}" stroke="#A8987C" stroke-width="1"/>` +
    [[-7, 0], [7, -3]].map(([dy, rot]) => `<g transform="translate(0 ${dy}) rotate(${rot} 32 40)"><path d="M4 41 H60" stroke="#B9C2CC" stroke-width="1.8" stroke-linecap="round"/><path d="M57 41 l5 0" stroke="#7A5634" stroke-width="3.4" stroke-linecap="round"/>${[12, 22, 32, 42].map((x, i) => `<rect x="${x}" y="35" width="8.6" height="12" rx="3.4" fill="${u('meat')}" stroke="#5A2610" stroke-width=".9"/><path d="M${x + 1.6} 37.4 h4" stroke="#F1B98A" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>${i % 2 ? `<ellipse cx="${x - 0.8}" cy="41" rx="1.6" ry="4.4" fill="#F3EDE0" stroke="#B9AE98" stroke-width=".6"/>` : ''}`).join('')}</g>`).join('') +
    `<path d="M14 26 q-3 -5 1 -9 M32 22 q-3 -5 1 -9 M48 25 q-3 -5 1 -9" stroke="#C9BDA6" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`),
  song: svg('song', lin('mic', [[0, '#C9D3E0'], [1, '#6F7F94']]) + rad('mich', [[0, '#F4F6F9'], [0.6, '#9FB0C6'], [1, '#5A6A80']]),
    shadow(26, 58, 14) + `<path d="M18 30 L32 54" stroke="#2A2F38" stroke-width="6" stroke-linecap="round"/><path d="M18 30 L32 54" stroke="${u('mic')}" stroke-width="3.6" stroke-linecap="round"/><circle cx="15" cy="24" r="10.4" fill="${u('mich')}" stroke="#2A2F38" stroke-width="1.4"/><path d="M7 20 q8 5 16 0 M6 26 q9 5 18 0 M11 15 q3 9 0 18 M19 15 q-3 9 0 18" stroke="#5A6A80" stroke-width=".8"/>` +
    `<g fill="#E01A3C"><ellipse cx="40" cy="27" rx="4" ry="3" transform="rotate(-20 40 27)"/><rect x="42.6" y="9" width="1.8" height="18"/><path d="M42.6 9 q8 1 9 8 q-4 -4 -9 -3Z"/></g><g fill="#1B5FB0"><ellipse cx="53" cy="42" rx="3.4" ry="2.6" transform="rotate(-20 53 42)"/><rect x="55" y="28" width="1.6" height="14"/><path d="M55 28 q6 1 7 6 q-3 -3 -7 -2Z"/></g>`),
  dance: svg('dance', lin('shoe', [[0, '#F0506C'], [1, '#A81A30']]) + lin('shoe2', [[0, '#3A7FCC'], [1, '#0E3F7D']]),
    shadow(32, 57, 22) + `<path d="M8 20 q10 -10 22 -4 M36 12 q12 -4 20 6" stroke="#F5B820" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 5"/>` +
    `<g transform="rotate(-16 22 40)"><path d="M10 30 C10 26 18 26 19 31 L22 40 C28 41 34 44 35 49 C35 52 32 53 28 53 H13 C10 53 9 51 9 48Z" fill="${u('shoe')}" stroke="#6E0F1F" stroke-width="1.2"/><path d="M9.6 49.6 H34.6" stroke="#fff" stroke-width="1.6"/><path d="M12 32 q3 -2 5 0" stroke="#FFB3C0" stroke-width="1.4" stroke-linecap="round"/></g>` +
    `<g transform="translate(64 6) scale(-1 1) rotate(-22 22 40)"><path d="M10 30 C10 26 18 26 19 31 L22 40 C28 41 34 44 35 49 C35 52 32 53 28 53 H13 C10 53 9 51 9 48Z" fill="${u('shoe2')}" stroke="#0A2C58" stroke-width="1.2"/><path d="M9.6 49.6 H34.6" stroke="#fff" stroke-width="1.6"/><path d="M12 32 q3 -2 5 0" stroke="#A9CBF2" stroke-width="1.4" stroke-linecap="round"/></g>`),
  film: svg('film', lin('clap', [[0, '#4A4658'], [1, '#1E1B2A']]),
    shadow(32, 58, 22) + `<rect x="8" y="26" width="48" height="28" rx="4" fill="${u('clap')}" stroke="#0E0B1C" stroke-width="1.4"/><path d="M14 36 H50 M14 43 H38" stroke="#C9C2D8" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
    `<g transform="rotate(-14 8 26)"><rect x="8" y="14" width="48" height="10" rx="2.4" fill="#F4F6F9" stroke="#0E0B1C" stroke-width="1.4"/>${[0, 1, 2, 3].map((i) => `<path d="M${13 + i * 11} 14 l7 0 l-5 10 l-7 0Z" fill="#1E1B2A"/>`).join('')}</g><circle cx="11" cy="26" r="2.4" fill="#F5B820"/><path d="M40 47 l8 -5 v10Z" fill="#E01A3C"/>`),
  book: svg('book', lin('cover', [[0, '#3A7FCC'], [1, '#0E3F7D']]) + lin('pages', [[0, '#FFFFFF'], [1, '#E6DCC6']]),
    shadow(32, 57, 22) + `<path d="M6 16 C16 11 26 12 32 17 C38 12 48 11 58 16 V50 C48 45 38 46 32 51 C26 46 16 45 6 50Z" fill="${u('cover')}" stroke="#0A2C58" stroke-width="1.4"/><path d="M9 15.6 C17 12 26 13 32 18 V48 C26 44 17 43 9 46Z" fill="${u('pages')}"/><path d="M55 15.6 C47 12 38 13 32 18 V48 C38 44 47 43 55 46Z" fill="${u('pages')}"/><path d="M13 22 q8 -3 15 1 M13 28 q8 -3 15 1 M13 34 q8 -3 15 1 M36 23 q8 -4 15 -1 M36 29 q8 -4 15 -1 M36 35 q8 -4 15 -1" stroke="#B9AE98" stroke-width="1.2" stroke-linecap="round"/><path d="M44 12 V26 l3 -2.4 l3 2.4 V12Z" fill="#E01A3C"/>`),
  eye: svg('eye', rad('iris', [[0, '#8FC4EA'], [0.6, '#1B5FB0'], [1, '#0E3F7D']], 0.4, 0.35, 0.7) + lin('white', [[0, '#FFFFFF'], [1, '#DDE6F0']]),
    shadow(32, 54, 20) + `<path d="M4 32 C14 14 50 14 60 32 C50 50 14 50 4 32Z" fill="${u('white')}" stroke="#3A2412" stroke-width="1.8"/><circle cx="32" cy="32" r="11.6" fill="${u('iris')}" stroke="#0A2C58" stroke-width="1"/><circle cx="32" cy="32" r="5" fill="#15100A"/><circle cx="28" cy="27.6" r="3" fill="#fff"/><path d="M8 22 l-3 -5 M20 15 l-1.6 -6 M32 13 v-6 M44 15 l1.6 -6 M56 22 l3 -5" stroke="#3A2412" stroke-width="2" stroke-linecap="round"/>`),
  surati: svg('surati', SUN + lin('frame', [[0, '#F6D27A'], [0.5, '#C98A0C'], [1, '#8A5A08']], 1, 1) + lin('skyp', [[0, '#8FCBF2'], [1, '#E6F3FB']]),
    shadow(32, 59, 22) + `<path d="M32 6 l-7 8 h14Z" fill="#8A7A5C"/><rect x="7" y="12" width="50" height="42" rx="3" fill="${u('frame')}" stroke="#6A430A" stroke-width="1.2"/><rect x="12.5" y="17.5" width="39" height="31" fill="${u('skyp')}" stroke="#6A430A" stroke-width=".8"/><circle cx="43" cy="25" r="3.6" fill="${u('sun')}"/><path d="M12.5 48.5 L24 30 L31 40 L38 32 L51.5 48.5Z" fill="#6F8499"/><path d="M24 30 l-3 5 l3 -1 l2.4 2Z" fill="#fff"/><path d="M12.5 48.5 V44 q20 -6 39 0 V48.5Z" fill="#8DB565"/><path d="M9 14 H55" stroke="#FFF1C2" stroke-width="1.2" opacity=".8"/>`),
  eat_we: svg('eat_we', rad('plate', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6) + rad('meat', [[0, '#D98A54'], [0.6, '#A8552A'], [1, '#6E3012']]) + lin('steel', [[0, '#F4F6F9'], [1, '#9FB0C6']]),
    shadow(32, 58, 24) + `<circle cx="32" cy="36" r="21" fill="${u('plate')}" stroke="#A8987C" stroke-width="1.2"/><circle cx="32" cy="36" r="14" stroke="#D9D0BC" stroke-width="1"/>` +
    [[25, 32], [35, 31], [30, 41], [39, 40]].map(([x, y]) => `<rect x="${x - 4}" y="${y - 4.6}" width="8.6" height="9" rx="3" fill="${u('meat')}" stroke="#5A2610" stroke-width=".8"/>`).join('') +
    [-34, 0, 34].map((r) => `<g transform="rotate(${r} 32 36)"><path d="M32 4 V16 M29 4 V10 q0 3 3 3 q3 0 3 -3 V4" stroke="#5A6A80" stroke-width="2.6" stroke-linecap="round"/><path d="M32 4 V16 M29 4 V10 q0 3 3 3 q3 0 3 -3 V4" stroke="${u('steel')}" stroke-width="1.4" stroke-linecap="round"/></g>`).join('')),
  drink_we: svg('drink_we', lin('wineg', [[0, '#C4142F'], [1, '#7A0A1E']]),
    shadow(32, 58, 22) + [[-22, 18, 30], [0, 32, 24], [22, 46, 30]].map(([r, x, y]) => `<g transform="rotate(${r} ${x} ${y + 14})"><path d="M${x - 8} ${y - 10} H${x + 8} C${x + 8} ${y + 2} ${x + 4} ${y + 6} ${x} ${y + 6} C${x - 4} ${y + 6} ${x - 8} ${y + 2} ${x - 8} ${y - 10}Z" fill="#fff" fill-opacity=".75" stroke="#7F93AA" stroke-width="1.1"/><path d="M${x - 7.2} ${y - 4} H${x + 7.2} C${x + 6.6} ${y + 2} ${x + 3.4} ${y + 5} ${x} ${y + 5} C${x - 3.4} ${y + 5} ${x - 6.6} ${y + 2} ${x - 7.2} ${y - 4}Z" fill="${u('wineg')}"/><path d="M${x} ${y + 6} V${y + 20} M${x - 6} ${y + 21} H${x + 6}" stroke="#7F93AA" stroke-width="1.6" stroke-linecap="round"/><path d="M${x - 5.4} ${y - 8} v6" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/></g>`).join('') +
    `<path d="M24 9 l-2 -5 M32 7 v-5 M40 9 l2 -5" stroke="#F5B820" stroke-width="2" stroke-linecap="round"/>`),

  // ───────── как было ─────────
  sunny: svg('sunny', SUN, `<circle cx="32" cy="32" r="27" fill="#FFE680" opacity=".3"/>${Array.from({ length: 10 }, (_, i) => `<path d="M32 6 l3.4 9 h-6.8Z" fill="#F5B820" transform="rotate(${i * 36} 32 32)"/>`).join('')}<circle cx="32" cy="32" r="15" fill="${u('sun')}" stroke="#C98A0C" stroke-width="1.2"/><ellipse cx="26.5" cy="26" rx="5" ry="3" fill="#fff" opacity=".7" transform="rotate(-30 26.5 26)"/><path d="M26 35 q6 5 12 0" stroke="#A66B14" stroke-width="1.8" stroke-linecap="round"/><circle cx="27" cy="30" r="1.6" fill="#A66B14"/><circle cx="37" cy="30" r="1.6" fill="#A66B14"/>`),
  snowy: svg('snowy', lin('cld', [[0, '#FFFFFF'], [1, '#C6D6E8']]),
    `<path d="M14 36 C6 36 5 25 13 23 C13 13 27 10 31 19 C36 13 48 16 47 25 C56 25 57 36 49 36Z" fill="${u('cld')}" stroke="#7F93AA" stroke-width="1.4"/><ellipse cx="22" cy="20" rx="6" ry="3" fill="#fff" opacity=".9"/>` +
    [[16, 47, 1], [32, 51, 1.25], [48, 46, 1], [24, 58, 0.8], [41, 58, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#3A7FCC" stroke-width="1.5" stroke-linecap="round"><path d="M0 -4.6 V4.6 M-4 -2.3 L4 2.3 M-4 2.3 L4 -2.3"/></g>`).join('')),
  amindi: svg('amindi', SUN + lin('cld', [[0, '#FFFFFF'], [1, '#C6D6E8']]),
    `${Array.from({ length: 8 }, (_, i) => `<path d="M40 3 l2.6 7 h-5.2Z" fill="#F5B820" transform="rotate(${i * 45} 40 22)"/>`).join('')}<circle cx="40" cy="22" r="11.5" fill="${u('sun')}" stroke="#C98A0C" stroke-width="1.1"/>` +
    `<path d="M13 50 C5 50 4 39 12 37 C12 27 26 24 30 33 C35 27 47 30 46 39 C55 39 56 50 48 50Z" fill="${u('cld')}" stroke="#7F93AA" stroke-width="1.4"/><ellipse cx="21" cy="34" rx="6" ry="3" fill="#fff" opacity=".9"/>` +
    `<path d="M18 55 l-2 4 M30 55 l-2 4 M42 55 l-2 4" stroke="#3A7FCC" stroke-width="2" stroke-linecap="round"/>`),
  kargi: svg('kargi', rad('gold', [[0, '#FFF6C2'], [0.55, '#FFD23E'], [1, '#D08A0A']]) + lin('rib', [[0, '#3A7FCC'], [1, '#0E3F7D']]),
    shadow(32, 59, 16) + `<path d="M20 4 H30 L36 26 H26Z" fill="${u('rib')}"/><path d="M44 4 H34 L28 26 H38Z" fill="#E01A3C"/><circle cx="32" cy="38" r="18" fill="${u('gold')}" stroke="#8A5A08" stroke-width="1.4"/><circle cx="32" cy="38" r="13" stroke="#C98A0C" stroke-width="1"/><path d="M32 27.6 l3.2 6.6 l7.2 1 l-5.2 5 l1.2 7.2 L32 44 l-6.4 3.4 l1.2 -7.2 l-5.2 -5 l7.2 -1Z" fill="#fff" stroke="#C98A0C" stroke-width=".8"/><ellipse cx="24.6" cy="28.6" rx="5" ry="2.6" fill="#fff" opacity=".7" transform="rotate(-36 24.6 28.6)"/>`),
  tsudi: svg('tsudi', lin('grey', [[0, '#B9C2CC'], [1, '#6F7F94']]),
    `<path d="M14 36 C6 36 5 25 13 23 C13 13 27 10 31 19 C36 13 48 16 47 25 C56 25 57 36 49 36Z" fill="${u('grey')}" stroke="#4A5668" stroke-width="1.4"/><ellipse cx="22" cy="20" rx="6" ry="3" fill="#fff" opacity=".45"/><path d="M24 30 q7 -5 14 0" stroke="#3A4454" stroke-width="1.8" stroke-linecap="round"/><circle cx="25" cy="24.6" r="1.6" fill="#3A4454"/><circle cx="37" cy="24.6" r="1.6" fill="#3A4454"/>` +
    `<path d="M16 42 l-3 9 M26 42 l-3 9 M36 42 l-3 9 M46 42 l-3 9 M21 52 l-2 6 M41 52 l-2 6" stroke="#3A7FCC" stroke-width="2.2" stroke-linecap="round"/>`),
  very: svg('very', rad('gold', [[0, '#FFF6C2'], [0.55, '#FFD23E'], [1, '#D08A0A']]),
    shadow(32, 58, 22) + [[14, 40, 0.8, -14], [32, 26, 1.25, 0], [50, 40, 0.8, 14]].map(([x, y, s, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 -13 l4 8.4 l9.2 1.2 l-6.7 6.4 l1.7 9.1 L0 7.6 l-8.2 4.5 l1.7 -9.1 l-6.7 -6.4 l9.2 -1.2Z" fill="${u('gold')}" stroke="#8A5A08" stroke-width="1.1" stroke-linejoin="round"/><path d="M-4 -4 l2.4 -5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></g>`).join('') +
    `<path d="M32 50 v6 M22 52 l-3 5 M42 52 l3 5" stroke="#F5B820" stroke-width="2" stroke-linecap="round"/>`),
  lamazi: svg('lamazi', rad('petal', [[0, '#FFD6DE'], [0.6, '#F0506C'], [1, '#B4142F']], 0.5, 0.8, 0.9) + rad('core', [[0, '#FFF6C2'], [1, '#F0A012']]) + lin('stem', [[0, '#7DB36B'], [1, '#3E7A3A']]),
    shadow(32, 59, 14) + `<path d="M32 58 C31 48 33 42 32 34" stroke="${u('stem')}" stroke-width="3.4" stroke-linecap="round"/><path d="M32 50 C24 50 19 45 18 40 C25 40 30 43 32 50Z" fill="${u('stem')}"/><path d="M33 46 C40 45 44 41 45 36 C39 37 34 40 33 46Z" fill="${u('stem')}"/>` +
    Array.from({ length: 7 }, (_, i) => `<ellipse cx="32" cy="11" rx="6.4" ry="10" fill="${u('petal')}" stroke="#8E1024" stroke-width=".8" transform="rotate(${i * 51.43} 32 24)"/>`).join('') + `<circle cx="32" cy="24" r="6.4" fill="${u('core')}" stroke="#A66B14" stroke-width=".9"/><circle cx="30" cy="22" r="1.8" fill="#fff" opacity=".8"/>`),
  saintereso: svg('saintereso', rad('lens', [[0, '#FFFFFF'], [0.6, '#CFE6FA'], [1, '#8FC4EA']]) + lin('hand', [[0, '#B9573B'], [1, '#6E2A14']]) + lin('pages', [[0, '#FFFFFF'], [1, '#E6DCC6']]),
    shadow(30, 58, 22) + `<path d="M6 28 L30 22 L54 28 V52 L30 46 L6 52Z" fill="${u('pages')}" stroke="#8A7A5C" stroke-width="1.2"/><path d="M30 22 V46" stroke="#B9AE98" stroke-width="1.2"/><path d="M10 33 l15 -3.6 M10 39 l15 -3.6 M35 29.6 l15 3.6 M35 35.6 l15 3.6" stroke="#C9BDA6" stroke-width="1.4" stroke-linecap="round"/>` +
    `<path d="M44 40 L57 55" stroke="#3A2412" stroke-width="7" stroke-linecap="round"/><path d="M44 40 L57 55" stroke="${u('hand')}" stroke-width="4.4" stroke-linecap="round"/><circle cx="35" cy="29" r="14" fill="${u('lens')}" fill-opacity=".85" stroke="#3A2412" stroke-width="3.4"/><circle cx="35" cy="29" r="14" stroke="#F5B820" stroke-width="1.4"/><path d="M26.6 24 q3 -6 9 -6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M33 34 l2.6 -10 l2.6 10 M28.6 27.6 h13" stroke="#F5B820" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`),
}

// ───────── составные картинки: «фото» (вид + герои + предмет) и значки с меткой ─────────
const put = (key: string, x: number, y: number, w: number, h = w) => nest(ART[key], x, y, w, h)
const photo = (name: string, bg: string, ...over: string[]) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="pw-${name}">${put(bg, 0, 0, 64)}${over.join('')}</svg>`
ART.pal = svg('pal', SKINS, shadow(32, 60, 14) + pal(32, 20, 1.5, '#3A2412', '#E01A3C', 'a'))
Object.assign(ART, {
  ph_friends_sea: photo('ph_friends_sea', 'sea', put('friends', 12, 22, 40)),
  ph_friends_mta: photo('ph_friends_mta', 'mta', put('friends', 12, 22, 40)),
  ph_friends_kut: photo('ph_friends_kut', 'kut', put('friends', 14, 26, 36)),
  ph_gang_sea: photo('ph_gang_sea', 'sea', put('gang', 10, 18, 44)),
  ph_solo_sea: photo('ph_solo_sea', 'sea', put('solo', 14, 20, 40)),
  ph_solo_home: photo('ph_solo_home', 'saxli', put('solo', 22, 26, 36)),
  ph_solo_kino: photo('ph_solo_kino', 'kino', put('solo', 16, 24, 38)),
  ph_pal_sea: photo('ph_pal_sea', 'sea', put('pal', 16, 22, 38)),
  ph_pal_home: photo('ph_pal_home', 'saxli', put('pal', 24, 26, 34)),
  ph_sea_sunny: photo('ph_sea_sunny', 'sea', put('sunny', 34, 2, 28)),
  ph_mta_snowy: photo('ph_mta_snowy', 'mta', `<rect x="2" y="2" width="60" height="60" rx="11" fill="#DCE8F5" opacity=".45"/>`, put('snowy', 2, 0, 34)),
  warm_day: photo('warm_day', 'vil', put('sunny', 34, 2, 28)),
  play_we: svg('play_we', SKINS, put('ball', 2, 14, 44) + put('gang', 30, 0, 34)),
})
