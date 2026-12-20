// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Если бы я…»: живые сцены 320×220, кукла Бомборы (pup), свои движения (STORY_CSS).
// Места: луг с воздушным шаром, небо над морем, горы, кухня Бомборы, улица с витринами, кафе.
// Мечты героев — облачка-мысли с картинкой внутри (растут и покачиваются). Нино и кот нарисованы в кадре;
// Бомбора — кукла поверх (поза и настроение — в pup). Классы и id — с префиксом idr-. Без надписей и букв.
import type { StoryFrame } from '../../lessonkit/data'
import { catBody } from '../../lessonkit/puppets'
import { BASE_ICONS } from '../../lessonkit/icons'
import { ART } from './art'

/** Картинки вопросов и кадров: ключ → SVG (картинки модуля поверх общих). */
export const QPICS: Record<string, string> = { ...BASE_ICONS, ...ART }
const PICS = QPICS

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const put = (svg, x, y, w, h = w, cls = '') => `<g class="${cls}">${svg.replace(/^\s*<svg\b/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`)}</g>`
const item = (k, x, y, w = 34, cls = '') => put(PICS[k], x - w / 2, y - w, w, w, cls)
const cat = (x, y, h = 64, mood = 'happy', cls = 'idr-cat') => put(catBody(mood), x - h * 0.42, y - h, h * 0.84, h, cls)

// Нино анфас: x,y — точка между ступнями, s — масштаб. arms: down | hold | up | point | phone
function nino(x, y, s = 1, { arms = 'down', extra = '', cls = '' } = {}) {
  const A = {
    down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'],
    hold: ['M-12 -60 Q-20 -46 -6 -42', 'M12 -60 Q20 -46 6 -42'],
    up: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -76 22 -94'],
    point: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q26 -56 36 -64'],
    phone: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -70 8 -78'],
  }[arms]
  return `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">
    ${limb('M-7 -28 V-3', '#F6CBA8', 5.5)}${limb('M7 -28 V-3', '#F6CBA8', 5.5)}
    <ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54 Z" fill="#3A2412" ${L2}/>
    ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-13 -64 Q0 -69 13 -64 L22 -26 Q0 -21 -22 -26 Z" fill="#E01A3C" ${L}/>
    <rect x="-4" y="-70" width="8" height="8" fill="#F6CBA8"/>
    <circle cx="0" cy="-81" r="14" fill="#F6CBA8" ${L} stroke-width="2.5"/>
    <g class="idr-blink" style="transform-origin:0 -81px"><circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/></g>
    <path d="M-4 -74 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/><circle cx="-10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>
    <path d="M-14 -83 Q-13 -97 0 -96 Q13 -97 14 -83 Q7 -91 -1 -89 Q-8 -89 -14 -83 Z" fill="#3A2412"/>${extra}</g>`
}
// голова Нино (в корзине шара)
const ninoHead = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 -6 Q-18 -26 0 -26 Q18 -26 17 -6 L19 14 Q12 18 9 10 L-9 10 Q-12 18 -19 14 Z" fill="#3A2412" ${L2}/>
  <circle r="14" fill="#F6CBA8" ${L} stroke-width="2.5"/><g class="idr-blink" style="transform-origin:0 0"><circle cx="-5" r="1.8" fill="${INK}"/><circle cx="5" r="1.8" fill="${INK}"/></g><path d="M-4 7 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/>
  <path d="M-14 -2 Q-13 -16 0 -15 Q13 -16 14 -2 Q7 -10 -1 -8 Q-8 -8 -14 -2 Z" fill="#3A2412"/></g>`

// облачко-мысль с картинкой: растёт и покачивается
const think = (k, x, y, w = 64, tail = 'left', cls = 'idr-dream') => {
  const tx = tail === 'left' ? x - w * 0.36 : x + w * 0.36
  return `<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${tx}" cy="${y + w * 0.62}" r="4" fill="#fff" ${L2}/><circle cx="${tx + (tail === 'left' ? -8 : 8)}" cy="${y + w * 0.78}" r="2.6" fill="#fff" ${L2}/>
  <path d="M${x - w * 0.5} ${y + w * 0.2}q-${w * 0.14} -${w * 0.3} ${w * 0.12} -${w * 0.36}q${w * 0.1} -${w * 0.24} ${w * 0.38} -${w * 0.12}q${w * 0.3} -${w * 0.16} ${w * 0.42} ${w * 0.12}q${w * 0.24} ${w * 0.1} ${w * 0.08} ${w * 0.4}q-${w * 0.04} ${w * 0.24} -${w * 0.36} ${w * 0.2}q-${w * 0.2} ${w * 0.14} -${w * 0.4} 0q-${w * 0.3} ${w * 0.04} -${w * 0.24} -${w * 0.24}z" fill="#fff" ${L2}/>
  ${item(k, x, y + w * 0.36, w * 0.62)}</g>`
}
// ── места ──
const cloud = (x, y, s = 1, cls = 'idr-cl') => `<g class="${cls}"><path transform="translate(${x} ${y}) scale(${s})" d="M-26 8q-14 0 -10 -12q0 -14 18 -10q8 -14 24 -6q16 -6 20 8q14 2 8 14z" fill="#fff" ${L2} stroke-opacity=".35"/></g>`
function sky(id, { dusk = false, sun = true } = {}) {
  return `<defs>${lg(id + 's', dusk ? '#8D86B5' : '#7CC6FA', dusk ? '#FDC796' : '#E6F6FF')}</defs><rect width="320" height="220" fill="url(#${id}s)"/>
  ${sun ? `<circle class="idr-sun" cx="262" cy="${dusk ? 150 : 40}" r="18" fill="#FFD65A" ${L2}/>` : ''}${cloud(60, 40, 1)}${cloud(200, 70, 0.8, 'idr-cl idr-cl2')}${cloud(130, 24, 0.6)}`
}
const seaBand = (y) => `<rect y="${y}" width="320" height="${220 - y}" fill="#3A8BD6"/><path d="M0 ${y}h320" ${L2}/><g class="idr-waves" fill="none" stroke="#BFE6FF" stroke-width="2.4" stroke-linecap="round">${[0, 1].map((r) => `<path d="${Array.from({ length: 10 }, (_, i) => `M${i * 40 - 40 + r * 20} ${y + 14 + r * 16}q8 -5 16 0`).join('')}"/>`).join('')}</g>`
const meadow = (y) => `<rect y="${y}" width="320" height="${220 - y}" fill="#9FD47F"/><path d="M0 ${y + 4}q80 -10 160 0t160 0" fill="none" ${L2}/><g fill="#F5B820">${[30, 90, 210, 280].map((x) => `<circle cx="${x}" cy="${y + 26}" r="3"/>`).join('')}</g>`
const peaks = (y) => `<path d="M-10 ${y}L60 ${y - 80}L100 ${y - 40}L150 ${y - 110}L210 ${y - 30}L250 ${y - 70}L330 ${y}Z" fill="#7F98B5" ${L}/>
  <path d="M150 ${y - 110}l-16 26 9 -4 7 7 7 -7 9 4zM60 ${y - 80}l-12 18 7 -3 5 5 5 -5 6 3z" fill="#fff" ${L2}/>`
// воздушный шар: купол (art) и корзина спереди (fg)
const envelope = (x, y, s = 1, cls = 'idr-sway') => `<g class="${cls}" style="transform-origin:${x}px ${y + 120 * s}px"><g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 -60C-44 -60 -52 -20 -46 4C-40 28 -16 40 -10 54h20C16 40 40 28 46 4C52 -20 44 -60 0 -60Z" fill="#E01A3C" ${L}/>
  <path d="M0 -60C-18 -50 -20 -10 -10 54M0 -60C18 -50 20 -10 10 54" fill="none" stroke="#F5B820" stroke-width="9"/><path d="M0 -60C-3 -40 -3 20 0 54" fill="none" stroke="#1B5FB0" stroke-width="6"/>
  <path d="M0 -60C-44 -60 -52 -20 -46 4C-40 28 -16 40 -10 54h20C16 40 40 28 46 4C52 -20 44 -60 0 -60Z" fill="none" ${L}/>
  <path d="M-10 54l-14 34M10 54l14 34" ${L2}/><ellipse cx="-20" cy="-34" rx="8" ry="14" transform="rotate(20 -20 -34)" fill="#fff" opacity=".35"/></g></g>`
const basket = (x, y, s = 1, cls = 'idr-sway') => `<g class="${cls}" style="transform-origin:${x}px ${y - 120 * s}px"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-24" width="60" height="28" rx="5" fill="#C98B4A" ${L}/>
  <path d="M-22 -22v24M-12 -22v24M-2 -22v24M8 -22v24M18 -22v24" stroke="#8C5A31" stroke-width="2"/><rect x="-33" y="-28" width="66" height="7" rx="3" fill="#A86E35" ${L2}/></g></g>`
function room(id, { rain = false, night = false } = {}) {
  return `<defs>${lg(id + 'w', '#FFF1D6', '#F7DDB0')}${lg(id + 'k', rain ? '#8FA3B8' : night ? '#3A4A7A' : '#9FD3F0', rain ? '#C9D3DC' : night ? '#6C7AB0' : '#E6F6FF')}</defs>
  <rect width="320" height="220" fill="url(#${id}w)"/><g transform="translate(196 24)"><rect width="100" height="86" rx="6" fill="url(#${id}k)" ${L}/>
  ${rain ? `<g class="idr-rain" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8">${Array.from({ length: 9 }, (_, i) => `<path d="M${8 + i * 10} ${(i * 13) % 40}l-4 12"/>`).join('')}</g>` : night ? `<circle cx="72" cy="22" r="9" fill="#FFF3C2" ${L2}/>` : `<circle cx="72" cy="24" r="10" fill="#F5B820" ${L2}/>`}
  <path d="M50 0v86M0 43h100" ${L}/></g><rect y="176" width="320" height="44" fill="#E2B57E"/><path d="M0 176h320" ${L}/>`
}
const table = (x = 110, w = 120) => `<g transform="translate(${x} 150)"><rect width="${w}" height="10" rx="3" fill="#A86E35" ${L2}/><path d="M10 10v50M${w - 10} 10v50" ${L}/></g>`
const cup = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-8 -14h16l-2 14h-12z" fill="#FDFAEF" ${L2}/><path d="M8 -10q6 0 5 5q-1 4 -6 3" fill="none" ${L2}/><path class="idr-steam" d="M-2 -20q-3 -5 0 -9M3 -20q-3 -5 0 -9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`
function street(id) {
  return `<defs>${lg(id + 's', '#9FD3F0', '#E6F6FF')}</defs><rect width="320" height="220" fill="url(#${id}s)"/>${cloud(70, 30, 0.7)}
  <rect x="0" y="40" width="150" height="140" fill="#F2D29C" ${L}/><path d="M-6 40l82 -30 82 30z" fill="#C4202F" ${L}/>
  <rect x="16" y="80" width="118" height="70" rx="4" fill="#DDEFFF" ${L}/><path d="M16 80h118" stroke="#F0506C" stroke-width="10"/>
  <rect x="170" y="60" width="150" height="120" fill="#E8D7F0" ${L}/><rect x="186" y="80" width="34" height="34" fill="#9FD3F0" ${L2}/><rect x="236" y="80" width="34" height="34" fill="#9FD3F0" ${L2}/>
  <rect y="180" width="320" height="40" fill="#C9C1B4"/><path d="M0 180h320" ${L}/>`
}
function cafe(id) {
  return `<defs>${lg(id + 'w', '#FDE6C8', '#F6CFA0')}</defs><rect width="320" height="220" fill="url(#${id}w)"/>
  <g transform="translate(24 20)"><rect width="120" height="80" rx="40" fill="#BFE6FF" ${L}/><path d="M0 40h120M60 0v80" ${L2}/></g>
  <g class="idr-lamp" style="transform-origin:240px 0"><path d="M240 0v30" ${L2}/><path d="M222 46q18 -26 36 0z" fill="#F5B820" ${L2}/></g>
  <rect y="180" width="320" height="40" fill="#C98B4A"/><path d="M0 180h320" ${L}/>`
}
const flock = (x, y) => `<g class="idr-flock">${[0, 1, 2].map((i) => `<path d="M${x + i * 16} ${y + (i % 2) * 6}q5 -5 9 0q4 -5 9 0" fill="none" ${L2}/>`).join('')}</g>`
const sparkle = (x, y) => `<g class="idr-twinkle">${[[0, 0], [14, -10], [-12, -14]].map(([dx, dy], i) => `<path class="idr-tw${i}" d="M${x + dx} ${y + dy - 5}l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6z" fill="#F5B820"/>`).join('')}</g>`

/* ═════════ А «Над морем» ═════════ */
const SEA: StoryFrame[] = [
  { scene: 'Луг у моря: на траве стоит большой воздушный шар, Бомбора показывает на него, Нино хлопает в ладоши',
    pup: { mood: 'cheer', pose: 'point', left: 18, bottom: 4, h: 62 },
    art: S(sky('idr-a1') + meadow(170) + envelope(220, 84, 1.05, 'idr-breathe') + basket(220, 182, 1, '') + nino(140, 204, 0.8, { arms: 'up' })) },
  { scene: 'Шар в небе: в корзине Нино, кот и Бомбора, вокруг облака',
    pup: { mood: 'happy', pose: 'wave', left: 44, bottom: 6, h: 36 },
    art: S(sky('idr-a2') + flock(40, 120) + envelope(160, 96, 1.1)), fg: S(basket(160, 210, 1.25) + ninoHead(128, 166, 0.7) + cat(196, 194, 44, 'happy', 'idr-cat idr-peek')) },
  { scene: 'Внизу море и берег; Бомбора мечтает о большом доме у моря',
    pup: { mood: 'think', pose: 'rest', left: 20, bottom: 8, h: 34 },
    art: S(sky('idr-a3') + seaBand(160) + envelope(96, 92, 1)), fg: S(basket(96, 200, 1.15) + ninoHead(68, 158, 0.62) + think('seaside_live', 226, 104, 84, 'left')) },
  { scene: 'Кот мечтает о куче денег; Бомбора смотрит на море и улыбается',
    pup: { mood: 'cheer', pose: 'jump', left: 14, bottom: 8, h: 34 },
    art: S(sky('idr-a4', { dusk: true }) + seaBand(166) + envelope(96, 92, 1)), fg: S(basket(96, 200, 1.15) + cat(124, 180, 42, 'cheer', 'idr-cat idr-peek') + think('money_bag', 222, 106, 80, 'left')) },
]
/* ═════════ Б «В горах» ═════════ */
const MOUNT: StoryFrame[] = [
  { scene: 'Горы, снег на вершинах; Нино рисует руками рамку, как будто фотографирует',
    pup: { mood: 'cheer', pose: 'wave', left: 16, bottom: 4, h: 64 },
    art: S(sky('idr-b1') + peaks(180) + meadow(176) + nino(220, 206, 0.85, { arms: 'up' })), fg: S(think('camera', 268, 100, 64, 'left')) },
  { scene: 'Жарко: Бомбора тянется к роднику, Нино показывает стакан воды',
    pup: { mood: 'hungry', pose: 'point', left: 18, bottom: 4, h: 62 },
    art: S(sky('idr-b2') + peaks(180) + meadow(176) + `<g transform="translate(160 176)"><path d="M-30 0q30 -30 60 0z" fill="#9AA0A8" ${L2}/><path class="idr-spring" d="M0 -14q4 10 0 14" fill="none" stroke="#5FB4EA" stroke-width="4" stroke-linecap="round"/></g>` + nino(250, 206, 0.85, { arms: 'point' })), fg: S(item('glass', 286, 120, 34, 'idr-bob')) },
  { scene: 'Над горами летит птица; кот подпрыгивает и мечтает, чтобы друг был рядом',
    pup: { mood: 'happy', pose: 'rest', left: 10, bottom: 4, h: 60 },
    art: S(sky('idr-b3') + peaks(180) + meadow(176) + `<g class="idr-bird">${PICS.bird.replace(/^\s*<svg\b/, '<svg x="120" y="84" width="48" height="48"')}</g>`), fg: S(cat(226, 210, 70, 'cheer', 'idr-cat idr-hop') + think('miss_you', 270, 114, 58, 'left')) },
  { scene: 'Вечер в горах: Бомбора сидит на камне и мечтает о брате',
    pup: { mood: 'think', pose: 'rest', left: 24, bottom: 6, h: 62 },
    art: S(sky('idr-b4', { dusk: true }) + peaks(180) + meadow(176)), fg: S(think('brother', 214, 104, 92, 'left') + sparkle(280, 110)) },
]
/* ═════════ В «Где бы ты жил?» ═════════ */
const LIVE: StoryFrame[] = [
  { scene: 'Кухня Бомборы: за столом чай; Нино спрашивает, Бомбора мечтает о доме у моря',
    pup: { mood: 'think', pose: 'rest', left: 12, bottom: 4, h: 64 },
    art: S(room('idr-c1') + table(110) + cup(150, 150) + cup(200, 150) + nino(260, 210, 0.85)), fg: S(think('seaside_live', 96, 84, 76, 'left')) },
  { scene: 'Нино мечтает о доме в горах',
    pup: { mood: 'happy', pose: 'rest', left: 12, bottom: 4, h: 64 },
    art: S(room('idr-c2') + table(110) + cup(150, 150) + nino(260, 210, 0.85, { arms: 'up' })), fg: S(think('mount_live', 200, 78, 78, 'right')) },
  { scene: 'Кот на столе мечтает об острове с пальмой; Нино удивляется',
    pup: { mood: 'cheer', pose: 'rest', left: 10, bottom: 4, h: 64 },
    art: S(room('idr-c3') + table(110) + nino(270, 210, 0.85, { arms: 'point' })), fg: S(cat(170, 152, 56, 'cheer', 'idr-cat idr-proud') + think('island_live', 126, 76, 72, 'right')) },
  { scene: 'Нино мечтает о поездке на море; кот тянется к тарелке',
    pup: { mood: 'happy', pose: 'point', left: 10, bottom: 4, h: 64 },
    art: S(room('idr-c4') + table(110) + item('eat_dream', 176, 152, 36) + nino(270, 210, 0.85, { arms: 'hold' })), fg: S(cat(132, 152, 50, 'happy', 'idr-cat idr-reach') + think('sea_go', 214, 80, 70, 'right')) },
]
/* ═════════ Г «Что бы ты купил?» ═════════ */
const BUY: StoryFrame[] = [
  { scene: 'Улица: в витрине щенок; Бомбора прижался к стеклу',
    pup: { mood: 'cheer', pose: 'point', left: 6, bottom: 4, h: 62 },
    art: S(street('idr-d1') + item('dog_dream', 76, 146, 52, 'idr-wag') + nino(250, 212, 0.85)) },
  { scene: 'Кот возмущён щенком и показывает на большой дом',
    pup: { mood: 'think', pose: 'rest', left: 6, bottom: 4, h: 62 },
    art: S(street('idr-d2') + nino(250, 212, 0.85)), fg: S(cat(150, 214, 60, 'happy', 'idr-cat idr-shiver') + think('house_buy', 210, 82, 74, 'left')) },
  { scene: 'Нино мечтает о большом доме',
    pup: { mood: 'happy', pose: 'rest', left: 6, bottom: 4, h: 62 },
    art: S(street('idr-d3') + nino(250, 212, 0.85, { arms: 'up' })), fg: S(think('dream_house', 186, 78, 84, 'right') + sparkle(150, 130)) },
  { scene: 'Нино мечтает о путешествиях: чемодан и самолёт',
    pup: { mood: 'think', pose: 'point', left: 8, bottom: 4, h: 62 },
    art: S(street('idr-d4') + nino(250, 212, 0.85, { arms: 'point' })), fg: S(think('rich_travel', 186, 80, 80, 'right') + `<g class="idr-plane">${PICS.travel.replace(/^\s*<svg\b/, '<svg x="20" y="70" width="44" height="44"')}</g>`) },
  { scene: 'Горы на горизонте; Бомбора прыгает от радости',
    pup: { mood: 'cheer', pose: 'jump', left: 10, bottom: 4, h: 62 },
    art: S(sky('idr-d5') + peaks(184) + meadow(182) + nino(250, 212, 0.85, { arms: 'up' })), fg: S(think('mount_go', 150, 80, 70, 'left')) },
]
/* ═════════ Д «Мечты Бомборы» (голосовое) ═════════ */
const VOICE: StoryFrame[] = [
  { scene: 'Бомбора один в корзине шара над облаками, говорит в телефон',
    pup: { mood: 'happy', pose: 'wave', left: 38, bottom: 6, h: 36 },
    art: S(sky('idr-e1') + cloud(60, 186, 1.6) + cloud(250, 196, 1.4) + envelope(160, 96, 1.1)), fg: S(basket(160, 210, 1.25) + think('miss_you', 262, 94, 62, 'left')) },
  { scene: 'Мечта: большой дом у моря, рядом кот мечтает о деньгах',
    pup: { mood: 'think', pose: 'rest', left: 10, bottom: 4, h: 60 },
    art: S(sky('idr-e2') + seaBand(170) + item('house_coins', 180, 170, 96, 'idr-bob')), fg: S(cat(280, 214, 56, 'cheer', 'idr-cat idr-purr') + think('money_bag', 260, 90, 56, 'right')) },
  { scene: 'Мечта: вечер, лампа, Бомбора с книгой и часами',
    pup: { mood: 'happy', pose: 'rest', left: 12, bottom: 4, h: 62 },
    art: S(room('idr-e3', { night: true }) + table(120, 110) + item('book_dream', 170, 150, 40) + item('clock_dream', 240, 108, 40, 'idr-tick')), fg: S(think('book_time', 110, 80, 74, 'left')) },
  { scene: 'Мечта: Бомбора с крыльями летит над морем; кот гонится за птицей',
    pup: { mood: 'cheer', pose: 'jump', left: 34, bottom: 34, h: 46 },
    art: S(sky('idr-e4') + seaBand(176) + flock(200, 110) + `<g class="idr-wings" style="transform-origin:160px 120px"><path d="M140 118q-40 -30 -60 -10q24 4 60 18zM180 118q40 -30 60 -10q-24 4 -60 18z" fill="#fff" ${L2}/></g>`), fg: S(cat(270, 214, 52, 'cheer', 'idr-cat idr-hop')) },
  { scene: 'За окном дождь, потом закат: Бомбора дома, шар сохнет во дворе',
    pup: { mood: 'happy', pose: 'rest', left: 14, bottom: 4, h: 62 },
    art: S(room('idr-e5', { rain: true }) + envelope(246, 120, 0.5, 'idr-breathe')), fg: S(think('rain_home', 120, 82, 70, 'left') + sparkle(190, 110)) },
]
/* ═════════ Е «А ты что бы сделал?» ═════════ */
const TALK: StoryFrame[] = [
  { scene: 'Кафе: Нино спрашивает, Бомбора мечтает о путешествии',
    pup: { mood: 'think', pose: 'rest', left: 10, bottom: 4, h: 64 },
    art: S(cafe('idr-f1') + table(110) + cup(140, 150) + cup(196, 150) + nino(262, 212, 0.85)), fg: S(think('travel', 100, 84, 72, 'left')) },
  { scene: 'Бомбора рассказывает про горы, показывает руками высоту',
    pup: { mood: 'cheer', pose: 'wave', left: 10, bottom: 4, h: 64 },
    art: S(cafe('idr-f2') + table(110) + cup(140, 150) + nino(262, 212, 0.85, { arms: 'hold' })), fg: S(think('mount_go', 104, 80, 76, 'left')) },
  { scene: 'Бомбора мечтает о щенке',
    pup: { mood: 'cheer', pose: 'point', left: 10, bottom: 4, h: 64 },
    art: S(cafe('idr-f3') + table(110) + nino(262, 212, 0.85, { arms: 'point' })), fg: S(think('dog_dream', 104, 80, 76, 'left') + sparkle(190, 110)) },
  { scene: 'Кот вскакивает на стол в ужасе, потом мечтает о еде',
    pup: { mood: 'happy', pose: 'jump', left: 10, bottom: 4, h: 64 },
    art: S(cafe('idr-f4') + table(110) + nino(262, 212, 0.85, { arms: 'up' })), fg: S(cat(170, 152, 58, 'cheer', 'idr-cat idr-shiver') + think('eat_dream', 222, 80, 64, 'left')) },
]

export const FRAMES = { sea: SEA, mount: MOUNT, live: LIVE, buy: BUY, voice: VOICE, talk: TALK }

export const STORY_CSS = `
.ss.on .idr-blink { animation: idr-sblink 3.4s steps(1) infinite; }
@keyframes idr-sblink { 92% { transform: scaleY(.1) } 0%, 90%, 100% { transform: none } }
.ss.on .idr-bob { animation: idr-sbob 1.8s ease-in-out infinite alternate; }
@keyframes idr-sbob { to { transform: translateY(-5px) } }
.ss.on .idr-sway { animation: idr-ssway 3.2s ease-in-out infinite alternate; }
@keyframes idr-ssway { from { transform: rotate(-3deg) translateY(0) } to { transform: rotate(3deg) translateY(-6px) } }
.ss.on .idr-breathe { animation: idr-sbreathe 2.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes idr-sbreathe { to { transform: scale(1.03, .98) } }
.ss.on .idr-cl { animation: idr-scl 9s ease-in-out infinite alternate; }
.ss.on .idr-cl2 { animation-duration: 12s; animation-direction: alternate-reverse; }
@keyframes idr-scl { to { transform: translateX(22px) } }
.ss.on .idr-dream { animation: idr-sdream .7s cubic-bezier(.3, 1.6, .5, 1) both, idr-sfloat 3s ease-in-out .7s infinite alternate; }
@keyframes idr-sdream { from { transform: scale(.2); opacity: 0 } }
@keyframes idr-sfloat { to { transform: translateY(-5px) } }
.ss.on .idr-rain path { animation: idr-srain .7s linear infinite; }
@keyframes idr-srain { from { transform: translateY(-12px); opacity: 0 } 30% { opacity: .9 } to { transform: translateY(26px); opacity: 0 } }
.ss.on .idr-waves path { animation: idr-swave 3s linear infinite; } .ss.on .idr-waves path + path { animation-duration: 4.4s }
@keyframes idr-swave { to { transform: translateX(40px) } }
.ss.on .idr-flock { animation: idr-sflock 8s linear infinite; }
@keyframes idr-sflock { from { transform: translateX(-60px) } to { transform: translateX(320px) } }
.ss.on .idr-bird { animation: idr-sbird 6s ease-in-out infinite; }
@keyframes idr-sbird { 0% { transform: translate(-30px, 10px) } 50% { transform: translate(60px, -10px) } 100% { transform: translate(160px, 6px) } }
.ss.on .idr-plane { animation: idr-splane 5s ease-in-out infinite; }
@keyframes idr-splane { 0% { transform: translate(0, 20px) } 100% { transform: translate(110px, -10px) } }
.ss.on .idr-peek { animation: idr-speek 2.2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes idr-speek { to { transform: translateY(-5px) rotate(4deg) } }
.ss.on .idr-hop { animation: idr-shop .7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes idr-shop { to { transform: translateY(-10px) } }
.ss.on .idr-purr, .ss.on .idr-proud { animation: idr-spurr .7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes idr-spurr { to { transform: scale(1.04, .96) } }
.ss.on .idr-shiver { animation: idr-sshiver .25s linear 6; transform-box: fill-box; transform-origin: bottom; }
@keyframes idr-sshiver { 50% { transform: translateX(2px) rotate(2deg) } }
.ss.on .idr-reach { animation: idr-sreach 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes idr-sreach { to { transform: translateX(10px) rotate(6deg) } }
.ss.on .idr-wag { animation: idr-swag .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes idr-swag { from { transform: rotate(-4deg) } to { transform: rotate(4deg) } }
.ss.on .idr-steam path { animation: idr-ssteam 1.8s ease-out infinite; }
@keyframes idr-ssteam { from { opacity: 0; transform: translateY(4px) } 40% { opacity: .9 } to { opacity: 0; transform: translateY(-8px) } }
.ss.on .idr-spring { animation: idr-sspring .5s linear infinite; }
@keyframes idr-sspring { 50% { transform: translateY(2px) } }
.ss.on .idr-tick { animation: idr-sbob 1s steps(2) infinite; }
.ss.on .idr-lamp { animation: idr-ssway 3s ease-in-out infinite alternate; }
.ss.on .idr-wings { animation: idr-swings .4s ease-in-out infinite alternate; }
@keyframes idr-swings { to { transform: scaleY(.7) } }
.ss.on .idr-twinkle path { animation: idr-stw 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
.ss.on .idr-twinkle .idr-tw1 { animation-delay: .4s } .ss.on .idr-twinkle .idr-tw2 { animation-delay: .8s }
@keyframes idr-stw { from { opacity: .3; transform: scale(.6) } to { opacity: 1; transform: scale(1.3) } }
`
