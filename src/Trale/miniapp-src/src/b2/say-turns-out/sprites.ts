// @ts-nocheck
// Куклы и вещи для холстов модуля «Оказывается…»: SVG один раз превращается в растр, дальше кадр рисует готовую картинку.
// Бомбора-сыщик (он) и кот (он) — те же куклы, что в мультиках; Нино (она) и бабушка — здесь. Кот умеет притворяться:
// статуя, ваза, торшер.
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { THINGS } from './art'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const box = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}">${inner}</svg>`
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')
const limb = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`

// ── Бомбора: шляпа сыщика, колпак, руки ──
const HAT = `<path d="M44 58Q50 6 100 6T156 58Q100 40 44 58z" fill="#A8692E" ${L}/><path d="M50 40Q100 24 150 40M66 18q34 12 68 0M100 7v36" stroke="#6B3D14" stroke-width="3" fill="none"/><path d="M44 58Q20 56 14 70 50 66 70 52zM156 58q24-2 30 12-36-4-56-18z" fill="#8A5424" ${L}/><circle cx="100" cy="7" r="7" fill="#E01A3C" ${L}/>`
const CAP = `<path d="M44 62Q60 14 112 10q52-2 72 44-30-24-44-18 14 12 16 26Q100 44 44 62z" fill="#5E9BE6" ${L}/><path d="M42 64q58-22 116-2l-2-14Q100 30 46 50z" fill="#fff" ${L}/><circle cx="184" cy="56" r="11" fill="#fff" ${L}/>`
const CONE = `<path d="M100-34L70 34q30-12 60 0z" fill="#1B5FB0" ${L}/><path d="M88-2l26 8M80 16l42 6" stroke="#F5B820" stroke-width="6"/><circle cx="100" cy="-34" r="9" fill="#E01A3C" ${L}/>`
const bomb = (mood, o = {}) => {
  let s = bomboraBody(mood)
  if (o.wear) s = s.replace('<g class="pb-headart">', '<g class="pb-headart">').replace('<g class="pb-scarf">', o.wear + '<g class="pb-scarf">')
  const turn = (side, deg) => { s = s.replace(new RegExp(`(class="pb-arm pb-arm${side}" style="transform-origin:([\\d.]+)px ([\\d.]+)px)"`), (_, a, x, y) => `class="pb-arm" transform="rotate(${deg} ${x} ${y})"`) }
  if (o.up) { turn('l', 130); turn('r', -130) } else if (o.point) turn('r', -88)
  return box(200, 340, `<g transform="translate(0 40)">${inner(s)}</g>`)
}
// ── Нино и бабушка ──
const girl = (o = {}) => {
  const hair = o.old ? '#D9D3C8' : '#3A2412', dress = o.old ? '#8E6BD8' : '#E01A3C', skin = '#F6CBA8', m = o.mood ?? 'happy'
  const eyes = m === 'sleep' || m === 'stone' ? `<path d="M46 50${m === 'stone' ? 'h9M66 50h9' : 'q5 4 9 0M66 50q5 4 9 0'}" ${L} fill="none"/>` : `<circle cx="51" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/><circle cx="70" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/>`
  const mouth = m === 'stone' ? `<path d="M54 65h13" fill="none" ${L}/>` : m === 'wow' ? `<ellipse cx="60" cy="65" rx="5" ry="6.500" fill="#A01530" ${L}/>` : m === 'cheer' ? `<path d="M50 59q10 14 21 0z" fill="#A01530" ${L}/>` : `<path d="M52 61q8 7 17 0" fill="none" ${L}/>`
  return box(120, 210, `<ellipse cx="60" cy="204" rx="30" ry="4" fill="${INK}" opacity=".12"/>${limb('M50 160V198', skin)}${limb('M71 160V198', skin)}
    ${o.old ? '' : `<path d="M26 54Q20 12 60 12Q101 12 95 54L99 104Q84 112 78 92H42Q36 112 21 104Z" fill="${hair}" ${L}/>`}
    ${o.up ? limb('M38 100Q20 84 14 58', skin) + limb('M82 100Q100 84 106 58', skin) : o.hush ? limb('M38 98Q22 120 24 142', skin) + limb('M82 100Q100 92 66 72', skin) : limb('M38 98Q22 120 24 142', skin) + limb('M82 98Q98 120 96 142', skin)}
    <path d="M36 90Q60 80 84 90L100 168Q60 182 20 168Z" fill="${dress}" ${L}/>${o.old ? `<path d="M44 118h32l6 52H38z" fill="#FFFDF6" ${L}/>` : `<path d="M34 100q26 10 52 0" stroke="#F5B820" stroke-width="5" fill="none"/>`}
    <circle cx="60" cy="52" r="30" fill="${skin}" ${L}/>${eyes}${o.old ? `<g fill="none" stroke="#5B3D9E" stroke-width="3"><circle cx="50" cy="49" r="9"/><circle cx="71" cy="49" r="9"/></g>` : ''}${mouth}<circle cx="42" cy="61" r="4.500" fill="#E01A3C" opacity=".25"/><circle cx="79" cy="61" r="4.500" fill="#E01A3C" opacity=".25"/>
    <path d="M29 50Q30 18 60 19Q92 18 92 50Q78 34 62 36Q44 36 29 50Z" fill="${hair}" ${L}/>${o.old ? `<circle cx="60" cy="14" r="13" fill="${hair}" ${L}/>` : `<path d="M60 20L40 6v24zM60 20L80 6v24z" fill="#FF6B81" ${L}/><circle cx="60" cy="19" r="6" fill="#FF6B81" ${L}/>`}
    ${o.hush ? limb('M82 100Q100 92 64 70', skin) : ''}`)
}
// ── Кот ──
const cat = (mood, extra = '', behind = '') => box(160, 240, `<g transform="translate(0 40)">${behind}${inner(catBody(mood))}${extra}</g>`)
const EYES = (px, py, r = 13) => `<circle cx="63" cy="77" r="${r}" fill="#fff" ${L}/><circle cx="97" cy="77" r="${r}" fill="#fff" ${L}/><circle cx="${63 + px}" cy="${77 + py}" r="4.600" fill="${INK}"/><circle cx="${97 + px}" cy="${77 + py}" r="4.600" fill="${INK}"/>`
const TOWEL = `<path d="M34 58Q34 8 80 6q50-2 46 50-46-22-92 2z" fill="#fff" ${L}/><path d="M40 44q36-26 78 0M52 24q28-12 56 4" stroke="#5E9BE6" stroke-width="5" fill="none"/><circle cx="98" cy="8" r="13" fill="#fff" ${L}/><path d="M48 116h64l-10 38H58z" fill="#fff" ${L}/><path d="M56 128h48M60 142h40" stroke="#E01A3C" stroke-width="4"/>`
const TOPHAT = `<path d="M50-14h60v52H50z" fill="#2E3A5C" ${L}/><path d="M34 40q46-12 92 0-46 10-92 0z" fill="#2E3A5C" ${L}/><path d="M50 26h60" stroke="#E01A3C" stroke-width="7"/><path d="M80 126L54 112v28zM80 126l26-14v28z" fill="#E01A3C" ${L}/><circle cx="80" cy="126" r="6" fill="#F5B820" ${L}/>`
const grey = (svg) => svg.replace(/#9AA0A6/g, '#DAD2C0').replace(/#6E747B/g, '#B0A58E').replace(/#1B5FB0/g, '#B0A58E').replace(/#F2A7B0/g, '#C9BFA8').replace(/#F5B820/g, '#DAD2C0').replace(/<circle[^>]*fill="#fff"\/>/g, '').replace(/(<ellipse cx="(?:64|96)" cy="78"[^>]*)fill="#2A1F18"/g, '$1fill="#F3EDDF" stroke="#2A1F18" stroke-width="2"')
const STATUE = box(160, 240, `<path d="M30 206h100v30H30z" fill="#CFC5AE" ${L}/><path d="M22 196h116v13H22z" fill="#E6DEC9" ${L}/><path d="M52 222h56" stroke="#8E8267" stroke-width="5" stroke-linecap="round"/><g transform="translate(0 8)">${grey(inner(catBody('happy')))}</g>`)
const VASE = box(160, 240, `<path d="M112 92q44-14 34-56-4-20-20-24" fill="none" ${L} stroke-width="19"/><path d="M112 92q44-14 34-56-4-20-20-24" fill="none" stroke="#9AA0A6" stroke-width="12" stroke-linecap="round"/><path d="M50 66L46 34l24 20zM108 66l6-32-26 20z" fill="#9AA0A6" ${L}/><path d="M42 92Q42 52 80 52t38 40z" fill="#9AA0A6" ${L}/><circle cx="66" cy="76" r="8" fill="#fff" ${L}/><circle cx="94" cy="76" r="8" fill="#fff" ${L}/><circle cx="67" cy="77" r="3" fill="${INK}"/><circle cx="93" cy="77" r="3" fill="${INK}"/>
  <path d="M34 88h92l-10 20q26 30 14 78-8 40-50 40t-50-40q-12-48 14-78z" fill="#1B5FB0" ${L}/><path d="M34 88h92l-5 10H39z" fill="#5E9BE6" ${L}/><path d="M30 156q50 22 100 0M32 176q48 20 96 0" stroke="#F5B820" stroke-width="6" fill="none"/><path d="M52 122q-10 20-6 44" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6" fill="none"/>`)
const LAMP = box(160, 240, `<g transform="translate(0 40)">${inner(catBody('happy'))}</g><path d="M46 34h68l28 96H18z" fill="#FFE48A" ${L}/><path d="M22 118l4-14h108l4 14z" fill="#E01A3C" ${L}/><path d="M40 60h80M34 82h92" stroke="#E0A04A" stroke-width="3"/><circle cx="80" cy="30" r="8" fill="#A8692E" ${L}/><path d="M118 130v34" stroke="${INK}" stroke-width="2.600"/><circle cx="118" cy="168" r="5" fill="#E01A3C" ${L}/>`)
const mouse = (extra = '') => box(80, 90, `<path d="M62 78q18 0 14-20" fill="none" ${L}/><path d="M18 86Q14 46 40 46Q66 46 62 86z" fill="#B7A79A" ${L}/><circle cx="20" cy="22" r="14" fill="#B7A79A" ${L}/><circle cx="60" cy="22" r="14" fill="#B7A79A" ${L}/><circle cx="20" cy="22" r="7" fill="#F2A7B0"/><circle cx="60" cy="22" r="7" fill="#F2A7B0"/><ellipse cx="40" cy="38" rx="22" ry="19" fill="#C9BBAF" ${L}/><circle cx="32" cy="35" r="3" fill="${INK}"/><circle cx="48" cy="35" r="3" fill="${INK}"/><circle cx="40" cy="45" r="3.500" fill="#E01A3C"/>${extra}`)
const POPCORN = `<g fill="#FFF3C4" ${L}><circle cx="30" cy="60" r="6"/><circle cx="41" cy="57" r="7"/><circle cx="51" cy="61" r="6"/></g><path d="M22 63h36l-6 25H28z" fill="#fff" ${L}/><path d="M32 64l2 23M48 64l-2 23" stroke="#E01A3C" stroke-width="5"/>`

const SRC = {
  b_happy: () => bomb('happy'), b_cheer: () => bomb('cheer', { up: true }), b_think: () => bomb('think'), b_sleep: () => bomb('sleep', { wear: CAP }), b_sad: () => bomb('hungry'),
  b_det: () => bomb('think', { wear: HAT, point: true }), b_detwow: () => bomb('cheer', { wear: HAT, up: true }), b_party: () => bomb('cheer', { wear: CONE, up: true }),
  c_happy: () => cat('happy'), c_cheer: () => cat('cheer'), c_sleep: () => cat('sleep'), c_wow: () => cat('happy', EYES(0, 0, 15)), c_look: () => cat('happy', EYES(4, -7)), c_side: () => cat('happy', EYES(-7, 1)),
  c_towel: () => cat('cheer', TOWEL), c_gent: () => cat('happy', TOPHAT), c_statue: () => STATUE, c_vase: () => VASE, c_lamp: () => LAMP,
  n_happy: () => girl(), n_stone: () => girl({ mood: 'stone' }), n_cheer: () => girl({ mood: 'cheer', up: true }), n_wow: () => girl({ mood: 'wow', up: true }), n_sleep: () => girl({ mood: 'sleep' }), n_hush: () => girl({ hush: true }),
  g_happy: () => girl({ old: true }), g_stone: () => girl({ old: true, mood: 'stone' }), g_cheer: () => girl({ old: true, mood: 'cheer', up: true }), g_wow: () => girl({ old: true, mood: 'wow', up: true }), g_sleep: () => girl({ old: true, mood: 'sleep' }), g_hush: () => girl({ old: true, hush: true }),
  mouse: () => mouse(), mousepop: () => mouse(POPCORN),
}
for (const k in THINGS) SRC['t_' + k] = () => THINGS[k]

const cache = {}
const wait = new Set()
const RH = 260
// картинка в <img> — строгий XML: разбираем как HTML (повторённые атрибуты он прощает) и пишем заново
function xml(src, w, h) {
  const t = document.createElement('div'); t.innerHTML = src
  const el = t.querySelector('svg'); el.setAttribute('width', w); el.setAttribute('height', h)
  return new XMLSerializer().serializeToString(el)
}
/** Растр куклы или вещи; пока картинка грузится — null, потом зовутся подписчики (onSprite). */
export function sprite(name) {
  const hit = cache[name]
  if (hit) return hit.c ? hit : null
  const src = SRC[name]?.()
  if (!src) return null
  const vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(src), w = +(vb?.[1] ?? 64), h = +(vb?.[2] ?? 64)
  const e = (cache[name] = { c: null, r: w / h })
  const rh = h <= 70 ? 160 : RH, rw = Math.round((rh * w) / h), im = new Image()
  im.onload = () => { const c = document.createElement('canvas'); c.width = rw; c.height = rh; c.getContext('2d')?.drawImage(im, 0, 0, rw, rh); e.c = c; wait.forEach((f) => f()) }
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml(src, rw, rh))
  return null
}
export function onSprite(f) { wait.add(f); return () => { wait.delete(f) } }
export function preload(names) { names.forEach(sprite) }
/** Чёрный силуэт куклы или вещи — тень, которую отбрасывает луч. */
function shadowOf(name) {
  const s = sprite(name); if (!s) return null
  if (!s.sh) { const c = document.createElement('canvas'); c.width = s.c.width >> 2; c.height = s.c.height >> 2; const g = c.getContext('2d'); if (g) { g.drawImage(s.c, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#160E08'; g.fillRect(0, 0, c.width, c.height) } s.sh = c }
  return s
}
/** Нарисовать ногами в (x, y), высотой h. o: rot, sx, sy (растянуть), flip, a (прозрачность), mid — якорь в центре, shadow. */
export function drawSprite(g, name, x, y, h, o = {}) {
  const s = o.shadow ? shadowOf(name) : sprite(name)
  if (!s) return
  const w = h * s.r
  g.save(); g.translate(x, y)
  if (o.rot) { g.translate(0, o.mid ? 0 : -h / 2); g.rotate(o.rot); g.translate(0, o.mid ? 0 : h / 2) }
  g.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1)
  if (o.a != null) g.globalAlpha *= Math.max(0, Math.min(1, o.a))
  g.drawImage(o.shadow ? s.sh : s.c, -w / 2, o.mid ? -h / 2 : -h, w, h)
  g.restore()
}
/** Та же кукла строкой SVG — для кадров историй (storyArt.ts). */
export const svgOf = (name) => SRC[name]()
