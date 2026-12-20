// Объёмные картинки модуля «Дом и адрес» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Мебель рисуется той же изометрией, что в сцене «Квартира Нино» (furniture.ts): большой стол и маленький стол
// на картинке и в квартире — одна и та же вещь. Остальное — предметы-символы со светом сверху-слева, градиентами,
// бликом и тёплой тенью; id градиентов — с префиксом ch-.
import { DIM, thingSvg } from './furniture'

const KINDS = Object.keys(DIM)

const art = (name: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="ch-${name}"><defs>${DEFS}</defs>${body}</svg>`
const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.36, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 20) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.4" fill="#3A2412" opacity=".22"/>`
const S = (w = 1.4, c = '#3A2412') => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

const DEFS = [
  lin('ch-wall', [[0, '#FFF3DC'], [1, '#EBCF9E']]),
  lin('ch-walld', [[0, '#E8C487'], [1, '#C99A55']]),
  lin('ch-roof', [[0, '#F0506C'], [1, '#A52C41']]),
  lin('ch-wood', [[0, '#E3AE70'], [0.55, '#B9783A'], [1, '#7C4A1E']]),
  lin('ch-glass', [[0, '#DDF1FB'], [1, '#8CCBF2']]),
  lin('ch-steel', [[0, '#FFFFFF'], [0.45, '#D5DBE2'], [1, '#8C97A6']], 1, 1),
  rad('ch-gold', [[0, '#FFF0A8'], [0.55, '#F5B820'], [1, '#B97A0A']]),
  rad('ch-ruby', [[0, '#FF7A8C'], [0.55, '#E01A3C'], [1, '#9C0F28']]),
  rad('ch-navy', [[0, '#7FB2EA'], [0.55, '#1B5FB0'], [1, '#0F3A72']]),
  rad('ch-leaf', [[0, '#9BDB8E'], [0.55, '#3E8E41'], [1, '#22602A']]),
  lin('ch-paper', [[0, '#FFFFFF'], [1, '#EFE6D2']]),
  lin('ch-card', [[0, '#E9BF84'], [1, '#B9803F']]),
  lin('ch-tile', [[0, '#E9F5FB'], [1, '#B6DCEE']]),
].join('')

// многоэтажный дом: этажи окнами; hi — номер подсвеченного этажа снизу (0 — нет)
const block = (hi = 0) => {
  const floors = 5, top = 10, fh = 8.6
  let wins = ''
  for (let f = 0; f < floors; f++) {
    const y = top + 4 + (floors - 1 - f) * fh, on = f + 1 === hi
    if (on) wins += `<rect x="14" y="${y - 1.5}" width="31" height="${fh - 1}" rx="2" fill="#FFD65A" opacity=".55"/>`
    for (const x of [17, 25, 33]) wins += `<rect x="${x}" y="${y}" width="5" height="5" rx="1" fill="${on ? '#FFE9A6' : 'url(#ch-glass)'}" ${S(1)}/>`
  }
  return shadow(32, 59, 22) +
    `<path d="M45 ${top} l8 -4 v48 l-8 4z" fill="url(#ch-walld)" ${S()}/>` +
    `<rect x="13" y="${top}" width="32" height="${floors * fh + 6}" rx="2" fill="url(#ch-wall)" ${S()}/>` +
    `<path d="M13 ${top} l8 -4 h32 l-8 4z" fill="#F7E3BC" ${S()}/>` + wins +
    `<rect x="26" y="${top + floors * fh - 2}" width="7" height="8" rx="1.5" fill="url(#ch-wood)" ${S(1.2)}/>`
}

const HOUSE = shadow(32, 58, 22) +
    `<path d="M14 30 L32 14 L50 30 V54 H14 Z" fill="url(#ch-wall)" ${S()}/><path d="M9 32 L32 11 L55 32" fill="none" stroke="#3A2412" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M9 32 L32 11 L55 32" fill="none" stroke="url(#ch-roof)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="27" y="38" width="10" height="16" rx="2" fill="url(#ch-wood)" ${S(1.2)}/><rect x="17" y="35" width="7" height="7" rx="1" fill="url(#ch-glass)" ${S(1)}/><rect x="40" y="35" width="7" height="7" rx="1" fill="url(#ch-glass)" ${S(1)}/>`

export const ART: Record<string, string> = {
  // жильё
  bina: art('bina', block()),
  sartuli: art('sartuli', block(3) + `<path d="M50 24 l6 4 l-6 4" fill="none" ${S(2.4, '#E01A3C')}/>`),
  sakhli: art('sakhli', HOUSE),
  // «где ты живёшь?» и «я живу» — тот же дом, но с вопросом и с меткой «здесь», чтобы в задании не было трёх одинаковых домиков
  sadTskhovrob: art('sad', `<g transform="translate(-3 5) scale(.88)">${HOUSE}</g>` +
    `<path d="M43 4 h16 a4 4 0 0 1 4 4 v11 a4 4 0 0 1 -4 4 h-9 l-5 5 v-5 h-2 a4 4 0 0 1 -4 -4 v-11 a4 4 0 0 1 4 -4z" fill="url(#ch-navy)" ${S(1.3)}/>` +
    `<path d="M48.5 10.5 a3.4 3.4 0 1 1 4.6 3.2 c-1 .4 -1.6 1 -1.6 2.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="51.5" cy="19.2" r="1.3" fill="#fff"/>`),
  vtskhovrob: art('vts', `<g transform="translate(-3 5) scale(.88)">${HOUSE}</g>` +
    `<path d="M51 27 C45 20 42 16.5 42 12 a9 9 0 0 1 18 0 c0 4.5 -3 8 -9 15z" fill="url(#ch-ruby)" ${S(1.3)}/><circle cx="51" cy="12" r="3.4" fill="#fff"/>`),
  // этажи: тот же дом, подсвечен свой этаж и стрелка к нему
  ...Object.fromEntries([1, 2, 3, 5].map((f) => { const y = 14 + (5 - f) * 8.6 + 2.5; return [`sartuli${f}`, art(`sartuli${f}`, block(f) + `<path d="M62 ${y} h-7 m3 -3.4 l-3.4 3.4 l3.4 3.4" fill="none" ${S(2.6, '#E01A3C')}/>`)] })),
  otakhi: art('otakhi', shadow(32, 58, 24) +
    `<path d="M8 22 L32 10 L56 22 L56 48 L32 60 L8 48 Z" fill="#E7B77C" ${S()}/><path d="M8 22 L32 34 L32 60 L8 48 Z" fill="#FBEBCB" ${S()}/><path d="M32 34 L56 22 L56 48 L32 60 Z" fill="#F3DBB0" ${S()}/>` +
    `<path d="M8 22 L32 10 L56 22 L32 34 Z" fill="none" ${S()}/><path d="M14 33 l10 5 v9 l-10 -5z" fill="url(#ch-glass)" ${S(1)}/><path d="M40 40 l9 -4.5 v12 l-9 4.5z" fill="url(#ch-wood)" ${S(1)}/>`),
  samzareulo: art('samzareulo', shadow(32, 58, 22) +
    `<rect x="12" y="30" width="40" height="24" rx="3" fill="url(#ch-paper)" ${S()}/><rect x="10" y="26" width="44" height="6" rx="2" fill="#D5DBE2" ${S()}/>` +
    `<circle cx="22" cy="29" r="3" fill="#3B3F46"/><circle cx="42" cy="29" r="3" fill="#3B3F46"/><rect x="17" y="37" width="30" height="13" rx="2" fill="#3B3F46" ${S(1.2)}/><rect x="20" y="40" width="24" height="7" rx="1.5" fill="#F5B820" opacity=".55"/>` +
    `<path d="M31 25 c-6 0 -9 -2 -9 -8 h18 c0 6 -3 8 -9 8z" fill="url(#ch-ruby)" ${S()}/><path d="M27 12 q2 -3 0 -6M33 12 q2 -3 0 -6" fill="none" ${S(1.4, '#8C97A6')}/>`),
  sadzinebeli: art('sadzinebeli', thingSvg({ k: 'bed' }, 'sadzinebeli').replace(/^<svg[^>]*>|<\/svg>$/g, '') + `<path d="M48 8 a7 7 0 1 0 6 10 a5.5 5.5 0 1 1 -6 -10z" fill="url(#ch-gold)" ${S(1.2)}/>`),
  abazana: art('abazana', shadow(32, 58, 24) +
    `<path d="M8 32 h48 v6 c0 9 -7 14 -16 14 h-16 c-9 0 -16 -5 -16 -14z" fill="url(#ch-paper)" ${S()}/><rect x="6" y="29" width="52" height="5" rx="2.5" fill="#FFFFFF" ${S()}/>` +
    `<path d="M14 52 l-2 5M50 52 l2 5" ${S(2.4)}/><path d="M14 29 V12 a6 6 0 0 1 12 0" fill="none" ${S(2.6, '#8C97A6')}/>` +
    `<circle cx="22" cy="25" r="4" fill="url(#ch-tile)" ${S(1)}/><circle cx="31" cy="22" r="5" fill="url(#ch-tile)" ${S(1)}/><circle cx="40" cy="25" r="3.5" fill="url(#ch-tile)" ${S(1)}/>`),
  // адрес
  misamarti: art('misamarti', shadow(32, 58, 22) +
    `<rect x="8" y="22" width="48" height="32" rx="3" fill="url(#ch-paper)" ${S()}/><path d="M8 24 L32 40 L56 24" fill="none" ${S()}/>` +
    `<path d="M14 46 h16M14 50 h10" ${S(1.6, '#8C7A5E')}/><path d="M44 4 c-7 0 -11 5 -11 10 c0 8 11 18 11 18 s11 -10 11 -18 c0 -5 -4 -10 -11 -10z" fill="url(#ch-ruby)" ${S()}/><circle cx="44" cy="14" r="4" fill="#FFFDF6" ${S(1)}/>`),
  kucha: art('kucha', shadow(32, 60, 14) +
    `<rect x="30" y="26" width="4" height="32" fill="url(#ch-steel)" ${S(1.2)}/><rect x="6" y="10" width="52" height="20" rx="4" fill="url(#ch-navy)" ${S()}/>` +
    `<rect x="9" y="13" width="46" height="14" rx="2.5" fill="none" ${S(1.4, '#FFFFFF')}/><path d="M15 20 h34" ${S(2.6, '#FFFFFF')}/>`),
  nomeri: art('nomeri', shadow(32, 58, 18) +
    `<rect x="12" y="12" width="40" height="40" rx="8" fill="url(#ch-navy)" ${S()}/><rect x="16" y="16" width="32" height="32" rx="5" fill="none" ${S(1.6, '#FFFFFF')}/>` +
    `<text x="32" y="40" text-anchor="middle" font-size="22" font-weight="800" font-family="system-ui, sans-serif" fill="#FFFFFF">12</text>`),
  kari: art('kari', shadow(32, 60, 18) +
    `<rect x="16" y="6" width="32" height="52" rx="3" fill="url(#ch-wood)" ${S()}/><rect x="21" y="11" width="22" height="18" rx="2" fill="none" ${S(1.2, '#6A3F18')}/><rect x="21" y="33" width="22" height="20" rx="2" fill="none" ${S(1.2, '#6A3F18')}/>` +
    `<circle cx="41" cy="31" r="2.6" fill="url(#ch-gold)" ${S(1)}/>`),
  panjara: art('panjara', shadow(32, 58, 22) +
    `<rect x="10" y="10" width="44" height="42" rx="3" fill="#FFFDF6" ${S()}/><rect x="14" y="14" width="36" height="34" rx="2" fill="url(#ch-glass)" ${S(1.2)}/>` +
    `<path d="M32 14 V48 M14 31 H50" ${S(2.2, '#FFFDF6')}/><path d="M17 24 l6 -6 M17 30 l12 -12" ${S(1.6, '#FFFFFF')} opacity=".8"/><rect x="8" y="50" width="48" height="5" rx="2" fill="url(#ch-wall)" ${S()}/>`),
  lifti: art('lifti', shadow(32, 60, 20) +
    `<rect x="10" y="6" width="44" height="52" rx="3" fill="url(#ch-steel)" ${S()}/><rect x="14" y="14" width="17" height="42" fill="#C9D3DE" ${S(1.2)}/><rect x="33" y="14" width="17" height="42" fill="#C9D3DE" ${S(1.2)}/>` +
    `<rect x="24" y="7.5" width="16" height="5" rx="1.5" fill="#1F2126"/><path d="M28 11.5 l2 -2.4 l2 2.4M34 9 l2 2.4 l2 -2.4" ${S(1, '#FFD65A')}/>`),
  gasaghebi: art('gasaghebi', shadow(32, 58, 18) +
    `<circle cx="20" cy="30" r="11" fill="url(#ch-gold)" ${S()}/><circle cx="20" cy="30" r="4.5" fill="#FFFDF6" ${S(1.2)}/>` +
    `<path d="M30 28 h24 v5 h-4 v6 h-5 v-6 h-3 v4 h-5 v-4 h-7z" fill="url(#ch-gold)" ${S()}/>`),
  kurieri: art('kurieri', shadow(32, 58, 22) +
    `<path d="M10 24 L32 14 L54 24 L32 34 Z" fill="#E9C48E" ${S()}/><path d="M10 24 L32 34 V56 L10 46 Z" fill="url(#ch-card)" ${S()}/><path d="M32 34 L54 24 V46 L32 56 Z" fill="#A9703A" ${S()}/>` +
    `<path d="M21 19 L43 29 V35" fill="none" ${S(3.2, '#F5E6C8')}/><rect x="14" y="36" width="10" height="7" rx="1" transform="skewY(25)" fill="#FFFDF6" ${S(1)}/>`),
  domofon: art('domofon', shadow(32, 60, 16) +
    `<rect x="16" y="4" width="32" height="54" rx="6" fill="url(#ch-steel)" ${S()}/><rect x="21" y="9" width="22" height="9" rx="2" fill="#1F2126"/><text x="32" y="16.5" text-anchor="middle" font-size="7" font-weight="700" font-family="system-ui, sans-serif" fill="#7CF0A0">12</text>` +
    [0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<circle cx="${24 + c * 8}" cy="${25 + r * 8}" r="3" fill="#FFFDF6" ${S(1)}/>`)).join('') +
    `<circle cx="32" cy="51" r="4" fill="url(#ch-leaf)" ${S(1.2)}/>`),
  // какой?
  didi: art('didi', shadow(30, 58, 24) + `<path d="M8 26 L30 16 L52 26 L30 36 Z" fill="#E9C48E" ${S()}/><path d="M8 26 L30 36 V58 L8 48 Z" fill="url(#ch-card)" ${S()}/><path d="M30 36 L52 26 V48 L30 58 Z" fill="#A9703A" ${S()}/><path d="M44 6 l8 0 l0 8 M52 6 l-9 9" fill="none" ${S(2.6, '#E01A3C')}/>`),
  patara: art('patara', shadow(32, 56, 10) + `<path d="M22 42 L32 37 L42 42 L32 47 Z" fill="#E9C48E" ${S()}/><path d="M22 42 L32 47 V57 L22 52 Z" fill="url(#ch-card)" ${S()}/><path d="M32 47 L42 42 V52 L32 57 Z" fill="#A9703A" ${S()}/><path d="M50 18 l-6 0 l0 -6 M44 18 l7 -7" fill="none" ${S(2.6, '#1B5FB0')}/>`),
  akhali: art('akhali', thingSvg({ k: 'chair' }, 'akhali').replace(/^<svg[^>]*>|<\/svg>$/g, '') + `<path d="M50 6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2z" fill="url(#ch-gold)" ${S(1)}/><path d="M12 12 l1.2 3.4 l3.4 1.2 l-3.4 1.2 l-1.2 3.4 l-1.2 -3.4 l-3.4 -1.2 l3.4 -1.2z" fill="#FFE9A6" ${S(0.8)}/>`),
  dzveli: art('dzveli', thingSvg({ k: 'chair', old: true }, 'dzveli').replace(/^<svg[^>]*>|<\/svg>$/g, '') + `<path d="M46 10 q4 -4 8 0 q-4 4 -8 0z M48 18 q3 -3 6 0 q-3 3 -6 0z" fill="#CFC3A8" ${S(0.8, '#8C7A5E')}/>`),
  lamazi: art('lamazi', shadow(32, 58, 14) +
    `<path d="M24 40 h16 l-2 16 h-12z" fill="url(#ch-navy)" ${S()}/><path d="M32 40 V24 M32 32 q-8 -2 -10 -8 M32 34 q8 -2 10 -9" fill="none" ${S(1.8, '#22602A')}/>` +
    [[32, 16, 'ch-ruby'], [21, 22, 'ch-gold'], [43, 22, 'ch-ruby']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="url(#${c})" ${S(1.2)}/><circle cx="${x}" cy="${y}" r="2.2" fill="#FFE9A6"/>`).join('')),
  rogori: art('rogori', shadow(32, 58, 20) +
    `<circle cx="18" cy="46" r="8" fill="url(#ch-ruby)" ${S()}/><rect x="28" y="38" width="16" height="16" rx="2" fill="url(#ch-navy)" ${S()}/><path d="M48 54 l6 -12 l6 12z" fill="url(#ch-gold)" ${S()}/>` +
    `<path d="M24 16 a8 8 0 1 1 11 7.4 c-2 1 -3 2.6 -3 5" fill="none" ${S(3.4)}/><circle cx="32" cy="34" r="2.2" fill="#3A2412"/>`),
  chemi: art('chemi', shadow(32, 58, 18) +
    `<circle cx="32" cy="22" r="11" fill="#E6AE78" ${S()}/><path d="M16 56 c0 -12 7 -19 16 -19 s16 7 16 19z" fill="url(#ch-ruby)" ${S()}/>` +
    `<path d="M48 18 l-8 10" ${S(2.6)}/><path d="M38 26 l1 4 l4 -1" fill="none" ${S(2.4)}/><circle cx="28" cy="21" r="1.6" fill="#3A2412"/><circle cx="36" cy="21" r="1.6" fill="#3A2412"/>`),
  sheni: art('sheni', shadow(32, 58, 18) +
    `<circle cx="22" cy="22" r="10" fill="#E6AE78" ${S()}/><path d="M8 56 c0 -11 6 -18 14 -18 s14 7 14 18z" fill="url(#ch-navy)" ${S()}/>` +
    `<path d="M34 42 h18" ${S(3)}/><path d="M48 36 l6 6 l-6 6" fill="none" ${S(3)}/><circle cx="19" cy="21" r="1.5" fill="#3A2412"/><circle cx="26" cy="21" r="1.5" fill="#3A2412"/>`),
  // мебель — как в квартире: f_<вещь>, маленькая f_<вещь>_s, старая …_o
  ...Object.fromEntries(KINDS.flatMap(k => [false, true].flatMap(small => [false, true].map(old => {
    const key = `f_${k}${small ? '_s' : ''}${old ? '_o' : ''}`
    return [key, thingSvg({ k, big: !small, old }, key)]
  })))),
}
