// Объёмные картинки модуля «Вчера» (по образцу city/foodArt.ts): ключ → SVG-строка 64×64.
// Мягкий свет сверху-слева, градиенты, блик, тёплая тень под предметом, контур в цвет предмета. Эмодзи нет.
// id градиентов — с префиксом py-, чтобы не пересекаться с чужими.
// Дела «Моего дня» и еда «Кафе и рынка» в прошедшем — те же картинки с меткой «часы назад» (pastBadge):
// «пью — выпил» читается с первого взгляда.
import { BASE_ICONS } from '../../lessonkit/icons'

const art = (name: string, defs: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="${name}"><defs>${defs}</defs>${body}</svg>`
const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
const rad = (id: string, stops: [number, string][], cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".22"/>`

/* ───── метка времени «вчера»: маленькие объёмные часы со стрелкой назад, слева сверху ───── */
const BADGE_DEFS = rad('py-bd-face', [[0, '#FFFFFF'], [0.7, '#F4ECDA'], [1, '#CDBF9F']], 0.38, 0.3, 0.8) + lin('py-bd-rim', [[0, '#5E7FB8'], [1, '#1F3F78']])
const BADGE = `<g data-badge="past"><ellipse cx="13" cy="24.5" rx="9" ry="2" fill="#3A2412" opacity=".2"/>
  <circle cx="13" cy="13" r="11.5" fill="url(#py-bd-rim)" stroke="#15274D" stroke-width="1"/><circle cx="13" cy="13" r="8.6" fill="url(#py-bd-face)"/>
  <path d="M13 8.2V13l3.4 2.2" stroke="#15274D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M5.2 6.2A10.6 10.6 0 0 0 2.6 11" stroke="#FFF" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
  <path d="M1 3.6l.6 5.6 5.3-1.6" fill="#E01A3C" stroke="#8E0F25" stroke-width=".9" stroke-linejoin="round"/></g>`

// Готовая картинка (контурная «Моего дня» или объёмная еда) → та же, чуть меньше и ниже, с меткой времени
const inner = (svg: string) => svg.replace(/^<svg([^>]*)>/, (_m, a: string) => `<g${a.replace(/\sviewBox="[^"]*"/, '').replace(/\saria-hidden="[^"]*"/, '').replace(/\sdata-art="[^"]*"/, '')}>`).replace(/<\/svg>\s*$/, '</g>')
export const pastBadge = (svg: string, name = '') =>
  `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true" data-art="${name}" data-time="past"><defs>${BADGE_DEFS}</defs><g transform="translate(9 10) scale(.86)">${inner(svg)}</g>${BADGE}</svg>`

/* ───── общие определения ───── */
const PAPER = lin('py-paper', [[0, '#FFFFFF'], [1, '#EFE6D2']])
const PIN = rad('py-pin', [[0, '#FF8A9B'], [0.5, '#E01A3C'], [1, '#8E0F25']], 0.36, 0.28, 0.85)
const PIN_BODY = `<path d="M32 6c-10 0-17 7.4-17 16.6C15 34 27 44 32 54c5-10 17-20 17-31.4C49 13.4 42 6 32 6z" fill="url(#py-pin)" stroke="#7A0C1F" stroke-width="1.3"/>
  <circle cx="32" cy="22.5" r="6.6" fill="#FFF8EA" stroke="#7A0C1F" stroke-width="1"/><path d="M22 14c2.6-3.6 6-5 9.6-5" stroke="#FFD0D8" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>`
const FOOT = (x: number, y: number, r: number, c = '#6B4A2B') => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="0" cy="0" rx="4.2" ry="6.4" fill="${c}"/><ellipse cx="0" cy="9" rx="3" ry="2.6" fill="${c}"/><ellipse cx="-1.2" cy="-2" rx="1.4" ry="2.4" fill="#fff" opacity=".22"/></g>`
const CAL = (head: string, headEdge: string) => `${shadow(32, 58, 22)}
  <rect x="9" y="12" width="46" height="44" rx="6" fill="url(#py-paper)" stroke="#9E8F70" stroke-width="1.3"/>
  <path d="M9 18a6 6 0 0 1 6-6h34a6 6 0 0 1 6 6v8H9z" fill="${head}" stroke="${headEdge}" stroke-width="1.3"/>
  <rect x="19" y="7" width="5" height="11" rx="2.5" fill="#F3EDE0" stroke="#6A5B40" stroke-width="1"/><rect x="40" y="7" width="5" height="11" rx="2.5" fill="#F3EDE0" stroke="#6A5B40" stroke-width="1"/>
  <path d="M13 16c8-2.6 20-2.6 30-1.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`
const CUP = lin('py-cup', [[0, '#FFFFFF'], [0.6, '#F1E8D6'], [1, '#C8B998']], 1, 1)
const SAUCER = rad('py-saucer', [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6)
const wordCard = (name: string, ka: string, tone: 'now' | 'past') => art(name,
  lin(`py-wc-${tone}`, tone === 'now' ? [[0, '#FFF7DC'], [1, '#F5D98A']] : [[0, '#E6EEF9'], [1, '#B9CCE8']]),
  `${shadow(32, 59, 24)}<rect x="3" y="14" width="58" height="38" rx="9" fill="url(#py-wc-${tone})" stroke="${tone === 'now' ? '#A8780A' : '#1F3F78'}" stroke-width="1.4"/>
  <path d="M9 20c10-3 26-3 40-1.6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
  <text x="32" y="38.5" text-anchor="middle" font-family="'Noto Sans Georgian', system-ui, sans-serif" font-weight="800" font-size="${ka.length > 6 ? 10.5 : 13}" fill="#15100A"${ka.length > 7 ? ' textLength="52" lengthAdjust="spacingAndGlyphs"' : ''}>${ka}</text>`)

const OWN: Record<string, string> = {
  // вчера: лист календаря с загнутым углом и стрелкой назад
  gushin: art('gushin', PAPER + lin('py-cal-grey', [[0, '#A9B4C6'], [1, '#6F7C92']]),
    CAL('url(#py-cal-grey)', '#4D586B') +
    `<path d="M42 56l13-13v7a6 6 0 0 1-6 6z" fill="#D9CDB2" stroke="#9E8F70" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M40 41a9 9 0 1 0-3.6 7.2" stroke="#1F3F78" stroke-width="3.2" stroke-linecap="round"/><path d="M43.5 33.6l-3 7.8-7.2-3.4" fill="#1F3F78" stroke="#1F3F78" stroke-width="1.6" stroke-linejoin="round"/>`),
  // сегодня: лист календаря с солнцем
  dghes: art('dghes', PAPER + lin('py-cal-red', [[0, '#F0506A'], [1, '#B81230']]) + rad('py-sun', [[0, '#FFF2A8'], [0.6, '#F5B820'], [1, '#D98A0C']]),
    CAL('url(#py-cal-red)', '#7A0C1F') +
    `<g stroke="#D98A0C" stroke-width="2.2" stroke-linecap="round"><path d="M32 29.5v-2.4M32 53.4V51M20.6 40.2h-2.4M45.8 40.2h-2.4M24 32.2l-1.7-1.7M41.7 49.9L40 48.2M24 48.2l-1.7 1.7M41.7 30.5L40 32.2"/></g>
    <circle cx="32" cy="40.2" r="7.6" fill="url(#py-sun)" stroke="#B36E06" stroke-width="1.1"/><ellipse cx="29.6" cy="37.6" rx="2.4" ry="1.5" fill="#fff" opacity=".8"/>`),
  // я здесь: метка на карте
  me_now: art('me_now', PIN, shadow(32, 57, 13) + PIN_BODY),
  // я был: метка осталась, от неё уходят следы
  me_was: art('me_was', PIN + BADGE_DEFS, shadow(26, 57, 12) +
    `<g transform="translate(-6 2) scale(.9)">${PIN_BODY}</g>${FOOT(46, 46, 28)}${FOOT(55, 33, 28)}${BADGE}`),
  // ты был: метка с вопросом
  you_was: art('you_was', PIN + BADGE_DEFS + lin('py-q', [[0, '#FFFFFF'], [1, '#E8DEC5']]), shadow(26, 57, 12) +
    `<g transform="translate(-6 2) scale(.9)">${PIN_BODY}</g>
    <path d="M41 26a9 9 0 0 1 9-9h3a9 9 0 0 1 9 9v2a9 9 0 0 1-9 9h-5l-5 5v-6.4A9 9 0 0 1 41 28z" fill="url(#py-q)" stroke="#15100A" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M48.6 24.6a3 3 0 1 1 4.6 2.5c-1 .7-1.5 1.2-1.5 2.4" stroke="#1B5FB0" stroke-width="2.2" stroke-linecap="round"/><circle cx="51.6" cy="33" r="1.3" fill="#1B5FB0"/>${BADGE}`),
  // она была: фотокарточка с морем
  she_was: art('she_was', BADGE_DEFS + lin('py-photo', [[0, '#FFFFFF'], [1, '#EDE4D0']]) + lin('py-sky', [[0, '#9FD3F2'], [1, '#DDF1FB']]) + lin('py-sea', [[0, '#3C8FD0'], [1, '#1B5FB0']]),
    shadow(34, 58, 22) + `<g transform="rotate(7 34 34)"><rect x="12" y="9" width="44" height="48" rx="4" fill="url(#py-photo)" stroke="#9E8F70" stroke-width="1.3"/>
    <rect x="16" y="13" width="36" height="30" rx="2" fill="url(#py-sky)" stroke="#6C93AE" stroke-width=".9"/><path d="M16 31c6-2.6 10 1.6 18 0s12-2.4 18 0v10a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2z" fill="url(#py-sea)"/>
    <circle cx="44" cy="20" r="3.6" fill="#F5B820" stroke="#B36E06" stroke-width=".8"/><circle cx="28" cy="27" r="4" fill="#F2B8A0" stroke="#7A4517" stroke-width=".9"/><path d="M21.6 41c0-5 2.8-8 6.4-8s6.4 3 6.4 8z" fill="#E01A3C" stroke="#7A0C1F" stroke-width=".9"/>
    <path d="M23.6 26.6c.4-4 3-5.6 5.2-5.4 2.4.2 3.8 2.2 3.8 5" stroke="#3A2412" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M22 49h24" stroke="#B5A789" stroke-width="2" stroke-linecap="round"/></g>${BADGE}`),
  // пошёл: следы уходят прочь, вдаль
  went: art('went', BADGE_DEFS + lin('py-road', [[0, '#F6E7C4'], [1, '#E3C98F']]),
    shadow(34, 58, 22) + `<path d="M14 58c4-20 14-36 38-50l8 5C40 26 34 40 34 58z" fill="url(#py-road)" stroke="#B3975A" stroke-width="1.2" stroke-linejoin="round"/>
    ${FOOT(24, 49, 20)}${FOOT(34, 37, 26)}${FOOT(40, 25, 34, '#8A6842')}${FOOT(49, 15.5, 42, '#A98A63')}
    <path d="M50 4l9 3-5 8" stroke="#E01A3C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${BADGE}`),
  // пришёл: открытая дверь с тёплым светом, следы к порогу
  came: art('came', BADGE_DEFS + lin('py-wall', [[0, '#F7E2B8'], [1, '#E2B978']]) + lin('py-door', [[0, '#8A5A2B'], [1, '#5A3512']]) + rad('py-glow', [[0, '#FFF6C9'], [0.7, '#F9D36A'], [1, '#E9A23B']], 0.5, 0.4, 0.7),
    shadow(34, 59, 24) + `<path d="M17 22l19-13 19 13v34H17z" fill="url(#py-wall)" stroke="#9A6B2A" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M13 24L36 8l23 16" stroke="#B81230" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 21.4L36 7.6" stroke="#FF8A9B" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
    <rect x="28" y="30" width="16" height="26" rx="2" fill="url(#py-glow)" stroke="#9A6B2A" stroke-width="1.1"/>
    <path d="M44 30l9 4v24l-9-2z" fill="url(#py-door)" stroke="#3E220A" stroke-width="1.1" stroke-linejoin="round"/><circle cx="46.6" cy="44.4" r="1.2" fill="#F5B820"/>
    ${FOOT(9, 56, 58)}${FOOT(21, 51, 62)}${BADGE}`),
  // делаю: миска с тестом и скалка
  doing: art('doing', lin('py-bowl', [[0, '#7FB2E5'], [1, '#1B5FB0']]) + rad('py-dough', [[0, '#FFFBF0'], [0.6, '#F3E3BE'], [1, '#CDAF78']]) + lin('py-pinw', [[0, '#E9C68F'], [1, '#B47A35']]),
    shadow(32, 58, 24) + `<ellipse cx="29" cy="33" rx="20" ry="7" fill="url(#py-dough)" stroke="#9C8358" stroke-width="1.1"/>
    <path d="M8 33c0 13 9 21 21 21s21-8 21-21c-5 4-12 6-21 6S13 37 8 33z" fill="url(#py-bowl)" stroke="#123F78" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M13 42c3 5 8 8 14 9" stroke="#BFDCF5" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M20 30c4-3 12-3 17 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    <g transform="rotate(-38 44 22)"><rect x="26" y="17" width="36" height="10" rx="5" fill="url(#py-pinw)" stroke="#7A4517" stroke-width="1.1"/><rect x="18" y="19.6" width="9" height="4.8" rx="2.4" fill="#8A5A2B" stroke="#5A3512" stroke-width=".9"/><rect x="61" y="19.6" width="6" height="4.8" rx="2.4" fill="#8A5A2B" stroke="#5A3512" stroke-width=".9"/><path d="M30 19.6h26" stroke="#FFE9C2" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></g>`),
  // сделал: печать с ручкой и оттиск-галочка
  done: art('done', lin('py-handle', [[0, '#C98B4A'], [1, '#7A4517']], 1, 0) + lin('py-base', [[0, '#3C4350'], [1, '#15100A']]) + PAPER,
    shadow(32, 59, 25) + `<rect x="6" y="40" width="52" height="17" rx="4" fill="url(#py-paper)" stroke="#9E8F70" stroke-width="1.2"/>
    <circle cx="20" cy="48.5" r="6.3" stroke="#E01A3C" stroke-width="2"/><path d="M16.6 48.6l2.6 2.6 4.6-5" stroke="#E01A3C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="rotate(14 42 26)"><path d="M37 6h10a5 5 0 0 1 5 5c0 6-4 8-4 16H36c0-8-4-10-4-16a5 5 0 0 1 5-5z" fill="url(#py-handle)" stroke="#5A3512" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M37 10c-1.4 3 .6 6 1.6 12" stroke="#F3CF9C" stroke-width="2" stroke-linecap="round" opacity=".8"/><rect x="27" y="27" width="30" height="9" rx="2.6" fill="url(#py-base)" stroke="#0B0805" stroke-width="1.1"/><rect x="29" y="36" width="26" height="3" rx="1" fill="#E01A3C" stroke="#8E0F25" stroke-width=".8"/></g>`),
  // выпил: пустая чашка — на дне кофейное колечко, пара нет
  cup_empty: art('cup_empty', CUP + SAUCER + BADGE_DEFS,
    shadow(34, 58, 22) + `<ellipse cx="34" cy="51" rx="25" ry="7" fill="url(#py-saucer)" stroke="#A8987C" stroke-width="1"/>
    <path d="M17 28h34v8c0 9-7 15-17 15s-17-6-17-15z" fill="url(#py-cup)" stroke="#8E8064" stroke-width="1.2" stroke-linejoin="round"/>
    <ellipse cx="34" cy="28" rx="17" ry="5.4" fill="#FBF6EA" stroke="#8E8064" stroke-width="1.2"/><ellipse cx="34" cy="29.4" rx="11" ry="2.6" stroke="#8A5A2B" stroke-width="1.3" opacity=".75"/><ellipse cx="36" cy="29.8" rx="3" ry="1" fill="#6B3F1D" opacity=".65"/>
    <path d="M51 31h3.6a5.2 5.2 0 0 1 0 10.4H49" stroke="#8E8064" stroke-width="3.4" stroke-linecap="round"/><path d="M51 31h3.6a5.2 5.2 0 0 1 0 10.4H49" stroke="#FBF6EA" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M21 34c.6 6 3.6 10 8 12" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>${BADGE}`),
  // съел: пустая тарелка с крошками и вилкой
  plate_empty: art('plate_empty', SAUCER + BADGE_DEFS + lin('py-fork', [[0, '#F4F6F8'], [1, '#9AA5B1']], 1, 0),
    shadow(32, 58, 25) + `<ellipse cx="32" cy="41" rx="28" ry="15" fill="url(#py-saucer)" stroke="#A8987C" stroke-width="1.2"/><ellipse cx="32" cy="40" rx="18.5" ry="9" stroke="#CFC2A6" stroke-width="1.2" fill="#FFFDF8"/>
    <path d="M10 37c4-6 12-9 20-9.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
    <g fill="#C47A30" stroke="#7A4517" stroke-width=".6"><circle cx="26" cy="39" r="1.8"/><circle cx="33" cy="43" r="1.3"/><circle cx="38.5" cy="37.5" r="1.6"/><circle cx="30" cy="35.6" r="1"/></g><circle cx="36" cy="41" r="1.2" fill="#F6C84A"/>
    <g transform="rotate(32 50 30)"><rect x="48.6" y="26" width="3" height="26" rx="1.5" fill="url(#py-fork)" stroke="#5C6570" stroke-width=".8"/><path d="M45 12v10a5 5 0 0 0 10 0V12M50 12v11" stroke="#5C6570" stroke-width="2.6" stroke-linecap="round"/><path d="M45 12v10a5 5 0 0 0 10 0V12M50 12v11" stroke="#F4F6F8" stroke-width="1" stroke-linecap="round"/></g>${BADGE}`),
  // купил: бумажный пакет, из него торчит хлеб
  bag: art('bag', BADGE_DEFS + lin('py-bag', [[0, '#E7C592'], [0.6, '#CFA468'], [1, '#A77A3C']], 1, 0.6) + lin('py-loaf', [[0, '#F2B866'], [0.6, '#C47A30'], [1, '#7A4517']]),
    shadow(34, 59, 22) + `<g transform="rotate(16 40 22)"><path d="M33 4c5-2 10 1 10 7v26H31V11c0-3 .6-6 2-7z" fill="url(#py-loaf)" stroke="#6A3A12" stroke-width="1.2" stroke-linejoin="round"/><path d="M33 13l8-3M33 20l8-3M33 27l8-3" stroke="#FFE2A8" stroke-width="2" stroke-linecap="round" opacity=".85"/></g>
    <path d="M15 27l5-5h28l5 5-2 30H17z" fill="url(#py-bag)" stroke="#7E5A26" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 27h38" stroke="#7E5A26" stroke-width="1.2"/>
    <path d="M26 27v-3.6a8 8 0 0 1 16 0V27" stroke="#7E5A26" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M20 32l1.6 21" stroke="#F6E2BC" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
    <path d="M28 41c2.6 3 5.6 3 8 0" stroke="#7E5A26" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>${BADGE}`),
  // потом: от первой точки стрелка ко второй
  mere: art('mere', rad('py-dot1', [[0, '#DCE6F3'], [1, '#93A7C4']]) + rad('py-dot2', [[0, '#FFE680'], [0.6, '#F5B820'], [1, '#D98A0C']]),
    shadow(32, 56, 24) + `<circle cx="14" cy="42" r="9.5" fill="url(#py-dot1)" stroke="#5E7391" stroke-width="1.2"/><circle cx="48" cy="38" r="13" fill="url(#py-dot2)" stroke="#B36E06" stroke-width="1.3"/>
    <ellipse cx="43.6" cy="32.6" rx="4.4" ry="2.6" fill="#fff" opacity=".7"/><path d="M12 28C16 14 30 9 41 16" stroke="#E01A3C" stroke-width="3.4" stroke-linecap="round"/><path d="M36 9.6l7.4 7-9.4 2.6" fill="#E01A3C" stroke="#E01A3C" stroke-width="2" stroke-linejoin="round"/>`),
  // сначала: флажок с единицей на старте
  jer: art('jer', lin('py-flag', [[0, '#F0506A'], [1, '#B81230']]) + lin('py-pole', [[0, '#E9C68F'], [1, '#8A5A2B']], 1, 0),
    shadow(26, 58, 16) + `<rect x="15" y="6" width="4.6" height="52" rx="2.3" fill="url(#py-pole)" stroke="#5A3512" stroke-width="1"/>
    <path d="M19.6 9c10-4 18 4 34 0v25c-16 4-24-4-34 0z" fill="url(#py-flag)" stroke="#7A0C1F" stroke-width="1.3" stroke-linejoin="round"/><path d="M22 12.6c8-2.4 14 2 24 1.4" stroke="#FFB3C0" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    <path d="M33 17.6l4.6-2.6v14" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  // да и нет: объёмные кнопки
  ki: art('ki', rad('py-yes', [[0, '#9BE29E'], [0.55, '#3E8E41'], [1, '#1F5A23']]),
    shadow(32, 57, 21) + `<circle cx="32" cy="31" r="24" fill="url(#py-yes)" stroke="#174A1B" stroke-width="1.4"/><path d="M14 23c3-8 10-12 18-12" stroke="#D6F5D6" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path d="M20.6 32l8 8L44.4 23" stroke="#fff" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  ara: art('ara', rad('py-no', [[0, '#FF9AA9'], [0.55, '#E01A3C'], [1, '#8E0F25']]),
    shadow(32, 57, 21) + `<circle cx="32" cy="31" r="24" fill="url(#py-no)" stroke="#7A0C1F" stroke-width="1.4"/><path d="M14 23c3-8 10-12 18-12" stroke="#FFD9DF" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path d="M22.6 21.6l18.8 18.8M41.4 21.6L22.6 40.4" stroke="#fff" stroke-width="5.6" stroke-linecap="round"/>`),
  // что?: облачко с вопросом (для «что ты сделал?»)
  what: art('what', lin('py-wq', [[0, '#FFFFFF'], [1, '#E8DEC5']]),
    shadow(30, 58, 18) + `<path d="M8 26A16 16 0 0 1 24 10h16a16 16 0 0 1 16 16v4a16 16 0 0 1-16 16H27l-11 9V44.6A16 16 0 0 1 8 30z" fill="url(#py-wq)" stroke="#15100A" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M25 23.6a7 7 0 1 1 10.6 6c-2.4 1.6-3.6 3-3.6 5.6" stroke="#1B5FB0" stroke-width="4.4" stroke-linecap="round"/><circle cx="32" cy="41.4" r="2.6" fill="#1B5FB0"/><path d="M14 22c2-5 6-8 11-8.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`),
  // слова-пары «делаю — сделал» карточками (урок 14)
  wp_vsvam: wordCard('wp_vsvam', 'ვსვამ', 'now'), wp_vcham: wordCard('wp_vcham', 'ვჭამ', 'now'),
  wp_vqidulob: wordCard('wp_vqidulob', 'ვყიდულობ', 'now'), wp_mivdivar: wordCard('wp_mivdivar', 'მივდივარ', 'now'),
}

// Те же дела и та же еда, но «вчера»: картинка из общего набора + метка времени
const PAST_OF: Record<string, string> = {
  p_wake: 'wake', p_dress: 'dress', p_breakfast: 'breakfast', p_work: 'work', p_lunch: 'lunch', p_rest: 'rest', p_read: 'read', p_cook: 'cook', p_sleep: 'sleep',
  p_tea: 'tea', p_khach: 'khach', p_bread: 'bread', p_cheese: 'cheese', p_bazaar: 'bazaar', p_home: 'home',
}
const BADGED = Object.fromEntries(Object.entries(PAST_OF).map(([k, src]) => [k, pastBadge(BASE_ICONS[src] ?? '', k)]))

export const ART: Record<string, string> = { ...OWN, ...BADGED, p_coffee: OWN.cup_empty }
