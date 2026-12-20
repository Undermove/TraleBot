// Объёмные картинки модуля «Как ты?» (по образцу city/foodArt.ts; стиль B1 — план, раздел 4.8): ключ → SVG-строка 64×64.
// Ощущения рисуются через Бомбору и предмет рядом (иней на шарфе, капли и веер, пустой стакан, подушка и зевок,
// диван и пульт, подпрыгнул от радости), а не лицами-эмодзи. У каждого ощущения своя картинка: холодно ≠ жарко ≠
// хочу пить. Мягкий свет сверху-слева, градиенты, блик, тень под предметом, контур чернилами. Без букв и цифр.
// id градиентов — с префиксом lf-.
import { FOOD_ART, art as fart, lin, rad, shadow } from '../../city/foodArt'
import { ART as PR } from '../../a2/plans-requests/art'
import { ART as PD } from '../../a2/plans-doctor/art'
import { ART as BS } from '../before-suddenly/art'

const INK = '#2A1F18', FUR = '#E6AE78', FUR_D = '#C98B4A', CREAM = '#FDF6EA', CORAL = '#E01A3C'
const Lw = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = Lw(2.2), L1 = Lw(1.5)
const art = (name: string, defs: string, body: string) => fart('lf-' + name, defs, body)

/* ═════════ Бомбора: голова с шарфом, глаза и рот по настроению ═════════ */
type Eyes = 'open' | 'wide' | 'half' | 'closed' | 'happy' | 'squeeze' | 'down' | 'star'
type Mouth = 'smile' | 'grin' | 'o' | 'flat' | 'frown' | 'wavy' | 'yawn' | 'laugh' | 'tongue' | 'chatter' | 'open'
interface FaceOpts { eyes: Eyes; mouth: Mouth; head?: [string, string]; blush?: boolean; back?: string; over?: string; scarf?: string; s?: number; dx?: number; dy?: number }
const EYES: Record<Eyes, string> = {
  open: `<ellipse cx="25" cy="29" rx="2.4" ry="3" fill="${INK}"/><ellipse cx="39" cy="29" rx="2.4" ry="3" fill="${INK}"/><circle cx="24.2" cy="27.8" r=".9" fill="#fff"/><circle cx="38.2" cy="27.8" r=".9" fill="#fff"/>`,
  wide: `<circle cx="25" cy="28.5" r="4.2" fill="#fff" ${L1}/><circle cx="39" cy="28.5" r="4.2" fill="#fff" ${L1}/><circle cx="25" cy="29" r="1.9" fill="${INK}"/><circle cx="39" cy="29" r="1.9" fill="${INK}"/>`,
  half: `<path d="M21.5 29.5 h7 M35.5 29.5 h7" ${Lw(1.8)}/><path d="M22.5 29.8 q2.5 2.6 5 0 M36.5 29.8 q2.5 2.6 5 0" fill="${INK}"/>`,
  closed: `<path d="M22 30 q3 2.4 6 0 M36 30 q3 2.4 6 0" fill="none" ${Lw(1.8)}/>`,
  happy: `<path d="M22 31 q3 -4 6 0 M36 31 q3 -4 6 0" fill="none" ${Lw(1.9)}/>`,
  squeeze: `<path d="M22 27 l5 2.5 -5 2.5 M42 27 l-5 2.5 5 2.5" fill="none" ${Lw(1.8)}/>`,
  down: `<path d="M22 27.5 l6 2" ${Lw(1.6)}/><path d="M42 27.5 l-6 2" ${Lw(1.6)}/><ellipse cx="25" cy="31" rx="2" ry="2.2" fill="${INK}"/><ellipse cx="39" cy="31" rx="2" ry="2.2" fill="${INK}"/>`,
  star: `<path d="M25 25.5l1.2 2.6 2.8.3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3z M39 25.5l1.2 2.6 2.8.3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3z" fill="#FFD23F" ${Lw(1)}/>`,
}
const MOUTH: Record<Mouth, string> = {
  smile: `<path d="M28.5 40.5 q3.5 3 7 0" fill="none" ${Lw(1.6)}/>`,
  grin: `<path d="M27 39.5 q5 6 10 0z" fill="#C0392B" ${Lw(1.4)}/>`,
  o: `<ellipse cx="32" cy="41.5" rx="2.2" ry="2.6" fill="#7A2A20" ${Lw(1.3)}/>`,
  flat: `<path d="M29 41 h6" ${Lw(1.6)}/>`,
  frown: `<path d="M28.5 42.5 q3.5 -3 7 0" fill="none" ${Lw(1.6)}/>`,
  wavy: `<path d="M27.5 41.5 q1.5 -1.6 3 0 t3 0 t3 0" fill="none" ${Lw(1.5)}/>`,
  yawn: `<ellipse cx="32" cy="42" rx="3.6" ry="4.4" fill="#7A2A20" ${Lw(1.4)}/><ellipse cx="32" cy="44" rx="2" ry="1.3" fill="#F2A7B0"/>`,
  laugh: `<path d="M26.5 39 q5.5 8 11 0z" fill="#C0392B" ${Lw(1.4)}/><path d="M28.5 42 q3.5 2 7 0" fill="#F2A7B0"/>`,
  tongue: `<path d="M28 40 q4 3 8 0" fill="none" ${Lw(1.5)}/><path d="M30.5 41.2 q1.5 5 3 0z" fill="#F2A7B0" ${Lw(1.1)}/>`,
  chatter: `<rect x="27.5" y="39.5" width="9" height="4.5" rx="1.5" fill="#fff" ${Lw(1.3)}/><path d="M30 39.5v4.5M32 39.5v4.5M34 39.5v4.5" ${Lw(.8)}/>`,
  open: `<path d="M28 39.5 q4 5 8 0z" fill="#7A2A20" ${Lw(1.4)}/>`,
}
const face = (name: string, o: FaceOpts) => {
  const [a, b] = o.head ?? ['#F4C894', FUR]
  const g = `lf-${name}-h`
  const s = o.s ?? 1, dx = o.dx ?? 0, dy = o.dy ?? 0
  return art(name, rad(g, [[0, a], [1, b]], 0.38, 0.3, 0.8) + rad(`lf-${name}-m`, [[0, '#FFFFFF'], [1, CREAM]]),
    shadow(32, 60, 20) + (o.back ?? '') +
    `<g transform="translate(${dx} ${dy}) translate(32 34) scale(${s}) translate(-32 -34)">
      <circle cx="17" cy="17" r="7" fill="${FUR_D}" ${L}/><circle cx="47" cy="17" r="7" fill="${FUR_D}" ${L}/><circle cx="17.5" cy="17.5" r="3.2" fill="#F2A7B0"/><circle cx="46.5" cy="17.5" r="3.2" fill="#F2A7B0"/>
      <ellipse cx="32" cy="32" rx="19" ry="17" fill="url(#${g})" ${L}/>
      <path d="M19 26 q4 -7 11 -8" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>
      <ellipse cx="32" cy="39.5" rx="9.5" ry="6.5" fill="url(#lf-${name}-m)"/>
      <ellipse cx="32" cy="35.6" rx="2.7" ry="2" fill="${INK}"/>
      ${o.blush ? `<circle cx="20.5" cy="36" r="2.8" fill="${CORAL}" opacity=".35"/><circle cx="43.5" cy="36" r="2.8" fill="${CORAL}" opacity=".35"/>` : ''}
      ${EYES[o.eyes]}${MOUTH[o.mouth]}
      <path d="M15 47 Q32 57 49 47 L50 52 Q32 62 14 52Z" fill="${o.scarf ?? CORAL}" ${L1}/>
    </g>` + (o.over ?? ''))
}
// мелочи вокруг головы
const flake = (x: number, y: number, r = 4, c = '#5AA7F0') => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="1.8" stroke-linecap="round"><path d="M0 ${-r}v${2 * r}M${-r * .87} ${-r / 2}l${r * 1.74} ${r}M${-r * .87} ${r / 2}l${r * 1.74} ${-r}"/></g>`
const drop = (x: number, y: number, s = 1, c = '#8EC5FF') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 q4 5 2.6 7.4 q-2.6 2.6 -5.2 0 q-1.4 -2.4 2.6 -7.4z" fill="${c}" ${Lw(1.1)}/>`
const zz = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" ${Lw(1.8)} stroke="#1B5FB0"><path d="M0 0h6l-6 6h6"/><path d="M8 -9h4l-4 4h4" stroke-width="1.4"/></g>`
const spark = (x: number, y: number, s = 1, c = '#FFD23F') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4Z" fill="${c}" ${Lw(.9)}/>`
const sunB = (x: number, y: number, r = 7) => `<g transform="translate(${x} ${y})"><g stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 ${-r - 3}v-3" transform="rotate(${a})"/>`).join('')}</g><circle r="${r}" fill="#FFD23F" ${L1}/></g>`
const wave = (x: number, y: number, c = '#F59E0B') => `<path d="M${x} ${y} q2 -3 0 -6 t0 -6" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`
const icicles = `<path d="M16 52 l2 6 2 -5 2 7 2 -6 M42 52 l2 6 2 -5 2 7 2 -6" fill="#DFF1FF" ${Lw(1.1)}/>`

const FACES: Record<string, string> = {
  // холодно: голова в голубизну, зубы стучат, иней на ушах, снежинки
  f_cold: face('cold', { eyes: 'squeeze', mouth: 'chatter', head: ['#E8EEF6', '#B9CBE0'], scarf: '#1B5FB0',
    over: flake(8, 10) + flake(56, 12, 3.5) + flake(58, 40, 3) + `<path d="M3 30 l4 -1 M3 36 l4 1 M61 30 l-4 -1 M61 36 l-4 1" ${Lw(1.6)} stroke="#5AA7F0"/>` }),
  // немного холодно: одна снежинка, чуть поёжился
  f_chilly: face('chilly', { eyes: 'open', mouth: 'wavy', head: ['#F4D8B8', '#DCC0A4'], over: flake(54, 12, 4) }),
  // очень холодно: сосульки на шарфе, пурга
  f_freeze: face('freeze', { eyes: 'squeeze', mouth: 'chatter', head: ['#E6F2FF', '#9FC0E6'], scarf: '#5AA7F0',
    over: icicles + flake(7, 8, 4.5) + flake(57, 9, 4.5) + flake(6, 42, 3.5) + flake(58, 44, 3.5) + `<path d="M2 22 q8 -4 14 0 M48 20 q8 -4 14 0" fill="none" stroke="#9FC0E6" stroke-width="2" stroke-linecap="round"/>` }),
  // жарко: красные щёки, капли пота, солнце за ухом
  f_hot: face('hot', { eyes: 'half', mouth: 'tongue', head: ['#FFC29A', '#F08A5A'], blush: true,
    back: sunB(54, 11, 6), over: drop(10, 26) + drop(54, 32, 0.9) + wave(6, 50) + wave(58, 56) }),
  // очень жарко: тает, веер, волны жара
  f_melt: face('melt', { eyes: 'down', mouth: 'open', head: ['#FFB08A', '#E8693E'], blush: true, s: 0.92, dy: 2,
    over: `<g transform="translate(50 40) rotate(20)"><path d="M0 0 L-10 -16 A18 18 0 0 1 10 -16Z" fill="#FFD23F" ${L1}/><path d="M0 0 L-4 -17 M0 0 L4 -17" ${Lw(1)}/></g>` + drop(9, 22) + drop(14, 34, 0.8) + wave(4, 16, '#E8693E') + wave(10, 60, '#E8693E') }),
  // в порядке: улыбка и большой палец
  f_well: face('well', { eyes: 'open', mouth: 'smile', blush: true, s: 0.94, dx: -4,
    over: `<g transform="translate(52 44)"><rect x="-6" y="-2" width="12" height="12" rx="4" fill="${FUR}" ${L1}/><path d="M-3 -2 v-8 q0 -3 3 -3 q2 0 2 3 v8" fill="${FUR}" ${L1}/></g>` }),
  // плохо: зеленоватый, грелка на голове
  f_bad: face('bad', { eyes: 'down', mouth: 'frown', head: ['#E3E6B8', '#B8BF7E'],
    over: `<g transform="translate(32 8)"><path d="M-14 4 q14 -10 28 0 q-2 6 -14 6 q-12 0 -14 -6z" fill="#7FC2F2" ${L1}/><path d="M-2 -1 h4" ${Lw(1.2)}/></g>` }),
  // голоден: рот открыт, вилка и пустая тарелка, живот урчит
  f_hungry: face('hungry', { eyes: 'wide', mouth: 'open', s: 0.86, dy: -4,
    over: `<g transform="translate(32 57)"><ellipse rx="16" ry="4.5" fill="#fff" ${L1}/><ellipse rx="10" ry="2.6" fill="#F3EDE0"/></g><g transform="translate(56 24) rotate(12)"><path d="M0 0 v18 M-3 0 v6 q0 3 3 3 q3 0 3 -3 v-6" fill="none" stroke="#9AA6B2" stroke-width="2.4" stroke-linecap="round"/></g>
      <path d="M4 38 q3 -2 0 -4 q-3 -2 0 -4 M8 46 q3 -2 0 -4" fill="none" stroke="${CORAL}" stroke-width="1.8" stroke-linecap="round"/>` }),
  // очень голоден: язык наружу, две пустые тарелки
  f_starve: face('starve', { eyes: 'star', mouth: 'tongue', s: 0.86, dy: -4,
    over: `<g transform="translate(14 57)"><ellipse rx="12" ry="3.6" fill="#fff" ${L1}/></g><g transform="translate(50 57)"><ellipse rx="12" ry="3.6" fill="#fff" ${L1}/></g>${drop(48, 44, 0.8, '#DDEFFF')}` }),
  // хочу пить: пустой стакан, высунутый язык, капля-мечта
  f_thirsty: face('thirsty', { eyes: 'half', mouth: 'tongue', s: 0.9, dx: -5,
    over: `<g transform="translate(53 46)"><path d="M-7 -14 h14 l-2 18 h-10z" fill="#E8F4FF" opacity=".8" ${L1}/><path d="M-6 -2 h12" stroke="#B9DBFF" stroke-width="1.4"/></g><g transform="translate(52 10)"><circle r="7" fill="#fff" ${L1}/>${drop(0, 1.5, 0.9, '#5AA7F0')}</g><circle cx="45" cy="20" r="1.8" fill="#fff" ${L1}/>` }),
  // устал: опущенные глаза, батарейка почти пустая
  f_tired: face('tired', { eyes: 'half', mouth: 'flat', head: ['#EEC39A', '#D49A68'], s: 0.92, dy: 3,
    over: `<g transform="translate(32 6)"><rect x="-11" y="-4" width="20" height="9" rx="2" fill="#fff" ${L1}/><rect x="9" y="-1.5" width="3" height="4" fill="${INK}"/><rect x="-9" y="-2" width="4" height="5" rx="1" fill="${CORAL}"/></g>${drop(50, 22, 0.8)}` }),
  // хочу спать: колпак, зевок, Zz
  f_sleepy: face('sleepy', { eyes: 'closed', mouth: 'yawn',
    back: `<path d="M18 14 Q30 -6 50 8 L46 14 Q32 6 22 18Z" fill="#5B4A8F" ${L1}/><circle cx="50" cy="8" r="3.5" fill="#fff" ${L1}/>`, over: zz(49, 26) }),
  // страшно: большие глаза, волосы дыбом, тень с ушками за спиной
  f_scared: face('scared', { eyes: 'wide', mouth: 'wavy', head: ['#F7E6CC', '#E0C29A'],
    back: `<path d="M44 6 l4 8 4 -8 q8 6 6 20 q-4 14 -14 14Z" fill="#3B3F5A" opacity=".55"/>`,
    over: `<path d="M24 12 l-2 -6 M32 10 v-7 M40 12 l2 -6" ${Lw(1.8)}/><path d="M6 30 l5 1 M6 38 l5 -1" ${Lw(1.6)} stroke="#5AA7F0"/>` }),
  // не страшно: руки в боки, звёздочка
  f_brave: face('brave', { eyes: 'open', mouth: 'grin', blush: true, over: spark(10, 14, 1.2) + spark(54, 12) + `<path d="M3 44 l6 -2 M61 44 l-6 -2" ${Lw(1.8)}/>` }),
  // рад: глаза-дуги, улыбка до ушей, конфетти
  f_glad: face('glad', { eyes: 'happy', mouth: 'grin', blush: true,
    over: `<g>${[[8, 12, '#E01A3C'], [56, 10, '#1B5FB0'], [6, 44, '#2E8B57'], [58, 46, '#F5B820']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="5" height="3" rx="1" fill="${c}" transform="rotate(${(+x) * 7} ${x} ${y})"/>`).join('')}</g>` }),
  // рад видеть: машет лапкой
  f_hello: face('hello', { eyes: 'open', mouth: 'smile', blush: true, s: 0.92, dx: -4,
    over: `<g transform="translate(53 30) rotate(-18)"><ellipse rx="6" ry="7.5" fill="${FUR}" ${L1}/><path d="M-3 -6 v-3 M0 -7 v-3 M3 -6 v-3" ${Lw(1.3)}/></g><path d="M58 18 q4 2 3 6 M61 14 q5 3 4 9" fill="none" ${Lw(1.4)}/>` }),
  // очень рад: прыжок, звёзды
  f_joy: face('joy', { eyes: 'happy', mouth: 'laugh', blush: true, dy: -3, over: spark(8, 10, 1.3) + spark(56, 8, 1.3, '#E01A3C') + spark(58, 36) + spark(6, 36, 1, '#1B5FB0') + `<path d="M22 62 q10 -4 20 0" fill="none" ${Lw(1.4)} opacity=".5"/>` }),
  // надоело: подпёр щёку лапой, часы тикают
  f_bored: face('bored', { eyes: 'half', mouth: 'flat', s: 0.9, dx: 4,
    over: `<g transform="translate(14 46)"><ellipse rx="6" ry="7" fill="${FUR}" ${L1}/></g><g transform="translate(12 13)"><circle r="8" fill="#fff" ${L1}/><path d="M0 0 v-5 M0 0 h4" ${Lw(1.4)}/></g>` }),
  // лень: лежит на подушке-диване, пульт
  f_lazy: face('lazy', { eyes: 'half', mouth: 'smile', s: 0.8, dy: -2,
    back: `<path d="M2 50 q0 -8 10 -8 h40 q10 0 10 8 v8 h-60z" fill="#8E6FC4" ${L1}/><path d="M6 50 h52" stroke="#B9A2E6" stroke-width="2"/>`,
    over: `<g transform="translate(50 18) rotate(30)"><rect x="-3.5" y="-9" width="7" height="18" rx="2" fill="#3A3F4A" ${L1}/><circle cy="-5" r="1.5" fill="${CORAL}"/></g>` }),
  // смешно: зажмурился от смеха, слёзы
  f_laugh: face('laugh', { eyes: 'squeeze', mouth: 'laugh', blush: true,
    over: drop(14, 36, 0.7, '#BFE3FF') + drop(50, 36, 0.7, '#BFE3FF') + `<path d="M4 16 l5 3 M2 24 h6 M60 16 l-5 3 M62 24 h-6" ${Lw(1.6)} stroke="#F5B820"/>` }),
  // да, спасибо: держит кружку, кивает
  f_thanks: face('thanks', { eyes: 'happy', mouth: 'smile', blush: true, s: 0.9, dx: -5,
    over: `<g transform="translate(53 48)"><rect x="-7" y="-10" width="12" height="13" rx="2" fill="#FFF8EC" ${L1}/><path d="M5 -7 q5 0 5 4 q0 4 -5 4" fill="none" ${L1}/><path d="M-3 -14 q2 -3 0 -6 M1 -14 q2 -3 0 -6" fill="none" stroke="#9AA6B2" stroke-width="1.4" stroke-linecap="round"/></g>` }),
}

/* ═════════ «Ты» — как чувствуешь себя ты (режим «тебя спрашивают»): без Бомборы ═════════ */
const YOU: Record<string, string> = {
  // тебе холодно: варежка в инее
  u_cold: art('ucold', lin('lf-uc', [[0, '#8EC5FF'], [1, '#1B5FB0']]),
    shadow(32, 59, 16) + `<path d="M20 54 V30 q0 -14 12 -14 q12 0 12 14 v4 q6 -6 10 -1 q2 4 -6 10 l-4 4 V54z" fill="url(#lf-uc)" ${L}/><rect x="18" y="50" width="28" height="8" rx="3" fill="#fff" ${L1}/>` + flake(12, 14, 4) + flake(52, 14, 3.5) + flake(30, 30, 3, '#fff')),
  // ты голоден: пустая тарелка с вилкой и ножом
  u_hungry: art('uhungry', rad('lf-uh', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6),
    shadow(32, 56, 24) + `<ellipse cx="32" cy="40" rx="22" ry="14" fill="url(#lf-uh)" ${L}/><ellipse cx="32" cy="40" rx="13" ry="8" fill="none" stroke="#D8CDB6" stroke-width="1.6"/>
      <path d="M6 20 v26 M3 20 v8 q0 3 3 3 q3 0 3 -3 v-8 M58 20 q-5 6 0 14 v12" fill="none" stroke="#9AA6B2" stroke-width="2.6" stroke-linecap="round"/><path d="M30 34 q2 -3 4 0" fill="none" stroke="#C9BDA6" stroke-width="1.4"/>`),
  // ты хочешь пить: пустой стакан и последняя капля
  u_thirsty: art('uthirsty', lin('lf-ut', [[0, '#FFFFFF'], [1, '#D6E9FA']], 1, 0),
    shadow(32, 59, 14) + `<path d="M19 12 h26 l-4 44 h-18z" fill="url(#lf-ut)" ${L}/><path d="M22 50 h20" stroke="#B9DBFF" stroke-width="2"/><path d="M23 16 l3 34" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` + drop(32, 46, 0.8, '#5AA7F0')),
  // тебе хочется спать: будильник ночью и луна
  u_sleepy: art('usleepy', rad('lf-us', [[0, '#FFE9A6'], [1, '#F5B820']]),
    shadow(30, 59, 16) + `<circle cx="28" cy="38" r="16" fill="#E8E4F4" ${L}/><circle cx="28" cy="38" r="12" fill="#fff" ${L1}/><path d="M28 38 v-8 M28 38 l6 3" ${Lw(1.8)}/><path d="M16 22 l-4 -4 M40 22 l4 -4" ${Lw(2.4)}/><path d="M18 54 l-3 4 M38 54 l3 4" ${Lw(2)}/>
      <path d="M52 8 a8 8 0 1 0 6 12 a6 6 0 1 1 -6 -12z" fill="url(#lf-us)" ${L1}/>` + zz(44, 30, 0.8)),
  // ты рад: хлопушка с конфетти
  u_glad: art('uglad', lin('lf-ug', [[0, '#FF6B8A'], [1, '#C2185B']], 1, 0),
    shadow(24, 59, 14) + `<path d="M12 56 L22 26 L40 44Z" fill="url(#lf-ug)" ${L}/><path d="M16 46 l14 8 M19 37 l12 9" stroke="#FFD23F" stroke-width="2.4"/>` +
      [[44, 14, '#1B5FB0'], [52, 26, '#2E8B57'], [34, 12, '#F5B820'], [56, 40, '#E01A3C']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="6" height="3.5" rx="1" fill="${c}" transform="rotate(${(+x) * 9} ${x} ${y})"/>`).join('') + spark(46, 30, 1.1)),
}

/* ═════════ Вещи заботы ═════════ */
const ITEMS: Record<string, string> = {
  // плед в клетку, сложенный стопкой
  blanket: art('blanket', lin('lf-bl', [[0, '#F0605E'], [1, '#B5262E']]),
    shadow(32, 58, 24) + `<path d="M8 30 q0 -6 6 -6 h36 q6 0 6 6 v20 q0 6 -6 6 h-36 q-6 0 -6 -6z" fill="url(#lf-bl)" ${L}/>
      <g stroke="#FFE2C2" stroke-width="2.4" opacity=".85"><path d="M8 36 h48 M8 46 h48"/><path d="M22 24 v32 M42 24 v32"/></g>
      <path d="M8 30 q0 -6 6 -6 h36 q6 0 6 6 q-2 4 -6 4 h-36 q-4 0 -6 -4z" fill="#F7837F" ${L1}/><path d="M14 27 h20" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>
      <path d="M14 56 v4 M20 56 v4 M26 56 v4 M38 56 v4 M44 56 v4 M50 56 v4" ${Lw(1.4)}/>`),
  // тёплая куртка
  jacket: art('jacket', lin('lf-jk', [[0, '#5AA7F0'], [1, '#1B4F99']]),
    shadow(32, 59, 22) + `<path d="M20 10 q12 6 24 0 l12 10 -4 14 -6 -3 v25 h-28 v-25 l-6 3 -4 -14z" fill="url(#lf-jk)" ${L}/>
      <path d="M32 14 v42" ${Lw(1.6)}/><path d="M20 24 h24 M18 36 h28 M18 46 h28" stroke="#9ED3FF" stroke-width="1.8" opacity=".8"/><path d="M24 10 q8 6 16 0 l-2 -4 q-6 4 -12 0z" fill="#fff" ${L1}/>`),
  tea: FOOD_ART.tea,
  water: FOOD_ART.water,
  // полный стакан и капля — «выпей»
  drink: art('drink', lin('lf-dr', [[0, '#BFE3FF'], [1, '#3A8BE0']]),
    shadow(30, 59, 14) + `<path d="M18 14 h24 l-4 42 h-16z" fill="#F3FAFF" ${L}/><path d="M19.5 24 h21 l-3 30 h-15z" fill="url(#lf-dr)"/><path d="M22 18 l3 34" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M44 10 q8 -2 10 6" fill="none" ${Lw(1.6)}/>` + drop(54, 22, 1.1, '#5AA7F0') + spark(50, 40, 0.8, '#fff')),
  // бутерброд с сыром
  sandwich: art('sandwich', lin('lf-sw', [[0, '#F2C27A'], [1, '#C98B4A']]) + lin('lf-sc', [[0, '#FFE680'], [1, '#F5B820']]),
    shadow(32, 56, 24) + `<path d="M8 44 q-2 -10 10 -10 h28 q12 0 10 10 q0 6 -6 6 h-36 q-6 0 -6 -6z" fill="url(#lf-sw)" ${L}/>
      <path d="M12 34 l20 -8 22 8 -6 4 -32 0z" fill="url(#lf-sc)" ${L1}/><path d="M10 31 q6 -6 12 0 q6 -6 12 0 q6 -6 12 0 q6 -6 8 0" fill="#7CC36A" ${L1}/>
      <path d="M10 26 q-2 -10 10 -10 h24 q12 0 10 10 q0 4 -4 4 h-36 q-4 0 -4 -4z" fill="url(#lf-sw)" ${L}/><path d="M16 20 q6 -3 12 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`),
  // мороженое в рожке
  icecream: art('icecream', lin('lf-ic', [[0, '#E8B06A'], [1, '#B07A34']]) + rad('lf-is', [[0, '#FFE0EA'], [1, '#F27A9B']]),
    shadow(32, 60, 10) + `<path d="M20 30 L32 60 L44 30z" fill="url(#lf-ic)" ${L}/><path d="M24 36 l14 8 M26 44 l10 -6 M22 32 l18 10" stroke="#8A5A22" stroke-width="1.2"/>
      <circle cx="26" cy="24" r="10" fill="url(#lf-is)" ${L}/><circle cx="38" cy="24" r="10" fill="#FFF3C9" ${L}/><circle cx="32" cy="14" r="9" fill="#9C6B4A" ${L}/><circle cx="32" cy="4" r="3" fill="${CORAL}" ${L1}/>
      <path d="M27 10 q2 -3 5 -3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`),
  // вентилятор
  fan: art('fan', lin('lf-fn', [[0, '#9ED3FF'], [1, '#4C8FD6']]),
    shadow(32, 59, 16) + `<path d="M32 40 v14" ${Lw(3)}/><ellipse cx="32" cy="56" rx="12" ry="3.5" fill="#E8E4F4" ${L1}/><circle cx="32" cy="26" r="19" fill="#F3FAFF" ${L}/>
      <g fill="url(#lf-fn)" ${L1}><path d="M32 26 q-4 -14 4 -16 q8 2 -4 16z"/><path d="M32 26 q14 -2 15 6 q-3 7 -15 -6z"/><path d="M32 26 q-8 12 -14 7 q-3 -7 14 -7z"/></g><circle cx="32" cy="26" r="3.5" fill="${CORAL}" ${L1}/>
      <path d="M50 14 q4 4 4 10 M54 10 q6 6 6 14" fill="none" stroke="#8EC5FF" stroke-width="1.8" stroke-linecap="round"/>`),
  // подушка с луной
  pillow: art('pillow', lin('lf-pl', [[0, '#FFFFFF'], [1, '#D6DCEF']]),
    shadow(32, 56, 24) + `<path d="M8 22 q24 -8 48 0 q4 14 0 28 q-24 8 -48 0 q-4 -14 0 -28z" fill="url(#lf-pl)" ${L}/><path d="M8 22 l-3 -3 M56 22 l3 -3 M8 50 l-3 3 M56 50 l3 3" ${L1}/>
      <path d="M36 28 a8 8 0 1 0 6 12 a6 6 0 1 1 -6 -12z" fill="#FFD23F" ${L1}/><path d="M14 26 q10 -3 18 -3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` + zz(16, 34, 0.7)),
  // кровать с одеялом
  bed: art('bed', lin('lf-bd', [[0, '#8E6FC4'], [1, '#5B4A8F']]),
    shadow(32, 59, 26) + `<path d="M6 20 v36 M58 34 v22" ${Lw(3)}/><rect x="6" y="16" width="10" height="24" rx="3" fill="#C98B4A" ${L}/>
      <rect x="6" y="38" width="52" height="12" rx="3" fill="#F3ECDA" ${L}/><ellipse cx="22" cy="34" rx="8" ry="5" fill="#fff" ${L1}/><path d="M24 30 q18 -4 34 4 v12 h-34z" fill="url(#lf-bd)" ${L1}/><path d="M30 36 h24" stroke="#B9A2E6" stroke-width="2"/>`),
  // мягкое кресло
  armchair: art('armchair', lin('lf-ar', [[0, '#7CC36A'], [1, '#3E8E41']]),
    shadow(32, 59, 24) + `<path d="M14 52 v6 M50 52 v6" ${Lw(3)}/><path d="M14 14 q18 -6 36 0 v24 h-36z" fill="url(#lf-ar)" ${L}/>
      <rect x="6" y="28" width="12" height="24" rx="5" fill="url(#lf-ar)" ${L}/><rect x="46" y="28" width="12" height="24" rx="5" fill="url(#lf-ar)" ${L}/><rect x="16" y="38" width="32" height="14" rx="4" fill="#9ED98A" ${L}/>
      <path d="M20 18 q10 -3 18 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`),
  // ночник: тёплый свет
  lamp: art('lamp', rad('lf-lp', [[0, '#FFF6C9'], [1, '#F5B820']]) + rad('lf-lg', [[0, '#FFE9A0'], [1, '#FFE9A0']], 0.5, 0.5, 0.5),
    `<circle cx="32" cy="24" r="24" fill="#FFE9A0" opacity=".35"/>` + shadow(32, 59, 14) + `<path d="M32 36 v18" ${Lw(3)}/><ellipse cx="32" cy="56" rx="12" ry="3.5" fill="#C98B4A" ${L1}/>
      <path d="M18 34 l6 -22 h16 l6 22z" fill="url(#lf-lp)" ${L}/><path d="M24 16 l-3 14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`),
  // холодильник
  fridge: art('fridge', lin('lf-fr', [[0, '#FFFFFF'], [1, '#C9D6E6']], 1, 0),
    shadow(32, 60, 16) + `<rect x="16" y="4" width="32" height="54" rx="5" fill="url(#lf-fr)" ${L}/><path d="M16 24 h32" ${L1}/><path d="M42 12 v6 M42 30 v10" ${Lw(2.6)}/>
      <circle cx="24" cy="14" r="3" fill="${CORAL}" ${L1}/><rect x="22" y="32" width="8" height="6" rx="1" fill="#FFD23F" ${L1}/>`),
  door: PR.kari,
  // окна: открыто (просьба «открой») и закрыто (просьба «закрой») — картинки из «Просьб»
  win_open: PR.gaaghe,
  win_close: PR.dakhure,
  // радуга: «всё будет хорошо»
  rainbow: art('rainbow', '', shadow(32, 58, 26) + `<g fill="none" stroke-linecap="round">${[['#E01A3C', 24], ['#F5B820', 19], ['#2E8B57', 14], ['#1B5FB0', 9]].map(([c, r]) => `<path d="M${32 - +r} 46 a${r} ${r} 0 0 1 ${2 * +r} 0" stroke="${c}" stroke-width="5"/>`).join('')}</g>
    <path d="M2 50 q4 -8 12 -4 q6 -6 12 2 q2 6 -4 8 h-16 q-6 0 -4 -6z M38 50 q4 -8 12 -4 q6 -6 12 2 q2 6 -4 8 h-16 q-6 0 -4 -6z" fill="#fff" ${L1}/>`),
  // подожди: песочные часы
  wait: art('wait', lin('lf-wt', [[0, '#FFE680'], [1, '#F5B820']]),
    shadow(32, 59, 14) + `<rect x="16" y="6" width="32" height="6" rx="2" fill="#C98B4A" ${L1}/><rect x="16" y="52" width="32" height="6" rx="2" fill="#C98B4A" ${L1}/>
      <path d="M20 12 h24 q0 12 -10 20 q10 8 10 20 h-24 q0 -12 10 -20 q-10 -8 -10 -20z" fill="#F3FAFF" ${L}/><path d="M24 18 h16 q-2 6 -8 10 q-6 -4 -8 -10z M24 50 q2 -8 8 -10 q6 2 8 10z" fill="url(#lf-wt)"/><path d="M32 32 v8" stroke="#F5B820" stroke-width="1.6"/>`),
  // сейчас же: секундомер с молнией
  now: art('now', rad('lf-nw', [[0, '#FFFFFF'], [1, '#D6E6F5']]),
    shadow(32, 60, 16) + `<rect x="28" y="2" width="8" height="6" rx="2" fill="${CORAL}" ${L1}/><circle cx="32" cy="34" r="22" fill="url(#lf-nw)" ${L}/><path d="M34 18 l-10 18 h8 l-4 14 12 -20 h-8z" fill="#FFD23F" ${L1}/>`),
  // вопрос Нино «как ты?»: облачко с вопросом
  ask: art('ask', lin('lf-ak', [[0, '#FFFFFF'], [1, '#EFE4CC']]),
    shadow(32, 60, 18) + `<path d="M8 12 q0 -6 6 -6 h36 q6 0 6 6 v26 q0 6 -6 6 h-20 l-10 10 v-10 h-6 q-6 0 -6 -6z" fill="url(#lf-ak)" ${L}/>
      <path d="M26 20 q0 -6 6 -6 q6 0 6 6 q0 4 -6 6 v4" fill="none" stroke="#1B5FB0" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="36" r="2.2" fill="#1B5FB0"/>`),
  // кот и собака (вопросы историй «кто?»)
  cat: BS.cat,
  dog: art('dog', rad('lf-dg', [[0, '#E8D3B6'], [1, '#B08A5E']]),
    shadow(32, 60, 18) + `<path d="M12 14 q-6 10 2 22 l6 -6z M52 14 q6 10 -2 22 l-6 -6z" fill="#7A5A3A" ${L}/><ellipse cx="32" cy="32" rx="17" ry="18" fill="url(#lf-dg)" ${L}/>
      <ellipse cx="32" cy="42" rx="9" ry="7" fill="#F6EBDB"/><ellipse cx="32" cy="37" rx="3.5" ry="2.6" fill="${INK}"/><circle cx="25" cy="28" r="2.2" fill="${INK}"/><circle cx="39" cy="28" r="2.2" fill="${INK}"/><path d="M29 44 q3 2.5 6 0" fill="none" ${L1}/><path d="M32 46 q-2 6 2 6 q3 0 1 -6" fill="#F2A7B0" ${Lw(1)}/>`),
  // ночь: окно с луной
  night: BS.dark,
  // погода: холодно на улице (снег за окном) и жарко (солнце и градусник)
  out_cold: art('outcold', lin('lf-oc', [[0, '#9ED3FF'], [1, '#E6F2FF']]),
    shadow(32, 59, 24) + `<rect x="8" y="6" width="48" height="48" rx="4" fill="#C98B4A" ${L}/><rect x="13" y="11" width="38" height="38" rx="2" fill="url(#lf-oc)" ${L1}/>
      <path d="M13 40 q10 -6 19 0 t19 0 v9 h-38z" fill="#fff"/>` + flake(22, 20, 3.5, '#fff') + flake(40, 24, 3, '#fff') + flake(30, 32, 2.6, '#fff') + `<path d="M32 11 v38 M13 30 h38" stroke="#8C5A31" stroke-width="2"/><path d="M16 14 l6 6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`),
  out_hot: art('outhot', lin('lf-oh', [[0, '#FFFFFF'], [1, '#FFD6D6']], 1, 0),
    shadow(30, 60, 16) + sunB(44, 16, 9) + `<rect x="14" y="10" width="12" height="38" rx="6" fill="url(#lf-oh)" ${L}/><circle cx="20" cy="50" r="8" fill="${CORAL}" ${L}/><rect x="18" y="18" width="4" height="30" rx="2" fill="${CORAL}"/>` + wave(36, 52) + wave(46, 54) + wave(56, 50)),
  out_room_hot: art('roomhot', lin('lf-rh', [[0, '#FFE2C2'], [1, '#FFB08A']]),
    shadow(32, 60, 26) + `<path d="M6 54 V24 L32 8 L58 24 V54z" fill="url(#lf-rh)" ${L}/><rect x="26" y="34" width="12" height="20" fill="#C98B4A" ${L1}/>` + sunB(32, 26, 6) + wave(14, 48, '#E8693E') + wave(48, 48, '#E8693E')),
}

const OTHER: Record<string, string> = { tavi: PD.tavi, mutseli: PD.mutseli, pekhi: PD.pekhi, tv: BS.tv, read: BS.read, cook: BS.cook, snow: BS.snow, rain: BS.rain }

export const ART: Record<string, string> = { ...FACES, ...YOU, ...ITEMS, ...OTHER }
