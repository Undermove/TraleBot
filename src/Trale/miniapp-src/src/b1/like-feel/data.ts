// Данные модуля «Как ты?»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs like-feel).
// Грузинский — только копией из таблицы 17.5 плана B1 (строки ✔, ✔¹, ✔п) с учётом «Проверки 20.12»
// (ka-check-b1/17.5.tsv): можно მცხელა, მწყურია/გწყურია, მეძინება/გეძინება, მეზარება, მეცინება, საბანი;
// «тебе жарко?» не спрашиваем (той формы нет) — вместо неё აქ ძალიან ცხელა; «хочу спать» — მინდა დავიძინო.
// Снимок — material.json рядом: тест сверяет каждую строку. ⚑ — составная фраза (список — material.json, compose).
// Голоса: «я» — Бомбора (он), забота и вопросы — Нино, «он» про Бомбору — кот.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const B = 'bombora' as const, C = 'cat' as const

/** Какое ощущение: по нему сцена «Позаботься» выбирает, что дать, а мультик — как выглядит Бомбора. */
export type Feel = 'cold' | 'coldOut' | 'hot' | 'hotOut' | 'hungry' | 'thirsty' | 'sleepy' | 'tired' | 'scared' | 'glad' | 'bored' | 'lazy' | 'laugh' | 'bad' | 'well'

const WORDS: Record<string, Word> = {
  // ── часть I. Мне холодно ──
  tsiva: { ka: 'ცივა', ru: 'холодно (на улице)', ic: 'out_cold', feel: 'coldOut', tags: ['feel'] },
  mtsiva: { ka: 'მცივა', ru: 'мне холодно', ic: 'f_cold', feel: 'cold', voice: B, tags: ['feel'] },
  tsota_mtsiva: { ka: 'ცოტა მცივა', ru: 'мне немного холодно', ic: 'f_chilly', feel: 'cold', voice: B },
  dzalian_mtsiva: { ka: 'ძალიან მცივა', ru: 'мне очень холодно', ic: 'f_freeze', feel: 'cold', voice: B },
  gtsiva: { ka: 'გცივა?', ru: 'тебе холодно?', ic: 'u_cold', feel: 'cold', voice: B },
  stsiva: { ka: 'სცივა', ru: 'ему холодно', ic: 'f_cold', feel: 'cold', voice: C },
  p_jacket: { ka: 'ცივა, ქურთუკი ჩაიცვი', ru: 'холодно, надень куртку', ic: 'jacket', tags: ['feel'] },
  tskhela: { ka: 'ცხელა', ru: 'жарко', ic: 'out_hot', feel: 'hotOut', tags: ['feel'] },
  mtskhela: { ka: 'მცხელა', ru: 'мне жарко', ic: 'f_hot', feel: 'hot', voice: B, tags: ['feel'] },
  dzalian_mtskhela: { ka: 'ძალიან მცხელა', ru: 'мне очень жарко', ic: 'f_melt', feel: 'hot', voice: B },
  stskhela: { ka: 'სცხელა', ru: 'ему жарко', ic: 'f_hot', feel: 'hot', voice: C },
  p_here_hot: { ka: 'აქ ძალიან ცხელა', ru: 'здесь очень жарко', ic: 'out_room_hot', feel: 'hotOut' },
  p_open: { ka: 'ფანჯარა გააღე', ru: 'открой окно', ic: 'win_open' },
  p_close: { ka: 'ფანჯარა დახურე', ru: 'закрой окно', ic: 'win_close' },
  rogor_khar: { ka: 'როგორ ხარ?', ru: 'как ты?', ic: 'ask', tags: ['feel'] },
  kargad_var: { ka: 'კარგად ვარ', ru: 'я в порядке', ic: 'f_well', feel: 'well', voice: B },
  tsudad_var: { ka: 'ცუდად ვარ', ru: 'мне плохо', ic: 'f_bad', feel: 'bad', voice: B },
  // ── часть II. Хочу пить, хочу есть ──
  mshia: { ka: 'მშია', ru: 'я голоден', ic: 'f_hungry', feel: 'hungry', voice: B, tags: ['feel'] },
  dzalian_mshia: { ka: 'ძალიან მშია', ru: 'я очень голоден', ic: 'f_starve', feel: 'hungry', voice: B },
  gshia: { ka: 'გშია?', ru: 'ты голоден?', ic: 'u_hungry', feel: 'hungry', voice: B },
  shia: { ka: 'შია', ru: 'он голоден', ic: 'f_hungry', feel: 'hungry', voice: C },
  p_if_hungry: { ka: 'თუ მშიერი ხარ, ჭამე', ru: 'если голоден — поешь', ic: 'sandwich' },
  mtsquria: { ka: 'მწყურია', ru: 'я хочу пить', ic: 'f_thirsty', feel: 'thirsty', voice: B, tags: ['feel'] },
  gtsquria: { ka: 'გწყურია?', ru: 'ты хочешь пить?', ic: 'u_thirsty', feel: 'thirsty', voice: B },
  stsquria: { ka: 'სწყურია', ru: 'он хочет пить', ic: 'f_thirsty', feel: 'thirsty', voice: C },
  p_water_q: { ka: 'წყალი გინდა?', ru: 'хочешь воды?', ic: 'water' },
  p_drink: { ka: 'წყალი დალიე', ru: 'выпей воды', ic: 'drink' },
  davighale: { ka: 'დავიღალე', ru: 'я устал', ic: 'f_tired', feel: 'tired', voice: B, tags: ['feel'] },
  p_if_tired: { ka: 'თუ დაიღალე, დაისვენე', ru: 'если устал — отдохни', ic: 'armchair' },
  medzineba: { ka: 'მეძინება', ru: 'мне хочется спать', ic: 'f_sleepy', feel: 'sleepy', voice: B, tags: ['feel'] },
  gedzineba: { ka: 'გეძინება?', ru: 'тебе хочется спать?', ic: 'u_sleepy', feel: 'sleepy', voice: B },
  edzineba: { ka: 'ეძინება', ru: 'ему хочется спать', ic: 'f_sleepy', feel: 'sleepy', voice: C },
  p_want_sleep: { ka: 'მინდა დავიძინო', ru: 'хочу лечь спать', ic: 'pillow', feel: 'sleepy', voice: B },
  daidzine: { ka: 'დაიძინე', ru: 'поспи, ложись спать', ic: 'bed' },
  meshinia: { ka: 'მეშინია', ru: 'мне страшно', ic: 'f_scared', feel: 'scared', voice: B, tags: ['feel'] },
  eshinia: { ka: 'ეშინია', ru: 'ему страшно', ic: 'f_scared', feel: 'scared', voice: C },
  ar_meshinia: { ka: 'არ მეშინია', ru: 'мне не страшно', ic: 'f_brave', feel: 'well', voice: B },
  ar_inerviulo: { ka: 'არ ინერვიულო', ru: 'не волнуйся', ic: 'lamp' },
  // ── часть III. Позабочусь ──
  mikharia: { ka: 'მიხარია', ru: 'я рад', ic: 'f_glad', feel: 'glad', voice: B, tags: ['feel'] },
  gikharia: { ka: 'გიხარია', ru: 'ты рад', ic: 'u_glad', feel: 'glad' },
  ukharia: { ka: 'უხარია', ru: 'он рад', ic: 'f_glad', feel: 'glad', voice: C },
  p_glad_see: { ka: 'მიხარია შენი დანახვა', ru: 'рад тебя видеть', ic: 'f_hello', feel: 'glad', voice: B },
  dzalian_mikharia: { ka: 'ძალიან მიხარია', ru: 'я очень рад', ic: 'f_joy', feel: 'glad', voice: B },
  mombezrda: { ka: 'მომბეზრდა', ru: 'мне надоело', ic: 'f_bored', feel: 'bored', voice: B, tags: ['feel'] },
  mezareba: { ka: 'მეზარება', ru: 'мне лень', ic: 'f_lazy', feel: 'lazy', voice: B },
  metsineba: { ka: 'მეცინება', ru: 'мне смешно', ic: 'f_laugh', feel: 'laugh', voice: B },
  qvelaperi: { ka: 'ყველაფერი კარგად იქნება', ru: 'всё будет хорошо', ic: 'rainbow' },
  p_tea_q: { ka: 'ჩაი გინდა?', ru: 'хочешь чаю?', ic: 'tea' },
  moitsade: { ka: 'მოიცადე', ru: 'подожди', ic: 'wait' },
  p_yes_thanks: { ka: 'კი, მადლობა', ru: 'да, спасибо', ic: 'f_thanks', feel: 'well', voice: B },
}

// «Спасибо» Бомборы после заботы и записка Нино (урок 14).
const PHRASES: Record<string, PhraseData> = {
  madloba: { ka: 'მადლობა', ru: 'спасибо', voice: B },
  // записка Нино (урок 14): каждая строка — целиком из таблицы
  note1: { ka: 'როგორ ხარ?', ru: 'Как ты?', a: 'rogor_khar' },
  note2: { ka: 'თუ მშიერი ხარ, ჭამე.', ru: 'Если голоден — поешь.', a: 'p_if_hungry' },
  note3: { ka: 'წყალი დალიე.', ru: 'Выпей воды.', a: 'p_drink' },
  note4: { ka: 'ცივა, ქურთუკი ჩაიცვი.', ru: 'Холодно — надень куртку.', a: 'p_jacket' },
  note5: { ka: 'თუ დაიღალე, დაისვენე.', ru: 'Если устал — отдохни.', a: 'p_if_tired' },
  note6: { ka: 'არ ინერვიულო.', ru: 'Не волнуйся.', a: 'ar_inerviulo' },
  note7: { ka: 'ყველაფერი კარგად იქნება.', ru: 'Всё будет хорошо.', a: 'qvelaperi' },
}

// Вопросы финала: верный ответ словами по порядку и ловушки.
const QUESTIONS: QuestionData[] = [
  { ka: 'როგორ ხარ?', ru: 'как ты?', audio: 'rogor_khar', answer: ['კარგად', 'ვარ'], traps: ['ცუდად', 'ხარ'] },
  { ka: 'გცივა?', ru: 'тебе холодно?', audio: 'gtsiva', answer: ['ცოტა', 'მცივა'], traps: ['გცივა', 'ცივა'] },
  { ka: 'გშია?', ru: 'ты голоден?', audio: 'gshia', answer: ['ძალიან', 'მშია'], traps: ['გშია', 'შია'] },
  { ka: 'გწყურია?', ru: 'ты хочешь пить?', audio: 'gtsquria', answer: ['მწყურია'], traps: ['გწყურია', 'სწყურია'] },
]

export const DATA: ModuleData = { id: 'like-feel', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const LIKE_FEEL_DATA = DATA
