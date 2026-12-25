import type { CatalogDto, Screen } from './types'

// Модули, которых в курсе больше нет: старые ссылки и кнопки уже отправленных сообщений ведут в тот новый модуль,
// где эта тема есть. Урок не переносим: номера уроков у нового модуля про другое.
const REMOVED_MODULES: Record<string, string> = { cases: 'city', postpositions: 'city', 'pronoun-declension': 'past-who' }

// Deep-link routing: a push opens the WebApp at e.g.
// ?screen=practice&moduleId=…&lessonId=… (or ?screen=feed). Resolve that to a
// concrete screen — validated against the catalog — so the notification lands on
// the actual lesson / dashboard, not just "the app".
export function parseDeepLink(catalog: CatalogDto, search: string = window.location.search): Screen | null {
  try {
    const p = new URLSearchParams(search)
    const target = p.get('screen')
    const moduleId = p.get('moduleId')
    const lessonIdRaw = p.get('lessonId')
    const lessonId = lessonIdRaw ? parseInt(lessonIdRaw, 10) : null

    if (target === 'feed') return { kind: 'dashboard' } // Bombora is fed on the dashboard
    if (target === 'vocabulary') return { kind: 'vocabulary-list' }
    // ?screen=daily — кнопка сообщения бота о задании дня.
    if (target === 'daily') return { kind: 'daily' }
    if (target === 'course') return { kind: 'course' }
    // ?screen=exam — экзамен «Рубеж A1» (кнопка рассылки «Сдать „Рубеж A1“»). Он открыт всем: без оплаты и без
    // пройденных уроков, сдан ли уже и сколько попыток осталось — экран экзамена покажет сам.
    if (target === 'exam') return { kind: 'exam', code: 'A1' }
    if (moduleId) {
      const mod = catalog.modules.find((m) => m.id === moduleId)
      if (!mod) {
        const heir = REMOVED_MODULES[moduleId]
        return heir && catalog.modules.some((m) => m.id === heir) ? { kind: 'module', moduleId: heir } : null
      }
      if (lessonId != null && Number.isFinite(lessonId) && mod.lessons.some((l) => l.id === lessonId)) {
        return { kind: 'practice', moduleId, lessonId }
      }
      return { kind: 'module', moduleId }
    }
    return null
  } catch {
    return null
  }
}
