// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Новости»: места — те же, что на фото в газете (places.ts), герои — те же куклы (sprites.ts).
// Движения (STORY_CSS): качаются зонты, прыгают болельщики, мигает лампа эфира. Префикс классов — st-rn-.
import type { StoryFrame } from '../../lessonkit/data'
import { DEFS, placeInner } from './places'
import { svgOf } from './sprites'
import { ART } from './art'

const INK = '#2A1F18', L2 = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice" fill="none">${DEFS}${inner}</svg>`
/** Кукла или вещь: x — середина, y — низ, h — высота. */
const put = (name, x, y, h, cls = '', tf = '') => {
  const src = ART[name] ?? svgOf(name), vb = /viewBox="([^"]+)"/.exec(src)[1], [, , w0, h0] = vb.split(/\s+/).map(Number), w = (h * w0) / h0
  return `<g class="${cls}"><g transform="${tf}"><svg x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" viewBox="${vb}" overflow="visible">${src.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg></g></g>`
}
const place = (name, extra = '') => S(placeInner(name) + extra)
const lampOn = `<g class="st-rn-blink"><rect x="250" y="16" width="52" height="24" rx="7" fill="#E01A3C" ${L2}/><circle cx="264" cy="28" r="5" fill="#FFE48A"/><path d="M276 28h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`
/** Редакция: стол, приёмник, окно (в нём — погода). */
const room = (win, extra = '') => S(`<rect width="320" height="220" fill="#F7DFA6"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 38 + 6}" width="14" height="172" fill="#fff" opacity=".35"/>`).join('')}<rect y="172" width="320" height="48" fill="#C98B4A"/><path d="M0 172h320M0 196h320" ${L2} opacity=".6"/>
  <svg x="22" y="22" width="104" height="80" viewBox="60 0 210 162" overflow="hidden">${placeInner(win)}</svg><rect x="22" y="22" width="104" height="80" rx="4" stroke="#8A5424" stroke-width="7"/><path d="M74 22v80" stroke="#8A5424" stroke-width="4"/>${extra}`)
const desk = (x = 150, w = 160) => `<path d="M${x + 14} 156V208M${x + w - 14} 156V208" stroke="#8A5424" stroke-width="9"/><rect x="${x}" y="144" width="${w}" height="16" rx="4" fill="#A8692E" ${L2}/>`

const F = (scene, art, pup?, fg?) => ({ scene, art, ...(pup ? { pup } : {}), ...(fg ? { fg } : {}) })
const P = (mood, pose, left, bottom = 5, h = 54) => ({ mood, pose, left, bottom, h })

export const FRAMES: Record<string, StoryFrame[]> = {
  beach: [
    F('Утро, приёмник на столе, в окне солнце', room('sun', desk() + put('i_radio', 226, 148, 72, 'st-rn-hop') + put('c:happy', 288, 212, 70)), P('cheer', 'rest', 14)),
    F('На календаре завтрашняя туча', room('soon', desk() + put('calsat', 200, 148, 70) + put('cloud', 262, 118, 74, 'st-rn-swing')), P('hungry', 'rest', 14)),
    F('Нино протягивает зонт, кот под столом', room('soon', put('n:happy:hold', 236, 210, 150) + put('i_umb', 190, 140, 66, 'st-rn-swing') + put('c:side', 292, 212, 70)), P('think', 'point', 12)),
    F('Пляж, жара, все под одним зонтом', place('sun', put('canopy', 176, 150, 124, 'st-rn-swing') + put('n:cheer', 214, 212, 104) + put('k:happy', 262, 212, 78) + put('c:happy', 300, 214, 62)), P('cheer', 'rest', 30, 3, 50)),
  ],
  hills: [
    F('По радио говорят про дождь и снег', room('snow', desk() + put('i_radio', 226, 148, 72, 'st-rn-hop')), P('cheer', 'point', 14)),
    F('Бомбора собрался в горы, Нино не уверена', room('snow', put('i_bag', 172, 210, 60) + put('n:side', 262, 210, 148)), P('cheer', 'rest', 12)),
    F('Градусник ушёл ниже нуля', place('frost', put('n:wow', 278, 214, 116))),
    F('Кот сидит в шапке Бомборы и дрожит', room('snow', put('c:wow', 200, 210, 150, 'st-rn-shiver') + put('i_hat', 200, 104, 62, 'st-rn-shiver')), P('think', 'rest', 10)),
  ],
  concert: [
    F('В городе открылся новый парк', place('park', put('n:cheer:up', 268, 214, 104))),
    F('Парк у самого моря', place('sea', put('n:happy', 262, 214, 112)), P('cheer', 'point', 18, 3)),
    F('Афиша концерта, вход открыт', place('concertsoon', put('n:happy', 276, 214, 104)), P('cheer', 'point', 6, 3, 48)),
    F('У сцены толпа', place('concert', put('g:happy', 52, 220, 88) + put('k:cheer', 104, 220, 70, 'st-rn-hop') + put('n:cheer', 218, 220, 88) + put('w:happy', 272, 220, 86, 'st-rn-hop'))),
    F('На сцене поёт кот', place('concertend', put('c:mic', 160, 178, 118, 'st-rn-hop') + put('i_note', 84, 90, 36, 'st-rn-swing') + put('i_note', 240, 78, 30, 'st-rn-swing') + put('i_fish', 70, 210, 34) + put('i_fish', 254, 212, 30))),
  ],
  field: [
    F('Свисток: матч окончен', place('whistle', put('m:cheer:up', 268, 214, 96, 'st-rn-hop')), P('cheer', 'up', 8, 3, 50)),
    F('Гиорги забивает гол', place('goal', put('m:cheer:up', 60, 214, 108, 'st-rn-hop'))),
    F('Над полем пошёл дождь', place('rain', put('k:wow', 92, 214, 78) + put('i_ball', 176, 210, 32) + put('m:wow', 250, 214, 98))),
    F('На поле выбежал кот', place('field', put('c:cheer', 150, 212, 118, 'st-rn-run') + put('m:wow', 290, 208, 96))),
    F('Мяч от кошачьего хвоста летит в ворота', place('goal', put('c:shades', 84, 214, 116))),
    F('Счёт два — один, все смеются', place('win21', put('k:cheer:up', 40, 216, 74, 'st-rn-hop') + put('n:cheer:up', 86, 216, 96) + put('c:cheer', 246, 216, 78, 'st-rn-hop') + put('g:cheer:up', 292, 216, 92))),
  ],
  evening: [
    F('Студия, лампа «в эфире» горит', room('night', desk(130, 180) + put('i_radio', 214, 148, 64) + put('i_paper', 272, 146, 40) + lampOn), P('happy', 'rest', 10)),
    F('Новая пекарня, прилавок пустой', place('soldout', put('k:wow', 288, 216, 78))),
    F('В субботу в парке фестиваль сыра', place('cheesehill')),
    F('Грустный болельщик в шарфе', place('lost', '')),
    F('Кот дорвался до микрофона', room('night', desk(130, 180) + put('c:mic', 218, 150, 106, 'st-rn-hop') + put('i_fish', 288, 146, 34) + lampOn + put('n:wow', 60, 214, 108))),
  ],
}
export const STORY_CSS = `
.st-rn-swing { animation: st-rn-swing 1.3s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 0; } @keyframes st-rn-swing { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }
.st-rn-hop { animation: st-rn-hop .5s ease-out infinite alternate; } @keyframes st-rn-hop { to { transform: translateY(-6px); } }
.st-rn-shiver { animation: st-rn-shiver .12s linear infinite alternate; } @keyframes st-rn-shiver { from { transform: translateX(-2px); } to { transform: translateX(2px); } }
.st-rn-run { animation: st-rn-run 1.4s ease-in-out infinite alternate; } @keyframes st-rn-run { from { transform: translateX(-46px); } to { transform: translateX(34px); } }
.st-rn-blink { animation: st-rn-blink .8s ease-in-out infinite alternate; } @keyframes st-rn-blink { to { opacity: .45; } }
@media (prefers-reduced-motion: reduce) { [class^="st-rn-"] { animation: none; } }
`
