// @ts-nocheck
// Куклы и вещи для холстов модуля «Надо было…»: SVG один раз превращается в растр, дальше кадр рисует готовую картинку.
// Бомбора (он) и кот (он) — те же куклы, что в мультиках, Нино (она) и мама — здесь; пассажиры поезда и птицы — тоже.
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { THINGS } from './art'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const box = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}">${inner}</svg>`
const limb = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`

// Бомбора: настроение, руки вверх / рука вперёд, одежда поверх тела (под шарфом)
const COAT = `<path d="M44 158Q40 200 56 238Q100 252 144 238Q160 200 156 158Q100 196 44 158z" fill="#1B5FB0" ${L}/><path d="M100 186v58" stroke="#0F3C74" stroke-width="4"/><path d="M112 205v1M112 224v1" stroke="#F5B820" stroke-width="7" stroke-linecap="round"/><path d="M36 172q-10 22-8 40l20 3q2-24 8-40zM164 172q10 22 8 40l-20 3q-2-24-8-40z" fill="#1B5FB0" ${L}/>`
const PJ = `<path d="M46 158Q42 200 58 236L62 272h32l6-26 6 26h32l4-36Q158 200 154 158Q100 196 46 158z" fill="#F4F0FF" ${L}/><path d="M60 180v66M76 190v80M92 194v60M108 194v60M124 190v80M140 180v66" stroke="#8E6BD8" stroke-width="5"/>`
const CLOTH = `<path d="M34 160Q20 224 30 262l18-8 16 12 18-10 18 12 18-12 18 10 16-12 18 8Q180 224 166 160Q100 200 34 160z" fill="#fff" ${L}/><path d="M32 205q68 22 136 0M31 235q69 20 138 0M62 176l-6 82M100 186v78M138 176l6 82" stroke="#E01A3C" stroke-width="6" opacity=".75" fill="none"/>`
const bomb = (mood, o = {}) => {
  let s = bomboraBody(mood)
  if (o.wear) s = s.replace('<g class="pb-head">', o.wear + '<g class="pb-head">')
  const turn = (side, deg) => { s = s.replace(new RegExp(`(class="pb-arm pb-arm${side}" style="transform-origin:([\\d.]+)px ([\\d.]+)px)"`), (_, a, x, y) => `class="pb-arm" transform="rotate(${deg} ${x} ${y})"`) }
  if (o.up) { turn('l', 130); turn('r', -130) } else if (o.point) turn('r', -88)
  if (o.wear) s = s.replace(/<circle cx="(56|144)" cy="166" r="13"[^>]*>/g, '')
  return s
}
// Нино и мама: стоят лицом, ступни внизу; mood: happy | sad | wow; up — руки вверх
const girl = (o = {}) => {
  const hair = o.hair ?? '#3A2412', dress = o.dress ?? '#E01A3C', skin = '#F6CBA8', m = o.mood ?? 'happy'
  const eyes = m === 'sleep' ? `<path d="M46 50q5 4 9 0M66 50q5 4 9 0" ${L} fill="none"/>` : `<circle cx="51" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/><circle cx="70" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/>${m === 'sad' ? `<path d="M45 42l9-3M76 42l-9-3" ${L}/>` : ''}`
  const mouth = m === 'sad' ? `<path d="M53 66q7-7 14 0" fill="none" ${L}/>` : m === 'wow' ? `<ellipse cx="60" cy="65" rx="5" ry="6.500" fill="#A01530" ${L}/>` : m === 'cheer' ? `<path d="M50 59q10 14 21 0z" fill="#A01530" ${L}/>` : `<path d="M52 61q8 7 17 0" fill="none" ${L}/>`
  return box(120, 210, `<ellipse cx="60" cy="204" rx="30" ry="4" fill="${INK}" opacity=".12"/>${limb('M50 160V198', skin)}${limb('M71 160V198', skin)}
    ${o.old ? '' : `<path d="M26 54Q20 12 60 12Q101 12 95 54L99 104Q84 112 78 92H42Q36 112 21 104Z" fill="${hair}" ${L}/>`}
    ${o.up ? limb('M38 100Q20 84 14 58', skin) + limb('M82 100Q100 84 106 58', skin) : limb('M38 98Q22 120 24 142', skin) + limb('M82 98Q98 120 96 142', skin)}
    <path d="M36 90Q60 80 84 90L100 168Q60 182 20 168Z" fill="${dress}" ${L}/>${o.old ? `<path d="M44 118h32l6 52H38z" fill="#FFFDF6" ${L}/>` : `<path d="M34 100q26 10 52 0" stroke="#F5B820" stroke-width="5" fill="none"/>`}
    <circle cx="60" cy="52" r="30" fill="${skin}" ${L}/>${eyes}${mouth}<circle cx="42" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/><circle cx="79" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/>
    <path d="M29 50Q30 18 60 19Q92 18 92 50Q78 34 62 36Q44 36 29 50Z" fill="${hair}" ${L}/>${o.old ? `<circle cx="60" cy="14" r="13" fill="${hair}" ${L}/>` : ''}`)
}
const catUp = (mood, extra = '') => catBody(mood).replace('</svg>', extra + '</svg>')
const DROPS = `<g fill="#5E9BE6" stroke="#1B5FB0" stroke-width="2"><path d="M30 40q-7 12 0 15 7-3 0-15zM132 48q-7 12 0 15 7-3 0-15zM52 130q-7 12 0 15 7-3 0-15zM116 140q-7 12 0 15 7-3 0-15z"/></g>`
const sheep = (w = '') => box(120, 110, `<g fill="#FFFDF6" ${L}><circle cx="34" cy="78" r="20"/><circle cx="86" cy="78" r="20"/><circle cx="60" cy="86" r="24"/><circle cx="38" cy="34" r="17"/><circle cx="82" cy="34" r="17"/><circle cx="60" cy="24" r="19"/></g><path d="M36 44L16 50Q24 62 38 56zM84 44l20 6Q96 62 82 56z" fill="#5E5148" ${L}/><path d="M38 40Q60 28 82 40Q82 82 60 84Q38 82 38 40z" fill="#6E5F54" ${L}/><circle cx="51" cy="52" r="6" fill="#fff"/><circle cx="69" cy="52" r="6" fill="#fff"/><circle cx="52" cy="53" r="2.800" fill="${INK}"/><circle cx="68" cy="53" r="2.800" fill="${INK}"/><path d="M53 71q7 6 14 0" ${L} fill="none"/>${w}`)
const SHEEP_COAT = `<path d="M14 110Q12 76 34 74Q60 96 86 74Q108 76 106 110z" fill="#1B5FB0" ${L}/><path d="M60 88v22" stroke="#0F3C74" stroke-width="4"/><circle cx="67" cy="98" r="3" fill="#F5B820"/>`
const conductor = (face = '') => box(120, 210, `<ellipse cx="60" cy="204" rx="30" ry="4" fill="${INK}" opacity=".12"/>${limb('M48 160V198', '#0F3C74', 12)}${limb('M73 160V198', '#0F3C74', 12)}${limb('M34 100Q18 122 24 146', '#1B5FB0', 11)}${limb('M86 100Q104 104 92 126', '#1B5FB0', 11)}
  <path d="M32 90Q60 80 88 90L92 168H28z" fill="#1B5FB0" ${L}/><path d="M60 92v74" stroke="#F5B820" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><circle cx="60" cy="54" r="28" fill="#F6CBA8" ${L}/><circle cx="51" cy="51" r="3.200" fill="${INK}"/><circle cx="70" cy="51" r="3.200" fill="${INK}"/><path d="M42 64q9-8 18 0 9-8 19 0-9 8-19 3-9 5-18-3z" fill="#5A3212" ${L}/><path d="M28 34Q60 4 92 34z" fill="#E01A3C" ${L}/><path d="M26 34h70l-6 8H32z" fill="#7E0C20" ${L}/><circle cx="60" cy="24" r="4.500" fill="#F5B820"/>${face}`)
const CREAM = `<path d="M36 44Q30 74 60 78Q90 74 84 44Q72 36 60 42Q46 36 36 44z" fill="#FFF3F5" ${L}/><circle cx="60" cy="58" r="6" fill="#E01A3C" ${L}/><circle cx="48" cy="50" r="2.600" fill="${INK}"/><circle cx="72" cy="50" r="2.600" fill="${INK}"/>`
const parrot = (open) => box(100, 100, `<path d="M42 66L22 98 50 84z" fill="#1B5FB0" ${L}/><path d="M32 48Q30 14 58 14Q84 16 80 48Q78 82 54 84Q32 80 32 48z" fill="#3E8E41" ${L}/>${open ? `<path d="M40 48Q4 30 4 4Q34 8 52 34z" fill="#7CCB7F" ${L}/><path d="M72 48Q98 30 98 6Q74 8 62 34z" fill="#7CCB7F" ${L}/>` : `<path d="M38 46Q52 52 48 76Q32 68 38 46z" fill="#22602A" ${L}/>`}<path d="M76 30Q96 32 86 48Q82 42 74 42z" fill="#F5B820" ${L}/><circle cx="68" cy="30" r="6" fill="#fff"/><circle cx="69" cy="30" r="3" fill="${INK}"/><path d="M50 15q2-13 10-12-3 6 2 11" fill="#E01A3C" ${L}/>`)
const pigeon = (open) => box(110, 100, `<path d="M20 56L2 42 6 66z" fill="#6E747B" ${L}/><path d="M12 58Q30 92 66 82Q90 74 86 42Q88 18 70 18Q54 20 56 40Q40 54 12 58z" fill="#9AA0A6" ${L}/><path d="M57 40q14 9 29 0" stroke="#3E8E41" stroke-width="6"/>${open ? `<path d="M50 60Q20 40 24 6Q54 18 66 56z" fill="#C9D0D8" ${L}/>` : `<path d="M30 58q20-10 34 4-14 16-34-4z" fill="#C9D0D8" ${L}/>`}<path d="M85 28l14 6-14 5z" fill="#F5B820" ${L}/><circle cx="74" cy="29" r="4" fill="${INK}"/><path d="M48 84v10M60 83v11" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/>`)
const mouse = box(80, 90, `<path d="M62 78q18 0 14-20" fill="none" ${L}/><path d="M18 86Q14 46 40 46Q66 46 62 86z" fill="#B7A79A" ${L}/><circle cx="20" cy="22" r="14" fill="#B7A79A" ${L}/><circle cx="60" cy="22" r="14" fill="#B7A79A" ${L}/><circle cx="20" cy="22" r="7" fill="#F2A7B0"/><circle cx="60" cy="22" r="7" fill="#F2A7B0"/><ellipse cx="40" cy="38" rx="22" ry="19" fill="#C9BBAF" ${L}/><circle cx="32" cy="35" r="3" fill="${INK}"/><circle cx="48" cy="35" r="3" fill="${INK}"/><circle cx="40" cy="45" r="3.500" fill="#E01A3C"/>`)
const snowman = box(100, 150, `<circle cx="50" cy="112" r="34" fill="#fff" ${L}/><circle cx="50" cy="62" r="24" fill="#fff" ${L}/><path d="M32 40h36M38 40V18h24v22z" fill="#1B5FB0" ${L}/><path d="M50 62l20 5-20 3z" fill="#F28A1E" ${L}/><circle cx="42" cy="56" r="3" fill="${INK}"/><circle cx="58" cy="56" r="3" fill="${INK}"/><path d="M50 100v1M50 114v1M50 128v1" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M18 104L2 88M82 104l16-16" ${L}/>`)

const SRC: Record<string, () => string> = {
  b_happy: () => bomb('happy'), b_sad: () => bomb('hungry'), b_cheer: () => bomb('cheer', { up: true }), b_think: () => bomb('think'), b_sleep: () => bomb('sleep'), b_point: () => bomb('happy', { point: true }),
  b_coat: () => bomb('cheer', { up: true, wear: COAT }), b_pj: () => bomb('hungry', { wear: PJ }), b_cloth: () => bomb('hungry', { wear: CLOTH }),
  c_happy: () => catBody('happy'), c_cheer: () => catBody('cheer'), c_sleep: () => catBody('sleep'), c_sad: () => catUp('happy', DROPS), c_think: () => catBody('happy'), c_wet: () => catUp('sleep', DROPS), c_bib: () => catUp('cheer', `<path d="M56 116h48l-8 34H64z" fill="#fff" ${L}/>`),
  n_happy: () => girl(), n_sad: () => girl({ mood: 'sad' }), n_cheer: () => girl({ mood: 'cheer', up: true }), n_wow: () => girl({ mood: 'wow', up: true }), n_think: () => girl({ mood: 'sad' }), n_sleep: () => girl({ mood: 'sleep' }),
  m_happy: () => girl({ old: true, hair: '#8E9AA8', dress: '#7A4FB5', mood: 'cheer', up: true }), m_sad: () => girl({ old: true, hair: '#8E9AA8', dress: '#7A4FB5', mood: 'sad' }), m_wait: () => girl({ old: true, hair: '#8E9AA8', dress: '#7A4FB5' }),
  sheep: () => sheep(), sheep_coat: () => sheep(SHEEP_COAT), cond: () => conductor(), cond_cake: () => conductor(CREAM),
  parrot: () => parrot(false), parrot_fly: () => parrot(true), pigeon: () => pigeon(false), pigeon_fly: () => pigeon(true), mouse: () => mouse, snowman: () => snowman,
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
