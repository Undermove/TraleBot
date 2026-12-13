// Места «По городу» объёмом, как еда (foodArt.ts): свет сверху-слева, градиенты, блики, тень под предметом.
// Каждое место узнаётся по своей вещи даже размером с ноготь (вывеска-кружок на карте такси ~20px):
// банк — сейф и деньги, музей — амфора и картина за канатом, парк — деревья и скамейка, рынок — горка фруктов,
// кафе — красный полосатый навес и столик с чашкой, аптека — зелёный крест. У соседей разный главный цвет.
// Эмодзи и надписей нет. id градиентов с префиксом pa-<место>-.
import { art, lin, rad, shadow } from './foodArt'

const star = (cx: number, cy: number, R: number) => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.45 : R
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`
  })
  return `M${p.join(' L')} Z`
}
// полосатый навес с фестонами: полосы a/b по очереди, каждая книзу закругляется
const awning = (x0: number, x1: number, y: number, h: number, n: number, a: string, b: string, edge: string) => {
  const w = (x1 - x0) / n
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + i * w
    return `<path d="M${x} ${y} h${w} v${h} a${w / 2} ${w / 2 * 0.8} 0 0 1 ${-w} 0 Z" fill="${i % 2 ? b : a}" stroke="${edge}" stroke-width="1"/>`
  }).join('') + `<rect x="${x0 - 1.5}" y="${y - 3}" width="${x1 - x0 + 3}" height="4" rx="2" fill="#6A3E1C" stroke="#3E2210" stroke-width=".8"/>`
}

export const PLACE_ART: Record<string, string> = {
  // кафе: кремовый фасад под красно-белым навесом, витрина, дверь; впереди столик с чашкой и венский стул
  cafe: art('cafe',
    lin('pa-cf-wall', [[0, '#FFF6E2'], [1, '#E6D2AC']]) +
    lin('pa-cf-glass', [[0, '#D6EEF8'], [1, '#7FB0C8']]) +
    lin('pa-cf-door', [[0, '#9A6A40'], [1, '#4E2E16']]) +
    lin('pa-cf-cup', [[0, '#FFFFFF'], [1, '#D9CFBE']], 1, 0),
    shadow(32, 59, 28) +
    `<rect x="7" y="14" width="50" height="43" rx="1.5" fill="url(#pa-cf-wall)" stroke="#8A6A40" stroke-width="1.2"/>` +
    `<rect x="11" y="25" width="26" height="19" rx="1.5" fill="url(#pa-cf-glass)" stroke="#5A4430" stroke-width="1.3"/>` +
    `<path d="M24 25v19M11 34.5h26" stroke="#5A4430" stroke-width="1"/><path d="M14 41l7-13M27 41l6-11" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>` +
    `<rect x="42" y="27" width="11" height="30" rx="1" fill="url(#pa-cf-door)" stroke="#3A200C" stroke-width="1.2"/>` +
    `<rect x="44.5" y="30" width="6" height="9" rx="1" fill="#CFE8F4" opacity=".85"/><circle cx="51" cy="44" r="1.2" fill="#F5C84A"/>` +
    awning(6, 58, 8, 11, 7, '#E0283E', '#FFF8EC', '#8A1020') +
    // столик и чашка с паром
    `<path d="M21 47.5v8.5M15 57h12" stroke="#2E2A26" stroke-width="2" stroke-linecap="round"/>` +
    `<ellipse cx="21" cy="47" rx="11" ry="2.8" fill="#F4EFE4" stroke="#2E2A26" stroke-width="1.2"/>` +
    `<ellipse cx="21" cy="45.5" rx="6" ry="1.4" fill="#E4DACA" stroke="#9D8F76" stroke-width=".7"/>` +
    `<path d="M16.5 37.5h9c0 5-1.8 8-4.5 8s-4.5-3-4.5-8z" fill="url(#pa-cf-cup)" stroke="#8A7A62" stroke-width="1"/>` +
    `<ellipse cx="21" cy="37.6" rx="4.5" ry="1.1" fill="#7A4420"/><path d="M25.5 39c2.5 0 2.5 3.5-.3 3.5" stroke="#8A7A62" stroke-width="1.1"/>` +
    `<path d="M19 35c-1.5-2 1.5-3 0-5.5M23 35c-1.5-2 1.5-3 0-5.5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".95"/>` +
    // стул
    `<path d="M33 57V47h6.5V57M33 47v-6.5q3.2-3 6.5 0V47" stroke="#2E2A26" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M31.5 47h9.5" stroke="#2E2A26" stroke-width="2.2" stroke-linecap="round"/>`),

  // аптека: белая табличка с большим зелёным крестом, коричневый пузырёк и красно-белая капсула
  pharmacy: art('pharmacy',
    lin('pa-ph-sign', [[0, '#FFFFFF'], [1, '#DDEBE1']]) +
    rad('pa-ph-cross', [[0, '#9AF29A'], [0.5, '#2DB64C'], [1, '#12752A']], 0.35, 0.3, 0.85) +
    lin('pa-ph-bottle', [[0, '#E9A458'], [0.5, '#B8621C'], [1, '#6E330A']], 1, 0) +
    lin('pa-ph-red', [[0, '#FF6A7A'], [1, '#B8102A']]) +
    lin('pa-ph-white', [[0, '#FFFFFF'], [1, '#D8D2C8']]),
    shadow(32, 59, 27) +
    `<rect x="5" y="3" width="42" height="42" rx="9" fill="url(#pa-ph-sign)" stroke="#3E5E46" stroke-width="1.3"/>` +
    `<path d="M19.5 8H32.5V17.5H42V30.5H32.5V40H19.5V30.5H10V17.5H19.5Z" fill="url(#pa-ph-cross)" stroke="#0C5A1E" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M21.5 10.5V19.5H12.5" stroke="#D8FFD0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` +
    // пузырёк
    `<rect x="43" y="28" width="12" height="5" rx="1.2" fill="#FFFFFF" stroke="#7A6E5E" stroke-width="1"/>` +
    `<path d="M45 33h8v2.5c3.5 1 5 3 5 6V55q0 3-3 3H43q-3 0-3-3V41.5c0-3 1.5-5 5-6z" fill="url(#pa-ph-bottle)" stroke="#4E2406" stroke-width="1.2"/>` +
    `<rect x="42" y="43" width="14" height="9" rx="1" fill="#FFF8EA" stroke="#9A8A6E" stroke-width=".7"/>` +
    `<path d="M49 44.8v5.4M46.3 47.5h5.4" stroke="#2DB64C" stroke-width="2"/>` +
    `<path d="M42.5 39c-.6 4-.6 10 0 15" stroke="#FFD9A8" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>` +
    // капсула
    `<g transform="rotate(-28 18 52)"><path d="M18 46.5H10.5a5.5 5.5 0 0 0 0 11H18Z" fill="url(#pa-ph-red)" stroke="#6E0A18" stroke-width="1.1"/>` +
    `<path d="M18 46.5h7.5a5.5 5.5 0 0 1 0 11H18Z" fill="url(#pa-ph-white)" stroke="#6E0A18" stroke-width="1.1"/>` +
    `<path d="M9 49h7" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity=".75"/></g>`),

  // банк: стальной сейф с золотым штурвалом, впереди пачка лари в банковской ленте и стопка монет
  bank: art('bank',
    lin('pa-bk-steel', [[0, '#B9C8D8'], [0.5, '#7890AA'], [1, '#41566E']], 1, 1) +
    lin('pa-bk-door', [[0, '#D8E2EC'], [1, '#8CA0B6']], 1, 1) +
    rad('pa-bk-dial', [[0, '#FFF3C4'], [0.55, '#F2C14A'], [1, '#A8740E']], 0.38, 0.32, 0.8) +
    lin('pa-bk-cash', [[0, '#C4EAAE'], [1, '#4E9A44']]) +
    lin('pa-bk-coin', [[0, '#FFE58A'], [0.6, '#F5B820'], [1, '#B07A08']], 1, 0),
    shadow(32, 59, 28) +
    `<rect x="13" y="49" width="7" height="6" rx="1.5" fill="#2E3E50"/><rect x="40" y="49" width="7" height="6" rx="1.5" fill="#2E3E50"/>` +
    `<rect x="8" y="4" width="44" height="47" rx="6" fill="url(#pa-bk-steel)" stroke="#24333F" stroke-width="1.4"/>` +
    `<rect x="12.5" y="8.5" width="35" height="38" rx="3.5" fill="url(#pa-bk-door)" stroke="#34475B" stroke-width="1.2"/>` +
    `<rect x="9.5" y="13" width="4" height="7" rx="1" fill="#2E3E50"/><rect x="9.5" y="34" width="4" height="7" rx="1" fill="#2E3E50"/>` +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6, c = Math.cos(a), s = Math.sin(a)
      return `<path d="M${(29 + 11 * c).toFixed(1)} ${(26 + 11 * s).toFixed(1)}L${(29 + 13 * c).toFixed(1)} ${(26 + 13 * s).toFixed(1)}" stroke="#34475B" stroke-width="1.2" stroke-linecap="round"/>`
    }).join('') +
    `<circle cx="29" cy="26" r="9.5" fill="url(#pa-bk-dial)" stroke="#7A5208" stroke-width="1.3"/>` +
    `<path d="M29 18.5v15M22.5 22.2l13 7.6M22.5 29.8l13-7.6" stroke="#7A5208" stroke-width="2.2" stroke-linecap="round"/>` +
    `<circle cx="29" cy="26" r="3" fill="#8A5E0A" stroke="#5A3C04" stroke-width=".8"/><path d="M23 21.5a8 8 0 0 1 6-3" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>` +
    `<rect x="41" y="18" width="4" height="16" rx="2" fill="#2E3E50"/>` +
    `<path d="M12 7H40" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>` +
    // пачка купюр
    `<g transform="rotate(-8 17 50)"><rect x="3" y="43" width="28" height="13" rx="2" fill="url(#pa-bk-cash)" stroke="#2A6426" stroke-width="1.2"/>` +
    `<path d="M4 53.5h26M4 50.8h26" stroke="#2A6426" stroke-width=".8" opacity=".55"/>` +
    `<ellipse cx="24.5" cy="47.5" rx="3.6" ry="2.4" fill="#A6DA8C" stroke="#2A6426" stroke-width=".9"/><circle cx="8" cy="47.5" r="1.4" fill="#2A6426" opacity=".6"/>` +
    `<rect x="13" y="42.4" width="5.5" height="14.2" rx=".8" fill="#FFF6D8" stroke="#A8925A" stroke-width=".8"/></g>` +
    // стопка монет
    [55, 51, 47, 43].map((y) =>
      `<path d="M41 ${y}v3.5a8.5 2.8 0 0 0 17 0V${y}" fill="url(#pa-bk-coin)" stroke="#7A5206" stroke-width="1"/><ellipse cx="49.5" cy="${y}" rx="8.5" ry="2.8" fill="#FFD84A" stroke="#7A5206" stroke-width="1"/>`).join('') +
    `<ellipse cx="49.5" cy="43" rx="5" ry="1.5" stroke="#C8900E" stroke-width=".9"/><path d="M44 42.3q3-1.3 6-1.2" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".8"/>`),

  // гостиница: кровать с белой подушкой и синим одеялом, над ней три звезды
  hotel: art('hotel',
    lin('pa-ht-wood', [[0, '#C98B52'], [1, '#7A4A22']]) +
    lin('pa-ht-blanket', [[0, '#6AA4E4'], [1, '#1B4F96']]) +
    lin('pa-ht-sheet', [[0, '#FFFFFF'], [1, '#DCD5C8']]) +
    rad('pa-ht-star', [[0, '#FFF3B0'], [0.6, '#F5B820'], [1, '#B07A08']], 0.4, 0.35, 0.8),
    shadow(32, 59, 28) +
    `<path d="${star(20, 10, 6.5)}" fill="url(#pa-ht-star)" stroke="#8A5A04" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="${star(32, 7.5, 7)}" fill="url(#pa-ht-star)" stroke="#8A5A04" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="${star(44, 10, 6.5)}" fill="url(#pa-ht-star)" stroke="#8A5A04" stroke-width="1.1" stroke-linejoin="round"/>` +
    // изголовье и изножье
    `<path d="M4 56V28q0-8 8-8h1q2 0 2 2v34z" fill="url(#pa-ht-wood)" stroke="#4E2C12" stroke-width="1.2"/>` +
    `<path d="M7 27q0-4 4-4" stroke="#F0C08A" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>` +
    `<rect x="54" y="36" width="7" height="20" rx="2" fill="url(#pa-ht-wood)" stroke="#4E2C12" stroke-width="1.2"/>` +
    `<rect x="13" y="45" width="43" height="5" rx="1" fill="url(#pa-ht-wood)" stroke="#4E2C12" stroke-width="1"/>` +
    `<path d="M15 50v6M52 50v6" stroke="#4E2C12" stroke-width="2.4" stroke-linecap="round"/>` +
    // матрас, подушка, одеяло
    `<rect x="14" y="37" width="41" height="9" rx="2" fill="url(#pa-ht-sheet)" stroke="#8A8070" stroke-width="1"/>` +
    `<path d="M17 30q-1-5 4-5h8q5 0 4 5.5 0 5-4 5h-8q-5 0-4-5.5z" fill="url(#pa-ht-sheet)" stroke="#8A8070" stroke-width="1.1"/>` +
    `<path d="M19 28.5q2-1.5 5-1.5" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>` +
    `<path d="M32 31.5h20q4 0 4 4V46H30v-10q0-4.5 2-4.5z" fill="url(#pa-ht-blanket)" stroke="#123A70" stroke-width="1.2"/>` +
    `<path d="M31 35.5h24" stroke="#FFFFFF" stroke-width="2.2" opacity=".9"/><path d="M38 40.5q8 1.5 15 0" stroke="#A8CBF0" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`),

  // музей: картина в золотой раме, амфора на мраморном постаменте, бархатный канат на столбиках
  museum: art('museum',
    lin('pa-ms-frame', [[0, '#FFE08A'], [0.5, '#D9A21E'], [1, '#8A5E08']], 1, 1) +
    lin('pa-ms-sky', [[0, '#9FD0F0'], [1, '#EAF5FB']]) +
    rad('pa-ms-amph', [[0, '#F8B888'], [0.55, '#C8642C'], [1, '#6E2C10']], 0.35, 0.3, 0.85) +
    lin('pa-ms-marble', [[0, '#FFFFFF'], [0.6, '#EAE4D8'], [1, '#BDB29C']], 1, 0) +
    lin('pa-ms-brass', [[0, '#FFE8A0'], [1, '#A8740E']], 1, 0),
    shadow(33, 59, 28) +
    // картина
    `<rect x="2.5" y="4" width="30" height="25" rx="1.5" fill="url(#pa-ms-frame)" stroke="#6E4A06" stroke-width="1.2"/>` +
    `<rect x="7" y="8.5" width="21" height="16" fill="url(#pa-ms-sky)" stroke="#6E4A06" stroke-width=".9"/>` +
    `<path d="M7 24.5V19q5-6 10-1.5 4.5-4 11-.5v7.5z" fill="#5FA046"/><path d="M7 24.5v-2.5q8-3 21 0v2.5z" fill="#3E7A2A"/><circle cx="23" cy="12.5" r="2.4" fill="#F5B820"/>` +
    `<path d="M4.5 6h25" stroke="#FFF4C8" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>` +
    // столбики и канат
    `<path d="M7 41v14M27 41v14" stroke="url(#pa-ms-brass)" stroke-width="3" stroke-linecap="round"/>` +
    `<ellipse cx="7" cy="56" rx="3.6" ry="1.3" fill="#8A5E08"/><ellipse cx="27" cy="56" rx="3.6" ry="1.3" fill="#8A5E08"/>` +
    `<path d="M7 42q10 11 20 0" stroke="#9A0E28" stroke-width="3.4" stroke-linecap="round"/><path d="M8.5 43.5q8.5 8.5 17 0" stroke="#F0607A" stroke-width="1" stroke-linecap="round" opacity=".7"/>` +
    `<circle cx="7" cy="40.5" r="2.4" fill="#F5C84A" stroke="#8A5E08" stroke-width=".9"/><circle cx="27" cy="40.5" r="2.4" fill="#F5C84A" stroke="#8A5E08" stroke-width=".9"/>` +
    // постамент
    `<path d="M35 41h22v16H35z" fill="url(#pa-ms-marble)" stroke="#8C8270" stroke-width="1.2"/>` +
    `<rect x="33" y="37.5" width="26" height="4" rx="1" fill="#F6F2EA" stroke="#8C8270" stroke-width="1.1"/>` +
    `<path d="M38 45v9" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>` +
    // амфора
    `<path d="M41.5 6h9v2.5c0 1.6-1 2.6-1 4.2C56.5 15.5 59 22 57 28c-1.6 4.4-5.6 7.6-8.6 9.5h-4.8c-3-1.9-7-5.1-8.6-9.5-2-6 .5-12.5 7.5-15.3 0-1.6-1-2.6-1-4.2z" fill="url(#pa-ms-amph)" stroke="#5A220A" stroke-width="1.3"/>` +
    `<path d="M42.6 13.5c-5-2.5-7 4.5-3.5 7.5M49.4 13.5c5-2.5 7 4.5 3.5 7.5" stroke="#5A220A" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M36.2 23.5q9.8 3.4 19.6 0" stroke="#2A1206" stroke-width="2.6"/><path d="M37 27.5q9 2.8 18 0" stroke="#2A1206" stroke-width="1"/>` +
    [39.5, 43.5, 47.5, 51.5].map((x) => `<circle cx="${x}" cy="${x === 39.5 || x === 51.5 ? 20.2 : 21}" r=".9" fill="#2A1206"/>`).join('') +
    `<path d="M40 18c-1.6 3-1.4 7 .5 10.5" stroke="#FFE0C4" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>`),

  // вокзал: красная электричка в лоб с фарами, под ней рельсы и шпалы уходят вдаль
  station: art('station',
    rad('pa-st-body', [[0, '#FF7A7A'], [0.6, '#C8283A'], [1, '#6E0A18']], 0.35, 0.25, 0.9) +
    lin('pa-st-glass', [[0, '#6A8CAE'], [1, '#18263A']]) +
    rad('pa-st-lamp', [[0, '#FFFFFF'], [0.5, '#FFE27A'], [1, '#E0A010']], 0.4, 0.4, 0.7),
    shadow(32, 59, 26) +
    // рельсы
    [[58, 3], [53, 2.6], [49, 2.2], [46, 1.8]].map(([y, w]) =>
      `<path d="M${32 - (y - 36) * 1.1} ${y}H${32 + (y - 36) * 1.1}" stroke="#7A4E2A" stroke-width="${w}" stroke-linecap="round"/>`).join('') +
    `<path d="M14 60L26 44M50 60L38 44" stroke="#5A6068" stroke-width="2.4" stroke-linecap="round"/>` +
    // поезд
    `<path d="M15 47V20C15 10 21 4 32 4s17 6 17 16v27q0 3-3 3H18q-3 0-3-3z" fill="url(#pa-st-body)" stroke="#4E0610" stroke-width="1.4"/>` +
    `<path d="M15 33h34v5H15z" fill="#FFF3DC" stroke="#4E0610" stroke-width=".9"/>` +
    `<path d="M19.5 13c2-4 6-5.5 12.5-5.5S42.5 9 44.5 13v12h-25z" fill="url(#pa-st-glass)" stroke="#101A28" stroke-width="1.2"/>` +
    `<path d="M23 23l7-12M29 23l5-9" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><path d="M32 25l-5-4" stroke="#101A28" stroke-width="1.2" stroke-linecap="round"/>` +
    `<circle cx="22.5" cy="43" r="3.4" fill="url(#pa-st-lamp)" stroke="#6E4A06" stroke-width="1"/><circle cx="41.5" cy="43" r="3.4" fill="url(#pa-st-lamp)" stroke="#6E4A06" stroke-width="1"/>` +
    `<rect x="28" y="41" width="8" height="4" rx="1" fill="#2A1A1A"/>` +
    `<rect x="21" y="50" width="22" height="3.5" rx="1" fill="#2A2A2E"/>` +
    `<circle cx="32" cy="3.6" r="1.8" fill="url(#pa-st-lamp)" stroke="#6E4A06" stroke-width=".7"/>` +
    `<path d="M18.5 30V20c0-5 2-8.5 6-10.5" stroke="#FFB0B0" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`),

  // парк: два пышных дерева, газон с цветами, дорожка и деревянная скамейка
  park: art('park',
    rad('pa-pk-tree', [[0, '#C2E886'], [0.55, '#5FA83C'], [1, '#2A641C']], 0.35, 0.3, 0.85) +
    rad('pa-pk-tree2', [[0, '#A8DC96'], [0.55, '#3E9450'], [1, '#1E5A2C']], 0.35, 0.3, 0.85) +
    lin('pa-pk-grass', [[0, '#A8DA74'], [1, '#5C9A3A']]) +
    lin('pa-pk-wood', [[0, '#E0A464'], [1, '#8A5226']]),
    shadow(32, 59, 29) +
    `<path d="M2 45q30-12 60 0v10q-30 8-60 0z" fill="url(#pa-pk-grass)" stroke="#3A7426" stroke-width="1.1"/>` +
    `<path d="M27 41h6c4 6-2 11 9 18H20c7-7 3-12 7-18z" fill="#F0E0B8" stroke="#B89B62" stroke-width=".9"/>` +
    // дерево сзади справа
    `<path d="M46 26v16" stroke="#6A4020" stroke-width="3.4" stroke-linecap="round"/>` +
    `<path d="M37 21c-1-7 4-12 10-11 6-1 11 4 10 10 2 6-3 10-9 9-5 2-11-1-11-8z" fill="url(#pa-pk-tree2)" stroke="#1A4A22" stroke-width="1.2"/>` +
    // дерево слева
    `<path d="M17 30v16" stroke="#6A4020" stroke-width="4" stroke-linecap="round"/><path d="M17 38l-4-4M17 36l4-3" stroke="#6A4020" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M5 25C1 19 5 11 11 11c1-7 11-9 15-3 6 0 9 7 6 12 3 6-2 12-8 11-4 3-11 3-14-1-4 1-7-2-5-5z" fill="url(#pa-pk-tree)" stroke="#20501A" stroke-width="1.3"/>` +
    `<path d="M10 17q2-4 7-4" stroke="#E6FFC0" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
    [[9, 52, '#E0283E'], [13, 55, '#F5B820'], [56, 50, '#F5B820'], [24, 48, '#FFFFFF']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${c}"/>`).join('') +
    // скамейка
    `<rect x="36" y="38" width="24" height="3" rx="1" fill="url(#pa-pk-wood)" stroke="#5A3416" stroke-width=".9"/>` +
    `<rect x="36" y="42.3" width="24" height="3" rx="1" fill="url(#pa-pk-wood)" stroke="#5A3416" stroke-width=".9"/>` +
    `<path d="M34 48h28l-1.5 3H35.5z" fill="url(#pa-pk-wood)" stroke="#5A3416" stroke-width="1"/>` +
    `<path d="M38 45.5V48M58 45.5V48M37.5 51v6M58.5 51v6" stroke="#26221E" stroke-width="2.2" stroke-linecap="round"/>`),

  // рынок: прилавок под зелёно-белым навесом, на ящике горка: зелень, апельсины, гранаты, впереди арбуз
  bazaar: art('bazaar',
    lin('pa-bz-wood', [[0, '#D9A066'], [1, '#7A4A22']]) +
    rad('pa-bz-orange', [[0, '#FFD08A'], [0.55, '#F28A1E'], [1, '#A84E06']], 0.35, 0.3, 0.85) +
    rad('pa-bz-pom', [[0, '#FF7A80'], [0.55, '#C8162E'], [1, '#6A0716']], 0.35, 0.3, 0.85) +
    rad('pa-bz-herb', [[0, '#B8EA82'], [0.6, '#4EA03A'], [1, '#22601A']], 0.4, 0.3, 0.85),
    shadow(32, 59, 29) +
    `<path d="M7.5 18v38M56.5 18v38" stroke="#6A3E1C" stroke-width="3" stroke-linecap="round"/>` +
    awning(4, 60, 6, 9, 7, '#2E9A48', '#FFF8EC', '#14582A') +
    `<rect x="4" y="40" width="56" height="16" rx="2" fill="url(#pa-bz-wood)" stroke="#4E2C12" stroke-width="1.2"/>` +
    `<path d="M5 45.5h54M5 51h54" stroke="#5A3416" stroke-width=".9" opacity=".55"/><path d="M5 41.5h54" stroke="#F0C08A" stroke-width="1.2" opacity=".8"/>` +
    // зелень пучками
    [[9, -18], [13, 0], [17, 16]].map(([x, r]) =>
      `<path d="M${x} 41c-4-6-4-14 0-19 4 5 4 13 0 19z" fill="url(#pa-bz-herb)" stroke="#1E5216" stroke-width="1" transform="rotate(${r} ${x} 41)"/>`).join('') +
    `<path d="M10 38.5h7" stroke="#E0283E" stroke-width="2" stroke-linecap="round"/>` +
    // апельсины горкой
    [[24, 36.5], [32, 36.5], [28, 29.5], [36, 30]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="4.6" fill="url(#pa-bz-orange)" stroke="#8A3E04" stroke-width=".9"/><circle cx="${x - 1.5}" cy="${y - 1.6}" r="1" fill="#FFF0D0" opacity=".8"/>`).join('') +
    // гранаты
    [[44, 36], [52, 36.5], [48, 28.5]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="5" fill="url(#pa-bz-pom)" stroke="#5A0612" stroke-width=".9"/><path d="M${x - 1.6} ${y - 4.6}l.8-2 .8 1.2.8-1.2.8 2" stroke="#5A0612" stroke-width=".9" fill="#9C1026"/><circle cx="${x - 2}" cy="${y - 1.6}" r="1.1" fill="#FFFFFF" opacity=".6"/>`).join('') +
    // половинка арбуза
    `<path d="M3 47h20a10 9 0 0 1-20 0z" fill="#2E7A2A" stroke="#174A14" stroke-width="1.1"/><path d="M5 47h16a8 7 0 0 1-16 0z" fill="#F04A5A"/>` +
    `<path d="M4 47h18" stroke="#FFF4E0" stroke-width="1.2"/>` +
    [[9, 50], [13, 52], [17, 50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".7" ry="1" fill="#2A1206"/>`).join('')),

  // площадь: каменный фонтан со струями на мощёной площади, голубь на краю
  square: art('square',
    lin('pa-sq-pave', [[0, '#F0E6CE'], [1, '#C9B994']]) +
    lin('pa-sq-stone', [[0, '#F2EEE6'], [1, '#A8A090']]) +
    rad('pa-sq-water', [[0, '#9EDCFA'], [0.55, '#2A8FD0'], [1, '#14508E']], 0.45, 0.35, 0.8),
    shadow(32, 59, 29) +
    `<ellipse cx="32" cy="50" rx="30" ry="9" fill="url(#pa-sq-pave)" stroke="#9C8B66" stroke-width="1"/>` +
    `<path d="M8 53q24 6 48 0M14 47l-6 4M50 47l6 4M32 56v3" stroke="#B5A47E" stroke-width=".8" opacity=".8"/>` +
    // чаша
    `<path d="M10 43v5a22 7 0 0 0 44 0v-5" fill="url(#pa-sq-stone)" stroke="#6E6656" stroke-width="1.2"/>` +
    `<ellipse cx="32" cy="43" rx="22" ry="7" fill="#E8E2D6" stroke="#6E6656" stroke-width="1.2"/>` +
    `<ellipse cx="32" cy="43" rx="18.5" ry="4.8" fill="url(#pa-sq-water)"/>` +
    `<path d="M20 44q4 1.5 8 0M36 45q4 1.5 8 0" stroke="#E6F8FF" stroke-width="1" stroke-linecap="round"/>` +
    // ножка и верхняя чаша
    `<path d="M29 43V25h6v18" fill="url(#pa-sq-stone)" stroke="#6E6656" stroke-width="1.1"/>` +
    `<path d="M20 24q12 9 24 0z" fill="url(#pa-sq-stone)" stroke="#6E6656" stroke-width="1.1"/><ellipse cx="32" cy="24" rx="12" ry="2.4" fill="#2A8FD0" stroke="#6E6656" stroke-width="1"/>` +
    // струи
    `<path d="M32 23V8" stroke="#2A8FD0" stroke-width="3.4" stroke-linecap="round"/><path d="M32 23V8" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round"/>` +
    `<path d="M32 9c-7-2-11 5-12 13M32 9c7-2 11 5 12 13" stroke="#2A8FD0" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M20 25.5c-6 4-8 9-7.5 15M44 25.5c6 4 8 9 7.5 15" stroke="#2A8FD0" stroke-width="2.4" stroke-linecap="round"/>` +
    [[16, 33], [48, 33], [26, 14], [38, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#8ED2F4"/>`).join('') +
    // голубь
    `<path d="M50 55.5c0-3 3-4.5 6-3.5l2.5-2.5c1.5 0 2 1 2 2l-1.6 1c1 2.5-1 4.5-4 4.5z" fill="#8A94A2" stroke="#3E4652" stroke-width=".9"/>` +
    `<path d="M60.5 51.4l1.6.5" stroke="#E0A010" stroke-width="1" stroke-linecap="round"/><circle cx="59" cy="51" r=".5" fill="#15100A"/><path d="M53 54q2 1 4 0" stroke="#5E6878" stroke-width=".8"/>`),

  // центр: старый город — ратуша с часами и шпилем между домами, в окнах свет
  center: art('center',
    lin('pa-ce-left', [[0, '#F4AE86'], [1, '#B45836']]) +
    lin('pa-ce-right', [[0, '#A6CBEE'], [1, '#4676AC']]) +
    lin('pa-ce-tower', [[0, '#FFF6E2'], [1, '#D6C094']]) +
    lin('pa-ce-roof', [[0, '#5E7088'], [1, '#26344A']]),
    shadow(32, 59, 29) +
    `<path d="M3 56V28l9-7 9 7v28z" fill="url(#pa-ce-left)" stroke="#6E2A14" stroke-width="1.2"/>` +
    `<path d="M43 56V20h17v36z" fill="url(#pa-ce-right)" stroke="#1E3E66" stroke-width="1.2"/><path d="M42 20h19" stroke="#1E3E66" stroke-width="2.4" stroke-linecap="round"/>` +
    [[7, 32], [14, 32], [7, 41], [14, 41], [47, 25], [54, 25], [47, 34], [54, 34], [47, 43], [54, 43]].map(([x, y]) =>
      `<rect x="${x}" y="${y}" width="4" height="5" rx=".6" fill="#FFE08A" stroke="#5A3A18" stroke-width=".7"/>`).join('') +
    // ратуша
    `<path d="M22 56V19h20v37z" fill="url(#pa-ce-tower)" stroke="#6E5530" stroke-width="1.3"/>` +
    `<path d="M20.5 19.5L32 3l11.5 16.5z" fill="url(#pa-ce-roof)" stroke="#15202E" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M32 3V0.5" stroke="#15202E" stroke-width="1"/><path d="M32 .8l4 1.4-4 1.4z" fill="#E0283E"/>` +
    `<circle cx="32" cy="27.5" r="5.6" fill="#FFFFFF" stroke="#3A2A14" stroke-width="1.3"/><path d="M32 24.5v3l2.4 1.6" stroke="#15100A" stroke-width="1.3" stroke-linecap="round"/>` +
    `<path d="M26 38h3v5h-3zM35 38h3v5h-3z" fill="#FFE08A" stroke="#5A3A18" stroke-width=".7"/>` +
    `<path d="M28 56v-6a4 4 0 0 1 8 0v6z" fill="#6E4422" stroke="#3A2010" stroke-width="1"/>` +
    `<path d="M2 56.5h60" stroke="#6E6656" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M25 22v30" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`),

  // остановка: навес со стеклом и скамейкой, рядом столб с круглым жёлтым знаком автобуса
  busstop: art('busstop',
    lin('pa-bs-roof', [[0, '#4F8AD0'], [1, '#174A8A']]) +
    lin('pa-bs-glass', [[0, '#E2F3FB'], [1, '#9CC8DE']], 1, 1) +
    rad('pa-bs-sign', [[0, '#FFF0A0'], [0.6, '#F5B820'], [1, '#B07A08']], 0.38, 0.32, 0.85) +
    lin('pa-bs-wood', [[0, '#D9A066'], [1, '#7A4A22']]),
    shadow(30, 59, 29) +
    `<rect x="1" y="55" width="62" height="3.5" rx="1" fill="#B8B0A0" stroke="#6E6656" stroke-width=".8"/>` +
    `<rect x="9" y="19" width="31" height="25" fill="url(#pa-bs-glass)" stroke="#4E6E86" stroke-width="1.1" opacity=".95"/>` +
    `<path d="M15 41l8-18M24 41l6-13" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>` +
    `<rect x="11.5" y="22" width="8" height="11" rx=".8" fill="#FFFDF6" stroke="#6E6656" stroke-width=".8"/><path d="M13 25h5M13 27.5h5M13 30h3.5" stroke="#8A8070" stroke-width=".8"/>` +
    `<path d="M7.5 18v37M41.5 18v37" stroke="#2E3E50" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M3 12h42l2 6H5z" fill="url(#pa-bs-roof)" stroke="#0E2E5A" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 13.6h39" stroke="#9CC8F4" stroke-width="1" opacity=".8"/>` +
    `<rect x="10" y="43" width="29" height="3.5" rx="1" fill="url(#pa-bs-wood)" stroke="#4E2C12" stroke-width=".9"/><path d="M13 46.5v8.5M36 46.5v8.5" stroke="#2E3E50" stroke-width="1.8"/>` +
    // знак
    `<path d="M54 21v34" stroke="#6E7680" stroke-width="2.6" stroke-linecap="round"/>` +
    `<circle cx="54" cy="13" r="9" fill="url(#pa-bs-sign)" stroke="#5A3C04" stroke-width="1.3"/>` +
    `<rect x="49.2" y="8" width="9.6" height="8.6" rx="2" fill="#1E2A3A"/><rect x="50.6" y="9.4" width="6.8" height="3.4" rx=".8" fill="#CFE8F4"/>` +
    `<circle cx="51.2" cy="14.8" r=".9" fill="#FFE27A"/><circle cx="56.8" cy="14.8" r=".9" fill="#FFE27A"/><path d="M50.4 17.6v1.2M57.6 17.6v1.2" stroke="#1E2A3A" stroke-width="1.6" stroke-linecap="round"/>`),

  // улица: асфальт уходит вдаль, разметка и «зебра», по краям тротуары, дома и фонарь
  street: art('street',
    lin('pa-sr-road', [[0, '#9AA0A8'], [1, '#4A5058']]) +
    lin('pa-sr-walk', [[0, '#F0E6CE'], [1, '#C9B994']]) +
    rad('pa-sr-lamp', [[0, '#FFFFFF'], [0.5, '#FFE27A'], [1, '#E0A010']], 0.5, 0.5, 0.6),
    shadow(32, 59, 29) +
    `<path d="M5 12h14v18H5z" fill="#F7D4DB" stroke="#7A3A46" stroke-width="1.1"/><path d="M3.5 12.5L12 6l8.5 6.5z" fill="#C9583A" stroke="#6E2A14" stroke-width="1"/>` +
    `<path d="M45 10h14v20H45z" fill="#F9EAC1" stroke="#7A5A1A" stroke-width="1.1"/><path d="M43.5 10.5L52 4l8.5 6.5z" fill="#C9583A" stroke="#6E2A14" stroke-width="1"/>` +
    [[8, 16], [14, 16], [8, 23], [14, 23], [48, 15], [54, 15], [48, 22], [54, 22]].map(([x, y]) =>
      `<rect x="${x}" y="${y}" width="3" height="4" fill="#9CC8DE" stroke="#4E5E6E" stroke-width=".6"/>`).join('') +
    `<path d="M0 60L27 26h2L8 60z" fill="url(#pa-sr-walk)" stroke="#9C8B66" stroke-width=".9"/>` +
    `<path d="M64 60L37 26h-2L56 60z" fill="url(#pa-sr-walk)" stroke="#9C8B66" stroke-width=".9"/>` +
    `<path d="M8 60L29 26h6l21 34z" fill="url(#pa-sr-road)" stroke="#2E3238" stroke-width="1.2"/>` +
    `<path d="M32 28.5v3M32 35v4.5M32 43.5v4" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>` +
    [[-17, -12.5], [-10, -6.5], [-3, 0.5], [4, 7.5], [11, 14.5]].map(([a, b]) =>
      `<path d="M${32 + a * 0.82} 51h${(b - a) * 0.82 - 1}l${(b - a) * 0.06 + 0.4} 8h${-((b - a) * 0.95 + 0.2)}z" fill="#FFFFFF" opacity=".95"/>`).join('') +
    `<path d="M57 57V22q0-4-4-4h-2" stroke="#2E3238" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M47 18h7l-1.5 3h-4z" fill="#2E3238"/><circle cx="50.5" cy="22.5" r="2.4" fill="url(#pa-sr-lamp)"/>`),

  // дом: черепичная крыша с трубой и дымком, тёплый свет в окнах, деревянная дверь, кусты
  home: art('home',
    lin('pa-hm-wall', [[0, '#FFF6E2'], [1, '#E2CCA2']]) +
    lin('pa-hm-roof', [[0, '#F57A56'], [1, '#A8301C']]) +
    lin('pa-hm-door', [[0, '#A06A3C'], [1, '#5A3416']]) +
    rad('pa-hm-bush', [[0, '#B8E486'], [0.6, '#4E9A36'], [1, '#235E1A']], 0.4, 0.3, 0.85),
    shadow(32, 59, 28) +
    `<path d="M42 7h6v13h-6z" fill="#B8553F" stroke="#5A2010" stroke-width="1"/><path d="M45 5c-3-2 1-3-1-5.5" stroke="#B9AD95" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>` +
    `<rect x="12" y="27" width="40" height="30" fill="url(#pa-hm-wall)" stroke="#7A5A30" stroke-width="1.3"/>` +
    `<path d="M5 30L32 7l27 23z" fill="url(#pa-hm-roof)" stroke="#5E160A" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="M14 24.5h36M19.5 19.8h25M25 15.2h14" stroke="#7A200E" stroke-width=".9" opacity=".6"/><path d="M10 27.5L30 10.5" stroke="#FFB49A" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M27 57V44a5 5 0 0 1 10 0v13z" fill="url(#pa-hm-door)" stroke="#3A200C" stroke-width="1.2"/><circle cx="34.5" cy="51" r="1" fill="#F5C84A"/>` +
    [16, 40].map((x) => `<rect x="${x}" y="34" width="9" height="9" rx="1" fill="#FFD86A" stroke="#5A3A18" stroke-width="1.1"/><path d="M${x + 4.5} 34v9M${x} 38.5h9" stroke="#5A3A18" stroke-width=".9"/>`).join('') +
    `<path d="M4 57c-2-5 3-8 6-6 1-4 7-4 8 0 3-1 5 3 3 6z" fill="url(#pa-hm-bush)" stroke="#1E5216" stroke-width="1"/>` +
    `<path d="M43 57c-1-4 3-6 5.5-4.5 1-3 6-3 7 0 3-.5 4.5 2.5 3 4.5z" fill="url(#pa-hm-bush)" stroke="#1E5216" stroke-width="1"/>`),

  // магазин: жёлтый пакет с ручками, из него торчат багет, зелень и бутылка молока
  shop: art('shop',
    lin('pa-sh-bag', [[0, '#FFE07A'], [0.6, '#F5B820'], [1, '#B07A08']], 1, 1) +
    lin('pa-sh-bread', [[0, '#F2BE78'], [1, '#B06A26']], 1, 0) +
    rad('pa-sh-herb', [[0, '#B8EA82'], [0.6, '#4EA03A'], [1, '#22601A']], 0.4, 0.3, 0.85),
    shadow(32, 59, 22) +
    `<g transform="rotate(14 24 20)"><rect x="19" y="3" width="9" height="30" rx="4.5" fill="url(#pa-sh-bread)" stroke="#6A3A12" stroke-width="1.1"/>` +
    `<path d="M21 9l5 2M21 15l5 2M21 21l5 2" stroke="#7A4214" stroke-width="1.1" stroke-linecap="round" opacity=".7"/></g>` +
    `<path d="M36 8h8v6c2 1 3 3 3 5v12H33V19c0-2 1-4 3-5z" fill="#FFFFFF" stroke="#8C98A3" stroke-width="1.1"/><rect x="36" y="5" width="8" height="4" rx="1" fill="#1B5FB0"/>` +
    `<path d="M33 22h14v5H33z" fill="#1B5FB0"/>` +
    [[29, -20], [33, 0], [50, 18]].map(([x, r]) =>
      `<path d="M${x} 30c-4-6-4-14 0-19 4 5 4 13 0 19z" fill="url(#pa-sh-herb)" stroke="#1E5216" stroke-width="1" transform="rotate(${r} ${x} 30)"/>`).join('') +
    `<path d="M10 26h44l-4 31H14z" fill="url(#pa-sh-bag)" stroke="#6E4A06" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="M22 30v-6a3 3 0 0 1 6 0v6M36 30v-6a3 3 0 0 1 6 0v6" stroke="#6E4A06" stroke-width="2.2" stroke-linecap="round"/>` +
    `<circle cx="25" cy="31" r="1.3" fill="#6E4A06"/><circle cx="39" cy="31" r="1.3" fill="#6E4A06"/>` +
    `<path d="M15 30l2.5 24" stroke="#FFF4C8" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`),

  // море: синие волны до горизонта, солнце, белый парусник, полоска песка
  sea: art('sea',
    lin('pa-se-sea', [[0, '#62C0EC'], [1, '#174E8E']]) +
    rad('pa-se-sun', [[0, '#FFF6C0'], [0.6, '#F5B820'], [1, '#E07A10']], 0.45, 0.4, 0.7) +
    lin('pa-se-sand', [[0, '#F6E2AE'], [1, '#D6B470']]),
    shadow(32, 60, 28) +
    `<circle cx="46" cy="17" r="9" fill="url(#pa-se-sun)" stroke="#A8600A" stroke-width="1.1"/>` +
    `<path d="M2 31h60v22q-30 6-60 0z" fill="url(#pa-se-sea)" stroke="#123E70" stroke-width="1.2"/>` +
    `<path d="M2 31h60" stroke="#C8EEFF" stroke-width="1.4"/>` +
    [[8, 38], [34, 37], [18, 45], [44, 46], [28, 51]].map(([x, y]) =>
      `<path d="M${x} ${y}q3-3 6 0t6 0" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>`).join('') +
    `<path d="M2 54q16-5 30 0t30-1v6H2z" fill="url(#pa-se-sand)" stroke="#9C7A3A" stroke-width="1"/>` +
    // парусник
    `<path d="M20 9v24" stroke="#3A2A14" stroke-width="1.4"/><path d="M21 10l9 20h-9z" fill="#FFFFFF" stroke="#4E5E6E" stroke-width="1"/><path d="M19 13l-6 17h6z" fill="#E0283E" stroke="#7A0E1C" stroke-width="1"/>` +
    `<path d="M11 32h20l-3.5 4.5h-13z" fill="#7A4A22" stroke="#3A200C" stroke-width="1"/>`),
}
