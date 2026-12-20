// Когда урок засчитан: верно ответить хотя бы на три четверти вопросов (75%). Промах пальцем или одна-две ошибки
// в лёгких заданиях не должны заставлять проходить урок заново (решение владельца 20.12.2026): из 4 вопросов
// прощается 1 ошибка, из 8 — 2, из 12 — 3. Неверные ответы всё равно уходят в «Работу над ошибками».
// То же правило на сервере: LearningConstants.Modules.MistakesAllowed.

export const mistakesAllowed = (_moduleId: string, total: number) => Math.floor(Math.max(0, total) / 4)

export const lessonPassed = (moduleId: string, correct: number, total: number) =>
  total > 0 && correct <= total && correct >= total - mistakesAllowed(moduleId, total)
