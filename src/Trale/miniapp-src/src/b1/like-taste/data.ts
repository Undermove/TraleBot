// Данные модуля «Нравится»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs like-taste).
// Грузинский — только копией из таблиц материала плана (раздел 17); фразы ⚑ помечать комментарием.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

// СТРОИТЕЛЮ: слова модуля. Ключ — он же имя записи public/audio/like-taste/<ключ>.m4a. Голос не Нино — поле voice.
const WORDS: Record<string, Word> = {}
// СТРОИТЕЛЮ: фразы (ключ записи → фраза) и вопросы финала.
const PHRASES: Record<string, PhraseData> = {}
const QUESTIONS: QuestionData[] = []

export const DATA: ModuleData = { id: 'like-taste', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const LIKE_TASTE_DATA = DATA
