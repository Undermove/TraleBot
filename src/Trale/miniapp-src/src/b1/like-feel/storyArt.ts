// @ts-nocheck — кадры историй модуля «Как ты?»: SVG-строки 320×220 (фон под куклой Бомборы и передний план).
// Живые сцены: метель за окном и ветер в форточку, Бомбора дрожит, жара дрожит над двором, пар над чаем, собака
// заглядывает в окно, тень с ушами растёт на стене и оказывается котом, лампа разгорается, Zz над кроватью.
// Классы движений — с префиксом lf-, играют только на открытом кадре (.ss.on). Надписей на кадрах нет. Бомбора — он.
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
const snowfall = (w, h, cls = 'lf-snow') => `<g class="${cls}">${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 37) % w + 4}" cy="${(i * 23) % h - h}" r="${2 + (i % 3)}" fill="#fff"/>`).join('')}${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 41 + 13) % w}" cy="${(i * 29) % h}" r="${2 + (i % 2)}" fill="#fff"/>`).join('')}</g>`
const windowBox = (x, y, w, h, sky, inner = '', id = 'lfw', open = false) => `<g transform="translate(${x} ${y})"><defs><clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath></defs>
  <rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="4" fill="#C98B4A" ${L}/><rect width="${w}" height="${h}" fill="${sky}" ${L2}/><g clip-path="url(#${id})">${inner}</g>
  ${open ? `<g class="lf-flap"><path d="M0 0 L-18 10 L-18 ${h + 6} L0 ${h}Z" fill="#DFF1FF" opacity=".8" ${L2}/></g><g class="lf-flap2"><path d="M${w} 0 L${w + 18} 10 L${w + 18} ${h + 6} L${w} ${h}Z" fill="#DFF1FF" opacity=".8" ${L2}/></g>`
    : `<path d="M${w / 2} 0 v${h} M0 ${h / 2} h${w}" stroke="#8C5A31" stroke-width="4"/>`}
  <rect x="-10" y="${h + 4}" width="${w + 20}" height="8" rx="2" fill="#E6D3B0" ${L2}/></g>`
const wind = (x, y) => `<g class="lf-wind" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M${x} ${y} q20 -10 40 0 t40 0"/><path d="M${x + 10} ${y + 22} q20 -10 40 0 t30 0"/><path d="M${x} ${y + 44} q16 -8 32 0"/></g>`
const table = (x, y, w = 110, top = '#C98B4A') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-8" width="${w}" height="10" rx="3" fill="${top}" ${L}/><path d="M${-w / 2 + 8} 2 v30 M${w / 2 - 8} 2 v30" ${L}/></g>`
const steam = (x, y, cls = 'lf-steam') => `<g class="${cls}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M${x} ${y} q-5 -7 0 -14 q5 -7 0 -14"/><path d="M${x + 10} ${y - 2} q-5 -7 0 -14 q5 -7 0 -14"/></g>`
const mug = (x, y, col = '#E01A3C') => `<g transform="translate(${x} ${y})"><rect x="-10" y="-20" width="20" height="20" rx="3" fill="${col}" ${L2}/><path d="M10 -15 q8 0 8 6 q0 6 -8 6" fill="none" ${L2}/>${steam(-4, -24)}</g>`
const glass = (x, y, full = true) => `<g transform="translate(${x} ${y})"><path d="M-10 -28 h20 l-3 28 h-14z" fill="#F3FAFF" ${L2}/>${full ? '<path d="M-8.5 -18 h17 l-2 16 h-13z" fill="#5AA7F0" opacity=".85"/>' : ''}<path d="M-6 -24 l2 20" stroke="#fff" stroke-width="2"/></g>`
const sun = (x, y, r = 22) => `<g transform="translate(${x} ${y})"><g class="lf-rays">${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${-r - 6} v-10" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 36})"/>`).join('')}</g><circle r="${r}" fill="#FFD23F" ${L}/></g>`
const heat = (x, y) => `<g class="lf-heat" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round" opacity=".8">${[0, 26, 52].map((d) => `<path d="M${x + d} ${y} q6 -8 0 -16 t0 -16"/>`).join('')}</g>`
const jacket = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -50 q22 10 44 0 l18 16 -8 22 -10 -6 v38 h-44 v-38 l-10 6 -8 -22z" fill="#3A8BE0" ${L}/><path d="M0 -44 v64" ${L2}/><path d="M-22 -30 h44 M-24 -10 h48" stroke="#9ED3FF" stroke-width="3"/></g>`
const sandwich = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 0 q-2 -10 10 -10 h28 q12 0 10 10z" fill="#E0A85A" ${L2}/><path d="M-22 -10 l22 -8 22 8z" fill="#FFD23F" ${L2}/><path d="M-22 -14 q6 -6 11 0 q6 -6 11 0 q6 -6 11 0 q6 -6 11 0" fill="#7CC36A" ${L2}/><path d="M-20 -16 q-2 -10 10 -10 h22 q12 0 10 10z" fill="#E0A85A" ${L2}/></g>`
const icecream = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 -24 L0 8 L12 -24z" fill="#E0A85A" ${L2}/><circle cx="-6" cy="-30" r="10" fill="#F7A6BC" ${L2}/><circle cx="7" cy="-30" r="10" fill="#FFF3C9" ${L2}/><circle cx="0" cy="-42" r="9" fill="#9C6B4A" ${L2}/></g>`
const fridge = (x, y, open = false) => `<g transform="translate(${x} ${y})"><rect x="-30" y="-130" width="60" height="130" rx="6" fill="#F4F7FB" ${L}/><path d="M-30 -84 h60" ${L2}/><path d="M20 -116 v18 M20 -70 v24" ${L}/>${open ? `<rect x="-26" y="-80" width="52" height="76" fill="#EAF4FF" ${L2}/><path d="M-26 -50 h52" ${L2}/><g class="lf-flick"><path d="M-26 -80 l52 0" stroke="#FFF3B0" stroke-width="6"/></g>` : ''}</g>`
const bed = (x, y, sleeper = '') => `<g transform="translate(${x} ${y})"><rect x="-90" y="-70" width="16" height="70" rx="4" fill="#9A6434" ${L}/><rect x="-80" y="-34" width="170" height="26" rx="6" fill="#F3ECDA" ${L}/>${sleeper}
  <path d="M-30 -40 q50 -12 118 2 v30 h-118z" fill="#8E6FC4" ${L}/><path d="M-20 -24 h100" stroke="#B9A2E6" stroke-width="4"/><path d="M-80 -8 v8 M84 -8 v8" ${L}/></g>`
const lampOn = (x, y, on = true, id = 'lfl') => `<g transform="translate(${x} ${y})"><defs>${rg(id, '#FFE9A0', 0.9)}</defs>${on ? `<circle class="lf-glow" cy="-70" r="80" fill="url(#${id})"/>` : ''}<path d="M0 0 v-52" ${L}/><ellipse cy="0" rx="16" ry="5" fill="#C98B4A" ${L2}/><path d="M-22 -48 l10 -30 h24 l10 30z" fill="${on ? '#FFF3B0' : '#E8DEC8'}" ${L2}/></g>`
const tv = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-44" y="-62" width="88" height="56" rx="6" fill="#3B2F5E" ${L}/><rect class="lf-tvl" x="-36" y="-55" width="72" height="42" rx="3" fill="#8FD3FF"/><path d="M-20 -6 l-6 8 M20 -6 l6 8" ${L}/></g>`
const sofa = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-70" y="-56" width="140" height="40" rx="12" fill="#7CC36A" ${L}/><rect x="-80" y="-30" width="160" height="30" rx="10" fill="#5BA94E" ${L}/><path d="M-70 0 v8 M70 0 v8" ${L}/></g>`
const door = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-30" y="-124" width="60" height="124" fill="#FFF1C8" ${L}/><g class="lf-door"><path d="M-30 -124 L-48 -116 L-48 8 L-30 0Z" fill="#9A6434" ${L}/></g></g>`
const zz = (x, y) => `<g class="lf-zzz" fill="none" stroke="#1B5FB0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x} ${y})"><path d="M0 0h10l-10 10h10"/><path d="M16 -14h7l-7 7h7" stroke-width="2.4"/></g>`
const flakes = (x, y) => `<g class="lf-shiver-l" fill="none" stroke="#7FB2E6" stroke-width="2.5" stroke-linecap="round"><path d="M${x} ${y} l-10 -4 M${x} ${y + 12} l-12 0 M${x + 120} ${y} l10 -4 M${x + 120} ${y + 12} l12 0"/></g>`
const drops = (x, y) => `<g class="lf-drip">${[[0, 0], [70, 10], [10, 30]].map(([a, b]) => `<path d="M${x + a} ${y + b} q5 6 3 9 q-3 3 -6 0 q-2 -3 3 -9z" fill="#8EC5FF" ${L2} stroke-width="1.2"/>`).join('')}</g>`
const shadowCat = `<g class="lf-shadow"><path d="M200 40 l12 -24 12 22 q24 -4 34 0 l12 -22 12 24 q22 30 10 80 q-30 30 -92 0 q-14 -50 0 -80z" fill="#2B2F4A" opacity=".55"/></g>`

/* ── люди и звери ── */
function nino(x, y, s = 1, { arms = 'down', coat = '#E01A3C', extra = '' } = {}) {
  const A = { down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'], up: ['M-12 -60 Q-22 -76 -22 -94', 'M12 -60 Q22 -76 22 -94'], give: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q30 -58 38 -62'], hold: ['M-12 -60 Q-24 -50 -30 -56', 'M12 -60 Q20 -46 19 -34'] }[arms]
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${limb('M-7 -28 V-3', '#F6CBA8', 5.5)}${limb('M7 -28 V-3', '#F6CBA8', 5.5)}<ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54Z" fill="#3A2412" ${L2}/>
    ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-15 -62 Q0 -68 15 -62 L20 -24 Q0 -18 -20 -24Z" fill="${coat}" ${L2}/>
    <circle cx="0" cy="-78" r="13" fill="#F6CBA8" ${L2}/><path d="M-13 -82 Q-12 -96 0 -96 Q12 -96 13 -82 Q4 -88 -13 -82Z" fill="#3A2412"/>
    <circle cx="-5" cy="-79" r="1.8" fill="${INK}"/><circle cx="5" cy="-79" r="1.8" fill="${INK}"/><path d="M-4 -72 q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/>${extra}</g>`
}
const cat = (x, y, s = 0.5, mood = 'happy', cls = '') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})"><g transform="translate(-80 -200)">${catBody(mood).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></g>`
const dog = (x, y) => `<g class="lf-peek" transform="translate(${x} ${y})"><path d="M-30 -30 q-10 16 4 34 l10 -12z M30 -30 q10 16 -4 34 l-10 -12z" fill="#7A5A3A" ${L2}/><ellipse cx="0" cy="-10" rx="28" ry="28" fill="#D8B88E" ${L2}/>
  <ellipse cx="0" cy="4" rx="14" ry="11" fill="#F6EBDB"/><ellipse cx="0" cy="-4" rx="6" ry="4.5" fill="${INK}"/><circle cx="-11" cy="-18" r="3.5" fill="${INK}"/><circle cx="11" cy="-18" r="3.5" fill="${INK}"/><path class="lf-tongue" d="M-4 8 q4 14 8 0z" fill="#F2A7B0" ${L2} stroke-width="1.4"/></g>`

/* ═════════ История 1 «Зимний вечер» (урок 2, ступень 1) ═════════ */
const WINTER: StoryFrame[] = [
  { scene: 'Вечер, за окном метель; Бомбора стоит у окна и ёжится',
    pup: { mood: 'think', pose: 'rest', left: 58, bottom: 12, h: 72 },
    art: S(`${wall('lf-w1', '#DCE6F2', '#C3D2E6')}${windowBox(30, 26, 110, 92, '#4A5A8A', snowfall(110, 92), 'lf-w1c')}${floor(176, '#C9B08A', '#B39A74')}`),
    fg: S(flakes(150, 120)) },
  { scene: 'Окно распахнулось, в комнату дует ветер со снегом; Нино спрашивает, холодно ли Бомборе',
    pup: { mood: 'think', pose: 'rest', left: 46, bottom: 10, h: 72 },
    art: S(`${wall('lf-w2', '#DCE6F2', '#C3D2E6')}${windowBox(40, 26, 100, 84, '#4A5A8A', snowfall(100, 84), 'lf-w2c', true)}${wind(110, 70)}${floor(176, '#C9B08A', '#B39A74')}
      ${nino(262, 214, 0.92, { coat: '#1B5FB0' })}`),
    fg: S(`<g class="lf-snowin">${Array.from({ length: 8 }, (_, i) => `<circle cx="${130 + i * 16}" cy="${80 + (i % 3) * 18}" r="3" fill="#fff" ${L2} stroke-width="1"/>`).join('')}</g>${flakes(116, 118)}`) },
  { scene: 'Бомбора закрывает окно: снег остаётся за стеклом, Нино кивает',
    pup: { mood: 'happy', pose: 'point', left: 14, bottom: 10, h: 70 },
    art: S(`${wall('lf-w3', '#DCE6F2', '#C3D2E6')}${windowBox(40, 26, 100, 84, '#4A5A8A', snowfall(100, 84), 'lf-w3c')}${floor(176, '#C9B08A', '#B39A74')}
      ${nino(262, 214, 0.92, { coat: '#1B5FB0' })}`) },
  { scene: 'Нино протягивает тёплую куртку, Бомбора радостно машет',
    pup: { mood: 'cheer', pose: 'wave', left: 22, bottom: 10, h: 72 },
    art: S(`${wall('lf-w4', '#FBE7C2', '#F3D49E')}${windowBox(196, 26, 96, 76, '#4A5A8A', snowfall(96, 76), 'lf-w4c')}${floor(176)}
      ${nino(250, 214, 0.92, { arms: 'give', coat: '#1B5FB0' })}<g class="lf-bob">${jacket(196, 158, 0.7)}</g>`) },
  { scene: 'Бомбора у стола, перед ним горячий чай с паром; кот дремлет',
    pup: { mood: 'cheer', pose: 'rest', left: 26, bottom: 12, h: 72 },
    art: S(`${wall('lf-w5', '#FBE7C2', '#F3D49E')}${lampOn(280, 176, true, 'lf-w5l')}${floor(176)}`),
    fg: S(`${table(190, 196, 120)}${mug(190, 188)}${cat(250, 214, 0.42, 'sleep')}`) },
]

/* ═════════ История 2 «Жаркий день» (урок 5, ступень 2) ═════════ */
const HOT: StoryFrame[] = [
  { scene: 'Жаркий двор: солнце печёт, воздух дрожит, Бомбора обмахивается',
    pup: { mood: 'think', pose: 'point', left: 30, bottom: 8, h: 74 },
    art: S(`<defs>${lg('lf-h1', '#FFD27A', '#FFF3C9')}</defs><rect width="320" height="220" fill="url(#lf-h1)"/>${sun(250, 44)}
      <rect y="170" width="320" height="50" fill="#E9C98E"/><path d="M0 170h320" ${L}/>${heat(150, 140)}${nino(256, 214, 0.9, { coat: '#F5B820' })}`),
    fg: S(drops(110, 70)) },
  { scene: 'В комнате душно; Нино показывает на окно, Бомбора открывает его, створки колышутся',
    pup: { mood: 'think', pose: 'point', left: 14, bottom: 10, h: 72 },
    art: S(`${wall('lf-h2', '#FFE2C2', '#FFC9A0')}${windowBox(40, 26, 100, 84, '#9ED3FF', `${sun(80, 30, 14)}`, 'lf-h2c', true)}${floor(176)}
      ${nino(262, 214, 0.92, { arms: 'hold', coat: '#F5B820' })}${heat(170, 120)}`) },
  { scene: 'Нино протягивает Бомборе стакан холодной воды',
    pup: { mood: 'happy', pose: 'point', left: 22, bottom: 10, h: 72 },
    art: S(`${wall('lf-h3', '#FFF1DE', '#FFE2C2')}${windowBox(206, 26, 90, 72, '#9ED3FF', '', 'lf-h3c', true)}${floor(176)}${nino(240, 214, 0.92, { arms: 'give', coat: '#F5B820' })}`),
    fg: S(`<g class="lf-bob">${glass(196, 152)}</g>`) },
  { scene: 'Бомбора прыгает от радости: у него мороженое',
    pup: { mood: 'cheer', pose: 'jump', left: 36, bottom: 10, h: 72 },
    art: S(`<defs>${lg('lf-h4', '#CFE8FF', '#F2F8FF')}</defs><rect width="320" height="220" fill="url(#lf-h4)"/>${sun(270, 40, 16)}<rect y="170" width="320" height="50" fill="#9ED98A"/><path d="M0 170h320" ${L}/>`),
    fg: S(`<g class="lf-bob">${icecream(238, 150, 1.4)}</g>${cat(60, 214, 0.42)}`) },
]

/* ═════════ История 3 «Голодный вечер» (урок 7, ступень 3) ═════════ */
const HUNGRY: StoryFrame[] = [
  { scene: 'Кухня: Бомбора заглядывает в холодильник, живот урчит',
    pup: { mood: 'hungry', pose: 'point', left: 52, bottom: 10, h: 72 },
    art: S(`${wall('lf-g1', '#FBE7C2', '#F3D49E')}${floor(176)}${fridge(80, 186, true)}${nino(268, 214, 0.9)}`),
    fg: S(`<g class="lf-rumble" fill="none" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"><path d="M150 150 q-8 -6 0 -12"/><path d="M226 150 q8 -6 0 -12"/></g>`) },
  { scene: 'Нино ставит на стол бутерброд',
    pup: { mood: 'chewing', pose: 'rest', left: 24, bottom: 10, h: 72 },
    art: S(`${wall('lf-g2', '#FBE7C2', '#F3D49E')}${floor(176)}${nino(264, 214, 0.92, { arms: 'give' })}`),
    fg: S(`${table(196, 198, 110)}<g class="lf-bob">${sandwich(196, 186, 1.1)}</g>`) },
  { scene: 'В окно заглядывает соседская собака, кот показывает на неё',
    pup: { mood: 'think', pose: 'point', left: 14, bottom: 10, h: 70 },
    art: S(`${wall('lf-g3', '#FBE7C2', '#F3D49E')}${windowBox(150, 30, 120, 90, '#9ED3FF', dog(60, 92), 'lf-g3c')}${floor(176)}`),
    fg: S(cat(210, 214, 0.5, 'happy', 'lf-hop')) },
  { scene: 'Бомбора держит пустой стакан: хочется пить; Нино рядом',
    pup: { mood: 'think', pose: 'point', left: 34, bottom: 10, h: 72 },
    art: S(`${wall('lf-g4', '#FBE7C2', '#F3D49E')}${floor(176)}${fridge(44, 186)}${nino(264, 214, 0.9)}`),
    fg: S(`<g class="lf-tilt">${glass(176, 120, false)}</g>`) },
  { scene: 'Нино наливает воду, Бомбора пьёт и улыбается',
    pup: { mood: 'cheer', pose: 'rest', left: 22, bottom: 10, h: 72 },
    art: S(`${wall('lf-g5', '#FBE7C2', '#F3D49E')}${floor(176)}${nino(250, 214, 0.92, { arms: 'give' })}`),
    fg: S(`<g class="lf-pour"><path d="M214 128 q-6 10 -10 22" fill="none" stroke="#5AA7F0" stroke-width="5" stroke-linecap="round"/></g>${glass(200, 176)}`) },
]

/* ═════════ История 4 «Тень на стене» (урок 9 — ступень 4, урок 15 — ступень 5) ═════════ */
const SHADOW: StoryFrame[] = [
  { scene: 'Ночь в спальне: Бомбора зевает у кровати',
    pup: { mood: 'sleep', pose: 'stretch', left: 56, bottom: 10, h: 72 },
    art: S(`${wall('lf-s1', '#3B3F7A', '#2A2E5A')}${windowBox(36, 26, 84, 70, '#1D2550', `<circle cx="56" cy="22" r="10" fill="#FFE9A6"/>`, 'lf-s1c')}${floor(176, '#8E6E52', '#7A5C44')}`),
    fg: S(`${bed(150, 214)}${zz(220, 70)}`) },
  { scene: 'На стене растёт тень с ушами — Бомборе страшно',
    pup: { mood: 'think', pose: 'rest', left: 14, bottom: 10, h: 72 },
    art: S(`${wall('lf-s2', '#3B3F7A', '#2A2E5A')}${shadowCat}${floor(176, '#8E6E52', '#7A5C44')}`),
    fg: S(`${bed(230, 214, '')}${flakes(40, 110)}`) },
  { scene: 'Нино включает лампу, комната теплеет',
    pup: { mood: 'happy', pose: 'rest', left: 16, bottom: 10, h: 72 },
    art: S(`${wall('lf-s3', '#FBE7C2', '#F3D49E')}${lampOn(170, 180, true, 'lf-s3l')}${floor(176)}${nino(250, 214, 0.92, { arms: 'up' })}`) },
  { scene: 'Под пледом на кровати сидел кот — Бомбора смеётся',
    pup: { mood: 'cheer', pose: 'jump', left: 12, bottom: 10, h: 72 },
    art: S(`${wall('lf-s4', '#FBE7C2', '#F3D49E')}${lampOn(40, 180, true, 'lf-s4l')}${floor(176)}`),
    fg: S(`${bed(220, 214, `<g class="lf-peekcat">${cat(40, -26, 0.42)}</g>`)}`) },
  { scene: 'Бомбора спит под пледом, кот у него в ногах, Zz',
    pup: { mood: 'sleep', pose: 'sleep', left: 12, bottom: 22, h: 54 },
    art: S(`${wall('lf-s5', '#3B3F7A', '#2A2E5A')}${windowBox(206, 26, 84, 70, '#1D2550', `<circle cx="56" cy="22" r="10" fill="#FFE9A6"/><g class="lf-star"><circle cx="20" cy="18" r="2" fill="#FFF3C2"/><circle cx="34" cy="48" r="2" fill="#FFF3C2"/></g>`, 'lf-s5c')}${floor(176, '#8E6E52', '#7A5C44')}`),
    fg: S(`<path d="M10 220 q60 -70 150 -40 v40z" fill="#8E6FC4" ${L}/>${cat(200, 214, 0.4, 'sleep')}${zz(120, 60)}`) },
]

/* ═════════ История 5 «Длинный день» (урок 12, ступень 5 — голосовое) ═════════ */
const LONGDAY: StoryFrame[] = [
  { scene: 'Нино приходит домой, Бомбора встречает её в дверях',
    pup: { mood: 'cheer', pose: 'wave', left: 18, bottom: 10, h: 72 },
    art: S(`${wall('lf-l1', '#FBE7C2', '#F3D49E')}${floor(180)}${door(232, 182)}${nino(234, 214, 0.92, { coat: '#2E8B57' })}`) },
  { scene: 'Бомбора на диване у телевизора, держится за голову: устал',
    pup: { mood: 'think', pose: 'point', left: 22, bottom: 16, h: 70 },
    art: S(`${wall('lf-l2', '#E8E4F4', '#D2CBE8')}${floor(170, '#B98E62', '#A47B52')}${sofa(90, 194)}<g transform="translate(250 176)"><rect x="-50" y="0" width="100" height="16" fill="#7A4A26" ${L}/>${tv(0, 0)}</g>`) },
  { scene: 'Нино несёт горячий чай, от кружки идёт пар',
    pup: { mood: 'happy', pose: 'rest', left: 20, bottom: 12, h: 72 },
    art: S(`${wall('lf-l3', '#FBE7C2', '#F3D49E')}${floor(176)}${nino(240, 214, 0.92, { arms: 'give', coat: '#2E8B57' })}`),
    fg: S(`<g class="lf-bob">${mug(206, 152, '#1B5FB0')}</g>`) },
  { scene: 'Вечер: Бомбора засыпает в кровати, Нино гасит свет',
    pup: { mood: 'sleep', pose: 'sleep', left: 16, bottom: 22, h: 54 },
    art: S(`${wall('lf-l4', '#3B3F7A', '#2A2E5A')}${floor(176, '#8E6E52', '#7A5C44')}${lampOn(290, 180, false)}${nino(250, 214, 0.9, { coat: '#2E8B57' })}`),
    fg: S(`<path d="M0 220 q60 -70 160 -40 v40z" fill="#8E6FC4" ${L}/>${zz(110, 70)}`) },
]

export const FRAMES: Record<'winter' | 'hot' | 'hungry' | 'shadow' | 'longday', StoryFrame[]> = { winter: WINTER, hot: HOT, hungry: HUNGRY, shadow: SHADOW, longday: LONGDAY }

export const STORY_CSS = `
.ss.on .lf-snow { animation: lf-snow 4s linear infinite; }
@keyframes lf-snow { from { transform: translate(0, 0) } to { transform: translate(10px, 92px) } }
.ss.on .lf-wind path { animation: lf-wind 1.2s ease-in-out infinite; } .ss.on .lf-wind path:nth-child(2) { animation-delay: .3s } .ss.on .lf-wind path:nth-child(3) { animation-delay: .6s }
@keyframes lf-wind { 0% { transform: translateX(-20px); opacity: 0 } 40% { opacity: 1 } 100% { transform: translateX(60px); opacity: 0 } }
.ss.on .lf-snowin circle { animation: lf-in 1.6s linear infinite; } .ss.on .lf-snowin circle:nth-child(2n) { animation-delay: .5s }
@keyframes lf-in { from { transform: translate(-30px, -10px); opacity: 0 } 30% { opacity: 1 } to { transform: translate(60px, 60px); opacity: 0 } }
.lf-flap, .lf-flap2 { transform-box: fill-box; }
.ss.on .lf-flap { animation: lf-flap 1.4s ease-in-out infinite alternate; transform-origin: right center; }
.ss.on .lf-flap2 { animation: lf-flap 1.4s ease-in-out infinite alternate-reverse; transform-origin: left center; }
@keyframes lf-flap { to { transform: scaleX(.75) } }
.ss.on .lf-shiver-l { animation: lf-sh .14s linear infinite alternate; }
@keyframes lf-sh { to { transform: translateX(2px) } }
.ss.on .lf-steam path { animation: lf-steam 1.8s ease-in infinite; } .ss.on .lf-steam path:nth-child(2) { animation-delay: .7s; }
@keyframes lf-steam { 0% { transform: translateY(6px); opacity: 0 } 30% { opacity: .95 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .lf-rays { animation: lf-spin 10s linear infinite; }
@keyframes lf-spin { to { transform: rotate(360deg) } }
.ss.on .lf-heat path { animation: lf-heat 1.2s ease-in-out infinite alternate; } .ss.on .lf-heat path:nth-child(2) { animation-delay: .4s }
@keyframes lf-heat { from { transform: translateY(4px); opacity: .3 } to { transform: translateY(-6px); opacity: .9 } }
.ss.on .lf-drip path { animation: lf-drip 1.1s ease-in infinite; } .ss.on .lf-drip path:nth-child(2) { animation-delay: .4s } .ss.on .lf-drip path:nth-child(3) { animation-delay: .8s }
@keyframes lf-drip { from { transform: translateY(0); opacity: 1 } to { transform: translateY(40px); opacity: 0 } }
.ss.on .lf-bob { animation: lf-bob 1.6s ease-in-out infinite alternate; }
@keyframes lf-bob { to { transform: translateY(-6px) } }
.ss.on .lf-rumble path { animation: lf-zap .3s steps(2) infinite; }
@keyframes lf-zap { 50% { opacity: 0 } }
.ss.on .lf-flick { animation: lf-zap .9s steps(2) infinite; }
.lf-peek { transform-box: fill-box; }
.ss.on .lf-peek { animation: lf-peek 2.4s ease-in-out infinite alternate; }
@keyframes lf-peek { from { transform: translateY(26px) } to { transform: translateY(0) } }
.ss.on .lf-tongue { animation: lf-zap .5s steps(2) infinite; }
.ss.on .lf-hop { animation: lf-hop 1.2s ease-in-out infinite; }
@keyframes lf-hop { 0%, 60%, 100% { transform: translateY(0) } 30% { transform: translateY(-10px) } }
.lf-tilt { transform-box: fill-box; transform-origin: center bottom; }
.ss.on .lf-tilt { animation: lf-tilt 1.4s ease-in-out infinite alternate; }
@keyframes lf-tilt { from { transform: rotate(-12deg) } to { transform: rotate(-40deg) } }
.ss.on .lf-pour { animation: lf-zap .4s steps(2) infinite; }
.lf-shadow { transform-box: fill-box; transform-origin: center bottom; }
.ss.on .lf-shadow { animation: lf-grow 2.6s ease-in-out infinite alternate; }
@keyframes lf-grow { from { transform: scale(.8); opacity: .6 } to { transform: scale(1.12); opacity: 1 } }
.ss.on .lf-glow { animation: lf-glow 2.6s ease-in-out infinite; }
@keyframes lf-glow { 50% { opacity: .7 } }
.lf-peekcat { transform-box: fill-box; }
.ss.on .lf-peekcat { animation: lf-peek 1.4s ease-in-out infinite alternate; }
.ss.on .lf-zzz { animation: lf-up 2.6s ease-out infinite; }
@keyframes lf-up { 0% { transform: translateY(10px); opacity: 0 } 30% { opacity: 1 } 100% { transform: translateY(-24px); opacity: 0 } }
.ss.on .lf-star circle { animation: lf-zap 2s steps(2) infinite; }
.lf-door { transform-box: fill-box; transform-origin: right center; }
.ss.on .lf-door { animation: lf-door .8s ease-out both; }
@keyframes lf-door { from { transform: scaleX(.1) } }
.ss.on .lf-tvl { animation: lf-tv 1.3s steps(2) infinite; }
@keyframes lf-tv { 50% { fill: #B6F0C2 } }
`
