// Картинки модуля «В детстве» (before-child): слова (PICS), крупные иконки ответов к историям (QPICS)
// и сцены игры «Шторка раньше / теперь» (SHUTTER). Объём — градиенты и мягкие тени, контур чернилами #2A1F18.
// Без букв и цифр, без эмодзи. id градиентов — с префиксом bc-, классы движений — bc-sh-….
// Готовое взято из других модулей: море, мяч-футбольный, книга, будильник, кровать, горы, еда и напитки, «нет».
import { BASE_ICONS } from '../../lessonkit/icons'
import { ART as PW } from '../../a2/past-weekend/art'
import { ART as PWHO } from '../../a2/past-who/art'
import { ART as PT } from '../../a2/plans-tomorrow/art'

type Stops = [number, string][]

const INK = '#2A1F18', FUR = '#E6AE78', FUR_DARK = '#C98B4A', CORAL = '#E01A3C', YEL = '#F5B820', BLUE = '#1B5FB0'
const GREEN = '#9CCB86', CREAM = '#FDFAEF', WOOD = '#C98B4A'
const Lw = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(2.5)
const L3 = Lw(3)

const art = (name: string, defs: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="bc-${name}"><defs>${defs}</defs>${body}</svg>`
const lin = (id: string, stops: Stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: Stops, cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".22"/>`
const r1 = (v: number) => Math.round(v * 10) / 10

// ── общие фигуры (рисуются и в иконках, и в сценах) ─────────────────────────────

/** Сидящая собака анфас в координатах 64×64 (низ лап ≈ y 57). fills — цвета или url(#…). */
const dogFig = (f: { body: string; head: string; ear: string; muzzle: string; dark?: boolean }, tailCls = '') =>
  `<g class="${tailCls}"><path d="M43 50 Q55 48 54 34" ${Lw(7.5)}/><path d="M43 50 Q55 48 54 34" stroke="${f.ear}" stroke-width="3.6" stroke-linecap="round"/></g>` +
  `<path d="M18 57 Q15 40 26 34 H38 Q49 40 46 57 Z" fill="${f.body}" ${L}/>` +
  `<path d="M27 56 V46 M37 56 V46" ${Lw(1.6)} opacity=".55"/>` +
  `<ellipse cx="25" cy="56.5" rx="5" ry="2.6" fill="${f.muzzle}" ${Lw(1.8)}/><ellipse cx="39" cy="56.5" rx="5" ry="2.6" fill="${f.muzzle}" ${Lw(1.8)}/>` +
  `<path d="M22 15 Q13 16 13.5 31 Q19 32.5 23 24 Z" fill="${f.ear}" ${L}/><path d="M42 15 Q51 16 50.5 31 Q45 32.5 41 24 Z" fill="${f.ear}" ${L}/>` +
  `<ellipse cx="32" cy="23.5" rx="12" ry="11.5" fill="${f.head}" ${L}/>` +
  `<ellipse cx="32" cy="29" rx="6.6" ry="5.2" fill="${f.muzzle}" ${Lw(1.8)}/>` +
  `<ellipse cx="32" cy="26.4" rx="2.7" ry="1.9" fill="${INK}"/><ellipse cx="31.2" cy="25.9" rx=".9" ry=".5" fill="#fff" opacity=".8"/>` +
  `<path d="M32 28.4 V30.2 Q30 32.6 28 30.6 M32 30.2 Q34 32.6 36 30.6" ${Lw(1.3)}/>` +
  `<path d="M30.6 31.6 Q32 35 33.4 31.6 Z" fill="#F27A8A" stroke="#B5404F" stroke-width=".6"/>` +
  (f.dark ? `<circle cx="27" cy="21" r="2.7" fill="#fff"/><circle cx="37" cy="21" r="2.7" fill="#fff"/>` : '') +
  `<circle cx="27.3" cy="21.2" r="1.8" fill="${INK}"/><circle cx="37.3" cy="21.2" r="1.8" fill="${INK}"/>` +
  `<circle cx="26.7" cy="20.5" r=".6" fill="#fff"/><circle cx="36.7" cy="20.5" r=".6" fill="#fff"/>` +
  `<path d="M23.5 35 Q32 40 40.5 35" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M23.5 35 Q32 40 40.5 35" stroke="${CORAL}" stroke-width="3" stroke-linecap="round"/>` +
  `<circle cx="32" cy="39.6" r="2.2" fill="${YEL}" ${Lw(1.2)}/>`

/** Сидящий кот анфас (низ лап ≈ y 57). */
const catFig = (f: { body: string; head: string; belly: string; stripe: string }, tailCls = '') =>
  `<g class="${tailCls}"><path d="M44 55 Q58 55 55 40" ${Lw(7.5)}/><path d="M44 55 Q58 55 55 40" stroke="${f.stripe}" stroke-width="4" stroke-linecap="round"/></g>` +
  `<path d="M19 57 Q16 40 27 33 H37 Q48 40 45 57 Z" fill="${f.body}" ${L}/>` +
  `<ellipse cx="32" cy="47" rx="6.5" ry="8.5" fill="${f.belly}"/>` +
  `<path d="M20.5 44 q4 -1.4 6 1 M19.6 50 q4 -1.4 6 1 M43.5 44 q-4 -1.4 -6 1 M44.4 50 q-4 -1.4 -6 1" stroke="${f.stripe}" stroke-width="1.8" stroke-linecap="round"/>` +
  `<ellipse cx="26" cy="56.5" rx="4.6" ry="2.5" fill="${f.belly}" ${Lw(1.8)}/><ellipse cx="38" cy="56.5" rx="4.6" ry="2.5" fill="${f.belly}" ${Lw(1.8)}/>` +
  `<path d="M21 19 L19.5 5.5 L30 14 Z M43 19 L44.5 5.5 L34 14 Z" fill="${f.head}" ${L}/>` +
  `<path d="M22.4 15 L21.8 9.6 L26.4 13.2 Z M41.6 15 L42.2 9.6 L37.6 13.2 Z" fill="#F2A7B0"/>` +
  `<ellipse cx="32" cy="23.5" rx="13" ry="11" fill="${f.head}" ${L}/>` +
  `<ellipse cx="32" cy="28.4" rx="6" ry="4.2" fill="${f.belly}"/>` +
  `<path d="M32 13.2 V17 M28.2 13.8 L29 17 M35.8 13.8 L35 17" stroke="${f.stripe}" stroke-width="1.7" stroke-linecap="round"/>` +
  `<ellipse cx="27" cy="22.6" rx="2" ry="2.6" fill="${INK}"/><ellipse cx="37" cy="22.6" rx="2" ry="2.6" fill="${INK}"/>` +
  `<circle cx="26.4" cy="21.6" r=".7" fill="#fff"/><circle cx="36.4" cy="21.6" r=".7" fill="#fff"/>` +
  `<path d="M30.3 26.4 h3.4 l-1.7 2 Z" fill="#F27A8A" stroke="#B5404F" stroke-width=".6" stroke-linejoin="round"/>` +
  `<path d="M32 28.4 q-1.8 2.2 -3.8 .8 M32 28.4 q1.8 2.2 3.8 .8" ${Lw(1.1)}/>` +
  `<path d="M18 26 H23 M18.6 29.6 L23 28.6 M46 26 H41 M45.4 29.6 L41 28.6" ${Lw(1)} opacity=".7"/>`

/** Курица боком (низ лап ≈ y 58). */
const henFig = (body: string, wing: string, peckCls = '') =>
  `<path d="M42 36 Q50 20 47 12 Q56 18 57 30 Q58 38 50 42 Z" fill="${wing}" ${L}/>` +
  `<path d="M46 28 Q52 22 52 16" ${Lw(1.4)} opacity=".6"/>` +
  `<path d="M31 52 V58 M38 52 V58 M28 58 h6 M35 58 h6" stroke="#D99A1A" stroke-width="2.4" stroke-linecap="round"/>` +
  `<ellipse cx="35" cy="41" rx="16" ry="12.5" fill="${body}" ${L}/>` +
  `<path d="M28 41 Q37 33 46 40 Q39 49 28 41 Z" fill="${wing}" ${Lw(1.8)}/>` +
  `<g class="${peckCls}">` +
  `<path d="M14 18 q0 -5 4 -4 q2 -5 6 -1.5 q5 -1.5 3.5 4.5 Z" fill="${CORAL}" ${Lw(1.8)}/>` +
  `<path d="M24 38 Q16 36 15 28 Q14 18 21 17 Q28 17 28 26 Q28 32 30 34 Z" fill="${body}" ${L}/>` +
  `<path d="M14.5 23 L8 25.4 L14.6 27.6 Z" fill="${YEL}" ${Lw(1.6)}/>` +
  `<ellipse cx="15.6" cy="30.4" rx="2" ry="3" fill="${CORAL}" ${Lw(1.2)}/>` +
  `<circle cx="20" cy="22.6" r="1.7" fill="${INK}"/><circle cx="19.5" cy="22" r=".5" fill="#fff"/></g>`

/** Мяч: красный с белой полосой и синей звёздочкой-кругом. */
const ballFig = (cx: number, cy: number, r: number, grad: string) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${grad}" ${L}/>` +
  `<g transform="rotate(-28 ${cx} ${cy})">` +
  `<path d="M${r1(cx - r * 0.86)} ${r1(cy + r * 0.12)} Q${cx} ${r1(cy - r * 0.34)} ${r1(cx + r * 0.86)} ${r1(cy + r * 0.12)}" stroke="${YEL}" stroke-width="${r1(r * 0.36)}"/>` +
  `<path d="M${r1(cx - r * 0.66)} ${r1(cy + r * 0.6)} Q${cx} ${r1(cy + r * 0.28)} ${r1(cx + r * 0.66)} ${r1(cy + r * 0.6)}" stroke="${BLUE}" stroke-width="${r1(r * 0.2)}"/></g>` +
  `<circle cx="${cx}" cy="${cy}" r="${r}" ${Lw(2.5)}/>` +
  `<ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.5}" rx="${r * 0.3}" ry="${r * 0.16}" fill="#fff" opacity=".8" transform="rotate(-30 ${cx - r * 0.38} ${cy - r * 0.5})"/>`

/** Стопка книг: [y, x, w, цвет, тёмный] снизу вверх. */
const booksFig = (rows: [number, number, number, string, string][], h = 8) => rows.map(([y, x, w, c, d]) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6" fill="${c}" ${L}/>` +
  `<rect x="${x + w - 7}" y="${y + 1.8}" width="5" height="${h - 3.6}" fill="${CREAM}"/>` +
  `<path d="M${x + w - 7} ${y + 3.4} h5 M${x + w - 7} ${y + h - 3.4} h5" stroke="#CDBFA3" stroke-width=".7"/>` +
  `<path d="M${x + 4} ${y + 2.4} H${x + w - 10}" stroke="${d}" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`).join('')

/** Пар: волнистые струйки, каждая отдельным ребёнком группы (для анимации). */
const steam = (pts: [number, number][], len = 10, c = '#FFFFFF', w = 2.6) => pts.map(([x, y]) =>
  `<path d="M${x} ${y} q-${len * 0.3} -${len * 0.25} 0 -${len * 0.5} q${len * 0.3} -${len * 0.25} 0 -${len * 0.5}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('')

/** Портрет в медальоне (как в «Кто это сделал»): ободок, круглый фон, бюст по кругу. */
const portrait = (name: string, rim: [string, string], bg: [string, string], inner: string, defs = '') => art(name,
  lin(`bc-${name}-rim`, [[0, rim[0]], [1, rim[1]]], 1, 1) + rad(`bc-${name}-bg`, [[0, bg[0]], [1, bg[1]]], 0.4, 0.3, 0.85) +
  `<clipPath id="bc-${name}-clip"><circle cx="32" cy="31" r="24"/></clipPath>` + defs,
  shadow(32, 60, 20) +
  `<circle cx="32" cy="31" r="28.5" fill="url(#bc-${name}-rim)" ${L}/>` +
  `<circle cx="32" cy="31" r="24" fill="url(#bc-${name}-bg)"/>` +
  `<g clip-path="url(#bc-${name}-clip)">${inner}</g>` +
  `<circle cx="32" cy="31" r="24" ${Lw(1.8)}/>` +
  `<path d="M8.6 21 A25.5 25.5 0 0 1 27 5.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>`)

const GOLD: [string, string] = ['#FFE08A', '#D79A16']

// медвежонок-Бомбора: голова с ушами, шарф; kid — детские пропорции
const cubHead = (cx: number, cy: number, r: number, kid: boolean) => {
  const er = r * 0.38, ex = r * 0.78, ey = r * 0.74
  const eyeR = kid ? r * 0.17 : r * 0.12, eyeDx = r * 0.42, eyeY = cy - r * (kid ? 0.08 : 0.15)
  return `<circle cx="${r1(cx - ex)}" cy="${r1(cy - ey)}" r="${r1(er)}" fill="${FUR}" ${L}/><circle cx="${r1(cx + ex)}" cy="${r1(cy - ey)}" r="${r1(er)}" fill="${FUR}" ${L}/>` +
    `<circle cx="${r1(cx - ex)}" cy="${r1(cy - ey)}" r="${r1(er * 0.5)}" fill="${FUR_DARK}"/><circle cx="${r1(cx + ex)}" cy="${r1(cy - ey)}" r="${r1(er * 0.5)}" fill="${FUR_DARK}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bc-fur)" ${L}/>` +
    `<ellipse cx="${cx}" cy="${r1(cy + r * 0.38)}" rx="${r1(r * 0.44)}" ry="${r1(r * 0.33)}" fill="#FDF6EA" ${Lw(1.6)}/>` +
    `<ellipse cx="${cx}" cy="${r1(cy + r * 0.24)}" rx="${r1(r * 0.17)}" ry="${r1(r * 0.12)}" fill="${INK}"/>` +
    `<path d="M${cx} ${r1(cy + r * 0.34)} v${r1(r * 0.08)} q-${r1(r * 0.12)} ${r1(r * 0.16)} -${r1(r * 0.24)} 0 M${cx} ${r1(cy + r * 0.42)} q${r1(r * 0.12)} ${r1(r * 0.16)} ${r1(r * 0.24)} 0" ${Lw(1.3)}/>` +
    `<circle cx="${r1(cx - eyeDx)}" cy="${r1(eyeY)}" r="${r1(eyeR)}" fill="${INK}"/><circle cx="${r1(cx + eyeDx)}" cy="${r1(eyeY)}" r="${r1(eyeR)}" fill="${INK}"/>` +
    `<circle cx="${r1(cx - eyeDx - eyeR * 0.35)}" cy="${r1(eyeY - eyeR * 0.35)}" r="${r1(eyeR * 0.38)}" fill="#fff"/><circle cx="${r1(cx + eyeDx - eyeR * 0.35)}" cy="${r1(eyeY - eyeR * 0.35)}" r="${r1(eyeR * 0.38)}" fill="#fff"/>` +
    `<ellipse cx="${r1(cx - r * 0.66)}" cy="${r1(cy + r * 0.3)}" rx="${r1(r * 0.15)}" ry="${r1(r * 0.09)}" fill="#F08A8A" opacity=".6"/><ellipse cx="${r1(cx + r * 0.66)}" cy="${r1(cy + r * 0.3)}" rx="${r1(r * 0.15)}" ry="${r1(r * 0.09)}" fill="#F08A8A" opacity=".6"/>`
}
const FUR_DEF = rad('bc-fur', [[0, '#F6CFA0'], [0.7, FUR], [1, '#C98B4A']], 0.4, 0.32, 0.8)

// часы со стрелками без цифр (как clock(h) в saturday.ts), объёмом
const clock = (h: number) => {
  const a = (h / 12) * 2 * Math.PI
  return art(`clock${h}`, rad('bc-clk-face', [[0, '#FFFFFF'], [0.8, '#F6EFDF'], [1, '#D9CBAE']], 0.4, 0.35, 0.8) +
    lin('bc-clk-bell', [[0, '#FFD45A'], [1, '#C98A12']]),
    shadow(32, 60, 18) +
    `<path d="M14 54 l-4 5 M50 54 l4 5" ${L}/>` +
    `<circle cx="15" cy="12" r="6.5" fill="url(#bc-clk-bell)" ${L}/><circle cx="49" cy="12" r="6.5" fill="url(#bc-clk-bell)" ${L}/>` +
    `<circle cx="32" cy="35" r="23" fill="${CORAL}" ${L}/>` +
    `<circle cx="32" cy="35" r="18.5" fill="url(#bc-clk-face)" ${Lw(1.6)}/>` +
    Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * 2 * Math.PI; return `<circle cx="${r1(32 + 15.5 * Math.sin(t))}" cy="${r1(35 - 15.5 * Math.cos(t))}" r="${i % 3 ? 0.8 : 1.4}" fill="${INK}"/>` }).join('') +
    `<path d="M32 35 V21" ${Lw(2.6)}/>` +
    `<path d="M32 35 L${r1(32 + 11 * Math.sin(a))} ${r1(35 - 11 * Math.cos(a))}" stroke="${CORAL}" stroke-width="3.6" stroke-linecap="round"/>` +
    `<circle cx="32" cy="35" r="2.4" fill="${INK}"/>` +
    `<path d="M18 22 A18 18 0 0 1 27 17.6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`)
}

const DOG_BLACK = { body: 'url(#bc-dogk-b)', head: 'url(#bc-dogk-h)', ear: '#1E1A19', muzzle: '#77706B', dark: true }
const DOG_BLACK_DEFS = rad('bc-dogk-b', [[0, '#6A6461'], [0.6, '#363130'], [1, '#1A1716']]) + rad('bc-dogk-h', [[0, '#77706B'], [0.6, '#3A3534'], [1, '#1A1716']])
const dogIcon = (name: string, c: [string, string, string], ear: string, muzzle: string, dark = false) => art(name,
  rad(`bc-${name}-b`, [[0, c[0]], [0.6, c[1]], [1, c[2]]]) + rad(`bc-${name}-h`, [[0, c[0]], [0.6, c[1]], [1, c[2]]]),
  shadow(32, 58, 20) + dogFig({ body: `url(#bc-${name}-b)`, head: `url(#bc-${name}-h)`, ear, muzzle, dark }))

// ── PICS: картинки слов ─────────────────────────────────────────────────────────

const pics: Record<string, string> = {
  // в деревне: домик с черепичной крышей, труба, штакетник, трава
  village: art('village',
    lin('bc-vil-roof', [[0, '#F38A5A'], [1, '#B8401E']]) + lin('bc-vil-wall', [[0, '#FFF6E2'], [1, '#EBCF9E']]) + lin('bc-vil-grass', [[0, '#BFE2A6'], [1, '#79B460']]),
    shadow(32, 58, 29) +
    `<path d="M2 52 Q32 46 62 52 V57 H2 Z" fill="url(#bc-vil-grass)" ${L}/>` +
    `<rect x="34" y="12" width="6" height="12" fill="${WOOD}" ${L}/>` +
    `<rect x="9" y="29" width="32" height="24" fill="url(#bc-vil-wall)" ${L}/>` +
    `<path d="M4 31 L25 12 L46 31 Z" fill="url(#bc-vil-roof)" ${L}/>` +
    `<path d="M11 26 H39 M16.5 21 H33.5 M22 16.4 H28" stroke="#8E2E14" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>` +
    `<path d="M10 28.6 L24 16" stroke="#FFC6A8" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M14 53 V42 Q18 37.5 22 42 V53 Z" fill="#9A5A2A" ${L}/>` +
    `<rect x="27" y="36" width="9.5" height="8.5" rx="1" fill="#8CC8F5" ${L}/><path d="M31.75 36 v8.5 M27 40.25 h9.5" ${Lw(1.4)}/>` +
    `<path d="M43 46.5 H62 M43 51.5 H62" ${Lw(2)}/>` +
    [46, 51.5, 57].map(x => `<path d="M${x} 55 V44 l2.2 -3 l2.2 3 V55 Z" fill="${CREAM}" ${Lw(2)}/>`).join('')),

  // в городе: три многоэтажки с окнами
  city: art('city',
    lin('bc-city-a', [[0, '#8EC0EE'], [1, '#3E78B8']]) + lin('bc-city-b', [[0, '#FBDD8A'], [1, '#D99A2A']]) + lin('bc-city-c', [[0, '#F6A898'], [1, '#C9503E']]),
    shadow(32, 58, 29) +
    `<rect x="23" y="5" width="18" height="51" rx="1.5" fill="url(#bc-city-a)" ${L}/>` +
    `<rect x="5" y="21" width="19" height="35" rx="1.5" fill="url(#bc-city-c)" ${L}/>` +
    `<rect x="40" y="15" width="19" height="41" rx="1.5" fill="url(#bc-city-b)" ${L}/>` +
    ([[23, 5, 18], [5, 21, 19], [40, 15, 19]] as const).map(([x, y, w], b) => {
      let s = ''
      for (let r = 0; y + 5 + r * 8 < 50; r++) for (let c = 0; c < 2; c++) {
        const lit = (r + c + b) % 3 === 0
        s += `<rect x="${x + 3.5 + c * (w - 11) / 1}" y="${y + 5 + r * 8}" width="4" height="5" rx=".6" fill="${lit ? YEL : CREAM}" ${Lw(1.1)}/>`
      }
      return s
    }).join('') +
    `<path d="M2 56 H62" ${L}/>`),

  // двор: деревянный забор, трава, куст с ягодами
  yard: art('yard',
    lin('bc-yard-wood', [[0, '#E2B07A'], [1, '#A86E35']]) + lin('bc-yard-grass', [[0, '#BFE2A6'], [1, '#79B460']]),
    shadow(32, 58, 29) +
    `<path d="M4 25 H60 M4 37 H60" ${Lw(2.4)}/>` +
    [5, 13, 21, 29, 37, 45, 53].map(x => `<path d="M${x} 44 V19 l3 -4 l3 4 V44 Z" fill="url(#bc-yard-wood)" ${Lw(2)}/>`).join('') +
    `<path d="M2 42 Q32 36 62 42 V57 H2 Z" fill="url(#bc-yard-grass)" ${L}/>` +
    `<path d="M10 50 l1.5 -4 l1.5 4 M30 48 l1.5 -4 l1.5 4 M52 51 l1.5 -4 l1.5 4" stroke="#4E8A3A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M40 48 Q38 36 46 36 Q50 31 55 36 Q62 37 59 48 Z" fill="#6FAE58" ${L}/>` +
    `<circle cx="46" cy="41" r="1.6" fill="${CORAL}"/><circle cx="52" cy="39" r="1.6" fill="${CORAL}"/><circle cx="54" cy="44" r="1.6" fill="${CORAL}"/>`),

  // сад: яблоня и грядка с ростками
  garden: art('garden',
    rad('bc-gar-crown', [[0, '#B8E09A'], [0.7, '#7DB765'], [1, '#4E8A3A']], 0.4, 0.3, 0.8) + lin('bc-gar-soil', [[0, '#B07A48'], [1, '#6E4424']]) + rad('bc-gar-ap', [[0, '#FF8A8A'], [1, '#B8101E']]),
    shadow(32, 58, 29) +
    `<path d="M2 54 H62" ${L}/>` +
    `<path d="M16 55 L17 34 Q19 32 21 34 L22 55 Z" fill="#9A5A2A" ${L}/>` +
    `<path d="M4 28 Q2 14 14 12 Q19 3 28 9 Q38 10 35 22 Q38 34 26 35 Q19 40 12 36 Q3 36 4 28 Z" fill="url(#bc-gar-crown)" ${L}/>` +
    [[11, 20], [24, 16], [20, 28], [30, 26], [11, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="url(#bc-gar-ap)" ${Lw(1.4)}/>`).join('') +
    `<path d="M33 55 Q35 45 47 45 Q59 45 61 55 Z" fill="url(#bc-gar-soil)" ${L}/>` +
    [39, 47, 55].map(x => `<path d="M${x} 47 V41" stroke="#4E8A3A" stroke-width="1.8" stroke-linecap="round"/><path d="M${x} 42 q-4 -1 -5 -4 q4 0 5 4 Z M${x} 42 q4 -1 5 -4 q-4 0 -5 4 Z" fill="#7DB765" stroke="#3E7A2E" stroke-width="1"/>`).join('')),

  dog: dogIcon('dog', ['#6A6461', '#363130', '#1A1716'], '#1E1A19', '#77706B', true),

  // рыжий кот
  cat: art('cat',
    rad('bc-cat-b', [[0, '#FFC27A'], [0.6, '#EE9636'], [1, '#B8621A']]),
    shadow(32, 58, 20) + catFig({ body: 'url(#bc-cat-b)', head: 'url(#bc-cat-b)', belly: '#FFE6C8', stripe: '#B5601A' })),

  // корова: голова анфас, пятна, рожки, розовый нос
  cow: art('cow',
    rad('bc-cow-h', [[0, '#FFFFFF'], [0.75, '#F1ECE4'], [1, '#C9C0B2']], 0.4, 0.3, 0.8) + lin('bc-cow-m', [[0, '#FFC2CB'], [1, '#E58A9A']]),
    shadow(32, 60, 18) +
    `<path d="M21 15 Q13 12 13 3 Q19 9 25 11 Z M43 15 Q51 12 51 3 Q45 9 39 11 Z" fill="#F3E6C8" ${L}/>` +
    `<path d="M18 21 Q7 17 3 24 Q9 30 19 27 Z M46 21 Q57 17 61 24 Q55 30 45 27 Z" fill="url(#bc-cow-h)" ${L}/>` +
    `<path d="M7 23.5 Q11 22 16 24 M57 23.5 Q53 22 48 24" stroke="#F2A7B0" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M20 13 Q32 6 44 13 Q48 28 45 42 H19 Q16 28 20 13 Z" fill="url(#bc-cow-h)" ${L}/>` +
    `<path d="M21.6 14.4 Q27 11 29.6 15 Q29 21 23.6 21.6 Q20.4 19 21.6 14.4 Z" fill="${INK}"/>` +
    `<path d="M44 29 Q39 28 39.4 33.6 Q42 37 45.4 35.6 Q46 32 44 29 Z" fill="${INK}"/>` +
    `<path d="M29 9.6 q3 -3 6 0" ${Lw(1.6)}/>` +
    `<circle cx="26" cy="27" r="2.1" fill="${INK}"/><circle cx="38" cy="27" r="2.1" fill="${INK}"/><circle cx="25.3" cy="26.3" r=".7" fill="#fff"/><circle cx="37.3" cy="26.3" r=".7" fill="#fff"/>` +
    `<ellipse cx="32" cy="45" rx="14.5" ry="10" fill="url(#bc-cow-m)" ${L}/>` +
    `<ellipse cx="26.5" cy="44" rx="2.4" ry="3.2" fill="#9E4656"/><ellipse cx="37.5" cy="44" rx="2.4" ry="3.2" fill="#9E4656"/>` +
    `<path d="M27 50.5 Q32 53 37 50.5" ${Lw(1.4)}/>` +
    `<ellipse cx="24" cy="41" rx="3" ry="1.4" fill="#fff" opacity=".6"/>`),

  // курица
  hen: art('hen',
    rad('bc-hen-b', [[0, '#F7C48A'], [0.65, '#D98440'], [1, '#9E5220']]) + lin('bc-hen-w', [[0, '#C46A2C'], [1, '#7E3E14']]),
    shadow(33, 58.5, 19) + henFig('url(#bc-hen-b)', 'url(#bc-hen-w)')),

  // мяч
  ball: art('ball',
    rad('bc-ball', [[0, '#FF8A8A'], [0.6, '#E01A3C'], [1, '#8E0A22']], 0.36, 0.3, 0.85),
    shadow(32, 58, 18) + ballFig(32, 32, 21, 'url(#bc-ball)')),

  // игрушка: юла в полоску
  toy: art('toy',
    lin('bc-toy-a', [[0, '#FF7A8A'], [1, '#B0102C']]) + lin('bc-toy-h', [[0, '#E9B47E'], [1, '#9A5A2A']]),
    shadow(32, 59, 14) +
    `<rect x="29.5" y="4" width="5" height="12" rx="1.5" fill="url(#bc-toy-h)" ${L}/>` +
    `<path d="M29 52 L32 58.5 L35 52 Z" fill="url(#bc-toy-h)" ${Lw(2)}/>` +
    `<clipPath id="bc-toy-clip"><path d="M8 30 Q8 16 32 15 Q56 16 56 30 Q52 41 32 53 Q12 41 8 30 Z"/></clipPath>` +
    `<path d="M8 30 Q8 16 32 15 Q56 16 56 30 Q52 41 32 53 Q12 41 8 30 Z" fill="url(#bc-toy-a)"/>` +
    `<g clip-path="url(#bc-toy-clip)"><path d="M4 24 Q32 32 60 24 L60 30 Q32 39 4 30 Z" fill="${YEL}"/><path d="M4 36 Q32 45 60 36 L60 41 Q32 50 4 41 Z" fill="${BLUE}"/>` +
    `<path d="M4 19 Q32 25 60 19 L60 21.4 Q32 28 4 21.4 Z" fill="#fff" opacity=".9"/></g>` +
    `<path d="M8 30 Q8 16 32 15 Q56 16 56 30 Q52 41 32 53 Q12 41 8 30 Z" ${L}/>` +
    `<ellipse cx="20" cy="21" rx="6" ry="2.2" fill="#fff" opacity=".7" transform="rotate(-12 20 21)"/>` +
    `<path d="M2 26 q-1 6 2 11 M62 26 q1 6 -2 11" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>`),

  book: PWHO.book,

  // стопка книг
  books: art('books', '',
    shadow(32, 58, 26) +
    booksFig([[46, 6, 50, '#3A7FCC', '#0E3F7D'], [37, 10, 44, '#F5B820', '#9A6A08'], [28, 4, 48, '#E01A3C', '#7A0A1E'], [19, 12, 40, '#7DB765', '#3E6A2E']])),

  // школа: двухэтажное здание, часы без цифр, крыльцо
  school: art('school',
    lin('bc-sch-wall', [[0, '#FFEBB8'], [1, '#E9B862']]) + lin('bc-sch-roof', [[0, '#4A8AD6'], [1, '#174E92']]),
    shadow(32, 58, 29) +
    `<rect x="5" y="25" width="54" height="31" fill="url(#bc-sch-wall)" ${L}/>` +
    `<path d="M2 26 L8 19 H56 L62 26 Z" fill="url(#bc-sch-roof)" ${L}/>` +
    `<rect x="22" y="13" width="20" height="43" fill="url(#bc-sch-wall)" ${L}/>` +
    `<path d="M19.5 14 L24 8 H40 L44.5 14 Z" fill="url(#bc-sch-roof)" ${L}/>` +
    `<circle cx="32" cy="20" r="4.4" fill="${CREAM}" ${Lw(1.8)}/><path d="M32 20 V17 M32 20 L34.2 21" ${Lw(1.3)}/>` +
    [[8.5, 30], [15, 30], [8.5, 41], [15, 41], [44.5, 30], [51, 30], [44.5, 41], [51, 41]].map(([x, y]) =>
      `<rect x="${x}" y="${y}" width="4.6" height="6.4" rx=".6" fill="#8CC8F5" ${Lw(1.4)}/>`).join('') +
    `<rect x="26.5" y="28" width="11" height="6" rx=".8" fill="#8CC8F5" ${Lw(1.4)}/>` +
    `<path d="M27 56 V42 H37 V56 M32 42 V56" fill="#9A5A2A" ${Lw(2)}/><rect x="27" y="42" width="10" height="14" fill="#9A5A2A" ${Lw(2)}/><path d="M32 42 V56" ${Lw(1.4)}/>` +
    `<rect x="23" y="55" width="18" height="3" fill="#D8CDB8" ${Lw(1.6)}/>`),

  // пешком: пара ботинок и следы
  feet: art('feet',
    lin('bc-ft-a', [[0, '#C88A55'], [1, '#7A4520']]),
    shadow(36, 58, 24) +
    [[10, 46], [4, 38], [12, 30]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.6" fill="#B59A80" opacity="${0.6 - i * 0.15}"/>`).join('') +
    `<path d="M20 22 V44 Q20 52 27 52 H42 Q46 52 46 48 Q46 43 38 41 L34 40 V22 Z" fill="url(#bc-ft-a)" ${L}/>` +
    `<path d="M20 49 Q22 55 28 55 H43 Q47 55 46 50" fill="#4A2A14" ${Lw(2)}/>` +
    `<rect x="18.5" y="19" width="17" height="5" rx="2" fill="#7A4520" ${Lw(2)}/>` +
    `<path d="M34 30 l-5 2 M34 35 l-5 2" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M33 13 V33 Q33 40 39 40 H53 Q57 40 57 36 Q57 31 50 29.6 L46 29 V13 Z" fill="url(#bc-ft-a)" ${L}/>` +
    `<path d="M33 37 Q35 43 40 43 H54 Q58 43 57 38" fill="#4A2A14" ${Lw(2)}/>` +
    `<rect x="31.5" y="10" width="16" height="5" rx="2" fill="#7A4520" ${Lw(2)}/>` +
    `<path d="M46 19 l-5 2 M46 24 l-5 2" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M24 26 V40 M36.5 16 V30" stroke="#E8B884" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`),

  // бабушка: седой пучок, круглые очки, кофта
  grandma: portrait('grandma', GOLD, ['#FFF0E6', '#F6CFC0'],
    `<path d="M6 64 Q8 46 32 46 Q56 46 58 64 Z" fill="#8C5BA8" ${L}/>` +
    `<path d="M24 46.5 L32 54 L40 46.5" fill="${CREAM}" ${Lw(1.8)}/>` +
    `<circle cx="32" cy="12" r="6" fill="#DAD6D2" ${L}/>` +
    `<ellipse cx="32" cy="30" rx="14.5" ry="14" fill="#DAD6D2" ${L}/>` +
    `<ellipse cx="32" cy="32.5" rx="11" ry="12" fill="#F6D2B0" ${L}/>` +
    `<path d="M20.6 29 Q21 18 32 18.5 Q43 18 43.4 29 Q39 22.6 32 23.6 Q25 22.6 20.6 29 Z" fill="#DAD6D2" ${Lw(1.6)}/>` +
    `<path d="M26 20.6 q3 -1.6 6 -.6 M34 20.6 q3 -1 5 .8" stroke="#A9A39C" stroke-width="1" stroke-linecap="round"/>` +
    `<circle cx="27.3" cy="32" r="3.8" fill="#fff" fill-opacity=".35" ${Lw(1.6)}/><circle cx="36.7" cy="32" r="3.8" fill="#fff" fill-opacity=".35" ${Lw(1.6)}/><path d="M31.1 31.6 h1.8" ${Lw(1.4)}/>` +
    `<circle cx="27.3" cy="32.2" r="1.2" fill="${INK}"/><circle cx="36.7" cy="32.2" r="1.2" fill="${INK}"/>` +
    `<ellipse cx="24" cy="37.4" rx="2.2" ry="1.3" fill="#F08A8A" opacity=".55"/><ellipse cx="40" cy="37.4" rx="2.2" ry="1.3" fill="#F08A8A" opacity=".55"/>` +
    `<path d="M28.4 39.2 Q32 42.2 35.6 39.2" ${Lw(1.5)}/>`),

  // дедушка: седые виски, лысина, пышные усы
  grandpa: portrait('grandpa', GOLD, ['#E8F2FF', '#BBD4F0'],
    `<path d="M6 64 Q8 46 32 46 Q56 46 58 64 Z" fill="#7A6A5A" ${L}/>` +
    `<path d="M25 46.5 L32 53 L39 46.5" fill="#8CB4E0" ${Lw(1.8)}/>` +
    `<circle cx="19.8" cy="32" r="3" fill="#F0C49C" ${Lw(1.8)}/><circle cx="44.2" cy="32" r="3" fill="#F0C49C" ${Lw(1.8)}/>` +
    `<ellipse cx="32" cy="31" rx="12" ry="14" fill="#F2CBA4" ${L}/>` +
    `<path d="M20.4 32 Q19.6 22 24 20 Q23.4 26 25.4 30 Z M43.6 32 Q44.4 22 40 20 Q40.6 26 38.6 30 Z" fill="#E6E2DC" ${Lw(1.6)}/>` +
    `<path d="M25 19.6 q4 -2.4 8 -1.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M24.6 28 q2.6 -2 5 -.6 M34.4 27.4 q2.4 -1.4 5 .6" stroke="#CFC9C2" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="27.4" cy="31.6" r="1.4" fill="${INK}"/><circle cx="36.6" cy="31.6" r="1.4" fill="${INK}"/>` +
    `<ellipse cx="32" cy="35.4" rx="2.6" ry="2.2" fill="#E2A884" ${Lw(1.2)}/>` +
    `<path d="M22.6 41.4 Q25.4 36.4 32 38.6 Q38.6 36.4 41.4 41.4 Q37 41.8 32 40.4 Q27 41.8 22.6 41.4 Z" fill="#ECE8E2" ${Lw(1.6)}/>` +
    `<path d="M29.4 42.8 Q32 44.4 34.6 42.8" ${Lw(1.3)}/>`),

  // бабушкин круглый хлеб с паром на полотенце
  bread: art('bread',
    rad('bc-brd', [[0, '#F8D592'], [0.55, '#D08A3C'], [1, '#8A4E1C']], 0.4, 0.3, 0.85),
    shadow(32, 59, 28) +
    `<path d="M3 52 Q32 46 61 52 L58 58 Q32 62 6 58 Z" fill="${CREAM}" ${L}/>` +
    `<path d="M10 51 L9 58.6 M20 49.4 V59.6 M44 49.4 V59.6 M54 51 L55 58.6" stroke="${CORAL}" stroke-width="1.8" opacity=".8"/>` +
    `<path d="M7 50 Q6 26 32 24 Q58 26 57 50 Q32 55 7 50 Z" fill="url(#bc-brd)" ${L}/>` +
    `<path d="M17 36 q5 -5 10 -3 M27 31 q5 -5 10 -3 M37 36 q5 -5 10 -3" stroke="#7A4517" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M17.6 37 q5 -5 10 -3 M27.6 32 q5 -5 10 -3 M37.6 37 q5 -5 10 -3" stroke="#FCE2B0" stroke-width="1" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M12 36 Q14 29 22 27" stroke="#FFE3B0" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
    steam([[22, 20], [32, 18], [42, 20]], 12, '#BCAE9E', 2.4)),

  apple: art('apple',
    rad('bc-apl', [[0, '#FF9A8A'], [0.55, '#E01A3C'], [1, '#8E0A22']], 0.35, 0.32, 0.85),
    shadow(32, 59, 18) +
    `<path d="M32 17 Q22 11 14 17 Q6 25 9 39 Q13 55 26 56 Q29 56 32 54 Q35 56 38 56 Q51 55 55 39 Q58 25 50 17 Q42 11 32 17 Z" fill="url(#bc-apl)" ${L}/>` +
    `<path d="M32 18 Q31 11 35 6" ${Lw(2.6)}/>` +
    `<path d="M35 11 Q42 4 50 8 Q44 15 35 11 Z" fill="#7DB765" ${Lw(2)}/>` +
    `<ellipse cx="20" cy="26" rx="4" ry="6" fill="#fff" opacity=".55" transform="rotate(25 20 26)"/>`),

  sea: PW.sea,
  alarm: PT.pt_alarm,
  tea: BASE_ICONS.tea,

  // малыш с ведёрком
  kid: art('kid',
    rad('bc-kid-s', [[0, '#FFE3C8'], [1, '#E9B48A']]) + lin('bc-kid-b', [[0, '#FF7A8A'], [1, '#B0102C']]),
    shadow(32, 59, 20) +
    `<rect x="22" y="49" width="6" height="8" rx="2" fill="${BLUE}" ${Lw(2)}/><rect x="31" y="49" width="6" height="8" rx="2" fill="${BLUE}" ${Lw(2)}/>` +
    `<path d="M20 52 Q19 36 29.5 35.5 Q40 36 39 52 Z" fill="${YEL}" ${L}/>` +
    `<path d="M38 40 Q44 41 46 36" ${Lw(5.6)}/><path d="M38 40 Q44 41 46 36" stroke="#F2C9A0" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M41 37 Q48 25 56 37" ${Lw(1.8)}/>` +
    `<path d="M40 38 H57 L54.5 54 H42.5 Z" fill="url(#bc-kid-b)" ${L}/><path d="M40.4 41 H56.6" stroke="#fff" stroke-width="1.6" opacity=".6"/>` +
    `<circle cx="29.5" cy="21" r="13" fill="url(#bc-kid-s)" ${L}/>` +
    `<path d="M20 16 Q22 6 31 8 Q38 7 40 14 Q34 11 30 13 Q26 11 20 16 Z" fill="#8A5A30" ${Lw(1.8)}/>` +
    `<path d="M30 8 q-1 -4 3 -5" ${Lw(1.8)}/>` +
    `<circle cx="25" cy="22" r="1.8" fill="${INK}"/><circle cx="34" cy="22" r="1.8" fill="${INK}"/><circle cx="24.5" cy="21.4" r=".6" fill="#fff"/><circle cx="33.5" cy="21.4" r=".6" fill="#fff"/>` +
    `<ellipse cx="22" cy="26.4" rx="2" ry="1.2" fill="#F08A8A" opacity=".6"/><ellipse cx="37" cy="26.4" rx="2" ry="1.2" fill="#F08A8A" opacity=".6"/>` +
    `<path d="M26.6 27.4 Q29.5 30.4 32.4 27.4" ${Lw(1.5)}/>`),

  // раскрытый старый фотоальбом
  album: art('album',
    lin('bc-alb-c', [[0, '#A8643A'], [1, '#5E2E14']]) + lin('bc-alb-p', [[0, '#FBF2DC'], [1, '#E6D3AC']]) + lin('bc-alb-ph', [[0, '#EAD2A6'], [1, '#A9804E']]),
    shadow(32, 59, 28) +
    `<path d="M3 20 H61 V54 Q46 51 32 56 Q18 51 3 54 Z" fill="url(#bc-alb-c)" ${L}/>` +
    `<path d="M6 16 Q20 12 32 18 V52 Q20 47 6 50 Z" fill="url(#bc-alb-p)" ${Lw(2)}/>` +
    `<path d="M58 16 Q44 12 32 18 V52 Q44 47 58 50 Z" fill="url(#bc-alb-p)" ${Lw(2)}/>` +
    ([[9, 20, -5], [17, 32, 4], [36, 20, 5], [44, 31, -4]] as const).map(([x, y, rot]) =>
      `<g transform="rotate(${rot} ${x + 6} ${y + 6})"><rect x="${x}" y="${y}" width="12" height="12" fill="${CREAM}" ${Lw(1.3)}/>` +
      `<rect x="${x + 1.6}" y="${y + 1.6}" width="8.8" height="7.4" fill="url(#bc-alb-ph)"/>` +
      `<path d="M${x + 1.6} ${y + 9} L${x + 5} ${y + 5} L${x + 7.4} ${y + 7} L${x + 10.4} ${y + 4} V${y + 9} Z" fill="#7A5430"/></g>`).join('') +
    `<path d="M32 18 V52" ${Lw(1.6)}/>`),

  // старая фотокарточка в сепии с белой рамкой и полоской скотча
  photo_old: art('photo_old',
    lin('bc-ph-s', [[0, '#F0DCB4'], [1, '#B08654']]),
    shadow(32, 59, 22) +
    `<g transform="rotate(-6 32 32)">` +
    `<rect x="11" y="8" width="42" height="48" rx="1.2" fill="#FBF6EA" ${L}/>` +
    `<rect x="15.5" y="12.5" width="33" height="31" fill="url(#bc-ph-s)" ${Lw(1.4)}/>` +
    `<circle cx="40" cy="20" r="4" fill="#FBEBC8" opacity=".9"/>` +
    `<path d="M15.5 36 Q24 28 32 34 Q40 28 48.5 33 V43.5 H15.5 Z" fill="#8E6A40"/>` +
    `<path d="M21 34 V28 L25 24.6 L29 28 V34 Z" fill="#6E4E2C"/><rect x="24" y="30" width="2" height="4" fill="#E8D2A6"/>` +
    `<circle cx="20" cy="18" r="1" fill="#7A5430" opacity=".35"/><circle cx="44" cy="40" r="1.4" fill="#7A5430" opacity=".25"/>` +
    `<path d="M17 48 H32" stroke="#D9CCB2" stroke-width="1.4" stroke-linecap="round"/>` +
    `<rect x="25" y="4" width="14" height="7" fill="#F5E6B0" opacity=".85" transform="rotate(8 32 7.5)"/>` +
    `</g>`),

  // лето: солнце над травой с цветами
  summer: art('summer',
    rad('bc-sun', [[0, '#FFF0A0'], [0.6, '#F5B820'], [1, '#D98A10']], 0.4, 0.35, 0.8) + lin('bc-sum-g', [[0, '#BFE2A6'], [1, '#6FAE58']]),
    shadow(32, 59, 28) +
    Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * 2 * Math.PI; return `<path d="M${r1(32 + 15 * Math.cos(t))} ${r1(22 + 15 * Math.sin(t))} L${r1(32 + 21 * Math.cos(t))} ${r1(22 + 21 * Math.sin(t))}" stroke="${YEL}" stroke-width="3.6" stroke-linecap="round"/>` }).join('') +
    `<circle cx="32" cy="22" r="11" fill="url(#bc-sun)" ${L}/>` +
    `<path d="M2 48 Q16 40 32 44 Q48 40 62 48 V57 H2 Z" fill="url(#bc-sum-g)" ${L}/>` +
    [[14, 48, CORAL], [30, 50, '#fff'], [48, 49, CORAL]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" ${Lw(1.2)}/><circle cx="${x}" cy="${y}" r=".9" fill="${YEL}"/>`).join('')),

  // зима: ёлка в снегу и снежинки
  winter: art('winter',
    lin('bc-fir', [[0, '#5FA868'], [1, '#2E6A3A']]),
    shadow(32, 59, 24) +
    `<ellipse cx="32" cy="55" rx="27" ry="4.5" fill="#fff" ${L}/>` +
    `<rect x="29" y="46" width="6" height="8" fill="#7A4520" ${Lw(2)}/>` +
    `<path d="M32 6 L44 22 H38 L49 34 H42 L54 47 H10 L22 34 H15 L26 22 H20 Z" fill="url(#bc-fir)" ${L}/>` +
    `<path d="M26 22 Q32 25 38 22 L32 9 Z M15 34 Q22 37 28 34 Q32 37 36 34 Q42 37 49 34 L42 34 Q36 31 32 30 Q26 31 22 34 Z M10 47 Q18 43 24 46 Q32 42 40 46 Q48 43 54 47 Z" fill="#fff" ${Lw(1.4)}/>` +
    ([[9, 12, 4], [54, 16, 3.6], [56, 32, 2.6], [7, 28, 2.6]] as const).map(([x, y, r]) =>
      `<path d="M${x - r} ${y} H${x + r} M${x - r * 0.5} ${r1(y - r * 0.87)} L${x + r * 0.5} ${r1(y + r * 0.87)} M${x + r * 0.5} ${r1(y - r * 0.87)} L${x - r * 0.5} ${r1(y + r * 0.87)}" stroke="#6FB3F0" stroke-width="1.8" stroke-linecap="round"/>`).join('')),

  // всегда: круговая стрелка вокруг солнца и луны
  always: art('always',
    rad('bc-alw-sun', [[0, '#FFF0A0'], [1, '#F5B820']]),
    shadow(32, 60, 18) +
    `<path d="M50.5 21.6 A22 22 0 1 0 53.6 38" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/>` +
    `<path d="M50.5 21.6 A22 22 0 1 0 53.6 38" stroke="${BLUE}" stroke-width="4.6" stroke-linecap="round" fill="none"/>` +
    `<path d="M44.4 18.6 L56.6 13.6 L55.4 26.8 Z" fill="${BLUE}" ${L}/>` +
    `<circle cx="25" cy="27" r="7.2" fill="url(#bc-alw-sun)" ${Lw(2)}/>` +
    [0, 1, 2, 3, 4, 5].map(i => { const t = (i / 6) * 2 * Math.PI; return `<path d="M${r1(25 + 9.4 * Math.cos(t))} ${r1(27 + 9.4 * Math.sin(t))} L${r1(25 + 11.6 * Math.cos(t))} ${r1(27 + 11.6 * Math.sin(t))}" stroke="#D98A10" stroke-width="2" stroke-linecap="round"/>` }).join('') +
    `<path d="M40 31 A8 8 0 1 0 43 44 A6.4 6.4 0 1 1 40 31 Z" fill="#FFF3C2" ${Lw(2)}/>`),

  // каждый день: лист календаря, в каждой клетке галочка
  everyday: art('everyday',
    lin('bc-cal-h', [[0, '#FF6A7E'], [1, '#B0102C']]) + lin('bc-cal-p', [[0, '#FFFFFF'], [1, '#EFE6D2']]),
    shadow(32, 60, 24) +
    `<rect x="7" y="11" width="50" height="46" rx="5" fill="url(#bc-cal-p)" ${L}/>` +
    `<path d="M7 24 V16 Q7 11 12 11 H52 Q57 11 57 16 V24 Z" fill="url(#bc-cal-h)" ${L}/>` +
    `<rect x="17" y="5" width="5" height="10" rx="2.4" fill="#C9C0B2" ${Lw(2)}/><rect x="42" y="5" width="5" height="10" rx="2.4" fill="#C9C0B2" ${Lw(2)}/>` +
    [0, 1, 2].flatMap(r => [0, 1, 2].map(c => {
      const x = 16 + c * 16, y = 32 + r * 9
      return `<path d="M${x - 4} ${y} l3 3 l6 -6" stroke="#3E8A2E" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
    })).join('')),

  // часто: три галочки в зелёных кружках
  often: art('often',
    rad('bc-oft', [[0, '#C8EBB0'], [0.6, '#7DB765'], [1, '#3E7A2E']], 0.4, 0.3, 0.8),
    shadow(32, 60, 26) +
    ([[14, 40], [32, 26], [50, 40]] as const).map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="11" fill="url(#bc-oft)" ${L}/><path d="M${x - 5} ${y} l3.6 4 l6.6 -7.6" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')),

  // сейчас: настенные часы с яркими стрелками и «тиком»
  now: art('now',
    rad('bc-now-f', [[0, '#FFFFFF'], [0.8, '#F6EFDF'], [1, '#D9CBAE']], 0.4, 0.35, 0.8),
    shadow(32, 60, 20) +
    `<circle cx="32" cy="33" r="24" fill="${BLUE}" ${L}/>` +
    `<circle cx="32" cy="33" r="19" fill="url(#bc-now-f)" ${Lw(1.6)}/>` +
    Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * 2 * Math.PI; return `<path d="M${r1(32 + 15 * Math.sin(t))} ${r1(33 - 15 * Math.cos(t))} L${r1(32 + 17 * Math.sin(t))} ${r1(33 - 17 * Math.cos(t))}" ${Lw(i % 3 ? 1.2 : 2.2)}/>` }).join('') +
    `<path d="M32 33 V19" ${Lw(2.6)}/><path d="M32 33 L42 38" stroke="${CORAL}" stroke-width="3.6" stroke-linecap="round"/><circle cx="32" cy="33" r="2.4" fill="${INK}"/>` +
    `<path d="M52 8 l3 -3 M57 14 l4 -1 M46 5 l0 -4" stroke="${YEL}" stroke-width="2.6" stroke-linecap="round"/>`),

  // давно: песочные часы и старая фотокарточка
  then: art('then',
    lin('bc-then-w', [[0, '#D9A066'], [1, '#8A5424']]) + lin('bc-then-ph', [[0, '#F0DCB4'], [1, '#B08654']]),
    shadow(30, 60, 26) +
    `<path d="M10 12 Q10 26 21 32 Q10 38 10 52 H32 Q32 38 21 32 Q32 26 32 12 Z" fill="#DDF0FF" fill-opacity=".8" ${L}/>` +
    `<path d="M14 18 H28 Q26 25 21 28 Q16 25 14 18 Z" fill="${YEL}"/>` +
    `<path d="M21 31 V44" stroke="${YEL}" stroke-width="1.4"/><path d="M12 51 Q21 41 30 51 Z" fill="${YEL}" ${Lw(1.2)}/>` +
    `<rect x="6" y="7" width="30" height="5.6" rx="2" fill="url(#bc-then-w)" ${L}/><rect x="6" y="51.4" width="30" height="5.6" rx="2" fill="url(#bc-then-w)" ${L}/>` +
    `<path d="M13 16 Q13 24 18 28" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
    `<g transform="rotate(10 47 40)"><rect x="35" y="26" width="24" height="28" rx="1" fill="#FBF6EA" ${L}/>` +
    `<rect x="38.4" y="29.4" width="17.2" height="16" fill="url(#bc-then-ph)" ${Lw(1.2)}/>` +
    `<circle cx="47" cy="35" r="3.2" fill="#8E6A40"/><path d="M41.4 45.4 Q47 37.6 52.6 45.4 Z" fill="#8E6A40"/></g>`),

  // я маленький: медвежонок в коралловом шарфике
  me_kid: portrait('me_kid', GOLD, ['#FFF6D6', '#F8DE9A'],
    `<path d="M10 66 Q12 51 32 51 Q52 51 54 66 Z" fill="url(#bc-fur)" ${L}/>` +
    cubHead(32, 31, 15, true) +
    `<path d="M18 46 Q32 54 46 46 L47 51 Q32 59.6 17 51 Z" fill="${CORAL}" ${Lw(2)}/>` +
    `<path d="M30 13.6 q-1 -4 3 -5 q-1 3 1 5" fill="${FUR}" ${Lw(1.6)}/>`, FUR_DEF),

  // я сейчас: взрослый Бомбора с чашкой кофе
  me_now: portrait('me_now', GOLD, ['#E9F4FF', '#B9D7F2'],
    `<path d="M6 66 Q8 46 32 46 Q56 46 58 66 Z" fill="url(#bc-fur)" ${L}/>` +
    cubHead(30, 27, 11.5, false) +
    `<path d="M17 40 Q30 47 43 40 L44 45 Q30 53 16 45 Z" fill="${CORAL}" ${Lw(2)}/>` +
    `<path d="M25 47 q-3 8 -1 14 l5 -1 q-1 -7 2 -12 Z" fill="${CORAL}" ${Lw(1.6)}/>` +
    `<g class="bc-cup">` + steam([[42, 41], [47, 40]], 7, '#fff', 1.8) +
    `<path d="M38 43 H51 V51 Q51 56 46 56 H43 Q38 56 38 51 Z" fill="${CREAM}" ${Lw(2)}/><path d="M51 45.6 q4.4 0 4.4 3.4 t-4.4 3.4" ${Lw(1.8)}/>` +
    `<ellipse cx="44.5" cy="43.6" rx="5.6" ry="1.2" fill="#6B3E1F"/></g>` +
    `<circle cx="38" cy="51" r="4.2" fill="${FUR}" ${Lw(2)}/>`, FUR_DEF),
}

export const PICS: Record<string, string> = pics

// ── QPICS: крупные цветные иконки ответов ──────────────────────────────────────

// «нет» — как PROP.no в saturday.ts
const NO = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#F7A8B5" ${L3}/><path d="M22 22l20 20M42 22l-20 20" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`

export const QPICS: Record<string, string> = {
  village: pics.village, city: pics.city, sea: pics.sea, summer: pics.summer, winter: pics.winter, always: pics.always,
  dog: pics.dog, cat: pics.cat, cow: pics.cow, bread: pics.bread, garden: pics.garden, ball: pics.ball, yard: pics.yard,
  dog_black: pics.dog,
  dog_white: dogIcon('dog_white', ['#FFFFFF', '#F1EDE6', '#BDB4A6'], '#D9D0C0', '#FFFFFF'),
  dog_red: dogIcon('dog_red', ['#F7B676', '#D9772E', '#9E4A16'], '#A9521A', '#F8D8B0'),
  cheese: BASE_ICONS.cheese,
  sleep: PT.pt_bed,
  feet: pics.feet,

  // автобус
  bus: art('bus',
    lin('bc-bus', [[0, '#FFD45A'], [1, '#D99A10']]),
    shadow(32, 58, 28) +
    `<rect x="4" y="14" width="56" height="36" rx="7" fill="url(#bc-bus)" ${L}/>` +
    [8, 20, 32].map(x => `<rect x="${x}" y="19" width="9" height="11" rx="1.6" fill="#8CC8F5" ${Lw(1.8)}/>`).join('') +
    `<rect x="45" y="19" width="10" height="25" rx="1.6" fill="#8CC8F5" ${Lw(1.8)}/><path d="M50 19 V44" ${Lw(1.4)}/>` +
    `<path d="M5 36 H44" stroke="${CORAL}" stroke-width="3.4"/>` +
    `<circle cx="56" cy="44" r="2" fill="#FFF3C2" ${Lw(1.2)}/>` +
    `<circle cx="16" cy="50" r="6" fill="#3A3330" ${L}/><circle cx="16" cy="50" r="2.2" fill="#C9C0B2"/>` +
    `<circle cx="47" cy="50" r="6" fill="#3A3330" ${L}/><circle cx="47" cy="50" r="2.2" fill="#C9C0B2"/>` +
    `<path d="M9 17 H40" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>`),

  // поезд
  train: art('train',
    lin('bc-trn', [[0, '#FF6A7E'], [1, '#A80E28']]),
    shadow(32, 58, 29) +
    `<path d="M2 56 H62" ${Lw(2.4)}/>` +
    `<rect x="3" y="20" width="27" height="28" rx="4" fill="url(#bc-trn)" ${L}/>` +
    `<path d="M33 48 V20 H50 Q61 22 61 36 V48 Z" fill="url(#bc-trn)" ${L}/>` +
    `<path d="M30 40 H33" ${Lw(2.4)}/>` +
    [7, 17].map(x => `<rect x="${x}" y="25" width="8" height="9" rx="1.4" fill="#8CC8F5" ${Lw(1.6)}/>`).join('') +
    `<rect x="37" y="25" width="8" height="9" rx="1.4" fill="#8CC8F5" ${Lw(1.6)}/><path d="M49 25 H51 Q57 27 57.6 34 H49 Z" fill="#8CC8F5" ${Lw(1.6)}/>` +
    `<path d="M4 39 H29 M34 39 H60" stroke="${CREAM}" stroke-width="2.6"/>` +
    [10, 23, 40, 53].map(x => `<circle cx="${x}" cy="50" r="4.4" fill="#3A3330" ${Lw(2)}/><circle cx="${x}" cy="50" r="1.5" fill="#C9C0B2"/>`).join('')),

  grandma: pics.grandma,
  alarm: pics.alarm,
  school: pics.school,
  book: pics.book,
  clock7: clock(7), clock8: clock(8), clock6: clock(6),
  tea: BASE_ICONS.tea, coffee: BASE_ICONS.coffee, milk: BASE_ICONS.milk,
  no: NO,

  // мяча нет: бледный мяч в красном перечёркнутом круге
  ball_none: art('ball_none',
    rad('bc-baln', [[0, '#FFD0D0'], [0.6, '#E58A9A'], [1, '#B85A6A']], 0.36, 0.3, 0.85),
    shadow(32, 60, 18) +
    `<g opacity=".55">${ballFig(32, 32, 16, 'url(#bc-baln)')}</g>` +
    `<circle cx="32" cy="32" r="24" stroke="${INK}" stroke-width="8.4"/><circle cx="32" cy="32" r="24" stroke="${CORAL}" stroke-width="5"/>` +
    `<path d="M15 15 L49 49" stroke="${INK}" stroke-width="8.4" stroke-linecap="round"/><path d="M15 15 L49 49" stroke="${CORAL}" stroke-width="5" stroke-linecap="round"/>`),

  // часы и много дел: часы поверх стопки листов со списком
  clock_busy: art('clock_busy',
    rad('bc-cb-f', [[0, '#FFFFFF'], [0.8, '#F6EFDF'], [1, '#D9CBAE']], 0.4, 0.35, 0.8),
    shadow(34, 60, 26) +
    `<rect x="30" y="10" width="28" height="36" rx="2" fill="#EFE6D2" ${L} transform="rotate(8 44 28)"/>` +
    `<rect x="27" y="12" width="28" height="40" rx="2" fill="#FFFFFF" ${L}/>` +
    [20, 28, 36, 44].map((y, i) => `<path d="M31 ${y} l2 2 l3.6 -3.6" stroke="${i < 2 ? '#3E8A2E' : '#C9C0B2'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 ${y} H51" stroke="#B9AE9A" stroke-width="2.4" stroke-linecap="round"/>`).join('') +
    `<circle cx="20" cy="38" r="16" fill="${CORAL}" ${L}/><circle cx="20" cy="38" r="12" fill="url(#bc-cb-f)" ${Lw(1.4)}/>` +
    `<path d="M20 38 V29" ${Lw(2.4)}/><path d="M20 38 L26 41" stroke="${CORAL}" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="38" r="2" fill="${INK}"/>` +
    `<path d="M3 24 l3 3 M8 19 l1 4" stroke="${YEL}" stroke-width="2.4" stroke-linecap="round"/>`),

  mount: PW.mta,
}

// ── SHUTTER: сцены «раньше / теперь», 360×240, земля/пол на y≈188 ───────────────

const SV = (defs: string, body: string) =>
  `<svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMax slice" fill="none" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`
const skyDef = (id: string, a = '#A6D8FF', b = '#FFF6DC') => lin(id, [[0, a], [1, b]])
const SKY = (id: string) => `<rect width="360" height="240" fill="url(#${id})"/>`
const SUN = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="18" fill="${YEL}" ${L3}/><circle cx="${x - 6}" cy="${y - 6}" r="5" fill="#FFF0A0" opacity=".8"/>`
const cloud = (x: number, y: number, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 q2 -14 18 -10 q8 -12 22 -4 q14 -2 14 14 Z" fill="#fff" ${Lw(2.4)}/>`
const HILLS = `<path d="M-4 154 Q60 116 130 146 Q200 114 270 144 Q320 126 364 146 V200 H-4 Z" fill="#A9D48F" ${L3}/>`
const GRASS = `<path d="M-4 190 Q180 180 364 190 V244 H-4 Z" fill="#8CC070" ${L3}/>` +
  [[30, 214], [96, 230], [176, 206], [250, 226], [320, 210]].map(([x, y]) => `<path d="M${x} ${y} l3 -8 l3 8 l3 -6 l3 6" stroke="#5E9A48" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
const PAVE = `<rect x="-4" y="188" width="368" height="56" fill="#D9D3C8" ${L3}/><path d="M-4 200 H364" stroke="#B8B0A2" stroke-width="3"/>` +
  [40, 110, 180, 250, 320].map(x => `<path d="M${x} 200 L${x - 14} 244" stroke="#C4BCAE" stroke-width="2.4"/>`).join('')
const FLOOR = (c = '#D9A066', d = '#B07A44') => `<rect x="-4" y="188" width="368" height="56" fill="${c}" ${L3}/>` +
  [212, 236].map(y => `<path d="M-4 ${y} H364" stroke="${d}" stroke-width="2"/>`).join('') +
  [60, 150, 240, 330].map((x, i) => `<path d="M${x + (i % 2) * 30} 188 V212 M${x - 40} 212 V236" stroke="${d}" stroke-width="2"/>`).join('')

// дерево: обводка всех кругов кроны снизу, заливка сверху — один силуэт без внутренних швов
const tree = (x: number, y: number, s = 1, cls = 'bc-sh-sway', apples = false) => {
  const cr: [number, number, number][] = [[-24, -72, 24], [22, -74, 24], [0, -96, 28], [-4, -64, 22]]
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0 L-5 -62 Q0 -66 5 -62 L8 0 Z" fill="#9A5A2A" ${L3}/>` +
    `<g class="${cls}">` + cr.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#7DB765" stroke="${INK}" stroke-width="6"/>`).join('') +
    cr.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#7DB765"/>`).join('') +
    `<circle cx="-8" cy="-100" r="12" fill="#A6D88E" opacity=".7"/><circle cx="-28" cy="-78" r="8" fill="#A6D88E" opacity=".6"/>` +
    (apples ? [[-20, -64], [14, -80], [4, -104], [24, -62]].map(([ax, ay]) => `<circle cx="${ax}" cy="${ay}" r="5" fill="${CORAL}" ${Lw(2)}/>`).join('') : '') +
    `</g></g>`
}
// фигурка из иконки 64×64, поставленная низом на (x, y) с масштабом s
const put = (body: string, x: number, y: number, s: number) => `<g transform="translate(${r1(x - 32 * s)} ${r1(y - 58 * s)}) scale(${s})">${body}</g>`
const fence = (x0: number, x1: number, top: number, bottom: number, fill = CREAM) => {
  let s = `<path d="M${x0} ${top + 14} H${x1} M${x0} ${bottom - 14} H${x1}" ${Lw(4)}/>`
  for (let x = x0; x < x1 - 4; x += 18) s += `<path d="M${x} ${bottom} V${top + 6} l6 -8 l6 8 V${bottom} Z" fill="${fill}" ${Lw(2.6)}/>`
  return s
}
const block = (x: number, top: number, w: number, fill: string, seed = 0) => {
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${200 - top}" fill="${fill}" ${L3}/>`
  const cols = Math.floor((w - 10) / 16)
  for (let r = 0; top + 12 + r * 22 < 180; r++) for (let c = 0; c < cols; c++) {
    const k = (r * 7 + c * 3 + seed) % 5
    s += `<rect class="${k === 1 ? 'bc-sh-blink' : ''}" x="${x + 8 + c * 16}" y="${top + 12 + r * 22}" width="9" height="12" rx="1.4" fill="${k === 0 || k === 1 ? '#FFE08A' : '#E6F2FF'}" ${Lw(2)}/>`
  }
  return s
}
const henS = (fill = '#D98440', wing = '#9E5220') => henFig(fill, wing, 'bc-sh-peck')
const waves = (y: number) => `<g class="bc-sh-waves" stroke="#BFE3FF" stroke-width="3" stroke-linecap="round">` +
  [0, 1].map(i => `<path d="M${-40 + i * 12} ${y + i * 16} ${Array.from({ length: 22 }, () => 'q10 -6 20 0').join(' ')}"/>`).join('') + `</g>`
const smoke = (x: number, y: number) => `<g class="bc-sh-smoke">` + [0, 1, 2].map(i => `<circle cx="${x + (i % 2) * 6}" cy="${y - i * 14}" r="${6 + i * 2}" fill="#fff" opacity=".85" ${Lw(2)}/>`).join('') + `</g>`
const cup = (x: number, y: number) => `<g transform="translate(${x} ${y})"><g class="bc-sh-steam">${steam([[8, -6], [18, -8]], 18, '#fff', 3.4)}</g>` +
  `<path d="M0 -4 H26 V8 Q26 18 16 18 H10 Q0 18 0 8 Z" fill="${CREAM}" ${L3}/><path d="M26 0 q9 0 9 7 t-9 7" ${L3}/><ellipse cx="13" cy="-3" rx="11" ry="2.4" fill="#6B3E1F"/></g>`

type Pup = { mood: string; pose: string; left: number; bottom: number; h: number }
export const SHUTTER: Record<'live' | 'play' | 'love' | 'pet' | 'read' | 'study', {
  then: string; now: string; thenFg?: string; nowFg?: string; thenPup: Pup; nowPup: Pup
}> = {
  // жил: деревня — город
  live: {
    then: SV(skyDef('bc-lv-t'),
      SKY('bc-lv-t') + SUN(306, 44) + cloud(160, 52) + HILLS +
      smoke(88, 60) +
      `<rect x="78" y="74" width="16" height="36" fill="${WOOD}" ${L3}/>` +
      `<rect x="20" y="108" width="90" height="82" fill="#FFF1D2" ${L3}/>` +
      `<path d="M8 112 L65 64 L122 112 Z" fill="#E0683A" ${L3}/>` +
      `<path d="M24 100 H106 M40 86 H90 M54 74 H76" stroke="#9E3A18" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>` +
      `<path d="M36 190 V150 Q46 140 56 150 V190 Z" fill="#9A5A2A" ${L3}/>` +
      `<rect x="70" y="128" width="28" height="24" rx="2" fill="#8CC8F5" ${L3}/><path d="M84 128 V152 M70 140 H98" ${Lw(2.4)}/>` +
      fence(124, 260, 146, 196) +
      tree(310, 194, 1, 'bc-sh-sway', true) +
      GRASS +
      put(henS(), 224, 218, 0.9) + put(henFig('#F3E8D4', '#C9B9A0'), 270, 226, 0.8)),
    now: SV(skyDef('bc-lv-n', '#86C8FF', '#E6F4FF'),
      SKY('bc-lv-n') + SUN(306, 44) + cloud(150, 40, 0.8) +
      `<rect x="-4" y="140" width="368" height="40" fill="${BLUE}" ${L3}/>` + waves(150) +
      block(-6, 52, 64, '#F2A08E', 1) + block(56, 86, 58, '#FBDD8A', 2) + block(112, 120, 48, '#9CC6EE', 3) +
      block(282, 70, 52, '#9CC6EE', 4) + block(330, 40, 40, '#F2A08E', 0) +
      PAVE +
      `<path d="M344 200 V96" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M344 200 V96" stroke="#4A5866" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M344 98 q0 -12 -14 -12" ${L3}/><path d="M340 86 H318 L322 96 H336 Z" fill="#4A5866" ${L3}/>` +
      `<ellipse class="bc-sh-glow" cx="329" cy="104" rx="16" ry="8" fill="#FFE08A" opacity=".6"/>` +
      `<rect x="334" y="196" width="20" height="6" rx="2" fill="#4A5866" ${Lw(2.4)}/>`),
    thenPup: { mood: 'cheer', pose: 'jump', left: 36, bottom: 7, h: 44 },
    nowPup: { mood: 'happy', pose: 'wave', left: 66, bottom: 7, h: 62 },
  },

  // играл: деревенский двор — городской двор
  play: {
    then: SV(skyDef('bc-pl-t'),
      SKY('bc-pl-t') + SUN(60, 40) + cloud(220, 46) + HILLS +
      fence(-4, 364, 120, 194, '#E2B07A') +
      tree(46, 196, 0.95, 'bc-sh-sway', true) +
      GRASS +
      `<ellipse class="bc-sh-bshadow" cx="62" cy="222" rx="14" ry="3.6" fill="#3A2412" opacity=".25"/>` +
      `<g class="bc-sh-bounce">${ballFig(62, 206, 14, CORAL)}</g>` +
      [[210, 214], [250, 222], [300, 212]].map(([x, y]) => `<path d="M${x} ${y} V${y - 12}" stroke="#4E8A3A" stroke-width="2.4"/><circle cx="${x}" cy="${y - 14}" r="5" fill="${YEL}" ${Lw(2)}/><circle cx="${x}" cy="${y - 14}" r="2" fill="#C98A12"/>`).join('')),
    now: SV(skyDef('bc-pl-n', '#86C8FF', '#E6F4FF'),
      SKY('bc-pl-n') + cloud(60, 40, 0.8) +
      block(-6, 30, 80, '#F2A08E', 1) + block(72, 70, 70, '#FBDD8A', 2) + block(200, 50, 76, '#9CC6EE', 3) + block(274, 24, 92, '#F2A08E', 4) +
      `<path d="M-4 160 H364" ${Lw(4)}/>` + Array.from({ length: 21 }, (_, i) => `<path d="M${i * 18} 160 V194" ${Lw(3)}/>`).join('') +
      `<rect x="-4" y="188" width="368" height="56" fill="#E57B5A" ${L3}/>` +
      `<path d="M-4 202 H364" stroke="#C9603E" stroke-width="2.4"/>` +
      `<g transform="translate(36 196)"><rect x="-22" y="-26" width="44" height="26" rx="3" fill="#C9C0B2" ${L3}/></g>` +
      tree(36, 170, 0.6, 'bc-sh-sway') +
      `<rect x="296" y="160" width="64" height="12" rx="3" fill="${WOOD}" ${L3}/><rect x="296" y="176" width="64" height="12" rx="3" fill="${WOOD}" ${L3}/>` +
      `<path d="M304 188 V214 M352 188 V214" stroke="#4A5866" stroke-width="5" stroke-linecap="round"/>` +
      `<ellipse class="bc-sh-bshadow" cx="330" cy="226" rx="13" ry="3.4" fill="#3A2412" opacity=".25"/>` +
      `<g class="bc-sh-roll">${ballFig(330, 212, 13, CORAL)}</g>`),
    thenPup: { mood: 'cheer', pose: 'jump', left: 36, bottom: 7, h: 44 },
    nowPup: { mood: 'happy', pose: 'point', left: 64, bottom: 7, h: 62 },
  },

  // любил: море с ведёрком и замком — море с зонтом и шезлонгом
  love: {
    then: SV(skyDef('bc-lo-t', '#8CC8F5', '#E6F6FF'),
      SKY('bc-lo-t') + SUN(300, 44) + cloud(120, 50) +
      `<rect x="-4" y="140" width="368" height="44" fill="${BLUE}" ${L3}/>` + waves(152) +
      `<path d="M-4 182 Q180 172 364 182 V244 H-4 Z" fill="#F3D9A4" ${L3}/>` +
      `<g transform="translate(10 212)"><rect x="0" y="-24" width="52" height="24" fill="#E9C77C" ${L3}/>` +
      `<rect x="4" y="-50" width="16" height="26" fill="#E9C77C" ${L3}/><rect x="32" y="-50" width="16" height="26" fill="#E9C77C" ${L3}/>` +
      `<path d="M4 -50 v-6 h4 v6 m4 0 v-6 h4 v6 M32 -50 v-6 h4 v6 m4 0 v-6 h4 v6" ${Lw(2.4)}/>` +
      `<path d="M20 -2 V-14 Q26 -20 32 -14 V-2 Z" fill="#B8945A" ${Lw(2.4)}/><path d="M12 -64 V-50" ${Lw(2.4)}/><path d="M12 -64 l10 4 l-10 4" fill="${CORAL}" ${Lw(2)}/></g>` +
      `<g transform="translate(70 222)"><path d="M0 -26 H26 L22 0 H4 Z" fill="${CORAL}" ${L3}/><path d="M2 -26 Q13 -42 24 -26" ${Lw(2.4)}/><path d="M1 -18 H25" stroke="#fff" stroke-width="2.4" opacity=".6"/></g>` +
      `<path d="M100 224 L106 200" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/><path d="M102 202 q2 -10 10 -8 q0 8 -8 10 Z" fill="${YEL}" ${Lw(2)}/>` +
      `<circle cx="230" cy="214" r="4" fill="#F7A8B5" ${Lw(1.6)}/><path d="M300 222 q6 -8 12 0 Z" fill="#fff" ${Lw(1.6)}/>`),
    now: SV(skyDef('bc-lo-n', '#7CC0F5', '#E6F6FF'),
      SKY('bc-lo-n') + SUN(300, 44) + cloud(70, 40, 0.8) +
      `<g class="bc-sh-gull"><path d="M150 64 q8 -8 14 0 q6 -8 14 0" ${L3}/></g>` +
      `<rect x="-4" y="140" width="368" height="44" fill="${BLUE}" ${L3}/>` + waves(152) +
      `<path d="M-4 182 Q180 172 364 182 V244 H-4 Z" fill="#F3D9A4" ${L3}/>` +
      `<g transform="translate(360 220) scale(.8) translate(-360 -220)"><path d="M312 222 L300 92" ${Lw(4)}/>` +
      `<path d="M240 112 Q296 52 356 92 Z" fill="${CORAL}" ${L3}/>` +
      `<path d="M268 102 Q296 52 300 92 Z M316 92 Q300 54 334 94 Z" fill="#fff" ${Lw(2.4)}/>` +
      `<path d="M262 216 L272 196 H342 L352 216 M272 196 L262 176" ${Lw(3.6)}/>` +
      `<path d="M262 178 L276 198 H340 L346 192" stroke="#1B5FB0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M262 178 L276 198 H340 L346 192" stroke="#fff" stroke-width="2" stroke-dasharray="8 8" stroke-linecap="round"/></g>` +
      `<path d="M18 224 L40 204 H104 L82 224 Z" fill="${YEL}" ${L3}/><path d="M32 224 L54 204 M46 224 L68 204 M74 224 L96 204" stroke="${CORAL}" stroke-width="5"/><path d="M18 224 L40 204 H104 L82 224 Z" ${L3}/>`),
    thenPup: { mood: 'cheer', pose: 'wave', left: 40, bottom: 7, h: 44 },
    nowPup: { mood: 'happy', pose: 'rest', left: 63, bottom: 7, h: 62 },
  },

  // была собака у будки — теперь кот на подоконнике
  pet: {
    then: SV(skyDef('bc-pe-t'),
      SKY('bc-pe-t') + SUN(300, 40) + cloud(180, 44) + HILLS +
      fence(150, 364, 136, 194) +
      GRASS +
      `<g transform="translate(2 198) scale(.9)"><rect x="4" y="-66" width="76" height="66" fill="${WOOD}" ${L3}/>` +
      `<path d="M-6 -62 L42 -100 L90 -62 Z" fill="${CORAL}" ${L3}/>` +
      `<path d="M26 0 V-30 Q42 -50 58 -30 V0 Z" fill="#3A2412" ${L3}/>` +
      `<path d="M10 -50 H22 M62 -50 H74 M10 -16 H20 M64 -16 H74" stroke="#9A5A2A" stroke-width="2.4" stroke-linecap="round"/>` +
      `<ellipse cx="42" cy="6" rx="16" ry="5" fill="${CREAM}" ${L3}/><ellipse cx="42" cy="4" rx="10" ry="2" fill="#C98B4A"/></g>` +
      put(dogFig({ body: '#3A3534', head: '#3A3534', ear: '#1E1A19', muzzle: '#77706B', dark: true }, 'bc-sh-wag'), 92, 222, .9)),
    now: SV(lin('bc-pe-n', [[0, '#FFF1DA'], [1, '#F6DDB8']]) + skyDef('bc-pe-nsky', '#86C8FF', '#E6F4FF'),
      `<rect width="360" height="240" fill="url(#bc-pe-n)"/>` +
      Array.from({ length: 9 }, (_, i) => `<path d="M${i * 44 + 10} 0 V188" stroke="#F0CFA0" stroke-width="10" opacity=".5"/>`).join('') +
      `<g transform="translate(356 158) scale(.85) translate(-356 -158)"><rect x="262" y="36" width="92" height="112" rx="4" fill="url(#bc-pe-nsky)" ${L3}/>` +
      `<rect x="270" y="98" width="18" height="50" fill="#9CC6EE" ${Lw(2)}/><rect x="292" y="80" width="22" height="68" fill="#F2A08E" ${Lw(2)}/><rect x="318" y="106" width="20" height="42" fill="#FBDD8A" ${Lw(2)}/>` +
      `<path d="M308 36 V148 M262 92 H354" ${L3}/>` +
      `<rect x="252" y="146" width="112" height="12" rx="3" fill="${CREAM}" ${L3}/></g>` +
      `<g transform="translate(20 70)"><rect width="66" height="50" rx="4" fill="${WOOD}" ${L3}/><rect x="8" y="8" width="50" height="34" fill="#BFE2A6" ${Lw(2)}/><circle cx="44" cy="18" r="5" fill="${YEL}"/><path d="M8 42 L24 24 L36 34 L46 28 L58 42 Z" fill="#7DB765" ${Lw(2)}/></g>` +
      `<g transform="translate(36 188)"><path d="M-14 0 L-18 -34 H18 L14 0 Z" fill="${CORAL}" ${L3}/><path d="M0 -34 Q-24 -60 -10 -80 M0 -34 Q4 -70 18 -84 M0 -34 Q20 -50 28 -66" stroke="#4E8A3A" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-10 -80 q-12 -6 -14 4 q8 4 14 -4 Z M18 -84 q-2 -12 10 -12 q2 10 -10 12 Z M28 -66 q8 -8 14 0 q-8 6 -14 0 Z M-4 -56 q-12 -2 -12 8 q10 2 12 -8 Z" fill="#7DB765" ${Lw(2)}/></g>` +
      FLOOR() +
      `<g transform="translate(356 158) scale(.85) translate(-356 -158)"><g transform="translate(276 92)">${catFig({ body: '#EE9636', head: '#EE9636', belly: '#FFE6C8', stripe: '#B5601A' }, 'bc-sh-tail')}</g></g>`),
    nowFg: undefined,
    thenPup: { mood: 'happy', pose: 'wave', left: 40, bottom: 7, h: 42 },
    nowPup: { mood: 'happy', pose: 'point', left: 62, bottom: 7, h: 62 },
  },

  // читал: книги стопкой на ковре у лампы — одна книга и кофе
  read: {
    then: SV(lin('bc-rd-t', [[0, '#FCE9C6'], [1, '#F2D29C']]),
      `<rect width="360" height="240" fill="url(#bc-rd-t)"/>` +
      Array.from({ length: 8 }, (_, r) => Array.from({ length: 10 }, (_, c) => `<circle cx="${c * 40 + (r % 2) * 20 + 10}" cy="${r * 24 + 12}" r="3" fill="#E9B862" opacity=".5"/>`).join('')).join('') +
      `<g transform="translate(240 40)"><rect width="80" height="96" rx="4" fill="#8CC8F5" ${L3}/><path d="M40 0 V96 M0 48 H80" ${L3}/><circle cx="58" cy="24" r="10" fill="#FFF3C2"/></g>` +
      FLOOR() +
      `<ellipse cx="150" cy="214" rx="136" ry="20" fill="${CORAL}" ${L3}/><ellipse cx="150" cy="214" rx="116" ry="14" fill="none" stroke="${YEL}" stroke-width="3" stroke-dasharray="10 6"/>` +
      `<ellipse class="bc-sh-glow" cx="38" cy="70" rx="34" ry="30" fill="#FFE08A" opacity=".5"/>` +
      `<path d="M38 82 V206" ${Lw(5)}/><ellipse cx="38" cy="208" rx="16" ry="4" fill="#4A3A2A" ${L3}/>` +
      `<path d="M18 82 L26 50 H50 L58 82 Z" fill="${YEL}" ${L3}/>` +
      `<g transform="translate(44 230) scale(1.05)">${booksFig([[-12, 0, 58, '#3A7FCC', '#0E3F7D'], [-24, 4, 52, '#7DB765', '#3E6A2E'], [-36, -2, 56, YEL, '#9A6A08'], [-48, 6, 48, CORAL, '#7A0A1E']], 12)}</g>`),
    now: SV(lin('bc-rd-n', [[0, '#E6F2EE'], [1, '#CFE4DC']]),
      `<rect width="360" height="240" fill="url(#bc-rd-n)"/>` +
      `<g transform="translate(40 40)"><rect width="80" height="96" rx="4" fill="#8CC8F5" ${L3}/><path d="M40 0 V96 M0 48 H80" ${L3}/></g>` +
      `<g transform="translate(250 50)"><rect width="54" height="40" rx="3" fill="${CREAM}" ${L3}/><rect x="7" y="7" width="40" height="26" fill="#F6A898"/><circle cx="20" cy="20" r="6" fill="${YEL}"/></g>` +
      FLOOR('#C98B4A', '#A86E35') +
      `<g transform="translate(356 220) scale(.85) translate(-356 -220)"><rect x="262" y="164" width="88" height="10" rx="3" fill="#7A5430" ${L3}/><path d="M272 174 L266 220 M340 174 L346 220" ${Lw(5)}/>` +
      `<g transform="translate(270 164)"><rect x="0" y="-9" width="40" height="9" rx="1.6" fill="${BLUE}" ${L3}/><rect x="33" y="-7.2" width="5" height="5.4" fill="${CREAM}"/></g>` +
      cup(318, 146) + '</g>' +
      `<g transform="translate(30 188)"><path d="M-12 0 L-16 -30 H16 L12 0 Z" fill="#F5F0E6" ${L3}/><path d="M0 -30 Q-18 -60 -6 -76 M0 -30 Q14 -58 22 -70" stroke="#4E8A3A" stroke-width="4" stroke-linecap="round"/><path d="M-6 -76 q-12 -6 -12 6 q8 2 12 -6 Z M22 -70 q4 -12 14 -6 q-6 8 -14 6 Z M-6 -50 q-12 -2 -12 8 q10 2 12 -8 Z" fill="#7DB765" ${Lw(2)}/></g>`),
    thenPup: { mood: 'happy', pose: 'rest', left: 40, bottom: 7, h: 44 },
    nowPup: { mood: 'think', pose: 'rest', left: 62, bottom: 7, h: 62 },
  },

  // учился: парта и доска — рабочий стол с ноутбуком
  study: {
    then: SV(lin('bc-st-t', [[0, '#EAF2DA'], [1, '#D6E6BE']]),
      `<rect width="360" height="240" fill="url(#bc-st-t)"/>` +
      `<rect x="130" y="34" width="190" height="96" rx="4" fill="${WOOD}" ${L3}/><rect x="140" y="42" width="170" height="80" fill="#2E5A44" ${Lw(2)}/>` +
      `<path d="M160 86 L178 70 L196 86 Z M164 86 V106 H192 V86" stroke="#E9F2E6" stroke-width="2.4" stroke-linejoin="round" opacity=".8"/><circle cx="214" cy="66" r="8" stroke="#E9F2E6" stroke-width="2.4" opacity=".8"/>` +
      `<path d="M250 70 q20 -10 40 0" stroke="#E9F2E6" stroke-width="5" stroke-linecap="round" opacity=".25"/>` +
      `<rect x="126" y="128" width="198" height="8" rx="2" fill="#A86E35" ${L3}/><rect x="270" y="122" width="16" height="5" rx="1.4" fill="#fff" ${Lw(1.6)}/>` +
      `<g transform="translate(60 64)"><circle r="24" fill="${CREAM}" ${L3}/>` +
      Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * 2 * Math.PI; return `<circle cx="${r1(18 * Math.sin(t))}" cy="${r1(-18 * Math.cos(t))}" r="${i % 3 ? 1.2 : 2}" fill="${INK}"/>` }).join('') +
      `<path d="M0 0 L8 6" ${Lw(3.4)}/><path class="bc-sh-tick" d="M0 0 V-16" stroke="${CORAL}" stroke-width="2.4" stroke-linecap="round"/><circle r="3" fill="${INK}"/></g>` +
      FLOOR('#C9A27A', '#A47E58') +
      `<g transform="translate(4 20) scale(.88)"><path d="M0 148 L96 140 L98 150 L2 158 Z" fill="#E2B07A" ${L3}/>` +
      `<rect x="6" y="156" width="88" height="26" fill="#A86E35" ${L3}/>` +
      `<path d="M14 182 V226 M86 182 V226" stroke="#4A5866" stroke-width="6" stroke-linecap="round"/>` +
      `<rect x="40" y="134" width="26" height="8" rx="1" fill="${BLUE}" ${Lw(2)}/><path d="M74 140 L90 136" stroke="${YEL}" stroke-width="4" stroke-linecap="round"/></g>`),
    now: SV(lin('bc-st-n', [[0, '#EEF3F8'], [1, '#D8E2EE']]) + skyDef('bc-st-nsky', '#86C8FF', '#E6F4FF'),
      `<rect width="360" height="240" fill="url(#bc-st-n)"/>` +
      `<g transform="translate(26 34)"><rect width="100" height="100" rx="4" fill="url(#bc-st-nsky)" ${L3}/>` +
      `<rect x="10" y="50" width="20" height="50" fill="#9CC6EE" ${Lw(2)}/><rect x="36" y="30" width="24" height="70" fill="#F2A08E" ${Lw(2)}/><rect x="66" y="56" width="24" height="44" fill="#FBDD8A" ${Lw(2)}/>` +
      `<path d="M50 0 V100 M0 50 H100" ${L3}/></g>` +
      `<g transform="translate(300 40)"><path d="M0 0 H40 V30 H0 Z" fill="${CREAM}" ${L3}/><path d="M6 24 L14 12 L22 18 L28 8 L34 24" stroke="${BLUE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      FLOOR('#B9A58C', '#9C8870') +
      `<g transform="translate(364 222) scale(.8) translate(-364 -222)"><rect x="240" y="152" width="124" height="10" rx="3" fill="#E2B07A" ${L3}/><path d="M250 162 V222 M356 162 V222" ${Lw(6)}/>` +
      `<g transform="translate(262 152)"><path d="M4 -46 H62 Q66 -46 66 -42 V-6 H0 V-42 Q0 -46 4 -46 Z" fill="#3A4452" ${L3}/>` +
      `<rect class="bc-sh-glow2" x="5" y="-41" width="56" height="31" rx="1.4" fill="#8CC8F5"/>` +
      `<rect x="10" y="-36" width="22" height="6" rx="1.4" fill="#fff" opacity=".8"/><rect x="10" y="-26" width="40" height="4" rx="1.4" fill="#fff" opacity=".6"/><rect x="10" y="-19" width="30" height="4" rx="1.4" fill="#fff" opacity=".6"/>` +
      `<path d="M-8 -4 H74 L70 0 H-4 Z" fill="#C9D2DC" ${L3}/></g>` +
      '</g>'),
    thenPup: { mood: 'happy', pose: 'point', left: 40, bottom: 7, h: 44 },
    nowPup: { mood: 'guide', pose: 'point', left: 60, bottom: 7, h: 62 },
  },
}

export const SHUTTER_CSS = `
.bc-sh .bc-sh-sway, .bc-sh .bc-sh-wag, .bc-sh .bc-sh-tail, .bc-sh .bc-sh-peck, .bc-sh .bc-sh-bounce, .bc-sh .bc-sh-roll,
.bc-sh .bc-sh-bshadow, .bc-sh .bc-sh-smoke > *, .bc-sh .bc-sh-steam > *, .bc-sh .bc-sh-tick { transform-box: fill-box; }
.bc-sh.on .bc-sh-sway { transform-origin: 50% 100%; animation: bc-sh-sway 3.2s ease-in-out infinite alternate; }
@keyframes bc-sh-sway { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg); } }
.bc-sh.on .bc-sh-smoke > *, .bc-sh.on .bc-sh-steam > * { transform-origin: 50% 100%; animation: bc-sh-rise 3s ease-out infinite; opacity: 0; }
.bc-sh.on .bc-sh-smoke > :nth-child(2), .bc-sh.on .bc-sh-steam > :nth-child(2) { animation-delay: 1s; }
.bc-sh.on .bc-sh-smoke > :nth-child(3) { animation-delay: 2s; }
@keyframes bc-sh-rise { 0% { transform: translateY(10px) scale(.6); opacity: 0; } 30% { opacity: .9; } 100% { transform: translateY(-16px) scale(1.15); opacity: 0; } }
.bc-sh.on .bc-sh-waves { animation: bc-sh-waves 2.6s ease-in-out infinite alternate; }
@keyframes bc-sh-waves { from { transform: translateX(-10px); } to { transform: translateX(10px); } }
.bc-sh.on .bc-sh-bounce { animation: bc-sh-bounce .9s cubic-bezier(.3,0,.7,1) infinite alternate; }
@keyframes bc-sh-bounce { from { transform: translateY(0); } to { transform: translateY(-30px); } }
.bc-sh.on .bc-sh-bshadow { transform-origin: 50% 50%; animation: bc-sh-bshadow .9s cubic-bezier(.3,0,.7,1) infinite alternate; }
@keyframes bc-sh-bshadow { from { transform: scale(1); } to { transform: scale(.6); opacity: .12; } }
.bc-sh.on .bc-sh-roll { transform-origin: 50% 50%; animation: bc-sh-roll 2.4s ease-in-out infinite alternate; }
@keyframes bc-sh-roll { from { transform: translateX(-6px) rotate(-40deg); } to { transform: translateX(6px) rotate(40deg); } }
.bc-sh.on .bc-sh-wag { transform-origin: 0% 100%; animation: bc-sh-wag .32s ease-in-out infinite alternate; }
@keyframes bc-sh-wag { from { transform: rotate(-14deg); } to { transform: rotate(16deg); } }
.bc-sh.on .bc-sh-tail { transform-origin: 0% 0%; animation: bc-sh-tail 1.8s ease-in-out infinite alternate; }
@keyframes bc-sh-tail { from { transform: rotate(8deg); } to { transform: rotate(-12deg); } }
.bc-sh.on .bc-sh-peck { transform-origin: 80% 100%; animation: bc-sh-peck 1.6s ease-in-out infinite; }
@keyframes bc-sh-peck { 0%, 55%, 100% { transform: rotate(0); } 70% { transform: rotate(-28deg); } 80% { transform: rotate(-20deg); } }
.bc-sh.on .bc-sh-glow { animation: bc-sh-glow 2.6s ease-in-out infinite alternate; }
@keyframes bc-sh-glow { from { opacity: .3; } to { opacity: .7; } }
.bc-sh.on .bc-sh-glow2 { animation: bc-sh-glow2 2.2s ease-in-out infinite alternate; }
@keyframes bc-sh-glow2 { from { fill: #8CC8F5; } to { fill: #B9E0FF; } }
.bc-sh.on .bc-sh-blink { animation: bc-sh-blink 4s steps(1) infinite; }
@keyframes bc-sh-blink { 0% { fill: #FFE08A; } 50% { fill: #E6F2FF; } }
.bc-sh.on .bc-sh-gull { animation: bc-sh-gull 7s linear infinite; }
@keyframes bc-sh-gull { from { transform: translate(-60px, 6px); } 50% { transform: translate(20px, -6px); } to { transform: translate(100px, 4px); } }
.bc-sh.on .bc-sh-tick { transform-origin: 50% 100%; animation: bc-sh-tick 60s steps(60) infinite; }
@keyframes bc-sh-tick { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .bc-sh.on [class*="bc-sh-"], .bc-sh.on [class*="bc-sh-"] > * { animation: none !important; opacity: 1; }
  .bc-sh.on .bc-sh-smoke > *, .bc-sh.on .bc-sh-steam > * { opacity: .8; }
}
`
