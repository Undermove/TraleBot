// Новая карта на вкладке «Курс» — владельцу, если он сам включил её тумблером (админка → «Ещё» → «Система»),
// и тем, кому владелец включил её в карточке человека в админке (флаг на сервере, приходит в /me как courseMap,
// действует на всех устройствах человека). Всем остальным — прежний список модулей (Dashboard).
//
// Сборка стенда (VITE_COURSE_LAB=1, см. scripts/local-stand/README.md) включает карту владельцу сразу.
// Для e2e: ?coursemap=1 / ?coursemap=0 в адресе перекрывают тумблер на время сессии (тоже только владельцу).

const KEY = 'course-map-on'
const SOUND_KEY = 'course-map-sound'

/** Сборка локального стенда: в ней есть служебная панель карты. В прод-сборке это `false`, и её код выбрасывается. */
export const COURSE_LAB: boolean = import.meta.env.VITE_COURSE_LAB === '1'

// Адрес читаем при загрузке: приложение потом переписывает его (диплинки), и параметр пропал бы.
const startParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
const forced = startParams.get('coursemap')
/** Открыто тестом (?playwright=1) — карта отдаёт наружу служебные ручки для сценариев. */
export const COURSE_MAP_TEST: boolean = startParams.get('playwright') === '1'

function stored(): boolean | null {
  try { const v = localStorage.getItem(KEY); return v === '1' ? true : v === '0' ? false : null } catch { return null }
}

/** Тумблер, как его видит владелец в админке. */
export function courseMapToggle(): boolean {
  return stored() ?? COURSE_LAB
}

export function setCourseMapToggle(on: boolean) {
  try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* нет хранилища — останется выключенной */ }
}

/**
 * Показывать ли карту вместо списка модулей — единственная точка решения.
 * Владелец — по своему тумблеру (и ?coursemap); остальные — по флагу, который владелец поставил им на сервере.
 */
export function courseMapOn(isOwner: boolean, grantedByOwner: boolean): boolean {
  if (!isOwner) return grantedByOwner
  if (forced === '1') return true
  if (forced === '0') return false
  return courseMapToggle()
}

export function courseMapSound(): boolean {
  try { return localStorage.getItem(SOUND_KEY) !== '0' } catch { return true }
}
export function setCourseMapSound(on: boolean) {
  try { localStorage.setItem(SOUND_KEY, on ? '1' : '0') } catch { /* ignore */ }
}
