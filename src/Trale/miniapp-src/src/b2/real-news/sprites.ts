// @ts-nocheck
// Куклы и вещи «Новостей»: Бомбора (он) в чём одели, кот-репортёр (он), Нино (она), соседи и вещи с полки.
// SVG один раз становится растром, кадр сцены рисует готовую картинку. Имя куклы — «b:настроение:поза:вещь+вещь».
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { PARTS, placeInner, DEFS, PLACES } from './places'

const INK = '#2A1F18', { at, fish, cheese, ball, note } = PARTS
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const LW = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const box = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true">${DEFS}${inner}</svg>`
export const innerOf = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')
const limb = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`

/* ── вещи с полки: центр в (0, 0), размер около 56 ── */
const UMB = `<path d="M0-22V20q0 9-9 8" ${LW(5)}/><path d="M-30-2Q-28-28 0-28T30-2q-8-7-15 0-8-7-15 0-7-7-15 0-7-7-15 0z" fill="url(#rn-red)" ${L}/><path d="M0-28q-12 8-15 26M0-28q12 8 15 26" stroke="${INK}" stroke-width="2"/>`
const HAT = `<path d="M-22 10Q-24-20 0-22T22 10z" fill="url(#rn-blue)" ${L}/><path d="M-14-10l5 6 5-6 5 6 5-6 5 6" stroke="#fff" stroke-width="3.400" stroke-linejoin="round"/><rect x="-27" y="7" width="54" height="13" rx="6" fill="#fff" ${L}/><circle cy="-24" r="7" fill="#fff" ${L}/>`
const COAT = `<path d="M-13-24Q-27-20-29 14l10 2 5-22v36h28V-6l5 22 10-2Q27-20 13-24z" fill="#F07A28" ${L}/><path d="M0-22v52M-14 8h28M-14 19h28" stroke="#9E4208" stroke-width="2.600"/><circle cx="4" cy="-4" r="1.800" fill="#2A1F18"/><circle cx="4" cy="13" r="1.800" fill="#2A1F18"/><path d="M-14-23q14 15 28 0l-4-7h-20z" fill="#FFF3DC" ${L}/>`
const TRUNKS = `<path d="M-24-16h48l5 32H4L0 0l-4 16h-25z" fill="url(#rn-blue)" ${L}/><path d="M-24-16h48v7h-48z" fill="#fff" ${LW(2)}/><path d="M-15 4l5-6 5 6-5 5zM13 4l4-5 4 5-4 5z" fill="#F5B820"/>`
const WEIGHT = `<path d="M-13-10v-8q0-10 13-10t13 10v8" ${LW(8)}/><path d="M-20-10h40l9 34q-29 8-58 0z" fill="#4A5468" ${L}/><path d="M-12-3q-6 10-7 20" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><text y="19" font-size="20" font-weight="800" font-family="Arial, sans-serif" text-anchor="middle" fill="#fff">16</text>`
const TICKET = `<g transform="rotate(-10)"><path d="M-28-16h56v9a7 7 0 0 0 0 14v9h-56v-9a7 7 0 0 0 0-14z" fill="#FFE48A" ${L}/><path d="M12-13v26" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/>${note(-7, 9, 0.85, '#B0102C')}</g>`
const HORN = `<path d="M-26-5L16-20v40L-26 5z" fill="url(#rn-gold)" ${L}/><ellipse cx="16" rx="8" ry="21" fill="url(#rn-red)" ${L}/><rect x="-31" y="-7" width="8" height="14" rx="3" fill="#fff" ${L}/>`
const GLASSES = `<circle cx="-14" cy="4" r="11" fill="#D8ECF8" ${LW(4)}/><circle cx="14" cy="4" r="11" fill="#D8ECF8" ${LW(4)}/><path d="M-3 2q3-3 6 0M-25 2l-4-12M25 2l4-12" ${LW(4)}/>`
const FORK = `<g transform="rotate(35)"><path d="M0-2v28" ${LW(8)}/><path d="M0-2v28" stroke="#DCE3EA" stroke-width="4" stroke-linecap="round"/><path d="M-10-27v14q0 10 10 11 10-1 10-11v-14M0-27v22" ${LW(7)}/><path d="M-10-27v14q0 10 10 11 10-1 10-11v-14M0-27v22" stroke="#DCE3EA" stroke-width="3.400" stroke-linecap="round"/></g>`
const BUCKET = `<path d="M-20-10q20-26 40 0" ${LW(4)}/><path d="M-22-10h44l-6 36h-32z" fill="url(#rn-steel)" ${L}/><ellipse cy="-10" rx="22" ry="6" fill="#5A6B86" ${L}/>`
const PAPER = `<path d="M-22-26h44v52h-44z" fill="#FFFDF6" ${L}/><path d="M-16-19h32" stroke="${INK}" stroke-width="5"/><rect x="-16" y="-12" width="18" height="15" fill="#8FC7F0" stroke="${INK}" stroke-width="1.600"/><path d="M6-10h10M6-4h10M6 2h10M-16 9h32M-16 15h32M-16 20h20" stroke="#8E8267" stroke-width="2.400"/>`
const STAMP = `<path d="M-9 6q3-12-1-18-4-14 10-14t10 14q-4 6-1 18z" fill="url(#rn-wood)" ${L}/><rect x="-23" y="6" width="46" height="12" rx="4" fill="url(#rn-wood)" ${L}/><rect x="-20" y="18" width="40" height="7" rx="2" fill="#E01A3C" ${L}/>`
const RADIO = `<path d="M10-18L24-31" ${L}/><circle cx="24" cy="-31" r="3" fill="#E01A3C"/><rect x="-28" y="-18" width="56" height="42" rx="8" fill="url(#rn-wood)" ${L}/><circle cx="-12" cy="4" r="12" fill="#FFF3DC" ${L}/><path d="M-19 1h14M-20 5h16M-18 9h12" stroke="#8A5424" stroke-width="2"/><rect x="5" y="-11" width="18" height="9" rx="2" fill="#FFE48A" stroke="${INK}" stroke-width="2"/><circle cx="14" cy="12" r="7" fill="url(#rn-gold)" ${L}/>`
const HANKY = `<path d="M-24-18l44-4 6 38-46 8z" fill="#fff" ${L}/><path d="M-17-11l31-3 4 24-31 6z" stroke="#5E9BE6" stroke-width="2.600" stroke-dasharray="4 4"/><path d="M0-8q8 10 0 15-8-5 0-15z" fill="#7FB8E6"/>`
const MASK = `<path d="M-26-6q26-18 52 0 0 14-14 12l-12-6-12 6q-14 2-14-12z" fill="#2A1F18"/><circle cx="-12" r="5" fill="#fff"/><circle cx="12" r="5" fill="#fff"/>`
export const ITEM = { umb: UMB, hat: HAT, coat: COAT, trunks: TRUNKS, weight: WEIGHT, ticket: TICKET, horn: HORN, glasses: GLASSES, fork: FORK, bucket: BUCKET, paper: PAPER, stamp: STAMP, radio: RADIO, mask: MASK, hanky: HANKY, fish: fish(0, 0, 1), fishr: fish(0, 0, 1, 0, 'red'), fishg: fish(0, 0, 1, 0, 'gold'), cheese: cheese(0, -4, 0.95), ball: ball(0, 0, 22), note: note(-3, 12, 1.4), snowball: `<circle r="20" fill="#fff" ${L}/><path d="M-10-8q5-6 12-6" stroke="#CFE1F1" stroke-width="4" stroke-linecap="round"/>`, drop: `<path d="M0-24Q18 0 18 10a18 18 0 0 1-36 0Q-18 0 0-24z" fill="url(#rn-blue)" ${L}/>`, leaf: `<path d="M-22 8Q-8-24 22-14 14 18-22 8z" fill="#E08A28" ${L}/><path d="M-22 8L12-8" ${LW(2)}/>`, bag: `<path d="M-10-10q0-14 10-14t10 14" ${L}/><path d="M-20-10h40l4 36h-48z" fill="#FFF3DC" ${L}/>${fish(0, 9, 0.55)}` }
export const itemSvg = (k) => `<svg viewBox="-34 -36 68 68" fill="none" aria-hidden="true" data-art="rn-it-${k}">${DEFS}${ITEM[k]}</svg>`

/* ── Бомбора в вещах: координаты тела 200×300, сверху запас 100 под зонт ── */
const ON = {
  hat: `<g transform="translate(100 26) scale(2.500 2)">${HAT}</g>`,
  glasses: `<g transform="translate(100 84) scale(2.300)">${GLASSES}</g>`,
}
const COATON = `<path d="M44 152Q100 178 156 152L166 246Q100 266 34 246z" fill="#F07A28" ${LW(4)}/><path d="M100 172v84M40 196q60 18 120 0M37 224q63 18 126 0" stroke="#9E4208" stroke-width="3.400"/>`
const SLEEVE = (x1, y1, x2, y2) => limb(`M${x1} ${y1}Q${(x1 + x2) / 2 + (x1 < 100 ? -5 : 5)} ${(y1 + y2) / 2} ${x2} ${y2}`, '#F07A28', 23)
const TRON = `<path d="M62 212Q100 226 138 212L142 252Q120 260 103 254L100 238 97 254Q80 260 58 252z" fill="url(#rn-blue)" ${LW(4)}/><path d="M62 212Q100 226 138 212l1 9Q100 236 61 221z" fill="#fff" ${L}/><path d="M74 238l6-7 6 7-6 6zM114 238l6-7 6 7-6 6z" fill="#F5B820"/>`
const bomb = (mood = 'happy', pose = 'rest', items = []) => {
  const has = (k) => items.includes(k)
  let s = bomboraBody(mood), pre = '', post = ''
  const turn = (side, deg) => { s = s.replace(new RegExp(`(class="pb-arm pb-arm${side}" style="transform-origin:([\\d.]+)px ([\\d.]+)px)"`), (_, a, x, y) => `class="pb-arm" transform="rotate(${deg} ${x} ${y})"`) }
  const held = ['ticket', 'horn', 'fork', 'bucket', 'note', 'paper', 'hanky'].find(has)
  if (pose === 'up') { turn('l', 130); turn('r', -130) } else if (has('umb')) { turn('l', pose === 'wave' ? 130 : 0); turn('r', -120) } else if (held || pose === 'wave') turn('r', -100)
  if (has('trunks')) s = s.replace('<g class="pb-head">', TRON + '<g class="pb-head">')
  if (has('coat')) s = s.replace('<g class="pb-head">', COATON + (pose === 'rest' && !held && !has('umb') ? SLEEVE(56, 166, 46, 206) + SLEEVE(144, 166, 154, 206) : SLEEVE(56, 166, 46, 206)) + '<g class="pb-head">')
  for (const k in ON) if (has(k)) s = s.replace('<g class="pb-scarf">', ON[k] + '<g class="pb-scarf">')
  if (has('umb')) pre = `<path d="M188 146V-66" ${LW(8)}/><path d="M2-2Q14-98 110-98T218-2q-26-24-54 0-27-24-54 0-27-24-54 0-26-24-54 0z" fill="url(#rn-red)" ${LW(5)}/><path d="M110-98Q64-70 56-2M110-98Q156-70 164-2" stroke="${INK}" stroke-width="3"/>`
  if (has('weight')) post = `<g transform="translate(100 226) scale(1.700)">${WEIGHT}</g>`
  if (held) post += `<g transform="translate(194 ${held === 'bucket' ? 196 : 150}) scale(1.500)">${ITEM[held]}</g>`
  return box(240, 400, `<g transform="translate(20 100)">${pre}${innerOf(s)}${post}</g>`)
}
/* ── люди двора ── */
const FOLK = {
  n: { hair: '#3A2412', dress: '#E01A3C', trim: '#F5B820', bow: '#FF6B81' }, g: { hair: '#D9D3C8', dress: '#8E6BD8', old: 1 }, m: { hair: '#2A1F18', dress: '#3E8E41', pants: 1, moust: 1 },
  k: { hair: '#A8692E', dress: '#F5B820', pants: 1, kid: 1 }, w: { hair: '#8A3B12', dress: '#1B5FB0', trim: '#fff', bow: '#5E9BE6' },
}
const folk = (id, mood = 'happy', pose = 'rest') => {
  const f = FOLK[id], skin = '#F6CBA8', wow = mood === 'wow'
  const eyes = mood === 'side' ? `<circle cx="47" cy="50" r="3.400" fill="${INK}"/><circle cx="66" cy="50" r="3.400" fill="${INK}"/><path d="M42 41l10 3M62 44l10-3" ${LW(2.400)}/>` : `<circle cx="51" cy="49" r="${wow ? 4.8 : 3.4}" fill="${INK}"/><circle cx="70" cy="49" r="${wow ? 4.8 : 3.4}" fill="${INK}"/>`
  const mouth = f.moust ? `<path d="M46 62q7-7 14-1 7-6 14 1-7 5-14 2-7 3-14-2z" fill="${f.hair}"/>${mood === 'cheer' ? `<path d="M53 66q7 8 14 0z" fill="#A01530" ${LW(2)}/>` : ''}` : wow ? `<ellipse cx="60" cy="65" rx="5" ry="6.500" fill="#A01530" ${L}/>` : mood === 'cheer' ? `<path d="M50 59q10 14 21 0z" fill="#A01530" ${L}/>` : mood === 'side' ? `<path d="M52 66q8-5 16 1" ${L}/>` : `<path d="M52 61q8 7 17 0" ${L}/>`
  const arms = pose === 'up' ? limb('M38 100Q20 84 14 58', skin) + limb('M82 100Q100 84 106 58', skin) : pose === 'read' ? limb('M38 100Q30 126 48 124', skin) + limb('M82 100Q92 126 74 124', skin) : pose === 'hold' ? limb('M38 98Q22 120 24 142', skin) + limb('M82 100Q100 92 104 70', skin) : limb('M38 98Q22 120 24 142', skin) + limb('M82 98Q98 120 96 142', skin)
  return box(120, 210, `<ellipse cx="60" cy="204" rx="30" ry="4" fill="${INK}" opacity=".12"/>${limb('M50 160V198', f.pants ? '#4A5468' : skin)}${limb('M71 160V198', f.pants ? '#4A5468' : skin)}
    ${f.old || f.pants ? '' : `<path d="M26 54Q20 12 60 12Q101 12 95 54L99 104Q84 112 78 92H42Q36 112 21 104Z" fill="${f.hair}" ${L}/>`}${pose === 'read' ? '' : arms}
    <path d="M36 90Q60 80 84 90L${f.pants ? '88 160Q60 168 32 160' : '100 168Q60 182 20 168'}Z" fill="${f.dress}" ${L}/>${f.old ? `<path d="M44 118h32l6 52H38z" fill="#FFFDF6" ${L}/>` : f.trim ? `<path d="M34 100q26 10 52 0" stroke="${f.trim}" stroke-width="5"/>` : `<path d="M60 90v70" stroke="${INK}" stroke-width="2"/>`}
    <circle cx="60" cy="52" r="30" fill="${skin}" ${L}/>${eyes}${f.old ? `<g stroke="#5B3D9E" stroke-width="3"><circle cx="50" cy="49" r="9"/><circle cx="71" cy="49" r="9"/></g>` : ''}${mouth}<circle cx="42" cy="61" r="4.500" fill="#E01A3C" opacity=".25"/><circle cx="79" cy="61" r="4.500" fill="#E01A3C" opacity=".25"/>
    <path d="M29 50Q30 18 60 19Q92 18 92 50Q78 34 62 36Q44 36 29 50Z" fill="${f.hair}" ${L}/>${f.old ? `<circle cx="60" cy="14" r="13" fill="${f.hair}" ${L}/>` : f.bow ? `<path d="M60 20L40 6v24zM60 20L80 6v24z" fill="${f.bow}" ${L}/><circle cx="60" cy="19" r="6" fill="${f.bow}" ${L}/>` : f.kid ? `<path d="M30 34Q34 8 62 9q30 2 30 26l12 5q-34 4-74-6z" fill="#E01A3C" ${L}/>` : `<path d="M34 28h52M40 26q2-20 20-20t20 20z" fill="#A8692E" ${L}/>`}
    ${pose === 'read' ? `<g transform="translate(60 122) scale(1.150 .9)">${PAPER}</g>${arms.replace(/M38 100Q30 126 48 124/g, 'M38 100Q22 116 34 126').replace(/M82 100Q92 126 74 124/g, 'M82 100Q100 116 87 126')}` : ''}`)
}
/* ── кот-репортёр ── */
const EYES = (px, py, r = 13) => `<circle cx="63" cy="77" r="${r}" fill="#fff" ${L}/><circle cx="97" cy="77" r="${r}" fill="#fff" ${L}/><circle cx="${63 + px}" cy="${77 + py}" r="4.600" fill="${INK}"/><circle cx="${97 + px}" cy="${77 + py}" r="4.600" fill="${INK}"/>`
const PRESSHAT = `<path d="M44 44Q42 6 80 6t36 38z" fill="#A8692E" ${L}/><path d="M28 46q52-16 104 0-52 14-104 0z" fill="#8A5424" ${L}/><path d="M45 38q35-10 70 0" stroke="#E01A3C" stroke-width="7"/><path d="M96 10l24-10 5 22-22 10z" fill="#fff" ${L}/>`
const paw = (d) => limb(d, '#9AA0A6', 13)
const CATS = {
  happy: () => ['happy', PRESSHAT], cheer: () => ['cheer', PRESSHAT], wow: () => ['happy', EYES(0, 0, 15) + PRESSHAT], side: () => ['happy', EYES(-7, 1) + PRESSHAT],
  grief: () => ['happy', `<path d="M54 74l14 6M106 74l-14 6" ${LW(4)}/><ellipse cx="80" cy="100" rx="9" ry="8" fill="#A01530" ${L}/>` + paw('M46 130Q26 104 46 66') + paw('M114 130Q134 104 114 66')],
  fork: () => ['cheer', PRESSHAT + paw('M112 138Q134 130 138 112') + at(140, 92, 1.5, FORK)], mic: () => ['cheer', PRESSHAT + paw('M108 140Q118 124 102 112') + `<path d="M104 118l-14-14" ${LW(9)}/><circle cx="88" cy="102" r="9" fill="#4A5468" ${L}/>`],
  bag: () => ['happy', paw('M112 138Q130 142 134 150') + at(136, 166, 1, ITEM.bag)], cry: () => ['cheer', paw('M48 128Q36 104 46 84') + paw('M112 128Q124 104 114 84')], sign: () => ['happy', PRESSHAT + paw('M112 138Q128 120 130 96') + at(132, 66, 1.3, PAPER)],
  shades: () => ['cheer', `<path d="M44 70h72v6q-4 16-20 14l-10-12h-12l-10 12q-16 2-20-14z" fill="${INK}"/>` + PRESSHAT],
}
const tint = { o: ['#E09A4E', '#A8692E'], b: ['#4A5468', '#2A1F18'], w: ['#F6EEDB', '#CFC5AE'] }
const cat = (k = 'happy', col = '') => { const [mood, extra] = CATS[k](); let s = innerOf(catBody(mood)) + extra; const t = tint[col]; if (t) s = s.replace(/#9AA0A6/g, t[0]).replace(/#6E747B/g, t[1]).replace(/#1B5FB0/g, '#E01A3C'); return box(170, 240, `<g transform="translate(5 40)">${s}</g>`) }
const ICE = `<path d="M20 74L52 60h130l28 20-6 306H28z" fill="#BFE3FF" opacity=".72" ${L}/><path d="M44 96v80M60 90v36M186 120v90" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`
const SNOWMAN = `<circle cx="120" cy="330" r="62" fill="#fff" ${LW(4)}/><circle cx="120" cy="230" r="50" fill="#fff" ${LW(4)}/>`

const src = (name) => {
  const [t, a, b, c] = name.split(':')
  if (t === 'b') return bomb(a || 'happy', b || 'rest', c ? c.split('+') : [])
  if (t === 'c') return cat(a || 'happy', b)
  if (t === 'i') return itemSvg(a)
  if (t === 'pl') return `<svg viewBox="-60 -160 440 400" fill="none">${DEFS}${placeInner(a)}</svg>`
  if (t === 'ice') return box(240, 400, innerOf(bomb('hungry', 'rest', a ? a.split('+') : [])) + ICE)
  if (t === 'snowman') return box(240, 400, SNOWMAN + `<svg x="0" y="0" width="240" height="250" viewBox="0 0 240 250">${innerOf(bomb('hungry', 'rest', a ? a.split('+') : []))}</svg>`)
  if (t === 'walkcoat') return box(120, 140, `<path d="M44 96v34M76 96v34" ${LW(9)}/><path d="M36 132h12M70 132h12" ${LW(8)}/><g transform="translate(60 54) scale(1.900)">${COAT}</g>`)
  if (t === 'canopy') return box(120, 110, `<g transform="translate(60 56) scale(1.800)">${UMB}</g>`)
  return FOLK[t] ? folk(t, a, b) : null
}
export const svgOf = (name) => src(name)

const cache = {}, wait = new Set()
function xml(svg, w, h) {
  const t = document.createElement('div'); t.innerHTML = svg
  const el = t.querySelector('svg'); el.setAttribute('width', w); el.setAttribute('height', h)
  return new XMLSerializer().serializeToString(el)
}
/** Растр; пока картинка грузится — null, потом зовутся подписчики. */
export function sprite(name) {
  const hit = cache[name]
  if (hit) return hit.c ? hit : null
  const svg = src(name); if (!svg) return null
  const vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(svg), w = +vb[1], h = +vb[2]
  const e = (cache[name] = { c: null, r: w / h })
  const rh = name.startsWith('pl:') ? 1000 : h <= 70 ? 130 : 340, rw = Math.round((rh * w) / h), im = new Image()
  im.onload = () => { const c = document.createElement('canvas'); c.width = rw; c.height = rh; c.getContext('2d')?.drawImage(im, 0, 0, rw, rh); e.c = c; wait.forEach((f) => f()) }
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml(svg, rw, rh))
  return null
}
export const onSprite = (f) => { wait.add(f); return () => { wait.delete(f) } }
export const preload = (names) => { names.forEach(sprite) }
/** Дождаться, пока картинки готовы (не дольше полутора секунд). */
export const ready = (names) => new Promise((res) => {
  const t0 = Date.now(), look = () => { if (names.every((n) => sprite(n) || !src(n)) || Date.now() - t0 > 1500) res(); else setTimeout(look, 30) }
  look()
})
/** Нарисовать ногами в (x, y), высотой h. mid — якорь в центре. */
export function drawSprite(g, name, x, y, h, o = {}) {
  const e = sprite(name); if (!e) return
  const w = h * e.r
  g.save(); g.translate(x, y)
  if (o.rot) { const d = o.mid ? 0 : (o.piv ?? 0) * h; g.translate(0, -d); g.rotate(o.rot); g.translate(0, d) }
  g.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1)
  if (o.a != null) g.globalAlpha *= Math.max(0, Math.min(1, o.a))
  g.drawImage(e.c, -w / 2, o.mid ? -h / 2 : -h, w, h)
  g.restore()
}
export const hasPlace = (k) => !!PLACES[k]
