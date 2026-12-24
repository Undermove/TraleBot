// Объёмные картинки модуля «Надо было…» (по образцу b1/if-then/art.ts): ключ → SVG 64×64. id градиентов — с префиксом ms-.
// THINGS — сами вещи: они же летают по плёнке «Машины времени» и по перрону (sprites.ts). ART — картинки фраз:
// вещь + метка времени (часы назад — «было», лист календаря — «ещё можно») + чья это беда (портрет в углу).
import { bomboraHead, catBody } from '../../lessonkit/puppets'
import { timed } from '../../lessonkit/timeBadge'
import { FOOD_ART } from '../../city/foodArt'

const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const DEFS =
  lin('ms-red', [[0, '#FF6B81'], [0.55, '#E01A3C'], [1, '#9E0F28']]) + lin('ms-blue', [[0, '#5E9BE6'], [0.55, '#1B5FB0'], [1, '#0F3C74']]) +
  lin('ms-gold', [[0, '#FFE48A'], [0.55, '#F5B820'], [1, '#B97A08']]) + lin('ms-leaf', [[0, '#7CCB7F'], [0.55, '#3E8E41'], [1, '#22602A']]) +
  lin('ms-wood', [[0, '#D9A066'], [0.6, '#A8692E'], [1, '#6B3D14']]) + lin('ms-paper', [[0, '#FFFEF8'], [0.7, '#F6EEDB'], [1, '#D9CBAA']], 1, 1) +
  lin('ms-glass', [[0, '#E9F6FF'], [0.6, '#A9D4F2'], [1, '#5E9BCB']], 1, 1) + lin('ms-steel', [[0, '#FFFFFF'], [0.5, '#DCE3EA'], [1, '#8E9AA8']], 1, 1) +
  lin('ms-crust', [[0, '#F7CF8A'], [0.6, '#E0A04A'], [1, '#A8692E']]) + lin('ms-coal', [[0, '#6A5F5A'], [1, '#1E1916']]) + lin('ms-cloud', [[0, '#FFFFFF'], [1, '#B9C6D4']])
const INK = '#2A1F18'
const s = (w = 1.8) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const art = (name: string, body: string) => `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="ms-${name}"><defs>${DEFS}</defs>${body}</svg>`
const gl = (d: string, w = 2.4, o = 0.75) => `<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`

const T: Record<string, string> = {
  umbrella: `<g transform="rotate(18 32 32)"><path d="M32 5l8 38H24z" fill="url(#ms-red)" ${s()}/><path d="M32 8v34M28 24h8" stroke="#7E0C20" stroke-width="1.4"/><path d="M32 43v8q0 6-6 6t-6-6" ${s(3.4)}/>${gl('M30 15l-3 20', 2)}</g>`,
  umbopen: `<path d="M4 34a28 25 0 0 1 56 0q-5-5-9.400 0-4.600-5-9.300 0-4.600-5-9.300 0-4.700-5-9.300 0-4.700-5-9.300 0-4.700-5-9.400 0z" fill="url(#ms-red)" ${s()}/><path d="M23 33q2-18 9-23M41 33q-2-18-9-23" stroke="#7E0C20" stroke-width="1.3"/><path d="M32 6v5M32 33v20q0 6 5 6t5-5" ${s(3)}/>${gl('M12 25q5-9 13-11')}`,
  alarm: `<path d="M16 54l-5 6M48 54l5 6" ${s(4)}/><path d="M9 20a10 10 0 0 1 14-12zM55 20A10 10 0 0 0 41 8z" fill="url(#ms-gold)" ${s()}/><circle cx="32" cy="36" r="22" fill="url(#ms-red)" ${s()}/><circle cx="32" cy="36" r="16" fill="url(#ms-paper)" ${s(1.4)}/><path d="M32 36l-6-8M32 36l0-12" ${s(3)}/><circle cx="32" cy="36" r="2.400" fill="${INK}"/><path d="M32 13V7M27 6h10" ${s(3)}/>${gl('M14 31q2-9 9-13')}`,
  window: `<rect x="8" y="6" width="48" height="50" rx="3" fill="url(#ms-wood)" ${s()}/><rect x="13" y="11" width="38" height="40" fill="url(#ms-glass)" ${s(1.4)}/><path d="M32 11v40M13 30h38" stroke="#8A5424" stroke-width="4"/><rect x="5" y="54" width="54" height="6" rx="2" fill="url(#ms-crust)" ${s()}/>${gl('M17 25l7-10M37 26l7-11', 2.6)}`,
  jacket: `<path d="M22 8q10 7 20 0l13 9 5 25-9 3-4-16v29H17V29l-4 16-9-3 5-25z" fill="url(#ms-blue)" ${s()}/><path d="M32 13v45" stroke="#0F3C74" stroke-width="2"/><path d="M22 8q10 7 20 0l-3 9H25z" fill="url(#ms-gold)" ${s(1.4)}/><circle cx="36" cy="27" r="1.800" fill="#F5B820"/><circle cx="36" cy="37" r="1.800" fill="#F5B820"/><circle cx="36" cy="47" r="1.800" fill="#F5B820"/><path d="M20 43h8M39 43h5" stroke="#0F3C74" stroke-width="2.400"/>${gl('M17 17l-5 16')}`,
  key: `<g transform="rotate(-38 32 32)"><circle cx="16" cy="32" r="12" fill="url(#ms-gold)" ${s()}/><circle cx="14" cy="32" r="5" fill="#FDFAEF" ${s(1.400)}/><path d="M28 28h30v8h-4v7h-6v-7h-4v5h-6v-5H28z" fill="url(#ms-gold)" ${s()}/>${gl('M8 27q3-5 8-5M32 31h20', 2)}</g>`,
  ticket: `<g transform="rotate(-10 32 32)"><path d="M5 18h54v9a5 5 0 0 0 0 10v9H5v-9a5 5 0 0 0 0-10z" fill="url(#ms-gold)" ${s()}/><path d="M43 19v26" stroke="${INK}" stroke-width="1.800" stroke-dasharray="3 3"/><path d="M13 37V28q0-3 3-3h16q3 0 3 3v9zM13 33h22" fill="#fff" ${s(1.500)}/><circle cx="18" cy="38" r="2.200" fill="${INK}"/><circle cx="30" cy="38" r="2.200" fill="${INK}"/><path d="M48 27h6M48 32h6M48 37h4" ${s(1.800)}/></g>`,
  cake: `<ellipse cx="32" cy="55" rx="28" ry="5" fill="#fff" ${s()}/><path d="M9 33h46v17q-23 8-46 0z" fill="url(#ms-crust)" ${s()}/><path d="M9 33q23-10 46 0v6q-4 5-7 0-4 6-8 1-4 6-8 0-4 6-8 0-4 5-8-1-3 5-7 0z" fill="#FFF3F5" ${s()}/><circle cx="32" cy="24" r="5.500" fill="url(#ms-red)" ${s(1.500)}/><path d="M33 19q2-8 9-9" ${s(1.800)}/><circle cx="18" cy="31" r="2.600" fill="#E01A3C"/><circle cx="46" cy="31" r="2.600" fill="#E01A3C"/>${gl('M14 44v4M29 22q1-2 3-2', 2)}`,
  burnt: `<path d="M20 20q-6-6 0-11t0-8M34 17q-6-6 0-10t1-7M46 21q-5-5 0-10" stroke="#8C8480" stroke-width="3.400" stroke-linecap="round" opacity=".8"/><ellipse cx="32" cy="56" rx="28" ry="5" fill="#fff" ${s()}/><path d="M9 34q8-9 14-5 9-7 16-1 10-4 16 6v17q-23 8-46 0z" fill="url(#ms-coal)" ${s()}/><path d="M17 40l5 4-3 5M34 38l-3 6 6 5M47 40l-4 5" stroke="#E8622A" stroke-width="2.200" stroke-linecap="round"/>`,
  slice: `<path d="M6 44L46 18q12 5 12 16v18H6z" fill="url(#ms-crust)" ${s()}/><path d="M6 44L46 18q12 5 12 16v2L6 46z" fill="#FFF3F5" ${s()}/><path d="M8 50h49" stroke="#E01A3C" stroke-width="3"/><circle cx="43" cy="23" r="5" fill="url(#ms-red)" ${s(1.500)}/>`,
  moon: `<rect x="5" y="36" width="54" height="20" rx="9" fill="url(#ms-paper)" ${s()}/><path d="M14 44q18 6 36 0" stroke="#D9CBAA" stroke-width="2.400"/><path d="M43 5a17 17 0 1 0 12 25A15 15 0 0 1 43 5z" fill="url(#ms-gold)" ${s()}/><path d="M9 13h9l-9 10h9M22 5h6l-6 7h6" stroke="#1B5FB0" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`,
  phone: `<path d="M10 28q0-16 22-16t22 16v6H42v-6q-10-4-20 0v6H10z" fill="url(#ms-blue)" ${s()}/><path d="M18 34q14-8 28 0l7 22H11z" fill="url(#ms-blue)" ${s()}/><circle cx="32" cy="44" r="9" fill="url(#ms-paper)" ${s(1.500)}/><circle cx="32" cy="44" r="3" fill="${INK}"/><path d="M52 8q6 3 7 9M12 8q-6 3-7 9" stroke="#E01A3C" stroke-width="2.800" stroke-linecap="round"/>${gl('M16 24q4-6 11-7')}`,
  gift: `<rect x="8" y="28" width="48" height="30" rx="2" fill="url(#ms-blue)" ${s()}/><rect x="5" y="19" width="54" height="12" rx="2" fill="url(#ms-blue)" ${s()}/><path d="M27 19h10v39H27z" fill="url(#ms-gold)" ${s(1.400)}/><path d="M32 19Q14 19 16 9t16 10Q50-1 48 9T32 19z" fill="url(#ms-gold)" ${s()}/>${gl('M12 34v18')}`,
  door: `<rect x="12" y="4" width="40" height="56" rx="2" fill="url(#ms-crust)" ${s()}/><rect x="16" y="8" width="32" height="52" fill="url(#ms-wood)" ${s(1.400)}/><rect x="21" y="14" width="22" height="15" rx="1.500" fill="url(#ms-glass)" ${s(1.300)}/><rect x="21" y="36" width="22" height="17" rx="1.500" stroke="#5A3212" stroke-width="2"/><circle cx="43" cy="33" r="2.800" fill="url(#ms-gold)" ${s(1.200)}/>`,
  fridge: `<rect x="13" y="3" width="38" height="56" rx="5" fill="url(#ms-steel)" ${s()}/><path d="M13 23h38" ${s(1.600)}/><path d="M19 11v7M19 28v13" ${s(3)}/><circle cx="40" cy="13" r="3" fill="#E01A3C"/><rect x="33" y="31" width="11" height="9" fill="#F5B820" ${s(1.200)} transform="rotate(8 38 35)"/><path d="M18 59v3M46 59v3" ${s(3)}/>`,
  fish: `<path d="M44 32L60 19q-3 13 0 26z" fill="url(#ms-blue)" ${s()}/><path d="M4 33q18-22 43-1Q22 54 4 33z" fill="url(#ms-steel)" ${s()}/><path d="M20 21q6 11 0 23M29 27q4 4 0 10M36 28q3 4 0 8" stroke="#5E7A94" stroke-width="2" stroke-linecap="round"/><circle cx="13" cy="30" r="2.600" fill="${INK}"/><path d="M5 35q4 1 6-1" ${s(1.500)}/>`,
  kettle: `<path d="M44 26q14-3 15-14l-7 1q-2 7-10 7z" fill="url(#ms-red)" ${s()}/><path d="M17 20q15-22 30 0" ${s(4)}/><path d="M12 54q-5-32 20-34 25 2 20 34z" fill="url(#ms-red)" ${s()}/><ellipse cx="32" cy="21" rx="12" ry="3.500" fill="url(#ms-gold)" ${s(1.500)}/><circle cx="32" cy="16" r="3" fill="${INK}"/>${gl('M19 45q-1-13 7-18', 3)}`,
  bubble: `<path d="M12 6h40q8 0 8 8v20q0 8-8 8H34L20 57l1-15h-9q-8 0-8-8V14q0-8 8-8z" fill="url(#ms-paper)" ${s()}/><circle cx="19" cy="24" r="3.600" fill="#1B5FB0"/><circle cx="32" cy="24" r="3.600" fill="#1B5FB0"/><circle cx="45" cy="24" r="3.600" fill="#1B5FB0"/>`,
  secret: `<path d="M12 4h40q8 0 8 8v24q0 8-8 8H34L20 59l1-15h-9q-8 0-8-8V12q0-8 8-8z" fill="url(#ms-paper)" ${s()}/><rect x="19" y="19" width="26" height="19" fill="url(#ms-red)" ${s(1.500)}/><path d="M29 19h6v19h-6z" fill="#F5B820"/><path d="M32 18q-12 0-9-8 5-2 9 8 4-10 9-8 3 8-9 8z" fill="#F5B820" ${s(1.300)}/>`,
  bus: `<rect x="3" y="13" width="58" height="36" rx="6" fill="url(#ms-gold)" ${s()}/><path d="M8 19h12v13H8zM24 19h12v13H24zM40 19h16v13H40z" fill="url(#ms-glass)" ${s(1.300)}/><path d="M3 38h58" stroke="#E01A3C" stroke-width="3"/><circle cx="17" cy="50" r="7" fill="#3A342F" ${s(1.500)}/><circle cx="47" cy="50" r="7" fill="#3A342F" ${s(1.500)}/><circle cx="17" cy="50" r="2.400" fill="#DCE3EA"/><circle cx="47" cy="50" r="2.400" fill="#DCE3EA"/>`,
  train: `<path d="M20 8h26q10 2 12 22v18H6V22q0-14 14-14z" fill="url(#ms-leaf)" ${s()}/><path d="M13 17h14v14H13zM33 17h16l4 14H33z" fill="url(#ms-glass)" ${s(1.300)}/><path d="M6 39h52" stroke="#F5B820" stroke-width="4"/><circle cx="18" cy="51" r="6" fill="#3A342F" ${s(1.500)}/><circle cx="32" cy="51" r="6" fill="#3A342F" ${s(1.500)}/><circle cx="46" cy="51" r="6" fill="#3A342F" ${s(1.500)}/><path d="M2 60h60" ${s(2.600)}/>`,
  taxi: `<path d="M14 27l7-14h22l9 14 8 3v16H4V30z" fill="url(#ms-gold)" ${s()}/><path d="M19 27l5-10h7v10zM35 17h6l6 10H35z" fill="url(#ms-glass)" ${s(1.300)}/><rect x="25" y="5" width="14" height="8" rx="2" fill="#fff" ${s(1.500)}/><path d="M6 36h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6" stroke="${INK}" stroke-width="3"/><circle cx="17" cy="48" r="7" fill="#3A342F" ${s(1.500)}/><circle cx="48" cy="48" r="7" fill="#3A342F" ${s(1.500)}/>`,
  house: `<path d="M12 28h40v31H12z" fill="url(#ms-paper)" ${s()}/><path d="M4 31L32 6l28 25z" fill="url(#ms-red)" ${s()}/><rect x="26" y="40" width="13" height="19" fill="url(#ms-wood)" ${s(1.400)}/><rect x="16" y="35" width="8" height="9" fill="#FFE48A" ${s(1.300)}/><rect x="42" y="35" width="7" height="9" fill="#FFE48A" ${s(1.300)}/>`,
  money: `<rect x="4" y="16" width="50" height="28" rx="3" fill="url(#ms-leaf)" ${s()} transform="rotate(-6 30 30)"/><circle cx="29" cy="30" r="8" fill="#D8ECD3" ${s(1.300)}/><circle cx="46" cy="44" r="13" fill="url(#ms-gold)" ${s()}/><circle cx="46" cy="44" r="8" stroke="#8A5A08" stroke-width="1.800"/>`,
  rain: `<path d="M16 36a11 11 0 0 1 1-22 15 15 0 0 1 28 0 11 11 0 0 1 3 22z" fill="url(#ms-cloud)" ${s()}/><path d="M18 43l-4 9M31 43l-4 14M44 43l-4 9" stroke="#1B5FB0" stroke-width="3.600" stroke-linecap="round"/>`,
  bulb: `<path d="M32 5a18 18 0 0 1 10 33q-2 2-2 6H24q0-4-2-6A18 18 0 0 1 32 5z" fill="url(#ms-gold)" ${s()}/><path d="M25 49h14M27 55h10" ${s(3.600)}/><path d="M27 43l-4-15 9 5 9-5-4 15" ${s(1.600)}/>${gl('M20 19q3-7 9-8')}`,
  loop: `<rect x="8" y="10" width="48" height="46" rx="6" fill="url(#ms-paper)" ${s()}/><path d="M8 22V16q0-6 6-6h36q6 0 6 6v6z" fill="url(#ms-red)" ${s()}/><path d="M20 4v10M44 4v10" ${s(3.400)}/><path d="M22 40a10 10 0 1 1 4 8" stroke="#3E8E41" stroke-width="4" stroke-linecap="round"/><path d="M15 36l7 7 6-8z" fill="#3E8E41"/>`,
  late: `<path d="M18 5h28v6q0 11-10 21 10 10 10 21v6H18v-6q0-11 10-21-10-10-10-21z" fill="url(#ms-glass)" ${s()}/><path d="M14 5h36M14 59h36" ${s(4.600)}/><path d="M21 56q2-9 11-13 9 4 11 13z" fill="url(#ms-gold)"/><path d="M32 33v8" stroke="#B97A08" stroke-width="2"/>`,
  tea: `<path d="M8 22h38v14q0 18-19 18T8 36z" fill="url(#ms-blue)" ${s()}/><path d="M46 26q12-2 11 8t-13 8" ${s(3.600)}/><ellipse cx="27" cy="23" rx="19" ry="5" fill="#A8541E" ${s(1.500)}/><path d="M20 15q-4-5 0-10M31 15q-4-5 0-10" stroke="#8E9AA8" stroke-width="3" stroke-linecap="round"/><ellipse cx="27" cy="58" rx="22" ry="3.500" fill="#fff" ${s(1.500)}/>`,
  cloth: `<path d="M6 10h52l-5 44-7-5-7 7-7-6-7 6-7-7-7 5z" fill="#fff" ${s()}/><path d="M7 20h50M8 32h48M10 44h44M20 10l1 41M32 10v40M44 10l-1 41" stroke="#E01A3C" stroke-width="3.400" opacity=".75"/>`,
  suitcase: `<path d="M22 18v-6q0-4 4-4h12q4 0 4 4v6" ${s(4)}/><rect x="5" y="18" width="54" height="38" rx="6" fill="url(#ms-wood)" ${s()}/><path d="M16 18v38M48 18v38" stroke="#6B3D14" stroke-width="3.600"/><rect x="26" y="31" width="12" height="9" rx="2" fill="url(#ms-gold)" ${s(1.500)}/>${gl('M22 24h20')}`,
  horn: `<path d="M8 26h10L48 8v46L18 38H8z" fill="url(#ms-red)" ${s()}/><path d="M18 38l4 18h8l-4-15" fill="url(#ms-gold)" ${s()}/><path d="M54 20q6 11 0 22" stroke="#1B5FB0" stroke-width="4" stroke-linecap="round"/><path d="M48 8v46" ${s(3)}/>`,
  tv: `<path d="M20 4l12 12L46 3" ${s(3)}/><rect x="4" y="15" width="56" height="40" rx="7" fill="url(#ms-wood)" ${s()}/><rect x="10" y="21" width="34" height="28" rx="5" fill="url(#ms-glass)" ${s(1.500)}/><path d="M22 28l12 7-12 7z" fill="#E01A3C"/><circle cx="52" cy="28" r="3" fill="url(#ms-gold)" ${s(1.200)}/><circle cx="52" cy="39" r="3" fill="url(#ms-gold)" ${s(1.200)}/>`,
  coal: `<path d="M8 46l6-20 16-12 18 6 9 20-10 14H18z" fill="url(#ms-coal)" ${s()}/><path d="M20 30l10 6-3 9M41 25l-6 9 8 7" stroke="#E8622A" stroke-width="2.400" stroke-linecap="round"/>`,
  start: `<circle cx="32" cy="34" r="25" fill="url(#ms-leaf)" ${s()}/><path d="M25 21l19 13-19 13z" fill="#fff" ${s()}/>${gl('M13 27q4-9 12-13')}`,
  hand: `<path d="M6 32q0-7 8-7h15l-3-14q0-7 6-6 4 0 6 7l4 13h8q9 0 9 8v14q0 9-10 9H25q-6 0-8-5H6z" fill="#F6CBA8" ${s()}/><path d="M6 28h8v24H6z" fill="url(#ms-blue)" ${s()}/>`,
  hammer: `<path d="M28 24h9l3 35H25z" fill="url(#ms-wood)" ${s()}/><path d="M9 8h36q10 1 14 12l-13-3v9H9z" fill="url(#ms-steel)" ${s()}/>${gl('M14 13h24')}`,
}
/** Вещи без меток — для плёнки, перрона и чемодана. */
export const THINGS: Record<string, string> = Object.fromEntries(Object.entries(T).map(([k, b]) => [k, art(k, b)]))
THINGS.khach = FOOD_ART.khach

// ───────── портреты в углу: чья беда ─────────
const NINO_HEAD = `<path d="M3 14q-1-12 9-12t9 12q0 6-3 8H6q-3-2-3-8z" fill="#3A2412"/><ellipse cx="12" cy="13" rx="6.600" ry="7.200" fill="#F6CBA8" stroke="${INK}" stroke-width="1.300"/><path d="M5 11q3-6 7-6t7 6q-4-3-8-2-4 0-6 2z" fill="#3A2412"/><circle cx="9.600" cy="13" r="1" fill="${INK}"/><circle cx="14.400" cy="13" r="1" fill="${INK}"/><path d="M9.600 16.400q2.400 2 4.800 0" stroke="${INK}" stroke-width="1.200" fill="none" stroke-linecap="round"/>`
const HEADS = {
  me: `<g transform="translate(-1.500 -2.600) scale(.135)">${bomboraHead('happy')}</g>`,
  nino: NINO_HEAD,
  cat: `<g transform="translate(-4.800 -2.600) scale(.21)">${catBody('happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`,
  you: `<path d="M3 9h11V5.500l7.500 6.500-7.500 6.500V15H3z" fill="#E01A3C" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round" transform="rotate(38 12 12)"/>`,
  we: `<g transform="translate(-3 1) scale(.095)">${bomboraHead('happy')}</g><g transform="translate(11 5) scale(.56)">${NINO_HEAD}</g>`,
}
export type WhoBadge = keyof typeof HEADS
const put = (svg: string, extra: string) => svg.replace(/<\/svg>\s*$/, `${extra}</svg>`)
let clip = 0
const who = (svg: string, w: WhoBadge) => { const id = `ms-c${++clip}`; return put(svg, `<g transform="translate(40 40)"><circle cx="12" cy="12" r="12" fill="${w === 'you' ? '#FFFDF6' : w === 'nino' ? '#F7D4DB' : w === 'cat' ? '#C9DBF0' : '#F9EAC1'}"/><clipPath id="${id}"><circle cx="12" cy="12" r="11.500"/></clipPath><g clip-path="url(#${id})">${HEADS[w]}</g><circle cx="12" cy="12" r="11.500" fill="none" stroke="${INK}" stroke-width="1.700"/></g>`) }
const not = (svg: string) => put(svg, `<path d="M12 54L54 14" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M12 54L54 14" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`)
const was = (thing: string, w: WhoBadge = 'me') => who(timed(THINGS[thing], 'past'), w)
const wasNot = (thing: string, w: WhoBadge = 'me') => who(timed(not(THINGS[thing]), 'past'), w)
const now = (thing: string, w: WhoBadge = 'me') => who(timed(THINGS[thing], 'future'), w)
const head = (mood: string, extra = '', bg = '#F9EAC1') => `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${bg}" stroke="${INK}" stroke-width="2"/><g transform="translate(2 -1) scale(.3)">${bomboraHead(mood)}</g>${extra}</svg>`

const NINO = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M14 62Q8 28 14 18 20 4 32 4T50 18Q56 28 50 62z" fill="#3A2412"/><path d="M20 62q0-22 12-22t12 22z" fill="url(#ms-red)" ${s()}/><defs>${DEFS}</defs><circle cx="32" cy="24" r="14" fill="#F6CBA8" ${s()}/><path d="M17 24Q18 8 32 8t15 16Q40 15 32 16 24 15 17 24z" fill="#3A2412"/><circle cx="27" cy="25" r="1.800" fill="${INK}"/><circle cx="37" cy="25" r="1.800" fill="${INK}"/><path d="M27 31q5 4 10 0" ${s()}/></svg>`
export const ART: Record<string, string> = {
  p_nino: NINO, p_cat: catBody('happy').replace(/<path class="ct-tail"[^>]*>/g, ''),
  tail: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M12 56Q50 60 48 30 46 10 30 12" ${s(17)}/><path d="M12 56Q50 60 48 30 46 10 30 12" stroke="#9AA0A6" stroke-width="12" stroke-linecap="round"/><path d="M40 44l12 4M43 32l11-2M38 21l5-10" stroke="#6E747B" stroke-width="3" stroke-linecap="round"/></svg>`,
  ...Object.fromEntries(Object.entries(THINGS).map(([k, v]) => [`t_${k}`, v])),
  umb_me: was('umbrella'), umb_you: was('umbrella', 'you'), take_me: was('hand'), umb_now: now('umbrella'),
  do_me: was('hammer'), amit_me: was('start'), start_me: was('late'), start_now: now('start'), do_now: now('hammer'),
  say_me: was('bubble'), say_you: was('bubble', 'you'), say_cat: was('bubble', 'cat'), say_now: now('bubble'),
  nosay_me: wasNot('secret'), nosay_you: wasNot('secret', 'you'),
  call_me: was('phone'), call_you: was('phone', 'you'), call_nino: was('phone', 'nino'), call_now: now('phone'), cally_me: who(put(timed(THINGS.phone, 'past'), `<g transform="translate(44 2) scale(.3)">${T.loop}</g>`), 'me'),
  tick_me: was('ticket'), tick_you: was('ticket', 'you'), tick_now: now('ticket'), noticket: not(THINGS.ticket),
  win_me: was('window'), win_now: now('window'), coat_me: was('jacket'), coat_you: was('jacket', 'you'), coat_now: now('jacket'),
  wake_me: was('alarm'), sleep_me: was('moon'), sleep_you: was('moon', 'you'), sleep_now: now('moon'),
  nocake_me: wasNot('cake'), nocake_cat: wasNot('cake', 'cat'), nomuch_me: wasNot('khach'),
  door_you: was('door', 'you'), nodoor_he: wasNot('door', 'me'), think_you: was('bulb', 'you'), fridge_you: was('fridge', 'you'), money_you: was('money', 'you'),
  umb_he: was('umbopen'), key_me: was('key'), keyleft: put(THINGS.house, `<g transform="translate(33 33) scale(.48)">${T.key}</g>`),
  go_me: was('train'), come_me: was('house'), home_you: was('house', 'you'), home_me: was('tv'), come_nino: was('house', 'nino'), go_bomb: was('suitcase'), taxi_we: was('taxi', 'we'), taxi_me: was('taxi'), go_now: now('train'),
  gift_me: was('gift'), truth: now('bubble', 'you'),
  vnanob: head('hungry'), late: put(THINGS.late, `<circle cx="52" cy="14" r="10" fill="#E01A3C" ${s()}/><path d="M47 9l10 10M57 9L47 19" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/>`), nebeda: head('cheer', `<g transform="translate(36 34) scale(.44)">${T.tea}</g>`, '#D8ECD3'), nexttime: put(THINGS.loop, `<path d="M46 58l14-10-14-10z" fill="#F5B820" ${s()}/>`),
  pity: head('hungry', `<path d="M46 34q-7 10 0 13 7-3 0-13z" fill="#5E9BE6" ${s(1.500)}/>`, '#C9DBF0'), fault: head('think', `<path d="M50 60V44" ${s(5)}/><path d="M50 60V44" stroke="#E6AE78" stroke-width="5"/><path d="M50 40l-6 7h12z" fill="#E01A3C" ${s(1.500)}/>`), forgot: head('think', `<path d="M43 10q0-7 7-7t7 6-6 8v4" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/><circle cx="51" cy="28" r="2.600" fill="#E01A3C"/>`, '#fff'),
  rain: put(THINGS.rain, `<circle cx="52" cy="52" r="11" fill="#E01A3C" ${s()}/><path d="M52 45v8M52 57v1" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/>`), busgone: put(THINGS.bus, `<path d="M2 58h14M20 61h12" ${s(2.400)}/><path d="M10 7h26M10 7l6-5M10 7l6 5" stroke="#E01A3C" stroke-width="3.400" stroke-linecap="round"/>`),
  traingone: put(THINGS.train, `<path d="M8 4h26M8 4l6-4M8 4l6 5" stroke="#E01A3C" stroke-width="3.400" stroke-linecap="round"/>`), trainhere: put(THINGS.train, `<circle cx="51" cy="12" r="11" fill="#3E8E41" ${s()}/><path d="M45 12l5 5 8-9" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`),
  burnt: put(THINGS.burnt, `<path d="M52 6v12M52 24v1" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`), catate: who(THINGS.cake, 'cat'), cold: head('hungry', `<path d="M12 6v14M5 13h14M7 8l10 10M17 8L7 18M53 38v14M46 45h14M48 40l10 10M58 40L48 50" stroke="#1B5FB0" stroke-width="2.400" stroke-linecap="round"/>`, '#E9F6FF'),
}
