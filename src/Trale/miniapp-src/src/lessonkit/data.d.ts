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
  /** Кто читает запись (B1): по умолчанию — Нино (голос Alice). */
  voice?: StoryVoice
  [extra: string]: unknown
}

export interface PhraseData { ka: string; ru: string; a?: string; tags?: string[]; /** Кто читает запись (B1), по умолчанию — Нино. */ voice?: StoryVoice }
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
  /** Кто читает запись, если не Нино: id записи → голос (B1). Собирает voicesOf(WORDS, PHRASES). */
  VOICES?: Record<string, StoryVoice>
}

/* ───────── «Истории на слух» (B1, план B1 раздел 4.3) — только данные: их читают механика, экзамен и скрипт озвучки ───────── */
/** Кто говорит: у каждого героя свой голос ElevenLabs (список — в шапке scripts/audio/gen-clips.mjs). */
export type StoryVoice = 'nino' | 'bombora' | 'cat' | 'old' | 'grand' | 'kid' | 'teller'
export interface StoryLine {
  who: StoryVoice
  /** Грузинский — копией из таблиц материала; без tat реплика собрана из материала и идёт с ⚑. */
  ka: string
  ru: string
  /** Номер предложения Tatoeba, если реплика взята оттуда целиком. */
  tat?: number
  /** К какому кадру относится реплика (с нуля). */
  frame: number
  /** Перевод слов по нажатию (ступень 1): слово как в ka (без знаков) → перевод. */
  gloss?: Record<string, string>
  /** Начало и конец реплики в общем файле истории, мс. Заполняет скрипт озвучки (story-<id>.json); здесь — только если файла нет. */
  at?: [number, number]
}
/** Кукла Бомборы поверх кадра (как в макете «Суббота Бомборы»): настроение, поза и место в процентах кадра. */
export interface StoryPuppet { mood: string; pose: string; walk?: boolean; extra?: 'phones' | 'phone'; left: number; bottom: number; h: number }
export interface StoryFrame {
  /** Картинка кадра: адрес (public/stories/<id>/<хеш>/…) или SVG-строка фона. Без надписей — текст ставит механика. */
  art: string
  /** Что на кадре одной строкой (подпись для чтения с экрана и промпт картинки). */
  scene: string
  /** Передний план поверх куклы (SVG-строка). */
  fg?: string
  pup?: StoryPuppet
}
export interface StoryDef {
  /** Свои движения сцен истории (CSS с классами .ss.on …): добавляется на страницу один раз. */
  css?: string
  id: string
  title: string
  place: 'yard' | 'train' | 'cafe' | 'kitchen' | 'village' | 'street' | 'rain'
  /** Фон под речью (по умолчанию — по месту). false — без фона. */
  bed?: 'train' | 'yard' | 'cafe' | 'rain' | 'kitchen' | 'village' | false
  frames: StoryFrame[]
  lines: StoryLine[]
}
/** Вопрос о детали: options — по-русски; line — какая реплика отвечает (её проиграют после ошибки). */
export interface StoryQ {
  ask: string
  options: string[]
  right: number
  line: number
  /** Картинки вариантов: ключи картинок набора или SVG-строки (крупные цветные иконки ответов). */
  icons?: string[]
  /** Вопрос «кто это сказал?»: варианты — герои (who), под ними их портреты. */
  who?: StoryVoice[]
}
/** Что пишет скрипт озвучки рядом с историей: public/audio/<модуль>/story-<id>.json. Время — мс от начала файла. */
export interface StoryTiming {
  dur: number
  lines: [number, number][]
  /** Слова каждой реплики: [слово, начало, конец]. */
  words: [string, number, number][][]
  /** Есть ли вариант с фоном (story-<id>-bed.m4a). */
  bed?: boolean
}
