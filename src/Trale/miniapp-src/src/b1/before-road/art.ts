// Объёмные картинки модуля «Дорога» (по образцу city/foodArt.ts и a2/plans-directions/art.ts): ключ → SVG 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тёплая тень. id градиентов — с префиксом br-.
// Направления (вверх, вниз, внутрь, наружу, через) — картинки «Туда и обратно» (A2), чтобы ученик узнавал их сразу;
// метка «в пути, подолгу» — волна, «дошёл, сделал» — вспышка (как рамки стрелок в «Поезде по Грузии»).
import { ART as PD } from '../../a2/plans-directions/art'

const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const DEFS =
  lin('br-red', [[0, '#F0504A'], [1, '#A8261E']]) + lin('br-red2', [[0, '#B8322A'], [1, '#7A1A14']]) +
  lin('br-blue', [[0, '#4C8FDB'], [1, '#1B4F94']]) + lin('br-cream', [[0, '#FFF6E2'], [1, '#EAD7AE']]) +
  lin('br-wall', [[0, '#FFF3DC'], [1, '#E2C38E']]) + lin('br-roof', [[0, '#E86A4A'], [1, '#A8361E']]) +
  lin('br-glass', [[0, '#CFEAFB'], [1, '#7FB8E6']]) + lin('br-sea', [[0, '#3C8DD6'], [1, '#174F93']]) +
  lin('br-sky', [[0, '#BFE3F7'], [1, '#FFF1D6']]) + lin('br-grass', [[0, '#9BD17A'], [1, '#4E9A45']]) +
  lin('br-steel', [[0, '#E6EDF3'], [1, '#8C9CAB']]) + lin('br-dark', [[0, '#4A4F57'], [1, '#22252A']]) +
  lin('br-paper', [[0, '#FFFFFF'], [1, '#E9E2D2']]) + lin('br-mtn', [[0, '#9AA9B8'], [1, '#5E6E80']]) +
  rad('br-gold', [[0, '#FFE680'], [0.6, '#F5B820'], [1, '#C98A0C']]) + rad('br-sun', [[0, '#FFF3B0'], [0.5, '#FFB347'], [1, '#F06A3A']])
const art = (name: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="br-${name}"><defs>${DEFS}</defs>${body}</svg>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".2"/>`

/** Маленький паровозик (вид сбоку, чуть сверху): x, y — левый нижний угол, k — масштаб. */
export const loco = (x: number, y: number, k = 1, lit = false) => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M2 -6h38v4H2z" fill="#2A1F18"/>
  <path d="M4 -24h20v18H4z" fill="url(#br-red)" stroke="#7A1A14" stroke-width="1.3"/>
  <path d="M2 -28h24v5H2z" fill="url(#br-red2)" stroke="#5A120E" stroke-width="1.1"/>
  <path d="M8 -21h12v8H8z" fill="${lit ? 'url(#br-gold)' : 'url(#br-glass)'}" stroke="#7A1A14" stroke-width="1.1"/>
  <path d="M24 -18h16a4 4 0 0 1 4 4v8H24z" fill="url(#br-blue)" stroke="#123F78" stroke-width="1.3"/>
  <path d="M31 -24h6v6h-6z" fill="url(#br-dark)" stroke="#15100A" stroke-width="1"/><path d="M29.5 -26h9v3h-9z" fill="#2A1F18"/>
  <circle cx="44" cy="-12" r="2.2" fill="url(#br-gold)" stroke="#8A5A0C" stroke-width=".8"/>
  <path d="M6 -22h10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
  ${[10, 22, 35].map((cx) => `<circle cx="${cx}" cy="-4" r="4.6" fill="url(#br-dark)" stroke="#15100A" stroke-width="1"/><circle cx="${cx}" cy="-4" r="1.6" fill="#C9CED6"/>`).join('')}
</g>`
/** Вагон: x, y — левый нижний угол. */
export const car = (x: number, y: number, k = 1, lit = false, col = 'br-red') => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M0 -6h36v3H0z" fill="#2A1F18"/>
  <path d="M1 -24h34a3 3 0 0 1 3 3v15H-2v-15a3 3 0 0 1 3-3z" fill="url(#${col})" stroke="#5A120E" stroke-width="1.2"/>
  <path d="M-1 -27h38l-2 3H1z" fill="#3A2A22"/>
  ${[3, 14, 25].map((wx) => `<path d="M${wx} -20h8v7h-${8}z" fill="${lit ? 'url(#br-gold)' : 'url(#br-glass)'}" stroke="#5A120E" stroke-width=".9"/>`).join('')}
  <path d="M2 -9h32" stroke="#FFF6E2" stroke-width="1.4" opacity=".7"/>
  ${[7, 29].map((cx) => `<circle cx="${cx}" cy="-4" r="3.6" fill="url(#br-dark)" stroke="#15100A" stroke-width="1"/>`).join('')}
</g>`
const rails = (y: number) => `<path d="M0 ${y}h64" stroke="#6B5A48" stroke-width="2"/><path d="M0 ${y + 3}h64" stroke="#6B5A48" stroke-width="2"/>${[4, 14, 24, 34, 44, 54].map((x) => `<path d="M${x} ${y - 1}v6" stroke="#8A6A48" stroke-width="2.4"/>`).join('')}`
const steam = (x: number, y: number) => `<g opacity=".92"><circle cx="${x}" cy="${y}" r="4.5" fill="#fff" stroke="#C9CED6" stroke-width="1"/><circle cx="${x + 6}" cy="${y - 6}" r="5.5" fill="#fff" stroke="#C9CED6" stroke-width="1"/><circle cx="${x + 14}" cy="${y - 9}" r="4" fill="#fff" stroke="#C9CED6" stroke-width="1"/></g>`

// метки «в пути» (волна) и «дошёл» (вспышка) — в левом верхнем углу
const WAVE = `<g transform="translate(1 1)"><circle cx="10" cy="10" r="9.5" fill="url(#br-paper)" stroke="#7A6B52" stroke-width="1.4"/><path d="M3.5 10.5q2.2-4 4.4 0t4.4 0 4.4 0" stroke="#1B5FB0" stroke-width="2.2" stroke-linecap="round"/></g>`
const FLASH = `<g transform="translate(1 1)"><path d="M10 0l2.6 6.4L19.5 6l-5 4.6 3.4 6.4-6.6-2.8L7 19.6l.4-7-6.4-2.6 6.8-1.6z" fill="url(#br-gold)" stroke="#A8780A" stroke-width="1.2" stroke-linejoin="round"/></g>`
const withBadge = (svg: string, b: string) => svg.replace(/<\/svg>\s*$/, `${b}</svg>`)

const TRAIN = art('train', `<rect x="0" y="0" width="64" height="64" fill="none"/>` + shadow(32, 56, 28) + rails(50) + car(2, 50, 0.62) + loco(24, 50, 0.88) + steam(52, 14))
const WAGON = art('wagon', shadow(32, 58, 26) + rails(52) + car(8, 52, 1.32))
const STATION = art('station', shadow(32, 58, 28) +
  `<path d="M6 26h52v30H6z" fill="url(#br-wall)" stroke="#A88350" stroke-width="1.2"/><path d="M2 27l30-17 30 17z" fill="url(#br-roof)" stroke="#8A2C18" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<circle cx="32" cy="21" r="5" fill="url(#br-paper)" stroke="#7A6B52" stroke-width="1.2"/><path d="M32 18v3l2 1.4" stroke="#15100A" stroke-width="1.2" stroke-linecap="round"/>` +
  `<path d="M26 38a6 6 0 0 1 12 0v18H26z" fill="url(#br-dark)" stroke="#2A1F18" stroke-width="1.1"/>` +
  `<path d="M10 34h10v10H10zM44 34h10v10H44z" fill="url(#br-glass)" stroke="#8A5424" stroke-width="1.2"/><path d="M15 34v10M49 34v10" stroke="#8A5424" stroke-width="1"/>` +
  `<path d="M2 56h60" stroke="#6B5A48" stroke-width="2.4"/>`)
const TICKET = art('ticket', shadow(32, 56, 22) +
  `<g transform="rotate(-10 32 32)"><path d="M8 18h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8z" fill="url(#br-cream)" stroke="#A88350" stroke-width="1.3"/>` +
  `<path d="M40 18v24" stroke="#A88350" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M13 24h22M13 30h16M13 36h20" stroke="#C4472C" stroke-width="2" stroke-linecap="round"/>` +
  `<g transform="translate(44 26) scale(.3)">${'<path d="M0 22h36v3H0z" fill="#2A1F18"/><path d="M2 4h26v18H2z" fill="#E01A3C"/><path d="M28 10h10v12H28z" fill="#1B5FB0"/>'}</g></g>`)
const ROAD = art('road', `<path d="M0 0h64v40H0z" fill="url(#br-sky)"/><path d="M0 30l14-12 10 8 14-16 12 10 14-8v18H0z" fill="url(#br-mtn)"/><path d="M36 10l2 3-4 1z" fill="#fff"/>` +
  `<path d="M0 34h64v30H0z" fill="url(#br-grass)"/><path d="M24 64c2-10 12-14 10-22s-2-8 0-8h4c-2 2 0 4 2 8 4 9-6 12-4 22z" fill="#B9A27E" stroke="#7A6B52" stroke-width="1"/>` +
  `<path d="M32 62c1-5 4-8 3-14" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3"/>`)
// доехал: табличка станции и флажок у моря
const ARRIVE = art('arrive', `<path d="M0 0h64v64H0z" fill="url(#br-sky)"/><path d="M0 44h64v20H0z" fill="url(#br-sea)"/><path d="M4 50q4-3 8 0t8 0M30 56q4-3 8 0t8 0" stroke="#fff" stroke-width="1.6" opacity=".7"/>` +
  `<circle cx="50" cy="16" r="7" fill="url(#br-sun)"/>` + rails(42) + car(2, 42, 0.6) + loco(22, 42, 0.62) +
  `<path d="M52 42V20" stroke="#5A4735" stroke-width="2.4" stroke-linecap="round"/><path d="M52 20l10 4-10 4z" fill="#E01A3C" stroke="#8A1A14" stroke-width="1"/>`)
// приехал сюда, к нам: поезд едет на зрителя, у платформы машет Нино
const COME = art('come', `<path d="M0 0h64v64H0z" fill="url(#br-sky)"/><path d="M0 34h64v30H0z" fill="url(#br-grass)"/>` +
  `<path d="M28 34h8l14 30H14z" fill="#B9A27E"/><path d="M30 34l-8 30M34 34l8 30" stroke="#6B5A48" stroke-width="2"/>` +
  `<g transform="translate(32 44)"><path d="M-11 0h22v-14a4 4 0 0 0-4-4h-14a4 4 0 0 0-4 4z" fill="url(#br-red)" stroke="#5A120E" stroke-width="1.3"/><path d="M-7 -14h14v7h-14z" fill="url(#br-glass)" stroke="#5A120E" stroke-width="1"/><circle cx="-6" cy="-3" r="2" fill="url(#br-gold)"/><circle cx="6" cy="-3" r="2" fill="url(#br-gold)"/>${steam(2, -24)}</g>` +
  `<g transform="translate(53 50)"><path d="M-5 10V2a5 5 0 0 1 10 0v8z" fill="#E01A3C" stroke="#8A1A14" stroke-width="1"/><circle cx="0" cy="-5" r="4.5" fill="#F6D3B0" stroke="#A8703C" stroke-width="1"/><path d="M-4.6 -6q0-5 4.6-5t4.6 5q-2-3-4.6-3t-4.6 3z" fill="#3A2412"/><path d="M4 0l6-9" stroke="#F6D3B0" stroke-width="2.6" stroke-linecap="round"/></g>`)
// вернулся: дугой обратно к дому
const HOME = `<path d="M8 34h22v22H8z" fill="url(#br-wall)" stroke="#A88350" stroke-width="1.2"/><path d="M4 35l15-13 15 13z" fill="url(#br-roof)" stroke="#8A2C18" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 44h6v12h-6z" fill="url(#br-dark)"/>`
const BACK = art('back', shadow(32, 58, 26) + HOME +
  `<g stroke-linecap="round" stroke-linejoin="round"><path d="M56 44C58 14 30 8 24 24" stroke="#123F78" stroke-width="9"/><path d="M56 44C58 14 30 8 24 24" stroke="#1B5FB0" stroke-width="6"/><path d="M16 20l8 10 8-8z" fill="#1B5FB0" stroke="#123F78" stroke-width="2"/></g>`)
const BACK_GOING = withBadge(art('back_going', shadow(32, 58, 26) + HOME +
  `<g stroke-linecap="round"><path d="M58 46q-4-6 0-12t0-12q-8-12-26 4" stroke="#1B5FB0" stroke-width="5" stroke-dasharray="1 9"/><path d="M26 28l-4 8 9-1z" fill="#1B5FB0"/></g>`), WAVE)
const YES = art('yes', `<circle cx="32" cy="32" r="24" fill="url(#br-grass)" stroke="#2C6E30" stroke-width="1.4"/><path d="M20 32l8 9 16-18" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)
const NO = art('no', `<circle cx="32" cy="32" r="24" fill="url(#br-red)" stroke="#7A1A14" stroke-width="1.4"/><path d="M22 22l20 20M42 22l-20 20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`)

export const ART: Record<string, string> = {
  train: TRAIN, wagon: WAGON, station: STATION, ticket: TICKET, road: ROAD, arrive: withBadge(ARRIVE, FLASH),
  come_here: COME, back: withBadge(BACK, FLASH), back_going: BACK_GOING, yes: YES, no: NO, yesterday: PD.badge_p,
  go_there: withBadge(PD.d_there, WAVE), go_here: withBadge(PD.d_here, WAVE),
  // в пути (волна) и дошёл (вспышка)
  up: withBadge(PD.d_up, WAVE), down: withBadge(PD.d_down, WAVE), in: withBadge(PD.d_in, WAVE), out: withBadge(PD.d_out, WAVE), over: withBadge(PD.d_over, WAVE),
  up_done: withBadge(PD.d_up, FLASH), down_done: withBadge(PD.d_down, FLASH), in_done: withBadge(PD.d_in, FLASH), out_done: withBadge(PD.d_out, FLASH), over_done: withBadge(PD.d_over, FLASH),
  in_here: PD.d_in_h, out_here: PD.d_out_h, bridge: PD.bridge, stairs: PD.stairs,
}
/** Метки для механик и мультиков: «в пути, подолгу» и «дошёл». */
export const BADGES = { wave: WAVE, flash: FLASH }
export const ICON_DEFS = DEFS
