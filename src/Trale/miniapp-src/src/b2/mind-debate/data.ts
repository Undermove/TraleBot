// Данные модуля «Спор до конца»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs mind-debate).
// Грузинский — только копией из открытых источников (verbs.json, файлы курса, Викисловарь, Tatoeba, geofl.ge), ссылка — в material.json рядом.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

// СТРОИТЕЛЮ: слова модуля. Ключ — он же имя записи public/audio/mind-debate/<ключ>.m4a. Голос не Нино — поле voice.
const WORDS: Record<string, Word> = {}
// СТРОИТЕЛЮ: фразы (ключ записи → фраза) и вопросы финала.
const PHRASES: Record<string, PhraseData> = {}
const QUESTIONS: QuestionData[] = []

export const DATA: ModuleData = { id: 'mind-debate', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B2»: данные модуля. */
export const MIND_DEBATE_DATA = DATA
