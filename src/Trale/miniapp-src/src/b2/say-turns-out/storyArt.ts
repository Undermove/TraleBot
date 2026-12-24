// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Оказывается…»: живые сцены 320×220 — утренняя кухня со следами, ночной гость,
// пропавший хачапури, двор в фонариках. Герои и вещи — те же, что в играх (sprites.ts, art.ts), Бомбора — кукла (pup).
// Движения (STORY_CSS): качается зонт, мигают фонарики, крадётся кот. Префикс классов — st-sa-.
import type { StoryFrame } from '../../lessonkit/data'
import { svgOf } from './sprites'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
let uid = 0
/** Кукла или вещь: x — середина, y — низ, h — высота. */
const put = (name, x, y, h, cls = '', tf = '') => {
  const src = svgOf(name), vb = /viewBox="([^"]+)"/.exec(src)[1], [, , w0, h0] = vb.split(/\s+/).map(Number), w = (h * w0) / h0, id = `st-u${++uid}`
  const inner = src.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replace(/id="(st-[\w-]+)"/g, `id="${id}-$1"`).replace(/url\(#(st-[\w-]+)\)/g, `url(#${id}-$1)`)
  return `<g class="${cls}"><g transform="${tf}"><svg x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" viewBox="${vb}" overflow="visible">${inner}</svg></g></g>`
}

const floor = `<rect y="182" width="320" height="38" fill="#C98B4A"/><path d="M0 182h320M0 200h320" ${L2} opacity=".6"/>`
const moonWin = (x, y) => `<rect x="${x}" y="${y}" width="62" height="60" fill="#1C2550" stroke="#8A5424" stroke-width="6"/><path d="M${x + 36} ${y + 12}a13 13 0 1 0 11 22 12 12 0 0 1-11-22z" fill="#FFE48A"/><path d="M${x + 31} ${y}v60M${x} ${y + 30}h62" stroke="#8A5424" stroke-width="4"/>`
const sunWin = (x, y) => `<rect x="${x}" y="${y}" width="62" height="60" fill="#BFE3FF" stroke="#8A5424" stroke-width="6"/><circle cx="${x + 46}" cy="${y + 14}" r="8" fill="#F5B820"/><path d="M${x} ${y + 60}q30-26 62-6v6z" fill="#8FBF8A"/><path d="M${x + 31} ${y}v60M${x} ${y + 30}h62" stroke="#8A5424" stroke-width="4"/>`
const table = (x, w, y = 150) => `<path d="M${x + 12} ${y + 8}V200M${x + w - 12} ${y + 8}V200" stroke="#8A5424" stroke-width="8"/><path d="M${x} ${y}h${w}v14q-${w / 8} 12-${w / 4} 0-${w / 8} 12-${w / 4} 0-${w / 8} 12-${w / 4} 0-${w / 8} 12-${w / 4} 0z" fill="#fff" ${L2}/>`
const lamp = (c = '#1B5FB0') => `<path d="M160 0v18" ${L2}/><path d="M146 18h28l16 24h-60z" fill="${c}" ${L2}/>`
const stripes = Array.from({ length: 9 }, (_, i) => `<rect x="${i * 38 + 6}" width="14" height="182" fill="#fff" opacity=".35"/>`).join('')
const kitchen = (inner = '', night = false, w = true) => S(`<rect width="320" height="220" fill="${night ? '#8F9BD0' : '#F7DFA6'}"/>${stripes}${w ? (night ? moonWin(24, 26) : sunWin(24, 26)) : ''}<rect y="162" width="320" height="20" fill="${night ? '#5E6BA8' : '#E9B95E'}" ${L2}/>${floor}${lamp()}${inner}`)
const paws = (pts) => pts.map(([x, y, r = 80]) => put('t_paws', x, y, 30, '', `rotate(${r} ${x} ${y - 15})`)).join('')
const lights = `<path d="M-6 26Q80 70 160 40T326 26" fill="none" ${L2}/>${[[24, 42], [72, 54], [124, 50], [176, 40], [228, 44], [280, 40]].map(([x, y], i) => `<g class="st-sa-glow${i % 2 ? ' b' : ''}"><circle cx="${x}" cy="${y + 12}" r="17" fill="#FFE48A" opacity=".35"/>${put('t_lantern', x, y + 30, 32)}</g>`).join('')}`
const yard = (inner = '') => S(`<defs><linearGradient id="st-yard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26306B"/><stop offset="1" stop-color="#8A6BB0"/></linearGradient></defs><rect width="320" height="220" fill="url(#st-yard)"/><rect x="0" y="76" width="86" height="106" fill="#F6D7A8" ${L2}/><path d="M-10 78l52-34 52 34z" fill="#C4472C" ${L2}/><rect x="22" y="100" width="26" height="28" fill="#FFE48A" ${L2}/><path d="M250 182V92" stroke="#6B3D14" stroke-width="13"/><circle cx="250" cy="84" r="40" fill="#22602A" ${L2}/><circle cx="286" cy="104" r="26" fill="#3E8E41" ${L2}/><rect y="178" width="320" height="42" fill="#4C8A4A"/><path d="M0 178h320" ${L2}/>${lights}${inner}`)

const F = (scene, art, pup?, fg?) => ({ scene, art, ...(pup ? { pup } : {}), ...(fg ? { fg } : {}) })
const P = (mood, pose, left, bottom = 5, h = 54) => ({ mood, pose, left, bottom, h })

export const FRAMES: Record<string, StoryFrame[]> = {
  cheese: [
    F('Утро, на столе пустая тарелка от сыра', kitchen(table(140, 116) + put('t_cheesegone', 198, 158, 58) + put('n_happy', 284, 204, 116)), P('think', 'point', 16)),
    F('Окно нараспашку, следы лап к столу', kitchen(put('t_winopen', 62, 118, 104) + paws([[112, 196], [146, 206], [180, 196], [214, 206]]) + put('n_happy', 278, 204, 112), false, false), P('think', 'rest', 40)),
    F('Пустой стакан, белая лужа и дорожка', kitchen(table(170, 120) + put('t_milkgone', 230, 158, 62) + `<path d="M196 206q-30-10-64 0" stroke="#fff" stroke-width="9" stroke-linecap="round"/>` + paws([[118, 206]])), P('hungry', 'rest', 14)),
    F('Кот с белыми усами облизывается', kitchen(put('c_cheer', 186, 206, 150, 'st-sa-hop') + `<g fill="#fff" ${L2}><ellipse cx="177" cy="153" rx="10" ry="5" transform="rotate(12 177 153)"/><ellipse cx="196" cy="153" rx="10" ry="5" transform="rotate(-12 196 153)"/></g>` + put('t_cheese', 276, 204, 50))),
  ],
  cup: [
    F('На полу осколки синей чашки', kitchen(put('t_shards', 170, 206, 66) + put('n_happy', 266, 204, 118)), P('think', 'rest', 12)),
    F('Кот поднял лапы: это не я', kitchen(put('t_shards', 84, 206, 58) + put('c_cheer', 200, 206, 142, 'st-sa-hop'))),
    F('Под столом лежит жёлтый мяч', kitchen(table(96, 150, 128) + put('t_ball', 172, 206, 46, 'st-sa-roll') + put('n_happy', 286, 204, 112) + put('c_happy', 44, 206, 92))),
    F('Бомбора прячет мяч за спину', kitchen(put('t_ball', 146, 178, 44) + put('t_shards', 262, 206, 52) + put('c_wow', 216, 206, 92)), P('hungry', 'rest', 22, 5, 60)),
  ],
  guest: [
    F('Ночь: Нино будит сыщика', kitchen(put('t_pillow', 120, 208, 58) + put('b_sleep', 120, 202, 124) + put('n_wow', 232, 204, 122), true)),
    F('Дверь открыта, на полу лунная дорожка', kitchen(put('t_dooropen', 244, 192, 130) + '<path d="M214 190l-90 26h80l60-26z" fill="#FFE48A" opacity=".4"/>', true), P('think', 'point', 14)),
    F('В углу мокрый зонт', kitchen(put('t_umbrella', 236, 206, 96, 'st-sa-swing') + '<ellipse cx="236" cy="207" rx="36" ry="6" fill="#7FB8E6"/>' + put('n_happy', 166, 204, 114), true), P('think', 'rest', 14)),
    F('На столе торт', kitchen(table(136, 130) + put('t_cake', 202, 158, 74, 'st-sa-hop'), true), P('cheer', 'point', 14)),
    F('У кота на носу крем', kitchen(put('c_cheer', 172, 206, 156) + `<ellipse cx="172" cy="150" rx="12" ry="8" fill="#FFF3F5" ${L2}/>` + put('t_cake', 274, 204, 62), true)),
  ],
  khach: [
    F('Вчера вечером: Бомбора у телевизора', kitchen(`<path class="st-sa-tv" d="M226 150L70 96v110z" fill="#A9D4F2" opacity=".35"/><rect x="216" y="104" width="86" height="66" rx="6" fill="#5A3820" ${L}/><rect x="225" y="113" width="58" height="48" rx="6" fill="#BFE3FF" ${L2}/>${put('c_gent', 254, 160, 44)}<path d="M240 104l-14-22M270 104l16-22M234 170v30M286 170v30" ${L}/>`, true), P('cheer', 'rest', 20)),
    F('Утро: на тарелке одна корочка', kitchen(table(120, 150) + put('t_khachgone', 194, 160, 74)), P('hungry', 'rest', 14)),
    F('Кот разводит лапами', kitchen(put('c_cheer', 178, 206, 146, 'st-sa-hop') + put('t_khachgone', 278, 206, 54))),
    F('Бомбора спит стоя, в лапе вилка', kitchen(put('b_sleep', 160, 206, 168) + put('t_fork', 214, 158, 54, 'st-sa-swing') + `<path d="M226 40h16l-16 16h16M250 20h12l-12 12h12" stroke="#1B5FB0" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, true)),
    F('Нино смеётся в телефон', kitchen(put('n_cheer', 176, 206, 158) + `<rect x="216" y="84" width="22" height="38" rx="5" fill="#2E3A5C" ${L2}/><rect x="220" y="89" width="14" height="24" fill="#A9D4F2"/>`)),
  ],
  party: [
    F('В доме пусто и тихо', kitchen(put('t_armchair', 218, 206, 96) + paws([[126, 206], [156, 196]]), true), P('hungry', 'rest', 14)),
    F('На столе письмо от Нино', kitchen(table(136, 130) + put('t_letter', 202, 158, 56, 'st-sa-hop'), true), P('think', 'point', 14)),
    F('Двор в фонариках, все в сборе', yard(put('g_cheer', 122, 208, 108) + put('n_cheer', 176, 210, 112) + put('c_cheer', 226, 210, 92) + put('mouse', 266, 210, 40))),
    F('Торт со свечой, Нино поздравляет', yard(put('t_cake', 168, 210, 80) + put('n_cheer', 244, 210, 116)), P('cheer', 'rest', 14, 4)),
    F('Кот дарит рыбу с бантом', yard(put('c_gent', 214, 212, 132) + put('t_fish', 144, 180, 60, 'st-sa-swing') + put('t_bow', 142, 146, 26)), P('cheer', 'rest', 14, 4)),
  ],
}
export const STORY_CSS = `
.st-sa-swing { animation: st-sa-swing 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 0; } @keyframes st-sa-swing { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
.st-sa-hop { animation: st-sa-hop .55s ease-out infinite alternate; } @keyframes st-sa-hop { to { transform: translateY(-7px); } }
.st-sa-roll { animation: st-sa-roll 1.8s ease-in-out infinite alternate; } @keyframes st-sa-roll { from { transform: translateX(-26px); } to { transform: translateX(26px); } }
.st-sa-glow { animation: st-sa-glow 1.1s ease-in-out infinite alternate; } .st-sa-glow.b { animation-delay: .5s; } @keyframes st-sa-glow { from { opacity: 1; } to { opacity: .6; } }
.st-sa-tv { animation: st-sa-tv .3s linear infinite alternate; } @keyframes st-sa-tv { to { opacity: .16; } }
@media (prefers-reduced-motion: reduce) { [class^="st-sa-"] { animation: none; } }
`
