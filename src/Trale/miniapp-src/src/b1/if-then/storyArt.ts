// @ts-nocheck — SVG-строки кадров, как в образце lessonkit/demo/saturday.ts.
// Кадры «Историй на слух» модуля «Если…»: живые сцены 320×220 в Батуми — комната с окном (за окном погода),
// улица под дождём, метро, крыша в снегу, кухня, магазин, дверь Нино, набережная. Кукла Бомборы (pup), Нино и кот — SVG.
// Свои движения (STORY_CSS): идёт дождь или снег, плывут облака, светит солнце, звонит телефон, идёт пар.
// Классы и id градиентов — с префиксом it-. Без надписей и букв.
import type { StoryFrame } from '../../lessonkit/data'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`
const L2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMax slice">${inner}</svg>`
const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const limb = (d, col, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`

// ── погода: небо и то, что падает ──
const SKY = { sun: ['#6FB8F2', '#E4F4FF'], rain: ['#7F93A8', '#C9D3DC'], snow: ['#B8C8D8', '#F4F7FA'], evening: ['#F39A6A', '#FFE1BE'], night: ['#1E2A5A', '#4A4A86'], cloud: ['#A9C1D6', '#E9EEF2'] }
const sky = (k, w, x = 0, y = 0, wd = 320, ht = 220) => `<defs>${lg(`it-${k}-sky`, SKY[w][0], SKY[w][1])}</defs><rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="url(#it-${k}-sky)"/>`
const cloud = (x, y, s = 1, c = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle cx="0" cy="0" r="12"/><circle cx="16" cy="-7" r="15"/><circle cx="33" cy="0" r="11"/><rect x="0" y="-2" width="33" height="13"/></g>`
const sun = (x, y, c = '#FFD45A') => `<g class="it-sun"><circle cx="${x}" cy="${y}" r="24" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="14" fill="${c}"/></g>`
const rain = (x0, x1, y0, y1) => { let s = ''; for (let i = 0; i < 14; i++) { const x = x0 + ((i * 37) % (x1 - x0)), y = y0 + ((i * 53) % Math.max(1, y1 - y0 - 12)); s += `<path d="M${x} ${y}l-3 10"/>` } return `<g class="it-rain" stroke="#E4F0FF" stroke-width="2" stroke-linecap="round">${s}</g>` }
const snow = (x0, x1, y0, y1) => { let s = ''; for (let i = 0; i < 14; i++) { const x = x0 + ((i * 41) % (x1 - x0)), y = y0 + ((i * 29) % Math.max(1, y1 - y0 - 6)); s += `<circle cx="${x}" cy="${y}" r="2.6"/>` } return `<g class="it-snow" fill="#fff">${s}</g>` }
const weather = (k, w, x, y, wd, ht) => sky(k, w, x, y, wd, ht) +
  (w === 'sun' ? sun(x + wd * 0.75, y + ht * 0.3) : w === 'evening' ? sun(x + wd * 0.5, y + ht * 0.8, '#FF8A4C') : '') +
  (w === 'night' ? `<circle cx="${x + wd * 0.7}" cy="${y + ht * 0.3}" r="9" fill="#FFF3C4"/>` : '') +
  `<g class="it-cloud">${cloud(x + wd * 0.15, y + ht * 0.28, 0.8, w === 'rain' ? '#8A97A8' : '#fff')}${w === 'rain' || w === 'snow' || w === 'cloud' ? cloud(x + wd * 0.55, y + ht * 0.2, 0.9, w === 'rain' ? '#7A8798' : '#fff') : ''}</g>` +
  (w === 'rain' ? rain(x + 6, x + wd - 6, y + ht * 0.35, y + ht) : w === 'snow' ? snow(x + 6, x + wd - 6, y + ht * 0.3, y + ht) : '')

// ── Нино (анфас): x,y — ступни ──
const nino = (x, y, s = 1, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${limb('M-7 -28V-3', '#F6CBA8', 5.5)}${limb('M7 -28V-3', '#F6CBA8', 5.5)}
  <path d="M-17 -80Q-18 -100 0 -100Q18 -100 17 -80L19 -54Q12 -50 9 -58H-9Q-12 -50-19-54Z" fill="#3A2412" ${L2}/>
  ${limb('M-12 -60Q-20 -46 -19 -34', '#F6CBA8', 5)}${o.wave ? `<g class="it-wavehand">${limb('M12 -60Q22 -76 22 -94', '#F6CBA8', 5)}</g>` : o.phone ? limb('M12 -60Q26 -66 10 -80', '#F6CBA8', 5) + `<rect x="4" y="-92" width="9" height="16" rx="2" fill="#1B5FB0" ${L2}/>` : limb('M12 -60Q20 -46 19 -34', '#F6CBA8', 5)}
  <path d="M-13 -64Q0 -69 13 -64L22 -26Q0 -21 -22 -26Z" fill="${o.dress ?? '#E01A3C'}" ${L}/>
  <circle cx="0" cy="-81" r="14" fill="#F6CBA8" ${L} stroke-width="2.5"/><circle cx="-5" cy="-81" r="1.8" fill="${INK}"/><circle cx="5" cy="-81" r="1.8" fill="${INK}"/><path d="M-4 -74q4 3.5 8 0" fill="none" ${L2} stroke-width="1.6"/>
  <path d="M-14 -83Q-13 -97 0 -96Q13 -97 14 -83Q7 -91-1-89Q-8 -89-14 -83Z" fill="#3A2412"/>
  ${o.umb ? `<g class="it-umb"><path d="M-2 -60V-118" ${L2}/><path d="M-46 -112Q-2 -160 42 -112Q32 -120 20 -112Q10 -120-2 -112Q-14 -120-24 -112Q-36 -120-46 -112Z" fill="#E01A3C" ${L2}/></g>` : ''}
</g>`
// кот сидит: x,y — лапы
const cat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0q-4-24 14-26q18 2 14 26z" fill="#8A8A94" ${L2}/><path class="it-tail" d="M12 -4q18 -2 14 -22" fill="none" stroke="#8A8A94" stroke-width="5" stroke-linecap="round"/>
  <path d="M-11 -34l-3-12 9 6zM11 -34l3-12-9 6z" fill="#6E6E78" ${L2}/><ellipse cx="0" cy="-28" rx="12" ry="10" fill="#8A8A94" ${L2}/><circle cx="-4.5" cy="-29" r="1.6" fill="${INK}"/><circle cx="4.5" cy="-29" r="1.6" fill="${INK}"/><path d="M-1.5 -25h3l-1.5 2z" fill="#E87A8A"/></g>`
const phone = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-10" y="-18" width="20" height="34" rx="4" fill="#1B5FB0" ${L2}/><rect x="-6" y="-13" width="12" height="20" fill="#BFE3FF"/><g class="it-ring" fill="none" stroke="#E01A3C" stroke-width="2.4"><path d="M14 -16q6 6 0 12"/><path d="M19 -20q10 10 0 20"/></g></g>`
const steam = (x, y) => `<g class="it-steam" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M${x - 5} ${y}q-4-7 0-14"/><path d="M${x + 5} ${y}q4-7 0-14"/></g>`
const house = (x, y, s = 1, lit = false, roof = '#C4472C') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0V-30H22V0z" fill="#FFF3DC" ${L2}/><path d="M-28 -28L0 -52L28 -28z" fill="${roof}" ${L2}/><rect x="-14" y="-22" width="10" height="10" fill="${lit ? '#FFD45A' : '#9CCBEF'}" ${L2}/><rect x="4" y="-22" width="10" height="22" fill="#7A4A26" ${L2}/></g>`
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-46" stroke="#7A4A26" stroke-width="5"/><g class="it-leaves"><path d="M0 -46q-20-4-26 8M0 -46q20-4 26 8M0 -46q-8-16-22-14M0 -46q8-16 22-14" fill="none" stroke="#4E9A45" stroke-width="5" stroke-linecap="round"/></g></g>`

// ── комната: окно с погодой, внутри — что нужно по кадру ──
const room = (k, w, o = {}) => S(`<rect width="320" height="220" fill="${o.night ? '#3A3A66' : '#FBE7C2'}"/>
  <g>${weather(k, w, 196, 40, 100, 80)}</g><rect x="196" y="40" width="100" height="80" fill="none" ${L}/><path d="M246 40v80M196 80h100" ${L2}/>
  <rect y="196" width="320" height="24" fill="#C98B4A"/><path d="M0 196h320" ${L2}/>
  ${o.sofa ? `<path d="M20 168h130v28H20z" fill="#7FB8E6" ${L}/><path d="M20 140h22v56H20zM128 140h22v56h-22z" fill="#5E9BCB" ${L2}/><path d="M42 150h86v18H42z" fill="#9CCBEF" ${L2}/>` : ''}
  ${o.desk ? `<path d="M30 150h150v8H30z" fill="#A8692E" ${L2}/><path d="M40 158v38M170 158v38" ${L}/><rect x="84" y="112" width="56" height="38" rx="4" fill="#2C2F55" ${L2}/><rect x="90" y="118" width="44" height="26" fill="#9CCBEF"/><g transform="translate(160 142)"><path d="M-7 -14h14l-2 14h-10z" fill="#FDFAEF" ${L2}/>${steam(0, -16)}</g>` : ''}
  ${o.lamp ? `<path d="M250 140v56" ${L2}/><path d="M236 140h28l-6-20h-16z" fill="#FFD45A" ${L2}/><circle class="it-glow" cx="250" cy="136" r="26" fill="#FFE9A6" opacity=".35"/>` : ''}`)
// кухня: плита, кастрюля с паром, стол
const kitchen = (k, w, o = {}) => S(`<rect width="320" height="220" fill="#FFF1DA"/>
  ${weather(k, w, 30, 30, 80, 64)}<rect x="30" y="30" width="80" height="64" fill="none" ${L}/><path d="M70 30v64" ${L2}/>
  <path d="M180 130h110v66H180z" fill="#E9EEF2" ${L}/><circle cx="210" cy="150" r="8" fill="#5E6E82" ${L2}/><circle cx="260" cy="150" r="8" fill="#5E6E82" ${L2}/>
  <g transform="translate(235 130)"><path d="M-26 -30h52v26a6 6 0 0 1-6 6h-40a6 6 0 0 1-6-6z" fill="#E01A3C" ${L2}/><path d="M-30 -30h60" ${L}/>${steam(0, -34)}</g>
  <path d="M20 160h130v8H20z" fill="#A8692E" ${L2}/><path d="M30 168v28M140 168v28" ${L}/>
  ${o.bread ? `<path d="M50 160q0-14 26-14t26 14z" fill="#E0A458" ${L2}/>` : ''}${o.plates ? `<ellipse cx="60" cy="158" rx="20" ry="5" fill="#fff" ${L2}/><ellipse cx="110" cy="158" rx="20" ry="5" fill="#fff" ${L2}/><path d="M48 156q12-8 24 0M98 156q12-8 24 0" fill="#F5C26B" ${L2}/>` : ''}
  <rect y="196" width="320" height="24" fill="#C98B4A"/>`)
// улица: дома, дорога, погода; o.metro — вход в метро, o.taxi — пустая стоянка
const street = (k, w, o = {}) => S(`${weather(k, w, 0, 0, 320, 220)}
  ${house(40, 160, 1.4, w === 'evening' || w === 'night')}${house(130, 160, 1.1, false, '#8A5424')}${house(290, 160, 1.5, w === 'evening' || w === 'night', '#1B5FB0')}
  <rect y="160" width="320" height="60" fill="${w === 'rain' ? '#8C9198' : '#B9B2A4'}"/><path d="M0 160h320" ${L2}/>
  ${w === 'rain' ? `<g class="it-puddle" fill="#9CC4EE" opacity=".7"><ellipse cx="90" cy="196" rx="26" ry="5"/><ellipse cx="230" cy="206" rx="20" ry="4"/></g>` : ''}
  ${o.metro ? `<g transform="translate(200 160)"><path d="M0 0v-40h70v40z" fill="#E9EEF2" ${L2}/><path d="M-4 -44h78v8H-4z" fill="#E01A3C" ${L2}/><path d="M14 0v-26h42v26" fill="#2C2F55" ${L2}/><path d="M20 -8h30M24 -16h22" stroke="#9CA3AD" stroke-width="3"/></g>` : ''}
  ${o.taxi ? `<g transform="translate(196 176)"><path d="M0 0h90" stroke="#F5B820" stroke-width="4" stroke-dasharray="10 8"/><path d="M60 -40v40" ${L}/><rect x="48" y="-58" width="24" height="18" rx="3" fill="#F5B820" ${L2}/><path d="M54 -52h12M54 -46h12" stroke="${INK}" stroke-width="2"/></g>` : ''}
  ${o.nino ? nino(o.nino, 204, 0.62, { umb: o.umb, wave: o.wave }) : ''}`)
// крыша в снегу: лопата, сугробы
const roof = (k) => S(`${weather(k, 'snow', 0, 0, 320, 220)}
  <path d="M0 220V150l160-60 160 60v70z" fill="#C4472C" ${L}/><path d="M0 150l160-60 160 60-12 8q-20-12-40-4t-40-6q-24 10-46-2t-44 4q-22-10-44 2t-40-2z" fill="#fff" ${L2}/>
  <rect x="210" y="90" width="22" height="34" fill="#8A5424" ${L2}/><path d="M206 90h30" ${L}/>
  <g transform="translate(250 150) rotate(20)"><path d="M0 0v-40" stroke="#7A4A26" stroke-width="4"/><path d="M-9 0h18l-2 12h-14z" fill="#C9D6E3" ${L2}/></g>`)
// магазин: прилавок, хлеб, полки
const shop = (k) => S(`<rect width="320" height="220" fill="#FBE7C2"/>
  <g transform="translate(0 70)">${[30, 110, 190].map((x) => `<path d="M${x} 10h70v60h-70z" fill="#E8C690" ${L2}/><path d="M${x} 40h70" ${L2}/>`).join('')}
  ${[42, 122, 202].map((x, i) => `<rect x="${x}" y="18" width="12" height="18" rx="3" fill="${['#E01A3C', '#1B5FB0', '#2E8B57'][i]}" ${L2}/><rect x="${x + 22}" y="18" width="12" height="18" rx="3" fill="${['#F5B820', '#E01A3C', '#1B5FB0'][i]}" ${L2}/><rect x="${x + 44}" y="50" width="14" height="16" rx="3" fill="#F6D7A8" ${L2}/>`).join('')}</g>
  <path d="M20 168h280v52H20z" fill="#C98B4A" ${L}/><path d="M20 168h280" stroke="#E8B070" stroke-width="5"/>
  <g transform="translate(200 164)"><path d="M-36 0q0-18 36-18t36 18z" fill="#E0A458" ${L2}/><path d="M-20 -10l6-6M-4 -12l6-6M12 -10l6-6" ${L2} stroke-width="1.6"/></g>`)
// дверь Нино: кот у двери просится
const door = (k, w, o = {}) => S(`${weather(k, w, 0, 0, 320, 220)}
  <path d="M60 196V40h200v156z" fill="#FFF3DC" ${L}/><path d="M40 44l120-36 120 36z" fill="#C4472C" ${L2}/>
  <path d="M130 196V92h60v104z" fill="${o.open ? '#3A2A22' : '#8A5424'}" ${L2}/>${o.open ? `<path d="M130 92l-22 10v100l22-6z" fill="#8A5424" ${L2}/>` : '<circle cx="180" cy="146" r="4" fill="#F5B820"/>'}
  <rect x="80" y="100" width="34" height="30" fill="#9CCBEF" ${L2}/><rect x="206" y="100" width="34" height="30" fill="${o.lit ? '#FFD45A' : '#9CCBEF'}" ${L2}/>
  <rect y="196" width="320" height="24" fill="#B9B2A4"/><path d="M0 196h320" ${L2}/>
  ${o.cat ? cat(o.cat, 196, 0.9) : ''}${o.nino ? nino(o.nino, 196, 0.62, { wave: true }) : ''}`)
// набережная: море, пальмы, колесо
const shore = (k, w = 'sun') => S(`${weather(k, w, 0, 0, 320, 220)}
  <rect y="112" width="320" height="56" fill="#2F7FCC"/><rect y="112" width="320" height="6" fill="#5AA6E6"/>
  <g class="it-wave" stroke="#fff" stroke-width="2" fill="none" opacity=".75">${[[20, 12], [110, 26], [200, 16], [270, 34]].map(([x, d]) => `<path d="M${x} ${112 + d}q6-5 12 0t12 0"/>`).join('')}</g>
  <g transform="translate(60 112)"><path d="M-14 0L0 -40L14 0" stroke="#C9D6E3" stroke-width="3" fill="none"/><g class="it-wheel"><circle cx="0" cy="-40" r="30" fill="none" stroke="#FFFDF6" stroke-width="3"/>${[0, 1, 2, 3].map((i) => `<path d="M${-30 * Math.cos(i * 0.785)} ${-40 - 30 * Math.sin(i * 0.785)}L${30 * Math.cos(i * 0.785)} ${-40 + 30 * Math.sin(i * 0.785)}" stroke="#FFFDF6" stroke-width="1.4"/>`).join('')}</g></g>
  <path d="M0 168q160-12 320 0V220H0z" fill="#E8D3A6" ${L2}/>${palm(250, 186)}${palm(296, 190, 0.8)}`)

const F = (scene, art, pup?, fg?) => ({ scene, art, ...(pup ? { pup } : {}), ...(fg ? { fg } : {}) })
const P = (mood, pose, left, bottom = 6, h = 60) => (pose === 'walk' ? { mood, pose: 'rest', walk: true, left, bottom, h } : { mood, pose, left, bottom, h })
const PH = S(phone(268, 96))

export const FRAMES: Record<string, StoryFrame[]> = {
  forecast: [
    F('Нино звонит Бомборе: что делаем завтра?', room('f0', 'cloud', { sofa: true }), P('happy', 'rest', 20, 10, 56), PH),
    F('За окном солнце: если будет солнце — гулять', room('f1', 'sun', { lamp: false }), P('cheer', 'point', 30, 8, 60)),
    F('За окном дождь: если дождь — останемся дома', room('f2', 'rain', { sofa: true, lamp: true }), P('think', 'rest', 22, 10, 56)),
    F('Кот смотрит в окно: снег?', door('f3', 'cloud', { cat: 96 }), null),
    F('Утро: солнце, Нино и Бомбора идут гулять у моря', shore('f4', 'sun'), P('cheer', 'walk', 44, 6, 52), S(nino(150, 204, 0.6, { wave: true }))),
  ],
  rain: [
    F('За окном идёт дождь', room('r0', 'rain', { lamp: true }), P('think', 'rest', 24, 10, 58), PH),
    F('Улица под дождём: такси нет', street('r1', 'rain', { taxi: true }), P('think', 'rest', 26, 6, 48)),
    F('Вход в метро', street('r2', 'rain', { metro: true }), P('happy', 'walk', 40, 6, 48)),
    F('Нино раскрыла зонт и звонит', street('r3', 'rain', { nino: 150, umb: true }), null, PH),
  ],
  snow: [
    F('За окном снег', room('n0', 'snow', { sofa: true }), P('think', 'stretch', 26, 10, 58)),
    F('Крыша в снегу, лопата', roof('n1'), P('happy', 'point', 22, 8, 50), S(nino(240, 214, 0.55, { wave: true, dress: '#1B5FB0' }))),
    F('Кухня: кастрюля с паром, кот хочет есть', kitchen('n2', 'snow'), P('happy', 'rest', 4, 8, 52), S(cat(112, 196, 0.9))),
    F('Стол с ноутбуком и чашкой', room('n3', 'snow', { desk: true }), P('think', 'rest', 6, 10, 58)),
    F('Вечер: диван, лампа', room('n4', 'night', { sofa: true, lamp: true, night: true }), P('sleep', 'rest', 16, 12, 54)),
  ],
  guests: [
    F('Нино зовёт на обед', room('g0', 'sun', { sofa: true }), P('happy', 'rest', 20, 10, 56), PH),
    F('Магазин: на прилавке хлеб', shop('g1'), P('happy', 'point', 18, 6, 60)),
    F('Кухня Нино: кастрюля, кот у стола', kitchen('g2', 'sun', { bread: true }), null, S(cat(120, 196, 0.9) + nino(60, 214, 0.62, { dress: '#2E8B57' }))),
    F('Бомбора у двери Нино', door('g3', 'evening', { open: true, lit: true }), P('cheer', 'walk', 30, 4, 48)),
    F('Обед за столом', kitchen('g4', 'evening', { plates: true }), P('cheer', 'jump', 66, 8, 50), S(nino(40, 214, 0.6, { wave: true, dress: '#2E8B57' }))),
  ],
  call: [
    F('Нино звонит: можешь прийти?', room('c0', 'sun', { sofa: true }), P('happy', 'rest', 20, 10, 56), PH),
    F('Магазин: полки и прилавок', shop('c1'), P('think', 'point', 18, 6, 60)),
    F('Кот у двери Нино просится внутрь', door('c2', 'sun', { cat: 110, nino: 230 }), null),
    F('Диван у Нино', room('c3', 'evening', { sofa: true, lamp: true }), P('sleep', 'rest', 18, 12, 54)),
    F('Вечер: Бомбора уходит', street('c4', 'evening', { nino: 250, wave: true }), P('happy', 'walk', 30, 6, 48)),
  ],
  weekend: [
    F('Нино и Бомбора смотрят прогноз', room('w0', 'cloud', { sofa: true }), P('think', 'rest', 20, 10, 56), S(nino(230, 214, 0.6, {}))),
    F('Утро: солнечно', room('w1', 'sun', {}), P('cheer', 'jump', 30, 10, 56)),
    F('Магазин: хлеб на прилавке', shop('w2'), P('happy', 'point', 18, 6, 60)),
    F('У моря: можно отдохнуть', shore('w3', 'sun'), P('sleep', 'rest', 30, 6, 52), S(nino(200, 204, 0.6, {}))),
    F('Вечер у двери: пора идти', door('w4', 'evening', { nino: 236, lit: true }), P('happy', 'walk', 30, 4, 48)),
  ],
}

export const STORY_CSS = `
.ss.on .it-rain { animation: it-rain .7s linear infinite; }
@keyframes it-rain { from { transform: translateY(-14px) } to { transform: translateY(14px) } }
.ss.on .it-snow { animation: it-snow 3.2s linear infinite; }
@keyframes it-snow { from { transform: translate(0, -12px) } 50% { transform: translate(5px, 0) } to { transform: translate(0, 12px) } }
.ss.on .it-cloud { animation: it-drift 10s ease-in-out infinite alternate; }
@keyframes it-drift { to { transform: translateX(22px) } }
.ss.on .it-sun { animation: it-sun 2.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
@keyframes it-sun { to { transform: scale(1.08) } }
.ss.on .it-ring { animation: it-ring .55s ease-in-out infinite alternate; }
@keyframes it-ring { from { opacity: .2 } to { opacity: 1 } }
.ss.on .it-steam path { animation: it-steam 1.8s ease-in infinite; } .ss.on .it-steam path:nth-child(2) { animation-delay: .7s; }
@keyframes it-steam { 0% { transform: translateY(6px); opacity: 0 } 30% { opacity: .95 } 100% { transform: translateY(-14px); opacity: 0 } }
.ss.on .it-wave { animation: it-wave 2.4s ease-in-out infinite alternate; }
@keyframes it-wave { to { transform: translateX(12px) } }
.ss.on .it-wheel { animation: it-wheel 16s linear infinite; transform-box: fill-box; transform-origin: center; }
@keyframes it-wheel { to { transform: rotate(360deg) } }
.ss.on .it-leaves { animation: it-leaves 1.6s ease-in-out infinite alternate; transform-origin: 0 -46px; }
@keyframes it-leaves { to { transform: rotate(4deg) } }
.ss.on .it-tail { animation: it-tail .8s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: left bottom; }
@keyframes it-tail { to { transform: rotate(-12deg) } }
.ss.on .it-wavehand { animation: it-hand .5s ease-in-out infinite alternate; transform-origin: 12px -60px; }
@keyframes it-hand { to { transform: rotate(14deg) } }
.ss.on .it-umb { animation: it-umb 1.2s ease-in-out infinite alternate; transform-origin: -2px -60px; }
@keyframes it-umb { to { transform: rotate(-4deg) } }
.ss.on .it-glow { animation: it-glow 2s ease-in-out infinite alternate; }
@keyframes it-glow { to { opacity: .6 } }
@media (prefers-reduced-motion: reduce) { .ss [class^="it-"] { animation: none !important; } }
`
