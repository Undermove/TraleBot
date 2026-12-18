// Иконки тем на табличках карты курса и в карточке станции: по вещи сразу видно, чему здесь научат.
// Объём — как у еды и мест «Города» (city/foodArt.ts): свет сверху-слева, градиенты, тень под предметом. Эмодзи нет.
// Ключ — модуль; у станций без своих уроков — id станции (line.ts). У частей разрезанного модуля со своим названием (PART_TITLES)
// своя иконка — PART_ICONS по `${moduleId}#${часть}`: части одной станции различаются силуэтом, а не только цветом.
import { FOOD_ART, art, lin, rad, shadow } from '../city/foodArt'

const A = (n: string, defs: string, body: string) => art('st-' + n, defs, body)
const g = (n: string, k: string) => `url(#sa-${n}-${k})`
const ICONS: Record<string, string> = {
 'alphabet-progressive': A('read', lin('sa-read-p',[[0,'#FFFFFF'],[1,'#E9DCC0']])+lin('sa-read-c',[[0,'#3A7FCC'],[1,'#0E3F7D']]),
  shadow(32,57,27)+`<path d="M4 16Q18 10 32 17Q46 10 60 16V53Q46 48 32 55Q18 48 4 53Z" fill="${g('read','c')}" stroke="#082A55" stroke-width="1.4" stroke-linejoin="round"/>`+
  `<path d="M8 13Q21 7 32 14V50Q21 43 8 48Z" fill="${g('read','p')}" stroke="#8A7A58" stroke-width="1.2"/><path d="M56 13Q43 7 32 14V50Q43 43 56 48Z" fill="${g('read','p')}" stroke="#8A7A58" stroke-width="1.2"/>`+
  `<text x="20" y="38" text-anchor="middle" font-family="Noto Sans Georgian,sans-serif" font-size="25" font-weight="800" fill="#E01A3C">ა</text>`+
  `<path d="M37.5 20q7-3 13-1M37.5 27q7-3 13-1M37.5 34q7-3 13-1" stroke="#1B5FB0" stroke-width="2.6" stroke-linecap="round"/>`),
 intro: A('intro', rad('sa-intro-s',[[0,'#FFE0BC'],[.6,'#F2B27C'],[1,'#C97E45']])+lin('sa-intro-r',[[0,'#F2566F'],[1,'#B01030']]),
  shadow(32,59,18)+`<g transform="rotate(12 32 40)"><path d="M20 34V17a4 4 0 0 1 8 0V12a4 4 0 0 1 8 0v4a4 4 0 0 1 8 0v6a3.8 3.8 0 0 1 7.6 0V38c0 9-5 14-10 15H29C22 51 16 44 11 37c-3-5 3-8 6-5z" fill="${g('intro','s')}" stroke="#7A4517" stroke-width="1.6" stroke-linejoin="round"/>`+
  `<path d="M28 17v13M36 16v14M44 22v9" stroke="#A8622E" stroke-width="1.7" stroke-linecap="round"/><path d="M25 50h20l1 9H24z" fill="${g('intro','r')}" stroke="#6F0A1A" stroke-width="1.4" stroke-linejoin="round"/></g>`+
  `<path d="M7 24q-2-8 4-14M54 9q6 4 6 12" stroke="#1B5FB0" stroke-width="3" stroke-linecap="round"/>`),
 numbers: A('numbers', rad('sa-numbers-c',[[0,'#FFF0B0'],[.5,'#F5B820'],[1,'#B87A08']]),
  shadow(32,59,24)+`<circle cx="32" cy="32" r="26" fill="${g('numbers','c')}" stroke="#7A5204" stroke-width="1.6"/><circle cx="32" cy="32" r="20.5" stroke="#9A6A08" stroke-width="1.6"/>`+
  `<path d="M20.5 43V33a11.5 11.5 0 0 1 23 0M20.5 43H44M28.5 18v14M35.5 18v14" stroke="#6A4B04" stroke-width="4" stroke-linecap="round"/><path d="M12 25Q16 13 27 10" stroke="#FFFBE2" stroke-width="3" stroke-linecap="round" opacity=".9"/>`),
 'my-day': A('my-day', rad('sa-my-day-f',[[0,'#FFFFFF'],[1,'#E9DFC8']])+lin('sa-my-day-b',[[0,'#F2566F'],[1,'#A80E28']])+rad('sa-my-day-g',[[0,'#FFE58A'],[1,'#C98F10']]),
  shadow(32,59,22)+`<path d="M18 50l-6 8M46 50l6 8" stroke="#5A0A18" stroke-width="5" stroke-linecap="round"/><path d="M7 21a10 10 0 0 1 16-11zM57 21A10 10 0 0 0 41 10z" fill="${g('my-day','g')}" stroke="#7A5204" stroke-width="1.4" stroke-linejoin="round"/><path d="M32 11V6M27 5h10" stroke="#5A0A18" stroke-width="3" stroke-linecap="round"/>`+
  `<circle cx="32" cy="34" r="23" fill="${g('my-day','b')}" stroke="#6F0A1A" stroke-width="1.5"/><circle cx="32" cy="34" r="17" fill="${g('my-day','f')}" stroke="#6F0A1A" stroke-width="1.2"/>`+
  `<path d="M32 34V22M32 34l-8 5" stroke="#15100A" stroke-width="3.6" stroke-linecap="round"/><circle cx="32" cy="34" r="2.6" fill="#E01A3C"/>`),
 city: A('city', lin('sa-city-b',[[0,'#FFDD6A'],[1,'#E09A0C']])+lin('sa-city-g',[[0,'#E2F3FB'],[1,'#7FB0C8']]),
  shadow(32,55,29)+`<rect x="24" y="8" width="16" height="9" rx="2.5" fill="#15100A"/><path d="M27 12.5h10" stroke="#FFDD6A" stroke-width="2.6"/>`+
  `<path d="M4 48V37q0-4 5-5l5-1 6-11q2-4 6-4h14q4 0 6 4l5 11 5 1q5 1 5 5v11z" fill="${g('city','b')}" stroke="#6A4B04" stroke-width="1.6" stroke-linejoin="round"/>`+
  `<path d="M19 31l5-9q1-2 3-2h3.5v11zM34 20h4.5q2 0 3 2l4 9H34z" fill="${g('city','g')}" stroke="#4A3A10" stroke-width="1.3"/>`+
  `<path d="M5 38h55" stroke="#15100A" stroke-width="4" stroke-dasharray="4 4"/><circle cx="17" cy="48" r="7.5" fill="#2A241C" stroke="#15100A" stroke-width="1.3"/><circle cx="47" cy="48" r="7.5" fill="#2A241C" stroke="#15100A" stroke-width="1.3"/><circle cx="17" cy="48" r="3" fill="#E9DFC8"/><circle cx="47" cy="48" r="3" fill="#E9DFC8"/>`),
 'city-food': FOOD_ART.khach,
 'city-home': A('city-home', lin('sa-home-w',[[0,'#FFF6E2'],[1,'#E2C894']])+lin('sa-home-r',[[0,'#E8674A'],[1,'#9A2A16']])+lin('sa-home-d',[[0,'#3A7FCC'],[1,'#0E3F7D']]),
  shadow(32,59,26)+`<path d="M44 10h7v14h-7z" fill="#B98A5A" stroke="#5A3A1A" stroke-width="1.3"/><path d="M11 28h42v30H11z" fill="url(#sa-home-w)" stroke="#7A5A30" stroke-width="1.5"/><path d="M4 31L32 6l28 25z" fill="url(#sa-home-r)" stroke="#5E160A" stroke-width="1.6" stroke-linejoin="round"/>`+
  `<path d="M18 58V43a6.5 6.5 0 0 1 13 0v15z" fill="url(#sa-home-d)" stroke="#082A55" stroke-width="1.4"/><circle cx="27.5" cy="49" r="1.5" fill="#FFDD6A"/><rect x="36.5" y="37" width="12" height="12" rx="1.5" fill="#FFE08A" stroke="#5A3A1A" stroke-width="1.5"/><path d="M42.5 37v12M36.5 43h12" stroke="#5A3A1A" stroke-width="1.3"/><circle cx="32" cy="22" r="4" fill="#FFF6E2" stroke="#5E160A" stroke-width="1.3"/>`),
 'past-yesterday': A('past-yesterday', lin('sa-py-p',[[0,'#FFFFFF'],[1,'#E6DCC6']])+lin('sa-py-h',[[0,'#F2566F'],[1,'#B01030']]),
  shadow(32,59,24)+`<rect x="8" y="9" width="48" height="48" rx="7" fill="url(#sa-py-p)" stroke="#6A5A40" stroke-width="1.5"/><path d="M8 23v-7a7 7 0 0 1 7-7h34a7 7 0 0 1 7 7v7z" fill="url(#sa-py-h)" stroke="#6F0A1A" stroke-width="1.4"/><path d="M20 5v9M44 5v9" stroke="#3A2E20" stroke-width="4" stroke-linecap="round"/>`+
  `<path d="M22 37h14a7.5 7.5 0 0 1 0 15h-9" stroke="#1B5FB0" stroke-width="5" stroke-linecap="round"/><path d="M28 28.5L18.5 37l9.5 8.5" stroke="#1B5FB0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
 'past-who': A('past-who', rad('sa-pw-g',[[0,'#FFFFFF'],[.6,'#CFE8F4'],[1,'#8FBBD0']])+lin('sa-pw-h',[[0,'#B8743C'],[1,'#5E3012']]),
  shadow(34,59,22)+`<path d="M42 42l14 14" stroke="#3A1C08" stroke-width="11" stroke-linecap="round"/><path d="M43 43l12.5 12.5" stroke="url(#sa-pw-h)" stroke-width="8" stroke-linecap="round"/><path d="M42.5 42.5l13 13" stroke="#A8642E" stroke-width="6.5" stroke-linecap="round"/><circle cx="27" cy="27" r="22" fill="url(#sa-pw-g)" stroke="#2A241C" stroke-width="5"/><circle cx="27" cy="27" r="22" stroke="#E7B93A" stroke-width="2.4"/>`+
  `<path d="M20.5 21.5a6.7 6.7 0 1 1 10 6q-3.5 2-3.5 5" stroke="#E01A3C" stroke-width="4.6" stroke-linecap="round"/><circle cx="27" cy="39" r="2.8" fill="#E01A3C"/>`),
 'past-weekend': A('past-weekend', lin('sa-we-b',[[0,'#4FAE83'],[1,'#1D6345']])+lin('sa-we-s',[[0,'#D99A58'],[1,'#8A5020']],1,0),
  shadow(32,59,27)+`<path d="M23 18v-7q0-4 4-4h10q4 0 4 4v7" stroke="#3A2412" stroke-width="4.5" stroke-linecap="round"/><rect x="5" y="17" width="54" height="40" rx="7" fill="url(#sa-we-b)" stroke="#0C3A26" stroke-width="1.6"/><path d="M14 17h7v40h-7zM43 17h7v40h-7z" fill="url(#sa-we-s)" stroke="#4E2E16" stroke-width="1.2"/><path d="M9 27v-2q0-4 4-4" stroke="#BFF0D6" stroke-width="2" stroke-linecap="round"/>`+
  `<circle cx="32" cy="37" r="9.5" fill="#CFE8F4" stroke="#FFF" stroke-width="2"/><path d="M24 41.5l6-9 3.5 4.5 2-2.5 4.5 7q-3 4.5-8 4.5t-8-4.5z" fill="#1B5FB0"/><path d="M30 32.5l-2.4 3.6 2.2-.8 2 1z" fill="#fff"/>`),
 'plans-tomorrow': A('plans-tomorrow', lin('sa-pt-p',[[0,'#FFFDF2'],[1,'#EFDDA8']])+lin('sa-pt-c',[[0,'#62C48F'],[1,'#1D7A50']]),
  shadow(32,60,22)+`<rect x="10" y="7" width="42" height="51" rx="5" fill="url(#sa-pt-p)" stroke="#7A5A20" stroke-width="1.5"/><path d="M17 4v8M25 4v8M33 4v8M41 4v8" stroke="#3A2E20" stroke-width="3" stroke-linecap="round"/>`+
  `<path d="M26 22h18M26 32h18M26 42h9" stroke="#8A6A30" stroke-width="3" stroke-linecap="round"/><circle cx="18.5" cy="22" r="2.8" fill="#E01A3C"/><circle cx="18.5" cy="32" r="2.8" fill="#E01A3C"/><circle cx="18.5" cy="42" r="2.8" fill="#E01A3C"/><circle cx="46" cy="46" r="13" fill="url(#sa-pt-c)" stroke="#0C3A26" stroke-width="1.5"/><path d="M39.5 46.5l4.5 4.5 8.5-9.5" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`),
 'plans-requests': A('plans-requests', rad('sa-pr-b',[[0,'#FFF3BE'],[.5,'#F0B429'],[1,'#A86E08']])+lin('sa-pr-w',[[0,'#8A5A34'],[1,'#472810']]),
  shadow(32,59,27)+`<rect x="6" y="48" width="52" height="9" rx="4" fill="url(#sa-pr-w)" stroke="#2E1808" stroke-width="1.4"/><path d="M10 48a22 22 0 0 1 44 0z" fill="url(#sa-pr-b)" stroke="#6A4404" stroke-width="1.6"/><path d="M32 26v-5" stroke="#6A4404" stroke-width="5"/><circle cx="32" cy="19" r="4.5" fill="#E01A3C" stroke="#6F0A1A" stroke-width="1.3"/><path d="M17 43q2-9 10-11.5" stroke="#FFFBE2" stroke-width="3.2" stroke-linecap="round"/><path d="M14 20l-5-5M50 20l5-5M22 12l-2-6M42 12l2-6" stroke="#1B5FB0" stroke-width="3.2" stroke-linecap="round"/>`),
 'plans-directions': A('plans-directions', lin('sa-pd-a',[[0,'#3A7FCC'],[1,'#0E3F7D']])+lin('sa-pd-b',[[0,'#FFDD6A'],[1,'#D9920C']])+lin('sa-pd-w',[[0,'#B98A5A'],[1,'#6A3E1C']],1,0),
  shadow(32,59,17)+`<rect x="29" y="5" width="6.5" height="54" rx="2" fill="url(#sa-pd-w)" stroke="#3E2210" stroke-width="1.3"/><path d="M14 10h35l10 8.5L49 27H14z" fill="url(#sa-pd-a)" stroke="#082A55" stroke-width="1.5" stroke-linejoin="round"/><path d="M50 31H15L5 39.5 15 48h35z" fill="url(#sa-pd-b)" stroke="#6A4404" stroke-width="1.5" stroke-linejoin="round"/><path d="M21 18.5h22M37 14l6 4.5-6 4.5M43 39.5H21M27 35l-6 4.5 6 4.5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke="#fff"/>`),
 'plans-doctor': A('plans-doctor', lin('sa-dr-t',[[0,'#FFFFFF'],[1,'#CFDDE4']],1,0)+lin('sa-dr-r',[[0,'#FF6A7A'],[1,'#B8102A']])+lin('sa-dr-w',[[0,'#FFFFFF'],[1,'#D8D2C8']]),
  shadow(32,59,25)+`<g transform="rotate(35 24 32)"><path d="M17 8a7 7 0 0 1 14 0v32a11 11 0 1 1-14 0z" fill="url(#sa-dr-t)" stroke="#3E5560" stroke-width="1.7"/><circle cx="24" cy="48.5" r="7" fill="#E01A3C"/><path d="M24 47V20" stroke="#E01A3C" stroke-width="4.5" stroke-linecap="round"/></g>`+
  `<g transform="rotate(-28 46 45)"><path d="M46 37.5h-7a8 8 0 0 0 0 16h7z" fill="url(#sa-dr-r)" stroke="#5A0A18" stroke-width="1.5"/><path d="M46 37.5h7a8 8 0 0 1 0 16h-7z" fill="url(#sa-dr-w)" stroke="#5A0A18" stroke-width="1.5"/></g>`),
 before: A('before', lin('sa-be-p',[[0,'#FFF9EA'],[1,'#DCC79A']])+lin('sa-be-s',[[0,'#E8CE9A'],[1,'#B08A50']]),
  shadow(32,60,24)+`<g transform="rotate(-7 32 32)"><rect x="9" y="6" width="46" height="51" rx="2.5" fill="url(#sa-be-p)" stroke="#6A4A20" stroke-width="1.5"/><rect x="14" y="11" width="36" height="33" fill="url(#sa-be-s)" stroke="#6A4A20" stroke-width="1.2"/><circle cx="25" cy="23" r="5" fill="#5A3A18"/><path d="M15 44q0-14 10-14t10 14z" fill="#5A3A18"/><circle cx="40" cy="28" r="4" fill="#7A5428"/><path d="M32.5 44q0-10.5 7.5-10.5T48 44z" fill="#7A5428"/><path d="M20 51h24" stroke="#A88450" stroke-width="2.6" stroke-linecap="round"/></g>`),
 if: A('if', rad('sa-if-c',[[0,'#FFFFFF'],[.65,'#E4EEFA'],[1,'#9DBCE0']])+rad('sa-if-s',[[0,'#FFF0B0'],[1,'#E09A0C']]),
  `<path d="M17 44a12 12 0 0 1-3-23.5A14 14 0 0 1 39 13a12 12 0 0 1 14 13 9.5 9.5 0 0 1-3 18z" fill="url(#sa-if-c)" stroke="#2F5C94" stroke-width="1.8" stroke-linejoin="round"/><circle cx="18" cy="51" r="4.8" fill="url(#sa-if-c)" stroke="#2F5C94" stroke-width="1.6"/><circle cx="10" cy="59" r="2.8" fill="url(#sa-if-c)" stroke="#2F5C94" stroke-width="1.5"/><path d="M33 15.5l4 8 9 1.2-6.5 6.2 1.6 8.9L33 35.5l-8.1 4.3 1.6-8.9L20 24.7l9-1.2z" fill="url(#sa-if-s)" stroke="#7A5204" stroke-width="1.5" stroke-linejoin="round"/>`),
 say: A('say', lin('sa-sa-a',[[0,'#62C48F'],[1,'#1D7A50']])+lin('sa-sa-b',[[0,'#FFFFFF'],[1,'#E6DCC6']]),
  `<path d="M9 6h32a6 6 0 0 1 6 6v17a6 6 0 0 1-6 6H21L10 44v-9H9a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" fill="url(#sa-sa-a)" stroke="#0C3A26" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 15h25M12 24h15" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M29 27h26a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6v8l-10-8H29a6 6 0 0 1-6-6V33a6 6 0 0 1 6-6z" fill="url(#sa-sa-b)" stroke="#4A3A24" stroke-width="1.6" stroke-linejoin="round"/><circle cx="33" cy="40" r="3" fill="#E01A3C"/><circle cx="42" cy="40" r="3" fill="#E01A3C"/><circle cx="51" cy="40" r="3" fill="#E01A3C"/>`),
 mind: A('mind', lin('sa-mi-h',[[0,'#F2566F'],[1,'#A80E28']])+lin('sa-mi-w',[[0,'#FFFFFF'],[1,'#DCD0B8']]),
  shadow(28,59,20)+`<path d="M15 39l5 17q1 3 4 2.5l3-.5q3-.500 2-3.5L25 39z" fill="#3A2E20" stroke="#15100A" stroke-width="1.3"/><path d="M22 20L47 7v42L22 38z" fill="url(#sa-mi-h)" stroke="#6F0A1A" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 20h-8a9 9 0 0 0 0 18h8z" fill="url(#sa-mi-w)" stroke="#4A3A24" stroke-width="1.5"/><ellipse cx="47" cy="28" rx="4.5" ry="21" fill="#7A0C20" stroke="#4A0612" stroke-width="1.4"/><path d="M55 20q4 8 0 16" stroke="#1B5FB0" stroke-width="3.6" stroke-linecap="round"/><path d="M26 23l15-8" stroke="#FFC0CA" stroke-width="2.6" stroke-linecap="round"/>`),
}

/** Кубик игрушечный: лицо s×s в (x, y), верх и бок уходят на d вправо-вверх. */
const cube = (x: number, y: number, s: number, d: number, face: string, top: string, side: string, edge: string) =>
  `<path d="M${x} ${y}l${d} ${-d}h${s}l${-d} ${d}z" fill="${top}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>` +
  `<path d="M${x + s} ${y}l${d} ${-d}v${s}l${-d} ${d}z" fill="${side}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>` +
  `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="2" fill="${face}" stroke="${edge}" stroke-width="1.5"/>`

/** Иконки частей разрезанного модуля (line.ts, PART_TITLES): ключ `${moduleId}#${номер части с 1}`. Первая часть — иконка модуля. */
const PART_ICONS: Record<string, string> = {
 // «Все 33 буквы» — раскрытая книга с буквой, как у модуля
 'alphabet-progressive#1': ICONS['alphabet-progressive'],
 // «Первые слова» — пирамидка из кубиков с буквами: из букв складывают слова
 'alphabet-progressive#2': A('read-2', lin('sa-r2-r',[[0,'#F2566F'],[1,'#B01030']])+lin('sa-r2-b',[[0,'#3A7FCC'],[1,'#0E3F7D']])+lin('sa-r2-y',[[0,'#FFDD6A'],[1,'#D9920C']]),
  shadow(31,59,27)+cube(6,36,21,5,'url(#sa-r2-b)','#7FB0E8','#0A3266','#082A55')+cube(31,36,21,5,'url(#sa-r2-r)','#FF9AA8','#7A0A1E','#6F0A1A')+cube(18.5,13,21,5,'url(#sa-r2-y)','#FFF0B0','#A86E08','#6A4404')+
  `<text x="16.5" y="53" text-anchor="middle" font-family="Noto Sans Georgian,sans-serif" font-size="15" font-weight="800" fill="#fff">ა</text>`+
  `<text x="41.5" y="53" text-anchor="middle" font-family="Noto Sans Georgian,sans-serif" font-size="15" font-weight="800" fill="#fff">ბ</text>`+
  `<text x="29" y="30" text-anchor="middle" font-family="Noto Sans Georgian,sans-serif" font-size="15" font-weight="800" fill="#6A4404">გ</text>`),
 // «Кафе и улица» — вывеска кафе на кронштейне, на ней чашка
 'alphabet-progressive#3': A('read-3', lin('sa-r3-s',[[0,'#4FAE83'],[1,'#1D6345']])+lin('sa-r3-w',[[0,'#B98A5A'],[1,'#6A3E1C']],1,0)+lin('sa-r3-c',[[0,'#FFFFFF'],[1,'#E6DCC6']]),
  shadow(34,60,22)+`<rect x="5" y="4" width="6" height="56" rx="2" fill="url(#sa-r3-w)" stroke="#3E2210" stroke-width="1.3"/><path d="M11 10h48M11 19l11-9" stroke="#2A241C" stroke-width="3.2" stroke-linecap="round"/>`+
  `<path d="M24 10v10M52 10v10" stroke="#2A241C" stroke-width="2" stroke-linecap="round"/><rect x="17" y="19" width="42" height="34" rx="5" fill="url(#sa-r3-s)" stroke="#0C3A26" stroke-width="1.6"/><rect x="20.5" y="22.5" width="35" height="27" rx="3" stroke="#BFF0D6" stroke-width="1.4"/>`+
  `<path d="M27 31h17v6a8.5 8.5 0 0 1-17 0z" fill="url(#sa-r3-c)" stroke="#fff" stroke-width="1"/><path d="M44 33h2.5a3.5 3.5 0 0 1 0 7H43" stroke="#fff" stroke-width="2.4"/><path d="M31 28.5q-1.5-2 0-4M36 28.5q-1.5-2 0-4" stroke="#FFDD6A" stroke-width="2" stroke-linecap="round"/>`),
 // «Привет и имя» — машущая рука, как у модуля
 'intro#1': ICONS.intro,
 // «Страна и работа» — глобус на подставке: откуда ты и где живёшь
 'intro#2': A('meet-2', rad('sa-m2-o',[[0,'#8FD0F5'],[.6,'#3A8FD6'],[1,'#124E8F']])+lin('sa-m2-l',[[0,'#7BD69E'],[1,'#2E8A55']])+lin('sa-m2-st',[[0,'#E8C27A'],[1,'#9A6A2A']]),
  shadow(32,60,17)+`<path d="M22 58h20l-3-5H25z" fill="url(#sa-m2-st)" stroke="#5A3A10" stroke-width="1.4" stroke-linejoin="round"/><path d="M32 53v-4" stroke="#5A3A10" stroke-width="3.4"/>`+
  `<path d="M10 37a24 24 0 0 0 42 9" stroke="#8A5A1C" stroke-width="3.2" stroke-linecap="round"/><circle cx="31" cy="27" r="20" fill="url(#sa-m2-o)" stroke="#0A3266" stroke-width="1.6"/>`+
  `<path d="M11.5 27h39" stroke="#0A3266" stroke-width="1.2" opacity=".45"/><path d="M16 14q5-3 9 0t2 6-3 5 1 6-3 7q-4-2-5-7t-4-9 3-8zM35 10q8 1 11 6l-2 4-6 1 2 5-3 4 1 6-5 4q-2-6-4-10t1-8-1-5z" fill="url(#sa-m2-l)" stroke="#1D5A35" stroke-width="1.2" stroke-linejoin="round"/>`+
  `<path d="M14 17q4-6 11-8" stroke="#E2F3FB" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`),
 // «Семья и о себе» — семья: двое взрослых и ребёнок
 'intro#3': A('meet-3', rad('sa-m3-s',[[0,'#FFE0BC'],[.7,'#F2B27C'],[1,'#C97E45']])+lin('sa-m3-a',[[0,'#3A7FCC'],[1,'#0E3F7D']])+lin('sa-m3-b',[[0,'#F2566F'],[1,'#B01030']])+lin('sa-m3-c',[[0,'#FFDD6A'],[1,'#D9920C']]),
  shadow(32,59,28)+`<path d="M4 58v-14q0-11 11-11t11 11v14z" fill="url(#sa-m3-a)" stroke="#082A55" stroke-width="1.5"/><circle cx="15" cy="21" r="8.5" fill="url(#sa-m3-s)" stroke="#7A4517" stroke-width="1.5"/>`+
  `<path d="M38 58v-14q0-11 11-11t11 11v14z" fill="url(#sa-m3-b)" stroke="#6F0A1A" stroke-width="1.5"/><circle cx="49" cy="21" r="8.5" fill="url(#sa-m3-s)" stroke="#7A4517" stroke-width="1.5"/><path d="M40.5 20q1-9 8.5-9t8.5 9q-3-4-8.5-4.5T40.5 20z" fill="#5A3A18"/>`+
  `<path d="M23 59v-9q0-8 9-8t9 8v9z" fill="url(#sa-m3-c)" stroke="#6A4404" stroke-width="1.5"/><circle cx="32" cy="33.5" r="6.5" fill="url(#sa-m3-s)" stroke="#7A4517" stroke-width="1.4"/>`),
 // «Утро и часы» — будильник, как у модуля
 'my-day#1': ICONS['my-day'],
 // «Еда и выходные» — миска горячего супа с ложкой
 'my-day#2': A('day-2', lin('sa-d2-b',[[0,'#F2566F'],[1,'#A80E28']])+rad('sa-d2-s',[[0,'#FFE58A'],[1,'#E08A10']],.5,.4,.7)+lin('sa-d2-p',[[0,'#E8EEF2'],[1,'#9AA8B0']],1,0),
  shadow(32,60,24)+`<path d="M38 36L55 9" stroke="#3E5560" stroke-width="6" stroke-linecap="round"/><path d="M38 36L55 9" stroke="url(#sa-d2-p)" stroke-width="3.6" stroke-linecap="round"/>`+
  `<path d="M5 33h54q-1 15-14 21l-1 4H20l-1-4Q6 48 5 33z" fill="url(#sa-d2-b)" stroke="#5A0A18" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="32" cy="33" rx="27" ry="6" fill="url(#sa-d2-s)" stroke="#5A0A18" stroke-width="1.6"/>`+
  `<path d="M11 42q3 6 9 8.5" stroke="#FFC0CA" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="33" r="2.2" fill="#E01A3C"/><circle cx="40" cy="34" r="1.8" fill="#4FAE83"/><circle cx="31" cy="31.5" r="1.6" fill="#4FAE83"/>`+
  `<path d="M20 22q-3-4 0-8t0-8M30 22q-3-4 0-8t0-8" stroke="#1B5FB0" stroke-width="3" stroke-linecap="round"/>`),
}

export const hasStationArt = (key: string) => key in ICONS
export const hasPartArt = (part: string) => part in PART_ICONS
/** Разметка иконки части — для теста «иконки частей одной станции разные». */
export const partArtSvg = (part: string) => PART_ICONS[part] ?? ''

let uses = 0
/** Иконка остановки: её часть модуля (если у части своё название), её модуль, а если своих уроков нет — её станция. '' — иконки нет. */
export function stationArt(d: { program: string; part?: string | null; lessons: { moduleId: string }[] }): string {
  const svg = (d.part ? PART_ICONS[d.part] : undefined) ?? ICONS[d.lessons[0]?.moduleId] ?? ICONS[d.program]
  if (!svg) return ''
  // у каждой копии свои id градиентов: на карте одна и та же иконка стоит несколько раз, а спрятанная копия оставила бы другую без цвета
  const u = `u${++uses}-`
  return svg.replace(/id="/g, `id="${u}`).replace(/url\(#/g, `url(#${u}`)
}
