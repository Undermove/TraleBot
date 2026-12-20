// @ts-nocheck — SVG-строки кадров, как в образце b1/like-taste/storyArt.ts.
// Кадры «Историй на слух» модуля «Что лучше?»: живые сцены 320×220, кукла Бомборы (pup), свои движения (STORY_CSS).
// Места: рынок у моря, улица с домами, вокзал и вагон поезда, кафе, ресторан и гостиница, дождь и солнце.
// Нино и кот нарисованы в кадре; Бомбора — кукла поверх. Классы и id — с префиксом cc-. Без надписей и букв.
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
const cat = (x, y, h = 64, mood = 'happy', cls = 'cc-cat') => put(catBody(mood), x - h * 0.42, y - h, h * 0.84, h, cls)
// ценник над вещью: число лари
const price = (x, y, n) => `<g transform="translate(${x} ${y})"><rect x="-17" y="-11" width="34" height="20" rx="9" fill="#FFFDF6" ${L2}/><text y="4" text-anchor="middle" font-size="12" font-weight="800" font-family="system-ui, sans-serif" fill="${INK}">${n} ₾</text></g>`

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
    <g class="cc-blink" style="transform-origin:0 -81px"><circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/></g>
    <path d="M-4 -74 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/><circle cx="-10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>
    <path d="M-14 -83 Q-13 -97 0 -96 Q13 -97 14 -83 Q7 -91 -1 -89 Q-8 -89 -14 -83 Z" fill="#3A2412"/>${extra}</g>`
}

// ── места ──
// рынок у моря: небо, море, полосатый навес, прилавок с товарами
function market(id, { goods = [['coffee', 5], ['tea', 3], ['wine', 8]], evening = false } = {}) {
  return `<defs>${lg(id + 'k', evening ? '#3B3A78' : '#8FCBF0', evening ? '#F28C6B' : '#E6F6FF')}${lg(id + 's', '#3E9BD6', '#1F6FB0')}</defs>
    <rect width="320" height="220" fill="url(#${id}k)"/>
    <path d="M0 100 L40 70 L84 92 L130 58 L190 96 L240 74 L320 94 V110 H0z" fill="${evening ? '#5B4E86' : '#9DB7D6'}"/>
    <rect y="104" width="320" height="40" fill="url(#${id}s)"/>
    <g class="cc-waves" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6">${[[20, 116], [120, 128], [220, 118], [270, 134]].map(([x, y]) => `<path d="M${x} ${y}h16"/>`).join('')}</g>
    <g>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 32}" width="32" height="28" fill="${i % 2 ? '#FFF7E6' : '#E01A3C'}"/><path d="M${i * 32} 28 a16 12 0 0 0 32 0z" fill="${i % 2 ? '#FFF7E6' : '#E01A3C'}" ${L2}/>`).join('')}<path d="M0 28h320" ${L}/></g>
    <rect y="150" width="320" height="70" fill="#B9793F" ${L}/><rect y="142" width="320" height="10" fill="#DDA86A" ${L}/>
    <g stroke="#8C5A31" stroke-width="2"><path d="M10 172h300M10 194h300"/></g>
    ${goods.map(([k, p], i) => item(k, 190 + i * 46, 144, 38) + price(190 + i * 46, 96, p)).join('')}`
}
// улица с домами: dom — высоты домов (этажи)
function streetHouses(id, floors = [3, 6, 2]) {
  const W = 70
  return `<defs>${lg(id + 'k', '#9FD3F0', '#E6F6FF')}</defs><rect width="320" height="220" fill="url(#${id}k)"/>
    <path class="cc-cloud" d="M40 40q4 -12 18 -9q8 -11 20 -2q12 0 12 10z" fill="#fff" ${L2}/>
    ${floors.map((n, i) => { const x = 110 + i * (W + 6), h = n * 22, top = 170 - h
    return `<rect x="${x}" y="${top}" width="${W}" height="${h}" fill="${['#F5D9A8', '#E8C487', '#F7E3BC'][i % 3]}" ${L}/>` +
      Array.from({ length: n }, (_, f) => [0, 1].map(c => `<rect x="${x + 12 + c * 30}" y="${top + 6 + f * 22}" width="16" height="11" rx="2" fill="#BFE4F7" ${L2}/>`).join('')).join('') }).join('')}
    <rect y="170" width="320" height="50" fill="#C9C2B4"/><path d="M0 170h320" ${L}/><g stroke="#A9A194" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 40} 188h26M${i * 40 + 18} 206h26"/>`).join('')}</g>`
}
// окно вагона: мимо бегут горы и город
function trainWindow(id, city = 'big') {
  return `<defs>${lg(id + 'k', '#9FD3F0', '#E6F6FF')}</defs><rect width="320" height="220" fill="#7A2A22"/>
    <g transform="translate(150 24)"><rect width="160" height="110" rx="12" fill="url(#${id}k)" ${L}/>
      <g class="cc-run"><path d="M0 84 L30 60 L60 78 L96 48 L130 74 L170 56 L210 80 L250 62 L290 84 V110 H0z" fill="#9CCB86"/>
      ${city === 'big' ? `<g fill="#8CA7C4" ${L2}><rect x="30" y="56" width="16" height="40"/><rect x="48" y="40" width="20" height="56"/><rect x="70" y="60" width="14" height="36"/><rect x="200" y="50" width="18" height="46"/></g>` : `<g fill="#F0C47A" ${L2}><rect x="40" y="76" width="14" height="20"/><rect x="58" y="70" width="12" height="26"/></g>`}</g>
      <path d="M0 0h160" ${L}/></g>
    <rect x="0" y="150" width="320" height="70" fill="#5B1D17"/><rect x="20" y="120" width="110" height="60" rx="8" fill="#1B5FB0" ${L}/><rect x="0" y="150" width="320" height="6" fill="#3A1410"/>`
}
// кафе: стена с окном, стол со скатертью
function cafe(id, goods = ['coffee', 'tea']) {
  return `<defs>${lg(id + 'w', '#FFF1D6', '#F7DDB0')}${lg(id + 'k', '#9FD3F0', '#E6F6FF')}</defs>
    <rect width="320" height="220" fill="url(#${id}w)"/>
    <g fill="#2E8B57" opacity=".12">${Array.from({ length: 14 }, (_, i) => `<circle cx="${i * 24 + 12}" cy="${(i % 2) * 20 + 30}" r="6"/>`).join('')}</g>
    <g transform="translate(18 30)"><rect width="110" height="84" rx="8" fill="url(#${id}k)" ${L}/><path d="M55 0v84M0 42h110" ${L}/></g>
    <g class="cc-swing" style="transform-origin:200px 0"><path d="M200 0v20" ${L2}/><path d="M186 20h28l6 14h-40z" fill="#F5B820" ${L2}/></g>
    <rect y="176" width="320" height="44" fill="#C98B4A"/><path d="M0 176h320" ${L}/>
    <g transform="translate(150 150)"><path d="M-10 0h140l-10 30h-120z" fill="#FFFDF6" ${L}/><path d="M-10 0h140" stroke="#E01A3C" stroke-width="4"/>
      ${goods.map((k, i) => item(k, 22 + i * 46, 2, 40, i === 0 ? 'cc-steam' : '')).join('')}</g>`
}
// погода: дождь или солнце над улицей
function weather(id, rain = false) {
  return `<defs>${lg(id + 'k', rain ? '#7F8FA3' : '#8FCBF0', rain ? '#C9D3DC' : '#E6F6FF')}</defs><rect width="320" height="220" fill="url(#${id}k)"/>
    ${rain ? `<path d="M60 60a20 20 0 0 1 8 -38a26 26 0 0 1 48 -4a20 20 0 0 1 16 38z" fill="#9AA6B4" ${L2}/><path d="M190 70a18 18 0 0 1 7 -34a24 24 0 0 1 44 -3a18 18 0 0 1 14 34z" fill="#B8C3CF" ${L2}/>
      <g class="cc-rain" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 20 + 8} ${80 + (i * 23) % 50}l-5 14"/>`).join('')}</g>`
      : `<g class="cc-sun"><circle cx="250" cy="50" r="24" fill="#FFD65A" ${L2}/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${250 + Math.cos(a) * 32} ${50 + Math.sin(a) * 32}L${250 + Math.cos(a) * 42} ${50 + Math.sin(a) * 42}" stroke="#E0A21A" stroke-width="4" stroke-linecap="round"/>` }).join('')}</g>`}
    <path d="M0 150 L50 120 L110 146 L170 112 L230 140 L320 118 V170 H0z" fill="${rain ? '#7A8C78' : '#9CCB86'}" ${L2}/>
    <rect y="170" width="320" height="50" fill="#C9C2B4"/><path d="M0 170h320" ${L}/>`
}
// гостиница-высотка со звёздами и швейцаром-дверью
const hotel = (x = 170) => `<g transform="translate(${x} 20)"><rect width="110" height="150" fill="#F7E3BC" ${L}/><rect x="0" y="0" width="110" height="18" fill="#E01A3C" ${L2}/>
  <g fill="#FFE08A" ${L2} stroke-width="1.2">${[24, 44, 64, 84].map(cx => `<path transform="translate(${cx} 9) scale(.8)" d="M0 -6 l1.8 3.9 l4.2 .4 l-3.2 2.8 l1 4.1 l-3.8 -2.2 l-3.8 2.2 l1 -4.1 l-3.2 -2.8 l4.2 -.4z"/>`).join('')}</g>
  ${Array.from({ length: 5 }, (_, r) => [0, 1, 2].map(c => `<rect x="${12 + c * 32}" y="${28 + r * 22}" width="22" height="13" rx="2" fill="#BFE4F7" ${L2}/>`).join('')).join('')}
  <rect x="40" y="132" width="30" height="18" fill="#A86E35" ${L2}/></g>`

// ───────────────────────── кадры ─────────────────────────
const MARKET: StoryFrame[] = [
  { scene: 'Рынок у моря: Бомбора подходит к прилавку Нино, на прилавке кофе, чай и вино с ценниками',
    pup: { mood: 'happy', pose: 'point', left: 15, bottom: 6, h: 60 },
    art: S(market('cc-a1') + nino(120, 150, 0.8, { arms: 'hold' })) },
  { scene: 'Кот вскочил на прилавок и показывает лапой на дорогое вино; Бомбора хватается за голову',
    pup: { mood: 'think', pose: 'rest', left: 15, bottom: 6, h: 60 },
    art: S(market('cc-a2', { goods: [['wine', 8], ['khach', 9], ['cheese', 7]] }) + nino(120, 150, 0.8)), fg: S(cat(250, 152, 56, 'cheer', 'cc-cat cc-proud')) },
  { scene: 'Нино протягивает Бомборе чай; на прилавке хлеб и вода подешевле',
    pup: { mood: 'happy', pose: 'rest', left: 15, bottom: 6, h: 60 },
    art: S(market('cc-a3', { goods: [['tea', 3], ['bread', 2], ['water', 2]] }) + nino(120, 150, 0.8, { arms: 'point', extra: item('tea', 40, -60, 26, 'cc-bob') })) },
  { scene: 'Бомбора сравнивает две бутылки вина и выбирает ту, что дешевле',
    pup: { mood: 'cheer', pose: 'jump', left: 15, bottom: 6, h: 60 },
    art: S(market('cc-a4', { goods: [['wine', 8], ['beer', 4], ['milk', 3]] }) + nino(120, 150, 0.8, { arms: 'up' })), fg: S(item('scale', 160, 214, 60, 'cc-tilt')) },
]
const HOUSE: StoryFrame[] = [
  { scene: 'Улица с домами: Нино показывает на высокий дом, Бомбора смотрит вверх',
    pup: { mood: 'happy', pose: 'point', left: 15, bottom: 4, h: 60 },
    art: S(streetHouses('cc-b1', [3, 6, 2]) + nino(84, 208, 0.8, { arms: 'up' })), fg: S(item('house_tag', 220, 60, 44, 'cc-bob')) },
  { scene: 'Кот сидит на крыше маленького дома и гордо тянется вверх',
    pup: { mood: 'cheer', pose: 'jump', left: 15, bottom: 4, h: 60 },
    art: S(streetHouses('cc-b2', [2, 5, 3]) + cat(146, 128, 50, 'cheer', 'cc-cat cc-proud')) },
  { scene: 'Нино показывает маленький уютный дом с ценником подешевле',
    pup: { mood: 'think', pose: 'rest', left: 15, bottom: 4, h: 60 },
    art: S(streetHouses('cc-b3', [2, 4, 6]) + nino(84, 208, 0.8, { arms: 'point' })), fg: S(item('tag_lo', 146, 112, 36, 'cc-bob')) },
  { scene: 'Бомбора стоит у двери своего нового дома, Нино и кот радуются',
    pup: { mood: 'cheer', pose: 'wave', left: 40, bottom: 4, h: 60 },
    art: S(streetHouses('cc-b4', [2, 3, 2]) + nino(250, 208, 0.8, { arms: 'up' })), fg: S(cat(296, 214, 46, 'cheer', 'cc-cat cc-purr')) },
]
const CITIES: StoryFrame[] = [
  { scene: 'Окно поезда: мимо бежит большой город с высокими домами',
    art: S(trainWindow('cc-c1', 'big') + nino(76, 208, 0.8)) },
  { scene: 'Поезд обгоняет автобус на дороге вдоль моря, кот подгоняет',
    pup: { mood: 'cheer', pose: 'point', left: 15, bottom: 6, h: 60 },
    art: S(weather('cc-c2') + `<g class="cc-race">${put(PICS.train, 130, 120, 70)}</g>${put(PICS.bus, 220, 128, 54)}`), fg: S(cat(290, 214, 46, 'cheer', 'cc-cat cc-reach')) },
  { scene: 'Перрон: холодно, Нино кутается в шарф, Бомбора дрожит',
    pup: { mood: 'think', pose: 'rest', left: 15, bottom: 4, h: 60 },
    art: S(weather('cc-c3', true) + nino(200, 208, 0.8, { arms: 'hold', extra: `<path d="M-14 -66 q14 8 28 0 v8 q-14 8 -28 0z" fill="#1B5FB0" ${L2}/>` })) },
  { scene: 'Батуми: солнце над морем, кот греется, Нино улыбается',
    pup: { mood: 'cheer', pose: 'wave', left: 15, bottom: 4, h: 60 },
    art: S(weather('cc-c4') + nino(200, 208, 0.8, { arms: 'up' })), fg: S(cat(280, 214, 46, 'sleep', 'cc-cat cc-purr')) },
]
const CAFE: StoryFrame[] = [
  { scene: 'Кафе: на столе кофе и чай, Нино показывает на кофе',
    pup: { mood: 'happy', pose: 'rest', left: 15, bottom: 4, h: 60 },
    art: S(cafe('cc-d1', ['coffee', 'tea']) + nino(270, 208, 0.8, { arms: 'point' })) },
  { scene: 'Кот смотрит на стакан сока и на кофе, чешет голову',
    art: S(cafe('cc-d2', ['juice', 'coffee']) + nino(60, 208, 0.8)), fg: S(cat(280, 214, 56, 'happy', 'cc-cat cc-think')) },
  { scene: 'Меню на столе: вино и пиво; Бомбора держит вино и удивляется цене',
    pup: { mood: 'think', pose: 'point', left: 15, bottom: 4, h: 60 },
    art: S(cafe('cc-d3', ['wine', 'beer']) + nino(270, 208, 0.8, { arms: 'hold' })) },
  { scene: 'Нино наливает воду, Бомбора доволен: вода дешевле',
    pup: { mood: 'cheer', pose: 'jump', left: 15, bottom: 4, h: 60 },
    art: S(cafe('cc-d4', ['water', 'bread']) + nino(270, 208, 0.8, { arms: 'up' })) },
]
const BEST: StoryFrame[] = [
  { scene: 'Вчера: дождь за окном, Бомбора грустит дома',
    pup: { mood: 'think', pose: 'rest', left: 30, bottom: 4, h: 60 },
    art: S(weather('cc-e1', true)) },
  { scene: 'Ресторан: на столе хачапури и хинкали, Нино в восторге',
    art: S(cafe('cc-e2', ['khach', 'khinkali']) + nino(60, 208, 0.8, { arms: 'up' })), fg: S(item('kh3', 250, 70, 50, 'cc-bob')) },
  { scene: 'Бомбора поднимает бокал красного вина, Нино спрашивает',
    pup: { mood: 'cheer', pose: 'point', left: 15, bottom: 4, h: 60 },
    art: S(cafe('cc-e3', ['wine', 'water']) + nino(270, 208, 0.8, { arms: 'hold' })) },
  { scene: 'Солнце: Бомбора и Нино у самой дорогой гостиницы, Нино машет рукой',
    pup: { mood: 'happy', pose: 'wave', left: 15, bottom: 4, h: 60 },
    art: S(weather('cc-e4') + hotel(150) + nino(110, 208, 0.8, { arms: 'up' })) },
]

export const FRAMES = { market: MARKET, house: HOUSE, cities: CITIES, cafe: CAFE, best: BEST }

export const STORY_CSS = `
.ss.on .cc-blink { animation: cc-sblink 3.4s steps(1) infinite; }
@keyframes cc-sblink { 92% { transform: scaleY(.1) } 0%, 90%, 100% { transform: none } }
.ss.on .cc-bob { animation: cc-sbob 1.8s ease-in-out infinite alternate; }
@keyframes cc-sbob { to { transform: translateY(-5px) } }
.ss.on .cc-swing { animation: cc-sswing 3s ease-in-out infinite alternate; }
@keyframes cc-sswing { from { transform: rotate(-4deg) } to { transform: rotate(4deg) } }
.ss.on .cc-rain path { animation: cc-srain .7s linear infinite; }
@keyframes cc-srain { from { transform: translateY(-12px); opacity: 0 } 30% { opacity: .9 } to { transform: translateY(26px); opacity: 0 } }
.ss.on .cc-cloud { animation: cc-scloud 6s ease-in-out infinite alternate; }
@keyframes cc-scloud { to { transform: translateX(16px) } }
.ss.on .cc-waves path { animation: cc-swave 3s linear infinite; }
@keyframes cc-swave { to { transform: translateX(30px) } }
.ss.on .cc-sun { animation: cc-ssun 8s linear infinite; transform-box: fill-box; transform-origin: center; }
@keyframes cc-ssun { to { transform: rotate(360deg) } }
.ss.on .cc-run { animation: cc-srun 4s linear infinite; }
@keyframes cc-srun { from { transform: translateX(20px) } to { transform: translateX(-60px) } }
.ss.on .cc-race { animation: cc-srace 2.6s ease-in-out infinite alternate; }
@keyframes cc-srace { from { transform: translateX(-20px) } to { transform: translateX(14px) } }
.ss.on .cc-tilt { animation: cc-stilt 1.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes cc-stilt { from { transform: rotate(-4deg) } to { transform: rotate(4deg) } }
.ss.on .cc-steam { animation: cc-sbob 1.2s ease-in-out infinite alternate; }
.ss.on .cc-purr { animation: cc-spurr .6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes cc-spurr { to { transform: scale(1.04, .96) } }
.ss.on .cc-proud { animation: cc-sproud 1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes cc-sproud { to { transform: translateY(-5px) scale(1, 1.05) } }
.ss.on .cc-reach { animation: cc-sreach 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes cc-sreach { to { transform: translateX(-8px) rotate(-6deg) } }
.ss.on .cc-think { animation: cc-sthink 2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes cc-sthink { to { transform: rotate(5deg) } }
`
