// Объёмные картинки модуля «Оказывается…»: ключ → SVG 64×64. id градиентов — с префиксом st-.
// THINGS — вещи и улики: они лежат в тёмных комнатах «Фонарика» и на плёнке «Видел или догадался» (sprites.ts).
// ART — картинки фраз: вещь + кто (портрет в углу) + как узнали (глаз — видел сам, отпечаток лапы — понял по следам).
import { bomboraHead, catBody } from '../../lessonkit/puppets'
import { FOOD_ART } from '../../city/foodArt'

const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const DEFS =
  lin('st-red', [[0, '#FF6B81'], [0.55, '#E01A3C'], [1, '#9E0F28']]) + lin('st-blue', [[0, '#5E9BE6'], [0.55, '#1B5FB0'], [1, '#0F3C74']]) +
  lin('st-gold', [[0, '#FFE48A'], [0.55, '#F5B820'], [1, '#B97A08']]) + lin('st-leaf', [[0, '#7CCB7F'], [0.55, '#3E8E41'], [1, '#22602A']]) +
  lin('st-wood', [[0, '#D9A066'], [0.6, '#A8692E'], [1, '#6B3D14']]) + lin('st-paper', [[0, '#FFFEF8'], [0.7, '#F6EEDB'], [1, '#D9CBAA']], 1, 1) +
  lin('st-glass', [[0, '#E9F6FF'], [0.6, '#A9D4F2'], [1, '#5E9BCB']], 1, 1) + lin('st-steel', [[0, '#FFFFFF'], [0.5, '#DCE3EA'], [1, '#8E9AA8']], 1, 1) +
  lin('st-crust', [[0, '#F7CF8A'], [0.6, '#E0A04A'], [1, '#A8692E']]) + lin('st-night', [[0, '#1C2550'], [1, '#3B4A8C']])
const INK = '#2A1F18'
const s = (w = 1.8) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const art = (name: string, body: string) => `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="st-${name}"><defs>${DEFS}</defs>${body}</svg>`
const gl = (d: string, w = 2.4, o = 0.75) => `<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`
const at = (x: number, y: number, k: number, body: string, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${body}</g>`

const PAW = (c = '#2A1F18') => `<g fill="${c}"><ellipse cx="0" cy="5" rx="8" ry="6.500"/><circle cx="-9" cy="-4" r="3.400"/><circle cx="-3.500" cy="-8.500" r="3.600"/><circle cx="3.500" cy="-8.500" r="3.600"/><circle cx="9" cy="-4" r="3.400"/></g>`
const CUP = `<path d="M10 18h34v18q0 16-17 16T10 36z" fill="url(#st-blue)" ${s()}/><path d="M44 23q13-2 12 8t-14 8" ${s(3.600)}/><path d="M12 28h30" stroke="#F5B820" stroke-width="3.400"/><ellipse cx="27" cy="18" rx="17" ry="4.500" fill="#EAF3FD" ${s(1.500)}/><ellipse cx="27" cy="57" rx="21" ry="3.600" fill="#fff" ${s(1.500)}/>`
const PLATE = `<ellipse cx="32" cy="46" rx="28" ry="11" fill="#fff" ${s()}/><ellipse cx="32" cy="45" rx="18" ry="6" fill="#EAF3FD" ${s(1.300)}/>`
const DOORBOX = `<rect x="12" y="4" width="40" height="56" rx="2" fill="url(#st-wood)" ${s()}/>`
const T: Record<string, string> = {
  cup: CUP,
  shards: `<path d="M6 52l4-22 13 3 3 19zM30 52l3-14 14 2-4 13zM22 27l8-9 9 8-9 6z" fill="url(#st-blue)" ${s()}/><path d="M47 34q12-3 11 6t-11 7" ${s(3.400)}/><path d="M9 38l13 2" stroke="#F5B820" stroke-width="3"/><path d="M14 14l4 6M46 14l-4 7M31 6v7" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`,
  // пустая тарелка с крошками: здесь был сыр
  cheesegone: `${PLATE}<g fill="url(#st-gold)" ${s(1.200)}><path d="M20 44l8-5 2 6zM36 47l7-3v5zM45 32l6-3v6z"/><circle cx="14" cy="32" r="2.600"/><circle cx="54" cy="41" r="2.200"/></g><path d="M30 12l16 7-12 9z" fill="url(#st-gold)" ${s(1.500)}/><circle cx="37" cy="19" r="2" fill="#B97A08"/>`,
  khachgone: `${PLATE}<path d="M16 41q14-12 34 1-6 5-17 5t-17-6z" fill="url(#st-crust)" ${s(1.500)}/><path d="M24 41q8-5 17 0-8 5-17 0z" fill="#FFFBEF"/><path d="M12 22l6 4M30 14v7M48 20l-5 6" stroke="#E01A3C" stroke-width="2.800" stroke-linecap="round"/><circle cx="52" cy="36" r="2" fill="#A8692E"/><circle cx="10" cy="38" r="2.300" fill="#A8692E"/>`,
  milkgone: `<path d="M19 6h22l-3 40H22z" fill="url(#st-glass)" ${s()}/><path d="M22.500 36h15l-.7 9H23z" fill="#fff"/><path d="M4 55q6-8 20-6 8-6 17-1 14-1 18 6-10 7-28 6T4 55z" fill="#fff" ${s(1.600)}/>${gl('M25 12l1 18')}`,
  // окно нараспашку: луна и занавеска наружу
  winopen: `<rect x="10" y="6" width="44" height="50" rx="2" fill="url(#st-night)" ${s()}/><path d="M36 14a9 9 0 1 0 8 13 8 8 0 0 1-8-13z" fill="#FFE48A"/><circle cx="19" cy="17" r="1.400" fill="#fff"/><circle cx="24" cy="39" r="1.400" fill="#fff"/><path d="M10 6L1 12v46l9-2zM54 6l9 6v46l-9-2z" fill="url(#st-glass)" ${s()}/><path d="M12 7q14 18 4 46" stroke="#E01A3C" stroke-width="6" stroke-linecap="round" opacity=".85"/><rect x="6" y="55" width="52" height="6" rx="2" fill="url(#st-crust)" ${s(1.500)}/>`,
  window: `<rect x="8" y="6" width="48" height="50" rx="3" fill="url(#st-wood)" ${s()}/><rect x="13" y="11" width="38" height="40" fill="url(#st-glass)" ${s(1.400)}/><path d="M32 11v40M13 30h38" stroke="#8A5424" stroke-width="4"/><rect x="5" y="54" width="54" height="6" rx="2" fill="url(#st-crust)" ${s()}/>${gl('M17 25l7-10M37 26l7-11', 2.600)}`,
  door: `${DOORBOX}<rect x="18" y="10" width="28" height="18" rx="2" stroke="#6B3D14" stroke-width="2"/><rect x="18" y="34" width="28" height="20" rx="2" stroke="#6B3D14" stroke-width="2"/><circle cx="45" cy="32" r="3" fill="url(#st-gold)" ${s(1.200)}/><path d="M54 22l6-3M55 32h7M54 42l6 3" stroke="#E01A3C" stroke-width="2.800" stroke-linecap="round"/>`,
  dooropen: `<rect x="12" y="4" width="40" height="56" rx="2" fill="url(#st-night)" ${s()}/><circle cx="40" cy="17" r="5" fill="#FFE48A"/><path d="M12 4l22 7v48l-22 1z" fill="url(#st-wood)" ${s()}/><circle cx="29" cy="34" r="2.600" fill="url(#st-gold)" ${s(1.200)}/><path d="M34 60l24 3" stroke="#FFE48A" stroke-width="3" opacity=".7"/>`,
  fish: `<path d="M44 32L60 18v28z" fill="url(#st-blue)" ${s()}/><path d="M3 32q12-18 29-14 11 3 15 14-4 11-15 14Q15 50 3 32z" fill="url(#st-blue)" ${s()}/><path d="M22 19q-6 13 0 26" ${s(1.600)}/><circle cx="13" cy="29" r="3.200" fill="#fff" ${s(1.200)}/><circle cx="13" cy="29" r="1.300" fill="${INK}"/><path d="M29 27q3 5 0 10M36 28q2 4 0 8" stroke="#A9D4F2" stroke-width="2"/>`,
  // рыбий хвост торчит из-под коврика
  fishtail: `<path d="M32 40L18 12q14 6 14 6t14-6z" fill="url(#st-blue)" ${s()}/><path d="M32 40V22" stroke="#A9D4F2" stroke-width="2"/><path d="M2 54q8-20 30-20t30 20q-30 8-60 0z" fill="url(#st-red)" ${s()}/><path d="M9 50q23-10 46 0M17 43q15-6 30 0" stroke="#F5B820" stroke-width="2.600"/><path d="M4 55l-2 5M14 57l-1 5M50 57l1 5M60 55l2 5" ${s(2)}/>`,
  key: `<g transform="rotate(-38 32 32)"><circle cx="16" cy="32" r="12" fill="url(#st-gold)" ${s()}/><circle cx="14" cy="32" r="5" fill="#FDFAEF" ${s(1.400)}/><path d="M28 28h30v8h-4v7h-6v-7h-4v5h-6v-5H28z" fill="url(#st-gold)" ${s()}/>${gl('M8 27q3-5 8-5M32 31h20', 2)}</g>`,
  // пустой крючок: ключа нет
  keygone: `<rect x="8" y="6" width="48" height="16" rx="5" fill="url(#st-wood)" ${s()}/><path d="M32 18v8q0 7 7 7" ${s(4)}/><path d="M18 45a7 7 0 1 1 9 5v2l16 0" stroke="#8E9AA8" stroke-width="3" stroke-dasharray="3 4" stroke-linecap="round"/><path d="M49 42q0-6 5-6t5 5-5 5v4" stroke="#E01A3C" stroke-width="3.400" stroke-linecap="round"/><circle cx="54" cy="56" r="2" fill="#E01A3C"/>`,
  // ключ снова на крючке, блестит
  keyfound: `<rect x="8" y="4" width="48" height="14" rx="5" fill="url(#st-wood)" ${s()}/><path d="M32 14v6" ${s(4)}/><circle cx="32" cy="28" r="9" fill="url(#st-gold)" ${s()}/><circle cx="32" cy="27" r="4" fill="#FDFAEF" ${s(1.300)}/><path d="M29 36h6v24h-6zM35 49h7v5h-7zM35 41h5v4h-5z" fill="url(#st-gold)" ${s(1.500)}/><path d="M13 28h6M45 28h6M17 40l4-3M47 40l-4-3" stroke="#F5B820" stroke-width="3" stroke-linecap="round"/>`,
  gift: `<rect x="8" y="28" width="48" height="30" rx="2" fill="url(#st-blue)" ${s()}/><rect x="5" y="19" width="54" height="12" rx="2" fill="url(#st-blue)" ${s()}/><path d="M27 19h10v39H27z" fill="url(#st-gold)" ${s(1.400)}/><path d="M32 19Q14 19 16 9t16 10Q50-1 48 9T32 19z" fill="url(#st-gold)" ${s()}/>${gl('M12 34v18')}`,
  // чек из магазина и обрезок ленты
  receipt: `<path d="M14 4h30v50l-5-4-5 4-5-4-5 4-5-4-5 4z" fill="url(#st-paper)" ${s()}/><path d="M20 14h18M20 21h12M20 28h18M20 35h9" stroke="#8E9AA8" stroke-width="2.600" stroke-linecap="round"/><circle cx="48" cy="46" r="10" fill="url(#st-gold)" ${s()}/><circle cx="48" cy="46" r="5.500" stroke="#8A5A08" stroke-width="1.600"/><path d="M4 60q8-10 14-2t12-1" stroke="#1B5FB0" stroke-width="4" stroke-linecap="round"/>`,
  cake: `<ellipse cx="32" cy="55" rx="28" ry="5" fill="#fff" ${s()}/><path d="M9 33h46v17q-23 8-46 0z" fill="url(#st-crust)" ${s()}/><path d="M9 33q23-10 46 0v6q-4 5-7 0-4 6-8 1-4 6-8 0-4 6-8 0-4 5-8-1-3 5-7 0z" fill="#FFF3F5" ${s()}/><circle cx="32" cy="24" r="5.500" fill="url(#st-red)" ${s(1.500)}/><path d="M33 19q2-8 9-9" ${s(1.800)}/><circle cx="18" cy="31" r="2.600" fill="#E01A3C"/><circle cx="46" cy="31" r="2.600" fill="#E01A3C"/>${gl('M14 44v4M29 22q1-2 3-2', 2)}`,
  // торт в коробке с верёвочкой: его принесли
  cakebox: `<path d="M6 26h52v32H6z" fill="url(#st-paper)" ${s()}/><path d="M6 26l6-9h40l6 9z" fill="#FFF3F5" ${s()}/><path d="M32 17v41M6 42h52" stroke="#E01A3C" stroke-width="3"/><path d="M32 17q-12-1-10-8t10 8q-2-15 10-8T32 17z" fill="url(#st-red)" ${s(1.500)}/><path d="M12 52h9M12 36h7" stroke="#D9CBAA" stroke-width="2.600" stroke-linecap="round"/>`,
  // мука и скалка: здесь пекли
  flour: `<path d="M12 18q14-8 28 0l3 36q-17 7-34 0z" fill="url(#st-paper)" ${s()}/><path d="M12 18q3-10 14-10t14 10q-14 6-28 0z" fill="#fff" ${s()}/><path d="M26 30v18M26 36q-7 0-7-5M26 36q7 0 7-5M26 44q-7 0-7-5M26 44q7 0 7-5" stroke="#B97A08" stroke-width="2.600" stroke-linecap="round"/><g transform="rotate(-38 48 40)"><rect x="41" y="22" width="12" height="32" rx="5" fill="url(#st-wood)" ${s()}/><path d="M47 22v-7M47 54v7" ${s(4)}/></g><path d="M4 60q10-6 24-2" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  letter: `<rect x="5" y="14" width="54" height="38" rx="3" fill="url(#st-paper)" ${s()}/><path d="M6 16l26 21 26-21M6 50l19-18M58 50L39 32" ${s()}/><circle cx="32" cy="37" r="6" fill="url(#st-red)" ${s(1.400)}/>`,
  // листок, чернильница и перо: письмо писали
  ink: `<path d="M6 10h34v46H6z" fill="url(#st-paper)" ${s()}/><path d="M12 19q5-4 8 0t8 0M12 28q5-4 8 0t8 0 6 0M12 37q5-4 8 0" stroke="#1B5FB0" stroke-width="2.600" stroke-linecap="round"/><path d="M36 60q-3-14 10-15 14 1 12 15z" fill="url(#st-blue)" ${s()}/><rect x="41" y="39" width="12" height="7" rx="2" fill="url(#st-steel)" ${s(1.400)}/><path d="M48 40Q44 20 60 3q4 20-9 37z" fill="#fff" ${s(1.500)}/><path d="M48 40Q52 22 58 8" ${s(1.300)}/>`,
  umbrella: `<g transform="rotate(18 32 32)"><path d="M32 5l8 38H24z" fill="url(#st-blue)" ${s()}/><path d="M32 8v34M28 24h8" stroke="#0F3C74" stroke-width="1.400"/><path d="M32 43v8q0 6-6 6t-6-6" ${s(3.400)}/>${gl('M30 15l-3 20', 2)}</g><path d="M10 58q22 5 44 0" stroke="#5E9BE6" stroke-width="3" stroke-linecap="round"/><path d="M52 40q-4 6 0 8 4-2 0-8z" fill="#5E9BE6" ${s(1.200)}/>`,
  fork: `<g transform="rotate(32 32 32)"><path d="M23 4v15q0 7 9 7t9-7V4M32 4v18" ${s(6.500)}/><path d="M23 4v15q0 7 9 7t9-7V4M32 4v18" stroke="#DCE3EA" stroke-width="3" stroke-linecap="round"/><path d="M29 25h6l2 33q-5 5-10 0z" fill="url(#st-steel)" ${s()}/></g>`,
  // ── чьи следы ──
  paws: `${at(17, 48, 0.95, PAW(), -14)}${at(34, 30, 0.95, PAW(), 12)}${at(49, 13, 0.95, PAW(), -8)}`,
  bow: `<path d="M32 32Q12 8 5 18t3 26q9 6 24-12z" fill="url(#st-red)" ${s()}/><path d="M32 32Q52 8 59 18t-3 26q-9 6-24-12z" fill="url(#st-red)" ${s()}/><path d="M28 36l-9 20 9-3 4 6 4-6 9 3-9-20z" fill="url(#st-red)" ${s(1.500)}/><rect x="25" y="24" width="14" height="15" rx="5" fill="url(#st-red)" ${s()}/>${gl('M12 20q4-3 9 4', 2)}`,
  yarn: `<circle cx="29" cy="33" r="22" fill="#8E6BD8" ${s()}/><path d="M12 22q16 4 32 20M9 34q14 0 24 20M20 14q18 6 28 26M30 12q12 6 20 18" stroke="#5B3D9E" stroke-width="2.600"/><path d="M48 48q12 4 8 12" ${s(3.400)}/><path d="M48 48q12 4 8 12" stroke="#8E6BD8" stroke-width="2"/><path d="M38 4L16 46M56 10L24 50" ${s(4.400)}/><path d="M38 4L16 46M56 10L24 50" stroke="#F5B820" stroke-width="2.200"/>`,
  scarf: `<path d="M5 18q27-14 54 4l-3 11Q30 20 7 31z" fill="url(#st-red)" ${s()}/><path d="M18 26l-5 32 6-3 5 4 5-31zM31 27l3 31 5-4 6 3-6-28z" fill="url(#st-red)" ${s()}/><path d="M14 50l10 2M34 50l10-2" stroke="#FFB4C0" stroke-width="2.600"/>${gl('M12 21q18-7 38 2', 2)}`,
  // отпечаток мордочки на салфетке: последняя улика, она и решает
  // ── мелочь-обманка ──
  sock: `<path d="M20 5h20v26l15 12q6 6 0 12-6 5-13 1L22 43q-2-2-2-6z" fill="url(#st-leaf)" ${s()}/><path d="M20 12h20M20 18h20" stroke="#fff" stroke-width="3"/><circle cx="50" cy="49" r="5" fill="#F5B820" ${s(1.200)}/>`,
  button: `<circle cx="32" cy="32" r="24" fill="url(#st-gold)" ${s()}/><circle cx="32" cy="32" r="17" stroke="#8A5A08" stroke-width="2"/><g fill="${INK}"><circle cx="26" cy="26" r="3.200"/><circle cx="38" cy="26" r="3.200"/><circle cx="26" cy="38" r="3.200"/><circle cx="38" cy="38" r="3.200"/></g>`,
  duck: `<path d="M8 40q0-10 12-8 10 2 14-8-8-14 6-18 14 0 13 14l8 4-9 4q4 26-18 28Q8 56 8 40z" fill="url(#st-gold)" ${s()}/><path d="M50 21l10 3-10 5z" fill="#F28A1E" ${s(1.500)}/><circle cx="43" cy="16" r="2.600" fill="${INK}"/><path d="M18 40q10 8 20 0" ${s(1.600)}/>`,
  spoon: `<g transform="rotate(35 32 32)"><ellipse cx="32" cy="16" rx="10" ry="13" fill="url(#st-steel)" ${s()}/><path d="M29 28h6l2 30q-5 5-10 0z" fill="url(#st-steel)" ${s()}/>${gl('M27 12q1-4 5-5')}</g>`,
  // ── сыщик, видел и понял ──
  lens: `<path d="M40 40l18 18" ${s(9)}/><path d="M40 40l18 18" stroke="#A8692E" stroke-width="5" stroke-linecap="round"/><circle cx="26" cy="26" r="20" fill="url(#st-glass)" ${s(3)}/>${at(26, 28, 0.85, PAW())}${gl('M14 22q3-8 11-9')}`,
  eye: `<path d="M3 32Q32 4 61 32 32 60 3 32z" fill="#fff" ${s(2.400)}/><circle cx="32" cy="32" r="12" fill="url(#st-blue)" ${s()}/><circle cx="32" cy="32" r="5.500" fill="${INK}"/><circle cx="28" cy="28" r="3" fill="#fff"/>`,
  // подушка и зевок: спал
  pillow: `<path d="M6 26q-3-8 6-7 20 5 40 0 9-1 6 7-4 12 0 24 2 8-6 7-20-5-40 0-9 1-6-7 4-12 0-24z" fill="url(#st-paper)" ${s()}/><path d="M14 30q18 6 36 0" stroke="#D9CBAA" stroke-width="2.600"/><path d="M34 3h12L35 14h12M20 7h8l-7 7h8" stroke="#1B5FB0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  calendar: `<rect x="8" y="10" width="48" height="48" rx="6" fill="url(#st-paper)" ${s()}/><path d="M8 24V16q0-6 6-6h36q6 0 6 6v8z" fill="url(#st-red)" ${s()}/><path d="M20 4v11M44 4v11" ${s(3.400)}/><path d="M20 48V36h24v12zM20 40q4 4 8 0t8 0 8 0" fill="#FFF3F5" ${s(1.600)}/><path d="M32 36v-6" ${s(2)}/><path d="M32 26q-3 3 0 5 3-2 0-5z" fill="#F5B820" ${s(1)}/>`,
  calq: `<rect x="8" y="10" width="48" height="48" rx="6" fill="url(#st-paper)" ${s()}/><path d="M8 24V16q0-6 6-6h36q6 0 6 6v8z" fill="url(#st-red)" ${s()}/><path d="M20 4v11M44 4v11" ${s(3.400)}/><path d="M25 36q0-7 7-7t7 6-7 8v2" stroke="#E01A3C" stroke-width="4.400" stroke-linecap="round"/><circle cx="32" cy="52" r="2.800" fill="#E01A3C"/>`,
  // палец у губ: все знали и молчали
  secret: `<circle cx="32" cy="32" r="27" fill="#FFE9B8" ${s()}/><path d="M18 26q4-5 9 0M37 26q4-5 9 0" ${s(3)}/><path d="M24 44q8-5 16 0" ${s(2.600)}/><path d="M29 62V37q0-4 3.500-4t3.500 4v25z" fill="#F6CBA8" ${s()}/><path d="M50 8l5-5M56 16l6-2" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`,
  lantern: `<path d="M32 2v8" ${s(2.400)}/><path d="M18 14h28q9 16 0 34H18q-9-18 0-34z" fill="url(#st-red)" ${s()}/><path d="M26 14q-6 17 0 34M38 14q6 17 0 34M32 14v34" stroke="#F5B820" stroke-width="2.200"/><rect x="20" y="9" width="24" height="6" rx="2" fill="url(#st-gold)" ${s(1.500)}/><rect x="20" y="47" width="24" height="6" rx="2" fill="url(#st-gold)" ${s(1.500)}/><path d="M28 53v8M36 53v8M32 53v10" stroke="#F5B820" stroke-width="2.400" stroke-linecap="round"/>${gl('M19 22q-2 8 0 16')}`,
  armchair: `<path d="M14 34V18q0-10 18-10t18 10v16z" fill="url(#st-leaf)" ${s()}/><path d="M4 34q0-7 7-7t7 7v8h28v-8q0-7 7-7t7 7v18H4z" fill="url(#st-leaf)" ${s()}/><path d="M12 52v7M52 52v7" ${s(4)}/><path d="M18 42h28v8H18z" fill="#A9DDA9" ${s(1.500)}/>`,
  q: `<circle cx="32" cy="32" r="27" fill="#C9DBF0" ${s()}/><path d="M32 60Q12 60 12 50q3-13 20-13t20 13q0 10-20 10z" fill="#5E6B8C"/><circle cx="32" cy="25" r="13" fill="#5E6B8C"/><path d="M27 23q0-6 5-6t5 5-5 5v3" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cx="32" cy="35" r="2" fill="#fff"/>`,
  ball: `<circle cx="32" cy="32" r="25" fill="url(#st-gold)" ${s()}/><path d="M9 24q23 14 46 0M12 46q20-12 40 0" stroke="#E01A3C" stroke-width="5"/>${gl('M16 20q5-8 13-10')}`,
  rain: `<path d="M14 36a11 11 0 0 1 1-22 15 15 0 0 1 28-4 12 12 0 0 1 7 26z" fill="url(#st-steel)" ${s()}/><path d="M18 44l-4 11M32 44l-4 11M46 44l-4 11" stroke="#1B5FB0" stroke-width="4" stroke-linecap="round"/>`,
  spark: `<path d="M32 4l6 20 20 8-20 8-6 20-6-20-20-8 20-8z" fill="url(#st-gold)" ${s()}/>`,
  shoes: `${at(20, 44, 1, `<path d="M-16 12q-2-14 6-14 4 6 10 6 12 2 12 8z" fill="url(#st-leaf)" ${s()}/>`)}${at(44, 26, 1, `<path d="M-16 12q-2-14 6-14 4 6 10 6 12 2 12 8z" fill="url(#st-leaf)" ${s()}/>`)}<path d="M8 60h20M34 42h22" stroke="#5E9BE6" stroke-width="3" stroke-linecap="round"/>`,
  case: `<path d="M22 18v-6q0-4 4-4h12q4 0 4 4v6" ${s(4)}/><rect x="5" y="18" width="54" height="38" rx="6" fill="url(#st-wood)" ${s()}/><path d="M16 18v38M48 18v38" stroke="#6B3D14" stroke-width="3.600"/><rect x="26" y="31" width="12" height="9" rx="2" fill="url(#st-gold)" ${s(1.500)}/>${gl('M22 24h20')}`,
}
/** Вещи и улики без меток. */
export const THINGS: Record<string, string> = Object.fromEntries(Object.entries(T).map(([k, b]) => [k, art(k, b)]))
THINGS.cheese = FOOD_ART.cheese; THINGS.khach = FOOD_ART.khach; THINGS.milk = FOOD_ART.milk

// ───────── портреты в углу: кто ─────────
const hair = (c: string, more = '') => `<path d="M3 14q-1-12 9-12t9 12q0 6-3 8H6q-3-2-3-8z" fill="${c}"/><ellipse cx="12" cy="13" rx="6.600" ry="7.200" fill="#F6CBA8" stroke="${INK}" stroke-width="1.300"/><path d="M5 11q3-6 7-6t7 6q-4-3-8-2-4 0-6 2z" fill="${c}"/><circle cx="9.600" cy="13" r="1" fill="${INK}"/><circle cx="14.400" cy="13" r="1" fill="${INK}"/><path d="M9.600 16.400q2.400 2 4.800 0" stroke="${INK}" stroke-width="1.200" fill="none" stroke-linecap="round"/>${more}`
const HEADS = {
  bomb: `<g transform="translate(-1.500 -2.600) scale(.135)">${bomboraHead('happy')}</g>`,
  cat: `<g transform="translate(-4.800 -2.600) scale(.21)">${catBody('happy').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</g>`,
  nino: hair('#3A2412', `<path d="M12 5L6 1v6zM12 5l6-4v6z" fill="#E01A3C" stroke="${INK}" stroke-width=".9"/>`),
  gran: hair('#D9D3C8', `<g fill="none" stroke="#5B3D9E" stroke-width="1.300"><circle cx="9.200" cy="13" r="2.900"/><circle cx="14.800" cy="13" r="2.900"/></g>`),
  you: `<path d="M3 9h11V5.500l7.500 6.500-7.500 6.500V15H3z" fill="#E01A3C" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round" transform="rotate(38 12 12)"/>`,
  all: `<g transform="translate(-2 3) scale(.095)">${bomboraHead('happy')}</g><g transform="translate(11 4) scale(.6)">${hair('#3A2412')}</g>`,
}
export type WhoBadge = keyof typeof HEADS
const BG: Record<WhoBadge, string> = { bomb: '#F9EAC1', cat: '#C9DBF0', nino: '#F7D4DB', gran: '#E4DBF5', you: '#FFFDF6', all: '#D8ECD3' }
const more = (svg: string, extra: string) => svg.replace(/<\/svg>\s*$/, `${extra}</svg>`)
let clip = 0
const badge = (w: WhoBadge, x = 40, y = 40, k = 1) => { const id = `st-c${++clip}`; return `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="12" cy="12" r="12" fill="${BG[w]}"/><clipPath id="${id}"><circle cx="12" cy="12" r="11.500"/></clipPath><g clip-path="url(#${id})">${HEADS[w]}</g><circle cx="12" cy="12" r="11.500" fill="none" stroke="${INK}" stroke-width="1.700"/></g>` }
const how = (kind: 'saw' | 'trace') => kind === 'saw'
  ? `<g transform="translate(0 0)"><circle cx="11" cy="11" r="11" fill="#EAF3FD" ${s(1.500)}/><g transform="translate(2 2) scale(.28)">${T.eye}</g></g>`
  : `<g><circle cx="11" cy="11" r="11" fill="#FFE48A" ${s(1.500)}/>${at(11, 12, 0.62, PAW())}</g>`
/** Отпечаток мордочки на салфетке — чья она. */
const NAP = (w: WhoBadge) => art('nap' + w, `<path d="M8 10l46-4 4 48-46 4z" fill="url(#st-paper)" ${s()}/><path d="M13 15l37-3 3 38-37 3z" stroke="#E01A3C" stroke-width="1.800" stroke-dasharray="4 4"/>${badge(w, 16, 16, 1.36)}`)
for (const w of ['cat', 'nino', 'gran', 'bomb'] as const) THINGS['nap_' + w] = NAP(w)
/** Два следа вперемешку: кто из двоих — ещё не ясно. */
const TRACE: Record<string, string> = { cat: at(16, 18, 1, PAW(), -12), nino: at(1, 2, 0.5, T.bow), gran: at(1, 2, 0.5, T.yarn), bomb: at(1, 2, 0.5, T.scarf) }
const both = (a: string, b: string) => art(`both-${a}-${b}`, `<path d="M58 4L6 60" stroke="#8E9AA8" stroke-width="2.400" stroke-dasharray="4 5" stroke-linecap="round"/>${TRACE[a]}<g transform="translate(30 30)">${TRACE[b]}</g>`)
for (const [a, b] of [['cat', 'nino'], ['cat', 'gran'], ['nino', 'gran'], ['cat', 'bomb'], ['nino', 'bomb'], ['gran', 'bomb']]) THINGS[`both_${a}_${b}`] = both(a, b)

const pic = (thing: string, w?: WhoBadge | null, kind?: 'saw' | 'trace') => more(kind ? more(art('p', `<g transform="translate(6 5) scale(.86)">${THINGS[thing].replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</g>`), how(kind)) : THINGS[thing], w ? badge(w) : '')
const head = (mood: string, extra = '', bg = '#F9EAC1') => `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${bg}" stroke="${INK}" stroke-width="2"/><g transform="translate(2 -1) scale(.3)">${bomboraHead(mood)}</g>${extra}</svg>`
const mini = (t: string, x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})">${T[t] ?? THINGS[t].replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</g>`

export const ART: Record<string, string> = {
  p_cat: catBody('happy'), p_nino: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><g transform="scale(2.660)">${HEADS.nino}</g></svg>`, p_gran: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><g transform="scale(2.660)">${HEADS.gran}</g></svg>`,
  ...Object.fromEntries(Object.entries(THINGS).map(([k, v]) => [`t_${k}`, v])),
  tail: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="8" width="52" height="48" rx="14" fill="#FFE9A6" stroke="${INK}" stroke-width="3"/><text x="32" y="46" text-anchor="middle" font-family="Noto Sans Georgian, sans-serif" font-weight="800" font-size="38" fill="#B0102C">ს</text></svg>`,
  lampon: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="8" width="28" height="48" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="25" y="16" width="14" height="32" rx="3" fill="#F5B820" stroke="${INK}" stroke-width="2.400"/><path d="M25 32h14" stroke="${INK}" stroke-width="2.400"/><path d="M32 21v6" stroke="${INK}" stroke-width="3"/></svg>`,
  bigpaw: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 64Q0 6 32 4q32 2 28 60z" fill="#9AA0A6" stroke="${INK}" stroke-width="1.600"/><path d="M18 56q0-18 14-18t14 18q-14 7-28 0z" fill="#F2A7B0" stroke="${INK}" stroke-width="1.200"/><g fill="#F2A7B0" stroke="${INK}" stroke-width="1.200"><ellipse cx="14" cy="33" rx="5" ry="7"/><ellipse cx="26" cy="23" rx="5" ry="7"/><ellipse cx="39" cy="23" rx="5" ry="7"/><ellipse cx="51" cy="33" rx="5" ry="7"/></g></svg>`,
  curtain: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 6h56" stroke="#8A5424" stroke-width="5" stroke-linecap="round"/><path d="M6 8h52v50q-5 5-9 0-4 5-9 0-4 5-8 0-4 5-9 0-4 5-9 0-4 5-8 0z" fill="#1B5FB0" stroke="${INK}" stroke-width="2.400"/><path d="M15 10v46M24 10v46M32 10v46M41 10v46M50 10v46" stroke="#0F3C74" stroke-width="2"/></svg>`,
  // слова: что случилось (без героя)
  turme: more(THINGS.lens, `<circle cx="50" cy="13" r="11" fill="#E01A3C" ${s()}/><path d="M50 6v8M50 18.500v.6" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>`),
  w_ate: pic('cheesegone', null, 'trace'), w_drank: pic('milkgone', null, 'trace'), w_opened: pic('winopen', null, 'trace'), w_closed: pic('door', null, 'trace'),
  w_broke: pic('shards', null, 'trace'), w_broke_saw: pic('shards', null, 'saw'), w_hid: pic('fishtail', null, 'trace'), w_lost: pic('keygone', null, 'trace'), w_found: pic('keyfound', null, 'trace'),
  w_bought: pic('receipt', null, 'trace'), w_brought: pic('cakebox', null, 'trace'), w_baked: pic('flour', null, 'trace'), w_left: pic('letter', null, 'trace'), w_wrote: pic('ink', null, 'trace'),
  w_gone: pic('dooropen', null, 'trace'), w_came: pic('shoes', null, 'trace'), w_was: more(pic('armchair', null, 'trace'), mini('bow', 24, 20, 0.3)), w_forgotten: pic('umbrella', null, 'trace'),
  w_slept: pic('pillow', null, 'trace'), slept_me: pic('pillow', 'bomb', 'trace'), slept_you: pic('pillow', 'you', 'trace'),
  ate_me: pic('khachgone', 'bomb', 'trace'), ate_you: pic('khachgone', 'you', 'trace'),
  w_forgot: pic('calq', null, 'trace'), forgot_me: pic('calq', 'bomb', 'trace'), w_had: pic('calendar', null, 'trace'), w_knew: pic('secret', null, 'trace'),
  // видел сам
  cheese_saw: pic('cheese', 'cat', 'saw'), milk_saw: pic('milk', 'cat', 'saw'), win_saw: pic('window', 'cat', 'saw'), cup_saw: pic('cup', 'cat', 'saw'), fish_saw: pic('fish', 'cat', 'saw'), left_saw: pic('case', 'nino', 'saw'), came_saw: pic('dooropen', 'gran', 'saw'),
  // понял по следам
  cheese_cat: pic('cheesegone', 'cat', 'trace'), cheese_nino: pic('cheesegone', 'nino', 'trace'), khach_bomb: pic('khachgone', 'bomb', 'trace'), khach_cat: pic('khachgone', 'cat', 'trace'), khach_gran: pic('khachgone', 'gran', 'trace'),
  milk_cat: pic('milkgone', 'cat', 'trace'), win_cat: pic('winopen', 'cat', 'trace'), win_nino: pic('winopen', 'nino', 'trace'), door_nino: pic('door', 'nino', 'trace'),
  cup_cat: pic('shards', 'cat', 'trace'), cup_bomb: pic('shards', 'bomb', 'trace'), fish_cat: pic('fishtail', 'cat', 'trace'), key_bomb: pic('keygone', 'bomb', 'trace'), key_nino: pic('keyfound', 'nino', 'trace'),
  gift_nino: pic('receipt', 'nino', 'trace'), cake_gran: pic('cakebox', 'gran', 'trace'), khachb_gran: more(pic('cakebox', 'gran', 'trace'), mini('khach', 24, 26, 0.34)), bake_gran: pic('flour', 'gran', 'trace'),
  letter_nino: pic('letter', 'nino', 'trace'), wrote_nino: pic('ink', 'nino', 'trace'), gone_nino: pic('dooropen', 'nino', 'trace'), gone_cat: pic('dooropen', 'cat', 'trace'), came_gran: pic('shoes', 'gran', 'trace'), someone_came: pic('q', null, 'trace'),
  here_gran: pic('armchair', 'gran', 'trace'), here_cat: pic('armchair', 'cat', 'trace'), home_nino: pic('armchair', 'nino', 'trace'), all_here: pic('lantern', 'all', 'trace'),
  slept_cat: pic('pillow', 'cat', 'trace'), slept_bomb: pic('pillow', 'bomb', 'trace'), umb_gran: pic('umbrella', 'gran', 'trace'),
  forgot_bomb: pic('calq', 'bomb', 'trace'), bday_bomb: pic('calendar', 'bomb', 'trace'), knew_nino: pic('secret', 'nino', 'trace'), knew_all: pic('secret', 'all', 'trace'),
  // не ожидал!
  tasty: head('cheer', mini('cake', 30, 30, 0.52)), good: head('happy', mini('armchair', 30, 30, 0.52), '#D8ECD3'), pretty: head('cheer', mini('lantern', 34, 22, 0.6), '#C9DBF0'), whattasty: head('cheer', mini('khach', 30, 30, 0.52), '#F7D4DB'),
  myday: head('cheer', mini('calendar', 32, 28, 0.52), '#F7D4DB'),
}
