// @ts-nocheck — SVG-строки кадров, как в образце a2/city-compare/storyArt.ts.
// Кадры «Историй на слух» модуля «Наш двор»: старый двор с балконами 320×220, соседи — из people.ts, Бомбора — кукла
// поверх (pup), кот и Нино нарисованы в кадре. Без надписей и букв. Классы — с префиксом yds-.
import type { StoryFrame } from '../../lessonkit/data'
import { catBody } from '../../lessonkit/puppets'
import { BASE_ICONS } from '../../lessonkit/icons'
import { ART, THINGS } from './art'
import { bustInner, PROPS } from './people'

const wrap = (b) => `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${b}</svg>`
/** Картинки вопросов: ключ → SVG (картинки модуля поверх общих). */
export const QPICS: Record<string, string> = { ...BASE_ICONS, ...ART, key_y: wrap(THINGS.key), khach_y: wrap(THINGS.khach) }

const INK = '#2A1F18'
const LW = (w: number) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const put = (svg, x, y, w, h = w, cls = '') => `<g class="${cls}">${svg.replace(/^\s*<svg\b/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`)}</g>`
const cat = (x, y, h = 64, mood = 'happy', cls = 'yds-breath') => put(catBody(mood), x - h * 0.42, y - h, h * 0.84, h, cls)
// Нино анфас: x,y — точка между ступнями, s — масштаб. arms: down | hold | up | point | phone
function nino(x, y, s = 1, { arms = 'down', extra = '', cls = '' } = {}) {
  const A = {
    down: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q20 -46 19 -34'],
    hold: ['M-12 -60 Q-20 -46 -6 -42', 'M12 -60 Q20 -46 6 -42'],
    up: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -76 22 -94'],
    point: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q26 -56 36 -64'],
    phone: ['M-12 -60 Q-20 -46 -19 -34', 'M12 -60 Q22 -70 8 -78'],
  }[arms]
  return `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">
    ${limb('M-7 -28 V-3', '#F6CBA8', 5.5)}${limb('M7 -28 V-3', '#F6CBA8', 5.5)}
    <ellipse cx="-8" cy="-2" rx="6" ry="3.4" fill="${INK}"/><ellipse cx="8" cy="-2" rx="6" ry="3.4" fill="${INK}"/>
    <path d="M-17 -80 Q-18 -100 0 -100 Q18 -100 17 -80 L19 -54 Q12 -50 9 -58 L-9 -58 Q-12 -50 -19 -54 Z" fill="#3A2412" ${L2}/>
    ${limb(A[0], '#F6CBA8', 5)}${limb(A[1], '#F6CBA8', 5)}
    <path d="M-13 -64 Q0 -69 13 -64 L22 -26 Q0 -21 -22 -26 Z" fill="#E01A3C" ${L}/>
    <rect x="-4" y="-70" width="8" height="8" fill="#F6CBA8"/>
    <circle cx="0" cy="-81" r="14" fill="#F6CBA8" ${LW(2.5)}/>
    <g class="yds-blink" style="transform-origin:0 -81px"><circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/></g>
    <path d="M-4 -74 q4 3.5 8 0" fill="none" ${LW(1.6)}/><circle cx="-10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/><circle cx="10" cy="-76" r="2.6" fill="#F2A7B0" opacity=".7"/>
    <path d="M-14 -83 Q-13 -97 0 -96 Q13 -97 14 -83 Q7 -91 -1 -89 Q-8 -89 -14 -83 Z" fill="#3A2412"/>${extra}</g>`
}

const who = (w, x, y, k = 0.6, mood = 'calm', cls = '') => `<g class="${cls}"><g transform="translate(${x - 50 * k} ${y - 120 * k}) scale(${k})">${bustInner(w, mood)}</g></g>`
const thing = (body, x, y, k = 0.5, cls = '') => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k})">${body}</g></g>`

// двор: стена с двумя балконами, верёвка с бельём, булыжник. who1/who2 — кто на балконах; night — вечер
function yard(id, { a = '', b = '', night = false, broken = false } = {}) {
  const win = (x, lit, inner, crack) => `<g><path d="M${x} 74V40Q${x} 22 ${x + 30} 22Q${x + 60} 22 ${x + 60} 40V74Z" fill="${lit ? '#FFE08A' : '#7FA9C4'}" ${L}/>${crack ? `<path d="M${x + 30} 48l-18-14M${x + 30} 48l20-16M${x + 30} 48l-22 10M${x + 30} 48l14 20M${x + 30} 48l22 6" stroke="#fff" stroke-width="2.5"/><path d="M${x + 22} 42l10-6 8 8-4 12-14 0z" fill="#22384E" ${L2}/>` : ''}
    <svg x="${x - 2}" y="6" width="64" height="70" viewBox="0 -4 100 110">${inner}</svg>
    <path d="M${x - 14} 74H${x + 74}V104H${x - 14}Z" fill="#8C5A31" fill-opacity=".25"/><path d="M${x - 16} 74H${x + 76}M${x - 16} 105H${x + 76}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${x - 15} 74H${x + 75}M${x - 15} 105H${x + 75}" stroke="#B9793F" stroke-width="2.5" stroke-linecap="round"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${x - 12 + i * 10.5} 77V102" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`
  return `<defs>${lg(id + 'w', night ? '#A9743F' : '#F4D39C', night ? '#7A4C2A' : '#DDA866')}</defs><rect width="320" height="220" fill="url(#${id}w)"/>
    <g stroke="${night ? '#5E3A1E' : '#C68F4E'}" stroke-width="2" opacity=".55"><path d="M8 124h20M34 134h18M270 128h22M296 138h18M140 30h22M150 40h18"/></g>
    ${win(50, night || !!a, a, false)}${win(210, night || !!b, b, broken)}
    <path d="M0 122Q160 144 320 118" fill="none" ${L2}/><g class="yds-swing" style="transform-origin:160px 130px"><path d="M126 131l22 3-3 24-20-3z" fill="#58A6D0" ${L2}/><path d="M156 134h26l4 9-7 2v16h-20v-16l-7-2z" fill="#E8792B" ${L2}/><path d="M196 132l18-2 2 26-10 1-2-14-2 14-8 0z" fill="#fff" ${L2}/></g>
    <rect y="172" width="320" height="48" fill="${night ? '#6E6A72' : '#C9C2B4'}"/><path d="M0 172h320" ${L}/><g stroke="${night ? '#55515A' : '#A9A194'}" stroke-width="2.5">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 40} 190h26M${i * 40 + 18} 207h26"/>`).join('')}</g>`
}
const car = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M4 46V34Q4 30 10 29L18 14Q20 10 25 10H64Q69 10 72 14L82 29Q92 30 92 36V46Z" fill="#2E7F8C" ${L}/><path d="M20 29L27 16H43V29ZM48 16H63L71 29H48Z" fill="#CFEAF5" ${L2}/><circle cx="24" cy="48" r="10" fill="#33291F" ${L2}/><circle cx="72" cy="48" r="10" fill="#33291F" ${L2}/><circle cx="24" cy="48" r="3.5" fill="#D9D4C8"/><circle cx="72" cy="48" r="3.5" fill="#D9D4C8"/></g>`
const table = (x, y, things = '') => `<g transform="translate(${x} ${y})"><path d="M10 0V44M100 0V44" ${LW(8)}/><path d="M-6-8H116V4H-6Z" fill="#fff" ${L}/><path d="M-6 0l10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 12-8" fill="none" stroke="#1B5FB0" stroke-width="2"/>${things}</g>`
const chair = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0V-76M20 0V-38" ${LW(8)}/><path d="M-20 0V-76M20 0V-38" stroke="#C98B4A" stroke-width="4"/><path d="M-25-42H25V-34H-25Z" fill="#E0A45C" ${L}/><path d="M-20-72H-12V-46H-20" fill="#E0A45C" ${L2}/></g>`
const cup = (x, y, k = 0.42) => thing(THINGS.cup, x, y, k, 'yds-bob')
const pup = (mood, pose, left = 15, h = 60) => ({ mood, pose, left, bottom: 4, h })

const MEET: StoryFrame[] = [
  { scene: 'Двор: Бомбора с чемоданом, дедушка Гиорги в шляпе смотрит с балкона', pup: pup('happy', 'wave'),
    art: S(yard('yds-a1', { b: bustInner('giorgi') }) + `<g transform="translate(92 172)"><path d="M0 0h42v32H0z" fill="#B4632E" ${L}/><path d="M13 0v-8h16v8M10 0v32M32 0v32" fill="none" ${L2}/></g>`) },
  { scene: 'Мальчик в кепке выбежал с мячом и спрашивает Бомбору', pup: pup('happy', 'point'),
    art: S(yard('yds-a2', { b: bustInner('giorgi', 'happy') }) + who('boy', 226, 214, 0.8, 'happy') + thing(PROPS.ball, 140, 178, 0.55, 'yds-bob')) },
  { scene: 'Нино машет, бабушка подвигает стул', pup: pup('cheer', 'rest'),
    art: S(yard('yds-a3', { a: bustInner('man', 'happy'), b: bustInner('giorgi', 'happy') }) + nino(136, 210, 0.86, { arms: 'up' }) + chair(196, 210, 0.95) + who('grandma', 264, 214, 0.8, 'happy')) },
  { scene: 'Бомбора за столом, вокруг дети и чай, учительница машет с балкона', pup: pup('cheer', 'jump', 14),
    art: S(yard('yds-a4', { a: bustInner('teacher', 'happy'), b: bustInner('giorgi', 'happy') }) + who('kids', 176, 184, 0.8, 'happy') + nino(280, 210, 0.86, { arms: 'up' }) + table(118, 178, `${cup(12, -34)}${cup(56, -34)}`)) },
]
const CAT: StoryFrame[] = [
  { scene: 'Нино ищет кота, малыш показывает под машину: торчит серый хвост', art: S(yard('yds-b1', { a: bustInner('grandma') }) + nino(54, 210, 0.86, { arms: 'point' }) + car(160, 148, 1.3) + `<path class="yds-tail" style="transform-origin:200px 208px" d="M200 208q-26 4-30-16" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path class="yds-tail" style="transform-origin:200px 208px" d="M200 208q-26 4-30-16" fill="none" stroke="#9AA0A6" stroke-width="5.5" stroke-linecap="round"/>` + who('boy', 116, 214, 0.62, 'happy')) },
  { scene: 'Из-под машины вылезла серая меховая шапка, дедушка показывает на дверь', pup: pup('think', 'rest'),
    art: S(yard('yds-b2', { b: bustInner('giorgi') }) + car(120, 150, 1.1) + `<g transform="translate(112 190)"><path d="M0 18Q-2-6 20-6Q42-6 40 18Q20 26 0 18Z" fill="#9AA0A6" ${L}/><path d="M8 4l4 4M20-1v6M32 4l-4 4M14 14l4 3M27 14l-4 3" ${L2}/></g>` + `<path d="M268 214V134H308V214Z" fill="#2E7F8C" ${L}/><path d="M275 142h11v24h-11zM291 142h11v24h-11zM275 174h11v28h-11zM291 174h11v28h-11z" fill="#4FA6B3" ${L2}/><g fill="#5A4636"><circle cx="232" cy="208" r="3.5"/><circle cx="244" cy="200" r="3.5"/><circle cx="256" cy="208" r="3.5"/></g>`) },
  { scene: 'Нино зовёт кота, бабушка на балконе видит его первой', art: S(yard('yds-b3', { a: bustInner('grandma', 'happy'), b: bustInner('giorgi', 'happy') }) + nino(76, 210, 0.9, { arms: 'point' })), fg: S(cat(236, 214, 74, 'happy', 'yds-walk')) },
  { scene: 'Кот сидит на стуле, Бомбора радуется', pup: pup('cheer', 'jump'),
    art: S(yard('yds-b4', { a: bustInner('grandma', 'happy'), b: bustInner('girl', 'happy') }) + chair(200, 214, 1.25) + cat(202, 164, 70, 'cheer') + who('boy', 276, 214, 0.75, 'happy')) },
]
const GLASS: StoryFrame[] = [
  { scene: 'Бабушка держит пустую чашку, малыш показывает на кого-то вдали', art: S(yard('yds-c1', { b: bustInner('man', 'happy') }) + cup(262, 52, 0.4) + who('grandma', 76, 216, 0.95, 'grump') + table(120, 180, cup(30, -36, 0.5)) + who('boy', 266, 216, 0.8, 'happy')) },
  { scene: 'Окно на балконе разбито, дедушка сердится, Нино показывает на Бомбору', pup: pup('think', 'rest', 14),
    art: S(yard('yds-c2', { broken: true }) + `<g transform="translate(276 0) scale(-1 1)">${nino(138, 210, 0.9, { arms: 'point' })}</g>` + who('giorgi', 256, 216, 0.95, 'grump')) },
  { scene: 'Бомбора извиняется с мячом в лапах', pup: pup('think', 'wave'),
    art: S(yard('yds-c3', { a: bustInner('girl', 'shock'), broken: true }) + thing(PROPS.ball, 104, 172, 0.62, 'yds-bob') + nino(190, 210, 0.86, { arms: 'hold' }) + who('giorgi', 268, 216, 0.9, 'calm')) },
  { scene: 'Вечер: все помирились за столом', pup: pup('cheer', 'rest', 14),
    art: S(yard('yds-c4', { night: true, a: bustInner('girl', 'happy'), b: bustInner('boy', 'happy') }) + who('grandma', 168, 186, 0.75, 'happy') + who('giorgi', 236, 186, 0.75, 'happy') + table(130, 180, `${cup(20, -34)}${cup(66, -34)}`)) },
]
export const FRAMES = { meet: MEET, cat: CAT, glass: GLASS }

export const STORY_CSS = `
.ss.on .yds-blink { animation: yds-blink 3.4s steps(1) infinite; }
@keyframes yds-blink { 92% { transform: scaleY(.1) } 0%, 90%, 100% { transform: none } }
.ss.on .yds-bob { animation: yds-bob 1.4s ease-in-out infinite alternate; }
@keyframes yds-bob { to { transform: translateY(-6px) } }
.ss.on .yds-swing { animation: yds-swing 3s ease-in-out infinite alternate; }
@keyframes yds-swing { from { transform: skewX(-3deg) } to { transform: skewX(4deg) } }
.ss.on .yds-tail { animation: yds-tail 1s ease-in-out infinite alternate; }
@keyframes yds-tail { to { transform: rotate(16deg) } }
.ss.on .yds-walk { animation: yds-walk 2.4s ease-in-out infinite alternate; }
@keyframes yds-walk { from { transform: translateX(30px) } to { transform: translateX(-26px) } }
.ss.on .yds-breath { animation: yds-breath 1.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: bottom; }
@keyframes yds-breath { to { transform: scale(1.03, .97) } }
`
