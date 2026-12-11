// Что модуль обязан отдать экзамену и разминкам других модулей (по образцу MY_DAY_DATA в myday/engine.ts).
// Файл модуля: src/a2/<id>/data.ts — `export const DATA: ModuleData = { … }`. В нём только данные:
// ни DOM, ни набора lessonkit — его читает и скрипт озвучки (scripts/audio/gen-clips.mjs).

export interface Word {
  /** Грузинский — только копией из таблиц материала плана (раздел 16). */
  ka: string
  ru: string
  /** Ключ картинки, если он не совпадает с ключом слова. */
  ic?: string
  /** Запись, если она не <ключ>.m4a своего модуля: «md:coffee», «city:cafe». Такие слова заново не озвучиваются. */
  a?: string
  /** Форма «он / она» и её перевод (для orderLevel и truthRounds). */
  she?: string
  sru?: string
  /** Теги повторения (раздел 4.3 плана): по ним слово попадает в recall.pick. */
  tags?: string[]
  [extra: string]: unknown
}

export interface PhraseData { ka: string; ru: string; a?: string; tags?: string[] }
export interface QuestionData {
  /** Вопрос по-грузински и по-русски. */
  ka: string
  ru: string
  /** Запись вопроса. */
  audio?: string
  /** Верный ответ словами по порядку и слова-ловушки. */
  answer: string[]
  traps?: string[]
}

export interface ModuleData {
  id: string
  /** Слова модуля: ключ → слово. Ключ — он же имя записи public/audio/<id>/<ключ>.m4a. */
  WORDS: Record<string, Word>
  /** Фразы модуля: ключ записи → фраза. */
  PHRASES: Record<string, PhraseData>
  /** Вопросы финала (урок 15) — их же берёт экзамен. */
  QUESTIONS: QuestionData[]
  /** Что говорит каждая запись модуля: id записи → грузинский текст. Собирает audioOf(WORDS, PHRASES). */
  AUDIO: Record<string, string>
}
