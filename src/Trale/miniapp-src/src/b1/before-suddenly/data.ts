// Данные модуля «И тут вдруг»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs before-suddenly).
// Грузинский — только копией из таблиц материала плана (раздел 17); фразы ⚑ помечать комментарием.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

// СТРОИТЕЛЮ: слова модуля. Ключ — он же имя записи public/audio/before-suddenly/<ключ>.m4a. Голос не Нино — поле voice.
const WORDS: Record<string, Word> = {}
// СТРОИТЕЛЮ: фразы (ключ записи → фраза) и вопросы финала.
const PHRASES: Record<string, PhraseData> = {}
const QUESTIONS: QuestionData[] = []

export const DATA: ModuleData = { id: 'before-suddenly', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const BEFORE_SUDDENLY_DATA = DATA
