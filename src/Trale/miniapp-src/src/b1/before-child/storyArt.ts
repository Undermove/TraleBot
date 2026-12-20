// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «В детстве»: живые сцены 320×220, кукла Бомборы (pup), свои движения (STORY_CSS).
// «Тогда» (детство, деревня) — тёплая сепия и виньетка старой фотографии слоем fg; «сейчас» — чистые яркие цвета.
// Маленький Бомбора — та же кукла, только меньше. Классы и id градиентов — с префиксом bc-. Без надписей и букв.
import type { StoryFrame } from '../../lessonkit/data'
import { bomboraBody } from '../../myday/puppets'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const rg = (id, a, b, ao = 1, bo = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${ao}"/><stop offset="1" stop-color="${b}" stop-opacity="${bo}"/></radialGradient>`
// рука/нога: обводка, поверх — цвет
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

// ── «Старая фотография»: тёплая плёнка и виньетка поверх кадра (слой fg) ──
const old = (k, front = '') => S(`<defs><radialGradient id="bc-${k}-vig" cx=".5" cy=".46" r=".78"><stop offset=".5" stop-color="#6B3E1F" stop-opacity="0"/><stop offset="1" stop-color="#5A3214" stop-opacity=".55"/></radialGradient></defs>
  ${front}<rect width="320" height="220" fill="#E8B96A" opacity=".17"/><rect width="320" height="220" fill="url(#bc-${k}-vig)"/>`)

// ── палитры: «тогда» и «сейчас» ──
const P = { sky: '#F7E6BF', sky2: '#FCF3DC', grass: '#BFC07E', grass2: '#9EA163', hill: '#CDBF86', wall: '#F0DCB0', roof: '#C46A43', roof2: '#A45434', wood: '#C98B4A', wood2: '#A86E35', leaf: '#A9B672', leaf2: '#8C9A58' }

// ── герои ──
// Человек анфас: x,y — точка между ступнями, s — масштаб (s=1 ≈ 100 ед. роста). hair: nino | girl | grandma | grandpa | teacher.
function person({ x, y, s = 1, hair = 'nino', dress = '#E01A3C', skin = '#F6CBA8', legs = '#F6CBA8', arms = 'down', sit = false, extra = '', back = '', apron = false }) {
  const dy = sit ? 14 : 0
  const H = {
    nino: [`<path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54 Z" fill="#3A2412" ${L2}/>`, `<path d="M-14 -83 Q-13 -97 0 -96 Q13 -97 14 -83 Q7 -91 -1 -89 Q-8 -89 -14 -83 Z" fill="#3A2412"/>`],
    girl: [`<circle cx="-16" cy="-82" r="6" fill="#3A2412" ${L2}/><circle cx="16" cy="-82" r="6" fill="#3A2412" ${L2}/><path d="M-20 -88l-5 -4 1 8zM20 -88l5 -4 -1 8z" fill="#E01A3C" ${L2}/>`, `<path d="M-14 -82 Q-13 -97 0 -96 Q13 -97 14 -82 Q6 -90 0 -88 Q-6 -90 -14 -82 Z" fill="#3A2412"/>`],
    grandma: [`<circle cx="0" cy="-97" r="6.5" fill="#E6E2DA" ${L2}/>`, `<path d="M-15 -81 Q-14 -96 0 -96 Q14 -96 15 -81 Q8 -89 0 -88 Q-8 -89 -15 -81 Z" fill="#E6E2DA" ${L2}/><g fill="none" stroke="${INK}" stroke-width="1.6"><circle cx="-5.5" cy="-81" r="4.2"/><circle cx="5.5" cy="-81" r="4.2"/><path d="M-1.3 -81h2.6"/></g>`],
    grandpa: [``, `<path d="M-14 -80 Q-15 -92 -8 -94 Q-11 -86 -13 -78Z M14 -80 Q15 -92 8 -94 Q11 -86 13 -78Z" fill="#D9D4CA" ${L2}/><path d="M-8 -73 q4 -4 8 -1 q4 -3 8 1 q-4 4 -8 1.5 q-4 2.5 -8 -1.5z" fill="#F1EEE8" ${L2} stroke-width="1.4"/><path d="M-8 -87h5M3 -87h5" stroke="#D9D4CA" stroke-width="2.4" stroke-linecap="round"/>`],
    teacher: [`<circle cx="0" cy="-97" r="7" fill="#7A4A26" ${L2}/>`, `<path d="M-15 -81 Q-14 -97 0 -96 Q14 -97 15 -81 Q8 -90 0 -89 Q-8 -90 -15 -81 Z" fill="#7A4A26" ${L2}/>`],
  }[hair]
  const A = {
    down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'],
    hold: ['M-12 -60 Q-20 -46 -6 -42', 'M12 -60 Q20 -46 6 -42'],
    up: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -76 22 -94'],
    upboth: ['M-12 -60 Q-22 -76 -22 -94', 'M12 -60 Q22 -76 22 -94'],
    side: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q26 -56 34 -62'],
    rope: ['M-12 -60 Q-18 -74 -16 -88', 'M12 -60 Q18 -74 16 -88'],
  }[arms]
  const face = hair === 'grandpa'
    ? `<circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/>`
    : `<circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/><path d="M-4 -74 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/><circle cx="-10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>`
  return `<g transform="translate(${x} ${y}) scale(${s})">${back}
    ${sit ? limb('M-7 -14 V-3', legs, 5.5) + limb('M7 -14 V-3', legs, 5.5) : limb('M-7 -28 V-3', legs, 5.5) + limb('M7 -28 V-3', legs, 5.5)}
    <ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <g transform="translate(0 ${dy})">
      ${H[0]}
      ${limb(A[0], skin, 5)}${limb(A[1], skin, 5)}
      <path d="M-13 -64 Q0 -69 13 -64 L22 -26 Q0 -21 -22 -26 Z" fill="${dress}" ${L}/>
      ${apron ? `<path d="M-9 -50 h18 l4 22 q-13 4 -26 0z" fill="#FDFAEF" ${L2}/>` : ''}
      ${sit ? `<path d="M-21 -27 Q0 -22 21 -27 L22 -16 Q0 -12 -22 -16Z" fill="${dress}" ${L2}/>` : ''}
      <rect x="-4" y="-70" width="8" height="8" fill="${skin}"/>
      <circle cx="0" cy="-81" r="14" fill="${skin}" ${L} stroke-width="2.5"/>
      ${face}${H[1]}${extra}
    </g></g>`
}
const nino = (x, y, s, o = {}) => person({ x, y, s, hair: 'nino', dress: '#E01A3C', legs: '#F6CBA8', ...o })
const girl = (x, y, s, o = {}) => person({ x, y, s, hair: 'girl', dress: '#E01A3C', legs: '#F6CBA8', ...o })
const grandma = (x, y, s, o = {}) => person({ x, y, s, hair: 'grandma', dress: '#6E8B5A', skin: '#F2C9A6', legs: '#8A6A50', apron: true, ...o })
const grandpa = (x, y, s, o = {}) => person({ x, y, s, hair: 'grandpa', dress: '#5B7FA8', skin: '#EAC09C', legs: '#5A4636', ...o })

// Чёрная собака сбоку (морда вправо; flip — влево). tail — класс хвоста, legs — класс шага.
function dog(x, y, s = 1, { flip = false, tail = 'bc-tail', legs = '', ball = false, sit = false } = {}) {
  const C = '#35302F', C2 = '#5A5352'
  const leg = (x1, cls = '') => `<g class="${cls}" style="transform-origin:${x1}px -14px">${limb(`M${x1} -14 V-1`, C, 5)}</g>`
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <ellipse cx="2" cy="0" rx="26" ry="3.5" fill="${INK}" opacity=".15"/>
    <g class="${tail}" style="transform-origin:-20px -26px">${limb('M-20 -26 q-12 -4 -13 -18', C, 5)}</g>
    ${sit ? `${limb('M-12 -12 q-6 6 0 11', C, 7)}${leg(12)}${leg(18)}<path d="M-22 -10 Q-22 -34 0 -38 Q16 -40 20 -22 L20 -10 Q0 -4 -22 -10Z" fill="${C}" ${L}/>`
      : `${leg(-15, legs ? legs + 'a' : '')}${leg(-7, legs ? legs + 'b' : '')}${leg(10, legs ? legs + 'b' : '')}${leg(17, legs ? legs + 'a' : '')}<ellipse cx="0" cy="-22" rx="23" ry="12" fill="${C}" ${L}/>`}
    <ellipse cx="-4" cy="${sit ? -28 : -27}" rx="11" ry="4" fill="${C2}" opacity=".7"/>
    <g transform="translate(0 ${sit ? -6 : 0})">
      <path d="M14 -30 q6 4 14 0" fill="none" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/>
      <circle cx="24" cy="-38" r="11" fill="${C}" ${L}/>
      <ellipse cx="33" cy="-34" rx="8" ry="5.5" fill="#463F3E" ${L2}/>
      <circle cx="40" cy="-36" r="2.8" fill="${INK}"/>
      <path d="M31 -29 q3 5 6 0" fill="#F2A7B0" ${L2} stroke-width="1.4"/>
      <circle cx="27" cy="-41" r="2.6" fill="#fff"/><circle cx="27.6" cy="-41" r="1.4" fill="${INK}"/>
      <path d="M17 -46 q-8 6 -4 18 q6 -2 8 -10z" fill="#1E1A1B" ${L2}/>
      ${ball ? `<circle cx="40" cy="-27" r="6" fill="#E01A3C" ${L2}/><path d="M35 -29 q5 4 10 0" stroke="#FDFAEF" stroke-width="1.6" fill="none"/>` : ''}
    </g></g>`
}

// Рыжий полосатый кот сидит анфас; tail — класс хвоста.
function cat(x, y, s = 1, tail = 'bc-ctail') {
  const O = '#F08A2C', O2 = '#C4621A'
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="22" ry="3" fill="${INK}" opacity=".15"/>
    <g class="${tail}" style="transform-origin:14px -6px">${limb('M14 -6 q18 2 18 -16 q0 -10 -6 -14', O, 6)}</g>
    <path d="M-18 -2 Q-22 -30 0 -34 Q22 -30 18 -2 Q0 4 -18 -2Z" fill="${O}" ${L}/>
    <path d="M-8 -2 Q-8 -24 0 -26 Q8 -24 8 -2z" fill="#FBD3A0"/>
    <path d="M-17 -18 q5 2 7 0M-18 -10 q5 2 7 0M17 -18 q-5 2 -7 0M18 -10 q-5 2 -7 0" stroke="${O2}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M-10 -1 v-6M10 -1 v-6" ${L2}/>
    <path d="M-16 -46 L-15 -62 L-4 -52Z M16 -46 L15 -62 L4 -52Z" fill="${O}" ${L2}/><path d="M-13 -50 L-13 -58 L-7 -52Z M13 -50 L13 -58 L7 -52Z" fill="#F2A7B0"/>
    <ellipse cx="0" cy="-44" rx="18" ry="15" fill="${O}" ${L}/>
    <path d="M-4 -58 v5M0 -59 v6M4 -58 v5" stroke="${O2}" stroke-width="2.2" stroke-linecap="round"/>
    <g class="bc-blink" style="transform-origin:0 -46px"><ellipse cx="-6.5" cy="-46" rx="2.4" ry="3" fill="${INK}"/><ellipse cx="6.5" cy="-46" rx="2.4" ry="3" fill="${INK}"/></g>
    <path d="M-2 -40 h4 l-2 2z" fill="#F2A7B0" ${L2} stroke-width="1.2"/><path d="M-3 -36 q1.5 2 3 0 q1.5 2 3 0" fill="none" ${L2} stroke-width="1.2"/>
    <path d="M-18 -40 h8M-17 -36 l7 -2M18 -40 h-8M17 -36 l-7 -2" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>
  </g>`
}

// Корова сбоку, морда влево.
function cow(x, y, s = 1) {
  const W = '#F7F1E6', B = '#7A4E32'
  const lg_ = (lx) => `${limb(`M${lx} -22 V-2`, W, 6)}<path d="M${lx - 3} -3h6v3h-6z" fill="${INK}"/>`
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="44" ry="4" fill="${INK}" opacity=".15"/>
    <g class="bc-cowtail" style="transform-origin:36px -42px">${limb('M36 -42 q10 8 8 26', W, 3)}<path d="M41 -18 q4 6 3 9 q-5 -2 -6 -7z" fill="${B}" ${L2}/></g>
    ${lg_(-26)}${lg_(-16)}${lg_(18)}${lg_(28)}
    <path d="M-34 -50 Q-34 -62 -16 -60 L28 -60 Q40 -58 38 -40 L36 -26 Q0 -18 -32 -26 Z" fill="${W}" ${L}/>
    <path d="M-10 -60 q8 10 0 20 q-12 -2 -10 -14z M16 -58 q12 4 10 18 q-10 2 -14 -8z" fill="${B}"/>
    <ellipse cx="6" cy="-24" rx="7" ry="4" fill="#F2B8A8" ${L2}/>
    <g class="bc-cowhead" style="transform-origin:-32px -48px">
      <path d="M-40 -66 q-6 -8 -2 -12M-26 -66 q6 -8 2 -12" stroke="#EFE3C8" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M-40 -66 q-6 -8 -2 -12M-26 -66 q6 -8 2 -12" fill="none" ${L2} stroke-width="1.4"/>
      <path d="M-46 -62 l-10 -2 4 8z M-20 -62 l10 -2 -4 8z" fill="${W}" ${L2}/>
      <path d="M-46 -64 Q-33 -70 -20 -64 L-22 -40 Q-33 -36 -44 -40Z" fill="${W}" ${L}/>
      <path d="M-40 -66 q6 8 0 14 q-6 -4 0 -14z" fill="${B}"/>
      <ellipse cx="-33" cy="-36" rx="12" ry="8" fill="#F2B8A8" ${L}/>
      <circle cx="-37" cy="-36" r="1.6" fill="${INK}"/><circle cx="-29" cy="-36" r="1.6" fill="${INK}"/>
      <circle cx="-39" cy="-54" r="2.2" fill="${INK}"/><circle cx="-27" cy="-54" r="2.2" fill="${INK}"/>
    </g></g>`
}

const hen = (x, y, s = 1, flip = false, d = 0, col = '#F7F1E6') => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="bc-peck" style="animation-delay:${d}s">
  <path d="M-4 0 v-6M4 0 v-6" stroke="#E0A030" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-14 -16 Q-16 -28 -6 -24 Q4 -30 10 -20 Q14 -8 0 -6 Q-12 -6 -14 -16Z" fill="${col}" ${L2}/>
  <path d="M-12 -18 q-6 -4 -4 -10" fill="${col}" ${L2}/>
  <path d="M6 -26 q2 -6 6 -3 q3 -4 4 1" fill="#E01A3C" ${L2} stroke-width="1.4"/>
  <path d="M14 -22 l5 2 -5 2z" fill="#F5B820" ${L2} stroke-width="1.2"/><circle cx="10" cy="-22" r="1.2" fill="${INK}"/>
  <path d="M10 -18 q2 4 0 6" stroke="#E01A3C" stroke-width="2.4" stroke-linecap="round" fill="none"/></g></g>`

// Деревенский дом: черепица, труба с дымом, окно, дверь. x,y — левый нижний угол стены.
function house(x, y, s = 1, { smoke = true, porch = false } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${smoke ? `<g class="bc-smoke"><circle class="bc-puff" cx="98" cy="-118" r="7" fill="#EFE6D6" ${L2}/><circle class="bc-puff" style="animation-delay:-1s" cx="104" cy="-132" r="9" fill="#EFE6D6" ${L2}/><circle class="bc-puff" style="animation-delay:-2s" cx="112" cy="-148" r="11" fill="#EFE6D6" ${L2}/></g>` : ''}
    <rect x="90" y="-112" width="16" height="30" fill="#B9725A" ${L}/>
    <rect x="0" y="-70" width="130" height="70" fill="${P.wall}" ${L}/>
    <path d="M0 -70 q65 -4 130 0" stroke="#D9BF8A" stroke-width="6" fill="none"/>
    <path d="M-12 -66 L30 -104 H100 L142 -66 Z" fill="${P.roof}" ${L}/>
    <g stroke="${P.roof2}" stroke-width="2.4" fill="none" stroke-linecap="round">
      <path d="M-2 -75 H132"/><path d="M10 -86 H120"/><path d="M22 -96 H108"/>
      ${Array.from({ length: 11 }, (_, i) => `<path d="M${2 + i * 12} -75 q3 4 6 0"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M${14 + i * 12} -86 q3 4 6 0"/>`).join('')}
    </g>
    <path d="M-12 -66 L30 -104 H100 L142 -66 Z" fill="none" ${L}/>
    <g transform="translate(16 -54)"><rect width="34" height="30" fill="#BFD7C8" ${L}/><path d="M17 0v30M0 15h34" ${L2}/><path d="M-4 30h42" ${L}/>
      <path d="M2 2h12v11h-12z" fill="#fff" opacity=".35"/></g>
    <g transform="translate(76 -52)"><rect width="30" height="52" rx="2" fill="${P.wood}" ${L}/><path d="M15 4v44" stroke="${P.wood2}" stroke-width="2"/><circle cx="24" cy="28" r="2" fill="${INK}"/></g>
    ${porch ? `<path d="M64 0 h56 v6 h-56z M58 6 h68 v8 h-68z" fill="#D9BF8A" ${L}/>` : ''}
  </g>`
}

// Дерево: крона качается (bc-sway); apples — яблоки.
const tree = (x, y, s = 1, { apples = false, col = P.leaf, col2 = P.leaf2, cls = 'bc-sway' } = {}) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-6 0 Q-4 -30 -8 -54 L6 -54 Q4 -30 8 0Z" fill="${P.wood2}" ${L}/>
  <g class="${cls}" style="transform-origin:0 -50px">
    <path d="M-40 -60 Q-52 -90 -26 -98 Q-20 -124 6 -118 Q32 -126 38 -100 Q58 -88 44 -64 Q36 -46 8 -52 Q-12 -42 -28 -50 Q-44 -50 -40 -60Z" fill="${col}" ${L}/>
    <path d="M-24 -96 q10 -10 22 -4M14 -108 q14 -2 18 8" stroke="${col2}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-30 -62 q14 8 30 2 q16 6 34 -6" stroke="${col2}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    ${apples ? [[-22, -78], [6, -96], [26, -74], [-6, -64], [34, -92]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.5" fill="#D4553A" ${L2}/><circle cx="${a - 1.5}" cy="${b - 1.5}" r="1.5" fill="#fff" opacity=".6"/>`).join('') : ''}
  </g></g>`

const fence = (x0, x1, y, h = 30, col = '#E0C896') => `<g>${Array.from({ length: Math.ceil((x1 - x0) / 16) + 1 }, (_, i) => `<path d="M${x0 + i * 16 - 5} ${y} v${-h} l5 -6 5 6 v${h}z" fill="${col}" ${L2}/>`).join('')}<path d="M${x0 - 8} ${y - h * 0.35}H${x1 + 8}M${x0 - 8} ${y - h * 0.8}H${x1 + 8}" stroke="${INK}" stroke-width="2.5"/></g>`

const butterfly = (cls, col = '#E01A3C') => `<g class="${cls}"><g class="bc-wing"><path d="M0 0 q-10 -10 -12 0 q2 8 12 0z M0 0 q10 -10 12 0 q-2 8 -12 0z" fill="${col}" ${L2} stroke-width="1.5"/></g><path d="M0 -3v7" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>`

const sun = (cx, cy, r = 18, cls = 'bc-rays', col = '#F5B820') => `<g transform="translate(${cx} ${cy})"><g class="${cls}"><g stroke="${col}" stroke-width="4" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${(r + 6) * Math.cos(a)} ${(r + 6) * Math.sin(a)}L${(r + 13) * Math.cos(a)} ${(r + 13) * Math.sin(a)}"/>` }).join('')}</g></g><circle r="${r}" fill="${col}" ${L}/></g>`

const steam = (x, y, cls = 'bc-steam', col = '#fff') => `<g transform="translate(${x} ${y})"><g class="${cls}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity=".95"><path d="M-6 0 q-6 -10 0 -20 q6 -10 0 -20"/><path d="M6 2 q-6 -10 0 -20 q6 -10 0 -20"/></g></g>`

// Будильник без цифр: стрелки на h часов; cls — тряска.
const alarm = (x, y, s, h, cls = 'bc-ring') => {
  const a = (h / 12) * 2 * Math.PI
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">
    <g class="bc-ringl" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"><path d="M-32 -12l-8 -4M32 -12l8 -4M-34 2h-9M34 2h9"/></g>
    <path d="M-16 20l-6 8M16 20l6 8" ${L}/>
    <circle cx="-16" cy="-22" r="8" fill="#F5B820" ${L}/><circle cx="16" cy="-22" r="8" fill="#F5B820" ${L}/><path d="M0 -26v-6" ${L}/><circle cx="0" cy="-33" r="3" fill="#F5B820" ${L2}/>
    <circle r="24" fill="#E01A3C" ${L}/><circle r="18" fill="#FDFAEF" ${L2}/>
    <g stroke="${INK}" stroke-width="2" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const b = i * Math.PI / 6; return `<path d="M${15 * Math.sin(b)} ${-15 * Math.cos(b)}L${(i % 3 ? 13 : 11.5) * Math.sin(b)} ${-(i % 3 ? 13 : 11.5) * Math.cos(b)}"/>` }).join('')}</g>
    <path d="M0 0L${9 * Math.sin(a)} ${-9 * Math.cos(a)}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <g class="bc-minute"><path d="M0 0V-13" stroke="#1B5FB0" stroke-width="2.5" stroke-linecap="round"/></g><circle r="2.4" fill="${INK}"/>
  </g></g>`
}

const lampShade = (x, y, id) => `<g transform="translate(${x} ${y})"><path d="M0 -${y}V0" stroke="${INK}" stroke-width="2.5"/>
  <ellipse class="bc-glow" cx="0" cy="40" rx="70" ry="50" fill="url(#${id})"/>
  <path d="M-20 22 L-12 0 H12 L20 22 Z" fill="#F5B820" ${L}/><ellipse cx="0" cy="22" rx="20" ry="4" fill="#FFF1B0" ${L2}/></g>`

const moteDots = (pts) => `<g fill="#FFF6D8">${pts.map(([x, y], i) => `<circle class="bc-mote" style="animation-delay:${-i * 0.8}s" cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g>`

const gull = (cls) => `<g class="${cls}"><path d="M0 0 q8 -8 14 0 q6 -8 14 0" fill="none" ${L} stroke-width="2.5"/></g>`

// Открытая книга сверху-спереди: страница листается (bc-page).
const openBook = (x, y, s = 1, cover = '#1B5FB0') => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-50 4 L0 10 L50 4 L52 -22 L0 -18 L-52 -22Z" fill="${cover}" ${L}/>
  <path d="M-46 0 L0 6 L0 -20 Q-24 -30 -48 -24Z" fill="#FDFAEF" ${L2}/><path d="M46 0 L0 6 L0 -20 Q24 -30 48 -24Z" fill="#FDFAEF" ${L2}/>
  <g stroke="#C9B9A8" stroke-width="2" stroke-linecap="round"><path d="M-40 -18 L-8 -14M-40 -11 L-8 -7M-40 -4 L-14 -1M8 -14 L40 -18M8 -7 L40 -11"/></g>
  <g class="bc-page" style="transform-origin:0 -7px"><path d="M46 0 L0 6 L0 -20 Q24 -30 48 -24Z" fill="#FFF8E6" ${L2}/></g>
</g>`

// ───────────────────────── кадры ─────────────────────────
// Пол «сейчас»: деревянный; стена — яркая.
const floorNow = (y, c = '#E2B57E') => `<rect y="${y}" width="320" height="${220 - y}" fill="${c}"/><path d="M0 ${y}h320" ${L}/><g stroke="#CFA06A" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 46 + 10} ${y + 4}l-8 ${220 - y}"/>`).join('')}</g>`

const ALBUM: StoryFrame[] = [
  // 1. Вечер, лампа над столом: Нино открывает старый альбом, Бомбора показывает на него
  { scene: 'Вечер: Нино открывает на столе старый альбом, Бомбора показывает на фото',
    pup: { mood: 'think', pose: 'point', left: 25, bottom: 12, h: 74 },
    art: S(`<defs>${lg('bc-al1-wall', '#FBE7C2', '#F4D29C')}${lg('bc-al1-sky', '#3B2F7A', '#F29C6B')}${rg('bc-al1-glow', '#FFE9A0', '#FFE9A0', .8, 0)}</defs>
      <rect width="320" height="220" fill="url(#bc-al1-wall)"/>
      <g stroke="#EDC487" stroke-width="2" opacity=".7">${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 32 + 8} 0v170" stroke-dasharray="2 8"/>`).join('')}</g>
      <g transform="translate(110 26)"><rect width="74" height="72" rx="4" fill="url(#bc-al1-sky)" ${L}/>
        <path d="M58 16 a10 10 0 1 0 8 15 a8 8 0 1 1 -8 -15z" fill="#FFF3C2"/>
        <g fill="#FFF3C2">${[[14, 14], [30, 30], [20, 44], [44, 12]].map(([a, b], i) => `<circle class="bc-star" style="animation-delay:${i * .4}s" cx="${a}" cy="${b}" r="1.8"/>`).join('')}</g>
        <path d="M37 0v72M0 36h74" ${L}/></g>
      <path d="M100 20 q8 40 0 86 h12 q-4 -44 0 -86z M194 20 q-8 40 0 86 h-12 q4 -44 0 -86z" fill="#1B5FB0" ${L}/>
      ${lampShade(230, 34, 'bc-al1-glow')}
      ${nino(246, 214, 1.35, { arms: 'hold' })}`),
    fg: S(`<rect x="-10" y="170" width="340" height="60" fill="${P.wood}" ${L}/><path d="M-10 180h340" stroke="${P.wood2}" stroke-width="4"/>
      <g transform="translate(176 168)">
        <path d="M-56 6 L0 12 L56 6 L58 -20 L0 -16 L-58 -20Z" fill="#7A3E22" ${L}/>
        <path d="M-52 2 L0 8 L0 -18 Q-26 -28 -54 -22Z" fill="#F4E6C6" ${L2}/><path d="M52 2 L0 8 L0 -18 Q26 -28 54 -22Z" fill="#F4E6C6" ${L2}/>
        <g transform="translate(-44 -18) skewY(6)"><rect width="18" height="14" fill="#C9A46E" ${L2} stroke-width="1.4"/><path d="M3 12 l5 -6 4 4 3 -3 3 5z" fill="#8A6238"/></g>
        <g transform="translate(-20 -16) skewY(6)"><rect width="14" height="16" fill="#D8B888" ${L2} stroke-width="1.4"/><circle cx="7" cy="6" r="3" fill="#8A6238"/><path d="M2 16 q5 -8 10 0" fill="#8A6238"/></g>
        <g transform="translate(10 -16) skewY(-6)"><rect width="30" height="20" fill="#C9A46E" ${L2} stroke-width="1.4"/><path d="M4 18 v-8 l8 -6 8 6 v8z" fill="#8A6238"/></g>
        <g class="bc-page" style="transform-origin:0 -5px"><path d="M52 2 L0 8 L0 -18 Q26 -28 54 -22Z" fill="#FBF1D8" ${L2}/></g>
      </g>
      ${moteDots([[214, 90], [246, 110], [226, 130], [258, 80]])}`) },
  // 2. Старое фото бабушки у деревенского дома, вклеено в альбом уголками
  { scene: 'Старое фото в альбоме: бабушка у деревенского дома',
    art: S(`<defs>${lg('bc-al2-pg', '#F6EAD0', '#EAD7B0')}${lg('bc-al2-ph', '#EFDDB6', '#D9BC8A')}<clipPath id="bc-al2-clip"><rect x="62" y="22" width="196" height="166"/></clipPath>${lg('bc-al2-shine', '#fff', '#fff', 1, 0)}</defs>
      <rect width="320" height="220" fill="url(#bc-al2-pg)"/>
      <g stroke="#DCC59A" stroke-width="1.5" opacity=".7"><path d="M0 40h320M0 200h320"/></g>
      <g transform="rotate(-2 160 105)">
        <rect x="52" y="12" width="216" height="186" fill="#FBF4E2" ${L}/>
        <g clip-path="url(#bc-al2-clip)"><g class="bc-zoom">
          <rect x="62" y="22" width="196" height="166" fill="url(#bc-al2-ph)"/>
          <path d="M62 120 q60 -18 120 -6 t80 -4 V190 H62z" fill="#CDB37E"/>
          <g transform="translate(150 162) scale(.9)">${house(0, 0, 1, { smoke: false })}</g>
          ${tree(96, 168, .7, { col: '#B7A26C', col2: '#9C8756' })}
          <rect x="62" y="160" width="196" height="30" fill="#BFA06A"/>
          ${grandma(132, 182, 1.05, { dress: '#8C7A58', legs: '#6E5A44', skin: '#E8CFA8', arms: 'hold' })}
          <path d="M140 140 q6 -6 12 0" stroke="none"/>
        </g>
        <g class="bc-shine" opacity=".55"><path d="M40 0 L70 0 L10 220 L-20 220Z" fill="#FFFBEF"/></g></g>
        <rect x="62" y="22" width="196" height="166" fill="none" stroke="#8A6238" stroke-width="2"/>
        ${[[52, 12, 0], [268, 12, 90], [268, 198, 180], [52, 198, 270]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-4 -4 H26 L-4 26Z" fill="#5A3A22" ${L2}/>`).join('')}
      </g>`),
    fg: old('al2', moteDots([[40, 60], [290, 80], [30, 160], [280, 170], [160, 30]])) },
  // 3. Деревенский дом летом: черепица, забор, дерево, дым из трубы
  { scene: 'Деревенский дом летом: черепичная крыша, забор, дерево, дым из трубы',
    art: S(`<defs>${lg('bc-al3-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-al3-sky)"/>
      ${sun(270, 40, 16, 'bc-rays', '#F0C060')}
      <path d="M0 120 q60 -40 130 -20 t190 -10 V220 H0z" fill="${P.hill}" ${L}/>
      <rect y="168" width="320" height="52" fill="${P.grass}"/><path d="M0 168 q160 -8 320 0" fill="none" ${L}/>
      ${house(70, 178, 1)}
      ${tree(258, 186, 1.05, { apples: true })}
      ${fence(-4, 330, 200, 26)}
      <g>${[[30, 206], [56, 212], [214, 208], [300, 212]].map(([a, b]) => `<g transform="translate(${a} ${b})"><path d="M0 0v-10" stroke="#6E7A3A" stroke-width="2"/><circle cy="-12" r="4" fill="#E8A0A0" ${L2} stroke-width="1.4"/><circle cy="-12" r="1.4" fill="#F5B820"/></g>`).join('')}</g>
      ${butterfly('bc-bfly1', '#E89A4A')}`),
    fg: old('al3') },
  // 4. Фото из альбома: чёрная собака на крыльце виляет хвостом; Бомбора рядом спрашивает
  { scene: 'Старое фото: чёрная собака на крыльце деревенского дома; Бомбора рядом спрашивает',
    pup: { mood: 'think', pose: 'rest', left: 81, bottom: 6, h: 74 },
    art: S(`<defs>${lg('bc-al4-wall', '#FFE9B8', '#FCD99A')}${lg('bc-al4-ph', '#EEDBB2', '#D7B985')}<clipPath id="bc-al4-clip"><rect x="24" y="34" width="166" height="128"/></clipPath>
      <radialGradient id="bc-al4-vig" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-color="#6B3E1F" stop-opacity="0"/><stop offset="1" stop-color="#6B3E1F" stop-opacity=".45"/></radialGradient></defs>
      <rect width="320" height="220" fill="url(#bc-al4-wall)"/>
      ${floorNow(196)}
      <g transform="translate(250 20)"><rect width="56" height="62" rx="4" fill="#BFE3FF" ${L}/><path d="M28 0v62M0 31h56" ${L2}/></g>
      <g transform="rotate(3 107 100)">
        <rect x="14" y="24" width="186" height="148" fill="#FBF4E2" ${L}/>
        <g clip-path="url(#bc-al4-clip)">
          <rect x="24" y="34" width="166" height="128" fill="url(#bc-al4-ph)"/>
          <rect x="24" y="34" width="166" height="96" fill="#E6CFA0"/>
          <path d="M40 34 v100 M180 34 v100" stroke="#A98454" stroke-width="7"/><path d="M40 34 v100 M180 34 v100" fill="none" ${L2}/>
          <g transform="translate(92 54)"><rect width="40" height="76" rx="2" fill="#A98454" ${L}/><circle cx="32" cy="40" r="2.4" fill="${INK}"/></g>
          <path d="M24 130 h166 v10 h-166z M24 140 h166 v10 h-166z M24 150 h166 v14 h-166z" fill="#CDB07A" ${L2}/>
          ${dog(110, 132, 1.15, { tail: 'bc-tail' })}
          <rect x="24" y="34" width="166" height="128" fill="url(#bc-al4-vig)"/>
        </g>
        <rect x="24" y="34" width="166" height="128" fill="none" stroke="#8A6238" stroke-width="2"/>
      </g>
      <g class="bc-qm" transform="translate(208 62)"><circle r="10" fill="#FDFAEF" ${L2}/><circle cx="-14" cy="14" r="4" fill="#FDFAEF" ${L2}/></g>`) },
]

const WHERE: StoryFrame[] = [
  // 1. Сегодня: Нино на диване с альбомом спрашивает Бомбору
  { scene: 'Сегодня: Нино на диване с альбомом спрашивает Бомбору, где он жил',
    pup: { mood: 'guide', pose: 'rest', left: 77, bottom: 8, h: 76 },
    art: S(`<defs>${lg('bc-wh1-wall', '#D9EEFA', '#BFE0F5')}${lg('bc-wh1-sky', '#8CC8F5', '#E6F5FF')}</defs>
      <rect width="320" height="220" fill="url(#bc-wh1-wall)"/>
      <g transform="translate(150 22)"><rect width="84" height="70" rx="5" fill="url(#bc-wh1-sky)" ${L}/>
        <g class="bc-cloud"><path d="M10 34 q3 -12 15 -9 q6 -10 18 -3 q12 -1 12 9z" fill="#fff" ${L2}/></g>
        <path d="M42 0v70M0 35h84" ${L}/></g>
      <g class="bc-curtain" style="transform-origin:142px 18px"><path d="M140 16 q8 46 -2 84 h14 q-4 -42 0 -84z" fill="#F5B820" ${L}/></g>
      <g class="bc-curtain2" style="transform-origin:242px 18px"><path d="M244 16 q-8 46 2 84 h-14 q4 -42 0 -84z" fill="#F5B820" ${L}/></g>
      ${floorNow(198)}
      <g transform="translate(14 132)"><rect x="0" y="0" width="160" height="40" rx="12" fill="#E01A3C" ${L}/>
        <rect x="-8" y="24" width="176" height="44" rx="10" fill="#C8102E" ${L}/><rect x="-14" y="14" width="22" height="54" rx="9" fill="#E01A3C" ${L}/><rect x="152" y="14" width="22" height="54" rx="9" fill="#E01A3C" ${L}/>
        <path d="M6 68v10M154 68v10" ${L}/></g>
      ${nino(88, 196, 1.15, { sit: true, arms: 'hold', extra: `<g transform="translate(0 -34)"><path d="M-22 2 L0 6 L22 2 L22 -12 L0 -9 L-22 -12Z" fill="#7A3E22" ${L2}/><path d="M-19 0 L0 4 L0 -10 L-19 -13Z M19 0 L0 4 L0 -10 L19 -13Z" fill="#F4E6C6" ${L2} stroke-width="1.4"/></g>` })}
      <g transform="translate(158 146)">${steam(17, -14, 'bc-steam', '#FFFFFF')}<path d="M8 -14h18v8q0 8 -9 8t-9 -8z" fill="#FDFAEF" ${L2}/><path d="M26 -11q6 0 6 4t-6 4" fill="none" ${L2}/></g>
      <g transform="translate(298 196)"><g class="bc-sway" style="transform-origin:0 -26px"><path d="M0 -26 q-20 -18 -14 -40 q10 14 14 40 q4 -26 18 -36 q2 22 -18 36" fill="#9CCB86" ${L2}/></g><path d="M-10 0 l-3 -26 h26 l-3 26z" fill="#E01A3C" ${L2}/></g>`) },
  // 2. Тогда: маленький Бомбора у коровы в деревне
  { scene: 'Тогда: маленький Бомбора радуется корове в деревне',
    pup: { mood: 'cheer', pose: 'rest', left: 72, bottom: 9, h: 54 },
    art: S(`<defs>${lg('bc-wh2-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-wh2-sky)"/>
      ${sun(52, 38, 14, 'bc-rays', '#F0C060')}
      <path d="M0 110 q80 -30 160 -10 t160 -6 V220 H0z" fill="${P.hill}" ${L}/>
      <g transform="translate(262 120)"><path d="M-26 0 q0 -40 26 -44 q26 4 26 44z" fill="#E2C37A" ${L}/><path d="M-16 -16 q16 -6 32 0M-20 -6 q20 -6 40 0" stroke="#C9A55C" stroke-width="2" fill="none"/></g>
      <rect y="150" width="320" height="70" fill="${P.grass}"/><path d="M0 150 q160 -10 320 0" fill="none" ${L}/>
      ${fence(150, 330, 150, 22)}
      ${cow(118, 198, 1.25)}
      <g class="bc-grass" stroke="${P.grass2}" stroke-width="2.5" stroke-linecap="round">${[[20, 208], [44, 214], [180, 210], [290, 206]].map(([a, b]) => `<path d="M${a} ${b} q-2 -8 -6 -12M${a} ${b} q2 -8 6 -12M${a} ${b} v-12"/>`).join('')}</g>
      ${butterfly('bc-bfly2', '#E89A4A')}`),
    fg: old('wh2') },
  // 3. Тогда: бабушка у печи, горячий хлеб, пар
  { scene: 'Тогда: бабушка печёт хлеб у печи, от хлеба идёт пар',
    art: S(`<defs>${lg('bc-wh3-wall', '#F1DDB4', '#E2C590')}${rg('bc-wh3-fire', '#FFD36B', '#E0702E', 1, .9)}</defs>
      <rect width="320" height="220" fill="url(#bc-wh3-wall)"/>
      <g transform="translate(230 30)"><rect width="64" height="56" rx="3" fill="#F9EBC8" ${L}/><path d="M32 0v56M0 28h64" ${L2}/></g>
      <path d="M228 86 L180 220 H320 V140Z" fill="#FFF3D0" opacity=".35"/>
      <rect y="184" width="320" height="36" fill="#CDAE7C"/><path d="M0 184h320" ${L}/>
      <g transform="translate(10 186)">
        <path d="M0 0 V-90 Q0 -132 64 -132 Q128 -132 128 -90 V0Z" fill="#D9A06E" ${L}/>
        <g stroke="#B97E4E" stroke-width="2" fill="none">${[-110, -90, -70, -50, -30].map((y, i) => `<path d="M${i % 2 ? 8 : 0} ${y} H128"/>`).join('')}<path d="M40 -110v20M90 -90v20M30 -70v20M80 -50v20M50 -30v20"/></g>
        <path d="M28 0 V-46 Q28 -70 64 -70 Q100 -70 100 -46 V0Z" fill="#3A2412" ${L}/>
        <g class="bc-fire"><path d="M42 0 q-6 -20 8 -32 q-2 14 8 18 q0 -18 10 -28 q4 20 14 22 q6 -10 2 -16 q14 12 8 36z" fill="url(#bc-wh3-fire)" ${L2}/></g>
        <g transform="translate(64 -8)"><path d="M-20 0 q20 -14 40 0z" fill="#E2A54C" ${L2}/></g>
      </g>
      ${grandma(176, 200, 1.3, { arms: 'hold', extra: `<g transform="translate(0 -44)"><path d="M-16 0 Q0 -16 16 0 Q0 6 -16 0Z" fill="#D9963E" ${L2}/><path d="M-8 -4 q3 -3 6 0M2 -6 q3 -3 6 0" stroke="#B5742A" stroke-width="1.6" fill="none"/></g>` })}
      <g transform="translate(220 176)"><rect width="96" height="8" rx="2" fill="${P.wood}" ${L}/><path d="M10 8v30M86 8v30" ${L}/>
        <path d="M14 0 Q34 -26 54 0Z" fill="#D9963E" ${L2}/><path d="M50 0 Q70 -20 90 0Z" fill="#E2A54C" ${L2}/>
        <path d="M24 -8 q4 -4 8 0M34 -12 q4 -4 8 0M62 -6 q4 -4 8 0" stroke="#B5742A" stroke-width="1.8" fill="none"/></g>
      ${steam(254, 150, 'bc-steam', '#FFFDF4')}${steam(290, 156, 'bc-steam bc-steam2', '#FFFDF4')}`),
    fg: old('wh3') },
  // 4. Тогда: дедушка копает в саду под яблоней, маленький Бомбора прыгает с мячом
  { scene: 'Тогда: дедушка работает в саду, маленький Бомбора играет во дворе с мячом',
    pup: { mood: 'cheer', pose: 'jump', left: 76, bottom: 8, h: 52 },
    art: S(`<defs>${lg('bc-wh4-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-wh4-sky)"/>
      <path d="M0 120 q80 -26 160 -6 t160 -10 V220 H0z" fill="${P.hill}" ${L}/>
      <rect y="160" width="320" height="60" fill="${P.grass}"/><path d="M0 160 q160 -8 320 0" fill="none" ${L}/>
      ${fence(170, 330, 160, 22)}
      ${tree(54, 176, 1.25, { apples: true })}
      <g class="bc-apple"><circle cx="78" cy="96" r="5" fill="#D4553A" ${L2}/></g>
      <path d="M96 204 q18 -12 36 0z" fill="#8A6238" ${L2}/>
      ${grandpa(140, 204, 1.15, { arms: 'hold', back: '' })}
      <g transform="translate(118 206)"><g class="bc-dig" style="transform-origin:28px -60px"><path d="M28 -78 L8 -10" stroke="${P.wood2}" stroke-width="5" stroke-linecap="round"/><path d="M22 -82 h12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M0 -14 l14 4 -4 12 q-10 2 -14 -6z" fill="#A9AAA8" ${L2}/></g></g>
      <g transform="translate(206 200)"><g class="bc-bounce"><circle cy="-8" r="9" fill="#E01A3C" ${L2}/><path d="M-8 -10 q8 6 16 0" stroke="#FDFAEF" stroke-width="2" fill="none"/></g><ellipse class="bc-bshadow" cx="0" cy="1" rx="9" ry="2.4" fill="${INK}" opacity=".2"/></g>`),
    fg: old('wh4') },
  // 5. Сегодня: Бомбора шагает по яркому городу
  { scene: 'Сегодня: Бомбора шагает по яркому городу среди многоэтажек',
    pup: { mood: 'happy', pose: 'rest', walk: true, left: 50, bottom: 3, h: 76 },
    art: S(`<defs>${lg('bc-wh5-sky', '#8CC8F5', '#E3F4FF')}</defs><rect width="320" height="220" fill="url(#bc-wh5-sky)"/>
      ${sun(284, 34, 16)}
      <g class="bc-cloud"><path d="M30 46 q4 -16 20 -12 q8 -14 24 -4 q16 -2 16 12z" fill="#fff" ${L2}/></g>
      <g class="bc-cloud2"><path d="M180 30 q3 -12 15 -9 q6 -10 18 -3 q12 -1 12 9z" fill="#fff" ${L2}/></g>
      ${[[4, 70, 54, '#F5B820'], [62, 40, 60, '#E01A3C'], [128, 84, 50, '#9CCB86'], [184, 54, 56, '#1B5FB0'], [246, 76, 70, '#F28C5A']].map(([x, y, w, c]) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${200 - y}" fill="${c}" ${L}/>
        <g fill="#DFF1FF" stroke="${INK}" stroke-width="1.8">${Array.from({ length: Math.floor((150 - y) / 22) + 1 }, (_, r) => Array.from({ length: Math.floor((w - 8) / 16) }, (_, k) => `<rect class="${(r + k) % 5 === 1 ? 'bc-win' : ''}" style="animation-delay:${(r * 3 + k) * .37}s" x="${8 + k * 16}" y="${10 + r * 22}" width="9" height="12" rx="1"/>`).join('')).join('')}</g></g>`).join('')}
      ${gull('bc-gull')}
      <rect y="162" width="320" height="22" fill="#7A8796"/><path d="M0 162h320M0 184h320" ${L}/>
      <path d="M0 173h320" stroke="#FDFAEF" stroke-width="2.5" stroke-dasharray="14 12"/>
      <g class="bc-car"><g transform="translate(0 170)"><path d="M0 0 v-12 q0 -6 6 -6 h10 l8 -9 h22 l10 9 h8 q6 0 6 6 v12z" fill="#F5B820" ${L}/><path d="M26 -25 h18 l7 7 h-25z" fill="#BFE3FF" ${L2}/><circle cx="16" cy="2" r="5.5" fill="${INK}"/><circle cx="56" cy="2" r="5.5" fill="${INK}"/></g></g>
      <rect y="184" width="320" height="36" fill="#E9DCC6"/><path d="M0 184h320" ${L}/><g stroke="#CDBEA4" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 40} 184 l-10 36"/>`).join('')}</g>`) },
]

const DOG: StoryFrame[] = [
  // 1. Тогда: чёрная собака с мячом, маленький Бомбора радуется
  { scene: 'Тогда: чёрная собака держит мяч, маленький Бомбора радуется',
    pup: { mood: 'cheer', pose: 'rest', left: 73, bottom: 9, h: 54 },
    art: S(`<defs>${lg('bc-dg1-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-dg1-sky)"/>
      ${house(-30, 160, .95, {})}
      ${tree(290, 168, .9)}
      <rect y="156" width="320" height="64" fill="${P.grass}"/><path d="M0 156 q160 -8 320 0" fill="none" ${L}/>
      ${fence(110, 330, 156, 20)}
      ${dog(118, 200, 1.6, { ball: true })}
      ${butterfly('bc-bfly1', '#E89A4A')}`),
    fg: old('dg1') },
  // 2. Тогда: двор, мяч летит, собака прыгает, маленький Бомбора скачет
  { scene: 'Тогда: игра во дворе — мяч летит, собака прыгает, маленький Бомбора скачет',
    pup: { mood: 'cheer', pose: 'jump', left: 24, bottom: 8, h: 52 },
    art: S(`<defs>${lg('bc-dg2-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-dg2-sky)"/>
      ${sun(160, 36, 14, 'bc-rays', '#F0C060')}
      <path d="M0 116 q90 -30 180 -8 t140 -8 V220 H0z" fill="${P.hill}" ${L}/>
      <rect y="156" width="320" height="64" fill="${P.grass}"/><path d="M0 156 q160 -8 320 0" fill="none" ${L}/>
      ${fence(-4, 330, 156, 20)}
      <path d="M96 110 Q160 30 226 96" fill="none" stroke="#8A6238" stroke-width="2" stroke-dasharray="3 7" opacity=".6"/>
      <g class="bc-arc"><circle cx="0" cy="0" r="9" fill="#E01A3C" ${L2}/><path d="M-8 -2 q8 6 16 0" stroke="#FDFAEF" stroke-width="2" fill="none"/></g>
      <g transform="translate(232 200)"><g class="bc-djump">${dog(0, 0, 1.5, { flip: true, tail: 'bc-tail' })}</g></g>
      <ellipse cx="236" cy="202" rx="30" ry="3" fill="${INK}" opacity=".12"/>`),
    fg: old('dg2') },
  // 3. Тогда: утро, тропинка в школу; маленький Бомбора с рюкзаком, собака рядом
  { scene: 'Тогда: утром маленький Бомбора с рюкзаком идёт в школу, собака идёт рядом',
    pup: { mood: 'happy', pose: 'rest', walk: true, left: 40, bottom: 5, h: 54 },
    art: S(`<defs>${lg('bc-dg3-sky', '#F6D9B0', '#FBF0DA')}</defs><rect width="320" height="220" fill="url(#bc-dg3-sky)"/>
      <g class="bc-sunup">${sun(60, 96, 16, 'bc-rays', '#F0B850')}</g>
      <path d="M0 104 q80 -24 160 -8 t160 -10 V220 H0z" fill="${P.hill}" ${L}/>
      <g transform="translate(214 104)"><rect width="76" height="34" fill="#E8D1A4" ${L2}/><path d="M-6 0 L38 -18 L82 0Z" fill="${P.roof}" ${L2}/>
        <g fill="#BFD7C8" stroke="${INK}" stroke-width="1.5">${[8, 22, 46, 60].map(a => `<rect x="${a}" y="8" width="8" height="10"/>`).join('')}</g><rect x="32" y="16" width="12" height="18" fill="${P.wood}" stroke="${INK}" stroke-width="1.5"/></g>
      <rect y="138" width="320" height="82" fill="${P.grass}"/><path d="M0 138 q160 -6 320 0" fill="none" ${L}/>
      <path d="M100 220 Q120 190 180 170 Q240 150 246 138 L254 138 Q256 156 200 178 Q150 198 170 220Z" fill="#E6CFA0" ${L2}/>
      ${tree(20, 160, .8)}${tree(300, 150, .6)}
      ${gull('bc-gull')}
      <path d="M108 104 q4 4 0 10 h-28 q-4 -6 0 -10z" fill="none"/>
      <g transform="translate(128 130)"><rect x="-34" y="2" width="68" height="42" rx="12" fill="#1B5FB0" ${L}/><rect x="-24" y="-4" width="48" height="12" rx="5" fill="#2F7BD0" ${L2}/></g>
      <g transform="translate(206 208)">${dog(0, 0, 1.15, { tail: 'bc-tail', legs: 'bc-dleg' })}</g>`),
    fg: old('dg3') },
  // 4. Сегодня: Нино с кошкой на руках, Бомбора машет
  { scene: 'Сегодня: Нино держит кошку на руках, Бомбора рядом машет',
    pup: { mood: 'happy', pose: 'wave', left: 75, bottom: 6, h: 76 },
    art: S(`<defs>${lg('bc-dg4-wall', '#FFEFC9', '#FFE0A0')}${lg('bc-dg4-sky', '#8CC8F5', '#E3F4FF')}</defs>
      <rect width="320" height="220" fill="url(#bc-dg4-wall)"/>
      <g transform="translate(150 24)"><rect width="80" height="80" rx="5" fill="url(#bc-dg4-sky)" ${L}/>${sun(58, 22, 10)}<path d="M40 0v80M0 40h80" ${L}/></g>
      <path d="M150 104 L120 210 H230 L230 104Z" fill="#FFF8DE" opacity=".35" class="bc-beam"/>
      ${floorNow(200)}
      ${nino(96, 212, 1.5, { arms: 'hold' })}
      ${cat(96, 158, 0.95)}
      <g transform="translate(96 160)"><path d="M-24 -6 Q0 4 24 -6" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/><path d="M-24 -6 Q0 4 24 -6" fill="none" stroke="#F6CBA8" stroke-width="5" stroke-linecap="round"/></g>
      <g transform="translate(24 200)"><g class="bc-sway" style="transform-origin:0 -26px"><path d="M0 -26 q-20 -18 -14 -40 q10 14 14 40 q4 -26 18 -36 q2 22 -18 36" fill="#9CCB86" ${L2}/></g><path d="M-10 0 l-3 -26 h26 l-3 26z" fill="#1B5FB0" ${L2}/></g>`) },
]

const SUMMER: StoryFrame[] = [
  // 1. Раннее утро в деревне: будильник звенит, солнце встаёт
  { scene: 'Раннее утро в деревне: звенит будильник, за окном встаёт солнце',
    art: S(`<defs>${lg('bc-su1-wall', '#EFD6A8', '#E2BE86')}${lg('bc-su1-sky', '#F3B98A', '#FBE9C6')}<clipPath id="bc-su1-clip"><rect x="120" y="24" width="150" height="110"/></clipPath></defs>
      <rect width="320" height="220" fill="url(#bc-su1-wall)"/>
      <g clip-path="url(#bc-su1-clip)"><rect x="120" y="24" width="150" height="110" fill="url(#bc-su1-sky)"/>
        <g class="bc-sunup">${sun(200, 100, 18, 'bc-rays', '#F0B850')}</g>
        <path d="M120 112 q40 -20 80 -6 t70 -4 V140 H120z" fill="${P.hill}" ${L2}/>
        <g transform="translate(240 120) scale(.5)">${house(-60, 0, .8, { smoke: true })}</g></g>
      <rect x="120" y="24" width="150" height="110" fill="none" ${L}/><path d="M195 24v110M120 79h150" ${L}/>
      <path d="M110 18 q10 60 0 120 h16 q-6 -60 0 -120z M280 18 q-10 60 0 120 h-16 q6 -60 0 -120z" fill="#D88A6A" ${L}/>
      <rect x="104" y="134" width="182" height="10" rx="2" fill="${P.wood}" ${L}/>
      ${alarm(150, 110, .9, 6.5)}
      <path d="M0 170 h96 v50 h-96z" fill="#E6D6B8" ${L}/><path d="M-4 150 q30 -10 60 0 v20 h-60z" fill="#FDFAEF" ${L}/>
      <path d="M0 176 q48 10 96 0 v44 h-96z" fill="#C8644A" ${L}/><g stroke="#A84E36" stroke-width="2">${[12, 36, 60, 84].map(a => `<path d="M${a} 184v30"/>`).join('')}</g>`),
    fg: old('su1') },
  // 2. Бабушка печёт хлеб у печи во дворе, девочка Нино собирает фрукты в корзину
  { scene: 'Тогда: бабушка печёт хлеб у печи, девочка Нино собирает фрукты в корзину',
    art: S(`<defs>${lg('bc-su2-sky', P.sky, P.sky2)}${rg('bc-su2-fire', '#FFD36B', '#E0702E', 1, .9)}</defs><rect width="320" height="220" fill="url(#bc-su2-sky)"/>
      <path d="M0 120 q80 -26 160 -6 t160 -10 V220 H0z" fill="${P.hill}" ${L}/>
      <rect y="166" width="320" height="54" fill="${P.grass}"/><path d="M0 166 q160 -8 320 0" fill="none" ${L}/>
      <g transform="translate(8 196)"><path d="M0 0 Q0 -84 52 -84 Q104 -84 104 0Z" fill="#D9A06E" ${L}/><path d="M16 -60 q36 -16 72 0" stroke="#B97E4E" stroke-width="2" fill="none"/>
        <path d="M32 0 V-26 Q32 -44 52 -44 Q72 -44 72 -26 V0Z" fill="#3A2412" ${L2}/><g class="bc-fire"><path d="M38 0 q-2 -14 6 -22 q2 10 8 10 q0 -12 8 -18 q4 14 10 16 q4 8 -2 14z" fill="url(#bc-su2-fire)" ${L2}/></g>
        <rect x="76" y="-104" width="14" height="24" fill="#B9725A" ${L2}/>
        <g class="bc-smoke"><circle class="bc-puff" cx="83" cy="-112" r="6" fill="#EFE6D6" ${L2}/><circle class="bc-puff" style="animation-delay:-1.2s" cx="88" cy="-126" r="8" fill="#EFE6D6" ${L2}/></g></g>
      ${grandma(132, 204, 1.15, { arms: 'hold', extra: `<g transform="translate(0 -44)"><path d="M-16 0 Q0 -16 16 0 Q0 6 -16 0Z" fill="#D9963E" ${L2}/></g>` })}
      ${steam(132, 140, 'bc-steam', '#FFFDF4')}
      ${tree(256, 178, 1.2, { apples: true })}
      <g class="bc-drop"><circle cx="0" cy="0" r="5.5" fill="#D4553A" ${L2}/></g>
      ${girl(234, 206, .8, { arms: 'up' })}
      <g transform="translate(278 206)"><path d="M-16 -18 h32 l-4 18 h-24z" fill="#C98B4A" ${L2}/><path d="M-14 -18 q14 -20 28 0" fill="none" ${L2}/>
        <circle cx="-6" cy="-20" r="5" fill="#D4553A" ${L2}/><circle cx="5" cy="-21" r="5" fill="#E8A040" ${L2}/><path d="M-14 -10 h28" stroke="#A86E35" stroke-width="1.6"/></g>`),
    fg: old('su2') },
  // 3. Двор: девочка Нино качается на качелях, куры клюют
  { scene: 'Тогда: девочка Нино качается на качелях во дворе, рядом клюют куры',
    art: S(`<defs>${lg('bc-su3-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-su3-sky)"/>
      ${sun(280, 36, 14, 'bc-rays', '#F0C060')}
      <path d="M0 116 q80 -26 160 -6 t160 -10 V220 H0z" fill="${P.hill}" ${L}/>
      <rect y="160" width="320" height="60" fill="${P.grass}"/><path d="M0 160 q160 -8 320 0" fill="none" ${L}/>
      ${fence(170, 330, 160, 20)}
      <path d="M30 210 Q24 120 40 40 L56 40 Q48 120 56 210Z" fill="${P.wood2}" ${L}/>
      <path d="M44 52 Q110 40 176 50" stroke="${P.wood2}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M44 52 Q110 40 176 50" fill="none" ${L} stroke-width="2"/>
      <g class="bc-sway" style="transform-origin:60px 40px"><path d="M10 50 Q0 10 40 4 Q70 -16 110 0 Q150 -10 180 18 Q200 40 176 56 Q140 66 110 54 Q80 66 50 60 Q14 70 10 50Z" fill="${P.leaf}" ${L}/></g>
      <g class="bc-swing" style="transform-origin:118px 50px">
        <path d="M100 50 V150 M136 50 V150" stroke="#8A6238" stroke-width="2.5"/>
        ${girl(118, 166, .85, { arms: 'rope', sit: true })}
        <rect x="94" y="148" width="48" height="7" rx="2" fill="${P.wood}" ${L2}/>
      </g>
      ${hen(222, 204, 1, false, 0)}${hen(268, 196, .9, true, .7, '#D9A067')}${hen(196, 214, .85, false, 1.3, '#E8D2B0')}
      <g fill="#E8D070">${[[240, 206], [250, 210], [210, 214], [256, 200]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.6"/>`).join('')}</g>`),
    fg: old('su3') },
  // 4. Вечер: дедушка читает в кресле под лампой, девочка Нино слушает
  { scene: 'Тогда: вечером дедушка читает книгу в кресле под лампой, девочка Нино слушает',
    art: S(`<defs>${lg('bc-su4-wall', '#D9B582', '#C89D68')}${lg('bc-su4-sky', '#3E3566', '#6E5A86')}${rg('bc-su4-glow', '#FFE9A0', '#FFE9A0', .75, 0)}</defs>
      <rect width="320" height="220" fill="url(#bc-su4-wall)"/>
      <g transform="translate(206 26)"><rect width="76" height="70" rx="3" fill="url(#bc-su4-sky)" ${L}/>
        <path d="M54 14 a10 10 0 1 0 8 15 a8 8 0 1 1 -8 -15z" fill="#FFF3C2"/>
        <g fill="#FFF3C2">${[[12, 14], [28, 40], [16, 54], [40, 22], [64, 52]].map(([a, b], i) => `<circle class="bc-star" style="animation-delay:${i * .35}s" cx="${a}" cy="${b}" r="1.8"/>`).join('')}</g>
        <path d="M38 0v70M0 35h76" ${L2}/></g>
      <rect y="190" width="320" height="30" fill="#A87C50"/><path d="M0 190h320" ${L}/>
      <ellipse cx="160" cy="206" rx="110" ry="10" fill="#B84A3A" ${L2}/>
      <g transform="translate(46 30)"><path d="M0 0 V156" stroke="${INK}" stroke-width="3"/><path d="M-12 156 h24" ${L}/>
        <ellipse class="bc-glow" cx="10" cy="60" rx="90" ry="80" fill="url(#bc-su4-glow)"/>
        <path d="M-18 18 L-10 -6 H10 L18 18Z" fill="#E8B850" ${L}/></g>
      <g transform="translate(70 194)">
        <path d="M0 0 V-80 Q0 -96 18 -96 H74 Q92 -96 92 -80 V0Z" fill="#7A4E32" ${L}/>
        ${grandpa(46, 6, 1.15, { sit: true, arms: 'hold', dress: '#6E7F95', extra: `<g transform="translate(0 -40)"><path d="M-18 2 L0 6 L18 2 L18 -14 L0 -11 L-18 -14Z" fill="#8A4A2A" ${L2}/><path d="M-16 0 L0 4 L0 -11 L-16 -14Z M16 0 L0 4 L0 -11 L16 -14Z" fill="#F7ECD2" ${L2} stroke-width="1.4"/><g class="bc-page" style="transform-origin:0 -4px"><path d="M16 0 L0 4 L0 -11 L16 -14Z" fill="#FFF8E6" ${L2} stroke-width="1.4"/></g></g>` })}
        <rect x="-8" y="-50" width="18" height="50" rx="7" fill="#8A5A3A" ${L}/><rect x="82" y="-50" width="18" height="50" rx="7" fill="#8A5A3A" ${L}/>
      </g>
      <g transform="translate(216 202)"><rect x="-14" y="-18" width="28" height="18" rx="3" fill="${P.wood}" ${L2}/></g>
      ${girl(216, 196, .85, { sit: true, arms: 'hold' })}`),
    fg: old('su4') },
  // 5. Зима в городе: идёт снег, окна светятся
  { scene: 'Тогда: зима в городе, падает снег, в окнах горит свет',
    art: S(`<defs>${lg('bc-su5-sky', '#6F7FA6', '#C7C3D4')}${rg('bc-su5-lamp', '#FFE6A0', '#FFE6A0', .7, 0)}</defs>
      <rect width="320" height="220" fill="url(#bc-su5-sky)"/>
      ${[[0, 70, 70, '#B98E6A'], [64, 46, 64, '#C9A57A'], [124, 80, 54, '#A9886A'], [172, 56, 70, '#BF9670'], [238, 74, 82, '#B08560']].map(([x, y, w, c]) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${190 - y}" fill="${c}" ${L}/>
        <path d="M-2 0 q${w / 2} -8 ${w + 4} 0 v5 h-${w + 4}z" fill="#FDFAEF" ${L2}/>
        <g stroke="${INK}" stroke-width="1.6">${Array.from({ length: Math.floor((150 - y) / 22) + 1 }, (_, r) => Array.from({ length: Math.floor((w - 8) / 16) }, (_, k) => `<rect class="${(r * 2 + k) % 3 ? 'bc-lit' : ''}" style="animation-delay:${(r + k * 2) * .45}s" x="${8 + k * 16}" y="${14 + r * 22}" width="9" height="12" rx="1" fill="${(r * 2 + k) % 3 ? '#FFD36B' : '#5C5A70'}"/>`).join('')).join('')}</g></g>`).join('')}
      <rect y="186" width="320" height="34" fill="#F4F1EA"/><path d="M0 186 q160 -6 320 0" fill="none" ${L}/>
      <g transform="translate(150 186)"><path d="M0 0 V-86 q0 -10 12 -10" fill="none" stroke="${INK}" stroke-width="4"/><circle class="bc-glow" cx="16" cy="-82" r="36" fill="url(#bc-su5-lamp)"/><path d="M6 -94 h18 l-3 8 h-12z" fill="#FFD36B" ${L2}/></g>
      <g class="bc-snow1" fill="#fff">${[0, -200].map(o => Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 47) % 320}" cy="${(i * 31) % 200 + o}" r="${1.6 + (i % 3) * .6}"/>`).join('')).join('')}</g>`),
    fg: old('su5', `<g class="bc-snow2" fill="#fff">${[0, -200].map(o => Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 71 + 20) % 320}" cy="${(i * 43) % 200 + o}" r="${2.6 + (i % 2)}" stroke="${INK}" stroke-width=".8"/>`).join('')).join('')}</g>`) },
]

const SCHOOL: StoryFrame[] = [
  // 1. Школа рядом с домом: короткая тропинка
  { scene: 'Тогда: школа совсем рядом с домом, к ней ведёт короткая тропинка',
    art: S(`<defs>${lg('bc-sc1-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-sc1-sky)"/>
      ${sun(40, 34, 13, 'bc-rays', '#F0C060')}
      <path d="M0 116 q80 -20 160 -6 t160 -10 V220 H0z" fill="${P.hill}" ${L}/>
      <rect y="164" width="320" height="56" fill="${P.grass}"/><path d="M0 164 q160 -8 320 0" fill="none" ${L}/>
      ${house(14, 182, .72)}
      <g transform="translate(170 182)"><rect width="140" height="88" y="-88" fill="#E8D1A4" ${L}/><path d="M-10 -88 L70 -118 L150 -88Z" fill="${P.roof}" ${L}/>
        <g fill="#BFD7C8" stroke="${INK}" stroke-width="2">${[12, 36, 84, 108].map(a => `<rect x="${a}" y="-76" width="18" height="20"/><rect x="${a}" y="-44" width="18" height="20"/>`).join('')}<circle cx="70" cy="-100" r="7"/></g>
        <path d="M54 0 V-34 h32 V0" fill="${P.wood}" ${L}/><path d="M70 -34v34" stroke="${P.wood2}" stroke-width="2"/><path d="M48 0 h44 v4 h-44z" fill="#CDB07A" ${L2}/></g>
      <path d="M88 186 Q150 176 240 186 L240 196 Q150 188 92 196Z" fill="#E6CFA0" ${L2}/>
      ${girl(148, 194, .62, { arms: 'down', back: `<rect x="-11" y="-66" width="22" height="22" rx="4" fill="#1B5FB0" ${L2}/>` })}
      ${tree(116, 170, .55)}`),
    fg: old('sc1') },
  // 2. Утро: будильник, стрелки на семи
  { scene: 'Тогда: утро, будильник показывает семь часов',
    art: S(`<defs>${lg('bc-sc2-wall', '#F2DCB0', '#E6C690')}${lg('bc-sc2-sky', '#F3B98A', '#FBE9C6')}</defs>
      <rect width="320" height="220" fill="url(#bc-sc2-wall)"/>
      <g transform="translate(22 26)"><rect width="76" height="76" rx="3" fill="url(#bc-sc2-sky)" ${L}/><g class="bc-sunup">${sun(38, 64, 13, 'bc-rays', '#F0B850')}</g><path d="M0 60 q38 -12 76 0 v16 h-76z" fill="${P.hill}"/><rect width="76" height="76" rx="3" fill="none" ${L}/><path d="M38 0v76M0 38h76" ${L2}/></g>
      <g transform="translate(196 116)"><path d="M0 0 h130 v104 h-130z" fill="#E6D6B8" ${L}/><path d="M6 0 q20 -16 46 -6 v18 h-46z" fill="#FDFAEF" ${L2}/><path d="M0 18 q60 12 130 2 v84 h-130z" fill="#C8644A" ${L}/></g>
      <rect x="110" y="166" width="96" height="54" fill="${P.wood}" ${L}/><path d="M110 178h96" stroke="${P.wood2}" stroke-width="3"/><circle cx="158" cy="196" r="3" fill="${INK}"/>
      ${alarm(158, 128, 1.35, 7)}`),
    fg: old('sc2') },
  // 3. Чашка горячего чая, пар
  { scene: 'Тогда: на столе чашка горячего чая, от неё идёт пар',
    art: S(`<defs>${lg('bc-sc3-wall', '#F4E0B8', '#E8C994')}${lg('bc-sc3-tea', '#C9762E', '#8A4A1E')}</defs>
      <rect width="320" height="220" fill="url(#bc-sc3-wall)"/>
      <g transform="translate(206 22)"><rect width="88" height="78" rx="3" fill="#FBEBC6" ${L}/><path d="M44 0v78M0 39h88" ${L2}/></g>
      <path d="M210 100 L140 220 H250 L294 100Z" fill="#FFF8E0" opacity=".35" class="bc-beam"/>
      <rect y="150" width="320" height="70" fill="#D7B07A"/><path d="M0 150h320" ${L}/>
      <path d="M0 150 h320 v14 h-320z" fill="#F2E4C8" ${L2}/><g fill="#C8644A">${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 16}" y="152" width="8" height="10" opacity=".6"/>`).join('')}</g>
      <g transform="translate(150 186)">
        <ellipse cx="0" cy="6" rx="52" ry="10" fill="#FDFAEF" ${L}/>
        ${steam(0, -66, 'bc-steam', '#FFFFFF')}
        <path d="M-34 -58 h68 l-6 48 q-2 14 -28 14 q-26 0 -28 -14z" fill="#FDFAEF" ${L}/>
        <path d="M34 -48 q20 0 18 16 q-2 14 -22 14" fill="none" ${L} stroke-width="5"/>
        <ellipse cx="0" cy="-58" rx="34" ry="7" fill="url(#bc-sc3-tea)" ${L2}/>
        <g class="bc-swirl" style="transform-origin:0 -58px"><path d="M-14 -58 q14 -6 24 0" stroke="#E8A860" stroke-width="2" fill="none" stroke-linecap="round"/></g>
        <path d="M-26 -38 q26 6 52 0" stroke="#C8644A" stroke-width="4" fill="none"/>
      </g>
      <g transform="translate(250 190)"><circle r="16" fill="#F5D84A" ${L}/><circle r="11" fill="#FBEE9A"/><path d="M0 -11v22M-11 0h22M-8 -8l16 16M8 -8l-16 16" stroke="#E8C030" stroke-width="1.6"/></g>
      <g transform="translate(50 182)"><path d="M-30 0 Q0 -30 30 0Z" fill="#D9963E" ${L}/><path d="M-12 -12 q4 -4 8 0M2 -14 q4 -4 8 0" stroke="#B5742A" stroke-width="1.8" fill="none"/></g>`),
    fg: old('sc3') },
  // 4. Учительница у доски с рисунками
  { scene: 'Тогда: учительница у доски показывает рисунки указкой',
    art: S(`<defs>${lg('bc-sc4-wall', '#EFD9AE', '#E2C592')}</defs>
      <rect width="320" height="220" fill="url(#bc-sc4-wall)"/>
      <rect x="110" y="24" width="196" height="112" rx="4" fill="#4E6B52" stroke="${P.wood2}" stroke-width="8"/><rect x="110" y="24" width="196" height="112" rx="4" fill="none" ${L}/>
      <g fill="none" stroke="#F4F1E6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="146" cy="58" r="12"/><path d="M146 38v-6M146 78v6M126 58h-6M166 58h6M132 44l-4 -4M160 44l4 -4M132 72l-4 4M160 72l4 4"/>
        <path d="M188 92 l18 -30 18 30z"/><rect x="238" y="60" width="30" height="30"/>
        <path d="M150 118 v-12 l14 -10 14 10 v12z M160 118 v-8 h8 v8"/>
        <circle cx="216" cy="116" r="6"/><path d="M216 110 q-6 -8 0 -12 q6 4 0 12M210 116 q-8 -2 -10 4M222 116 q8 -2 10 4"/>
        <path d="M270 112 q8 -16 18 0 q-4 10 -18 0z"/>
      </g>
      <path d="M116 136 h184 v6 h-184z" fill="${P.wood}" ${L2}/><rect x="130" y="131" width="12" height="5" fill="#FDFAEF" ${L2} stroke-width="1"/>
      <rect y="186" width="320" height="34" fill="#B99068"/><path d="M0 186h320" ${L}/>
      ${person({ x: 70, y: 200, s: 1.4, hair: 'teacher', dress: '#1B5FB0', legs: '#5A4636', arms: 'down' })}
      <g transform="translate(86 116)"><g class="bc-pointer" style="transform-origin:0 0">${limb('M0 0 Q12 -6 22 -18', '#F6CBA8', 6)}<path d="M20 -16 L64 -56" stroke="${P.wood2}" stroke-width="3.5" stroke-linecap="round"/></g></g>
      <g class="bc-chalk" fill="#fff" opacity=".8"><circle cx="150" cy="70" r="1.5"/><circle cx="154" cy="74" r="1.2"/><circle cx="146" cy="76" r="1"/></g>`),
    fg: old('sc4', `<g transform="translate(0 196)"><path d="M150 24 V-6 h120 V24" fill="${P.wood}" ${L}/><path d="M144 -10 h132 v8 h-132z" fill="#B97E4E" ${L}/></g>`) },
  // 5. Стопка книг и раскрытая книга
  { scene: 'Тогда: стопка книг и раскрытая книга, Нино любила читать',
    art: S(`<defs>${lg('bc-sc5-wall', '#EED4A6', '#DDBB86')}${rg('bc-sc5-glow', '#FFE9A0', '#FFE9A0', .8, 0)}</defs>
      <rect width="320" height="220" fill="url(#bc-sc5-wall)"/>
      <g transform="translate(20 20)"><rect width="110" height="10" fill="${P.wood2}" ${L2}/>${[[4, '#C8644A'], [18, '#5B7FA8'], [30, '#8C9A58'], [44, '#D9A040'], [58, '#A85A6A'], [72, '#6E8B5A'], [86, '#C8644A']].map(([a, c]) => `<rect x="${a}" y="-34" width="12" height="34" fill="${c}" ${L2}/>`).join('')}</g>
      ${lampShade(250, 40, 'bc-sc5-glow')}
      <rect y="160" width="320" height="60" fill="${P.wood}"/><path d="M0 160h320" ${L}/><path d="M0 170h320" stroke="${P.wood2}" stroke-width="3"/>
      <g transform="translate(70 196)">${[[0, -18, '#C8644A', 76], [4, -36, '#5B7FA8', 68], [-2, -54, '#6E8B5A', 72], [6, -70, '#D9A040', 62], [2, -86, '#A85A6A', 66]].map(([dx, y, c, w]) => `<g transform="translate(${dx} ${y})"><rect x="${-w / 2}" y="0" width="${w}" height="16" rx="2" fill="${c}" ${L2}/><rect x="${-w / 2 + 4}" y="3" width="${w - 6}" height="10" fill="#FDFAEF" opacity=".85"/><path d="M${-w / 2 + 10} 0v16" stroke="${INK}" stroke-width="1.5"/></g>`).join('')}</g>
      ${openBook(212, 188, 1.25, '#C8644A')}
      ${moteDots([[230, 100], [262, 120], [244, 140], [276, 90]])}`),
    fg: old('sc5') },
  // 6. Мяч грустно лежит в углу, за окном дождь
  { scene: 'Тогда: футбольный мяч грустно лежит в углу комнаты',
    art: S(`<defs>${lg('bc-sc6-l', '#D8C4A0', '#C9B28A')}${lg('bc-sc6-r', '#E6D3AE', '#D6C09A')}${lg('bc-sc6-sky', '#9AA4B4', '#C8CCD2')}</defs>
      <path d="M0 0 H180 V160 L0 200Z" fill="url(#bc-sc6-l)"/><path d="M180 0 H320 V200 L180 160Z" fill="url(#bc-sc6-r)"/>
      <path d="M180 0 V160" ${L}/>
      <path d="M0 200 L180 160 L320 200 V220 H0Z" fill="#B99068" ${L}/>
      <g stroke="#A47C56" stroke-width="2"><path d="M60 220 L196 166M130 220 L214 170M200 220 L236 176"/></g>
      <g transform="translate(36 40)"><path d="M0 0 L90 -8 V80 L0 92Z" fill="url(#bc-sc6-sky)" ${L}/><path d="M45 -4 V86M0 46 L90 36" ${L2}/>
        <g class="bc-rain" stroke="#6E7A90" stroke-width="2" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => `<path d="M${6 + i * 9} ${(i * 23) % 60} l-3 10"/>`).join('')}</g></g>
      <path d="M180 0 l-24 10 q8 10 24 6" fill="none" stroke="#8A7A66" stroke-width="1.2"/><path d="M180 0 l-14 16M180 0 l-28 4" stroke="#8A7A66" stroke-width="1"/>
      <g transform="translate(176 176)"><ellipse cx="0" cy="16" rx="26" ry="5" fill="${INK}" opacity=".18"/><g class="bc-sad" style="transform-origin:0 16px">
        <circle cx="0" cy="-6" r="22" fill="#F4F0E6" ${L}/>
        <path d="M0 -14 l8 6 -3 9 h-10 l-3 -9z" fill="#3A3434" ${L2} stroke-width="1.4"/>
        <path d="M-16 -18 l6 2 1 7 -7 3 -4 -6z M16 -18 l-6 2 -1 7 7 3 4 -6z M-8 12 l3 -6 h10 l3 6 q-8 4 -16 0z" fill="#3A3434"/>
        <path d="M-14 -22 q4 -6 10 -6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>
      <g fill="#C8B69A">${[[230, 204], [120, 210]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="6" ry="2.6"/>`).join('')}</g>`),
    fg: old('sc6') },
]

// Фото маленького Бомборы (сепия): та же кукла, что в кадрах, вставленная в рамку
const littleBomboraPhoto = (id) => `<defs><filter id="${id}-sep"><feColorMatrix type="matrix" values=".39 .77 .19 0 0  .35 .69 .17 0 0  .27 .53 .13 0 0  0 0 0 1 0"/></filter>${lg(id + '-ph', '#EEDBB2', '#D3B27C')}</defs>
  <rect x="0" y="0" width="120" height="140" fill="#FBF4E2" ${L}/><rect x="10" y="10" width="100" height="104" fill="url(#${id}-ph)"/>
  <path d="M10 92 q50 -10 100 0 v22 h-100z" fill="#C2A06A"/>
  <g filter="url(#${id}-sep)"><svg x="30" y="22" width="60" height="90" viewBox="0 0 200 300">${bomboraBody('cheer').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></g>
  <rect x="10" y="10" width="100" height="104" fill="none" stroke="#8A6238" stroke-width="2"/>`

const MET: StoryFrame[] = [
  // 1. Сегодня: Нино и Бомбора у моря на скамейке
  { scene: 'Сегодня: Нино на скамейке у моря, Бомбора рядом',
    pup: { mood: 'happy', pose: 'rest', left: 74, bottom: 6, h: 76 },
    art: S(`<defs>${lg('bc-mt1-sky', '#8CC8F5', '#DDF0FF')}</defs><rect width="320" height="220" fill="url(#bc-mt1-sky)"/>
      ${sun(270, 40, 18)}
      <g class="bc-cloud"><path d="M30 46 q4 -16 20 -12 q8 -14 24 -4 q16 -2 16 12z" fill="#fff" ${L2}/></g>
      ${gull('bc-gull')}
      <rect y="100" width="320" height="64" fill="#1B5FB0"/>
      <g class="bc-waves" fill="none" stroke="#BFE3FF" stroke-width="3" stroke-linecap="round"><path d="M-40 118 q10 -6 20 0 ${'t20 0 '.repeat(20)}"/><path d="M-30 140 q10 -6 20 0 ${'t20 0 '.repeat(20)}"/></g>
      <path d="M0 100h320" ${L}/>
      <path d="M0 162 q80 -8 160 0 t160 0 V220 H0z" fill="#F3D9A4" ${L}/>
      <g transform="translate(20 168)"><path d="M10 0 V-100" stroke="${P.wood2}" stroke-width="7"/><path d="M10 0 V-100" fill="none" ${L2}/>
        <g class="bc-palm" style="transform-origin:10px -100px"><path d="M10 -100 q-30 -6 -40 14 q20 -14 40 -14 q-20 -20 -44 -16 q28 0 44 16 q10 -24 34 -26 q-24 10 -34 26 q30 -10 44 4 q-24 -8 -44 -4z" fill="#3E9A5A" ${L2}/></g></g>
      <g transform="translate(58 196)"><rect x="0" y="-36" width="120" height="10" rx="3" fill="${P.wood}" ${L2}/><rect x="0" y="-22" width="120" height="8" rx="3" fill="${P.wood}" ${L2}/><path d="M10 -14 V8 M110 -14 V8 M10 -26 V-36 M110 -26 V-36" ${L}/></g>
      ${nino(104, 204, 1.25, { sit: true, arms: 'down' })}
      <g transform="translate(58 196)"><rect x="-4" y="-12" width="128" height="9" rx="3" fill="#B97E4E" ${L2}/></g>`) },
  // 2. Тогда: маленький Бомбора в деревне с собакой
  { scene: 'Тогда: маленький Бомбора в деревне со своей собакой',
    pup: { mood: 'cheer', pose: 'rest', left: 62, bottom: 9, h: 54 },
    art: S(`<defs>${lg('bc-mt2-sky', P.sky, P.sky2)}</defs><rect width="320" height="220" fill="url(#bc-mt2-sky)"/>
      ${sun(36, 36, 13, 'bc-rays', '#F0C060')}
      <path d="M0 110 q80 -24 160 -6 t160 -10 V220 H0z" fill="${P.hill}" ${L}/>
      ${house(200, 172, .9)}
      <rect y="166" width="320" height="54" fill="${P.grass}"/><path d="M0 166 q160 -8 320 0" fill="none" ${L}/>
      ${fence(-4, 180, 172, 20)}
      ${dog(100, 202, 1.4, { tail: 'bc-tail' })}
      ${hen(280, 210, .9, true, .4)}
      ${butterfly('bc-bfly2', '#E89A4A')}`),
    fg: old('mt2') },
  // 3. Сегодня: рыжий кот у окна, солнце
  { scene: 'Сегодня: рыжий кот сидит у окна, светит солнце',
    art: S(`<defs>${lg('bc-mt3-wall', '#FFE3D6', '#FFD0BE')}${lg('bc-mt3-sky', '#8CC8F5', '#E3F4FF')}<clipPath id="bc-mt3-clip"><rect width="192" height="134" rx="6"/></clipPath></defs>
      <rect width="320" height="220" fill="url(#bc-mt3-wall)"/>
      <g transform="translate(64 20)"><rect width="192" height="134" rx="6" fill="url(#bc-mt3-sky)" ${L}/>
        ${sun(150, 38, 18)}
        <rect x="0" y="90" width="192" height="44" fill="#1B5FB0"/><g clip-path="url(#bc-mt3-clip)"><g class="bc-waves2" fill="none" stroke="#BFE3FF" stroke-width="2.5" stroke-linecap="round"><path d="M-20 104 q8 -5 16 0 ${'t16 0 '.repeat(15)}"/></g></g>
        ${gull('bc-gull2')}
        <rect width="192" height="134" rx="6" fill="none" ${L}/><path d="M96 0v134" ${L}/></g>
      <g class="bc-curtain" style="transform-origin:58px 16px"><path d="M50 12 q14 70 -2 150 h20 q-8 -80 4 -150z" fill="#1B5FB0" ${L}/></g>
      <g class="bc-curtain2" style="transform-origin:262px 16px"><path d="M270 12 q-14 70 2 150 h-20 q8 -80 -4 -150z" fill="#1B5FB0" ${L}/></g>
      <path d="M40 154 h240 v12 h-240z" fill="#FDFAEF" ${L}/>
      <rect y="166" width="320" height="54" fill="#F4C9B4"/><path d="M0 166h320" ${L}/>
      ${cat(148, 156, 1.4)}
      <g transform="translate(234 156)"><g class="bc-sway" style="transform-origin:0 -20px"><path d="M0 -20 q-16 -14 -12 -32 q8 12 12 32 q4 -22 16 -30 q2 18 -16 30" fill="#9CCB86" ${L2}/></g><path d="M-10 0 l-3 -20 h26 l-3 20z" fill="#E01A3C" ${L2}/></g>`) },
  // 4. Сегодня: Бомбора показывает своё старое фото
  { scene: 'Сегодня: Бомбора показывает старое фото, где он маленький',
    pup: { mood: 'cheer', pose: 'point', left: 30, bottom: 6, h: 76 },
    art: S(`<defs>${lg('bc-mt4-wall', '#D9EEFA', '#BFE0F5')}</defs>
      <rect width="320" height="220" fill="url(#bc-mt4-wall)"/>
      ${floorNow(198)}
      <g transform="translate(210 178)"><rect x="-36" y="0" width="92" height="8" rx="2" fill="${P.wood}" ${L}/><path d="M-28 8v14M48 8v14" ${L}/></g>
      <g transform="translate(234 34)"><path d="M0 -14 V0" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="-16" r="3" fill="${INK}"/>
        <g class="bc-swing2" style="transform-origin:0 -14px"><path d="M0 -14 L-40 6 M0 -14 L40 6" stroke="${INK}" stroke-width="2"/><g transform="translate(-60 0)">${littleBomboraPhoto('bc-mt4')}</g></g></g>
      <g class="bc-spark" fill="#F5B820" ${L2}><path d="M188 52 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/><path d="M296 150 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/></g>`) },
  // 5. Море летом: волны, солнце, чайка; Бомбора прыгает у воды
  { scene: 'Море летом: волны, солнце, чайка; Бомбора прыгает у воды',
    pup: { mood: 'cheer', pose: 'jump', left: 46, bottom: 4, h: 74 },
    art: S(`<defs>${lg('bc-mt5-sky', '#7EC2F5', '#E0F3FF')}</defs><rect width="320" height="220" fill="url(#bc-mt5-sky)"/>
      ${sun(258, 44, 22)}
      ${gull('bc-gull')}${gull('bc-gull3')}
      <rect y="96" width="320" height="80" fill="#1B5FB0"/>
      <g class="bc-waves" fill="none" stroke="#BFE3FF" stroke-width="3" stroke-linecap="round"><path d="M-40 114 q10 -6 20 0 ${'t20 0 '.repeat(20)}"/><path d="M-30 136 q10 -6 20 0 ${'t20 0 '.repeat(20)}"/><path d="M-36 158 q10 -6 20 0 ${'t20 0 '.repeat(20)}"/></g>
      <path d="M0 96h320" ${L}/>
      <g class="bc-surf"><path d="M0 176 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V186 H0z" fill="#E6F5FF" ${L2}/></g>
      <path d="M0 184 q80 -6 160 0 t160 0 V220 H0z" fill="#F3D9A4" ${L}/>
      <g transform="translate(262 200)"><path d="M0 0 V-74" ${L}/><path d="M-40 -62 Q0 -100 40 -62z" fill="#E01A3C" ${L}/><path d="M-14 -62 Q0 -96 14 -62z" fill="#FDFAEF" ${L2}/></g>
      <g transform="translate(40 206)"><path d="M-12 0 q12 -18 24 0z" fill="#F5B820" ${L2}/><path d="M-8 -2 l-2 -10 8 4z" fill="#E01A3C" ${L2}/></g>
      <g class="bc-splash" fill="#E6F5FF" ${L2}><circle cx="120" cy="178" r="4"/><circle cx="212" cy="176" r="3.5"/><circle cx="104" cy="170" r="2.6"/><circle cx="226" cy="168" r="2.6"/></g>`) },
]

export const FRAMES = { album: ALBUM, where: WHERE, dog: DOG, summer: SUMMER, school: SCHOOL, met: MET }

export const STORY_CSS = `
.ss.on .bc-tail { animation: bc-wag .32s ease-in-out infinite alternate; }
@keyframes bc-wag { from { transform: rotate(-18deg) } to { transform: rotate(22deg) } }
.ss.on .bc-ctail { animation: bc-flick 1.6s ease-in-out infinite alternate; }
@keyframes bc-flick { from { transform: rotate(-8deg) } to { transform: rotate(14deg) } }
.ss.on .bc-blink { animation: bc-blink 3.2s steps(1) infinite; }
@keyframes bc-blink { 92% { transform: scaleY(.1) } 0%, 90%, 100% { transform: none } }
.ss.on .bc-puff { animation: bc-puff 3s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bc-puff { 0% { transform: translate(0, 10px) scale(.5); opacity: 0 } 20% { opacity: .95 } 100% { transform: translate(14px, -26px) scale(1.5); opacity: 0 } }
.ss.on .bc-steam path { animation: bc-steam 1.8s ease-in infinite; } .ss.on .bc-steam path:nth-child(2) { animation-delay: .7s; } .ss.on .bc-steam2 path { animation-duration: 2.2s; }
@keyframes bc-steam { 0% { transform: translateY(8px); opacity: 0 } 30% { opacity: .95 } 100% { transform: translateY(-16px); opacity: 0 } }
.ss.on .bc-sway { animation: bc-sway 3s ease-in-out infinite alternate; }
@keyframes bc-sway { from { transform: rotate(-2deg) } to { transform: rotate(2.5deg) } }
.ss.on .bc-rays { animation: bc-spin 10s linear infinite; }
@keyframes bc-spin { to { transform: rotate(360deg) } }
.bc-sunup { transform: translateY(18px); transition: transform 2.2s cubic-bezier(.2,.8,.3,1); } .ss.on .bc-sunup { transform: none; }
.ss.on .bc-glow { animation: bc-glow 2.6s ease-in-out infinite; }
@keyframes bc-glow { 0%, 100% { opacity: 1 } 40% { opacity: .8 } 46% { opacity: .55 } 52% { opacity: .9 } }
.ss.on .bc-star { animation: bc-twinkle 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes bc-twinkle { from { opacity: .3; transform: scale(.6) } to { opacity: 1; transform: scale(1.3) } }
.ss.on .bc-page { animation: bc-page 3.6s cubic-bezier(.5,0,.4,1) infinite; }
@keyframes bc-page { 0%, 25% { transform: scaleX(1) } 55%, 100% { transform: scaleX(-1) } }
.ss.on .bc-mote { animation: bc-mote 5s ease-in-out infinite; }
@keyframes bc-mote { 0% { transform: translate(0, 0); opacity: 0 } 30% { opacity: .9 } 100% { transform: translate(10px, -26px); opacity: 0 } }
.ss.on .bc-zoom { animation: bc-zoom 7s ease-in-out infinite alternate; transform-origin: 160px 110px; }
@keyframes bc-zoom { to { transform: scale(1.06) } }
.bc-shine { transform: translateX(-80px); } .ss.on .bc-shine { animation: bc-shine 3.4s ease-in-out infinite; }
@keyframes bc-shine { 0% { transform: translateX(-80px) } 60%, 100% { transform: translateX(340px) } }
.bc-bfly1 { transform: translate(200px, 120px); } .ss.on .bc-bfly1 { animation: bc-bfly1 7s ease-in-out infinite; }
@keyframes bc-bfly1 { 0% { transform: translate(200px, 130px) } 25% { transform: translate(230px, 96px) } 50% { transform: translate(180px, 80px) } 75% { transform: translate(150px, 110px) } 100% { transform: translate(200px, 130px) } }
.bc-bfly2 { transform: translate(240px, 120px); } .ss.on .bc-bfly2 { animation: bc-bfly2 6s ease-in-out infinite; }
@keyframes bc-bfly2 { 0% { transform: translate(250px, 130px) } 30% { transform: translate(290px, 104px) } 60% { transform: translate(260px, 84px) } 100% { transform: translate(250px, 130px) } }
.ss.on .bc-wing { animation: bc-wing .22s ease-in-out infinite alternate; }
@keyframes bc-wing { to { transform: scaleX(.3) } }
.ss.on .bc-qm { animation: bc-bob 1.6s ease-in-out infinite alternate; }
@keyframes bc-bob { from { transform: translate(208px, 62px) } to { transform: translate(208px, 56px) } }
.ss.on .bc-cloud { animation: bc-drift 10s ease-in-out infinite alternate; } .ss.on .bc-cloud2 { animation: bc-drift 13s ease-in-out infinite alternate-reverse; }
@keyframes bc-drift { to { transform: translateX(34px) } }
.ss.on .bc-curtain { animation: bc-curt 3.4s ease-in-out infinite alternate; } .ss.on .bc-curtain2 { animation: bc-curt2 3.8s ease-in-out infinite alternate; }
@keyframes bc-curt { from { transform: skewX(0) } to { transform: skewX(4deg) } } @keyframes bc-curt2 { from { transform: skewX(0) } to { transform: skewX(-4deg) } }
.ss.on .bc-cowtail { animation: bc-cowtail 1.4s ease-in-out infinite alternate; }
@keyframes bc-cowtail { from { transform: rotate(-12deg) } to { transform: rotate(16deg) } }
.ss.on .bc-cowhead { animation: bc-chew 1.1s ease-in-out infinite alternate; }
@keyframes bc-chew { from { transform: rotate(-3deg) } to { transform: rotate(5deg) } }
.ss.on .bc-grass path { animation: bc-sway 1.8s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
.ss.on .bc-fire { animation: bc-fire .35s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes bc-fire { from { transform: scale(1, .88) } to { transform: scale(.94, 1.08) } }
.ss.on .bc-dig { animation: bc-dig 1.2s ease-in-out infinite; }
@keyframes bc-dig { 0%, 100% { transform: rotate(0) } 40% { transform: rotate(-14deg) translateY(-4px) } 60% { transform: rotate(6deg) } }
.ss.on .bc-bounce { animation: bc-bounce .9s cubic-bezier(.3,0,.7,1) infinite alternate; }
@keyframes bc-bounce { from { transform: translateY(0) scale(1.08, .9) } 15% { transform: translateY(-4px) } to { transform: translateY(-46px) } }
.ss.on .bc-bshadow { animation: bc-bsh .9s cubic-bezier(.3,0,.7,1) infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes bc-bsh { to { transform: scale(.5); opacity: .08 } }
.ss.on .bc-apple { animation: bc-apple 4s ease-in infinite; }
@keyframes bc-apple { 0%, 55% { transform: translateY(0); opacity: 1 } 75% { transform: translateY(102px); opacity: 1 } 80%, 100% { transform: translateY(98px); opacity: 0 } }
.ss.on .bc-gull, .ss.on .bc-gull3 { animation: bc-fly 6s linear infinite; } .ss.on .bc-gull3 { animation-delay: -3s; animation-duration: 8s; }
.bc-gull { transform: translate(120px, 50px); } .bc-gull3 { transform: translate(60px, 30px); }
@keyframes bc-fly { from { transform: translate(-30px, 60px) } 50% { transform: translate(160px, 36px) } to { transform: translate(350px, 54px) } }
.bc-gull2 { transform: translate(40px, 50px); } .ss.on .bc-gull2 { animation: bc-fly2 7s linear infinite; }
@keyframes bc-fly2 { from { transform: translate(-30px, 56px) } 50% { transform: translate(90px, 40px) } to { transform: translate(210px, 52px) } }
.ss.on .bc-waves { animation: bc-slide 2.4s linear infinite; } .ss.on .bc-waves2 { animation: bc-slide2 2.4s linear infinite; }
@keyframes bc-slide { to { transform: translateX(-40px) } } @keyframes bc-slide2 { to { transform: translateX(-32px) } }
.ss.on .bc-surf { animation: bc-surf 2.6s ease-in-out infinite alternate; }
@keyframes bc-surf { from { transform: translate(0, 4px) } to { transform: translate(-20px, -2px) } }
.bc-splash { opacity: .9; } .ss.on .bc-splash { animation: bc-splash 1.6s ease-out infinite; }
@keyframes bc-splash { 0% { transform: translateY(6px); opacity: 0 } 30% { opacity: 1 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .bc-palm { animation: bc-sway 2.6s ease-in-out infinite alternate; }
.ss.on .bc-car { animation: bc-car 6s linear infinite; } .bc-car { transform: translateX(200px); }
@keyframes bc-car { from { transform: translateX(-90px) } to { transform: translateX(340px) } }
.ss.on .bc-win { animation: bc-winb 3s steps(1) infinite; }
@keyframes bc-winb { 50% { fill: #FFE9A0 } }
.bc-arc { transform: translate(160px, 66px); } .ss.on .bc-arc { animation: bc-arc 1.8s linear infinite; }
@keyframes bc-arc { 0% { transform: translate(96px, 112px) } 25% { transform: translate(126px, 72px) rotate(90deg) } 50% { transform: translate(160px, 60px) rotate(180deg) } 75% { transform: translate(194px, 72px) rotate(270deg) } 100% { transform: translate(226px, 98px) rotate(360deg) } }
.ss.on .bc-djump { animation: bc-djump 1.8s cubic-bezier(.3,0,.5,1) infinite; }
@keyframes bc-djump { 0%, 55% { transform: translateY(0) } 80% { transform: translateY(-30px) rotate(-6deg) } 100% { transform: translateY(0) } }
.ss.on .bc-dlega { animation: bc-step .4s ease-in-out infinite alternate; } .ss.on .bc-dlegb { animation: bc-step .4s ease-in-out infinite alternate-reverse; }
@keyframes bc-step { from { transform: rotate(-16deg) } to { transform: rotate(16deg) } }
.ss.on .bc-beam { animation: bc-beam 4s ease-in-out infinite alternate; } @keyframes bc-beam { from { opacity: .2 } to { opacity: .5 } }
.ss.on .bc-ring { animation: bc-ring .09s linear infinite alternate; }
@keyframes bc-ring { from { transform: rotate(-7deg) } to { transform: rotate(7deg) } }
.bc-ringl { opacity: .9; } .ss.on .bc-ringl { animation: bc-rl .2s steps(2) infinite; } @keyframes bc-rl { 50% { opacity: 0 } }
.ss.on .bc-drop { animation: bc-drop 2.8s ease-in infinite; }
.bc-drop { transform: translate(258px, 96px); }
@keyframes bc-drop { 0%, 40% { transform: translate(258px, 96px); opacity: 1 } 75% { transform: translate(276px, 184px); opacity: 1 } 85%, 100% { transform: translate(276px, 184px); opacity: 0 } }
.ss.on .bc-swing { animation: bc-swing 2.4s ease-in-out infinite alternate; }
@keyframes bc-swing { from { transform: rotate(-16deg) } to { transform: rotate(16deg) } }
.ss.on .bc-peck { animation: bc-peck 1.6s ease-in-out infinite; transform-origin: 0 0; }
@keyframes bc-peck { 0%, 60%, 100% { transform: rotate(0) } 70%, 80% { transform: rotate(28deg) } }
.ss.on .bc-snow1 { animation: bc-snow 7s linear infinite; } .ss.on .bc-snow2 { animation: bc-snow 4.5s linear infinite; }
@keyframes bc-snow { from { transform: translate(0, 0) } to { transform: translate(14px, 200px) } }
.bc-snow1, .bc-snow2 { transform: translate(0, 0); }
.ss.on .bc-lit { animation: bc-lit 2.4s ease-in-out infinite alternate; } @keyframes bc-lit { to { fill: #FFE9A8 } }
.ss.on .bc-pointer { animation: bc-point 1.6s ease-in-out infinite alternate; }
@keyframes bc-point { from { transform: rotate(6deg) } to { transform: rotate(-10deg) } }
.ss.on .bc-chalk circle { animation: bc-mote 2.2s ease-out infinite; }
.ss.on .bc-swirl { animation: bc-spin 3s linear infinite; }
.ss.on .bc-rain { animation: bc-rain .7s linear infinite; } @keyframes bc-rain { from { transform: translateY(-20px) } to { transform: translate(-4px, 14px) } }
.ss.on .bc-sad { animation: bc-sad 3s ease-in-out infinite; } @keyframes bc-sad { 0%, 70%, 100% { transform: rotate(0) } 80% { transform: rotate(-6deg) } 90% { transform: rotate(3deg) } }
.ss.on .bc-swing2 { animation: bc-sw2 2.2s ease-in-out infinite alternate; } @keyframes bc-sw2 { from { transform: rotate(-3deg) } to { transform: rotate(3deg) } }
.ss.on .bc-spark path { animation: bc-twinkle 1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
.ss.on .bc-spark path:nth-child(2) { animation-delay: .5s; }
@media (prefers-reduced-motion: reduce) { .ss [class*="bc-"] { animation: none !important; transition: none !important; } }
`
