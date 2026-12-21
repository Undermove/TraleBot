// Объёмные картинки модуля «Что лучше?» (по образцу city-home/art.ts): ключ → SVG-строка 64×64.
// Свет сверху-слева, градиенты, блик и тёплая тень; id градиентов — с префиксом cc-. Без букв и цифр на картинках,
// кроме значка лари на ценниках. Кот и Бомбора — те же куклы, что в мультиках (lessonkit/puppets).
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { FOOD_ART } from '../../city/foodArt'

const art = (name: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="cc-${name}"><defs>${DEFS}</defs>${body}</svg>`
const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.36, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 20) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.2" fill="#3A2412" opacity=".22"/>`
const S = (w = 1.4, c = '#3A2412') => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

const DEFS = [
  lin('cc-wall', [[0, '#FFF3DC'], [1, '#EBCF9E']]),
  lin('cc-walld', [[0, '#E8C487'], [1, '#C99A55']]),
  lin('cc-sky', [[0, '#9FD3F0'], [1, '#E6F6FF']]),
  lin('cc-wood', [[0, '#E3AE70'], [0.55, '#B9783A'], [1, '#7C4A1E']]),
  lin('cc-glass', [[0, '#DDF1FB'], [1, '#8CCBF2']]),
  lin('cc-steel', [[0, '#FFFFFF'], [0.45, '#D5DBE2'], [1, '#8C97A6']], 1, 1),
  lin('cc-brass', [[0, '#FFE9A6'], [0.5, '#E0A93A'], [1, '#9C6A12']], 1, 1),
  rad('cc-gold', [[0, '#FFF0A8'], [0.55, '#F5B820'], [1, '#B97A0A']]),
  rad('cc-ruby', [[0, '#FF7A8C'], [0.55, '#E01A3C'], [1, '#9C0F28']]),
  rad('cc-navy', [[0, '#7FB2EA'], [0.55, '#1B5FB0'], [1, '#0F3A72']]),
  rad('cc-leaf', [[0, '#9BDB8E'], [0.55, '#3E8E41'], [1, '#22602A']]),
  rad('cc-melon', [[0, '#B7E59A'], [0.55, '#4E9F3D'], [1, '#2B6A22']]),
  rad('cc-dough', [[0, '#FFF0C8'], [0.6, '#F0C47A'], [1, '#C98B3A']]),
  rad('cc-egg', [[0, '#FFF6C2'], [0.6, '#FFD23F'], [1, '#E0A21A']]),
  rad('cc-cloud', [[0, '#FFFFFF'], [0.7, '#D9E2EC'], [1, '#A9B6C4']]),
  rad('cc-storm', [[0, '#9AA6B4'], [0.7, '#5E6B7A'], [1, '#3B4652']]),
  lin('cc-paper', [[0, '#FFFFFF'], [1, '#EFE6D2']]),
].join('')

const RED = '#E01A3C', BLUE = '#1B5FB0', GREEN = '#2E8B57', INK = '#3A2412'
const up = (x: number, y: number, c = RED) => `<path d="M${x} ${y + 8} V${y} m-4 4 l4 -4 l4 4" fill="none" ${S(2.6, c)}/>`
const down = (x: number, y: number, c = BLUE) => `<path d="M${x} ${y} V${y + 8} m-4 -4 l4 4 l4 -4" fill="none" ${S(2.6, c)}/>`
// ценник: прямоугольник с дырочкой и значком лари; h — высота (дороже — выше), col — цвет
const tagSvg = (x: number, y: number, w: number, h: number, col: string) =>
  `<g transform="translate(${x} ${y})"><path d="M0 6 L6 0 H${w} V${h} H6 L0 ${h - 6} Z" fill="${col}" ${S(1.4)}/><circle cx="6" cy="${h / 2}" r="2" fill="#FFFDF6" ${S(1)}/>` +
  `<text x="${(w + 6) / 2 + 1}" y="${h / 2 + 4.5}" text-anchor="middle" font-size="${Math.min(13, h * 0.55)}" font-weight="800" font-family="system-ui, sans-serif" fill="#FFFDF6">₾</text></g>`
// весы: коромысло наклонено на угол a (градусы, плюс — правая чаша ниже); в чашах — вещи (SVG-тела 64×64)
const scaleSvg = (a: number, left = '', right = '') => {
  const r = (a * Math.PI) / 180, dx = 22 * Math.cos(r), dy = 22 * Math.sin(r)
  const pan = (x: number, y: number, body: string) =>
    `<path d="M${x - 9} ${y + 10} L${x} ${y} L${x + 9} ${y + 10}" fill="none" ${S(1, '#8C7A5E')}/>` +
    (body ? `<g transform="translate(${x - 9} ${y - 6}) scale(.28)">${body}</g>` : '') +
    `<path d="M${x - 11} ${y + 10} h22 a11 5 0 0 1 -22 0z" fill="url(#cc-brass)" ${S(1.2)}/>`
  return shadow(32, 60, 18) + `<path d="M24 58 h16 l-3 -4 h-10z" fill="url(#cc-wood)" ${S(1.2)}/><rect x="30.5" y="18" width="3" height="37" fill="url(#cc-brass)" ${S(1)}/>` +
    pan(32 - dx, 20 - dy, left) + pan(32 + dx, 20 + dy, right) +
    `<path d="M${32 - dx} ${20 - dy} L${32 + dx} ${20 + dy}" ${S(4.2)}/><path d="M${32 - dx} ${20 - dy} L${32 + dx} ${20 + dy}" ${S(2.4, '#E0A93A')}/><circle cx="32" cy="20" r="3.2" fill="url(#cc-gold)" ${S(1.2)}/>`
}
// маленькие вещи для чаш (рисуются в 64×64, потом ужимаются)
const CUP = `<path d="M14 26 h34 l-4 26 a6 6 0 0 1 -6 5 h-14 a6 6 0 0 1 -6 -5z" fill="#FFFDF6" ${S(3)}/><path d="M17 32 h28" ${S(6, '#7A4A26')}/><path d="M48 32 a7 7 0 0 1 0 13" ${S(3)}/>`
const TEA = `<path d="M18 22 h28 l-3 32 a4 4 0 0 1 -4 3 h-14 a4 4 0 0 1 -4 -3z" fill="url(#cc-glass)" ${S(3)}/><path d="M20 32 h24 l-2 21 h-20z" fill="#C8642A" opacity=".85"/>`
const WINE = `<path d="M22 8 h20 q2 22 -10 26 q-12 -4 -10 -26z" fill="url(#cc-ruby)" ${S(3)}/><path d="M32 34 v18 M22 56 h20" ${S(3)}/>`
const BEER = `<rect x="18" y="14" width="26" height="42" rx="4" fill="#F5B820" ${S(3)}/><path d="M18 18 q6 -8 13 -2 q6 -7 13 2" fill="#FFFDF6" ${S(3)}/><path d="M44 24 h6 v20 h-6" ${S(3)}/>`
const WATER = `<path d="M24 6 h16 v8 l5 6 v34 a4 4 0 0 1 -4 4 h-18 a4 4 0 0 1 -4 -4 v-34 l5 -6z" fill="url(#cc-glass)" ${S(3)}/><rect x="22" y="30" width="20" height="10" fill="#1B5FB0" opacity=".7"/>`
const JUICE = `<path d="M18 16 h28 l-4 40 h-20z" fill="#FFB347" ${S(3)}/><path d="M18 16 h28 l-1 8 h-26z" fill="#FFFDF6" opacity=".7"/><path d="M38 16 l6 -12" ${S(3, RED)}/><circle cx="26" cy="40" r="4" fill="#FFE08A" opacity=".8"/>`

// тело кота или Бомборы внутри 64×64: x, низ y, высота h
const pup = (svg: string, x: number, y: number, h: number) => svg.replace(/^\s*<svg\b[^>]*viewBox="([^"]+)"[^>]*>/, (_m, vb) => `<svg x="${x - h * 0.34}" y="${y - h}" width="${h * 0.68}" height="${h}" viewBox="${vb}">`)
// дом-башня: этажей n, ширина w; подсветка крыши — флажок
const tower = (x: number, n: number, w = 16, col = 'url(#cc-wall)', flag = false) => {
  const fh = 8, top = 58 - n * fh - 2
  let wins = ''
  for (let f = 0; f < n; f++) for (let c = 0; c < (w > 14 ? 2 : 1); c++) wins += `<rect x="${x + 3 + c * (w / 2)}" y="${top + 3 + f * fh}" width="${w / 2 - 5}" height="4" rx="1" fill="url(#cc-glass)" ${S(0.8)}/>`
  return `<rect x="${x}" y="${top}" width="${w}" height="${58 - top}" rx="1.5" fill="${col}" ${S(1.2)}/>${wins}` +
    (flag ? `<path d="M${x + w / 2} ${top} v-12" ${S(1.6)}/><path d="M${x + w / 2} ${top - 12} l9 3 l-9 3z" fill="${RED}" ${S(1)}/>` : '')
}
// арбуз: cx, низ y, радиус r
const melon = (cx: number, y: number, r: number) =>
  `<ellipse cx="${cx}" cy="${y - r}" rx="${r * 1.12}" ry="${r}" fill="url(#cc-melon)" ${S(1.3)}/>` +
  [-0.55, 0, 0.55].map(k => `<path d="M${cx + k * r} ${y - 2 * r + 1} q${-k * r * 0.4} ${r} 0 ${2 * r - 2}" fill="none" ${S(1.4, '#22602A')}/>`).join('') +
  `<ellipse cx="${cx - r * 0.4}" cy="${y - r * 1.4}" rx="${r * 0.28}" ry="${r * 0.16}" fill="#FFFFFF" opacity=".45"/>`
// хачапури-лодочка со звёздами над ним (n — сколько звёзд)
const STAR = (x: number, y: number, s = 1, c = 'url(#cc-gold)') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 l1.8 3.9 l4.2 .4 l-3.2 2.8 l1 4.1 l-3.8 -2.2 l-3.8 2.2 l1 -4.1 l-3.2 -2.8 l4.2 -.4z" fill="${c}" ${S(0.9)}/>`
const khach = (n: number) =>
  FOOD_ART.khach.replace(/^<svg\b/, '<svg x="4" y="14" width="56" height="50"') +
  Array.from({ length: n }, (_, i) => STAR(32 + (i - (n - 1) / 2) * 15, 13 - (n === 3 && i === 1 ? 4 : 0), 1.25)).join('')
// город-силуэт: высота h, ширина w
const skyline = (x: number, w: number, h: number, c = '#8CA7C4') => {
  const n = Math.max(3, Math.round(w / 7))
  let d = `M${x} 56`
  for (let i = 0; i < n; i++) { const bh = h * (0.55 + ((i * 37) % 10) / 22), bx = x + (w / n) * i; d += ` V${56 - bh} H${bx + w / n}` }
  return `<path d="${d} V56 Z" fill="${c}" ${S(1.2)}/>`
}
const bomb = (x: number, y: number, h: number, mood = 'happy') => pup(bomboraBody(mood), x, y, h)
const cat = (x: number, y: number, h: number, mood = 'happy') => pup(catBody(mood), x, y, h)
const ruler = (x: number, y: number) => `<path d="M${x} ${y} h14" stroke-dasharray="2 2" ${S(1.6, RED)}/>`

export const ART: Record<string, string> = {
  // ── дороже и дешевле ──
  tag_hi: art('tag_hi', shadow(32, 58, 16) + tagSvg(18, 8, 30, 46, RED) + `<circle cx="50" cy="12" r="5" fill="url(#cc-gold)" ${S(1)}/><circle cx="54" cy="20" r="4" fill="url(#cc-gold)" ${S(1)}/>`),
  tag_lo: art('tag_lo', shadow(32, 58, 12) + tagSvg(20, 36, 24, 20, GREEN)),
  tag_more: art('tag_more', shadow(32, 58, 22) + tagSvg(6, 34, 20, 22, '#E8A23A') + tagSvg(34, 14, 22, 42, RED) + up(52, 2)),
  tag_less: art('tag_less', shadow(32, 58, 22) + tagSvg(6, 14, 22, 42, '#E8A23A') + tagSvg(36, 34, 20, 22, GREEN) + down(52, 18)),
  sc_wine_tea: art('sc_wine_tea', scaleSvg(18, TEA, WINE)),
  sc_tea_wine: art('sc_tea_wine', scaleSvg(-18, TEA, WINE) + `<path d="M8 6 l4 6 M4 12 l6 2" ${S(2, GREEN)}/>`),
  sc_coffee_tea: art('sc_coffee_tea', scaleSvg(-16, CUP, TEA)),
  sc_juice_coffee: art('sc_juice_coffee', scaleSvg(14, CUP, JUICE) + `<path d="M50 4 a4 4 0 1 1 5 3.6 c-1 .5 -1.4 1.2 -1.4 2.4" fill="none" ${S(1.8)}/><circle cx="53.6" cy="13" r="1" fill="${INK}"/>`),
  scale: art('scale', scaleSvg(0, WATER, WATER.replace('#1B5FB0', '#E01A3C'))),
  two_tags: art('two_tags', shadow(32, 58, 22) + tagSvg(4, 16, 22, 38, '#E8A23A') + tagSvg(36, 30, 22, 24, GREEN) + `<path d="M48 10 l-2 14" ${S(2.2)}/><path d="M42 20 l4 5 l4 -4" fill="none" ${S(2.2)}/>`),
  // ── больше, выше, быстрее, красивее ──
  cmp_bigger: art('cmp_bigger', shadow(32, 58, 26) + melon(14, 57, 7) + melon(42, 57, 15) + `<path d="M22 22 h10 m-4 -4 l4 4 l-4 4" fill="none" ${S(2.4, RED)}/>`),
  cmp_smaller: art('cmp_smaller', shadow(32, 58, 26) + melon(20, 57, 15) + melon(52, 57, 7) + `<path d="M40 22 h10 m-4 -4 l4 4 l-4 4" fill="none" ${S(2.4, BLUE)}/>`),
  tw_h3: art('tw_h3', shadow(32, 59, 14) + tower(22, 6, 20)),
  cmp_taller: art('cmp_taller', shadow(32, 59, 24) + tower(8, 3, 18) + tower(36, 6, 18, 'url(#cc-walld)') + up(58, 6)),
  cmp_prettier: art('cmp_prettier', shadow(32, 58, 24) +
    `<path d="M8 44 h12 l-2 12 h-8z" fill="#B9783A" ${S(1.2)}/><path d="M14 44 v-10" ${S(1.6, '#22602A')}/><circle cx="14" cy="32" r="3.6" fill="#F0B6C0" ${S(1)}/>` +
    `<path d="M36 42 h18 l-3 14 h-12z" fill="url(#cc-navy)" ${S(1.2)}/><path d="M45 42 V24 M45 34 q-7 -2 -9 -8 M45 36 q7 -2 9 -9" fill="none" ${S(1.6, '#22602A')}/>` +
    [[45, 18, 'cc-ruby'], [35, 24, 'cc-gold'], [55, 24, 'cc-ruby']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="url(#${c})" ${S(1.1)}/><circle cx="${x}" cy="${y}" r="1.8" fill="#FFE9A6"/>`).join('') +
    `<path d="M26 10 l1.4 4 l4 1.4 l-4 1.4 l-1.4 4 l-1.4 -4 l-4 -1.4 l4 -1.4z" fill="url(#cc-gold)" ${S(0.8)}/>`),
  cmp_faster: art('cmp_faster', shadow(36, 56, 24) +
    `<path d="M14 30 h34 a10 10 0 0 1 10 10 v8 h-44z" fill="url(#cc-ruby)" ${S(1.4)}/><rect x="18" y="34" width="8" height="6" rx="1" fill="url(#cc-glass)" ${S(1)}/><rect x="30" y="34" width="8" height="6" rx="1" fill="url(#cc-glass)" ${S(1)}/><path d="M48 34 h4 a6 6 0 0 1 5 6 h-9z" fill="url(#cc-glass)" ${S(1)}/>` +
    `<circle cx="22" cy="50" r="4" fill="#3B3F46" ${S(1)}/><circle cx="46" cy="50" r="4" fill="#3B3F46" ${S(1)}/><path d="M2 32 h8 M0 40 h10 M4 48 h6" ${S(2, '#8C97A6')}/>`),
  house_tag: art('house_tag', shadow(28, 58, 20) +
    `<path d="M10 32 L26 18 L42 32 V56 H10 Z" fill="url(#cc-wall)" ${S()}/><path d="M6 34 L26 15 L46 34" fill="none" ${S(5)}/><path d="M6 34 L26 15 L46 34" fill="none" ${S(2.8, '#C23A4F')}/>` +
    `<rect x="21" y="42" width="9" height="14" rx="1.5" fill="url(#cc-wood)" ${S(1.1)}/><rect x="13" y="37" width="6" height="6" rx="1" fill="url(#cc-glass)" ${S(1)}/>` +
    `<path d="M46 16 v8" ${S(1.2)}/>` + tagSvg(38, 24, 22, 30, RED)),
  train: art('train', shadow(32, 58, 26) +
    `<path d="M6 22 h40 a12 12 0 0 1 12 12 v14 h-52z" fill="url(#cc-navy)" ${S(1.4)}/><rect x="6" y="40" width="52" height="4" fill="#FFFDF6"/>` +
    [10, 22, 34].map(x => `<rect x="${x}" y="27" width="9" height="8" rx="1.5" fill="url(#cc-glass)" ${S(1)}/>`).join('') + `<path d="M46 27 h3 a7 7 0 0 1 6 8 h-9z" fill="url(#cc-glass)" ${S(1)}/>` +
    `<circle cx="16" cy="51" r="4" fill="#3B3F46" ${S(1)}/><circle cx="30" cy="51" r="4" fill="#3B3F46" ${S(1)}/><circle cx="48" cy="51" r="4" fill="#3B3F46" ${S(1)}/><path d="M2 58 h60" ${S(1.6, '#8C7A5E')}/>`),
  train_bus: art('train_bus', shadow(32, 58, 28) +
    `<path d="M2 18 h30 a8 8 0 0 1 8 8 v8 h-38z" fill="url(#cc-navy)" ${S(1.2)}/><rect x="6" y="22" width="7" height="6" rx="1" fill="url(#cc-glass)" ${S(0.9)}/><rect x="16" y="22" width="7" height="6" rx="1" fill="url(#cc-glass)" ${S(0.9)}/><circle cx="10" cy="36" r="3" fill="#3B3F46"/><circle cx="30" cy="36" r="3" fill="#3B3F46"/>` +
    `<path d="M-2 22 h-4 M-2 28 h-6" ${S(1.6, '#8C97A6')}/>` +
    `<rect x="26" y="40" width="34" height="14" rx="3" fill="url(#cc-gold)" ${S(1.2)}/><rect x="30" y="43" width="7" height="5" rx="1" fill="url(#cc-glass)" ${S(0.9)}/><rect x="40" y="43" width="7" height="5" rx="1" fill="url(#cc-glass)" ${S(0.9)}/><rect x="50" y="43" width="6" height="5" rx="1" fill="url(#cc-glass)" ${S(0.9)}/><circle cx="34" cy="56" r="3" fill="#3B3F46"/><circle cx="52" cy="56" r="3" fill="#3B3F46"/>`),
  // ── города ──
  cities_tb: art('cities_tb', shadow(32, 58, 28) + skyline(4, 34, 40, '#8CA7C4') + skyline(42, 18, 18, '#9CCB86') + `<path d="M40 30 l-3 3 l3 3" fill="none" ${S(2.2, RED)}/>`),
  cities_3: art('cities_3', shadow(32, 58, 28) + skyline(2, 14, 14, '#9CCB86') + skyline(18, 28, 40, '#8CA7C4') + skyline(48, 14, 20, '#F0C47A') + `<path d="M32 12 v-10" ${S(1.6)}/><path d="M32 2 l9 3 l-9 3z" fill="${RED}" ${S(1)}/>`),
  // ── чем я, чем ты ──
  me_short: art('me_short', shadow(32, 58, 20) +
    `<circle cx="26" cy="22" r="10" fill="#E6AE78" ${S()}/><path d="M12 56 c0 -12 6 -19 14 -19 s14 7 14 19z" fill="url(#cc-ruby)" ${S()}/><circle cx="22.5" cy="21" r="1.5" fill="${INK}"/><circle cx="29.5" cy="21" r="1.5" fill="${INK}"/>` +
    `<path d="M40 46 l-8 -4" ${S(2.6)}/><path d="M50 8 V56" ${S(1.6, '#8C7A5E')}/>` + [12, 22, 32, 42, 52].map(y => `<path d="M50 ${y} h5" ${S(1.4, '#8C7A5E')}/>`).join('') + `<path d="M44 12 h12" ${S(2.2, RED)}/>`),
  you_short: art('you_short', shadow(32, 58, 20) +
    `<circle cx="20" cy="24" r="9" fill="#E6AE78" ${S()}/><path d="M6 56 c0 -11 6 -17 14 -17 s14 6 14 17z" fill="url(#cc-navy)" ${S()}/><circle cx="17" cy="23" r="1.4" fill="${INK}"/><circle cx="23" cy="23" r="1.4" fill="${INK}"/>` +
    `<path d="M36 40 h16" ${S(3)}/><path d="M48 34 l6 6 l-6 6" fill="none" ${S(3)}/><path d="M12 14 h16" ${S(2.2, RED)}/>`),
  bomb_cat: art('bomb_cat', shadow(32, 60, 26) + bomb(20, 60, 50) + cat(48, 60, 28) + `<path d="M54 22 q4 -6 0 -10" fill="none" ${S(1.6)}/><path d="M50 18 l4 -6" ${S(1.6)}/>`),
  bomb_cat_tall: art('bomb_cat_tall', shadow(32, 60, 26) + bomb(20, 60, 52, 'cheer') + cat(48, 60, 30) + ruler(10, 8) + ruler(40, 30) + up(58, 8)),
  // ── самый ──
  flag: art('flag', shadow(32, 58, 18) + `<path d="M16 58 h32 l-4 -14 h-24z" fill="url(#cc-gold)" ${S(1.4)}/><path d="M32 44 V8" ${S(2.2)}/><path d="M32 8 l20 6 l-20 6z" fill="url(#cc-ruby)" ${S(1.2)}/>`),
  tw_top: art('tw_top', shadow(32, 59, 28) + tower(4, 3, 14) + tower(22, 6, 18, 'url(#cc-walld)', true) + tower(46, 4, 14)),
  melon_top: art('melon_top', shadow(32, 58, 28) + melon(10, 57, 6) + melon(30, 57, 12) + melon(52, 57, 9) + `<path d="M30 33 v-14" ${S(1.6)}/><path d="M30 19 l9 3 l-9 3z" fill="${RED}" ${S(1)}/>`),
  melon_low: art('melon_low', shadow(32, 58, 28) + melon(14, 57, 12) + melon(36, 57, 9) + melon(54, 57, 5) + `<path d="M54 47 v-14" ${S(1.6)}/><path d="M54 33 l-9 3 l9 3z" fill="${BLUE}" ${S(1)}/>`),
  tag_top: art('tag_top', shadow(32, 58, 26) + tagSvg(2, 36, 16, 20, GREEN) + tagSvg(22, 12, 18, 44, RED) + tagSvg(44, 28, 16, 28, '#E8A23A') + `<path d="M31 12 v-8" ${S(1.6)}/><path d="M31 4 l8 3 l-8 3z" fill="${RED}" ${S(1)}/>`),
  tag_low: art('tag_low', shadow(32, 58, 26) + tagSvg(2, 12, 16, 44, RED) + tagSvg(22, 26, 16, 30, '#E8A23A') + tagSvg(44, 40, 16, 16, GREEN) + `<path d="M52 40 v-12" ${S(1.6)}/><path d="M52 28 l8 3 l-8 3z" fill="${GREEN}" ${S(1)}/>`),
  hotel_top: art('hotel_top', shadow(30, 59, 24) + tower(10, 6, 30, 'url(#cc-wall)') + `<rect x="10" y="4" width="30" height="6" rx="2" fill="url(#cc-ruby)" ${S(1)}/>` +
    [16, 25, 34].map(x => STAR(x, 7, 0.45, '#FFE08A')).join('') + tagSvg(40, 28, 20, 28, RED)),
  // ── хороший, лучше, лучший ──
  kh1: art('kh1', khach(1)),
  kh2: art('kh2', khach(2)),
  kh3: art('kh3', khach(3)),
  khach_best: art('khach_best', khach(0) + `<circle cx="48" cy="16" r="10" fill="url(#cc-gold)" ${S(1.4)}/><path d="M42 24 l-4 12 l6 -3 l3 5 l2 -11 M54 24 l4 12 l-6 -3 l-3 5 l-2 -11" fill="url(#cc-ruby)" ${S(1)}/>` + STAR(48, 16, 0.9, '#FFF6C2') +
    `<path d="M12 10 l1.4 4 l4 1.4 l-4 1.4 l-1.4 4 l-1.4 -4 l-4 -1.4 l4 -1.4z" fill="url(#cc-gold)" ${S(0.8)}/>`),
  // ── погода ──
  cloud_bad: art('cloud_bad', `<path d="M14 34 a10 10 0 0 1 4 -19 a13 13 0 0 1 24 -2 a10 10 0 0 1 8 19 z" fill="url(#cc-cloud)" ${S(1.4)}/>` +
    [18, 28, 38, 46].map((x, i) => `<path d="M${x} ${40 + (i % 2) * 4} l-3 8" ${S(2.2, BLUE)}/>`).join('')),
  cloud_worse: art('cloud_worse', `<path d="M10 32 a11 11 0 0 1 4 -21 a14 14 0 0 1 28 -2 a11 11 0 0 1 10 21 z" fill="url(#cc-storm)" ${S(1.4)}/>` +
    `<path d="M32 34 l-7 12 h7 l-4 12 l12 -16 h-7 l4 -8z" fill="url(#cc-gold)" ${S(1.2)}/>` + [12, 20, 46, 54].map((x, i) => `<path d="M${x} ${38 + (i % 2) * 5} l-3 9" ${S(2.2, BLUE)}/>`).join('') + down(56, 2)),
  sun_tomorrow: art('sun_tomorrow', `<rect x="4" y="26" width="28" height="30" rx="3" fill="url(#cc-paper)" ${S(1.3)}/><rect x="4" y="26" width="28" height="8" rx="2" fill="url(#cc-ruby)" ${S(1.2)}/><path d="M11 22 v8 M25 22 v8" ${S(2)}/><path d="M10 44 h16 m-5 -5 l5 5 l-5 5" fill="none" ${S(2.2, GREEN)}/>` +
    `<circle cx="46" cy="22" r="10" fill="url(#cc-gold)" ${S(1.4)}/>` + Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${(46 + Math.cos(a) * 13).toFixed(1)} ${(22 + Math.sin(a) * 13).toFixed(1)} L${(46 + Math.cos(a) * 17).toFixed(1)} ${(22 + Math.sin(a) * 17).toFixed(1)}" ${S(2, '#E0A21A')}/>` }).join('')),
  // ── нравится больше ──
  tea_like: art('tea_like', shadow(32, 58, 24) + `<g transform="translate(2 18) scale(.55)">${CUP}</g>` + `<g transform="translate(22 4) scale(.85)">${TEA}</g>` + up(58, 8, GREEN) +
    `<path d="M54 30 l1.2 3.4 l3.4 1.2 l-3.4 1.2 l-1.2 3.4 l-1.2 -3.4 l-3.4 -1.2 l3.4 -1.2z" fill="url(#cc-gold)" ${S(0.8)}/>`),
  // ── игры: дома разной высоты, арбузы разного размера (у каждой картинки свой рисунок) ──
  ...Object.fromEntries([2, 3, 4, 5, 6].map(n => [`tw_${n}`, art(`tw_${n}`, shadow(32, 59, 16) + tower(22, n, 20, n % 2 ? 'url(#cc-wall)' : 'url(#cc-walld)'))])),
  ...Object.fromEntries(([['melon_s', 8], ['melon_m', 13], ['melon_l', 20]] as [string, number][]).map(([k, r]) => [k, art(k, shadow(32, 58, r * 1.2) + melon(32, 57, r))])),
  juice: art('juice', shadow(32, 58, 14) + JUICE),
}
