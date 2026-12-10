// Объёмные картинки модуля «Завтра» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тёплая тень под предметом, контур в цвет предмета. Эмодзи нет.
// id градиентов — с префиксом pt-: одинаковые картинки на экране ссылаются на одинаковые определения.
// Дела рисуются предметом-символом (письмо, будильник, сумка с хлебом), время — меткой слева сверху:
// «часы назад» (вчера) и «лист календаря» (завтра), чтобы «пью — выпил — выпью» читались с первого взгляда.

type Stops = [number, string][]
const lin = (id: string, stops: Stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="pt-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: Stops, cx = 0.36, cy = 0.3, r = 0.85) =>
  `<radialGradient id="pt-${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const u = (id: string) => `url(#pt-${id})`
const shadow = (cx = 32, cy = 58, rx = 22, ry = 3.5) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3A2412" opacity=".22"/>`
const gloss = (d: string, w = 2.4, o = 0.85) => `<path d="${d}" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`

interface Pic { defs: string; body: string }
const pic = (defs: string, body: string): Pic => ({ defs, body })

// ───────── общие заливки ─────────
const PAPER = lin('paper', [[0, '#FFFEF8'], [0.7, '#F6EEDB'], [1, '#D9CBAA']], 1, 1)
const RUBY = lin('ruby', [[0, '#FF6B81'], [0.55, '#E01A3C'], [1, '#9E0F28']])
const NAVY = lin('navy', [[0, '#5E9BE6'], [0.55, '#1B5FB0'], [1, '#0F3C74']])
const LEAF = lin('leaf', [[0, '#7CCB7F'], [0.55, '#3E8E41'], [1, '#22602A']])
const GOLD = rad('gold', [[0, '#FFF3B0'], [0.55, '#F5B820'], [1, '#B97A08']])
const WOOD = lin('wood', [[0, '#D9A066'], [0.6, '#A8692E'], [1, '#6B3D14']])
const CLAY = lin('clay', [[0, '#FFE9C7'], [0.6, '#F3C98B'], [1, '#C98E4A']], 1, 1)
const GLASS = lin('glass', [[0, '#E9F6FF'], [0.6, '#A9D4F2'], [1, '#5E9BCB']], 1, 1)
const STEEL = lin('steel', [[0, '#FFFFFF'], [0.5, '#DCE3EA'], [1, '#8E9AA8']], 1, 1)
const NIGHT = lin('night', [[0, '#3B4E8C'], [1, '#141C3F']])

// ───────── лист календаря: шапка цветом, на листе — содержимое ─────────
const leaf = (head: string, inner: string, extraDefs = ''): Pic => pic(PAPER + RUBY + NAVY + LEAF + extraDefs,
  shadow(33, 58, 21) +
  `<rect x="11" y="13" width="44" height="42" rx="6" fill="#B9A988" transform="translate(2 2)"/>` +
  `<rect x="10" y="12" width="44" height="42" rx="6" fill="${u('paper')}" stroke="#8A7652" stroke-width="1.3"/>` +
  `<path d="M10 24 V18 a6 6 0 0 1 6 -6 H48 a6 6 0 0 1 6 6 V24 Z" fill="${head}" stroke="#5A2A12" stroke-width="1.2" stroke-linejoin="round"/>` +
  gloss('M15 16.5 H34', 2, 0.55) +
  `<rect x="19" y="6" width="5" height="11" rx="2.5" fill="${u('paper')}" stroke="#6E5C3A" stroke-width="1.2"/><rect x="40" y="6" width="5" height="11" rx="2.5" fill="${u('paper')}" stroke="#6E5C3A" stroke-width="1.2"/>` +
  inner)
const arrow = (dir: 1 | -1, color: string, y = 39) => {
  const x1 = dir > 0 ? 21 : 43, x2 = dir > 0 ? 43 : 21, t = dir * 8
  return `<path d="M${x1} ${y} H${x2} M${x2 - t} ${y - 8} L${x2} ${y} L${x2 - t} ${y + 8}" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
}
const sunDisc = (cx: number, cy: number, r: number) =>
  Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${(cx + Math.cos(a) * (r + 3)).toFixed(1)} ${(cy + Math.sin(a) * (r + 3)).toFixed(1)} L${(cx + Math.cos(a) * (r + 7)).toFixed(1)} ${(cy + Math.sin(a) * (r + 7)).toFixed(1)}" stroke="#E89A10" stroke-width="2.6" stroke-linecap="round"/>` }).join('') +
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${u('gold')}" stroke="#B97A08" stroke-width="1.2"/>` + gloss(`M${cx - r * 0.5} ${cy - r * 0.35} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5} -${r * 0.35}`, 1.8)
const moon = (cx: number, cy: number, r: number) =>
  `<path d="M${cx + r * 0.3} ${cy - r} a${r} ${r} 0 1 0 ${r * 0.7} ${r * 1.55} a${r * 0.82} ${r * 0.82} 0 0 1 -${r * 0.7} -${r * 1.55} Z" fill="${u('gold')}" stroke="#B97A08" stroke-width="1.2" stroke-linejoin="round"/>`
// полоска недели: семь окошек, одно горит
const weekStrip = (n: number) => leaf(u('navy'),
  Array.from({ length: 7 }, (_, i) => {
    const x = 14 + (i % 4) * 9.6 + (i > 3 ? 4.8 : 0), y = i > 3 ? 42 : 30, on = i === n
    return `<rect x="${x.toFixed(1)}" y="${y}" width="7.6" height="8.6" rx="2" fill="${on ? u('gold') : '#EFE5CC'}" stroke="${on ? '#B97A08' : '#C7B893'}" stroke-width="${on ? 1.4 : 0.9}"/>`
  }).join(''), GOLD)

// ───────── предметы ─────────
const house = (): Pic => pic(CLAY + RUBY + WOOD + GLASS,
  shadow(33, 58, 25) +
  `<path d="M12 30 H52 V55 H12 Z" fill="${u('clay')}" stroke="#8A5A22" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<path d="M52 30 V55 l5 -3 V28 Z" fill="#B97F42" stroke="#8A5A22" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M6 31 L32 9 L58 28 L53 31 L32 16 L11 33 Z" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.3" stroke-linejoin="round"/>` +
  gloss('M12 27 L31 12', 2.2, 0.6) +
  `<rect x="27" y="38" width="11" height="17" rx="2" fill="${u('wood')}" stroke="#5A3210" stroke-width="1.1"/><circle cx="35.4" cy="47" r="1.2" fill="#F5D27A"/>` +
  `<rect x="15.5" y="36" width="8.5" height="8.5" rx="1.6" fill="${u('glass')}" stroke="#3F6F96" stroke-width="1"/><rect x="41" y="36" width="8.5" height="8.5" rx="1.6" fill="${u('glass')}" stroke="#3F6F96" stroke-width="1"/>` +
  gloss('M17 38 l3 -1', 1.3) + gloss('M42.5 38 l3 -1', 1.3) +
  `<rect x="41" y="13" width="6" height="10" fill="#C98E4A" stroke="#8A5A22" stroke-width="1"/>`)

const sea = (): Pic => pic(GOLD + lin('sea', [[0, '#7FD3F2'], [0.5, '#2D8FD0'], [1, '#12518F']]) + lin('sand', [[0, '#FFE9B8'], [1, '#D9A85C']]) + RUBY,
  shadow(32, 58, 26) +
  `<rect x="6" y="12" width="52" height="43" rx="10" fill="#DFF3FF" stroke="#6CA6CF" stroke-width="1.2"/>` +
  sunDisc(45, 22, 6) +
  `<path d="M6 33 C14 28 20 37 28 32 C36 27 42 37 50 32 C54 30 56 31 58 32 V45 H6 Z" fill="${u('sea')}" stroke="#0E3F73" stroke-width="1.1"/>` +
  gloss('M11 36 C15 33 19 38 24 36', 1.8, 0.7) + gloss('M33 36 C37 33 41 38 46 36', 1.8, 0.6) +
  `<path d="M6 44 C20 40 44 48 58 43 V47 a8 8 0 0 1 -8 8 H14 a8 8 0 0 1 -8 -8 Z" fill="${u('sand')}" stroke="#A8782C" stroke-width="1.1"/>` +
  `<path d="M20 52 L24 30" stroke="#6B3D14" stroke-width="1.8" stroke-linecap="round"/><path d="M11 33 C13 24 33 22 37 31 C31 28 27 30 24 31 C20 29 15 30 11 33 Z" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.1" stroke-linejoin="round"/>`)

const bazaar = (): Pic => pic(WOOD + RUBY + PAPER + rad('tom', [[0, '#FF9C8A'], [0.6, '#E23A2A'], [1, '#8E1608']]) + rad('grn', [[0, '#C8F08A'], [0.6, '#6DB33F'], [1, '#2F6B1C']]) + GOLD,
  shadow(32, 58, 26) +
  `<path d="M12 26 V55 M52 26 V55" stroke="#6B3D14" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M6 27 L11 11 H53 L58 27 C55 31 50 31 47.6 27 C45 31 40 31 37.2 27 C34.6 31 29.4 31 26.8 27 C24 31 19 31 16.4 27 C14 31 9 31 6 27 Z" fill="${u('paper')}" stroke="#7A0C1E" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M16.4 27 L19 11 H27.5 L26.8 27 C24 31 19 31 16.4 27 Z M37.2 27 L36.5 11 H45 L47.6 27 C45 31 40 31 37.2 27 Z" fill="${u('ruby')}"/>` +
  gloss('M13 15 H24', 1.8, 0.6) +
  `<path d="M8 41 H56 L53 55 H11 Z" fill="${u('wood')}" stroke="#4F2B0C" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<circle cx="19" cy="39" r="5.2" fill="${u('tom')}" stroke="#7A1408" stroke-width="1"/><circle cx="29" cy="38.4" r="5.6" fill="${u('grn')}" stroke="#2F6B1C" stroke-width="1"/><circle cx="39.6" cy="39" r="5.2" fill="${u('gold')}" stroke="#B97A08" stroke-width="1"/><circle cx="48" cy="39.6" r="4.4" fill="${u('tom')}" stroke="#7A1408" stroke-width="1"/>` +
  gloss('M16.6 37 l2 -1.4', 1.4) + gloss('M26.6 36 l2.2 -1.4', 1.4) + gloss('M37.4 37 l2 -1.4', 1.4))

const cafe = (): Pic => pic(CLAY + NAVY + PAPER + GLASS + WOOD,
  shadow(32, 58, 26) +
  `<rect x="9" y="26" width="46" height="29" rx="3" fill="${u('clay')}" stroke="#8A5A22" stroke-width="1.2"/>` +
  `<path d="M6 27 L11 12 H53 L58 27 C55 31 50 31 47.6 27 C45 31 40 31 37.2 27 C34.6 31 29.4 31 26.8 27 C24 31 19 31 16.4 27 C14 31 9 31 6 27 Z" fill="${u('navy')}" stroke="#0F3C74" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M16.4 27 L19 12 H27.5 L26.8 27 C24 31 19 31 16.4 27 Z M37.2 27 L36.5 12 H45 L47.6 27 C45 31 40 31 37.2 27 Z" fill="${u('paper')}"/>` +
  `<rect x="13" y="34" width="18" height="14" rx="2" fill="${u('glass')}" stroke="#3F6F96" stroke-width="1.1"/>` + gloss('M15.5 37 l5 -1.6', 1.5) +
  `<rect x="37" y="34" width="12" height="21" rx="2" fill="${u('wood')}" stroke="#5A3210" stroke-width="1.1"/><circle cx="46" cy="45" r="1.2" fill="#F5D27A"/>` +
  `<path d="M17 40 h8 v3.4 a4 4 0 0 1 -8 0 Z" fill="#FFFFFF" stroke="#7B6A4E" stroke-width="1"/><path d="M25 41 h1.6 a1.7 1.7 0 0 1 0 3.4 H25" stroke="#7B6A4E" stroke-width="1" fill="none"/>`)

const cinema = (): Pic => pic(NIGHT + RUBY + GOLD + PAPER,
  shadow(32, 58, 25) +
  `<rect x="8" y="14" width="48" height="41" rx="6" fill="${u('night')}" stroke="#0B1130" stroke-width="1.3"/>` +
  `<rect x="14" y="20" width="36" height="20" rx="3" fill="${u('paper')}" stroke="#8A7652" stroke-width="1.1"/>` +
  `<path d="M28 25 V35 L37.5 30 Z" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.1" stroke-linejoin="round"/>` + gloss('M16.5 23 H28', 1.6, 0.7) +
  [14, 23, 32, 41].map(x => `<path d="M${x} 55 V48 a4.5 4.5 0 0 1 9 0 V55 Z" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1"/>`).join('') +
  [12, 22, 32, 42, 52].map(x => `<circle cx="${x}" cy="11" r="2.2" fill="${u('gold')}" stroke="#B97A08" stroke-width=".8"/>`).join(''))

const letter = (): Pic => pic(PAPER + RUBY + lin('env', [[0, '#FFF7DF'], [1, '#E3CFA0']]),
  shadow(32, 57, 26) +
  `<rect x="6" y="19" width="52" height="35" rx="5" fill="${u('env')}" stroke="#8A7652" stroke-width="1.3"/>` +
  `<path d="M7 51 L25 35 M57 51 L39 35" stroke="#B9A47A" stroke-width="1.3" stroke-linecap="round"/>` +
  `<path d="M6.6 22 L29 40 a5 5 0 0 0 6 0 L57.4 22 a5 5 0 0 0 -4.4 -3 H11 a5 5 0 0 0 -4.4 3 Z" fill="${u('paper')}" stroke="#8A7652" stroke-width="1.3" stroke-linejoin="round"/>` +
  gloss('M12 22.5 H30', 1.8, 0.8) +
  `<circle cx="32" cy="41" r="6.4" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.2"/>` + gloss('M28.6 38.6 a4.2 4.2 0 0 1 3.4 -1.6', 1.5, 0.8) +
  `<path d="M29.4 41.4 l2 2 l3.6 -4" stroke="#FFE3E8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)

const tasks = (): Pic => pic(PAPER + WOOD + LEAF + STEEL,
  shadow(33, 58, 21) +
  `<rect x="12" y="11" width="40" height="45" rx="6" fill="${u('wood')}" stroke="#4F2B0C" stroke-width="1.3"/>` +
  `<rect x="16" y="16" width="32" height="36" rx="3" fill="${u('paper')}" stroke="#8A7652" stroke-width="1"/>` +
  `<rect x="24" y="7" width="16" height="9" rx="3.5" fill="${u('steel')}" stroke="#5C6876" stroke-width="1.2"/>` +
  [24, 34, 44].map((y, i) => `<rect x="19.5" y="${y - 3.5}" width="7" height="7" rx="2" fill="${i < 2 ? u('leaf') : '#FFFFFF'}" stroke="${i < 2 ? '#22602A' : '#A8987C'}" stroke-width="1"/>${i < 2 ? `<path d="M21 ${y} l1.8 1.8 l3 -3.4" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : ''}<path d="M30 ${y} H44" stroke="#B9A988" stroke-width="2.4" stroke-linecap="round"/>`).join(''))

const cup = (): Pic => pic(lin('cup', [[0, '#FFFFFF'], [0.6, '#F1EADC'], [1, '#C9BCA2']], 1, 0) + rad('crema', [[0, '#E2A86A'], [0.55, '#A2622C'], [1, '#5A2E12']], 0.45, 0.4, 0.7) + rad('plate', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6),
  shadow(32, 58, 24) +
  `<ellipse cx="32" cy="52" rx="26" ry="6.5" fill="${u('plate')}" stroke="#A8987C" stroke-width="1"/>` +
  `<path d="M47 30 C56 29 57 41 46 42" stroke="#B8AA90" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M47 30 C56 29 57 41 46 42" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>` +
  `<path d="M14 26 H50 C50 42 44 51 32 51 C20 51 14 42 14 26 Z" fill="${u('cup')}" stroke="#9D8F76" stroke-width="1.1"/>` +
  `<ellipse cx="32" cy="26" rx="18" ry="4.6" fill="#F7F2E8" stroke="#9D8F76" stroke-width="1.1"/><ellipse cx="32" cy="26.4" rx="15.5" ry="3.5" fill="${u('crema')}"/>` +
  gloss('M18 31 C18 40 21 46 26 49', 2.4, 0.9) +
  `<path d="M26 18 C23 14 29 11 26 6 M34 18 C31 13 37 10 34 4" stroke="#B9AD95" stroke-width="1.8" stroke-linecap="round" opacity=".6" fill="none"/>`)

const meal = (): Pic => pic(lin('crust', [[0, '#E9A55A'], [0.55, '#C47A30'], [1, '#7A4517']]) + rad('cheese', [[0, '#FFF1B8'], [0.6, '#F6C84A'], [1, '#C98A1C']], 0.45, 0.35, 0.8) + rad('yolk', [[0, '#FFD27A'], [0.55, '#F58A12'], [1, '#C25A05']], 0.35, 0.3, 0.8) + rad('plate', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6) + STEEL,
  shadow(32, 57, 27) +
  `<ellipse cx="32" cy="45" rx="29" ry="10" fill="${u('plate')}" stroke="#A8987C" stroke-width="1"/>` +
  `<path d="M8 38 C13 25 23 23 32 23 C41 23 51 25 56 38 C49 46 41 48 32 48 C23 48 15 46 8 38 Z" fill="${u('crust')}" stroke="#6A3A12" stroke-width="1.2"/>` +
  `<path d="M16 37 C20 30 26 28.5 32 28.5 C38 28.5 44 30 48 37 C44 42 38 43.5 32 43.5 C26 43.5 20 42 16 37 Z" fill="${u('cheese')}" stroke="#B97A08" stroke-width=".9"/>` +
  `<circle cx="32" cy="36" r="5" fill="${u('yolk')}" stroke="#B85A05" stroke-width=".8"/>` + gloss('M29.6 34.4 a3 3 0 0 1 2.4 -1.2', 1.4) + gloss('M13 33 C17 27 23 25.6 28 25.2', 2, 0.6) +
  `<path d="M52 10 V30 M49 10 V17 a3 3 0 0 0 6 0 V10" stroke="${u('steel')}" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M52 10 V30 M49 10 V17 a3 3 0 0 0 6 0 V10" stroke="#5C6876" stroke-width=".6" stroke-linecap="round" fill="none" opacity=".5"/>`)

const bag = (): Pic => pic(lin('bag', [[0, '#F7D9A0'], [0.6, '#E0AE62'], [1, '#A8742A']], 1, 1) + lin('loaf', [[0, '#EFB66B'], [0.5, '#CF8636'], [1, '#86491A']]) + LEAF,
  shadow(32, 58, 23) +
  `<path d="M36 26 C34 12 42 6 47 9 C51 12 47 20 44 27 Z" fill="${u('loaf')}" stroke="#6A3A12" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M39.6 14 l4 2 M38.6 19 l4 2" stroke="#FFE2AE" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>` +
  `<path d="M22 27 C18 16 24 12 29 16 C32 12 38 15 34 27 Z" fill="${u('leaf')}" stroke="#22602A" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M13 26 H51 L54 52 a4 4 0 0 1 -4 4.4 H14 a4 4 0 0 1 -4 -4.4 Z" fill="${u('bag')}" stroke="#7A5216" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<path d="M13 26 H51 L51.6 31 H12.4 Z" fill="#C99548" opacity=".7"/>` +
  `<path d="M22 31 C22 20 42 20 42 31" stroke="#7A5216" stroke-width="2.6" stroke-linecap="round" fill="none"/>` + gloss('M16 34 C15.4 41 15.4 46 16 51', 2.4, 0.6))

const book = (): Pic => pic(NAVY + PAPER + RUBY,
  shadow(32, 57, 26) +
  `<path d="M6 19 C15 14 25 15 32 20 C39 15 49 14 58 19 V50 C49 45 39 46 32 51 C25 46 15 45 6 50 Z" fill="${u('navy')}" stroke="#0F3C74" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<path d="M9 18 C17 14 26 15 32 20 V48 C26 44 17 43 9 46 Z" fill="${u('paper')}" stroke="#8A7652" stroke-width="1"/><path d="M55 18 C47 14 38 15 32 20 V48 C38 44 47 43 55 46 Z" fill="${u('paper')}" stroke="#8A7652" stroke-width="1"/>` +
  [25, 31, 37].map(y => `<path d="M13 ${y} C18 ${y - 2.4} 24 ${y - 1.6} 28 ${y + 1} M36 ${y + 1} C40 ${y - 1.6} 46 ${y - 2.4} 51 ${y}" stroke="#B9A988" stroke-width="1.6" stroke-linecap="round" fill="none"/>`).join('') +
  `<path d="M44 15 V30 l3 -2.6 l3 2.6 V16" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1" stroke-linejoin="round"/>`)

const pot = (): Pic => pic(lin('pot', [[0, '#FF8A70'], [0.5, '#E2452E'], [1, '#8E1C0E']], 1, 1) + STEEL + rad('soup', [[0, '#FFE8A0'], [1, '#E8A030']], 0.5, 0.5, 0.7),
  shadow(32, 58, 25) +
  `<path d="M24 14 C21 10 27 8 24 3 M33 14 C30 10 36 8 33 3 M42 14 C39 10 45 8 42 3" stroke="#B9AD95" stroke-width="1.8" stroke-linecap="round" opacity=".65" fill="none"/>` +
  `<path d="M4 31 h8 M52 31 h8" stroke="#5C6876" stroke-width="4.4" stroke-linecap="round"/>` +
  `<path d="M11 25 H53 V45 a10 10 0 0 1 -10 10 H21 a10 10 0 0 1 -10 -10 Z" fill="${u('pot')}" stroke="#6E140A" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<ellipse cx="32" cy="25" rx="21" ry="5" fill="${u('steel')}" stroke="#5C6876" stroke-width="1.2"/><ellipse cx="32" cy="25.4" rx="17.4" ry="3.4" fill="${u('soup')}"/>` +
  `<circle cx="26" cy="25" r="1.6" fill="#3E8E41"/><circle cx="37" cy="26" r="1.8" fill="#E2452E"/><circle cx="32" cy="24.4" r="1.2" fill="#3E8E41"/>` + gloss('M16 32 C16 42 18 47 23 51', 2.6, 0.55))

const phone = (): Pic => pic(lin('ph', [[0, '#4A4F5E'], [1, '#15171F']], 1, 1) + lin('scr', [[0, '#BFF0C8'], [1, '#49B865']], 1, 1) + LEAF,
  shadow(32, 58, 17) +
  `<rect x="18" y="6" width="28" height="50" rx="6.5" fill="${u('ph')}" stroke="#0B0C12" stroke-width="1.3"/>` +
  `<rect x="21" y="11" width="22" height="38" rx="3" fill="${u('scr')}" stroke="#1F7A38" stroke-width=".9"/>` + gloss('M23.6 14 L30 12.6', 1.6, 0.8) +
  `<circle cx="32" cy="27" r="8" fill="#FFFFFF" opacity=".92"/><path d="M28 23.6 c-.8 3.4 3 8 6.6 8.6 l1.6 -2 l-2.4 -1.8 l-1.2 1 c-1.2 -.6 -2.4 -2 -2.8 -3.2 l1.1 -1 l-1.4 -2.6 Z" fill="${u('leaf')}" stroke="#22602A" stroke-width=".7" stroke-linejoin="round"/>` +
  `<path d="M50 14 a12 12 0 0 1 4 9 M51 7 a20 20 0 0 1 8 15" stroke="#3E8E41" stroke-width="2.4" stroke-linecap="round" fill="none"/>` +
  `<circle cx="32" cy="52.6" r="1.6" fill="#8E93A3"/>`)

const alarm = (): Pic => pic(RUBY + PAPER + GOLD + STEEL,
  shadow(32, 58, 21) +
  `<path d="M17 52 l-4 5 M47 52 l4 5" stroke="#7A0C1E" stroke-width="3.4" stroke-linecap="round"/>` +
  `<path d="M9 18 a9 9 0 0 1 14 -8 Z" fill="${u('gold')}" stroke="#B97A08" stroke-width="1.2" stroke-linejoin="round"/><path d="M55 18 a9 9 0 0 0 -14 -8 Z" fill="${u('gold')}" stroke="#B97A08" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M32 6 V11" stroke="#5C6876" stroke-width="3" stroke-linecap="round"/>` +
  `<circle cx="32" cy="34" r="23" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.3"/><circle cx="32" cy="34" r="17.6" fill="${u('paper')}" stroke="#8A7652" stroke-width="1"/>` +
  gloss('M14 26 a19.6 19.6 0 0 1 11 -11', 2.4, 0.7) +
  [0, 3, 6, 9].map(h => { const a = (h * Math.PI) / 6; return `<circle cx="${(32 + Math.sin(a) * 14).toFixed(1)}" cy="${(34 - Math.cos(a) * 14).toFixed(1)}" r="1.3" fill="#8A7652"/>` }).join('') +
  `<path d="M32 34 V23 M32 34 L40 38" stroke="#15100A" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="34" r="2" fill="#E01A3C"/>`)

const chair = (): Pic => pic(LEAF + WOOD + lin('cush', [[0, '#FFF3C4'], [1, '#F1C44E']]),
  shadow(32, 58, 25) +
  `<path d="M16 51 V56 M48 51 V56" stroke="${u('wood')}" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M15 34 V20 a11 11 0 0 1 11 -11 H38 a11 11 0 0 1 11 11 V34 Z" fill="${u('leaf')}" stroke="#22602A" stroke-width="1.3" stroke-linejoin="round"/>` +
  gloss('M20 26 V20 a6 6 0 0 1 6 -6', 2.4, 0.5) +
  `<path d="M7 36 a6 6 0 0 1 12 0 V42 H45 V36 a6 6 0 0 1 12 0 V49 a4 4 0 0 1 -4 4 H11 a4 4 0 0 1 -4 -4 Z" fill="${u('leaf')}" stroke="#22602A" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<rect x="19" y="34" width="26" height="9" rx="4.5" fill="${u('cush')}" stroke="#B97A08" stroke-width="1"/>` + gloss('M10 37 a3 3 0 0 1 3 -3', 1.8, 0.6))

const bed = (): Pic => pic(NIGHT + WOOD + PAPER + GOLD + NAVY,
  shadow(32, 58, 27) +
  `<rect x="6" y="8" width="52" height="30" rx="8" fill="${u('night')}" stroke="#0B1130" stroke-width="1.2"/>` + moon(44, 20, 7.4) +
  `<circle cx="17" cy="17" r="1.3" fill="#FFF3B0"/><circle cx="26" cy="26" r="1" fill="#FFF3B0"/><circle cx="29" cy="14" r=".9" fill="#FFF3B0"/>` +
  `<path d="M5 34 V56 M59 42 V56" stroke="${u('wood')}" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M5 42 H59 V52 H5 Z" fill="${u('navy')}" stroke="#0F3C74" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M24 42 C30 35 52 36 59 42 Z" fill="#3E78C4" stroke="#0F3C74" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<rect x="8" y="35" width="15" height="8" rx="4" fill="${u('paper')}" stroke="#8A7652" stroke-width="1"/>` + gloss('M28 40.4 C34 37.6 44 37.6 50 39.4', 1.8, 0.5))

// шаги: «иду — пошёл — пойду»; dir — куда носки
const steps = (): Pic => pic(lin('boot', [[0, '#7FB2F0'], [0.6, '#1B5FB0'], [1, '#0F3C74']], 1, 1) + PAPER,
  shadow(32, 58, 24) +
  [[14, 30, -14], [36, 12, 8]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M2 10 C2 2 14 0 16 8 L18 20 C19 27 4 28 3 21 Z" fill="url(#pt-boot)" stroke="#0F3C74" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M3.4 21.6 C5 26 17 25.4 18 20.4" stroke="#F6EEDB" stroke-width="2.6" stroke-linecap="round" fill="none"/>` +
    `<path d="M6 8 C6.4 5 10 4 12 5.6" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".8"/></g>`).join('') +
  `<path d="M45 44 l8 4 l-8 4" stroke="#E01A3C" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M30 48 H52" stroke="#E01A3C" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 6.5"/>`)

// открытая дверь с ковриком: «прихожу — пришёл — приду»
const door = (): Pic => pic(WOOD + CLAY + GOLD + RUBY,
  shadow(32, 58, 25) +
  `<path d="M12 8 H52 V55 H12 Z" fill="${u('clay')}" stroke="#8A5A22" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<rect x="19" y="14" width="26" height="41" rx="2" fill="#FFF6D6" stroke="#8A5A22" stroke-width="1.1"/>` +
  `<path d="M19 14 L36 18.6 V58 L19 55 Z" fill="${u('wood')}" stroke="#4F2B0C" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<circle cx="32" cy="38" r="1.8" fill="${u('gold')}" stroke="#B97A08" stroke-width=".7"/>` + gloss('M22 19 V46', 1.8, 0.35) +
  `<path d="M34 56 H56 l3 5 H38 Z" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M59 34 H43 M49 28 l-6 6 l6 6" stroke="#3E8E41" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)

// домой со стрелкой-петлёй: «вернусь»
const back = (): Pic => { const h = house(); return pic(h.defs + LEAF, h.body +
  `<path d="M58 18 a13 13 0 1 0 -4 15" stroke="#FFFFFF" stroke-width="7.4" stroke-linecap="round" fill="none"/><path d="M58 18 a13 13 0 1 0 -4 15" stroke="#3E8E41" stroke-width="4" stroke-linecap="round" fill="none"/>` +
  `<path d="M60.4 9 L58.4 19.4 L48.4 16.4 Z" fill="#3E8E41" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>`) }

const hourglass = (full = true): Pic => pic(WOOD + GLASS + rad('sandg', [[0, '#FFE9A0'], [1, '#E0A030']], 0.5, 0.4, 0.7),
  shadow(32, 58, 19) +
  `<rect x="14" y="6" width="36" height="7" rx="3.5" fill="${u('wood')}" stroke="#4F2B0C" stroke-width="1.2"/><rect x="14" y="50" width="36" height="7" rx="3.5" fill="${u('wood')}" stroke="#4F2B0C" stroke-width="1.2"/>` +
  `<path d="M19 13 H45 C45 24 35 28 35 31.5 C35 35 45 39 45 50 H19 C19 39 29 35 29 31.5 C29 28 19 24 19 13 Z" fill="${u('glass')}" stroke="#3F6F96" stroke-width="1.2" stroke-linejoin="round" opacity=".92"/>` +
  (full ? `<path d="M22.6 19 H41.4 C39 24 34.4 26.6 32 29 C29.6 26.6 25 24 22.6 19 Z" fill="${u('sandg')}"/><path d="M32 30 V44" stroke="#E0A030" stroke-width="1.6" stroke-dasharray="1.6 2.4" stroke-linecap="round"/><path d="M24 50 C26 44.6 38 44.6 40 50 Z" fill="${u('sandg')}"/>`
    : `<path d="M20.4 50 C21.6 41 29 38.6 32 35.4 C35 38.6 42.4 41 43.6 50 Z" fill="${u('sandg')}"/>`) +
  gloss('M22.6 16 C23 21 26 24 28.6 26', 1.8, 0.8))

const clockQ = (): Pic => pic(PAPER + NAVY,
  shadow(32, 58, 21) +
  `<circle cx="32" cy="32" r="24" fill="${u('navy')}" stroke="#0F3C74" stroke-width="1.3"/><circle cx="32" cy="32" r="18.6" fill="${u('paper')}" stroke="#8A7652" stroke-width="1"/>` +
  gloss('M13 24 a20.6 20.6 0 0 1 11 -11', 2.4, 0.7) +
  `<path d="M26.4 26.4 a5.8 5.8 0 1 1 8.4 5.2 c-2 1 -2.8 2 -2.8 4.4" stroke="#E01A3C" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="32" cy="42.6" r="2.4" fill="#E01A3C"/>`)

const nowPic = (): Pic => pic(PAPER + RUBY + GOLD,
  shadow(32, 58, 21) +
  `<circle cx="32" cy="32" r="24" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.3"/><circle cx="32" cy="32" r="18.6" fill="${u('paper')}" stroke="#8A7652" stroke-width="1"/>` +
  gloss('M13 24 a20.6 20.6 0 0 1 11 -11', 2.4, 0.7) +
  [0, 3, 6, 9].map(h => { const a = (h * Math.PI) / 6; return `<circle cx="${(32 + Math.sin(a) * 15).toFixed(1)}" cy="${(32 - Math.cos(a) * 15).toFixed(1)}" r="1.4" fill="#8A7652"/>` }).join('') +
  `<path d="M32 32 V19 M32 32 L41 32" stroke="#15100A" stroke-width="2.8" stroke-linecap="round"/><circle cx="32" cy="32" r="3.4" fill="${u('gold')}" stroke="#B97A08" stroke-width="1"/>`)

const meet = (): Pic => { const one = (x: number, flip: boolean) => `<g transform="translate(${x} 0)${flip ? ' scale(-1 1)' : ''}">` +
  `<path d="M-13 30 H9 C9 43 5 50 -2 50 C-9 50 -13 43 -13 30 Z" fill="url(#pt-cup)" stroke="#9D8F76" stroke-width="1.1"/>` +
  `<path d="M-13 30 C-20 30 -20 41 -11.6 41" stroke="#B8AA90" stroke-width="3" stroke-linecap="round" fill="none"/>` +
  `<ellipse cx="-2" cy="30" rx="11" ry="3" fill="url(#pt-crema)" stroke="#9D8F76" stroke-width="1"/><path d="M-9 35 C-9 41 -7 45 -4 47" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none" opacity=".9"/></g>`
  return pic(lin('cup', [[0, '#FFFFFF'], [0.6, '#F1EADC'], [1, '#C9BCA2']], 1, 0) + rad('crema', [[0, '#E2A86A'], [0.55, '#A2622C'], [1, '#5A2E12']], 0.45, 0.4, 0.7) + GOLD,
    shadow(32, 56, 27) + `<g transform="rotate(-9 20 40)">${one(21, false)}</g><g transform="rotate(9 44 40)">${one(43, true)}</g>` +
    `<path d="M32 8 V16 M22 10 l3.4 6.4 M42 10 l-3.4 6.4" stroke="#F5B820" stroke-width="3" stroke-linecap="round"/>`) }

const pin = (): Pic => pic(RUBY + PAPER + lin('map', [[0, '#DDF0D2'], [1, '#A8D49A']], 1, 1),
  shadow(32, 58, 25) +
  `<path d="M6 30 L22 25 L42 31 L58 26 V52 L42 57 L22 51 L6 56 Z" fill="${u('map')}" stroke="#4E7F44" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M22 25 V51 M42 31 V57" stroke="#7FB070" stroke-width="1.2"/><path d="M10 46 C18 40 26 48 34 43 C42 38 48 46 54 41" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".9"/>` +
  `<path d="M32 46 C22 33 18 27 18 20 a14 14 0 0 1 28 0 C46 27 42 33 32 46 Z" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<circle cx="32" cy="20" r="5.6" fill="${u('paper')}" stroke="#7A0C1E" stroke-width="1"/>` + gloss('M22.6 17 a10 10 0 0 1 6 -6.6', 2.2, 0.7))

const okPic = (): Pic => pic(LEAF,
  shadow(32, 58, 20) +
  `<circle cx="32" cy="31" r="24" fill="${u('leaf')}" stroke="#22602A" stroke-width="1.3"/>` + gloss('M13 23 a20.6 20.6 0 0 1 11 -11', 2.6, 0.6) +
  `<path d="M20 32 l8.4 8.4 L45 23" stroke="#1E5A26" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".35" transform="translate(1 1.6)"/>` +
  `<path d="M20 32 l8.4 8.4 L45 23" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)

// гора дел: стопка бумаг выше головы — «не смогу»
const busy = (): Pic => pic(PAPER + RUBY + NAVY + LEAF,
  shadow(32, 58, 24) +
  [[10, 47, 0, 'paper'], [13, 40, -3, 'navy'], [9, 33, 2, 'paper'], [14, 26, -2, 'leaf'], [10, 19, 3, 'paper'], [13, 12, -4, 'ruby']].map(([x, y, r, f]) =>
    `<rect x="${x}" y="${y}" width="40" height="8" rx="2.4" fill="url(#pt-${f})" stroke="#6E5C3A" stroke-width="1" transform="rotate(${r} 32 ${Number(y) + 4})"/>`).join('') +
  gloss('M14 14.6 H30', 1.6, 0.6) +
  `<circle cx="50" cy="14" r="9" fill="#FFFFFF" stroke="#E01A3C" stroke-width="2.6"/><path d="M50 9 V15 M50 18.6 v.4" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`)

// закрытая дверь: «не приду»
const shut = (): Pic => pic(WOOD + CLAY + GOLD,
  shadow(32, 58, 23) +
  `<path d="M12 8 H52 V56 H12 Z" fill="${u('clay')}" stroke="#8A5A22" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<rect x="19" y="14" width="26" height="42" rx="2" fill="${u('wood')}" stroke="#4F2B0C" stroke-width="1.3"/>` +
  `<rect x="23" y="19" width="18" height="13" rx="1.6" fill="none" stroke="#5A3210" stroke-width="1.1" opacity=".7"/><rect x="23" y="37" width="18" height="14" rx="1.6" fill="none" stroke="#5A3210" stroke-width="1.1" opacity=".7"/>` +
  `<circle cx="41" cy="35" r="1.9" fill="${u('gold')}" stroke="#B97A08" stroke-width=".7"/>` + gloss('M21.6 17 V44', 1.6, 0.35) +
  `<path d="M22 22 L42 48 M42 22 L22 48" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/><path d="M22 22 L42 48 M42 22 L22 48" stroke="#E01A3C" stroke-width="4.6" stroke-linecap="round"/>`)

// записка «к сожалению»: листок с поникшим цветком
const sorry = (): Pic => pic(PAPER + RUBY + LEAF + GOLD,
  shadow(32, 58, 22) +
  `<rect x="10" y="9" width="44" height="47" rx="5" fill="${u('paper')}" stroke="#8A7652" stroke-width="1.3" transform="rotate(-4 32 32)"/>` +
  `<path d="M24 52 C24 38 28 30 37 25" stroke="#22602A" stroke-width="2.8" stroke-linecap="round" fill="none"/>` +
  `<path d="M26 42 C20 41 17 37 18 33 C23 33 26 37 26 42 Z" fill="${u('leaf')}" stroke="#22602A" stroke-width="1"/>` +
  [0, 1, 2, 3, 4].map(i => { const a = (i * Math.PI * 2) / 5 + 0.5; return `<ellipse cx="${(40 + Math.cos(a) * 6).toFixed(1)}" cy="${(26 + Math.sin(a) * 6).toFixed(1)}" rx="5" ry="3.6" fill="${u('ruby')}" stroke="#7A0C1E" stroke-width=".9" transform="rotate(${((a * 180) / Math.PI).toFixed(0)} ${(40 + Math.cos(a) * 6).toFixed(1)} ${(26 + Math.sin(a) * 6).toFixed(1)})"/>` }).join('') +
  `<circle cx="40" cy="26" r="3.6" fill="${u('gold')}" stroke="#B97A08" stroke-width=".9"/>`)

// ладонь машет: «до свидания»
const wave = (): Pic => pic(lin('skin', [[0, '#FFE2C2'], [0.6, '#F3B98A'], [1, '#C7824E']], 1, 1) + NAVY,
  shadow(32, 58, 18) +
  `<path d="M22 58 V47 H42 V58 Z" fill="${u('navy')}" stroke="#0F3C74" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M22 48 C15 40 12 33 14 30 C16 28 19 30 21 34 V14 a3.4 3.4 0 0 1 6.8 0 V10 a3.4 3.4 0 0 1 6.8 0 V13 a3.4 3.4 0 0 1 6.8 0 V19 a3.2 3.2 0 0 1 6.4 0 V36 C47.8 43 45 46 42 48 Z" fill="${u('skin')}" stroke="#8E5326" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<path d="M27.8 14 V28 M34.6 13 V28 M41.4 19 V29" stroke="#B9763F" stroke-width="1.2" stroke-linecap="round"/>` + gloss('M23.6 17 V30', 1.8, 0.6) +
  `<path d="M6 20 C4 24 4 28 6 32 M54 10 C57 14 58 18 57 23" stroke="#F5B820" stroke-width="3" stroke-linecap="round" fill="none"/>`)

// Нино: кружок с буквой — «он / она»
const ninoBadge = `<circle cx="50" cy="50" r="12" fill="#F2B8A0" stroke="#15100A" stroke-width="1.6"/><text x="50" y="55.4" text-anchor="middle" font-size="15" font-weight="800" fill="#15100A" lang="ka">ნ</text>`

// ───────── метка времени: «часы назад» (вчера) и «лист календаря» (завтра) — в поле 24×24 ─────────
const BADGE = {
  past: `<ellipse cx="12.6" cy="21.4" rx="7.4" ry="1.5" fill="#15100A" opacity=".16"/><circle cx="12" cy="12" r="9" fill="#FFFDF6" stroke="#15100A" stroke-width="1.8"/>` +
    `<path d="M12 6.8V12l-3.4 2" fill="none" stroke="#15100A" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M5.2 4.6A9.6 9.6 0 0 0 2.6 9.6" fill="none" stroke="#1B5FB0" stroke-width="2.4" stroke-linecap="round"/><path d="M1 6.4l1.5 3.9 3.8-1.6z" fill="#1B5FB0" stroke="#1B5FB0" stroke-width="1" stroke-linejoin="round"/>`,
  future: `<ellipse cx="12.6" cy="21.6" rx="7.6" ry="1.4" fill="#15100A" opacity=".16"/><rect x="3.4" y="4.4" width="17.2" height="16" rx="2.6" fill="#FFFDF6" stroke="#15100A" stroke-width="1.8"/>` +
    `<path d="M3.4 9.2V7a2.6 2.6 0 0 1 2.6-2.6h12A2.6 2.6 0 0 1 20.6 7v2.2z" fill="#E01A3C" stroke="#15100A" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M8 2.6v3.4M16 2.6v3.4" stroke="#15100A" stroke-width="1.9" stroke-linecap="round"/><path d="M8 14.6h7.4M12.6 11.8l2.9 2.8-2.9 2.8" fill="none" stroke="#2E8B57" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
}
type Time = 'past' | 'future'

const svg = (name: string, p: Pic, extra = '') =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="pt-${name}"><defs>${p.defs}</defs>${p.body}${extra}</svg>`
/** Картинка дела с меткой времени слева сверху: сама картинка чуть меньше и сдвинута вправо-вниз. */
const timed = (name: string, p: Pic, t: Time, extra = '') =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="pt-${name}-${t}"><defs>${p.defs}</defs><g transform="translate(9 9) scale(.86)">${p.body}</g>${extra}<g transform="scale(1.08)">${BADGE[t]}</g></svg>`

const BASE: Record<string, Pic> = {
  home: house(), sea: sea(), bazaar: bazaar(), cafe: cafe(), cinema: cinema(),
  letter: letter(), tasks: tasks(), cup: cup(), meal: meal(), bag: bag(), book: book(), pot: pot(), handset: phone(),
  alarm: alarm(), chair: chair(), bed: bed(), steps: steps(), door: door(), back: back(),
}

export const ART: Record<string, string> = {
  // предметы как есть — «сейчас» и лоток «Улицы недели»
  ...Object.fromEntries(Object.entries(BASE).map(([k, p]) => [`pt_${k}`, svg(k, p)])),
  // те же предметы с меткой времени: вчера и завтра
  ...Object.fromEntries(Object.entries(BASE).flatMap(([k, p]) => [[`pt_${k}_p`, timed(k, p, 'past')], [`pt_${k}_f`, timed(k, p, 'future')]])),
  // про Нино: «она придёт, пойдёт, будет»
  pt_she_come: timed('door', BASE.door, 'future', ninoBadge),
  pt_she_go: timed('steps', BASE.steps, 'future', ninoBadge),
  pt_she_be: timed('home', BASE.home, 'future', ninoBadge),
  // время
  pt_today: svg('today', leaf(u('ruby'), sunDisc(32, 39, 6.4), GOLD)),
  pt_tomorrow: svg('tomorrow', leaf(u('leaf'), arrow(1, '#2E8B57'))),
  pt_after: svg('after', leaf(u('leaf'), `<g transform="translate(-6 0)">${arrow(1, '#2E8B57')}</g><path d="M43 31 l8 8 l-8 8" stroke="#2E8B57" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)),
  pt_yesterday: svg('yesterday', leaf('#9AA3AD', arrow(-1, '#1B5FB0'))),
  pt_now: svg('now', nowPic()),
  pt_soon: svg('soon', hourglass(true)),
  pt_when: svg('when', leaf(u('navy'), `<path d="M26.6 34 a5.6 5.6 0 1 1 8 5 c-1.8 1 -2.6 1.8 -2.6 3.8" stroke="#E01A3C" stroke-width="3.8" stroke-linecap="round" fill="none"/><circle cx="32" cy="49" r="2.2" fill="#E01A3C"/>`)),
  pt_morning: svg('morning', leaf(u('leaf'), `<path d="M14 48 H50" stroke="#8A7652" stroke-width="2" stroke-linecap="round"/><g transform="translate(0 6)">${sunDisc(32, 40, 5.6)}</g><rect x="11" y="49" width="42" height="5" rx="2.5" fill="url(#pt-paper)"/><path d="M14 48 H50" stroke="#8A7652" stroke-width="2" stroke-linecap="round"/>`, GOLD)),
  pt_evening: svg('evening', leaf(u('leaf'), `<rect x="12.4" y="26" width="39.2" height="26.6" rx="3" fill="url(#pt-night)"/>${moon(32, 38, 7)}<circle cx="19" cy="32" r="1.1" fill="#FFF3B0"/><circle cx="44" cy="46" r="1" fill="#FFF3B0"/>`, NIGHT + GOLD)),
  pt_tonight: svg('tonight', leaf(u('ruby'), `<rect x="12.4" y="26" width="39.2" height="26.6" rx="3" fill="url(#pt-night)"/>${moon(32, 38, 7)}<circle cx="19" cy="32" r="1.1" fill="#FFF3B0"/><circle cx="44" cy="46" r="1" fill="#FFF3B0"/>`, NIGHT + GOLD)),
  // дни недели: на листе горит нужное окошко
  ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`pt_day${i + 1}`, svg(`day${i + 1}`, weekStrip(i))])),
  // договорённости
  pt_time: svg('time', hourglass(true)),
  pt_notime: svg('notime', hourglass(false), `<circle cx="49" cy="15" r="9" fill="#FFFFFF" stroke="#E01A3C" stroke-width="2.6"/><path d="M45 11 l8 8 M53 11 l-8 8" stroke="#E01A3C" stroke-width="2.8" stroke-linecap="round"/>`),
  pt_busy: svg('busy', busy()),
  pt_shut: svg('shut', shut()),
  pt_sorry: svg('sorry', sorry()),
  pt_meet: svg('meet', meet()),
  pt_pin: svg('pin', pin()),
  pt_clockq: svg('clockq', clockQ()),
  pt_ok: svg('ok', okPic()),
  pt_wave: svg('wave', wave()),
  pt_wave_f: timed('wave', wave(), 'future'),
}
