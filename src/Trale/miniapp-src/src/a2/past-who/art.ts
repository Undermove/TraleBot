// Объёмные картинки модуля «Кто это сделал» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Свет сверху-слева, градиенты, блик, тёплая тень под предметом, тонкий контур в цвет предмета. Эмодзи нет.
// Импортов нет намеренно: файл грузится в общем бандле. id градиентов — с префиксом pw-<картинка>-.

type Stops = [number, string][]

const art = (name: string, defs: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="${name}"><defs>${defs}</defs>${body}</svg>`

const lin = (id: string, stops: Stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: Stops, cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".22"/>`

const INK = '#2A1F18'
const n1 = (v: number) => Math.round(v * 10) / 10

// ── общие детали ─────────────────────────────────────────────────────────────

// стрелка с белой подложкой: читается на любом фоне
const arrow = (x1: number, y1: number, x2: number, y2: number, c: string, dark: string, w = 4.2) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.1
  const bx = x2 - Math.cos(a) * h, by = y2 - Math.sin(a) * h
  const nx = -Math.sin(a) * h * 0.78, ny = Math.cos(a) * h * 0.78
  const head = `M${n1(x2)} ${n1(y2)} L${n1(bx + nx)} ${n1(by + ny)} L${n1(bx - nx)} ${n1(by - ny)} Z`
  const line = `M${x1} ${y1} L${n1(bx)} ${n1(by)}`
  return `<path d="${line}" stroke="#FFFFFF" stroke-width="${w + 2.6}" stroke-linecap="round"/><path d="${head}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<path d="${line}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${head}" fill="${c}" stroke="${dark}" stroke-width=".8" stroke-linejoin="round"/>`
}

// знак вопроса контуром (не шрифтом)
const qmark = (x: number, y: number, s: number, c: string, dark: string) => {
  const d = 'M-4.6 -5 C-4.6 -11.6 4.6 -11.6 4.6 -5.4 C4.6 -1.4 0 -1.6 0 3'
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}" stroke="${dark}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="8.4" r="2.9" fill="${dark}"/>` +
    `<path d="${d}" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="8.4" r="1.9" fill="${c}"/></g>`
}

// искорка-четырёхлучевик
const spark = (x: number, y: number, r: number, c = '#F5B820', dark = '#B9861A') =>
  `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${c}" stroke="${dark}" stroke-width=".6" stroke-linejoin="round"/>`

// ── медальоны с портретами ───────────────────────────────────────────────────

// ободок-жетон + круглый фон + бюст внутри (обрезан по кругу)
const tokenParts = (name: string, rim: [string, string, string], bg: [string, string], inner: string, defs = ''): [string, string] => [
  lin(`pw-${name}-rim`, [[0, rim[0]], [0.5, rim[1]], [1, rim[2]]], 1, 1) +
  rad(`pw-${name}-bg`, [[0, bg[0]], [1, bg[1]]], 0.4, 0.3, 0.85) +
  `<clipPath id="pw-${name}-clip"><circle cx="32" cy="31" r="23.6"/></clipPath>` + defs,
  shadow(32, 60, 20) +
  `<circle cx="32" cy="31" r="29" fill="url(#pw-${name}-rim)" stroke="${rim[2]}" stroke-width="1.2"/>` +
  `<circle cx="32" cy="31" r="24.2" fill="url(#pw-${name}-bg)" stroke="${rim[2]}" stroke-width="1"/>` +
  `<g clip-path="url(#pw-${name}-clip)">${inner}</g>` +
  `<circle cx="32" cy="31" r="23.2" stroke="${INK}" stroke-width="1.6" opacity=".1"/>` +
  `<path d="M7.1 21.9 A26.5 26.5 0 0 1 27.4 4.9" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` +
  `<path d="M56 41 A26.5 26.5 0 0 1 40 56" stroke="${rim[2]}" stroke-width="2" stroke-linecap="round" opacity=".45"/>`,
]
const token = (name: string, rim: [string, string, string], bg: [string, string], inner: string, defs = '') =>
  art(name, ...tokenParts(name, rim, bg, inner, defs))

const GOLD: [string, string, string] = ['#FFE58A', '#F5B820', '#A9740E']
const ROSE: [string, string, string] = ['#FFD9A8', '#EE9A4A', '#9C5516']
const SILVER: [string, string, string] = ['#F4F1EA', '#C9C2B4', '#7C7466']
const COPPER: [string, string, string] = ['#FFD0A8', '#DE8A52', '#8E4A20']

const SKIN = '#F6CDA4', SKIN_D = '#B97848'

interface Bust { top: string; topDark: string; back?: string; front?: string; face?: string; over?: string; skin?: string }

// человек: волосы сзади → плечи → шея → голова → лицо → волосы спереди → детали
const bust = (name: string, b: Bust) => {
  const skin = b.skin ?? SKIN
  return (b.back ?? '') +
    `<path d="M8 62 C8 48 18 42.5 32 42.5 C46 42.5 56 48 56 62 Z" fill="url(#pw-${name}-top)" stroke="${b.topDark}" stroke-width="1.1"/>` +
    `<path d="M27.6 35 h8.8 v8 q-4.4 3.6 -8.8 0 Z" fill="${skin}" stroke="${SKIN_D}" stroke-width=".9"/>` +
    `<path d="M27.6 38.5 q4.4 2.6 8.8 0" stroke="${SKIN_D}" stroke-width="1.6" opacity=".35"/>` +
    `<circle cx="22.4" cy="28.5" r="2.1" fill="${skin}" stroke="${SKIN_D}" stroke-width=".8"/><circle cx="41.6" cy="28.5" r="2.1" fill="${skin}" stroke="${SKIN_D}" stroke-width=".8"/>` +
    `<ellipse cx="32" cy="27" rx="9.6" ry="10.6" fill="${skin}" stroke="${SKIN_D}" stroke-width="1"/>` +
    `<circle cx="25.8" cy="31.4" r="2" fill="#F2A7B0" opacity=".6"/><circle cx="38.2" cy="31.4" r="2" fill="#F2A7B0" opacity=".6"/>` +
    (b.face ?? `<circle cx="28.2" cy="28" r="1.3" fill="${INK}"/><circle cx="35.8" cy="28" r="1.3" fill="${INK}"/>` +
      `<path d="M28.6 32.2 q3.4 2.8 6.8 0" stroke="#8A3B2A" stroke-width="1.3" stroke-linecap="round"/>`) +
    (b.front ?? '') + (b.over ?? '')
}
const topGrad = (name: string, a: string, b: string) => lin(`pw-${name}-top`, [[0, a], [1, b]])
const EYES = `<circle cx="28.2" cy="28" r="1.3" fill="${INK}"/><circle cx="35.8" cy="28" r="1.3" fill="${INK}"/>`

// ── предметы-заготовки ───────────────────────────────────────────────────────

// латунный ключ: головка-кольцо в (0,0), стержень вправо, бородка вверх
const keyDefs = (name: string) => lin(`pw-${name}-metal`, [[0, '#FFE9A0'], [0.5, '#E3A92C'], [1, '#9A6A12']])
const keyShape = (name: string, transform: string) =>
  `<g transform="${transform}" stroke="#7A5210" stroke-width="1" stroke-linejoin="round">` +
  `<path d="M26 -2 v-6.5 h3.2 v3 h2.6 v-4.5 h3.2 v8 Z" fill="url(#pw-${name}-metal)"/>` +
  `<rect x="6" y="-2.4" width="30" height="4.8" rx="1.6" fill="url(#pw-${name}-metal)"/>` +
  `<path fill-rule="evenodd" d="M-8.5 0 a8.5 8.5 0 1 0 17 0 a8.5 8.5 0 1 0 -17 0 Z M-3.6 0 a3.6 3.6 0 1 1 7.2 0 a3.6 3.6 0 1 1 -7.2 0 Z" fill="url(#pw-${name}-metal)"/>` +
  `<path d="M-5.6 -3.4 A6.4 6.4 0 0 1 1 -6.3 M9 -1 H33" stroke="#FFF8D8" stroke-width="1.2" stroke-linecap="round" opacity=".9"/></g>`

// телефон: корпус + светящийся экран
const phoneDefs = (name: string) =>
  lin(`pw-${name}-body`, [[0, '#4A5564'], [1, '#161B22']], 1, 1) +
  lin(`pw-${name}-screen`, [[0, '#D8F3FF'], [0.5, '#5DB0F0'], [1, '#1B5FB0']], 0.6, 1)
const phoneShape = (name: string, transform: string) =>
  `<g transform="${transform}"><rect x="18.5" y="5" width="27" height="51" rx="5.5" fill="url(#pw-${name}-body)" stroke="#0E1217" stroke-width="1.1"/>` +
  `<rect x="21" y="8.5" width="22" height="44" rx="3.2" fill="url(#pw-${name}-screen)"/>` +
  `<rect x="28.5" y="9.8" width="7" height="2" rx="1" fill="#161B22"/>` +
  [[24.5, 17, '#FFFFFF'], [34.5, 17, '#F5B820'], [24.5, 27, '#E01A3C'], [34.5, 27, '#FFFFFF'], [24.5, 37, '#3E8E41'], [34.5, 37, '#FFFFFF']].map(([x, y, c]) =>
    `<rect x="${x}" y="${y}" width="5.6" height="5.6" rx="1.6" fill="${c}" opacity=".92"/>`).join('') +
  `<path d="M21 30 L37 8.5 H43 V12 L21 42 Z" fill="#FFFFFF" opacity=".22"/>` +
  `<path d="M20.4 12 V40" stroke="#9AA6B6" stroke-width="1" stroke-linecap="round" opacity=".8"/></g>`

const WOOD = (id: string) => lin(id, [[0, '#DDA66C'], [0.55, '#B97A3E'], [1, '#7E4A20']])
const WOOD_D = '#5A3214'

// окно: рама и подоконник общие, створки — открыты (небо и море) или закрыты (стекло с отражением)
const windowArt = (name: string, open: boolean) => art(name,
  WOOD(`pw-${name}-wood`) +
  lin(`pw-${name}-sky`, [[0, '#7CC8F2'], [1, '#E4F5FC']]) +
  lin(`pw-${name}-sea`, [[0, '#3C9AD6'], [1, '#1B5FB0']]) +
  lin(`pw-${name}-glass`, [[0, '#E6F6FD'], [0.5, '#A9D6EC'], [1, '#7DB4D0']], 1, 1),
  shadow(32, 59, 26) +
  `<rect x="9" y="5" width="46" height="47" rx="2.2" fill="url(#pw-${name}-wood)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
  (open
    ? `<rect x="13" y="9" width="38" height="26" fill="url(#pw-${name}-sky)"/><rect x="13" y="34" width="38" height="14" fill="url(#pw-${name}-sea)"/>` +
      `<circle cx="40" cy="19" r="5" fill="#FFD84A" stroke="#E0A21A" stroke-width=".8"/>` +
      `<path d="M17 24 q2 -4 6 -3 q3 -4 7 0 q4 0 4 3 Z" fill="#FFFFFF" opacity=".95"/>` +
      `<path d="M15 39 q4 -2 8 0 M28 43 q4 -2 8 0 M38 38 q4 -2 8 0" stroke="#D8F0FB" stroke-width="1.1" stroke-linecap="round"/>` +
      `<rect x="13" y="9" width="38" height="39" stroke="${WOOD_D}" stroke-width="1"/>`
    : `<rect x="13" y="9" width="38" height="39" fill="url(#pw-${name}-glass)" stroke="${WOOD_D}" stroke-width="1"/>` +
      `<path d="M15 30 L27 10 H31 V14 L15 40 Z M34 44 L49 20 V30 L40 46 H34 Z" fill="#FFFFFF" opacity=".55"/>` +
      `<rect x="30" y="9" width="4" height="39" fill="url(#pw-${name}-wood)" stroke="${WOOD_D}" stroke-width=".9"/>` +
      `<path d="M13 27 H30 M34 27 H51" stroke="${WOOD_D}" stroke-width="2.4"/><path d="M13 26.4 H30 M34 26.4 H51" stroke="#D9A066" stroke-width="1"/>` +
      `<rect x="30.9" y="25" width="2.2" height="6" rx="1.1" fill="#F5C84A" stroke="#8A6410" stroke-width=".7"/>`) +
  `<rect x="5" y="50.5" width="54" height="6.5" rx="2" fill="url(#pw-${name}-wood)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
  `<path d="M7 52.2 H57" stroke="#F3CF9E" stroke-width="1.2" stroke-linecap="round"/>` +
  (open
    ? `<path d="M13 9 L3 4.5 V54 L13 48 Z" fill="url(#pw-${name}-glass)" opacity=".9" stroke="${WOOD_D}" stroke-width="1"/><path d="M11 11.5 L5 8.6 V50 L11 46.5 Z" stroke="#B97A3E" stroke-width="2"/>` +
      `<path d="M51 9 L61 4.5 V54 L51 48 Z" fill="url(#pw-${name}-glass)" opacity=".9" stroke="${WOOD_D}" stroke-width="1"/><path d="M53 11.5 L59 8.6 V50 L53 46.5 Z" stroke="#B97A3E" stroke-width="2"/>` +
      `<path d="M6 30 L10 16 M54.5 34 L58 20" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`
    : '') +
  `<path d="M10.6 20 V7.4 H26" stroke="#F8DDB4" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`)

// дверь в раме: закрыта (филёнки, латунная ручка) или приоткрыта (свет из проёма)
const doorArt = (name: string, open: boolean) => art(name,
  WOOD(`pw-${name}-wood`) +
  lin(`pw-${name}-frame`, [[0, '#A8703A'], [1, '#6A3C16']]) +
  lin(`pw-${name}-light`, [[0, '#FFFBE0'], [1, '#FFD45A']]) +
  rad(`pw-${name}-knob`, [[0, '#FFF3B8'], [0.6, '#F0B429'], [1, '#8A6410']]),
  shadow(32, 59, 25) +
  (open ? `<path d="M34 57 H47 L60 62.5 H36 Z" fill="#FFE27A" opacity=".75"/>` : '') +
  `<path d="M13 57 V6 Q13 3 16 3 H48 Q51 3 51 6 V57 Z" fill="url(#pw-${name}-frame)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
  (open
    ? `<rect x="18" y="8" width="28" height="49" fill="url(#pw-${name}-light)" stroke="${WOOD_D}" stroke-width="1"/>` +
      `<path d="M36 12 L44 30 M39 10 L45 18" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M18 8 L35 4 V61.5 L18 57 Z" fill="url(#pw-${name}-wood)" stroke="${WOOD_D}" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<path d="M21 12.5 L32 10 V29 L21 30 Z M21 34.5 L32 34 V55.5 L21 53 Z" fill="#8E5626" opacity=".55" stroke="${WOOD_D}" stroke-width=".8"/>` +
      `<path d="M19.4 11 V54" stroke="#F3CF9E" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>` +
      `<circle cx="31.6" cy="32.2" r="2.3" fill="url(#pw-${name}-knob)" stroke="#7A5210" stroke-width=".8"/>`
    : `<rect x="18" y="8" width="28" height="49" fill="url(#pw-${name}-wood)" stroke="${WOOD_D}" stroke-width="1"/>` +
      `<rect x="21.5" y="12" width="21" height="17" rx="1.2" fill="#8E5626" opacity=".5" stroke="${WOOD_D}" stroke-width=".8"/>` +
      `<rect x="21.5" y="34" width="21" height="19" rx="1.2" fill="#8E5626" opacity=".5" stroke="${WOOD_D}" stroke-width=".8"/>` +
      `<path d="M22.6 28 V13.2 H41" stroke="#F3CF9E" stroke-width="1" opacity=".8"/><path d="M22.6 52 V35.2 H41" stroke="#F3CF9E" stroke-width="1" opacity=".8"/>` +
      `<rect x="38.4" y="28" width="5" height="8" rx="1.6" fill="#C99A2A" stroke="#7A5210" stroke-width=".7"/>` +
      `<circle cx="40.9" cy="31.4" r="2.6" fill="url(#pw-${name}-knob)" stroke="#7A5210" stroke-width=".8"/>` +
      `<path d="M19.6 10 V55" stroke="#F3CF9E" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`) +
  `<path d="M14.8 30 V6.4 Q14.8 4.8 16.6 4.8 H34" stroke="#E0B07A" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`)

// след ботинка: носок вверх (up) или к зрителю
const print = (x: number, y: number, s: number, up: boolean) =>
  `<g transform="translate(${x} ${y}) scale(${s} ${up ? s : -s})" fill="#4A2E1A" opacity=".85"><ellipse cx="0" cy="-2" rx="2.6" ry="3.8"/><ellipse cx="0" cy="4.4" rx="1.9" ry="1.8"/></g>`

// открытая дверь изнутри, пол и следы: out — ушёл (следы к двери, стрелка наружу), иначе пришёл
const walkArt = (name: string, out: boolean) => art(name,
  WOOD(`pw-${name}-wood`) +
  lin(`pw-${name}-frame`, [[0, '#A8703A'], [1, '#6A3C16']]) +
  lin(`pw-${name}-sky`, [[0, '#8FD3F7'], [1, '#FFF6CF']]) +
  lin(`pw-${name}-floor`, [[0, '#D9B27C'], [1, '#F3DDB4']]),
  `<path d="M3 62 L15 39 H45 L53 62 Z" fill="url(#pw-${name}-floor)" stroke="#A8824E" stroke-width="1"/>` +
  `<path d="M21 39 H41 L47 62 H15 Z" fill="#FFF3C0" opacity=".6"/>` +
  `<path d="M15 40 V5 Q15 2.5 17.5 2.5 H42.5 Q45 2.5 45 5 V40 Z" fill="url(#pw-${name}-frame)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
  `<rect x="19.5" y="6.5" width="21" height="33.5" fill="url(#pw-${name}-sky)" stroke="${WOOD_D}" stroke-width="1"/>` +
  `<path d="M19.5 40 V33 Q26 27 33 31 Q37 28 40.5 30 V40 Z" fill="#6FB25A" stroke="#3E7A34" stroke-width=".8"/>` +
  `<circle cx="34.5" cy="14" r="3.2" fill="#FFD84A"/>` +
  `<path d="M19.5 6.5 L7 2.5 V46 L19.5 40 Z" fill="url(#pw-${name}-wood)" stroke="${WOOD_D}" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M16.8 9.5 L9.6 7.4 V22 L16.8 22.6 Z M16.8 26.5 L9.6 26.5 V41 L16.8 37.8 Z" fill="#8E5626" opacity=".5" stroke="${WOOD_D}" stroke-width=".7"/>` +
  `<circle cx="10.6" cy="24.4" r="1.7" fill="#F5C84A" stroke="#7A5210" stroke-width=".7"/>` +
  [[26, 57.5, 1], [35.5, 53, 0.86], [28, 48, 0.72], [34, 44, 0.6]].map(([x, y, s]) => print(x, y, s, out)).join('') +
  (out ? arrow(57, 56, 57, 22, '#1B5FB0', '#0E3A70', 4.6) : arrow(57, 22, 57, 56, '#3E8E41', '#245C28', 4.6)))

// домик: стены, рубиновая крыша, дверь и окошко; локально 32×42, дверь по x = doorX
const houseDefs = (name: string) =>
  lin(`pw-${name}-wall`, [[0, '#FFF8EA'], [1, '#E6D2AE']]) +
  lin(`pw-${name}-roof`, [[0, '#F2566E'], [1, '#A80F2A']]) +
  lin(`pw-${name}-hdoor`, [[0, '#C98B52'], [1, '#7A4A22']])
const house = (name: string, transform: string, doorX: number, winX: number) =>
  `<g transform="${transform}"><rect x="22" y="3" width="5" height="10" fill="#C9A27A" stroke="#7A5A3A" stroke-width=".9"/>` +
  `<rect x="0" y="17" width="32" height="25" fill="url(#pw-${name}-wall)" stroke="#9C8358" stroke-width="1.1"/>` +
  `<path d="M0 19.5 H32" stroke="#B59A68" stroke-width="2" opacity=".45"/>` +
  `<path d="M-5 19 L16 1 L37 19 Z" fill="url(#pw-${name}-roof)" stroke="#7A0A1E" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M-1 17 L16 3.6" stroke="#FFB3BF" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>` +
  `<rect x="${doorX}" y="25" width="9.5" height="17" rx="1" fill="url(#pw-${name}-hdoor)" stroke="${WOOD_D}" stroke-width="1"/>` +
  `<circle cx="${doorX + 7.2}" cy="34" r="1" fill="#F5C84A"/>` +
  `<rect x="${winX}" y="24" width="9" height="9" rx="1" fill="#9FD3F0" stroke="#1B5FB0" stroke-width="1.1"/>` +
  `<path d="M${winX + 4.5} 24 v9 M${winX} 28.5 h9" stroke="#1B5FB0" stroke-width=".9"/></g>`

// полка на кронштейнах
const shelfDefs = (name: string) => WOOD(`pw-${name}-wood`)
const shelf = (name: string) =>
  `<path d="M12 52 v8.5 l9 -8.5 Z M52 52 v8.5 l-9 -8.5 Z" fill="#8E5626" stroke="${WOOD_D}" stroke-width="1" stroke-linejoin="round"/>` +
  `<rect x="4" y="46" width="56" height="6.5" rx="1.8" fill="url(#pw-${name}-wood)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
  `<path d="M6.5 47.8 H57.5" stroke="#F3CF9E" stroke-width="1.2" stroke-linecap="round"/>`

// эмалевый значок: рубин, золотой ободок, белые буквы
const badge = (name: string, letters: string, size: number, y: number) => art(name,
  lin(`pw-${name}-rim`, [[0, '#FFE58A'], [0.5, '#F5B820'], [1, '#A9740E']], 1, 1) +
  rad(`pw-${name}-enamel`, [[0, '#FF5C78'], [0.55, '#E01A3C'], [1, '#8E0A22']], 0.36, 0.28, 0.9),
  shadow(32, 60, 20) +
  `<circle cx="32" cy="31" r="29" fill="url(#pw-${name}-rim)" stroke="#A9740E" stroke-width="1.2"/>` +
  `<circle cx="32" cy="31" r="24.6" fill="url(#pw-${name}-enamel)" stroke="#7A0A1E" stroke-width="1"/>` +
  `<text x="32.8" y="${y + 1}" font-family="'Noto Sans Georgian', system-ui, sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="#7A0A1E" opacity=".6">${letters}</text>` +
  `<text x="32" y="${y}" font-family="'Noto Sans Georgian', system-ui, sans-serif" font-weight="800" font-size="${size}" text-anchor="middle" fill="#FFFFFF">${letters}</text>` +
  `<path d="M11 27 C13 16 23 9 35 9.4 C26 12.5 17 18.5 11 27 Z" fill="#FFFFFF" opacity=".38"/>` +
  `<path d="M7.1 21.9 A26.5 26.5 0 0 1 27.4 4.9" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`)

// ладонь пальцами вверх (локально, большой палец справа) с рукавом
const palm = (transform: string) => {
  const shape = (w: number) =>
    `<path d="M-4.6 -3 V-10 M-1.5 -3 V-12 M1.6 -3 V-11.4 M4.7 -3 V-8.6 M6.6 3 L10.4 -1.6" stroke-width="${w}" stroke-linecap="round"/>`
  return `<g transform="${transform}"><rect x="-5.6" y="9" width="11.2" height="16" rx="2" fill="#1B5FB0" stroke="#0E3A70" stroke-width="1"/>` +
    `<rect x="-6.6" y="8" width="13.2" height="4.4" rx="2" fill="#FDF6EA" stroke="#B9A888" stroke-width=".8"/>` +
    `<g stroke="${SKIN_D}">${shape(4.4)}</g><rect x="-6.6" y="-4.6" width="13.4" height="13.6" rx="4.4" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1"/>` +
    `<g stroke="${SKIN}">${shape(2.6)}</g><path d="M-2.6 3.4 q3 2.4 6 -.6" stroke="${SKIN_D}" stroke-width=".9" stroke-linecap="round" opacity=".7"/></g>`
}

// ── картинки ─────────────────────────────────────────────────────────────────

const heDefs = topGrad('he', '#9AA0A6', '#6E747B')
const heParts = tokenParts('he', SILVER, ['#FFF6E2', '#EBD9B4'], bust('he', {
  top: '', topDark: '#4C5157',
  front: `<path d="M22.3 26 C21.5 17.5 26.5 15 32 15 C37.5 15 42.5 17.5 41.7 26 C40 21.5 36 20 32 20 C28 20 24 21.5 22.3 26 Z" fill="#5A4030" stroke="#33241C" stroke-width=".9"/>`,
}), heDefs)

export const ART: Record<string, string> = {
  // ── кто ──
  // кот: серый полосатый, розовые уши и нос, синий ошейник с бубенчиком
  cat: token('cat', GOLD, ['#FFF3D6', '#F3D9A4'],
    `<path d="M10 62 C10 50 20 45 32 45 C44 45 54 50 54 62 Z" fill="url(#pw-cat-fur)" stroke="#565B61" stroke-width="1.1"/>` +
    `<path d="M19 25 L17.5 9.5 L29 18 Z M45 25 L46.5 9.5 L35 18 Z" fill="url(#pw-cat-fur)" stroke="#565B61" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M20.6 20 L20 13.4 L25.4 17.6 Z M43.4 20 L44 13.4 L38.6 17.6 Z" fill="#F2A7B0"/>` +
    `<ellipse cx="32" cy="30" rx="14.6" ry="12" fill="url(#pw-cat-fur)" stroke="#565B61" stroke-width="1.1"/>` +
    `<ellipse cx="32" cy="35" rx="7" ry="5" fill="#EEF0F1" opacity=".9"/>` +
    `<path d="M32 18.4 V23 M27.6 19.2 L28.6 23 M36.4 19.2 L35.4 23 M17.8 29 H21.6 M18.6 33 L22 32 M46.2 29 H42.4 M45.4 33 L42 32" stroke="#565B61" stroke-width="1.5" stroke-linecap="round"/>` +
    `<ellipse cx="26.4" cy="28.6" rx="2" ry="2.6" fill="${INK}"/><ellipse cx="37.6" cy="28.6" rx="2" ry="2.6" fill="${INK}"/>` +
    `<circle cx="25.8" cy="27.6" r=".8" fill="#FFFFFF"/><circle cx="37" cy="27.6" r=".8" fill="#FFFFFF"/>` +
    `<path d="M30.2 32.4 h3.6 l-1.8 2.2 Z" fill="#F2A7B0" stroke="#C9707C" stroke-width=".6" stroke-linejoin="round"/>` +
    `<path d="M32 34.6 q-2 2.6 -4.2 1 M32 34.6 q2 2.6 4.2 1" stroke="#565B61" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M21 43.4 Q32 48.6 43 43.4 V47 Q32 52.4 21 47 Z" fill="#1B5FB0" stroke="#0E3A70" stroke-width=".9"/>` +
    `<circle cx="32" cy="50.4" r="2.6" fill="#F5B820" stroke="#A9740E" stroke-width=".8"/>`,
    rad('pw-cat-fur', [[0, '#B9BEC3'], [0.6, '#9AA0A6'], [1, '#6E747B']], 0.38, 0.28, 0.9)),

  // мама: тёмные волосы в пучок, горчичная шаль
  mom: token('mom', ROSE, ['#FFE9EC', '#F6C3CB'], bust('mom', {
    top: '', topDark: '#8A6410',
    back: `<circle cx="32" cy="11.6" r="6" fill="#3A2A22" stroke="#1E1410" stroke-width="1"/><ellipse cx="32" cy="25" rx="11.6" ry="11.8" fill="#3A2A22" stroke="#1E1410" stroke-width="1"/>`,
    front: `<path d="M22.3 27 C21.6 18.6 26.6 15.6 32 16.2 C37.4 15.6 42.4 18.6 41.7 27 C40.4 22 36.6 20 32 21 C27.4 20 23.6 22 22.3 27 Z" fill="#3A2A22" stroke="#1E1410" stroke-width=".9"/>` +
      `<path d="M29 12 q3 -2.4 6 0 M26.6 18.6 q2.4 -1.6 4.6 -1.4" stroke="#8C7B70" stroke-width="1" stroke-linecap="round"/>`,
    over: `<path d="M19 45.6 L32 55 L45 45.6 M14 50 L26 59 M50 50 L38 59" stroke="#8A6410" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M26.6 43.6 L32 49.4 L37.4 43.6" stroke="#FFE08A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="22.4" cy="31.6" r="1.1" fill="#F5B820" stroke="#A9740E" stroke-width=".5"/><circle cx="41.6" cy="31.6" r="1.1" fill="#F5B820" stroke="#A9740E" stroke-width=".5"/>`,
  }), topGrad('mom', '#F0BE3C', '#C28A12')),

  // Нино: тёмное каре с чёлкой, коралловый топ
  nino: token('nino', GOLD, ['#E6F4FF', '#B4D6F2'], bust('nino', {
    top: '', topDark: '#8E0A22',
    back: `<path d="M18.6 35 C16 18 24 12.4 32 12.4 C40 12.4 48 18 45.4 35 C45.6 39.4 42 40 39.6 38.6 L39.6 26 L24.4 26 L24.4 38.6 C22 40 18.4 39.4 18.6 35 Z" fill="#33241C" stroke="#17100C" stroke-width="1"/>`,
    front: `<path d="M22 25.6 C22.4 16.6 41.6 16.6 42 25.6 C36.6 22.6 27.4 22.6 22 25.6 Z" fill="#33241C" stroke="#17100C" stroke-width=".9"/>` +
      `<path d="M21 30 C19.6 22 22.6 16.6 28 14.6" stroke="#6A5040" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>`,
    over: `<path d="M26 43.4 Q32 49 38 43.4" stroke="#FF8FA0" stroke-width="1.6" stroke-linecap="round"/>`,
  }), topGrad('nino', '#F4506A', '#C01030')),

  // мальчик: синяя кепка козырьком вбок, веснушки, полосатая футболка
  boy: token('boy', GOLD, ['#EAF7E4', '#BFE0B4'], bust('boy', {
    top: '', topDark: '#A9740E',
    back: `<path d="M22 30 C20.6 24 22 21 24 20 H40 C42 21 43.4 24 42 30 Z" fill="#8A5A30"/>`,
    face: EYES + `<path d="M28 31.6 Q32 36.4 36 31.6 Z" fill="#8A3B2A" stroke="#6A2A1C" stroke-width=".8" stroke-linejoin="round"/><path d="M30 32 h4 v1.4 h-4 Z" fill="#FFFFFF"/>` +
      [[25, 30], [26.8, 31.6], [24.6, 32.4], [39, 30], [37.2, 31.6], [39.4, 32.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".6" fill="#B8683A"/>`).join(''),
    front: `<path d="M21.6 23.4 C21 12.6 43 12.6 42.4 23.4 Z" fill="url(#pw-boy-cap)" stroke="#0E3A70" stroke-width="1"/>` +
      `<path d="M21.6 23.4 H42 C48 22.4 52.6 24 53.6 26.6 C48 25.4 38 25.4 21.6 25.6 Z" fill="#164C90" stroke="#0E3A70" stroke-width="1" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="15" r="1.4" fill="#F5B820"/><path d="M25 21 C25 17.6 27.4 15.8 30 15.4" stroke="#8FC0F2" stroke-width="1.3" stroke-linecap="round"/>`,
    over: `<path d="M12 51 Q32 45.6 52 51 M10 56.6 Q32 51 54 56.6" stroke="#1B5FB0" stroke-width="2.2" opacity=".85"/>`,
  }), topGrad('boy', '#FFD45A', '#E8A416') + lin('pw-boy-cap', [[0, '#4C92E0'], [1, '#1B5FB0']])),

  // девочка: рыжеватые хвостики с зелёными лентами
  girl: token('girl', ROSE, ['#FFF8D8', '#F7E39A'], bust('girl', {
    top: '', topDark: '#B8687A',
    back: `<ellipse cx="14.4" cy="31" rx="5" ry="8.6" transform="rotate(14 14.4 31)" fill="#B85A2A" stroke="#7A3414" stroke-width="1"/>` +
      `<ellipse cx="49.6" cy="31" rx="5" ry="8.6" transform="rotate(-14 49.6 31)" fill="#B85A2A" stroke="#7A3414" stroke-width="1"/>` +
      `<ellipse cx="32" cy="24.6" rx="11.4" ry="11" fill="#B85A2A" stroke="#7A3414" stroke-width="1"/>`,
    front: `<path d="M22.2 27 C21.4 18 27 15.4 32 15.6 C37 15.4 42.6 18 41.8 27 C40 22.4 36 21 32 23.4 C28 21 24 22.4 22.2 27 Z" fill="#B85A2A" stroke="#7A3414" stroke-width=".9"/>` +
      `<path d="M25 19.6 q3 -2.6 6.4 -2.4" stroke="#E89A62" stroke-width="1.2" stroke-linecap="round"/>` +
      [[19, 23.4], [45, 23.4]].map(([x, y]) =>
        `<path d="M${x} ${y} l-4.4 -3.2 v6.4 Z M${x} ${y} l4.4 -3.2 v6.4 Z" fill="#4FA853" stroke="#245C28" stroke-width=".8" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="1.5" fill="#3E8E41" stroke="#245C28" stroke-width=".7"/>`).join(''),
    over: `<path d="M25 43.6 L32 48 L39 43.6 L37 49.6 L32 48 L27 49.6 Z" fill="#FFFFFF" stroke="#D0B8BC" stroke-width=".8" stroke-linejoin="round"/>`,
  }), topGrad('girl', '#F8BFC6', '#E08A98')),

  // мужчина: усы, кепка-восьмиклинка, синяя рубашка
  man: token('man', COPPER, ['#FBF0DC', '#E6CFA6'], bust('man', {
    top: '', topDark: '#0E3A70',
    back: `<path d="M21.8 31 C20.6 24 22 20 24 19 H40 C42 20 43.4 24 42.2 31 Z" fill="#33241C"/>`,
    face: EYES + `<path d="M25.6 26 q2.6 -1.6 5 -.4 M33.4 25.6 q2.4 -1.2 5 .4" stroke="#33241C" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M25.4 33 C28 30 31 30.6 32 31.8 C33 30.6 36 30 38.6 33 C36 34.8 33.4 34.2 32 33.4 C30.6 34.2 28 34.8 25.4 33 Z" fill="#33241C" stroke="#17100C" stroke-width=".7" stroke-linejoin="round"/>` +
      `<path d="M30 35.8 q2 1 4 0" stroke="#8A3B2A" stroke-width="1" stroke-linecap="round"/>`,
    front: `<path d="M20.6 22.6 C19.6 12.4 44 11.4 44 21 C48 21.4 51 23 51.4 25 C44 23 30 23 20.6 25 Z" fill="url(#pw-man-cap)" stroke="#4C5157" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M21 22.4 Q32 19.6 44 21" stroke="#4C5157" stroke-width=".9"/><path d="M24 19 C25 15.6 28 14.2 31 14" stroke="#D5D9DD" stroke-width="1.3" stroke-linecap="round"/>`,
    over: `<path d="M26.6 42.6 L32 47.6 L27.6 51.6 L22.6 45 Z M37.4 42.6 L32 47.6 L36.4 51.6 L41.4 45 Z" fill="#3F7CC8" stroke="#0E3A70" stroke-width=".9" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="53" r="1" fill="#FDF6EA"/>`,
  }), topGrad('man', '#2E72C4', '#164C90') + lin('pw-man-cap', [[0, '#A8AEB4'], [1, '#6E747B']])),

  // женщина: светло-каштановые волнистые волосы, зелёное платье
  woman: token('woman', GOLD, ['#F3E8FB', '#D3C0EA'], bust('woman', {
    top: '', topDark: '#245C28',
    back: `<path d="M17 46 C12.6 40 16.6 34 17.6 27 C16.6 15.6 25 11.6 32 11.6 C39 11.6 47.4 15.6 46.4 27 C47.4 34 51.4 40 47 46 C43 49.6 39.6 45 40 38 L24 38 C24.4 45 21 49.6 17 46 Z" fill="url(#pw-woman-hair)" stroke="#7A4A1C" stroke-width="1"/>`,
    front: `<path d="M22.2 28 C21.4 18.6 27 15 33 15 C38.6 15 42.6 18.6 41.8 28 C40.4 22.4 37 19.4 33.6 18.6 C30.6 22.6 26 23.6 22.2 28 Z" fill="url(#pw-woman-hair)" stroke="#7A4A1C" stroke-width=".9"/>` +
      `<path d="M19 30 q-2.4 4 0 8 q2 3 0 6 M45 30 q2.4 4 0 8 q-2 3 0 6 M25 18 q4 -3.6 9 -2" stroke="#F0C48A" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>`,
    over: `<path d="M26.4 43 L32 51 L37.6 43" fill="${SKIN}" stroke="#245C28" stroke-width="1" stroke-linejoin="round"/><circle cx="32" cy="46.4" r="1.2" fill="#F5B820" stroke="#A9740E" stroke-width=".5"/>`,
  }), topGrad('woman', '#57AE5A', '#2E7A32') + lin('pw-woman-hair', [[0, '#D99A52'], [1, '#A86A2A']])),

  // папа: короткая борода, очки, серый свитер
  dad: token('dad', SILVER, ['#FFF3D0', '#F2D58E'], bust('dad', {
    top: '', topDark: '#4C5157',
    face: `<path d="M22.4 27 C22 38 27 41.4 32 41.4 C37 41.4 42 38 41.6 27 C40.8 31 38.6 32.4 36.8 31.2 C34.6 29.8 29.4 29.8 27.2 31.2 C25.4 32.4 23.2 31 22.4 27 Z" fill="#5A4030" stroke="#33241C" stroke-width=".9" stroke-linejoin="round"/>` +
      `<path d="M28.8 34 q3.2 2.4 6.4 0" stroke="#FBE3CC" stroke-width="1.4" stroke-linecap="round"/>` + EYES +
      `<circle cx="27.6" cy="27.8" r="3.7" fill="#FFFFFF" fill-opacity=".3" stroke="${INK}" stroke-width="1.2"/><circle cx="36.4" cy="27.8" r="3.7" fill="#FFFFFF" fill-opacity=".3" stroke="${INK}" stroke-width="1.2"/>` +
      `<path d="M31.3 27.4 h1.4 M23.9 27.2 L22 26.4 M40.1 27.2 L42 26.4" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`,
    front: `<path d="M22.3 25 C21.4 16.4 26.6 14.6 32 14.6 C37.4 14.6 42.6 16.4 41.7 25 C40.4 20.6 36.4 19.6 32 19.6 C27.6 19.6 23.6 20.6 22.3 25 Z" fill="#5A4030" stroke="#33241C" stroke-width=".9"/>` +
      `<path d="M25.6 18 q3 -2 6.4 -1.8" stroke="#8C6A54" stroke-width="1.1" stroke-linecap="round"/>`,
    over: `<path d="M25 43 Q32 50 39 43 L40.6 45.6 Q32 53.4 23.4 45.6 Z" fill="#FDF6EA" stroke="#B9A888" stroke-width=".8" stroke-linejoin="round"/>`,
  }), topGrad('dad', '#9AA0A6', '#6E747B')),

  // друг: кудрявый парень машет рукой
  friend: token('friend', COPPER, ['#FFEBD8', '#F6C49C'],
    `<g transform="translate(-4 0)">` + bust('friend', {
      top: '', topDark: '#9C4A0E',
      back: [[22, 22, 5], [24, 15.6, 5], [30, 12.4, 5.2], [36.4, 13, 5], [41, 17.4, 5], [42.6, 23.6, 4.6]].map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#4A3020" stroke="#241610" stroke-width=".9"/>`).join(''),
      front: [[24.6, 20, 3.6], [29, 17, 3.8], [34.6, 16.8, 3.8], [39.4, 19.6, 3.6]].map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#4A3020"/>`).join('') +
        `<path d="M25 17.6 q1.6 -2.6 4.6 -3 M33 14 q2.6 -.6 4.6 1" stroke="#8A6248" stroke-width="1.1" stroke-linecap="round"/>`,
      over: `<path d="M27 43.4 Q32 47.6 37 43.4" stroke="#FFD9A8" stroke-width="1.6" stroke-linecap="round"/>`,
    }) + `</g>` +
    `<path d="M46 56 C49 50 49.6 44 49.6 38" stroke="#9C4A0E" stroke-width="8.6" stroke-linecap="round"/><path d="M46 56 C49 50 49.6 44 49.6 38" stroke="#F08A2C" stroke-width="6.6" stroke-linecap="round"/>` +
    `<path d="M46.6 27 V22.6 M49.4 26.4 V21 M52.2 27 V22.6 M44.6 32 L42.4 29.4" stroke="${SKIN_D}" stroke-width="3.4" stroke-linecap="round"/>` +
    `<rect x="44.4" y="25.6" width="10" height="10.4" rx="4" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1"/>` +
    `<path d="M46.6 27 V22.6 M49.4 26.4 V21 M52.2 27 V22.6 M44.6 32 L42.4 29.4" stroke="${SKIN}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M40 20.6 q-2.6 3 -1.6 6.4 M54.6 17 q3 2.4 2.6 6" stroke="#9C4A0E" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`,
    topGrad('friend', '#F9A24A', '#D96E14')),

  // ── что ──
  // ключ: латунь, красная бирка на шнурке
  key: art('key', keyDefs('key') + lin('pw-key-tag', [[0, '#F4506A'], [1, '#B80E2C']]),
    shadow(32, 55, 25) +
    `<path d="M13 27 C7 33 9 39 15 41.6" stroke="#8A6A4A" stroke-width="1.4" stroke-linecap="round"/>` +
    `<g transform="rotate(-12 19 46)"><rect x="9" y="38.6" width="20" height="14" rx="3" fill="url(#pw-key-tag)" stroke="#7A0A1E" stroke-width="1"/>` +
    `<circle cx="13.4" cy="42.8" r="1.7" fill="#FDF6EA" stroke="#7A0A1E" stroke-width=".7"/><path d="M17 47 h9 M15 50 h8" stroke="#FFB3BF" stroke-width="1.3" stroke-linecap="round"/></g>` +
    keyShape('key', 'translate(17 25) rotate(13) scale(1.2)')),

  // сумка: холщовый шопер с ручками
  bag: art('bag', lin('pw-bag-cloth', [[0, '#FFF6E2'], [0.6, '#EFDDB8'], [1, '#CFB684']], 1, 0.4),
    shadow(32, 58, 24) +
    `<path d="M24 24 C24 6 44 6 44 24" stroke="#A8905E" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="M12 22 H52 L55.4 54 C55.6 56.4 54 58 51.6 58 H12.4 C10 58 8.4 56.4 8.6 54 Z" fill="url(#pw-bag-cloth)" stroke="#9C8358" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M20 26 C20 8 40 8 40 26" stroke="#8E7848" stroke-width="4.6" stroke-linecap="round"/><path d="M20 26 C20 8 40 8 40 26" stroke="#E6D2A6" stroke-width="2.6" stroke-linecap="round"/>` +
    `<rect x="17.4" y="23" width="5.2" height="6" rx="1" fill="#D9C494" stroke="#9C8358" stroke-width=".8"/><rect x="37.4" y="23" width="5.2" height="6" rx="1" fill="#D9C494" stroke="#9C8358" stroke-width=".8"/>` +
    `<path d="M32 50 C24 46 24 38 32 35 C40 38 40 46 32 50 Z" fill="#4FA853" stroke="#245C28" stroke-width="1"/><path d="M32 49 V38 M32 44 l-3 -2.4 M32 42 l3 -2.4" stroke="#245C28" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M14 26 L11.6 52" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M48 26 C47 38 49 48 51.6 55" stroke="#B59A68" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`),

  // телефон: чуть наклонён, экран светится
  phone: art('phone', phoneDefs('phone') + rad('pw-phone-glow', [[0, 'rgba(120,190,245,.55)'], [1, 'rgba(120,190,245,0)']], 0.5, 0.5, 0.5),
    shadow(32, 59, 17) + `<ellipse cx="32" cy="30" rx="30" ry="30" fill="url(#pw-phone-glow)"/>` +
    phoneShape('phone', 'rotate(-10 32 31)')),

  // стакан: пустой, стекло с бликами
  cup: art('cup', lin('pw-cup-glass', [[0, 'rgba(255,255,255,.85)'], [0.45, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,.6)']], 1, 0),
    shadow(32, 58, 18) +
    `<path d="M17 11 H47 L43 53 C42.8 55.6 41 57 38.6 57 H25.4 C23 57 21.2 55.6 21 53 Z" fill="#DCEBF0" opacity=".7" stroke="#7E98A0" stroke-width="1.1"/>` +
    `<path d="M21.6 48 H42.4 L42 53 C41.8 55 40.6 56 38.6 56 H25.4 C23.4 56 22.2 55 22 53 Z" fill="#B4CED6" opacity=".9"/>` +
    `<path d="M17 11 H47 L43 53 C42.8 55.6 41 57 38.6 57 H25.4 C23 57 21.2 55.6 21 53 Z" fill="url(#pw-cup-glass)"/>` +
    `<ellipse cx="32" cy="11" rx="15" ry="3.2" fill="#F2F9FB" stroke="#7E98A0" stroke-width="1.1"/>` +
    `<ellipse cx="32" cy="48" rx="10.4" ry="1.8" fill="#FFFFFF" opacity=".55"/>` +
    `<path d="M21.6 17 L24.6 48" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".95"/>` +
    `<path d="M42.6 18 L40.6 40" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`),

  // книга: толстая, закрытая, с закладкой
  book: art('book', lin('pw-book-cover', [[0, '#F0506A'], [0.6, '#D01838'], [1, '#8E0A22']], 1, 1) + lin('pw-book-pages', [[0, '#FFFDF4'], [1, '#D9CDB0']]),
    shadow(33, 58, 24) +
    `<path d="M34 50 V61 l3.4 -2.8 l3.4 2.8 V50 Z" fill="#F5B820" stroke="#A9740E" stroke-width=".9" stroke-linejoin="round"/>` +
    `<path d="M16 11 H54 Q56 11 56 13 V55 Q56 57 54 57 H16 Z" fill="#8E0A22" stroke="#5E0616" stroke-width="1"/>` +
    `<path d="M14 9.5 H52.6 V53.4 H14 Z" fill="url(#pw-book-pages)" stroke="#A8987C" stroke-width=".9"/>` +
    `<path d="M49 12 V53 M50.8 11 V53" stroke="#B9AD95" stroke-width=".7"/><path d="M14 51 H52 M14 52.6 H52" stroke="#B9AD95" stroke-width=".7"/>` +
    `<path d="M10 7 H46 Q48 7 48 9 V49 Q48 51 46 51 H10 Q8 51 8 49 V9 Q8 7 10 7 Z" fill="url(#pw-book-cover)" stroke="#5E0616" stroke-width="1.1"/>` +
    `<path d="M13.6 7.4 V50.6" stroke="#7A0A1E" stroke-width="1.4" opacity=".7"/>` +
    `<rect x="19" y="15" width="23" height="14" rx="2" fill="#FDF6EA" stroke="#A9740E" stroke-width="1"/><path d="M23 20 h15 M25 24.4 h11" stroke="#A9740E" stroke-width="1.5" stroke-linecap="round"/>` +
    `<path d="M19 40 h23" stroke="#F5B820" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M10.6 30 V10.4 Q10.6 9.2 11.8 9.2 H28" stroke="#FFB3BF" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`),

  window_open: windowArt('window_open', true),
  window_shut: windowArt('window_shut', false),
  door_open: doorArt('door_open', true),
  door_shut: doorArt('door_shut', false),

  // ── что сделал ──
  left: walkArt('left', true),
  came: walkArt('came', false),

  // вернулся: домик и стрелка-разворот обратно к двери
  back: art('back', houseDefs('back'),
    shadow(26, 58, 24) + house('back', 'translate(6 13)', 19, 4) +
    `<path d="M44 26 H49 a9.5 9.5 0 0 1 0 19 H45" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/><path d="M38 45 L46 38.4 V51.6 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<path d="M44 26 H49 a9.5 9.5 0 0 1 0 19 H45" stroke="#3E8E41" stroke-width="4.4" stroke-linecap="round"/><path d="M38 45 L46 38.4 V51.6 Z" fill="#3E8E41" stroke="#245C28" stroke-width=".8" stroke-linejoin="round"/>`),

  // был: домик и часы, идущие назад
  was: art('was', houseDefs('was') + rad('pw-was-face', [[0, '#FFFFFF'], [1, '#EADFC8']], 0.4, 0.35, 0.8),
    shadow(38, 59, 22) + house('was', 'translate(25 19) scale(.94)', 4, 19) +
    `<circle cx="17" cy="19" r="15" fill="#FDF6EA" opacity=".9"/>` +
    `<circle cx="17" cy="19" r="9.6" fill="url(#pw-was-face)" stroke="#1B5FB0" stroke-width="2.4"/>` +
    `<path d="M17 19 V13 M17 19 L12.6 16.6" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/><circle cx="17" cy="19" r="1.2" fill="${INK}"/>` +
    `<path d="M17 11 v1.4 M17 25.6 v1.4 M9 19 h1.4 M23.6 19 h1.4" stroke="#6E747B" stroke-width="1.1" stroke-linecap="round"/>` +
    `<path d="M24 7 A13.8 13.8 0 0 0 4 23.6" stroke="#E01A3C" stroke-width="2.8" stroke-linecap="round"/>` +
    `<path d="M5.6 28.6 L0.6 22.6 L8 21 Z" fill="#E01A3C" stroke="#8E0A22" stroke-width=".7" stroke-linejoin="round"/>`),

  // проснулся: будильник звонит, солнце встаёт
  woke: art('woke', rad('pw-woke-body', [[0, '#FF6A82'], [0.6, '#E01A3C'], [1, '#8E0A22']]) +
    rad('pw-woke-face', [[0, '#FFFFFF'], [1, '#EADFC8']], 0.4, 0.35, 0.8) + rad('pw-woke-bell', [[0, '#FFF0A8'], [0.6, '#F5B820'], [1, '#A9740E']]) +
    rad('pw-woke-sun', [[0, '#FFF3A8'], [1, '#F5A81C']], 0.5, 0.9, 0.9),
    `<path d="M46.4 46 L42 37.6 M52 43 L50.6 34 M58 44.6 L61.4 36.6" stroke="#F5B820" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M43 57 a10 10 0 0 1 20 0 Z" fill="url(#pw-woke-sun)" stroke="#C9861A" stroke-width="1"/>` +
    shadow(28, 58, 22) +
    `<path d="M17 50 L13 56.6 M37 50 L41 56.6" stroke="#8E0A22" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M27 16 V11 M23 10.6 H31" stroke="#6E747B" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="15" cy="18.6" r="6.2" fill="url(#pw-woke-bell)" stroke="#8A6410" stroke-width="1"/><circle cx="39" cy="18.6" r="6.2" fill="url(#pw-woke-bell)" stroke="#8A6410" stroke-width="1"/>` +
    `<circle cx="27" cy="36" r="17.4" fill="url(#pw-woke-body)" stroke="#6E0818" stroke-width="1.1"/>` +
    `<circle cx="27" cy="36" r="13" fill="url(#pw-woke-face)" stroke="#8E0A22" stroke-width=".9"/>` +
    `<path d="M27 25.6 v2 M27 44.4 v2 M16.6 36 h2 M35.4 36 h2" stroke="#6E747B" stroke-width="1.2" stroke-linecap="round"/>` +
    `<path d="M27 36 V28.6 M27 36 L32.6 39" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="36" r="1.4" fill="${INK}"/>` +
    `<path d="M13.6 31 A14.6 14.6 0 0 1 21 22.6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M5.6 13 q-3 4 -2 8.6 M48.4 13 q3 4 2 8.6 M9 7.6 l-2.4 -3 M45 7.6 l2.4 -3" stroke="#1B5FB0" stroke-width="1.7" stroke-linecap="round"/>`),

  // спал: месяц над подушкой, звёздочки
  slept: art('slept', lin('pw-slept-pillow', [[0, '#FFFFFF'], [0.6, '#E6ECF6'], [1, '#B4C0D8']]) +
    rad('pw-slept-moon', [[0, '#FFF3A8'], [0.6, '#F5C22C'], [1, '#C9861A']], 0.35, 0.3, 0.9) +
    rad('pw-slept-night', [[0, '#3A6FC0'], [1, '#17366E']], 0.4, 0.3, 0.9),
    shadow(32, 59, 26) +
    `<circle cx="33" cy="22" r="20" fill="url(#pw-slept-night)" stroke="#0E2650" stroke-width="1"/>` +
    `<path d="M38 8.6 A12.6 12.6 0 1 0 46.4 28 A10.4 10.4 0 0 1 38 8.6 Z" fill="url(#pw-slept-moon)" stroke="#A9740E" stroke-width="1" stroke-linejoin="round"/>` +
    spark(22, 13, 3.4, '#FFE58A', '#C9861A') + spark(44.6, 14, 2.4, '#FFE58A', '#C9861A') + spark(19, 27, 2, '#FFE58A', '#C9861A') +
    `<path d="M6 44 C5 37.6 9.6 35.4 14 36.6 C26 39.4 38 39.4 50 36.6 C54.4 35.4 59 37.6 58 44 C59 50.6 58.4 57.6 53 57.4 C40 55.4 24 55.4 11 57.4 C5.6 57.6 5 50.6 6 44 Z" fill="url(#pw-slept-pillow)" stroke="#7C8AA8" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M22 44 q10 4.6 20 0" stroke="#9AA8C4" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M9.6 42 q2 5 1 11 M54.4 42 q-2 5 -1 11" stroke="#9AA8C4" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M11 40.6 C17 41.6 23 42.4 29 42.6" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>`),

  // съел: пустая тарелка с крошками и вилка
  ate: art('ate', rad('pw-ate-plate', [[0, '#FFFFFF'], [0.72, '#F3EDE0'], [1, '#C9BDA6']], 0.45, 0.4, 0.62) +
    lin('pw-ate-steel', [[0, '#F4F6F8'], [1, '#9AA4AE']], 1, 0),
    shadow(31, 57, 27) +
    `<ellipse cx="29" cy="40" rx="27" ry="15" fill="url(#pw-ate-plate)" stroke="#A8987C" stroke-width="1.1"/>` +
    `<ellipse cx="29" cy="40.6" rx="17.6" ry="9" fill="#F7F2E6" stroke="#D0C4AC" stroke-width="1"/>` +
    `<path d="M7 35 C12 29 20 26.6 28 26.4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>` +
    [[20, 39, 1.5], [26.6, 43.6, 1.1], [32, 38, 1.7], [36.4, 43, 1], [24, 36.4, .8], [30.6, 45.4, .8], [16.4, 43, .9]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.75}" fill="#C98A3E" stroke="#8A5524" stroke-width=".5"/>`).join('') +
    `<path d="M13 46 q5 3 11 2.6" stroke="#E2A860" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>` +
    `<g transform="translate(49 34) rotate(24)" fill="url(#pw-ate-steel)" stroke="#5E6872" stroke-width=".9" stroke-linejoin="round">` +
    `<rect x="-1.5" y="-2" width="3" height="25" rx="1.5"/>` +
    `<path d="M-4.4 -17 h1.8 v8 h1.6 v-8 h2 v8 h1.6 v-8 h1.8 v10 q0 5 -4.4 5.6 q-4.4 -.6 -4.4 -5.6 Z"/></g>`),

  // выпил: пустая кофейная чашка с кофейным кольцом на дне
  drank: art('drank', lin('pw-drank-cup', [[0, '#FFFFFF'], [0.6, '#F1EADC'], [1, '#C9BCA2']], 1, 0) +
    rad('pw-drank-in', [[0, '#D6C8AC'], [0.7, '#F1E8D6'], [1, '#FFFFFF']], 0.5, 0.75, 0.75) +
    rad('pw-drank-plate', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6),
    shadow(32, 58, 26) +
    `<ellipse cx="31" cy="51" rx="28" ry="7.4" fill="url(#pw-drank-plate)" stroke="#A8987C" stroke-width="1"/>` +
    `<ellipse cx="31" cy="50.6" rx="13" ry="3" fill="#D8CDB8"/>` +
    `<path d="M47 27 C58 25 59 40 46 42" stroke="#B8AA90" stroke-width="4.6" stroke-linecap="round"/><path d="M47 27 C58 25 59 40 46 42" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M11 20 H51 C51 38 44.6 50.6 31 50.6 C17.4 50.6 11 38 11 20 Z" fill="url(#pw-drank-cup)" stroke="#9D8F76" stroke-width="1.1"/>` +
    `<ellipse cx="31" cy="20" rx="20" ry="8" fill="url(#pw-drank-in)" stroke="#9D8F76" stroke-width="1.1"/>` +
    `<ellipse cx="31" cy="22.6" rx="11.6" ry="3.6" stroke="#8A5524" stroke-width="1.5" opacity=".85"/>` +
    `<ellipse cx="28.6" cy="23.4" rx="5" ry="1.5" fill="#6A3A12" opacity=".85"/>` +
    `<circle cx="38" cy="21.6" r="1.1" fill="#8A5524"/><circle cx="21.6" cy="19.6" r=".8" fill="#8A5524" opacity=".8"/>` +
    `<path d="M15.6 28 C16 38 19.6 44.6 25 48" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".95"/>`),

  // купил: бумажный пакет с батоном и монетка
  bought: art('bought', lin('pw-bought-paper', [[0, '#EBC492'], [0.55, '#D2A066'], [1, '#A87238']], 1, 0.3) +
    lin('pw-bought-crust', [[0, '#F3C07A'], [0.5, '#D08A38'], [1, '#86491A']], 1, 0) +
    rad('pw-bought-coin', [[0, '#FFF3A8'], [0.6, '#F5B820'], [1, '#A9740E']]),
    shadow(28, 58, 24) +
    `<path d="M19 30 L27 5.6 C28.6 1.6 37 3.6 36.4 8.6 L32 32 Z" fill="url(#pw-bought-crust)" stroke="#6A3A12" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M28 10 l5 2.6 M26 16.6 l5 2.6 M24 23 l5 2.6" stroke="#7A4214" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M28.4 6.6 L22.6 25" stroke="#FFE8BC" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M9 26 l4 2.4 l4 -2.4 l4 2.4 l4 -2.4 l4 2.4 l4 -2.4 l4 2.4 l3 -2 L42 57.4 H8 Z" fill="url(#pw-bought-paper)" stroke="#7E5426" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M32.6 28 L34 57" stroke="#8E6230" stroke-width="1.1" opacity=".7"/><path d="M34 57 L42 57.4 L40 26.6 L37 28.4 L32.6 28 Z" fill="#8E6230" opacity=".3"/>` +
    `<path d="M11.6 31 L10.6 54" stroke="#FFE8C4" stroke-width="2" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M16 42 h11 M16 46.6 h8" stroke="#9A6A32" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>` +
    `<ellipse cx="52" cy="57.6" rx="8" ry="2" fill="#3A2412" opacity=".2"/>` +
    `<circle cx="52" cy="48" r="8.6" fill="url(#pw-bought-coin)" stroke="#8A6410" stroke-width="1.1"/><circle cx="52" cy="48" r="5.8" stroke="#A9740E" stroke-width="1" opacity=".8"/>` +
    `<path d="M47 44.6 A6.6 6.6 0 0 1 52.6 41.6" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>` +
    spark(52, 48, 3, '#FFF3A8', '#A9740E')),

  // видел: пара больших добрых глаз с бровями и искоркой
  saw: art('saw', rad('pw-saw-white', [[0, '#FFFFFF'], [0.7, '#F6F2EA'], [1, '#CFC6B4']], 0.4, 0.3, 0.8) +
    rad('pw-saw-iris', [[0, '#5DA6EE'], [0.6, '#1B5FB0'], [1, '#0E3A70']], 0.4, 0.3, 0.8),
    `<ellipse cx="32" cy="57" rx="24" ry="3" fill="#3A2412" opacity=".16"/>` +
    [18, 46].map(x =>
      `<ellipse cx="${x}" cy="35" rx="12.6" ry="15" fill="url(#pw-saw-white)" stroke="#8A7E6A" stroke-width="1.1"/>` +
      `<circle cx="${x + 2.4}" cy="37" r="7.6" fill="url(#pw-saw-iris)" stroke="#0E3A70" stroke-width=".9"/>` +
      `<circle cx="${x + 2.6}" cy="37.4" r="3.8" fill="${INK}"/>` +
      `<circle cx="${x - 0.2}" cy="34" r="2.3" fill="#FFFFFF"/><circle cx="${x + 5}" cy="40" r="1" fill="#FFFFFF" opacity=".85"/>` +
      `<path d="M${x - 10} 27.6 Q${x} 18.4 ${x + 10} 27.6" stroke="#8A7E6A" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`).join('') +
    `<path d="M7 16 Q16 8 27 13" stroke="#4A3020" stroke-width="3.2" stroke-linecap="round"/><path d="M37 13 Q48 8 57 16" stroke="#4A3020" stroke-width="3.2" stroke-linecap="round"/>` +
    spark(57, 7, 4.6) + spark(50, 3.6, 2)),

  // взял: ключ поднимается с полки, синяя стрелка вверх
  took: art('took', keyDefs('took') + shelfDefs('took'),
    shelf('took') + `<ellipse cx="26" cy="45.4" rx="15" ry="1.6" fill="#3A2412" opacity=".25"/>` +
    `<path d="M11 36 v4.6 M22 37 v4.6 M33 36 v4.6" stroke="#1B5FB0" stroke-width="1.7" stroke-linecap="round" opacity=".5"/>` +
    keyShape('took', 'translate(12 25) rotate(-9) scale(.94)') +
    arrow(54, 40, 54, 6, '#1B5FB0', '#0E3A70', 4.6)),

  // положил: ключ лежит на полке, зелёная стрелка вниз
  put: art('put', keyDefs('put') + shelfDefs('put'),
    shelf('put') + `<ellipse cx="29" cy="45.6" rx="20" ry="1.5" fill="#3A2412" opacity=".28"/>` +
    keyShape('put', 'translate(15 37.2) scale(1.02)') +
    arrow(32, 4, 32, 26, '#3E8E41', '#245C28', 4.6)),

  // потерял: пунктирный контур телефона и большой вопрос
  lost: art('lost', '',
    shadow(32, 59, 17) +
    `<g transform="rotate(-10 32 31)"><rect x="17.5" y="4.5" width="29" height="52" rx="6" fill="#FDF6EA" fill-opacity=".6" stroke="#6E747B" stroke-width="2.2" stroke-dasharray="5 3.6" stroke-linecap="round"/>` +
    `<path d="M28 9.6 h8" stroke="#9AA0A6" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 2.6"/></g>` +
    qmark(32, 30, 1.75, '#E01A3C', '#8E0A22')),

  // нашёл: лупа над телефоном, искорки
  found: art('found', phoneDefs('found') + lin('pw-found-lens', [[0, 'rgba(235,248,255,.75)'], [1, 'rgba(150,205,240,.35)']], 1, 1) +
    lin('pw-found-handle', [[0, '#C98B52'], [1, '#7A4A22']], 1, 1),
    shadow(30, 59, 20) + phoneShape('found', 'translate(-8 1) rotate(-12 32 31) scale(.94)') +
    `<path d="M48.6 44.6 L58 56" stroke="#55301A" stroke-width="6.6" stroke-linecap="round"/><path d="M48.6 44.6 L58 56" stroke="url(#pw-found-handle)" stroke-width="4.4" stroke-linecap="round"/>` +
    `<circle cx="39" cy="33" r="14" fill="url(#pw-found-lens)" stroke="#33404E" stroke-width="3.6"/>` +
    `<circle cx="39" cy="33" r="14" stroke="#9AA6B6" stroke-width="1" opacity=".9"/>` +
    `<path d="M29.6 30 A10 10 0 0 1 36.6 23.6" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".95"/>` +
    spark(54, 11, 5) + spark(46.6, 5, 2.2) + spark(60, 21, 2)),

  // позвонил: трубка звонит, волны звука
  called: art('called', lin('pw-called-body', [[0, '#F4506A'], [0.6, '#D01838'], [1, '#8E0A22']]),
    shadow(28, 58, 22) +
    `<g transform="translate(27 38) rotate(-40) scale(1.08)" stroke="#6E0818" stroke-width="1.1" stroke-linejoin="round">` +
    `<path d="M-15 -7 C-8 -12.6 8 -12.6 15 -7 V0 C8 -4.6 -8 -4.6 -15 0 Z" fill="url(#pw-called-body)"/>` +
    `<rect x="-23" y="-8" width="12.6" height="17" rx="4.6" fill="url(#pw-called-body)"/><rect x="10.4" y="-8" width="12.6" height="17" rx="4.6" fill="url(#pw-called-body)"/>` +
    `<path d="M-21.6 6.4 H-11.8 M11.8 6.4 H21.6" stroke="#5E0616" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>` +
    `<path d="M-20 -3 V2 M-11 -8.6 C-5 -10.8 5 -10.8 11 -8.6" stroke="#FFB3BF" stroke-width="1.8" stroke-linecap="round" opacity=".95"/></g>` +
    `<path d="M49.6 9 A8 8 0 0 1 56 17 M51 2.6 A14.4 14.4 0 0 1 62 15.6" stroke="#1B5FB0" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M5 30 q-2.4 -3.6 -.6 -7.6 M10.6 23 q-1.4 -3 .4 -6" stroke="#1B5FB0" stroke-width="2" stroke-linecap="round" opacity=".75"/>`),

  // кто: тёмный силуэт в медальоне и знак вопроса
  who: token('who', SILVER, ['#A9ADBC', '#6A6E82'],
    `<path d="M8 62 C8 48 18 42.5 32 42.5 C46 42.5 56 48 56 62 Z" fill="#2A1F18"/><path d="M27.6 35 h8.8 v9 h-8.8 Z" fill="#2A1F18"/>` +
    `<ellipse cx="32" cy="26.6" rx="10.4" ry="11.4" fill="#2A1F18"/>` +
    `<path d="M23 22 C24 17.6 27.6 15.6 31 15.4" stroke="#6A5A50" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>` +
    qmark(32, 28.6, 1.25, '#FFD84A', '#17100C')),

  // он: нейтральный портрет и стрелка «вот этот»
  he: art('he', heParts[0],
    `<g transform="translate(17.4 7.6) scale(.74)">${heParts[1]}</g>` + arrow(1.6, 31, 19, 31, '#E01A3C', '#8E0A22', 4.6)),

  // случилось: опрокинутый горшок, земля рассыпалась, «!»
  happened: art('happened', lin('pw-happened-pot', [[0, '#F0A070'], [0.55, '#D2703C'], [1, '#8E421C']], 0, 1) +
    rad('pw-happened-soil', [[0, '#7A5030'], [1, '#4A2C16']], 0.4, 0.3, 0.9) +
    rad('pw-happened-burst', [[0, '#FFF3A8'], [1, '#F5B820']], 0.5, 0.5, 0.6),
    shadow(32, 58, 27) +
    `<path d="M5 57 C6 50 13 45.6 22 46 C29 46.4 33 50 32 54 C31.6 56.4 29 57.4 26 57.4 Z" fill="url(#pw-happened-soil)" stroke="#33200E" stroke-width="1"/>` +
    `<path d="M27 46 C21 40 15 37 8 36.6" stroke="#2E7A32" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M9 36.6 C4 31 7 26 13.6 28 C16.6 31.6 14 36 9 36.6 Z M17.6 40 C16 33 21 30 25.6 33.6 C26.6 38 22.6 41 17.6 40 Z" fill="#57AE5A" stroke="#245C28" stroke-width="1" stroke-linejoin="round"/>` +
    `<g transform="translate(42 43) rotate(-76)"><path d="M-10.4 -8 H10.4 L7.6 14 H-7.6 Z" fill="url(#pw-happened-pot)" stroke="#6E3212" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<rect x="-12.6" y="-14" width="25.2" height="6.6" rx="2" fill="url(#pw-happened-pot)" stroke="#6E3212" stroke-width="1.1"/>` +
    `<path d="M-10.6 -12 H3" stroke="#FFD0B0" stroke-width="1.4" stroke-linecap="round" opacity=".9"/><path d="M-7.4 -4 L-5.6 11" stroke="#FFD0B0" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>` +
    [[12, 54, 1.2], [20, 52, 1], [35.6, 56.4, 1.1], [39, 58, .8], [3.6, 58, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5A3A1E"/>`).join('') +
    `<path d="M50 2 l2.6 5.6 l6 -1.6 l-1.6 6 l5.6 2.6 l-5.6 2.6 l1.6 6 l-6 -1.6 l-2.6 5.6 l-2.6 -5.6 l-6 1.6 l1.6 -6 l-5.6 -2.6 l5.6 -2.6 l-1.6 -6 l6 1.6 Z" fill="url(#pw-happened-burst)" stroke="#A9740E" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M50 8.6 V15.6" stroke="#8E0A22" stroke-width="3.2" stroke-linecap="round"/><circle cx="50" cy="20.4" r="1.9" fill="#8E0A22"/>`),

  // не знаю: две раскрытые ладони и вопрос между ними
  dunno: art('dunno', '',
    `<ellipse cx="32" cy="59" rx="26" ry="3" fill="#3A2412" opacity=".18"/>` +
    palm('translate(14 36) rotate(-22) scale(1.25)') + palm('translate(50 36) scale(-1 1) rotate(-22) scale(1.25)') +
    qmark(32, 18, 1.35, '#E01A3C', '#8E0A22')),

  // открыл: створку окна распахивают, синяя дуга-стрелка наружу
  opened: art('opened', WOOD('pw-opened-wood') + lin('pw-opened-sky', [[0, '#7CC8F2'], [1, '#E4F5FC']]) +
    lin('pw-opened-glass', [[0, '#E6F6FD'], [0.5, '#A9D6EC'], [1, '#7DB4D0']], 1, 1),
    shadow(30, 60, 25) +
    `<rect x="5" y="15" width="40" height="39" rx="2.2" fill="url(#pw-opened-wood)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
    `<rect x="9" y="19" width="16" height="31" fill="url(#pw-opened-glass)" stroke="${WOOD_D}" stroke-width="1"/>` +
    `<path d="M10.6 38 L19 20 H23 L10.6 46 Z" fill="#FFFFFF" opacity=".55"/>` +
    `<rect x="25" y="19" width="16" height="31" fill="url(#pw-opened-sky)" stroke="${WOOD_D}" stroke-width="1"/>` +
    `<circle cx="34" cy="28" r="3.6" fill="#FFD84A" stroke="#E0A21A" stroke-width=".7"/><path d="M25 50 V43 Q33 38 41 42 V50 Z" fill="#3C9AD6"/>` +
    `<rect x="2" y="52.5" width="46" height="6" rx="2" fill="url(#pw-opened-wood)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
    `<path d="M4 54.2 H46" stroke="#F3CF9E" stroke-width="1.2" stroke-linecap="round"/>` +
    `<path d="M41 19 L58 13 V58 L41 50 Z" fill="url(#pw-opened-glass)" opacity=".92" stroke="${WOOD_D}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M43.4 21.4 L55.6 17 V54 L43.4 48 Z" stroke="#B97A3E" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M46 40 L52 24" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>` +
    `<rect x="54.2" y="33" width="2.2" height="6" rx="1.1" fill="#F5C84A" stroke="#8A6410" stroke-width=".7"/>` +
    `<path d="M26 11 Q40 -1 53 6" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/><path d="M60.6 11 L49.4 11.4 L54.6 1.6 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<path d="M26 11 Q40 -1 53 6" stroke="#1B5FB0" stroke-width="4.4" stroke-linecap="round"/><path d="M60.6 11 L49.4 11.4 L54.6 1.6 Z" fill="#1B5FB0" stroke="#0E3A70" stroke-width=".8" stroke-linejoin="round"/>`),

  // закрыл: дверь прикрывают, зелёная дуга-стрелка к косяку
  closed: art('closed', WOOD('pw-closed-wood') + lin('pw-closed-frame', [[0, '#A8703A'], [1, '#6A3C16']]) +
    lin('pw-closed-light', [[0, '#FFFBE0'], [1, '#FFD45A']]),
    shadow(34, 60, 24) +
    `<path d="M17 57.5 V7 Q17 4 20 4 H52 Q55 4 55 7 V57.5 Z" fill="url(#pw-closed-frame)" stroke="${WOOD_D}" stroke-width="1.1"/>` +
    `<rect x="22" y="9" width="28" height="48.5" fill="url(#pw-closed-light)" stroke="${WOOD_D}" stroke-width="1"/>` +
    `<path d="M22 9 L44 6.4 V60.6 L22 57.5 Z" fill="url(#pw-closed-wood)" stroke="${WOOD_D}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M25.4 13.4 L40.6 11.6 V27 L25.4 27.6 Z M25.4 42 L40.6 42.6 V56 L25.4 54 Z" fill="#8E5626" opacity=".5" stroke="${WOOD_D}" stroke-width=".8"/>` +
    `<path d="M23.6 12 V55" stroke="#F3CF9E" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>` +
    `<circle cx="40" cy="38.6" r="2.3" fill="#F5C84A" stroke="#7A5210" stroke-width=".8"/>` +
    `<path d="M9 40 l-5 1.6 M10 46 l-5.6 .4 M10 34 l-4.6 -2.4" stroke="#3E8E41" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>` +
    `<path d="M13 37 Q29 26 46 32" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/><path d="M54.6 35.4 L43.6 37.4 L47 26.6 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<path d="M13 37 Q29 26 46 32" stroke="#3E8E41" stroke-width="4.4" stroke-linecap="round"/><path d="M54.6 35.4 L43.6 37.4 L47 26.6 Z" fill="#3E8E41" stroke="#245C28" stroke-width=".8" stroke-linejoin="round"/>`),

  // записка: листок от руки (строчки — линиями), приколот красной кнопкой
  read_note: art('read_note', lin('pw-read_note-paper', [[0, '#FFFDF2'], [1, '#F1E4C4']], 0.6, 1) +
    rad('pw-read_note-pin', [[0, '#FF8A9C'], [0.55, '#E01A3C'], [1, '#8E0A22']]),
    `<g transform="rotate(-5 32 34)"><path d="M13 13 H55 V58 H25 L13 48 Z" fill="#3A2412" opacity=".2"/>` +
    `<path d="M10 9 H52 V55 H22 L10 45 Z" fill="url(#pw-read_note-paper)" stroke="#A8987C" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M10 45 H22 V55 Z" fill="#D9CBA6" stroke="#A8987C" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M16 22 q2.4 -3 4.6 0 t4.6 0 t4.6 0 t4.6 0 t4.6 0 t4.6 0 M16 30 q2.4 -3 4.6 0 t4.6 0 t4.6 0 t4.6 0 t4.6 0 t4.6 0 t3 -1 M16 38 q2.4 -3 4.6 0 t4.6 0 t4.6 0 t4.6 0 M27 47 q2.4 -3 4.6 0 t4.6 0 t4.6 0 t4 -1" stroke="#1B5FB0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M12 12 V40" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></g>` +
    `<ellipse cx="33.6" cy="14.6" rx="5" ry="2" fill="#3A2412" opacity=".3"/>` +
    `<path d="M31 11 L32.6 14.4" stroke="#6E747B" stroke-width="1.6" stroke-linecap="round"/>` +
    `<circle cx="30" cy="8.6" r="5.6" fill="url(#pw-read_note-pin)" stroke="#6E0818" stroke-width="1"/><circle cx="28.2" cy="6.8" r="1.5" fill="#FFFFFF" opacity=".85"/>`),

  // стол: деревянный кухонный, в три четверти, клетчатая скатерть
  table: art('table', lin('pw-table-leg', [[0, '#C98B52'], [1, '#7A4A22']], 1, 0) + lin('pw-table-hem', [[0, '#FFFFFF'], [1, '#E2D6C2']]),
    shadow(32, 59, 27) +
    `<rect x="40" y="38" width="4" height="13" fill="#7A4A22" stroke="${WOOD_D}" stroke-width=".9"/>` +
    `<rect x="7" y="33" width="4.4" height="19" rx="1" fill="url(#pw-table-leg)" stroke="${WOOD_D}" stroke-width="1"/>` +
    `<rect x="53" y="39" width="4.4" height="16" rx="1" fill="url(#pw-table-leg)" stroke="${WOOD_D}" stroke-width="1"/>` +
    `<rect x="19.6" y="45" width="5" height="15" rx="1" fill="url(#pw-table-leg)" stroke="${WOOD_D}" stroke-width="1"/>` +
    `<path d="M5 27 L21 39 V47.6 L5 35.6 Z" fill="#E6DAC6" stroke="#A8987C" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M21 39 L59 32.6 V41.2 L21 47.6 Z" fill="url(#pw-table-hem)" stroke="#A8987C" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M5 33 L21 45 L59 38.6" stroke="#E01A3C" stroke-width="1.5" stroke-linejoin="round" opacity=".85"/>` +
    `<g transform="matrix(38 -6.4 16 12 5 27)"><rect width="1" height="1" fill="#FFFDF6"/>` +
    Array.from({ length: 24 }, (_, i) => [i % 6, Math.floor(i / 6)]).filter(([c, r]) => (c + r) % 2 === 0).map(([c, r]) =>
      `<rect x="${n1(c / 6 * 100) / 100}" y="${r / 4}" width="${n1(100 / 6) / 100}" height=".25" fill="#E01A3C" opacity=".85"/>`).join('') + `</g>` +
    `<path d="M5 27 L43 20.6 L59 32.6 L21 39 Z" stroke="#A8987C" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M8 27.4 L42 21.8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`),

  // ── значки ──
  badge_ma: badge('badge_ma', 'მა', 25, 39.6),
  badge_m: badge('badge_m', 'მ', 34, 42.6),
}

/** Две картинки рядом в одной 128×64 (кто + что). a, b — SVG-строки с viewBox 0 0 64 64. */
export const duo = (a: string, b: string): string =>
  `<svg viewBox="0 0 128 64" fill="none" stroke="none" aria-hidden="true">` +
  a.replace('<svg', '<svg x="0" y="0" width="64" height="64"') +
  b.replace('<svg', '<svg x="64" y="0" width="64" height="64"') + `</svg>`
