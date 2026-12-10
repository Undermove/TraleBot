// Метка времени на картинке дела (раздел 4.5 плана): «пью — выпил — выпью» читаются с первого взгляда и одинаково
// во всех модулях. Вчера — маленькие объёмные часы со стрелкой назад, завтра — лист календаря со стрелкой вперёд.
export type TimeKind = 'past' | 'future'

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
}

/** Метка отдельной картинкой 24×24: «часы назад» (вчера) или «лист календаря» (завтра). */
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
