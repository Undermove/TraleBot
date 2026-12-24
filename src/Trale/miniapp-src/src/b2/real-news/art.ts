// Картинки модуля «Новости»: ключ → SVG-строка. Каждая новость — маленькая живая сцена (places.ts), вещи — sprites.ts.
// id градиентов — с префиксом rn-.
import { DEFS, PARTS, PLACES, placeInner, s } from './places'
import { ITEM, itemSvg, innerOf, svgOf } from './sprites'

const { at, ball, note } = PARTS
/** Квадратная карточка новости: место целиком, сверху чуть больше неба. */
const pic = (place: string, extra = '', vb = '22 -52 280 280') => `<svg viewBox="${vb}" fill="none" aria-hidden="true" data-art="rn-pic-${place}">${DEFS}${placeInner(place)}${extra}</svg>`
const art = (k: string, b: string, bg = '') => `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="rn-${k}">${DEFS}${bg ? `<rect x="2" y="2" width="60" height="60" rx="14" fill="${bg}"/>` : ''}${b}</svg>`
const put = (name: string, x: number, y: number, h: number, w: number, vb: string) => `<svg x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" viewBox="${vb}" overflow="visible">${innerOf(svgOf(name)!)}</svg>`
const cat = (k: string, x: number, y: number, h: number) => put(`c:${k}`, x, y, h, (h * 170) / 240, '0 0 170 240')
const clock = (h: number) => `<circle cx="32" cy="32" r="27" fill="#FFFDF6" ${s(3.400)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${32 + Math.sin(i * 0.5236) * 21} ${32 - Math.cos(i * 0.5236) * 21}L${32 + Math.sin(i * 0.5236) * 24} ${32 - Math.cos(i * 0.5236) * 24}" ${s(2.600)}/>`).join('')}<path d="M32 32L${32 + Math.sin(h * 0.5236) * 13} ${32 - Math.cos(h * 0.5236) * 13}" ${s(5)}/><path d="M32 32V13" stroke="#E01A3C" stroke-width="3.600" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="#2A1F18"/>`
const scarf = `<path d="M8 20h48v13H8zM12 33v20h12V33M40 33v20h12V33" fill="url(#rn-blue)" ${s()}/><path d="M18 20v13M30 20v13M42 20v13M12 44h12M40 44h12" stroke="#F5B820" stroke-width="5"/>`

export const ART: Record<string, string> = {
  ...Object.fromEntries(Object.keys(PLACES).map((k) => [`p_${k}`, pic(k)])),
  ...Object.fromEntries(Object.keys(ITEM).map((k) => [`i_${k}`, itemSvg(k)])),
  radio: art('radio', at(33, 34, 0.94, ITEM.radio)),
  gale: pic('wind', `<g transform="translate(150 120) rotate(38) scale(1.500)">${ITEM.umb}</g>`),
  free: art('free', `<path d="M8 58V14h48v44" ${s(5)}/><path d="M12 58V18h20v40z" fill="#8FC7F0"/><path d="M32 18l18 7v36l-18-3z" fill="url(#rn-wood)" ${s()}/><g transform="rotate(-8 24 40)"><rect x="4" y="30" width="34" height="20" rx="4" fill="#7CCB7F" ${s()}/><text x="21" y="46" font-size="16" font-weight="800" font-family="Arial, sans-serif" text-anchor="middle" fill="#2A1F18">0 ₾</text></g>`),
  begins: art('begins', `<path d="M4 6h56v52H4z" fill="#3B2A5E" ${s()}/><path d="M4 6h26q0 34-24 52H4zM60 6H34q0 34 24 52h2z" fill="url(#rn-red)" ${s()}/><path d="M26 34l14 8-14 8z" fill="#FFE48A" ${s()}/>`),
  what: art('what', `<path d="M8 10h48v32H34L22 56V42H8z" fill="#FFFDF6" ${s(3)}/><path d="M25 20q1-6 8-5t5 8q-2 3-5 4v3M33 35.500v.4" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`),
  team: art('team', `<g transform="translate(-2 2) scale(.56)">${scarf}</g><g transform="translate(30 2) scale(.56)">${scarf}</g><g transform="translate(14 26) scale(.6)">${scarf}</g>`, '#D8ECD3'),
  truth: art('truth', `<circle cx="32" cy="32" r="27" fill="url(#rn-leaf)" ${s(3)}/><path d="M18 33l10 11 19-23" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`),
  lie: art('lie', `${at(32, 27, 1.1, ITEM.mask)}<path d="M8 48h48" stroke="#E01A3C" stroke-width="8" stroke-linecap="round"/>`, '#F7D4DB'),
  invented: art('invented', `${cat('happy', 26, 64, 60)}<path d="M42 6q14-4 16 8t-10 12l-3 7-3-7q-11-4-9-11t9-9z" fill="#FFFDF6" ${s(2)}/><path d="M41 15l4 3 5-5 5 5" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`),
  known: art('known', `<circle cx="17" cy="24" r="9" fill="#F6CBA8" ${s()}/><circle cx="47" cy="24" r="9" fill="#F6CBA8" ${s()}/><path d="M4 56q0-20 13-20t13 20zM34 56q0-20 13-20t13 20z" fill="url(#rn-blue)" ${s()}/><path d="M24 8h16v10h-5l-3 5-3-5h-5z" fill="#FFE48A" ${s(2)}/>`),
  at8: art('at8', `${clock(8)}${at(50, 52, 0.62, note(-3, 6, 1, '#E01A3C'))}`), at8b: art('at8b', `${clock(8)}${ball(50, 50, 11)}`),
  books: art('books', `<rect x="6" y="42" width="50" height="14" rx="3" fill="url(#rn-red)" ${s()}/><rect x="11" y="28" width="46" height="14" rx="3" fill="url(#rn-gold)" ${s()}/><rect x="7" y="14" width="44" height="14" rx="3" fill="url(#rn-blue)" ${s()}/><path d="M14 21h20M18 35h22M14 49h24" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  khach: art('khach', PARTS.khach(32, 34, 0.74)),
  catgoal: pic('goal', cat('cheer', 96, 214, 120)),
  h_rain: pic('rain', [[60, 60, 20], [130, 100, -14], [200, 60, 24], [268, 96, -20], [170, 150, 10], [90, 150, -30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.100)">${ITEM.fish}</g>`).join('')),
  h_match: pic('won', cat('shades', 74, 212, 130)), h_free: pic('fishshop', `<rect x="112" y="146" width="96" height="34" rx="4" fill="#7CCB7F" ${s()}/><text x="160" y="171" font-size="25" font-weight="800" font-family="Arial, sans-serif" text-anchor="middle" fill="#2A1F18">0 ₾</text>`),
  h_bank: pic('bank', cat('shades', 160, 212, 118)), h_ate: art('h_ate', `${cat('cheer', 24, 62, 58)}<path d="M36 46h22M36 46l-5-5M36 46l-5 5M42 41v10M48 41v10M54 42v8" ${s(2.400)}/><circle cx="59" cy="46" r="3" fill="#fff" ${s(1.600)}/>`, '#EAF3FD'),
  hand: art('hand', `<path d="M20 60L16 34q0-5 5-4l4 6V10q1-6 6-6t5 6v18l12 4q6 2 5 8l-4 20z" fill="#F6CBA8" ${s(3)}/>`),
  clip: art('clip', `<path d="M20 22v24q0 10 11 10t11-10V18q0-8-8-8t-8 8v25q0 5 5 5t5-5V22" ${s(4.500)}/>`),
  cloud: art('cloud', PARTS.cloud(33, 30, 0.86, '#A8B3C4') + `<path d="M20 48l-3 8M33 48l-3 8M46 48l-3 8" stroke="#3E7FC4" stroke-width="4" stroke-linecap="round"/>`),
  bowl: art('bowl', `<path d="M6 34h52l-7 20H13z" fill="url(#rn-red)" ${s()}/><ellipse cx="32" cy="34" rx="26" ry="6" fill="#6B2333" ${s()}/>`), mercury: art('mercury', PARTS.thermo(26, 30, 14, 0.46)),
  up: art('up', `<path d="M32 6l20 24H40v28H24V30H12z" fill="url(#rn-red)" ${s(3)}/>`), down: art('down', `<path d="M32 58L12 34h12V6h16v28h12z" fill="url(#rn-blue)" ${s(3)}/>`),
  gatesoon: art('gatesoon', `<path d="M8 58V26Q32-4 56 26v32" stroke="#2A1F18" stroke-width="11"/><path d="M8 58V26Q32-4 56 26v32" stroke="#3E8E41" stroke-width="6.500"/>${PARTS.ribbon(8, 38, 48, false).replace(/scale\(1\)/, 'scale(.6)')}`), gate: art('gate', `<path d="M8 58V26Q32-4 56 26v32" stroke="#2A1F18" stroke-width="11"/><path d="M8 58V26Q32-4 56 26v32" stroke="#3E8E41" stroke-width="6.500"/><path d="M26 58l14-28 6 28" ${s(3)}/><path d="M40 30Q26 34 20 58h-6q4-30 26-32z" fill="url(#rn-gold)" ${s(2)}/>`),
  scissors: art('scissors', `<path d="M22 40L48 6M42 40L16 6" ${s(8)}/><path d="M22 40L48 6M42 40L16 6" stroke="#DCE3EA" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="48" r="9" ${s(6)}/><circle cx="46" cy="48" r="9" ${s(6)}/><circle cx="18" cy="48" r="9" stroke="#E01A3C" stroke-width="3"/><circle cx="46" cy="48" r="9" stroke="#E01A3C" stroke-width="3"/>`),
  poster: art('poster', PARTS.bill(32, 33, note(-14, 12, 1.1) + note(14, 22, 0.8, '#E01A3C'), 0.56)), calsat: art('calsat', PARTS.cal(32, 32, true, 1.1)), calsun: art('calsun', PARTS.cal(32, 32, false, 1.1)),
  stage: art('stage', `<g transform="translate(-6 -5) scale(.24)">${placeInner('concertend').replace(/<rect x="-60" y="-160"[^>]*>/, '')}</g>`), net: art('net', `<path d="M6 56V12h52v44" ${s(8)}/><path d="M6 56V12h52v44" stroke="#fff" stroke-width="5"/><path d="M12 24h40M12 36h40M12 48h40M20 16v40M32 16v40M44 16v40" stroke="#8E9AA8" stroke-width="1.800"/>`),
  board21: art('board21', PARTS.board(2, 1, 0, 1).replace('translate(160 0) scale(1)', 'translate(32 30) scale(.32)')), board12: art('board12', PARTS.board(1, 2, 0, 1).replace('translate(160 0) scale(1)', 'translate(32 30) scale(.32)')),
  typer: art('typer', `<path d="M16 6h32v22H16z" fill="#FFFDF6" ${s()}/><path d="M21 13h22M21 20h14" stroke="#8E8267" stroke-width="3"/><path d="M8 28h48l4 28H4z" fill="url(#rn-red)" ${s(3)}/><path d="M14 38h.1M24 38h.1M34 38h.1M44 38h.1M18 47h28" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`),
  seapic: pic('sea', '', '60 20 200 200'), glass: art('glass', `<path d="M14 8h36l-5 48H19z" fill="#D8ECF8" ${s(3)}/>`), glassw: art('glassw', `<path d="M14 8h36l-5 48H19z" fill="#EAF6FF" ${s(3)}/><path d="M16.500 24h31l-3.200 30H20z" fill="url(#rn-blue)"/><path d="M22 30l1.500 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  parkphoto: pic('park', `<rect x="22" y="-52" width="280" height="280" stroke="#fff" stroke-width="26"/>`),
  tailma: art('tailma', `<rect x="3" y="9" width="58" height="46" rx="14" fill="#FFE9A6" ${s(3)}/><text x="32" y="41" font-size="25" font-weight="800" font-family="Noto Sans Georgian, sans-serif" text-anchor="middle" fill="#B0102C">მა</text>`),
}
