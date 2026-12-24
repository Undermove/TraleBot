// Объёмные картинки фраз модуля «Спор до конца»: вещь + значок роли (кто она в доводе: мнение, причина, пример, вывод).
// Ключ → SVG 64×64; сами вещи — things.ts, герои суда — sprites.ts.
import { INK, art, gl, inner, s } from './things'
import { FACE } from './faces'

const at = (k: string, x: number, y: number, z: number) => `<g transform="translate(${x} ${y}) scale(${z})">${inner(k)}</g>`
const face = (k: keyof typeof FACE, x: number, y: number, z: number) => `<svg x="${x}" y="${y}" width="${64 * z}" height="${64 * z}" viewBox="0 0 64 64">${FACE[k].replace(/^<svg[^>]*>|<defs>.*?<\/defs>|<\/svg>\s*$/g, '')}</svg>`
const chip = (x: number, y: number, fill: string, body: string) => `<g transform="translate(${x} ${y})"><circle cx="11" cy="11" r="11" fill="${fill}" ${s(1.6)}/>${body}</g>`
// значки ролей: основание, «1», фото, плюс, крыша
const ROLE = {
  o: chip(41, 41, '#5E9BE6', `<path d="M5 14h12M7 9h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  one: chip(41, 41, '#EE9468', `<path d="M8 8l4-3v12" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`),
  ex: chip(41, 41, '#F5B820', `<path d="M5 7h12v9H5z" fill="#fff" ${s(1.2)}/><path d="M6 15l4-4 3 3 2-2 2 3" ${s(1.2)}/>`),
  plus: chip(41, 41, '#7CCB7F', `<path d="M11 5v12M5 11h12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/>`),
  so: chip(41, 41, '#E01A3C', `<path d="M4 13l7-7 7 7M8 13v4h6v-4" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`),
  but: chip(41, 41, '#FFFDF6', `<path d="M11 4v3M11 15v3M4 11h3M15 11h3" stroke="#F5B820" stroke-width="2.600" stroke-linecap="round"/><circle cx="11" cy="11" r="3.600" fill="#F5B820"/>`),
}
const block = (fill: string, y = 22) => `<rect x="5" y="${y}" width="54" height="24" rx="5" fill="url(#db-${fill})" ${s()}/>${gl(`M11 ${y + 6}h22`)}`
const vs = (a: string, b: string) => at(a, -3, -3, 0.72) + `<g opacity=".55">${at(b, 34, 2, 0.45)}</g>`
const spot = (thing: string, place: string) => at(place, 0, 8, 0.9) + at(thing, 16, -3, 0.52)
const said = (body: string) => `<path d="M10 3h44q7 0 7 7v30q0 7-7 7H33L20 61l1-14H10q-7 0-7-7V10q0-7 7-7z" fill="url(#db-paper)" ${s()}/>${body}`
const curtain = (body: string) => `<rect x="4" y="6" width="56" height="52" fill="#FFF3C9" ${s()}/>${body}<path d="M4 6h18Q20 34 8 58H4zM60 6H42q2 28 14 52h4z" fill="url(#db-red)" ${s()}/><rect x="2" y="3" width="60" height="6" rx="3" fill="url(#db-gold)" ${s(1.4)}/>`
const tick = `<path d="M40 48l6 7 13-15" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 48l6 7 13-15" stroke="#3E8E41" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
const scale = (l: string, r: string, tilt: number) => `<path d="M32 12v42M22 58h20" ${s(4)}/><g transform="rotate(${tilt} 32 14)"><path d="M8 14h48" ${s(4)}/><path d="M8 14l-6 16h12zM56 14l-6 16h12z" ${s(1.4)}/><path d="M1 30h14q-1 8-7 8t-7-8zM49 30h14q-1 8-7 8t-7-8z" fill="url(#db-gold)" ${s(1.4)}/>${l ? at(l, 0, 14, 0.25) : ''}${r ? at(r, 48, 14, 0.25) : ''}</g>`

const A: Record<string, string> = {
  pirvel: block('brick', 34) + `<path d="M24 14l10-8v24" ${s(8)}/><path d="M24 14l10-8v24" stroke="#F5B820" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  jer1: `<path d="M22 60V40l-8-10q0-6 6-4l8 7V9q0-6 5-6t5 6v18l14 4q6 2 5 9l-3 20z" fill="#F6CBA8" ${s()}/><path d="M20 52h34v9H20z" fill="url(#db-blue)" ${s()}/>`,
  mag: `<rect x="8" y="12" width="44" height="40" rx="3" fill="#fff" ${s()} transform="rotate(-8 30 32)"/><g transform="rotate(-8 30 32)"><rect x="13" y="17" width="34" height="24" fill="#BFE3FF"/><path d="M13 41l11-14 8 9 6-6 9 11z" fill="url(#db-leaf)" ${s(1.2)}/></g>${at('lens', 30, 28, 0.52)}`,
  magaliti: `<rect x="14" y="4" width="36" height="42" rx="3" fill="#fff" ${s()} transform="rotate(9 32 25)"/><rect x="10" y="12" width="38" height="44" rx="3" fill="#fff" ${s()} transform="rotate(-5 29 34)"/><g transform="rotate(-5 29 34)"><rect x="14" y="16" width="30" height="26" fill="#FFE9A6"/><circle cx="22" cy="25" r="5" fill="#F5B820"/><path d="M14 42l12-12 8 7 5-4 5 9z" fill="#1B5FB0"/></g>`,
  garda: block('brick', 36) + `<path d="M32 4v28M18 18h28" ${s(11)}/><path d="M32 4v28M18 18h28" stroke="#7CCB7F" stroke-width="7" stroke-linecap="round"/>`,
  ase: `<path d="M4 34L32 8l28 26z" fill="url(#db-red)" ${s()}/>` + block('brick', 36) + gl('M20 27l12-11'),
  erti: scale('cloud', '', -14), meore: scale('', 'sun', 14),
  samag: at('cloud', -2, -4, 0.68) + at('sun', 26, 24, 0.6) + `<path d="M20 44q3 10 12 11M27 50l6 5-6 5" ${s(3)}/>`,
  mokled: `<path d="M12 50L46 8M52 50L18 8" ${s(6)}/><path d="M12 50L46 8M52 50L18 8" stroke="#DCE3EA" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="52" r="8" stroke="#E01A3C" stroke-width="5"/><circle cx="51" cy="52" r="8" stroke="#E01A3C" stroke-width="5"/><circle cx="32" cy="27" r="3" fill="${INK}"/>`,
  sabol: `<path d="M14 4v56" ${s(5)}/><path d="M16 6h42l-8 13 8 13H16z" fill="#fff" ${s()}/><path d="M16 6h11v9H16zM38 6h11v9H38zM27 15h11v9H27zM49 15l2 4-3 5h-10v-9zM16 24h11v8H16zM38 24h11l4 8H38z" fill="${INK}"/>`,
  nothing: `<circle cx="32" cy="32" r="21" stroke="${INK}" stroke-width="13"/><circle cx="32" cy="32" r="21" stroke="#CDD6E0" stroke-width="9"/><path d="M10 54L54 10" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M10 54L54 10" stroke="#1B5FB0" stroke-width="5" stroke-linecap="round"/>`,
  disagree: `<path d="M20 60V38Q8 36 8 24q0-9 9-9 2-10 12-10t11 8q12-3 15 8 3 13-9 17v22z" fill="#9AA0A6" ${s()}/><ellipse cx="32" cy="28" rx="10" ry="8" fill="#F2A7B0" ${s(1.4)}/><circle cx="17" cy="23" r="3.400" fill="#F2A7B0"/><circle cx="27" cy="13" r="3.400" fill="#F2A7B0"/><circle cx="39" cy="14" r="3.400" fill="#F2A7B0"/><circle cx="48" cy="22" r="3.400" fill="#F2A7B0"/><path d="M4 8l4 5M60 6l-4 6" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/>`,
  mosam: face('judge', 0, 0, 0.86) + at('ladle', 34, 28, 0.52), motsme: face('dog', 0, 0, 0.86) + at('bubble', 34, -2, 0.46),
  advok: `<path d="M23 18v-7q0-4 4-4h10q4 0 4 4v7" ${s(4)}/><rect x="5" y="18" width="54" height="38" rx="6" fill="url(#db-wood)" ${s()}/><path d="M5 34h54" ${s(2)}/><rect x="26" y="29" width="12" height="11" rx="2" fill="url(#db-gold)" ${s(1.500)}/>${gl('M12 25h22')}`,
  mtkits: `<rect x="6" y="12" width="40" height="46" rx="3" fill="url(#db-paper)" ${s()}/><path d="M13 22h22M13 30h14M13 38h18" stroke="#8E9AA8" stroke-width="3" stroke-linecap="round"/><path d="M34 42q6-7 12 0 5 9-6 11-11-1-6-11z" fill="#9AA0A6" ${s(1.3)}/><circle cx="32" cy="38" r="2.600" fill="#9AA0A6"/><circle cx="40" cy="34" r="2.600" fill="#9AA0A6"/><circle cx="48" cy="38" r="2.600" fill="#9AA0A6"/>${at('lens', 28, 2, 0.5)}`,
  damnash: face('cat', 0, 0, 0.9) + `<path d="M20 45q12 9 24 0-1 10-12 10T20 45z" fill="#FFF3F5" ${s(1.4)}/><circle cx="50" cy="12" r="10" fill="#E01A3C" ${s()}/><path d="M50 6v7M50 17v.5" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/>`,
  udanash: face('cat', 0, 0, 0.9) + `<circle cx="49" cy="50" r="12" fill="#7CCB7F" ${s()}/><path d="M43 50l4 5 8-9" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  turme: curtain(`<circle cx="32" cy="32" r="13" fill="url(#db-gold)" ${s()}/><path d="M32 23v11M32 40v.5" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/>`),
  tkva: said(face('dog', 14, 5, 0.6)), romel: `<path d="M22 6h32q5 0 5 5v42q0 5-5 5H22L4 32z" fill="url(#db-paper)" ${s()}/><circle cx="17" cy="32" r="4.500" fill="#1B5FB0" ${s(1.300)}/><path d="M17 32Q2 20 6 6" ${s(2)}/><path d="M30 22h20M30 32h20M30 42h12" stroke="#E01A3C" stroke-width="3.600" stroke-linecap="round"/>`,

  sea_o: vs('sea', 'mount') + ROLE.o, sea_1: at('sea', 0, 0, 0.94) + ROLE.one, sea_ex: at('sea', -2, 0, 0.66) + face('bomb', 24, 4, 0.56) + ROLE.ex, sea_2: at('sea', 0, 14, 0.75) + at('sun', 24, -4, 0.62) + ROLE.plus, sea_so: at('train', -2, 22, 0.62) + at('sea', 24, -4, 0.62) + ROLE.so,
  mt_o: at('mount', 0, 0, 0.94) + ROLE.o, mt_1: at('mount', 0, 8, 0.86) + `<path d="M34 10q9-7 16 0t12-3M38 20q7-5 12 0" stroke="#5E9BE6" stroke-width="3.400" stroke-linecap="round"/>` + ROLE.one, mt_but: at('mount', 0, 12, 0.8) + at('cloud', -2, -6, 0.5) + at('sun', 34, -4, 0.45) + ROLE.but, mt_so: at('bus', -2, 24, 0.6) + at('mount', 22, -4, 0.66) + ROLE.so, mt_end: at('train', -2, 24, 0.6) + at('mount', 22, -4, 0.66) + ROLE.so,
  cat_o: vs('cat', 'dog') + ROLE.o, cat_1: at('cat', -2, 10, 0.78) + `<path d="M50 6q9 0 9 9 0 5-4 8v5H45v-5q-4-3-4-8 0-9 9-9z" fill="url(#db-gold)" ${s(1.5)}/>` + ROLE.one, cat_ex: at('dooropen', 14, 0, 0.8) + at('cat', -4, 20, 0.6) + ROLE.ex, cat_2: at('cat', -2, 8, 0.8) + `<path d="M44 14l10-7v14zM44 14L34 7v14z" fill="#E01A3C" ${s(1.5)}/>` + ROLE.plus, cat_so: at('cat', -1, -1, 0.86) + ROLE.so,
  dog_1: vs('dog', 'cat'), kh_1: at('khach', 0, 2, 0.9) + ROLE.one, kh_ex: at('khach', -4, -2, 0.74) + at('coin', 24, 0, 0.6) + ROLE.ex, kh_2: at('khach', -2, 14, 0.7) + at('coin', 26, -4, 0.55) + ROLE.plus, kh_end: at('khach', -1, -1, 0.92) + ROLE.so, khin_o: vs('khin', 'khach'), khin_1: at('khin', 0, 2, 0.9) + ROLE.one,
  law_o: face('cat', 0, 0, 0.86) + ROLE.o, law_1: at('sofa', 0, 10, 0.8) + at('cat', 8, -4, 0.52) + ROLE.one, law_2: at('dooropen', 0, 0, 0.92) + ROLE.plus, law_so: face('cat', -2, -2, 0.86) + tick,
  ar_food: scale('coin', 'khin', 0) , ar_mount: scale('cloud', 'mount', 0), ar_street: scale('noise', 'metro', 0), ar_flat: scale('flat', 'sun', 0), ar_sea: scale('crowd', 'sea', 0), ar_bus: scale('bus', 'train', 0),
  t_cake: said(at('table', 14, 14, 0.56) + at('cake', 20, 3, 0.36)), t_key: said(at('table', 14, 14, 0.56) + at('key', 20, 4, 0.36)), t_yard: said(at('yard', 8, 4, 0.62) + at('cat', 32, 20, 0.36)), t_win: said(at('windowopen', 13, 5, 0.6)), t_kitchen: said(at('fridge', 4, 6, 0.58) + face('bomb', 28, 12, 0.46)), t_slept: said(at('sofa', 12, 14, 0.62) + at('cat', 20, 4, 0.36)),
  p_cake: spot('cake', 'table') + at('lens', 36, 32, 0.44), p_table: spot('jacket', 'table') + at('lens', 36, 32, 0.44), p_wait: at('cat', -2, 14, 0.62) + at('dog', 34, -2, 0.4) + at('lens', 36, 32, 0.44), p_dog: at('kennel', 2, 4, 0.88) + at('dog', 18, 28, 0.42) + at('lens', 36, 32, 0.44), p_fish: at('fish', 0, 18, 0.72) + face('bomb', 28, -4, 0.5) + at('lens', 36, 32, 0.44),
  w_cake: curtain(face('bomb', 13, 8, 0.58) + at('cake', 20, 34, 0.38)), w_key: curtain(face('bomb', 13, 8, 0.58) + at('key', 20, 34, 0.38)), w_win: curtain(at('windowopen', 16, 20, 0.52) + face('nino', 16, 7, 0.46)), w_cheese: curtain(at('dog', 15, 8, 0.54) + at('cheese', 20, 34, 0.38)), w_fish: curtain(at('fridgeopen', 12, 11, 0.68)),
  s_say: face('bomb', 0, 6, 0.8) + at('bubble', 32, -2, 0.5), s_truth: face('cat', 0, 8, 0.8) + at('bubble', 32, -2, 0.5), s_not: face('cat', 0, 0, 0.86) + `<path d="M36 56L58 34" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M37 34l20 21M57 34L37 55" stroke="#E01A3C" stroke-width="5" stroke-linecap="round"/>`, s_inno: face('cat', 2, 8, 0.8) + tick + at('sun', -2, -4, 0.32), s_fridge: face('bomb', -4, 14, 0.7) + at('fridge', 28, -2, 0.62),
  g_fish: at('fish', 4, 26, 0.72) + face('cat', 16, 0, 0.56), g_guilty: face('goose', 0, 0, 0.8) + face('cat', 34, 30, 0.48), g_window: at('window', 0, 0, 0.92) + at('cat', 24, 26, 0.5), g_yard: at('yard', 0, 0, 0.92) + at('cat', 30, 26, 0.46), g_cheese: at('cheese', 0, 24, 0.7) + face('cat', 24, 0, 0.56), g_door: at('dooropen', 2, 0, 0.96),
}
export const ART: Record<string, string> = {
  ...Object.fromEntries(Object.entries(A).map(([k, b]) => [k, art(k, b)])),
  // реквизит мультиков
  ep_balloon: art('ep_balloon', block('blue')), ep_brick: art('ep_brick', block('brick')), ep_photo: art('ep_photo', block('gold') + `<rect x="38" y="25" width="16" height="16" fill="#BFE3FF" ${s(1.3)}/><path d="M38 41l6-8 5 5 5-4v7z" fill="#3E8E41"/>`),
  ep_roof: art('ep_roof', `<path d="M4 46L18 20h28l14 26z" fill="url(#db-red)" ${s()}/>${gl('M21 27h16')}`), ep_plus: art('ep_plus', block('leaf')),
  ep_paw: art('ep_paw', A.disagree), ep_cloud: art('ep_cloud', inner('cloud')), ep_sun: art('ep_sun', inner('sun')), ep_scale: art('ep_scale', scale('', '', -14)), ep_scale0: art('ep_scale0', scale('cloud', 'sun', 0)),
  ep_dog: art('ep_dog', inner('dog')), ep_judge: art('ep_judge', A.mosam), ep_fridge: art('ep_fridge', inner('fridge')), ep_fish: art('ep_fish', inner('fish')), ep_tag: art('ep_tag', A.romel), ep_flat: art('ep_flat', inner('flat')), ep_khin: art('ep_khin', inner('khin')), ep_shade: art('ep_shade', said(`<g style="filter:brightness(.15)">${at('cat', 14, 6, 0.5)}</g>`)),
}

/** Фотография-улика «Кошачьего суда»: вещь и обстоятельство (cases.ts, Photo). */
export function photo(a: string, b: string): string {
  const who = b === 'bomb' ? 'bomb' : 'nino'
  const S: Record<string, string> = {
    table: at('table', 4, 14, 0.8) + at(a, 14, -2, 0.52), sofa: at('sofa', 4, 14, 0.8) + at(a, 17, 8, 0.46), fridge: at('fridgeopen', 2, 0, 0.98) + at(a, 25, 20, 0.36),
    window: at('window', 2, 0, 0.92) + at(a, 17, 24, 0.46), door: at('door', 2, 0, 0.98) + at(a, 18, 14, 0.42), kennel: at('kennel', 4, -4, 0.88) + at(a, 16, 28, 0.52), home: `<rect width="64" height="64" fill="#FBE3BC"/>` + at('window', 33, 2, 0.42) + at('sofa', 0, 18, 0.76) + at(a, 11, 6, 0.5),
    waitdog: at(a, -2, 20, 0.66) + at('bubble', 26, -4, 0.62) + `<circle cx="46" cy="11" r="11" fill="#FFFDF6"/>` + at('dog', 35, 0, 0.34), waitcat: at(a, -2, 20, 0.66) + at('bubble', 26, -4, 0.62) + `<circle cx="46" cy="11" r="11" fill="#FFFDF6"/>` + at('cat', 35, 0, 0.34),
    sleep: at('sofa', 2, 16, 0.76) + `<g transform="rotate(-18 28 26)">${at(a, 11, 8, 0.52)}</g><path d="M46 6h8l-8 9h8M56 18h5l-5 6h5" ${s(2.4)}/>`, eat: at(a, 10, -2, 0.7) + at('fish', 8, 30, 0.72),
  }
  return art(`photo-${a}-${b}`, `<rect width="64" height="64" fill="${b === 'fridge' ? '#CFE7F6' : '#E9F3DC'}"/>` + (S[b] ?? face(who as keyof typeof FACE, -4, 0, 0.66) + at(a, 24, 26, 0.6) + at('coin', 40, -2, 0.36)))
}
