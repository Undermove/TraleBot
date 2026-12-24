// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Надо было…»: живые сцены 320×220 — улица под дождём, остановка, кухня с духовкой,
// вокзал, мамин день рождения. Нино, кот и вещи — те же, что в играх (sprites.ts, art.ts), Бомбора — кукла (pup).
// Движения (STORY_CSS): идёт дождь, валит дым, уезжают автобус и поезд, звонит телефон. Префикс классов — ms-st-.
import type { StoryFrame } from '../../lessonkit/data'
import { svgOf } from './sprites'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
let uid = 0
/** Кукла или вещь: x — середина, y — низ, h — высота. */
const put = (name, x, y, h, cls = '', tf = '') => {
  const src = svgOf(name), vb = /viewBox="([^"]+)"/.exec(src)[1], [, , w0, h0] = vb.split(/\s+/).map(Number), w = (h * w0) / h0, id = `ms-u${++uid}`
  const inner = src.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replace(/id="(ms-[\w-]+)"/g, `id="${id}-$1"`).replace(/url\(#(ms-[\w-]+)\)/g, `url(#${id}-$1)`)
  return `<g class="${cls}"><g transform="${tf}"><svg x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" viewBox="${vb}" overflow="visible">${inner}</svg></g></g>`
}
const SKY = { day: ['#7DC0F5', '#E9F7FF'], rain: ['#7F93A8', '#C9D3DC'], evening: ['#E9825A', '#FFDFB5'] }
const sky = (w, x = 0, y = 0, wd = 320, ht = 170) => { const id = `ms-sky${++uid}`; return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[w][0]}"/><stop offset="1" stop-color="${SKY[w][1]}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="url(#${id})"/>` }
const rain = (x0 = 0, x1 = 320, y1 = 200) => { let s = ''; for (let i = 0; i < 22; i++) s += `<path d="M${x0 + ((i * 47) % (x1 - x0))} ${30 + ((i * 61) % (y1 - 50))}l-3 11"/>`; return `<g class="ms-st-rain" stroke="#3F86D0" stroke-width="2.4" stroke-linecap="round">${s}</g>` }
const cloud = (x, y, s = 1, c = '#8A97A8') => `<g class="ms-st-cloud"><path transform="translate(${x} ${y}) scale(${s})" d="M-34 14a15 15 0 0 1 2-30 20 20 0 0 1 38-6 17 17 0 0 1 30 14 13 13 0 0 1-2 22z" fill="${c}" ${L2}/></g>`
const homes = `<path d="M0 160Q70 80 150 142T320 126V180H0z" fill="#8FBF8A"/>${[[24, 34, '#FFF3DC'], [88, 44, '#F6D7A8'], [250, 38, '#CFE7F6']].map(([x, h, c]) => `<rect x="${x}" y="${160 - h}" width="40" height="${h}" fill="${c}" ${L2}/><path d="M${x - 6} ${160 - h}l26-20 26 20z" fill="#C4472C" ${L2}/><rect x="${x + 7}" y="${168 - h}" width="9" height="10" fill="#9CCBEF"/><rect x="${x + 24}" y="${168 - h}" width="9" height="10" fill="#9CCBEF"/>`).join('')}`
const street = (w, inner = '') => S(`${sky(w)}${homes}<rect y="160" width="320" height="60" fill="#B9B2A4"/><path d="M0 160h320" ${L2}/>${w === 'rain' ? cloud(80, 34, 1.3) + cloud(220, 28, 1.5, '#6C7888') : cloud(60, 34, 1, '#fff')}${inner}${w === 'rain' ? rain() + '<ellipse cx="150" cy="208" rx="50" ry="6" fill="#7FB8E6"/>' : ''}`)
const floor = `<rect y="182" width="320" height="38" fill="#C98B4A"/><path d="M0 182h320" ${L2}/>`
const win = (x, y, w = 'day') => `${sky(w, x, y, 62, 60)}<path d="M${x} ${y + 60}q30-26 62-6v6z" fill="#8FBF8A"/>${w === 'rain' ? rain(x + 4, x + 60, y + 62) : ''}<rect x="${x}" y="${y}" width="62" height="60" fill="none" stroke="#8A5424" stroke-width="6"/><path d="M${x + 31} ${y}v60M${x} ${y + 30}h62" stroke="#8A5424" stroke-width="4"/>`
const table = (x, w, y = 150) => `<rect x="${x}" y="${y}" width="${w}" height="8" fill="#A8692E" ${L2}/><path d="M${x + 10} ${y + 8}V200M${x + w - 10} ${y + 8}V200" ${L} stroke="#8A5424"/>`
const room = (inner = '', w = 'day', c = '#FBE3BC') => S(`<rect width="320" height="220" fill="${c}"/>${win(26, 26, w)}${floor}${inner}`)
const smoke = (x, y) => `<g class="ms-st-smoke" fill="#4A403B"><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x + 9}" cy="${y - 16}" r="13"/><circle cx="${x - 5}" cy="${y - 36}" r="17"/></g>`
const oven = (inside, sm = false) => `<rect x="196" y="86" width="92" height="112" fill="#E9EEF2" ${L}/><rect x="206" y="118" width="72" height="56" fill="#3A2A22" ${L2}/><rect x="210" y="122" width="64" height="48" fill="#F28A1E" opacity=".4"/><g fill="#E01A3C"><circle cx="212" cy="102" r="5"/><circle cx="232" cy="102" r="5"/><circle cx="252" cy="102" r="5"/><circle cx="272" cy="102" r="5"/></g>${inside ? put(inside, 242, 172, 44) : ''}${sm ? smoke(242, 84) : ''}`
const kitchen = (inner = '') => room(`<path d="M150 0l-22 34h54l-22-34z" fill="#E01A3C" ${L2}/>${inner}`, 'day', '#FFEFD2')
const station = (inner = '', tr = '') => S(`${sky('day')}${homes}<rect y="156" width="320" height="22" fill="#5E564C"/><path d="M0 164h320M0 172h320" stroke="#E3E8EE" stroke-width="2.6"/>${tr}<rect y="178" width="320" height="42" fill="#D9CBB0" ${L2}/><path d="M0 184h320" stroke="#F5B820" stroke-width="4"/>${inner}`)
const wagon = (cls = '', who = '') => `<g class="${cls}"><rect x="96" y="72" width="216" height="88" fill="#3E8E41" ${L}/><rect x="88" y="62" width="232" height="12" fill="#22602A" ${L2}/><rect x="96" y="132" width="216" height="8" fill="#F5B820"/>${[112, 178, 244].map((x) => `<rect x="${x}" y="84" width="52" height="38" fill="#CDE9FA" ${L2}/>`).join('')}${who ? `<svg x="178" y="84" width="52" height="38" viewBox="0 0 52 38">${put(who, 26, 62, 66)}</svg>` : ''}${[126, 160, 250, 284].map((x) => `<circle cx="${x}" cy="164" r="11" fill="#3A342F" ${L2}/><circle cx="${x}" cy="164" r="4" fill="#DCE3EA"/>`).join('')}</g>`
const clock = (x, y, h) => `<circle cx="${x}" cy="${y}" r="22" fill="#FFFDF6" ${L}/><path d="M${x} ${y}V${y - 14}" ${L2}/><path d="M${x} ${y}l${Math.sin((h * 6.283) / 12) * 10} ${-Math.cos((h * 6.283) / 12) * 10}" ${L}/>`

const F = (scene, art, pup?, fg?) => ({ scene, art, ...(pup ? { pup } : {}), ...(fg ? { fg } : {}) })
const P = (mood, pose, left, bottom = 5, h = 54) => ({ mood, pose, left, bottom, h })

export const FRAMES: Record<string, StoryFrame[]> = {
  umbrella: [
    F('Бомбора мокрый под дождём, Нино под зонтом', street('rain', put('n_happy', 236, 208, 104) + put('t_umbopen', 236, 124, 76)), P('hungry', 'rest', 26)),
    F('Дома на крючке висит забытый зонт', room(`<rect x="196" y="58" width="60" height="8" fill="#8A5424" ${L2}/>${put('t_umbrella', 226, 130, 66, 'ms-st-swing')}${put('c_sleep', 280, 200, 60)}`, 'rain'), P('think', 'point', 24)),
    F('Куртка осталась на стуле', room(`<path d="M196 92v108M196 156h62M256 156v44" ${L} stroke="#8A5424" stroke-width="7"/>${put('t_jacket', 230, 164, 74)}`, 'rain'), P('hungry', 'rest', 24)),
    F('Кот всё это время сидел дома в тепле', room(put('c_cheer', 214, 198, 110) + put('t_tv', 288, 200, 60), 'rain')),
    F('Чай у окна', kitchen(table(176, 130) + put('t_tea', 216, 152, 42) + put('t_tea', 262, 152, 42) + put('n_cheer', 292, 200, 104)), P('cheer', 'rest', 22)),
  ],
  bus: [
    F('Пустая остановка', street('day', `<path d="M250 96v108" ${L}/><rect x="228" y="70" width="44" height="32" rx="4" fill="#1B5FB0" ${L2}/>${put('t_bus', 250, 100, 26)}${put('n_happy', 200, 208, 98)}`), P('think', 'rest', 22)),
    F('Автобус уезжает', street('day', put('t_bus', 228, 206, 96, 'ms-st-go') + put('n_sad', 150, 208, 98)), P('hungry', 'point', 12)),
    F('Вчера ночью: телевизор и луна', S(`<rect width="320" height="220" fill="#6E6896"/><rect x="26" y="24" width="62" height="60" fill="#1C2550" stroke="#8A5424" stroke-width="6"/><path d="M62 36a15 15 0 1 0 12 26 14 14 0 0 1-12-26z" fill="#FFE48A"/><rect y="182" width="320" height="38" fill="#7A5638"/><path class="ms-st-glow" d="M226 166L70 100v104z" fill="#A9D4F2" opacity=".3"/>${put('t_tv', 262, 206, 96)}`), P('cheer', 'rest', 20)),
    F('Такси ждёт, а кошелёк пустой', street('day', put('t_taxi', 240, 206, 86) + put('n_happy', 160, 208, 98)), P('happy', 'rest', 12)),
    F('Деньги остались дома на столе', room(table(150, 130) + put('t_money', 214, 152, 60, 'ms-st-swing')), P('hungry', 'rest', 18)),
    F('Кот зовёт идти пешком', street('day', put('c_cheer', 232, 208, 96, 'ms-st-hop')), P('happy', 'wave', 20)),
  ],
  cake: [
    F('У кота день рождения', kitchen(put('c_bib', 226, 198, 100) + put('t_gift', 286, 200, 54) + put('n_cheer', 164, 200, 108))),
    F('Бомбора хвалится: испёк торт', kitchen(put('t_cake', 226, 122, 66, 'ms-st-hop') + put('n_happy', 274, 200, 108)), P('cheer', 'point', 20)),
    F('Торт всё ещё в духовке', kitchen(oven('t_cake')), P('think', 'rest', 20)),
    F('Дым: торт сгорел', kitchen(oven('t_burnt', true) + put('n_wow', 172, 200, 104)), P('hungry', 'rest', 10)),
    F('Нино говорит: надо было сказать', kitchen(put('t_burnt', 262, 152, 60) + table(220, 90) + put('n_happy', 182, 200, 108)), P('hungry', 'rest', 14)),
    F('Кот мечтает о рыбном торте', kitchen(put('c_cheer', 150, 198, 104) + `<circle cx="196" cy="102" r="5" fill="#fff" ${L2}/><circle cx="208" cy="88" r="8" fill="#fff" ${L2}/><ellipse cx="254" cy="60" rx="54" ry="44" fill="#FFFDF6" ${L2}/>` + put('t_cake', 254, 98, 52) + put('t_fish', 254, 58, 34, 'ms-st-swing'))),
  ],
  train: [
    F('Вокзал, на часах восемь', station(put('n_happy', 70, 210, 100) + clock(48, 62, 8), wagon()), P('happy', 'wave', 40)),
    F('Нино ищет билеты', station(put('n_think', 236, 210, 100) + put('t_suitcase', 286, 212, 44), wagon()), P('think', 'rest', 26)),
    F('Окошко кассы', station(`<rect x="176" y="60" width="120" height="146" fill="#F6D7A8" ${L}/><rect x="168" y="48" width="136" height="16" fill="#E01A3C" ${L2}/><rect x="196" y="86" width="80" height="50" fill="#2C2F55" ${L2}/>${put('t_ticket', 236, 134, 44, 'ms-st-swing')}`), P('hungry', 'point', 18)),
    F('Поезд уходит', station(put('n_sad', 70, 210, 100), wagon('ms-st-go')), P('hungry', 'rest', 34)),
    F('Кот едет в вагоне и машет билетом', station(put('n_wow', 50, 210, 96) + put('t_ticket', 246, 78, 34, 'ms-st-swing'), wagon('ms-st-ride', 'c_cheer')), P('think', 'rest', 26)),
  ],
  mama: [
    F('Телефон молчит на столе', room(table(150, 130) + put('t_phone', 214, 152, 56) + put('n_happy', 292, 200, 104)), P('happy', 'rest', 14)),
    F('Мама вчера ждала у телефона, рядом торт', S(`<rect width="320" height="220" fill="#F9DDE4"/>${win(26, 26, 'evening')}${floor}${put('m_sad', 150, 204, 130)}${table(200, 104)}${put('t_phone', 226, 152, 46)}${put('t_cake', 276, 152, 50)}`)),
    F('Подарка тоже нет', room(`<ellipse cx="222" cy="120" rx="60" ry="52" fill="#FFFDF6" ${L2}/><circle cx="160" cy="146" r="7" fill="#fff" ${L2}/>${put('t_gift', 222, 154, 66)}<path d="M186 86l72 68" stroke="#E01A3C" stroke-width="7" stroke-linecap="round"/>`), P('hungry', 'rest', 14)),
    F('Нино советует позвонить и сказать правду', room(put('t_phone', 236, 110, 58, 'ms-st-ring') + put('n_cheer', 270, 204, 110)), P('think', 'rest', 18)),
    F('Кот признаётся: он уже позвонил', room(put('c_cheer', 206, 200, 112) + put('t_phone', 280, 200, 54, 'ms-st-ring')), P('happy', 'rest', 10)),
  ],
}
export const STORY_CSS = `
.ms-st-rain { animation: ms-st-rain .5s linear infinite; } @keyframes ms-st-rain { from { transform: translate(2px, -14px); } to { transform: translate(-2px, 14px); } }
.ms-st-cloud { animation: ms-st-cloud 5s ease-in-out infinite alternate; } @keyframes ms-st-cloud { to { transform: translateX(16px); } }
.ms-st-swing { animation: ms-st-swing 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 0; } @keyframes ms-st-swing { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
.ms-st-hop { animation: ms-st-hop .5s ease-out infinite alternate; } @keyframes ms-st-hop { to { transform: translateY(-9px); } }
.ms-st-go { animation: ms-st-go 2.6s ease-in .3s both; } @keyframes ms-st-go { to { transform: translateX(340px); } }
.ms-st-ride { animation: ms-st-ride .3s linear infinite alternate; } @keyframes ms-st-ride { to { transform: translateY(-2px); } }
.ms-st-ring { animation: ms-st-ring .12s linear infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; } @keyframes ms-st-ring { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
.ms-st-glow { animation: ms-st-glow .3s linear infinite alternate; } @keyframes ms-st-glow { to { opacity: .16; } }
.ms-st-smoke { animation: ms-st-smoke 1.6s ease-in-out infinite alternate; } @keyframes ms-st-smoke { from { opacity: .85; } to { opacity: .5; transform: translateY(-9px); } }
@media (prefers-reduced-motion: reduce) { [class^="ms-st-"] { animation: none; } }
`
