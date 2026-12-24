// @ts-nocheck
// Рисунки экзамена «Рубеж B2»: снимки «Хвастунов», улики «Защиты», подменённые сцены «Кто кого», дом «Кто где был»,
// заставки частей с дверью пекарни. Куклы и вещи — из модулей B2, здесь только композиция. Грузинский один: табличка на
// двери (ღიაა) — она висит на всех заставках, и мы её нигде не комментируем.
import { SCENES } from '../b2/real-which/folds'
import { INK, cake, catG, chair, dog, fig, fish, hat, umbrella } from '../b2/real-which/art'
import { svgOf } from '../b2/say-never/sprites'
import { THINGS } from '../b2/say-never/art'
import { svgOf as courtSvg } from '../b2/mind-debate/sprites'

export { INK }
const s = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const at = (x, y, k, g, cls = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k})">${g}</g></g>`
/** Чужая картинка внутри своей: низ по центру — в точке (x, y), высота h. */
const sub = (svg, x, y, h, o = {}) => {
  const m = /viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(svg), w = (h * +m[3]) / +m[4]
  const inner = svg.replace(/<svg([^>]*?)\s(?:width|height|x|y)="[^"]*"/, '<svg$1').replace('<svg', `<svg x="${(-w / 2).toFixed(1)}" y="${-h}" width="${w.toFixed(1)}" height="${h}" overflow="visible"`)
  return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0}) scale(${o.flip ? -1 : 1} 1)">${inner}</g>`
}
const doll = (name, x, y, h, o) => sub(svgOf(name), x, y, h, o)
const thing = (name, x, y, h, o) => sub(THINGS[name], x, y, h, o)
const PRE = { bomb: 'b_', cat: 'c_', nino: 'n_', gran: 'g_' }
const HH = { bomb: 88, cat: 62, nino: 94, gran: 92 }

/* ───────── кружки-лица ───────── */
export const DOG_FACE = `<svg viewBox="-34 -58 68 68"><circle cy="-24" r="33" fill="#D6EEFB"/>${dog(-4, 4, 1.05, { f: 0 })}</svg>`

/* ───────── «Хвастуны»: снимки 200×150 ───────── */
const sky = (c, ground, y = 112) => `<rect width="200" height="150" fill="${c}"/><rect y="${y}" width="200" height="${150 - y}" fill="${ground}"/>`
const sun = (x = 168, y = 26) => `<circle cx="${x}" cy="${y}" r="13" fill="#F5B820" ${s(2)}/>`
const sea = `<rect width="200" height="150" fill="#BFE6F7"/><rect y="66" width="200" height="50" fill="#3C96CF"/><path d="M0 80q12 -6 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0M0 96q12 -6 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0" fill="none" stroke="#fff" stroke-width="2.4" opacity=".8"/><rect y="112" width="200" height="38" fill="#F2D79B"/>`
const palm = (x, y, k = 1) => at(x, y, k, `<path d="M0 0 q-8 -36 4 -70" fill="none" ${s(11)}/><path d="M0 0 q-8 -36 4 -70" fill="none" stroke="#9A6434" stroke-width="7"/><path d="M4 -70 q-30 -18 -44 8 q26 -8 44 -8 q-18 -30 4 -34 q-2 16 -4 34 q18 -28 42 -10 q-22 0 -42 10 q26 0 28 22 q-12 -14 -28 -22z" fill="#3E8E41" ${s(2.2)}/>`)
const peaks = `<path d="M-10 118 L34 38 L62 82 L104 22 L150 90 L172 60 L214 118z" fill="#7E93AE" ${s(2.6)}/><path d="M34 38 l-13 24 10 -5 8 8 8 -6z M104 22 l-16 24 12 -4 8 8 10 -8z" fill="#fff" ${s(1.8)}/>`
const snowfall = Array.from({ length: 20 }, (_, i) => `<circle cx="${(i * 47) % 200}" cy="${(i * 31) % 140}" r="${2 + (i % 3)}" fill="#fff" stroke="#9CC4E4" stroke-width="1"/>`).join('')
const room = (wall = '#F7DFA6', floor = '#D9A66A') => sky(wall, floor) + `<path d="M0 112H200" ${s(2)}/>`
const table = (x, y, w) => `<path d="M${x - w * 0.38} ${y}v34M${x + w * 0.38} ${y}v34" ${s(5)}/><rect x="${x - w / 2}" y="${y - 7}" width="${w}" height="9" rx="3" fill="#C98B4A" ${s(2.4)}/>`
const cheeseG = (x, y, k = 1) => at(x, y, k, `<path d="M-18 8 V-4 L16 -12 L20 8z" fill="#FFD23F" ${s(2)}/><path d="M-18 -4 L16 -12 L20 -3 H-18" fill="#FFE58A" ${s(1.8)}/><circle cx="-8" cy="3" r="2.4" fill="#E8A24A"/><circle cx="5" cy="2" r="3" fill="#E8A24A"/><circle cx="13" cy="-1" r="1.8" fill="#E8A24A"/>`)
const eats = (who, food) => room('#F9DDE4') + doll(PRE[who] + 'happy', 66, 140, 104) + table(140, 108, 88) + thing(food, 140, 101, 50)
/** Несколько одинаковых мест — пачка карточек. */
const many = (what, n) => {
  const p = [[34, 58, -8], [96, 50, 4], [160, 60, 9], [46, 122, 6], [112, 128, -5], [170, 124, -10]].slice(0, n)
  return `<rect width="200" height="150" fill="#E8D4AE"/>${p.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-27" y="-31" width="54" height="58" fill="#fff" ${s(2)}/>${thing(what, 0, 18, 46)}</g>`).join('')}`
}
const PHOTO = {
  beach: (w) => sea + sun() + `<path d="M126 114 V60 M126 60 q-34 4 -38 26 q38 -10 76 0 q-4 -24 -38 -26z" fill="#E01A3C" ${s(2.6)}/>` + doll(PRE[w] + 'cheer', 62, 142, HH[w]),
  seaside: (w) => sea + sun(30) + thing('ball', 152, 142, 34) + doll(PRE[w] + 'happy', 92, 143, HH[w]),
  svan: (w) => sky('#BFE3F7', '#7CC36A') + peaks + [38, 154].map((x, i) => `<path d="M${x - 13} 118 V${50 + i * 14} h26 V118z" fill="#C9B79A" ${s(2.6)}/><path d="M${x - 17} ${50 + i * 14} v-10 h7 v5 h6 v-5 h8 v5 h6 v-5 h7 v10z" fill="#B09B7B" ${s(2)}/><path d="M${x} ${68 + i * 14}v9" ${s(4)}/>`).join('') + doll(PRE[w] + 'cheer', 97, 144, HH[w]),
  mta: (w) => sky('#CDE9FA', '#8CCB76') + peaks + sun(176, 24) + doll(PRE[w] + 'cheer', 74, 144, HH[w]) + `<path d="M128 142 L150 108 L172 142z" fill="#E01A3C" ${s(2.4)}/><path d="M150 108 L144 142 h12z" fill="#2A1F18"/>`,
  fishPass: () => room() + table(142, 96, 92) + fish(140, 80, 1.5) + sub(svgOf('c_think'), 46, 142, 74, { flip: true }) + `<path d="M22 70 h-14 M20 84 h-12" ${s(2.4)}/>`,
  fishRun: () => sky('#D6EEFB', '#B9D9A0') + doll('c_cheer', 92, 140, 90, { rot: 12 }) + fish(130, 82, 1.5) + `<path d="M36 74 h-24 M42 92 h-32 M34 110 h-22" ${s(3)}/><g transform="translate(168 118)"><path d="M-10 18 L0 -14 L10 18z" fill="#F5B820" ${s(2)}/></g>`,
  chess: () => room('#D9E6D3') + table(128, 104, 100) + Array.from({ length: 8 }, (_, i) => `<rect x="${88 + i * 10}" y="93" width="10" height="5" fill="${i % 2 ? '#2A1F18' : '#fff'}" stroke="${INK}" stroke-width=".8"/>`).join('') + [98, 116, 142, 160].map((x, i) => `<path d="M${x - 6} 93 h12 l-3 -9 q5 -10 -3 -12 q-8 2 -3 12z" fill="${i < 2 ? '#fff' : '#4A3A2E'}" ${s(1.8)}/>`).join('') + doll('n_happy', 46, 144, 98),
  football: () => sky('#BFE6F7', '#6FBF5E', 96) + `<path d="M118 106 V44 H190 V106" fill="none" stroke="#fff" stroke-width="7"/><path d="M118 106 V44 H190 V106" fill="none" ${s(2)}/><path d="M130 48v56M146 48v56M162 48v56M178 48v56M120 62h70M120 80h70" stroke="#fff" stroke-width="1.4"/>` + doll('n_cheer', 60, 144, 98) + thing('ball', 108, 146, 34),
  seaMany: () => many('sea', 5), tbilMany: () => many('tbil', 6), batMany: () => many('bat', 5),
  train: () => sky('#CDE9FA', '#A9D98F') + `<path d="M0 136 H200" ${s(4)}/><rect x="16" y="44" width="172" height="82" rx="10" fill="#3E8E41" ${s(3)}/><rect x="16" y="104" width="172" height="8" fill="#F5B820"/><rect x="30" y="56" width="62" height="42" rx="4" fill="#CDE9FA" ${s(2.6)}/><rect x="110" y="56" width="62" height="42" rx="4" fill="#CDE9FA" ${s(2.6)}/><clipPath id="xc-tr"><rect x="31" y="57" width="60" height="40"/></clipPath><g clip-path="url(#xc-tr)">${doll('b_happy', 61, 142, 88)}</g><circle cx="52" cy="128" r="10" fill="#3A342F" ${s(2)}/><circle cx="152" cy="128" r="10" fill="#3A342F" ${s(2)}/>`,
  horse: () => sky('#CDE9FA', '#8CCB76') + `<path d="M0 98 H200 M20 88 V122 M70 88 V122 M130 88 V122 M180 88 V122" ${s(4)}/>` + thing('horse', 102, 146, 96) + doll('b_cheer', 98, 92, 70),
  palm: (w) => sky('#FCE3B6', '#E9CB86') + sun(26, 28) + palm(134, 126, 1.25) + doll(PRE[w] + 'happy', 66, 144, HH[w]),
  snowGran: () => sky('#A9C6E4', '#F4F9FD') + `<path d="M150 118 a20 20 0 1 1 .1 0 M150 82 a13 13 0 1 1 .1 0" fill="#fff" ${s(2.6)}/><path d="M150 70 l12 3 -12 3z" fill="#F28A1E" ${s(1.6)}/>` + doll('g_cheer', 66, 144, 92) + snowfall,
  snowcat: () => sky('#A9C6E4', '#F4F9FD') + doll('c_cheer', 78, 142, 84) + `<path d="M56 74 q22 -18 44 0z" fill="#fff" ${s(2.4)}/><path d="M140 140 q4 -22 24 -22 q22 2 24 22z" fill="#fff" ${s(2.4)}/>` + snowfall,
  eatChurch: () => eats('nino', 'church'), eatKubdari: () => eats('nino', 'kubdari'), eatKhinkali: () => eats('nino', 'khink'),
  piano: () => room('#E6DDF2') + `<path d="M58 118 V74 Q60 60 92 60 H176 Q190 66 184 92 V118z" fill="#2F2A33" ${s(3)}/><rect x="42" y="92" width="112" height="14" fill="#fff" ${s(2.4)}/><path d="M56 92v9M70 92v9M84 92v9M98 92v9M112 92v9M126 92v9M140 92v9" stroke="${INK}" stroke-width="5"/><path d="M66 118v24M172 118v24" ${s(6)}/>` + doll('c_sleep', 126, 66, 62) + `<path d="M160 20h12l-12 12h12M178 6h9l-9 9h9" fill="none" ${s(2.6)}/>`,
  sing: () => `<rect width="200" height="150" fill="#4B2A5E"/><path d="M100 -10 L36 150 H164z" fill="#FFE9A8" opacity=".55"/><ellipse cx="100" cy="138" rx="66" ry="9" fill="#8A5424" ${s(2.4)}/>` + doll('c_cheer', 92, 138, 92) + `<path d="M132 138 V78" ${s(4)}/><ellipse cx="130" cy="70" rx="9" ry="11" fill="#8E9AA8" ${s(2.6)}/>` + thing('song', 172, 58, 40),
  batumi: (w) => sea + `<path d="M150 112 V30 l8 -14 8 14 V112z" fill="#F4F0E4" ${s(2.6)}/><circle cx="158" cy="52" r="15" fill="#fff" ${s(2.4)}/><path d="M158 52l-9 -9M158 52l9 -9M158 52v13" ${s(2)}/>` + palm(24, 126, 0.95) + doll(PRE[w] + 'cheer', 90, 143, 78),
  armchair: () => room('#DCE7C9') + `<path d="M58 134 V74 Q60 52 92 52 Q124 52 126 74 V134z" fill="#8E6FC4" ${s(3)}/>` + doll('g_happy', 92, 138, 92) + `<path d="M46 134 V96 q12 -12 22 0 V134z M116 134 V96 q12 -12 22 0 V134z" fill="#7A5AB4" ${s(3)}/><path d="M92 112 l-18 -6 v18 l18 6 18 -6 v-18z" fill="#E01A3C" ${s(2.4)}/><path d="M164 134 V74 M150 74 h28 l-6 -22 h-16z" fill="#F5B820" ${s(3)}/>`,
  whirl: () => `<rect width="200" height="150" fill="#5B2E63"/><rect y="118" width="200" height="32" fill="#B9773A"/>${[[30, 24, '#F5B820'], [74, 16, '#5AA7F0'], [122, 16, '#7CC36A'], [168, 24, '#F76C8A']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" ${s(1.8)}/>`).join('')}<path d="M0 10 Q100 28 200 10" fill="none" ${s(1.6)}/>` + doll('g_cheer', 100, 142, 102, { rot: -10 }) + `<path d="M42 112 q-14 -26 6 -44 M160 114 q16 -26 -4 -46" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + thing('song', 170, 70, 32),
  milk: () => room('#CFE7F6') + doll('b_happy', 64, 144, 104) + table(144, 108, 80) + thing('milk', 144, 101, 58),
  tarkhun: () => room('#E3F2D3') + doll('b_happy', 64, 144, 104) + table(144, 108, 80) + thing('tarkhun', 144, 101, 58),
  kakheti: () => sky('#FCE3B6', '#A9C96A') + sun(30, 26) + `<path d="M108 34 H200 M118 34 V120 M184 34 V120" ${s(4)}/>${[126, 150, 174].map((x, i) => `<g fill="#7A3E8E" ${s(1.6)}>${[[0, 0], [9, 0], [18, 0], [4, 8], [13, 8], [9, 16]].map(([a, b]) => `<circle cx="${x + a - 9}" cy="${48 + (i % 2) * 8 + b}" r="5.4"/>`).join('')}</g><path d="M${x} 40 q10 -10 16 0 q-8 8 -16 0z" fill="#5BA84A" ${s(1.6)}/>`).join('')}` + doll('n_cheer', 62, 144, 98),
}
export const photoSvg = (art, who) => `<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice">${PHOTO[art](who)}</svg>`
export const PHOTO_ARTS = Object.keys(PHOTO)

/* ───────── «Защита»: улики 160×120. Крошки — на всех картинках о торте: они ничего не решают ───────── */
const ev = (bg, g) => `<svg viewBox="0 0 160 120"><rect width="160" height="120" fill="${bg}"/><rect y="96" width="160" height="24" fill="#D9A66A"/><path d="M0 96H160" ${s(2)}/>${g}</svg>`
const crumbs = [[36, 108], [50, 112], [64, 106], [104, 110], [118, 106], [128, 113]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#F6CF7A" stroke="${INK}" stroke-width="1"/>`).join('')
const fridgeOpen = (inside) => `<rect x="40" y="8" width="62" height="98" rx="6" fill="#DDF3FF" ${s(2.8)}/><path d="M43 42 H99 M43 74 H99" ${s(2)}/><path d="M102 8 L134 0 V114 L102 106z" fill="#fff" ${s(2.8)}/>${inside}`
const bigTable = `<path d="M38 66v38M122 66v38" ${s(6)}/><rect x="24" y="58" width="112" height="10" rx="3" fill="#C98B4A" ${s(2.6)}/>`
const EVID = {
  chairCat: () => ev('#FFE9C4', crumbs + chair(80, 108, 1.12) + catG(80, 72, 0.33)), tableCat: () => ev('#FFE9C4', crumbs + bigTable + catG(80, 59, 0.33)),
  chairDog: () => ev('#FFE9C4', crumbs + chair(80, 108, 1.12) + dog(76, 72, 0.95, { f: 0 })), chairCake: () => ev('#FFE9C4', crumbs + chair(80, 108, 1.12) + cake(80, 70, 1.05)),
  umbRed: () => ev('#E6DDF2', umbrella(80, 106, 1.32, '#E01A3C')), umbBlack: () => ev('#E6DDF2', umbrella(80, 106, 1.32, '#33313B')), umbBlue: () => ev('#E6DDF2', umbrella(80, 106, 1.32, '#1B5FB0')),
  hatRed: () => ev('#E6DDF2', hat(80, 92, 2.5, '#E01A3C')),
  fishFridge: () => ev('#F7DFA6', fridgeOpen(fish(68, 60, 1.05))), cheeseFridge: () => ev('#F7DFA6', fridgeOpen(cheeseG(70, 62, 1.05))),
  fishTable: () => ev('#F7DFA6', bigTable + fish(76, 47, 1.35)), fishPaws: () => ev('#F7DFA6', catG(80, 108, 0.52) + fish(80, 84, 1.25)),
}
export const evidenceSvg = (art) => EVID[art]()
export const EVIDENCE_ARTS = Object.keys(EVID)

/* ───────── «Кто кого»: в двух лишних сценах подменён один участник ───────── */
const flip = (svg, from, to) => { const out = svg.split(from).join(to); if (out === svg) throw new Error('сцена не подменилась'); return out }
const SUB = {
  f_cat: (x) => flip(x, fish(262, 158, 1.7), cheeseG(262, 158, 1.5)),
  f_fish: (x) => flip(x, fish(284, 142, 2.2, '#BFE6FF'), cheeseG(284, 144, 2)),
  h_man: (x) => flip(x, fig('m', { has: 'hat', wait: 1 }), fig('w', { has: 'hat', wait: 1 })),
  h_dog: (x) => flip(x, fig('m', { wait: 1, c: 0 }), fig('w', { wait: 1, c: 0 })),
  t_gm: (x) => flip(x, catG(76, 138, 0.36, 'happy'), dog(76, 138, 1)),
  t_cat: (x) => flip(x, catG(218, 96, 0.4, 'happy', 'rwa-sway'), dog(218, 96, 0.95, { cls: 'rwa-sway' })),
  w_cat: (x) => flip(x, dog(306, 182, 0.95), at(306, 182, 0.9, fig('b'))),
  w_dog: (x) => flip(x, dog(116, 140, 1.3, { f: 1 }), at(116, 172, 1.05, fig('b', { noLegs: 1 }))),
  p_boy: (x) => flip(x, fig('b', { act: 'draw', f: 1 }), fig('g', { act: 'draw', f: 1 })),
  p_cat: (x) => flip(flip(x, fig('b', { up: 1, laugh: 1 }), fig('g', { up: 1, laugh: 1 })), fig('b'), fig('g')),
  s_girl: (x) => flip(x, fig('g', { arms: [[-23, -46, -20, -34], [26, -56, 40, -58]] }), fig('b', { arms: [[-23, -46, -20, -34], [26, -56, 40, -58]] })),
  s_dog: (x) => flip(x, fig('g', { laugh: 1, noLegs: 1 }), fig('b', { laugh: 1, noLegs: 1 })),
}
export const FOLD_ARTS = Object.keys(SUB)
/** В маленькой клетке экзамена из кустов торчала одна макушка: поднимаем того, кто спрятался, чтобы было видно, кто это. */
const peek = (g) => at(300, 184, 1.15, g), up = (g) => at(300, 152, 1.15, g)
const sceneOf = (scene) => (scene === 's_dog' ? flip(SCENES.s_dog, peek(fig('g', { laugh: 1, noLegs: 1 })), up(fig('g', { laugh: 1, noLegs: 1 }))) : SCENES[scene])
export const foldSvg = (scene, subbed) => (subbed ? SUB[scene](sceneOf(scene)) : sceneOf(scene))

/* ───────── «Кто где был»: дом в разрезе 320×250 ───────── */
/** Куда ставится фигурка: ноги (x, y) в координатах дома и пятно, на которое нажимают. */
export const SPOTS = {
  roof: { x: 118, y: 60, box: [60, 4, 116, 64] }, window: { x: 92, y: 146, box: [34, 70, 100, 80] }, balcony: { x: 226, y: 146, box: [182, 70, 100, 80] },
  home: { x: 66, y: 230, box: [34, 154, 72, 82] }, kitchen: { x: 142, y: 230, box: [108, 154, 74, 82] }, yard: { x: 248, y: 236, box: [186, 158, 128, 84] },
}
export const HOUSE = `<svg viewBox="0 0 320 250" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <rect width="320" height="250" fill="#CDE9FA"/><circle cx="288" cy="28" r="14" fill="#F5B820" ${s(2)}/><rect y="230" width="320" height="20" fill="#8CCB76"/><path d="M0 230H320" ${s(2)}/>
  <rect x="30" y="68" width="156" height="164" fill="#F6E3BC" ${s(3)}/><path d="M18 72 L66 30 H150 L198 72z" fill="#E0573A" ${s(3)}/><path d="M66 30 H150" ${s(5)}/><rect x="158" y="18" width="16" height="34" fill="#C97A52" ${s(2.6)}/>
  <rect x="34" y="74" width="148" height="74" fill="#FBEFD3"/><path d="M30 150 H186" ${s(4)}/>
  <rect x="42" y="82" width="38" height="46" fill="#9ED3FF" ${s(2.8)}/><path d="M61 82v46M42 105h38" ${s(2)}/><path d="M36 78q14 16 4 52M86 78q-12 16 -2 52" fill="none" stroke="#E01A3C" stroke-width="6" stroke-linecap="round"/>
  <rect x="158" y="86" width="24" height="60" fill="#FFF3B0" ${s(2.6)}/>
  <path d="M186 148 H284" ${s(7)}/><path d="M186 148 H284" stroke="#C98B4A" stroke-width="4"/>
  <rect x="34" y="154" width="70" height="76" fill="#E6DDF2"/><rect x="108" y="154" width="74" height="76" fill="#CFE7D0"/><path d="M106 150v82" ${s(3.4)}/>
  <path d="M38 230 v-26 q0 -8 8 -8 h38 q8 0 8 8 v26z" fill="#8E6FC4" ${s(2.4)}/><rect x="52" y="162" width="24" height="18" fill="#BFE3FF" ${s(2)}/><path d="M52 180l8 -9 6 5 4 -3 6 7" fill="none" ${s(1.6)}/>
  <rect x="158" y="176" width="22" height="54" rx="3" fill="#fff" ${s(2.4)}/><path d="M158 196h22M162 184v6M162 202v9" ${s(2)}/><path d="M112 170h38" ${s(3)}/><path d="M118 170v-8h8v8M134 170v-10h7v10" fill="#E01A3C" ${s(1.8)}/><rect x="110" y="212" width="20" height="18" fill="#B9773A" ${s(2)}/>
  <path d="M302 230 V186" ${s(9)}/><path d="M302 230V186" stroke="#9A6434" stroke-width="5"/><circle cx="300" cy="172" r="19" fill="#5BA84A" ${s(2.6)}/>
</svg>`
/** Перила — поверх того, кто на балконе. */
export const RAIL = `<svg viewBox="0 0 320 250" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M186 122 H284 M190 122V146M206 122V146M222 122V146M238 122V146M254 122V146M270 122V146M282 122V148" fill="none" ${s(3)}/></svg>`
export const figureSvg = (who, mood = 'happy') => (who === 'dog' ? `<svg viewBox="-36 -58 72 64">${dog(0, 2, 1.15, { f: mood === 'cheer' ? 1 : 0 })}</svg>` : svgOf(PRE[who] + mood))

/* ───────── «Паспорт» ───────── */
export const passThing = (k) => THINGS[k]

/* ───────── вход пекарни и заставки частей 360×170 ───────── */
/** Пекарня: вывеска погашена, на двери — табличка. */
const bakery = (x, y, k, night) => at(x, y, k, `<rect x="-62" y="-104" width="124" height="104" fill="${night ? '#B98E62' : '#F2C98C'}" ${s(3)}/><path d="M-70 -104 h140 l-8 20 h-124z" fill="#E01A3C" ${s(3)}/><path d="M-46 -104l-4 20M-18 -104v20M12 -104v20M42 -104l4 20" stroke="#fff" stroke-width="7"/>
  <rect x="-54" y="-70" width="46" height="40" fill="${night ? '#33466E' : '#BFE3FF'}" ${s(2.6)}/><path d="M-44 -34 q0 -10 10 -10 q12 0 12 10z" fill="#E8A24A" ${s(1.8)}/>
  <rect x="4" y="-76" width="44" height="76" fill="#8A5424" ${s(3)}/><rect x="10" y="-70" width="32" height="26" fill="${night ? '#33466E' : '#BFE3FF'}" ${s(2)}/><circle cx="42" cy="-34" r="3" fill="#F5B820" ${s(1.4)}/>
  <path d="M20 -52 L26 -58 L32 -52" fill="none" ${s(1.6)}/><rect x="12" y="-52" width="28" height="13" rx="2" fill="#FFFDF6" ${s(1.8)}/><text x="26" y="-42.400" text-anchor="middle" font-family="Noto Sans Georgian, sans-serif" font-weight="700" font-size="9.500" fill="${INK}">ღიაა</text>`)
/** Гусь-обвинитель в парике. */
const wigged = (x, y, h, mood = 'goose') => sub(courtSvg(mood), x, y, h) + `<g class="xc-wig">${sub(courtSvg('wig'), x - h * 0.12, y - h * 0.74, h * 0.24)}</g>`
export const gooseSvg = (mood = 'goose') => `<svg viewBox="-46 -112 92 114" aria-hidden="true">${wigged(0, 0, 100, mood)}</svg>`
const cover = (skyC, ground, g) => `<svg viewBox="0 0 360 170" class="xa-scene" aria-hidden="true"><rect width="360" height="170" fill="${skyC}"/><rect y="138" width="360" height="32" fill="${ground}"/><path d="M0 138H360" ${s(2)}/>${g}</svg>`
export const COVERS = {
  listen: cover('#FCE3B6', '#A9D98F', `<circle cx="40" cy="40" r="17" fill="#F5B820" ${s(2.4)}/>${bakery(276, 140, 1.1)}${doll('b_sad', 134, 158, 112)}<path d="M104 116 l-16 10 3 9 14 -7z M164 116 l16 10 -3 9 -14 -7z" fill="#E8C27A" ${s(2)}/>
    <circle cx="82" cy="152" r="6" fill="#1B5FB0" ${s(1.8)}/><circle cx="80.500" cy="151" r="1" fill="#fff"/><circle cx="84" cy="153" r="1" fill="#fff"/>${`<g transform="translate(190 154)"><path d="M0 0 L16 -9 V9z" fill="#7FB2E6" ${s(1.8)}/><path d="M0 0 H-9" ${s(3)}/></g>`}`),
  read: cover('#BFE6F7', '#E3D3B4', `<circle cx="34" cy="32" r="15" fill="#F5B820" ${s(2.4)}/>${bakery(276, 140, 1.1)}${doll('c_happy', 112, 156, 104)}<path d="M76 74 L112 44 L148 74 q-36 10 -72 0z" fill="#F4F0E4" ${s(2.6)}/><path d="M96 66h14M102 60h18" ${s(1.6)}/>
    <g transform="translate(172 116) rotate(10)"><rect x="-24" y="-30" width="48" height="52" fill="#FFFDF6" ${s(2.6)}/><rect x="-18" y="-24" width="36" height="7" fill="${INK}"/><rect x="-18" y="-12" width="15" height="14" fill="#7FB2E6" ${s(1.4)}/><path d="M2 -10h16M2 -4h16M2 2h12M-18 8h36M-18 14h28" ${s(1.6)}/></g><g transform="translate(40 146)"><rect x="-24" y="-12" width="48" height="12" fill="#FFFDF6" ${s(2)}/><rect x="-22" y="-22" width="46" height="11" fill="#F4F0E4" ${s(2)}/></g>`),
  write: cover('#F28A5E', '#8E6A52', `${bakery(292, 140, 0.92)}<rect x="0" y="0" width="212" height="138" fill="#F6E3BC"/><path d="M212 0V138" ${s(5)}/><rect x="14" y="104" width="190" height="11" rx="3" fill="#A8692E" ${s(2.6)}/><path d="M28 115v40M190 115v40" ${s(6)}/>
    <path d="M60 104 l8 -26 h64 l8 26z" fill="#4A5A7A" ${s(2.6)}/><path d="M72 96h56M75 88h50" stroke="#fff" stroke-width="4" stroke-dasharray="5 4"/><rect x="74" y="46" width="52" height="34" fill="#FFFDF6" ${s(2)}/>${doll('c_sleep', 100, 88, 72)}<path d="M136 34h11l-11 11h11M152 18h8l-8 8h8" fill="none" ${s(2.4)}/>
    <path d="M178 104 V62 M178 62 L158 48" ${s(4)}/><path d="M146 54 L166 34 L176 50 z" fill="#F5B820" ${s(2.4)}/><path d="M22 20 h34 v44 h-34z M28 28h22M28 36h22M28 44h14" fill="#FFFDF6" ${s(2)}/>`),
  speak: cover('#1E2A52', '#3E4A5E', `<path d="M196 14 a15 15 0 1 0 10 24 a19 19 0 0 1 -10 -24z" fill="#FFE48A" ${s(1.8)}/>${bakery(288, 140, 1.02, true)}<path d="M0 34 Q100 52 214 30" fill="none" stroke="#0E1530" stroke-width="2.4"/>${[34, 78, 122].map((x, i) => sub(courtSvg('pigeon'), x, 47 + (i === 1 ? 3 : 0), 24)).join('')}
    ${wigged(178, 140, 84)}${doll('b_sad', 66, 140, 84)}${doll('g_happy', 118, 138, 78)}<rect x="20" y="116" width="188" height="12" rx="3" fill="#A8692E" ${s(2.6)}/><path d="M36 128v30M192 128v30" ${s(6)}/><path d="M98 116v-12h12v12z" fill="#FFE48A" ${s(1.8)}/>`),
}
export const bakerySvg = (night = false) => `<svg viewBox="-76 -112 152 118" aria-hidden="true">${bakery(0, 0, 1, night)}</svg>`
export const dollSvg = (name) => svgOf(name)
export const pigeonSvg = (name = 'pigeon') => courtSvg(name)
export const wigSvg = () => courtSvg('wig')
export const cakeSvg = `<svg viewBox="-24 -34 48 40">${cake(0, 0, 1)}</svg>`

/* ───────── развязка: дверь и то, что за ней ───────── */
/** Дверь в натуральную величину: та же табличка, что висела на заставках. */
export const doorSvg = `<svg viewBox="0 0 200 320" preserveAspectRatio="none" aria-hidden="true"><rect x="2" y="2" width="196" height="316" fill="#8A5424" ${s(4)}/><rect x="20" y="20" width="160" height="124" fill="#33466E" ${s(3)}/><path d="M34 40 L60 24 M34 62 L88 26" stroke="#5B74A8" stroke-width="5" stroke-linecap="round"/><path d="M100 20V144" ${s(3)}/>
  <rect x="24" y="176" width="64" height="118" fill="#7A4820" ${s(3)}/><rect x="112" y="176" width="64" height="118" fill="#7A4820" ${s(3)}/><circle cx="180" cy="162" r="8" fill="#F5B820" ${s(3)}/>
  <path d="M70 78 L100 56 L130 78" fill="none" ${s(2)}/><rect x="56" y="76" width="88" height="38" rx="5" fill="#FFFDF6" ${s(3)}/><text x="100" y="104" text-anchor="middle" font-family="Noto Sans Georgian, sans-serif" font-weight="700" font-size="27" fill="${INK}">ღიაა</text></svg>`
/** Внутри: стол, ключ и спящий кот; под конец горит вывеска и влетают голуби. */
export const insideSvg = (lit) => `<svg viewBox="0 0 200 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="200" height="320" fill="#FFE9A8"/><rect y="236" width="200" height="84" fill="#D9A66A"/><path d="M0 236H200" ${s(2.6)}/>
  <circle cx="100" cy="90" r="86" fill="#FFF6D6"/><path d="M16 66h168M16 112h168" ${s(6)}/>${[34, 74, 114, 154].map((x) => `<path d="M${x - 14} 62 q0 -18 14 -18 q16 0 16 18z" fill="#E8A24A" ${s(2.2)}/>`).join('')}${[30, 62, 94, 126, 158].map((x) => `<path d="M${x - 10} 108 q-2 -26 6 -30 q10 0 8 30z" fill="#C9803A" ${s(2)}/>`).join('')}
  ${lit ? `<g class="xc-lit"><rect x="38" y="4" width="124" height="30" rx="8" fill="#E01A3C" ${s(3)}/>${[50, 70, 90, 110, 130, 150].map((x) => `<circle cx="${x}" cy="19" r="6" fill="#FFE48A" ${s(1.6)}/>`).join('')}</g>${sub(courtSvg('pigeon_fly'), 50, 150, 38)}${sub(courtSvg('pigeon_fly'), 150, 140, 34, { flip: true })}` : ''}
  <path d="M34 250v54M166 250v54" ${s(8)}/><rect x="18" y="238" width="164" height="14" rx="4" fill="#A8692E" ${s(3)}/><g class="xc-key" transform="translate(56 230) scale(1.7)"><path d="M4 0 H20 M15 0 v5 M20 0 v6" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="-2" cy="0" r="7" fill="#F5B820" ${s(2)}/><circle cx="-2" cy="0" r="2.4" fill="#FFE9A8" ${s(1)}/><path d="M4 0 H20 M15 0 v5 M20 0 v6" fill="none" stroke="#F5B820" stroke-width="3" stroke-linecap="round"/></g>
  ${doll('c_sleep', 130, 242, 92)}</svg>`
