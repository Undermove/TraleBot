// Данные модуля «Туда и обратно»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs plans-directions).
// Грузинский — только копией из таблиц материала плана (раздел 16); фразы ⚑ помечать комментарием.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

// СТРОИТЕЛЮ: слова модуля. Ключ — он же имя записи public/audio/plans-directions/<ключ>.m4a.
const WORDS: Record<string, Word> = {}
// СТРОИТЕЛЮ: фразы (ключ записи → фраза) и вопросы финала.
const PHRASES: Record<string, PhraseData> = {}
const QUESTIONS: QuestionData[] = []

export const DATA: ModuleData = { id: 'plans-directions', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PLANS_DIRECTIONS_DATA = DATA
