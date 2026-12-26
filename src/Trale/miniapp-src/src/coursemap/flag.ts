// Карта на вкладке «Курс» — с 26.12.2026 у всех. Прежний список модулей (Dashboard) остался за ?coursemap=0:
// им пользуются сценарии e2e, и по нему можно быстро сравнить два экрана.

const SOUND_KEY = 'course-map-sound'

/** Сборка локального стенда: в ней есть служебная панель карты. В прод-сборке это `false`, и её код выбрасывается. */
export const COURSE_LAB: boolean = import.meta.env.VITE_COURSE_LAB === '1'

// Адрес читаем при загрузке: приложение потом переписывает его (диплинки), и параметр пропал бы.
const startParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
const forced = startParams.get('coursemap')
/** Открыто тестом (?playwright=1) — карта отдаёт наружу служебные ручки для сценариев. */
export const COURSE_MAP_TEST: boolean = startParams.get('playwright') === '1'

/** Показывать ли карту вместо списка модулей — единственная точка решения. */
export function courseMapOn(param: string | null = forced): boolean {
  return param !== '0'
}

export function courseMapSound(): boolean {
  try { return localStorage.getItem(SOUND_KEY) !== '0' } catch { return true }
}
export function setCourseMapSound(on: boolean) {
  try { localStorage.setItem(SOUND_KEY, on ? '1' : '0') } catch { /* ignore */ }
}
