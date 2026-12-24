// @ts-nocheck
// Куклы и вещи для холстов модуля «Он сказал, что…»: SVG один раз превращается в растр, дальше кадр рисует готовую картинку
// (приём — из b2/mind-should/sprites.ts). Бомбора и кот — те же куклы, что в мультиках; Нино, бабушка, рассказчик в очках,
// соседка в бигуди, мальчик, попугай и пёс — здесь.
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { THINGS } from './art'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const box = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}">${inner}</svg>`
const limb = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`

const bomb = (mood, o = {}) => {
  let s = bomboraBody(mood)
  const turn = (side, deg) => { s = s.replace(new RegExp(`(class="pb-arm pb-arm${side}" style="transform-origin:([\\d.]+)px ([\\d.]+)px)"`), (_, a, x, y) => `class="pb-arm" transform="rotate(${deg} ${x} ${y})"`) }
  if (o.up) { turn('l', 130); turn('r', -130) } else if (o.point) turn('r', -88)
  // вытянутая лапа длиннее рамки куклы: поле шире с обеих сторон, центр на месте
  return o.point ? s.replace(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/, (_, x, y, w, h) => `viewBox="${+x - 50} ${y} ${+w + 100} ${h}"`) : s
}
// Люди: стоят лицом, ступни внизу; mood: happy | sad | wow | cheer | sleep; up — руки вверх
const EYES = { sleep: `<path d="M46 50q5 4 9 0M66 50q5 4 9 0" ${L} fill="none"/>` }
const person = (o = {}) => {
  const hair = o.hair ?? '#3A2412', dress = o.dress ?? '#E01A3C', skin = '#F6CBA8', m = o.mood ?? 'happy', old = o.kind === 'gran', man = o.kind === 'tell', boy = o.kind === 'boy', curl = o.kind === 'curl'
  const eyes = EYES[m] ?? `<circle cx="51" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/><circle cx="70" cy="49" r="${m === 'wow' ? 4.6 : 3.4}" fill="${INK}"/>${m === 'sad' ? `<path d="M45 42l9-3M76 42l-9-3" ${L}/>` : ''}`
  const mouth = m === 'sad' ? `<path d="M53 66q7-7 14 0" fill="none" ${L}/>` : m === 'wow' ? `<ellipse cx="60" cy="65" rx="5" ry="6.500" fill="#A01530" ${L}/>` : m === 'cheer' ? `<path d="M50 59q10 14 21 0z" fill="#A01530" ${L}/>` : `<path d="M52 61q8 7 17 0" fill="none" ${L}/>`
  const long = !old && !man && !boy && !curl
  return box(120, 210, `<ellipse cx="60" cy="204" rx="30" ry="4" fill="${INK}" opacity=".12"/>${limb('M50 160V198', man || boy ? '#4A5B78' : skin)}${limb('M71 160V198', man || boy ? '#4A5B78' : skin)}
    ${long ? `<path d="M26 54Q20 12 60 12Q101 12 95 54L99 104Q84 112 78 92H42Q36 112 21 104Z" fill="${hair}" ${L}/>` : ''}
    ${o.up ? limb('M38 100Q20 84 14 58', skin) + limb('M82 100Q100 84 106 58', skin) : limb('M38 98Q22 120 24 142', skin) + limb('M82 98Q98 120 96 142', skin)}
    <path d="M36 90Q60 80 84 90L${man || boy ? '92 166Q60 174 28 166' : '100 168Q60 182 20 168'}Z" fill="${dress}" ${L}/>${old ? `<path d="M44 118h32l6 52H38z" fill="#FFFDF6" ${L}/>` : man ? `<path d="M52 88l8 14 8-14" fill="#FFFDF6" ${L}/><path d="M60 102v66" ${L}/>` : boy ? `<path d="M31 118h58M30 136h60" stroke="#fff" stroke-width="7"/>` : `<path d="M34 100q26 10 52 0" stroke="#F5B820" stroke-width="5" fill="none"/>`}
    <circle cx="60" cy="52" r="30" fill="${skin}" ${L}/>${eyes}${mouth}<circle cx="42" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/><circle cx="79" cy="60" r="4.500" fill="#E01A3C" opacity=".25"/>
    ${man ? `<path d="M30 48q-7 6 0 18M90 48q7 6 0 18" stroke="${hair}" stroke-width="8" stroke-linecap="round"/><path d="M42 62q9-7 18 0 9-7 18 0-8 9-18 3-10 6-18-3z" fill="${hair}" ${L}/><path d="M32 38Q60 8 88 38Q60 26 32 38z" fill="${hair}" ${L}/><circle cx="50" cy="49" r="11" fill="#DDF1FF" fill-opacity=".55" ${L}/><circle cx="71" cy="49" r="11" fill="#DDF1FF" fill-opacity=".55" ${L}/><path d="M39 48l-9-3M82 48l8-3" ${L}/>` : boy ? `<path d="M30 44Q30 16 60 17Q92 16 91 44L80 34L72 42L62 32L50 42L42 34Z" fill="${hair}" ${L}/>` : `<path d="M29 50Q30 18 60 19Q92 18 92 50Q78 34 62 36Q44 36 29 50Z" fill="${hair}" ${L}/>`}
    ${old ? `<circle cx="60" cy="14" r="13" fill="${hair}" ${L}/>` : ''}${curl ? [[32, 34], [44, 20], [60, 14], [76, 20], [88, 34]].map(([x, y]) => `<rect x="${x - 9}" y="${y - 7}" width="18" height="13" rx="6" fill="#F48FA4" ${L}/>`).join('') : ''}`)
}
const parrot = (m) => box(120, 150, `<path d="M44 112l-10 34M60 116v32M76 112l10 34" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M44 112l-10 34" stroke="#E01A3C" stroke-width="10" stroke-linecap="round"/><path d="M60 116v32" stroke="#FFD23F" stroke-width="10" stroke-linecap="round"/><path d="M76 112l10 34" stroke="#1B5FB0" stroke-width="10" stroke-linecap="round"/>
  <path d="M50 24q-6-20-20-16 8 6 8 22zM62 20q2-18 18-18-6 10-4 20z" fill="#FFD23F" ${L}/><path d="M26 112Q14 24 60 22Q106 24 94 112Q60 132 26 112z" fill="#3BAA5C" ${L}/><path d="M42 118Q38 84 60 82Q82 84 78 118Q60 126 42 118z" fill="#BFE7A6"/>
  ${m === 'cheer' || m === 'wow' ? `<path d="M27 76Q4 60 6 38Q24 48 32 66zM93 76Q116 60 114 38Q96 48 88 66z" fill="#1B5FB0" ${L}/>` : `<path d="M26 66Q10 90 26 112Q38 96 34 70zM94 66Q110 90 94 112Q82 96 86 70z" fill="#1B5FB0" ${L}/>`}
  <circle cx="45" cy="50" r="13" fill="#fff" ${L}/><circle cx="75" cy="50" r="13" fill="#fff" ${L}/>${m === 'sleep' ? `<path d="M38 51q7 5 14 0M68 51q7 5 14 0" fill="none" ${L}/>` : `<circle cx="47" cy="51" r="${m === 'wow' ? 6 : 5}" fill="${INK}"/><circle cx="73" cy="51" r="${m === 'wow' ? 6 : 5}" fill="${INK}"/>`}${m === 'sad' ? `<path d="M34 38l18 7M86 38l-18 7" ${L}/>` : ''}
  <path d="M46 66Q60 54 74 66Q73 ${m === 'happy' || m === 'sad' ? 82 : 78} 60 88Q47 82 46 66z" fill="#F5A623" ${L}/>${m === 'cheer' || m === 'wow' ? `<path d="M52 86q8 14 16 0z" fill="#A01530" ${L}/>` : ''}`)
const dog = (m) => box(140, 190, `<ellipse cx="70" cy="184" rx="36" ry="4" fill="${INK}" opacity=".12"/><path d="M104 150q26-6 20-32" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M104 150q26-6 20-32" fill="none" stroke="#C98B4A" stroke-width="8" stroke-linecap="round"/>
  <path d="M40 182Q28 116 70 112Q112 116 100 182z" fill="#E8B877" ${L}/><path d="M56 182q-6-44 14-46q20 2 14 46z" fill="#FFF3DD"/><path d="M50 182v-20M90 182v-20" ${L}/><ellipse cx="70" cy="68" rx="44" ry="42" fill="#E8B877" ${L}/><path d="M30 40Q4 44 12 92Q30 96 36 66zM110 40Q136 44 128 92Q110 96 104 66z" fill="#A5672F" ${L}/><ellipse cx="70" cy="86" rx="24" ry="19" fill="#FFF3DD" ${L}/><ellipse cx="70" cy="76" rx="8" ry="6" fill="${INK}"/>
  ${m === 'sleep' ? `<path d="M46 60q6 4 12 0M82 60q6 4 12 0" fill="none" ${L}/>` : `<circle cx="52" cy="58" r="${m === 'wow' ? 7 : 5}" fill="${INK}"/><circle cx="88" cy="58" r="${m === 'wow' ? 7 : 5}" fill="${INK}"/>`}${m === 'cheer' || m === 'wow' ? `<path d="M56 88q14 22 28 0z" fill="#A01530" ${L}/><path d="M64 98q6 12 12 0z" fill="#F2A7B0"/>` : m === 'sad' ? `<path d="M60 98q10-8 20 0" fill="none" ${L}/>` : `<path d="M58 90q12 10 24 0" fill="none" ${L}/>`}<path d="M42 114q28 12 56 0" fill="none" stroke="#1B5FB0" stroke-width="9" stroke-linecap="round"/>`)

const KINDS = {
  nino: {}, gran: { kind: 'gran', hair: '#B9C2CC', dress: '#7A4FB5' }, tell: { kind: 'tell', hair: '#E8E3DA', dress: '#8A5B34' },
  curl: { kind: 'curl', hair: '#B5532A', dress: '#2A8A83' }, boy: { kind: 'boy', hair: '#E0A92E', dress: '#1B5FB0' },
}
const SRC: Record<string, () => string> = {
  bom_happy: () => bomb('happy'), bom_sad: () => bomb('hungry'), bom_cheer: () => bomb('cheer', { up: true }), bom_wow: () => bomb('think', { up: true }), bom_sleep: () => bomb('sleep'), bom_point: () => bomb('happy', { point: true }),
  cat_happy: () => catBody('happy'), cat_sad: () => catBody('happy'), cat_cheer: () => catBody('cheer'), cat_wow: () => catBody('cheer'), cat_sleep: () => catBody('sleep'),
}
for (const k in KINDS) for (const m of ['happy', 'sad', 'wow', 'cheer', 'sleep']) SRC[`${k}_${m}`] = () => person({ ...KINDS[k], mood: m, up: m === 'wow' || m === 'cheer' })
for (const m of ['happy', 'sad', 'wow', 'cheer', 'sleep']) { SRC['par_' + m] = () => parrot(m); SRC['dog_' + m] = () => dog(m) }
for (const k in THINGS) SRC['t_' + k] = () => THINGS[k]

/** Лицо куклы: где нос (доли высоты сверху и ширины от центра) — туда вешают прищепку. */
export const NOSE = { bom: 0.27, cat: 0.43, nino: 0.27, gran: 0.27, tell: 0.27, curl: 0.27, boy: 0.27, par: 0.48, dog: 0.41 }
/** Сколько высоты куклы видно в окне: у зверей голова крупнее. */
export const BUST = { bom: 0.52, cat: 0.72, nino: 0.52, gran: 0.52, tell: 0.52, curl: 0.52, boy: 0.52, par: 0.8, dog: 0.66 }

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
  const vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(src), w = +(vb?.[1] ?? 64), h = +(vb?.[2] ?? 64)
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
