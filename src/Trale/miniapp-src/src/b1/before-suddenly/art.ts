// Объёмные картинки модуля «И тут вдруг» (по образцу city/foodArt.ts; стиль B1 — план, раздел 4.8): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тень под предметом, контур чернилами. Без букв, цифр и эмодзи.
// id градиентов — с префиксом bs-. Готовое взято у модулей A2 (книга, телефон, ключ, глаз, кот, снег, солнце…).
// Метка «как шло дело» — как рамки кадров комикса: волнистая рамка — подолгу (<ключ>_long), вспышка — разом (<ключ>_once).
import { FOOD_ART } from '../../city/foodArt'
import { ART as PWHO } from '../../a2/past-who/art'
import { ART as PWK } from '../../a2/past-weekend/art'
import { ART as PY } from '../../a2/past-yesterday/art'
import { ART as CH } from '../../a2/city-home/art'

type Stops = [number, string][]
const INK = '#2A1F18'
const Lw = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(2.2)
const art = (name: string, defs: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="bs-${name}"><defs>${defs}</defs>${body}</svg>`
const lin = (id: string, stops: Stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: Stops, cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".22"/>`
// облако с объёмом: тёмный низ, светлый верх
const cloud = (id: string, x: number, y: number, s = 1, dark = false) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 18 Q-2 6 10 6 Q12 -4 24 -2 Q32 -8 40 2 Q50 2 48 12 Q54 18 46 22 H6 Q0 22 2 18 Z" fill="url(#${id})" ${Lw(1.6)}/>
   <path d="M10 8 Q13 2 20 2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="${dark ? 0.35 : 0.85}"/></g>`

const OWN: Record<string, string> = {
  // дождь: тяжёлая туча и косые капли
  rain: art('rain', lin('bs-rn-c', [[0, '#C9D6E6'], [1, '#7E93AE']]) + lin('bs-rn-d', [[0, '#9ED3FF'], [1, '#2E7FD0']]),
    shadow(32, 59, 18) + cloud('bs-rn-c', 6, 12, 1.08, true) +
    [[14, 40], [24, 44], [34, 40], [44, 44], [19, 52], [39, 52]].map(([x, y]) => `<path d="M${x} ${y} q-2 4 0 6 q3 1 3 -2 q0 -2 -3 -4z" fill="url(#bs-rn-d)" stroke="#1B5FB0" stroke-width="1"/>`).join('')),
  // темно: окно ночью, луна и звёзды
  dark: art('dark', lin('bs-dk-s', [[0, '#1D2550'], [1, '#3B3F7A']]) + lin('bs-dk-f', [[0, '#C98B4A'], [1, '#8C5A31']]),
    shadow(32, 59, 22) + `<rect x="9" y="8" width="46" height="46" rx="4" fill="url(#bs-dk-f)" ${L}/><rect x="14" y="13" width="36" height="36" rx="2" fill="url(#bs-dk-s)" ${Lw(1.6)}/>
    <path d="M38 20 a9 9 0 1 0 7 13 a7 7 0 1 1 -7 -13z" fill="#FFE9A6" ${Lw(1.4)}/>
    <path d="M20 22l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1z M26 36l.8 1.6 1.6.8 -1.6.8 -.8 1.6 -.8 -1.6 -1.6 -.8 1.6 -.8z" fill="#FFF3C2"/>
    <path d="M32 13v36M14 31h36" stroke="#6B4423" stroke-width="2.4"/>`),
  // холодно: термометр в инее и снежинка
  cold: art('cold', lin('bs-cd-g', [[0, '#FFFFFF'], [1, '#D6E6F5']], 1, 0) + lin('bs-cd-r', [[0, '#8EC5FF'], [1, '#1B5FB0']]),
    shadow(30, 59, 14) + `<rect x="22" y="6" width="14" height="40" rx="7" fill="url(#bs-cd-g)" ${L}/><circle cx="29" cy="48" r="9" fill="url(#bs-cd-r)" ${L}/>
    <rect x="27" y="30" width="4" height="16" rx="2" fill="#2E7FD0"/>
    <path d="M36 14h4M36 20h3M36 26h4M36 32h3" ${Lw(1.4)}/>
    <g transform="translate(48 24)" stroke="#5AA7F0" stroke-width="2.4" stroke-linecap="round"><path d="M0 -10v20M-8.7 -5l17.4 10M-8.7 5l17.4 -10"/><path d="M-3 -8l3 2 3 -2M-3 8l3 -2 3 2" stroke-width="1.8"/></g>
    <path d="M25 12q2 -3 5 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`),
  // телевизор на ножках с картинкой
  tv: art('tv', lin('bs-tv-b', [[0, '#5B4A8F'], [1, '#2E2550']]) + lin('bs-tv-s', [[0, '#9ED3FF'], [1, '#4C8FD6']]),
    shadow(32, 58, 22) + `<path d="M22 6l10 8 10 -8" ${Lw(2)}/><rect x="6" y="14" width="52" height="36" rx="6" fill="url(#bs-tv-b)" ${L}/>
    <rect x="11" y="19" width="36" height="26" rx="3" fill="url(#bs-tv-s)" ${Lw(1.6)}/><path d="M11 38 q10 -10 18 -2 t18 -4 V45 H11z" fill="#7CC36A" opacity=".9"/><circle cx="20" cy="27" r="4" fill="#FFE07A"/>
    <circle cx="52" cy="24" r="2.4" fill="#F5B820" ${Lw(1.2)}/><circle cx="52" cy="32" r="2.4" fill="#E01A3C" ${Lw(1.2)}/><path d="M16 50l-3 6M48 50l3 6" ${L}/>
    <path d="M14 22q3 -2 7 -2" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`),
  // пишу письмо: лист и ручка
  letter: art('letter', lin('bs-lt-p', [[0, '#FFFFFF'], [1, '#EFE4CC']]) + lin('bs-lt-pen', [[0, '#3A8BE0'], [1, '#1B4F99']], 1, 0),
    shadow(30, 58, 22) + `<path d="M10 10h34l8 8v36H10z" fill="url(#bs-lt-p)" ${L}/><path d="M44 10v8h8" fill="#E6D8BA" ${L}/>
    <path d="M16 22q6 -3 10 0t10 0M16 30q6 -3 10 0t12 0M16 38q5 -3 9 0" stroke="#6B5A44" stroke-width="1.8" stroke-linecap="round"/>
    <g transform="rotate(38 46 40)"><rect x="42" y="20" width="8" height="30" rx="2" fill="url(#bs-lt-pen)" ${Lw(1.8)}/><path d="M42 50l4 8 4 -8z" fill="#F3D9A4" ${Lw(1.6)}/><rect x="42" y="20" width="8" height="5" fill="#E01A3C" ${Lw(1.4)}/></g>`),
  // по улице: дорожка, столб с фонарём и следы
  street: art('street', lin('bs-st-r', [[0, '#D9CDB4'], [1, '#B8A88A']]) + lin('bs-st-h', [[0, '#F7E2C2'], [1, '#E2BC86']]),
    shadow(32, 59, 26) + `<path d="M4 58 L22 22 H42 L60 58Z" fill="url(#bs-st-r)" ${L}/><path d="M32 26v6M32 38v7M32 50v7" stroke="#FDFAEF" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="44" y="8" width="16" height="16" rx="2" fill="url(#bs-st-h)" ${Lw(1.8)}/><rect x="48" y="12" width="4" height="5" fill="#7FC2F2" ${Lw(1)}/><path d="M42 8l10 -6 10 6" fill="#C9583A" ${Lw(1.8)}/>
    <path d="M8 26v-18M8 8h6" ${Lw(2)}/><circle cx="15" cy="10" r="3" fill="#FFE07A" ${Lw(1.4)}/>
    <ellipse cx="25" cy="48" rx="2.4" ry="3.4" fill="#6B4A2A"/><ellipse cx="31" cy="40" rx="2.2" ry="3.2" fill="#6B4A2A"/><ellipse cx="27" cy="32" rx="2" ry="3" fill="#6B4A2A" opacity=".8"/>`),
  // стук в дверь: дверь, кулак и дуги звука
  knock: art('knock', lin('bs-kn-d', [[0, '#C98B4A'], [1, '#8C5A31']], 1, 0),
    shadow(26, 59, 18) + `<rect x="10" y="6" width="30" height="52" rx="3" fill="url(#bs-kn-d)" ${L}/><rect x="15" y="12" width="20" height="16" rx="2" fill="none" stroke="#6B4423" stroke-width="2"/><rect x="15" y="34" width="20" height="18" rx="2" fill="none" stroke="#6B4423" stroke-width="2"/>
    <circle cx="35" cy="32" r="2.4" fill="#F5B820" ${Lw(1.2)}/>
    <path d="M48 16q6 6 0 12M53 12q10 10 0 20" stroke="#E01A3C" stroke-width="2.6" stroke-linecap="round"/>
    <g transform="translate(46 34)"><rect x="-6" y="-6" width="14" height="14" rx="5" fill="#E6AE78" ${Lw(2)}/><path d="M-2 -6v6M2 -6v6" ${Lw(1.4)}/></g>`),
  // яблоко падает с ветки
  apple: art('apple', rad('bs-ap', [[0, '#FF8A7A'], [0.6, '#E01A3C'], [1, '#9B0F27']]) + lin('bs-ap-l', [[0, '#A6D98A'], [1, '#4E9A3A']]),
    shadow(36, 59, 14) + `<path d="M2 10 Q20 6 40 10" stroke="#7A4A26" stroke-width="5" stroke-linecap="round"/><path d="M14 9q4 -8 12 -6q-4 8 -12 6z M28 10q6 -6 12 -2q-6 6 -12 2z" fill="url(#bs-ap-l)" ${Lw(1.6)}/>
    <path d="M26 12v6" ${Lw(1.6)} stroke-dasharray="2 3"/>
    <path d="M26 34 q-10 -2 -12 6" stroke="#B9A98A" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 3"/>
    <g transform="translate(36 44)"><path d="M0 -12 C-12 -16 -16 -2 -10 6 C-6 12 -2 10 0 9 C2 10 6 12 10 6 C16 -2 12 -16 0 -12z" fill="url(#bs-ap)" ${L}/>
    <path d="M0 -12 q1 -5 4 -7" ${Lw(1.8)}/><path d="M2 -16q6 -4 9 0q-5 3 -9 0z" fill="url(#bs-ap-l)" ${Lw(1.2)}/><ellipse cx="-5" cy="-5" rx="2.4" ry="3.2" fill="#fff" opacity=".6"/></g>
    <path d="M47 30l4 -3M49 36l5 -1M22 30l-4 -3" stroke="#E01A3C" stroke-width="2" stroke-linecap="round"/>`),
  // убежал: следы, пыль и полосы скорости
  run: art('run', lin('bs-rn-s', [[0, '#F7C873'], [1, '#D98B2A']]),
    shadow(32, 59, 24) + `<path d="M4 22h16M2 32h20M6 42h14" stroke="#B9A98A" stroke-width="2.6" stroke-linecap="round"/>
    <g fill="url(#bs-rn-s)" ${Lw(1.6)}><path d="M28 48q0 -8 6 -8q6 0 6 6q0 6 -6 6q-6 0 -6 -4z"/><path d="M42 30q0 -8 6 -8q6 0 6 6q0 6 -6 6q-6 0 -6 -4z"/></g>
    <g fill="#6B4A2A"><circle cx="30" cy="38" r="2"/><circle cx="34" cy="36" r="2"/><circle cx="38" cy="37" r="2"/><circle cx="44" cy="20" r="2"/><circle cx="48" cy="18" r="2"/><circle cx="52" cy="19" r="2"/></g>
    <circle cx="16" cy="54" r="4" fill="#E9DDC5" ${Lw(1.2)}/><circle cx="22" cy="56" r="3" fill="#E9DDC5" ${Lw(1.2)}/>`),
  // кот и сыр: кусок сыра с откусанным краем, рядом довольный кот (медальон из «Кто это сделал?»)
  catcheese: art('catcheese', lin('bs-cc-c', [[0, '#FFE58A'], [1, '#F2B521']]),
    shadow(28, 59, 22) + `<path d="M6 46 L36 30 L48 40 L48 50 Q44 46 40 50 Q36 54 32 51 L6 54z" fill="url(#bs-cc-c)" ${L}/><path d="M6 46 L36 30 L48 40 L18 50z" fill="#FFF0A8" ${Lw(1.6)}/>
    <circle cx="22" cy="44" r="2.6" fill="#E0A02A"/><circle cx="34" cy="39" r="2" fill="#E0A02A"/><circle cx="26" cy="51" r="2.2" fill="#D8961C"/>
    <path d="M46 46 q-2 -3 -5 -1 M41 52 q-1 -3 -4 -2" stroke="#C98A1C" stroke-width="1.2" stroke-linecap="round"/>` +
    (PWHO.cat as string).replace(/^\s*<svg\b[^>]*>/, '<svg x="6" y="2" width="30" height="30" viewBox="0 0 64 64">')),
  // погас свет: лампочка без света, искорка гаснет
  light: art('light', rad('bs-lb', [[0, '#FFFFFF'], [0.7, '#D8DDE3'], [1, '#9AA3AD']]),
    shadow(32, 59, 12) + `<path d="M32 6 C18 6 14 18 18 26 C21 32 24 34 24 40 H40 C40 34 43 32 46 26 C50 18 46 6 32 6z" fill="url(#bs-lb)" ${L}/>
    <path d="M27 38 q5 -12 2 -16 q3 4 6 0 q-3 4 2 16" ${Lw(1.6)}/>
    <rect x="24" y="40" width="16" height="12" rx="2" fill="#B9BEC6" ${L}/><path d="M24 44h16M24 48h16" ${Lw(1.4)}/><path d="M28 52h8l-2 4h-4z" fill="#6E747C" ${Lw(1.4)}/>
    <path d="M10 10l4 4M54 10l-4 4M6 24h5M53 24h5" stroke="#9AA3AD" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 4"/>
    <path d="M22 14 q4 -5 10 -5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`),
  // автобус остановился у столбика
  bus: art('bus', lin('bs-bs', [[0, '#FFD45A'], [1, '#E09A12']]) + lin('bs-bs-w', [[0, '#CFEAFF'], [1, '#7FB8E6']]),
    shadow(30, 58, 26) + `<rect x="4" y="14" width="44" height="36" rx="7" fill="url(#bs-bs)" ${L}/><rect x="9" y="19" width="15" height="13" rx="2" fill="url(#bs-bs-w)" ${Lw(1.6)}/><rect x="28" y="19" width="15" height="13" rx="2" fill="url(#bs-bs-w)" ${Lw(1.6)}/>
    <path d="M4 38h44" ${Lw(1.6)}/><circle cx="14" cy="50" r="5" fill="#3A3A3A" ${L}/><circle cx="38" cy="50" r="5" fill="#3A3A3A" ${L}/><circle cx="14" cy="50" r="1.8" fill="#bbb"/><circle cx="38" cy="50" r="1.8" fill="#bbb"/>
    <path d="M56 56V20" ${Lw(2.2)}/><rect x="51" y="10" width="10" height="10" rx="5" fill="#E01A3C" ${Lw(1.6)}/><rect x="53.5" y="13.5" width="5" height="3" fill="#fff"/>
    <path d="M10 22q3 -2 6 -2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  // засмеялся: весёлое лицо и «ха»-дуги без букв
  laugh: art('laugh', rad('bs-lg', [[0, '#FFF3B0'], [0.7, '#F7C843'], [1, '#D99A12']]),
    shadow(32, 59, 18) + `<circle cx="32" cy="32" r="22" fill="url(#bs-lg)" ${L}/><path d="M22 27 q3 -4 6 0M36 27 q3 -4 6 0" ${Lw(2.2)}/>
    <path d="M20 35 Q32 52 44 35 Z" fill="#8E1B2A" ${L}/><path d="M25 42 q7 5 14 0" fill="#F28B9A"/>
    <path d="M6 16q3 -4 6 0M52 12q3 -4 6 0M54 24q3 -4 6 0" stroke="#E01A3C" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M18 20 q5 -6 12 -6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`),
  // в это время: две полосы-ленты рядом и общий циферблат
  meanwhile: art('meanwhile', rad('bs-mw', [[0, '#FFFFFF'], [1, '#E9DFC8']]) + lin('bs-mw-a', [[0, '#8EC5FF'], [1, '#2E7FD0']], 1, 0) + lin('bs-mw-b', [[0, '#FFB36B'], [1, '#E0661A']], 1, 0),
    shadow(32, 59, 24) + `<rect x="4" y="38" width="56" height="7" rx="3.5" fill="url(#bs-mw-a)" ${Lw(1.6)}/><rect x="4" y="48" width="56" height="7" rx="3.5" fill="url(#bs-mw-b)" ${Lw(1.6)}/>
    <path d="M32 30v28" stroke="#E01A3C" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 3"/>
    <circle cx="32" cy="18" r="13" fill="url(#bs-mw)" ${L}/><path d="M32 10v8l5 3" ${Lw(2.2)}/>`),
  // кафе: навес в полоску и чашка
  cafe: art('cafe', lin('bs-cf-w', [[0, '#FBE7C8'], [1, '#E2BC86']]) + rad('bs-cf-c', [[0, '#FFFFFF'], [1, '#E9DFC8']]),
    shadow(32, 59, 26) + `<rect x="8" y="20" width="48" height="36" rx="3" fill="url(#bs-cf-w)" ${L}/>
    <path d="M4 20 L8 8 H56 L60 20 Z" fill="#E01A3C" ${L}/><path d="M16 8 L14 20 M28 8v12M40 8v12M52 8l2 12" stroke="#fff" stroke-width="4"/><path d="M4 20 L8 8 H56 L60 20 Z" ${L}/>
    <path d="M4 20 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0 q5 5 10 0" fill="#E01A3C" ${Lw(1.6)}/>
    <rect x="14" y="30" width="16" height="26" rx="2" fill="#8C5A31" ${Lw(1.8)}/><rect x="36" y="32" width="16" height="12" rx="2" fill="#BFE3FF" ${Lw(1.6)}/>
    <g transform="translate(44 44)"><path d="M-6 0h12v5q0 5 -6 5t-6 -5z" fill="url(#bs-cf-c)" ${Lw(1.4)}/></g>`),
  // что случилось: облачко с вопросом и звёздочкой-вспышкой
  what: art('what', lin('bs-wh', [[0, '#FFFFFF'], [1, '#EFE6D2']]),
    shadow(30, 59, 18) + `<path d="M8 10 H50 Q56 10 56 16 V38 Q56 44 50 44 H26 L16 54 L18 44 H8 Q2 44 2 38 V16 Q2 10 8 10Z" fill="url(#bs-wh)" ${L}/>
    <path d="M22 22 q0 -7 8 -7 q8 0 8 6 q0 5 -6 7 q-2 1 -2 5" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="39" r="2.6" fill="#E01A3C"/>
    <path d="M52 2l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#F5B820" ${Lw(1.2)}/>`),
  // потом: стрелка вперёд от одного дела к другому (из «Вчера»)
  then: PY.mere,
}

// ключ потерян / найден
const keyAnd = (mark: string) => (PWHO.key as string).replace(/<\/svg>\s*$/, `${mark}</svg>`)
const BORROWED: Record<string, string> = {
  read: PWK.book, phone: PWHO.called, saw: PWK.eye, sleep: PWHO.slept, eat: PWHO.ate, came: PWHO.came,
  snow: PWK.snowy, sun: PWK.sunny, cook: CH.samzareulo, tea: FOOD_ART.tea, cat: PWHO.cat, nino: PWHO.nino, boy: PWHO.boy,
  keylost: keyAnd(`<g transform="translate(46 8)"><circle r="9" fill="#FDFAEF" ${Lw(1.8)}/><path d="M-3 -3 q0 -4 3 -4 q4 0 4 3 q0 3 -3 4 v2" stroke="#E01A3C" stroke-width="2.4" stroke-linecap="round"/><circle cx="1" cy="5" r="1.3" fill="#E01A3C"/></g>`),
  keyfound: keyAnd(`<g fill="#F5B820" ${Lw(1)}><path d="M50 4l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/><path d="M12 6l1.4 3 3 1.4 -3 1.4 -1.4 3 -1.4 -3 -3 -1.4 3 -1.4z"/></g>`),
}

/* ───── метка «как шло дело» в правом верхнем углу (как рамки кадров комикса) ───── */
// подолгу — маленький кадр с волнистой рамкой и полосой внутри; разом — жёлтая вспышка-звезда с булавкой
const BADGE = {
  long: `<g class="bs-badge" transform="translate(42 0)"><path d="M2 3 q3 -3 6 0 t6 0 t6 0 v4 q-3 3 0 6 v4 q-3 3 -6 0 t-6 0 t-6 0 v-4 q3 -3 0 -6z" fill="#E8F2FF" stroke="#1B5FB0" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="5" y="8" width="12" height="4" rx="2" fill="#2E7FD0"/></g>`,
  once: `<g class="bs-badge" transform="translate(42 0)"><path d="M11 0l2.6 5.6 5.8-2.2-2.2 5.8 5.6 2.6-5.6 2.6 2.2 5.8-5.8-2.2L11 22l-2.6-5.6-5.8 2.2 2.2-5.8L-.8 11l5.6-2.6-2.2-5.8 5.8 2.2z" fill="#FFD23F" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="11" cy="10" r="3" fill="#E01A3C" stroke="${INK}" stroke-width="1"/><path d="M11 13v4" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>`,
}
/** Картинка с меткой: подолгу (волнистый кадр) или разом (вспышка). */
export function marked(svg: string, kind: 'long' | 'once'): string {
  return svg.replace(/<\/svg>\s*$/, `${BADGE[kind]}</svg>`)
}

const BASE: Record<string, string> = { ...BORROWED, ...OWN }
export const ART: Record<string, string> = { ...BASE }
for (const [k, v] of Object.entries(BASE)) { ART[k + '_long'] = marked(v, 'long'); ART[k + '_once'] = marked(v, 'once') }
// значки зон сортировки и кнопок: полоса и булавка
ART.z_long = art('zlong', lin('bs-zl', [[0, '#8EC5FF'], [1, '#2E7FD0']], 1, 0),
  `<path d="M4 26 q7 -6 14 0 t14 0 t14 0 t14 0 v12 q-7 6 -14 0 t-14 0 t-14 0 t-14 0z" fill="url(#bs-zl)" ${L}/><path d="M10 30 q5 -3 10 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`)
ART.z_once = art('zonce', rad('bs-zo', [[0, '#FFF3B0'], [1, '#F2B521']]),
  `<path d="M32 4l5 12 13 -5 -5 13 12 5 -12 5 5 13 -13 -5 -5 12 -5 -12 -13 5 5 -13 -12 -5 12 -5 -5 -13 13 5z" fill="url(#bs-zo)" ${L}/><circle cx="32" cy="30" r="6" fill="#E01A3C" ${Lw(1.8)}/><path d="M32 36v12" ${Lw(2.6)}/>`)
