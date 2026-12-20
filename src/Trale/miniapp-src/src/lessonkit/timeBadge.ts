// Метка времени на картинке дела (раздел 4.5 плана): «пью — выпил — выпью» читаются с первого взгляда и одинаково
// во всех модулях. Вчера — маленькие объёмные часы со стрелкой назад, завтра — лист календаря со стрелкой вперёд.
// B1: «раньше, подолгу» — маленькая фотокарточка в сепии с загнутым уголком (план B1, раздел 4.1).
export type TimeKind = 'past' | 'future' | 'long'

const INK = '#15100A'
// Рисунок метки в поле 24×24 (без корневого svg) — чтобы вкладывать в чужую картинку.
const ART: Record<TimeKind, string> = {
  past: `<defs><radialGradient id="lk-tb-p" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#E9DFC8"/></radialGradient></defs>
    <ellipse cx="12.6" cy="21.4" rx="7.4" ry="1.5" fill="${INK}" opacity=".16"/>
    <circle cx="12" cy="12" r="9" fill="url(#lk-tb-p)" stroke="${INK}" stroke-width="1.8"/>
    <path d="M12 6.8V12l-3.4 2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.2 4.6A9.6 9.6 0 0 0 2.6 9.6" fill="none" stroke="#1B5FB0" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M1 6.4l1.5 3.9 3.8-1.6z" fill="#1B5FB0" stroke="#1B5FB0" stroke-width="1" stroke-linejoin="round"/>
    <path d="M7.4 6.4a6.6 6.6 0 0 1 4-1.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>`,
  future: `<defs><linearGradient id="lk-tb-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#EDE3CC"/></linearGradient></defs>
    <ellipse cx="12.6" cy="21.6" rx="7.6" ry="1.4" fill="${INK}" opacity=".16"/>
    <rect x="3.4" y="4.4" width="17.2" height="16" rx="2.6" fill="url(#lk-tb-f)" stroke="${INK}" stroke-width="1.8"/>
    <path d="M3.4 9.2V7a2.6 2.6 0 0 1 2.6-2.6h12A2.6 2.6 0 0 1 20.6 7v2.2z" fill="#E01A3C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M8 2.6v3.4M16 2.6v3.4" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M8 14.6h7.4M12.6 11.8l2.9 2.8-2.9 2.8" fill="none" stroke="#2E8B57" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  long: `<defs><linearGradient id="lk-tb-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EBD3A2"/><stop offset="1" stop-color="#B08A52"/></linearGradient></defs>
    <ellipse cx="12.6" cy="21.8" rx="8" ry="1.4" fill="${INK}" opacity=".16"/>
    <g transform="rotate(-8 12 12)">
      <path d="M3.6 3.2h16.8v14.4l-3.4 3.4H3.6z" fill="#FFFCF2" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <rect x="6" y="5.6" width="12" height="9.4" fill="url(#lk-tb-l)"/>
      <circle cx="10.4" cy="9" r="1.9" fill="#6B4A22"/><path d="M6.6 15q.4-3.4 3.8-3.4t3.8 3.4z" fill="#6B4A22"/><path d="M14.6 15l1.8-3.2 1.6 3.2z" fill="#8A6A3A"/>
      <path d="M17 21v-3.4h3.4z" fill="#E6D4B0" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    </g>`,
}

/** Метка отдельной картинкой 24×24: «часы назад» (вчера), «лист календаря» (завтра) или «старая фотокарточка» (раньше, подолгу). */
export const timeBadge = (kind: TimeKind): string =>
  `<svg class="lk-time lk-time-${kind}" viewBox="0 0 24 24" aria-hidden="true">${ART[kind]}</svg>`

/** Картинка дела с меткой времени слева сверху — одной SVG-строкой 64×64 (годится и в плитку, и на холст).
 *  Пример: ART.coffee_past = timed(MD_ICON.coffee, 'past'). */
export function timed(svg: string, kind: TimeKind): string {
  const open = /^\s*<svg\b([^>]*)>/.exec(svg)
  if (!open) return svg
  const vb = /viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)\s*"/.exec(open[1])
  const [x, y, w, h] = vb ? vb.slice(1).map(Number) : [0, 0, 64, 64]
  const inner = svg.slice(open[0].length).replace(/<\/svg>\s*$/, '')
  // сама картинка чуть меньше и сдвинута вправо-вниз — метка её не закрывает
  const k = (64 * 0.86) / Math.max(w, h)
  // обводка и заливка корня картинки (fill, stroke…) переезжают на группу — рисунок остаётся прежним
  const style = open[1].replace(/\s(?:viewBox|class|aria-hidden|width|height|xmlns)="[^"]*"/g, '').trim()
  return `<svg class="lk-timed lk-timed-${kind}" viewBox="0 0 64 64" aria-hidden="true"><g ${style} transform="translate(${(9 - x * k).toFixed(2)} ${(9 - y * k).toFixed(2)}) scale(${k.toFixed(4)})">${inner}</g><g transform="translate(0 0) scale(1.04)">${ART[kind]}</g></svg>`
}

/** Картинка дела «тогда»: та же SVG 64×64 в сепии и в белой рамке фотокарточки (план B1, раздел 4.8). Фильтр — один
 *  SVG-фильтр на картинку (`<filter id>`), а не CSS filter на каждой: на слабых телефонах так дешевле.
 *  id — префикс модуля, чтобы id фильтров на странице не совпадали: photo(ART.ball, 'bc-ball'). */
export function photo(svg: string, id: string): string {
  const open = /^\s*<svg\b([^>]*)>/.exec(svg)
  if (!open) return svg
  const vb = /viewBox="\s*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)[\s,]+([-\d.]+)\s*"/.exec(open[1])
  const [x, y, w, h] = vb ? vb.slice(1).map(Number) : [0, 0, 64, 64]
  const inner = svg.slice(open[0].length).replace(/<\/svg>\s*$/, '')
  const style = open[1].replace(/\s(?:viewBox|class|aria-hidden|width|height|xmlns)="[^"]*"/g, '').trim()
  const k = 48 / Math.max(w, h)
  return `<svg class="lk-photo" viewBox="0 0 64 64" aria-hidden="true"><defs><filter id="b1-sepia-${id}" color-interpolation-filters="sRGB">` +
    `<feColorMatrix type="matrix" values=".39 .77 .19 0 0  .35 .69 .17 0 0  .27 .53 .13 0 0  0 0 0 1 0"/></filter></defs>` +
    `<g transform="rotate(-4 32 32)"><rect x="5" y="4" width="54" height="56" rx="2" fill="#FFFCF2" stroke="${INK}" stroke-width="1.6"/>` +
    `<rect x="8" y="7" width="48" height="44" fill="#E9D7B4"/>` +
    `<g filter="url(#b1-sepia-${id})"><g ${style} transform="translate(${(8 - x * k).toFixed(2)} ${(5 - y * k).toFixed(2)}) scale(${k.toFixed(4)})">${inner}</g></g></g></svg>`
}
