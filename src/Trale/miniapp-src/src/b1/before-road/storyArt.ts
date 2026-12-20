// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Дорога»: живые сцены 320×220 на пути Тбилиси — Батуми, кукла Бомборы (pup),
// свои движения (STORY_CSS): за окном вагона бежит пейзаж, у поезда идёт пар, на море — волны и чайки.
// Классы и id градиентов — с префиксом br-. Без надписей и букв.
import type { StoryFrame } from '../../lessonkit/data'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`

// ── небо по времени суток ──
const SKY = { morning: ['#FFD9A8', '#FFF3DC'], day: ['#8CC8F5', '#E4F4FF'], evening: ['#F7A26A', '#FFE0B8'], night: ['#1E2A5A', '#4A4A86'] }
const sky = (k, t) => `<defs>${lg(`br-${k}-sky`, SKY[t][0], SKY[t][1])}</defs><rect width="320" height="220" fill="url(#br-${k}-sky)"/>` +
  (t === 'night' ? `<g fill="#FFF6D0">${[[30, 20], [80, 40], [140, 18], [210, 30], [270, 16], [300, 50]].map(([x, y]) => `<circle class="br-star" cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g><circle cx="262" cy="36" r="13" fill="#FFF3C4"/><circle cx="268" cy="31" r="11" fill="${SKY.night[0]}"/>` : '') +
  (t === 'day' || t === 'morning' ? `<g class="br-cloud" fill="#fff" opacity=".9"><circle cx="60" cy="30" r="10"/><circle cx="74" cy="26" r="12"/><circle cx="88" cy="31" r="9"/></g>` : '')
const sun = (x, y, c = '#FFD45A') => `<circle cx="${x}" cy="${y}" r="22" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="14" fill="${c}"/>`
const hills = (y, c1 = '#A9B7C9', c2 = '#8FB48A') => `<path d="M0 ${y}l40-34 30 20 44-46 40 36 34-22 44 40 30-18 58 30V220H0z" fill="${c1}"/><path d="M96 ${y - 60}l-8 12 8-3 8 4z M200 ${y - 56}l-7 11 7-3 7 4z" fill="#fff"/><path d="M0 ${y + 16}q80-30 160-6t160-8V220H0z" fill="${c2}"/>`
const sea = (y) => `<rect y="${y}" width="320" height="${220 - y}" fill="#2F7FCC"/><rect y="${y}" width="320" height="8" fill="#5AA6E6"/><g class="br-wave" stroke="#fff" stroke-width="2" fill="none" opacity=".75">${[[20, 12], [110, 24], [200, 14], [260, 30], [60, 36]].map(([x, d]) => `<path d="M${x} ${y + d}q6-5 12 0t12 0"/>`).join('')}</g>`
const gull = (x, y) => `<g class="br-gull" transform="translate(${x} ${y})"><path d="M0 0q7-7 13 0q6-7 13 0" fill="none" ${L2} stroke-width="2.4"/></g>`
const house = (x, y, s = 1, lit = false) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0V-30H22V0z" fill="#FFF3DC" ${L2}/><path d="M-28 -28L0 -52L28 -28z" fill="#C4472C" ${L2}/><rect x="-14" y="-22" width="10" height="10" fill="${lit ? '#FFD45A' : '#9CCBEF'}" ${L2}/><rect x="4" y="-22" width="10" height="22" fill="#7A4A26" ${L2}/></g>`

// ── поезд сбоку ──
const loco = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="0" y="-8" width="62" height="6" fill="${INK}"/>
  <path d="M2 -46h26v38H2z" fill="#C8302A" ${L2}/><path d="M-1 -52h32v7H-1z" fill="#8A1A14" ${L2}/><rect x="7" y="-40" width="16" height="12" fill="#CFEAFB" ${L2}/>
  <path d="M28 -32h26q8 0 8 8v16H28z" fill="#2C66B4" ${L2}/><rect x="40" y="-46" width="9" height="14" fill="${INK}"/>
  <circle cx="62" cy="-20" r="3.5" fill="#FFD45A" ${L2}/>
  ${[12, 30, 50].map((cx) => `<circle cx="${cx}" cy="-5" r="7" fill="#2A2228" ${L2}/><circle cx="${cx}" cy="-5" r="2.4" fill="#C9CED6"/>`).join('')}
  <g class="br-puff"><circle cx="45" cy="-58" r="7" fill="#fff" ${L2} stroke-width="1.4"/><circle cx="36" cy="-70" r="9" fill="#fff" ${L2} stroke-width="1.4"/></g>
</g>`
const wagon = (x, y, s = 1, lit = false) => `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="0" y="-8" width="72" height="5" fill="${INK}"/>
  <path d="M2 -44h68q4 0 4 4v32H-2v-32q0-4 4-4z" fill="#C8302A" ${L2}/><path d="M-2 -48h76l-3 4H1z" fill="#3A2A22"/>
  ${[6, 26, 46].map((wx) => `<rect x="${wx}" y="-38" width="14" height="13" rx="2" fill="${lit ? '#FFD45A' : '#CFEAFB'}" ${L2}/>`).join('')}
  <path d="M4 -16h64" stroke="#FFF6E2" stroke-width="2.4" opacity=".7"/>
  ${[14, 58].map((cx) => `<circle cx="${cx}" cy="-4" r="6" fill="#2A2228" ${L2}/>`).join('')}
</g>`
const train = (x, y, s = 1, lit = false) => wagon(x, y, s, lit) + wagon(x + 76 * s, y, s, lit) + loco(x + 152 * s, y, s)
const rails = (y) => `<rect y="${y}" width="320" height="10" fill="#B9A27E"/><path d="M0 ${y + 2}h320M0 ${y + 7}h320" stroke="#5B636E" stroke-width="2"/>`

// ── Нино (анфас): x,y — ступни ──
const nino = (x, y, s = 1, wave = false) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${limb('M-7 -28V-3', '#F6CBA8', 5.5)}${limb('M7 -28V-3', '#F6CBA8', 5.5)}
  <path d="M-17 -80Q-18 -100 0 -100Q18 -100 17 -80L19 -54Q12 -50 9 -58H-9Q-12 -50-19-54Z" fill="#3A2412" ${L2}/>
  ${limb('M-12 -60Q-20 -46 -19 -34', '#F6CBA8', 5)}${wave ? `<g class="br-wavehand">${limb('M12 -60Q22 -76 22 -94', '#F6CBA8', 5)}</g>` : limb('M12 -60Q20 -46 19 -34', '#F6CBA8', 5)}
  <path d="M-13 -64Q0 -69 13 -64L22 -26Q0 -21 -22 -26Z" fill="#E01A3C" ${L}/>
  <circle cx="0" cy="-81" r="14" fill="#F6CBA8" ${L} stroke-width="2.5"/><circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/><path d="M-4 -74q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/>
  <path d="M-14 -83Q-13 -97 0 -96Q13 -97 14 -83Q7 -91-1-89Q-8 -89-14 -83Z" fill="#3A2412"/>
</g>`
const phone = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-10" y="-18" width="20" height="34" rx="4" fill="#1B5FB0" ${L2}/><rect x="-6" y="-13" width="12" height="20" fill="#BFE3FF"/><g class="br-ring" fill="none" stroke="#1B5FB0" stroke-width="2"><path d="M14 -16q6 6 0 12"/><path d="M19 -20q10 10 0 20"/></g></g>`

// ── сцены ──
// Вид из окна вагона: рама, столик, стакан чая; пейзаж за окном бежит (br-scroll)
const VIEW = {
  city: (k) => `<g fill="#D9C7A6" ${L2}>${[0, 30, 64, 100, 130, 170, 200, 240, 270, 310].map((x, i) => `<rect x="${x}" y="${140 - (i % 3) * 14}" width="24" height="${50 + (i % 3) * 14}"/>`).join('')}</g>`,
  mount: (k) => hills(176),
  bridge: (k) => `<rect y="160" width="640" height="40" fill="#3C8DD6"/><g stroke="#A8361E" stroke-width="4" fill="none">${[0, 80, 160, 240, 320, 400].map((x) => `<path d="M${x} 160q40-30 80 0"/>`).join('')}</g><path d="M0 128h640" stroke="#A8361E" stroke-width="4"/>`,
  sea: (k) => sea(146) + sun(250, 120),
  night: (k) => `<g fill="#2C2F55">${hills(178, '#2C2F55', '#23264A')}</g><g fill="#FFD45A">${[40, 120, 220, 290].map((x) => `<rect x="${x}" y="168" width="5" height="5"/>`).join('')}</g>`,
}
const inWagon = (k, t, view, tea = true) => S(`${sky(k, t)}
  <g class="br-scroll">${VIEW[view](k)}<g transform="translate(320 0)">${VIEW[view](k)}</g></g>
  <path d="M0 0h320v220H0z M34 92h252v84H34z" fill-rule="evenodd" fill="#7A4A2A"/>
  <rect x="34" y="92" width="252" height="84" fill="none" ${L}/><path d="M160 92v84" ${L}/>
  <rect x="0" y="0" width="320" height="84" fill="#5E3A20"/>
  <path d="M20 182h280v12H20z" fill="#C98B4A" ${L2}/><path d="M40 194v26M280 194v26" ${L}/>
  ${tea ? `<g transform="translate(232 182)"><path d="M-9 -26h18l-2 26h-14z" fill="#F5D9A8" ${L2}/><path d="M-8 -18h16" stroke="#C4472C" stroke-width="5" opacity=".6"/><path d="M-12 0h24" ${L2}/><g class="br-steam" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M-3 -30q-4-6 0-12"/><path d="M4 -30q4-6 0-12"/></g></g>` : ''}`)
// Перрон: вокзал, поезд стоит, пар
const platform = (k, t, o = {}) => S(`${sky(k, t)}${o.sea ? sea(120) : hills(130)}
  ${o.mount ? `<path d="M170 150l70-56 70 56z" fill="#8C9CAB" ${L2}/><path d="M240 94l-14 11 8-2 6 4 6-4 8 2z" fill="#fff"/>` : ''}
  <g transform="translate(${o.sea ? 214 : 20} 18)"><path d="M0 150V96h96v54z" fill="#F2DDB0" ${L2}/><path d="M-8 98l56-30 56 30z" fill="#C4472C" ${L2}/><circle cx="48" cy="84" r="7" fill="#FDFAEF" ${L2}/><path d="M48 80v4l3 2" ${L2} stroke-width="1.4"/>
  <path d="M38 150v-26a10 10 0 0 1 20 0v26z" fill="#4A3A2A" ${L2}/><rect x="8" y="108" width="18" height="16" fill="${t === 'night' ? '#FFD45A' : '#9CCBEF'}" ${L2}/><rect x="70" y="108" width="18" height="16" fill="${t === 'night' ? '#FFD45A' : '#9CCBEF'}" ${L2}/></g>
  <rect y="168" width="320" height="14" fill="#D8C7A6"/><path d="M0 168h320" ${L2}/>
  ${rails(200)}${train(o.sea ? -110 : 40, 204, 0.85, t === 'night')}
  ${o.nino ? nino(o.sea ? 190 : 250, 178, 0.55, true) : ''}`)
// Ларёк на станции: хачапури и кофе
const kiosk = (k) => S(`${sky(k, 'day')}${sun(270, 40)}${hills(120)}
  <rect y="176" width="320" height="44" fill="#D8C7A6"/>
  <g transform="translate(150 182)"><path d="M0 0V-70h140V0z" fill="#FFF3DC" ${L2}/><path d="M-8 -70h156l-10-22H2z" fill="#E01A3C" ${L2}/><path d="M18 -92l-10 22M44 -92l-6 22M70 -92v22M96 -92l6 22M122 -92l10 22" stroke="#fff" stroke-width="5"/>
  <path d="M-4 -26h148v10H-4z" fill="#C98B4A" ${L2}/>
  <g transform="translate(34 -32)"><path d="M-20 0q-2-12 20-12t20 12q-20 6-40 0z" fill="#F5C26B" ${L2}/><ellipse cx="0" cy="-5" rx="9" ry="4" fill="#FFE680" ${L2} stroke-width="1.4"/><circle cx="0" cy="-6" r="3" fill="#F5A623"/></g>
  <g transform="translate(96 -30)"><path d="M-8 -14h16l-2 14h-12z" fill="#FDFAEF" ${L2}/><path d="M8 -10q6 0 6 4t-6 4" fill="none" ${L2}/><g class="br-steam" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M-2 -18q-3-5 0-10"/><path d="M4 -18q3-5 0-10"/></g></g></g>
  ${rails(204)}`)
// Вершина горы: флажок, облака внизу
const mountTop = (k) => S(`${sky(k, 'day')}${sun(60, 44)}
  <path d="M10 220L170 128L330 220z" fill="#8C9CAB" ${L}/><path d="M170 128l-20 12 10-1 10 6 10-6 10 1z" fill="#fff" ${L2}/>
  <path d="M200 146v-30" ${L}/><path class="br-flag" d="M200 116l22 7-22 7z" fill="#E01A3C" ${L2}/>
  <g class="br-cloud2" fill="#fff" opacity=".95"><circle cx="30" cy="200" r="16"/><circle cx="58" cy="196" r="20"/><circle cx="280" cy="204" r="18"/><circle cx="306" cy="196" r="14"/></g>`)
// Поезд на мосту над рекой
const onBridge = (k, t) => S(`${sky(k, t)}${t === 'night' ? '' : sun(270, 42)}${hills(110, t === 'night' ? '#2C2F55' : '#A9B7C9', t === 'night' ? '#23264A' : '#8FB48A')}
  <rect y="160" width="320" height="60" fill="${t === 'night' ? '#24407A' : '#3C8DD6'}"/><g class="br-wave" stroke="#fff" stroke-width="2" fill="none" opacity=".6"><path d="M40 190q6-5 12 0t12 0"/><path d="M180 200q6-5 12 0t12 0"/></g>
  <g stroke="#A8361E" stroke-width="5" fill="none">${[0, 80, 160, 240].map((x) => `<path d="M${x} 220q40-56 80 0"/>`).join('')}</g>
  <rect y="146" width="320" height="10" fill="#A8361E" ${L2}/>
  <g class="br-drive">${train(-20, 146, 0.8, t === 'night')}</g>`)
// Набережная Батуми: море, солнце, чайки
const shore = (k, t = 'day') => S(`${sky(k, t)}${sun(t === 'evening' ? 160 : 250, t === 'evening' ? 118 : 50, t === 'evening' ? '#FF8A4C' : '#FFD45A')}${sea(118)}
  ${gull(60, 118)}${gull(120, 132)}
  <path d="M0 180q160-14 320 0V220H0z" fill="#E8D3A6" ${L2}/>
  <g transform="translate(260 196)"><path d="M0 0V-46" stroke="#7A4A26" stroke-width="5"/><path d="M0 -46q-20-4-26 8M0 -46q20-4 26 8M0 -46q-8-16-22-14M0 -46q8-16 22-14" fill="none" stroke="#4E9A45" stroke-width="5" stroke-linecap="round"/></g>`)
// Магазин: прилавок, хлеб
const shop = (k) => S(`<rect width="320" height="220" fill="#FBE7C2"/>
  <g transform="translate(0 84)">${[40, 110, 180, 250].map((x) => `<path d="M${x} 20h60v56h-60z" fill="#E8C690" ${L2}/><path d="M${x} 48h60" ${L2}/>`).join('')}
  ${[52, 122, 192, 262].map((x, i) => `<rect x="${x}" y="${30}" width="12" height="16" rx="3" fill="${['#E01A3C', '#1B5FB0', '#2E8B57', '#F5B820'][i]}" ${L2}/><rect x="${x + 22}" y="${30}" width="12" height="16" rx="3" fill="${['#F5B820', '#E01A3C', '#1B5FB0', '#2E8B57'][i]}" ${L2}/>`).join('')}</g>
  <path d="M20 172h280v48H20z" fill="#C98B4A" ${L}/><path d="M20 172h280" stroke="#E8B070" stroke-width="5"/>
  <g transform="translate(190 168)"><path d="M-36 0q0-18 36-18t36 18z" fill="#E0A458" ${L2}/><path d="M-20 -10l6-6M-4 -12l6-6M12 -10l6-6" ${L2} stroke-width="1.6"/></g>`)
// Дом утром / вечером / ночью
const homeOut = (k, t) => S(`${sky(k, t)}${t === 'morning' ? sun(60, 60, '#FFB347') : ''}${hills(140)}
  <rect y="176" width="320" height="44" fill="#9BD17A"/>${house(160, 184, 1.5, t === 'night' || t === 'evening')}
  <path d="M168 180q20 20 60 30" stroke="#D8C7A6" stroke-width="10" fill="none" stroke-linecap="round"/>`)
const bedroom = (k, t) => S(`<rect width="320" height="220" fill="${t === 'night' ? '#3A3A66' : '#FBE7C2'}"/>
  <g transform="translate(206 98)"><rect width="84" height="64" fill="${t === 'night' ? '#1E2A5A' : '#BFE3F7'}" ${L}/>${t === 'night' ? '<circle cx="58" cy="20" r="9" fill="#FFF3C4"/>' : '<g class="br-sunup"><circle cx="28" cy="46" r="12" fill="#FFB347"/></g>'}<path d="M42 0v64M0 32h84" ${L2}/></g>
  <path d="M20 160h150v30H20z" fill="#7FB8E6" ${L}/><path d="M20 140h40v20H20z" fill="#FDFAEF" ${L2}/><path d="M20 120v80M170 150v50" ${L}/>
  <rect y="200" width="320" height="20" fill="#C98B4A"/>`)

const F = (scene, art, pup) => ({ scene, art, ...(pup ? { pup } : {}) })
const P = (mood, pose, left, bottom = 6, h = 60) => (pose === 'walk' ? { mood, pose: 'rest', walk: true, left, bottom, h } : { mood, pose, left, bottom, h })

export const FRAMES: Record<string, StoryFrame[]> = {
  morning: [
    F('Утро: Бомбора проснулся, в окне встаёт солнце', bedroom('m0', 'morning'), P('happy', 'stretch', 30, 8, 62)),
    F('Бомбора выходит из дома, утро', homeOut('m1', 'morning'), P('happy', 'walk', 72, 4, 46)),
    F('Перрон: поезд стоит у вокзала, идёт пар', platform('m2', 'morning'), P('cheer', 'point', 74, 5, 42)),
    F('Вагон: за окном бежит город, на столике чай', inWagon('m3', 'morning', 'city'), P('happy', 'rest', 22, 4, 62)),
    F('За окном мост над рекой', inWagon('m4', 'day', 'bridge', false), P('cheer', 'point', 22, 4, 62)),
    F('За окном море и солнце', inWagon('m5', 'day', 'sea', false), P('cheer', 'jump', 24, 4, 62)),
  ],
  stop: [
    F('Поезд остановился на станции в горах', platform('s0', 'day', { mount: true }), P('happy', 'walk', 70, 5, 42)),
    F('Солнечно, у станции ларёк', kiosk('s1'), P('happy', 'rest', 18, 8, 56)),
    F('У ларька: хачапури и кофе', kiosk('s2'), P('cheer', 'point', 26, 8, 56)),
    F('Бомбора снова садится в вагон', platform('s3', 'day', { mount: true }), P('happy', 'walk', 30, 5, 42)),
  ],
  mount: [
    F('Поезд остановился у гор', platform('t0', 'day', { mount: true }), P('happy', 'walk', 70, 5, 42)),
    F('Бомбора на вершине горы', mountTop('t1'), P('cheer', 'jump', 40, 36, 40)),
    F('Поезд едет по мосту', onBridge('t2', 'day')),
    F('Снова в вагоне', inWagon('t3', 'day', 'mount'), P('happy', 'rest', 22, 4, 62)),
  ],
  batumi: [
    F('Батуми: поезд у моря, Нино встречает', platform('b0', 'day', { sea: true, nino: true }), P('cheer', 'point', 40, 5, 42)),
    F('Магазин: на прилавке хлеб', shop('b1'), P('happy', 'point', 18, 6, 60)),
    F('Мост через реку', onBridge('b2', 'day')),
    F('Набережная: море, пальма, чайки', shore('b3'), P('happy', 'rest', 30, 4, 50)),
    F('Вечер у моря: солнце садится', shore('b4', 'evening'), P('cheer', 'jump', 30, 4, 50)),
  ],
  back: [
    F('Нино звонит Бомборе', homeOut('k0', 'day') , P('happy', 'rest', 24, 4, 48)),
    F('Вечер: на перроне, поезд в Тбилиси', platform('k1', 'evening'), P('happy', 'walk', 74, 5, 42)),
    F('Ночь за окном вагона', inWagon('k2', 'night', 'night', false), P('think', 'rest', 22, 4, 62)),
    F('Ночная станция: поезд стоит, в окнах свет', platform('k3', 'night'), P('happy', 'point', 74, 5, 42)),
    F('Ночью по мосту', onBridge('k4', 'night')),
    F('Дом ночью: в окне свет, Бомбора спит', bedroom('k5', 'night'), P('sleep', 'sleep', 22, 14, 52)),
  ],
  trip: [
    F('Нино спрашивает по телефону', homeOut('p0', 'morning'), P('happy', 'rest', 24, 4, 48)),
    F('В вагоне: за окном горы', inWagon('p1', 'day', 'mount'), P('happy', 'rest', 22, 4, 62)),
    F('Бомбора на вершине горы', mountTop('p2'), P('cheer', 'jump', 40, 36, 40)),
    F('За окном море', inWagon('p3', 'day', 'sea', false), P('cheer', 'point', 22, 4, 62)),
    F('Поезд на мосту', onBridge('p4', 'day')),
    F('Батуми: Нино встречает на перроне', platform('p5', 'evening', { sea: true, nino: true }), P('cheer', 'jump', 40, 5, 42)),
  ],
}
// телефон Нино — передний план кадров с вопросом по телефону
FRAMES.back[0].fg = S(phone(250, 110))
FRAMES.trip[0].fg = S(phone(250, 110))

export const STORY_CSS = `
.ss.on .br-scroll { animation: br-scroll 9s linear infinite; }
@keyframes br-scroll { to { transform: translateX(-320px) } }
.ss.on .br-puff { animation: br-puff 2.4s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes br-puff { 0% { transform: translate(0, 8px) scale(.6); opacity: 0 } 25% { opacity: 1 } 100% { transform: translate(-16px, -22px) scale(1.4); opacity: 0 } }
.ss.on .br-steam path { animation: br-steam 1.8s ease-in infinite; } .ss.on .br-steam path:nth-child(2) { animation-delay: .7s; }
@keyframes br-steam { 0% { transform: translateY(6px); opacity: 0 } 30% { opacity: .95 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .br-wave { animation: br-wave 2.4s ease-in-out infinite alternate; }
@keyframes br-wave { to { transform: translateX(12px) } }
.ss.on .br-gull { animation: br-gull 6s ease-in-out infinite alternate; }
@keyframes br-gull { to { translate: 40px -10px } }
.ss.on .br-cloud { animation: br-drift 12s ease-in-out infinite alternate; } .ss.on .br-cloud2 { animation: br-drift 9s ease-in-out infinite alternate-reverse; }
@keyframes br-drift { to { transform: translateX(30px) } }
.ss.on .br-flag { animation: br-flag .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: left center; }
@keyframes br-flag { to { transform: scaleX(.8) skewY(4deg) } }
.ss.on .br-drive { animation: br-drive 7s linear infinite; }
@keyframes br-drive { from { transform: translateX(-60px) } to { transform: translateX(120px) } }
.ss.on .br-star { animation: br-twinkle 1.4s ease-in-out infinite alternate; }
@keyframes br-twinkle { from { opacity: .3 } to { opacity: 1 } }
.ss.on .br-ring { animation: br-ringing .6s ease-in-out infinite alternate; }
@keyframes br-ringing { from { opacity: .2 } to { opacity: 1 } }
.ss.on .br-wavehand { animation: br-hand .5s ease-in-out infinite alternate; transform-origin: 12px -60px; }
@keyframes br-hand { to { transform: rotate(14deg) } }
.br-sunup { transform: translateY(18px); transition: transform 2.2s cubic-bezier(.2,.8,.3,1); } .ss.on .br-sunup { transform: none; }
@media (prefers-reduced-motion: reduce) { .ss [class^="br-"] { animation: none !important; } }
`
