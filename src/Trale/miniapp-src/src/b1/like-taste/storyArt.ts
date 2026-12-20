// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Нравится»: живые сцены 320×220, кукла Бомборы (pup), свои движения (STORY_CSS).
// Место действия — лавка подарков Нино, вечерний город у моря, кино, дом Бомборы, остановка под дождём.
// Нино и кот нарисованы в кадре; Бомбора — кукла поверх (поза и настроение — в pup). Классы и id — с префиксом lt-.
// Без надписей и букв на картинках.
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
const rg = (id, a, b, ao = 1, bo = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${ao}"/><stop offset="1" stop-color="${b}" stop-opacity="${bo}"/></radialGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
// чужая SVG-картинка внутрь кадра: вещь из pics.ts (64×64) или кот (catBody)
const put = (svg, x, y, w, h = w, cls = '') => `<g class="${cls}">${svg.replace(/^\s*<svg\b/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`)}</g>`
const item = (k, x, y, w = 34, cls = '') => put(PICS[k], x - w / 2, y - w, w, w, cls)
const cat = (x, y, h = 64, mood = 'happy', cls = 'lt-cat') => put(catBody(mood), x - h * 0.42, y - h, h * 0.84, h, cls)

// Нино анфас: x,y — точка между ступнями, s — масштаб (s=1 ≈ 100 ед. роста). arms: down | hold | up | point | phone | box
function nino(x, y, s = 1, { arms = 'down', extra = '', cls = '' } = {}) {
  const A = {
    down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'],
    hold: ['M-12 -60 Q-20 -46 -6 -42', 'M12 -60 Q20 -46 6 -42'],
    up: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -76 22 -94'],
    point: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q26 -56 36 -64'],
    phone: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -70 8 -78'],
    box: ['M-12 -60 Q-26 -50 -14 -40', 'M12 -60 Q26 -50 14 -40'],
  }[arms]
  return `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">
    ${limb('M-7 -28 V-3', '#F6CBA8', 5.5)}${limb('M7 -28 V-3', '#F6CBA8', 5.5)}
    <ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54 Z" fill="#3A2412" ${L2}/>
    ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-13 -64 Q0 -69 13 -64 L22 -26 Q0 -21 -22 -26 Z" fill="#E01A3C" ${L}/>
    <rect x="-4" y="-70" width="8" height="8" fill="#F6CBA8"/>
    <circle cx="0" cy="-81" r="14" fill="#F6CBA8" ${L} stroke-width="2.5"/>
    <g class="lt-blink" style="transform-origin:0 -81px"><circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/></g>
    <path d="M-4 -74 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/><circle cx="-10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>
    <path d="M-14 -83 Q-13 -97 0 -96 Q13 -97 14 -83 Q7 -91 -1 -89 Q-8 -89 -14 -83 Z" fill="#3A2412"/>${extra}</g>`
}

// ── места ──
const floor = (y, c = '#E2B57E', c2 = '#CFA06A') => `<rect y="${y}" width="320" height="${220 - y}" fill="${c}"/><path d="M0 ${y}h320" ${L}/><g stroke="${c2}" stroke-width="2">${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 46 + 10} ${y + 4}l-8 ${220 - y}"/>`).join('')}</g>`
// лавка Нино: полосатые обои, полки с вещами, прилавок; rain — за окном дождь
function shop(id, { rain = false, items = ['watch', 'green', 'model', 'sugar', 'umbrella', 'money'], lamps = true } = {}) {
  const sh = (y, ks) => `<rect x="150" y="${y}" width="160" height="8" fill="#C98B4A" ${L2}/><rect x="150" y="${y + 8}" width="160" height="4" fill="#A86E35"/>${ks.map((k, i) => item(k, 178 + i * 52, y + 1, 32)).join('')}`
  return `<defs>${lg(id + 'w', '#FFF1D6', '#F7DDB0')}${lg(id + 's', rain ? '#8FA3B8' : '#9FD3F0', rain ? '#C9D3DC' : '#E6F6FF')}</defs>
    <rect width="320" height="220" fill="url(#${id}w)"/>
    <g fill="#E0637A" opacity=".16">${Array.from({ length: 18 }, (_, i) => `<rect x="${i * 18 + 4}" width="7" height="170"/>`).join('')}</g>
    <g transform="translate(20 22)"><rect width="96" height="84" rx="6" fill="url(#${id}s)" ${L}/>
      ${rain ? `<g class="lt-rain" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8">${Array.from({ length: 9 }, (_, i) => `<path d="M${8 + i * 10} ${(i * 13) % 40}l-4 12"/>`).join('')}</g>` : `<circle cx="72" cy="24" r="10" fill="#F5B820" ${L2}/><path class="lt-cloud" d="M12 40q3 -10 14 -8q6 -9 16 -2q10 0 10 8z" fill="#fff" ${L2}/>`}
      <path d="M48 0v84M0 42h96" ${L}/></g>
    ${lamps ? `<g class="lt-swing" style="transform-origin:100px 0"><path d="M100 0v18" ${L2}/><path d="M88 18h24l6 14h-36z" fill="#F5B820" ${L2}/><ellipse cx="100" cy="36" rx="22" ry="6" fill="#FFE9A0" opacity=".5"/></g>` : ''}
    ${sh(98, items.slice(0, 3))}${sh(140, items.slice(3, 6))}
    ${floor(170)}`
}
const counter = (x = 0, w = 140) => `<g transform="translate(${x} 178)"><rect width="${w}" height="42" fill="#B9793F" ${L}/><rect y="-8" width="${w}" height="10" rx="2" fill="#DDA86A" ${L}/><path d="M12 14h${w - 24}M12 30h${w - 24}" stroke="#8C5A31" stroke-width="2"/></g>`
// вечерний город у моря: дома, фонари, закат
function street(id, night = false) {
  return `<defs>${lg(id + 'k', night ? '#22265A' : '#4B3F8F', night ? '#4B3F8F' : '#F7A06B')}</defs>
    <rect width="320" height="220" fill="url(#${id}k)"/>
    ${night ? `<g fill="#FFF3C2">${[[30, 20], [90, 36], [150, 14], [220, 30], [290, 18]].map(([x, y], i) => `<circle class="lt-star" style="animation-delay:${i * .3}s" cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g>` : `<circle cx="250" cy="96" r="22" fill="#FFB347" ${L2}/>`}
    <g ${L2}><rect x="6" y="60" width="54" height="110" fill="#F5B820"/><rect x="58" y="40" width="58" height="130" fill="#1B5FB0"/><rect x="114" y="72" width="44" height="98" fill="#E01A3C"/><rect x="232" y="56" width="50" height="114" fill="#2E8B57"/><rect x="280" y="82" width="40" height="88" fill="#F0506C"/></g>
    <g fill="#FFE9A6" class="lt-win">${[[16, 76], [36, 76], [16, 102], [70, 56], [92, 56], [70, 84], [92, 112], [124, 88], [140, 112], [242, 72], [262, 100], [292, 98]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="13" rx="2"/>`).join('')}</g>
    ${[180, 214].map((x) => `<g transform="translate(${x} 170)"><path d="M0 0v-72" ${L}/><circle class="lt-glowlamp" cy="-78" r="9" fill="#FFE9A0" ${L2}/><circle cy="-78" r="22" fill="#FFE9A0" opacity=".25"/></g>`).join('')}
    <rect y="170" width="320" height="50" fill="#9AA0A8"/><path d="M0 170h320" ${L}/><g stroke="#7E848C" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 40} 186h26M${i * 40 + 18} 204h26"/>`).join('')}</g>`
}
function beach(id) {
  return `<defs>${lg(id + 'k', '#3B3A78', '#F28C6B')}</defs><rect width="320" height="220" fill="url(#${id}k)"/>
    <g class="lt-sunset"><circle cx="160" cy="104" r="30" fill="#FFB347" ${L2}/></g>
    <rect y="104" width="320" height="56" fill="#4A3A6A"/><path d="M0 104h320" ${L}/>
    <g class="lt-waves" fill="none" stroke="#F7A86A" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M-40 122 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M-30 142 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/></g>
    <path d="M0 158 q80 -10 160 0 t160 0 V220 H0z" fill="#F3D9A4" ${L}/>
    <g fill="#C9A060">${[[40, 190], [96, 176], [140, 200], [230, 186], [280, 204]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>
    <path class="lt-gull" d="M60 50 q8 -8 14 0 q6 -8 14 0" fill="none" ${L2}/>`
}
function cinema(id, light = true) {
  return `<defs>${lg(id + 'c', '#1C1840', '#2C2560')}</defs><rect width="320" height="220" fill="url(#${id}c)"/>
    <rect x="30" y="14" width="260" height="110" rx="6" fill="${light ? '#9FD3F0' : '#3A3570'}" ${L}/>
    ${light ? `<g class="lt-film"><path d="M30 104 q40 -30 80 -8 t90 -14 t90 10 V124 H30z" fill="#6FAE5F"/><circle cx="230" cy="44" r="14" fill="#F5B820"/><path class="lt-bird" d="M90 50 q8 -8 14 0 q6 -8 14 0" fill="none" ${L2}/></g>` : ''}
    <path d="M160 0 L120 14 H200Z" fill="#FFF3C2" opacity=".2"/>
    <g fill="#7A2A22" ${L2}>${Array.from({ length: 7 }, (_, i) => `<path d="M${i * 48 - 6} 220 v-50 q22 -12 44 0 v50z"/>`).join('')}</g>`
}
function room(id, { window = true, rain = false } = {}) {
  return `<defs>${lg(id + 'w', '#E8F1FB', '#CFE0F2')}${lg(id + 'k', rain ? '#8FA3B8' : '#9FD3F0', rain ? '#C9D3DC' : '#E6F6FF')}</defs>
    <rect width="320" height="220" fill="url(#${id}w)"/>
    <g stroke="#BFD3EA" stroke-width="2" opacity=".8">${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 32 + 8} 0v170" stroke-dasharray="2 8"/>`).join('')}</g>
    ${window ? `<g transform="translate(200 22)"><rect width="92" height="80" rx="6" fill="url(#${id}k)" ${L}/>${rain ? `<g class="lt-rain" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8">${Array.from({ length: 8 }, (_, i) => `<path d="M${8 + i * 11} ${(i * 17) % 40}l-4 12"/>`).join('')}</g>` : `<circle cx="66" cy="24" r="10" fill="#F5B820" ${L2}/>`}<path d="M46 0v80M0 40h92" ${L}/></g>` : ''}
    ${floor(170, '#D9C2A0', '#C4AA84')}`
}
const bed = (x = 20) => `<g transform="translate(${x} 120)"><rect y="20" width="150" height="42" rx="6" fill="#1B5FB0" ${L}/><rect x="-6" y="-14" width="16" height="80" rx="4" fill="#A86E35" ${L}/><rect x="4" y="8" width="44" height="22" rx="10" fill="#FDFAEF" ${L2}/><path d="M40 22q50 -14 110 0v14H40z" fill="#E01A3C" ${L2}/></g>`
const door = (x = 220) => `<g transform="translate(${x} 40)"><rect width="76" height="132" rx="4" fill="#A86E35" ${L}/><rect x="10" y="12" width="56" height="44" rx="3" fill="#C98B4A" ${L2}/><rect x="10" y="66" width="56" height="54" rx="3" fill="#C98B4A" ${L2}/><circle cx="62" cy="70" r="4" fill="#F5B820" ${L2}/></g>`
const bags = (x = 150) => `<g transform="translate(${x} 170)"><rect x="0" y="-38" width="44" height="38" rx="6" fill="#E01A3C" ${L}/><path d="M12 -38v-8h20v8" fill="none" ${L2}/><rect x="40" y="-26" width="30" height="26" rx="5" fill="#2E8B57" ${L}/></g>`
const busStop = (id) => `<defs>${lg(id + 'k', '#8FA3B8', '#C9D3DC')}</defs><rect width="320" height="220" fill="url(#${id}k)"/>
  <g ${L2}><rect x="10" y="70" width="60" height="100" fill="#B9BEC6"/><rect x="250" y="56" width="60" height="114" fill="#9AA0A8"/></g>
  <g transform="translate(110 64)"><rect width="140" height="10" rx="3" fill="#1B5FB0" ${L2}/><path d="M6 10v96M134 10v96" ${L}/><rect x="10" y="10" width="120" height="70" fill="#DDEFFF" opacity=".5" ${L2}/></g>
  <g class="lt-rain" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 21 + 6} ${(i * 29) % 60}l-5 14"/>`).join('')}</g>
  <rect y="170" width="320" height="50" fill="#7E848C"/><path d="M0 170h320" ${L}/><g fill="#9FB6CC" opacity=".7"><ellipse cx="70" cy="196" rx="26" ry="4"/><ellipse cx="240" cy="204" rx="30" ry="4"/></g>`
const bus = `<g class="lt-bus"><rect x="10" y="60" width="300" height="110" rx="14" fill="#F5B820" ${L}/>${Array.from({ length: 5 }, (_, i) => `<rect x="${24 + i * 56}" y="76" width="44" height="40" rx="5" fill="#DDEFFF" ${L2}/>`).join('')}<circle cx="70" cy="172" r="16" fill="#3A3A3A" ${L}/><circle cx="250" cy="172" r="16" fill="#3A3A3A" ${L}/></g>`
const hearts = (x, y) => `<g class="lt-hrts">${[0, 1, 2].map((i) => `<path class="lt-h${i}" d="M${x + i * 14} ${y + 7}C${x + i * 14 - 9} ${y} ${x + i * 14 - 11} ${y - 4} ${x + i * 14 - 8} ${y - 8}C${x + i * 14 - 5} ${y - 11} ${x + i * 14 - 1} ${y - 9} ${x + i * 14} ${y - 6}C${x + i * 14 + 1} ${y - 9} ${x + i * 14 + 5} ${y - 11} ${x + i * 14 + 8} ${y - 8}C${x + i * 14 + 11} ${y - 4} ${x + i * 14 + 9} ${y} ${x + i * 14} ${y + 7}Z" fill="#F0506C" ${L2}/>`).join('')}</g>`
const puff = (x, y) => `<g class="lt-puffs" fill="#fff" ${L2}><circle cx="${x}" cy="${y}" r="7"/><circle cx="${x + 12}" cy="${y - 6}" r="5"/><circle cx="${x + 20}" cy="${y + 2}" r="4"/></g>`

// ───────────────────────── кадры ─────────────────────────
const SHOP: StoryFrame[] = [
  { scene: 'Лавка Нино: Бомбора заходит и смотрит на часы на полке, Нино за прилавком',
    pup: { mood: 'happy', pose: 'point', left: 72, bottom: 4, h: 70 },
    art: S(shop('lt-a1') + nino(70, 208, 0.85, { arms: 'hold' })), fg: S(counter(0, 140)) },
  { scene: 'Бомбора держит часы, Нино показывает зелёный клубок',
    pup: { mood: 'cheer', pose: 'jump', left: 70, bottom: 4, h: 70 },
    art: S(shop('lt-a2', { items: ['red', 'blue', 'model', 'sugar', 'umbrella', 'money'] }) + nino(70, 208, 0.85, { arms: 'up', extra: item('green', 22, -92, 28, 'lt-bob') })),
    fg: S(counter(0, 140) + item('watch', 250, 160, 36, 'lt-bob')) },
  { scene: 'Кот у ящика с песком морщится и отворачивается',
    art: S(room('lt-a3', { window: true }) + `<g transform="translate(90 150)"><path d="M0 0h110l-8 24h-94z" fill="#7FB8F0" ${L}/><path d="M6 2q50 -14 98 0z" fill="#F3D9A4" ${L2}/></g>` + cat(214, 174, 72, 'happy', 'lt-cat lt-shiver') + puff(236, 96) + nino(60, 208, 0.85)) },
  { scene: 'Кот обнимает рыбу, над ним сердечки; Нино смеётся',
    pup: { mood: 'cheer', pose: 'rest', left: 82, bottom: 6, h: 64 },
    art: S(shop('lt-a4', { items: ['cheese', 'khach', 'music', 'film', 'key', 'help'] }) + nino(70, 208, 0.85, { arms: 'point' })),
    fg: S(counter(0, 140) + cat(170, 200, 70, 'cheer', 'lt-cat lt-purr') + item('fish', 172, 214, 44, 'lt-wiggle') + hearts(150, 150)) },
]
const EVENING: StoryFrame[] = [
  { scene: 'Вечер, улица с фонарями: Бомбора и Нино гуляют по городу',
    pup: { mood: 'happy', pose: 'rest', walk: true, left: 36, bottom: 4, h: 64 },
    art: S(street('lt-b1') + nino(236, 208, 0.85)) },
  { scene: 'Закат над морем: Нино стряхивает песок с туфли, Бомбора любуется',
    pup: { mood: 'cheer', pose: 'wave', left: 70, bottom: 3, h: 62 },
    art: S(beach('lt-b2') + nino(80, 208, 0.85, { arms: 'down', extra: puff(-40, -18) })) },
  { scene: 'В кино: на экране летит птица, Бомбора смотрит с попкорном',
    pup: { mood: 'happy', pose: 'rest', left: 38, bottom: -14, h: 60 },
    art: S(cinema('lt-b3')), fg: S(nino(220, 240, 0.85) + `<g transform="translate(150 200)"><path d="M0 0l4 -24h22l4 24z" fill="#FDFAEF" ${L2}/><path d="M4 -24l4 22M12 -24v24M20 -24l-2 24" stroke="#E01A3C" stroke-width="3"/><g fill="#FFF3C2" ${L2} stroke-width="1.2"><circle cx="8" cy="-28" r="5"/><circle cx="17" cy="-30" r="5"/><circle cx="24" cy="-26" r="4"/></g></g>`) },
  { scene: 'Ночь после кино: Бомбора доволен, Нино пожимает плечами',
    pup: { mood: 'cheer', pose: 'jump', left: 30, bottom: 4, h: 64 },
    art: S(street('lt-b4', true) + nino(230, 208, 0.85, { arms: 'up' })) },
]
const NEED: StoryFrame[] = [
  { scene: 'Дождь за окном лавки; Бомбора у прилавка, Нино спрашивает',
    pup: { mood: 'think', pose: 'point', left: 72, bottom: 4, h: 70 },
    art: S(shop('lt-c1', { rain: true }) + nino(70, 208, 0.85)), fg: S(counter(0, 140) + item('sugar', 250, 160, 36, 'lt-bob')) },
  { scene: 'Бомбора грустит у окна под дождём, рядом — зонт',
    pup: { mood: 'think', pose: 'rest', left: 30, bottom: 4, h: 70 },
    art: S(room('lt-c2', { rain: true })), fg: S(item('umbrella', 250, 200, 56, 'lt-bob')) },
  { scene: 'Кот вскочил на прилавок и тянется к рыбе',
    art: S(shop('lt-c3', { rain: true, items: ['fish', 'cheese', 'khach', 'money', 'model', 'help'] }) + nino(70, 208, 0.85, { arms: 'point' })),
    fg: S(counter(150, 170) + cat(236, 182, 64, 'cheer', 'lt-cat lt-reach')) },
  { scene: 'Нино с коробками просит о помощи; Бомбора берёт коробку',
    pup: { mood: 'cheer', pose: 'jump', left: 70, bottom: 4, h: 66 },
    art: S(shop('lt-c4', { rain: true, items: ['red', 'green', 'blue', 'money', 'hourglass', 'help'] }) + nino(70, 208, 0.85, { arms: 'box', extra: `<rect x="-20" y="-58" width="40" height="30" rx="3" fill="#C98B4A" ${L2}/>` })),
    fg: S(item('money', 290, 214, 40, 'lt-bob')) },
]
const SICK: StoryFrame[] = [
  { scene: 'Бомбора лежит в кровати с грелкой на голове',
    pup: { mood: 'sleep', pose: 'sleep', left: 34, bottom: 20, h: 58 },
    art: S(room('lt-d1') + bed(20)) },
  { scene: 'Нино звонит по телефону, держит руку на лбу Бомборы',
    pup: { mood: 'think', pose: 'rest', left: 30, bottom: 6, h: 66 },
    art: S(room('lt-d2') + nino(200, 208, 0.85, { arms: 'phone', extra: `<rect x="2" y="-90" width="10" height="16" rx="2" fill="#3A3A3A" ${L2}/>` })), fg: S(item('doctor', 270, 214, 56)) },
  { scene: 'Нино в аптеке: на прилавке таблетки',
    art: S(room('lt-d3', { window: false }) + `<g transform="translate(20 100)"><rect width="280" height="66" fill="#DFF1FF" ${L}/>${[0, 1, 2, 3, 4].map((i) => item(['pill_lt', 'help', 'doctor', 'sugar', 'umbrella'][i], 30 + i * 55, 58, 32)).join('')}</g>` + nino(160, 208, 0.85, { arms: 'hold' }) + counter(0, 320)) },
  { scene: 'Нино протягивает книгу, Бомбора отворачивается и зевает',
    pup: { mood: 'think', pose: 'rest', left: 36, bottom: 6, h: 66 },
    art: S(room('lt-d4') + nino(220, 208, 0.85, { arms: 'point', extra: `<g transform="translate(36 -68)"><rect x="-10" y="-8" width="20" height="16" rx="2" fill="#1B5FB0" ${L2}/></g>` })) },
  { scene: 'Вечер: Бомбора смотрит фильм под пледом, кот спит рядом',
    pup: { mood: 'happy', pose: 'rest', left: 50, bottom: 6, h: 62 },
    art: S(cinema('lt-d5')), fg: S(cat(250, 216, 56, 'sleep', 'lt-cat lt-breathe')) },
]
const FORGOT: StoryFrame[] = [
  { scene: 'Утро у двери: чемоданы, Нино напоминает про паспорт',
    pup: { mood: 'happy', pose: 'rest', left: 34, bottom: 4, h: 66 },
    art: S(room('lt-e1', { window: false }) + door(230) + bags(110) + nino(196, 208, 0.85, { arms: 'point', extra: `<g transform="translate(38 -68)">${PICS.passport.replace(/^\s*<svg\b/, '<svg x="-12" y="-12" width="24" height="24"')}</g>` })) },
  { scene: 'Бомбора хлопает по карманам: ключа нет; кот держит ключ в зубах',
    pup: { mood: 'think', pose: 'point', left: 30, bottom: 4, h: 66 },
    art: S(room('lt-e2', { window: false }) + door(230) + nino(196, 208, 0.85)), fg: S(cat(120, 214, 60, 'cheer', 'lt-cat lt-proud') + item('key', 134, 180, 26, 'lt-wiggle')) },
  { scene: 'Остановка под дождём: у Бомборы нет зонта',
    pup: { mood: 'think', pose: 'rest', left: 40, bottom: 4, h: 64 },
    art: S(busStop('lt-e3') + nino(220, 208, 0.85, { extra: item('umbrella', 0, -96, 46) })) },
  { scene: 'Бомбора ищет деньги: пустой кошелёк',
    pup: { mood: 'think', pose: 'point', left: 60, bottom: 4, h: 66 },
    art: S(busStop('lt-e4') + bus.replace('class="lt-bus"', 'class="lt-bus" transform="translate(0 -6) scale(1 .7)" opacity=".9"') + nino(250, 214, 0.85)) },
  { scene: 'Потом, дома: Нино показывает фото с моря, Бомбора улыбается',
    pup: { mood: 'cheer', pose: 'rest', left: 30, bottom: 6, h: 66 },
    art: S(room('lt-e5') + nino(220, 208, 0.85, { arms: 'up', extra: item('day_photo', 22, -92, 44, 'lt-bob') })) },
]
const TALK: StoryFrame[] = [
  { scene: 'Кафе вечером у окна с закатом: Нино спрашивает Бомбору',
    pup: { mood: 'happy', pose: 'rest', left: 30, bottom: 4, h: 66 },
    art: S(beach('lt-f1') + `<rect x="0" y="0" width="320" height="220" fill="#FFF1D6" opacity=".2"/>` + nino(240, 210, 0.85)), fg: S(`<rect x="100" y="178" width="120" height="12" rx="3" fill="#C98B4A" ${L2}/>` + item('khach', 140, 180, 34) + item('fish', 190, 180, 30)) },
  { scene: 'Карта Грузии на стене, Бомбора радостно показывает на неё',
    pup: { mood: 'cheer', pose: 'wave', left: 30, bottom: 4, h: 66 },
    art: S(room('lt-f2', { window: false }) + `<g transform="translate(176 104) scale(.8)"><rect width="150" height="100" rx="6" fill="#FFF8E6" ${L}/><path d="M18 50q20 -24 46 -16q22 -16 44 2q20 0 24 18q-14 22 -40 18q-24 12 -48 0q-20 6 -26 -22z" fill="#9CCB86" ${L2}/><circle cx="40" cy="64" r="4" fill="#E01A3C"/><path d="M14 80q8 -6 16 0" fill="none" stroke="#1B5FB0" stroke-width="3"/></g>` + nino(110, 208, 0.85)) },
  { scene: 'Песочные часы на столе: Бомбора думает',
    pup: { mood: 'think', pose: 'rest', left: 34, bottom: 4, h: 66 },
    art: S(room('lt-f3') + nino(230, 208, 0.85)), fg: S(item('hourglass', 150, 210, 56, 'lt-tick')) },
  { scene: 'Нино завязывает нитку на пальце, Бомбора кивает и обещает',
    pup: { mood: 'cheer', pose: 'jump', left: 36, bottom: 4, h: 66 },
    art: S(room('lt-f4') + nino(220, 208, 0.85, { arms: 'up', extra: item('reminder', 22, -92, 34, 'lt-bob') })) },
]

export const FRAMES = { shop: SHOP, evening: EVENING, need: NEED, sick: SICK, forgot: FORGOT, talk: TALK }

export const STORY_CSS = `
.ss.on .lt-blink { animation: lt-sblink 3.4s steps(1) infinite; }
@keyframes lt-sblink { 92% { transform: scaleY(.1) } 0%, 90%, 100% { transform: none } }
.ss.on .lt-bob { animation: lt-sbob 1.8s ease-in-out infinite alternate; }
@keyframes lt-sbob { to { transform: translateY(-5px) } }
.ss.on .lt-swing { animation: lt-sswing 3s ease-in-out infinite alternate; }
@keyframes lt-sswing { from { transform: rotate(-4deg) } to { transform: rotate(4deg) } }
.ss.on .lt-rain path { animation: lt-srain .7s linear infinite; }
@keyframes lt-srain { from { transform: translateY(-12px); opacity: 0 } 30% { opacity: .9 } to { transform: translateY(26px); opacity: 0 } }
.ss.on .lt-cloud { animation: lt-scloud 6s ease-in-out infinite alternate; }
@keyframes lt-scloud { to { transform: translateX(16px) } }
.ss.on .lt-hrts path { animation: lt-shrt 1.6s ease-out infinite; transform-box: fill-box; transform-origin: center; }
.ss.on .lt-hrts .lt-h1 { animation-delay: .5s } .ss.on .lt-hrts .lt-h2 { animation-delay: 1s }
@keyframes lt-shrt { from { transform: translateY(10px) scale(.4); opacity: 0 } 30% { opacity: 1 } to { transform: translateY(-22px) scale(1.1); opacity: 0 } }
.ss.on .lt-puffs circle { animation: lt-spuff 1.4s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes lt-spuff { from { transform: scale(.3); opacity: 0 } 30% { opacity: 1 } to { transform: scale(1.4) translate(6px, -6px); opacity: 0 } }
.ss.on .lt-purr { animation: lt-spurr .6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes lt-spurr { to { transform: scale(1.04, .96) } }
.ss.on .lt-shiver { animation: lt-sshiver .25s linear 6; transform-box: fill-box; transform-origin: bottom; }
@keyframes lt-sshiver { 50% { transform: translateX(2px) rotate(2deg) } }
.ss.on .lt-wiggle { animation: lt-swig .9s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes lt-swig { from { transform: rotate(-8deg) } to { transform: rotate(8deg) } }
.ss.on .lt-reach { animation: lt-sreach 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes lt-sreach { to { transform: translateX(-10px) rotate(-6deg) } }
.ss.on .lt-proud { animation: lt-sproud 1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes lt-sproud { to { transform: translateY(-4px) } }
.ss.on .lt-breathe { animation: lt-spurr 2.2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
.ss.on .lt-star { animation: lt-stw 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes lt-stw { from { opacity: .3; transform: scale(.6) } to { opacity: 1; transform: scale(1.3) } }
.ss.on .lt-glowlamp { animation: lt-sglow 2.6s ease-in-out infinite; }
@keyframes lt-sglow { 0%, 100% { opacity: 1 } 45% { opacity: .7 } }
.ss.on .lt-sunset { animation: lt-sset 9s ease-in forwards; }
@keyframes lt-sset { to { transform: translateY(18px) } }
.ss.on .lt-waves path { animation: lt-swave 3s linear infinite; } .ss.on .lt-waves path + path { animation-duration: 4.4s }
@keyframes lt-swave { to { transform: translateX(40px) } }
.ss.on .lt-gull { animation: lt-sgull 7s ease-in-out infinite; }
@keyframes lt-sgull { 0% { transform: translate(0, 0) } 50% { transform: translate(120px, -10px) } 100% { transform: translate(220px, 8px) } }
.ss.on .lt-film { animation: lt-sfilm 6s ease-in-out infinite alternate; }
@keyframes lt-sfilm { to { transform: translateX(-12px) } }
.ss.on .lt-bird { animation: lt-sgull 5s ease-in-out infinite; }
.ss.on .lt-bus { animation: lt-sbus 2.4s ease-in-out infinite alternate; }
@keyframes lt-sbus { to { transform: translate(0, -5px) scale(1, .7) } }
.ss.on .lt-tick { animation: lt-stick 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes lt-stick { 0%, 40% { transform: rotate(0) } 50%, 90% { transform: rotate(180deg) } 100% { transform: rotate(180deg) } }
`
