// Объёмные картинки модуля «Потому что и чтобы» (по образцу city/foodArt.ts; стиль B1 — план, раздел 4.8): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тень под предметом, контур чернилами. Без букв и цифр (знак вопроса — только у кота).
// У каждого довода своя картинка: в одном задании картинки не повторяются. id градиентов — с префиксом iw-.
// Ощущения, окна, еда и вещи — из соседних модулей (там они уже нарисованы в том же стиле).
import { FOOD_ART, art as fart, lin, rad, shadow } from '../../city/foodArt'
import { ART as LF } from '../like-feel/art'
import { ART as LT } from '../like-taste/art'
import { ART as BC } from '../before-child/art'
import { ART as BS } from '../before-suddenly/art'
import { ART as PR } from '../../a2/plans-requests/art'

const INK = '#2A1F18', FUR = '#E6AE78', FUR_D = '#C98B4A', CREAM = '#FDF6EA', CORAL = '#E01A3C', SUN = '#FFD23F', NAVY = '#1B5FB0', GREEN = '#2E8B57', GREY = '#9AA0A6', GREY_D = '#6E747B'
const Lw = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(2.2), L1 = Lw(1.5)
const art = (name: string, defs: string, body: string) => fart('iw-' + name, defs, body)
const hi = (d: string) => `<path d="${d}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6" fill="none"/>`

/* ═════════ герои: голова Бомборы и голова кота (маленькие, для подписей) ═════════ */
const bom = (id: string, o: { x?: number; y?: number; s?: number; eyes?: string; mouth?: string; tilt?: number } = {}) => {
  const { x = 32, y = 34, s = 1, tilt = 0 } = o
  const eyes = o.eyes ?? `<ellipse cx="-7" cy="-3" rx="2.2" ry="2.8" fill="${INK}"/><ellipse cx="7" cy="-3" rx="2.2" ry="2.8" fill="${INK}"/><circle cx="-7.8" cy="-4" r=".8" fill="#fff"/><circle cx="6.2" cy="-4" r=".8" fill="#fff"/>`
  const mouth = o.mouth ?? `<path d="M-3.5 7 q3.5 3 7 0" fill="none" ${Lw(1.5)}/>`
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">
    <circle cx="-14" cy="-14" r="6.5" fill="${FUR_D}" ${L1}/><circle cx="14" cy="-14" r="6.5" fill="${FUR_D}" ${L1}/><circle cx="-13.5" cy="-13.5" r="3" fill="#F2A7B0"/><circle cx="13.5" cy="-13.5" r="3" fill="#F2A7B0"/>
    <ellipse cx="0" cy="0" rx="17" ry="15" fill="url(#${id})" ${L}/>${hi('M-11 -6 q4 -6 10 -7')}
    <ellipse cx="0" cy="6.5" rx="8.5" ry="5.8" fill="${CREAM}"/><ellipse cx="0" cy="3" rx="2.4" ry="1.8" fill="${INK}"/>${eyes}${mouth}
    <path d="M-15 12 Q0 21 15 12 L16 16 Q0 26 -16 16Z" fill="${CORAL}" ${L1}/></g>`
}
const bomDef = (id: string) => rad(id, [[0, '#F4C894'], [1, FUR]], 0.38, 0.3, 0.8)
const cat = (id: string, o: { x?: number; y?: number; s?: number; mouth?: string; eyes?: string; tilt?: number } = {}) => {
  const { x = 32, y = 36, s = 1, tilt = 0 } = o
  const eyes = o.eyes ?? `<ellipse cx="-7" cy="-2" rx="2.4" ry="3.2" fill="${INK}"/><ellipse cx="7" cy="-2" rx="2.4" ry="3.2" fill="${INK}"/><circle cx="-7.8" cy="-3.2" r=".9" fill="#fff"/><circle cx="6.2" cy="-3.2" r=".9" fill="#fff"/>`
  const mouth = o.mouth ?? `<path d="M-3 6 q1.5 2.4 3 0 q1.5 2.4 3 0" fill="none" ${Lw(1.4)}/>`
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">
    <path d="M-17 -6 L-15 -24 L-3 -14Z M17 -6 L15 -24 L3 -14Z" fill="url(#${id})" ${L1}/><path d="M-13 -10 L-13 -19 L-7 -14Z M13 -10 L13 -19 L7 -14Z" fill="#F2A7B0"/>
    <ellipse cx="0" cy="0" rx="18" ry="15.5" fill="url(#${id})" ${L}/>${hi('M-12 -7 q4 -5 9 -6')}
    <path d="M0 -15 v4 M-5 -14 l1 4 M5 -14 l-1 4" stroke="${GREY_D}" stroke-width="1.6" stroke-linecap="round"/>
    ${eyes}<path d="M-1.6 2.6 h3.2 l-1.6 1.8z" fill="#F2A7B0" ${Lw(1)}/>${mouth}
    <path d="M-17 4 h7 M-16 8 l6 -1.5 M17 4 h-7 M16 8 l-6 -1.5" stroke="${INK}" stroke-width="1" stroke-linecap="round"/></g>`
}
const catDef = (id: string) => rad(id, [[0, '#C9CDD2'], [1, GREY]], 0.38, 0.3, 0.8)
const qmark = (x: number, y: number, s = 1, c = NAVY) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 -5 q0 -6 5 -6 q5 0 5 5 q0 3 -4 5 q-2 1 -2 4" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M-4 -5 q0 -6 5 -6 q5 0 5 5 q0 3 -4 5 q-2 1 -2 4" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="9" r="2.4" fill="${c}" ${Lw(1.1)}/></g>`
const spark = (x: number, y: number, s = 1, c = SUN) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4Z" fill="${c}" ${Lw(.9)}/>`
const cloud = (x: number, y: number, s = 1, fill = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 6 q-7 0 -7 -6 q0 -6 7 -6 q1 -7 9 -7 q6 0 8 5 q8 -1 9 6 q4 1 4 4 q0 4 -5 4z" fill="${fill}" ${L1}/></g>`
const ring = (c: string) => `<circle cx="32" cy="32" r="27" fill="none" stroke="${c}" stroke-width="3" opacity=".5"/>`
const pawL = (x: number, y: number, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="6" ry="7" fill="${FUR}" ${L1}/><path d="M-3 -5 v-3 M0 -6 v-3 M3 -5 v-3" ${Lw(1.2)}/></g>`
const pawC = (x: number, y: number, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="5.5" ry="6.5" fill="${GREY}" ${L1}/><path d="M-2.6 4 v2 M0 4.5 v2 M2.6 4 v2" ${Lw(1)}/></g>`
const house = (x: number, y: number, s: number, wall: string, roof: string, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-18 0 V-20 H18 V0Z" fill="${wall}" ${L}/><path d="M-23 -18 L0 -36 L23 -18Z" fill="${roof}" ${L}/>
  <rect x="-5" y="-13" width="10" height="13" rx="1.5" fill="#9A6434" ${L1}/><rect x="-14" y="-15" width="7" height="7" rx="1" fill="#FFE9A0" ${L1}/><rect x="7" y="-15" width="7" height="7" rx="1" fill="#FFE9A0" ${L1}/>${extra}</g>`
const domino = (x: number, y: number, r: number, face = CREAM, pip = INK) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-6" y="-20" width="12" height="22" rx="2.5" fill="#C9B79C" ${L1} transform="translate(2.5 -1.5)"/><rect x="-6" y="-20" width="12" height="22" rx="2.5" fill="${face}" ${L1}/><path d="M-4 -9 h8" ${Lw(1.1)}/><circle cy="-14.5" r="1.6" fill="${pip}"/><circle cy="-3.5" r="1.6" fill="${pip}"/></g>`

export const ART: Record<string, string> = {
  /* ── «почему?» и «потому что» ── */
  // кот склонил голову, над ним большой знак вопроса
  q_why: art('q_why', catDef('iw-qw-c') + rad('iw-qw-b', [[0, '#DDEBFF'], [1, '#9CC3F2']]),
    shadow(32, 60, 18) + `<circle cx="47" cy="17" r="13" fill="url(#iw-qw-b)" ${L1}/>${qmark(47, 17, 1)}` + cat('iw-qw-c', { x: 26, y: 40, s: 0.95, tilt: -12, mouth: `<ellipse cx="0" cy="7" rx="2" ry="2.4" fill="#7A2A20" ${Lw(1.1)}/>` })),
  // мостик между двумя берегами: «вот почему»
  because: art('because', lin('iw-bc-w', [[0, '#8EC5FF'], [1, '#3A8BE0']]) + lin('iw-bc-g', [[0, '#9ED98A'], [1, '#5BA94E']]) + lin('iw-bc-b', [[0, '#E0A85A'], [1, '#B9773A']]),
    shadow(32, 60, 26) + `<path d="M2 44 h60 v14 h-60z" fill="url(#iw-bc-w)" ${L1}/><path d="M6 50 q4 -2 8 0 t8 0 M40 52 q4 -2 8 0 t8 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>
    <path d="M2 40 h16 v18 h-16z M46 40 h16 v18 h-16z" fill="url(#iw-bc-g)" ${L1}/>
    <path d="M14 40 Q32 18 50 40" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M14 40 Q32 18 50 40" fill="none" stroke="url(#iw-bc-b)" stroke-width="4" stroke-linecap="round"/>
    <path d="M20 33 v8 M26 29 v12 M32 28 v13 M38 29 v12 M44 33 v8" ${Lw(1.4)}/>${spark(10, 30, 1.1)}<circle cx="54" cy="30" r="4" fill="${SUN}" ${L1}/>`),
  // две сцепленные петли: «так как»
  since: art('since', lin('iw-sn-a', [[0, '#FFB4C2'], [1, CORAL]]) + lin('iw-sn-b', [[0, '#9CC3F2'], [1, NAVY]]),
    shadow(32, 58, 20) + `<ellipse cx="24" cy="32" rx="13" ry="17" fill="none" stroke="${INK}" stroke-width="9" transform="rotate(-25 24 32)"/><ellipse cx="24" cy="32" rx="13" ry="17" fill="none" stroke="url(#iw-sn-a)" stroke-width="5.5" transform="rotate(-25 24 32)"/>
    <ellipse cx="40" cy="32" rx="13" ry="17" fill="none" stroke="${INK}" stroke-width="9" transform="rotate(-25 40 32)"/><ellipse cx="40" cy="32" rx="13" ry="17" fill="none" stroke="url(#iw-sn-b)" stroke-width="5.5" transform="rotate(-25 40 32)"/>
    <path d="M28 20 q4 -4 9 -3" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`),
  // домино: одна костяшка толкает следующую — «поэтому»
  so: art('so', '', shadow(32, 58, 26) + `<path d="M6 56 h52" ${Lw(2)}/>` + domino(14, 54, 0) + domino(30, 52, 28) + domino(48, 52, 64, '#FFE9A0') + `<path d="M8 22 q8 -8 16 -2" fill="none" ${Lw(1.6)} stroke="${CORAL}"/><path d="M22 16 l3 4 -5 1" fill="none" ${Lw(1.6)} stroke="${CORAL}"/>`),
  // снежинка → куртка: «холодно, поэтому»
  cold_so: art('cold_so', lin('iw-cs-j', [[0, '#7FB6F0'], [1, '#3A8BE0']]),
    shadow(32, 60, 22) + `<g transform="translate(15 22)" stroke="#5AA7F0" stroke-width="3" stroke-linecap="round"><path d="M0 -10v20M-8.7 -5l17.4 10M-8.7 5l17.4 -10"/></g>
    <path d="M24 26 h10" ${Lw(2.4)}/><path d="M31 22 l5 4 -5 4" fill="none" ${Lw(2.4)}/>
    <g transform="translate(46 48)"><path d="M-12 -22 q12 5 24 0 l9 8 -4 11 -5 -3 v18 h-24 v-18 l-5 3 -4 -11z" fill="url(#iw-cs-j)" ${L}/><path d="M0 -19 v30" ${L1}/></g>`),
  // домик в снегу, в окнах тепло: «мы дома»
  home_cold: art('home_cold', lin('iw-hc-w', [[0, '#FFE2B8'], [1, '#F3C98A']]) + lin('iw-hc-r', [[0, '#E86A5A'], [1, '#B8402F']]),
    shadow(32, 60, 24) + house(32, 56, 1, 'url(#iw-hc-w)', 'url(#iw-hc-r)', `<path d="M-22 -19 q6 -4 11 -2 q6 -6 12 -4 q6 -4 12 1 q5 -1 9 4" fill="#fff" ${L1}/>`) +
    `<g fill="#fff" ${Lw(.8)}><circle cx="8" cy="10" r="2.2"/><circle cx="56" cy="14" r="2"/><circle cx="52" cy="30" r="1.6"/><circle cx="10" cy="30" r="1.8"/></g>`),
  // солнышко держит сердечко: «добрый»
  kind: art('kind', rad('iw-kd-s', [[0, '#FFF3B0'], [1, '#FFC21F']]) + lin('iw-kd-h', [[0, '#FF8FA3'], [1, CORAL]]),
    shadow(32, 60, 18) + `<g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M32 9 v-5" transform="rotate(${a} 32 30)"/>`).join('')}</g>
    <circle cx="32" cy="30" r="17" fill="url(#iw-kd-s)" ${L}/><path d="M25 26 q2 -2 4 0 M35 26 q2 -2 4 0" fill="none" ${Lw(1.6)}/><path d="M26 33 q6 5 12 0" fill="none" ${Lw(1.6)}/>
    <path d="M32 58 q-14 -8 -12 -16 q2 -6 8 -4 q3 1 4 4 q1 -3 4 -4 q6 -2 8 4 q2 8 -12 16z" fill="url(#iw-kd-h)" ${L1}/>`),

  /* ── согласен / не согласен ── */
  // Бомбора кивает: зелёные дуги «да-да»
  agree: art('agree', bomDef('iw-ag-h'),
    shadow(32, 60, 18) + ring(GREEN) + bom('iw-ag-h', { y: 36, eyes: `<path d="M-10 -3 q3 -3.6 6 0 M4 -3 q3 -3.6 6 0" fill="none" ${Lw(1.7)}/>`, mouth: `<path d="M-4.5 6.5 q4.5 4.5 9 0z" fill="#C0392B" ${Lw(1.3)}/>` }) +
    `<path d="M54 18 q4 6 0 12 M58 14 q6 10 0 20" fill="none" stroke="${GREEN}" stroke-width="2.6" stroke-linecap="round"/><path d="M9 32 l4 4 8 -9" fill="none" stroke="${GREEN}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  // лапа Бомборы жмёт лапу кота: «согласен»
  agree2: art('agree2', lin('iw-a2-s', [[0, '#C9F0C9'], [1, '#8ED68E']]),
    shadow(32, 58, 22) + `<circle cx="32" cy="32" r="24" fill="url(#iw-a2-s)" ${L1}/><path d="M4 40 q10 -4 18 -6" fill="none" stroke="${FUR}" stroke-width="9" stroke-linecap="round"/><path d="M60 40 q-10 -4 -18 -6" fill="none" stroke="${GREY}" stroke-width="9" stroke-linecap="round"/>` +
    pawL(26, 34, 70) + pawC(38, 33, -70) + spark(32, 14, 1.2) + spark(14, 20, .8, '#fff') + spark(50, 20, .8, '#fff')),
  // Бомбора мотает головой: красные дуги «нет-нет»
  disagree: art('disagree', bomDef('iw-dg-h'),
    shadow(32, 60, 18) + ring(CORAL) + bom('iw-dg-h', { y: 36, tilt: -10, eyes: `<path d="M-10 -5 l6 2 M10 -5 l-6 2" ${Lw(1.6)}/><ellipse cx="-7" cy="-1" rx="2" ry="2.3" fill="${INK}"/><ellipse cx="7" cy="-1" rx="2" ry="2.3" fill="${INK}"/>`, mouth: `<path d="M-4 9 q4 -3 8 0" fill="none" ${Lw(1.6)}/>` }) +
    `<path d="M6 24 q-4 8 0 16 M58 24 q4 8 0 16" fill="none" stroke="${CORAL}" stroke-width="2.6" stroke-linecap="round"/><path d="M48 10 l8 8 M56 10 l-8 8" stroke="${CORAL}" stroke-width="3.4" stroke-linecap="round"/>`),
  // весы: одна чаша чуть выше — «да, но»
  yesbut: art('yesbut', lin('iw-yb-p', [[0, '#FFE9A0'], [1, '#E8B83A']]),
    shadow(32, 60, 20) + `<path d="M32 12 v42 M22 56 h20" ${L}/><path d="M10 22 L54 30" ${L}/><circle cx="32" cy="12" r="3" fill="${SUN}" ${L1}/>
    <path d="M10 22 l-6 12 M10 22 l6 12 M54 30 l-6 12 M54 30 l6 12" ${Lw(1.2)}/><path d="M2 34 h16 q-2 6 -8 6 q-6 0 -8 -6z M46 42 h16 q-2 6 -8 6 q-6 0 -8 -6z" fill="url(#iw-yb-p)" ${L1}/>
    <circle cx="10" cy="31" r="3.4" fill="#7CC36A" ${Lw(1.1)}/><rect x="49" y="36" width="10" height="6" rx="1.5" fill="${CORAL}" ${Lw(1.1)}/><rect x="51" y="31" width="7" height="5" rx="1.5" fill="${NAVY}" ${Lw(1.1)}/>`),
  // солнце выглядывает из-за тучи: «хотя»
  tumca: art('tumca', rad('iw-tc-s', [[0, '#FFF3B0'], [1, '#FFC21F']]) + lin('iw-tc-c', [[0, '#FFFFFF'], [1, '#C9D6E6']]),
    shadow(32, 60, 20) + `<g stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round">${[200, 240, 280, 320, 0].map((a) => `<path d="M40 8 v-4" transform="rotate(${a} 40 22)"/>`).join('')}</g><circle cx="40" cy="22" r="12" fill="url(#iw-tc-s)" ${L1}/>` +
    `<path d="M14 48 q-9 0 -9 -8 q0 -8 9 -8 q1 -9 11 -9 q8 0 11 6 q10 -1 11 8 q6 1 6 6 q0 5 -6 5z" fill="url(#iw-tc-c)" ${L}/>${hi('M12 36 q3 -3 8 -2')}<path d="M18 54 l-2 5 M28 54 l-2 5 M38 54 l-2 5" stroke="#5AA7F0" stroke-width="2.4" stroke-linecap="round"/>`),
  // кот задрал нос, лапы скрещены: «всё равно»
  stubborn: art('stubborn', catDef('iw-st-c'),
    shadow(32, 60, 18) + cat('iw-st-c', { y: 32, tilt: 10, eyes: `<path d="M-10 -2 q3 2 6 0 M4 -2 q3 2 6 0" fill="none" ${Lw(1.7)}/>`, mouth: `<path d="M-3 7 h6" ${Lw(1.5)}/>` }) +
    `<path d="M16 52 q16 -10 32 0" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M16 52 q16 -10 32 0" fill="none" stroke="${GREY}" stroke-width="7.5" stroke-linecap="round"/><path d="M20 47 q12 8 24 -2" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M20 47 q12 8 24 -2" fill="none" stroke="${GREY}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M52 12 q4 -2 6 2 M54 20 q4 0 5 3" fill="none" ${Lw(1.4)}/>`),
  // кот сияет: «конечно!»
  ofcourse: art('ofcourse', catDef('iw-oc-c') + rad('iw-oc-g', [[0, '#FFF6C9'], [1, '#FFF6C900']], 0.5, 0.5, 0.5),
    `<circle cx="32" cy="34" r="30" fill="url(#iw-oc-g)"/>` + shadow(32, 60, 18) + cat('iw-oc-c', { y: 36, eyes: `<path d="M-10 -1 q3 -4 6 0 M4 -1 q3 -4 6 0" fill="none" ${Lw(1.8)}/>`, mouth: `<path d="M-5 5 q5 7 10 0z" fill="${CORAL}" ${Lw(1.3)}/>` }) +
    spark(8, 14, 1.3) + spark(56, 12, 1.2, CORAL) + spark(56, 44, .9) + spark(8, 46, .9, NAVY)),
  // кот разводит лапами: «почему бы и нет?»
  whynot: art('whynot', catDef('iw-wn-c'),
    shadow(32, 60, 22) + cat('iw-wn-c', { y: 30, s: 0.9, mouth: `<path d="M-4 6 q4 4 8 0" fill="none" ${Lw(1.5)}/>` }) +
    `<path d="M14 50 q-6 -6 -8 -14" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M14 50 q-6 -6 -8 -14" fill="none" stroke="${GREY}" stroke-width="4.5" stroke-linecap="round"/><path d="M50 50 q6 -6 8 -14" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M50 50 q6 -6 8 -14" fill="none" stroke="${GREY}" stroke-width="4.5" stroke-linecap="round"/>` +
    pawC(6, 34, -30) + pawC(58, 34, 30) + `<path d="M22 56 h20" ${Lw(1.4)} opacity=".4"/>`),
  // дротик в самом центре: «точно»
  exact: art('exact', rad('iw-ex-t', [[0, '#FFFFFF'], [1, '#E9E2D2']], 0.4, 0.35, 0.7),
    shadow(30, 60, 20) + `<circle cx="30" cy="34" r="22" fill="url(#iw-ex-t)" ${L}/><circle cx="30" cy="34" r="15" fill="${CORAL}" ${L1}/><circle cx="30" cy="34" r="9" fill="#fff" ${L1}/><circle cx="30" cy="34" r="4" fill="${CORAL}" ${L1}/>
    <path d="M30 34 L54 12" ${Lw(2.6)}/><path d="M50 10 l8 -4 -2 8z M54 16 l8 -2 -6 6z" fill="${NAVY}" ${Lw(1.1)}/>`),

  /* ── «чтобы» ── */
  // флажок на вершине — цель
  target: art('target', lin('iw-tg-h', [[0, '#9ED98A'], [1, '#4E9A42']]) + lin('iw-tg-f', [[0, '#FF8FA3'], [1, CORAL]]),
    shadow(32, 60, 26) + `<path d="M4 58 Q32 18 60 58Z" fill="url(#iw-tg-h)" ${L}/>${hi('M18 44 q6 -10 12 -14')}<path d="M32 30 v-24" ${L}/><path d="M32 7 l18 6 -18 6z" fill="url(#iw-tg-f)" ${L1}/>
    <path d="M10 54 q4 -2 6 -6 M16 56 l3 -4" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 3" opacity=".8"/>`),
  // следы и лист календаря «завтра»: «пойду»
  go_will: art('go_will', lin('iw-gw-c', [[0, '#FFFFFF'], [1, '#E8E1D2']]),
    shadow(32, 60, 24) + `<g fill="${FUR_D}" ${Lw(1.2)}><ellipse cx="10" cy="50" rx="4" ry="5.5" transform="rotate(-20 10 50)"/><ellipse cx="22" cy="44" rx="4" ry="5.5" transform="rotate(-20 22 44)"/><ellipse cx="32" cy="52" rx="4" ry="5.5" transform="rotate(-20 32 52)"/></g>
    <g transform="translate(46 22)"><rect x="-13" y="-14" width="26" height="28" rx="3" fill="url(#iw-gw-c)" ${L}/><rect x="-13" y="-14" width="26" height="8" rx="3" fill="${CORAL}" ${L1}/><path d="M-6 -18 v6 M6 -18 v6" ${L1}/><path d="M-6 4 h12 M2 0 l4 4 -4 4" fill="none" ${Lw(2)}/></g>`),
  // следы ведут к флажку: «чтобы пошёл»
  go_to: art('go_to', lin('iw-gt-f', [[0, '#9CC3F2'], [1, NAVY]]),
    shadow(32, 60, 24) + `<g fill="${FUR_D}" ${Lw(1.2)}><ellipse cx="8" cy="54" rx="3.6" ry="5" transform="rotate(-30 8 54)"/><ellipse cx="18" cy="46" rx="3.6" ry="5" transform="rotate(-30 18 46)"/><ellipse cx="26" cy="54" rx="3.6" ry="5" transform="rotate(-30 26 54)"/><ellipse cx="34" cy="44" rx="3.6" ry="5" transform="rotate(-30 34 44)"/></g>
    <path d="M48 58 v-46" ${L}/><path d="M48 13 l14 6 -14 6z" fill="url(#iw-gt-f)" ${L1}/><circle cx="48" cy="58" r="4" fill="${SUN}" ${L1}/>`),
  // дверь открыта, в ней сердечко «рад видеть»: «пришёл, чтобы увидеть»
  came_see: art('came_see', lin('iw-cv-d', [[0, '#FFF1C8'], [1, '#F3D49E']]) + lin('iw-cv-h', [[0, '#FF8FA3'], [1, CORAL]]) + bomDef('iw-cv-b'),
    shadow(30, 60, 22) + `<rect x="12" y="8" width="36" height="50" rx="2" fill="url(#iw-cv-d)" ${L}/><path d="M12 8 L2 14 V60 L12 58Z" fill="#9A6434" ${L1}/><circle cx="5" cy="36" r="1.6" fill="${SUN}"/>` +
    bom('iw-cv-b', { x: 30, y: 38, s: 0.7 }) +
    `<path d="M50 20 q-6 -4 -5 -9 q1 -4 5 -2 q4 -2 5 2 q1 5 -5 9z" fill="url(#iw-cv-h)" ${L1}/>${pawL(46, 52, 20)}`),
  // два облачка речи разного цвета: «говорить с …»
  talk: art('talk', lin('iw-tk-a', [[0, '#FFB4C2'], [1, CORAL]]) + lin('iw-tk-b', [[0, '#9CC3F2'], [1, NAVY]]),
    shadow(32, 60, 24) + `<path d="M6 10 h30 q5 0 5 5 v14 q0 5 -5 5 h-18 l-8 7 v-7 h-4 q-5 0 -5 -5 v-14 q0 -5 5 -5z" fill="url(#iw-tk-a)" ${L}/>${hi('M8 16 q2 -3 6 -3')}
    <path d="M58 28 h-28 q-5 0 -5 5 v12 q0 5 5 5 h16 l8 7 v-7 h4 q5 0 5 -5 v-12 q0 -5 -5 -5z" fill="url(#iw-tk-b)" ${L}/>
    <g fill="#fff"><circle cx="15" cy="22" r="2.2"/><circle cx="22" cy="22" r="2.2"/><circle cx="29" cy="22" r="2.2"/><circle cx="37" cy="39" r="2.2"/><circle cx="44" cy="39" r="2.2"/><circle cx="51" cy="39" r="2.2"/></g>`),
  // открытое окно, внутрь вьётся свежий ветерок с листиком
  air: art('air', lin('iw-ai-s', [[0, '#BFE3FF'], [1, '#EAF6FF']]) + lin('iw-ai-l', [[0, '#9ED98A'], [1, '#4E9A42']]),
    shadow(32, 60, 22) + `<rect x="10" y="10" width="34" height="40" rx="2" fill="url(#iw-ai-s)" ${L}/><path d="M10 10 L2 16 V54 L10 50Z M44 10 L54 15 V54 L44 50Z" fill="#DFF1FF" ${L1}/><rect x="6" y="50" width="44" height="6" rx="2" fill="#E6D3B0" ${L1}/>
    <path d="M16 24 q10 -6 18 0 t16 2 M14 34 q12 -5 22 1 t20 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M16 24 q10 -6 18 0 t16 2 M14 34 q12 -5 22 1 t20 0" fill="none" stroke="#7FB6F0" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M54 30 q8 -8 8 4 q-6 4 -8 -4z" fill="url(#iw-ai-l)" ${L1}/>`),
  // книга в красно-белой обложке с закладкой (без букв)
  ka_book: art('ka_book', lin('iw-kb-c', [[0, '#FF6B6B'], [1, '#C0182F']]) + lin('iw-kb-p', [[0, '#FFFFFF'], [1, '#E8E1D2']]),
    shadow(32, 60, 22) + `<path d="M12 12 h36 q4 0 4 4 v38 h-36 q-4 0 -4 -4z" fill="url(#iw-kb-p)" ${L}/><path d="M10 10 h36 q4 0 4 4 v38 h-36 q-4 0 -4 -4z" fill="url(#iw-kb-c)" ${L}/>
    <rect x="18" y="18" width="24" height="24" rx="3" fill="#fff" ${L1}/><path d="M30 20 v20 M20 30 h20" stroke="${CORAL}" stroke-width="3.4"/><path d="M40 52 v8 l3 -3 3 3 v-8" fill="${SUN}" ${L1}/>${hi('M14 16 q4 -3 10 -3')}`),
  // будильник и луна: рано лёг — рано встал
  early: BC.alarm,
  call: BS.phone,
  // палец у губ, рядом спит котёнок: «тихо»
  quiet: art('quiet', bomDef('iw-qt-h') + catDef('iw-qt-c'),
    shadow(32, 60, 26) + bom('iw-qt-h', { x: 22, y: 32, s: 0.9, mouth: `<ellipse cx="0" cy="7.5" rx="2" ry="1.6" fill="#7A2A20"/>` }) + `<path d="M22 46 v-10" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M22 46 v-10" stroke="${FUR}" stroke-width="3.4" stroke-linecap="round"/>` +
    cat('iw-qt-c', { x: 50, y: 48, s: 0.5, eyes: `<path d="M-10 -1 q3 3 6 0 M4 -1 q3 3 6 0" fill="none" ${Lw(1.8)}/>` }) + `<g fill="none" stroke="${NAVY}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M50 22 h6 l-6 6 h6"/><path d="M58 12 h4 l-4 4 h4"/></g>`),
  // пакет из магазина, из него торчит куртка
  shop_jacket: art('shop_jacket', lin('iw-sj-b', [[0, '#FFE2B8'], [1, '#E8B07A']]) + lin('iw-sj-j', [[0, '#7FB6F0'], [1, '#3A8BE0']]),
    shadow(32, 60, 22) + `<path d="M18 22 q-4 -12 10 -12 q-2 6 2 10 M44 22 q4 -12 -10 -12 q2 6 -2 10" fill="url(#iw-sj-j)" ${L1}/><path d="M24 22 v-6 q8 -8 16 0 v6" fill="none" ${L}/>
    <path d="M12 22 h40 l-4 36 h-32z" fill="url(#iw-sj-b)" ${L}/>${hi('M16 28 v16')}<path d="M24 24 q0 8 8 8 q8 0 8 -8" fill="none" ${Lw(1.6)}/>${spark(52, 14, 1, CORAL)}`),
  grandma: BC.grandma,

  /* ── «я думаю, что…» ── */
  // Бомбора и облачко мысли с лампочкой
  think: art('think', bomDef('iw-th-h'),
    shadow(26, 60, 18) + cloud(44, 16, 0.95) + `<g transform="translate(44 14)"><circle r="5" fill="${SUN}" ${Lw(1.1)}/><path d="M-2 5 h4 v3 h-4z" fill="${GREY}" ${Lw(.9)}/></g><circle cx="30" cy="30" r="2.4" fill="#fff" ${L1}/><circle cx="34" cy="25" r="1.6" fill="#fff" ${Lw(1)}/>` +
    bom('iw-th-h', { x: 22, y: 42, s: 0.85, tilt: -8, eyes: `<ellipse cx="-6" cy="-4" rx="2" ry="2.6" fill="${INK}"/><ellipse cx="8" cy="-4" rx="2" ry="2.6" fill="${INK}"/>`, mouth: `<path d="M-3 7 h6" ${Lw(1.5)}/>` })),
  // голова набок, рядом маленькое облачко-волна: «по-моему»
  mgoni: art('mgoni', bomDef('iw-mg-h') + lin('iw-mg-c', [[0, '#E9E2FF'], [1, '#B9A2E6']]),
    shadow(30, 60, 18) + `<path d="M40 8 q10 -4 16 4 q6 8 -2 14 q-6 4 -12 0 q-8 -6 -2 -18z" fill="url(#iw-mg-c)" ${L1}/><path d="M44 14 q4 -3 8 0 t8 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>` +
    bom('iw-mg-h', { x: 28, y: 40, s: 0.92, tilt: 16, eyes: `<ellipse cx="-7" cy="-3" rx="2.2" ry="2.8" fill="${INK}"/><ellipse cx="7" cy="-3" rx="2.2" ry="2.8" fill="${INK}"/><path d="M-10 -9 l5 1 M10 -9 l-5 1" ${Lw(1.3)}/>`, mouth: `<path d="M-4 7 q2 -1.5 4 0 t4 0" fill="none" ${Lw(1.4)}/>` })),
  // монетка в воздухе: «наверное»
  maybe: art('maybe', rad('iw-mb-c', [[0, '#FFF3B0'], [1, '#E8A91F']], 0.35, 0.3, 0.8),
    shadow(32, 60, 14) + `<ellipse cx="32" cy="28" rx="16" ry="18" fill="url(#iw-mb-c)" ${L}/><ellipse cx="32" cy="28" rx="10" ry="12" fill="none" stroke="#C88A10" stroke-width="2"/>${spark(32, 28, 1.3, '#fff')}
    <path d="M10 40 q-2 6 2 10 M54 40 q2 6 -2 10" fill="none" ${Lw(1.6)} stroke-dasharray="2 3"/><path d="M14 12 l3 3 M50 12 l-3 3" ${Lw(1.6)}/>`),
  // зажглась лампочка: «я знаю»
  know: art('know', rad('iw-kn-g', [[0, '#FFFBE0'], [1, '#FFD23F']], 0.4, 0.35, 0.7) + rad('iw-kn-h', [[0, '#FFF6C9'], [1, '#FFF6C900']], 0.5, 0.5, 0.5),
    `<circle cx="32" cy="26" r="30" fill="url(#iw-kn-h)"/>` + shadow(32, 61, 12) + `<path d="M32 6 q-15 0 -15 15 q0 9 7 14 v8 h16 v-8 q7 -5 7 -14 q0 -15 -15 -15z" fill="url(#iw-kn-g)" ${L}/>${hi('M22 16 q3 -6 9 -7')}
    <path d="M27 30 q5 -6 10 0 M32 26 v17" fill="none" stroke="#E8A91F" stroke-width="1.8"/><rect x="24" y="43" width="16" height="10" rx="2" fill="${GREY}" ${L1}/><path d="M24 47 h16" ${Lw(1)}/>
    <g stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round"><path d="M8 20 h-4 M56 20 h4 M13 6 l-3 -3 M51 6 l3 -3"/></g>`),
  // опрокинутый стакан молока: «это ошибка»
  oops: art('oops', lin('iw-op-g', [[0, '#F3FAFF'], [1, '#CFE3F2']]),
    shadow(32, 60, 26) + `<path d="M8 54 q10 -8 26 -4 q14 2 22 8 q-26 6 -48 -4z" fill="#fff" ${L1}/><g transform="translate(26 40) rotate(-70)"><path d="M-9 -16 h18 l-3 26 h-12z" fill="url(#iw-op-g)" ${L}/><path d="M-7 -6 h14 l-2 14 h-10z" fill="#fff"/></g>
    <circle cx="44" cy="50" r="2" fill="#fff" ${Lw(1)}/><circle cx="52" cy="46" r="1.6" fill="#fff" ${Lw(1)}/>${spark(50, 16, 1.2, CORAL)}<path d="M40 14 l2 -6 M46 20 l6 -2" ${Lw(1.6)}/>`),
  // кот выскакивает из коробки — сюрприз
  surprise_cat: art('surprise_cat', catDef('iw-sc-c') + lin('iw-sc-b', [[0, '#E8C08A'], [1, '#B98A4E']]),
    shadow(32, 60, 22) + cat('iw-sc-c', { x: 32, y: 26, s: 0.85, eyes: `<circle cx="-7" cy="-2" r="3.4" fill="#fff" ${Lw(1.1)}/><circle cx="7" cy="-2" r="3.4" fill="#fff" ${Lw(1.1)}/><circle cx="-7" cy="-1.6" r="1.5" fill="${INK}"/><circle cx="7" cy="-1.6" r="1.5" fill="${INK}"/>`, mouth: `<ellipse cx="0" cy="7" rx="2.4" ry="2.8" fill="#7A2A20" ${Lw(1.1)}/>` }) +
    `<path d="M12 38 h40 v20 h-40z" fill="url(#iw-sc-b)" ${L}/><path d="M12 38 l-8 -8 h12 z M52 38 l8 -8 h-12z" fill="#D7AE74" ${L1}/>${spark(8, 14, 1.1)}${spark(56, 12, 1.1, CORAL)}`),
  // один стул под лучом света: «один»
  alone: art('alone', lin('iw-al-l', [[0, '#FFF3B0'], [1, '#FFF3B000']]) + lin('iw-al-c', [[0, '#E0A85A'], [1, '#9A6434']]),
    `<rect width="64" height="64" rx="12" fill="#3B3F7A"/><path d="M24 0 h16 l14 60 h-44z" fill="url(#iw-al-l)" opacity=".85"/>` + shadow(32, 58, 14) +
    `<path d="M24 22 v32 M40 22 v32 M24 22 h16 v12 h-16 M22 38 h20 v4 h-20z" fill="url(#iw-al-c)" ${L1}/>`),
  // три яблока, одно подсвечено: «который»
  which: art('which', rad('iw-wh-a', [[0, '#FF8A8A'], [1, '#C0182F']], 0.35, 0.3, 0.8) + rad('iw-wh-b', [[0, '#C9F09A'], [1, '#6AAE3A']], 0.35, 0.3, 0.8),
    shadow(32, 60, 26) + [[12, 46, 'b'], [32, 42, 'a'], [52, 46, 'b']].map(([x, y, g]) => `<g transform="translate(${x} ${y})"><path d="M0 -8 q-10 -6 -10 4 q0 10 10 12 q10 -2 10 -12 q0 -10 -10 -4z" fill="url(#iw-wh-${g})" ${L1}/><path d="M0 -8 q0 -4 3 -6" ${Lw(1.4)}/></g>`).join('') +
    `<circle cx="32" cy="40" r="14" fill="none" stroke="${SUN}" stroke-width="3" stroke-dasharray="4 3"/><path d="M32 8 v14 M26 16 l6 6 6 -6" fill="none" ${Lw(2.4)} stroke="${CORAL}"/>`),
  // открытый пустой холодильник, на полке пустая тарелка
  fridge_empty: art('fridge_empty', lin('iw-fe-f', [[0, '#FFFFFF'], [1, '#D8E2EC']]) + lin('iw-fe-i', [[0, '#FFFBE6'], [1, '#EAF4FF']]),
    shadow(30, 60, 20) + `<rect x="14" y="4" width="32" height="54" rx="4" fill="url(#iw-fe-f)" ${L}/><rect x="17" y="8" width="26" height="46" rx="2" fill="url(#iw-fe-i)" ${L1}/><path d="M17 24 h26 M17 40 h26" ${Lw(1.2)}/>
    <ellipse cx="30" cy="38" rx="9" ry="2.6" fill="#fff" ${Lw(1.1)}/><circle cx="27" cy="37" r=".9" fill="#C47A30"/><circle cx="32" cy="37.4" r=".7" fill="#C47A30"/><path d="M46 6 L58 10 V58 L46 56Z" fill="#E6EDF4" ${L1}/><path d="M52 24 v10" ${Lw(2)}/>`),
  // метка на карте: «где»
  where_pin: art('where_pin', rad('iw-wp-p', [[0, '#FF8FA3'], [1, '#B8102C']], 0.35, 0.3, 0.8) + lin('iw-wp-m', [[0, '#DDF0C8'], [1, '#B7D99A']]),
    `<path d="M4 44 l18 -8 20 8 18 -8 v20 l-18 8 -20 -8 -18 8z" fill="url(#iw-wp-m)" ${L1}/><path d="M22 36 v20 M42 44 v20" ${Lw(1)}/>` +
    `<path d="M32 46 q-14 -14 -14 -24 q0 -14 14 -14 q14 0 14 14 q0 10 -14 24z" fill="url(#iw-wp-p)" ${L}/><circle cx="32" cy="22" r="5" fill="#fff" ${L1}/>${hi('M22 16 q2 -5 7 -6')}`),
  // старый дом с садом: «дом, где я жил в детстве»
  old_house: BC.village,
  // подарочная коробка: «то, что»
  thing: art('thing', lin('iw-tn-b', [[0, '#9CC3F2'], [1, NAVY]]) + lin('iw-tn-r', [[0, '#FF8FA3'], [1, CORAL]]),
    shadow(32, 60, 22) + `<path d="M12 28 h40 v30 h-40z" fill="url(#iw-tn-b)" ${L}/><path d="M8 20 h48 v10 h-48z" fill="url(#iw-tn-b)" ${L}/><path d="M28 20 h8 v38 h-8z" fill="url(#iw-tn-r)" ${L1}/>
    <path d="M32 20 q-14 -14 -16 -4 q0 6 16 4 q14 -14 16 -4 q0 6 -16 4z" fill="url(#iw-tn-r)" ${L1}/>${hi('M14 34 v14')}`),
  // мудрая сова на ветке: «посоветовали»
  advice: art('advice', rad('iw-av-o', [[0, '#D9B48A'], [1, '#9A6A3A']], 0.38, 0.3, 0.8),
    shadow(32, 60, 18) + `<path d="M6 54 h52" stroke="#7A4A26" stroke-width="5" stroke-linecap="round"/><path d="M14 54 q2 -6 8 -4 M44 52 q4 -4 8 0" fill="#7CC36A" ${L1}/>
    <path d="M18 18 l4 -10 6 8 h8 l6 -8 4 10 q6 12 2 24 q-4 12 -14 12 q-10 0 -14 -12 q-4 -12 -2 -24z" fill="url(#iw-av-o)" ${L}/><path d="M22 42 q10 6 20 0" fill="none" stroke="#7A5232" stroke-width="1.6"/>
    <circle cx="25" cy="26" r="6.5" fill="#fff" ${L1}/><circle cx="39" cy="26" r="6.5" fill="#fff" ${L1}/><circle cx="25" cy="26" r="3" fill="${INK}"/><circle cx="39" cy="26" r="3" fill="${INK}"/><path d="M30 32 l2 4 2 -4z" fill="${SUN}" ${Lw(1)}/>`),
  cat_fish: LT.cat_fish,
  // кот в академической шапочке: «умный»
  smart: art('smart', catDef('iw-sm-c'),
    shadow(32, 60, 18) + cat('iw-sm-c', { y: 38, mouth: `<path d="M-4 5.5 q4 4 8 0" fill="none" ${Lw(1.5)}/>` }) +
    `<path d="M10 18 L32 8 L54 18 L32 28Z" fill="${NAVY}" ${L}/><path d="M22 22 v8 q10 6 20 0 v-8" fill="${NAVY}" ${L1}/><path d="M54 18 v12" ${Lw(1.4)}/><circle cx="54" cy="31" r="2.4" fill="${SUN}" ${Lw(1)}/>${spark(10, 40, 1)}`),

  /* ── вещи, места и состояния (из соседних модулей и свои) ── */
  win_open: LF.win_open, win_close: LF.win_close, jacket: LF.jacket, pillow: LF.pillow, khach: FOOD_ART.khach, catcheese: BS.catcheese,
  f_hot: LF.f_hot, f_cold: LF.f_cold, f_tired: LF.f_tired, f_hungry: LF.f_hungry, out_cold: LF.out_cold, out_hot: LF.out_hot, out_room_hot: LF.out_room_hot,
  // тёплый дом: «мы дома»
  home: art('home', lin('iw-hm-w', [[0, '#FFF1DA'], [1, '#F3D49E']]) + lin('iw-hm-r', [[0, '#7FB6F0'], [1, '#2F6FB8']]),
    shadow(32, 60, 24) + house(32, 56, 1, 'url(#iw-hm-w)', 'url(#iw-hm-r)', `<path d="M12 -30 v-6 h6 v10" fill="#C98B4A" ${L1}/><path d="M14 -40 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke="#B9C6D6" stroke-width="2" stroke-linecap="round"/>`)),
  // голодный кот у пустой миски
  cat_hungry: art('cat_hungry', catDef('iw-ch-c') + lin('iw-ch-b', [[0, '#FF8FA3'], [1, CORAL]]),
    shadow(32, 60, 22) + cat('iw-ch-c', { y: 28, s: 0.9, eyes: `<circle cx="-7" cy="-2" r="3.6" fill="#fff" ${Lw(1.1)}/><circle cx="7" cy="-2" r="3.6" fill="#fff" ${Lw(1.1)}/><circle cx="-7" cy="-1" r="2" fill="${INK}"/><circle cx="7" cy="-1" r="2" fill="${INK}"/>`, mouth: `<path d="M-3 7 q3 -2 6 0" fill="none" ${Lw(1.5)}/>` }) +
    `<path d="M14 48 h36 q-2 10 -18 10 q-16 0 -18 -10z" fill="url(#iw-ch-b)" ${L}/><ellipse cx="32" cy="48" rx="18" ry="3" fill="#7A2A20" opacity=".5"/>`),
  // ложка мёда и облизнувшийся язык: «вкусно»
  yum: art('yum', bomDef('iw-ym-h') + lin('iw-ym-s', [[0, '#E6EDF4'], [1, '#9AA6B2']]),
    shadow(30, 60, 18) + bom('iw-ym-h', { x: 28, y: 36, eyes: `<path d="M-10 -2 q3 -4 6 0 M4 -2 q3 -4 6 0" fill="none" ${Lw(1.8)}/>`, mouth: `<path d="M-4 6 q4 4 8 0" fill="none" ${Lw(1.5)}/><path d="M1 7.5 q3 5 5 0z" fill="#F2A7B0" ${Lw(1)}/>` }) +
    `<g transform="translate(52 30) rotate(30)"><ellipse rx="6" ry="8" fill="url(#iw-ym-s)" ${L1}/><ellipse cy="1" rx="4" ry="5" fill="#F5B820"/><path d="M0 8 v20" ${Lw(3.4)}/><path d="M0 8 v20" stroke="#C9D2DB" stroke-width="1.6"/></g>${spark(10, 12, 1.1)}${spark(50, 8, .9, CORAL)}`),
  snow_win: BS.snow, sun_win: BS.sun,
  plate_full: FOOD_ART.cheese, plate_empty: PR.crumbs,
  door_open: LF.door,
  milk: FOOD_ART.milk, tea: FOOD_ART.tea, bread: FOOD_ART.bread, water: FOOD_ART.water, rain: LF.rain, fridge: LF.fridge, cook: LF.cook, town: BS.bus,
  // дверь с висячим замком: «заперта»
  door_locked: art('door_locked', lin('iw-dl-d', [[0, '#C98B4A'], [1, '#8A5528']]) + lin('iw-dl-l', [[0, '#FFE58A'], [1, '#D8A21F']]),
    shadow(32, 60, 22) + `<rect x="14" y="6" width="36" height="52" rx="3" fill="url(#iw-dl-d)" ${L}/><path d="M20 12 h24 v18 h-24z M20 36 h24 v16 h-24z" fill="none" stroke="#7A4A26" stroke-width="1.8"/>${hi('M18 12 v38')}
    <path d="M38 30 v-6 q0 -6 6 -6 q6 0 6 6 v6" fill="none" stroke="${INK}" stroke-width="5"/><path d="M38 30 v-6 q0 -6 6 -6 q6 0 6 6 v6" fill="none" stroke="${GREY}" stroke-width="2.6"/><rect x="34" y="28" width="20" height="16" rx="3" fill="url(#iw-dl-l)" ${L1}/><circle cx="44" cy="35" r="2" fill="${INK}"/><path d="M44 36 v4" ${Lw(1.6)}/>`),
}
