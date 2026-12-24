// @ts-nocheck — картинки модуля «Который»: соседи дома с двенадцатью окнами, их вещи и следы, вещи «Гармошки», значки слов.
// Всё рисуется кодом из одних деталей: человек (fig) собирается из того, кто он (kind), что делает (act), что у него
// (has) и что он сделал (did). Те же люди стоят в окнах (scene.ts), на сцене «Гармошки» (folds.ts), в карточках и историях
// (storyArt.ts), поэтому ученик узнаёт их всюду. Начало координат — между ступнями, рост взрослого около 100.
import { catBody, bomboraBody } from '../../lessonkit/puppets'

export const INK = '#2A1F18'
const s = (w = 2.4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
/** Кот (тот же, что в мультиках): x, y — лапы, k — масштаб. */
export const catG = (x, y, k = 0.4, mood = 'happy', cls = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k}) translate(-80 -190)">${inner(catBody(mood))}</g></g>`
export const bomG = (x, y, k = 0.36, mood = 'happy', cls = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k}) translate(-100 -292)">${inner(bomboraBody(mood))}</g></g>`

/* ───────── вещи ───────── */
export const hat = (x, y, k = 1, c = '#8C5A31') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 0 q-1 -17 6 -17 q4 0 7 3 q3 -3 7 -3 q7 0 6 17z" fill="${c}" ${s()}/><path d="M-13 -5 q13 4 26 0 v4 q-13 4 -26 0z" fill="#E01A3C"/><path d="M-23 0 q23 8 46 0 q-3 6 -23 6 q-20 0 -23 -6z" fill="${c}" ${s()}/></g>`
const specs = (y = -80) => `<g fill="#DFF1FF" fill-opacity=".75" ${s(2.6)}><circle cx="-6.6" cy="${y}" r="5.8"/><circle cx="6.6" cy="${y}" r="5.8"/><path d="M-1 ${y} h2 M-12 ${y - 1} l-3 -2 M12 ${y - 1} l3 -2" fill="none"/></g>`
export const umbrella = (x, y, k = 1, c = '#1B5FB0') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -4 V-46" ${s(3)}/><path d="M0 -4 q0 6 5 6 q5 0 4 -5" fill="none" ${s(3)}/><path d="M-27 -42 Q-24 -68 0 -68 Q24 -68 27 -42 q-7 -6 -13.5 0 q-6.5 -6 -13.5 0 q-7 -6 -13.5 0 q-6.5 -6 -13.5 0z" fill="${c}" ${s()}/><path d="M-13.5 -42 Q-11 -60 0 -68 Q11 -60 13.5 -42" fill="none" ${s(1.6)}/></g>`
/** Сложенный зонт (найденный или забытый). */
export const umbShut = (x, y, k = 1, c = '#1B5FB0', r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0 -40 L-6 -34 L-2.5 -8 h5 L6 -34z" fill="${c}" ${s(2)}/><path d="M0 -8 V-1 q0 5 4 5 q4 0 4 -4" fill="none" ${s(2.6)}/><path d="M-4 -22 h8" stroke="#FFD23F" stroke-width="3"/></g>`
export const book = (x, y, k = 1, c = '#8E44AD') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -14 L-15 -18 V2 L0 6 L15 2 V-18z" fill="${c}" ${s()}/><path d="M0 -11 L-12 -14.5 V-1 L0 2.5 L12 -1 V-14.5z" fill="#FFFDF6"/><path d="M0 -13 V5" ${s(1.8)}/></g>`
export const bouquet = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8 -14 L0 8 L8 -14z" fill="#BFE3A8" ${s(2)}/><g ${s(1.8)}><circle cx="-8" cy="-19" r="5.5" fill="#F76C8A"/><circle cx="8" cy="-19" r="5.5" fill="#FFD23F"/><circle cx="0" cy="-25" r="5.5" fill="#fff"/><circle cx="0" cy="-16" r="5.5" fill="#E01A3C"/></g></g>`
export const vase = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${bouquet(0, -14, 1)}<path d="M-8 -20 h16 l-3 8 q5 12 -1 12 h-8 q-6 0 -1 -12z" fill="#7FC8E8" ${s(2)}/><g transform="translate(10 -12) rotate(14)"><rect width="13" height="9" rx="2" fill="#FFF3B0" ${s(1.6)}/><circle cx="3" cy="4.5" r="1.2" fill="${INK}"/></g></g>`
export const cake = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="0" rx="20" ry="4" fill="#fff" ${s(2)}/><path d="M-15 -2 V-15 h30 V-2 q-15 5 -30 0z" fill="#F7C9A0" ${s(2)}/><path d="M-15 -15 q15 -6 30 0 v5 q-4 5 -7 0 q-4 5 -8 0 q-4 5 -8 0 q-4 5 -7 0z" fill="#F76C8A" ${s(2)}/><circle cy="-21" r="3.5" fill="#E01A3C" ${s(1.8)}/></g>`
export const key = (x, y, k = 1, c = '#F5B820') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M4 0 H20 M15 0 v5 M20 0 v6" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="-2" r="6.5" fill="none" stroke="${INK}" stroke-width="6.5"/><path d="M4 0 H20 M15 0 v5 M20 0 v6" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/><circle cx="-2" r="6.5" fill="none" stroke="${c}" stroke-width="3"/></g>`
export const gift = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-16" y="-22" width="32" height="22" rx="2" fill="#F76C8A" ${s()}/><rect x="-18" y="-28" width="36" height="8" rx="2" fill="#E01A3C" ${s()}/><path d="M0 -28 V0" stroke="#FFD23F" stroke-width="5"/><path d="M0 -28 q-12 -12 -13 -3 q2 5 13 3 q11 2 13 -3 q-1 -9 -13 3z" fill="#FFD23F" ${s(2)}/></g>`
export const fish = (x, y, k = 1, c = '#7FB2E6') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M14 0 L26 -9 V9z" fill="${c}" ${s(2)}/><ellipse rx="17" ry="8.5" fill="${c}" ${s(2)}/><circle cx="-9" cy="-2" r="1.8" fill="${INK}"/><path d="M-2 -6 q4 6 0 12" fill="none" ${s(1.6)}/></g>`
export const chair = (x, y, k = 1, c = '#C98B4A') => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}" ${s()}><path d="M-15 -70 h30 v8 h-30z M-14 -62 h5 v28 h-5z M9 -62 h5 v28 h-5z"/><path d="M-19 -36 h38 v7 h-38z M-17 -29 h5 V0 h-5z M12 -29 h5 V0 h-5z"/></g>`
export const cup = (x, y, k = 1, f = 0) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7 -10 h13 v8 q0 4 -4 4 h-5 q-4 0 -4 -4z" fill="#fff" ${s(2)}/><path d="M6 -8 q5 0 4 4 q-1 3 -5 2" fill="none" ${s(2)}/><path d="M-3 -14 q${f ? 4 : -4} -4 0 -8 M3 -14 q${f ? -4 : 4} -4 0 -8" fill="none" stroke="#B08968" stroke-width="1.8" stroke-linecap="round"/></g>`
export const dog = (x, y, k = 1, { f = 0, c = '#C98B4A', hatOn = false, cls = '', nose = 0 } = {}) => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k})">
  <path class="rw-tail" d="M15 -16 q12 -2 ${f ? '14 -16' : '6 -20'}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path class="rw-tail" d="M15 -16 q12 -2 ${f ? '14 -16' : '6 -20'}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
  <path d="M-14 0 q-5 -26 6 -28 h10 q18 2 15 28z" fill="${c}" ${s()}/><path d="M-10 0 v-9 M2 0 v-9" ${s(2)}/>
  <g transform="translate(-4 ${-34 + nose})"><path d="M-12 -8 q-10 2 -8 17 q7 2 9 -7z M10 -8 q10 2 8 17 q-7 2 -9 -7z" fill="#7A4A24" ${s(2)}/><ellipse rx="13" ry="12.5" fill="${c}" ${s()}/><ellipse cy="5" rx="7.5" ry="5.5" fill="#FFF3E0"/><ellipse cy="1.5" rx="3.4" ry="2.6" fill="${INK}"/><circle cx="-5" cy="-3.5" r="1.9" fill="${INK}"/><circle cx="5" cy="-3.5" r="1.9" fill="${INK}"/><path d="M-3 7 q3 ${f ? 8 : 5} 6 0z" fill="#F2A7B0" ${s(1.4)}/>${hatOn ? hat(0, -9, 0.75) : ''}</g></g></g>`
const kitty = (x, y, k = 1, f = 0) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M13 -5 q14 0 ${f ? '11 -16' : '14 -12'}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M13 -5 q14 0 ${f ? '11 -16' : '14 -12'}" fill="none" stroke="#F08A3C" stroke-width="3.5" stroke-linecap="round"/><path d="M-14 0 q-2 -16 14 -16 q17 0 15 16z" fill="#F08A3C" ${s(2)}/><path d="M-19 -24 l2 -10 7 5 h6 l7 -5 1 10 q1 11 -11 11 q-13 0 -12 -11z" fill="#F08A3C" ${s(2)}/><circle cx="-12" cy="-22" r="1.5" fill="${INK}"/><circle cx="-2" cy="-22" r="1.5" fill="${INK}"/><path d="M-9 -18 h4 M2 -14 l2 8 M7 -14 l1 8" ${s(1.4)}/></g>`
export const notes = (x, y, f = 0, c = '#E01A3C') => `<g fill="${c}" stroke="${INK}" stroke-width="1.4" transform="translate(${x} ${y + (f ? -4 : 0)})"><path d="M0 0 a4 3 0 1 0 3 -2 v-13 l9 -2 v10 a4 3 0 1 0 2.5 2 v-17 l-14 3 v17z"/></g>`
export const zzz = (x, y, f = 0) => `<g fill="none" stroke="#1B5FB0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x} ${y + (f ? -3 : 0)})"><path d="M0 0h8l-8 8h8"/><path d="M12 -12h6l-6 6h6" stroke-width="2.4"/></g>`
export const spark = (x, y, k = 1, c = '#FFD23F') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2z" fill="${c}" ${s(1.2)}/>`
export const easel = (x, y, k = 1, pic = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 L-4 -76 M11 0 L4 -76" ${s(4)}/><rect x="-17" y="-72" width="34" height="38" rx="2" fill="#FFFDF6" ${s()}/>${pic || `<path d="M-10 -44 q6 -16 10 -4 q4 -12 10 -2" fill="none" stroke="#2E8B57" stroke-width="3" stroke-linecap="round"/><circle cx="8" cy="-62" r="4" fill="#FFD23F" ${s(1.2)}/>`}</g>`

/* ───────── человек ───────── */
const LOOK = {
  m: { k: 1, skin: '#F2C39A', hair: '#3A2412', wear: ['#3A8BE0', '#2E8B57', '#B9773A', '#5B4F86'], pants: '#4A5A7A' },
  w: { k: 0.97, skin: '#F6CBA8', hair: '#6B3A1E', wear: ['#2FA39A', '#F5B820', '#8E6FC4', '#6FA8DC'], pants: '#F6CBA8' },
  b: { k: 0.84, skin: '#F2C39A', hair: '#A5642A', wear: ['#58B368', '#F59E0B', '#4FA3D9', '#D9737F'], pants: '#3E5C8A' },
  g: { k: 0.84, skin: '#F6CBA8', hair: '#4A2A16', wear: ['#B884D6', '#F2A33A', '#5BB8C9', '#7CC36A'], pants: '#F6CBA8' },
  gm: { k: 0.94, skin: '#F3CDB0', hair: '#D9DCE2', wear: ['#7D8FC9', '#C27BA0', '#6D9E8B', '#B08968'], pants: '#F3CDB0' },
  gp: { k: 0.95, skin: '#EFC3A0', hair: '#F2F2F2', wear: ['#8A6A4A', '#5E7F6B', '#7A6A9A', '#A0614A'], pants: '#5A5A66' },
}
const ACTIVE = { door: 1, win: 1, key: 1, found: 1, buy: 1, cake: 1, cheese: 1 }
/** Человек. kind: m, w, b, g, gm, gp. o: act, has, did, f (кадр 0 или 1), c (вариант одежды), wait, seek, sad, noLegs. */
export function fig(kind, o = {}) {
  const L = LOOK[kind], f = o.f ? 1 : 0, act = o.act, has = o.has
  const fem = kind === 'w' || kind === 'g' || kind === 'gm'
  const red = has === 'dress'
  const col = red ? '#E01A3C' : L.wear[(o.c ?? 0) % 4]
  // руки: [левая, правая] — точки плеча, локтя и кисти
  let l = [-23, -46, -20, -34], r = [23, -46, 20, -34]
  if (act === 'laugh') r = [24, -48, 9, -42]
  if (act === 'sing') { l = [-26, -52, -9, -52]; r = f ? [28, -60, 38, -72] : [28, -56, 38, -64] }
  if (act === 'dance') { l = f ? [-30, -72, -26, -94] : [-32, -58, -42, -68]; r = f ? [32, -58, 42, -68] : [30, -72, 26, -94] }
  if (act === 'draw') r = f ? [26, -52, 34, -62] : [26, -50, 35, -54]
  if (act === 'news') { l = [-26, -48, -19, -50]; r = [26, -48, 19, -50] }
  if (act === 'coffee') r = f ? [28, -54, 16, -68] : [28, -52, 18, -60]
  if (act === 'stand') r = [28, -52, 25, -44]
  if (o.seek) r = [26, -66, 14, -88]
  if (o.wait) l = [-26, -52, -12, -56]
  if (has === 'umb') l = [-28, -52, -30, -62]
  if (has === 'book') l = [-26, -48, -24, -56]
  if (has === 'flow') l = [-27, -50, -28, -58]
  if (o.did === 'key') { l = [-28, -58, -36, -50]; r = [28, -58, 36, -50] }
  if (o.did === 'found') r = f ? [30, -66, 32, -88] : [30, -64, 32, -84]
  if (o.did === 'door') r = [28, -52, 34, -50]
  if (o.did === 'win') r = [28, -60, 34, -66]
  if (o.did === 'buy') r = [28, -50, 28, -58]
  if (o.did === 'cake') { l = [-24, -46, -12, -42]; r = [24, -46, 12, -42] }
  if (o.up) { l = [-28, -72, -26, -92]; r = [28, -72, 26, -92] }
  if (o.arms) [l, r] = o.arms
  const sh = -64
  const armL = limb(`M-14 ${sh} Q${l[0]} ${l[1]} ${l[2]} ${l[3]}`, L.skin, 5.5), armR = limb(`M14 ${sh} Q${r[0]} ${r[1]} ${r[2]} ${r[3]}`, L.skin, 5.5)
  const tilt = act === 'dance' ? (f ? 6 : -6) : act === 'laugh' ? (f ? -4 : 2) : act === 'sleep' || o.sleep ? 14 : 0
  const legs = o.noLegs ? '' : `${limb(`M-7 -30 V-4`, L.pants, 6)}${limb(`M7 -30 V-4`, L.pants, 6)}<ellipse cx="-9" cy="-2" rx="7" ry="3.8" fill="${INK}"/><ellipse cx="9" cy="-2" rx="7" ry="3.8" fill="${INK}"/>`
  const body = fem
    ? `<path d="M-14 -66 Q0 -72 14 -66 L${kind === 'gm' ? 24 : 22} -22 Q0 -15 -${kind === 'gm' ? 24 : 22} -22Z" fill="${col}" ${s()}/>${red ? '<path d="M-18 -30 Q0 -22 19 -30" fill="none" stroke="#FF8FA3" stroke-width="3"/>' : `<path d="M-17 -34 Q0 -27 17 -34" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`}${kind === 'gm' ? `<path d="M-15 -66 Q0 -56 15 -66 L18 -48 Q0 -34 -18 -48Z" fill="#E8D9F2" ${s(2)}/>` : ''}`
    : `<path d="M-15 -66 Q0 -72 15 -66 L16 -28 Q0 -24 -16 -28Z" fill="${col}" ${s()}/>${kind === 'b' ? `<path d="M-15 -54 H15 M-15 -44 H15" stroke="#fff" stroke-opacity=".75" stroke-width="4"/>` : kind === 'gp' ? `<path d="M0 -68 V-27" ${s(1.6)}/><path d="M-8 -68 L0 -56 L8 -68" fill="#FFFDF6" ${s(1.6)}/>` : `<path d="M-6 -69 L0 -61 L6 -69" fill="#FFFDF6" ${s(1.6)}/>`}`
  // волосы: сзади и спереди
  const H = has === 'hair' ? '#D9903A' : L.hair
  const back = kind === 'g' ? (has === 'hair' ? `<path d="M-17 -84 Q-19 -103 0 -103 Q19 -103 17 -84 Q30 -52 ${f ? 34 : 30} -16 Q20 -6 10 -20 L-10 -20 Q-20 -6 -${f ? 28 : 32} -16 Q-30 -52 -17 -84Z" fill="#D9903A" ${s()}/><path d="M-21 -64 Q-26 -40 -${f ? 21 : 25} -20 M21 -64 Q26 -40 ${f ? 27 : 23} -20" fill="none" stroke="#F2B45E" stroke-width="3" stroke-linecap="round"/>` : `<path d="M-15 -78 q-12 -10 -14 2 q-1 12 8 12 M15 -78 q12 -10 14 2 q1 12 -8 12" fill="${H}" ${s()}/>`)
    : kind === 'w' ? `<path d="M-17 -80 Q-18 -101 0 -101 Q18 -101 17 -80 L19 -64 Q10 -58 0 -60 Q-10 -58 -19 -64Z" fill="${H}" ${s()}/>`
    : kind === 'gm' ? `<circle cy="-100" r="8.5" fill="${H}" ${s()}/>` : ''
  const front = has === 'hat' && !fem ? '' : kind === 'm' ? `<path d="M-15 -82 Q-17 -98 0 -98 Q17 -98 15 -82 Q11 -92 0 -90 Q-10 -90 -15 -82Z" fill="${H}" ${s(2)}/>`
    : kind === 'b' ? `<path d="M-15 -82 Q-18 -95 -9 -96 L-7 -101 L-1 -97 L5 -102 L8 -96 Q18 -94 15 -82 Q8 -90 0 -89 Q-9 -90 -15 -82Z" fill="${H}" ${s(2)}/>`
    : kind === 'gp' ? '' : `<path d="M-15 -80 Q-16 -97 0 -97 Q16 -97 15 -80 Q6 -90 -3 -91 Q-9 -86 -15 -80Z" fill="${H}" ${s(2)}/>`
  const eyeShut = act === 'laugh' || o.laugh
  const eyes = act === 'sleep' || o.sleep ? `<path d="M-9 -79 q3 3 6 0 M3 -79 q3 3 6 0" fill="none" ${s(2)}/>`
    : eyeShut ? `<path d="M-9 -79 q3 -5 6 0 M3 -79 q3 -5 6 0" fill="none" ${s(2.2)}/>`
    : o.did === 'key' || o.sad ? `<circle cx="-5.5" cy="-79" r="2" fill="${INK}"/><circle cx="5.5" cy="-79" r="2" fill="${INK}"/><path d="M-10 -86 l6 -2.5 M10 -86 l-6 -2.5" ${s(1.8)}/>`
    : `<circle cx="-5.5" cy="-80" r="2.1" fill="${INK}"/><circle cx="5.5" cy="-80" r="2.1" fill="${INK}"/>${kind === 'w' || kind === 'g' ? `<path d="M-8 -83 l-2.5 -2 M8 -83 l2.5 -2" ${s(1.5)}/>` : ''}`
  const mouth = eyeShut ? `<path d="M-6.5 -74 h13 q0 ${f ? 10 : 8} -6.5 ${f ? 10 : 8} q-6.5 0 -6.5 -${f ? 10 : 8}z" fill="#B3202C" ${s(1.8)}/><path d="M-5 -73.5 h10 v2 h-10z" fill="#fff"/>`
    : act === 'sing' ? `<ellipse cy="-71" rx="${f ? 4.5 : 3.2}" ry="${f ? 5 : 3.5}" fill="#B3202C" ${s(1.8)}/>`
    : o.did === 'key' || o.sad ? `<path d="M-5 -70 q5 -4 10 0" fill="none" ${s(2)}/>`
    : act === 'sleep' || o.sleep ? `<ellipse cy="-71" rx="2.5" ry="${f ? 3 : 2}" fill="#B3202C" ${s(1.4)}/>`
    : `<path d="M-5 -72 q5 4.5 10 0" fill="none" ${s(2)}/>`
  const beard = kind === 'gp' ? `<path d="M-14 -78 Q-15 -58 0 -57 Q15 -58 14 -78 Q8 -72 0 -75 Q-8 -72 -14 -78Z" fill="#F2F2F2" ${s(2)}/>` : kind === 'm' ? (eyeShut ? `<path d="M-8 -75 q8 -4 16 0" fill="none" stroke="${H}" stroke-width="3.6" stroke-linecap="round"/>` : `<path d="M-8 -74 q4 -4 8 -1 q4 -3 8 1" fill="none" stroke="${H}" stroke-width="3.6" stroke-linecap="round"/>`) : ''
  const head = `<g transform="rotate(${tilt} 0 -66)">${kind === 'g' && has === 'hair' ? '' : ''}<circle cy="-80" r="15" fill="${L.skin}" ${s()}/><circle cx="-10" cy="-74" r="2.8" fill="#F2A08A" opacity=".55"/><circle cx="10" cy="-74" r="2.8" fill="#F2A08A" opacity=".55"/>${beard}${eyes}${mouth}${front}
    ${has === 'glass' ? specs() : ''}${has === 'hat' ? hat(0, -90, 0.92, kind === 'gp' ? '#4E6B8A' : '#8C5A31') : ''}${kind === 'g' && has !== 'hair' ? `<path d="M6 -96 l9 -5 v10z M6 -96 l-6 -6 -1 9z" fill="#E01A3C" ${s(1.6)}/>` : ''}${o.beret ? `<path d="M-16 -90 q2 -13 18 -12 q14 2 13 9 q-15 6 -31 3z" fill="#E01A3C" ${s(2)}/>` : ''}</g>`
  const backHair = back ? `<g transform="rotate(${tilt} 0 -66)">${back}</g>` : ''
  // вещи в руках
  const held = [
    has === 'umb' ? umbrella(-30, -58, 0.88) : '', has === 'book' ? book(-25, -56, 0.8) : '', has === 'flow' ? bouquet(-29, -60, 0.92) : '',
    act === 'coffee' ? cup(f ? 14 : 19, f ? -66 : -58, 1.05, f) : '',
    act === 'news' ? `<g transform="translate(0 ${f ? 1 : 0})"><path d="M-23 -58 L0 -54 L23 -58 V-28 L0 -23 L-23 -28z" fill="#FBF7EA" ${s()}/><path d="M0 -54 V-23" ${s(1.6)}/><path d="M-19 -51 l15 2.5 M-19 -45 l15 2.5 M-19 -38 l15 2.5 M4 -48.5 l15 -2.5 M4 -42 l15 -2.5" stroke="#8A8178" stroke-width="2.2"/><rect x="5" y="-37" width="13" height="8" fill="#9EC3E6"/></g>` : '',
    act === 'draw' ? `<path d="M${f ? 34 : 35} ${f ? -62 : -54} l9 -7" ${s(4)}/><path d="M${f ? 42 : 43} ${f ? -68 : -60} l4 -3" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>` : '',
    o.did === 'found' ? umbShut(33, f ? -86 : -82, 0.78, '#1B5FB0', 18) + spark(47, -100, 0.9) + spark(18, -104, 0.7) : '',
    o.did === 'buy' ? bouquet(30, -60, 1) : '', o.did === 'cake' ? cake(0, -40, 1) : '',
    o.seek ? `<g transform="translate(12 -88)"><circle r="8" fill="#DFF1FF" fill-opacity=".8" ${s(2.6)}/><path d="M6 6 l8 8" ${s(4)}/></g>` : '',
  ].join('')
  return `<g transform="scale(${L.k})">${backHair}${legs}${act === 'news' ? '' : ''}${body}${head}${armL}${armR}${held}${act === 'sing' ? notes(f ? -34 : -30, -86, f) + notes(24, -98, 1 - f, '#1B5FB0') : ''}${act === 'sleep' || o.sleep ? zzz(16, -98, f) : ''}${act === 'laugh' && f ? `<path d="M-24 -92 l-6 -5 M24 -92 l6 -5 M-27 -82 h-7 M27 -82 h7" ${s(2)}/>` : ''}</g>`
}
export const pet = (k, x, y, sc = 1, f = 0) => (k === 'dog' ? dog(x, y, sc, { f }) : kitty(x, y, sc, f))

/* ───────── картинки слов: портрет соседа с признаком ───────── */
const BG = { m: '#D6EAFB', w: '#FFE3D3', b: '#E2F4D9', g: '#F3E3FB', gm: '#FFF0C9', gp: '#E4E9F0' }
const card = (bg, inside, vb = '-57 -119 114 121') => { const [x, y, w, h] = vb.split(' ').map(Number); return `<svg viewBox="${vb}"><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="14" fill="${bg}"/>${inside}</svg>` }
const DO = ['laugh', 'sing', 'draw', 'dance', 'news', 'coffee', 'sit', 'stand', 'sleep'], DID = ['door', 'win', 'key', 'found', 'buy', 'cake']
/** Сосед с одним признаком — на картинку слова и на сцену «Гармошки». */
export function scenePerson(kind, attr, f = 0, o = {}) {
  const a = DO.includes(attr) ? { act: attr } : DID.includes(attr) ? { did: attr } : { has: attr }
  const p = fig(kind, { ...a, f, ...o })
  if (attr === 'sit') return `<g fill="#C98B4A" ${s()}><path d="M-27 -92 h54 v9 h-54z M-27 -76 h54 v7 h-54z M-27 -96 h7 V0 h-7z M20 -96 h7 V0 h-7z M-29 -32 h58 v8 h-58z"/></g><g transform="translate(0 -8)">${fig(kind, { act: attr, f, noLegs: true, ...o })}${limb('M-6 -26 L-15 -22 V2', LOOK[kind].pants, 6)}${limb('M6 -26 L15 -22 V2', LOOK[kind].pants, 6)}</g>`
  if (attr === 'stand') return `${p}<g fill="none" ${s(3)}><path d="M-46 -40 H46 M-46 -3 H46"/><path d="M-38 -40 V-3 M-25 -40 V-3 M-12 -40 V-3 M1 -40 V-3 M14 -40 V-3 M27 -40 V-3 M40 -40 V-3"/></g><g transform="translate(-34 -42)"><path d="M-8 0 h16 l-3 12 h-10z" fill="#C9703A" ${s(2)}/><path d="M0 0 q-8 -10 -2 -14 q4 -4 6 4 q8 -4 4 10" fill="#7CC36A" ${s(1.8)}/></g>`
  if (attr === 'draw') return p + easel(38, 0, 1)
  if (attr === 'dog' || attr === 'cat') return p + pet(attr, -30, 0, attr === 'dog' ? 1 : 1.05, f)
  if (attr === 'door') return `<g transform="translate(30 0)"><rect x="-13" y="-92" width="27" height="92" fill="#FFF3B0" ${s()}/><path d="M14 -92 L27 -100 V6 L14 0z" fill="#9A6434" ${s()}/><circle cx="22" cy="-46" r="2" fill="#FFD23F"/></g><g transform="translate(-12 0)">${p}</g>`
  if (attr === 'win') return `<g transform="translate(34 -52)"><rect x="-15" y="-40" width="32" height="46" fill="#9ED3FF" ${s(3)}/><path d="M1 -40 V6 M-15 -18 H17" ${s(2.4)}/><path d="M-10 -26 l8 -9 M5 -4 l8 -9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="-3" y="-20" width="4" height="9" rx="1" fill="#FFD23F" ${s(1.2)}/></g><g transform="translate(-12 0)">${p}</g>`
  if (attr === 'key') return `<g transform="translate(-6 0)">${p}</g><g transform="translate(28 -94)"><ellipse rx="20" ry="13" fill="#fff" ${s(2)}/><circle cx="-13" cy="16" r="3" fill="#fff" ${s(1.6)}/>${key(-6, 0, 0.8)}</g>`
  if (attr === 'umb') return `<g transform="translate(12 0)">${p}</g>`
  return p
}
const portrait = (kind, attr) => card(BG[kind], scenePerson(kind, attr, 1))

/* ───────── значки ───────── */
const plate = (bg, inside) => `<svg viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96" rx="14" fill="${bg}"/>${inside}</svg>`
const house = (x, y, k = 1, { door = 'shut', c = '#F7D9A0' } = {}) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-28" y="-42" width="56" height="42" fill="${c}" ${s(3)}/><path d="M-36 -40 L0 -72 L36 -40z" fill="#E0573A" ${s(3)}/><rect x="-21" y="-32" width="14" height="13" fill="#9ED3FF" ${s(2)}/>${door === 'shut' ? `<rect x="4" y="-28" width="16" height="28" fill="#9A6434" ${s(2)}/>` : `<rect x="4" y="-28" width="16" height="28" fill="#FFF3B0" ${s(2)}/><path d="M20 -28 L30 -32 V4 L20 0z" fill="#9A6434" ${s(2)}/>`}</g>`
const bus = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-34" y="-38" width="68" height="32" rx="7" fill="#FFD23F" ${s(3)}/><path d="M-27 -31 h13 v11 h-13z M-9 -31 h13 v11 h-13z M9 -31 h17 v11 h-17z" fill="#BEE3FF" ${s(2)}/><circle cx="-19" cy="-5" r="6" fill="#444" ${s(2)}/><circle cx="19" cy="-5" r="6" fill="#444" ${s(2)}/></g>`
export { house, bus }
const at = (x, y, k, g) => `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`
const arrow = (d) => `<path d="${d}" fill="none" stroke="#E01A3C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
const heart = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 8 C-16 -4 -8 -14 0 -6 C8 -14 16 -4 0 8z" fill="#E01A3C" ${s(1.6)}/>`

const PEOPLE = { m: ['laugh', 'news', 'stand', 'hat', 'glass', 'dog', 'door', 'win', 'buy'], w: ['sing', 'coffee', 'dance', 'dress', 'umb', 'glass', 'buy', 'cake', 'door'], b: ['draw', 'laugh', 'dog', 'flow', 'key', 'found'], g: ['dance', 'sit', 'hair', 'book', 'found', 'win'], gm: ['sit', 'cat', 'cake'], gp: ['sleep', 'hat', 'key'] }
export const ART: Record<string, string> = Object.fromEntries(Object.entries(PEOPLE).flatMap(([k, as]) => as.map((a) => [`${k}_${a}`, portrait(k, a)])))
Object.assign(ART, {
  i_which: plate('#D6EAFB', `<g ${s(3)}><rect x="6" y="24" width="38" height="50" rx="7" fill="#FFFDF6"/><rect x="56" y="24" width="38" height="50" rx="7" fill="#FFE58A"/></g><svg x="8" y="28" width="34" height="42" viewBox="-20 -102 40 50">${fig('m', { noLegs: 1 })}</svg><path d="M64 44 q4 -6 8 0 M78 44 q4 -6 8 0" fill="none" ${s(3)}/><path d="M64 53 h22 q0 13 -11 13 q-11 0 -11 -13z" fill="#B3202C" ${s(2.4)}/><path d="M34 80 q0 12 16 12 q16 0 16 -12 M34 80 v-10 M66 80 v-10" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M34 80 q0 12 16 12 q16 0 16 -12 M34 80 v-10 M66 80 v-10" fill="none" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/>`),
  i_sac: plate('#FFE9B8', `${at(34, 96, 0.72, fig('m', { has: 'hat' }))}${dog(74, 92, 0.9, { f: 1 })}`),
  i_mac: plate('#E2F4D9', `<path d="M46 14 h34 v78 h-34z" fill="#FFF3B0" ${s(3)}/><path d="M80 14 L94 6 V98 L80 92z" fill="#9A6434" ${s(3)}/>${limb('M8 66 Q26 66 40 56', '#F2C39A', 9)}${spark(26, 28, 1.5)}`),
  i_lis: plate('#F3E3FB', `<g transform="rotate(-8 50 50)"><path d="M22 34 h58 q5 0 5 5 v26 q0 5 -5 5 h-58 l-12 -18z" fill="#FFFDF6" ${s(3)}/><circle cx="22" cy="52" r="4" fill="#C98B4A" ${s(2)}/><path d="M38 60 h34" stroke="#B9AFA0" stroke-width="4" stroke-dasharray="5 6"/></g><path d="M50 30 q0 -14 -14 -16" fill="none" ${s(3)}/>`),
  i_shi: plate('#D6EAFB', `${house(56, 92, 1, { door: 'open' })}${arrow('M6 78 H40 M32 70 l9 8 -9 8')}`),
  i_ze: plate('#FFE3D3', `${chair(50, 94, 0.95)}${catG(50, 60, 0.26)}`),
  i_sadac: plate('#E2F4D9', `<path d="M10 80 q40 -18 80 0" fill="none" stroke="#58B368" stroke-width="7"/><path d="M50 78 C24 48 30 16 50 16 C70 16 76 48 50 78z" fill="#E01A3C" ${s(3)}/><circle cx="50" cy="40" r="9" fill="#fff" ${s(2.4)}/>`),
  i_many: plate('#FFF0C9', `${at(24, 92, 0.62, fig('b', { act: 'laugh', f: 1 }))}${at(76, 92, 0.62, fig('g', { up: 1, laugh: 1 }))}${at(50, 94, 0.7, fig('b', { up: 1, laugh: 1, c: 1 }))}`),
  i_neighbor: plate('#DCE6F2', `<rect x="6" y="14" width="40" height="74" fill="#F7D9A0" ${s(3)}/><rect x="54" y="14" width="40" height="74" fill="#F2B8A0" ${s(3)}/><rect x="13" y="26" width="26" height="30" fill="#FFF3B0" ${s(2)}/><rect x="61" y="26" width="26" height="30" fill="#FFF3B0" ${s(2)}/>${at(26, 78, 0.48, fig('w', { noLegs: 1, arms: [[-23, -46, -20, -34], [32, -62, 40, -78]] }))}${at(74, 78, 0.48, fig('m', { noLegs: 1, arms: [[-32, -62, -40, -78], [23, -46, 20, -34]] }))}<path d="M12 56 h28 v14 h-28z M60 56 h28 v14 h-28z" fill="#C98B4A" ${s(2)}/>`),
  cat_cheese: plate('#FFF0C9', `${catG(42, 92, 0.42, 'cheer')}<g transform="translate(76 80)"><path d="M-14 8 L12 -10 V8z" fill="#FFD23F" ${s(2.4)}/><circle cx="4" cy="2" r="2.5" fill="#E8A800"/></g>`),
  boy_noname: plate('#E2F4D9', `${at(50, 98, 0.8, fig('b', { act: 'draw', f: 1 }))}<g transform="translate(50 14)"><rect x="-26" y="-9" width="52" height="18" rx="5" fill="#FFFDF6" ${s(2.4)}/><path d="M-3 -3 q0 -4 4 -4 q5 0 4 4 q0 2 -4 4" fill="none" ${s(2.6)} transform="translate(-1 0) scale(.9)"/><circle cx="0" cy="6" r="1.6" fill="${INK}"/></g>`),
  w_opendoor: plate('#FFE3D3', `<rect x="54" y="12" width="28" height="80" fill="#FFF3B0" ${s(3)}/><path d="M82 12 L95 5 V98 L82 92z" fill="#9A6434" ${s(3)}/>${at(28, 94, 0.78, fig('w', {}))}`),
  book_love: plate('#F3E3FB', `${bomG(40, 96, 0.28, 'cheer')}${book(72, 66, 1.25)}${heart(74, 30, 1.3)}`),
  book_bought: plate('#D6EAFB', `${book(44, 62, 1.7)}<g transform="translate(70 26) rotate(12)"><rect x="-16" y="-10" width="34" height="20" rx="4" fill="#FFF3B0" ${s(2.4)}/><circle cx="-9" cy="0" r="2.5" fill="${INK}"/><path d="M-2 0 h12" ${s(2.4)}/></g>`),
  umb_lost: plate('#E4E9F0', `${umbrella(44, 78, 0.92, '#E01A3C')}<path d="M76 40 q0 -10 9 -10 q9 0 8 9 q-1 6 -8 9 v6" fill="none" ${s(4)} transform="translate(-6 4)"/><circle cx="79" cy="66" r="3" fill="${INK}"/>`),
  coffee_cold: plate('#DDF1FA', `${cup(46, 66, 2.6, 0).replace(/#B08968/g, '#DDF1FA')}<g stroke="#5AA7F0" stroke-width="3.5" stroke-linecap="round" transform="translate(78 26)"><path d="M0 -13 V13 M-11 -6.5 L11 6.5 M-11 6.5 L11 -6.5"/></g>`),
  cake_table: plate('#FFE9D9', `<path d="M12 66 h76 v8 h-76z M22 74 v22 M78 74 v22" fill="#C98B4A" ${s(3)}/>${cake(50, 64, 1.5)}`),
  key_found: plate('#FFF0C9', `${key(34, 52, 2)}${spark(78, 26, 1.5)}${spark(26, 24, 1.1)}`),
  friend_late: plate('#E4E9F0', `<circle cx="70" cy="32" r="20" fill="#fff" ${s(3)}/><path d="M70 32 V20 M70 32 h9" ${s(3)}/>${bomG(32, 96, 0.27, 'think')}`),
  bus_late: plate('#D6EAFB', `${bus(58, 56, 0.86)}<path d="M8 62 h84" ${s(3)}/>${bomG(22, 98, 0.18, 'think')}`),
  house_old: plate('#DFF0D8', `${house(50, 92, 1.15, { c: '#D8C7A5' })}<path d="M30 52 l6 8 -5 6 M68 60 l-5 6 6 6" fill="none" ${s(1.8)}/><path d="M70 22 l14 -8 M74 32 h14" stroke="#9A8" stroke-width="2.5"/>`),
  chair_cat: plate('#FFE3D3', `${chair(44, 96, 1)}${catG(44, 62, 0.3, 'sleep')}`),
  cafe_sea: plate('#D9F1FB', `<rect y="66" x="2" width="96" height="32" rx="12" fill="#5AA7F0"/><path d="M6 76 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#fff" stroke-width="3"/><rect x="24" y="34" width="50" height="34" fill="#FFF3D6" ${s(3)}/><path d="M18 34 h62 l-6 -14 h-50z" fill="#E01A3C" ${s(3)}/><path d="M34 20 l-4 14 M50 20 v14 M66 20 l4 14" stroke="#fff" stroke-width="4"/>${cup(49, 56, 1.2, 0)}`),
  city_small: plate('#FFF0C9', `${house(26, 88, 0.42)}${house(52, 82, 0.5, { c: '#CFE8FF' })}${house(78, 88, 0.42, { c: '#F2B8A0' })}<circle cx="50" cy="24" r="9" fill="#FFD23F" ${s(2)}/>`),
  kids_yard: plate('#DFF0D8', `<rect x="2" y="70" width="96" height="28" rx="12" fill="#9ED98A"/>${at(28, 90, 0.66, fig('b', { up: 1, laugh: 1 }))}${at(70, 90, 0.66, fig('g', { act: 'dance', f: 1 }))}<circle cx="50" cy="52" r="8" fill="#E01A3C" ${s(2)}/>`),
  neighbors_bench: plate('#DCE6F2', `<rect x="8" y="66" width="84" height="8" rx="3" fill="#C98B4A" ${s(3)}/><path d="M18 74 v18 M82 74 v18" ${s(4)}/>${at(28, 88, 0.6, fig('gm', { noLegs: 1 }))}${at(52, 88, 0.6, fig('gp', { noLegs: 1 }))}${at(76, 88, 0.6, fig('w', { noLegs: 1 }))}`),
  dogs_three: plate('#FFE9B8', `${dog(24, 88, 0.9)}${dog(74, 88, 0.9, { f: 1, c: '#8A8F98' })}${dog(50, 94, 1, { c: '#F0E0C8' })}`),
  singer_daily: plate('#FFE3D3', `${at(36, 96, 0.8, fig('w', { act: 'sing', f: 1 }))}<rect x="62" y="24" width="30" height="30" rx="4" fill="#fff" ${s(2.4)}/><path d="M62 33 h30" ${s(2.4)}/><path d="M67 40 h4 M75 40 h4 M83 40 h4 M67 47 h4 M75 47 h4 M83 47 h4" stroke="#E01A3C" stroke-width="3"/>`),
  cat_kitchen: plate('#FFF0C9', `<rect x="54" y="38" width="38" height="50" rx="4" fill="#fff" ${s(3)}/><circle cx="73" cy="66" r="10" fill="#FFB35A" ${s(2)}/>${fish(73, 30, 0.75)}${catG(30, 92, 0.38, 'cheer')}`),
  gift_whose: plate('#FFE3EA', `${gift(50, 84, 1.7)}<path d="M50 22 m-6 -4 q0 -8 7 -8 q8 0 7 7 q-1 5 -7 7 v4" fill="none" ${s(3.5)}/>`),
  yard_yes: plate('#E2F4D9', `${bomG(50, 98, 0.3, 'cheer')}`),
  tree_cat: plate('#D9F1FB', `<path d="M58 98 V40" stroke="${INK}" stroke-width="14"/><path d="M58 98 V40 M58 62 H24" stroke="#9A6434" stroke-width="9"/><circle cx="62" cy="28" r="26" fill="#7CC36A" ${s(3)}/>${catG(28, 60, 0.24)}`),
  // герои вариантов в историях
  s_luka: plate('#D6EAFB', at(50, 100, 0.86, fig('m', { act: 'laugh', f: 1 }))), s_singer: plate('#FFE3D3', at(50, 100, 0.86, fig('w', { act: 'sing', f: 1 }))), s_gm: plate('#FFF0C9', at(50, 100, 0.86, fig('gm'))),
  s_cat: plate('#E4E9F0', catG(50, 96, 0.44)), s_boy: plate('#E2F4D9', at(50, 100, 0.92, fig('b'))), s_gp: plate('#E4E9F0', at(50, 100, 0.86, fig('gp'))), s_bom: plate('#FFE9B8', bomG(50, 98, 0.3)),
  s_blackdog: plate('#D6EAFB', `${at(34, 98, 0.8, fig('m', { c: 1 }))}${dog(76, 94, 0.95, { c: '#3A3A44' })}`), s_blackcat: plate('#FFE3D3', `${at(34, 98, 0.8, fig('w', { c: 1 }))}<g transform="translate(74 94) scale(1.15)">${kitty(0, 0).replace(/#F08A3C/g, '#3A3A44')}</g>`),
  s_hatman: plate('#E4E9F0', at(50, 104, 0.86, fig('m', { has: 'hat', c: 2 }))), s_nohat: plate('#FFE9B8', `${at(42, 100, 0.82, fig('m', { c: 1 }))}<g opacity=".45">${hat(74, 32, 0.9)}</g>${arrow('M62 20 l24 22')}`),
  s_red: plate('#FFE3D3', at(50, 100, 0.86, fig('w', { has: 'dress' }))), s_glass: plate('#E2F4D9', at(50, 100, 0.86, fig('w', { has: 'glass' }))),
  s_flowers: plate('#E2F4D9', vase(50, 88, 1.7)), s_bag: plate('#FFE3EA', `<path d="M22 42 h56 l5 46 h-66z" fill="#C9703A" ${s(3)}/><path d="M36 42 q0 -22 14 -22 q14 0 14 22" fill="none" ${s(4)}/>`),
  s_roof: plate('#D9F1FB', `<path d="M4 90 L50 48 L96 90z" fill="#E0573A" ${s(3)}/>${catG(50, 56, 0.28)}`), s_oncake: plate('#FFE3EA', cake(50, 72, 2)), s_table: plate('#FFE9D9', `<path d="M12 60 h76 v8 h-76z M22 68 v26 M78 68 v26" fill="#C98B4A" ${s(3)}/>${catG(50, 60, 0.26)}`),
  s_bus: plate('#D6EAFB', bus(50, 74, 1.15)), s_park: plate('#DFF0D8', `<circle cx="34" cy="40" r="20" fill="#7CC36A" ${s(3)}/><path d="M34 58 v32" ${s(6)}/><circle cx="72" cy="50" r="15" fill="#58B368" ${s(3)}/><path d="M72 64 v26" ${s(5)}/>`), s_home: plate('#FFF0C9', house(50, 90, 1.15)),
  s_sea: plate('#D9F1FB', `<circle cx="72" cy="28" r="12" fill="#FFD23F" ${s(2)}/><path d="M4 56 q11 -8 23 0 t23 0 t23 0 t23 0 v38 h-92z" fill="#5AA7F0" ${s(2.4)}/>`), s_station: plate('#E4E9F0', `<rect x="14" y="30" width="72" height="50" rx="10" fill="#58B368" ${s(3)}/><path d="M24 40 h22 v16 h-22z M54 40 h22 v16 h-22z" fill="#BEE3FF" ${s(2)}/><path d="M6 92 h88" ${s(4)}/>`),
  s_treechair: plate('#DFF0D8', `<path d="M76 96 V40" ${s(8)}/><circle cx="74" cy="30" r="22" fill="#7CC36A" ${s(3)}/>${chair(34, 94, 0.72)}${catG(34, 68, 0.2)}`), s_balcony: plate('#D6EAFB', at(50, 96, 0.86, scenePerson('gp', 'stand'))),
  s_hatdog: plate('#D9F1FB', dog(48, 94, 1.5, { c: '#3A3A44', hatOn: true, f: 1 })), s_bench: plate('#DFF0D8', `<rect x="10" y="54" width="80" height="9" rx="3" fill="#C98B4A" ${s(3)}/><path d="M20 63 v26 M80 63 v26" ${s(5)}/>`),
})
