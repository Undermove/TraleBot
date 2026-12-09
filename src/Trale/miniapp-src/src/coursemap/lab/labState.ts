import type { LineOverrides } from '../line'

// Служебное состояние стенда: «сданные» кнопкой рубежи и станции, закрытые «кроме последнего урока».
// Живёт только в localStorage этого браузера, на сервер ничего не уходит. В прод-сборке не используется.

const KEY = 'course-map-lab'

export function loadLab(): LineOverrides {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return { passedExams: v.passedExams ?? [], forced: v.forced ?? {} } } catch { return { passedExams: [], forced: {} } }
}
export function saveLab(s: LineOverrides) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ }
}
export function resetLab() {
  try { localStorage.removeItem(KEY) } catch { /* ignore */ }
}
