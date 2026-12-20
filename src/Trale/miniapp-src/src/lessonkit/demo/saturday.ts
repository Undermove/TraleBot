// @ts-nocheck — SVG-строки кадров перенесены из утверждённого макета «История на слух» (proto-story/scenes.ts) как есть.
// Демонстрационная история набора: «Суббота Бомборы» (только для тестов и образца строителю, ученику не видна).
// Слова и формы — из «Моего дня» (md: ვიღვიძებ, ვსვამ, ვჭამ, მივდივარ, ვუსმენ, ვურეკავ, ვუყურებ, ვიძინებ), приветствие — из «Знакомства».
// Целые предложения ⚑ — показать носителю (как и в макете); в уроки отсюда ничего не переносить.
import type { StoryDef, StoryQ } from '../data'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`

const RAW = [
  // 1. Суббота, восемь утра: за окном встаёт солнце, будильник трясётся, Бомбора тянется
  { mood: 'happy', pose: 'stretch', pup: { left: 50, bottom: 4, h: 78 },
    bg: `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${sky('s1sky', '#FFD27A', '#FFF1CF')}
      <rect width="320" height="220" fill="#FFE9B8"/>
      <rect x="196" y="26" width="96" height="92" rx="6" fill="url(#s1sky)" ${L}/>
      <g class="ss-sun"><circle cx="244" cy="96" r="20" fill="#F5B820" ${L}/>
        <g class="ss-rays" stroke="#F5B820" stroke-width="4" stroke-linecap="round"><path d="M244 62v-8M216 72l-6-6M272 72l6-6M206 96h-8M282 96h8"/></g></g>
      <path d="M196 92 q24 -14 48 0 t48 0 V118 H196z" fill="#9CCB86" ${L}/>
      <path d="M244 26v92M196 72h96" ${L}/>
      <path d="M186 20 q10 50 0 104 h18 q-6 -52 0 -104z M302 20 q-10 50 0 104 h-18 q6 -52 0 -104z" fill="#E01A3C" ${L}/>
      <g transform="translate(26 14)"><rect width="56" height="56" rx="5" fill="#FDFAEF" ${L}/><rect width="56" height="16" rx="5" fill="#E01A3C" ${L}/>
        <text x="28" y="42" text-anchor="middle" font-family="Noto Sans Georgian" font-weight="800" font-size="13" fill="${INK}">შაბათი</text></g>
      <rect y="176" width="320" height="44" fill="#E2B57E"/><path d="M0 176h320" ${L}/>
      <g transform="translate(18 134)"><rect width="60" height="50" rx="6" fill="#C98B4A" ${L}/><rect x="6" y="10" width="48" height="8" rx="3" fill="#A86E35"/></g>
      <g class="ss-clock" transform="translate(48 110)"><circle r="17" fill="#FDFAEF" ${L}/><path d="M0 0v-10M0 0h7" ${L}/>
        <circle cx="-12" cy="-16" r="6" fill="#F5B820" ${L}/><circle cx="12" cy="-16" r="6" fill="#F5B820" ${L}/>
        <g class="ss-ring" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"><path d="M-24 -8l-6-3M24 -8l6-3M-25 4h-7M25 4h7"/></g></g>
      <text x="48" y="150" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="11" fill="${INK}">8:00</text></svg>` },
  // 2. Завтрак: из чашки идёт пар, хачапури с желтком, Бомбора жуёт
  { mood: 'chewing', pose: 'rest', pup: { left: 50, bottom: 22, h: 80 },
    bg: `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice"><rect width="320" height="220" fill="#FCE0D4"/>
      <g opacity=".5" stroke="#F2B9A3" stroke-width="2">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 40} 0v150"/>`).join('')}${Array.from({ length: 4 }, (_, i) => `<path d="M0 ${i * 40 + 10}h320"/>`).join('')}</g>
      <g transform="translate(24 24)"><rect width="70" height="62" rx="6" fill="#CFE6FA" ${L}/><path d="M35 0v62M0 31h70" ${L}/></g>
      <g transform="translate(232 26)"><path d="M0 40 q30 -50 60 0z" fill="#9CCB86" ${L}/><path d="M30 40v-28" ${L}/></g></svg>`,
    fg: `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">
      <rect x="-10" y="168" width="340" height="60" fill="#C98B4A" ${L}/><path d="M-10 180h340" stroke="#A86E35" stroke-width="4"/>
      <g transform="translate(64 136)"><g class="ss-steam" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9">
          <path d="M10 -6 q-6 -10 0 -20 q6 -10 0 -20"/><path d="M24 -4 q-6 -10 0 -20 q6 -10 0 -20"/></g>
        <path d="M0 0h36v20q0 14 -14 14h-8q-14 0 -14 -14z" fill="#FDFAEF" ${L}/><path d="M36 6q12 0 12 9t-12 9" fill="none" ${L}/>
        <ellipse cx="18" cy="3" rx="16" ry="3" fill="#6B3E1F"/></g>
      <g transform="translate(196 146)"><path d="M0 12 Q34 -18 68 12 Q34 40 0 12z" fill="#E2A54C" ${L}/>
        <ellipse cx="34" cy="12" rx="20" ry="9" fill="#FFF3C2" ${L} stroke-width="2"/><circle class="ss-yolk" cx="34" cy="12" r="6" fill="#F5B820"/></g></svg>` },
  // 3. На море: Бомбора шагает, волны бегут, чайка летит
  { mood: 'happy', pose: 'rest', walk: true, pup: { left: 44, bottom: 2, h: 76 },
    bg: `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${sky('s3sky', '#8CC8F5', '#DDF0FF')}
      <rect width="320" height="220" fill="url(#s3sky)"/><circle cx="262" cy="44" r="20" fill="#F5B820" ${L}/>
      <g class="ss-cloud"><path d="M40 50 q4 -16 20 -12 q8 -14 24 -4 q16 -2 16 12z" fill="#fff" ${L} stroke-width="2.5"/></g>
      <g class="ss-gull"><path d="M0 0 q8 -8 14 0 q6 -8 14 0" fill="none" ${L} stroke-width="2.5"/></g>
      <rect y="104" width="320" height="60" fill="#1B5FB0"/>
      <g class="ss-waves" fill="none" stroke="#BFE3FF" stroke-width="3" stroke-linecap="round">
        <path d="M-40 120 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/>
        <path d="M-30 140 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/></g>
      <path d="M0 104h320" ${L}/><path d="M0 160 q80 -8 160 0 t160 0 V220 H0z" fill="#F3D9A4" ${L}/>
      <g transform="translate(244 150)"><path d="M0 0v-46" ${L}/><path d="M0 -46h26l-6 8 6 8h-26" fill="#E01A3C" ${L}/></g></svg>` },
  // 4. Музыка на пляже: наушники, ноты летят вверх, Бомбора качается в такт
  { mood: 'cheer', pose: 'wave', extra: 'phones', pup: { left: 46, bottom: 2, h: 76 },
    bg: `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${sky('s4sky', '#A6E0C8', '#E9F8EF')}
      <rect width="320" height="220" fill="url(#s4sky)"/><rect y="98" width="320" height="50" fill="#2E8FD6"/><path d="M0 98h320" ${L}/>
      <path d="M0 150 q80 -10 160 0 t160 0 V220 H0z" fill="#F3D9A4" ${L}/>
      <g transform="translate(40 158)"><path d="M30 0v-78" ${L}/><path d="M-14 -70 Q30 -112 74 -70z" fill="#F5B820" ${L}/>
        <path d="M8 -70 Q30 -106 52 -70z" fill="#E01A3C" ${L} stroke-width="2"/></g>
      <g class="ss-notes" fill="${INK}">
        <g class="ss-n1"><circle cx="0" cy="0" r="6"/><path d="M5 0v-22l10 4" fill="none" ${L}/></g>
        <g class="ss-n2"><circle cx="0" cy="0" r="6"/><circle cx="16" cy="-4" r="6"/><path d="M5 0v-22l16 -4v22" fill="none" ${L}/></g>
        <g class="ss-n3"><circle cx="0" cy="0" r="5"/><path d="M4 0v-18l9 4" fill="none" ${L}/></g></g></svg>` },
  // 5. Вечер: луна, звёзды мигают, телефон звенит — звонок маме
  { mood: 'happy', pose: 'point', extra: 'phone', pup: { left: 44, bottom: 2, h: 78 },
    bg: `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${sky('s5sky', '#3B2F7A', '#B48AD8')}
      <rect width="320" height="220" fill="url(#s5sky)"/>
      <path d="M268 30 a22 22 0 1 0 18 34 a18 18 0 1 1 -18 -34z" fill="#FFF3C2" ${L}/>
      <g class="ss-stars" fill="#FFF3C2">${[[40, 30], [90, 60], [150, 24], [200, 70], [30, 90], [230, 40]].map(([x, y], i) => `<path class="ss-star" style="animation-delay:${i * 0.3}s" d="M${x} ${y - 6}l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z"/>`).join('')}</g>
      <rect y="168" width="320" height="52" fill="#5B4A8F"/><path d="M0 168h320" ${L}/>
      <g transform="translate(20 168)"><path d="M0 0v-40h280v40" fill="none" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 15 }, (_, i) => `<path d="M${i * 20} 0v-40" stroke="${INK}" stroke-width="3"/>`).join('')}</g>
      <g class="ss-bubble" transform="translate(208 92)"><path d="M0 0h84q8 0 8 8v24q0 8 -8 8h-60l-14 12 2 -12h-12q-8 0 -8 -8v-24q0 -8 8 -8z" fill="#FDFAEF" ${L}/>
        <text x="40" y="26" text-anchor="middle" font-family="Noto Sans Georgian" font-weight="800" font-size="15" fill="${INK}">დედა</text>
        <path d="M76 14 q4 -6 8 0 q4 -6 8 0 q0 6 -8 12 q-8 -6 -8 -12z" fill="#E01A3C" transform="translate(-6 0) scale(.9)"/></g></svg>` },
  // 6. Ночь: телевизор мерцает, Бомбора засыпает, летят «з-з-з»
  { mood: 'sleep', pose: 'sleep', pup: { left: 60, bottom: 8, h: 74 },
    bg: `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice"><rect width="320" height="220" fill="#232B55"/>
      <g class="ss-tvglow"><ellipse cx="66" cy="104" rx="80" ry="60" fill="#7FB8FF" opacity=".25"/></g>
      <g transform="translate(20 62)"><rect width="92" height="64" rx="6" fill="${INK}" ${L}/><rect class="ss-screen" x="7" y="7" width="78" height="50" rx="3" fill="#7FB8FF"/>
        <path d="M38 20l16 12 -16 12z" fill="#FDFAEF"/><path d="M36 64l-8 14M56 64l8 14" ${L}/></g>
      <rect y="170" width="320" height="50" fill="#3A3F75"/><path d="M0 170h320" ${L}/>
      <g transform="translate(150 140)"><rect width="160" height="46" rx="10" fill="#E01A3C" ${L}/><rect x="6" y="-14" width="40" height="22" rx="8" fill="#FDFAEF" ${L}/></g>
      <path d="M272 36 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22z" fill="#FFF3C2"/>
      <g class="ss-z" font-family="Manrope" font-weight="800" fill="#FFF3C2"><text class="ss-z1" x="230" y="90" font-size="16">z</text><text class="ss-z2" x="246" y="74" font-size="20">z</text><text class="ss-z3" x="264" y="56" font-size="24">z</text></g></svg>` },
]

export const SATURDAY_CSS = `
.ss { position: absolute; inset: 0; overflow: hidden; }
.ss > svg, .ss-layer > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ss-layer { position: absolute; inset: 0; pointer-events: none; }
.ss-pup { position: absolute; transform: translateX(-50%); aspect-ratio: 2 / 3; }
.ss-pup svg { width: 100%; height: 100%; overflow: visible; display: block; }
.pb-legl { transform-origin: 86px 216px; } .pb-legr { transform-origin: 114px 216px; }
.pb-tilt { transform-origin: 100px 160px; } .pb-all { transform-origin: 100px 292px; } .pb-head { transform-origin: 100px 160px; }
.pb-tail { transform-origin: 130px 226px; } .pb-scarft { transform-origin: 82px 174px; }
.ss.on .pb-tail { animation: ss-wag .5s ease-in-out infinite alternate; }
.ss.on .pb-body, .ss.on .pb-head { animation: ss-breathe 2.4s ease-in-out infinite; }
.ss.on .pb-scarft { animation: ss-flutter 1.2s ease-in-out infinite alternate; }
@keyframes ss-wag { from { transform: rotate(-10deg) } to { transform: rotate(16deg) } }
@keyframes ss-flutter { from { transform: rotate(-4deg) } to { transform: rotate(8deg) } }
@keyframes ss-breathe { 50% { transform: translateY(1.5px) } }
.ss-sun { transform: translateY(26px); transition: transform 1.8s cubic-bezier(.2,.8,.3,1); }
.ss.on .ss-sun { transform: none; }
.ss.on .ss-rays { animation: ss-spin 6s linear infinite; transform-box: fill-box; transform-origin: 50% 160%; }
.ss.on .ss-clock { animation: ss-shake .09s linear 14 alternate; }
.ss-ring { opacity: 0; } .ss.on .ss-ring { animation: ss-blink .18s steps(2) 8; }
@keyframes ss-shake { from { transform: translate(46px,110px) rotate(-9deg) } to { transform: translate(50px,110px) rotate(9deg) } }
@keyframes ss-blink { 50% { opacity: 1 } }
@keyframes ss-spin { to { transform: rotate(360deg) } }
.ss.on .ss-steam path { animation: ss-steam 1.6s ease-in infinite; } .ss.on .ss-steam path:nth-child(2) { animation-delay: .6s; }
@keyframes ss-steam { 0% { transform: translateY(8px); opacity: 0 } 30% { opacity: .9 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .ss-yolk { animation: ss-wobble 1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes ss-wobble { to { transform: scale(1.12, .9) } }
.ss.on .ss-waves { animation: ss-slide 2.2s linear infinite; }
@keyframes ss-slide { to { transform: translateX(-40px) } }
.ss-gull { transform: translate(-30px, 70px); } .ss.on .ss-gull { animation: ss-fly 4.5s linear infinite; }
@keyframes ss-fly { from { transform: translate(-30px, 70px) } 50% { transform: translate(160px, 50px) } to { transform: translate(350px, 66px) } }
.ss.on .ss-cloud { animation: ss-drift 9s ease-in-out infinite alternate; } @keyframes ss-drift { to { transform: translateX(30px) } }
.ss-notes g { opacity: 0; } .ss-n1 { transform: translate(206px, 120px); } .ss-n2 { transform: translate(236px, 110px); } .ss-n3 { transform: translate(190px, 100px); }
.ss.on .ss-n1 { animation: ss-note1 2.2s ease-out infinite; } .ss.on .ss-n2 { animation: ss-note2 2.2s .7s ease-out infinite; } .ss.on .ss-n3 { animation: ss-note3 2.2s 1.4s ease-out infinite; }
@keyframes ss-note1 { 0% { opacity: 0; transform: translate(206px,130px) rotate(-10deg) } 20% { opacity: 1 } 100% { opacity: 0; transform: translate(230px,30px) rotate(14deg) } }
@keyframes ss-note2 { 0% { opacity: 0; transform: translate(236px,130px) } 20% { opacity: 1 } 100% { opacity: 0; transform: translate(270px,24px) rotate(-12deg) } }
@keyframes ss-note3 { 0% { opacity: 0; transform: translate(190px,120px) } 20% { opacity: 1 } 100% { opacity: 0; transform: translate(180px,20px) rotate(10deg) } }
.ss.on .ss-phone { animation: ss-buzz .07s linear 20 alternate; transform-box: fill-box; transform-origin: center; }
@keyframes ss-buzz { from { transform: rotate(-8deg) } to { transform: rotate(8deg) } }
.ss-bubble { opacity: 0; } .ss.on .ss-bubble { animation: ss-pop .5s .5s cubic-bezier(.3,1.6,.5,1) both; transform-box: fill-box; transform-origin: 10% 100%; }
@keyframes ss-pop { from { opacity: 0; transform: translate(208px,92px) scale(.2) } to { opacity: 1; transform: translate(208px,92px) scale(1) } }
.ss.on .ss-star { animation: ss-twinkle 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes ss-twinkle { from { opacity: .3; transform: scale(.6) } to { opacity: 1; transform: scale(1.2) } }
.ss.on .ss-screen { animation: ss-flick 1.3s steps(4) infinite; } .ss.on .ss-tvglow { animation: ss-flick 1.3s steps(4) infinite; }
@keyframes ss-flick { 0% { fill: #7FB8FF; opacity: 1 } 25% { fill: #FFB3C1; opacity: .8 } 50% { fill: #A6E0C8; opacity: 1 } 75% { fill: #FFE08A; opacity: .85 } }
.ss-z text { opacity: 0; } .ss.on .ss-z1 { animation: ss-zz 2.4s ease-out infinite; } .ss.on .ss-z2 { animation: ss-zz 2.4s .6s ease-out infinite; } .ss.on .ss-z3 { animation: ss-zz 2.4s 1.2s ease-out infinite; }
@keyframes ss-zz { 0% { opacity: 0; transform: translate(0, 10px) } 30% { opacity: 1 } 100% { opacity: 0; transform: translate(14px, -18px) } }
.ss:not(.on) .ss-notes g, .ss:not(.on) .ss-z text { opacity: .9; }
@media (prefers-reduced-motion: reduce) { .ss * { animation: none !important; transition: none !important; } }
`

// ───────── вещи для ответов: цветные, с обводкой, как в сценах ─────────
const P = (body: string) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`
export const PROP: Record<string, string> = {
  coffee: P(`<path d="M14 24h30v16q0 12 -12 12h-6q-12 0 -12 -12z" fill="#FDFAEF" ${L}/><path d="M44 28q10 0 10 8t-10 8" fill="none" ${L}/><ellipse cx="29" cy="25" rx="13" ry="3" fill="#6B3E1F"/><path d="M24 16q-3 -5 0 -10M33 16q-3 -5 0 -10" fill="none" stroke="#C9B9A8" stroke-width="3" stroke-linecap="round"/>`),
  tea: P(`<path d="M18 18h28l-4 34h-20z" fill="#F2B24C" ${L}/><path d="M20 26h24" stroke="#FDFAEF" stroke-width="3"/><path d="M40 18l8 -10" ${L}/><rect x="44" y="4" width="10" height="8" fill="#E01A3C" ${L} stroke-width="2"/>`),
  water: P(`<path d="M18 12h28l-4 42h-20z" fill="#CFE6FA" ${L}/><path d="M20 28h24l-3 24h-18z" fill="#6FB3F0"/><path d="M18 12h28l-4 42h-20z" fill="none" ${L}/>`),
  khach: P(`<path d="M4 34 Q32 4 60 34 Q32 60 4 34z" fill="#E2A54C" ${L}/><ellipse cx="32" cy="34" rx="16" ry="8" fill="#FFF3C2" ${L} stroke-width="2"/><circle cx="32" cy="34" r="5" fill="#F5B820"/>`),
  fruit: P(`<path d="M32 18q-18 -6 -20 14q0 20 20 22q20 -2 20 -22q-2 -20 -20 -14z" fill="#E01A3C" ${L}/><path d="M32 18q0 -8 6 -12" ${L}/><path d="M34 12q8 -4 12 2q-8 4 -12 -2z" fill="#9CCB86" ${L} stroke-width="2"/>`),
  sea: P(`<rect x="4" y="4" width="56" height="56" rx="12" fill="#8CC8F5" ${L}/><circle cx="44" cy="20" r="7" fill="#F5B820" ${L} stroke-width="2"/><path d="M4 36q7 -6 14 0t14 0t14 0t14 0V48q0 12 -12 12H16Q4 60 4 48z" fill="#1B5FB0" ${L}/>`),
  shop: P(`<path d="M12 22h40l-4 32h-32z" fill="#E01A3C" ${L}/><path d="M24 22v-6q0 -8 8 -8t8 8v6" fill="none" ${L}/>`),
  work: P(`<rect x="8" y="20" width="48" height="32" rx="5" fill="#C98B4A" ${L}/><path d="M24 20v-6h16v6M8 32h48" fill="none" ${L}/>`),
  read: P(`<path d="M32 16q-12 -8 -26 -4v38q14 -4 26 4q12 -8 26 -4v-38q-14 -4 -26 4z" fill="#FDFAEF" ${L}/><path d="M32 16v38" ${L}/><path d="M12 22h12M12 30h12M40 22h12" stroke="#9AA0A6" stroke-width="2.5"/>`),
  sport: P(`<rect x="6" y="22" width="10" height="20" rx="3" fill="#1B5FB0" ${L}/><rect x="48" y="22" width="10" height="20" rx="3" fill="#1B5FB0" ${L}/><path d="M16 32h32" stroke="${INK}" stroke-width="5"/>`),
  music: P(`<path d="M12 40Q12 10 32 10Q52 10 52 40" fill="none" stroke="#E01A3C" stroke-width="6" stroke-linecap="round"/><rect x="6" y="34" width="14" height="20" rx="6" fill="#1B5FB0" ${L}/><rect x="44" y="34" width="14" height="20" rx="6" fill="#1B5FB0" ${L}/>`),
  film: P(`<rect x="6" y="12" width="52" height="36" rx="5" fill="${INK}"/><rect x="11" y="17" width="42" height="26" rx="2" fill="#7FB8FF"/><path d="M28 24l10 6 -10 6z" fill="#FDFAEF"/><path d="M24 48l-6 8M40 48l6 8" ${L}/>`),
  mama: P(`<circle cx="32" cy="24" r="12" fill="#F2C9A0" ${L}/><path d="M18 22q0 -16 14 -16t14 16q-6 -8 -14 -8t-14 8z" fill="#6B3E1F" ${L} stroke-width="2"/><path d="M12 58q2 -20 20 -20t20 20z" fill="#E01A3C" ${L}/>`),
  brother: P(`<circle cx="32" cy="24" r="12" fill="#F2C9A0" ${L}/><path d="M20 20q2 -12 12 -12t12 12q-12 -4 -24 0z" fill="#2A1F18"/><path d="M12 58q2 -20 20 -20t20 20z" fill="#1B5FB0" ${L}/>`),
  friend: P(`<circle cx="32" cy="24" r="12" fill="#E6AE78" ${L}/><path d="M20 24q-4 18 4 24M44 24q4 18 -4 24" stroke="#F5B820" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M12 58q2 -20 20 -20t20 20z" fill="#9CCB86" ${L}/>`),
  yes: P(`<circle cx="32" cy="32" r="26" fill="#9CCB86" ${L}/><path d="M20 32l8 9 16 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  no: P(`<circle cx="32" cy="32" r="26" fill="#F7A8B5" ${L}/><path d="M22 22l20 20M42 22l-20 20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`),
}
export const clock = (h: number) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="24" fill="#FDFAEF" ${L}/><circle cx="16" cy="12" r="6" fill="#F5B820" ${L} stroke-width="2"/><circle cx="48" cy="12" r="6" fill="#F5B820" ${L} stroke-width="2"/>
  <path d="M32 34V16" ${L}/><path d="M32 34 L${32 + 13 * Math.sin((h / 12) * 2 * Math.PI)} ${34 - 13 * Math.cos((h / 12) * 2 * Math.PI)}" stroke="#E01A3C" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="34" r="3" fill="${INK}"/></svg>`

const SCENE_RU = ['Утро субботы: будильник, солнце встаёт', 'Завтрак: кофе и хачапури', 'Бомбора идёт к морю', 'На пляже: музыка в наушниках', 'Вечер: звонок маме', 'Ночь: фильм и сон']

export const SATURDAY: StoryDef = {
  id: 'saturday',
  title: 'Суббота Бомборы',
  place: 'yard',
  css: SATURDAY_CSS,
  frames: RAW.map((s, i) => ({ art: s.bg, fg: s.fg, scene: SCENE_RU[i], pup: { mood: s.mood, pose: s.pose, walk: s.walk, extra: s.extra, ...s.pup } })),
  lines: [
    // ✔ — приветствие из «Знакомства» (intro:gamarjoba)
    { who: 'nino', frame: 0, ka: 'გამარჯობა!', ru: 'Привет!', gloss: { 'გამარჯობა': 'привет' } },
    // ⚑ дальше — фразы макета из слов «Моего дня»
    { who: 'bombora', frame: 0, ka: 'შაბათს რვა საათზე ვიღვიძებ.', ru: 'В субботу я просыпаюсь в восемь.', gloss: { 'შაბათს': 'в субботу', 'რვა': 'восемь', 'საათზე': 'часов (во сколько)', 'ვიღვიძებ': 'просыпаюсь' } },
    { who: 'bombora', frame: 1, ka: 'დილით ყავას ვსვამ და ხაჭაპურს ვჭამ.', ru: 'Утром пью кофе и ем хачапури.', gloss: { 'დილით': 'утром', 'ყავას': 'кофе', 'ვსვამ': 'пью', 'და': 'и', 'ხაჭაპურს': 'хачапури', 'ვჭამ': 'ем' } },
    { who: 'bombora', frame: 2, ka: 'მერე ზღვაზე მივდივარ.', ru: 'Потом иду на море.', gloss: { 'მერე': 'потом', 'ზღვაზე': 'на море', 'მივდივარ': 'иду' } },
    { who: 'bombora', frame: 3, ka: 'ზღვაზე მუსიკას ვუსმენ.', ru: 'На море слушаю музыку.', gloss: { 'ზღვაზე': 'на море', 'მუსიკას': 'музыку', 'ვუსმენ': 'слушаю' } },
    { who: 'bombora', frame: 4, ka: 'საღამოს დედას ვურეკავ.', ru: 'Вечером звоню маме.', gloss: { 'საღამოს': 'вечером', 'დედას': 'маме', 'ვურეკავ': 'звоню' } },
    { who: 'bombora', frame: 5, ka: 'მერე ფილმს ვუყურებ და ვიძინებ.', ru: 'Потом смотрю фильм и засыпаю.', gloss: { 'მერე': 'потом', 'ფილმს': 'фильм', 'ვუყურებ': 'смотрю', 'და': 'и', 'ვიძინებ': 'засыпаю' } },
  ],
}

const p = (k: string) => PROP[k]
/** Вопросы по ступеням — из макета; line — реплика, которая отвечает. */
export const SATURDAY_QS: Record<1 | 2 | 3 | 4 | 5, StoryQ[]> = {
  1: [
    { ask: 'Что Бомбора пьёт утром?', options: ['кофе', 'чай', 'воду'], icons: [p('coffee'), p('tea'), p('water')], right: 0, line: 2 },
    { ask: 'Куда она идёт потом?', options: ['на море', 'в магазин', 'на работу'], icons: [p('sea'), p('shop'), p('work')], right: 0, line: 3 },
  ],
  2: [
    { ask: 'Что Бомбора ест утром?', options: ['фрукты', 'хачапури', 'ничего'], icons: [p('fruit'), p('khach'), p('water')], right: 1, line: 2 },
    { ask: 'Что она делает на море?', options: ['читает', 'тренируется', 'слушает музыку'], icons: [p('read'), p('sport'), p('music')], right: 2, line: 4 },
  ],
  3: [
    { ask: '«Вечером Бомбора звонит маме»', options: ['Правда', 'Нет'], icons: [p('yes'), p('no')], right: 0, line: 5 },
    { ask: 'Кто сказал «Привет!»?', options: ['Нино', 'Бомбора', 'кот'], who: ['nino', 'bombora', 'cat'], right: 0, line: 0 },
    { ask: '«Перед сном Бомбора читает книгу»', options: ['Правда', 'Нет'], icons: [p('yes'), p('no')], right: 1, line: 6 },
  ],
  4: [
    { ask: 'Что было сразу после завтрака?', options: ['море', 'фильм', 'звонок маме'], icons: [p('sea'), p('film'), p('mama')], right: 0, line: 3 },
    { ask: 'Во сколько Бомбора просыпается?', options: ['7:00', '8:00', '9:00'], icons: [clock(7), clock(8), clock(9)], right: 1, line: 1 },
  ],
  5: [
    { ask: 'Во сколько Бомбора просыпается?', options: ['7:00', '8:00', '9:00'], icons: [clock(7), clock(8), clock(9)], right: 1, line: 1 },
    { ask: 'Кому она звонит вечером?', options: ['брату', 'подруге', 'маме'], icons: [p('brother'), p('friend'), p('mama')], right: 2, line: 5 },
    { ask: 'Что было раньше всего?', options: ['море', 'хачапури', 'фильм'], icons: [p('sea'), p('khach'), p('film')], right: 1, line: 2 },
  ],
}

/** Для скрипта озвучки: node scripts/audio/gen-clips.mjs lk-demo --story all --data src/lessonkit/demo/stories.ts */
export const STORIES: StoryDef[] = [SATURDAY]
