// Объёмные картинки модуля «Туда и обратно» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тёплая тень, контур в цвет предмета. id градиентов — с префиксом pd-.
// Движение рисуется местом и объёмной стрелкой в цвете приставки (дверь — внутрь и наружу, ступени — вверх и вниз,
// мостик — через); метка времени — в левом верхнем углу (часы назад — вчера, лист календаря — завтра, облачко — просьба),
// кот-наблюдатель в левом нижнем — «сюда, ко мне».
import { DIRS, HERE, type Dir } from './data'

const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const DEFS =
  lin('pd-wall', [[0, '#FFF3DC'], [1, '#EBCF9E']]) + lin('pd-wall2', [[0, '#E2BE86'], [1, '#C49A5E']]) +
  lin('pd-wood', [[0, '#C98A4A'], [1, '#8A5424']]) + lin('pd-wood2', [[0, '#A56A32'], [1, '#6E3F17']]) +
  lin('pd-dark', [[0, '#5B3A22'], [1, '#2A190C']]) + lin('pd-stone', [[0, '#EFE7D8'], [1, '#BDAF95']]) +
  lin('pd-stone2', [[0, '#CDBFA6'], [1, '#948469']]) + lin('pd-roof', [[0, '#E86A4A'], [1, '#A8361E']]) +
  lin('pd-sky', [[0, '#BFE3F7'], [1, '#EAF6FB']]) + lin('pd-grass', [[0, '#9BD17A'], [1, '#4E9A45']]) +
  lin('pd-road', [[0, '#8C97A6'], [1, '#5E6877']]) + lin('pd-steel', [[0, '#E6EDF3'], [1, '#9FB0BF']]) +
  rad('pd-gold', [[0, '#FFE680'], [0.6, '#F5B820'], [1, '#C98A0C']]) + rad('pd-leaf', [[0, '#8FD46E'], [1, '#3E8E41']]) +
  lin('pd-paper', [[0, '#FFFFFF'], [1, '#E9E2D2']])
const art = (name: string, body: string, extraDefs = '') =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="pd-${name}"><defs>${DEFS}${extraDefs}</defs>${body}</svg>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".2"/>`
const dark = (hex: string, k = 0.62) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
const lite = (hex: string, k = 0.45) => '#' + [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16); return Math.round(c + (255 - c) * k).toString(16).padStart(2, '0') }).join('')

/** Объёмная стрелка вдоль ломаной: тёмная подложка, цветное тело, светлый блик. */
function arrow(d: string, head: string, color: string, w = 7) {
  const dk = dark(color), lt = lite(color)
  return `<g stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${dk}" stroke-width="${w + 3}" transform="translate(0 1.6)"/><path d="${head}" fill="${dk}" stroke="${dk}" stroke-width="3" transform="translate(0 1.6)"/>
    <path d="${d}" stroke="${color}" stroke-width="${w}"/><path d="${head}" fill="${color}" stroke="${color}" stroke-width="2"/>
    <path d="${d}" stroke="${lt}" stroke-width="${w * 0.3}" opacity=".75" transform="translate(0 -1.4)"/></g>`
}

// ───── места движения ─────
// стена с открытой дверью справа: тёмный проём, створка приоткрыта
const DOOR = shadow(34, 58, 26) +
  `<path d="M22 10h36v46H22z" fill="url(#pd-wall)" stroke="#A88350" stroke-width="1.2"/><path d="M22 10l-6 5v41h6z" fill="url(#pd-wall2)" stroke="#A88350" stroke-width="1.2"/>` +
  `<path d="M33 20h18v36H33z" fill="url(#pd-dark)" stroke="#5B3A22" stroke-width="1.4"/><path d="M33 20h18" stroke="#FFF3DC" stroke-width="2" opacity=".5"/>` +
  `<path d="M51 20l7 5v34l-7-3z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1.2"/><circle cx="53.6" cy="40" r="1.5" fill="#F5B820" stroke="#8A5A0C" stroke-width=".6"/>` +
  `<path d="M26 14h8" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`
// четыре ступени вверх направо
const STEPS = shadow(32, 58, 26) + [0, 1, 2, 3].map((i) => {
  const x = 8 + i * 12, y = 46 - i * 10
  return `<path d="M${x} ${y}h12v${56 - y}H${x}z" fill="url(#pd-stone)" stroke="#8E7F63" stroke-width="1.1"/><path d="M${x} ${y}l4-4h12l-4 4z" fill="#FBF6EA" stroke="#8E7F63" stroke-width="1.1"/>` +
    (i === 3 ? `<path d="M${x + 12} ${y}l4-4v${56 - y}l-4 4z" fill="url(#pd-stone2)" stroke="#8E7F63" stroke-width="1.1"/>` : '')
}).join('')
// мостик-арка над улицей
const BRIDGE = shadow(32, 59, 28) + `<path d="M0 50h64v8H0z" fill="url(#pd-road)"/><path d="M6 54h8M22 54h8M38 54h8M54 54h6" stroke="#fff" stroke-width="1.6" opacity=".7"/>` +
  `<path d="M4 50V38c8-14 48-14 56 0v12h-9V42c-6-9-32-9-38 0v8z" fill="url(#pd-stone)" stroke="#8E7F63" stroke-width="1.2"/>` +
  `<path d="M4 38c8-14 48-14 56 0l-3-4C48 20 16 20 7 34z" fill="#FBF6EA" stroke="#8E7F63" stroke-width="1.1"/>` +
  `<path d="M8 33c10-12 38-12 48 0" stroke="#A8361E" stroke-width="2.2" stroke-linecap="round"/><path d="M12 29v-5M22 24v-5M32 22v-5M42 24v-5M52 29v-5" stroke="#A8361E" stroke-width="1.8" stroke-linecap="round"/><path d="M11 24c10-9 32-9 42 0" stroke="#C4472C" stroke-width="2" stroke-linecap="round"/>`
const SCENE: Record<Dir, (c: string) => string> = {
  in: (c) => DOOR + arrow('M5 44H32', 'M30 36l12 8-12 8z', c),
  out: (c) => `<circle cx="10" cy="12" r="6" fill="url(#pd-gold)" stroke="#C98A0C" stroke-width="1"/>` + DOOR + arrow('M40 44H18', 'M20 36L8 44l12 8z', c),
  up: (c) => STEPS + arrow('M10 38L40 12', 'M35 8l14-3-5 13z', c, 6),
  down: (c) => STEPS + arrow('M46 8L18 32', 'M23 37L9 40l5-13z', c, 6),
  over: (c) => BRIDGE + arrow('M8 30C20 6 44 6 54 24', 'M47 25l12 6 1-13z', c, 5.5),
}

// ───── метки ─────
const BADGE = {
  // вчера: часы со стрелкой назад
  p: `<g transform="translate(1 1)"><circle cx="11" cy="11" r="10" fill="url(#pd-paper)" stroke="#7A6B52" stroke-width="1.6"/><path d="M11 5.5V11l3.5 2.5" stroke="#15100A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.2 6.5A8.4 8.4 0 0 0 3 13" stroke="#E01A3C" stroke-width="2" stroke-linecap="round"/><path d="M1 11l2.2 3.4L6 11.6z" fill="#E01A3C"/></g>`,
  // завтра: лист календаря
  f: `<g transform="translate(1 1)"><path d="M2 4h18v16H2z" fill="url(#pd-paper)" stroke="#7A6B52" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 4h18v5H2z" fill="#1B5FB0" stroke="#123F78" stroke-width="1.2" stroke-linejoin="round"/><path d="M7 2v4M15 2v4" stroke="#15100A" stroke-width="1.8" stroke-linecap="round"/><path d="M8 14.5h6m-2.6-2.6L14 14.5l-2.6 2.6" stroke="#1B5FB0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  // просьба: облачко
  a: `<g transform="translate(1 1)"><path d="M3 2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 4v-4H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="url(#pd-paper)" stroke="#7A6B52" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 5v5" stroke="#E01A3C" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="13.2" r="1.4" fill="#E01A3C"/></g>`,
}
// кот-наблюдатель: «сюда, ко мне»
const CAT = `<g transform="translate(1 41)"><path d="M3 9L4 1l5 4h4l5-4 1 8c1 6-3 11-8 11S2 15 3 9z" fill="#9AA0A6" stroke="#565B61" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8" cy="10.5" r="1.4" fill="#15100A"/><circle cx="14" cy="10.5" r="1.4" fill="#15100A"/><path d="M10 14l1 1 1-1" stroke="#15100A" stroke-width="1.1" stroke-linecap="round"/><circle cx="11" cy="20" r="3.2" fill="${HERE.color}" stroke="#fff" stroke-width="1"/></g>`

const moves: Record<string, string> = {}
for (const dir of Object.keys(DIRS) as Dir[]) for (const t of ['', 'p', 'f', 'a'] as const) for (const h of ['', '_h'])
  moves[`d_${dir}${t ? '_' + t : ''}${h}`] = art(`${dir}${t}${h}`, SCENE[dir](DIRS[dir].color) + (t ? BADGE[t] : '') + (h ? CAT : ''))

// ───── дом ─────
const figure = (x: number, y: number, c = '#E01A3C') => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="13" rx="6" ry="1.6" fill="#3A2412" opacity=".2"/><path d="M-4.5 12V4a4.5 4.5 0 0 1 9 0v8z" fill="${c}" stroke="${dark(c)}" stroke-width="1"/><circle cx="0" cy="-4" r="4.6" fill="#F6D3B0" stroke="#A8703C" stroke-width="1"/></g>`
const windowEl = (x: number, y: number, w = 10, h = 12) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="url(#pd-sky)" stroke="#8A5424" stroke-width="1.4"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#8A5424" stroke-width="1"/>`
const num = (n: number, c: string) => art(`n${n}`, shadow(32, 58, 20) +
  `<path d="M12 12h40a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="${dark(c, 0.7)}" transform="translate(0 3)"/><path d="M12 10h40a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="${c}" stroke="${dark(c)}" stroke-width="1.2"/>` +
  `<path d="M13 14h20" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><text x="29" y="42" text-anchor="middle" font-family="Manrope, system-ui, sans-serif" font-weight="800" font-size="30" fill="#fff">${n}</text><text x="45" y="42" text-anchor="middle" font-family="Manrope, system-ui, sans-serif" font-weight="800" font-size="13" fill="#fff" opacity=".9">-й</text>`)
// дом в три этажа; hi — какой этаж подсвечен (0 — никакой)
const building = (hi: number) => shadow(32, 59, 24) + `<path d="M50 12l6 5v39l-6 2z" fill="url(#pd-wall2)" stroke="#A88350" stroke-width="1.1"/>` +
  [0, 1, 2].map((i) => { const y = 42 - i * 15, on = hi === i + 1
    return `<path d="M10 ${y}h40v15H10z" fill="${on ? 'url(#pd-gold)' : 'url(#pd-wall)'}" stroke="${on ? '#C98A0C' : '#A88350'}" stroke-width="${on ? 1.8 : 1.1}"/>${windowEl(15, y + 3.5, 8, 8)}${windowEl(37, y + 3.5, 8, 8)}` }).join('') +
  `<path d="M7 12h46l3 5-6-5z" fill="#A8361E"/><path d="M7 8h46v4.5H7z" fill="url(#pd-roof)" stroke="#8A2C18" stroke-width="1.1"/><path d="M27 47h7v10h-7z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1"/>`

export const ART: Record<string, string> = {
  ...moves,
  // знакомое «туда» и «сюда»: человечек и стрелка от нас и к нам
  d_there: art('there', shadow(32, 58, 22) + `<path d="M8 54L26 22h12l18 32z" fill="url(#pd-stone)" stroke="#8E7F63" stroke-width="1.1"/>` + figure(32, 20, '#1B5FB0') + arrow('M32 52V40', 'M24 41l8-11 8 11z', '#1B5FB0', 6)),
  d_here: art('here', shadow(32, 58, 22) + `<path d="M8 54L26 22h12l18 32z" fill="url(#pd-stone)" stroke="#8E7F63" stroke-width="1.1"/>` + figure(32, 20, HERE.color) + arrow('M32 32v10', 'M24 42l8 11 8-11z', HERE.color, 6)),
  // комната в разрезе: задняя стена, пол, окно, лампа, кровать
  room: art('room', shadow(32, 59, 26) + `<path d="M8 12h48v34H8z" fill="url(#pd-wall)" stroke="#A88350" stroke-width="1.2"/><path d="M8 46h48l6 11H2z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1.2"/><path d="M12 50h40M9 54h46" stroke="#6E3F17" stroke-width=".8" opacity=".6"/>` +
    windowEl(14, 18, 14, 14) + `<path d="M36 38h18v8H36z" fill="#E7EEF7" stroke="#6F86A6" stroke-width="1.1"/><path d="M34 44h22v6H34z" fill="#C4472C" stroke="#8A2C18" stroke-width="1.1"/><path d="M37 36h7v5h-7z" fill="#fff" stroke="#6F86A6" stroke-width="1"/><path d="M45 12v6" stroke="#5A4735" stroke-width="1.2"/><path d="M40 24l5-6 5 6z" fill="url(#pd-gold)" stroke="#C98A0C" stroke-width="1"/>`),
  // двор: плитка, дерево, скамейка, ворота
  yard: art('yard', `<path d="M4 34h56l4 24H0z" fill="url(#pd-stone)" stroke="#8E7F63" stroke-width="1.2"/><path d="M6 42h52M3 50h58M22 34l-6 24M42 34l6 24" stroke="#8E7F63" stroke-width=".8" opacity=".6"/>` +
    `<path d="M4 20h6v16H4zM54 20h6v16h-6z" fill="url(#pd-wall2)" stroke="#A88350" stroke-width="1.1"/><path d="M10 24h44v3H10zM10 31h44v3H10z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width=".9"/>` +
    `<path d="M19 38v-12" stroke="#6E3F17" stroke-width="3.4" stroke-linecap="round"/><circle cx="19" cy="17" r="11" fill="url(#pd-leaf)" stroke="#2C6E30" stroke-width="1.2"/><circle cx="15" cy="13" r="3" fill="#fff" opacity=".28"/>` +
    `<path d="M34 44h20v3.4H34z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1"/><path d="M36 47v6M52 47v6" stroke="#6E3F17" stroke-width="2" stroke-linecap="round"/><path d="M34 38h20v3H34z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1"/>`),
  // снаружи: дом, а человечек — под солнцем рядом
  outside: art('outside', shadow(32, 58, 26) + `<circle cx="52" cy="12" r="7" fill="url(#pd-gold)" stroke="#C98A0C" stroke-width="1"/><path d="M4 26h30v30H4z" fill="url(#pd-wall)" stroke="#A88350" stroke-width="1.2"/><path d="M1 27l18-15 18 15z" fill="url(#pd-roof)" stroke="#8A2C18" stroke-width="1.2"/><path d="M14 38h10v18H14z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1.1"/>` +
    `<path d="M36 56h28v3H36z" fill="url(#pd-grass)"/>` + figure(50, 42, '#E07A12')),
  // внутри: дом в разрезе, человечек — в комнате
  inside: art('inside', shadow(32, 58, 26) + `<path d="M8 26h48v30H8z" fill="url(#pd-dark)" stroke="#5B3A22" stroke-width="1.2"/><path d="M12 30h40v26H12z" fill="url(#pd-wall)" stroke="#A88350" stroke-width="1"/><path d="M4 27l28-18 28 18z" fill="url(#pd-roof)" stroke="#8A2C18" stroke-width="1.2"/>` +
    `<path d="M38 30v5" stroke="#5A4735" stroke-width="1.1"/><path d="M34 40l4-5 4 5z" fill="url(#pd-gold)" stroke="#C98A0C" stroke-width=".9"/>` + figure(26, 43, '#2E8B4A')),
  stairs: art('stairs', STEPS + `<path d="M8 36L44 6" stroke="#A8361E" stroke-width="2.6" stroke-linecap="round"/><path d="M12 33v9M24 23v9M36 13v9" stroke="#A8361E" stroke-width="2" stroke-linecap="round"/>`),
  // лифт: кабина со створками и стрелками над дверью
  lift: art('lift', shadow(32, 59, 20) + `<path d="M12 6h40v50H12z" fill="url(#pd-stone2)" stroke="#7A6B52" stroke-width="1.2"/><path d="M17 16h30v40H17z" fill="url(#pd-steel)" stroke="#6F86A6" stroke-width="1.3"/><path d="M32 16v40" stroke="#6F86A6" stroke-width="1.6"/><path d="M20 20v32M44 20v32" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>` +
    `<path d="M26 12l3-4 3 4z" fill="#1B5FB0"/><path d="M33 8l3 4 3-4z" fill="#8A4FBF"/><circle cx="52" cy="34" r="2.2" fill="url(#pd-gold)" stroke="#C98A0C" stroke-width=".8"/>`),
  floor: art('floor', building(0) + `<path d="M4 27h56" stroke="#E01A3C" stroke-width="2" stroke-dasharray="3 3"/><path d="M4 42h56" stroke="#E01A3C" stroke-width="2" stroke-dasharray="3 3"/>`),
  floor2: art('floor2', building(2)),
  upward: art('upward', shadow(32, 59, 16) + `<path d="M29 56V22h6v34z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1.1"/>` + `<path d="M14 26L32 6l18 20H40v10H24V26z" fill="${DIRS.up.color}" stroke="${dark(DIRS.up.color)}" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 23L32 11" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`),
  downward: art('downward', shadow(32, 59, 16) + `<path d="M29 56V40h6v16z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1.1"/>` + `<path d="M14 24L32 44l18-20H40V8H24v16z" fill="${DIRS.down.color}" stroke="${dark(DIRS.down.color)}" stroke-width="1.6" stroke-linejoin="round"/><path d="M27 11v12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`),
  n1: num(1, '#1B5FB0'), n2: num(2, '#2E8B4A'), n3: num(3, '#E07A12'),
  bridge: art('bridge', BRIDGE),
  // крыша: черепица, труба, антенна
  roof: art('roof', shadow(32, 59, 26) + `<path d="M10 40h44v17H10z" fill="url(#pd-wall)" stroke="#A88350" stroke-width="1.2"/>` + windowEl(18, 44, 9, 9) + windowEl(37, 44, 9, 9) +
    `<path d="M42 12h8v16h-8z" fill="url(#pd-wall2)" stroke="#A88350" stroke-width="1.1"/><path d="M40 9h12v4H40z" fill="#C4472C" stroke="#8A2C18" stroke-width="1"/>` +
    `<path d="M2 41L32 14l30 27z" fill="url(#pd-roof)" stroke="#8A2C18" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 36h40M19 30h26M26 24h12" stroke="#8A2C18" stroke-width="1" opacity=".55"/><path d="M11 37L31 19" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".4"/>`),
  // балкон: перила, цветы, дверь за ним
  balcony: art('balcony', `<path d="M6 4h52v42H6z" fill="url(#pd-wall)" stroke="#A88350" stroke-width="1.2"/><path d="M22 12h20v34H22z" fill="url(#pd-sky)" stroke="#8A5424" stroke-width="1.6"/><path d="M32 12v34" stroke="#8A5424" stroke-width="1.2"/>` +
    `<path d="M2 46h60l-3 7H5z" fill="url(#pd-stone2)" stroke="#7A6B52" stroke-width="1.2"/><path d="M4 30h56" stroke="#2B3A4A" stroke-width="2.6" stroke-linecap="round"/><path d="M8 30v16M16 30v16M24 30v16M32 30v16M40 30v16M48 30v16M56 30v16" stroke="#2B3A4A" stroke-width="1.8"/>` +
    `<path d="M7 24h12v6H7z" fill="#C4472C" stroke="#8A2C18" stroke-width="1"/><circle cx="10" cy="21" r="3" fill="#E01A3C"/><circle cx="15" cy="20" r="3" fill="#F5B820"/><path d="M45 24h12v6H45z" fill="#C4472C" stroke="#8A2C18" stroke-width="1"/><circle cx="49" cy="20.5" r="3" fill="url(#pd-leaf)"/><circle cx="54" cy="21" r="3" fill="#E01A3C"/>`),
  badge_p: art('yesterday', `<g transform="translate(8 8) scale(2.1)">${BADGE.p}</g>`),
  badge_f: art('tomorrow', `<g transform="translate(8 8) scale(2.1)">${BADGE.f}</g>`),
  // ───── для мультиков ─────
  // место, куда вести Бомбору
  ep_spot: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><ellipse cx="32" cy="50" rx="24" ry="9" fill="#F5B820" opacity=".3" stroke="#A8780A" stroke-width="2.4" stroke-dasharray="6 5"/></svg>`,
  ep_none: `<svg viewBox="0 0 64 64" aria-hidden="true"></svg>`,
  // стена дома с дверью — крупно
  ep_door: art('epdoor', `<path d="M2 2h60v58H2z" fill="url(#pd-wall)" stroke="#A88350" stroke-width="1"/><path d="M20 14h24v46H20z" fill="url(#pd-dark)" stroke="#5B3A22" stroke-width="1.4"/><path d="M44 14l9 6v42l-9-2z" fill="url(#pd-wood)" stroke="#6E3F17" stroke-width="1.1"/><circle cx="47.5" cy="40" r="1.6" fill="#F5B820" stroke="#8A5A0C" stroke-width=".6"/>` + windowEl(5, 20, 10, 12) + `<path d="M20 10h24" stroke="#C4472C" stroke-width="3" stroke-linecap="round"/>`),
  ep_stairs: art('epstairs', STEPS + `<path d="M8 36L44 6" stroke="#A8361E" stroke-width="2.4" stroke-linecap="round"/><path d="M12 33v9M24 23v9M36 13v9" stroke="#A8361E" stroke-width="1.8" stroke-linecap="round"/>`),
  ep_bridge: art('epbridge', BRIDGE),
}
