// Объёмные картинки модуля «Сделай, пожалуйста» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Свет сверху-слева, градиенты, блик, тёплая тень под предметом, контур в цвет предмета. Просьбы нарисованы
// предметом-символом (дверь со стрелкой, чашка, песочные часы), не человечком. id градиентов — с префиксом pr-.

const art = (name: string, body: string, vb = '0 0 64 64') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="none" aria-hidden="true" data-art="pr-${name}"><defs>${DEFS}</defs>${body}</svg>`
const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.36, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 20) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.4" fill="#3A2412" opacity=".22"/>`

// Общие материалы: дерево, сталь, фарфор, эмаль трёх цветов, небо, тесто
const DEFS = [
  lin('pr-wood', [[0, '#D9A066'], [0.55, '#B9783A'], [1, '#7C4A1E']]),
  lin('pr-woodl', [[0, '#F0C48C'], [1, '#C98F4E']]),
  lin('pr-steel', [[0, '#FFFFFF'], [0.45, '#D5DBE2'], [1, '#8C97A6']], 1, 1),
  rad('pr-china', [[0, '#FFFFFF'], [0.7, '#F1EBDD'], [1, '#C4B79E']], 0.4, 0.3, 0.8),
  rad('pr-ruby', [[0, '#FF7A8C'], [0.55, '#E01A3C'], [1, '#9C0F28']]),
  rad('pr-leaf', [[0, '#9BDB8E'], [0.55, '#3E8E41'], [1, '#22602A']]),
  rad('pr-gold', [[0, '#FFF0A8'], [0.55, '#F5B820'], [1, '#B97A0A']]),
  rad('pr-navy', [[0, '#7FB2EA'], [0.55, '#1B5FB0'], [1, '#0F3A72']]),
  lin('pr-sky', [[0, '#8CCBF2'], [1, '#DDF1FB']]),
  lin('pr-dark', [[0, '#3B2A1C'], [1, '#15100A']]),
  rad('pr-dough', [[0, '#FFF6DC'], [0.6, '#F3DDA8'], [1, '#CDA966']], 0.4, 0.3, 0.85),
  rad('pr-skin', [[0, '#FFE0C2'], [0.7, '#F2B88E'], [1, '#C98558']], 0.4, 0.3, 0.9),
  lin('pr-glow', [[0, '#FFF3C4'], [1, '#FFC860']]),
].join('')

const S = (w = 1.3, c = '#5A3A1A') => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
/** Толстая объёмная стрелка: тело с тёмной подложкой и светлой кромкой. d — путь стержня, tip — три точки наконечника. */
const arrow = (d: string, tip: string, fill = 'pr-leaf', edge = '#1F5A27') =>
  `<path d="${d}" fill="none" stroke="${edge}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="url(#${fill})" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${tip}" fill="url(#${fill})" ${S(1.6, edge)}/>`
/** Значок «вежливо»: золотой жетон с буквой თ в правом верхнем углу. */
const badge = (svg: string) => svg.replace('</svg>',
  `<circle cx="52" cy="12" r="10.5" fill="#7A4E06" opacity=".35" transform="translate(0 1.5)"/><circle cx="52" cy="12" r="10.5" fill="url(#pr-gold)" ${S(1.4, '#8A5A08')}/>` +
  `<text x="52" y="17" text-anchor="middle" font-size="15" font-weight="800" font-family="'Noto Sans Georgian', system-ui, sans-serif" fill="#3A2412">თ</text></svg>`)
/** Знак «не надо»: рубиновое кольцо с перекладиной поверх картинки. */
const no = (svg: string) => svg.replace('</svg>',
  `<circle cx="32" cy="31" r="25" fill="none" stroke="#7E0C20" stroke-width="7.5"/><circle cx="32" cy="31" r="25" fill="none" stroke="url(#pr-ruby)" stroke-width="5"/>` +
  `<path d="M15 14 L49 48" stroke="#7E0C20" stroke-width="7.5" stroke-linecap="round"/><path d="M15 14 L49 48" stroke="url(#pr-ruby)" stroke-width="5" stroke-linecap="round"/></svg>`)

// дверь: коробка, проём и створка. open — створка распахнута внутрь, в проёме тёплый свет
const doorClosed = `<rect x="16" y="6" width="32" height="50" rx="3" fill="url(#pr-dark)"/>` +
  `<rect x="18.5" y="8.5" width="27" height="47.5" rx="2" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/>` +
  `<rect x="22" y="13" width="20" height="16" rx="2" fill="none" stroke="#8A5524" stroke-width="1.6"/><rect x="22" y="34" width="20" height="17" rx="2" fill="none" stroke="#8A5524" stroke-width="1.6"/>` +
  `<path d="M21 10 h20" stroke="#F3D3A2" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><circle cx="40.5" cy="32" r="2.6" fill="url(#pr-gold)" ${S(1, '#8A5A08')}/>`
const doorOpen = `<rect x="14" y="6" width="34" height="50" rx="3" fill="url(#pr-dark)"/><rect x="17" y="9" width="28" height="47" rx="1.5" fill="url(#pr-glow)"/>` +
  `<path d="M17 56 L45 56 L52 61 L10 61 Z" fill="#FFE39A" opacity=".75"/>` +
  `<path d="M17 9 L29 14 L29 60 L17 56 Z" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/><circle cx="26" cy="36" r="2.2" fill="url(#pr-gold)" ${S(0.9, '#8A5A08')}/>`
// окно: рама, небо в стёклах, подоконник
const windowClosed = `<rect x="10" y="8" width="44" height="42" rx="4" fill="url(#pr-woodl)" ${S(1.3, '#7C4A1E')}/><rect x="14.5" y="12.5" width="35" height="33" rx="2" fill="url(#pr-sky)"/>` +
  `<path d="M32 12.5 V45.5 M14.5 28 H49.5" stroke="#C98F4E" stroke-width="3.2"/><path d="M17 15 l9 0 l-9 9z" fill="#fff" opacity=".55"/>` +
  `<circle cx="29.5" cy="30" r="1.6" fill="#7C4A1E"/><circle cx="34.5" cy="30" r="1.6" fill="#7C4A1E"/>` +
  `<rect x="7" y="49" width="50" height="6" rx="2.5" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/>`
const windowOpen = `<rect x="10" y="8" width="44" height="42" rx="4" fill="url(#pr-woodl)" ${S(1.3, '#7C4A1E')}/><rect x="14.5" y="12.5" width="35" height="33" rx="2" fill="url(#pr-sky)"/>` +
  `<circle cx="40" cy="22" r="5" fill="url(#pr-gold)"/><path d="M14.5 40 q9 -8 17 -2 t18 -3 V45.5 H14.5z" fill="#7CC47A"/>` +
  `<path d="M14.5 12.5 L4 8 V50 L14.5 45.5Z" fill="url(#pr-woodl)" ${S(1.2, '#7C4A1E')}/><path d="M49.5 12.5 L60 8 V50 L49.5 45.5Z" fill="url(#pr-woodl)" ${S(1.2, '#7C4A1E')}/>` +
  `<path d="M7 13 L12 15 V43 L7 45Z" fill="#CFE9F8"/><path d="M57 13 L52 15 V43 L57 45Z" fill="#CFE9F8"/>` +
  `<rect x="7" y="49" width="50" height="6" rx="2.5" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/>`
const chair = (seat = 'pr-ruby', edge = '#7E0C20') => shadow(32, 59, 17) +
  `<path d="M20 6 h22 q3 0 3 3 v25 h-28 v-25 q0 -3 3 -3z" fill="url(#pr-wood)" ${S(1.3, '#5A3212')}/><path d="M22 12 h18 M22 19 h18 M22 26 h18" stroke="#8A5524" stroke-width="1.8" stroke-linecap="round"/>` +
  `<path d="M19 40 v17 M45 40 v17 M24 40 v12 M40 40 v12" stroke="#5A3212" stroke-width="4.2" stroke-linecap="round"/><path d="M19 40 v17 M45 40 v17" stroke="#B9783A" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M14 34 h36 q3 0 3 3 v3 q0 3 -3 3 h-36 q-3 0 -3 -3 v-3 q0 -3 3 -3z" fill="url(#${seat})" ${S(1.3, edge)}/><path d="M16 36 h26" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`
const cup = (x = 0, y = 0, liquid = '#8A4B1E') => `<g transform="translate(${x} ${y})"><path d="M40 28 q11 -1 11 8 q0 9 -12 9" fill="none" stroke="#A8987C" stroke-width="4.5" stroke-linecap="round"/><path d="M40 28 q11 -1 11 8 q0 9 -12 9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M12 22 h30 v14 q0 14 -15 14 q-15 0 -15 -14z" fill="url(#pr-china)" ${S(1.3, '#A8987C')}/><ellipse cx="27" cy="22" rx="15" ry="4.2" fill="${liquid}" ${S(1.2, '#A8987C')}/><ellipse cx="23" cy="21" rx="6" ry="1.4" fill="#fff" opacity=".35"/><path d="M16 28 q0 12 6 17" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/></g>`
const steam = (x: number, y: number) => `<path d="M${x} ${y} q-5 -6 0 -11 q5 -5 0 -10" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".95"/><path d="M${x} ${y} q-5 -6 0 -11 q5 -5 0 -10" stroke="#C9BDA6" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`
const cheese = `<path d="M8 40 L40 22 L56 34 V48 L24 54 L8 50Z" fill="#E9A21C" ${S(1.2, '#8A5A08')}/><path d="M8 40 L40 22 L56 34 L24 44Z" fill="#FFD75A" ${S(1.2, '#8A5A08')}/><path d="M24 44 V54" stroke="#8A5A08" stroke-width="1.2"/>` +
  `<circle cx="32" cy="34" r="3" fill="#E9A21C"/><circle cx="16" cy="46" r="2.2" fill="#C98A1C"/><circle cx="40" cy="46" r="3" fill="#C98A1C"/><circle cx="48" cy="40" r="1.8" fill="#C98A1C"/>`
const pencil = `<g transform="rotate(38 32 32)"><rect x="27" y="6" width="10" height="38" rx="2" fill="url(#pr-gold)" ${S(1.2, '#8A5A08')}/><path d="M27 44 L32 56 L37 44Z" fill="#F3DDA8" ${S(1.2, '#8A5A08')}/><path d="M30.4 52 L32 56 L33.6 52Z" fill="#15100A"/><rect x="27" y="6" width="10" height="6" rx="2" fill="url(#pr-ruby)" ${S(1.2, '#7E0C20')}/><path d="M29.5 14 V42" stroke="#fff" stroke-width="1.6" opacity=".6"/></g>`
const hand = (x = 0, y = 0) => `<g transform="translate(${x} ${y})"><path d="M6 44 q10 -8 22 -6 l14 2 q6 1 5 5 q-1 3 -6 3 h-12 M47 45 l9 -7 q4 -2 5 1 q1 3 -2 5 l-13 11 q-4 3 -10 3 h-14 l-10 4z" fill="url(#pr-skin)" ${S(1.4, '#9A5A30')}/><path d="M12 43 q8 -4 16 -3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></g>`
const box = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 6 L12 0 L24 6 V20 L12 26 L0 20Z" fill="url(#pr-ruby)" ${S(1.2, '#7E0C20')}/><path d="M0 6 L12 12 L24 6 M12 12 V26" stroke="#7E0C20" stroke-width="1.2" fill="none"/><path d="M0 6 L12 0 L24 6 L12 12Z" fill="#FF8FA0"/></g>`
const tableTop = `<path d="M6 44 L32 36 L58 44 L32 52Z" fill="url(#pr-woodl)" ${S(1.2, '#7C4A1E')}/><path d="M6 44 V48 L32 56 L58 48 V44 L32 52Z" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/><path d="M11 50 V60 M53 50 V60 M32 56 V63" stroke="#5A3212" stroke-width="3.6" stroke-linecap="round"/>`
const round = (fill: string, edge: string, glyph: string) => shadow(32, 59, 18) +
  `<circle cx="32" cy="32" r="24" fill="${edge}" transform="translate(0 2.5)"/><circle cx="32" cy="31" r="24" fill="url(#${fill})" ${S(1.5, edge)}/><ellipse cx="24" cy="20" rx="10" ry="5" fill="#fff" opacity=".32" transform="rotate(-24 24 20)"/>${glyph}`
const eye = shadow(32, 56, 22) + `<path d="M4 32 Q32 6 60 32 Q32 58 4 32Z" fill="url(#pr-china)" ${S(1.5, '#8C7A5E')}/><circle cx="32" cy="32" r="12.5" fill="url(#pr-navy)" ${S(1.2, '#0F3A72')}/><circle cx="32" cy="32" r="5.5" fill="#15100A"/><circle cx="27.5" cy="27" r="3.2" fill="#fff"/>` +
  `<path d="M10 22 l-4 -6 M22 13 l-2 -7 M42 13 l2 -7 M54 22 l4 -6" stroke="#5A3A1A" stroke-width="2.4" stroke-linecap="round"/>`
const bubble = shadow(30, 59, 18) + `<path d="M8 10 h48 q5 0 5 5 v24 q0 5 -5 5 h-26 l-12 11 v-11 h-10 q-5 0 -5 -5 v-24 q0 -5 5 -5z" fill="url(#pr-china)" ${S(1.5, '#8C7A5E')}/>` +
  `<circle cx="20" cy="27" r="4" fill="url(#pr-ruby)"/><circle cx="32" cy="27" r="4" fill="url(#pr-gold)"/><circle cx="44" cy="27" r="4" fill="url(#pr-navy)"/><path d="M10 14 h20" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
const give = shadow(32, 60, 22) + hand(0, 4) + box(20, 8) + arrow('M52 8 V22', 'M45 20 L52 30 L59 20Z')
const helpArt = shadow(32, 60, 22) + `<path d="M12 18 h40 v22 h-40z" fill="url(#pr-woodl)" ${S(1.3, '#7C4A1E')}/><path d="M12 18 l6 -6 h28 l6 6" fill="#F6D7A8" ${S(1.3, '#7C4A1E')}/><path d="M32 12 V40" stroke="#C98F4E" stroke-width="3"/>` +
  `<path d="M2 50 q4 -12 14 -12 h6 q4 0 4 4 q0 4 -5 4 h-4 l-6 10z" fill="url(#pr-skin)" ${S(1.4, '#9A5A30')}/><path d="M62 50 q-4 -12 -14 -12 h-6 q-4 0 -4 4 q0 4 5 4 h4 l6 10z" fill="url(#pr-skin)" ${S(1.4, '#9A5A30')}/>`
const flower = shadow(32, 59, 12) + `<path d="M32 58 V30" stroke="#22602A" stroke-width="3.6" stroke-linecap="round"/><path d="M32 46 q-12 -2 -13 -12 q11 0 13 12z M32 50 q11 -3 12 -12 q-10 1 -12 12z" fill="url(#pr-leaf)" ${S(1.1, '#1F5A27')}/>` +
  [0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="12" rx="6.5" ry="8.5" fill="url(#pr-ruby)" ${S(1.1, '#7E0C20')} transform="rotate(${a} 32 22)"/>`).join('') + `<circle cx="32" cy="22" r="5.5" fill="url(#pr-gold)" ${S(1.1, '#8A5A08')}/>`
const hourglass = shadow(32, 59, 16) + `<path d="M17 10 h30 v6 q0 9 -11 16 q11 7 11 16 v6 h-30 v-6 q0 -9 11 -16 q-11 -7 -11 -16z" fill="#EAF6FC" ${S(1.4, '#6A8AA0')} opacity=".95"/>` +
  `<path d="M21 17 h22 q-2 7 -11 13 q-9 -6 -11 -13z M23 52 q2 -9 9 -11 q7 2 9 11z" fill="url(#pr-gold)"/><path d="M32 32 V42" stroke="#F5B820" stroke-width="1.8" stroke-dasharray="2 2"/>` +
  `<rect x="13" y="5" width="38" height="6.5" rx="3" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/><rect x="13" y="52.5" width="38" height="6.5" rx="3" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/><path d="M21 14 q-1 8 5 13" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>`
const knife = shadow(32, 57, 22) + `<path d="M6 40 L38 16 q6 -3 8 2 L20 46 q-8 2 -14 -6z" fill="url(#pr-steel)" ${S(1.2, '#6A7482')}/><path d="M10 40 L39 19" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>` +
  `<path d="M40 14 l12 -8 q5 -2 7 2 q2 4 -2 7 l-11 8z" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/><circle cx="48" cy="13" r="1.3" fill="#F3D3A2"/><circle cx="54" cy="9.5" r="1.3" fill="#F3D3A2"/>`
const fork = shadow(32, 58, 20) + `<g transform="rotate(40 32 32)"><path d="M23 4 v14 q0 7 6 8 v32 q0 3 3 3 q3 0 3 -3 v-32 q6 -1 6 -8 v-14 h-3.4 v13 h-2.4 v-13 h-3.4 v13 h-2.4 v-13z" fill="url(#pr-steel)" ${S(1.2, '#6A7482')}/><path d="M30.5 28 v28" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/></g>`
const spoon = shadow(32, 58, 20) + `<g transform="rotate(40 32 32)"><ellipse cx="32" cy="15" rx="9.5" ry="13" fill="url(#pr-steel)" ${S(1.2, '#6A7482')}/><ellipse cx="30" cy="12" rx="4" ry="7" fill="#fff" opacity=".7"/><path d="M29.5 27 h5 l1 31 q0 3 -3.5 3 q-3.5 0 -3.5 -3z" fill="url(#pr-steel)" ${S(1.2, '#6A7482')}/></g>`
const plate = shadow(32, 55, 26) + `<ellipse cx="32" cy="36" rx="28" ry="17" fill="url(#pr-china)" ${S(1.4, '#A8987C')}/><ellipse cx="32" cy="35" rx="18" ry="10" fill="#F6F1E6" stroke="#C4B79E" stroke-width="1.2"/><path d="M10 31 q8 -9 22 -10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="32" cy="36" rx="28" ry="17" fill="none" stroke="url(#pr-navy)" stroke-width="1.6" stroke-dasharray="3 5" opacity=".8"/>`
const salt = shadow(32, 59, 13) + `<path d="M21 22 h22 l3 30 q0 6 -6 6 h-16 q-6 0 -6 -6z" fill="#EAF6FC" ${S(1.4, '#6A8AA0')}/><path d="M22.5 38 h19 l1.4 14 q0 4 -4 4 h-13.8 q-4 0 -4 -4z" fill="#fff"/><path d="M25 26 q-1 14 0 26" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>` +
  `<path d="M20 22 q0 -14 12 -14 q12 0 12 14z" fill="url(#pr-steel)" ${S(1.4, '#6A7482')}/><circle cx="28" cy="14" r="1.2" fill="#3B2A1C"/><circle cx="32" cy="12" r="1.2" fill="#3B2A1C"/><circle cx="36" cy="14" r="1.2" fill="#3B2A1C"/><circle cx="32" cy="17" r="1.2" fill="#3B2A1C"/>`
const egg = shadow(32, 58, 15) + `<path d="M32 6 q16 0 18 28 q1 22 -18 22 q-19 0 -18 -22 q2 -28 18 -28z" fill="url(#pr-dough)" ${S(1.4, '#B08A4A')}/><ellipse cx="25" cy="22" rx="5" ry="9" fill="#fff" opacity=".75" transform="rotate(14 25 22)"/>`
const butter = shadow(32, 57, 24) + `<ellipse cx="32" cy="46" rx="27" ry="9" fill="url(#pr-china)" ${S(1.2, '#A8987C')}/><path d="M12 30 L40 22 L54 28 V40 L26 48 L12 42Z" fill="#F2C744" ${S(1.2, '#A8780C')}/><path d="M12 30 L40 22 L54 28 L26 36Z" fill="#FFE98A" ${S(1.2, '#A8780C')}/><path d="M26 36 V48" stroke="#A8780C" stroke-width="1.2"/><path d="M17 30 L39 24" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`
const bag = shadow(32, 59, 18) + `<path d="M22 22 q0 -14 10 -14 q10 0 10 14" fill="none" stroke="#5A3212" stroke-width="3.4" stroke-linecap="round"/><path d="M13 22 h38 l4 30 q0 6 -6 6 h-34 q-6 0 -6 -6z" fill="url(#pr-leaf)" ${S(1.4, '#1F5A27')}/><path d="M17 26 q-2 14 0 26" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>` +
  `<circle cx="44" cy="44" r="10" fill="#8A5A08" transform="translate(0 1.6)"/><circle cx="44" cy="44" r="10" fill="url(#pr-gold)" ${S(1.3, '#8A5A08')}/><path d="M40 42 q4 -5 8 0 M44 39 v11 M40 50 h8" stroke="#8A5A08" stroke-width="1.8" stroke-linecap="round" fill="none"/>`
const phone = shadow(30, 59, 14) + `<rect x="16" y="6" width="28" height="52" rx="6" fill="url(#pr-dark)"/><rect x="19" y="11" width="22" height="38" rx="2" fill="url(#pr-sky)"/><circle cx="30" cy="53.5" r="2" fill="#8C7A5E"/><path d="M21 13 l8 0 l-8 10z" fill="#fff" opacity=".5"/>` +
  `<circle cx="30" cy="30" r="8" fill="url(#pr-leaf)" ${S(1.1, '#1F5A27')}/><path d="M26.5 26.5 q-1 4 3 7.5 q3.5 3 6 1.5 l-2 -3 l-2 1 q-2 -1.5 -2.5 -3 l1.4 -1.4z" fill="#fff"/>` +
  `<path d="M49 20 q5 5 5 12 M54 15 q8 8 8 18" stroke="url(#pr-ruby)" stroke-width="3.2" stroke-linecap="round" fill="none"/>`
const pot = shadow(32, 58, 22) + steam(24, 20) + steam(34, 17) + steam(43, 21) +
  `<path d="M3 30 h8 M53 30 h8" stroke="#3B2A1C" stroke-width="5" stroke-linecap="round"/><path d="M10 26 h44 v20 q0 10 -10 10 h-24 q-10 0 -10 -10z" fill="url(#pr-ruby)" ${S(1.4, '#7E0C20')}/><ellipse cx="32" cy="26" rx="22" ry="5" fill="#F9E3B0" ${S(1.3, '#7E0C20')}/><path d="M15 32 q-1 12 4 19" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>`
const hammer = shadow(32, 59, 20) + `<g transform="rotate(-38 32 32)"><rect x="28.5" y="20" width="7" height="42" rx="3" fill="url(#pr-wood)" ${S(1.2, '#5A3212')}/><path d="M12 6 h34 q6 0 6 6 v8 q0 3 -3 3 h-37 q-3 0 -3 -3 v-11 q0 -3 3 -3z" fill="url(#pr-steel)" ${S(1.3, '#6A7482')}/><path d="M13 10 h28" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/></g>` +
  `<path d="M40 44 l5 6 l11 -14" stroke="#1F5A27" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M40 44 l5 6 l11 -14" stroke="url(#pr-leaf)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
const snail = shadow(32, 57, 24) + `<path d="M4 50 q0 -8 10 -8 h30 q12 0 14 8 q-2 4 -10 4 h-38 q-6 0 -6 -4z" fill="url(#pr-dough)" ${S(1.3, '#B08A4A')}/><path d="M50 44 q4 -14 -2 -22 M56 46 q6 -12 4 -20" stroke="#B08A4A" stroke-width="2.6" stroke-linecap="round" fill="none"/><circle cx="47.5" cy="21" r="3" fill="#15100A"/><circle cx="60" cy="25" r="3" fill="#15100A"/>` +
  `<circle cx="26" cy="32" r="19" fill="url(#pr-wood)" ${S(1.4, '#5A3212')}/><path d="M26 32 m0 -4 a4 4 0 1 1 -4 4 a8.5 8.5 0 1 1 8.5 8.5 a13.5 13.5 0 1 1 13.5 -13.5" fill="none" stroke="#F3D3A2" stroke-width="2.6" stroke-linecap="round"/>`
const bolt = shadow(32, 59, 14) + `<path d="M2 24 h12 M0 34 h10 M4 44 h9" stroke="#8C97A6" stroke-width="3.4" stroke-linecap="round"/><path d="M40 3 L18 34 h13 L24 61 L52 26 h-14z" fill="#8A5A08" transform="translate(1.5 2)"/><path d="M40 3 L18 34 h13 L24 61 L52 26 h-14z" fill="url(#pr-gold)" ${S(1.5, '#8A5A08')}/><path d="M38 9 L24 30" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`
const again = shadow(32, 59, 18) + `<path d="M50 32 a18 18 0 1 1 -7 -14.2" fill="none" stroke="#0F3A72" stroke-width="10.5" stroke-linecap="round"/><path d="M50 32 a18 18 0 1 1 -7 -14.2" fill="none" stroke="url(#pr-navy)" stroke-width="7" stroke-linecap="round"/><path d="M36 6 L52 14 L41 27Z" fill="url(#pr-navy)" ${S(1.6, '#0F3A72')}/>`
const paper = `<path d="M12 8 h30 l10 10 v38 h-40z" fill="url(#pr-china)" ${S(1.3, '#A8987C')}/><path d="M42 8 v10 h10" fill="#E6DCC6" ${S(1.3, '#A8987C')}/><path d="M18 26 h22 M18 33 h26 M18 40 h18" stroke="#8C97A6" stroke-width="2.2" stroke-linecap="round"/>`

/** Мама Нино и Нино — фигурки для кухни и мультиков (viewBox 120×220, ноги на нижнем крае). */
export const person = (name: string, o: { dress: string; dressEdge: string; hair: string; apron?: boolean; bun?: boolean }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 220" fill="none" stroke="none" aria-hidden="true" data-art="pr-${name}"><defs>${DEFS}` +
  lin(`pr-${name}-dress`, [[0, o.dress], [1, o.dressEdge]]) + `</defs>` +
  `<ellipse cx="60" cy="213" rx="36" ry="5.5" fill="#3A2412" opacity=".2"/>` +
  `<path d="M44 196 v14 q0 4 6 4 h6 v-18z M64 196 v18 h6 q6 0 6 -4 v-14z" fill="#3B2A1C"/>` +
  // платье-колокол
  `<path d="M40 92 q20 -10 40 0 l14 100 q-34 14 -68 0z" fill="url(#pr-${name}-dress)" ${S(2.2, o.dressEdge)}/>` +
  (o.apron ? `<path d="M46 110 h28 l6 74 q-20 8 -40 0z" fill="url(#pr-china)" ${S(1.6, '#A8987C')}/><path d="M48 104 q12 8 24 0" stroke="#A8987C" stroke-width="2" fill="none"/><path d="M52 150 h16 v14 q-8 4 -16 0z" fill="#F1EBDD" stroke="#C4B79E" stroke-width="1.4"/>` : `<path d="M50 96 q10 10 20 0" stroke="${o.dressEdge}" stroke-width="2" fill="none"/><path d="M30 178 q30 12 60 0" stroke="#fff" stroke-width="2.4" opacity=".4" fill="none"/>`) +
  // руки
  `<path d="M40 96 q-16 22 -12 50 q1 6 7 5 q5 -1 4 -7 q-2 -20 8 -36z" fill="url(#pr-${name}-dress)" ${S(2, o.dressEdge)}/><path d="M80 96 q16 22 12 50 q-1 6 -7 5 q-5 -1 -4 -7 q2 -20 -8 -36z" fill="url(#pr-${name}-dress)" ${S(2, o.dressEdge)}/>` +
  `<circle cx="33" cy="150" r="7" fill="url(#pr-skin)" ${S(1.6, '#9A5A30')}/><circle cx="87" cy="150" r="7" fill="url(#pr-skin)" ${S(1.6, '#9A5A30')}/>` +
  // шея, голова, волосы
  `<rect x="53" y="78" width="14" height="16" rx="5" fill="url(#pr-skin)" ${S(1.6, '#9A5A30')}/>` +
  (o.bun ? `<circle cx="60" cy="16" r="13" fill="${o.hair}" ${S(2, '#15100A')}/>` : `<path d="M28 60 q-6 40 6 62 q8 6 12 -2 q-8 -30 -4 -58z M92 60 q6 40 -6 62 q-8 6 -12 -2 q8 -30 4 -58z" fill="${o.hair}" ${S(2, '#15100A')}/>`) +
  `<ellipse cx="60" cy="54" rx="29" ry="31" fill="url(#pr-skin)" ${S(2.2, '#9A5A30')}/>` +
  `<path d="M30 52 q-2 -32 30 -32 q32 0 30 32 q-8 -18 -30 -18 q-22 0 -30 18z" fill="${o.hair}" ${S(2, '#15100A')}/>` +
  `<circle cx="49" cy="58" r="3.4" fill="#15100A"/><circle cx="71" cy="58" r="3.4" fill="#15100A"/><circle cx="50.2" cy="56.8" r="1.1" fill="#fff"/><circle cx="72.2" cy="56.8" r="1.1" fill="#fff"/>` +
  `<path d="M50 70 q10 8 20 0" stroke="#7A2A1A" stroke-width="2.6" stroke-linecap="round" fill="none"/><ellipse cx="42" cy="67" rx="5" ry="3" fill="#F29A8A" opacity=".6"/><ellipse cx="78" cy="67" rx="5" ry="3" fill="#F29A8A" opacity=".6"/></svg>`

// Тесто по стадиям готовки (для кухни): шар → лодочка → с сыром; с яйцом и румяный — картинка khach «Кафе и рынка»
const dough0 = shadow(32, 54, 20) + `<ellipse cx="32" cy="42" rx="22" ry="15" fill="url(#pr-dough)" ${S(1.4, '#B08A4A')}/><ellipse cx="25" cy="35" rx="8" ry="4" fill="#fff" opacity=".7" transform="rotate(-18 25 35)"/>`
const boat = (fill: string) => shadow(32, 55, 27) + `<path d="M3 40 C10 26 22 24 32 24 C42 24 54 26 61 40 C52 50 42 52 32 52 C22 52 12 50 3 40Z" fill="url(#pr-dough)" ${S(1.4, '#B08A4A')}/><path d="M13 40 C18 32 25 31 32 31 C39 31 46 32 51 40 C46 46 39 47 32 47 C25 47 18 46 13 40Z" fill="${fill}" stroke="#B08A4A" stroke-width="1"/><path d="M10 36 q8 -8 20 -9" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`

export const ART: Record<string, string> = {
  // двери и окна
  kari: art('kari', shadow(32, 59, 18) + doorClosed),
  panjara: art('panjara', shadow(32, 58, 24) + windowClosed),
  modi: art('modi', shadow(32, 60, 22) + doorOpen + arrow('M52 22 Q50 40 38 46', 'M44 53 L30 50 L40 39Z')),
  tsadi: art('tsadi', shadow(32, 60, 22) + doorOpen + arrow('M56 56 Q52 38 42 30', 'M36 36 L36 21 L50 26Z', 'pr-ruby', '#7E0C20')),
  mobrdzandit: badge(art('mobrdzandit', shadow(32, 60, 22) + doorOpen + `<path d="M22 57 h26 l5 6 h-36z" fill="url(#pr-ruby)" ${S(1.2, '#7E0C20')}/><path d="M36 22 l1.6 4 l4 1.6 l-4 1.6 l-1.6 4 l-1.6 -4 l-4 -1.6 l4 -1.6z" fill="#fff"/>`)),
  gaaghe: art('gaaghe', shadow(32, 58, 24) + windowOpen),
  dakhure: art('dakhure', shadow(32, 58, 24) + windowClosed + arrow('M2 30 H16', 'M14 23 L24 30 L14 37Z', 'pr-navy', '#0F3A72') + arrow('M62 30 H48', 'M50 23 L40 30 L50 37Z', 'pr-navy', '#0F3A72')),
  // сесть и подождать
  skami: art('skami', chair()),
  dajeki: art('dajeki', chair() + arrow('M32 2 V16', 'M24 14 L32 26 L40 14Z')),
  dajekit: badge(art('dajekit', chair() + arrow('M32 2 V16', 'M24 14 L32 26 L40 14Z'))),
  dabrdzandit: badge(art('dabrdzandit', shadow(32, 59, 24) + `<path d="M14 12 q18 -8 36 0 v24 h-36z" fill="url(#pr-navy)" ${S(1.4, '#0F3A72')}/><path d="M6 30 q0 -5 5 -5 q5 0 5 5 v10 h32 v-10 q0 -5 5 -5 q5 0 5 5 v20 q0 5 -5 5 h-42 q-5 0 -5 -5z" fill="url(#pr-navy)" ${S(1.4, '#0F3A72')}/><path d="M17 40 h30 v8 h-30z" fill="#9CC4EE" stroke="#0F3A72" stroke-width="1.2"/><path d="M18 16 q14 -5 28 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5" fill="none"/><path d="M12 55 v5 M52 55 v5" stroke="#5A3212" stroke-width="4" stroke-linecap="round"/>`)),
  daitsade: art('daitsade', hourglass),
  // дай, покажи, скажи, пожалуйста, помоги
  mometsi: art('mometsi', give),
  mometsit: badge(art('mometsit', give)),
  machvene: art('machvene', eye),
  machvenet: badge(art('machvenet', eye)),
  mitkhari: art('mitkhari', bubble),
  mitkharit: badge(art('mitkharit', bubble)),
  gtkhov: art('gtkhov', flower),
  gtkhovt: badge(art('gtkhovt', flower)),
  damekhmare: art('damekhmare', helpArt),
  damekhmaret: badge(art('damekhmaret', helpArt)),
  // выпей, съешь, сделай
  dalie: art('dalie', shadow(30, 58, 18) + `<g transform="rotate(-28 30 36)">${cup(2, 4)}</g>` + `<path d="M8 22 q-3 5 0 7 q3 -2 0 -7z M3 32 q-3 5 0 7 q3 -2 0 -7z" fill="#8A4B1E"/>` + arrow('M52 4 V14', 'M45 12 L52 22 L59 12Z')),
  shechame: art('shechame', shadow(32, 56, 26) + `<ellipse cx="32" cy="42" rx="28" ry="12" fill="url(#pr-china)" ${S(1.3, '#A8987C')}/><path d="M9 36 C14 26 24 24 32 24 C40 24 50 26 55 36 C48 44 40 46 32 46 C24 46 16 44 9 36Z" fill="url(#pr-dough)" ${S(1.3, '#B08A4A')}/><path d="M17 36 C21 30 26 29 32 29 C38 29 43 30 47 36 C43 41 38 42 32 42 C26 42 21 41 17 36Z" fill="#F6C84A"/><circle cx="32" cy="35" r="4.5" fill="#F58A12"/>` +
    `<path d="M40 20 a7 7 0 0 0 9 9 a7 7 0 0 0 9 6 v-16z" fill="#FBF7EE"/>` + arrow('M22 2 V10', 'M15 8 L22 18 L29 8Z')),
  gaakete: art('gaakete', hammer),
  // возьми и положи
  aighe: art('aighe', tableTop + box(20, 10) + arrow('M50 30 V16', 'M43 18 L50 6 L57 18Z')),
  dade: art('dade', tableTop + box(20, 20) + arrow('M50 6 V20', 'M43 18 L50 30 L57 18Z', 'pr-navy', '#0F3A72')),
  // посуда и продукты
  dana: art('dana', knife), changali: art('changali', fork), kovzi: art('kovzi', spoon), tepshi: art('tepshi', plate),
  marili: art('marili', salt), kvertskhi: art('kvertskhi', egg), karaki: art('karaki', butter),
  // купи, позвони, приготовь, напиши
  iqide: art('iqide', bag), dareke: art('dareke', phone), moamzade: art('moamzade', pot),
  datsere: art('datsere', shadow(32, 59, 20) + paper + pencil),
  // не надо
  nu: art('nu', round('pr-ruby', '#7E0C20', `<rect x="15" y="25.5" width="34" height="11" rx="4" fill="#fff"/>`)),
  nuCham: no(art('nuCham', shadow(32, 57, 24) + cheese)),
  nuTser: no(art('nuTser', shadow(32, 59, 20) + paper + pencil)),
  nuMidikhar: no(art('nuMidikhar', shadow(32, 60, 22) + doorOpen)),
  nuSvam: no(art('nuSvam', shadow(30, 58, 18) + cup(3, 4))),
  // можно — нельзя
  sheidzleba: art('sheidzleba', round('pr-gold', '#8A5A08', `<path d="M24 24 q0 -9 8.5 -9 q8.5 0 8.5 8 q0 5 -5 7.5 q-3.5 2 -3.5 6" stroke="#3A2412" stroke-width="5.4" stroke-linecap="round" fill="none"/><circle cx="32.5" cy="46" r="3.4" fill="#3A2412"/>`)),
  sheidzlebaYes: art('sheidzlebaYes', round('pr-leaf', '#1F5A27', `<path d="M19 32 l9 10 l17 -20" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)),
  arSheidzleba: art('arSheidzleba', round('pr-ruby', '#7E0C20', `<path d="M21 20 L43 42 M43 20 L21 42" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/>`)),
  // давай, ещё раз, медленно, быстро
  modiQava: art('modiQava', shadow(32, 58, 26) + `<g transform="translate(-6 6) rotate(-10 27 36) scale(.72)">${cup()}</g><g transform="translate(64 6) rotate(10 27 36) scale(-.72 .72)">${cup()}</g>` + steam(22, 20) + steam(42, 20) + `<path d="M32 26 l1.4 3.4 l3.4 1.4 l-3.4 1.4 l-1.4 3.4 l-1.4 -3.4 l-3.4 -1.4 l3.4 -1.4z" fill="url(#pr-gold)"/>`),
  kidevErtkhel: art('kidevErtkhel', again),
  nela: art('nela', snail),
  chkara: art('chkara', bolt),
  // люди и тесто — для кухни и мультиков
  mama: person('mama', { dress: '#3E8E41', dressEdge: '#1F5A27', hair: '#5B4636', apron: true, bun: true }),
  nino: person('nino', { dress: '#E8586E', dressEdge: '#9C0F28', hair: '#2A1F18' }),
  dough: art('dough', dough0),
  boat: art('boat', boat('#F3DDA8')),
  boatCheese: art('boatCheese', boat('#FFE98A') + `<path d="M22 38 q4 -3 8 0 t8 0 t6 0" stroke="#F6C84A" stroke-width="2.4" stroke-linecap="round" fill="none"/>`),
  cupEmpty: art('cupEmpty', shadow(30, 58, 18) + cup(3, 4, '#F6F1E6')),
  crumbs: art('crumbs', plate + `<circle cx="26" cy="34" r="1.6" fill="#C47A30"/><circle cx="35" cy="37" r="1.3" fill="#C47A30"/><circle cx="38" cy="32" r="1.1" fill="#E9A55A"/><circle cx="30" cy="39" r="1" fill="#E9A55A"/>`),
}
