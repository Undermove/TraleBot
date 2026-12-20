// @ts-nocheck — SVG-строки картинок модуля «Нравится».
// Объёмные картинки 64×64 в духе city/foodArt.ts: заливка градиентом, тёмная обводка, блик и мягкая тень.
// Герои «кому»: я — корзина ученика, ты — Бомбора, он — кот, она — Нино. Значки поверх героя: сердце — нравится,
// перечёркнутое сердце — не нравится, сумка — нужно, облачко — помню, пустое облачко — забыл.
// Все id градиентов — с префиксом lt-. Без букв и надписей.

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string, defs = '') => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const rg = (id, a, b) => `<radialGradient id="${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`
const sh = (cx = 32, cy = 58, rx = 20) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.2" fill="${INK}" opacity=".16"/>`
const gloss = (x, y, rx = 4, ry = 2.4, r = -25) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".55"/>`

/* ═════════ Герои «кому» ═════════ */
// Бомбора — голова: мех, тёмные уши, светлая мордочка
const bombHead = (x, y, s = 1, mood = 'happy') => `<g transform="translate(${x} ${y}) scale(${s})">
  <circle cx="-13" cy="-12" r="6" fill="#C98B4A" ${L}/><circle cx="13" cy="-12" r="6" fill="#C98B4A" ${L}/>
  <circle cx="0" cy="0" r="16" fill="url(#lt-fur)" ${L}/>
  <ellipse cx="1" cy="5" rx="8" ry="6" fill="#FDF6EA"/>
  ${mood === 'sad' ? `<path d="M-8 -3q2.5 -2 5 0M3 -3q2.5 -2 5 0" fill="none" ${L2}/>` : `<circle cx="-5.5" cy="-2" r="2" fill="${INK}"/><circle cx="6.5" cy="-2" r="2" fill="${INK}"/>`}
  <ellipse cx="1" cy="3" rx="2.4" ry="1.7" fill="${INK}"/>
  ${mood === 'sad' ? `<path d="M-3 10q4 -3 8 0" fill="none" ${L2}/>` : `<path d="M-3 6.5q4 4 8 0" fill="none" ${L2}/>`}
  <circle cx="-9" cy="5" r="2.4" fill="#F2A7B0" opacity=".7"/><circle cx="11" cy="5" r="2.4" fill="#F2A7B0" opacity=".7"/></g>`
// кот — серый полосатый, синий ошейник
const catHead = (x, y, s = 1, mood = 'happy') => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-14 -6l-2 -16 11 8zM14 -6l2 -16 -11 8z" fill="#9AA0A8" ${L}/>
  <ellipse cx="0" cy="1" rx="16" ry="14" fill="url(#lt-catf)" ${L}/>
  <path d="M-4 -12l1 5M0 -13v5M4 -12l-1 5" ${L2}/>
  ${mood === 'sad' ? `<path d="M-9 -1h5M4 -1h5" ${L2}/>` : `<ellipse cx="-6" cy="-1" rx="2" ry="2.6" fill="${INK}"/><ellipse cx="6" cy="-1" rx="2" ry="2.6" fill="${INK}"/>`}
  <path d="M-1.5 4h3l-1.5 2z" fill="#E98B9B" ${L2} stroke-width="1.2"/>
  ${mood === 'sad' ? `<path d="M-4 10q4 -3 8 0" fill="none" ${L2}/>` : `<path d="M-4 7q2 2 4 0q2 2 4 0" fill="none" ${L2}/>`}
  <path d="M-16 4h-7M-16 7l-6 2M16 4h7M16 7l6 2" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M-10 13q10 4 20 0" fill="none" stroke="#1B5FB0" stroke-width="3.4" stroke-linecap="round"/></g>`
// Нино — голова: тёмные волосы, красная кофта
const ninoHead = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-15 -2Q-17 -20 0 -20Q17 -20 15 -2L16 14Q9 17 7 9L-7 9Q-9 17 -16 14Z" fill="#3A2412" ${L2}/>
  <circle cx="0" cy="0" r="12" fill="#F6CBA8" ${L}/>
  <path d="M-12 -2Q-11 -15 0 -14Q11 -15 12 -2Q6 -9 -1 -8Q-7 -8 -12 -2Z" fill="#3A2412"/>
  <circle cx="-4.5" cy="1" r="1.6" fill="${INK}"/><circle cx="4.5" cy="1" r="1.6" fill="${INK}"/>
  <path d="M-3.5 6q3.5 3 7 0" fill="none" ${L2} stroke-width="1.4"/>
  <circle cx="-8" cy="5" r="2.2" fill="#F2A7B0" opacity=".7"/><circle cx="8" cy="5" r="2.2" fill="#F2A7B0" opacity=".7"/></g>`
// корзина ученика — «мне»
const basket = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-12 -8q12 -18 24 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-12 -8q12 -18 24 0" fill="none" stroke="#C98B4A" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M-18 -8h36l-5 20h-26z" fill="url(#lt-bsk)" ${L}/>
  <path d="M-12 -8l3 20M0 -8v20M12 -8l-3 20M-17 -1h34M-15 6h30" stroke="#8C5A31" stroke-width="1.5"/>
  <path d="M-19 -9h38" ${L}/></g>`
const FACE_DEFS = lg('lt-fur', '#F2C08E', '#D9925A') + lg('lt-catf', '#B9BEC6', '#8A9099') + lg('lt-bsk', '#E8B270', '#B9793F') + lg('lt-hrt', '#FF6B85', '#D3123A') + lg('lt-bag', '#7FC0F0', '#2D78C4')

/* ═════════ Значки ═════════ */
const heart = (x, y, s = 1, col = 'url(#lt-hrt)') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 7C-9 0 -11 -4 -8 -8C-5 -11 -1 -9 0 -6C1 -9 5 -11 8 -8C11 -4 9 0 0 7Z" fill="${col}" ${L2}/>${gloss(-4.5, -5.5, 2, 1.2)}</g>`
const noHeart = (x, y, s = 1) => heart(x, y, s, '#C9C1B4') + `<path d="M${x - 9 * s} ${y + 7 * s}L${x + 9 * s} ${y - 9 * s}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 9 * s} ${y + 7 * s}L${x + 9 * s} ${y - 9 * s}" stroke="#E01A3C" stroke-width="2.6" stroke-linecap="round"/>`
const bag = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 -6q0 -6 4 -6t4 6" fill="none" ${L2}/><path d="M-9 -6h18l2 14h-22z" fill="url(#lt-bag)" ${L2}/>${gloss(-4, -2, 2, 1.4)}</g>`
const cloud = (x, y, s = 1, inner = '', dashed = false) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-14" cy="14" r="2" fill="#fff" ${L2} stroke-width="1.2"/><circle cx="-9" cy="9" r="3" fill="#fff" ${L2} stroke-width="1.4"/>
  <path d="M-8 4Q-14 4 -13 -2Q-14 -9 -6 -9Q-3 -15 4 -13Q10 -16 13 -9Q19 -8 17 -1Q19 6 11 5Q6 9 0 6Q-5 9 -8 4Z" fill="${dashed ? '#F4F0E8' : '#fff'}" ${L2} ${dashed ? 'stroke-dasharray="3 3"' : ''}/>${inner}</g>`
const clockBack = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="7" fill="#FFF3C2" ${L2}/><path d="M0 -4v4h3" fill="none" ${L2}/><path d="M-9 -3a9 9 0 0 1 4 -6" fill="none" ${L2}/><path d="M-6 -10l1 2 -3 0z" fill="${INK}"/></g>`

/* ═════════ Вещи лавки и вкусы ═════════ */
const fish = (x = 32, y = 34, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0Q-8 -16 10 -6L22 -13L19 0L22 13L10 6Q-8 16 -22 0Z" fill="url(#lt-fish)" ${L}/>
  <path d="M-4 -9q4 9 0 18M2 -8q4 8 0 16" fill="none" stroke="#3E7FA8" stroke-width="1.6" opacity=".6"/><circle cx="-14" cy="-2" r="2.6" fill="#fff" ${L2}/><circle cx="-14" cy="-2" r="1.1" fill="${INK}"/>${gloss(-6, -7, 6, 2)}</g>`
const FISH_DEFS = lg('lt-fish', '#9FD3F0', '#4C93C7')

export const PICS: Record<string, string> = {
  /* герои */
  me: S(sh() + basket(32, 36, 1.25), FACE_DEFS),
  you: S(sh() + bombHead(32, 32, 1.35), FACE_DEFS),
  he: S(sh() + catHead(32, 34, 1.3), FACE_DEFS),
  nino: S(sh() + ninoHead(32, 34, 1.5), FACE_DEFS),
  /* нравится: кому — сердце */
  like_me: S(sh() + basket(28, 40, 1.05) + heart(46, 16, 1.2), FACE_DEFS),
  like_this: S(sh() + basket(26, 42, 0.95) + `<g transform="translate(40 30)"><rect x="-8" y="-12" width="16" height="20" rx="4" fill="#F5B820" ${L2}/><path d="M-8 -4h16" ${L2}/>${gloss(-3, -8, 2, 1.2)}</g>` + heart(48, 12, 0.95), FACE_DEFS),
  like_much: S(sh() + basket(28, 42, 1) + heart(40, 16, 1.2) + heart(54, 26, 0.75) + heart(22, 12, 0.7), FACE_DEFS),
  dislike_me: S(sh() + basket(28, 40, 1.05) + noHeart(46, 16, 1.1), FACE_DEFS),
  like_you: S(sh() + bombHead(28, 36, 1.15) + heart(50, 14, 1.1), FACE_DEFS),
  ask_like: S(sh() + bombHead(28, 36, 1.15) + cloud(46, 16, 0.9, heart(1, -2, 0.7)), FACE_DEFS),
  like_he: S(sh() + catHead(28, 38, 1.1) + heart(50, 14, 1.1), FACE_DEFS),
  dislike_he: S(sh() + catHead(28, 38, 1.1, 'sad') + noHeart(50, 14, 1), FACE_DEFS),
  like_nino: S(sh() + ninoHead(28, 38, 1.25) + heart(50, 14, 1.1), FACE_DEFS),
  cat_fish: S(sh(32, 59, 24) + catHead(22, 26, 0.95) + fish(40, 48, 0.62) + heart(52, 12, 0.85), FACE_DEFS + FISH_DEFS),
  /* понравилось — сердце и стрелка часов назад */
  liked_me: S(sh() + basket(26, 42, 0.95) + heart(44, 18, 1.15) + clockBack(52, 42, 0.9), FACE_DEFS),
  disliked_me: S(sh() + basket(26, 42, 0.95) + noHeart(44, 18, 1.05) + clockBack(52, 42, 0.9), FACE_DEFS),
  liked_you: S(sh() + bombHead(26, 38, 1.05) + heart(46, 16, 1) + clockBack(52, 42, 0.9), FACE_DEFS),
  liked_he: S(sh() + catHead(26, 38, 1.05) + heart(46, 16, 1) + clockBack(52, 42, 0.9), FACE_DEFS),
  liked_then: S(sh() + basket(26, 42, 0.95) + heart(44, 16, 1.05) + `<g transform="translate(50 42)"><rect x="-8" y="-7" width="16" height="13" rx="2" fill="#E8D3A8" ${L2}/><path d="M-5 4l4 -5 3 3 2 -2 3 4z" fill="#A57A47"/></g>`, FACE_DEFS),
  /* нужно: кому — сумка */
  need_me: S(sh() + basket(28, 40, 1.05) + bag(48, 16, 1.2), FACE_DEFS),
  need_you: S(sh() + bombHead(28, 36, 1.15) + bag(50, 16, 1.1), FACE_DEFS),
  need_he: S(sh() + catHead(28, 38, 1.1) + bag(50, 16, 1.1), FACE_DEFS),
  ask_need: S(sh() + bombHead(28, 36, 1.15) + cloud(46, 16, 0.9, bag(1, 0, 0.6)), FACE_DEFS),
  /* помню и забыл — облачко */
  rem_me: S(sh() + basket(24, 44, 0.9) + cloud(40, 20, 1.1, heart(0, -2, 0.6)), FACE_DEFS),
  rem_you: S(sh() + bombHead(24, 40, 1) + cloud(42, 18, 1.05, heart(0, -2, 0.6)), FACE_DEFS),
  rem_he: S(sh() + catHead(24, 40, 1) + cloud(42, 18, 1.05, heart(0, -2, 0.6)), FACE_DEFS),
  norem_me: S(sh() + basket(24, 44, 0.9) + cloud(40, 20, 1.1, '', true), FACE_DEFS),
  forgot_me: S(sh() + basket(22, 44, 0.9) + cloud(40, 20, 1.1, `<g opacity=".45">${keyArt(0, -1, 0.45)}</g>`, true), FACE_DEFS + KEY_DEFS()),
  forgot_you: S(sh() + bombHead(22, 40, 1, 'sad') + cloud(42, 18, 1.05, `<g opacity=".45">${keyArt(0, -1, 0.45)}</g>`, true), FACE_DEFS + KEY_DEFS()),
  forgot_he: S(sh() + catHead(22, 40, 1, 'sad') + cloud(42, 18, 1.05, `<g opacity=".45">${keyArt(0, -1, 0.45)}</g>`, true), FACE_DEFS + KEY_DEFS()),
  forget_often: S(sh() + basket(22, 44, 0.9) + cloud(40, 20, 1.1, `<g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".55"><path d="M-6 -2a6 6 0 1 1 6 6"/><path d="M0 4l-3 3"/></g>`, true), FACE_DEFS),
  reminder: S(sh() + `<g transform="translate(30 36)"><path d="M-6 18V-6q0 -6 6 -6t6 6v24z" fill="#F6CBA8" ${L}/><path d="M-7 -1h14M-7 3h14" stroke="#E01A3C" stroke-width="3"/><path d="M7 1q10 -2 12 6" fill="none" stroke="#E01A3C" stroke-width="2.4" stroke-linecap="round"/><path d="M-4 -10q4 -3 8 0" fill="none" ${L2}/></g>`),
  promise: S(sh() + bombHead(26, 38, 1.05) + `<g transform="translate(48 18)"><circle r="9" fill="#2E8B57" ${L2}/><path d="M-4 0l3 3 5 -6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`, FACE_DEFS),
  interest: S(sh() + bombHead(24, 38, 1) + `<g transform="translate(44 22)"><circle r="10" fill="#DFF1FF" ${L}/>${gloss(-3, -4, 3, 1.8)}<path d="M7 7l8 8" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M7 7l8 8" stroke="#C98B4A" stroke-width="2.6" stroke-linecap="round"/><path d="M-2 -14l1.5 3 3 .5 -2.2 2 .6 3 -2.9 -1.5 -2.9 1.5 .6 -3 -2.2 -2 3 -.5z" fill="#F5B820" ${L2} stroke-width="1"/></g>`, FACE_DEFS),
  nointerest: S(sh() + bombHead(24, 38, 1, 'sad') + `<g transform="translate(46 20)"><circle r="9" fill="#EEE8DC" ${L}/><path d="M6 6l7 7" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M-5 0h10" ${L2}/></g>`, FACE_DEFS),

  /* вещи лавки */
  fish: S(sh() + fish(), FISH_DEFS),
  watch: S(sh() + `<g transform="translate(32 32)"><path d="M-7 -26h14l2 12h-18zM-7 26h14l2 -12h-18z" fill="#7A4A26" ${L}/><circle r="15" fill="url(#lt-gold)" ${L}/><circle r="11" fill="#FFFBEA" ${L2}/><path d="M0 -7v7l5 3" fill="none" ${L}/>${gloss(-5, -7, 4, 2)}<rect x="14" y="-3" width="4" height="6" rx="1" fill="#E8C25A" ${L2}/></g>`, lg('lt-gold', '#FFE08A', '#D49B2A')),
  sugar: S(sh() + `<g transform="translate(32 34)"><path d="M-14 -6l14 -8 14 8 -14 8z" fill="#FFFFFF" ${L}/><path d="M-14 -6v14l14 8V2z" fill="#E9E4DA" ${L}/><path d="M14 -6v14L0 16V2z" fill="#D2CBBE" ${L}/>
    <path d="M-10 -20l6 -3 6 3 -6 3z" fill="#fff" ${L2}/><path d="M-10 -20v6l6 3v-6z" fill="#E9E4DA" ${L2}/><path d="M2 -20v6l-6 3v-6z" fill="#D2CBBE" ${L2}/></g>`),
  umbrella: S(sh() + `<g transform="translate(32 30)"><path d="M0 -4v26q0 6 -6 6t-6 -6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 -4v26q0 6 -6 6t-6 -6" fill="none" stroke="#7A4A26" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-24 0Q-22 -22 0 -24Q22 -22 24 0Q18 -5 12 0Q6 -5 0 0Q-6 -5 -12 0Q-18 -5 -24 0Z" fill="url(#lt-umb)" ${L}/><path d="M0 -24Q-8 -14 -12 0M0 -24Q8 -14 12 0" fill="none" ${L2}/>${gloss(-10, -14, 6, 2.4)}</g>`, lg('lt-umb', '#FF6B85', '#C4102F')),
  money: S(sh() + `<g transform="translate(32 34)"><rect x="-22" y="-10" width="38" height="22" rx="3" fill="#8FCB91" ${L} transform="rotate(-8)"/><rect x="-18" y="-14" width="38" height="22" rx="3" fill="url(#lt-bill)" ${L}/><circle cx="1" cy="-3" r="6" fill="#DDF2D8" ${L2}/><path d="M-14 -10h5M15 4h-5" ${L2}/>
    <g transform="translate(12 12)"><ellipse rx="9" ry="4" fill="#D49B2A" ${L2}/><ellipse cy="-4" rx="9" ry="4" fill="url(#lt-gold)" ${L2}/></g></g>`, lg('lt-bill', '#B9E6B4', '#4FAE6A') + lg('lt-gold', '#FFE08A', '#D49B2A')),
  hourglass: S(sh() + `<g transform="translate(32 32)"><rect x="-15" y="-26" width="30" height="6" rx="2" fill="#A86E35" ${L}/><rect x="-15" y="20" width="30" height="6" rx="2" fill="#A86E35" ${L}/>
    <path d="M-11 -20h22Q11 -6 2 0Q11 6 11 20h-22Q-11 6 -2 0Q-11 -6 -11 -20Z" fill="#E8F6FF" ${L}/><path d="M-7 -12h14Q4 -4 0 -1Q-4 -4 -7 -12Z" fill="#F5B820"/><path d="M-8 18Q0 6 8 18Z" fill="#F5B820"/><path d="M0 -1v12" stroke="#F5B820" stroke-width="1.6"/>${gloss(-6, -14, 2.2, 4, 0)}</g>`),
  doctor: S(sh() + `<g transform="translate(32 36)"><path d="M-18 22Q-18 2 0 2Q18 2 18 22Z" fill="#FDFAEF" ${L}/><path d="M-4 4l4 8 4 -8" fill="none" ${L2}/>
    <circle cx="0" cy="-12" r="11" fill="#F2C9A6" ${L}/><path d="M-11 -14Q-10 -25 0 -24Q10 -25 11 -14Q5 -19 0 -19Q-5 -19 -11 -14Z" fill="#7A4A26"/><circle cx="-4" cy="-11" r="1.5" fill="${INK}"/><circle cx="4" cy="-11" r="1.5" fill="${INK}"/><path d="M-3 -6q3 2 6 0" fill="none" ${L2} stroke-width="1.3"/>
    <path d="M-9 6q-4 10 4 12" fill="none" stroke="#3A3A3A" stroke-width="2.2"/><circle cx="-4" cy="18" r="2.6" fill="#BFC6CC" ${L2}/><g transform="translate(10 12)"><rect x="-5" y="-5" width="10" height="10" rx="2" fill="#E01A3C" ${L2}/><path d="M0 -3v6M-3 0h6" stroke="#fff" stroke-width="2"/></g></g>`),
  help: S(sh() + `<g transform="translate(32 32)"><circle r="22" fill="url(#lt-buoy)" ${L}/><circle r="10" fill="#9FD3F0" ${L}/>
    <path d="M-15 -15l7 7M15 -15l-7 7M-15 15l7 -7M15 15l-7 -7" stroke="#fff" stroke-width="7"/><path d="M-15.5 -15.5l7.5 7.5M15.5 -15.5l-7.5 7.5M-15.5 15.5l7.5 -7.5M15.5 15.5l-7.5 -7.5" stroke="${INK}" stroke-width="1" opacity=".3"/>${gloss(-10, -12, 5, 2.2)}</g>`, rg('lt-buoy', '#FF8A9C', '#D3123A')),
  key: S(sh() + keyArt(32, 32, 1), KEY_DEFS()),
  envelope: S(sh() + `<g transform="translate(32 34)"><rect x="-22" y="-14" width="44" height="30" rx="3" fill="url(#lt-env)" ${L}/><path d="M-22 -12l22 16 22 -16" fill="none" ${L}/><path d="M-22 16l16 -14M22 16l-16 -14" fill="none" ${L2}/>
    <g transform="translate(14 -18)"><path d="M0 12Q-9 2 -9 -3A9 9 0 0 1 9 -3Q9 2 0 12Z" fill="#E01A3C" ${L2}/><circle cy="-3" r="3.4" fill="#fff" ${L2} stroke-width="1.2"/></g></g>`, lg('lt-env', '#FFF8E6', '#EAD8B0')),
  passport: S(sh() + `<g transform="translate(32 32)"><rect x="-15" y="-22" width="30" height="42" rx="4" fill="url(#lt-pass)" ${L}/><path d="M-11 -22v42" stroke="#5A1018" stroke-width="2"/>
    <circle cx="2" cy="-6" r="8" fill="none" stroke="#E8C25A" stroke-width="2"/><path d="M-6 -6h16M2 -14q-5 8 0 16q5 -8 0 -16" fill="none" stroke="#E8C25A" stroke-width="1.6"/><path d="M-4 10h12M-2 14h8" stroke="#E8C25A" stroke-width="2" stroke-linecap="round"/>${gloss(8, -16, 3, 1.6)}</g>`, lg('lt-pass', '#B0273B', '#741526')),
  nametag: S(sh() + `<g transform="translate(32 34)"><path d="M-6 -22h12v6h-12z" fill="#BFC6CC" ${L2}/><rect x="-22" y="-16" width="44" height="30" rx="5" fill="url(#lt-tag)" ${L}/><rect x="-22" y="-16" width="44" height="9" rx="4" fill="#1B5FB0" ${L2}/>
    <path d="M-12 2h4M-4 2h3" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" opacity=".25"/><path d="M4 0l6 6M10 0l-6 6" stroke="#E01A3C" stroke-width="2.6" stroke-linecap="round"/></g>`, lg('lt-tag', '#FFFFFF', '#E6E2DA')),
  sand: S(`<rect x="2" y="2" width="60" height="60" rx="12" fill="url(#lt-sky)"/><path d="M2 40Q20 30 34 38T62 34V50Q62 62 50 62H14Q2 62 2 50Z" fill="url(#lt-sand)" ${L}/>
    <g fill="#B9873F"><circle cx="16" cy="48" r="1.2"/><circle cx="28" cy="52" r="1"/><circle cx="40" cy="46" r="1.2"/><circle cx="50" cy="54" r="1"/><circle cx="22" cy="56" r="1"/></g>
    <g transform="translate(44 30)"><path d="M-6 8h12l-2 -10h-8z" fill="#E01A3C" ${L2}/><path d="M-7 -2h14" ${L2}/><path d="M6 -2q6 -4 4 -10" fill="none" ${L2}/></g>`, lg('lt-sky', '#BFE3FF', '#EAF6FF') + lg('lt-sand', '#F7DFA4', '#DDB56A')),
  dusk: S(`<rect x="2" y="2" width="60" height="60" rx="12" fill="url(#lt-dusk)"/><circle cx="32" cy="42" r="11" fill="#FFB347" ${L2}/><rect x="2" y="42" width="60" height="20" fill="#4A3A6A"/><path d="M2 42h60" ${L2}/>
    <path d="M8 50q6 -3 12 0t12 0t12 0t12 0" fill="none" stroke="#F7A86A" stroke-width="2" opacity=".7"/><circle cx="12" cy="14" r="1.2" fill="#fff"/><circle cx="48" cy="10" r="1" fill="#fff"/><circle cx="54" cy="20" r="1.2" fill="#fff"/><rect x="2" y="2" width="60" height="60" rx="12" fill="none" ${L}/>`, lg('lt-dusk', '#3B3A78', '#F28C6B')),
  cityv: S(sh(32, 58, 26) + `<g ${L2}><rect x="6" y="26" width="14" height="30" fill="#F5B820"/><rect x="18" y="14" width="16" height="42" fill="#1B5FB0"/><rect x="32" y="30" width="12" height="26" fill="#E01A3C"/><rect x="42" y="20" width="16" height="36" fill="#2E8B57"/></g>
    <g fill="#FFF3C2"><rect x="22" y="20" width="3" height="4"/><rect x="28" y="20" width="3" height="4"/><rect x="22" y="30" width="3" height="4"/><rect x="28" y="30" width="3" height="4"/><rect x="46" y="26" width="3" height="4"/><rect x="52" y="26" width="3" height="4"/><rect x="10" y="32" width="3" height="4"/><rect x="36" y="36" width="3" height="4"/></g><path d="M4 56h56" ${L}/>`),
  model: S(sh() + `<g transform="translate(32 32)"><path d="M0 -26v6" ${L}/><path d="M-10 -20h20" ${L}/><path d="M-8 -20Q-6 -10 -10 -4L-16 24H16L10 -4Q6 -10 8 -20Z" fill="url(#lt-dress)" ${L}/>
    <path d="M-10 -4h20" ${L2}/><path d="M-6 6l2 14M6 6l-2 14" stroke="#fff" stroke-width="1.6" opacity=".5"/>${gloss(-5, -12, 2, 4, 10)}</g>`, lg('lt-dress', '#7FD1A8', '#2E8B57')),
  sun: S(`<g transform="translate(32 32)"><g stroke="#F5B820" stroke-width="4" stroke-linecap="round"><path d="M0 -28v-2M0 28v2M-28 0h-2M28 0h2M-20 -20l-2 -2M20 20l2 2M-20 20l-2 2M20 -20l2 -2"/></g><circle r="16" fill="url(#lt-sun)" ${L}/>${gloss(-6, -6, 5, 3)}</g>`, rg('lt-sun', '#FFE58A', '#F5A020')),
  day_photo: S(sh() + `<g transform="translate(32 32) rotate(-6)"><rect x="-22" y="-18" width="44" height="38" rx="2" fill="#FBF4E2" ${L}/><rect x="-18" y="-14" width="36" height="24" fill="#BFE3FF"/><circle cx="8" cy="-6" r="4" fill="#F5B820"/><path d="M-18 10l10 -12 8 8 6 -5 12 9z" fill="#6FAE5F"/><rect x="-18" y="-14" width="36" height="24" fill="none" ${L2}/></g>` + heart(50, 50, 0.8)),
  /* цвета: три клубка шерсти */
  red: S(sh() + yarn('#FF6B85', '#C4102F', 'r')),
  green: S(sh() + yarn('#8EDB9E', '#2E8B57', 'g')),
  blue: S(sh() + yarn('#7FB8F0', '#1B5FB0', 'b')),
  greener: S(sh(32, 58, 26) + `<g transform="translate(-10 4) scale(.7)">${yarn('#FF6B85', '#C4102F', 'r2')}</g><g transform="translate(18 -2) scale(.85)">${yarn('#8EDB9E', '#2E8B57', 'g2')}</g>` + heart(48, 12, 0.9), FACE_DEFS),
}

function keyArt(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-30)"><circle cx="-12" cy="0" r="10" fill="url(#lt-key)" ${L}/><circle cx="-12" cy="0" r="4" fill="#FFF8E6" ${L2}/>
    <path d="M-2 -3h24v6h-4v6h-4v-6h-4v4h-4v-4h-8z" fill="url(#lt-key)" ${L}/>${gloss(-15, -4, 3, 1.6)}</g>`
}
function KEY_DEFS() { return lg('lt-key', '#FFE08A', '#C9932A') }
function yarn(a, b, id) {
  return `<defs>${rg('lt-y' + id, a, b)}</defs><g transform="translate(32 32)"><circle r="20" fill="url(#lt-y${id})" ${L}/>
    <g fill="none" stroke="${INK}" stroke-width="1.4" opacity=".35"><path d="M-18 -6q18 -10 34 6M-16 6q18 -12 32 4M-8 -18q10 16 4 36M4 -19q8 18 0 37"/></g>${gloss(-8, -9, 5, 2.6)}
    <path d="M14 14q10 6 14 0" fill="none" stroke="${b}" stroke-width="2.6" stroke-linecap="round"/></g>`
}
