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
 'city-compare': A('city-compare', lin('sa-cmp-b',[[0,'#FFE9A6'],[.5,'#E0A93A'],[1,'#9C6A12']])+lin('sa-cmp-w',[[0,'#E3AE70'],[1,'#7C4A1E']]),
  shadow(32,59,24)+`<path d="M22 58h20l-3-5H25z" fill="url(#sa-cmp-w)" stroke="#5A3A1A" stroke-width="1.4" stroke-linejoin="round"/><rect x="30.5" y="16" width="3" height="38" fill="url(#sa-cmp-b)" stroke="#6A4B04" stroke-width="1.1"/>`+
  `<path d="M8 22L56 8" stroke="#15100A" stroke-width="4.4" stroke-linecap="round"/><path d="M8 22L56 8" stroke="#E0A93A" stroke-width="2.6" stroke-linecap="round"/>`+
  `<path d="M1 36l7-14 7 14M49 22l7-14 7 14" fill="none" stroke="#8C7A5E" stroke-width="1.2"/><path d="M-1 36h18a9 5 0 0 1-18 0zM47 22h18a9 5 0 0 1-18 0z" fill="url(#sa-cmp-b)" stroke="#6A4B04" stroke-width="1.3"/>`+
  `<ellipse cx="8" cy="31" rx="6.5" ry="5.5" fill="#4E9F3D" stroke="#22602A" stroke-width="1.3"/><circle cx="56" cy="18" r="3.2" fill="#E01A3C" stroke="#6F0A1A" stroke-width="1"/><circle cx="32" cy="15" r="3.4" fill="#F5B820" stroke="#6A4B04" stroke-width="1.2"/>`),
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
 'plans-yard': A('plans-yard', lin('sa-yd-w',[[0,'#FFE3B8'],[1,'#D99A5B']])+lin('sa-yd-r',[[0,'#F0506C'],[1,'#8E0F26']])+lin('sa-yd-g',[[0,'#7CC26B'],[1,'#2E6B3A']]),
  shadow(32,60,27)+`<path d="M7 58V20h50v38z" fill="url(#sa-yd-w)" stroke="#5A3A1A" stroke-width="1.5"/><path d="M3 21L11 9h42l8 12z" fill="url(#sa-yd-r)" stroke="#4A0814" stroke-width="1.5" stroke-linejoin="round"/>`+
  `<rect x="13" y="25" width="13" height="12" rx="1.5" fill="#FFE27A" stroke="#5A3A1A" stroke-width="1.4"/><rect x="38" y="25" width="13" height="12" rx="1.5" fill="#5B7FA6" stroke="#5A3A1A" stroke-width="1.4"/><path d="M10 38h19M35 38h19M12 38v6M17 38v6M22 38v6M27 38v6M37 38v6M42 38v6M47 38v6M52 38v6M10 44h19M35 44h19" stroke="#3A2412" stroke-width="1.8" stroke-linecap="round"/>`+
  `<path d="M25 58V49a7 7 0 0 1 14 0v9z" fill="#6A3E1C" stroke="#2E1808" stroke-width="1.4"/><path d="M6 24q26 11 52 0" fill="none" stroke="#15100A" stroke-width="1.1"/><circle cx="15" cy="27" r="2.2" fill="#E01A3C"/><circle cx="26" cy="29.5" r="2.2" fill="#F5B820"/><circle cx="38" cy="29.5" r="2.2" fill="#1B5FB0"/><circle cx="49" cy="27" r="2.2" fill="#2E8B57"/>`+
  `<circle cx="53" cy="53" r="7" fill="url(#sa-yd-g)" stroke="#1B4A28" stroke-width="1.3"/>`),
 before: A('before', lin('sa-be-p',[[0,'#FFF9EA'],[1,'#DCC79A']])+lin('sa-be-s',[[0,'#E8CE9A'],[1,'#B08A50']]),
  shadow(32,60,24)+`<g transform="rotate(-7 32 32)"><rect x="9" y="6" width="46" height="51" rx="2.5" fill="url(#sa-be-p)" stroke="#6A4A20" stroke-width="1.5"/><rect x="14" y="11" width="36" height="33" fill="url(#sa-be-s)" stroke="#6A4A20" stroke-width="1.2"/><circle cx="25" cy="23" r="5" fill="#5A3A18"/><path d="M15 44q0-14 10-14t10 14z" fill="#5A3A18"/><circle cx="40" cy="28" r="4" fill="#7A5428"/><path d="M32.5 44q0-10.5 7.5-10.5T48 44z" fill="#7A5428"/><path d="M20 51h24" stroke="#A88450" stroke-width="2.6" stroke-linecap="round"/></g>`),
 // ───── модули B1 (план B1, разделы 5–13): вещь фирменной сцены модуля ─────
 // «В детстве» — раскрытый альбом, на странице фотокарточка в сепии с уголками
 'before-child': A('b1-child', lin('sa-bc-c',[[0,'#3A7FCC'],[1,'#0E3F7D']])+lin('sa-bc-p',[[0,'#FFFDF4'],[1,'#E9DCC0']])+lin('sa-bc-s',[[0,'#EAD3A0'],[1,'#A98450']]),
  shadow(32,58,28)+`<path d="M3 17Q17 12 32 18Q47 12 61 17V54Q47 49 32 55Q17 49 3 54Z" fill="url(#sa-bc-c)" stroke="#082A55" stroke-width="1.4" stroke-linejoin="round"/>`+
  `<path d="M7 14Q20 9 32 15V51Q20 45 7 50Z" fill="url(#sa-bc-p)" stroke="#8A7A58" stroke-width="1.2"/><path d="M57 14Q44 9 32 15V51Q44 45 57 50Z" fill="url(#sa-bc-p)" stroke="#8A7A58" stroke-width="1.2"/>`+
  `<g transform="rotate(-6 19 31)"><rect x="11" y="21" width="17" height="20" fill="#fff" stroke="#6A4A20" stroke-width="1.1"/><rect x="13" y="23" width="13" height="12" fill="url(#sa-bc-s)"/><circle cx="19.5" cy="28" r="2.6" fill="#5A3A18"/><path d="M14.5 35q0-4 5-4t5 4z" fill="#5A3A18"/><path d="M11 21h4l-4 4zM28 41h-4l4-4z" fill="#15100A"/></g>`+
  `<path d="M37 24h15M37 31h12M37 38h14" stroke="#B9A57E" stroke-width="2.4" stroke-linecap="round"/>`),
 // «И тут вдруг» — кадр комикса и вспышка «вдруг» поверх
 'before-suddenly': A('b1-sudden', lin('sa-bs-f',[[0,'#FFFFFF'],[1,'#DCE8F6']])+rad('sa-bs-b',[[0,'#FFF6C8'],[.55,'#F5B820'],[1,'#D9700C']]),
  shadow(32,59,26)+`<rect x="5" y="9" width="40" height="44" rx="4" fill="url(#sa-bs-f)" stroke="#15100A" stroke-width="1.8"/><path d="M5 36h40M25 9v27" stroke="#15100A" stroke-width="1.6"/>`+
  `<path d="M10 30q4-9 9-4M30 30l4-8 4 8" stroke="#1B5FB0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M11 45h20" stroke="#B9A57E" stroke-width="2.4" stroke-linecap="round"/>`+
  `<path d="M45 14l3 9 9-4-5 8 9 4-9 3 4 9-9-4-3 9-3-9-9 4 4-9-9-3 9-4-5-8 9 4z" fill="url(#sa-bs-b)" stroke="#8A3A04" stroke-width="1.5" stroke-linejoin="round"/><circle cx="45" cy="32" r="3.2" fill="#E01A3C"/>`),
 // «Дорога» — красный поезд на рельсах
 'before-road': A('b1-road', lin('sa-br-t',[[0,'#F2566F'],[1,'#A80E28']])+lin('sa-br-w',[[0,'#E2F3FB'],[1,'#7FB0C8']]),
  shadow(32,58,29)+`<path d="M3 55h58" stroke="#6A4A20" stroke-width="3" stroke-linecap="round"/><path d="M8 58v-3M18 58v-3M28 58v-3M38 58v-3M48 58v-3M58 58v-3" stroke="#6A4A20" stroke-width="2"/>`+
  `<path d="M6 48V22q0-6 6-6h30q10 0 15 10l2 6v16z" fill="url(#sa-br-t)" stroke="#5A0A18" stroke-width="1.7" stroke-linejoin="round"/><rect x="11" y="21" width="9" height="9" rx="2" fill="url(#sa-br-w)" stroke="#5A0A18" stroke-width="1.2"/><rect x="24" y="21" width="9" height="9" rx="2" fill="url(#sa-br-w)" stroke="#5A0A18" stroke-width="1.2"/><path d="M38 21h5q6 0 9 7l1 2H38z" fill="url(#sa-br-w)" stroke="#5A0A18" stroke-width="1.2"/>`+
  `<path d="M6 38h53" stroke="#F5B820" stroke-width="3"/><circle cx="15" cy="50" r="5" fill="#2A241C" stroke="#15100A" stroke-width="1.2"/><circle cx="31" cy="50" r="5" fill="#2A241C" stroke="#15100A" stroke-width="1.2"/><circle cx="48" cy="50" r="5" fill="#2A241C" stroke="#15100A" stroke-width="1.2"/><path d="M14 9q4-4 9-2" stroke="#C9C2B4" stroke-width="3" stroke-linecap="round"/>`),
 // «Нравится» — рожок с тремя шариками мороженого
 'like-taste': A('b1-taste', lin('sa-lt-c',[[0,'#F2C27A'],[1,'#B97A2A']])+rad('sa-lt-a',[[0,'#FFD6DD'],[1,'#E0637A']])+rad('sa-lt-b',[[0,'#FFF7DA'],[1,'#E9C870']])+rad('sa-lt-d',[[0,'#B9E6C4'],[1,'#4FAE83']]),
  shadow(32,60,12)+`<path d="M20 30h24L32 59z" fill="url(#sa-lt-c)" stroke="#6A3E10" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 36l14 10M40 36l-12 13M23 31l17 13" stroke="#8A5520" stroke-width="1.2"/>`+
  `<circle cx="24" cy="26" r="9" fill="url(#sa-lt-b)" stroke="#7A5A10" stroke-width="1.5"/><circle cx="40" cy="26" r="9" fill="url(#sa-lt-d)" stroke="#1F5A22" stroke-width="1.5"/><circle cx="32" cy="15" r="9.5" fill="url(#sa-lt-a)" stroke="#8E0A22" stroke-width="1.5"/><circle cx="32" cy="6" r="2.6" fill="#E01A3C"/><path d="M27 11q2-3 5-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`),
 // «Как ты?» — чайник с паром на клетчатом пледе
 'like-feel': A('b1-feel', rad('sa-lf-k',[[0,'#7FB8FF'],[.6,'#1B5FB0'],[1,'#0E3F7D']])+lin('sa-lf-p',[[0,'#F2566F'],[1,'#A80E28']]),
  shadow(32,59,27)+`<path d="M5 50h54l-4 8H9z" fill="url(#sa-lf-p)" stroke="#5A0A18" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 50l-3 8M26 50l-1 8M38 50l1 8M50 50l3 8M7 54h50" stroke="#FFD0D6" stroke-width="1.4"/>`+
  `<path d="M12 31l-6-5" stroke="#0E3F7D" stroke-width="4" stroke-linecap="round"/><path d="M14 49q-4-3-4-12 0-11 22-11t22 11q0 9-4 12z" fill="url(#sa-lf-k)" stroke="#082A55" stroke-width="1.7" stroke-linejoin="round"/><path d="M52 32q8 0 8 7t-8 7" stroke="#082A55" stroke-width="3.2" fill="none"/>`+
  `<ellipse cx="32" cy="26" rx="12" ry="3.5" fill="#0E3F7D" stroke="#082A55" stroke-width="1.3"/><circle cx="32" cy="21" r="3" fill="#F5B820" stroke="#7A5204" stroke-width="1.2"/><path d="M18 34q4-4 10-4" stroke="#CFE6FA" stroke-width="2.4" stroke-linecap="round"/><path d="M26 15q-3-4 0-7t0-7M36 15q-3-4 0-7t0-7" stroke="#C9C2B4" stroke-width="2.6" stroke-linecap="round"/>`),
 // «Для кого» — коробка с бантом и биркой
 'like-gift': A('b1-gift', lin('sa-lg-b',[[0,'#3A7FCC'],[1,'#0E3F7D']])+lin('sa-lg-r',[[0,'#FFDD6A'],[1,'#D9920C']]),
  shadow(32,60,26)+`<rect x="8" y="27" width="48" height="31" rx="3" fill="url(#sa-lg-b)" stroke="#082A55" stroke-width="1.7"/><rect x="5" y="20" width="54" height="10" rx="2.5" fill="url(#sa-lg-b)" stroke="#082A55" stroke-width="1.7"/>`+
  `<path d="M28 20h8v38h-8z" fill="url(#sa-lg-r)" stroke="#7A5204" stroke-width="1.3"/><path d="M32 20q-14-14-16-4 0 6 16 4zM32 20q14-14 16-4 0 6-16 4z" fill="url(#sa-lg-r)" stroke="#7A5204" stroke-width="1.5" stroke-linejoin="round"/>`+
  `<path d="M44 38l9 3-2 8-9-3z" fill="#FFFDF4" stroke="#6A4A20" stroke-width="1.2"/><path d="M36 36l8 2" stroke="#6A4A20" stroke-width="1"/><path d="M12 31q2 8 0 22" stroke="#7FB8FF" stroke-width="2" stroke-linecap="round"/>`),
 // «Если…» — облако с дождём и раскрытый зонт
 'if-then': A('b1-then', rad('sa-it-c',[[0,'#FFFFFF'],[.6,'#E4EEFA'],[1,'#9DBCE0']])+lin('sa-it-u',[[0,'#F2566F'],[1,'#A80E28']]),
  shadow(36,60,20)+`<path d="M12 26a9 9 0 0 1-2-17.5A11 11 0 0 1 30 5a9 9 0 0 1 10 10 7 7 0 0 1-2 13z" fill="url(#sa-it-c)" stroke="#2F5C94" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 31l-2 5M22 31l-2 5M32 31l-2 5" stroke="#1B5FB0" stroke-width="2.6" stroke-linecap="round"/>`+
  `<path d="M18 46a18 18 0 0 1 36 0q-3-3-6 0-3-3-6 0-3-3-6 0-3-3-6 0-3-3-6 0-3-3-6 0z" fill="url(#sa-it-u)" stroke="#5A0A18" stroke-width="1.6" stroke-linejoin="round"/><path d="M36 28v28q0 4-4 4t-4-4" stroke="#3A2412" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M24 40q2-7 8-9" stroke="#FFC0CA" stroke-width="2.2" stroke-linecap="round"/>`),
 // «Если бы я…» — воздушный шар
 'if-dream': A('b1-dream', rad('sa-id-b',[[0,'#FFE58A'],[.5,'#F5B820'],[1,'#B8700A']],.4,.35,.75)+lin('sa-id-s',[[0,'#F2566F'],[1,'#A80E28']])+lin('sa-id-k',[[0,'#C98B4A'],[1,'#6A3E1C']]),
  shadow(32,61,14)+`<path d="M32 4C17 4 10 15 10 25c0 11 12 19 17 24h10c5-5 17-13 17-24C54 15 47 4 32 4z" fill="url(#sa-id-b)" stroke="#6A4404" stroke-width="1.7"/>`+
  `<path d="M32 4C25 9 23 18 24 27c1 9 4 16 5 22M32 4c7 5 9 14 8 23-1 9-4 16-5 22" fill="url(#sa-id-s)" stroke="#5A0A18" stroke-width="1.3"/><path d="M27 49l1 4M37 49l-1 4" stroke="#3A2412" stroke-width="1.6"/>`+
  `<rect x="25" y="53" width="14" height="8" rx="2" fill="url(#sa-id-k)" stroke="#3E2210" stroke-width="1.4"/><path d="M15 20q2-8 9-11" stroke="#FFFBE2" stroke-width="2.6" stroke-linecap="round"/>`),
 // «Потому что и чтобы» — цепочка домино: одна костяшка толкает другую
 'if-why': A('b1-why', lin('sa-iw-d',[[0,'#FFFFFF'],[1,'#DCD0B8']])+lin('sa-iw-e',[[0,'#3A2E20'],[1,'#15100A']]),
  shadow(32,59,28)+`<g transform="rotate(-28 14 56)"><rect x="8" y="22" width="13" height="34" rx="3" fill="url(#sa-iw-e)" stroke="#15100A" stroke-width="1.4"/><path d="M10 39h9" stroke="#FFFDF4" stroke-width="1.4"/><circle cx="14.5" cy="31" r="2" fill="#FFFDF4"/><circle cx="14.5" cy="47" r="2" fill="#FFFDF4"/></g>`+
  `<g transform="rotate(-10 34 57)"><rect x="27" y="20" width="14" height="37" rx="3" fill="url(#sa-iw-d)" stroke="#15100A" stroke-width="1.5"/><path d="M29 38h10" stroke="#15100A" stroke-width="1.4"/><circle cx="34" cy="29" r="2.2" fill="#E01A3C"/><circle cx="31" cy="46" r="2" fill="#1B5FB0"/><circle cx="37" cy="51" r="2" fill="#1B5FB0"/></g>`+
  `<rect x="46" y="18" width="14" height="39" rx="3" fill="url(#sa-iw-d)" stroke="#15100A" stroke-width="1.5"/><path d="M48 37h10" stroke="#15100A" stroke-width="1.4"/><circle cx="53" cy="27" r="2.2" fill="#1B5FB0"/><circle cx="53" cy="47" r="2.2" fill="#E01A3C"/><path d="M44 12q4-4 9-3" stroke="#F5B820" stroke-width="2.6" stroke-linecap="round"/>`),
 // ───── модули B2 (_plans/b2/00-concept.md): вещь фирменной игры модуля ─────
 // «Оказывается…» — фонарик светит на крошки сыра
 'say-turns-out': A('b2-turns', lin('sa-st-h',[[0,'#3A7FCC'],[1,'#0E3F7D']])+lin('sa-st-l',[[0,'#FFF3B8'],[1,'#F5B820']],1,0),
  shadow(34,59,24)+`<path d="M29 25L61 38V60H31L21 37z" fill="url(#sa-st-l)" stroke="#C68F10" stroke-width="1.3" stroke-linejoin="round" opacity=".92"/>`+
  `<g transform="rotate(38 18 19)"><rect x="1" y="13" width="20" height="12" rx="4" fill="url(#sa-st-h)" stroke="#082A55" stroke-width="1.6"/><path d="M20 12l9-4v22l-9-4z" fill="#E01A3C" stroke="#6F0A1A" stroke-width="1.6" stroke-linejoin="round"/><rect x="8" y="11" width="7" height="4" rx="1.6" fill="#FFDD6A" stroke="#6A4404" stroke-width="1.1"/><path d="M4 17h12" stroke="#CFE6FA" stroke-width="2" stroke-linecap="round"/></g>`+
  `<path d="M37 53l15-9 5 9z" fill="#FFDD6A" stroke="#8A5A0C" stroke-width="1.5" stroke-linejoin="round"/><circle cx="48" cy="50" r="1.8" fill="#C68F10"/><circle cx="34" cy="47" r="1.8" fill="#D9920C" stroke="#8A5A0C" stroke-width=".8"/><circle cx="40" cy="42" r="1.4" fill="#D9920C" stroke="#8A5A0C" stroke-width=".8"/>`),
 // «Ни разу не был» — скретч-карта: стёртый след, под ним горы, и монетка
 'say-never': A('b2-never', lin('sa-sn-c',[[0,'#F2566F'],[1,'#A80E28']])+lin('sa-sn-s',[[0,'#EEF2F4'],[1,'#A9B6BD']])+rad('sa-sn-m',[[0,'#FFF0B0'],[.6,'#F5B820'],[1,'#B8700A']]),
  shadow(32,59,27)+`<g transform="rotate(-6 32 32)"><rect x="5" y="9" width="52" height="42" rx="5" fill="url(#sa-sn-c)" stroke="#5A0A18" stroke-width="1.7"/><rect x="10" y="15" width="42" height="30" rx="3" fill="url(#sa-sn-s)" stroke="#5A0A18" stroke-width="1.2"/>`+
  `<path d="M13 35q-1-12 9-15t17 0 9 12-8 9-15 1-12-1z" fill="#CFE9F7" stroke="#6E7A86" stroke-width="1.1"/><path d="M16 38l9-14 6 8 4-6 9 12q-7 5-15 2-6-2-13-2z" fill="#4FAE83" stroke="#1D6345" stroke-width="1.2" stroke-linejoin="round"/><path d="M22 28.5l3-4.5 3 4-3 1.5z" fill="#fff"/></g>`+
  `<circle cx="49" cy="46" r="10" fill="url(#sa-sn-m)" stroke="#6A4404" stroke-width="1.6"/><circle cx="49" cy="46" r="6.2" stroke="#8A5A0C" stroke-width="1.3"/><path d="M43 41q2-3 5-3" stroke="#FFFBE2" stroke-width="2" stroke-linecap="round"/>`),
 // «Он сказал, что…» — телефон из двух стаканчиков на нитке
 'say-told': A('b2-told', lin('sa-to-a',[[0,'#3A7FCC'],[1,'#0E3F7D']],1,0)+lin('sa-to-b',[[0,'#FF8A96'],[1,'#B01030']],1,0),
  shadow(32,59,26)+`<path d="M19 24q12 24 27 14" stroke="#6A4A20" stroke-width="2.4" stroke-linecap="round"/>`+
  `<g transform="rotate(-24 16 22)"><path d="M5 9h20l-3 25H8z" fill="url(#sa-to-a)" stroke="#082A55" stroke-width="1.7" stroke-linejoin="round"/><ellipse cx="15" cy="9" rx="10" ry="3.6" fill="#082A55" stroke="#082A55" stroke-width="1.4"/><path d="M7.5 20h15" stroke="#FFDD6A" stroke-width="3"/></g>`+
  `<g transform="rotate(20 48 42)"><path d="M38 30h20l-3 25H41z" fill="url(#sa-to-b)" stroke="#5A0A18" stroke-width="1.7" stroke-linejoin="round"/><ellipse cx="48" cy="30" rx="10" ry="3.6" fill="#5A0A18" stroke="#5A0A18" stroke-width="1.4"/><path d="M40.5 41h15" stroke="#fff" stroke-width="3"/></g>`+
  `<path d="M37 9q5 3 5 9M44 5q8 5 8 14" stroke="#F5B820" stroke-width="3" stroke-linecap="round"/>`),
 // «Который» — карточка с портретом под лупой
 'real-which': A('b2-which', lin('sa-rw-c',[[0,'#FFFDF4'],[1,'#E3D3B0']])+lin('sa-rw-b',[[0,'#8AD3AE'],[1,'#2E8B62']])+rad('sa-rw-g',[[0,'#FFFFFF'],[1,'#BFDCEF']]),
  shadow(32,60,26)+`<rect x="6" y="6" width="36" height="48" rx="4" fill="url(#sa-rw-c)" stroke="#6A4A20" stroke-width="1.6"/><rect x="10" y="10" width="28" height="31" rx="2" fill="url(#sa-rw-b)" stroke="#1D5A35" stroke-width="1.2"/>`+
  `<path d="M12 41q0-10 12-10t12 10z" fill="#E01A3C" stroke="#6F0A1A" stroke-width="1.2"/><circle cx="24" cy="24" r="7.5" fill="#F7C99A" stroke="#7A4517" stroke-width="1.3"/><path d="M15.5 21q1-8 8.5-8t8.5 8z" fill="#1B5FB0" stroke="#082A55" stroke-width="1.2"/><path d="M13 48h22" stroke="#B9A57E" stroke-width="2.6" stroke-linecap="round"/>`+
  `<path d="M51 49l8 9" stroke="#3E2210" stroke-width="6.5" stroke-linecap="round"/><circle cx="43" cy="39" r="12" fill="url(#sa-rw-g)" fill-opacity=".82" stroke="#C68F10" stroke-width="3.4"/><path d="M36 37q1-5 6-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M38 41l4 4 7-8" stroke="#E01A3C" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`),
 // «Сделано, закрыто» — табличка на верёвке с замком
 'real-signs': A('b2-signs', lin('sa-rs-w',[[0,'#D99A58'],[1,'#8A5228']])+lin('sa-rs-l',[[0,'#FFE79A'],[1,'#D9920C']]),
  shadow(32,60,24)+`<path d="M32 6L10 25M32 6l22 19" stroke="#6A4A20" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="6" r="3.4" fill="#6E7A86" stroke="#2A241C" stroke-width="1.3"/>`+
  `<rect x="4" y="23" width="56" height="34" rx="5" fill="url(#sa-rs-w)" stroke="#3E2210" stroke-width="1.8"/><rect x="8.5" y="27.5" width="47" height="25" rx="2.5" fill="#FFF9EA" stroke="#3E2210" stroke-width="1.2"/>`+
  `<path d="M14 35h13M14 40h13M14 45h8" stroke="#8A7A58" stroke-width="2.6" stroke-linecap="round"/><path d="M37 39v-3.5a5 5 0 0 1 10 0V39" stroke="#4A545E" stroke-width="3"/><rect x="33.5" y="37.5" width="17" height="12.5" rx="2.5" fill="url(#sa-rs-l)" stroke="#6A4404" stroke-width="1.4"/><circle cx="42" cy="42.5" r="1.8" fill="#3E2210"/><path d="M42 43v3.5" stroke="#3E2210" stroke-width="1.8" stroke-linecap="round"/>`),
 // «Новости» — радиоприёмник с ручкой настройки
 'real-news': A('b2-news', lin('sa-rn-b',[[0,'#4FAE83'],[1,'#1D6345']])+rad('sa-rn-k',[[0,'#FFF0B0'],[1,'#D9920C']]),
  shadow(32,59,28)+`<path d="M46 19L58 4" stroke="#6E7A86" stroke-width="2.6" stroke-linecap="round"/><circle cx="58" cy="4" r="2.6" fill="#E01A3C"/><path d="M16 19q0-8 8-8h12q8 0 8 8" stroke="#0C3A26" stroke-width="3.2"/><rect x="4" y="18" width="56" height="38" rx="7" fill="url(#sa-rn-b)" stroke="#0C3A26" stroke-width="1.8"/>`+
  `<circle cx="20" cy="38" r="12" fill="#FFF9EA" stroke="#0C3A26" stroke-width="1.5"/><path d="M12 34h16M10 38h20M12 42h16" stroke="#8A7A58" stroke-width="1.8" stroke-linecap="round"/><rect x="36" y="24" width="20" height="9" rx="2" fill="#FFF9EA" stroke="#0C3A26" stroke-width="1.3"/><path d="M39 30v-3M43 30v-3M51 30v-3" stroke="#8A7A58" stroke-width="1.3"/><path d="M47 25v7" stroke="#E01A3C" stroke-width="2"/><circle cx="46" cy="44" r="7" fill="url(#sa-rn-k)" stroke="#6A4404" stroke-width="1.5"/><path d="M46 44l3.5-4" stroke="#6A4404" stroke-width="2.2" stroke-linecap="round"/>`),
 // «Согласен, но…» — канат: двое тянут каждый к себе, флажок посередине
 'mind-agree': A('b2-agree', lin('sa-ma-l',[[0,'#3A7FCC'],[1,'#0E3F7D']])+lin('sa-ma-r',[[0,'#F2566F'],[1,'#A80E28']])+lin('sa-ma-p',[[0,'#E8CE9A'],[1,'#A98450']]),
  shadow(32,59,27)+`<path d="M2 34h60" stroke="#5A3A10" stroke-width="7" stroke-linecap="round"/><path d="M2 34h60" stroke="url(#sa-ma-p)" stroke-width="5" stroke-linecap="round"/><path d="M6 36l4-4M14 36l4-4M46 36l4-4M54 36l4-4" stroke="#7A5428" stroke-width="1.6" stroke-linecap="round"/>`+
  `<path d="M32 34L23 14h18z" fill="#F5B820" stroke="#6A4404" stroke-width="1.6" stroke-linejoin="round"/><circle cx="32" cy="34" r="4" fill="#fff" stroke="#6A4404" stroke-width="1.6"/>`+
  `<path d="M12 27h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H12z" fill="#F7C99A" stroke="#7A4517" stroke-width="1.5"/><path d="M3 24h10v20H3z" fill="url(#sa-ma-l)" stroke="#082A55" stroke-width="1.5"/><path d="M15 32h10M15 36h10" stroke="#7A4517" stroke-width="1.2"/>`+
  `<path d="M52 27H42a4 4 0 0 0-4 4v6a4 4 0 0 0 4 4h10z" fill="#F7C99A" stroke="#7A4517" stroke-width="1.5"/><path d="M51 24h10v20H51z" fill="url(#sa-ma-r)" stroke="#5A0A18" stroke-width="1.5"/><path d="M39 32h10M39 36h10" stroke="#7A4517" stroke-width="1.2"/>`),
 // «Надо было…» — часы, которые отматывают назад
 'mind-should': A('b2-should', rad('sa-ms-f',[[0,'#FFFFFF'],[1,'#DCE8F6']])+lin('sa-ms-r',[[0,'#FFDD6A'],[1,'#D9920C']]),
  shadow(33,60,20)+`<circle cx="34" cy="33" r="20" fill="url(#sa-ms-r)" stroke="#6A4404" stroke-width="1.7"/><circle cx="34" cy="33" r="14.5" fill="url(#sa-ms-f)" stroke="#6A4404" stroke-width="1.4"/><path d="M34 21.5v3M34 41.5v3M22.5 33h3M42.5 33h3" stroke="#15100A" stroke-width="2" stroke-linecap="round"/><path d="M34 33l-7-5M34 33v-8" stroke="#15100A" stroke-width="2.8" stroke-linecap="round"/><circle cx="34" cy="33" r="2.2" fill="#E01A3C"/>`+
  `<path d="M54 14A28 28 0 0 0 10 19" stroke="#1B5FB0" stroke-width="5" stroke-linecap="round"/><path d="M4 9l2 17 15-7z" fill="#1B5FB0" stroke="#082A55" stroke-width="1.4" stroke-linejoin="round"/>`),
 // «Спор до конца» — судейский молоток
 'mind-debate': A('b2-debate', lin('sa-md-w',[[0,'#D99A58'],[1,'#7A4218']])+lin('sa-md-s',[[0,'#B9763A'],[1,'#5A3010']]),
  shadow(32,60,26)+`<path d="M8 51h34l4 8H4z" fill="url(#sa-md-s)" stroke="#3E2210" stroke-width="1.6" stroke-linejoin="round"/><g transform="rotate(38 32 26)"><path d="M33 27h29" stroke="#3E2210" stroke-width="7.4" stroke-linecap="round"/><path d="M33 27h29" stroke="#C98B4A" stroke-width="4.6" stroke-linecap="round"/><rect x="16" y="10" width="17" height="34" rx="3" fill="url(#sa-md-w)" stroke="#3E2210" stroke-width="1.7"/><path d="M16 17h17M16 37h17" stroke="#F5B820" stroke-width="3.2"/><path d="M20 21v12" stroke="#FFE0BC" stroke-width="2.2" stroke-linecap="round"/></g>`+
  `<path d="M4 41l6 3M3 33l7 1M44 45l6-2" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>`),
 // «Нравится и нужно»: витрина — стеклянный колпак, под ним на подставке одна вещь (гранат с листиком)
 like: A('like', lin('sa-li-g',[[0,'#F4FBFF'],[1,'#BFDCEF']])+lin('sa-li-w',[[0,'#C98B4A'],[1,'#6A3E1C']])+rad('sa-li-f',[[0,'#FF8A96'],[.55,'#E01A3C'],[1,'#8E0A22']]),
  shadow(32,60,26)+`<rect x="8" y="49" width="48" height="9" rx="3" fill="url(#sa-li-w)" stroke="#3E2210" stroke-width="1.4"/><path d="M22 49v-5h20v5" fill="url(#sa-li-w)" stroke="#3E2210" stroke-width="1.3"/>`+
  `<path d="M13 49V25a19 19 0 0 1 38 0v24z" fill="url(#sa-li-g)" fill-opacity=".55" stroke="#2F5C94" stroke-width="1.7" stroke-linejoin="round"/>`+
  `<circle cx="32" cy="34" r="9.5" fill="url(#sa-li-f)" stroke="#6F0A1A" stroke-width="1.5"/><path d="M29 24.5l3 1.5 3-1.5-1 3h-4z" fill="#F5B820" stroke="#6F0A1A" stroke-width="1"/><path d="M33 25q4-6 9-4-3 5-9 4z" fill="#3E8E41" stroke="#1F5A22" stroke-width="1"/>`+
  `<path d="M18 23q2-9 10-12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M27 31q1-3 4-4" stroke="#FFD0D6" stroke-width="2" stroke-linecap="round"/>`),
 if: A('if', rad('sa-if-c',[[0,'#FFFFFF'],[.65,'#E4EEFA'],[1,'#9DBCE0']])+rad('sa-if-s',[[0,'#FFF0B0'],[1,'#E09A0C']]),
  `<path d="M17 44a12 12 0 0 1-3-23.5A14 14 0 0 1 39 13a12 12 0 0 1 14 13 9.5 9.5 0 0 1-3 18z" fill="url(#sa-if-c)" stroke="#2F5C94" stroke-width="1.8" stroke-linejoin="round"/><circle cx="18" cy="51" r="4.8" fill="url(#sa-if-c)" stroke="#2F5C94" stroke-width="1.6"/><circle cx="10" cy="59" r="2.8" fill="url(#sa-if-c)" stroke="#2F5C94" stroke-width="1.5"/><path d="M33 15.5l4 8 9 1.2-6.5 6.2 1.6 8.9L33 35.5l-8.1 4.3 1.6-8.9L20 24.7l9-1.2z" fill="url(#sa-if-s)" stroke="#7A5204" stroke-width="1.5" stroke-linejoin="round"/>`),
 say: A('say', lin('sa-sa-a',[[0,'#62C48F'],[1,'#1D7A50']])+lin('sa-sa-b',[[0,'#FFFFFF'],[1,'#E6DCC6']]),
  `<path d="M9 6h32a6 6 0 0 1 6 6v17a6 6 0 0 1-6 6H21L10 44v-9H9a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" fill="url(#sa-sa-a)" stroke="#0C3A26" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 15h25M12 24h15" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M29 27h26a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6v8l-10-8H29a6 6 0 0 1-6-6V33a6 6 0 0 1 6-6z" fill="url(#sa-sa-b)" stroke="#4A3A24" stroke-width="1.6" stroke-linejoin="round"/><circle cx="33" cy="40" r="3" fill="#E01A3C"/><circle cx="42" cy="40" r="3" fill="#E01A3C"/><circle cx="51" cy="40" r="3" fill="#E01A3C"/>`),
 // «Читаю настоящее»: сложенная газета с фото и очки поверх
 real: A('real', lin('sa-re-p',[[0,'#FFFFFF'],[1,'#DCD0B8']])+lin('sa-re-f',[[0,'#8FD0F5'],[1,'#3A8FD6']]),
  shadow(32,60,26)+`<path d="M48 14h9v38q0 5-5 5t-4-5z" fill="#C9BB9C" stroke="#4A3A24" stroke-width="1.5" stroke-linejoin="round"/><path d="M7 6h41v46q0 5 4 5H12q-5 0-5-5z" fill="url(#sa-re-p)" stroke="#4A3A24" stroke-width="1.6" stroke-linejoin="round"/>`+
  `<path d="M12 13h31" stroke="#15100A" stroke-width="4.2" stroke-linecap="round"/><rect x="12" y="20" width="16" height="13" fill="url(#sa-re-f)" stroke="#4A3A24" stroke-width="1.1"/><path d="M12 33l6-7 4 4 3-3 3 6z" fill="#2E8B62"/><path d="M32 22h11M32 27h11M32 32h8" stroke="#8A7A58" stroke-width="2.2" stroke-linecap="round"/><path d="M12 53h28" stroke="#8A7A58" stroke-width="2.2" stroke-linecap="round"/>`+
  `<circle cx="19" cy="43" r="7" fill="#E2F3FB" fill-opacity=".8" stroke="#E01A3C" stroke-width="3"/><circle cx="37" cy="43" r="7" fill="#E2F3FB" fill-opacity=".8" stroke="#E01A3C" stroke-width="3"/><path d="M26 42q2-2 4 0" stroke="#E01A3C" stroke-width="3"/><path d="M15.5 41q1-2 3-2.5M33.5 41q1-2 3-2.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`),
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
