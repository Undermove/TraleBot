// @ts-nocheck — сцены «Гармошки»: фраза оживает буквально. Нет неверных сцен, есть нелепые: рыба в инее, шапка на собаке,
// кот за мольбертом, книга, которую выпили через трубочку. Файл грузится лениво (accordion.ts, engine.ts). Поле 360×210,
// пол на y = 180. Движение — CSS (классы rwa-*), при «меньше движения» сцена стоит на последнем кадре и понятна без него.
import { fig, scenePerson, catG, bomG, dog, chair, easel, fish, umbrella, book, cup, cake, house, spark, INK } from './art'

const s = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const at = (x, y, k, g, cls = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k})">${g}</g></g>`
const flip = (x, y, k, g, cls = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${-k} ${k})">${g}</g></g>`
const stage = (wall, floor, g) => `<svg viewBox="0 0 360 210" class="rwa"><rect x="-200" y="-300" width="760" height="800" fill="${wall}"/><rect x="-200" y="172" width="760" height="300" fill="${floor}"/><path d="M-200 172 H560" ${s(2.4)}/>${g}</svg>`
const flake = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#3E9BE8" stroke-width="3" stroke-linecap="round"><path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5"/></g>`
const ice = (x, y, w, h) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#BFE6FF" fill-opacity=".45" stroke="#7CC4F5" stroke-width="2.5"/><path d="M${x + 8} ${y + 16} l12 -10 M${x + 8} ${y + 28} l20 -17" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>`
const icicles = (x, y, n = 4) => `<path d="${Array.from({ length: n }, (_, i) => `M${x + i * 9} ${y} l4 13 4 -13`).join(' ')}" fill="#DDF3FF" stroke="#5AA7F0" stroke-width="1.8" stroke-linejoin="round"/>`
const fridge = (x, open) => `<g transform="translate(${x} 176)">${open ? `<rect x="-34" y="-136" width="68" height="136" rx="6" fill="#DDF3FF" ${s()}/><path d="M-30 -92 H30 M-30 -48 H30" ${s(2)}/><path d="M34 -136 L64 -146 V8 L34 0z" fill="#fff" ${s()}/>${flake(0, -114, 0.8)}${flake(-14, -68, 0.6)}` : `<rect x="-34" y="-136" width="68" height="136" rx="6" fill="#fff" ${s()}/><path d="M-34 -88 H34 M22 -112 v14 M22 -78 v20" ${s(3)}/>`}</g>`
const tree = (x) => `<g><path d="M${x} 178 V60" ${s(24)}/><path d="M${x} 178 V60" stroke="#9A6434" stroke-width="18"/><path d="M${x} 100 H${x - 92}" ${s(15)}/><path d="M${x} 100 H${x - 92}" stroke="#9A6434" stroke-width="10" stroke-linecap="round"/><g fill="#7CC36A" ${s()}><circle cx="${x + 26}" cy="40" r="34"/><circle cx="${x - 14}" cy="28" r="34"/><circle cx="${x - 96}" cy="86" r="14"/></g></g>`
const bench = (x, w = 90) => `<g ${s()} fill="#C98B4A"><rect x="${x - w / 2}" y="136" width="${w}" height="9" rx="3"/><path d="M${x - w / 2 + 12} 145 V178 M${x + w / 2 - 12} 145 V178" stroke-width="5"/></g>`
const watch = (x, y) => `<g transform="translate(${x} ${y})"><circle r="15" fill="#fff" ${s()}/><path class="rwa-tick" d="M0 0 V-10 M0 0 h7" ${s(2.6)}/></g>`
const q = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7 -8 q0 -10 9 -10 q10 0 8 10 q-1 6 -9 9 v7" fill="none" stroke="#E01A3C" stroke-width="5.5" stroke-linecap="round"/><circle cx="1" cy="16" r="3.5" fill="#E01A3C"/></g>`
const lens = (x, y) => `<g transform="translate(${x} ${y})"><circle r="13" fill="#DFF1FF" fill-opacity=".8" ${s(3)}/><path d="M9 9 l12 12" ${s(6)}/></g>`
const prints = (x0, n, y = 190) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x0 + i * 20}" cy="${y + (i % 2) * 6}" rx="5" ry="3" fill="${INK}" opacity=".45"/>`).join('')
const HOME = ['#FFE9C4', '#D9A66A'], YARD = ['#D6EEFB', '#A9D98F'], ROOM = ['#F3E3FB', '#C99A6A']


export const SCENES: Record<string, string> = {
  // ── место складки ──
  f_cat: stage(...HOME, `${fridge(74, true)}${prints(118, 4)}${catG(222, 180, 0.72, 'cheer', 'rwa-shiver')}${ice(168, 62, 108, 122)}${icicles(186, 88, 3)}${flake(156, 60)}${flake(292, 74, 1.2)}${flake(284, 128, 0.8)}<g class="rwa-munch">${fish(262, 158, 1.7)}</g>`),
  f_fish: stage(...HOME, `${fridge(74, true)}${catG(214, 180, 0.72, 'surprised')}<g class="rwa-shiver">${fish(284, 142, 2.2, '#BFE6FF')}${ice(240, 112, 92, 58)}${icicles(258, 168, 4)}</g>${flake(248, 98)}${flake(326, 100, 1.2)}${flake(340, 160, 0.8)}`),
  h_man: stage(...YARD, `${at(110, 180, 1.35, fig('m', { has: 'hat', wait: 1 }))}${watch(68, 92)}${dog(292, 180, 1.35, { f: 0, cls: 'rwa-in' })}<path d="M150 60 h58 M196 50 l12 10 -12 10" fill="none" stroke="#E01A3C" stroke-width="4" stroke-dasharray="7 7"/>`),
  h_dog: stage(...YARD, `${at(110, 180, 1.35, fig('m', { wait: 1, c: 0 }))}${watch(68, 92)}${dog(286, 180, 1.65, { f: 1, hatOn: true, cls: 'rwa-in' })}${spark(330, 74, 1.4)}${spark(238, 70)}`),
  t_gm: stage(...YARD, `${tree(280)}${at(226, 98, 0.88, `<g transform="translate(0 32)">${fig('gm', { seek: 1, noLegs: 1 })}</g>`, 'rwa-sway')}<path d="M216 100 v22 M236 100 v22" ${s(7)}/>${q(150, 62, 1.2)}${bench(76)}${catG(76, 138, 0.36, 'happy')}`),
  t_cat: stage(...YARD, `${tree(280)}${catG(218, 96, 0.4, 'happy', 'rwa-sway')}${at(96, 180, 1.3, fig('gm', { seek: 1 }))}${q(42, 70, 1.2)}`),
  // ── кто кого ──
  w_cat: stage(...YARD, `${bench(112)}${catG(112, 140, 0.6, 'happy')}${watch(180, 74)}<g opacity=".55">${dog(306, 182, 0.95)}</g><path d="M284 196 h-60" stroke="${INK}" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>`),
  w_dog: stage(...YARD, `${bench(116)}${dog(116, 140, 1.3, { f: 1 })}<g transform="translate(160 116)"><path d="M-7 -8 L0 14 L7 -8z" fill="#BFE3A8" ${s(2)}/><circle cx="-6" cy="-13" r="6" fill="#F76C8A" ${s(1.8)}/><circle cx="7" cy="-13" r="6" fill="#FFD23F" ${s(1.8)}/></g>${watch(56, 70)}<g opacity=".6">${catG(306, 182, 0.36, 'happy')}</g><path d="M282 196 h-60" stroke="${INK}" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>`),
  p_boy: stage(...ROOM, `${at(96, 180, 1.35, fig('b', { act: 'draw', f: 1 }))}${easel(152, 180, 1.35, `<g transform="translate(0 -36) scale(.95)">${catG(0, 0, 0.16)}</g>`)}${catG(286, 180, 0.62, 'happy')}`),
  p_cat: stage(...ROOM, `${catG(92, 180, 0.66, 'cheer')}<g transform="translate(92 72) rotate(-8)"><path d="M-24 4 q0 -20 26 -18 q22 2 20 14 q-22 9 -46 4z" fill="#E01A3C" ${s()}/><path d="M2 -14 v-6" ${s(3)}/></g><path class="rwa-munch" d="M128 122 l20 -14" ${s(4)}/>${easel(166, 180, 1.35, `<g transform="translate(0 -26) scale(.34)">${fig('b')}</g>`)}${at(286, 180, 1.3, fig('b', { up: 1, laugh: 1 }))}`),
  s_girl: stage(...YARD, `${at(110, 180, 1.35, fig('g', { arms: [[-23, -46, -20, -34], [26, -56, 40, -58]] }))}${lens(168, 116)}${q(60, 58)}<g><circle cx="300" cy="150" r="34" fill="#7CC36A" ${s()}/><circle cx="332" cy="158" r="26" fill="#7CC36A" ${s()}/></g><path d="M296 122 l-6 -16 14 8 M318 124 l8 -14 -14 6" fill="#7A4A24" ${s(2)}/>`),
  s_dog: stage(...YARD, `${dog(98, 180, 1.45, { f: 1 })}${lens(146, 140)}${q(58, 78)}<g class="rwa-peek">${at(300, 184, 1.15, fig('g', { laugh: 1, noLegs: 1 }))}</g><g><circle cx="280" cy="162" r="32" fill="#7CC36A" ${s()}/><circle cx="322" cy="164" r="32" fill="#7CC36A" ${s()}/></g>`),
  d_dog: stage(...HOME, `${prints(40, 6)}<g class="rwa-sniff">${dog(196, 180, 1.5, { nose: 10 })}</g>${q(196, 52)}<path d="M282 60 h50 V178 h-50z" fill="#8E6FC4" ${s()}/>${at(268, 180, 0.9, `<g transform="rotate(-8)">${fig('b', { laugh: 1, noLegs: 1 })}</g>`)}<path d="M282 60 h50 V178 h-50z" fill="#8E6FC4" ${s()}/>`),
  d_boy: stage(...HOME, `${at(92, 180, 1.35, fig('b', { seek: 1 }))}${q(42, 66)}${dog(272, 180, 1.05, { f: 1 })}<path d="M196 104 h146 v11 h-146z M208 115 v63 M330 115 v63" fill="#C98B4A" ${s(4)}/>`),
  // ── собери складку ──
  noname: stage(...ROOM, `${at(140, 180, 1.45, fig('b', { act: 'draw', f: 1 }))}${easel(202, 180, 1.35)}<g class="rwa-sway"><path d="M104 18 L118 6 M176 18 L162 6" ${s(2)}/><rect x="96" y="18" width="88" height="30" rx="6" fill="#FFFDF6" ${s()}/></g>${q(140, 32, 0.7)}`),
  opendoor: stage(...HOME, `<rect x="206" y="36" width="74" height="140" fill="#FFF3B0" ${s(3)}/><path class="rwa-door" d="M280 36 L318 22 V194 L280 176z" fill="#9A6434" ${s(3)}/>${at(110, 180, 1.35, fig('w'))}<path d="M226 110 h34 M250 100 l12 10 -12 10" fill="none" stroke="#E01A3C" stroke-width="4"/>`),
  flowers: stage(...ROOM, `${at(120, 180, 1.45, fig('b', { act: 'draw', f: 1 }))}${easel(182, 180, 1.35, '<g stroke-width="1.5"><circle cx="-7" cy="-58" r="5" fill="#F76C8A" stroke="#2A1F18"/><circle cx="7" cy="-60" r="5" fill="#FFD23F" stroke="#2A1F18"/><circle cx="0" cy="-51" r="5" fill="#E01A3C" stroke="#2A1F18"/><path d="M0 -46 v9" stroke="#2E8B57"/></g>')}<rect x="78" y="12" width="84" height="28" rx="6" fill="#FFFDF6" ${s()}/>${q(120, 25, 0.62)}<g transform="translate(290 176)"><path d="M-14 -40 h28 l-5 40 h-18z" fill="#7FC8E8" ${s()}/><g ${s(2)}><circle cx="-13" cy="-54" r="11" fill="#F76C8A"/><circle cx="13" cy="-54" r="11" fill="#FFD23F"/><circle cx="0" cy="-68" r="11" fill="#E01A3C"/></g></g>`),
  openhouse: stage(...YARD, `${at(180, 178, 2.05, house(0, 0, 1, { door: 'open' }))}<path d="M306 60 h-34 M282 50 l-12 10 12 10" fill="none" stroke="#E01A3C" stroke-width="4"/>${at(70, 180, 0.9, fig('m', { up: 1, laugh: 1 }))}`),
}
/* Соседи по одному: делает, на нём, сделал */
for (const k of ['m_laugh', 'm_hat', 'm_door', 'w_sing', 'w_dress', 'w_buy', 'b_draw', 'b_dog', 'b_key', 'g_dance', 'g_hair', 'g_found', 'gm_cat', 'gp_sleep', 'w_umb', 'g_book']) {
  const [kind, a] = k.split('_')
  SCENES[k] = stage(...(a === 'door' || a === 'key' ? HOME : a === 'dog' || a === 'umb' ? YARD : ROOM), `<g class="${a === 'dance' || a === 'laugh' || a === 'sing' ? 'rwa-hop' : ''}">${at(a === 'door' || a === 'draw' ? 160 : 180, 180, 1.5, scenePerson(kind, a, 1))}</g>`)
}

/* ───────── вещь × складка: 3 столбца сцены, поле 120×120 ───────── */
const tiny = (bg, g) => `<svg viewBox="0 0 120 120" class="rwa"><rect y="-300" width="120" height="800" fill="${bg}"/><path d="M0 100 H120 V400 H0z" fill="#D9A66A"/><path d="M0 100 H120" ${s(2)}/>${g}</svg>`
const OBJ = { book: (x, y, k) => book(x, y - 6 * k, k, '#8E44AD'), umb: (x, y, k) => umbrella(x, y, k * 0.62, '#E01A3C'), coffee: (x, y, k) => cup(x, y, k * 1.5, 0), cake: (x, y, k) => cake(x, y, k) }
const legs = (x, y) => `<g class="rwa-run"><path d="M${x - 8} ${y} l-8 14 h-8 M${x + 8} ${y} l8 14 h8" fill="none" ${s(4)}/></g><path d="M${x - 44} ${y - 26} h-12 M${x - 40} ${y - 12} h-16 M${x - 44} ${y + 2} h-10" ${s(3)}/>`
const straw = (x, y) => `<path d="M${x} ${y} L${x + 14} ${y - 38} l14 -4" fill="none" ${s(8)}/><path d="M${x} ${y} L${x + 14} ${y - 38} l14 -4" fill="none" stroke="#fff" stroke-width="4"/><path d="M${x + 3} ${y - 8} l5 2 M${x + 8} ${y - 21} l5 2" stroke="#E01A3C" stroke-width="3"/>`
const priceTag = (x, y) => `<g transform="translate(${x} ${y}) rotate(12)"><rect x="-19" y="-11" width="38" height="22" rx="4" fill="#FFF3B0" ${s(2.4)}/><circle cx="-12" cy="0" r="2.6" fill="${INK}"/><path d="M-5 -3 h16 M-5 4 h11" ${s(2.4)}/></g>`
const FOLD_THING = {
  book: (o) => tiny('#D6EAFB', `${o(50, 88, 1.9)}${priceTag(90, 28)}`), // купил
  umb: (o) => tiny('#E4E9F0', `<g class="rwa-flee">${o(66, 76, 1.5)}${legs(66, 82)}</g>`), // потерял — убегает
  coffee: (o) => tiny('#FFE3D3', `${o(42, 92, 1.7)}${straw(48, 66)}<g transform="translate(88 24) scale(.62) translate(0 78)">${fig('m', { noLegs: 1 })}</g>`), // выпил — через трубочку
  cake: (o) => tiny('#FFF0C9', `<path d="M14 74 h92 v9 h-92z M26 83 v26 M94 83 v26" fill="#C98B4A" ${s(3)}/>${o(60, 70, 1.5)}`), // лежит на столе
}
const cityG = (x, y, k) => at(x, y, k, `${house(-34, 0, 0.62)}${house(34, 0, 0.62, { c: '#F2B8A0' })}${house(0, 4, 0.8, { c: '#CFE8FF' })}`)
const cafeG = (x, y, k) => at(x, y, k, `<rect x="-28" y="-40" width="56" height="40" fill="#FFF3D6" ${s()}/><path d="M-34 -38 h68 l-6 -16 h-56z" fill="#E01A3C" ${s()}/><path d="M-14 -54 l-3 16 M14 -54 l3 16" stroke="#fff" stroke-width="5"/>${cup(0, -10, 1.3)}`)
const PLACE = { house: (x, y, k) => house(x, y, k), chair: (x, y, k) => chair(x, y, k * 0.95), cafe: cafeG, city: cityG }
// где у места верх: туда садится кот и встаёт Нино
const TOP = { house: 68, chair: 34, cafe: 52, city: 56 }
const FOLD_PLACE = {
  house: (o, id) => tiny('#DFF0D8', `${o(56, 100, 1)}<g transform="translate(${id === 'chair' ? 56 : 92} ${id === 'chair' ? 70 : 104})">${bomG(0, 0, id === 'chair' ? 0.16 : 0.2, 'cheer')}</g><g transform="translate(98 26)"><path d="M-14 4 L0 -10 L14 4 V14 H-14z" fill="#FFD23F" ${s(2.4)}/></g>`), // живу — Бомбора у себя, рядом домик-значок
  chair: (o, id) => tiny('#D6EAFB', `${o(60, 104, 0.95)}${catG(60, 106 - TOP[id], id === 'chair' ? 0.26 : 0.2, 'sleep')}`), // на нём сидит кот
  cafe: (o, id) => tiny('#FFE3EA', `${o(48, 100, 0.95)}${at(94, 106, 0.72, fig('w'))}<path d="M85 58 h18 l3 26 h-24z" fill="#fff" ${s(2)}/><g transform="translate(94 40)">${cup(20, 24, 0.9)}</g>`), // работает Нино
  city: (o, id) => tiny('#FFF0C9', `${o(52, 100, 0.95)}<g transform="translate(94 94)" class="rwa-sway"><path d="M-20 -10 q20 26 40 0z" fill="#fff" ${s(2.4)}/><circle cy="-18" r="10" fill="#F2C39A" ${s(2.4)}/><path d="M-4 -19 v1 M4 -19 v1" ${s(3)}/><circle cy="-13" r="2.5" fill="#F76C8A"/><path d="M-20 -10 q-4 -24 16 -24" fill="none" ${s(2.4)}/></g>`), // родился — колыбель
}
const mineUmb = (x, y) => `<g transform="translate(${x} ${y}) rotate(-14)"><path d="M0 -40 L-6 -34 L-2.5 -8 h5 L6 -34z" fill="#1B5FB0" ${s(2)}/><path d="M0 -8 V-1 q0 5 4 5 q4 0 4 -4" fill="none" ${s(2.6)}/></g>`
// урок 15: у женщины в руках чужой зонт, вторая женщина смеётся, стул — просто стул
const WHO = {
  lady: (o) => `${fig('w', { c: 1, ...o })}${mineUmb(-26, -22)}`,
  opener: (o) => fig('w', { c: 0, laugh: 1, ...o }),
  chair: (o) => `${chair(0, 0, 1.25)}${o.has === 'dress' ? `<path d="M-16 -80 Q0 -72 16 -80 L30 -26 Q0 -14 -30 -26Z" fill="#E01A3C" ${s()}/><path d="M-24 -36 Q0 -26 24 -36" fill="none" stroke="#FF8FA3" stroke-width="3"/>` : ''}${o.did === 'door' ? `<path d="M16 -56 Q28 -58 36 -52" fill="none" ${s(9)}/><path d="M16 -56 Q28 -58 36 -52" fill="none" stroke="#C98B4A" stroke-width="4.5" stroke-linecap="round"/>` : ''}`,
}
const FOLD_WHO = {
  lady: (w) => tiny('#FFE3D3', at(60, 106, 0.98, w({ has: 'dress' }))),
  opener: (w) => tiny('#D9F1FB', `<rect x="72" y="14" width="26" height="88" fill="#FFF3B0" ${s(2.4)}/><path d="M98 14 L114 6 V112 L98 102z" fill="#9A6434" ${s(2.4)}/>${at(40, 106, 0.92, w({ did: 'door' }))}`),
  chair: (w, id) => tiny('#E2F4D9', id === 'chair' ? `${at(60, 106, 0.8, w({}))}${catG(60, 76, 0.26, 'sleep')}` : `${at(60, 108, 0.78, w({}))}${catG(60, 38, 0.2, 'happy')}`),
}
/** Маленькая сцена «что × какая складка»: своя складка — как задумано, чужая — нелепость. */
export function swapScene(set, head, fold) {
  if (set === 'things') return FOLD_THING[fold](OBJ[head])
  if (set === 'places') return FOLD_PLACE[fold](PLACE[head], head)
  return FOLD_WHO[fold](WHO[head], head)
}

