// Объёмные картинки модуля «Ни разу не был» (по образцу b2/mind-should/art.ts): ключ → SVG 64×64. id градиентов — с префиксом sn-.
// THINGS — сами вещи и места: они же висят фотографиями за гостями и лежат под фольгой карты (sprites.ts). ART — картинки фраз:
// вещь + сколько раз (красная черта — ни разу, песочные часы — ещё нет, жетоны — один или много) + портрет: о ком речь.
import { bomboraHead, catBody } from '../../lessonkit/puppets'
import { FOOD_ART } from '../../city/foodArt'

const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const DEFS =
  lin('sn-red', [[0, '#FF6B81'], [0.55, '#E01A3C'], [1, '#9E0F28']]) + lin('sn-blue', [[0, '#5E9BE6'], [0.55, '#1B5FB0'], [1, '#0F3C74']]) +
  lin('sn-gold', [[0, '#FFE48A'], [0.55, '#F5B820'], [1, '#B97A08']]) + lin('sn-leaf', [[0, '#7CCB7F'], [0.55, '#3E8E41'], [1, '#22602A']]) +
  lin('sn-wood', [[0, '#D9A066'], [0.6, '#A8692E'], [1, '#6B3D14']]) + lin('sn-paper', [[0, '#FFFEF8'], [0.7, '#F6EEDB'], [1, '#D9CBAA']], 1, 1) +
  lin('sn-sky', [[0, '#7DC0F5'], [1, '#E9F7FF']]) + lin('sn-dusk', [[0, '#F08A5D'], [1, '#FFE3B3']]) + lin('sn-steel', [[0, '#FFFFFF'], [0.5, '#DCE3EA'], [1, '#8E9AA8']], 1, 1) +
  lin('sn-crust', [[0, '#F7CF8A'], [0.6, '#E0A04A'], [1, '#A8692E']]) + lin('sn-stone', [[0, '#E8DFCB'], [0.6, '#B9AB90'], [1, '#7E715B']], 1, 1) +
  lin('sn-lemon', [[0, '#FFF6B8'], [0.6, '#FFDE59'], [1, '#EFB11E']]) + lin('sn-tar', [[0, '#A8F0B0'], [0.6, '#33B45A'], [1, '#0F7A36']]) + lin('sn-berry', [[0, '#B0506E'], [0.6, '#7A2340'], [1, '#470F22']]) +
  '<clipPath id="sn-card"><rect x="3" y="3" width="58" height="58" rx="10"/></clipPath>'
const INK = '#2A1F18'
const s = (w = 1.8) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const art = (name: string, body: string) => `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="sn-${name}"><defs>${DEFS}</defs>${body}</svg>`
const gl = (d: string, w = 2.4, o = 0.75) => `<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`
// место — открытка со скруглёнными углами: так «где» отличается от «что»
const card = (sky: string, body: string) => `<g clip-path="url(#sn-card)"><rect width="64" height="64" fill="url(#sn-${sky})"/>${body}</g><rect x="3" y="3" width="58" height="58" rx="10" ${s(2.2)}/>`

const NOTE = `<path d="M24 46V14l26-6v32" ${s(3.6)}/><path d="M24 14l26-6v9l-26 6z" fill="url(#sn-red)" ${s()}/><ellipse cx="17" cy="47" rx="8.500" ry="6.500" fill="url(#sn-red)" ${s()} transform="rotate(-16 17 47)"/><ellipse cx="43" cy="41" rx="8.500" ry="6.500" fill="url(#sn-red)" ${s()} transform="rotate(-16 43 41)"/>${gl('M13 45q2-3 5-3')}`
const T: Record<string, string> = {
  // места
  svan: card('sky', `<path d="M-2 40L16 12l12 17L42 8l26 34v26H-2z" fill="#8FA7C4" ${s(1.4)}/><path d="M16 12l-7 11 6-2 4 4 4-3zM42 8l-9 13 7-2 4 5 6-5 5 2z" fill="#fff" ${s(1.2)}/><path d="M-2 48q34-16 68 0v20H-2z" fill="url(#sn-leaf)" ${s(1.4)}/><path d="M25 56V28h14v28z" fill="url(#sn-stone)" ${s()}/><path d="M22 28v-7h4v3h4v-3h4v3h4v-3h4v7z" fill="url(#sn-stone)" ${s(1.6)}/><path d="M32 34v5M32 45v4" ${s(3)}/>`),
  tbil: card('dusk', `<path d="M-2 38Q18 14 36 26t32 8v34H-2z" fill="url(#sn-leaf)" ${s(1.4)}/><path d="M22 24L27 3l5 21" ${s(2.4)}/><path d="M23.500 16h7M25 9h4" stroke="#E01A3C" stroke-width="2.400"/><path d="M2 44l60-22" ${s(1.8)}/><path d="M41 30v5" ${s(1.600)}/><rect x="33" y="35" width="17" height="12" rx="4" fill="url(#sn-red)" ${s()}/><path d="M36 38.500h4.500v4H36zM42.500 38.500H47v4h-4.500z" fill="#E9F7FF"/><path d="M4 64V53l7-6 7 6v11zM19 64V55l6-5 6 5v9z" fill="url(#sn-paper)" ${s(1.4)}/><path d="M4 53l7-6 7 6zM19 55l6-5 6 5z" fill="#C4472C" ${s(1.4)}/>`),
  bat: card('sky', `<path d="M-2 44h68v24H-2z" fill="url(#sn-blue)"/><path d="M-2 50q6-4 11 0t11 0 11 0 11 0 11 0 11 0" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M-2 56q34-10 68 2v10H-2z" fill="#F6DFA8" ${s(1.4)}/><circle cx="45" cy="27" r="15" ${s(2.400)}/><path d="M45 12v30M30 27h30M34 16l22 22M56 16L34 38" ${s(1.300)}/><path d="M45 27l-7 27M45 27l7 27" ${s(2.200)}/><g fill="#E01A3C" ${s(1)}><circle cx="45" cy="12" r="3"/><circle cx="60" cy="27" r="3"/><circle cx="30" cy="27" r="3"/></g><path d="M16 58q-2-20 2-32" stroke="#6B3D14" stroke-width="4" stroke-linecap="round"/><path d="M18 26Q8 18 3 28q8-3 15-2zM18 26Q14 12 26 12q-7 5-8 14zM18 26q11-6 14 5-7-6-14-5z" fill="url(#sn-leaf)" ${s(1.4)}/>`),
  kakh: card('sky', `<path d="M-2 34q20-16 68-4v38H-2z" fill="#9CCB86" ${s(1.4)}/><path d="M4 58l14-20M18 64l10-28M36 64l4-28M54 64L52 38" stroke="#3E8E41" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/><path d="M32 8v8" ${s(3)}/><path d="M32 14q12-12 22-3-6 11-22 3z" fill="url(#sn-leaf)" ${s(1.5)}/><g fill="url(#sn-berry)" ${s(1.400)}><circle cx="22" cy="21" r="6"/><circle cx="32" cy="20" r="6"/><circle cx="42" cy="21" r="6"/><circle cx="27" cy="30" r="6"/><circle cx="37" cy="30" r="6"/><circle cx="32" cy="39" r="6"/></g>`),
  mta: card('sky', `<path d="M-4 66L30 10l38 56z" fill="#7E93B0" ${s(1.6)}/><path d="M30 10L17 32l7-3 5 6 6-6 9 5z" fill="#fff" ${s(1.4)}/><circle cx="51" cy="14" r="6.500" fill="url(#sn-gold)" ${s(1.500)}/><path d="M22 66q-2-13 8-15t4-10" stroke="#F6EEDB" stroke-width="3" stroke-dasharray="4 4"/><path d="M42 66l7-15 7 15zM52 66l6-12 6 12z" fill="url(#sn-leaf)" ${s(1.4)}/>`),
  sea: card('sky', `<circle cx="47" cy="16" r="8" fill="url(#sn-gold)" ${s(1.5)}/><path d="M-2 32h68v36H-2z" fill="url(#sn-blue)"/><path d="M8 42Q10 20 30 22q14 2 12 14-6-6-11-2 2 12 15 12z" fill="#5E9BE6" ${s(1.6)}/><path d="M9 36q4-12 20-12 12 1 12 11" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M-2 52q8-6 16 0t16 0 16 0 20 0M-2 60q8-6 16 0t16 0 16 0 20 0" stroke="#fff" stroke-width="2.200" opacity=".8"/>`),
  // вещи
  snow: `<path d="M16 34a11 11 0 0 1 1-22 15 15 0 0 1 28 0 11 11 0 0 1 3 22z" fill="url(#sn-steel)" ${s()}/><g stroke="#1B5FB0" stroke-width="2.600" stroke-linecap="round"><path d="M16 41v12M10.500 44l11 6M21.500 44l-11 6M34 46v14M27.500 49.500l13 7M40.500 49.500l-13 7M51 40v11M46 43l10 5M56 43l-10 5"/></g>${gl('M14 21q3-5 7-5')}`,
  kubdari: `<ellipse cx="32" cy="50" rx="29" ry="7" fill="#fff" ${s()}/><path d="M6 42a26 15 0 0 1 52 0q0 8-26 8T6 42z" fill="url(#sn-crust)" ${s()}/><path d="M32 42l22-10q5 5 4 11-3 6-20 7z" fill="#8A3A1E" ${s(1.600)}/><path d="M38 42l4 2M46 38l4 3M44 45l5 0M51 42l3 1" stroke="#F0A070" stroke-width="2.600" stroke-linecap="round"/><path d="M14 38q6-6 14-7M12 43l4-1M22 37l4-1" stroke="#8A5424" stroke-width="2" stroke-linecap="round"/><path d="M22 22q-4-5 0-10M34 20q-4-5 0-10" stroke="#8E9AA8" stroke-width="2.800" stroke-linecap="round"/>`,
  church: `<path d="M32 3v10" ${s(2)}/><path d="M32 3q-5-4-7 1t7 3" ${s(1.800)}/><path d="M25 14q7-5 14 0 3 5 1 9 4 5 1 10 4 5 1 10 3 5 0 9-2 7-10 9-8-2-10-9-3-4 0-9-3-5 1-10-3-5 1-10-2-4 1-9z" fill="url(#sn-berry)" ${s()}/><path d="M25 23q7 4 15 0M24 33q8 4 17 0M24 43q8 4 17 0M24 52q8 4 16 0" stroke="#470F22" stroke-width="1.800"/>${gl('M28 17q-2 3-1 5M27 27q-1 3 0 5M27 37q-1 3 0 4', 2.4, .55)}`,
  lemon: `<path d="M36 22L46 3l8 3" ${s(3.600)}/><path d="M36 22L46 3l8 3" stroke="#E01A3C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 16h34l-4 43H16z" fill="#fff" fill-opacity=".9" ${s()}/><path d="M14 26h30l-3 31H17z" fill="url(#sn-lemon)"/><path d="M12 16h34l-4 43H16z" ${s()}/><circle cx="14" cy="18" r="10" fill="url(#sn-lemon)" ${s()}/><circle cx="14" cy="18" r="6.500" fill="#FFF9D6"/><path d="M14 12v12M8 18h12M10 14l8 8M18 14l-8 8" stroke="#EFB11E" stroke-width="1.500"/><g fill="#fff" opacity=".9"><circle cx="27" cy="36" r="2.200"/><circle cx="34" cy="44" r="2.800"/><circle cx="24" cy="49" r="2"/></g>`,
  tarkhun: `<path d="M23 4h12v13q9 5 9 14v25q0 5-5 5H19q-5 0-5-5V31q0-9 9-14z" fill="url(#sn-tar)" ${s()}/><path d="M22 3h14v6H22z" fill="url(#sn-gold)" ${s(1.6)}/><path d="M14 33h30v17H14z" fill="url(#sn-paper)" ${s(1.4)}/><path d="M29 47V36M29 44q-7 0-8-6 7 0 8 6zM29 41q7 0 8-6-7 0-8 6z" stroke="#0F7A36" stroke-width="1.600" fill="#7CCB7F"/><circle cx="53" cy="16" r="3.600" fill="#D8F5DC" ${s(1.4)}/><circle cx="51" cy="29" r="2.600" fill="#D8F5DC" ${s(1.4)}/><circle cx="55" cy="40" r="2" fill="#D8F5DC" ${s(1.4)}/>${gl('M19 28q1-4 5-6')}`,
  fish: `<path d="M44 32L60 19q-3 13 0 26z" fill="url(#sn-blue)" ${s()}/><path d="M4 33q18-22 43-1Q22 54 4 33z" fill="url(#sn-steel)" ${s()}/><path d="M20 21q6 11 0 23M29 27q4 4 0 10M36 28q3 4 0 8" stroke="#5E7A94" stroke-width="2" stroke-linecap="round"/><circle cx="13" cy="30" r="2.600" fill="${INK}"/><path d="M5 35q4 1 6-1" ${s(1.500)}/>`,
  milk: `<path d="M22 6h20v10l7 10v30q0 5-5 5H20q-5 0-5-5V26l7-10z" fill="url(#sn-steel)" ${s()}/><path d="M22 6h20v7H22z" fill="url(#sn-blue)" ${s(1.6)}/><path d="M15 32h34v18H15z" fill="url(#sn-blue)" ${s(1.4)}/><path d="M32 35q-6 8 0 11 6-3 0-11z" fill="#fff"/>`,
  ball: `<circle cx="32" cy="33" r="26" fill="url(#sn-steel)" ${s()}/><path d="M32 22l10 7-4 12H26l-4-12z" fill="${INK}"/><path d="M32 22V8M42 29l14-4M38 41l8 12M26 41l-8 12M22 29L8 25" ${s(2)}/><path d="M23 9l9 4 9-4M57 26l-1 12M8 26l1 12M20 55l10 3M45 54l-10 4" ${s(3.200)}/>${gl('M14 24q3-7 9-10')}`,
  horse: `<path d="M15 62q-1-22 9-31L9 36q-6-2-5-8L23 13l3-9 7 8q22 6 22 28 0 14-5 22z" fill="url(#sn-wood)" ${s()}/><path d="M33 12q24 4 26 30l-2 20h-9q6-26-15-41z" fill="#5A3212" ${s(1.6)}/><circle cx="25" cy="21" r="2.600" fill="${INK}"/><circle cx="9" cy="30" r="1.500" fill="${INK}"/><path d="M8 35l28 1M22 14l8 22" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`,
  dance: `<g transform="rotate(-14 24 40)"><path d="M12 52q-4-22 6-38h9q-1 14 4 24 12 3 12 14z" fill="url(#sn-red)" ${s()}/><path d="M9 52h35v6H9z" fill="#5A3212" ${s(1.6)}/><path d="M17 20h9" stroke="#F5B820" stroke-width="3"/></g><path d="M50 5v15M50 6l9 3v7" ${s(2.600)}/><ellipse cx="46" cy="21" rx="4.500" ry="3.500" fill="${INK}"/><path d="M52 34q6 2 5 9M56 31q8 4 6 14" stroke="#1B5FB0" stroke-width="2.800" stroke-linecap="round"/>`,
  song: NOTE,
  map: `<path d="M4 14l18-7 20 7 18-7v43l-18 7-20-7-18 7z" fill="url(#sn-steel)" ${s()}/><path d="M22 7v43M42 14v43" ${s(1.6)}/><path d="M24 26h16v14q-8 4-16-1z" fill="url(#sn-leaf)" ${s(1.4)}/><path d="M32 16q-7 0-7 7 0 5 7 11 7-6 7-11 0-7-7-7z" fill="url(#sn-red)" ${s(1.6)}/><circle cx="32" cy="23" r="2.600" fill="#fff"/>${gl('M8 20l10-4M46 20l9-4M46 30l6-2')}`,
  album: `<rect x="7" y="8" width="50" height="48" rx="4" fill="url(#sn-red)" ${s()}/><path d="M16 8v48" stroke="#7E0C20" stroke-width="3"/><rect x="22" y="16" width="28" height="22" fill="url(#sn-paper)" ${s(1.6)}/><path d="M22 16l4 4M50 16l-4 4M22 38l4-4M50 38l-4-4" ${s(1.4)}/><path d="M26 47h20" stroke="#F5B820" stroke-width="3" stroke-linecap="round"/>`,
  plate: `<ellipse cx="32" cy="42" rx="29" ry="13" fill="#fff" ${s()}/><ellipse cx="32" cy="40" rx="19" ry="7" fill="#EDE7DA" ${s(1.3)}/><path d="M32 6v8M20 10l4 7M44 10l-4 7" stroke="#C9BDA6" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 5"/>`,
  suitcase: `<path d="M22 18v-6q0-4 4-4h12q4 0 4 4v6" ${s(4)}/><rect x="5" y="18" width="54" height="38" rx="6" fill="url(#sn-wood)" ${s()}/><path d="M16 18v38M48 18v38" stroke="#6B3D14" stroke-width="3.600"/><circle cx="32" cy="38" r="8" fill="url(#sn-blue)" ${s(1.500)}/><path d="M25 39q4-3 7 0t7 0" stroke="#fff" stroke-width="1.800"/>`,
  bag: `<path d="M20 20q0-14 12-14t12 14" ${s(3.4)}/><path d="M12 28q0-12 20-12t20 12v26q0 6-6 6H18q-6 0-6-6z" fill="url(#sn-leaf)" ${s()}/><path d="M12 34h40" ${s(1.6)}/><rect x="20" y="40" width="24" height="14" rx="3" fill="url(#sn-gold)" ${s(1.6)}/><path d="M32 30v8" stroke="#F5B820" stroke-width="4"/>`,
  phone: `<rect x="16" y="3" width="32" height="58" rx="7" fill="${INK}"/><rect x="20" y="9" width="24" height="42" rx="2" fill="url(#sn-sky)"/><path d="M24 30v4M28 25v14M32 20v24M36 26v12M40 30v4" stroke="#E01A3C" stroke-width="2.600" stroke-linecap="round"/><circle cx="32" cy="56" r="2.200" fill="#DCE3EA"/>`,
  key: `<g transform="rotate(-38 32 32)"><circle cx="16" cy="32" r="12" fill="url(#sn-gold)" ${s()}/><circle cx="14" cy="32" r="5" fill="#FDFAEF" ${s(1.400)}/><path d="M28 28h30v8h-4v7h-6v-7h-4v5h-6v-5H28z" fill="url(#sn-gold)" ${s()}/>${gl('M8 27q3-5 8-5M32 31h20', 2)}</g>`,
  cake: `<ellipse cx="32" cy="55" rx="28" ry="5" fill="#fff" ${s()}/><path d="M9 33h46v17q-23 8-46 0z" fill="url(#sn-crust)" ${s()}/><path d="M9 33q23-10 46 0v6q-4 5-7 0-4 6-8 1-4 6-8 0-4 6-8 0-4 5-8-1-3 5-7 0z" fill="#FFF3F5" ${s()}/><circle cx="32" cy="24" r="5.500" fill="url(#sn-red)" ${s(1.500)}/><path d="M33 19q2-8 9-9" ${s(1.800)}/>`,
  hand: `<path d="M14 60V34l-6-9q-1-5 4-5l9 9V9q0-5 4-5t4 5v15V6q0-4 4-4t4 4v18V9q0-4 4-4t4 4v18-9q0-4 4-4t3 4v25q0 17-14 17z" fill="#F6CBA8" ${s()}/>`,
  fork: `<path d="M20 4v14q0 7 7 7v35h7V25q7 0 7-7V4M27 4v13M34 4v13" ${s(5)}/><path d="M20 4v14q0 7 7 7v35h7V25q7 0 7-7V4M27 4v13M34 4v13" stroke="#DCE3EA" stroke-width="2.400" stroke-linecap="round"/>`,
  spoon: `<path d="M32 34v26" ${s(7)}/><path d="M32 34v26" stroke="#DCE3EA" stroke-width="3.600" stroke-linecap="round"/><ellipse cx="32" cy="20" rx="12" ry="16" fill="url(#sn-steel)" ${s()}/>${gl('M26 17q1-6 5-8')}`,
  house: `<path d="M12 28h40v31H12z" fill="url(#sn-paper)" ${s()}/><path d="M4 31L32 6l28 25z" fill="url(#sn-red)" ${s()}/><rect x="26" y="40" width="13" height="19" fill="url(#sn-wood)" ${s(1.400)}/><rect x="16" y="35" width="8" height="9" fill="#FFE48A" ${s(1.300)}/><rect x="42" y="35" width="7" height="9" fill="#FFE48A" ${s(1.300)}/>`,
  yard: `<path d="M3 50h58v10H3z" fill="url(#sn-steel)" ${s()}/><path d="M8 52V28l4-5 4 5v24zM22 52V28l4-5 4 5v24zM36 52V28l4-5 4 5v24zM50 52V28l4-5 4 5v24z" fill="url(#sn-wood)" ${s(1.6)}/><path d="M4 36h56" ${s(4)}/><path d="M4 36h56" stroke="#D9A066" stroke-width="2"/>`,
  train: `<path d="M20 8h26q10 2 12 22v18H6V22q0-14 14-14z" fill="url(#sn-leaf)" ${s()}/><path d="M13 17h14v14H13zM33 17h16l4 14H33z" fill="url(#sn-sky)" ${s(1.300)}/><path d="M6 39h52" stroke="#F5B820" stroke-width="4"/><circle cx="18" cy="51" r="6" fill="#3A342F" ${s(1.500)}/><circle cx="32" cy="51" r="6" fill="#3A342F" ${s(1.500)}/><circle cx="46" cy="51" r="6" fill="#3A342F" ${s(1.500)}/>`,
  pillow: `<path d="M8 18q6 4 24 1 18 3 24-1-4 14 0 30-6-4-24-1-18-3-24 1 4-16 0-30z" fill="url(#sn-steel)" ${s()}/><path d="M22 28q10 4 20 0" stroke="#8E9AA8" stroke-width="2"/>`,
  cheese: `<path d="M5 34L42 12q14 4 17 20v20H5z" fill="url(#sn-gold)" ${s()}/><path d="M5 34h54" ${s(1.6)}/><circle cx="19" cy="43" r="4" fill="#B97A08"/><circle cx="36" cy="45" r="5" fill="#B97A08"/><circle cx="50" cy="40" r="3" fill="#B97A08"/>`,
  sweet: `<path d="M18 26L4 18v28l14-8zM46 26l14-8v28l-14-8z" fill="url(#sn-red)" ${s()}/><circle cx="32" cy="32" r="16" fill="url(#sn-red)" ${s()}/><path d="M23 23q14 6 9 24M34 17q12 8 10 24" stroke="#fff" stroke-width="4"/>`,
  sun: `<circle cx="32" cy="32" r="14" fill="url(#sn-gold)" ${s()}/><path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M52 12l-6 6M12 52l6-6" stroke="#F5B820" stroke-width="5" stroke-linecap="round"/>`,
  day: `<rect x="8" y="10" width="48" height="46" rx="6" fill="url(#sn-paper)" ${s()}/><path d="M8 22V16q0-6 6-6h36q6 0 6 6v6z" fill="url(#sn-red)" ${s()}/><path d="M20 4v10M44 4v10" ${s(3.400)}/><path d="M16 32l3 3 5-6M29 32l3 3 5-6M42 32l3 3 5-6M16 46l3 3 5-6M29 46l3 3 5-6M42 46l3 3 5-6" stroke="#3E8E41" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`,
}
/** Вещи и места без меток — для фотографий, карты и мультиков. */
export const THINGS: Record<string, string> = Object.fromEntries(Object.entries(T).map(([k, b]) => [k, art(k, b)]))
THINGS.khink = FOOD_ART.khinkali

// ───────── портреты в углу: о ком речь ─────────
const NINO_HEAD = `<path d="M3 14q-1-12 9-12t9 12q0 6-3 8H6q-3-2-3-8z" fill="#3A2412"/><ellipse cx="12" cy="13" rx="6.600" ry="7.200" fill="#F6CBA8" stroke="${INK}" stroke-width="1.300"/><path d="M5 11q3-6 7-6t7 6q-4-3-8-2-4 0-6 2z" fill="#3A2412"/><circle cx="9.600" cy="13" r="1" fill="${INK}"/><circle cx="14.400" cy="13" r="1" fill="${INK}"/><path d="M9.600 16.400q2.400 2 4.800 0" stroke="${INK}" stroke-width="1.200" fill="none" stroke-linecap="round"/>`
const HEADS = {
  me: `<g transform="translate(-1.500 -2.600) scale(.135)">${bomboraHead('happy')}</g>`,
  nino: NINO_HEAD,
  cat: `<g transform="translate(-4.800 -2.600) scale(.21)">${catBody('happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`,
  you: `<path d="M3 9h11V5.500l7.500 6.500-7.500 6.500V15H3z" fill="#E01A3C" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round" transform="rotate(38 12 12)"/>`,
  we: `<g transform="translate(-3 1) scale(.095)">${bomboraHead('happy')}</g><g transform="translate(11 5) scale(.56)">${NINO_HEAD}</g>`,
}
type Who = keyof typeof HEADS
const put = (svg: string, extra: string) => svg.replace(/<\/svg>\s*$/, `${extra}</svg>`)
let clip = 0
const who = (svg: string, w: Who) => { const id = `sn-c${++clip}`; return put(svg, `<g transform="translate(40 40)"><circle cx="12" cy="12" r="12" fill="${w === 'you' ? '#FFFDF6' : w === 'nino' ? '#F7D4DB' : w === 'cat' ? '#C9DBF0' : '#F9EAC1'}"/><clipPath id="${id}"><circle cx="12" cy="12" r="11.500"/></clipPath><g clip-path="url(#${id})">${HEADS[w]}</g><circle cx="12" cy="12" r="11.500" fill="none" stroke="${INK}" stroke-width="1.700"/></g>`) }
// ───────── сколько раз: черта — ни разу, часы — ещё нет, жетон — один раз, стопка — много ─────────
const no = (svg: string) => put(svg, `<path d="M12 54L54 12" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M12 54L54 12" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`)
const HOUR = `<path d="M4 2h14v3q0 5-5 8 5 3 5 8v3H4v-3q0-5 5-8-5-3-5-8z" fill="#E9F6FF" ${s(1.8)}/><path d="M6 23q1-5 5-6 4 1 5 6zM8 8h6l-3 3z" fill="#F5B820"/>`
const yet = (svg: string) => put(svg, `<g transform="translate(1 1)"><circle cx="11" cy="13" r="14" fill="#fff" opacity=".9"/>${HOUR}</g>`)
const coin = (x: number, y: number, t = '') => `<circle cx="${x}" cy="${y}" r="9" fill="#F5B820" ${s(1.8)}/>${t || `<path d="M${x - 4} ${y}l3 3 5-6" ${s(2.4)}/>`}`
const one = (svg: string) => put(svg, coin(12, 12, `<path d="M9 10l4-3v11" ${s(2.6)}/>`))
const lots = (svg: string) => put(svg, coin(26, 11) + coin(19, 11) + coin(12, 11))
const yes = (svg: string) => put(svg, `<circle cx="12" cy="12" r="10" fill="#3E8E41" ${s()}/><path d="M7 12l4 4 7-8" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`)
const wow = (svg: string) => put(svg, `<path d="M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#F5B820" ${s(1.6)}/>`)
const ask = (svg: string) => put(svg, `<circle cx="51" cy="13" r="12" fill="#1B5FB0" ${s()}/><path d="M47 10q0-4 4-4t4 3.600-4 4.400v2" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/><circle cx="51" cy="20" r="1.700" fill="#fff"/>`)
const head = (mood: string, extra = '', bg = '#F9EAC1') => `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${bg}" stroke="${INK}" stroke-width="2"/><g transform="translate(2 -1) scale(.3)">${bomboraHead(mood)}</g>${extra}</svg>`
const page = (inner: string) => art('page', `<rect x="7" y="5" width="50" height="54" rx="6" fill="url(#sn-paper)" ${s()}/>${inner}`)
const bubble = (inner: string) => art('bub', `<path d="M12 5h40q8 0 8 8v24q0 8-8 8H34L20 60l1-15h-9q-8 0-8-8V13q0-8 8-8z" fill="url(#sn-paper)" ${s()}/>${inner}`)
const H = THINGS
const ART_EVER = put(H.suitcase, `<g transform="translate(2 34) scale(.42)">${T.svan}</g>`)

const NINO = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><defs>${DEFS}</defs><path d="M14 62Q8 28 14 18 20 4 32 4T50 18Q56 28 50 62z" fill="#3A2412"/><path d="M20 62q0-22 12-22t12 22z" fill="url(#sn-red)" ${s()}/><circle cx="32" cy="24" r="14" fill="#F6CBA8" ${s()}/><path d="M17 24Q18 8 32 8t15 16Q40 15 32 16 24 15 17 24z" fill="#3A2412"/><circle cx="27" cy="25" r="1.800" fill="${INK}"/><circle cx="37" cy="25" r="1.800" fill="${INK}"/><path d="M27 31q5 4 10 0" ${s()}/></svg>`
export const ART: Record<string, string> = {
  p_nino: NINO, p_cat: catBody('happy').replace(/<path class="ct-tail"[^>]*>/g, ''),
  // сами вещи и места — для мультиков
  ...Object.fromEntries(Object.entries(THINGS).map(([k, v]) => [`x_${k}`, v])),
  // сколько раз
  never: page(`<circle cx="32" cy="32" r="15" ${s(5)}/><circle cx="32" cy="32" r="15" stroke="#E01A3C" stroke-width="3.400"/><path d="M12 54L52 10" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`),
  notonce: page(`<circle cx="32" cy="32" r="15" stroke="#E01A3C" stroke-width="5"/><path d="M12 54L52 10M12 10l40 44" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`),
  many: page([[18, 18], [32, 18], [46, 18], [18, 32], [32, 32], [46, 32], [18, 46], [32, 46], [46, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500" fill="#F5B820" ${s(1.4)}/>`).join('')),
  once: page(`<circle cx="32" cy="32" r="13" fill="#F5B820" ${s()}/><path d="M28 28l6-4v16" ${s(3.6)}/>`),
  ever: page(`<path d="M7 18V11q0-6 6-6h38q6 0 6 6v7z" fill="url(#sn-red)" ${s()}/><path d="M24 32q0-8 8-8t8 7-8 9v4" stroke="#1B5FB0" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="52" r="3" fill="#1B5FB0"/>`),
  yet: page(`<g transform="translate(14 8) scale(1.7)">${HOUR}</g>`),
  nam: page(`<g transform="rotate(-12 32 32)"><circle cx="32" cy="32" r="17" stroke="#1B5FB0" stroke-width="4"/><path d="M23 32l7 7 13-14" stroke="#1B5FB0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`),
  // глаголы: вещь и портрет
  was_me: who(H.map, 'me'), was_you: who(H.map, 'you'), was_he: who(H.map, 'cat'), was_we: who(H.map, 'we'),
  ate_me: who(H.khink, 'me'), ate_you: who(H.khink, 'you'), ate_he: who(H.khink, 'cat'),
  saw_me: who(H.sea, 'me'), saw_you: who(H.sea, 'you'), saw_he: who(H.sea, 'cat'),
  drank_me: who(H.lemon, 'me'), drank_you: who(H.lemon, 'you'), tried_me: who(H.kubdari, 'me'), tried_you: who(H.kubdari, 'you'),
  danced: who(H.dance, 'me'), sang: who(H.song, 'me'), played: who(H.ball, 'me'), rode: who(H.horse, 'me'),
  stole_me: who(H.fish, 'cat'), stole_you: who(H.fish, 'you'),
  // места и вещи
  svan: H.svan, onhorse: H.horse, snow: H.snow, kubdari: H.kubdari, church: H.church, lemon: H.lemon, tarkhun: H.tarkhun,
  lie: bubble(`<path d="M20 14l24 24M44 14L20 38" stroke="#E01A3C" stroke-width="6" stroke-linecap="round"/>`),
  liar: bubble(`<path d="M32 12v16" stroke="#E01A3C" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="38" r="4" fill="#E01A3C"/>`),
  // «ни разу»
  n_svan: who(no(H.svan), 'me'), n_tbil: who(no(H.tbil), 'me'), n_bat: who(no(H.bat), 'me'), n_kakh: who(no(H.kakh), 'nino'), n_mta: who(no(H.mta), 'me'),
  n_khink: who(no(H.khink), 'me'), n_sea: who(no(H.sea), 'me'), n_snow: who(no(H.snow), 'me'), n_tar: who(no(H.tarkhun), 'me'), n_kub: who(no(H.kubdari), 'nino'),
  n_dance: who(no(H.dance), 'me'), n_sing: who(no(H.song), 'me'), n_ball: who(no(H.ball), 'nino'), n_horse: who(no(H.horse), 'nino'), n_fish: who(no(H.fish), 'cat'), n_we: who(no(H.map), 'we'),
  h_nino: who(no(H.svan), 'nino'), h_catsea: who(no(H.sea), 'cat'), h_bomb: no(who(H.sea, 'me')), h_catsnow: who(no(H.snow), 'cat'), h_catkh: who(no(H.khink), 'cat'),
  // вопросы
  q_tbil: ask(H.tbil), q_svan: ask(H.svan), q_ever: ask(ART_EVER), q_where: ask(H.map), q_bat: ask(H.bat), q_khink: ask(H.khink), q_tar: ask(H.tarkhun), q_sea: ask(H.sea), q_snow: ask(H.snow), q_kub: ask(H.kubdari), q_church: ask(H.church), q_cat: ask(catBody('happy').replace(/<path class="ct-tail"[^>]*>/g, '').replace(/viewBox="[^"]*"/, 'viewBox="0 0 64 64"').replace(/(<svg[^>]*>)([\s\S]*)<\/svg>/, '$1<g transform="scale(.4)">$2</g></svg>')),
  // карта
  m_tbil: who(lots(H.tbil), 'me'), m_bat: who(lots(H.bat), 'me'), m_sea: who(lots(H.sea), 'me'), y_svan: who(yet(H.svan), 'me'), y_kub: who(yet(H.kubdari), 'me'),
  yes_was: who(yes(H.map), 'me'), yes_nam: who(yes(H.suitcase), 'me'), no_never: head('hungry', `<path d="M42 40l16 16M58 40L42 56" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`),
  once_was: who(one(H.map), 'me'), many_was: who(lots(H.map), 'me'), never_was: who(no(H.map), 'me'), yet_was: who(yet(H.map), 'me'), notonce_was: who(no(H.suitcase), 'me'),
  many_saw: lots(who(H.sea, 'me')), once_saw: who(one(H.sea), 'me'), yet_saw: who(yet(H.sea), 'me'), notonce_saw: who(no(H.phone), 'me'),
  never_ate: who(no(H.plate), 'me'), yet_tried: who(yet(H.plate), 'me'),
  noate: who(H.plate, 'cat'), notate: who(put(H.khink, `<path d="M4 8l14 10M4 18L18 8" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/>`), 'cat'), nowas: who(no(H.day), 'me'),
  t_nino: who(yes(H.svan), 'nino'), t_milk: who(yes(H.milk), 'cat'), t_fish: who(yes(H.fish), 'cat'),
  a_khink: who(wow(H.khink), 'me'), a_sea: who(wow(H.sea), 'me'), want: who(yet(H.suitcase), 'me'), go: who(H.train, 'me'), try: who(wow(H.kubdari), 'me'),
}
