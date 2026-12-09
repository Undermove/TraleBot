import { CatalogDto, ProgressState, Screen } from './types'

/**
 * Has the user earned any XP yet? A brand-new user who just picked a level but
 * never finished a single lesson reads `false` here. We treat "completed a
 * lesson" as equivalent to "earned XP" so the gate is robust even if the XP
 * counter is ever 0 for a user who already has progress.
 */
export function hasEarnedXp(progress: ProgressState): boolean {
  if (progress.xp > 0) return true
  return Object.values(progress.completedLessons).some((lessons) => lessons.length > 0)
}

/**
 * First not-yet-completed lesson in catalog order — the lesson a fresh user
 * should be dropped into. Mirrors the "next lesson" suggestion logic on the
 * dashboard so the forced first lesson and the dashboard hint never diverge.
 */
export function findFirstLesson(
  catalog: CatalogDto,
  completedLessons: Record<string, number[]>
): { moduleId: string; lessonId: number } | null {
  for (const module of catalog.modules) {
    if (module.lessons.length === 0) continue
    const done = new Set(completedLessons[module.id] ?? [])
    const next = module.lessons.find((l) => !done.has(l.id))
    if (next) return { moduleId: module.id, lessonId: next.id }
  }
  return null
}

/**
 * Decide where a just-loaded (or just-onboarded) user lands.
 *
 * The dashboard ("Бомбора" hub) is the full module grid — half of the users
 * who open it without any XP bounce within a minute (prod funnel, 2026-06).
 * So we hold it back: a user who has a level but hasn't earned XP yet gets the
 * welcome lesson — a single-letter quick win — and the hub is revealed only
 * once they've earned their first XP there.
 */
export function resolveEntryScreen(params: {
  hasLevel: boolean
  progress: ProgressState
  catalog: CatalogDto
  /** «Уже что-то знаю» (читает буквы): знакомство с первой буквой не показываем — сразу «Курс». */
  level?: string | null
}): Screen {
  const { hasLevel, progress, level } = params
  if (!hasLevel) return { kind: 'onboarding' }
  if (!hasEarnedXp(progress)) return level === 'intermediate' ? { kind: 'course' } : { kind: 'welcome' }
  return { kind: 'dashboard' }
}

/** Знакомство с приложением засчитывается как урок модуля «welcome» — настоящим уроком курса оно не считается. */
export const WELCOME_LESSON_MODULE = 'welcome'

/**
 * Новичок: ещё не прошёл ни одного настоящего урока (знакомство не в счёт). Для него путь до первого урока
 * короче: без «что нового» про призы и без стартового экрана первого урока алфавита.
 */
export function isNewcomer(progress: ProgressState): boolean {
  return Object.entries(progress.completedLessons).every(([moduleId, lessons]) => moduleId === WELCOME_LESSON_MODULE || lessons.length === 0)
}

export const FIRST_LESSON = { moduleId: 'alphabet-progressive', lessonId: 1 } as const

/**
 * Куда вести в урок. Первый урок алфавита для новичка открывается сразу с первого шага (без стартового экрана
 * «Сегодня 3 новые буквы» — на нём уходил каждый третий); всё остальное — как обычно, через начало урока.
 */
export function lessonEntry(moduleId: string, lessonId: number, progress: ProgressState): Screen {
  if (moduleId === FIRST_LESSON.moduleId && lessonId === FIRST_LESSON.lessonId && isNewcomer(progress)) {
    return { kind: 'practice', moduleId, lessonId, fromStart: true }
  }
  return { kind: 'lesson-theory', moduleId, lessonId }
}
