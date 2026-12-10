// Объёмные картинки модуля «Врач и срочное» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тёплая тень, контур в цвет предмета. id градиентов — с префиксом pd-.
// Части тела — Бомборины (его мех и шарф), без анатомии: тема подаётся мягко.

const art = (name: string, defs: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="pd-${name}"><defs>${defs}</defs>${body}</svg>`
const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.36, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 20) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.2" fill="#3A2412" opacity=".2"/>`

const INK = '#5A3A1C'
// общие заливки: мех, крем, шарф, бумага, металл, стекло
const FUR = rad('pd-fur', [[0, '#F6CFA0'], [0.6, '#E6AE78'], [1, '#B97A3E']])
const CREAM = rad('pd-cream', [[0, '#FFFDF6'], [0.7, '#FDF2DC'], [1, '#E3CDA6']])
const CORAL = lin('pd-coral', [[0, '#F4506A'], [0.6, '#E01A3C'], [1, '#A30F28']])
const PAPER = lin('pd-paper', [[0, '#FFFFFF'], [1, '#EFE6D2']])
const STEEL = lin('pd-steel', [[0, '#F4F7FA'], [0.5, '#C5CED8'], [1, '#8794A3']])
const NAVY = lin('pd-navy', [[0, '#4C8AD6'], [0.6, '#1B5FB0'], [1, '#123F78']])
const GOLD = rad('pd-gold', [[0, '#FFE9A0'], [0.6, '#F5B820'], [1, '#B37A08']])
const LEAF = lin('pd-leaf', [[0, '#7CC47F'], [1, '#2F7A33']])
const GLASS = lin('pd-glass', [[0, '#F4FBFF'], [1, '#BFE0F5']])
const WARM = rad('pd-warm', [[0, '#FFB199'], [0.6, '#F0603F'], [1, '#B8361C']])

// кусочек Бомборы: круглая «меховая» форма с контуром
const fur = (d: string, w = 1.6) => `<path d="${d}" fill="url(#pd-fur)" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`
// тёплое пятнышко «здесь болит / сюда смотри»
const glow = (cx: number, cy: number, r = 9) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFD27A" opacity=".55"/><circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="#FFF3C8" opacity=".9"/>`
// голова Бомборы (уши, мордочка) в рамке 64×64
const headBase = (eyes = true) =>
  `<path d="M9 22 Q6 6 20 12 L24 24Z" fill="#C98B4A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M55 22 Q58 6 44 12 L40 24Z" fill="#C98B4A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
  `<ellipse cx="32" cy="34" rx="25" ry="22" fill="url(#pd-fur)" stroke="${INK}" stroke-width="1.6"/>` +
  `<path d="M14 38 Q11 48 18 51 Q25 54 32 50 Q39 54 46 51 Q53 48 50 38 Q42 34 32 39 Q22 34 14 38Z" fill="url(#pd-cream)" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
  (eyes ? `<circle cx="24" cy="31" r="2.4" fill="#2A1F18"/><circle cx="40" cy="31" r="2.4" fill="#2A1F18"/><circle cx="24.8" cy="30.2" r=".8" fill="#fff"/><circle cx="40.8" cy="30.2" r=".8" fill="#fff"/>` : '') +
  `<ellipse cx="32" cy="38.5" rx="2.6" ry="2" fill="#2A1F18"/>` +
  `<path d="M12 26 Q18 16 28 15" stroke="#FFE3BE" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`
const smile = `<path d="M27 43 Q32 47 37 43" stroke="#2A1F18" stroke-width="1.5" stroke-linecap="round"/>`
const pill = (id: string, a: string, b: string, c: string) => art(id, rad(`pd-${id}`, [[0, a], [0.6, b], [1, c]]),
  shadow(32, 50, 17) + `<ellipse cx="32" cy="36" rx="20" ry="13" fill="url(#pd-${id})" stroke="${c}" stroke-width="1.4"/>` +
  `<path d="M14 36 h36" stroke="${c}" stroke-width="1.2" opacity=".55"/><ellipse cx="25" cy="30" rx="8" ry="3" fill="#fff" opacity=".7"/>`)
const sunDisc = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pd-gold)" stroke="#9C6A06" stroke-width="1.2"/><ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.35}" rx="${r * 0.35}" ry="${r * 0.22}" fill="#fff" opacity=".7"/>`
const rays = (cx: number, cy: number, r1: number, r2: number, from = 0, to = 360, step = 45) => {
  let d = ''
  for (let a = from; a <= to; a += step) { const t = a * Math.PI / 180; d += `M${(cx + Math.cos(t) * r1).toFixed(1)} ${(cy - Math.sin(t) * r1).toFixed(1)}L${(cx + Math.cos(t) * r2).toFixed(1)} ${(cy - Math.sin(t) * r2).toFixed(1)}` }
  return `<path d="${d}" stroke="#F5B820" stroke-width="3" stroke-linecap="round"/>`
}
const bubbleShape = (fill: string, stroke: string) => `<path d="M8 14 Q8 8 14 8 H50 Q56 8 56 14 V38 Q56 44 50 44 H30 L18 55 L20 44 H14 Q8 44 8 38Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>`
const house = (roof: string, wall: string, extra: string) => shadow(32, 58, 24) +
  `<rect x="10" y="24" width="44" height="33" rx="3" fill="${wall}" stroke="${INK}" stroke-width="1.5"/>` +
  `<path d="M6 26 L32 8 L58 26Z" fill="${roof}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
  `<rect x="27" y="42" width="10" height="15" rx="2" fill="#8A5A2A" stroke="${INK}" stroke-width="1.2"/>` +
  `<rect x="15" y="31" width="8" height="8" rx="1.5" fill="url(#pd-glass)" stroke="${INK}" stroke-width="1"/><rect x="41" y="31" width="8" height="8" rx="1.5" fill="url(#pd-glass)" stroke="${INK}" stroke-width="1"/>` + extra
const car = (body: string, extra: string) => shadow(32, 55, 26) +
  `<path d="M5 44 V34 Q5 30 9 30 H16 L22 19 Q23 17 26 17 H46 Q49 17 50 20 L54 30 Q59 31 59 36 V44 Q59 47 56 47 H8 Q5 47 5 44Z" fill="${body}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
  `<path d="M20 30 L24.5 21 H35 V30Z M38 30 V21 H46.5 L50 30Z" fill="url(#pd-glass)" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<circle cx="18" cy="47" r="6.5" fill="#3A3A40" stroke="#1E1E22" stroke-width="1.4"/><circle cx="18" cy="47" r="2.6" fill="#C5CED8"/>` +
  `<circle cx="46" cy="47" r="6.5" fill="#3A3A40" stroke="#1E1E22" stroke-width="1.4"/><circle cx="46" cy="47" r="2.6" fill="#C5CED8"/>` +
  `<path d="M9 33 H16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>` + extra

export const ART: Record<string, string> = {
  /* ───── части тела (Бомборины) ───── */
  tavi: art('tavi', FUR + CREAM, shadow(32, 59, 20) + headBase() + smile + glow(32, 18, 8)),
  // горло: шея под шарфом, шарф приспущен
  qeli: art('qeli', FUR + CREAM + CORAL, shadow(32, 59, 22) +
    `<path d="M12 8 Q12 26 32 26 Q52 26 52 8Z" fill="url(#pd-cream)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
    fur('M22 22 Q22 40 14 46 Q10 50 10 58 H54 Q54 50 50 46 Q42 40 42 22 Q32 28 22 22Z') +
    `<path d="M11 44 Q32 58 53 44 L55 52 Q32 66 9 52Z" fill="url(#pd-coral)" stroke="#7E0C1F" stroke-width="1.4" stroke-linejoin="round"/>` + glow(32, 35, 8)),
  mutseli: art('mutseli', FUR + CREAM + CORAL, shadow(32, 59, 22) +
    fur('M14 8 Q8 30 16 48 Q22 58 32 58 Q42 58 48 48 Q56 30 50 8Z') +
    `<ellipse cx="32" cy="36" rx="13" ry="14" fill="url(#pd-cream)" opacity=".9"/>` +
    `<path d="M12 6 Q32 18 52 6 L53 12 Q32 25 11 12Z" fill="url(#pd-coral)" stroke="#7E0C1F" stroke-width="1.3" stroke-linejoin="round"/>` + glow(32, 37, 8)),
  kheli: art('kheli', FUR + CREAM, shadow(32, 59, 18) +
    fur('M22 6 Q20 26 18 34 Q10 38 10 46 Q10 57 24 57 H40 Q54 57 54 46 Q54 38 46 34 Q44 26 42 6Z') +
    `<ellipse cx="32" cy="46" rx="9" ry="6.5" fill="url(#pd-cream)" stroke="${INK}" stroke-width="1"/>` +
    `<circle cx="19" cy="40" r="3.4" fill="url(#pd-cream)" stroke="${INK}" stroke-width=".9"/><circle cx="28" cy="35" r="3.4" fill="url(#pd-cream)" stroke="${INK}" stroke-width=".9"/><circle cx="37" cy="35" r="3.4" fill="url(#pd-cream)" stroke="${INK}" stroke-width=".9"/><circle cx="45" cy="40" r="3.4" fill="url(#pd-cream)" stroke="${INK}" stroke-width=".9"/>` +
    `<path d="M25 10 Q24 22 23 30" stroke="#FFE3BE" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`),
  pekhi: art('pekhi', FUR + CREAM, shadow(34, 59, 22) +
    fur('M20 4 Q22 26 20 38 Q8 40 8 49 Q8 57 20 57 H50 Q58 57 58 50 Q58 42 46 40 Q40 38 40 4Z') +
    `<path d="M16 57 v-5 M25 57 v-6 M34 57 v-5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>` +
    `<path d="M24 8 Q26 24 24 36" stroke="#FFE3BE" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`),
  // спина: Бомбора сзади — затылок, шарф, хвост
  zurgi: art('zurgi', FUR + CORAL, shadow(32, 60, 22) +
    `<path d="M46 50 q12 0 11 -14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M46 50 q12 0 11 -14" stroke="#E6AE78" stroke-width="3" stroke-linecap="round"/>` +
    fur('M14 26 Q12 44 18 54 Q24 59 32 59 Q40 59 46 54 Q52 44 50 26Z') +
    `<path d="M14 6 Q11 -4 22 2 L24 10Z M50 6 Q53 -4 42 2 L40 10Z" fill="#C98B4A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<ellipse cx="32" cy="12" rx="21" ry="15" fill="url(#pd-fur)" stroke="${INK}" stroke-width="1.5"/>` +
    `<path d="M11 22 Q32 34 53 22 L54 29 Q32 42 10 29Z" fill="url(#pd-coral)" stroke="#7E0C1F" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M32 36 V54" stroke="#B97A3E" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>` + glow(32, 44, 8)),
  tvali: art('tvali', FUR + CREAM, shadow(32, 58, 18) +
    `<ellipse cx="32" cy="32" rx="25" ry="21" fill="url(#pd-fur)" stroke="${INK}" stroke-width="1.6"/>` +
    `<path d="M14 18 L28 15" stroke="#2A1F18" stroke-width="3" stroke-linecap="round"/>` +
    `<ellipse cx="32" cy="34" rx="15" ry="12" fill="#fff" stroke="#2A1F18" stroke-width="1.8"/>` +
    `<circle cx="34" cy="35" r="7.5" fill="#6B3F1D"/><circle cx="34" cy="35" r="4" fill="#2A1F18"/><circle cx="36.5" cy="32" r="2.2" fill="#fff"/>`),
  quri: art('quri', FUR + CREAM, shadow(30, 59, 18) +
    `<path d="M4 44 Q20 28 44 40 Q58 46 60 58 H4Z" fill="url(#pd-fur)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M10 42 Q4 6 40 14 L46 44Z" fill="#C98B4A" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
    `<path d="M17 38 Q13 16 34 21 L38 40Z" fill="url(#pd-cream)" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M14 22 Q20 14 30 15" stroke="#FFE3BE" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`),
  kbili: art('kbili', rad('pd-tooth', [[0, '#FFFFFF'], [0.65, '#F4F0E6'], [1, '#CFC6B0']]), shadow(32, 58, 16) +
    `<path d="M14 20 Q14 8 24 9 Q29 10 32 13 Q35 10 40 9 Q50 8 50 20 Q50 30 46 38 Q43 54 39 54 Q36 54 35 44 Q34 38 32 38 Q30 38 29 44 Q28 54 25 54 Q21 54 18 38 Q14 30 14 20Z" fill="url(#pd-tooth)" stroke="#9A8F78" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M19 18 Q20 13 25 13" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M51 8 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5Z" fill="#F5B820"/>`),

  /* ───── самочувствие ───── */
  // «болит»: тёплая грелка
  ouch: art('ouch', WARM, shadow(32, 58, 18) +
    `<rect x="26" y="5" width="12" height="9" rx="2" fill="#B8361C" stroke="#7A2210" stroke-width="1.3"/>` +
    `<path d="M24 13 H40 Q52 20 52 36 Q52 56 32 56 Q12 56 12 36 Q12 20 24 13Z" fill="url(#pd-warm)" stroke="#7A2210" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M22 28 q5 -5 10 0 t10 0 M22 38 q5 -5 10 0 t10 0" stroke="#FFD9CC" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>` +
    `<ellipse cx="22" cy="22" rx="5" ry="2.6" fill="#fff" opacity=".5" transform="rotate(-30 22 22)"/>`),
  // «я болен»: Бомбора под пледом с градусником
  sick: art('sick', FUR + CREAM + NAVY, shadow(32, 60, 24) + headBase(false) +
    `<path d="M20 30 q4 3 8 0 M36 30 q4 3 8 0" stroke="#2A1F18" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M27 46 Q32 43 37 46" stroke="#2A1F18" stroke-width="1.5" stroke-linecap="round"/>` +
    `<path d="M4 50 Q32 40 60 50 V62 H4Z" fill="url(#pd-navy)" stroke="#0E3566" stroke-width="1.4"/><path d="M10 54 h10 M28 52 h10 M46 54 h8" stroke="#C9DBF0" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
    `<rect x="36" y="41" width="19" height="4" rx="2" fill="#fff" stroke="#8794A3" stroke-width="1" transform="rotate(-18 36 43)"/><circle cx="54" cy="38" r="2.6" fill="#E01A3C"/>`),
  well: art('well', FUR + CREAM + CORAL, shadow(32, 60, 22) + headBase() +
    `<path d="M25 42 Q32 50 39 42 Q32 45 25 42Z" fill="#A61026" stroke="#2A1F18" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<circle cx="17" cy="42" r="3.4" fill="#E01A3C" opacity=".4"/><circle cx="47" cy="42" r="3.4" fill="#E01A3C" opacity=".4"/>` +
    `<path d="M8 52 Q32 62 56 52 L57 59 Q32 70 7 59Z" fill="url(#pd-coral)" stroke="#7E0C1F" stroke-width="1.3"/>` +
    `<path d="M52 6 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6Z" fill="#F5B820"/>`),
  howq: art('howq', FUR + CREAM + NAVY, shadow(30, 60, 20) + `<g transform="translate(-6 8) scale(.84)">${headBase()}${smile}</g>` +
    `<circle cx="49" cy="15" r="12" fill="url(#pd-navy)" stroke="#0E3566" stroke-width="1.4"/><path d="M45 12 q0 -5 4.5 -5 q4.5 0 4.5 4 q0 3 -4 4.5 v2" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="50" cy="22" r="1.5" fill="#fff"/>`),
  // температура: градусник со столбиком
  fever: art('fever', GLASS + rad('pd-merc', [[0, '#FF9C8A'], [0.6, '#E01A3C'], [1, '#8E0F24']]), shadow(34, 58, 16) +
    `<g transform="rotate(28 32 32)"><rect x="25" y="2" width="14" height="44" rx="7" fill="url(#pd-glass)" stroke="#6E8CA3" stroke-width="1.5"/>` +
    `<rect x="29.5" y="16" width="5" height="30" rx="2.5" fill="#E01A3C"/><circle cx="32" cy="50" r="10" fill="url(#pd-merc)" stroke="#7E0C1F" stroke-width="1.5"/>` +
    `<path d="M40 10 h4 M40 17 h6 M40 24 h4 M40 31 h6" stroke="#6E8CA3" stroke-width="1.4" stroke-linecap="round"/>` +
    `<ellipse cx="28" cy="47" rx="3" ry="2" fill="#fff" opacity=".7"/><path d="M28 7 v22" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></g>`),
  // кашель: Бомбора покашливает в лапку
  cough: art('cough', FUR + CREAM, shadow(30, 60, 20) + `<g transform="translate(-7 4) scale(.9)">${headBase(false)}<path d="M20 30 q4 -3 8 0 M36 30 q4 -3 8 0" stroke="#2A1F18" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="32" cy="45" rx="3.4" ry="2.6" fill="#A61026" stroke="#2A1F18" stroke-width="1.1"/></g>` +
    `<circle cx="38" cy="50" r="8" fill="url(#pd-fur)" stroke="${INK}" stroke-width="1.4"/>` +
    `<path d="M49 38 q5 -2 9 1 M50 45 q5 0 9 3 M49 31 q4 -4 8 -3" stroke="#8794A3" stroke-width="2.4" stroke-linecap="round"/>`),
  // простуда: коробка салфеток и шарф
  cold: art('cold', lin('pd-box', [[0, '#8FC1EE'], [1, '#3F7FC4']]) + PAPER + CORAL, shadow(32, 58, 24) +
    `<path d="M22 22 Q26 4 33 10 Q38 2 42 22Z" fill="url(#pd-paper)" stroke="#B9AE96" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M8 26 L14 20 H50 L56 26Z" fill="#B7D8F4" stroke="#2B5E97" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<rect x="8" y="26" width="48" height="26" rx="3" fill="url(#pd-box)" stroke="#2B5E97" stroke-width="1.5"/>` +
    `<ellipse cx="32" cy="23" rx="10" ry="2.2" fill="#2B5E97" opacity=".5"/>` +
    `<path d="M14 40 q6 -6 12 0 t12 0 t12 0" stroke="#E4F1FC" stroke-width="2.2" stroke-linecap="round" opacity=".8"/><path d="M12 30 h14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>`),
  // аллергия: цветок и пыльца
  allergy: art('allergy', GOLD + LEAF + rad('pd-petal', [[0, '#FFFFFF'], [0.7, '#FBE3EC'], [1, '#E9A9C0']]), shadow(30, 59, 16) +
    `<path d="M30 34 Q28 48 30 58" stroke="url(#pd-leaf)" stroke-width="3.4" stroke-linecap="round"/><path d="M30 48 Q18 44 16 52 Q24 56 30 50Z" fill="url(#pd-leaf)" stroke="#225C26" stroke-width="1.1"/>` +
    [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="30" cy="12" rx="6.5" ry="10" fill="url(#pd-petal)" stroke="#C97A98" stroke-width="1.1" transform="rotate(${a} 30 24)"/>`).join('') +
    `<circle cx="30" cy="24" r="6.5" fill="url(#pd-gold)" stroke="#9C6A06" stroke-width="1.2"/>` +
    `<circle cx="50" cy="12" r="2.2" fill="#F5B820"/><circle cx="56" cy="22" r="1.6" fill="#F5B820"/><circle cx="52" cy="30" r="2" fill="#F5B820" opacity=".8"/><circle cx="58" cy="8" r="1.4" fill="#F5B820" opacity=".7"/>`),

  /* ───── аптека и врач ───── */
  // лекарство: пузырёк с микстурой и ложкой
  medicine: art('medicine', lin('pd-syr', [[0, '#C98A4A'], [1, '#7A4517']]) + PAPER + STEEL, shadow(30, 58, 20) +
    `<rect x="21" y="4" width="16" height="9" rx="2.5" fill="#F4F7FA" stroke="#8794A3" stroke-width="1.4"/>` +
    `<path d="M22 13 H36 V18 Q44 21 44 30 V52 Q44 56 40 56 H18 Q14 56 14 52 V30 Q14 21 22 18Z" fill="url(#pd-syr)" stroke="#5A2E0C" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<rect x="16" y="30" width="26" height="17" rx="2" fill="url(#pd-paper)" stroke="#B9AE96" stroke-width="1"/>` +
    `<path d="M29 33 v11 M23.5 38.5 h11" stroke="#E01A3C" stroke-width="3.4" stroke-linecap="round"/>` +
    `<path d="M18 22 Q18 28 18 50" stroke="#F3C89A" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>` +
    `<ellipse cx="52" cy="46" rx="6" ry="4.4" fill="url(#pd-steel)" stroke="#5F6C7B" stroke-width="1.2"/><path d="M52 42 V20" stroke="#8794A3" stroke-width="3" stroke-linecap="round"/>`),
  pill: art('pill', rad('pd-pl-a', [[0, '#FFFFFF'], [0.7, '#F2F2EC'], [1, '#C8C6B8']]) + rad('pd-pl-b', [[0, '#FF9FB0'], [0.6, '#E01A3C'], [1, '#9A0F26']]), shadow(32, 54, 22) +
    `<g transform="rotate(-28 32 32)"><rect x="8" y="21" width="48" height="22" rx="11" fill="url(#pd-pl-a)" stroke="#8D8A78" stroke-width="1.5"/>` +
    `<path d="M32 21 H45 Q56 21 56 32 Q56 43 45 43 H32Z" fill="url(#pd-pl-b)" stroke="#7E0C1F" stroke-width="1.5"/>` +
    `<path d="M14 27 Q22 23 30 24" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M36 26 Q42 24 48 26" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/></g>`),
  recipe: art('recipe', PAPER + NAVY, shadow(32, 59, 20) +
    `<path d="M12 6 H46 L54 14 V56 Q54 58 52 58 H12 Q10 58 10 56 V8 Q10 6 12 6Z" fill="url(#pd-paper)" stroke="#9C8F74" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M46 6 V14 H54" fill="#E3D8BF" stroke="#9C8F74" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M21 12 v10 M16 17 h10" stroke="#E01A3C" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="M16 30 h30 M16 37 h24 M16 44 h28" stroke="#8794A3" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M32 53 q3 -6 6 -2 q2 3 5 -2 q2 -3 5 1" stroke="url(#pd-navy)" stroke-width="1.8" stroke-linecap="round"/>`),
  // врач: стетоскоп
  doctor: art('doctor', STEEL + NAVY, shadow(32, 59, 20) +
    `<path d="M18 8 V24 Q18 38 30 38 Q42 38 42 24 V8" stroke="url(#pd-navy)" stroke-width="4.6" stroke-linecap="round"/>` +
    `<circle cx="18" cy="7" r="3.4" fill="url(#pd-steel)" stroke="#5F6C7B" stroke-width="1.2"/><circle cx="42" cy="7" r="3.4" fill="url(#pd-steel)" stroke="#5F6C7B" stroke-width="1.2"/>` +
    `<path d="M30 38 V46 Q30 54 40 54 Q48 54 48 46 V42" stroke="url(#pd-navy)" stroke-width="4.6" stroke-linecap="round"/>` +
    `<circle cx="48" cy="34" r="9" fill="url(#pd-steel)" stroke="#5F6C7B" stroke-width="1.6"/><circle cx="48" cy="34" r="4.6" fill="#E9EEF3" stroke="#8794A3" stroke-width="1"/><ellipse cx="45" cy="30.5" rx="2.6" ry="1.6" fill="#fff" opacity=".9"/>`),
  hospital: art('hospital', GLASS + lin('pd-hw', [[0, '#FFFFFF'], [1, '#E3E9EF']]), house('#C5CED8', 'url(#pd-hw)',
    `<circle cx="32" cy="19" r="6.5" fill="#fff" stroke="${INK}" stroke-width="1"/><path d="M32 15 v8 M28 19 h8" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`)),
  embassy: art('embassy', GLASS + lin('pd-ew', [[0, '#FFF6DF'], [1, '#EAD7A8']]), house('#A8780A', 'url(#pd-ew)',
    `<path d="M32 8 V-1" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><path d="M32 0 H46 V8 H32Z" fill="#fff" stroke="${INK}" stroke-width="1"/><path d="M39 0 v8 M32 4 h14" stroke="#E01A3C" stroke-width="2"/>` +
    `<path d="M14 24 V57 M50 24 V57" stroke="#fff" stroke-width="3" opacity=".7"/>`)),
  ambulance: art('ambulance', GLASS + lin('pd-amb', [[0, '#FFFFFF'], [1, '#DDE4EA']]), car('url(#pd-amb)',
    `<rect x="30" y="11" width="8" height="6" rx="2" fill="#4C8AD6" stroke="#123F78" stroke-width="1"/>` +
    `<path d="M11 39 h44" stroke="#E01A3C" stroke-width="3.4"/><circle cx="32" cy="38" r="5" fill="#fff" stroke="#E01A3C" stroke-width="1"/><path d="M32 35 v6 M29 38 h6" stroke="#E01A3C" stroke-width="2.2" stroke-linecap="round"/>`)),
  police: art('police', GLASS + NAVY, car('url(#pd-navy)',
    `<rect x="26" y="11" width="6" height="6" rx="1.5" fill="#E01A3C" stroke="#7E0C1F" stroke-width="1"/><rect x="32" y="11" width="6" height="6" rx="1.5" fill="#8FC1EE" stroke="#123F78" stroke-width="1"/>` +
    `<path d="M9 39 h46" stroke="#fff" stroke-width="3.4"/><path d="M32 33 l2 4 4.4 .6 -3.2 3.1 .8 4.3 -4 -2 -4 2 .8 -4.3 -3.2 -3.1 4.4 -.6Z" fill="#F5B820" stroke="#9C6A06" stroke-width=".8"/>`)),
  // помощь: спасательный круг
  help: art('help', rad('pd-buoy', [[0, '#FFFFFF'], [0.7, '#F4F0E6'], [1, '#C9BFA8']], 0.36, 0.3, 0.8) + CORAL, shadow(32, 58, 22) +
    `<circle cx="32" cy="31" r="24" fill="url(#pd-buoy)" stroke="#9A8F78" stroke-width="1.6"/>` +
    [0, 90, 180, 270].map(a => `<path d="M24 8.5 A24 24 0 0 1 40 8.5 L36.5 19 A13 13 0 0 0 27.5 19Z" fill="url(#pd-coral)" stroke="#7E0C1F" stroke-width="1.2" transform="rotate(${a + 45} 32 31)"/>`).join('') +
    `<circle cx="32" cy="31" r="11" fill="#FBF6EC" stroke="#9A8F78" stroke-width="1.5"/><path d="M14 20 Q20 11 30 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`),

  /* ───── вещи ───── */
  passport: art('passport', lin('pd-pass', [[0, '#A1243C'], [1, '#6A1024']]) + GOLD, shadow(32, 59, 18) +
    `<path d="M18 7 H48 Q51 7 51 10 V54 Q51 57 48 57 H18Z" fill="#F6EFDD" stroke="#8D8A78" stroke-width="1.2"/>` +
    `<path d="M15 5 H44 Q48 5 48 9 V52 Q48 56 44 56 H15 Q12 56 12 53 V8 Q12 5 15 5Z" fill="url(#pd-pass)" stroke="#4A0A18" stroke-width="1.6"/>` +
    `<circle cx="30" cy="27" r="9" fill="none" stroke="url(#pd-gold)" stroke-width="2.2"/><path d="M21 27 h18 M30 18 q-5 9 0 18 M30 18 q5 9 0 18" stroke="#F5B820" stroke-width="1.4" fill="none"/>` +
    `<path d="M20 43 h20 M23 48 h14" stroke="#F5B820" stroke-width="2" stroke-linecap="round"/><path d="M16 10 Q16 30 16 50" stroke="#D4627A" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`),
  wallet: art('wallet', lin('pd-wal', [[0, '#B9793D'], [1, '#6E3E15']]) + GOLD + LEAF, shadow(32, 58, 24) +
    `<rect x="14" y="12" width="30" height="14" rx="2" fill="url(#pd-leaf)" stroke="#225C26" stroke-width="1.2" transform="rotate(-8 29 19)"/>` +
    `<rect x="6" y="20" width="50" height="34" rx="6" fill="url(#pd-wal)" stroke="#4A2A0E" stroke-width="1.6"/>` +
    `<path d="M6 30 H56" stroke="#4A2A0E" stroke-width="1.2" opacity=".5"/><path d="M10 25 h20" stroke="#E2AC76" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M40 32 H58 Q60 32 60 34 V42 Q60 44 58 44 H40 Q36 44 36 38 Q36 32 40 32Z" fill="#8A5123" stroke="#4A2A0E" stroke-width="1.4"/><circle cx="43" cy="38" r="3" fill="url(#pd-gold)" stroke="#9C6A06" stroke-width="1"/>`),
  phone: art('phone', lin('pd-ph', [[0, '#3C4350'], [1, '#15181E']]) + lin('pd-scr', [[0, '#9AD0F5'], [1, '#3F7FC4']], 1, 1), shadow(32, 59, 16) +
    `<g transform="rotate(8 32 32)"><rect x="17" y="4" width="30" height="54" rx="6" fill="url(#pd-ph)" stroke="#0B0D11" stroke-width="1.6"/>` +
    `<rect x="20" y="9" width="24" height="42" rx="3" fill="url(#pd-scr)"/>` +
    `<rect x="23" y="13" width="7" height="7" rx="2" fill="#F5B820"/><rect x="33" y="13" width="7" height="7" rx="2" fill="#E01A3C"/><rect x="23" y="23" width="7" height="7" rx="2" fill="#7CC47F"/><rect x="33" y="23" width="7" height="7" rx="2" fill="#fff"/>` +
    `<path d="M21 49 L40 10 H44 V20 L28 51Z" fill="#fff" opacity=".16"/><circle cx="32" cy="54.5" r="1.6" fill="#8794A3"/></g>`),
  bag: art('bag', lin('pd-bag', [[0, '#F0B45A'], [1, '#B8741C']]) + GOLD, shadow(32, 59, 22) +
    `<path d="M20 24 Q20 6 32 6 Q44 6 44 24" stroke="#7A4A10" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M10 22 H54 L57 52 Q57 57 52 57 H12 Q7 57 7 52Z" fill="url(#pd-bag)" stroke="#7A4A10" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M8 34 H56" stroke="#7A4A10" stroke-width="1.2" opacity=".5"/><rect x="27" y="30" width="10" height="8" rx="2" fill="url(#pd-gold)" stroke="#9C6A06" stroke-width="1.1"/>` +
    `<path d="M13 26 Q12 38 11 50" stroke="#FFE0A8" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`),
  // «заблудился»: карта с вопросом
  lostmap: art('lostmap', PAPER + CORAL, shadow(32, 58, 24) +
    `<path d="M6 14 L22 8 L42 14 L58 8 V48 L42 54 L22 48 L6 54Z" fill="url(#pd-paper)" stroke="#9C8F74" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M22 8 V48 M42 14 V54" stroke="#CFC3A6" stroke-width="1.3"/>` +
    `<path d="M10 40 Q18 30 26 36 T44 30 T56 22" stroke="#8FC1EE" stroke-width="3" stroke-linecap="round" fill="none"/>` +
    `<path d="M12 22 h6 M28 20 h8 M46 40 h6" stroke="#C5CED8" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="34" cy="28" r="11" fill="url(#pd-coral)" stroke="#7E0C1F" stroke-width="1.4"/><path d="M30.5 25 q0 -4.4 3.8 -4.4 q3.8 0 3.8 3.4 q0 2.6 -3.4 3.8 v1.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="34.6" cy="34" r="1.4" fill="#fff"/>`),
  // «потерял»: пустой кармашек с пунктиром
  lost: art('lost', lin('pd-pocket', [[0, '#6FA3DB'], [1, '#2B5E97']]), shadow(32, 59, 22) +
    `<path d="M10 12 H54 V40 Q54 56 32 56 Q10 56 10 40Z" fill="url(#pd-pocket)" stroke="#173F6B" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M10 20 H54" stroke="#173F6B" stroke-width="1.4"/><path d="M14 16 H50" stroke="#C9DBF0" stroke-width="1.6" stroke-dasharray="3 3"/>` +
    `<rect x="21" y="26" width="22" height="20" rx="3" stroke="#E4F1FC" stroke-width="2" stroke-dasharray="4 4"/>` +
    `<path d="M29.5 33 q0 -3.2 2.8 -3.2 q2.8 0 2.8 2.5 q0 1.9 -2.5 2.8 v1.2" stroke="#E4F1FC" stroke-width="1.9" stroke-linecap="round"/><circle cx="32.6" cy="41.6" r="1.2" fill="#E4F1FC"/>`),
  // «нашёл»: лупа и искра
  found: art('found', GLASS + STEEL + GOLD, shadow(30, 59, 18) +
    `<path d="M38 38 L54 54" stroke="#7A4A10" stroke-width="7" stroke-linecap="round"/><path d="M38 38 L54 54" stroke="#C98A4A" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="26" cy="26" r="19" fill="url(#pd-glass)" stroke="url(#pd-steel)" stroke-width="5"/><circle cx="26" cy="26" r="19" stroke="#5F6C7B" stroke-width="1.2"/>` +
    `<path d="M17 27 l6 6 12 -13" stroke="#2F7A33" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M14 18 Q18 11 26 10" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>` +
    `<path d="M52 8 l1.8 4.4 4.4 1.8 -4.4 1.8 -1.8 4.4 -1.8 -4.4 -4.4 -1.8 4.4 -1.8Z" fill="url(#pd-gold)"/>`),

  /* ───── разговор ───── */
  nounder: art('nounder', lin('pd-b1', [[0, '#FFFFFF'], [1, '#E9E2D0']]), shadow(30, 60, 16) + bubbleShape('url(#pd-b1)', '#9C8F74') +
    `<path d="M16 20 q3 -5 6 0 t6 0 t6 0 t6 0 t6 0 M16 30 q3 -5 6 0 t6 0 t6 0" stroke="#B9AE96" stroke-width="2.2" stroke-linecap="round" fill="none"/>` +
    `<circle cx="47" cy="38" r="11" fill="#E01A3C" stroke="#7E0C1F" stroke-width="1.4"/><path d="M43.5 35 q0 -4.4 3.8 -4.4 q3.8 0 3.8 3.4 q0 2.6 -3.4 3.8 v1.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="47.6" cy="44" r="1.4" fill="#fff"/>`),
  // «медленнее»: улитка
  slow: art('slow', rad('pd-shell', [[0, '#FFD9A0'], [0.6, '#E9954A'], [1, '#A8561A']]) + rad('pd-snail', [[0, '#F4E7A8'], [1, '#C9B45A']]), shadow(32, 57, 24) +
    `<path d="M4 50 Q4 44 12 44 H44 Q52 44 54 34 L56 24 Q58 20 61 23 Q62 30 60 40 Q58 54 46 54 H10 Q4 54 4 50Z" fill="url(#pd-snail)" stroke="#8A7A2E" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M56 24 L53 14 M60 23 L62 13" stroke="#8A7A2E" stroke-width="1.6" stroke-linecap="round"/><circle cx="53" cy="13" r="2" fill="#8A7A2E"/><circle cx="62" cy="12" r="2" fill="#8A7A2E"/>` +
    `<circle cx="26" cy="32" r="18" fill="url(#pd-shell)" stroke="#7A3E10" stroke-width="1.6"/>` +
    `<path d="M26 32 m0 -2 a2 2 0 1 1 -2 2 a6 6 0 1 0 6 -6 a10.5 10.5 0 1 0 10.5 10.5" stroke="#7A3E10" stroke-width="1.8" stroke-linecap="round" fill="none"/>` +
    `<path d="M14 24 Q18 17 26 16" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`),
  // «быстро»: молния-стрелка (ловушка в финале)
  again: art('again', NAVY, shadow(32, 59, 18) +
    `<path d="M50 32 A18 18 0 1 1 42 17" stroke="url(#pd-navy)" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M36 6 L50 16 L36 26Z" fill="url(#pd-navy)" stroke="#123F78" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="M20 22 Q26 16 34 16" stroke="#C9DBF0" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M26 28 h8 v-3 l6 6 -6 6 v-3 h-8Z" fill="#F5B820" stroke="#9C6A06" stroke-width="1" stroke-linejoin="round" transform="rotate(0 32 32)"/>`),
  tellme: art('tellme', lin('pd-b2', [[0, '#DCEBFA'], [1, '#A9CBEF']]), shadow(30, 60, 16) + bubbleShape('url(#pd-b2)', '#2B5E97') +
    `<path d="M17 19 h30 M17 26 h22 M17 33 h26" stroke="#1B5FB0" stroke-width="2.6" stroke-linecap="round"/><path d="M12 13 Q13 11 16 11 H30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`),

  /* ───── назначения врача и время дня ───── */
  glass: art('glass', GLASS + lin('pd-water', [[0, '#9AD0F5'], [1, '#3F8FD0']]), shadow(32, 58, 16) +
    `<path d="M16 8 H48 L44 54 Q44 57 40 57 H24 Q20 57 20 54Z" fill="url(#pd-glass)" stroke="#6E8CA3" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>` +
    `<path d="M18.4 24 H45.6 L43 53 Q43 55 40 55 H24 Q21 55 21 53Z" fill="url(#pd-water)" opacity=".9"/>` +
    `<ellipse cx="32" cy="24" rx="13.6" ry="2.4" fill="#C9E6FA"/><path d="M22 14 L24 48" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>` +
    `<circle cx="36" cy="38" r="1.6" fill="#fff" opacity=".7"/><circle cx="31" cy="46" r="1.2" fill="#fff" opacity=".7"/>`),
  // «отдохните»: подушка и плед
  rest: art('rest', lin('pd-pil', [[0, '#FFFFFF'], [1, '#E3E9F2']]) + NAVY, shadow(32, 58, 26) +
    `<path d="M10 18 Q32 10 54 18 Q58 30 54 42 Q32 50 10 42 Q6 30 10 18Z" fill="url(#pd-pil)" stroke="#8794A3" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M16 22 Q28 17 40 18" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M4 40 Q30 32 60 44 V56 Q30 46 4 54Z" fill="url(#pd-navy)" stroke="#123F78" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M10 45 q8 -3 14 -1 M30 44 q8 0 14 3 M48 48 q4 1 8 3" stroke="#C9DBF0" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M44 6 h7 l-7 8 h7" stroke="#1B5FB0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 0 h5 l-5 6 h5" stroke="#1B5FB0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`),
  // «после еды»: пустая тарелка, вилка и ложка
  aftermeal: art('aftermeal', rad('pd-plate', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6) + STEEL, shadow(32, 57, 26) +
    `<ellipse cx="32" cy="36" rx="22" ry="19" fill="url(#pd-plate)" stroke="#A8987C" stroke-width="1.5"/><ellipse cx="32" cy="36" rx="14" ry="12" stroke="#D9CDB4" stroke-width="1.4"/>` +
    `<circle cx="27" cy="34" r="1.4" fill="#C98A4A"/><circle cx="35" cy="39" r="1.1" fill="#C98A4A"/><circle cx="33" cy="31" r="1" fill="#C98A4A"/>` +
    `<path d="M5 10 V26 M2 10 V18 Q2 22 5 22 Q8 22 8 18 V10 M5 26 V56" stroke="url(#pd-steel)" stroke-width="2.6" stroke-linecap="round"/><path d="M5 10 V56" stroke="#5F6C7B" stroke-width=".6"/>` +
    `<ellipse cx="59" cy="17" rx="3.6" ry="7.5" fill="url(#pd-steel)" stroke="#5F6C7B" stroke-width="1"/><path d="M59 24 V56" stroke="url(#pd-steel)" stroke-width="2.8" stroke-linecap="round"/>` +
    `<path d="M44 12 l5 5 9 -11" stroke="#2F7A33" stroke-width="0" />`),
  morning: art('morning', GOLD + lin('pd-sky1', [[0, '#FFE8B8'], [1, '#FFC98A']]), `<rect x="4" y="8" width="56" height="48" rx="12" fill="url(#pd-sky1)" stroke="#D99A4A" stroke-width="1.4"/>` +
    rays(32, 42, 17, 23, 15, 165, 30) + `<clipPath id="pd-mclip"><rect x="4" y="8" width="56" height="34"/></clipPath><g clip-path="url(#pd-mclip)">${sunDisc(32, 42, 13)}</g>` +
    `<path d="M8 42 H56" stroke="#B9722A" stroke-width="2.4" stroke-linecap="round"/><path d="M26 50 l6 -5 6 5" stroke="#B9722A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`),
  noon: art('noon', GOLD + lin('pd-sky2', [[0, '#BFE4FB'], [1, '#8CC8F2']]), `<rect x="4" y="8" width="56" height="48" rx="12" fill="url(#pd-sky2)" stroke="#5E9CCB" stroke-width="1.4"/>` +
    rays(32, 32, 16, 21) + sunDisc(32, 32, 12)),
  evening: art('evening', rad('pd-moon', [[0, '#FFFDF0'], [0.7, '#FBE9A8'], [1, '#D9B95A']]) + lin('pd-sky3', [[0, '#3B4A86'], [1, '#22305A']]), `<rect x="4" y="8" width="56" height="48" rx="12" fill="url(#pd-sky3)" stroke="#141D3A" stroke-width="1.4"/>` +
    `<path d="M40 16 A17 17 0 1 0 48 44 A14 14 0 1 1 40 16Z" fill="url(#pd-moon)" stroke="#A8893A" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M46 20 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1Z" fill="#FFF6D0"/><circle cx="14" cy="20" r="1.4" fill="#FFF6D0"/><circle cx="50" cy="36" r="1.2" fill="#FFF6D0"/>`),
  yes: art('yes', LEAF, shadow(32, 58, 18) + `<circle cx="32" cy="30" r="23" fill="url(#pd-leaf)" stroke="#1F5A23" stroke-width="1.6"/><path d="M20 31 l8 8 16 -18" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 22 Q20 12 30 10" stroke="#D8ECD3" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`),
  thanks: art('thanks', FUR + CREAM + CORAL, shadow(32, 60, 20) + headBase(false) + `<path d="M20 31 q4 -4 8 0 M36 31 q4 -4 8 0" stroke="#2A1F18" stroke-width="1.8" stroke-linecap="round"/>` + smile +
    `<circle cx="17" cy="42" r="3.4" fill="#E01A3C" opacity=".4"/><circle cx="47" cy="42" r="3.4" fill="#E01A3C" opacity=".4"/>` +
    `<path d="M8 52 Q32 62 56 52 L57 59 Q32 70 7 59Z" fill="url(#pd-coral)" stroke="#7E0C1F" stroke-width="1.3"/>`),

  /* ───── инструменты игр ───── */
  // грелка — ею лечим в careLevel
  heater: '', // = ouch, см. ниже
  pillW: pill('pillW', '#FFFFFF', '#F2F2EC', '#A9A693'),
  pillP: pill('pillP', '#FFC2CF', '#F06A8A', '#A82A4C'),
  pillB: pill('pillB', '#C4E0FA', '#5B9BE0', '#245C9C'),
  // «нажми сюда» в мультике: тёплое кольцо
  spot: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="pd-spot"><circle cx="32" cy="32" r="22" fill="#FFD27A" opacity=".35"/><circle cx="32" cy="32" r="22" stroke="#F5B820" stroke-width="4" stroke-dasharray="7 6"/><circle cx="32" cy="32" r="8" fill="#FFF3C8" opacity=".9"/></svg>`,
}
ART.heater = ART.ouch
