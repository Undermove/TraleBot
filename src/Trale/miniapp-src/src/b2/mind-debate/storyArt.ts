// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Спор до конца»: кафе, квартира, кухня с холодильником, двор-суд. Герои и вещи — те же,
// что в играх (sprites.ts, things.ts), Бомбора — кукла (pup). Префикс классов — db-st-.
import type { StoryFrame } from '../../lessonkit/data'
import { svgOf } from './sprites'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`, L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
let uid = 0
/** Кукла или вещь: x — середина, y — низ, h — высота. id градиентов — свои у каждой копии. */
const put = (name, x, y, h, cls = '') => {
  const src = svgOf(name), vb = /viewBox="([^"]+)"/.exec(src)[1], [, , w0, h0] = vb.split(/\s+/).map(Number), w = (h * w0) / h0, id = `db-u${++uid}`
  const inner = src.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replace(/id="((?:db|fa)-[\w-]+)"/g, `id="${id}-$1"`).replace(/url\(#((?:db|fa)-[\w-]+)\)/g, `url(#${id}-$1)`)
  return `<g class="${cls}"><svg x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" viewBox="${vb}" overflow="visible">${inner}</svg></g>`
}
const floor = (c = '#C98B4A') => `<rect y="184" width="320" height="36" fill="${c}"/><path d="M0 184h320" ${L2}/>`
const table = (x, w, y = 152) => `<rect x="${x}" y="${y}" width="${w}" height="8" fill="#A8692E" ${L2}/><path d="M${x + 10} ${y + 8}V204M${x + w - 10} ${y + 8}V204" stroke="#6B3D14" stroke-width="6"/>`
const room = (inner, c = '#FFEFD2') => S(`<rect width="320" height="220" fill="${c}"/><path d="M0 128h320" stroke="#E9C08A" stroke-width="4"/>${floor()}${inner}`)
const cafe = (inner) => S(`<rect width="320" height="220" fill="#F6D7A8"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 40} 0h40v26a20 14 0 0 1-40 0z" fill="${i % 2 ? '#FFFDF6' : '#E01A3C'}" ${L2}/>`).join('')}${floor('#B97A4A')}${table(110, 190)}${inner}`)
const sky = `<rect width="320" height="190" fill="#A6D8F8"/><path d="M0 156Q70 86 150 142T320 126V190H0z" fill="#9FCB97"/>`
const wire = (n, wave = '') => `<path d="M0 26Q160 46 320 24" stroke="${INK}" stroke-width="2" fill="none"/>${Array.from({ length: n }, (_, i) => put('pigeon', 24 + i * 25, 34 + Math.sin((i / 11) * 3.14) * 8, 26, wave && `${wave} db-d${i % 3}`)).join('')}`
const yard = (inner, n = 12, wave = '') => S(`${sky}${wire(n, wave)}<rect y="184" width="320" height="36" fill="#D8B98A"/><path d="M0 184h320" ${L2}/>${inner}`)
const street = (inner) => S(`${sky}<rect y="176" width="320" height="44" fill="#B9B2A4"/><path d="M0 176h320" ${L2}/>${inner}`)
const thought = (x, y, body) => `<circle cx="${x - 44}" cy="${y + 44}" r="5" fill="#fff" ${L2}/><circle cx="${x - 34}" cy="${y + 34}" r="8" fill="#fff" ${L2}/><ellipse cx="${x}" cy="${y}" rx="52" ry="40" fill="#FFFDF6" ${L2}/>${body}`
const desk = (x) => `<rect x="${x - 46}" y="146" width="92" height="60" fill="#A8692E" ${L}/><rect x="${x - 54}" y="138" width="108" height="11" rx="4" fill="#D9A066" ${L2}/>`

const F = (scene, art, pup?, fg?) => ({ scene, art, ...(pup ? { pup } : {}), ...(fg ? { fg } : {}) })
const P = (mood, pose, left, bottom = 5, h = 54) => ({ mood, pose, left, bottom, h })

export const FRAMES: Record<string, StoryFrame[]> = {
  khinkali: [
    F('Кафе: Нино и Бомбора спорят над меню', cafe(put('t_khin', 172, 154, 46) + put('t_khach', 238, 154, 46) + put('n_happy', 282, 206, 112)), P('think', 'rest', 10)),
    F('Нино хвалит хинкали', cafe(put('t_khin', 176, 154, 66, 'db-st-hop') + put('t_coin', 236, 152, 36) + put('n_cheer', 284, 206, 112)), P('happy', 'rest', 8)),
    F('Бомбора защищает хачапури: пять лари', cafe(put('t_khach', 204, 156, 72, 'db-st-swing') + put('t_coin', 268, 152, 46)), P('cheer', 'point', 12)),
    F('Нино ждёт, что будет с другой стороны', cafe(put('t_khach', 188, 154, 44) + put('n_happy', 266, 206, 116)), P('think', 'rest', 14)),
    F('А Бомбора уже ест хинкали', cafe(put('t_khin', 166, 154, 58, 'db-st-shrink') + put('n_wow', 278, 206, 114)), P('cheer', 'point', 12)),
  ],
  flat: [
    F('Нино и Бомбора у маленького дома', street(put('t_flat', 216, 196, 120) + put('n_happy', 130, 208, 100)), P('think', 'rest', 8)),
    F('Маленькая комната, полная солнца', room(put('t_window', 214, 130, 104) + put('t_sun', 214, 100, 58, 'db-st-swing') + put('n_cheer', 128, 206, 108), '#FFF3C9')),
    F('За окном шумно, но метро рядом', street(put('t_metro', 240, 200, 96) + put('t_noise', 172, 104, 44, 'db-st-ring') + put('n_happy', 140, 208, 98)), P('hungry', 'rest', 6)),
    F('Сколько стоит? Монетки на ладони', room(put('t_coin', 206, 150, 70, 'db-st-hop') + put('n_happy', 276, 206, 112)), P('think', 'point', 14)),
    F('Кот проверяет холодильник', room(put('t_fridge', 250, 204, 140) + put('c_happy', 176, 206, 84) + put('n_happy', 96, 206, 106))),
    F('Кот доволен: квартира хорошая', room(put('t_sofa', 220, 204, 104) + put('c_cheer', 220, 172, 74, 'db-st-hop') + put('t_window', 90, 120, 76)), P('cheer', 'wave', 12)),
  ],
  fish: [
    F('Пустая тарелка на столе', room(table(120, 150) + `<ellipse cx="196" cy="151" rx="38" ry="7" fill="#fff" ${L2}/>` + put('n_happy', 290, 206, 110)), P('hungry', 'point', 10)),
    F('Кот спал на диване', room(put('t_sofa', 190, 204, 120) + put('c_sleep', 190, 170, 72, 'db-st-breathe'))),
    F('Кот думает о рыбе', room(put('c_happy', 178, 206, 92) + thought(254, 70, put('t_fish', 254, 98, 56, 'db-st-swing'))), P('think', 'point', 10)),
    F('Дверь и окно открыты', room(put('t_dooropen', 180, 200, 128) + put('t_windowopen', 270, 128, 92)), P('think', 'rest', 12)),
    F('Кот зовёт свидетеля', room(put('c_cheer', 210, 206, 104, 'db-st-hop') + put('t_window', 288, 126, 78)), P('hungry', 'rest', 14)),
    F('Свидетель сидит у будки', yard(put('t_kennel', 222, 206, 120) + put('dog', 130, 208, 104, 'db-st-hop'), 6)),
  ],
  witness: [
    F('Собака у судейского стола, Нино спрашивает', yard(desk(160) + put('dog', 160, 146, 82) + put('n_happy', 46, 208, 106) + put('c_happy', 270, 208, 74))),
    F('Кот спит у окна', room(put('t_window', 196, 134, 112) + put('c_sleep', 196, 206, 74, 'db-st-breathe'), '#DDE6F4')),
    F('Бомбора открывает холодильник', room(put('t_fridgeopen', 230, 204, 144)), P('happy', 'point', 26)),
    F('Бомбора ждёт гостей', room(put('t_guests', 222, 204, 110, 'db-st-swing')), P('cheer', 'wave', 20)),
    F('Кот и Нино в суде', yard(desk(250) + put('judge', 250, 142, 78) + put('n_happy', 66, 208, 106) + put('c_cheer', 150, 208, 88, 'db-st-hop'))),
  ],
  verdict: [
    F('Собака говорит правду', yard(desk(230) + put('judge_wow', 230, 142, 78) + put('dog', 118, 208, 96, 'db-st-hop') + put('n_wow', 38, 208, 102))),
    F('Бомбора оглядывается: где же рыба?', yard(put('goose', 250, 208, 100)), P('think', 'rest', 24)),
    F('Холодильник открылся: рыба там', room(put('t_fridgeopen', 206, 206, 164, 'db-st-ring') + put('n_happy', 290, 206, 104)), P('hungry', 'rest', 4)),
    F('Бомбора просит прощения у кота', yard(put('c_happy', 206, 208, 90) + put('n_happy', 282, 208, 106)), P('hungry', 'rest', 18)),
    F('Кот с рыбой, голуби делают волну', yard(put('c_cheer', 164, 208, 104, 'db-st-hop') + put('t_fish', 164, 104, 58, 'db-st-swing') + put('n_cheer', 270, 208, 108), 12, 'db-st-wave')),
  ],
}
export const STORY_CSS = `
.db-st-swing { animation: db-st-swing 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 0; } @keyframes db-st-swing { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
.db-st-hop { animation: db-st-hop .5s ease-out infinite alternate; } @keyframes db-st-hop { to { transform: translateY(-9px); } }
.db-st-ring { animation: db-st-ring .14s linear infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; } @keyframes db-st-ring { from { transform: rotate(-1deg); } to { transform: rotate(1deg); } }
.db-st-breathe { animation: db-st-breathe 1.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; } @keyframes db-st-breathe { to { transform: scale(1.03, .95); } }
.db-st-shrink { animation: db-st-shrink 2.4s ease-in infinite; transform-box: fill-box; transform-origin: 50% 100%; } @keyframes db-st-shrink { 60%, 100% { transform: scale(.35); } }
.db-st-wave { animation: db-st-wave .5s ease-in-out infinite alternate; } @keyframes db-st-wave { to { transform: translateY(-10px); } } .db-d1 { animation-delay: .16s; } .db-d2 { animation-delay: .32s; }
@media (prefers-reduced-motion: reduce) { [class*="db-st-"] { animation: none; } }
`
