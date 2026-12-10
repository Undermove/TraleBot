// Демонстрационный урок набора (только для тестов, ученику не виден): данные.
// Грузинский — из плана A2 (раздел 5.3, серии EP_WAS, EP_CAME, EP_DRANK) и модулей «Мой день» и «По городу».
import type { ModuleData, PhraseData, Word } from '../data'
import { audioOf } from '../clips'

const WORDS: Record<string, Word> = {
  gushin: { ka: 'გუშინ', ru: 'вчера', ic: 'evening' },
  tsavedi: { ka: 'წავედი', ru: 'я пошёл', ic: 'feet' },
  // запись «По городу» — заново не озвучивается
  movdivar: { ka: 'მოვდივარ', ru: 'иду сюда', ic: 'home', a: 'city:movdivar' },
}
const PHRASES: Record<string, PhraseData> = {}

export const DATA: ModuleData = { id: 'lk-demo', WORDS, PHRASES, QUESTIONS: [], AUDIO: audioOf(WORDS, PHRASES) }
