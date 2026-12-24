// @ts-nocheck — SVG-строки кадров, как в образце b2/mind-should/storyArt.ts.
// Кадры «Историй на слух» модуля «Ни разу не был»: живые сцены 320×220 — хинкальная, двор со снегом, башни Сванети, веранда.
// Нино, бабушка, кот и вещи — те же, что в играх (sprites.ts, art.ts), Бомбора — кукла (pup).
// Движения (STORY_CSS): идёт снег, дымятся хинкали, лошадь кивает, рыбий хвост виляет. Префикс классов — sn-st-.
import type { StoryFrame } from '../../lessonkit/data'
import { svgOf } from './sprites'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
let uid = 0
/** Кукла или вещь: x — середина, y — низ, h — высота. */
const put = (name, x, y, h, cls = '', tf = '') => {
  const src = svgOf(name), vb = /viewBox="([^"]+)"/.exec(src)[1], [, , w0, h0] = vb.split(/\s+/).map(Number), w = (h * w0) / h0, id = `sn-u${++uid}`
  const inner = src.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replace(/id="(sn-[\w-]+)"/g, `id="${id}-$1"`).replace(/url\(#(sn-[\w-]+)\)/g, `url(#${id}-$1)`)
  return `<g class="${cls}"><g transform="${tf}"><svg x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" viewBox="${vb}" overflow="visible"${/^<svg[^>]*fill="none"/.test(src) ? ' fill="none"' : ''}>${inner}</svg></g></g>`
}
const SKY = { day: ['#7DC0F5', '#E9F7FF'], snow: ['#9FB3C8', '#E6EDF3'], evening: ['#5A4A8A', '#FFB98A'] }
const sky = (w, x = 0, y = 0, wd = 320, ht = 170) => { const id = `sn-sky${++uid}`; return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[w][0]}"/><stop offset="1" stop-color="${SKY[w][1]}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="url(#${id})"/>` }
const cloud = (x, y, s = 1, c = '#8A97A8') => `<g class="sn-st-cloud"><path transform="translate(${x} ${y}) scale(${s})" d="M-34 14a15 15 0 0 1 2-30 20 20 0 0 1 38-6 17 17 0 0 1 30 14 13 13 0 0 1-2 22z" fill="${c}" ${L2}/></g>`
const homes = `<path d="M0 160Q70 80 150 142T320 126V180H0z" fill="#8FBF8A"/>${[[24, 34, '#FFF3DC'], [88, 44, '#F6D7A8'], [250, 38, '#CFE7F6']].map(([x, h, c]) => `<rect x="${x}" y="${160 - h}" width="40" height="${h}" fill="${c}" ${L2}/><path d="M${x - 6} ${160 - h}l26-20 26 20z" fill="#C4472C" ${L2}/><rect x="${x + 7}" y="${168 - h}" width="9" height="10" fill="#9CCBEF"/><rect x="${x + 24}" y="${168 - h}" width="9" height="10" fill="#9CCBEF"/>`).join('')}`
const floor = `<rect y="182" width="320" height="38" fill="#C98B4A"/><path d="M0 182h320" ${L2}/>`
const table = (x, w, y = 150) => `<rect x="${x}" y="${y}" width="${w}" height="8" fill="#A8692E" ${L2}/><path d="M${x + 10} ${y + 8}V200M${x + w - 10} ${y + 8}V200" ${L} stroke="#8A5424"/>`
const F = (scene, art, pup?, fg?) => ({ scene, art, ...(pup ? { pup } : {}), ...(fg ? { fg } : {}) })
const P = (mood, pose, left, bottom = 5, h = 54) => ({ mood, pose, left, bottom, h })
const snow = (y1 = 200) => { let s = ''; for (let i = 0; i < 26; i++) s += `<circle cx="${(i * 53) % 320}" cy="${10 + ((i * 67) % (y1 - 20))}" r="${2 + (i % 3)}"/>`; return `<g class="sn-st-snow" fill="#fff">${s}</g>` }
const win = (x, y, w = 'day', extra = '') => `${sky(w, x, y, 74, 68)}<path d="M${x} ${y + 68}q36-28 74-8v8z" fill="${w === 'snow' ? '#fff' : '#8FBF8A'}"/>${extra}<rect x="${x}" y="${y}" width="74" height="68" fill="none" stroke="#8A5424" stroke-width="6"/><path d="M${x + 37} ${y}v68M${x} ${y + 34}h74" stroke="#8A5424" stroke-width="4"/>`
const flakes = (x, y) => `<g class="sn-st-snow" fill="#fff">${[[10, 12], [30, 30], [52, 10], [62, 40], [20, 48], [44, 54]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="3"/>`).join('')}</g>`
const room = (inner = '', w = 'day', c = '#FBE3BC') => S(`<rect width="320" height="220" fill="${c}"/>${win(26, 26, w, w === 'snow' ? flakes(26, 26) : '')}${floor}${inner}`)
const cafe = (inner = '') => S(`<rect width="320" height="220" fill="#F6D7A8"/><path d="M0 0h320v26H0z" fill="#E01A3C" ${L2}/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 40} 26q20 20 40 0z" fill="${i % 2 ? '#fff' : '#E01A3C'}" ${L2}/>`).join('')}${floor}${inner}`)
const yard = (inner = '') => S(`${sky('snow')}<path d="M0 160Q70 100 150 146T320 130V180H0z" fill="#D7E2EA"/>${[40, 96].map((x) => `<rect x="${x}" y="118" width="40" height="44" fill="#F6D7A8" ${L2}/><path d="M${x - 6} 118l26-20 26 20z" fill="#fff" ${L2}/><rect x="${x + 12}" y="130" width="14" height="12" fill="#FFE48A" ${L2}/>`).join('')}<path d="M0 166q80-16 160-4t160-6v64H0z" fill="#fff" ${L2}/>${inner}${snow()}`)
const tower = (x, y, h) => `<path d="M${x} ${y}V${y - h}h26V${y}z" fill="#C9BB9E" ${L2}/><path d="M${x - 5} ${y - h}v-12h8v5h6v-5h8v5h6v-5h8v12z" fill="#B9AB90" ${L2}/><path d="M${x + 13} ${y - h + 16}v8M${x + 13} ${y - h / 2}v8" ${L}/>`
const svan = (inner = '') => S(`${sky('day')}<path d="M-10 150L50 40l34 50 46-72 52 78 40-56 108 110v70H-10z" fill="#8FA7C4" ${L2}/><path d="M50 40L33 71l15-5 9 11 10-13zM130 18l-26 41 18-6 10 14 14-12 11 4zM222 40l-20 28 14-3 12 11 17-6z" fill="#fff" ${L2}/><path d="M0 150q90-24 180-6t140-8v84H0z" fill="#8FBF6A" ${L2}/>${tower(18, 168, 64)}${tower(276, 160, 78)}${inner}`)
const garland = `<path d="M0 34Q80 66 160 34T320 34" fill="none" ${L2}/>${[20, 60, 100, 140, 180, 220, 260, 300].map((x, i) => `<circle class="sn-st-glow" cx="${x}" cy="${34 + Math.abs(Math.sin((x / 160) * Math.PI)) * 16}" r="7" fill="${['#F5B820', '#F0506C', '#7DC0F5', '#7CCB7F'][i % 4]}" ${L2}/>`).join('')}`
const veranda = (inner = '') => S(`${sky('evening', 0, 0, 320, 220)}<path d="M0 130L70 80l70 46 80-64 100 70v90H0z" fill="#4E4478"/><path d="M0 182h320v38H0z" fill="#A8692E" ${L2}/><path d="M8 0v182M312 0v182" ${L} stroke="#6B4222" stroke-width="12"/>${garland}${inner}`)
const broth = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="7" fill="#F5D88A" opacity=".9"/>${[[-34, -14], [32, -22], [-20, -36], [26, 4]].map(([a, b]) => `<path d="M${x + a} ${y + b}q-6 9 0 12 6-3 0-12z" fill="#F0B63A" ${L2}/>`).join('')}`

export const FRAMES: Record<string, StoryFrame[]> = {
  khinkali: [
    F('Нино зовёт Бомбору в хинкальную', cafe(`<rect x="196" y="60" width="96" height="54" rx="8" fill="#FFFDF6" ${L2}/>${put('t_khink', 244, 110, 46)}${put('n_happy', 176, 200, 112)}`), P('think', 'rest', 14)),
    F('Огромное блюдо хинкали', cafe(`${table(92, 210, 152)}<ellipse cx="208" cy="152" rx="82" ry="11" fill="#fff" ${L2}/>${put('t_khink', 160, 156, 58)}${put('t_khink', 210, 152, 66)}${put('t_khink', 256, 156, 58)}${put('n_cheer', 292, 212, 104)}`), P('cheer', 'jump', 4)),
    F('Бомбора в бульоне по уши', cafe(`${table(190, 120, 152)}${put('t_khink', 250, 154, 52, 'sn-st-hop')}${put('n_cheer', 176, 202, 108)}`), P('cheer', 'rest', 12, 5, 60), `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${broth(84, 176)}</svg>`),
    F('Кот за соседним столиком, на шее салфетка', cafe(`${put('c_happy', 206, 198, 128)}<path d="M176 136h60l-10 34h-40z" fill="#fff" ${L2}/>${table(150, 140, 168)}${put('t_khink', 272, 170, 44)}<g class="sn-st-hop">${put('t_khink', 172, 170, 34)}</g>`)),
  ],
  where: [
    F('Нино с картой', room(put('t_map', 256, 120, 84, 'sn-st-swing') + put('n_happy', 176, 200, 112)), P('happy', 'rest', 12)),
    F('Сванети видно только на открытке', room(`<g class="sn-st-swing">${put('t_svan', 226, 140, 104)}</g><path d="M262 38l12 12M274 38l-12 12" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`), P('hungry', 'point', 14)),
    F('Бомбора вспоминает море', S(`${sky('day')}<circle cx="270" cy="40" r="20" fill="#F5B820" ${L2}/><path d="M0 110h320v110H0z" fill="#1B5FB0"/><g class="sn-st-wave"><path d="M-20 130q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0M-20 152q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/></g><path d="M0 184q160-26 320 0v36H0z" fill="#F6DFA8" ${L2}/>`), P('cheer', 'wave', 34)),
    F('Кот на диване под пледом', room(`<path d="M110 120q0-20 20-20h130q20 0 20 20v76H110z" fill="#1B5FB0" ${L}/><rect x="96" y="138" width="26" height="60" rx="10" fill="#0F3C74" ${L}/><rect x="268" y="138" width="26" height="60" rx="10" fill="#0F3C74" ${L}/>${put('c_cheer', 196, 194, 112)}<path d="M126 160q70-20 140 0v34H126z" fill="#E01A3C" ${L2}/><path d="M150 156v38M196 150v44M240 156v38M126 176h140" stroke="#F5B820" stroke-width="4"/>`)),
  ],
  milk: [
    F('За окном пошёл снег', S(`<rect width="320" height="220" fill="#FBE3BC"/><g transform="translate(-18 -22) scale(1.9)">${win(76, 24, 'snow', flakes(76, 24))}</g>${floor}${put('n_happy', 60, 204, 116)}`)),
    F('Кот прилип носом к стеклу', S(`<rect width="320" height="220" fill="#C9DBF0"/>${snow()}${put('c_happy', 160, 214, 190)}<ellipse cx="160" cy="118" rx="42" ry="22" fill="#fff" opacity=".45"/><path d="M6 6h308v208H6zM160 6v208M6 112h308" fill="none" stroke="#8A5424" stroke-width="9" opacity=".9"/>`)),
    F('Двор, кот по уши в сугробе', yard(`${put('c_happy', 214, 214, 106)}<path d="M140 220q10-44 74-42t78 42z" fill="#fff" ${L2}/>${put('n_cheer', 90, 210, 112)}`)),
    F('Кот лижет снег', yard(`${put('c_cheer', 200, 206, 122, 'sn-st-hop')}<path d="M196 158q-4 20 8 22 12-2 8-22z" fill="#F0506C" ${L2}/><path d="M120 220q30-34 80-28t76 28z" fill="#fff" ${L2}/>`)),
    F('Кот с белыми усами', yard(`${put('c_milk', 196, 210, 150)}<ellipse cx="72" cy="90" rx="56" ry="42" fill="#FFFDF6" ${L2}/><circle cx="126" cy="122" r="7" fill="#fff" ${L2}/>${put('t_milk', 72, 122, 62)}`)),
  ],
  voice: [
    F('Нино среди сванских башен', svan(put('n_cheer', 160, 210, 128))),
    F('Горы выше облаков', svan(`<g transform="translate(-110 -90) scale(1.7)">${cloud(120, 74, 0.8, '#fff')}</g>${cloud(230, 80, 1, '#fff')}${put('n_wow', 96, 212, 96)}`)),
    F('Кубдари на столе', S(`<rect width="320" height="220" fill="#D9B98A"/>${win(26, 22)}${table(60, 220, 156)}${put('t_kubdari', 170, 162, 104)}<g class="sn-st-smoke" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"><path d="M150 54q-10-14 0-28M182 50q-10-14 0-28"/></g>`)),
    F('Лошадь смотрит на Нино', svan(`${put('t_horse', 220, 214, 124, 'sn-st-nod')}${put('n_think', 92, 212, 112)}`)),
    F('Нино на лошади, глаза зажмурены', svan(`${put('n_shut', 190, 156, 100, 'sn-st-ride')}<g class="sn-st-ride"><path d="M120 214v-46M150 214v-40M222 214v-40M246 214v-46" ${L} stroke="#6B3D14" stroke-width="13"/><ellipse cx="184" cy="150" rx="78" ry="30" fill="#A8692E" ${L}/>${put('t_horse', 104, 158, 92)}<path d="M258 138q24 10 18 48" ${L} stroke="#5A3212" stroke-width="12" fill="none"/></g>`)),
  ],
  evening: [
    F('Трое за столом, кувшин лимонада', veranda(`${put('n_cheer', 232, 206, 120)}${put('c_happy', 164, 200, 96)}${table(70, 200, 160)}${put('t_lemon', 122, 162, 52)}${put('t_lemon', 206, 162, 52)}`), P('cheer', 'wave', 6)),
    F('Бомбора с самым честным видом', veranda(`${put('c_happy', 252, 204, 108)}`), P('think', 'rest', 26, 5, 66)),
    F('Вчера: Бомбора танцует на столе', S(`<rect width="320" height="220" fill="#E9D7B4"/><path d="M0 182h320v38H0z" fill="#B79A6A" ${L2}/>${table(40, 240, 160)}${put('t_song', 254, 80, 40, 'sn-st-swing')}${put('t_song', 60, 70, 34, 'sn-st-swing')}<rect x="6" y="6" width="308" height="208" fill="none" stroke="#fff" stroke-width="10"/>`), P('cheer', 'jump', 34, 27, 56)),
    F('Из-за спины кота торчит рыбий хвост', veranda(`${put('n_think', 88, 206, 124)}${put('t_fish', 262, 176, 74, 'sn-st-wag', '')}${put('c_happy', 206, 208, 138)}`)),
    F('Все хохочут, рыба на столе', veranda(`${put('n_cheer', 232, 206, 120, 'sn-st-hop')}${put('c_sleep', 160, 200, 96)}${table(70, 220, 160)}${put('t_fish', 180, 172, 60)}`), P('cheer', 'jump', 4)),
  ],
}
export const STORY_CSS = `
.sn-st-snow { animation: sn-st-snow 3s linear infinite; } @keyframes sn-st-snow { from { transform: translate(4px, -26px); } to { transform: translate(-6px, 26px); } }
.sn-st-cloud { animation: sn-st-cloud 5s ease-in-out infinite alternate; } @keyframes sn-st-cloud { to { transform: translateX(16px); } }
.sn-st-swing { animation: sn-st-swing 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 0; } @keyframes sn-st-swing { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
.sn-st-hop { animation: sn-st-hop .5s ease-out infinite alternate; } @keyframes sn-st-hop { to { transform: translateY(-9px); } }
.sn-st-nod { animation: sn-st-nod 1.2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 60% 100%; } @keyframes sn-st-nod { to { transform: rotate(-6deg); } }
.sn-st-wag { animation: sn-st-wag .4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 0 60%; } @keyframes sn-st-wag { from { transform: rotate(-9deg); } to { transform: rotate(9deg); } }
.sn-st-wave { animation: sn-st-wave 2s ease-in-out infinite alternate; } @keyframes sn-st-wave { to { transform: translateX(20px); } }
.sn-st-ride { animation: sn-st-ride .35s ease-in-out infinite alternate; } @keyframes sn-st-ride { to { transform: translateY(-6px); } }
.sn-st-glow { animation: sn-st-glow .5s linear infinite alternate; } @keyframes sn-st-glow { to { opacity: .55; } }
.sn-st-smoke { animation: sn-st-smoke 1.6s ease-in-out infinite alternate; } @keyframes sn-st-smoke { from { opacity: .9; } to { opacity: .4; transform: translateY(-9px); } }
@media (prefers-reduced-motion: reduce) { [class^="sn-st-"] { animation: none; } }
`
