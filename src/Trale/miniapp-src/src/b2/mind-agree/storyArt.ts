// @ts-nocheck — кадры историй модуля «Согласен, но…»: SVG-строки 320×220 (фон под куклой Бомборы и передний план).
// Живые сцены: пёс виляет хвостом, море в облачке плещет, снег в горах, пар над кастрюлей, кот сыплет соль, толпа на пляже
// качается, вывеска ресторана мигает, кот висит вниз головой. Классы движений — с префиксом ma-, играют только на открытом
// кадре (.ss.on). Надписей на кадрах нет. Бомбора — он, кот — он, Нино — она.
import { catBody } from '../../lessonkit/puppets'
import type { StoryFrame } from '../../lessonkit/data'
import { ART } from './art'

const INK = '#2A1F18', SUN = '#FFD23F', CORAL = '#E01A3C', NAVY = '#1B5FB0', GREEN = '#2E8B57'
const Lw = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(3), L2 = Lw(2)
const S = (inner) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`
/** Картинка модуля внутри кадра: (x, y) — центр, s — размер. */
const pic = (k, x, y, s = 50, cls = '') => `<g class="${cls}"><svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" stroke="none">${ART[k].replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg></g>`

/* ── обстановка ── */
const sky = (id, a, b) => `<defs>${lg(id, a, b)}</defs><rect width="320" height="220" fill="url(#${id})"/>`
const floor = (y = 176, c = '#D9A66A', c2 = '#C38E55') => `<rect y="${y}" width="320" height="${220 - y}" fill="${c}"/><path d="M0 ${y}h320" ${L}/><g stroke="${c2}" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 46 + 10} ${y + 4}l-8 ${220 - y}"/>`).join('')}</g>`
const grass = (y = 170) => `<path d="M0 ${y} q80 -12 160 0 t160 0 V220 H0z" fill="#8DBB62" ${L}/><g stroke="#5E9445" stroke-width="2.4" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 28 + 10} ${y + 20 + (i % 3) * 8} l-3 -7 M${i * 28 + 13} ${y + 20 + (i % 3) * 8} l2 -8"/>`).join('')}</g>`
const fence = (y = 172) => `<g>${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 26 - 4} ${y} v-46 l9 -9 9 9 v46z" fill="${i % 2 ? '#E2AC78' : '#D69E69'}" ${L2}/>`).join('')}<path d="M0 ${y - 32} h320 M0 ${y - 12} h320" ${Lw(4)}/></g>`
const sun = (x, y, r = 18) => `<g transform="translate(${x} ${y})"><g class="ma-rays">${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${-r - 6} v-8" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 36})"/>`).join('')}</g><circle r="${r}" fill="${SUN}" ${L}/></g>`
const moon = (x, y) => `<path d="M${x} ${y - 16} a16 16 0 1 0 14 22 a12 12 0 1 1 -14 -22z" fill="#FFE9A6" ${L2}/>`
const stars = `<g fill="#FFF3B0">${[[30, 24], [80, 46], [130, 18], [190, 40], [290, 60], [220, 16]].map(([x, y], i) => `<circle class="ma-star" style="animation-delay:${i * 0.3}s" cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>`
const win = (x, y, w, h, fill, inner = '', id = 'maw') => `<g transform="translate(${x} ${y})"><defs><clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath></defs><rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="4" fill="#C98B4A" ${L}/><rect width="${w}" height="${h}" fill="${fill}" ${L2}/><g clip-path="url(#${id})">${inner}</g><path d="M${w / 2} 0 v${h} M0 ${h / 2} h${w}" stroke="#8C5A31" stroke-width="4"/><rect x="-10" y="${h + 4}" width="${w + 20}" height="8" rx="2" fill="#E6D3B0" ${L2}/></g>`
const table = (x, y, w = 110, top = '#C98B4A') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-8" width="${w}" height="10" rx="3" fill="${top}" ${L}/><path d="M${-w / 2 + 8} 2 v30 M${w / 2 - 8} 2 v30" ${L}/></g>`
const steam = (x, y) => `<g class="ma-steamy" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M${x} ${y} q-5 -7 0 -14 q5 -7 0 -14"/><path d="M${x + 11} ${y - 2} q-5 -7 0 -14 q5 -7 0 -14"/></g>`
const pot = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-28 -30 h56 v20 q0 12 -12 12 h-32 q-12 0 -12 -12z" fill="#8FA6C4" ${L}/><path d="M-36 -22 h8 M28 -22 h8" ${Lw(5)}/><g class="ma-lid"><path d="M-30 -30 q30 -18 60 0z" fill="#B9C9DE" ${L2}/><circle cy="-41" r="4" fill="${CORAL}" ${L2}/></g>${steam(-6, -46)}</g>`
const stove = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-46" y="-52" width="92" height="52" rx="4" fill="#E9E4DA" ${L}/><path d="M-46 -40 h92" ${L2}/><rect x="-28" y="-32" width="56" height="24" rx="3" fill="#5C6470" ${L2}/></g>`
const thought = (x, y, w, h, inner) => `<g class="ma-bob" transform="translate(${x} ${y})"><circle cx="${-w / 2 + 6}" cy="${h / 2 + 20}" r="4" fill="#fff" ${L2}/><circle cx="${-w / 2 + 16}" cy="${h / 2 + 8}" r="7" fill="#fff" ${L2}/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.42}" fill="#fff" ${L}/>${inner}</g>`
const armchair = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-44 0 v-60 q0 -40 44 -40 q44 0 44 40 v60z" fill="#8E6FC4" ${L}/><path d="M-54 0 v-36 q0 -10 12 -10 q10 0 10 10 v12 h64 v-12 q0 -10 10 -10 q12 0 12 10 v36z" fill="#A98CDB" ${L}/></g>`
const house = (x, y, w, h, wall, roof, lit = '#FFF3B0') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${wall}" ${L}/><path d="M${-w / 2 - 8} ${-h} L0 ${-h - 28} L${w / 2 + 8} ${-h}z" fill="${roof}" ${L}/><rect x="${-w / 2 + 10}" y="${-h + 12}" width="16" height="18" fill="${lit}" ${L2}/><rect x="${w / 2 - 26}" y="${-h + 12}" width="16" height="18" fill="${lit}" ${L2}/></g>`
/** Заведение: навес в полоску, дверь и картинка-вывеска вместо надписи. */
const shop = (x, y, stripe, sign, crowd = '') => `<g transform="translate(${x} ${y})"><rect x="-58" y="-120" width="116" height="120" fill="#FFF1D6" ${L}/><rect x="-20" y="-58" width="40" height="58" fill="#8A5528" ${L}/>${crowd}<g>${Array.from({ length: 6 }, (_, i) => `<path d="M${-64 + i * 21.4} -84 h21.4 v16 q-10.7 12 -21.4 0z" fill="${i % 2 ? '#fff' : stripe}" ${L2}/>`).join('')}</g><g class="ma-sign"><circle cy="-108" r="24" fill="#fff" ${L}/>${pic(sign, 0, -108, 36)}</g></g>`
const head = (x, y, c, r = 9) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}" ${L2}/><circle cx="-3" cy="-1" r="1.4" fill="${INK}"/><circle cx="3" cy="-1" r="1.4" fill="${INK}"/><path d="M-3 4 q3 2 6 0" fill="none" ${Lw(1.4)}/></g>`
const crowd = (pts, cls = 'ma-sway') => `<g class="${cls}">${pts.map(([x, y], i) => head(x, y, ['#F6CBA8', '#E6AE78', '#C98B5A', '#FFE2CC'][i % 4])).join('')}</g>`

/* ── герои ── */
function nino(x, y, s = 1, { arms = 'down', coat = CORAL, extra = '' } = {}) {
  const A = { down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'], up: ['M-12 -60 Q-22 -76 -22 -94', 'M12 -60 Q22 -76 22 -94'], left: ['M-12 -60 Q-30 -58 -38 -64', 'M12 -60 Q20 -46 19 -34'], right: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q30 -58 38 -64'], hips: ['M-12 -60 Q-26 -48 -16 -38', 'M12 -60 Q26 -48 16 -38'], both: ['M-12 -60 Q-24 -52 -34 -50', 'M12 -60 Q24 -52 34 -50'] }[arms]
  return `<g transform="translate(${x} ${y}) scale(${s})">${limb('M-7 -28 V-3', '#F6CBA8', 5.5)}${limb('M7 -28 V-3', '#F6CBA8', 5.5)}<ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54Z" fill="#3A2412" ${L2}/>${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-15 -62 Q0 -68 15 -62 L20 -24 Q0 -18 -20 -24Z" fill="${coat}" ${L2}/><circle cy="-78" r="13" fill="#F6CBA8" ${L2}/><path d="M-13 -82 Q-12 -96 0 -96 Q12 -96 13 -82 Q4 -88 -13 -82Z" fill="#3A2412"/>
    <circle cx="-5" cy="-79" r="1.8" fill="${INK}"/><circle cx="5" cy="-79" r="1.8" fill="${INK}"/><path d="M-4 -72 q4 3.5 8 0" fill="none" ${Lw(1.6)}/>${extra}</g>`
}
const cat = (x, y, s = 0.5, mood = 'happy', cls = '', over = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(-80 -188)">${catBody(mood).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}${over}</g></g></g>`
/** Лапы закрывают уши; лапа с солонкой; очки — поверх кота (в его координатах 160×200). */
const EARS_SHUT = `${limb('M48 118 Q26 92 44 48', '#9AA0A6', 13)}${limb('M112 118 Q134 92 116 48', '#9AA0A6', 13)}`
const CROSS = `<path d="M54 60 l16 8 M106 60 l-16 8" ${Lw(5)}/>`
const GLASSES = `<g fill="#DFF1FF" fill-opacity=".45" ${Lw(4)}><circle cx="64" cy="78" r="13"/><circle cx="96" cy="78" r="13"/><path d="M77 78 h6"/></g>`
const SALT = `${limb('M112 122 Q138 116 142 96', '#9AA0A6', 12)}<g transform="translate(146 84) rotate(160)"><rect x="-13" y="-20" width="26" height="36" rx="6" fill="#DCEBFA" ${L}/><path d="M-13 -20 q13 -16 26 0z" fill="#A9B2BD" ${L}/></g><g class="ma-salt" fill="#fff" ${Lw(1.4)}>${[[136, 116], [148, 122], [142, 134], [154, 112], [150, 142]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join('')}</g>`
const dog = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="ma-tail"><path d="M30 -30 q18 -6 16 -24" fill="none" ${Lw(11)}/><path d="M30 -30 q18 -6 16 -24" fill="none" stroke="#C99B66" stroke-width="7" stroke-linecap="round"/></g><path d="M-24 0 v-34 q0 -14 26 -14 q30 0 30 18 v30 h-12 v-16 h-32 v16z" fill="#D9B180" ${L}/>
  <g transform="translate(-24 -54)"><ellipse rx="22" ry="20" fill="#E8D3B6" ${L}/><path d="M-18 -12 q-14 6 -8 28 q12 -2 14 -14z M18 -12 q14 6 8 28 q-12 -2 -14 -14z" fill="#7A5A3A" ${L2}/><circle cx="-7" cy="-3" r="2.6" fill="${INK}"/><circle cx="7" cy="-3" r="2.6" fill="${INK}"/><ellipse cy="5" rx="4.4" ry="3.2" fill="${INK}"/><path d="M-5 11 q5 4 10 0" fill="none" ${L2}/><path d="M0 13 q-3 9 3 9 q5 0 2 -9z" fill="#F2A7B0" ${Lw(1.4)}/></g></g>`
const suitcase = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-10 -40 v-8 h20 v8" fill="none" ${L}/><rect x="-28" y="-40" width="56" height="40" rx="6" fill="${CORAL}" ${L}/><path d="M-14 -40 v40 M14 -40 v40" ${L2}/></g>`
const shake = (x, y) => `<g class="ma-shake"><path d="M${x - 46} ${y + 12} q22 -14 42 -10" fill="none" ${Lw(14)}/><path d="M${x - 46} ${y + 12} q22 -14 42 -10" fill="none" stroke="#E6AE78" stroke-width="9.5" stroke-linecap="round"/><path d="M${x + 46} ${y + 12} q-22 -14 -42 -10" fill="none" ${Lw(14)}/><path d="M${x + 46} ${y + 12} q-22 -14 -42 -10" fill="none" stroke="#F6CBA8" stroke-width="9.5" stroke-linecap="round"/></g>`
const coin = (x, y) => `<g transform="translate(${x} ${y})"><circle r="12" fill="${SUN}" ${L2}/><circle r="7" fill="none" stroke="#B97A08" stroke-width="2"/></g>`
const cupAt = (x, y, k = 'tea', s = 44) => pic(k, x, y - s * 0.42, s)
const WALL = ['#FBE7C2', '#F3D49E'], EVE = ['#5B5AA0', '#F2958A']

/* ═════════ A «Кот или собака» (урок 2) ═════════ */
const PETS: StoryFrame[] = [
  { scene: 'Двор: Нино показывает на пса, пёс виляет хвостом',
    pup: { mood: 'think', pose: 'rest', left: 19, bottom: 8, h: 66 },
    art: S(`${sky('ma-a1', '#9ED3FF', '#FFF1D6')}${sun(60, 38)}${fence()}${grass()}${nino(176, 212, 0.95, { arms: 'right' })}`), fg: S(dog(262, 214, 1)) },
  { scene: 'Кот возмущён: шерсть дыбом, лапы в боки',
    pup: { mood: 'think', pose: 'rest', left: 14, bottom: 8, h: 56 },
    art: S(`${sky('ma-a2', '#FFC9B8', '#FFF1D6')}${fence()}${grass()}`), fg: S(`${cat(210, 212, 0.86, 'happy', 'ma-angry', CROSS)}<g class="ma-zap" stroke="${CORAL}" stroke-width="6" stroke-linecap="round"><path d="M286 60 v26 M286 98 v2 M304 60 v26 M304 98 v2"/></g>`) },
  { scene: 'Пёс принёс Бомборе тапок и смотрит преданно',
    pup: { mood: 'happy', pose: 'point', left: 21, bottom: 8, h: 68 },
    art: S(`${sky('ma-a3', '#9ED3FF', '#FFF1D6')}${fence()}${grass()}${nino(284, 210, 0.8, { arms: 'both' })}`), fg: S(`${dog(208, 214, 1.05)}<g transform="translate(160 158) rotate(-10)"><path d="M-20 4 h38 q4 -12 -12 -13 q-10 0 -12 8 h-14z" fill="${CORAL}" ${L2}/></g><g class="ma-bob"><path d="M232 96 q-12 -7 -9 -14 q3 -5 7 -2 q2 1 2 4 q0 -3 2 -4 q4 -3 7 2 q3 7 -9 14z" fill="${CORAL}" ${L2}/></g>`) },
  { scene: 'Кот в очках сидит на стопке книг',
    pup: { mood: 'think', pose: 'rest', left: 18, bottom: 8, h: 62 },
    art: S(`${sky('ma-a4', '#9ED3FF', '#FFF1D6')}${fence()}${grass()}`), fg: S(`<g>${[['#1B5FB0', 0], ['#E01A3C', 1], ['#2E8B57', 2]].map(([c, i]) => `<rect x="${170 + i * 5}" y="${198 - i * 16}" width="${100 - i * 10}" height="16" rx="3" fill="${c}" ${L2}/><path d="M${176 + i * 5} ${206 - i * 16} h${84 - i * 10}" stroke="#fff" stroke-width="3"/>`).join('')}</g>${cat(220, 166, 0.66, 'cheer', 'ma-hop', GLASSES)}`) },
  { scene: 'Нино, кот и пёс ждут ответа Бомборы; он разводит лапами',
    pup: { mood: 'cheer', pose: 'wave', left: 38, bottom: 8, h: 72 },
    art: S(`${sky('ma-a5', '#9ED3FF', '#FFF1D6')}${sun(270, 36, 15)}${fence()}${grass()}${nino(284, 206, 0.8, { arms: 'left' })}`), fg: S(`${cat(48, 212, 0.48, 'happy')}${dog(236, 216, 0.72)}`) },
  { scene: 'Кот закрыл уши лапами: про собаку он не слышал, зато про себя — отлично',
    pup: { mood: 'happy', pose: 'point', left: 16, bottom: 8, h: 62 },
    art: S(`${sky('ma-a6', '#9ED3FF', '#FFF1D6')}${fence()}${grass()}`), fg: S(`${cat(206, 212, 0.82, 'sleep', 'ma-sway', EARS_SHUT)}${dog(292, 216, 0.5)}`) },
]

/* ═════════ B «Море или горы» (урок 5) ═════════ */
const SEAMOUNT: StoryFrame[] = [
  { scene: 'Кухня: Бомбора мечтает о море',
    pup: { mood: 'cheer', pose: 'wave', left: 22, bottom: 8, h: 72 },
    art: S(`${sky('ma-b1', ...WALL)}${floor()}${thought(214, 62, 150, 92, pic('sea', 0, 0, 78))}`), fg: S(cat(280, 214, 0.42, 'happy')) },
  { scene: 'Нино представляет пляж: яблоку негде упасть',
    pup: { mood: 'think', pose: 'rest', left: 15, bottom: 8, h: 60 },
    art: S(`${sky('ma-b2', ...WALL)}${floor()}${nino(130, 214, 0.95, { arms: 'right' })}${thought(234, 74, 160, 112, `<clipPath id="ma-b2c"><rect x="-76" y="-52" width="152" height="104" rx="42"/></clipPath><g clip-path="url(#ma-b2c)"><rect x="-80" y="-56" width="160" height="44" fill="#3FA7E0"/><rect x="-80" y="-12" width="160" height="70" fill="#FBE7B0"/>${crowd([[-54, -8], [-32, -14], [-10, -8], [12, -14], [34, -8], [56, -12], [-44, 14], [-20, 10], [4, 14], [28, 10], [50, 14], [-30, 34], [-6, 34], [18, 34], [40, 34]])}</g>`)}`) },
  { scene: 'Нино показывает на горы за окном: там чистый воздух',
    pup: { mood: 'happy', pose: 'rest', left: 16, bottom: 8, h: 62 },
    art: S(`${sky('ma-b3', ...WALL)}${win(150, 22, 130, 100, '#BFE6FF', `<path d="M0 90 L34 26 L58 62 L92 14 L130 84 V100 H0z" fill="#7F93A8" ${L2}/><path d="M34 26 L24 46 l10 -4 9 5z M92 14 L78 36 l12 -4 13 7z" fill="#fff"/><g class="ma-drift"><path d="M10 26 q-8 0 -8 -6 q1 -6 8 -5 q4 -8 12 -2 q9 -1 8 7 q0 6 -7 6z" fill="#fff"/></g>`, 'ma-b3w')}${floor()}${nino(112, 214, 0.95, { arms: 'right' })}`) },
  { scene: 'Бомбора дрожит: он представил снег и холод',
    pup: { mood: 'hungry', pose: 'rest', left: 24, bottom: 8, h: 72 },
    art: S(`${sky('ma-b4', '#DCE6F2', '#C3D2E6')}${floor(176, '#C9B08A', '#B39A74')}${thought(218, 72, 160, 110, `${pic('mount', 0, 2, 92)}<g class="ma-snow" fill="#fff" ${Lw(1)}>${Array.from({ length: 12 }, (_, i) => `<circle cx="${-60 + (i * 41) % 120}" cy="${-42 + (i * 23) % 80}" r="4"/>`).join('')}</g>`)}`), fg: S(`<g class="ma-zap" stroke="#5AA7F0" stroke-width="4" fill="none" stroke-linecap="round"><path d="M14 90 l6 8 -6 8 6 8 M120 90 l-6 8 6 8 -6 8"/></g>`) },
  { scene: 'Кот развалился в кресле с рыбой: ему и дома хорошо',
    pup: { mood: 'think', pose: 'rest', left: 13, bottom: 8, h: 58 },
    art: S(`${sky('ma-b5', ...WALL)}${floor()}${armchair(214, 206)}${nino(118, 212, 0.82, { arms: 'hips' })}`), fg: S(`${cat(214, 190, 0.6, 'happy')}${pic('fish_full', 276, 186, 58)}`) },
  { scene: 'Чемодан собран: Нино и Бомбора жмут лапу и руку, кот сидит на чемодане',
    pup: { mood: 'cheer', pose: 'point', left: 21, bottom: 8, h: 70 },
    art: S(`${sky('ma-b6', '#FFF1DE', '#FFD79A')}${pic('mount', 128, 44, 58)}${pic('sea', 206, 44, 58)}<path d="M160 44 h14 M168 38 l7 6 -7 6" fill="none" ${L}/>${floor()}${nino(218, 212, 0.95, { arms: 'left' })}`), fg: S(`${suitcase(284, 214)}${cat(284, 176, 0.36, 'cheer', 'ma-hop')}`) },
]

/* ═════════ V «Обед Бомборы» (уроки 7 и 9) ═════════ */
const LUNCH: StoryFrame[] = [
  { scene: 'Бомбора у плиты с дымящейся кастрюлей зовёт к столу',
    pup: { mood: 'cheer', pose: 'wave', left: 22, bottom: 8, h: 74 },
    art: S(`${sky('ma-v1', ...WALL)}${floor()}${nino(282, 212, 0.9)}`), fg: S(`${stove(180, 212)}${pot(180, 160)}`) },
  { scene: 'На столе блюдо с хинкали, Бомбора гордится',
    pup: { mood: 'happy', pose: 'point', left: 17, bottom: 8, h: 68 },
    art: S(`${sky('ma-v2', '#FFE9C9', '#FFC98A')}${floor()}`), fg: S(`${table(214, 188, 170)}<ellipse cx="214" cy="174" rx="66" ry="14" fill="#fff" ${L}/>${pic('khinkali', 182, 150, 60)}${pic('khinkali', 246, 150, 60)}${pic('khinkali', 214, 140, 64)}${steam(206, 104)}`) },
  { scene: 'Кот кричит, а сам держит над блюдом солонку: вот кто виноват',
    pup: { mood: 'think', pose: 'rest', left: 12, bottom: 8, h: 56 },
    art: S(`${sky('ma-v3', '#FFD0C0', '#F7B49A')}${floor()}`), fg: S(`${table(250, 196, 130)}${pic('khinkali', 262, 166, 56)}${cat(168, 212, 0.82, 'cheer', '', CROSS + SALT)}`) },
  { scene: 'Нино попробовала и вежливо кашляет, рядом большой стакан воды',
    pup: { mood: 'think', pose: 'rest', left: 14, bottom: 8, h: 64 },
    art: S(`${sky('ma-v4', ...WALL)}${floor()}${nino(196, 208, 1.1, { arms: 'both', coat: NAVY })}`), fg: S(`${table(214, 196, 180)}${pic('khinkali', 158, 170, 48)}<g transform="translate(262 188)"><path d="M-13 -40 h26 l-4 40 h-18z" fill="#DFF1FF" ${L2}/><path d="M-11 -28 h22 l-3 27 h-16z" fill="#7DBBEA"/></g>`) },
  { scene: 'Бомбора сам попробовал: пьёт воду прямо из ведра',
    pup: { mood: 'hungry', pose: 'point', left: 37, bottom: 8, h: 76 },
    art: S(`${sky('ma-v5', '#DDEEFB', '#B9DCF5')}${floor(176, '#C9B08A', '#B39A74')}${nino(286, 212, 0.85, { arms: 'left', coat: NAVY })}`), fg: S(`<g transform="translate(190 210)"><path d="M-34 -52 h68 l-9 52 h-50z" fill="#8FA6C4" ${L}/><ellipse cy="-52" rx="34" ry="8" fill="#7DBBEA" ${L}/><path d="M-34 -52 q34 -44 68 0" fill="none" ${L}/></g><g class="ma-drip" fill="#7DBBEA" ${Lw(1.4)}><path d="M150 96 q-5 8 0 12 q5 -4 0 -12z M166 112 q-5 8 0 12 q5 -4 0 -12z"/></g>`) },
  { scene: 'Все идут в ресторан, кот — впереди с рыбой',
    pup: { mood: 'cheer', pose: 'wave', left: 15, bottom: 6, h: 60 },
    art: S(`${sky('ma-v6', ...EVE)}${shop(244, 184, CORAL, 'khinkali')}<rect y="182" width="320" height="38" fill="#C9B29A"/><path d="M0 182 h320" ${L}/>${nino(118, 214, 0.86, { arms: 'right', coat: NAVY })}`), fg: S(`${cat(176, 216, 0.4, 'cheer', 'ma-hop')}${pic('fish', 206, 196, 34, 'ma-hop')}`) },
]

/* ═════════ G «Куда пойдём ужинать?» (урок 12) ═════════ */
const SUPPER: StoryFrame[] = [
  { scene: 'Вечерняя улица: Бомбора спрашивает, Нино мечтает о хинкали',
    pup: { mood: 'think', pose: 'rest', left: 19, bottom: 6, h: 66 },
    art: S(`${sky('ma-g1', '#2E3468', '#8A6AA8')}${stars}${moon(40, 40)}${house(110, 182, 70, 66, '#E8C08A', '#B9573B')}<rect y="180" width="320" height="40" fill="#8C8794"/><path d="M0 180 h320" ${L}/>${nino(180, 214, 0.95, { arms: 'right', coat: GREEN })}${thought(258, 62, 100, 80, pic('khinkali', 0, 0, 62))}`) },
  { scene: 'Ресторан хорош, но Бомбора пересчитывает последние монетки',
    pup: { mood: 'hungry', pose: 'point', left: 21, bottom: 6, h: 68 },
    art: S(`${sky('ma-g2', '#2E3468', '#8A6AA8')}${stars}${shop(240, 182, CORAL, 'khinkali')}<rect y="180" width="320" height="40" fill="#8C8794"/><path d="M0 180 h320" ${L}/>`), fg: S(`<g class="ma-hop">${coin(134, 150)}</g>${coin(150, 200)}${coin(128, 206)}`) },
  { scene: 'Кот лежит на тротуаре и видит рыбу вместо луны',
    pup: { mood: 'think', pose: 'rest', left: 12, bottom: 6, h: 54 },
    art: S(`${sky('ma-g3', '#2E3468', '#8A6AA8')}${stars}<g class="ma-bob"><circle cx="238" cy="56" r="38" fill="#FFE9A6" ${L}/>${pic('fish', 238, 56, 60)}</g><rect y="180" width="320" height="40" fill="#8C8794"/><path d="M0 180 h320" ${L}/>`), fg: S(cat(196, 214, 0.74, 'cheer', 'ma-sway')) },
  { scene: 'Кафе с хачапури на вывеске: внутрь не протолкнуться',
    pup: { mood: 'think', pose: 'rest', left: 15, bottom: 6, h: 60 },
    art: S(`${sky('ma-g4', '#2E3468', '#8A6AA8')}${stars}${shop(224, 184, NAVY, 'khach')}<rect y="182" width="320" height="38" fill="#8C8794"/><path d="M0 182 h320" ${L}/>`), fg: S(`${crowd([[160, 150], [182, 142], [204, 150], [226, 142], [248, 150], [270, 142], [290, 152], [171, 170], [193, 172], [215, 170], [237, 172], [259, 170], [280, 174]])}<g fill="${INK}">${[[160, 190], [193, 194], [226, 190], [259, 192], [286, 194]].map(([x, y]) => `<rect x="${x - 10}" y="${y}" width="20" height="24" rx="8" fill="${['#E01A3C', '#1B5FB0', '#2E8B57'][x % 3]}" ${L2}/>`).join('')}</g>`) },
  { scene: 'Дома на кухне: Бомбора лепит хинкали, Нино — хачапури, всё в муке',
    pup: { mood: 'cheer', pose: 'point', left: 20, bottom: 10, h: 72 },
    art: S(`${sky('ma-g5', ...WALL)}${win(130, 22, 66, 56, '#2E3468', moon(34, 28), 'ma-g5w')}${floor()}${nino(262, 206, 1, { arms: 'both', coat: GREEN })}`), fg: S(`${table(196, 194, 200)}${pic('khinkali', 140, 166, 48)}${pic('khach', 250, 172, 58)}<g class="ma-puff" fill="#fff" opacity=".9"><circle cx="184" cy="160" r="9"/><circle cx="200" cy="152" r="12"/><circle cx="216" cy="162" r="8"/></g>`) },
  { scene: 'Кот под столом с целой горой рыбы',
    pup: { mood: 'happy', pose: 'rest', left: 12, bottom: 10, h: 54 },
    art: S(`${sky('ma-g6', '#FFE9C9', '#FFC98A')}${floor(150)}`), fg: S(`<rect x="110" y="52" width="210" height="18" rx="4" fill="#C98B4A" ${L}/><path d="M124 70 v140 M306 70 v140" ${Lw(8)}/>${cat(178, 212, 0.64, 'cheer', 'ma-hop')}${pic('fish_full', 262, 180, 82)}${pic('fish', 262, 136, 48)}`) },
]

/* ═════════ D «Чай или кофе» (урок 15) ═════════ */
const cafe = (id, a, b, light = '#FFF3B0') => `${sky(id, a, b)}<path d="M0 0 h320 v20 h-320z" fill="#8A5528" ${L2}/>${[60, 160, 260].map((x) => `<path d="M${x} 20 v14" ${L2}/><path d="M${x - 16} 48 q16 -22 32 0z" fill="${CORAL}" ${L2}/><circle cx="${x}" cy="50" r="6" fill="${light}" ${L2}/>`).join('')}`
const TEACOFFEE: StoryFrame[] = [
  { scene: 'Кафе: на столике чай и кофе, Нино тянется к чаю',
    pup: { mood: 'think', pose: 'point', left: 17, bottom: 8, h: 70 },
    art: S(`${cafe('ma-d1', '#F3E3FF', '#E1C8F5')}${floor()}${nino(258, 208, 1.02, { arms: 'left', coat: NAVY })}`), fg: S(`${table(182, 190, 120)}${cupAt(156, 188, 'coffee', 56)}${cupAt(208, 188, 'tea', 56)}`) },
  { scene: 'Утро: Бомбора ещё спит на ходу, ему нужен кофе',
    pup: { mood: 'sleep', pose: 'rest', left: 28, bottom: 8, h: 74 },
    art: S(`${sky('ma-d2', '#FFE2B8', '#FFF6DE')}${sun(262, 50, 24)}${floor()}`), fg: S(`<g class="ma-bob">${pic('coffee', 196, 136, 104)}</g>`) },
  { scene: 'Нино рисует вечер: луна, плед и чай; Бомбора задумался',
    pup: { mood: 'think', pose: 'rest', left: 17, bottom: 8, h: 66 },
    art: S(`${cafe('ma-d3', '#F3E3FF', '#E1C8F5')}${floor()}${nino(140, 212, 0.95, { arms: 'right', coat: NAVY })}${thought(236, 96, 140, 96, `<rect x="-60" y="-40" width="120" height="80" rx="34" fill="#2E3468"/>${moon(-26, -8)}${pic('tea', 24, 4, 60)}`)}`) },
  { scene: 'Кот висит на лампе вниз головой: у него всё наоборот',
    pup: { mood: 'hungry', pose: 'rest', left: 16, bottom: 8, h: 64 },
    art: S(`${cafe('ma-d4', '#DDEEFB', '#B9DCF5')}${floor()}`), fg: S(`<path d="M206 20 v20" ${Lw(5)}/><g class="ma-swing"><g transform="rotate(180 206 40)">${cat(206, 40, 0.74, 'cheer')}</g></g>`) },
  { scene: 'Вечером коту нужны две рыбы: он показывает на тарелку',
    pup: { mood: 'think', pose: 'rest', left: 13, bottom: 8, h: 58 },
    art: S(`${cafe('ma-d5', '#4A4C8C', '#8A6AA8')}${floor(176, '#8E6E52', '#7A5C44')}${nino(120, 212, 0.84, { arms: 'hips', coat: NAVY })}`), fg: S(`${cat(196, 214, 0.62, 'cheer', 'ma-hop')}${pic('fish_full', 270, 176, 84)}`) },
  { scene: 'Договорились: у каждого своё — кофе, чай и рыба',
    pup: { mood: 'cheer', pose: 'wave', left: 15, bottom: 8, h: 68 },
    art: S(`${cafe('ma-d6', '#FFE9C9', '#FFC98A')}${floor()}${nino(180, 206, 0.98, { arms: 'up', coat: NAVY })}`), fg: S(`${table(204, 194, 210)}${cupAt(128, 192, 'coffee', 50)}${cupAt(190, 192, 'tea', 50)}${pic('fish_full', 266, 172, 52)}${cat(292, 216, 0.42, 'cheer', 'ma-hop')}`) },
]

export const FRAMES = { pets: PETS, seamount: SEAMOUNT, lunch: LUNCH, supper: SUPPER, teacoffee: TEACOFFEE }

export const STORY_CSS = `
.ma-tail, .ma-swing, .ma-lid, .ma-angry, .ma-sign { transform-box: fill-box; }
.ss.on .ma-tail { animation: ma-tail .3s ease-in-out infinite alternate; transform-origin: left bottom; }
@keyframes ma-tail { from { transform: rotate(-14deg) } to { transform: rotate(20deg) } }
.ss.on .ma-rays { animation: ma-spin 10s linear infinite; }
@keyframes ma-spin { to { transform: rotate(360deg) } }
.ss.on .ma-bob { animation: ma-bob 1.6s ease-in-out infinite alternate; }
@keyframes ma-bob { from { translate: 0 0 } to { translate: 0 -6px } }
.ss.on .ma-hop { animation: ma-hop 1.1s ease-in-out infinite; }
@keyframes ma-hop { 0%, 55%, 100% { transform: translateY(0) } 28% { transform: translateY(-11px) } }
.ss.on .ma-sway { animation: ma-sway .9s ease-in-out infinite alternate; }
@keyframes ma-sway { from { transform: translateX(-3px) } to { transform: translateX(3px) } }
.ss.on .ma-angry { animation: ma-angry .16s linear infinite alternate; transform-origin: center bottom; }
@keyframes ma-angry { from { transform: rotate(-1.6deg) } to { transform: rotate(1.6deg) } }
.ss.on .ma-zap { animation: ma-zap .5s steps(2) infinite; }
@keyframes ma-zap { 50% { opacity: 0 } }
.ss.on .ma-star { animation: ma-zap 2.4s ease infinite; }
.ss.on .ma-steamy path { animation: ma-steamy 1.8s ease-in infinite; } .ss.on .ma-steamy path:nth-child(2) { animation-delay: .7s }
@keyframes ma-steamy { 0% { transform: translateY(6px); opacity: 0 } 30% { opacity: .95 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .ma-lid { animation: ma-hop .5s ease infinite; }
.ss.on .ma-salt, .ss.on .ma-drip { animation: ma-fall .7s linear infinite; }
@keyframes ma-fall { from { transform: translateY(-8px); opacity: 1 } to { transform: translateY(26px); opacity: 0 } }
.ss.on .ma-snow { animation: ma-snow 1.6s linear infinite alternate; }
@keyframes ma-snow { from { transform: translate(-4px, -8px) } to { transform: translate(5px, 10px) } }
.ss.on .ma-drift { animation: ma-drift 6s linear infinite alternate; }
@keyframes ma-drift { to { transform: translateX(80px) } }
.ss.on .ma-swing { animation: ma-swing 1.4s ease-in-out infinite alternate; transform-origin: center top; }
@keyframes ma-swing { from { transform: rotate(-9deg) } to { transform: rotate(9deg) } }
.ss.on .ma-sign { animation: ma-bob 1.2s ease-in-out infinite alternate; }
.ss.on .ma-shake { animation: ma-hop .5s ease infinite; }
.ss.on .ma-puff { animation: ma-puff 1.5s ease-out infinite; }
@keyframes ma-puff { from { transform: translateY(8px); opacity: 0 } 40% { opacity: .95 } to { transform: translateY(-16px); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .ss.on [class^="ma-"], .ss.on [class^="ma-"] path { animation: none !important } }
`
