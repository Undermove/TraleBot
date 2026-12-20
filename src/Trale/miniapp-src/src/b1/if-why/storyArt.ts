// @ts-nocheck — кадры историй модуля «Потому что и чтобы»: SVG-строки 320×220 (фон под куклой Бомборы и передний план).
// Живые сцены: кот облизывается над пустой тарелкой, молоко льётся в миску, снег за окном и пар над чаем, страницы книги
// листаются, будильник звенит, занавеска колышется от ветра, автобус едет в город, куртка качается на вешалке,
// холодильник мигает светом, хвост кота виновато ходит туда-сюда. Классы движений — с префиксом iw-, играют только
// на открытом кадре (.ss.on). Надписей на кадрах нет. Бомбора — он.
import { catBody } from '../../lessonkit/puppets'
import type { StoryFrame } from '../../lessonkit/data'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const rg = (id, a, ao = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${ao}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`

/* ── обстановка ── */
const wall = (id, a, b) => `<defs>${lg(id, a, b)}</defs><rect width="320" height="220" fill="url(#${id})"/>`
const floor = (y, c = '#D9A66A', c2 = '#C38E55') => `<rect y="${y}" width="320" height="${220 - y}" fill="${c}"/><path d="M0 ${y}h320" ${L}/><g stroke="${c2}" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 46 + 10} ${y + 4}l-8 ${220 - y}"/>`).join('')}</g>`
const snowfall = (w, h) => `<g class="iw-snow">${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 37) % w + 4}" cy="${(i * 23) % h - h}" r="${2 + (i % 3)}" fill="#fff"/>`).join('')}${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 41 + 13) % w}" cy="${(i * 29) % h}" r="${2 + (i % 2)}" fill="#fff"/>`).join('')}</g>`
const windowBox = (x, y, w, h, sky, inner = '', id = 'iww', open = false) => `<g transform="translate(${x} ${y})"><defs><clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath></defs>
  <rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="4" fill="#C98B4A" ${L}/><rect width="${w}" height="${h}" fill="${sky}" ${L2}/><g clip-path="url(#${id})">${inner}</g>
  ${open ? `<g class="iw-flap"><path d="M0 0 L-18 10 L-18 ${h + 6} L0 ${h}Z" fill="#DFF1FF" opacity=".8" ${L2}/></g><g class="iw-flap2"><path d="M${w} 0 L${w + 18} 10 L${w + 18} ${h + 6} L${w} ${h}Z" fill="#DFF1FF" opacity=".8" ${L2}/></g>`
    : `<path d="M${w / 2} 0 v${h} M0 ${h / 2} h${w}" stroke="#8C5A31" stroke-width="4"/>`}
  <rect x="-10" y="${h + 4}" width="${w + 20}" height="8" rx="2" fill="#E6D3B0" ${L2}/></g>`
const curtain = (x, y, h) => `<g class="iw-curtain"><path d="M${x} ${y} q16 ${h / 3} -4 ${h / 1.6} q14 ${h / 4} 2 ${h / 2.6} h22 q-6 -${h / 2} 4 -${h}z" fill="#F2A7B0" ${L2}/></g>`
const breeze = (x, y) => `<g class="iw-wind" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M${x} ${y} q20 -10 40 0 t40 0"/><path d="M${x + 10} ${y + 22} q20 -10 40 0 t30 0"/><path d="M${x} ${y + 44} q16 -8 32 0"/></g>`
const table = (x, y, w = 110, top = '#C98B4A') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-8" width="${w}" height="10" rx="3" fill="${top}" ${L}/><path d="M${-w / 2 + 8} 2 v30 M${w / 2 - 8} 2 v30" ${L}/></g>`
const steam = (x, y) => `<g class="iw-steam" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M${x} ${y} q-5 -7 0 -14 q5 -7 0 -14"/><path d="M${x + 10} ${y - 2} q-5 -7 0 -14 q5 -7 0 -14"/></g>`
const mug = (x, y, col = '#E01A3C') => `<g transform="translate(${x} ${y})"><rect x="-10" y="-20" width="20" height="20" rx="3" fill="${col}" ${L2}/><path d="M10 -15 q8 0 8 6 q0 6 -8 6" fill="none" ${L2}/>${steam(-4, -24)}</g>`
const plate = (x, y, food = '') => `<g transform="translate(${x} ${y})"><ellipse rx="26" ry="7" fill="#fff" ${L2}/><ellipse rx="17" ry="4" fill="none" stroke="#D9D2C4" stroke-width="2"/>${food}</g>`
const crumbs = `<g fill="#F5C842" ${L2} stroke-width="1"><circle cx="-8" cy="-2" r="2"/><circle cx="4" cy="-3" r="1.6"/><circle cx="12" cy="0" r="1.4"/></g>`
const cheese = `<path d="M-14 -4 l26 -10 6 8 v6 h-32z" fill="#FFD23F" ${L2}/><circle cx="0" cy="-3" r="2" fill="#E8B83A"/><circle cx="9" cy="-6" r="1.6" fill="#E8B83A"/>`
const bowl = (x, y, milk = false) => `<g transform="translate(${x} ${y})"><path d="M-18 -10 h36 q-2 12 -18 12 q-16 0 -18 -12z" fill="#1B5FB0" ${L2}/>${milk ? `<ellipse cy="-10" rx="16" ry="3.4" fill="#fff" class="iw-fill"/>` : ''}</g>`
const jug = (x, y) => `<g transform="translate(${x} ${y})" class="iw-tip"><path d="M-12 -34 h22 l4 30 h-30z" fill="#F3FAFF" ${L2}/><path d="M10 -30 q10 0 10 10 q0 8 -8 10" fill="none" ${L2}/><path d="M-10 -24 h18 l2 18 h-22z" fill="#fff"/></g>`
const pour = (x, y) => `<path class="iw-pour" d="M${x} ${y} q-6 10 -4 26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`
const fridge = (x, y, open = false, empty = true) => `<g transform="translate(${x} ${y})"><rect x="-30" y="-130" width="60" height="130" rx="6" fill="#F4F7FB" ${L}/><path d="M-30 -84 h60" ${L2}/><path d="M20 -116 v18 M20 -70 v24" ${L}/>${open ? `<rect x="-26" y="-80" width="52" height="76" fill="#EAF4FF" ${L2}/><path d="M-26 -50 h52" ${L2}/><g class="iw-flick"><path d="M-26 -78 h52" stroke="#FFF3B0" stroke-width="6"/></g>${empty ? `<ellipse cx="0" cy="-52" rx="16" ry="3.6" fill="#fff" ${L2}/><g transform="translate(0 -54)">${crumbs}</g>` : ''}` : ''}</g>`
const pan = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="30" ry="8" fill="#5C6470" ${L2}/><path d="M28 -2 h30" ${Lw(5)}/>${steam(-8, -10)}</g>`
const Lw = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round"`
const stove = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-50" y="-56" width="100" height="56" rx="4" fill="#E9E4DA" ${L}/><circle cx="-26" cy="-30" r="9" fill="#C9C2B4" ${L2}/><circle cx="26" cy="-30" r="9" fill="#C9C2B4" ${L2}/><path d="M-50 -46 h100" ${L2}/></g>`
const book = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-30 0 q15 -8 30 0 q15 -8 30 0 v-30 q-15 -8 -30 0 q-15 -8 -30 0z" fill="#fff" ${L2}/><path d="M0 0 v-30" ${L2}/><g class="iw-page"><path d="M0 -30 q10 -6 24 -2 v28 q-14 -4 -24 4z" fill="#FFF8EA" ${L2}/></g><path d="M-30 0 v4 q15 -8 30 0 q15 -8 30 0 v-4" fill="#E01A3C" ${L2}/></g>`
const alarm = (x, y) => `<g transform="translate(${x} ${y})" class="iw-ring"><circle r="16" fill="#FFD23F" ${L2}/><circle r="11" fill="#fff" ${L2}/><path d="M0 0 v-7 M0 0 l5 3" ${L2}/><circle cx="-12" cy="-14" r="5" fill="#E01A3C" ${L2}/><circle cx="12" cy="-14" r="5" fill="#E01A3C" ${L2}/><path d="M-10 15 l-4 5 M10 15 l4 5" ${L2}/></g>`
const moon = (x, y) => `<path d="M${x} ${y - 16} a16 16 0 1 0 14 22 a12 12 0 1 1 -14 -22z" fill="#FFE9A6" ${L2}/>`
const bed = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-90" y="-70" width="16" height="70" rx="4" fill="#9A6434" ${L}/><rect x="-80" y="-34" width="170" height="26" rx="6" fill="#F3ECDA" ${L}/><path d="M-30 -40 q50 -12 118 2 v30 h-118z" fill="#8E6FC4" ${L}/><path d="M-80 -8 v8 M84 -8 v8" ${L}/></g>`
const zz = (x, y) => `<g class="iw-zzz" fill="none" stroke="#1B5FB0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x} ${y})"><path d="M0 0h10l-10 10h10"/><path d="M16 -14h7l-7 7h7" stroke-width="2.4"/></g>`
const door = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-30" y="-124" width="60" height="124" fill="#FFF1C8" ${L}/><g class="iw-door"><path d="M-30 -124 L-48 -116 L-48 8 L-30 0Z" fill="#9A6434" ${L}/></g></g>`
const sun = (x, y, r = 20) => `<g transform="translate(${x} ${y})"><g class="iw-rays">${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${-r - 6} v-9" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 36})"/>`).join('')}</g><circle r="${r}" fill="#FFD23F" ${L}/></g>`
const town = (y) => `<g>${[[20, 60, '#E8C08A'], [70, 80, '#C9D6E6'], [128, 54, '#F2A7B0'], [176, 90, '#B7D99A'], [236, 66, '#E8C08A'], [282, 76, '#C9D6E6']].map(([x, h, c]) => `<rect x="${x}" y="${y - h}" width="44" height="${h}" fill="${c}" ${L2}/>${Array.from({ length: Math.floor(h / 22) }, (_, i) => `<rect x="${x + 8}" y="${y - h + 8 + i * 22}" width="9" height="10" fill="#FFF3B0" ${L2} stroke-width="1.2"/><rect x="${x + 26}" y="${y - h + 8 + i * 22}" width="9" height="10" fill="#FFF3B0" ${L2} stroke-width="1.2"/>`).join('')}`).join('')}</g>`
const bus = (x, y) => `<g class="iw-drive"><g transform="translate(${x} ${y})"><rect x="-56" y="-44" width="112" height="40" rx="8" fill="#F5B820" ${L}/>${[-40, -16, 8, 32].map((d) => `<rect x="${d}" y="-36" width="18" height="14" rx="2" fill="#BFE3FF" ${L2}/>`).join('')}<circle cx="-30" cy="-2" r="9" fill="#3B3F4A" ${L2}/><circle cx="30" cy="-2" r="9" fill="#3B3F4A" ${L2}/></g></g>`
const rack = (x, y, col = '#3A8BE0') => `<g transform="translate(${x} ${y})"><path d="M-40 -120 h80 M0 -120 v120 M-24 0 h48" ${L}/><g class="iw-swing"><path d="M-14 -120 q14 -10 28 0" fill="none" ${L2}/><path d="M-22 -110 q22 10 44 0 l14 12 -6 18 -8 -5 v30 h-34 v-30 l-8 5 -6 -18z" fill="${col}" ${L2}/><path d="M0 -106 v50" ${L2}/></g></g>`
const sparkle = (x, y) => `<g class="iw-twinkle"><path transform="translate(${x} ${y})" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#FFD23F" ${L2} stroke-width="1"/></g>`
const thought = (x, y, inner) => `<g class="iw-think" transform="translate(${x} ${y})"><circle cx="-26" cy="34" r="4" fill="#fff" ${L2}/><circle cx="-16" cy="24" r="6" fill="#fff" ${L2}/><path d="M-20 0 q-10 -18 8 -22 q6 -14 22 -8 q16 -8 24 8 q16 4 8 20 q-4 12 -20 10 q-10 8 -24 2 q-18 4 -18 -10z" fill="#fff" ${L2}/>${inner}</g>`
const fishIcon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="14" ry="7" fill="#5AA7F0" ${L2}/><path d="M12 0 l10 -7 v14z" fill="#5AA7F0" ${L2}/><circle cx="-7" cy="-1.5" r="1.6" fill="${INK}"/></g>`

/* ── люди и звери ── */
function nino(x, y, s = 1, { arms = 'down', coat = '#E01A3C', extra = '' } = {}) {
  const A = { down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'], up: ['M-12 -60 Q-22 -76 -22 -94', 'M12 -60 Q22 -76 22 -94'], give: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q30 -58 38 -62'], hold: ['M-12 -60 Q-24 -50 -30 -56', 'M12 -60 Q20 -46 19 -34'], hips: ['M-12 -60 Q-26 -48 -16 -38', 'M12 -60 Q26 -48 16 -38'] }[arms]
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${limb('M-7 -28 V-3', '#F6CBA8', 5.5)}${limb('M7 -28 V-3', '#F6CBA8', 5.5)}<ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54Z" fill="#3A2412" ${L2}/>
    ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-15 -62 Q0 -68 15 -62 L20 -24 Q0 -18 -20 -24Z" fill="${coat}" ${L2}/>
    <circle cx="0" cy="-78" r="13" fill="#F6CBA8" ${L2}/><path d="M-13 -82 Q-12 -96 0 -96 Q12 -96 13 -82 Q4 -88 -13 -82Z" fill="#3A2412"/>
    <circle cx="-5" cy="-79" r="1.8" fill="${INK}"/><circle cx="5" cy="-79" r="1.8" fill="${INK}"/><path d="M-4 -72 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/>${extra}</g>`
}
const cat = (x, y, s = 0.5, mood = 'happy', cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})"><g transform="translate(-80 -200)">${catBody(mood).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></g>`
const tail = (x, y) => `<g class="iw-tail"><path d="M${x} ${y} q20 -6 22 -30 q2 -12 -8 -14" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x} ${y} q20 -6 22 -30 q2 -12 -8 -14" fill="none" stroke="#9AA0A6" stroke-width="5.5" stroke-linecap="round"/></g>`
const lick = (x, y) => `<path class="iw-lick" d="M${x} ${y} q4 10 8 0z" fill="#F2A7B0" ${L2} stroke-width="1.4"/>`

/* ═════════ История 1 «Кот и сыр» (урок 2, ступень 1) ═════════ */
const CHEESE: StoryFrame[] = [
  { scene: 'Кухня: на столе пустая тарелка с крошками, кот облизывается, Нино смотрит на него',
    pup: { mood: 'think', pose: 'point', left: 6, bottom: 10, h: 66 },
    art: S(`${wall('iw-c1', '#FBE7C2', '#F3D49E')}${windowBox(120, 22, 80, 64, '#9ED3FF', sun(60, 20, 12), 'iw-c1w')}${floor(176)}${nino(276, 214, 0.9, { arms: 'hips', coat: '#2E8B57' })}`),
    fg: S(`${table(178, 196, 120)}${plate(178, 186, crumbs)}${cat(212, 186, 0.36, 'happy')}${lick(209, 160)}`) },
  { scene: 'Кот гладит себя по животу и объясняет: он голоден; над ним облачко с тарелкой',
    pup: { mood: 'think', pose: 'rest', left: 10, bottom: 10, h: 64 },
    art: S(`${wall('iw-c2', '#FBE7C2', '#F3D49E')}${floor(176)}${thought(200, 60, plate(6, 0, cheese))}`),
    fg: S(`${cat(220, 214, 0.5, 'happy')}${tail(250, 200)}`) },
  { scene: 'Нино наливает коту молоко из кувшина в синюю миску, кот радуется',
    pup: { mood: 'happy', pose: 'rest', left: 6, bottom: 10, h: 62 },
    art: S(`${wall('iw-c3', '#FBE7C2', '#F3D49E')}${floor(176)}${nino(236, 214, 0.92, { arms: 'give', coat: '#2E8B57' })}`),
    fg: S(`<g transform="translate(270 140)">${jug(0, 0)}</g>${pour(264, 142)}${bowl(258, 200, true)}${cat(190, 214, 0.42, 'cheer', 'iw-hop')}`) },
  { scene: 'Бомбора держится за живот: он тоже голоден',
    pup: { mood: 'hungry', pose: 'point', left: 30, bottom: 10, h: 74 },
    art: S(`${wall('iw-c4', '#FFE2C2', '#FFC9A0')}${floor(176)}${fridge(270, 176)}`),
    fg: S(`${bowl(70, 204, false)}`) },
  { scene: 'За столом: Бомбора пьёт горячий чай, кот спит и видит во сне рыбу',
    pup: { mood: 'cheer', pose: 'rest', left: 18, bottom: 12, h: 70 },
    art: S(`${wall('iw-c5', '#FBE7C2', '#F3D49E')}${floor(176)}${thought(256, 60, fishIcon(4, -2, 1.1))}`),
    fg: S(`${table(150, 196, 110)}${mug(150, 188)}${cat(250, 214, 0.42, 'sleep')}${zz(270, 120)}`) },
]

/* ═════════ История 2 «Холодный день» (урок 5, ступень 2) ═════════ */
const COLD: StoryFrame[] = [
  { scene: 'Зима: за окном снег, Бомбора, Нино и кот сидят дома',
    pup: { mood: 'think', pose: 'rest', left: 46, bottom: 10, h: 70 },
    art: S(`${wall('iw-d1', '#DCE6F2', '#C3D2E6')}${windowBox(30, 24, 110, 90, '#4A5A8A', snowfall(110, 90), 'iw-d1w')}${floor(176, '#C9B08A', '#B39A74')}${nino(272, 214, 0.9, { coat: '#1B5FB0' })}`),
    fg: S(cat(212, 214, 0.36, 'happy')) },
  { scene: 'Окно распахнуто, в комнату дует холодный ветер, кот спрашивает «почему?»',
    pup: { mood: 'think', pose: 'point', left: 50, bottom: 10, h: 70 },
    art: S(`${wall('iw-d2', '#DCE6F2', '#C3D2E6')}${windowBox(40, 24, 96, 84, '#4A5A8A', snowfall(96, 84), 'iw-d2w', true)}${breeze(110, 64)}${floor(176, '#C9B08A', '#B39A74')}`),
    fg: S(`${cat(262, 214, 0.44, 'happy')}${tail(290, 200)}`) },
  { scene: 'Окно закрыто; Нино ставит на стол чай с паром, Бомбора радуется',
    pup: { mood: 'cheer', pose: 'rest', left: 10, bottom: 10, h: 70 },
    art: S(`${wall('iw-d3', '#FBE7C2', '#F3D49E')}${windowBox(206, 24, 90, 72, '#4A5A8A', snowfall(90, 72), 'iw-d3w')}${floor(176)}${nino(268, 214, 0.9, { arms: 'give', coat: '#1B5FB0' })}`),
    fg: S(`${table(170, 196, 100)}${mug(170, 188, '#1B5FB0')}`) },
  { scene: 'Нино наливает коту молоко, кот довольно жмурится',
    pup: { mood: 'happy', pose: 'rest', left: 6, bottom: 10, h: 62 },
    art: S(`${wall('iw-d4', '#FBE7C2', '#F3D49E')}${floor(176)}${nino(236, 214, 0.92, { arms: 'give', coat: '#1B5FB0' })}`),
    fg: S(`<g transform="translate(270 140)">${jug(0, 0)}</g>${pour(264, 142)}${bowl(258, 200, true)}${cat(196, 214, 0.42, 'cheer', 'iw-hop')}`) },
]

/* ═════════ История 3 «Зачем?» (урок 7, ступень 3) ═════════ */
const LEARN: StoryFrame[] = [
  { scene: 'Бомбора показывает новую книгу с красно-белой обложкой, страницы листаются; кот смотрит',
    pup: { mood: 'cheer', pose: 'point', left: 8, bottom: 10, h: 72 },
    art: S(`${wall('iw-l1', '#E6F0E0', '#CFE3C4')}${floor(176, '#C9B08A', '#B39A74')}<g transform="translate(250 120)"><rect x="-40" y="-60" width="80" height="60" fill="#9A6434" ${L}/><path d="M-40 -30 h80" ${L2}/>${['#E01A3C', '#1B5FB0', '#2E8B57', '#F5B820'].map((c, i) => `<rect x="${-34 + i * 16}" y="-58" width="12" height="26" fill="${c}" ${L2}/>`).join('')}</g>`),
    fg: S(`<g class="iw-bob">${book(160, 150)}</g>${cat(270, 214, 0.38, 'happy')}`) },
  { scene: 'Бомбора мечтает: облачко, в нём два собеседника; кот хитро спрашивает',
    pup: { mood: 'think', pose: 'rest', left: 12, bottom: 10, h: 70 },
    art: S(`${wall('iw-l2', '#E6F0E0', '#CFE3C4')}${floor(176, '#C9B08A', '#B39A74')}${thought(196, 60, `<path d="M-14 -10 h18 q4 0 4 4 v8 q0 4 -4 4 h-10 l-6 5 v-5 q-6 0 -6 -4 v-8 q0 -4 4 -4z" fill="#FF8FA3" ${L2}/><path d="M28 -2 h-16 q-4 0 -4 4 v8 q0 4 4 4 h8 l6 5 v-5 q6 0 6 -4 v-8 q0 -4 -4 -4z" fill="#9CC3F2" ${L2}/>`)}`),
    fg: S(`${cat(268, 214, 0.44, 'happy')}${tail(296, 200)}`) },
  { scene: 'Вечер: Бомбора рано ложится, на тумбочке будильник, за окном луна',
    pup: { mood: 'sleep', pose: 'sleep', left: 18, bottom: 22, h: 54 },
    art: S(`${wall('iw-l3', '#3B3F7A', '#2A2E5A')}${windowBox(210, 24, 80, 64, '#1D2550', moon(40, 32), 'iw-l3w')}${floor(176, '#8E6E52', '#7A5C44')}`),
    fg: S(`<path d="M0 220 q60 -70 160 -40 v40z" fill="#8E6FC4" ${L}/>${alarm(196, 170)}${zz(110, 70)}`) },
  { scene: 'Утро: Нино входит в дверь, Бомбора бежит её встречать',
    pup: { mood: 'cheer', pose: 'wave', left: 16, bottom: 10, h: 72 },
    art: S(`${wall('iw-l4', '#FFF1DE', '#FFE2C2')}${floor(176)}${door(250, 176)}${nino(250, 214, 0.9, { arms: 'up', coat: '#E01A3C' })}${sun(60, 40, 14)}`) },
  { scene: 'Нино открыла окно, занавеска колышется от ветра; кот ёжится',
    pup: { mood: 'happy', pose: 'rest', left: 6, bottom: 10, h: 66 },
    art: S(`${wall('iw-l5', '#FFF1DE', '#FFE2C2')}${windowBox(120, 22, 96, 84, '#9ED3FF', sun(70, 24, 12), 'iw-l5w', true)}${curtain(224, 20, 100)}${breeze(150, 60)}${floor(176)}${nino(272, 214, 0.9, { arms: 'hold', coat: '#E01A3C' })}`),
    fg: S(`<g class="iw-shiver">${cat(180, 214, 0.42, 'happy')}</g>`) },
]

/* ═════════ История 4 «Куртка» (уроки 9 и 15, ступени 4 и 5) ═════════ */
const JACKET: StoryFrame[] = [
  { scene: 'Улица зимой: снег, Бомбора дрожит без куртки, Нино в тёплом пальто',
    pup: { mood: 'think', pose: 'rest', left: 18, bottom: 8, h: 72 },
    art: S(`<defs>${lg('iw-j1', '#9DB2D6', '#DCE6F2')}</defs><rect width="320" height="220" fill="url(#iw-j1)"/>${snowfall(320, 170)}<rect y="174" width="320" height="46" fill="#F4F7FB"/><path d="M0 174h320" ${L}/>${nino(252, 214, 0.9, { arms: 'give', coat: '#E01A3C' })}`),
    fg: S(`<g class="iw-shiver"><path d="M64 120 l-10 -4 M64 132 l-12 0 M150 120 l10 -4 M150 132 l12 0" stroke="#7FB2E6" stroke-width="2.5" stroke-linecap="round"/></g>`) },
  { scene: 'Бомбора показывает на автобус в город, кот пожимает плечами',
    pup: { mood: 'cheer', pose: 'point', left: 6, bottom: 8, h: 70 },
    art: S(`<defs>${lg('iw-j2', '#BFE3FF', '#EAF6FF')}</defs><rect width="320" height="220" fill="url(#iw-j2)"/>${town(176)}<rect y="176" width="320" height="44" fill="#9AA0A6"/><path d="M0 176h320" ${L}/><path d="M0 198 h320" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/>`),
    fg: S(`${bus(220, 200)}${cat(140, 214, 0.36, 'happy')}`) },
  { scene: 'Магазин: на вешалке качается синяя куртка, Нино встречает Бомбору',
    pup: { mood: 'think', pose: 'rest', left: 10, bottom: 10, h: 70 },
    art: S(`${wall('iw-j3', '#F6EEF8', '#E6D8EE')}${floor(176, '#D8C8B0', '#C4B296')}${rack(170, 176)}${nino(268, 214, 0.9, { arms: 'hips', coat: '#2E8B57' })}`) },
  { scene: 'Нино держит куртку и улыбается; Бомбора кивает, вокруг искорки',
    pup: { mood: 'cheer', pose: 'rest', left: 14, bottom: 10, h: 72 },
    art: S(`${wall('iw-j4', '#F6EEF8', '#E6D8EE')}${floor(176, '#D8C8B0', '#C4B296')}${nino(250, 214, 0.92, { arms: 'give', coat: '#2E8B57' })}`),
    fg: S(`<g class="iw-bob"><g transform="translate(196 156) scale(.7)"><path d="M-22 -50 q22 10 44 0 l18 16 -8 22 -10 -6 v38 h-44 v-38 l-10 6 -8 -22z" fill="#3A8BE0" ${L}/><path d="M0 -44 v64" ${L2}/></g></g>${sparkle(170, 90)}${sparkle(226, 70)}${sparkle(130, 60)}`) },
  { scene: 'Дома: Бомбора в новой куртке доволен, кот у пустой миски',
    pup: { mood: 'cheer', pose: 'jump', left: 20, bottom: 10, h: 74 },
    art: S(`${wall('iw-j5', '#FBE7C2', '#F3D49E')}${windowBox(196, 24, 96, 72, '#4A5A8A', snowfall(96, 72), 'iw-j5w')}${floor(176)}`),
    fg: S(`<g transform="translate(96 150) scale(.62)" opacity=".95"><path d="M-22 -50 q22 10 44 0 l18 16 -8 22 -10 -6 v38 h-44 v-38 l-10 6 -8 -22z" fill="#3A8BE0" ${L}/></g>${bowl(276, 204, false)}${cat(232, 214, 0.42, 'happy')}${tail(258, 200)}`) },
]

/* ═════════ История 5 «Кто съел ужин?» (урок 12, ступень 5) ═════════ */
const DINNER: StoryFrame[] = [
  { scene: 'Вечер на кухне: Бомбора готовит ужин, над сковородкой пар',
    pup: { mood: 'happy', pose: 'point', left: 10, bottom: 10, h: 72 },
    art: S(`${wall('iw-e1', '#FFE9C9', '#FFD7A8')}${windowBox(36, 22, 80, 60, '#3A4A8A', moon(54, 26), 'iw-e1w')}${floor(176)}${stove(220, 176)}`),
    fg: S(pan(206, 118)) },
  { scene: 'Тарелка пуста, Бомбора смотрит на кота; кот отворачивается и машет хвостом',
    pup: { mood: 'think', pose: 'point', left: 6, bottom: 10, h: 70 },
    art: S(`${wall('iw-e2', '#FFE9C9', '#FFD7A8')}${floor(176)}`),
    fg: S(`${table(160, 196, 110)}${plate(160, 186, crumbs)}${cat(256, 214, 0.46, 'happy')}${tail(282, 200)}`) },
  { scene: 'Нино входит и всё понимает: она показывает на кота, кот прячет лапы',
    pup: { mood: 'think', pose: 'rest', left: 4, bottom: 10, h: 64 },
    art: S(`${wall('iw-e3', '#FFE9C9', '#FFD7A8')}${floor(176)}${door(280, 176)}${nino(240, 214, 0.92, { arms: 'hold', coat: '#8E44AD' })}`),
    fg: S(`${cat(160, 214, 0.46, 'happy')}${tail(188, 200)}`) },
  { scene: 'Холодильник открыт и пуст, свет внутри мигает; кот признаётся',
    pup: { mood: 'think', pose: 'rest', left: 4, bottom: 10, h: 62 },
    art: S(`${wall('iw-e4', '#FFE9C9', '#FFD7A8')}${floor(176)}${fridge(200, 176, true)}`),
    fg: S(`${cat(270, 214, 0.44, 'cheer')}${lick(267, 174)}`) },
  { scene: 'Все мирятся: Нино даёт коту рыбу, Бомбора машет — всё будет хорошо',
    pup: { mood: 'cheer', pose: 'wave', left: 8, bottom: 10, h: 72 },
    art: S(`${wall('iw-e5', '#FBE7C2', '#F3D49E')}${floor(176)}${nino(252, 214, 0.9, { arms: 'give', coat: '#8E44AD' })}`),
    fg: S(`<g class="iw-bob">${fishIcon(214, 152, 1.2)}</g>${cat(176, 214, 0.42, 'cheer', 'iw-hop')}${sparkle(150, 90)}${sparkle(220, 110)}`) },
]

export const FRAMES: Record<'cheese' | 'cold' | 'learn' | 'jacket' | 'dinner', StoryFrame[]> = { cheese: CHEESE, cold: COLD, learn: LEARN, jacket: JACKET, dinner: DINNER }

export const STORY_CSS = `
.ss.on .iw-snow { animation: iw-snow 4s linear infinite; }
@keyframes iw-snow { from { transform: translate(0, 0) } to { transform: translate(10px, 92px) } }
.ss.on .iw-wind path { animation: iw-wind 1.2s ease-in-out infinite; } .ss.on .iw-wind path:nth-child(2) { animation-delay: .3s } .ss.on .iw-wind path:nth-child(3) { animation-delay: .6s }
@keyframes iw-wind { 0% { transform: translateX(-20px); opacity: 0 } 40% { opacity: 1 } 100% { transform: translateX(60px); opacity: 0 } }
.iw-flap, .iw-flap2, .iw-curtain, .iw-tail, .iw-swing, .iw-page, .iw-tip, .iw-door, .iw-ring { transform-box: fill-box; }
.ss.on .iw-flap { animation: iw-flap 1.4s ease-in-out infinite alternate; transform-origin: right center; }
.ss.on .iw-flap2 { animation: iw-flap 1.4s ease-in-out infinite alternate-reverse; transform-origin: left center; }
@keyframes iw-flap { to { transform: scaleX(.75) } }
.ss.on .iw-curtain { animation: iw-curt 1.6s ease-in-out infinite alternate; transform-origin: center top; }
@keyframes iw-curt { from { transform: skewX(-6deg) } to { transform: skewX(8deg) } }
.ss.on .iw-steam path { animation: iw-steam 1.8s ease-in infinite; } .ss.on .iw-steam path:nth-child(2) { animation-delay: .7s; }
@keyframes iw-steam { 0% { transform: translateY(6px); opacity: 0 } 30% { opacity: .95 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .iw-rays { animation: iw-spin 10s linear infinite; }
@keyframes iw-spin { to { transform: rotate(360deg) } }
.ss.on .iw-bob { animation: iw-bob 1.6s ease-in-out infinite alternate; }
@keyframes iw-bob { to { transform: translateY(-6px) } }
.ss.on .iw-hop { animation: iw-hop 1.2s ease-in-out infinite; }
@keyframes iw-hop { 0%, 60%, 100% { transform: translateY(0) } 30% { transform: translateY(-10px) } }
.ss.on .iw-lick { animation: iw-zap .5s steps(2) infinite; }
@keyframes iw-zap { 50% { opacity: 0 } }
.ss.on .iw-flick { animation: iw-zap .9s steps(2) infinite; }
.ss.on .iw-tail { animation: iw-tail 1s ease-in-out infinite alternate; transform-origin: left bottom; }
@keyframes iw-tail { from { transform: rotate(-10deg) } to { transform: rotate(14deg) } }
.ss.on .iw-tip { animation: iw-tip 1.6s ease-in-out infinite alternate; transform-origin: left bottom; }
@keyframes iw-tip { from { transform: rotate(0) } to { transform: rotate(-28deg) } }
.ss.on .iw-pour { animation: iw-zap .4s steps(2) infinite; }
.ss.on .iw-fill { animation: iw-fill 1.6s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes iw-fill { from { transform: scale(.3) } to { transform: scale(1) } }
.ss.on .iw-think { animation: iw-bob 2s ease-in-out infinite alternate; }
.ss.on .iw-zzz { animation: iw-up 2.6s ease-out infinite; }
@keyframes iw-up { 0% { transform: translateY(10px); opacity: 0 } 30% { opacity: 1 } 100% { transform: translateY(-24px); opacity: 0 } }
.ss.on .iw-page { animation: iw-page 1.4s ease-in-out infinite; transform-origin: left center; }
@keyframes iw-page { 0%, 20% { transform: scaleX(1) } 60% { transform: scaleX(-1) } 100% { transform: scaleX(-1) } }
.ss.on .iw-ring { animation: iw-ring .18s linear infinite alternate; transform-origin: center; }
@keyframes iw-ring { from { transform: rotate(-8deg) } to { transform: rotate(8deg) } }
.ss.on .iw-door { animation: iw-door .8s ease-out both; transform-origin: right center; }
@keyframes iw-door { from { transform: scaleX(.1) } }
.ss.on .iw-drive { animation: iw-drive 3.6s ease-in-out infinite alternate; }
@keyframes iw-drive { from { transform: translateX(30px) } to { transform: translateX(-40px) } }
.ss.on .iw-swing { animation: iw-swing 1.6s ease-in-out infinite alternate; transform-origin: center top; }
@keyframes iw-swing { from { transform: rotate(-5deg) } to { transform: rotate(5deg) } }
.ss.on .iw-twinkle { animation: iw-zap 1.1s steps(2) infinite; } .ss.on .iw-twinkle:nth-of-type(2n) { animation-delay: .5s }
.ss.on .iw-shiver { animation: iw-sh .14s linear infinite alternate; }
@keyframes iw-sh { to { transform: translateX(2px) } }
`
