// Объёмные картинки модуля «Нравится» (по образцу city/foodArt.ts; стиль B1 — план, раздел 4.8): ключ → SVG-строка 64×64.
// Сами рисунки — в pics.ts; здесь — сборка и несколько простых добавок. id градиентов — с префиксом lt-.
import { photo } from '../../lessonkit/timeBadge'
import { PICS } from './pics'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`
const S = (inner: string) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`
const sh = `<ellipse cx="32" cy="58" rx="20" ry="3.2" fill="${INK}" opacity=".16"/>`
const HEART = `<path d="M32 52C12 38 8 28 14 20C20 13 28 16 32 23C36 16 44 13 50 20C56 28 52 38 32 52Z" fill="url(#lt-h2)" ${L}/><ellipse cx="22" cy="24" rx="5" ry="3" transform="rotate(-30 22 24)" fill="#fff" opacity=".5"/>`

const extra: Record<string, string> = {
  heart_lt: S(`<defs><linearGradient id="lt-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6B85"/><stop offset="1" stop-color="#C4102F"/></linearGradient></defs>${sh}${HEART}`),
  apple_lt: S(`<defs><radialGradient id="lt-ap" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF8A7A"/><stop offset="1" stop-color="#C4202F"/></radialGradient></defs>${sh}
    <path d="M32 18C22 10 8 16 10 32C12 48 24 56 32 52C40 56 52 48 54 32C56 16 42 10 32 18Z" fill="url(#lt-ap)" ${L}/><path d="M32 18q0 -8 4 -12" fill="none" ${L}/><path d="M35 12q10 -6 14 2q-8 4 -14 -2z" fill="#6FAE5F" ${L}/>
    <ellipse cx="20" cy="26" rx="5" ry="3" transform="rotate(-40 20 26)" fill="#fff" opacity=".5"/>`),
  pill_lt: S(`${sh}<g transform="rotate(-30 32 32)"><rect x="12" y="22" width="40" height="20" rx="10" fill="#FDFAEF" ${L}/><path d="M32 22h10a10 10 0 0 1 0 20h-10z" fill="#E01A3C" ${L}/><ellipse cx="22" cy="27" rx="5" ry="2" fill="#fff" opacity=".7"/></g>`),
  yes_lt: S(`${sh}<circle cx="32" cy="30" r="22" fill="#2E8B57" ${L}/><path d="M21 30l8 8 14 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  no_lt: S(`${sh}<circle cx="32" cy="30" r="22" fill="#E01A3C" ${L}/><path d="M23 21l18 18M41 21l-18 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
}

export const ART: Record<string, string> = { ...PICS, ...extra }
// «раньше нравилось» — сердце на старой фотокарточке (мостик из «В детстве»)
ART.heart_then = photo(extra.heart_lt, 'lt-heart')
