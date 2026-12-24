// @ts-nocheck
// Куклы и вещи для холстов модуля «Ни разу не был»: SVG один раз превращается в растр, дальше кадр рисует готовую картинку
// (приём — из b2/mind-should/sprites.ts). Бомбора и кот (он) — те же куклы, что в мультиках; Нино (она), бабушка и дедушка — здесь.
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { THINGS } from './art'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const box = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}">${inner}</svg>`
const limb = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`

// Бомбора: настроение, руки вверх / рука вперёд
const bomb = (mood, o = {}) => {
  let s = bomboraBody(mood)
  const turn = (side, deg) => { s = s.replace(new RegExp(`(class="pb-arm pb-arm${side}" style="transform-origin:([\\d.]+)px ([\\d.]+)px)"`), (_, a, x, y) => `class="pb-arm" transform="rotate(${deg} ${x} ${y})"`) }
  if (o.up) { turn('l', 130); turn('r', -130) } else if (o.point) turn('r', -88)
  return s
}
// Нино, бабушка (old) и дедушка (ded): стоят лицом, ступни внизу; mood: happy | sad | wow | cheer | sleep | shy; up — руки вверх
const girl = (o = {}) => {
  const hair = o.hair ?? '#3A2412', dress = o.dress ?? '#E01A3C', skin = '#F6CBA8', m = o.mood ?? 'happy'
  const eyes = m === 'sleep' || m === 'shut' ? `<path d="M46 50q5 4 9 0M66 50q5 4 9 0" ${L} fill="none"/>` : `<circle cx="51" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/><circle cx="70" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/>${m === 'sad' ? `<path d="M45 42l9-3M76 42l-9-3" ${L}/>` : ''}`
  const mouth = m === 'sad' ? `<path d="M53 66q7-7 14 0" fill="none" ${L}/>` : m === 'wow' ? `<ellipse cx="60" cy="65" rx="5" ry="6.500" fill="#A01530" ${L}/>` : m === 'cheer' ? `<path d="M50 59q10 14 21 0z" fill="#A01530" ${L}/>` : `<path d="M52 61q8 7 17 0" fill="none" ${L}/>`
  return box(120, 210, `<ellipse cx="60" cy="204" rx="30" ry="4" fill="${INK}" opacity=".12"/>${limb('M50 160V198', skin)}${limb('M71 160V198', skin)}
    ${o.old || o.ded ? '' : `<path d="M26 54Q20 12 60 12Q101 12 95 54L99 104Q84 112 78 92H42Q36 112 21 104Z" fill="${hair}" ${L}/>`}
    ${o.up ? limb('M38 100Q20 84 14 58', skin) + limb('M82 100Q100 84 106 58', skin) : limb('M38 98Q22 120 24 142', skin) + limb('M82 98Q98 120 96 142', skin)}
    <path d="M36 90Q60 80 84 90L100 168Q60 182 20 168Z" fill="${dress}" ${L}/>${o.old ? `<path d="M44 118h32l6 52H38z" fill="#FFFDF6" ${L}/>` : `<path d="M34 100q26 10 52 0" stroke="#F5B820" stroke-width="5" fill="none"/>`}
    <circle cx="60" cy="52" r="30" fill="${skin}" ${L}/>${eyes}${mouth}<circle cx="42" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/><circle cx="79" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/>
    ${o.ded ? `<path d="M30 50q-6 6 0 16M90 50q6 6 0 16" stroke="${hair}" stroke-width="8" stroke-linecap="round"/><path d="M40 60q10-9 20-1 10-8 21 1-9 9-21 4-12 5-20-4z" fill="${hair}" ${L}/><path d="M26 34Q60 0 94 34z" fill="#8A5424" ${L}/><path d="M20 35h80" ${L} stroke-width="7"/>` : `<path d="M29 50Q30 18 60 19Q92 18 92 50Q78 34 62 36Q44 36 29 50Z" fill="${hair}" ${L}/>`}${o.old ? `<circle cx="60" cy="14" r="13" fill="${hair}" ${L}/>` : ''}`)
}
// кот с рулоном фольги: вылезает из-под стёртого места
const ROLL = `<g transform="translate(96 96) rotate(-20)"><rect x="-10" y="-14" width="58" height="30" rx="6" fill="#C9D3DD" ${L}/><path d="M0-14v30M14-14v30" stroke="#8E9AA8" stroke-width="3"/><circle cx="48" cy="1" r="15" fill="#E9EEF2" ${L}/><circle cx="48" cy="1" r="6" fill="#A8692E" ${L}/></g>`
const catUp = (mood, extra = '') => catBody(mood).replace('</svg>', extra + '</svg>')
const MILK = `<path d="M66 82q14 12 28 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`
const PAW = box(60, 120, `<path d="M16 120V34Q14 8 32 8T48 34v86z" fill="#9AA0A6" ${L}/><path d="M18 62h28M18 82h28" stroke="#6E747B" stroke-width="7"/><ellipse cx="32" cy="34" rx="8" ry="7" fill="#F2A7B0"/><circle cx="21" cy="20" r="4" fill="#F2A7B0"/><circle cx="32" cy="16" r="4" fill="#F2A7B0"/><circle cx="43" cy="20" r="4" fill="#F2A7B0"/>`)
const GR = { old: true, hair: '#8E9AA8', dress: '#7A4FB5' }, DD = { ded: true, hair: '#E8E3DA', dress: '#3E8E41' }

const SRC: Record<string, () => string> = {
  b_happy: () => bomb('happy'), b_sad: () => bomb('hungry'), b_cheer: () => bomb('cheer', { up: true }), b_think: () => bomb('think'), b_sleep: () => bomb('sleep'), b_point: () => bomb('happy', { point: true }),
  c_happy: () => catBody('happy'), c_sad: () => catBody('happy'), c_cheer: () => catBody('cheer'), c_sleep: () => catBody('sleep'), c_think: () => catBody('happy'), c_roll: () => catUp('sleep', ROLL), c_milk: () => catUp('cheer', MILK),
  n_happy: () => girl(), n_sad: () => girl({ mood: 'sad' }), n_cheer: () => girl({ mood: 'cheer', up: true }), n_wow: () => girl({ mood: 'wow', up: true }), n_think: () => girl({ mood: 'sad' }), n_shut: () => girl({ mood: 'shut' }),
  g_happy: () => girl(GR), g_sad: () => girl({ ...GR, mood: 'sad' }), g_cheer: () => girl({ ...GR, mood: 'cheer', up: true }), g_think: () => girl({ ...GR, mood: 'wow' }),
  d_happy: () => girl(DD), d_sad: () => girl({ ...DD, mood: 'sad' }), d_cheer: () => girl({ ...DD, mood: 'cheer', up: true }), d_think: () => girl({ ...DD, mood: 'wow' }),
  paw: () => PAW,
}
for (const k in THINGS) SRC['t_' + k] = () => THINGS[k]

const cache: Record<string, { c: HTMLCanvasElement | null; r: number }> = {}
const wait = new Set<() => void>()
const RH = 240
// картинка в <img> — строгий XML: разбираем как HTML (повторённые атрибуты он прощает) и пишем заново
function xml(src: string, w: number, h: number) {
  const t = document.createElement('div'); t.innerHTML = src
  const el = t.querySelector('svg'); el.setAttribute('width', w); el.setAttribute('height', h)
  return new XMLSerializer().serializeToString(el)
}
/** Растр куклы или вещи; пока картинка грузится — null, потом зовутся подписчики (onSprite). */
export function sprite(name: string) {
  const hit = cache[name]
  if (hit) return hit.c ? hit : null
  const src = SRC[name]?.()
  if (!src) return null
  const box = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(src), w = +(box?.[1] ?? 64), h = +(box?.[2] ?? 64)
  const e = (cache[name] = { c: null, r: w / h })
  const rh = h <= 70 ? 170 : RH, rw = Math.round((rh * w) / h), im = new Image()
  im.onload = () => { const c = document.createElement('canvas'); c.width = rw; c.height = rh; c.getContext('2d')?.drawImage(im, 0, 0, rw, rh); e.c = c; wait.forEach((f) => f()) }
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml(src, rw, rh))
  return null
}
export function onSprite(f: () => void) { wait.add(f); return () => { wait.delete(f) } }
export function preload(names: string[]) { names.forEach(sprite) }
/** Нарисовать ногами в (x, y), высотой h. o: rot, sx, sy (растянуть), flip, a (прозрачность), mid — якорь в центре. */
export function drawSprite(g, name: string, x: number, y: number, h: number, o: any = {}) {
  const s = sprite(name)
  if (!s) return
  const w = h * s.r
  g.save(); g.translate(x, y)
  if (o.rot) { g.translate(0, o.mid ? 0 : -h / 2); g.rotate(o.rot); g.translate(0, o.mid ? 0 : h / 2) }
  g.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1)
  if (o.a != null) g.globalAlpha *= Math.max(0, Math.min(1, o.a))
  g.drawImage(s.c, -w / 2, o.mid ? -h / 2 : -h, w, h)
  g.restore()
}
/** Та же кукла строкой SVG — для кадров историй (storyArt.ts). */
export const svgOf = (name: string): string => SRC[name]()
