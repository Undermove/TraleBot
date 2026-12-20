// Объёмные картинки модуля «Если…» (по образцу city/foodArt.ts и a2/plans-tomorrow/art.ts): ключ → SVG 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тёплая тень. id градиентов — с префиксом it-.
// Половинка «если…» узнаётся по метке-вопросу в облачке (слева сверху): условие — ещё не случилось.
// «Если будет…» — ещё и лист календаря (как «завтра» в A2). Дела «надо» — предметы «Завтра» (A2), чтобы ученик узнавал их.
import { ART as PT } from '../../a2/plans-tomorrow/art'
import { ART as PR } from '../../a2/plans-requests/art'
import { BASE_ICONS } from '../../lessonkit/icons'
import { timed } from '../../lessonkit/timeBadge'

const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const DEFS =
  lin('it-cloud', [[0, '#FFFFFF'], [1, '#C9D6E3']]) + lin('it-dark', [[0, '#9AA9BB'], [1, '#5E6E82']]) +
  lin('it-red', [[0, '#FF6B81'], [0.55, '#E01A3C'], [1, '#9E0F28']]) + lin('it-blue', [[0, '#5E9BE6'], [0.55, '#1B5FB0'], [1, '#0F3C74']]) +
  lin('it-leaf', [[0, '#7CCB7F'], [0.55, '#3E8E41'], [1, '#22602A']]) + lin('it-wood', [[0, '#D9A066'], [0.6, '#A8692E'], [1, '#6B3D14']]) +
  lin('it-wall', [[0, '#FFF3DC'], [1, '#E2C38E']]) + lin('it-roof', [[0, '#E86A4A'], [1, '#A8361E']]) + lin('it-glass', [[0, '#E9F6FF'], [0.6, '#A9D4F2'], [1, '#5E9BCB']], 1, 1) +
  lin('it-paper', [[0, '#FFFEF8'], [0.7, '#F6EEDB'], [1, '#D9CBAA']], 1, 1) + lin('it-steel', [[0, '#FFFFFF'], [0.5, '#DCE3EA'], [1, '#8E9AA8']], 1, 1) +
  lin('it-sky', [[0, '#BFE3F7'], [1, '#FFF1D6']]) + lin('it-purple', [[0, '#B892F0'], [1, '#6A3FB8']]) + lin('it-fur', [[0, '#F2C08E'], [1, '#C98B4A']]) +
  rad('it-gold', [[0, '#FFF3B0'], [0.55, '#F5B820'], [1, '#B97A08']]) + rad('it-sun', [[0, '#FFF3B0'], [0.5, '#FFB347'], [1, '#F06A3A']])
const art = (name: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="it-${name}"><defs>${DEFS}</defs>${body}</svg>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".2"/>`
const gloss = (d: string, w = 2.4, o = 0.8) => `<path d="${d}" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`
const withBadge = (svg: string, b: string) => svg.replace(/<\/svg>\s*$/, `${b}</svg>`)

// ───────── части ─────────
const cloud = (x = 0, y = 0, k = 1, fill = 'url(#it-cloud)', edge = '#8A9AAD') =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M14 34a9 9 0 0 1 3-17.5A12 12 0 0 1 40 13a10 10 0 0 1 12 9.5A7 7 0 0 1 50 36H16a7 7 0 0 1-2-2z" fill="${fill}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>${gloss('M20 21a8 8 0 0 1 8-5', 2, 0.9)}</g>`
const drops = (xs: number[], y = 42, col = '#1B5FB0') => xs.map((x, i) => `<path d="M${x} ${y + (i % 2) * 6}q-3 5 0 7q3-2 0-7z" fill="${col}" stroke="#0F3C74" stroke-width=".8"/>`).join('')
const flakes = (pts: [number, number][]) => pts.map(([x, y]) => `<g stroke="#5E9BE6" stroke-width="1.8" stroke-linecap="round"><path d="M${x - 4} ${y}h8M${x} ${y - 4}v8M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6"/></g>`).join('')
const sunDisc = (cx: number, cy: number, r: number) =>
  Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${(cx + Math.cos(a) * (r + 3)).toFixed(1)} ${(cy + Math.sin(a) * (r + 3)).toFixed(1)}L${(cx + Math.cos(a) * (r + 8)).toFixed(1)} ${(cy + Math.sin(a) * (r + 8)).toFixed(1)}" stroke="#E89A10" stroke-width="3" stroke-linecap="round"/>` }).join('') +
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#it-gold)" stroke="#B97A08" stroke-width="1.3"/>` + gloss(`M${cx - r * 0.5} ${cy - r * 0.3}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5}-${r * 0.35}`, 2)
const umbrellaOpen = (x = 32, y = 30, k = 1, col = 'url(#it-red)') => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M-24 2a24 20 0 0 1 48 0q-4-4-8 0q-4-4-8 0q-4-4-8 0q-4-4-8 0q-4-4-8 0q-4-4-8 0z" fill="${col}" stroke="#7E0C20" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M-8 1q4-16 8-19M8 1q-4-16-8-19" stroke="#7E0C20" stroke-width="1.1" fill="none"/>${gloss('M-16 -6q6-9 14-11', 2.2, 0.6)}
  <path d="M0 2v20q0 5 5 5t5-5" stroke="#5A3212" stroke-width="2.6" stroke-linecap="round" fill="none"/><circle cx="0" cy="-19" r="1.8" fill="#5A3212"/></g>`
const umbrellaClosed = `<g transform="rotate(-24 32 32)"><path d="M32 6l7 38h-14z" fill="url(#it-red)" stroke="#7E0C20" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 12l-3 30M34 12l3 30" stroke="#7E0C20" stroke-width=".9"/><path d="M27 30h10" stroke="#5A3212" stroke-width="2" stroke-linecap="round"/><path d="M32 44v8q0 5-5 5t-5-5" stroke="#5A3212" stroke-width="3" stroke-linecap="round" fill="none"/>${gloss('M31 12l-2 18', 1.6, 0.7)}</g>`
const house = (x = 32, y = 56, k = 1, lit = false) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-18 0v-24h36v24z" fill="url(#it-wall)" stroke="#A88350" stroke-width="1.3"/><path d="M-23 -22l23-18 23 18z" fill="url(#it-roof)" stroke="#8A2C18" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M-12 -18h10v9h-10z" fill="${lit ? 'url(#it-gold)' : 'url(#it-glass)'}" stroke="#8A5424" stroke-width="1.2"/><path d="M4 -16h9v16h-9z" fill="url(#it-wood)" stroke="#5A3212" stroke-width="1.2"/></g>`
const door = (open = false) => `<path d="M16 58V10h32v48" fill="url(#it-wall)" stroke="#A88350" stroke-width="1.4"/>` + (open
  ? `<path d="M20 58V14h24v44z" fill="#3A2A22"/><path d="M20 14l-10 6v42l10-4z" fill="url(#it-wood)" stroke="#5A3212" stroke-width="1.3" stroke-linejoin="round"/>`
  : `<path d="M20 58V14h24v44z" fill="url(#it-wood)" stroke="#5A3212" stroke-width="1.3"/><circle cx="39" cy="37" r="2" fill="url(#it-gold)"/>`)
const phoneBody = (x = 32, y = 32, k = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="-11" y="-19" width="22" height="38" rx="5" fill="url(#it-blue)" stroke="#0F3C74" stroke-width="1.4"/><rect x="-8" y="-14" width="16" height="24" rx="2" fill="url(#it-glass)"/><circle cx="0" cy="14.5" r="1.8" fill="#BFD9F2"/>${gloss('M-7 -12v10', 1.6, 0.7)}</g>`
const rings = (x: number, y: number) => `<g stroke="#E01A3C" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M${x} ${y - 6}q6 6 0 12"/><path d="M${x + 6} ${y - 11}q11 11 0 22"/></g>`
const bubble = (x: number, y: number, w: number, h: number, fill = 'url(#it-paper)') =>
  `<path d="M${x + 6} ${y}h${w - 12}a6 6 0 0 1 6 6v${h - 12}a6 6 0 0 1-6 6h-${w * 0.45}l-8 8v-8h-${w * 0.55 - 20}a6 6 0 0 1-6-6v-${h - 12}a6 6 0 0 1 6-6z" fill="${fill}" stroke="#8A7652" stroke-width="1.4" stroke-linejoin="round"/>`
const coin = (x: number, y: number, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#it-gold)" stroke="#8A5A08" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="none" stroke="#B97A08" stroke-width="1.1"/>${gloss(`M${x - r * 0.5} ${y - r * 0.3}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.4}-${r * 0.3}`, 1.6, 0.8)}`
const cross = (x = 48, y = 16) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#E01A3C" stroke-width="2.6"/><path d="M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8" stroke="#E01A3C" stroke-width="2.8" stroke-linecap="round"/>`
const check = (x = 48, y = 16) => `<circle cx="${x}" cy="${y}" r="9" fill="url(#it-leaf)" stroke="#1F5A27" stroke-width="1.6"/><path d="M${x - 4.5} ${y}l3 3.5 6-7" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
// кот (голова и плечи) — для «можно?» и «ему надо»
const catHead = (x: number, y: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-11 -8l-3-12 9 6zM11 -8l3-12-9 6z" fill="#6E6E78" stroke="#2A1F18" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="0" cy="0" rx="12" ry="10.5" fill="#8A8A94" stroke="#2A1F18" stroke-width="1.3"/>
  <circle cx="-4.5" cy="-1" r="1.6" fill="#2A1F18"/><circle cx="4.5" cy="-1" r="1.6" fill="#2A1F18"/><path d="M-1.5 3h3l-1.5 2z" fill="#E87A8A"/><path d="M-9 3h-6M-9 5l-5 2M9 3h6M9 5l5 2" stroke="#2A1F18" stroke-width=".8"/></g>`

// метка «если…»: облачко-мысль с вопросом (слева сверху)
const QB = `<g transform="translate(0 0)"><circle cx="11" cy="11" r="10" fill="#FFFDF6" stroke="#6A3FB8" stroke-width="1.8"/><circle cx="20" cy="22" r="2.6" fill="#FFFDF6" stroke="#6A3FB8" stroke-width="1.4"/>
  <path d="M7.6 8.4q0-4.4 3.6-4.4t3.6 3.6q0 2.4-2.4 3.6t-1.2 3" stroke="#6A3FB8" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="11.2" cy="17" r="1.5" fill="#6A3FB8"/></g>`
const iff = (svg: string) => withBadge(svg, QB)

// ───────── погода ─────────
const RAINING = art('raining', shadow(32, 60, 18) + cloud(0, 0) + drops([18, 28, 38, 48]))
const RAIN_FUT = art('rain_f', cloud(0, 0, 1, 'url(#it-dark)', '#4A586A') + drops([20, 32, 44], 40) + `<path d="M8 58h48" stroke="#5E9BE6" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`)
const SNOWING = art('snowing', cloud(0, 0) + flakes([[18, 46], [32, 52], [46, 46], [25, 58]]))
const SUNNY = art('sunny', shadow(32, 60, 16) + sunDisc(32, 30, 13))
const WINDY = art('windy', `<g stroke-linecap="round" fill="none"><path d="M6 24h34a7 7 0 1 0-7-7" stroke="#1B5FB0" stroke-width="4.5"/><path d="M6 36h44a7 7 0 1 1-7 7" stroke="#5E9BE6" stroke-width="4.5"/><path d="M10 48h22" stroke="#9CC4EE" stroke-width="4"/></g>` +
  `<path d="M46 14q6-2 8 3-5 2-8-3z" fill="url(#it-leaf)" stroke="#22602A" stroke-width="1"/>`)

// ───────── «если…» — условие ─────────
const IF_RAIN = iff(art('if_rain', cloud(6, 6, 0.86) + drops([22, 32, 42, 52], 42)))
const IF_RAIN_F = iff(timed(art('if_rain_f0', cloud(0, 0, 1, 'url(#it-dark)', '#4A586A') + drops([20, 32, 44], 40)), 'future').replace('<svg ', '<svg data-art="it-if_rain_f" '))
const IF_SUN = iff(timed(art('if_sun0', sunDisc(32, 32, 14)), 'future').replace('<svg ', '<svg data-art="it-if_sun" '))
const IF_TIME = iff(art('if_time', shadow(36, 59, 18) + `<circle cx="36" cy="36" r="20" fill="url(#it-paper)" stroke="#8A7652" stroke-width="2"/><circle cx="36" cy="36" r="16" fill="none" stroke="#E2D5B5" stroke-width="1.2"/>` +
  `<path d="M36 36V24M36 36l9 5" stroke="#2A1F18" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="36" r="2.4" fill="#E01A3C"/>` + [0, 90, 180, 270].map((a) => `<circle cx="${36 + Math.cos((a * Math.PI) / 180) * 17}" cy="${36 + Math.sin((a * Math.PI) / 180) * 17}" r="1.4" fill="#8A7652"/>`).join('')))
const IF_CALL = iff(art('if_call', shadow(34, 59, 14) + phoneBody(34, 36, 1, -12) + rings(48, 22)))
const IF_WANT = iff(art('if_want', shadow(36, 59, 18) + `<path d="M36 18l5 10 11 1.6-8 7.6 2 11-10-5.4-10 5.4 2-11-8-7.6 11-1.6z" fill="url(#it-gold)" stroke="#B97A08" stroke-width="1.5" stroke-linejoin="round"/>` + gloss('M31 30l3-6', 2, 0.8)))
const IF_LIKE = iff(art('if_like', shadow(36, 59, 18) + `<path d="M36 12a4 4 0 1 1 4 4v3" stroke="#5A3212" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M40 19l-18 9h36z" stroke="#5A3212" stroke-width="2.2" stroke-linejoin="round" fill="none"/>` +
  `<path d="M28 27h16l6 28H22z" fill="url(#it-purple)" stroke="#45207F" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 34h12" stroke="#fff" stroke-width="1.6" opacity=".6"/>` +
  `<path d="M54 30l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z M18 40l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#F5B820"/>`))
const IF_FREE = iff(art('if_free', shadow(36, 59, 20) + `<rect x="16" y="16" width="40" height="38" rx="5" fill="url(#it-paper)" stroke="#8A7652" stroke-width="1.4"/><path d="M16 27v-6a5 5 0 0 1 5-5h30a5 5 0 0 1 5 5v6z" fill="url(#it-leaf)" stroke="#22602A" stroke-width="1.2"/>` +
  `<rect x="23" y="11" width="4" height="9" rx="2" fill="url(#it-paper)" stroke="#6E5C3A"/><rect x="45" y="11" width="4" height="9" rx="2" fill="url(#it-paper)" stroke="#6E5C3A"/>` +
  `<path d="M24 40q6-8 12 0t12 0" stroke="#5E9BE6" stroke-width="2.4" stroke-linecap="round" fill="none"/>` + sunDisc(48, 46, 4)))
const IF_COME = iff(art('if_come', shadow(36, 60, 18) + `<g transform="translate(4 0)">${door(true)}</g>` + `<path d="M46 40h-14M38 34l-6 6 6 6" stroke="#3E8E41" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`))
const IF_TAXI = iff(withBadge(BASE_ICONS.taxi, cross(52, 52)).replace('<svg ', '<svg data-art="it-if_taxi" '))
const IF_MONEY = iff(art('if_money', shadow(36, 59, 18) + coin(30, 46, 9) + coin(44, 44, 8) + coin(37, 33, 9) + coin(44, 22, 7)))
const IF_TRY = iff(art('if_try', shadow(36, 59, 22) + `<path d="M12 56l22-36 22 36z" fill="#8C9CAB" stroke="#4A586A" stroke-width="1.4" stroke-linejoin="round"/><path d="M34 20l-7 11 4-1 3 3 4-3 4 1z" fill="#fff"/>` +
  `<path d="M34 20V8" stroke="#5A3212" stroke-width="2" stroke-linecap="round"/><path d="M34 8l11 4-11 4z" fill="url(#it-red)" stroke="#7E0C20" stroke-width="1"/>` +
  `<path d="M18 50q4-8 9-6" stroke="#E01A3C" stroke-width="2.4" stroke-dasharray="2 3" stroke-linecap="round" fill="none"/>`))

// ───────── «то…» — что делаем ─────────
const UMBRELLA = art('umbrella', shadow(32, 60, 12) + umbrellaClosed)
const UMBRELLA_OPEN = art('umbrella_open', shadow(32, 60, 20) + umbrellaOpen(32, 28) + drops([6, 58], 16, '#5E9BE6'))
const TAKE_ALONG = art('take_along', shadow(32, 59, 18) + `<path d="M18 26h28l3 30H15z" fill="url(#it-blue)" stroke="#0F3C74" stroke-width="1.4" stroke-linejoin="round"/><path d="M25 26v-6a7 7 0 0 1 14 0v6" stroke="#0F3C74" stroke-width="2.6" fill="none"/>` +
  `<g transform="translate(26 16) scale(.55)">${umbrellaClosed}</g>` + `<path d="M50 40h10M56 35l5 5-5 5" stroke="#3E8E41" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
const STAY_HOME = art('stay_home', shadow(32, 59, 24) + house(32, 57, 1.1, true) + drops([6, 14, 52, 60], 8, '#5E9BE6') + drops([10, 56], 24, '#5E9BE6'))
const TELL = art('tell', shadow(30, 60, 14) + bubble(8, 8, 48, 32) + `<circle cx="22" cy="24" r="3.4" fill="#1B5FB0"/><circle cx="32" cy="24" r="3.4" fill="#1B5FB0"/><circle cx="42" cy="24" r="3.4" fill="#1B5FB0"/>`)
const CALL_YOU = art('call_you', shadow(26, 59, 14) + phoneBody(24, 36, 0.9, 10) + `<path d="M38 30h18M50 24l6 6-6 6" stroke="#3E8E41" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
const CALL_ME = art('call_me', shadow(40, 59, 14) + phoneBody(40, 36, 0.9, -10) + `<path d="M26 30H8M14 24l-6 6 6 6" stroke="#E01A3C" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
const COOK_FOR = art('cook_for', shadow(32, 60, 26) + `<ellipse cx="32" cy="50" rx="26" ry="8" fill="url(#it-paper)" stroke="#A8987C" stroke-width="1.3"/>` +
  `<path d="M14 26h36v14a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="url(#it-red)" stroke="#7E0C20" stroke-width="1.4"/><path d="M10 28h6M48 28h6" stroke="#7E0C20" stroke-width="3" stroke-linecap="round"/><path d="M12 25h40" stroke="#5A120E" stroke-width="3" stroke-linecap="round"/>` +
  `<g stroke="#C9D6E3" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M24 20q-3-5 0-10"/><path d="M32 20q3-5 0-10"/><path d="M40 20q-3-5 0-10"/></g>` + gloss('M18 32v6', 2, 0.6))
const METRO_GO = withBadge(BASE_ICONS.metro, `<path d="M44 52h14M52 46l6 6-6 6" stroke="#3E8E41" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).replace('<svg ', '<svg data-art="it-metro_go" ')
const CAN_ALL = art('can_all', shadow(32, 60, 16) + `<path d="M20 12h24v10a12 12 0 0 1-24 0z" fill="url(#it-gold)" stroke="#8A5A08" stroke-width="1.4"/><path d="M20 15h-6a6 6 0 0 0 6 9M44 15h6a6 6 0 0 1-6 9" stroke="#8A5A08" stroke-width="2.2" fill="none"/>` +
  `<path d="M28 34h8v8h-8z" fill="url(#it-gold)" stroke="#8A5A08" stroke-width="1.2"/><path d="M22 42h20v6H22z" fill="url(#it-wood)" stroke="#5A3212" stroke-width="1.2"/>` + gloss('M24 16v6', 2.2, 0.8) +
  `<path d="M52 36l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4zM10 34l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#F5B820"/>`)
const TU = art('tu', `<path d="M8 18h20a6 6 0 1 1 8 0h20v32H36a6 6 0 1 0-8 0H8z" fill="url(#it-purple)" stroke="#45207F" stroke-width="1.6" stroke-linejoin="round"/>` +
  `<path d="M24 28q0-5 5-5t5 4q0 3-3 4.4t-2 3.6" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="29.2" cy="42" r="2" fill="#fff"/>` + gloss('M12 22h12', 2, 0.6))

// ───────── надо, можно ─────────
const MUST = art('must', shadow(32, 60, 14) + `<path d="M30 60V40h4v20z" fill="url(#it-steel)" stroke="#5E6E82" stroke-width="1"/><circle cx="32" cy="24" r="20" fill="url(#it-red)" stroke="#7E0C20" stroke-width="1.6"/><circle cx="32" cy="24" r="15" fill="none" stroke="#fff" stroke-width="2"/>` +
  `<path d="M32 13v13" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="33" r="2.8" fill="#fff"/>`)
const MUST_NOT = withBadge(MUST.replace('data-art="it-must"', 'data-art="it-must_not"'), `<path d="M10 6l44 44" stroke="#2A1F18" stroke-width="5" stroke-linecap="round"/>`)
const VASE = art('vase', shadow(26, 60, 16) + `<path d="M18 26q-6 14 2 30h14q8-16 2-30q-2-4 2-8H16q4 4 2 8z" fill="url(#it-blue)" stroke="#0F3C74" stroke-width="1.4" stroke-linejoin="round"/><path d="M19 38q8 3 16 0" stroke="#fff" stroke-width="2" opacity=".6"/>` +
  `<path d="M24 18q-4-8 2-12M30 18q2-9 8-10" stroke="#3E8E41" stroke-width="2" fill="none"/><circle cx="26" cy="6" r="3.4" fill="#F5B820"/><circle cx="38" cy="8" r="3.4" fill="#E01A3C"/>` + catHead(48, 36, 0.8) + `<path d="M40 44q-6 0-8-4" stroke="#8A8A94" stroke-width="4" stroke-linecap="round" fill="none"/>`)
// реквизит мультиков: без кота (кот в мультике свой, живой)
const VASE_P = art('vase_p', shadow(26, 60, 16) + `<path d="M18 26q-6 14 2 30h14q8-16 2-30q-2-4 2-8H16q4 4 2 8z" fill="url(#it-blue)" stroke="#0F3C74" stroke-width="1.4" stroke-linejoin="round"/><path d="M19 38q8 3 16 0" stroke="#fff" stroke-width="2" opacity=".6"/>` +
  `<path d="M24 18q-4-8 2-12M30 18q2-9 8-10" stroke="#3E8E41" stroke-width="2" fill="none"/><circle cx="26" cy="6" r="3.4" fill="#F5B820"/><circle cx="38" cy="8" r="3.4" fill="#E01A3C"/>`)
const ROOF_SNOW = art('roof_snow', shadow(32, 60, 26) + `<path d="M10 58V34h44v24z" fill="url(#it-wall)" stroke="#A88350" stroke-width="1.3"/><path d="M4 36l28-22 28 22z" fill="url(#it-roof)" stroke="#8A2C18" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<path d="M6 34q8-6 12-8t14-10q10 6 14 9t14 9q-6 3-10 0t-10 2q-4-4-10-1t-12-1q-6 3-12 0z" fill="#fff" stroke="#9CC4EE" stroke-width="1.2"/>` +
  `<path d="M26 44h10v8H26z" fill="url(#it-glass)" stroke="#8A5424" stroke-width="1.2"/><path d="M48 8v18M44 26h8l-1 6h-6z" stroke="#5A3212" stroke-width="2.2" fill="url(#it-steel)"/>` + flakes([[12, 10], [56, 40]]))
const MAY = art('may', shadow(32, 60, 20) + door(true) + `<path d="M26 36l5 5 9-10" stroke="#3E8E41" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
const DOOR_P = art('door_p', shadow(32, 60, 20) + door(false))
const MAY_GO = art('may_go', shadow(32, 60, 20) + door(false) + catHead(22, 46, 0.9) + `<circle cx="44" cy="16" r="8" fill="#FFFDF6" stroke="#6A3FB8" stroke-width="1.6"/><path d="M41.4 14q0-3 2.6-3t2.6 2.6q0 1.6-1.6 2.4t-1 2" stroke="#6A3FB8" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="44.2" cy="20.6" r="1.1" fill="#6A3FB8"/>`)
const MAY_SEE = art('may_see', shadow(32, 60, 22) + `<g stroke="#2A1F18" stroke-width="1.4"><rect x="10" y="26" width="18" height="24" rx="8" fill="url(#it-blue)"/><rect x="36" y="26" width="18" height="24" rx="8" fill="url(#it-blue)"/><rect x="26" y="30" width="12" height="8" rx="3" fill="url(#it-steel)"/></g>` +
  `<circle cx="19" cy="44" r="6" fill="url(#it-glass)" stroke="#0F3C74" stroke-width="1.3"/><circle cx="45" cy="44" r="6" fill="url(#it-glass)" stroke="#0F3C74" stroke-width="1.3"/>` + gloss('M16 42l2-2M42 42l2-2', 1.6, 0.9) + `<path d="M14 26v-6h8v6M42 26v-6h8v6" fill="url(#it-blue)" stroke="#2A1F18" stroke-width="1.2"/>`)
const MAY_REST = withBadge(PT.pt_chair, `<circle cx="52" cy="12" r="9" fill="#3E8E41" stroke="#1F5A27" stroke-width="1.6"/><path d="M49 9q0-3 3-3t3 3q0 2-2 3t-1 3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="52.6" cy="18" r="1.1" fill="#fff"/>`).replace('<svg ', '<svg data-art="it-may_rest" ')
const CAN_YOU = art('can_you', shadow(32, 60, 18) + `<path d="M18 50V30q0-4 4-4t4 4v-12q0-4 4-4t4 4v14l10-6q5-2 6 3l-10 14q-4 8-12 8h-4q-6 0-6-6z" fill="url(#it-fur)" stroke="#8A5424" stroke-width="1.4" stroke-linejoin="round"/>` + `<path d="M30 6v-2" stroke="#E01A3C" stroke-width="2"/>` + check(50, 14))
const CAN_I = art('can_i', shadow(32, 60, 20) + `<path d="M12 44q0-10 10-12l8-1q4-8 10-6t2 10l-6 6q10 2 14 10" stroke="#2A1F18" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M12 44q0-10 10-12l8-1q4-8 10-6t2 10l-6 6q10 2 14 10" stroke="url(#it-fur)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
  `<path d="M14 40q4-4 10-5" stroke="#E01A3C" stroke-width="3" stroke-linecap="round"/>` + `<path d="M48 14l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z" fill="#F5B820"/>`)
const CAN_COME = art('can_come', shadow(32, 60, 20) + door(false) + `<circle cx="47" cy="17" r="10" fill="url(#it-gold)" stroke="#8A5A08" stroke-width="1.5"/><path d="M43.6 14.4q0-3.6 3.6-3.6t3.4 3q0 2-2 3t-1.4 2.6" stroke="#5A3212" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="47.2" cy="22.8" r="1.3" fill="#5A3212"/>`)
const SLEEP_EARLY = withBadge(PT.pt_bed, `<g transform="translate(40 2)"><circle cx="11" cy="11" r="10" fill="#FFFDF6" stroke="#8A7652" stroke-width="1.4"/><path d="M11 11V5M11 11l-4 3" stroke="#2A1F18" stroke-width="2" stroke-linecap="round"/></g>`).replace('<svg ', '<svg data-art="it-sleep_early" ')
const WANT_BADGE = `<g><circle cx="12" cy="12" r="10" fill="#FFFDF6" stroke="#E89A10" stroke-width="1.8"/><path d="M12 6l1.8 3.8 4.2.6-3 2.9.7 4.2-3.7-2-3.7 2 .7-4.2-3-2.9 4.2-.6z" fill="#F5B820" stroke="#B97A08" stroke-width=".8"/></g>`
const PLEASE = PR.gtkhov

// «он» и «ты»: маленький кот или ладонь в углу картинки
const youB = `<g><circle cx="52" cy="52" r="10" fill="#FFFDF6" stroke="#1B5FB0" stroke-width="1.8"/><path d="M46 56l6-4v-6q0-2 2-2t2 2v8q0 4-4 4h-2" fill="#E6AE78" stroke="#8A5424" stroke-width="1.2" stroke-linejoin="round"/></g>`
const heB = `<g><circle cx="52" cy="52" r="11" fill="#FFFDF6" stroke="#6E6E78" stroke-width="1.8"/>${catHead(52, 54, 0.62)}</g>`

export const ART: Record<string, string> = {
  tu: TU, tomorrow: PT.pt_tomorrow, will_be: PT.pt_home_f,
  raining: RAINING, rain_f: RAIN_FUT, snowing: SNOWING, sunny: SUNNY, windy: WINDY,
  umbrella: UMBRELLA, umbrella_open: UMBRELLA_OPEN, take_along: TAKE_ALONG,
  if_rain: IF_RAIN, if_sun: IF_SUN, if_time: IF_TIME, if_call: IF_CALL, if_want: IF_WANT, if_like: IF_LIKE, if_rain_f: IF_RAIN_F,
  if_free: IF_FREE, if_come: IF_COME, if_taxi: IF_TAXI, if_money: IF_MONEY, if_try: IF_TRY,
  stroll: BASE_ICONS.walk, call_me: CALL_ME, tell: TELL, call_you: CALL_YOU, help: PR.damekhmare, take: PR.aighe,
  stay_home: STAY_HOME, meet: PT.pt_meet, cook_for: COOK_FOR, metro_go: METRO_GO, buy: PR.iqide, can_all: CAN_ALL, letter_me: PT.pt_letter_f,
  // надо: предметы «Завтра» (A2) — дело как есть
  must: MUST, must_not: MUST_NOT, vase: VASE, vase_p: VASE_P, door_p: DOOR_P, roof_snow: ROOF_SNOW, sleep_early: SLEEP_EARLY,
  d_go: PT.pt_steps, d_go_you: withBadge(PT.pt_steps, youB), d_go_he: withBadge(PT.pt_steps, heB),
  d_buy: PT.pt_bag, d_call: PT.pt_handset, d_rest: PT.pt_chair, d_learn: PT.pt_book, d_cook: PT.pt_pot, d_drink: PT.pt_cup, d_eat: PT.pt_meal, d_work: PT.pt_tasks,
  want_eat: withBadge(PT.pt_meal, WANT_BADGE), want_learn: withBadge(PT.pt_book, WANT_BADGE), want_see: withBadge(MAY_SEE, WANT_BADGE),
  // можно
  may: MAY, may_not: PR.arSheidzleba, may_go: MAY_GO, may_see: MAY_SEE, may_rest: MAY_REST, please: PLEASE,
  can_you: CAN_YOU, can_i: CAN_I, can_come: CAN_COME, come: PT.pt_door_f,
}
export const ICON_DEFS = DEFS
/** Части картинок для сцены и игр: облако, зонт, дом, монета. */
export const PARTS = { cloud, umbrellaOpen, house, coin, sunDisc, drops, flakes, catHead, QB }
