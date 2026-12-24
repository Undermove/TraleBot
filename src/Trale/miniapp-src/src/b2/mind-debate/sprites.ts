// @ts-nocheck
// Куклы и вещи для холстов модуля «Спор до конца»: SVG один раз превращается в растр, дальше кадр рисует готовую картинку.
// Бомбора и кот — те же, что в мультиках; судья с половником, гусь-прокурор, собака-свидетель, Нино, голуби — здесь.
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { INK, THINGS, RAW } from './things'
import { WIG } from './faces'

const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const box = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" fill="none">${inner}</svg>`
const limb = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`

const CRUMBS = `<g fill="#FFE48A" stroke="${INK}" stroke-width="2"><circle cx="70" cy="170" r="6"/><circle cx="98" cy="184" r="7"/><circle cx="126" cy="172" r="5"/><circle cx="112" cy="140" r="4"/></g><path d="M80 128q20 12 40 0" stroke="#FFF3F5" stroke-width="9" stroke-linecap="round"/>`
const bomb = (mood, o = {}) => {
  let v = bomboraBody(mood)
  const turn = (side, deg) => { v = v.replace(new RegExp(`(class="pb-arm pb-arm${side}" style="transform-origin:([\\d.]+)px ([\\d.]+)px)"`), (_, a, x, y) => `class="pb-arm" transform="rotate(${deg} ${x} ${y})"`) }
  if (o.up) { turn('l', 130); turn('r', -130) } else if (o.point) turn('r', -88)
  return o.crumbs ? v.replace(/<\/svg>\s*$/, CRUMBS + '</svg>') : v
}
const nino = (up, m = 'happy') => {
  const hair = '#3A2412', skin = '#F6CBA8'
  return box(120, 210, `<ellipse cx="60" cy="204" rx="30" ry="4" fill="${INK}" opacity=".12"/>${limb('M50 160V198', skin)}${limb('M71 160V198', skin)}
    <path d="M26 54Q20 12 60 12Q101 12 95 54L99 104Q84 112 78 92H42Q36 112 21 104Z" fill="${hair}" ${L}/>
    ${up ? limb('M38 100Q20 84 14 58', skin) + limb('M82 100Q100 84 106 58', skin) : limb('M38 98Q22 120 24 142', skin) + limb('M82 98Q98 120 96 142', skin)}
    <path d="M36 90Q60 80 84 90L100 168Q60 182 20 168Z" fill="#E01A3C" ${L}/><path d="M34 100q26 10 52 0" stroke="#F5B820" stroke-width="5"/>
    <circle cx="60" cy="52" r="30" fill="${skin}" ${L}/><circle cx="51" cy="49" r="3.4" fill="${INK}"/><circle cx="70" cy="49" r="3.4" fill="${INK}"/>${m === 'wow' ? `<ellipse cx="60" cy="65" rx="5" ry="6.500" fill="#A01530" ${L}/>` : up ? `<path d="M50 59q10 14 21 0z" fill="#A01530" ${L}/>` : `<path d="M52 61q8 7 17 0" ${L}/>`}<circle cx="42" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/><circle cx="79" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/>
    <path d="M29 50Q30 18 60 19Q92 18 92 50Q78 34 62 36Q44 36 29 50Z" fill="${hair}" ${L}/>`)
}
// судья — дедушка в мантии; половник рисуется отдельно, чтобы им стучать
const judge = (m) => box(120, 130, `<path d="M12 130q2-46 48-46t48 46z" fill="#4A3A60" ${L}/><path d="M44 88l16 20 16-20" fill="#FFFDF6" ${L}/>
  <path d="M26 46Q24 10 60 10t34 36q0 34-34 34T26 46z" fill="#F0C39C" ${L}/><path d="M22 40q-8-10 4-18 4-14 20-12-16 8-14 32zM98 40q8-10-4-18-4-14-20-12 16 8 14 32z" fill="#EDEFF2" ${L}/>
  <path d="M36 36q8-6 15 0M69 36q8-6 15 0" ${L}/>${m === 'wow' ? `<circle cx="45" cy="47" r="6" fill="#fff" ${L}/><circle cx="75" cy="47" r="6" fill="#fff" ${L}/><circle cx="45" cy="47" r="2.500" fill="${INK}"/><circle cx="75" cy="47" r="2.500" fill="${INK}"/>` : `<circle cx="45" cy="47" r="3.600" fill="${INK}"/><circle cx="75" cy="47" r="3.600" fill="${INK}"/>`}
  <path d="M60 60q-14-8-24 4-6 8-13 6 8 13 22 10 10-2 15-10 5 8 15 10 14 3 22-10-7 2-13-6-10-12-24-4z" fill="#EDEFF2" ${L}/><path d="M55 48q-4 11 5 11t5-11" fill="#E9A87C" ${L}/>`)
const ladle = box(40, 90, `<path d="M20 6V56" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M20 6V56" stroke="#DCE3EA" stroke-width="5" stroke-linecap="round"/><path d="M2 56h36q0 28-18 28T2 56z" fill="#C9D3DC" ${L}/><path d="M9 64q2 9 8 12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)
const goose = (o = {}) => box(110, 150, `<ellipse cx="58" cy="144" rx="34" ry="4" fill="${INK}" opacity=".12"/><path d="M48 126v14l-12 4M70 126v14l12 4" stroke="#F28A1E" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${o.puff ? 'M10 96Q6 62 44 58Q100 56 104 94Q104 132 58 132Q16 132 10 96z' : 'M26 100Q26 74 48 66Q86 62 100 86L108 76Q110 118 78 128Q30 134 26 100z'}" fill="#FFFDF6" ${L}/><path d="M56 88q22-8 38 6-8 22-30 20-12-6-8-26z" fill="#E6E9F0" ${L}/>
  <path d="M36 78Q30 52 36 38h22q6 18 4 36z" fill="#FFFDF6"/><path d="M34 80Q28 52 36 36M64 74Q66 52 58 36" ${L}/><ellipse cx="47" cy="30" rx="19" ry="17" fill="#FFFDF6" ${L}/>
  ${o.open ? `<path d="M34 28Q10 18 6 26q12 8 28 7z" fill="#F28A1E" ${L}/><path d="M34 38Q14 46 8 42q8-10 26-10z" fill="#F28A1E" ${L}/>` : `<path d="M34 28Q10 28 6 36q14 8 30 2z" fill="#F28A1E" ${L}/>`}
  <circle cx="42" cy="26" r="3.400" fill="${INK}"/><path d="M34 19l10 4" ${L}/><path d="M34 60q14 8 28-1l2 10q-16 8-31 1z" fill="#1B5FB0" ${L}/>`)
const dog = box(110, 130, `<ellipse cx="56" cy="125" rx="36" ry="4" fill="${INK}" opacity=".12"/><path d="M84 110q22-2 18-26" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M84 110q22-2 18-26" stroke="#E9C08A" stroke-width="6" stroke-linecap="round"/><path d="M28 124Q22 74 56 72t30 52z" fill="#E9C08A" ${L}/><path d="M42 124V104M68 124V104" ${L}/><svg x="14" y="4" width="82" height="82" viewBox="0 0 64 64">${RAW.dog}</svg><path d="M38 82q18 9 36 0" stroke="#E01A3C" stroke-width="7" stroke-linecap="round"/>`)
const pigeon = (fly) => box(64, 64, `${fly ? `<path d="M26 34L10 6q20 0 28 24z" fill="#6A78A8" ${L}/>` : ''}<path d="M16 34Q8 48 24 54h18q16-2 19-20-14 2-22-6z" fill="#8E9AC0" ${L}/>${fly ? `<path d="M34 34L48 4q10 18-4 32z" fill="#8E9AC0" ${L}/>` : `<path d="M30 40q14 8 26-2-4 14-20 13z" fill="#6A78A8" stroke="${INK}" stroke-width="2"/><path d="M28 54v6M38 54v6" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`}<circle cx="24" cy="20" r="13" fill="#A9B4D4" ${L}/><path d="M13 29q9 7 21 0l3 8H14z" fill="#7CCB9F"/><path d="M12 19L2 23l10 4z" fill="#F5B820" stroke="${INK}" stroke-width="2"/><circle cx="20" cy="17" r="2.600" fill="${INK}"/>`)
const paw = box(60, 60, `<path d="M8 30Q6 8 30 6t26 24-26 24T8 30z" fill="#9AA0A6" ${L}/><ellipse cx="34" cy="34" rx="10" ry="9" fill="#F2A7B0" ${L}/><circle cx="18" cy="26" r="5" fill="#F2A7B0"/><circle cx="29" cy="16" r="5" fill="#F2A7B0"/><circle cx="43" cy="19" r="5" fill="#F2A7B0"/>`)

const SRC: Record<string, () => string> = {
  b_happy: () => bomb('happy'), b_cheer: () => bomb('cheer', { up: 1 }), b_point: () => bomb('think', { point: 1 }), b_guilty: () => bomb('hungry', { crumbs: 1 }), b_sad: () => bomb('hungry'),
  c_happy: () => catBody('happy'), c_cheer: () => catBody('cheer'), c_sleep: () => catBody('sleep'), n_happy: () => nino(0), n_cheer: () => nino(1), n_wow: () => nino(0, 'wow'),
  judge: () => judge(''), judge_wow: () => judge('wow'), ladle: () => ladle, goose: () => goose(), goose_talk: () => goose({ open: 1 }), goose_puff: () => goose({ open: 1, puff: 1 }), wig: () => box(64, 36, WIG),
  dog: () => dog, pigeon: () => pigeon(0), pigeon_fly: () => pigeon(1), paw: () => paw,
}
for (const k in THINGS) SRC['t_' + k] = () => THINGS[k]

const cache: Record<string, { c: HTMLCanvasElement | null; r: number; dark?: HTMLCanvasElement }> = {}
const wait = new Set<() => void>()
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
  const m = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(src), w = +(m?.[1] ?? 64), h = +(m?.[2] ?? 64)
  const e = (cache[name] = { c: null, r: w / h })
  const rh = h <= 70 ? 150 : 230, rw = Math.round((rh * w) / h), im = new Image()
  im.onload = () => { const c = document.createElement('canvas'); c.width = rw; c.height = rh; c.getContext('2d')?.drawImage(im, 0, 0, rw, rh); e.c = c; wait.forEach((f) => f()) }
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml(src, rw, rh))
  return null
}
/** Силуэт для театра теней: герои — одним тёмным цветом, у вещей чуть видны детали (иначе холодильник не отличить от двери). */
function shade(e, soft) {
  if (e.dark) return e.dark
  const c = document.createElement('canvas'); c.width = e.c.width; c.height = e.c.height
  const g = c.getContext('2d'); if (!g) return e.c
  g.drawImage(e.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = soft ? 'rgba(52,30,18,.8)' : '#3A2418'; g.fillRect(0, 0, c.width, c.height)
  return (e.dark = c)
}
export function onSprite(f: () => void) { wait.add(f); return () => { wait.delete(f) } }
export function preload(names: string[]) { names.forEach(sprite) }
/** Нарисовать ногами в (x, y), высотой h. o: rot, sx, sy (растянуть), flip, a (прозрачность), mid — якорь в центре, dark — тень. */
export function draw(g, name: string, x: number, y: number, h: number, o: any = {}) {
  const e = sprite(name)
  if (!e) return
  const w = h * e.r
  g.save(); g.translate(x, y)
  if (o.rot) { g.translate(0, o.mid ? 0 : -h / 2); g.rotate(o.rot); g.translate(0, o.mid ? 0 : h / 2) }
  g.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1)
  if (o.a != null) g.globalAlpha *= Math.max(0, Math.min(1, o.a))
  g.drawImage(o.dark ? shade(e, name.startsWith('t_')) : e.c, -w / 2, o.mid ? -h / 2 : -h, w, h)
  g.restore()
}
/** Та же кукла строкой SVG — для кадров историй (storyArt.ts). */
export const svgOf = (name: string): string => SRC[name]()
