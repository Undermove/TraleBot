// Объёмные картинки модуля «Для кого» (по образцу city/foodArt.ts; стиль B1 — план, раздел 4.8): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тень под предметом, контур чернилами. Без букв, цифр и эмодзи.
// id градиентов — с префиксом lg-. Портреты (кот, мама, Нино, гостья, ты) — медальоны модуля «Кто это сделал?».
// «Для кого» рисуется так: вещь, стрелка и маленький медальон того, кому она (у «себе» стрелка — петлёй назад).
// У каждого слова своя картинка: в одном задании картинки не повторяются.
import { ART as PWHO } from '../../a2/past-who/art'
import { FOOD_ART } from '../../city/foodArt'
import { ART as PD } from '../../a2/plans-doctor/art'
import { bomboraHead } from '../../lessonkit/puppets'
import { timed } from '../../lessonkit/timeBadge'

type Stops = [number, string][]
const INK = '#2A1F18'
const Lw = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(2.2)
/** art(имя, defs, тело) — или art(имя, ...[defs, тело]) из помощников ниже. */
const art = (name: string, ...[defs, body]: string[]) =>
  `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="lg-${name}"><defs>${defs}</defs>${body}</svg>`
const lin = (id: string, stops: Stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: Stops, cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".22"/>`
const gloss = (d: string, w = 2.4) => `<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity=".8"/>`
/** Картинка целиком — внутрь другой: в прямоугольник x, y, w × w. */
const nest = (svg: string, x: number, y: number, w: number) =>
  svg.replace(/^<svg viewBox="0 0 64 64"/, `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 64 64"`)

/* ═════════ Портреты ═════════ */
// Бомбора: медальон с его головой (та же, что в маскоте), остальные — медальоны «Кто это сделал?»
const bombora = art('bombora', lin('lg-bb-rim', [[0, '#FFE58A'], [0.5, '#F5B820'], [1, '#A9740E']], 1, 1) + rad('lg-bb-bg', [[0, '#FFF6E0'], [1, '#F6D9A8']], 0.4, 0.3, 0.85) +
  '<clipPath id="lg-bb-clip"><circle cx="32" cy="31" r="23.6"/></clipPath>',
  shadow(32, 60, 20) + `<circle cx="32" cy="31" r="29" fill="url(#lg-bb-rim)" stroke="#A9740E" stroke-width="1.2"/><circle cx="32" cy="31" r="24.2" fill="url(#lg-bb-bg)" stroke="#A9740E" stroke-width="1"/>` +
  `<g clip-path="url(#lg-bb-clip)"><g transform="translate(5 7) scale(.27)">${bomboraHead('happy')}</g></g>` +
  `<path d="M7.1 21.9 A26.5 26.5 0 0 1 27.4 4.9" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`)
export const PORTRAIT: Record<string, string> = {
  self: bombora, me: bombora, you: PWHO.friend, he: PWHO.cat, mom: PWHO.mom, nino: PWHO.nino, tamar: PWHO.woman,
}

/* ═════════ Вещи (тела картинок 64×64) ═════════ */
// подарок: коробка с крышкой, лента крестом и бант
const box = (id: string, a: string, b: string, rib: string, s = 1) => {
  const t = s === 1 ? '' : ` transform="translate(${32 - 32 * s} ${58 - 58 * s}) scale(${s})"`
  return [lin(`${id}-b`, [[0, a], [1, b]]) + lin(`${id}-l`, [[0, '#fff'], [0.18, a], [1, b]]) + lin(`${id}-r`, [[0, '#FFF6C8'], [1, rib]], 1, 0),
    shadow(32, 58, 22 * s) + `<g${t}><path d="M12 28 H52 V54 Q52 57 49 57 H15 Q12 57 12 54 Z" fill="url(#${id}-b)" ${L}/>` +
    `<path d="M12 28 H52 V34 H12 Z" fill="#000" opacity=".12"/>` +
    `<rect x="28" y="28" width="8" height="29" fill="url(#${id}-r)" ${Lw(1.6)}/>` +
    `<path d="M9 20 H55 Q57 20 57 22 V28 Q57 30 55 30 H9 Q7 30 7 28 V22 Q7 20 9 20 Z" fill="url(#${id}-l)" ${L}/>` +
    `<rect x="28" y="20" width="8" height="10" fill="url(#${id}-r)" ${Lw(1.6)}/>` +
    `<path d="M32 20 C24 8 14 10 18 17 C20 21 28 21 32 20 Z M32 20 C40 8 50 10 46 17 C44 21 36 21 32 20 Z" fill="url(#${id}-r)" ${Lw(1.8)}/>` +
    `<circle cx="32" cy="20" r="3.2" fill="${rib}" ${Lw(1.6)}/>` + gloss('M15 34 V48', 2.2) + gloss('M11 23 H20', 1.8) + '</g>']
}
const GIFTS: Record<string, [string, string, string]> = {
  gift: ['#F0506A', '#B0102E', '#F5B820'], gift_red: ['#FF6A5A', '#C42A1C', '#FFE08A'], gift_blue: ['#5AA7F0', '#1B5FB0', '#FFD23F'],
  gift_gold: ['#FFE07A', '#E0A010', '#E01A3C'], gift_green: ['#7CCB6A', '#2E8B3A', '#F5F0E0'], gift_violet: ['#B48AE0', '#6A3FA8', '#FFD23F'],
  gift_pink: ['#FFB3C8', '#E0577E', '#FFFFFF'], gift_orange: ['#FFB36A', '#D9700C', '#5AA7F0'], gift_teal: ['#6ADBD0', '#148A80', '#FF8A5A'], gift_rose: ['#FF9AA8', '#C8405A', '#7CCB6A'],
}
const giftArt: Record<string, string> = Object.fromEntries(Object.entries(GIFTS).map(([k, [a, b, r]]) => [k, art(k, ...box(`lg-${k}`, a, b, r))]))
giftArt.gift_small = art('gift_small', ...box('lg-gs', '#FFD9A8', '#E08A3A', '#E01A3C', 0.72))
// «для кого?»: подарок с пустой биркой на ниточке
const [fwDefs, fwBody] = box('lg-fw', '#5AA7F0', '#1B5FB0', '#F5B820', 0.84)
const forwhom = art('forwhom', fwDefs + lin('lg-fw-tag', [[0, '#FFFDF6'], [1, '#EBDDBC']]), fwBody +
  `<path d="M32 23 Q44 18 47 10" ${Lw(1.6)}/><g transform="rotate(18 52 14)"><path d="M44 6 H58 V22 H44 L40 14 Z" fill="url(#lg-fw-tag)" ${Lw(1.8)}/><circle cx="44" cy="14" r="1.6" fill="${INK}"/>
  <path d="M49 11 q0 -3 3 -3 q3 0 3 3 q0 2 -3 3 v2" ${Lw(1.8)} fill="none"/><circle cx="52" cy="19.2" r="1.1" fill="${INK}"/></g>`)

const flowersBody = (id: string) => [lin(`${id}-w`, [[0, '#FFF6E6'], [1, '#E8CFA6']], 1, 0) + rad(`${id}-p`, [[0, '#FFC2D0'], [1, '#E0406A']]) + rad(`${id}-y`, [[0, '#FFF3A0'], [1, '#F5A010']]) + rad(`${id}-v`, [[0, '#D8B8FF'], [1, '#7A48C8']]),
  shadow(32, 59, 16) + `<path d="M26 34 L32 58 L38 34" fill="#3E8E41" ${Lw(1.6)}/>` +
  `<path d="M18 30 L28 58 H36 L46 30 Z" fill="url(#${id}-w)" ${L}/><path d="M26 44 L38 44" stroke="#E01A3C" stroke-width="3"/>` +
  `<path d="M20 22 q-6 -6 0 -10 q6 -2 6 6 M44 22 q6 -6 0 -10 q-6 -2 -6 6" fill="#5DAF55" ${Lw(1.4)}/>` +
  [[22, 22, 'p'], [32, 15, 'y'], [42, 22, 'v'], [27, 29, 'y'], [37, 28, 'p']].map(([x, y, c]) =>
    `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-4.4" rx="3.4" ry="4.6" transform="rotate(${a})" fill="url(#${id}-${c})" ${Lw(1)}/>`).join('')}<circle r="2.4" fill="#FFF3A0" ${Lw(1)}/></g>`).join('')]
const cakeBody = (id: string, candles: boolean) => [lin(`${id}-c`, [[0, '#FFE9D0'], [1, '#E8B880']]) + lin(`${id}-i`, [[0, '#FFFFFF'], [1, '#FFD6E0']]),
  shadow(32, 59, 25) + `<ellipse cx="32" cy="54" rx="26" ry="5" fill="#F3F6F8" ${Lw(1.6)}/>` +
  `<path d="M11 32 V50 Q32 58 53 50 V32 Z" fill="url(#${id}-c)" ${L}/><path d="M11 40 Q32 47 53 40" stroke="#C0502A" stroke-width="3"/>` +
  `<ellipse cx="32" cy="32" rx="21" ry="6.5" fill="url(#${id}-i)" ${L}/>` +
  `<path d="M12 33 q2 6 4 0 q2 7 5 1 q3 6 5 0 q3 7 6 1 q3 6 5 0 q3 6 5 0 q2 6 4 0" fill="#fff" ${Lw(1.2)}/>` +
  [[22, 30], [32, 28], [42, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#E01A3C" ${Lw(1)}/>`).join('') +
  (candles ? [[20, 24], [32, 21], [44, 24]].map(([x, y], i) => `<rect x="${x - 1.8}" y="${y - 12}" width="3.6" height="12" fill="${['#5AA7F0', '#F5B820', '#7CCB6A'][i]}" ${Lw(1)}/><path d="M${x} ${y - 13} q-3 -4 0 -8 q3 4 0 8z" fill="#FFB020" ${Lw(1)}/>`).join('') : '') +
  gloss('M15 38 V46', 2)]
const scarfBody = [lin('lg-sc-a', [[0, '#FF6A5A'], [1, '#B0102E']]) + lin('lg-sc-b', [[0, '#5AA7F0'], [1, '#1B5FB0']]),
  shadow(32, 59, 22) + `<path d="M12 18 Q32 8 52 18 L50 28 Q32 20 14 28 Z" fill="url(#lg-sc-a)" ${L}/>` +
  `<path d="M36 24 L44 56 L34 58 L28 26 Z" fill="url(#lg-sc-a)" ${L}/>` +
  `<path d="M30 34 L38 32 M32 42 L40 40 M33 50 L42 48" stroke="#fff" stroke-width="3.2"/><path d="M18 16 L20 25 M26 13 L27 22 M38 13 L37 22 M46 16 L44 25" stroke="url(#lg-sc-b)" stroke-width="4"/>` +
  `<path d="M34 58 l-1 4 M37 57.6 l0 4 M40 57 l1 4 M43 56.4 l2 3.6" ${Lw(1.6)}/>`]
const toyBody = [lin('lg-ty-a', [[0, '#FFE07A'], [1, '#E0A010']]) + lin('lg-ty-b', [[0, '#FF8A7A'], [1, '#C42A1C']]),
  shadow(32, 59, 14) + `<path d="M32 6 V14" ${Lw(3)}/><path d="M12 30 Q32 6 52 30 Q44 52 32 58 Q20 52 12 30 Z" fill="url(#lg-ty-a)" ${L}/>` +
  `<path d="M14 34 Q32 44 50 34 Q46 44 40 50 Q32 54 24 50 Q18 44 14 34 Z" fill="url(#lg-ty-b)"/><path d="M12 30 Q32 6 52 30 Q44 52 32 58 Q20 52 12 30 Z" ${L}/>` +
  `<path d="M16 26 Q32 34 48 26" stroke="#1B5FB0" stroke-width="3"/>` + gloss('M20 24 Q24 18 28 16', 2.4)]
const letterBody = (id: string) => [lin(`${id}-p`, [[0, '#FFFFFF'], [1, '#EADFC6']]),
  shadow(32, 57, 24) + `<rect x="8" y="16" width="48" height="36" rx="3" fill="url(#${id}-p)" ${L}/><path d="M8 18 L32 38 L56 18" fill="#F3E7CC" ${L}/>` +
  `<path d="M8 50 L26 34 M56 50 L38 34" ${Lw(1.6)}/><circle cx="32" cy="38" r="5" fill="#E01A3C" ${Lw(1.6)}/>`]
const noteBody = [lin('lg-nt-p', [[0, '#FFFFFF'], [1, '#E6DCC4']]) + lin('lg-nt-c', [[0, '#7CCB6A'], [1, '#2E8B3A']]),
  shadow(30, 58, 22) + `<rect x="10" y="8" width="36" height="46" rx="3" fill="url(#lg-nt-c)" ${L}/><rect x="14" y="10" width="32" height="42" rx="2" fill="url(#lg-nt-p)" ${Lw(1.6)}/>` +
  `<path d="M19 20 h22 M19 27 h22 M19 34 h16" stroke="#8AA0C8" stroke-width="1.8" stroke-linecap="round"/>` + [14, 22, 30, 38, 46].map((y) => `<circle cx="10" cy="${y}" r="2.2" fill="#fff" ${Lw(1.2)}/>`).join('') +
  `<g transform="rotate(30 48 36)"><rect x="45" y="14" width="6" height="30" rx="1.5" fill="#FFD23F" ${Lw(1.6)}/><path d="M45 44 l3 7 l3 -7z" fill="#F3D9A4" ${Lw(1.4)}/></g>`]
const phoneBase = (id: string, screen: string, inner: string) => [lin(`${id}-b`, [[0, '#5A6678'], [1, '#2E3A4A']]) + lin(`${id}-s`, [[0, '#E8F6FF'], [1, screen]]),
  shadow(30, 59, 16) + `<rect x="16" y="6" width="28" height="50" rx="6" fill="url(#${id}-b)" ${L}/><rect x="19" y="11" width="22" height="38" rx="2" fill="url(#${id}-s)"/>` + inner +
  `<circle cx="30" cy="52.6" r="1.6" fill="#AEB8C4"/>` + gloss('M20 12 V20', 1.6)]
const bubble = (x: number, y: number, col: string, dots = true) => `<g transform="translate(${x} ${y})"><path d="M0 0 H20 Q24 0 24 4 V12 Q24 16 20 16 H8 L2 21 L4 16 Q0 16 0 12 Z" fill="${col}" ${Lw(1.6)}/>${dots ? '<circle cx="7" cy="8" r="1.6" fill="#fff"/><circle cx="12" cy="8" r="1.6" fill="#fff"/><circle cx="17" cy="8" r="1.6" fill="#fff"/>' : ''}</g>`
const potBody = (id: string) => [lin(`${id}-m`, [[0, '#D8E0E8'], [0.5, '#9AA6B2'], [1, '#6E7A86']], 1, 0),
  shadow(32, 59, 24) + `<path d="M12 28 H52 V50 Q52 56 46 56 H18 Q12 56 12 50 Z" fill="url(#${id}-m)" ${L}/><rect x="8" y="24" width="48" height="6" rx="3" fill="#7F8B97" ${L}/>` +
  `<path d="M4 34 H12 M52 34 H60" ${Lw(3)}/><path d="M26 24 V20 H38 V24" fill="#4A5260" ${Lw(1.8)}/>` +
  `<g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9" fill="none"><path d="M22 16 q-4 -5 0 -10"/><path d="M42 16 q-4 -5 0 -10"/></g>` + gloss('M16 34 V48', 2.2)]
const panBody = [lin('lg-pn-m', [[0, '#5A6678'], [1, '#2A3340']]),
  shadow(28, 58, 22) + `<path d="M40 38 L60 30" ${Lw(5)}/><path d="M40 38 L60 30" stroke="#9A6434" stroke-width="3" stroke-linecap="round"/>` +
  `<ellipse cx="26" cy="40" rx="22" ry="12" fill="url(#lg-pn-m)" ${L}/><ellipse cx="26" cy="38" rx="18" ry="8.6" fill="#3A4452"/>` +
  `<path d="M14 38 q4 -8 12 -6 q8 -4 12 4 q2 6 -8 7 q-12 3 -16 -5 Z" fill="#FFFFFF" ${Lw(1.4)}/><circle cx="26" cy="37" r="4.4" fill="#FFB020" ${Lw(1.2)}/>`]
const plate = `<ellipse cx="32" cy="46" rx="27" ry="10" fill="#F3F6F8" ${Lw(2)}/><ellipse cx="32" cy="44.6" rx="19" ry="6.4" fill="#E2E8EE"/>`
const breakfastBody = [lin('lg-bf-t', [[0, '#F7D29A'], [1, '#C98B4A']]),
  shadow(32, 59, 26) + plate + `<path d="M12 42 q0 -10 8 -10 h6 q6 0 6 8 v6 h-20 z" fill="url(#lg-bf-t)" ${Lw(1.8)}/>` +
  `<path d="M30 44 q2 -8 10 -8 q10 -1 12 6 q1 5 -8 5 q-12 2 -14 -3 Z" fill="#fff" ${Lw(1.4)}/><circle cx="41" cy="41.6" r="4" fill="#FFB020" ${Lw(1.2)}/>` +
  `<g transform="translate(44 10)"><path d="M-8 0 h16 l-2 14 h-12z" fill="#fff" ${Lw(1.6)}/><path d="M8 3 q6 0 4 6 q-2 3 -5 2" ${Lw(1.4)}/><ellipse cx="0" cy="1" rx="7" ry="1.6" fill="#8A4A1C"/></g>`]
const dinnerBody = [rad('lg-dn-k', [[0, '#FFF6E6'], [1, '#E2C9A0']]),
  shadow(32, 59, 26) + plate + [[20, 40], [32, 36], [44, 40], [26, 46], [38, 46]].map(([x, y]) =>
    `<path d="M${x - 7} ${y + 3} Q${x - 8} ${y - 5} ${x} ${y - 8} Q${x + 8} ${y - 5} ${x + 7} ${y + 3} Q${x} ${y + 6} ${x - 7} ${y + 3} Z" fill="url(#lg-dn-k)" ${Lw(1.4)}/><path d="M${x} ${y - 8} v-3" ${Lw(1.6)}/>`).join('') +
  `<g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9" fill="none"><path d="M24 22 q-3 -5 0 -10"/><path d="M40 22 q-3 -5 0 -10"/></g>`]
const lunchBody = [lin('lg-ln-b', [[0, '#FF8A5A'], [1, '#C0502A']]) + lin('lg-ln-s', [[0, '#FFD98A'], [1, '#E8A020']]),
  shadow(32, 59, 24) + `<path d="M8 30 H56 Q54 52 32 54 Q10 52 8 30 Z" fill="url(#lg-ln-b)" ${L}/><ellipse cx="32" cy="30" rx="24" ry="6" fill="url(#lg-ln-s)" ${L}/>` +
  `<circle cx="24" cy="29" r="2.4" fill="#5DAF55"/><circle cx="36" cy="31" r="2" fill="#E01A3C"/><circle cx="42" cy="28" r="2.2" fill="#5DAF55"/>` +
  `<path d="M44 30 L58 8" ${Lw(4)}/><path d="M44 30 L58 8" stroke="#D8E0E8" stroke-width="2.4" stroke-linecap="round"/>` +
  `<g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9" fill="none"><path d="M22 20 q-3 -5 0 -10"/><path d="M32 18 q-3 -5 0 -10"/></g>`]
const foodBody = [rad('lg-fd-m', [[0, '#E89A5A'], [1, '#9A4A1C']]),
  shadow(32, 59, 26) + plate + `<ellipse cx="26" cy="41" rx="10" ry="6" fill="url(#lg-fd-m)" ${Lw(1.6)}/>` +
  `<path d="M36 44 q4 -10 14 -6 q2 6 -6 8 z" fill="#5DAF55" ${Lw(1.4)}/><circle cx="40" cy="38" r="3" fill="#E01A3C" ${Lw(1.2)}/><circle cx="20" cy="46" r="2.6" fill="#FFD23F" ${Lw(1)}/>`]
const craftBody = [lin('lg-cr-s', [[0, '#FFE07A'], [1, '#F5A010']]),
  shadow(32, 59, 22) + `<path d="M24 6 L30 22 L47 22 L33 32 L38 49 L24 39 L10 49 L15 32 L1 22 L18 22 Z" fill="url(#lg-cr-s)" ${L}/>` + gloss('M20 22 L24 12', 2) +
  `<g transform="translate(44 40) rotate(-30)"><circle cx="-6" cy="10" r="4" fill="none" stroke="#E01A3C" stroke-width="2.6"/><circle cx="6" cy="10" r="4" fill="none" stroke="#E01A3C" stroke-width="2.6"/>
   <path d="M-4 6 L4 -14 M4 6 L-4 -14" stroke="#9AA6B2" stroke-width="3.2" stroke-linecap="round"/><path d="M-4 6 L4 -14 M4 6 L-4 -14" ${Lw(1)}/></g>`]
const bagBody = (id: string, a: string, b: string) => [lin(`${id}-b`, [[0, a], [1, b]]),
  shadow(32, 59, 20) + `<path d="M24 22 Q24 8 32 8 Q40 8 40 22" ${Lw(3)}/>` +
  `<path d="M12 20 H52 L49 54 Q49 57 46 57 H18 Q15 57 15 54 Z" fill="url(#${id}-b)" ${L}/><path d="M12 20 H52 L51.4 26 H12.6 Z" fill="#000" opacity=".1"/>` +
  `<path d="M26 36 a6 6 0 0 1 12 0 v10 h-12 z" fill="#fff" opacity=".85" ${Lw(1.4)}/>` + gloss('M17 26 V48', 2.2)]
const cartBody = (id: string, col: string) => [lin(`${id}-c`, [[0, '#E6EEF6'], [1, '#9AB0C8']]),
  shadow(32, 59, 24) + `<path d="M4 10 H12 L18 40 H50 L56 18 H14" fill="url(#${id}-c)" ${L}/><path d="M16 28 H53 M22 18 V40 M30 18 V40 M38 18 V40 M46 18 V40" stroke="#6E8CA3" stroke-width="1.4"/>` +
  `<path d="M18 40 L16 46 H50" ${L}/><circle cx="22" cy="52" r="4.4" fill="#3A4452" ${Lw(1.6)}/><circle cx="46" cy="52" r="4.4" fill="#3A4452" ${Lw(1.6)}/>` +
  `<rect x="22" y="8" width="12" height="12" rx="2" fill="${col}" ${Lw(1.6)}/><rect x="36" y="4" width="10" height="16" rx="2" fill="#F5B820" ${Lw(1.6)}/>`]
const handsBody = (id: string) => [lin(`${id}-g`, [[0, '#FF6A8A'], [1, '#C02050']]),
  shadow(32, 59, 26) + `<path d="M2 48 Q10 40 20 42 L30 46 Q34 48 30 51 L20 50" fill="#F6CDA4" ${L}/><path d="M62 48 Q54 40 44 42 L34 46 Q30 48 34 51 L44 50" fill="#E6AE78" ${L}/>` +
  `<rect x="20" y="18" width="24" height="22" rx="3" fill="url(#${id}-g)" ${L}/><rect x="29" y="18" width="6" height="22" fill="#FFE08A" ${Lw(1.4)}/>` +
  `<path d="M32 18 q-8 -10 -12 -4 q0 4 12 4 q8 -10 12 -4 q0 4 -12 4" fill="#FFE08A" ${Lw(1.4)}/>`]
const planeBody = (id: string, col: string) => [lin(`${id}-p`, [[0, '#FFFFFF'], [1, col]], 1, 1),
  shadow(32, 59, 18) + `<path d="M4 30 L58 8 L44 52 L30 38 Z" fill="url(#${id}-p)" ${L}/><path d="M30 38 L58 8 L26 48 Z" fill="${col}" opacity=".6" ${Lw(1.6)}/>` +
  `<path d="M2 46 q8 -4 14 0 q6 4 12 0" stroke="#8AA0C8" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 4"/>`]
const callBody = (id: string, col: string) => [lin(`${id}-h`, [[0, col], [1, '#2E3A4A']]),
  shadow(30, 59, 18) + `<path d="M14 12 Q8 14 9 22 Q12 40 30 52 Q38 56 44 50 L46 46 Q47 43 44 41 L37 37 Q34 36 32 39 L30 41 Q22 36 18 26 L21 24 Q24 22 23 19 L19 12 Q17 10 14 12 Z" fill="url(#${id}-h)" ${L}/>` +
  `<g fill="none" stroke="#E01A3C" stroke-width="2.8" stroke-linecap="round"><path d="M38 14 q8 2 10 10"/><path d="M40 6 q14 3 16 18"/></g>`]
const sayBody = (id: string, col: string) => [lin(`${id}-b`, [[0, '#FFFFFF'], [1, col]]),
  shadow(32, 59, 20) + `<path d="M6 10 H58 Q60 10 60 14 V40 Q60 44 56 44 H28 L16 54 L18 44 H8 Q4 44 4 40 V14 Q4 10 8 10 Z" fill="url(#${id}-b)" ${L}/>` +
  `<circle cx="20" cy="27" r="3.4" fill="${INK}"/><circle cx="32" cy="27" r="3.4" fill="${INK}"/><circle cx="44" cy="27" r="3.4" fill="${INK}"/>`]

/* ═════════ «Для кого»: вещь + стрелка + медальон ═════════ */
const ARROW = '#E01A3C'
/** to: кому (медальон), dir: 'out' — от меня к нему, 'in' — ко мне, 'self' — петлёй себе. */
const forWho = (name: string, item: string, who: keyof typeof PORTRAIT, dir: 'out' | 'in' | 'self' = 'out') => {
  const arrow = dir === 'self'
    ? `<path d="M40 14 Q60 10 58 30 Q56 40 50 40" fill="none" stroke="${ARROW}" stroke-width="3.4" stroke-linecap="round"/><path d="M54 37 L49 41 L55 44" fill="none" stroke="${ARROW}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
    : dir === 'in'
      ? `<path d="M30 40 Q34 52 42 50" fill="none" stroke="${ARROW}" stroke-width="3.4" stroke-linecap="round"/><path d="M38 46 L43 50 L38 54" fill="none" stroke="${ARROW}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M34 30 Q44 26 46 34" fill="none" stroke="${ARROW}" stroke-width="3.4" stroke-linecap="round"/><path d="M42 31 L46 36 L50 31" fill="none" stroke="${ARROW}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
  return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="lg-${name}">${nest(item, 0, 0, 44)}${arrow}${nest(PORTRAIT[who], 36, 36, 28)}</svg>`
}

const flowers = art('flowers', ...flowersBody('lg-fl'))
const book = PWHO.book
const pot = art('pot', ...potBody('lg-pt'))
const pan = art('pan', ...panBody)
const letter = art('letter', ...letterBody('lg-lt'))
const note = art('note', ...noteBody)
const craft = art('craft', ...craftBody)
const bagSelf = art('bag_s', ...bagBody('lg-bg1', '#FFB36A', '#D9700C'))
const cart = art('cart', ...cartBody('lg-ct', '#E01A3C'))
const hands = art('hands', ...handsBody('lg-hd'))
const plane = art('plane', ...planeBody('lg-pl', '#BFD9F6'))
const call = art('call', ...callBody('lg-cl', '#5AA7F0'))
const say = art('say', ...sayBody('lg-sy', '#DDEBFF'))
const phoneMsg = (id: string, scr: string, inner: string) => art(id, ...phoneBase(`lg-${id}`, scr, inner))

/* ═════════ Гости и праздник ═════════ */
const door = art('door_in', lin('lg-dr-l', [[0, '#FFF3C2'], [1, '#FFD27A']]) + lin('lg-dr-d', [[0, '#C98B4A'], [1, '#8C5A31']]),
  shadow(32, 60, 24) + `<rect x="14" y="6" width="34" height="52" fill="url(#lg-dr-l)" ${L}/>` +
  `<path d="M14 6 L4 10 V58 L14 58 Z" fill="url(#lg-dr-d)" ${L}/><circle cx="8" cy="34" r="1.8" fill="#F5B820" ${Lw(1)}/>` +
  `<path d="M8 58 H56 L52 62 H12 Z" fill="#E01A3C" ${Lw(1.6)}/><path d="M18 58 V54 Q31 46 44 54 V58" fill="#FFFFFF" opacity=".5"/>` +
  `<g stroke="#F5B820" stroke-width="2.4" stroke-linecap="round"><path d="M52 14 l6 -4 M54 24 h7 M52 34 l6 4"/></g>`)
const chair = art('chair', lin('lg-ch-w', [[0, '#E0A060'], [1, '#9A6434']]) + lin('lg-ch-s', [[0, '#FF8A7A'], [1, '#C42A1C']]),
  shadow(32, 60, 20) + `<path d="M18 6 H46 V34 H18 Z" fill="url(#lg-ch-w)" ${L}/><path d="M22 12 H42 M22 20 H42 M22 28 H42" stroke="#7A4A26" stroke-width="2"/>` +
  `<path d="M12 34 H52 L50 42 H14 Z" fill="url(#lg-ch-s)" ${L}/><path d="M16 42 L14 58 M48 42 L50 58 M20 42 V52 M44 42 V52" ${Lw(3)}/>`)
const treat = art('treat', '', nest(FOOD_ART.khach, 0, 6, 58) + `<g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".95" fill="none"><path d="M22 14 q-4 -5 0 -10"/><path d="M34 12 q-4 -5 0 -10"/><path d="M46 14 q-4 -5 0 -10"/></g>` +
  `<path d="M54 44 q6 -2 8 4" ${Lw(2)}/>`)
const popper = art('popper', lin('lg-pp-c', [[0, '#FFE07A'], [1, '#E0A010']], 1, 0) + lin('lg-pp-s', [[0, '#5AA7F0'], [1, '#1B5FB0']], 1, 0),
  shadow(22, 60, 14) + `<path d="M10 58 L22 26 L36 40 Z" fill="url(#lg-pp-c)" ${L}/><path d="M14 48 L28 36 M18 38 L26 32" stroke="#E01A3C" stroke-width="3"/>` +
  `<path d="M28 32 q8 -14 20 -10 q8 4 0 10 q-6 4 8 -16" stroke="url(#lg-pp-s)" stroke-width="3" stroke-linecap="round"/>` +
  [[40, 10, '#E01A3C'], [52, 18, '#7CCB6A'], [34, 18, '#F5B820'], [56, 32, '#B48AE0'], [46, 40, '#5AA7F0']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="5" height="5" rx="1" fill="${c}" transform="rotate(25 ${x} ${y})" ${Lw(1)}/>`).join(''))
const guests = art('guests', lin('lg-gs-w', [[0, '#FFE9C8'], [1, '#F3CF98']]),
  shadow(32, 60, 28) + `<rect x="4" y="8" width="56" height="50" rx="4" fill="url(#lg-gs-w)" ${L}/>` +
  nest(PWHO.nino, 4, 18, 30) + nest(PWHO.mom, 30, 18, 30) + `<path d="M8 12 Q32 2 56 12" stroke="#E01A3C" stroke-width="2.4"/>` +
  [[14, 9], [24, 6], [34, 5], [44, 6], [52, 9]].map(([x, y], i) => `<circle cx="${x}" cy="${y + 3}" r="2.4" fill="${['#F5B820', '#7CCB6A', '#5AA7F0', '#E01A3C', '#B48AE0'][i]}" ${Lw(1)}/>`).join(''))
const thanks = art('thanks', lin('lg-th-c', [[0, '#FFFDF6'], [1, '#EADFC6']]),
  shadow(32, 59, 22) + `<path d="M10 14 L54 10 L56 50 L12 54 Z" fill="url(#lg-th-c)" ${L}/>` +
  `<path d="M20 26 q12 -6 24 -2 M20 34 q10 -4 18 0 M20 42 q8 -3 14 0" stroke="#C8405A" stroke-width="2" stroke-linecap="round"/>` + nest(flowers, 34, 30, 30))
const boxOpen = art('box', lin('lg-bx-b', [[0, '#E8C08A'], [1, '#B07A40']]) + lin('lg-bx-i', [[0, '#8A5A2A'], [1, '#C09060']]),
  shadow(32, 59, 24) + `<path d="M10 26 L32 18 L54 26 L32 34 Z" fill="url(#lg-bx-i)" ${L}/>` +
  `<path d="M10 26 V48 L32 58 V34 Z" fill="url(#lg-bx-b)" ${L}/><path d="M54 26 V48 L32 58 V34 Z" fill="#C8955A" ${L}/>` +
  `<path d="M10 26 L2 16 L24 8 L32 18 M54 26 L62 16 L40 8 L32 18" fill="#E0B47A" ${L}/>` + gloss('M14 32 V44', 2))

const bd = art('bdcake', ...cakeBody('lg-bd', true))
const cake = art('cake', ...cakeBody('lg-ck', false))
const scarf = art('scarf', ...scarfBody)
const lunch = art('lunch', ...lunchBody)
const dinner = art('dinner', ...dinnerBody)
const food = art('food', ...foodBody)
const bdday = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="lg-bdday">${nest(bd, 6, 8, 52)}` +
  [[6, 10, '#E01A3C'], [54, 8, '#7CCB6A'], [10, 30, '#F5B820'], [56, 28, '#B48AE0'], [30, 2, '#5AA7F0']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="5" height="5" rx="1" fill="${c}" transform="rotate(30 ${x} ${y})" stroke="${INK}" stroke-width="1"/>`).join('') + '</svg>'
const flowersHand = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="lg-flowers_hand">${nest(hands, 0, 6, 58)}${nest(flowers, 16, 0, 34)}</svg>`

export const ART: Record<string, string> = {
  ...giftArt, forwhom, flowers, book, scarf, toy: art('toy', ...toyBody), cake, bdcake: bd, bdday, flowers_hand: flowersHand,
  wine: FOOD_ART.wine, glass: PD.glass, box: boxOpen,
  breakfast: art('breakfast', ...breakfastBody), dinner, lunch, food, craft, pot,
  // вещь и кому она
  book_me: forWho('book_me', book, 'me', 'in'), scarf_me: forWho('scarf_me', scarf, 'me', 'in'), cake_nino: forWho('cake_nino', cake, 'nino'),
  flowers_mom: forWho('flowers_mom', flowers, 'mom'), gift_mom: forWho('gift_mom', giftArt.gift_pink, 'mom'), gift_mom2: forWho('gift_mom2', giftArt.gift_rose, 'mom'),
  gift_you: forWho('gift_you', giftArt.gift_blue, 'you'), gift_you2: timed(forWho('gift_you2', giftArt.gift_green, 'you'), 'future'),
  dinner_mom: forWho('dinner_mom', dinner, 'mom'), food_tamar: forWho('food_tamar', food, 'tamar'), lunch_you: forWho('lunch_you', lunch, 'you'),
  // для себя / для него: готовлю, пишу, делаю
  cook_self: forWho('cook_self', pan, 'self', 'self'), cook_him: forWho('cook_him', pan, 'he'),
  note_self: forWho('note_self', note, 'self', 'self'), letter_him: forWho('letter_him', letter, 'he'), letter_mom: forWho('letter_mom', letter, 'mom'),
  make_self: forWho('make_self', craft, 'self', 'self'), make_him: forWho('make_him', craft, 'he'), make_him_past: timed(forWho('make_him_p', craft, 'he'), 'past'),
  make_you_fut: timed(forWho('make_you', craft, 'you'), 'future'),
  // купил / куплю
  bag_self: forWho('bag_self', bagSelf, 'self', 'self'), bag_him: forWho('bag_him', bagSelf, 'he'), bag_you: forWho('bag_you', bagSelf, 'you'),
  bag_me: forWho('bag_me', bagSelf, 'me', 'in'), bag_other: forWho('bag_other', bagSelf, 'tamar'),
  cart_self: forWho('cart_self', cart, 'self', 'self'), cart_him: forWho('cart_him', cart, 'he'), cart_mom: forWho('cart_mom', cart, 'mom'),
  // подарил
  give: hands, give_you: forWho('give_you', hands, 'you'), give_me: forWho('give_me', hands, 'me', 'in'), give_her: forWho('give_her', hands, 'nino'),
  book_gift: forWho('book_gift', book, 'nino'),
  // отправил, позвонил, сказал
  send_him: forWho('send_him', plane, 'he'), send_you: forWho('send_you', plane, 'you'), send_me: forWho('send_me', plane, 'me', 'in'),
  message: phoneMsg('message', '#9FD6FF', bubble(18, 18, '#1B5FB0')), message_in: forWho('message_in', phoneMsg('msg_in', '#B6F0C2', bubble(18, 22, '#3E8E41')), 'me', 'in'),
  message_out: phoneMsg('message_out', '#FFE3A0', bubble(18, 16, '#E0A010') + `<path d="M22 44 H38 M33 40 L38 44 L33 48" ${Lw(1.8)}/>`),
  call_him: forWho('call_him', call, 'he'), call_me: forWho('call_me', call, 'me', 'in'), call_mom: forWho('call_mom', call, 'mom'),
  say_him: forWho('say_him', say, 'he'), say_me: forWho('say_me', say, 'me', 'in'), say_self_him: forWho('say_self_him', art('say2', ...sayBody('lg-sy2', '#FFE3A0')), 'he'),
  pot_him: forWho('pot_him', pot, 'he'), pot_you: forWho('pot_you', pot, 'you'), pot_you_fut: timed(forWho('pot_you_f', pot, 'you'), 'future'),
  // гости
  guests, door_in: door, chair, treat, popper, thanks,
  // медальоны «кому»
  r_self: bombora, r_dad: PWHO.dad, r_you: PWHO.friend, r_he: PWHO.cat, r_mom: PWHO.mom, r_nino: PWHO.nino, r_tamar: PWHO.woman,
}
