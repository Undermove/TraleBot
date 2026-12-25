// Картинки слов модуля «Наш двор»: ключ → SVG-строка 64×64. Соседи рисуются из people.ts, кот и вещи двора — здесь.
// Файл попадает в общий бандл через разминки, поэтому рисунки короткие. Эмодзи и надписей нет. id — с префиксом yd-.
import { bustInner, PROPS } from './people'
import type { Mood, Who } from './people'

const INK = '#2A1F18'
const LW = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (body: string) => `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${body}</svg>`
const at = (x: number, y: number, k: number, body: string) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`
const who = (w: Who, m: Mood = 'calm', x = 7, y = 3, k = 0.5) => at(x, y, k, bustInner(w, m))
const disc = (c: string) => `<circle cx="32" cy="32" r="30" fill="${c}"/>`

/** Кот-друг: голова и плечи, 40×40, точка (0,0) — середина низа. */
export const kitty = (x: number, y: number, k = 1) => at(x, y, k, `<path d="M-13 0Q-14-12 0-13Q14-12 13 0Z" fill="#9AA0A6" ${L}/><path d="M-13-32L-11-20M13-32L11-20" ${L}/><path d="M-14-17L-13-33L-5-28H5L13-33L14-17Q13-6 0-6Q-13-6-14-17Z" fill="#9AA0A6" ${L}/><path d="M-3-28v5M3-28v5" stroke="#6E747B" stroke-width="2"/><circle cx="-6" cy="-18" r="2.2" fill="${INK}"/><circle cx="6" cy="-18" r="2.2" fill="${INK}"/><path d="M-3-12q3 3 3 0q0 3 3 0" ${LW(1.5)}/><path d="M-10-5Q0 0 10-5" stroke="#1B5FB0" stroke-width="3.4" stroke-linecap="round"/>`)
/** Вещи двора в клетке 64×64: их же повторяет большая сцена (scene.ts). */
const T = {
  table: `<path d="M12 40V60M52 40V60" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M12 40V60M52 40V60" stroke="#A8662E" stroke-width="3.6" stroke-linecap="round"/><path d="M4 32H60V39H4Z" fill="#E0A45C" ${L}/>`,
  door: `<path d="M16 62V26H48V62Z" fill="#2E7F8C" ${L}/><path d="M21 31h9v13h-9zM34 31h9v13h-9zM21 48h9v10h-9zM34 48h9v10h-9z" fill="#4FA6B3" ${LW(1.4)}/><path d="M11 26L15 20H49L53 26Z" fill="#E01A3C" ${L}/>`,
  window: `<path d="M14 26H50V60H14Z" fill="#A9DCF2" ${L}/><path d="M32 26V60M14 43H50" ${L}/><path d="M11 60H53" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M14 26Q20 42 14 56M50 26Q44 42 50 56" fill="#fff" ${LW(1.4)}/>`,
  tree: (x = 32, k = 1) => at(x, 62, k, `<path d="M-5 0Q-2-16-5-28H5Q2-14 6 0Z" fill="#8C5A31" ${L}/><path d="M0-60Q18-60 19-46Q28-38 18-28Q10-22 0-26Q-10-22-18-28Q-28-38-19-46Q-18-60 0-60Z" fill="#4E9F3D" ${L}/><circle cx="-8" cy="-40" r="2.6" fill="#E01A3C"/><circle cx="7" cy="-46" r="2.6" fill="#E01A3C"/><circle cx="9" cy="-33" r="2.6" fill="#E01A3C"/>`),
  car: `<path d="M4 46V36Q4 32 10 31L17 20Q19 17 23 17H41Q45 17 47 20L54 31Q60 32 60 36V46Z" fill="#E8792B" ${L}/><path d="M17 31L23 22H30V31ZM34 22H41L47 31H34Z" fill="#CFEAF5" ${LW(1.5)}/><circle cx="17" cy="49" r="7" fill="#33291F" ${L}/><circle cx="47" cy="49" r="7" fill="#33291F" ${L}/><circle cx="17" cy="49" r="2.6" fill="#D9D4C8"/><circle cx="47" cy="49" r="2.6" fill="#D9D4C8"/>`,
  chair: (x = 32, k = 1) => at(x, 62, k, `<path d="M-14 0V-50M14 0V-26" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/><path d="M-14 0V-50M14 0V-26" stroke="#C98B4A" stroke-width="3" stroke-linecap="round"/><path d="M-17-29H17V-23H-17Z" fill="#E0A45C" ${L}/><path d="M-14-46H-9V-30H-14" fill="#E0A45C" ${L}/>`),
  stairs: `<path d="M4 62V52H15V42H26V32H37V22H48V12H62V19H54V29H43V39H32V49H21V62Z" fill="#C98B4A" ${L}/><path d="M56 19V62" stroke="${INK}" stroke-width="5"/>`,
  house: (x = 32, k = 1) => at(x, 62, k, `<path d="M-19 0V-30H19V0Z" fill="#F0C98C" ${L}/><path d="M-24-29L0-50L24-29Z" fill="#D8304A" ${L}/><path d="M-5 0V-14H5V0Z" fill="#2E7F8C" ${L}/><path d="M-15-24h7v7h-7zM8-24h7v7H8z" fill="#FFE27A" ${LW(1.4)}/>`),
}
const paw = (x: number, y: number, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})" fill="#5A4636"><ellipse cy="1.5" rx="3.2" ry="2.6"/><circle cx="-3.2" cy="-2" r="1.3"/><circle cy="-3.4" r="1.3"/><circle cx="3.2" cy="-2" r="1.3"/></g>`
// обращение: из портрета идёт звук — «зовут его»
const call = (w: Who, bg: string, m: Mood = 'happy') => S(`${disc(bg)}${who(w, m, 13, 5, 0.47)}<path d="M4 26Q0 34 4 42M9 29Q6 34 9 39" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/><path d="M4 26Q0 34 4 42" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`)
const plain = (w: Who, bg: string) => S(`${disc(bg)}${who(w)}`)
// работа: сосед и его дело
const job = (w: Who, bg: string, thing: string) => S(`<rect x="2" y="2" width="60" height="60" rx="12" fill="${bg}"/>${who(w, 'happy', 0, 6, 0.47)}<circle cx="50" cy="16" r="13" fill="#fff" ${L}/>${at(41, 7, 0.28, thing)}`)
const pill = `<g transform="rotate(-35 32 32)"><rect x="4" y="18" width="56" height="28" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M32 18h14a14 14 0 0 1 0 28H32z" fill="#E01A3C" stroke="${INK}" stroke-width="5"/></g>`
const book = `<path d="M4 14Q18 6 32 14Q46 6 60 14V54Q46 46 32 54Q18 46 4 54Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M32 14v40" stroke="${INK}" stroke-width="5"/>`
const pot = `<path d="M8 24H56V46Q56 58 44 58H20Q8 58 8 46Z" fill="#7B8793" stroke="${INK}" stroke-width="5"/><path d="M4 22H60M32 14v6" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`
const wheelCar = `<path d="M4 46V34L14 32L20 16H44L50 32L60 34V46Z" fill="#E8792B" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="18" cy="48" r="8" fill="${INK}"/><circle cx="46" cy="48" r="8" fill="${INK}"/>`
const place = (body: string, bg = '#E4F2DC') => S(`<rect x="1" y="1" width="62" height="62" rx="12" fill="${bg}"/>${body}`)
const go = (target: string) => S(`<rect x="1" y="1" width="62" height="62" rx="12" fill="#F6EBCB"/>${target}${paw(8, 56, 55)}${paw(17, 47, 55)}${paw(23, 56, 55)}<path d="M4 38h16m-6-6l7 6-7 6" stroke="#E01A3C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)
// рука показывает: крупная фигура рядом или маленькая вдали
const near = `<path d="M2 50L20 36" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M2 50L20 36" stroke="#E6AE78" stroke-width="5" stroke-linecap="round"/>`
const far = `<path d="M2 58L14 48" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M2 58L14 48" stroke="#E6AE78" stroke-width="5" stroke-linecap="round"/><path d="M19 43L38 28" stroke="#E01A3C" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>`
const guilty = (side: 'n' | 'f', w: Who, thing = '') => S(`<rect x="1" y="1" width="62" height="62" rx="12" fill="${side === 'n' ? '#FBE3CF' : '#DCE7F5'}"/>${side === 'n' ? who(w, 'shock', 19, 9, 0.44) + near : `<path d="M30 44H62" stroke="#8FA6C4" stroke-width="2"/>${who(w, 'shock', 38, 16, 0.24)}` + far}${thing ? `<circle cx="13" cy="14" r="11.5" fill="#fff" ${L}/>${at(4.5, 5.5, 0.27, thing)}` : ''}`)
export const THINGS = {
  khach: `<path d="M2 32Q14 10 32 10Q50 10 62 32Q50 54 32 54Q14 54 2 32Z" fill="#D98F3C" stroke="${INK}" stroke-width="4"/><path d="M14 32Q22 20 32 20Q42 20 50 32Q42 44 32 44Q22 44 14 32Z" fill="#FFF0B8"/><circle cx="32" cy="32" r="8" fill="#F5A800"/>`,
  cup: `<path d="M8 20H46V42Q46 56 32 56H22Q8 56 8 42Z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M46 26Q60 24 58 36Q56 46 44 44" stroke="${INK}" stroke-width="5" fill="none"/><ellipse cx="27" cy="21" rx="18" ry="5" fill="#6A3E1C" stroke="${INK}" stroke-width="3"/>`,
  key: `<circle cx="18" cy="32" r="13" fill="#F5B820" stroke="${INK}" stroke-width="4"/><circle cx="18" cy="32" r="5" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M31 32H60V42M50 32V40" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M31 32H60V42M50 32V40" stroke="#F5B820" stroke-width="4.5" stroke-linecap="round"/>`,
  glass: `<path d="M6 8H58V56H6Z" fill="#BFE4F7" stroke="${INK}" stroke-width="5"/><path d="M30 26L18 8L32 20L44 8L40 24L58 30L40 34L46 56L32 40L16 56L22 36L6 30Z" fill="#33485C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
}
const bubble = (inner: string) => S(`<path d="M6 8Q6 3 12 3H52Q60 3 60 10V38Q60 45 52 45H30L16 60L18 45H12Q4 45 4 38Z" fill="#fff" ${L}/>${inner}`)
const wolf = `<path d="M10 22L8 4L24 14H40L56 4L54 22Q58 40 32 60Q6 40 10 22Z" fill="#7B8793" ${L}/><path d="M18 34Q32 28 46 34Q42 52 32 58Q22 52 18 34Z" fill="#E9EDF0"/><path d="M17 26l9 4M47 26l-9 4" ${LW(3)}/><circle cx="23" cy="31" r="2.5" fill="#F5B820" ${LW(1)}/><circle cx="41" cy="31" r="2.5" fill="#F5B820" ${LW(1)}/><path d="M28 42h8l-4 5z" fill="${INK}"/><path d="M24 48l4 4 4-3 4 3 4-4" stroke="${INK}" stroke-width="2" fill="none"/><path d="M8 26Q2 30 1 38M56 26Q62 30 63 38" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`

/** Кот под машиной без карточки: стоит прямо на земле двора (праздник урока 10). */
export const catUnderCar = () => `<svg viewBox="0 9 64 53" fill="none" aria-hidden="true"><ellipse cx="32" cy="56" rx="30" ry="4" fill="${INK}" opacity=".2"/>${at(0, -6, 1, T.car)}${kitty(32, 60, 0.45)}</svg>`

export const ART: Record<string, string> = {
  n_neighbor: plain('neighbor', '#DDEBD0'), n_cook: plain('cook', '#FBE3CF'), n_driver: plain('driver', '#DCE7F5'),
  n_doctor: plain('doctor', '#CFE6F2'), come: S(`${disc('#FFF0C8')}<path d="M14 40Q14 24 22 20L40 14Q46 13 46 18L34 24L52 24Q57 25 55 30L52 44Q48 56 34 56Q18 56 14 40Z" fill="#E6AE78" ${L}/><path d="M50 12Q60 18 60 30M44 6Q50 5 55 7" stroke="#E01A3C" stroke-width="3.5" stroke-linecap="round"/>`),
  c_friend: call('friend', '#FFF0C8'), c_neighbor: call('neighbor', '#DDEBD0'), c_hello: S(`${disc('#FFE3B8')}${who('friend', 'happy', 13, 8, 0.45)}<path d="M4 26Q0 34 4 42M9 29Q6 34 9 39" stroke="#E01A3C" stroke-width="3.5" stroke-linecap="round"/><path d="M52 8l5-5M57 14l6-1M46 5l1-4" ${L}/>`),
  c_doctor: call('doctor', '#CFE6F2'), c_teacher: call('teacher', '#F7E1D0'), c_kids: call('kids', '#FFF0C8'), c_boy: call('boy', '#D8ECD3'),
  c_grandma: call('grandma', '#EADCF2'), c_girl: S(`${disc('#FBD9DE')}${who('girl', 'shock', 7, 3, 0.5)}<path d="M50 6h10v22H50z" fill="#E01A3C" ${L}/><path d="M53 12h4M53 17h4M53 22h4" stroke="#fff" stroke-width="2"/>`), c_man: call('man', '#F6E3B4'),
  c_batono: S(`${disc('#D5DEE6')}${who('giorgi', 'calm', 9, 8, 0.47)}<path d="M20 5h24" stroke="#F5B820" stroke-width="4" stroke-linecap="round"/>`), c_kalbatono: S(`${disc('#F3DCEA')}${who('elene', 'calm', 9, 8, 0.47)}<path d="M20 5h24" stroke="#F5B820" stroke-width="4" stroke-linecap="round"/>`),
  c_giorgi: call('giorgi', '#E9DFCB'), c_elene: call('elene', '#F3DCEA'),
  c_friends: S(`${disc('#FFE3B8')}${who('friend', 'happy', 0, 18, 0.36)}${who('girl', 'happy', 28, 18, 0.36)}${who('man', 'happy', 14, 6, 0.36)}`),
  j_doctor: job('doctor', '#CFE6F2', pill), j_teacher: job('teacher', '#F7E1D0', book), j_cook: job('cook', '#FBE3CF', pot), j_driver: job('driver', '#DCE7F5', wheelCar),
  p_table_under: place(T.table + kitty(32, 60, 0.62)), p_table_over: place(T.table + `<path d="M32 0V8" ${L}/><path d="M20 24Q20 12 32 12Q44 12 44 24Z" fill="#F5B820" ${L}/>` + kitty(32, 14, 0.36)), p_door_over: place(T.door + kitty(32, 21, 0.56), '#F7E6C8'), p_window_over: place(T.window + kitty(32, 26, 0.6), '#F7E6C8'),
  tree: place(T.tree()), p_tree_under: place(T.tree(32, 0.98) + kitty(46, 62, 0.6)), p_car_under: place(at(0, -6, 1, T.car) + kitty(32, 60, 0.45), '#E3DED2'), cat_car: place(at(4, -2, 0.88, T.car) + kitty(32, 58, 0.45) + `<path d="M48 60l6-4M52 63l8-1" stroke="#E01A3C" stroke-width="2.5" stroke-linecap="round"/>`, '#FFF0C8'), p_stairs_under: place(T.stairs + kitty(43, 62, 0.62), '#F7E6C8'),
  p_trees: place(T.tree(12, 0.8) + T.tree(52, 0.8) + kitty(32, 62, 0.66)), p_chairs: place(T.chair(12, 0.8) + at(64, 0, 1, `<g transform="scale(-1 1)">${T.chair(12, 0.8)}</g>`) + kitty(32, 60, 0.62), '#F6EBCB'), p_tree_house: place(T.tree(11, 0.74) + T.house(49, 0.62) + kitty(27, 62, 0.58)),
  g_house: go(T.house(42, 0.84)), g_tree: go(T.tree(43, 0.94)), g_door: go(at(18, 8, 0.86, T.door)), g_stairs: go(at(18, 8, 0.76, T.stairs)), ran_door: S(`<rect x="1" y="1" width="62" height="62" rx="12" fill="#DCE7F5"/>${at(26, 6, 0.86, T.door)}${kitty(17, 52, 0.75)}<path d="M2 34h8M1 42h6M3 50h5" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M8 60q3-7 6-6M20 54q5 0 6 6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`),
  who_did: S(`<rect x="1" y="1" width="62" height="62" rx="12" fill="#EADCF2"/>${at(4, 30, 0.46, THINGS.glass)}<g transform="translate(40 20)"><circle r="14" fill="#fff" ${L}/><path d="M9 11L20 25" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-4-4q0-5 5-5 5 0 5 4 0 4-5 5v3M1 8v.5" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/></g>`),
  aman: guilty('n', 'man'), iman: guilty('f', 'boy'), a_khach: guilty('n', 'boy', THINGS.khach), i_cup: guilty('f', 'grandma', THINGS.cup), a_key: guilty('n', 'girl', THINGS.key), broke: S(at(4, 4, 0.88, THINGS.glass)),
  my_coffee: S(`<rect x="1" y="1" width="62" height="62" rx="12" fill="#FBE3CF"/>${who('grandma', 'grump', 18, 6, 0.46)}${at(3, 34, 0.42, THINGS.cup.replace('#6A3E1C', '#fff'))}`),
  about_cat: S(`${at(2, 4, 0.94, book)}${kitty(17, 38, 0.6)}<path d="M39 20h13M39 28h13M39 36h9" stroke="#8A7A64" stroke-width="2.5" stroke-linecap="round"/>`), about_what: bubble(`<path d="M24 17q0-8 9-8t9 7q0 6-9 9v3M33 35v1" stroke="#E01A3C" stroke-width="4.5" stroke-linecap="round"/>`),
  about_ge: S(`<path d="M10 4H50Q56 4 56 10V60H14Q8 60 8 54V8Q8 4 10 4Z" fill="#2E7F8C" ${L}/><path d="M14 4V60" ${L}/><path d="M18 46L28 24L35 36L41 28L52 46Z" fill="#fff" ${LW(1.5)}/><circle cx="46" cy="16" r="5" fill="#F5B820" ${LW(1.5)}/>`), about_her: bubble(at(17, 5, 0.32, bustInner('giorgi', 'happy')) + `<path d="M8 14h6M8 22h5" stroke="#8A7A64" stroke-width="2.5" stroke-linecap="round"/>`),
  tell_cat: S(`<path d="M22 4H54Q61 4 61 11V28Q61 35 54 35H36L26 44V35H22Q16 35 16 28V11Q16 4 22 4Z" fill="#fff" ${L}/>${kitty(39, 32, 0.68)}${who('kids', 'happy', 0, 30, 0.3)}`),
  wolf: S(wolf), chair_cat: place(T.chair(30, 1) + kitty(33, 38, 0.8)), slipper: S(PROPS.slipper), ball_y: S(PROPS.ball),
}
