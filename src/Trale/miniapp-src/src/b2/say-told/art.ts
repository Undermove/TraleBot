// Объёмные картинки модуля «Он сказал, что…» (по образцу city/foodArt.ts; стиль — план B1, раздел 4.8): ключ → SVG-строка 64×64.
// THINGS — вещи (их же рисуют холсты и кадры историй), ART — картинки слов: кто говорит (голова), что (облачко) и как передано:
// красная прищепка — слово в слово (-ო), книга и очки — своими словами (რომ). id градиентов — с префиксом st-.
import { FOOD_ART, art, lin, rad, shadow } from '../../city/foodArt'

const INK = '#2A1F18', RED = '#E01A3C', SUN = '#FFD23F', NAVY = '#1B5FB0', GREEN = '#2E8B57', FUR = '#E6AE78', GREY = '#9AA0A6', SKIN = '#F6CBA8', CREAM = '#FDF6EA', PINK = '#F2A7B0'
const Lw = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(2.2), l = Lw(1.6)
const box = (inner: string) => `<svg viewBox="0 0 64 64">${inner}</svg>`
const at = (x: number, y: number, s: number, inner: string, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''} scale(${s})">${inner}</g>`
/** Чужая картинка 64×64 (вещь) внутри своей: центр (x, y), размер w. */
const put = (svg: string, x: number, y: number, w: number) => svg.replace('<svg ', `<svg x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" `)

/* ── головы, центр (0,0), радиус около 14 ── */
const eyes = (dx = 5, y = -1, r = 1.9) => `<circle cx="${-dx}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${dx}" cy="${y}" r="${r}" fill="${INK}"/>`
const smile = `<path d="M-4 6q4 4 8 0" fill="none" ${l}/>`, open = `<path d="M-4.500 5q4.500 8 9 0z" fill="#A01530" ${l}/>`, oh = `<ellipse cy="7" rx="3" ry="3.800" fill="#A01530" ${l}/>`
export const HEAD = {
  cat: (m = smile) => `<path d="M-13-4L-11-17L-3-11z M13-4L11-17L3-11z" fill="${GREY}" ${L}/><ellipse rx="14.500" ry="12.500" fill="${GREY}" ${L}/><path d="M0-12v4M-4-11l1 3M4-11l-1 3" ${l} stroke="#6E747B"/>${eyes(5.5, -1, 2)}<path d="M-2 2.500h4l-2 2z" fill="${PINK}"/>${m}<path d="M-14 2l-6-1M-14 5l-6 2M14 2l6-1M14 5l6 2" stroke="${INK}" stroke-width="1"/>`,
  bom: (m = smile) => `<circle cx="-10" cy="-10" r="4.800" fill="#C98B4A" ${L}/><circle cx="10" cy="-10" r="4.800" fill="#C98B4A" ${L}/><ellipse rx="14" ry="12.500" fill="${FUR}" ${L}/><ellipse cy="5" rx="7" ry="5.500" fill="${CREAM}"/>${eyes(5.5, -2)}<ellipse cy="2" rx="2.200" ry="1.600" fill="${INK}"/>${m}<path d="M-10 11q10 7 20 0l1 5q-11 7-22 0z" fill="${RED}" ${l}/>`,
  nino: (m = smile) => `<path d="M-15 12Q-19-16 0-16Q19-16 15 12z" fill="#3A2412" ${L}/><circle r="12" fill="${SKIN}" ${L}/><path d="M-12-2Q-11-13 0-12Q11-13 12-2Q6-8 1-8Q-6-8-12-2z" fill="#3A2412"/>${eyes(4.6, 0, 1.8)}${m}<circle cx="-7.500" cy="4" r="2" fill="${RED}" opacity=".3"/><circle cx="7.500" cy="4" r="2" fill="${RED}" opacity=".3"/>`,
  gran: (m = smile) => `<circle cy="-15" r="6" fill="#B9C2CC" ${L}/><circle r="13" fill="#B9C2CC" ${L}/><circle cy="1" r="11" fill="${SKIN}" ${L}/><path d="M-11-2Q-8-11 0-11Q8-11 11-2Q4-7 0-7Q-4-7-11-2z" fill="#B9C2CC"/>${eyes(4.4, 1, 1.7)}${m}<circle cx="-7" cy="5" r="2" fill="${RED}" opacity=".3"/><circle cx="7" cy="5" r="2" fill="${RED}" opacity=".3"/>`,
  tell: (m = '') => `<path d="M-13 2q-3-15 13-15t13 15z" fill="#E8E3DA" ${L}/><circle r="12" cy="1" fill="${SKIN}" ${L}/><path d="M-12-3Q-6-9 0-8Q6-9 12-3Q10-12 0-12Q-10-12-12-3z" fill="#E8E3DA"/><circle cx="-5" cy="0" r="4.300" fill="#EAF6FF" ${l}/><circle cx="5" cy="0" r="4.300" fill="#EAF6FF" ${l}/><path d="M-.700 0h1.400" ${l}/>${eyes(5, 0, 1.5)}<path d="M-8 8q4-5 8-1q4-4 8 1q-4 3-8 0q-4 3-8 0z" fill="#E8E3DA" ${l}/>${m}`,
  par: (m = '') => `<path d="M-3-13q-4-8-8-6q3 3 4 8z M1-14q1-8 6-8q-2 4-1 8z" fill="${SUN}" ${l}/><path d="M-13 13Q-17-13 0-14Q17-13 13 13z" fill="#3BAA5C" ${L}/><circle cx="-5" cy="-3" r="4.600" fill="#fff" ${l}/><circle cx="5" cy="-3" r="4.600" fill="#fff" ${l}/>${eyes(4.4, -2.6, 1.9)}<path d="M-4.500 2q4.500-4 9 0q0 6-4.500 8q-4.500-2-4.500-8z" fill="#F5A623" ${l}/>${m}`,
}
/** Прищепка-хвостик: o — красная, tko — синяя, metki — золотая. */
export const PIN_FILL = { o: RED, tko: NAVY, metki: '#F5B820' }
const pin = (x: number, y: number, c: string, s = 1, rot = 18) => at(x, y, s, `<path d="M-5-10h4v9l-1 2 1 9h-4z M5-10h-4v9l1 2-1 9h4z" fill="${c}" ${l}/><path d="M-6-1h12" ${Lw(2)}/>`, rot)

/* ── вещи ── */
const bread = FOOD_ART.bread, khach = FOOD_ART.khach
const clock = (h: number) => { const a = (h / 12) * Math.PI * 2; return box(`${shadow()}<circle cx="32" cy="33" r="24" fill="${NAVY}" ${L}/><circle cx="32" cy="33" r="18.500" fill="#FFFDF4" ${L}/>${[0, 1, 2, 3].map((i) => `<circle cx="${32 + Math.sin((i * Math.PI) / 2) * 14.500}" cy="${33 - Math.cos((i * Math.PI) / 2) * 14.500}" r="1.600" fill="${INK}"/>`).join('')}<path d="M32 33V21M32 33L${32 + Math.sin(a) * 9} ${33 - Math.cos(a) * 9}" stroke="${RED}" stroke-width="3.400" stroke-linecap="round"/><circle cx="32" cy="33" r="2.400" fill="${INK}"/><path d="M14 12l6 5M50 12l-6 5" ${Lw(4)}/>`) }
const fishBody = `<path d="M6 32Q22 12 42 28L58 18Q53 32 58 46L42 36Q22 52 6 32z" fill="url(#sd-fish)" ${L}/><path d="M22 23q6 9 0 18" fill="none" ${l}/><circle cx="15" cy="30" r="2.600" fill="${INK}"/><path d="M28 28q4 4 0 8M34 28q4 4 0 7" fill="none" stroke="#5B86AF" stroke-width="1.600"/>`
const fish = art('sd-f', lin('sd-fish', [[0, '#BFE0F7'], [100, '#5FA0D6']]), shadow(32, 55, 20) + fishBody)
const ban = `<circle cx="32" cy="32" r="26" fill="none" stroke="${RED}" stroke-width="6"/><path d="M14 14L50 50" stroke="${RED}" stroke-width="6"/>`
const doorFrame = `<path d="M12 60V6h40v54z" fill="#7B4A21" ${L}/><path d="M17 60V11h30v49z" fill="#8FD0F5" ${L}/>`
export const THINGS: Record<string, string> = {
  bread, khach, khinkali: FOOD_ART.khinkali, tea: FOOD_ART.tea, milk: FOOD_ART.milk, fish,
  nofish: box(`<g opacity=".9">${put(fish, 32, 32, 44)}</g>${ban}`),
  cake: box(`${shadow(32, 58, 25)}<path d="M8 38h48v16q-24 8-48 0z" fill="#F7E3C0" ${L}/><path d="M8 38q0-7 24-7t24 7q0 4-4 4t-4 4-5 0-6-3-6 5-6-2-6-1-6 0-3-4-4-4z" fill="#F48FA4" ${L}/><path d="M32 31V16" stroke="#fff" stroke-width="4"/><path d="M32 31V16" stroke="${RED}" stroke-width="4" stroke-dasharray="3 3"/><path d="M32 5q5 6 0 11q-5-5 0-11z" fill="${SUN}" ${l}/><circle cx="18" cy="34" r="3.400" fill="${RED}" ${l}/><circle cx="46" cy="34" r="3.400" fill="${RED}" ${l}/>`),
  blanket: box(`${shadow()}<path d="M10 20q22-10 44 0v32q-22 8-44 0z" fill="${RED}" ${L}/><path d="M10 31q22-9 44 0M10 42q22-9 44 0M24 16v39M40 16v39" fill="none" stroke="#FFD9A0" stroke-width="3"/><path d="M10 52v6M17 54v6M25 56v5M32 56v6M39 56v5M47 54v6M54 52v6" ${l}/>`),
  calendar: box(`${shadow()}<rect x="10" y="12" width="44" height="44" rx="6" fill="#FFFDF4" ${L}/><path d="M10 26V18q0-6 6-6h32q6 0 6 6v8z" fill="${RED}" ${L}/><path d="M20 7v9M44 7v9" ${Lw(4)}/><path d="M20 41h18M32 34l8 7-8 7" fill="none" stroke="${NAVY}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  clock3: clock(3), clock8: clock(8),
  house: box(`${shadow(32, 59, 25)}<path d="M13 30h38v28H13z" fill="#F7E3C0" ${L}/><path d="M6 33L32 9l26 24z" fill="${RED}" ${L}/><rect x="27" y="41" width="11" height="17" fill="#7B4A21" ${l}/><rect x="17" y="37" width="8" height="8" fill="${SUN}" ${l}/><rect x="40" y="37" width="8" height="8" fill="${SUN}" ${l}/>`),
  phone: box(`${shadow()}<path d="M12 30h40l5 24q-25 7-50 0z" fill="${GREEN}" ${L}/><circle cx="32" cy="42" r="9" fill="#FFFDF4" ${L}/><circle cx="32" cy="42" r="3" fill="${INK}"/><path d="M8 20q24-14 48 0l-2 10H42l-2-7H24l-2 7H10z" fill="#3FB06F" ${L}/><path d="M4 12l5 4M60 12l-5 4" ${l}/>`),
  door_shut: box(`${doorFrame}<path d="M17 60V11h30v49z" fill="#B4713A" ${L}/><path d="M22 17h20v15H22zM22 38h20v15H22z" fill="none" stroke="#7B4A21" stroke-width="2.500"/><circle cx="42" cy="36" r="2.600" fill="${SUN}" ${l}/>`),
  door_open: box(`${doorFrame}<circle cx="38" cy="22" r="5" fill="${SUN}"/><path d="M17 60V11L34 17v47z" fill="#B4713A" ${L}/><circle cx="30" cy="40" r="2.400" fill="${SUN}" ${l}/>`),
  book: box(`${shadow()}<path d="M32 18Q20 10 7 14v36q13-4 25 4q12-8 25-4V14q-13-4-25 4z" fill="#FFFDF4" ${L}/><path d="M32 18v36M13 22q7-1 13 2M13 30q7-1 13 2M13 38q7-1 13 2M51 22q-7-1-13 2M51 30q-7-1-13 2" fill="none" ${l}/><path d="M7 50q13-4 25 4q12-8 25-4v5q-13-4-25 4q-12-8-25-4z" fill="${NAVY}" ${L}/>`),
  ladder: box(`<path d="M20 60L26 5M44 60L38 5" ${Lw(7)}/><path d="M20 60L26 5M44 60L38 5M22 48h20M23 37h18M24 26h16M25 15h14" stroke="#D89A54" stroke-width="3.600" stroke-linecap="round"/>`),
  bucket: box(`${shadow()}<path d="M12 24h40l-6 34H18z" fill="#A9B6C4" ${L}/><ellipse cx="32" cy="24" rx="20" ry="6" fill="#7DBBEA" ${L}/><path d="M12 23q20-34 40 0" fill="none" ${L}/>`),
  helmet: box(`<path d="M8 40q0-26 24-26t24 26z" fill="${RED}" ${L}/><path d="M4 40h56q0 7-6 7H10q-6 0-6-7z" fill="#C4122F" ${L}/><path d="M28 14h8v26h-8z" fill="${SUN}" ${l}/>`),
  nightcap: box(`<path d="M8 46Q14 16 40 12Q58 10 58 34Q50 24 46 28L52 46z" fill="${NAVY}" ${L}/><circle cx="58" cy="37" r="5.500" fill="#fff" ${L}/><rect x="4" y="43" width="52" height="11" rx="5.500" fill="#fff" ${L}/>`),
  can: box(`${shadow(32, 56, 14)}<path d="M18 14v38q14 7 28 0V14z" fill="#C9D3DD" ${L}/><path d="M18 24v18q14 7 28 0V24q-14 7-28 0z" fill="${RED}"/><ellipse cx="32" cy="14" rx="14" ry="5" fill="#8E9AA8" ${L}/><path d="M18 14v38q14 7 28 0V14" fill="none" ${L}/>`),
  basket: box(`${shadow()}<path d="M10 28q22-38 44 0" fill="none" ${Lw(6)}/><path d="M10 28q22-38 44 0" fill="none" stroke="#C9803E" stroke-width="3"/><path d="M7 28h50l-6 28q-19 6-38 0z" fill="#D89A54" ${L}/><path d="M9 38h46M11 47h42M20 29l3 28M32 29v30M44 29l-3 28" stroke="#9A5F2B" stroke-width="2"/>`),
  bag: box(`${shadow()}<path d="M12 22h40l4 34q-24 6-48 0z" fill="${GREEN}" ${L}/><path d="M22 28V17q10-12 20 0v11" fill="none" ${L}/><path d="M20 8q4-6 8 0l-1 14h-6z" fill="#E8B04A" ${l}/><path d="M38 12q8-6 10 2l-4 8h-7z" fill="#5CBF62" ${l}/>`),
  suitcase: box(`${shadow()}<path d="M24 18V9h16v9" fill="none" ${Lw(5)}/><rect x="6" y="18" width="52" height="38" rx="7" fill="#C9803E" ${L}/><path d="M18 18v38M46 18v38" stroke="#7B4A21" stroke-width="4"/><circle cx="32" cy="37" r="7" fill="${SUN}" ${l}/>`),
  ticket: box(`<g transform="rotate(-14 32 32)"><path d="M6 18h52v9q-6 5 0 10v9H6v-9q6-5 0-10z" fill="${SUN}" ${L}/><path d="M42 18v28" ${l} stroke-dasharray="3 4"/><path d="M13 28h20M13 36h14" ${Lw(3)}/></g>`),
  umbrella: box(`<path d="M32 12v40q0 7 7 6" fill="none" ${Lw(4)}/><path d="M5 34Q8 8 32 8T59 34q-7-6-13 0q-7-6-14 0q-7-6-14 0q-6-6-13 0z" fill="${NAVY}" ${L}/>`),
  rain: box(`<path d="M14 36q-11-1-9-12q3-9 13-7q6-13 19-8q9 3 9 11q13 0 12 9q-1 8-10 7z" fill="#B9C8DA" ${L}/><path d="M17 44l-4 10M31 44l-4 12M45 44l-4 10" stroke="#3A8BE0" stroke-width="4.500" stroke-linecap="round"/>`),
  evening: box(`<circle cx="32" cy="32" r="27" fill="#2E3468" ${L}/><path d="M42 13a16 16 0 1 0 9 25a14 14 0 0 1-9-25z" fill="${SUN}" ${l}/><circle cx="18" cy="18" r="1.800" fill="#fff"/><circle cx="14" cy="38" r="1.800" fill="#fff"/><circle cx="46" cy="48" r="1.500" fill="#fff"/>`),
  star: box(`<path d="M32 6l8 17 18 2-14 13 4 19-16-10-16 10 4-19L6 25l18-2z" fill="${SUN}" ${L}/>`),
  button: box(`<circle cx="32" cy="32" r="18" fill="${RED}" ${L}/><circle cx="26" cy="27" r="3" fill="${INK}"/><circle cx="38" cy="27" r="3" fill="${INK}"/><circle cx="26" cy="38" r="3" fill="${INK}"/><circle cx="38" cy="38" r="3" fill="${INK}"/>`),
  glasses: box(`<circle cx="18" cy="32" r="13" fill="#DDF1FF" ${Lw(4)}/><circle cx="46" cy="32" r="13" fill="#DDF1FF" ${Lw(4)}/><path d="M31 31h2" ${Lw(4)}/><path d="M12 28l6-6M40 28l6-6" stroke="#fff" stroke-width="3"/>`),
  note: box(`<g transform="rotate(-6 32 34)"><rect x="12" y="10" width="40" height="46" rx="4" fill="#FFFDF4" ${L}/><path d="M19 22h26M19 31h26M19 40h16" ${Lw(3)} stroke="#8A7A66"/></g>${pin(32, 11, NAVY, 0.9, 0)}`),
  seed: box(`<path d="M32 8Q50 34 32 56Q14 34 32 8z" fill="#4A3B31" ${L}/><path d="M32 14v36M26 24v20M38 24v20" stroke="#F1E9DA" stroke-width="2.500" stroke-linecap="round"/>`),
}

/* ── кто что говорит ── */
type Who = keyof typeof HEAD
const bubble = (inner: string) => `<path d="M26 5h31q6 0 6 6v20q0 6-6 6H37l-9 7 1-7h-3q-6 0-6-6V11q0-6 6-6z" fill="#fff" ${L}/>${inner}`
const inB = (svg: string, w = 26) => put(svg, 41.5, 21, w)
/** Говорит сам. */
const self = (who: Who, item: string, m = open) => box(bubble(item) + at(17, 47, 1, HEAD[who](m)))
/** Попугай передаёт слово в слово: в углу — чья это новость, на облачке красная прищепка. */
const parrots = (item: string) => box(bubble(item) + pin(58, 34, RED, 0.8) + at(17, 47, 1, HEAD.par()))
/** Рассказчик в очках: книга вместо прищепки. */
const tells = (item: string) => box(bubble(item) + at(17, 47, 1, HEAD.tell()) + put(THINGS.book, 50, 50, 26))
const q = (s = 1) => at(41.5, 21, s, `<path d="M-5-4q0-7 6-7t6 6q0 4-5 6v4" fill="none" stroke="${RED}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="2" cy="11" r="2.600" fill="${RED}"/>`)
const lines = `<path d="M29 15h25M29 22h25M29 29h15" ${Lw(3)}/>`
const cross = `<path d="M31 10l21 22M52 10L31 32" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`
const cold = `<path d="M41.500 10v22M32 15.500l19 11M51 15.500l-19 11" stroke="#3A8BE0" stroke-width="3.400" stroke-linecap="round"/>`
const walk = (c = RED) => `<path d="M29 21h22M43 12l9 9-9 9" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
const bowl = `<path d="M29 20h25q-1 12-12.500 12T29 20z" fill="#fff" ${L}/><path d="M35 15q-3-3 0-6M42 15q-3-3 0-6M49 15q-3-3 0-6" fill="none" ${l}/>`
const small = (who: Who, x: number, y: number, s: number, m = smile) => at(x, y, s, HEAD[who](m))

export const ART: Record<string, string> = {
  ...THINGS,
  said: self('nino', lines), i_hungry: self('cat', bowl), o_hungry: parrots(bowl), o_want: parrots(inB(fish)), o_dont: parrots(inB(fish) + cross), o_cold: parrots(cold), o_come: parrots(walk()), i_come: self('nino', walk()), o_buy: parrots(inB(THINGS.bag)),
  o_home: parrots(inB(THINGS.house)), t_home: tells(inB(THINGS.house)), t_fish: tells(inB(fish)), he_come: tells(walk()),
  told_me: box(bubble(lines) + small('gran', 47, 48, 0.8, open) + small('bom', 15, 47, 0.9, smile) + `<path d="M36 50h-6M33 46l-4 4 4 4" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`),
  asked_me: box(bubble(q()) + small('gran', 47, 48, 0.8, oh) + small('bom', 15, 47, 0.9, smile)),
  that: box(put(THINGS.book, 32, 40, 46) + put(THINGS.glasses, 32, 17, 36)),
  talks: box(small('cat', 24, 38, 1.35, open) + `<path d="M46 26q6 10 0 22M53 20q10 16 0 34" fill="none" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>`),
  neighbour: box(`<path d="M8 60V10h48v50z" fill="#F7E3C0" ${L}/><path d="M16 60V18h32v42z" fill="#7DBBEA" ${L}/><path d="M20 60q0-15 12-15t12 15z" fill="${GREEN}" ${L}/>${at(32, 36, 0.8, `<circle r="12" fill="${SKIN}" ${L}/><path d="M-13-3Q-10-14 0-14T13-3z" fill="#8A5424" ${L}/>${eyes(4.5, 0, 1.8)}<path d="M-7 6q7-5 14 0" fill="none" ${Lw(3.4)} stroke="#8A5424"/>`)}`),
  parrot: box(`<path d="M6 57h52" ${Lw(5)}/>${at(32, 36, 1.65, HEAD.par())}`),
  rumour: box(small('gran', 14, 46, 0.82, open) + small('cat', 50, 47, 0.8, open) + small('nino', 32, 25, 0.9, open) + `<path d="M8 22q-4-6 1-11M56 22q4-6-1-11M22 58q10 5 20 0" fill="none" stroke="${RED}" stroke-width="3.600" stroke-linecap="round"/>`),
  really: box(small('cat', 27, 42, 1.35, oh) + at(9, -2, 1, q(1.1))),
  tell_him: box(small('bom', 16, 44, 0.95, open) + small('nino', 50, 22, 0.78) + `<path d="M20 26Q24 14 34 15M29 9l7 6-7 6" fill="none" stroke="${NAVY}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` + pin(38, 47, NAVY, 0.9)),
  i_told: box(small('bom', 21, 40, 1.15, open) + small('cat', 52, 46, 0.6) + `<path d="M42 22h12M42 30h8" ${Lw(3.4)}/>` + pin(40, 10, '#F5B820', 0.8)),
  i_told_you: box(put(THINGS.cake, 47, 45, 34) + small('bom', 20, 34, 1.1, oh) + `<path d="M36 26V9" ${Lw(9)}/><path d="M36 26V9" stroke="${FUR}" stroke-width="5" stroke-linecap="round"/>` + pin(52, 14, '#F5B820', 0.9)),
  late: box(put(THINGS.clock8, 42, 24, 44) + small('bom', 18, 42, 0.95, oh) + `<path d="M4 58h12M22 60h14" ${Lw(3)}/>`),
  waiting: box(`${shadow(32, 60, 26)}<path d="M8 44h48M8 34h48M13 34v26M51 34v26" ${Lw(5)}/><path d="M8 44h48M8 34h48" stroke="#D89A54" stroke-width="3"/>${small('bom', 32, 24, 1.05)}`),
  soon: box(`<path d="M4 24h12M2 34h12M6 44h10" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>${small('nino', 38, 32, 1.45, open)}`),
  dunno: box(small('nino', 32, 38, 1.1, `<path d="M-4 7h8" ${l}/>`) + `<path d="M8 54q4-14 10-10M56 54q-4-14-10-10" fill="none" ${Lw(6)}/><path d="M8 54q4-14 10-10M56 54q-4-14-10-10" fill="none" stroke="${SKIN}" stroke-width="3"/>` + at(-24, -6, 1, q(0.8)) + at(10, -6, 1, q(0.8))),
  help: box(small('nino', 32, 40, 1.15, oh) + `<path d="M12 40L9 15M52 40L55 15" ${Lw(8)}/><path d="M12 40L9 15M52 40L55 15" stroke="${SKIN}" stroke-width="4.500" stroke-linecap="round"/><path d="M32 4v11M22 7l3 8M42 7l-3 8" stroke="${RED}" stroke-width="3.600" stroke-linecap="round"/>`),
  how_q: self('gran', q(), oh), map_q: box(`${shadow()}<path d="M6 18l17-6 18 6 17-6v38l-17 6-18-6-17 6z" fill="#BFE3A8" ${L}/><path d="M23 12v38M41 18v38" ${l}/><path d="M32 42q-13-14-13-22a13 13 0 0 1 26 0q0 8-13 22z" fill="${RED}" ${L}/>${at(-8.7, 0.5, 1, `<g transform="translate(13 7) scale(.65)">${q().replace(new RegExp(RED, 'g'), '#fff')}</g>`)}`),
  love: box(small('bom', 20, 42, 1.05) + `<path d="M44 32q-17-10-13-20q5-8 13 0q8-8 13 0q4 10-13 20z" fill="${RED}" ${L}/>`),
  dont: self('bom', cross, oh),
  cat_eats: box(put(khach, 32, 46, 46) + small('cat', 32, 24, 1.15, open)), gran_happy: box(small('gran', 32, 36, 1.6, open)), nino_happy: box(small('nino', 32, 34, 1.6, open)), bom_happy: box(small('bom', 32, 32, 1.6, open)), cat_happy: box(small('cat', 32, 36, 1.6, open)),
  cat_sleep: box(small('cat', 30, 40, 1.4, '').replace(/<circle[^>]*r="2"[^>]*>/g, '') + `<path d="M19 39q4 4 8 0M33 39q4 4 8 0" fill="none" ${Lw(2.4)}/><path d="M44 18h9l-9 10h9M55 5h6l-6 7h6" fill="none" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/>`),
  paw: box(`<path d="M22 62V34Q16 10 32 10T42 34V62z" fill="${GREY}" ${L}/><path d="M23 44h18M23 54h18" stroke="#6E747B" stroke-width="4"/><ellipse cx="32" cy="30" rx="6" ry="5" fill="${PINK}"/><circle cx="24" cy="20" r="3" fill="${PINK}"/><circle cx="32" cy="16" r="3" fill="${PINK}"/><circle cx="40" cy="20" r="3" fill="${PINK}"/>`),
  rug: box(`<ellipse cx="32" cy="46" rx="29" ry="12" fill="${NAVY}" ${L}/><ellipse cx="32" cy="46" rx="19" ry="6.500" fill="none" stroke="${SUN}" stroke-width="3"/>`),
  clothespin: box(pin(32, 32, RED, 2.4, 12)),
  key: box(`<circle cx="20" cy="24" r="12" fill="${SUN}" ${L}/><circle cx="20" cy="24" r="4.500" fill="#fff" ${l}/><path d="M29 32l24 22M44 46l6-6M50 52l5-5" ${Lw(7)}/><path d="M29 32l24 22M44 46l6-6M50 52l5-5" stroke="${SUN}" stroke-width="3.500" stroke-linecap="round"/>`),
  cheese: FOOD_ART.cheese,
  mountains: box(`<path d="M3 56L24 16l12 20 8-12 17 32z" fill="#7F93A8" ${L}/><path d="M24 16l-7 13 7-3 6 4z M44 24l-5 8 5-2 5 3z" fill="#fff" ${l}/>`),
  sea: box(`<circle cx="46" cy="16" r="9" fill="${SUN}" ${L}/><path d="M4 32q7-6 14 0t14 0 14 0 14 0v26H4z" fill="#3FA7E0" ${L}/><path d="M10 43q5-4 10 0t10 0M28 52q5-4 10 0t10 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
}
void rad
export const COLORS = { INK, RED, SUN, NAVY, GREEN, FUR, GREY, SKIN, CREAM, PINK }
