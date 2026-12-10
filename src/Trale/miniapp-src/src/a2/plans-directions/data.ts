// Данные модуля «Туда и обратно»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs plans-directions).
// Грузинский — только копией из таблицы материала плана (раздел 16.6, снимок — material.json рядом);
// тест plans-directions.test.ts сверяет каждое грузинское слово модуля со снимком.
// ⚑ — фраза составная или форма без источника: покажут носителю (список — в отчёте строителя и в описании PR).
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

/** Куда движение: внутрь, наружу, вверх, вниз, через. */
export type Dir = 'in' | 'out' | 'up' | 'down' | 'over'
/** Когда: сейчас, вчера, завтра, просьба. */
export type Tense = 'now' | 'past' | 'future' | 'ask'

/** Приставка направления и её цвет — один на весь модуль (сцена, шайба, мультики, разбор). */
export const DIRS: Record<Dir, { pre: string; ru: string; color: string }> = {
  in: { pre: 'შე', ru: 'внутрь', color: '#2E8B4A' },
  out: { pre: 'გა', ru: 'наружу', color: '#E07A12' },
  up: { pre: 'ა', ru: 'вверх', color: '#1B5FB0' },
  down: { pre: 'ჩა', ru: 'вниз', color: '#8A4FBF' },
  over: { pre: 'გადა', ru: 'через', color: '#D4183A' },
}
/** «Сюда»: вклеивается после приставки. */
export const HERE = { pre: 'მო', ru: 'сюда', color: '#A8780A' }
/** Серединки слова: «иду», «пошёл», «пойду», «он идёт», просьба. */
export const CORES: Record<string, { t: Tense; who: 'i' | 'he' | 'you'; ru: string }> = {
  'ვდივარ': { t: 'now', who: 'i', ru: 'сейчас' },
  'ვედი': { t: 'past', who: 'i', ru: 'вчера' },
  'ვალ': { t: 'future', who: 'i', ru: 'завтра' },
  'დის': { t: 'now', who: 'he', ru: 'он' },
  'დი': { t: 'ask', who: 'you', ru: 'просьба' },
}

// глагол движения: dir — куда, t — когда, who — кто, here — «сюда» (с მო внутри)
const v = (ka: string, ru: string, dir: Dir, t: Tense, who: 'i' | 'he' | 'you', here = false): Word =>
  ({ ka, ru, dir, t, who, here, ic: `d_${dir}${t === 'past' ? '_p' : t === 'future' ? '_f' : t === 'ask' ? '_a' : ''}${here ? '_h' : ''}`, tags: ['directions'] })

const WORDS: Record<string, Word> = {
  // ───── внутрь · შე ─────
  shevdivar: v('შევდივარ', 'я вхожу', 'in', 'now', 'i'),
  shedis: v('შედის', 'он входит', 'in', 'now', 'he'),
  shevedi: v('შევედი', 'я вошёл', 'in', 'past', 'i'),
  shevida: v('შევიდა', 'он вошёл', 'in', 'past', 'he'),
  sheval: v('შევალ', 'я войду', 'in', 'future', 'i'),
  // ───── наружу · გა ─────
  gavdivar: v('გავდივარ', 'я выхожу', 'out', 'now', 'i'),
  gadis: v('გადის', 'он выходит', 'out', 'now', 'he'),
  gavedi: v('გავედი', 'я вышел', 'out', 'past', 'i'),
  gavida: v('გავიდა', 'он вышел', 'out', 'past', 'he'),
  gaval: v('გავალ', 'я выйду', 'out', 'future', 'i'),
  // ───── вверх · ა ─────
  avdivar: v('ავდივარ', 'я поднимаюсь', 'up', 'now', 'i'),
  adis: v('ადის', 'он поднимается', 'up', 'now', 'he'),
  avedi: v('ავედი', 'я поднялся', 'up', 'past', 'i'),
  avida: v('ავიდა', 'он поднялся', 'up', 'past', 'he'),
  aval: v('ავალ', 'я поднимусь', 'up', 'future', 'i'),
  // ───── вниз · ჩა ─────
  chavdivar: v('ჩავდივარ', 'я спускаюсь', 'down', 'now', 'i'),
  chadis: v('ჩადის', 'он спускается', 'down', 'now', 'he'),
  chavedi: v('ჩავედი', 'я спустился', 'down', 'past', 'i'),
  chavida: v('ჩავიდა', 'он спустился', 'down', 'past', 'he'),
  chaval: v('ჩავალ', 'я спущусь', 'down', 'future', 'i'),
  // ───── через · გადა ─────
  gadavdivar: v('გადავდივარ', 'я перехожу', 'over', 'now', 'i'),
  gadadis: v('გადადის', 'он переходит', 'over', 'now', 'he'),
  gadavedi: v('გადავედი', 'я перешёл', 'over', 'past', 'i'),
  gadavida: v('გადავიდა', 'он перешёл', 'over', 'past', 'he'),
  gadaval: v('გადავალ', 'я перейду', 'over', 'future', 'i'),
  // ───── сюда · მო внутри (в источниках — только «он» и просьбы; форм «я» нет — не используем) ─────
  shemodis: v('შემოდის', 'он входит сюда', 'in', 'now', 'he', true),
  shemovida: v('შემოვიდა', 'он вошёл сюда', 'in', 'past', 'he', true),
  gamodis: v('გამოდის', 'он выходит сюда', 'out', 'now', 'he', true),
  gamovida: v('გამოვიდა', 'он вышел сюда', 'out', 'past', 'he', true),
  amodis: v('ამოდის', 'он поднимается сюда', 'up', 'now', 'he', true),
  amovida: v('ამოვიდა', 'он поднялся сюда', 'up', 'past', 'he', true),
  chamodis: v('ჩამოდის', 'он спускается сюда', 'down', 'now', 'he', true),
  chamovida: v('ჩამოვიდა', 'он спустился сюда', 'down', 'past', 'he', true),
  // ───── просьбы ─────
  // ⚑ შედი — в источниках не найдено, по образцу ადი, ჩადი, გადი (план, 15.3 п. 1). Стоит только там, где в плане: урок 5.
  shedi: v('შედი', 'войди', 'in', 'ask', 'you'),
  gadi: v('გადი', 'выйди', 'out', 'ask', 'you'),
  adi: v('ადი', 'поднимись', 'up', 'ask', 'you'),
  chadi: v('ჩადი', 'спустись', 'down', 'ask', 'you'),
  shemodi: v('შემოდი', 'войди сюда', 'in', 'ask', 'you', true),
  gamodi: v('გამოდი', 'выйди сюда', 'out', 'ask', 'you', true),
  amodi: v('ამოდი', 'поднимись сюда', 'up', 'ask', 'you', true),
  chamodi: v('ჩამოდი', 'спустись сюда', 'down', 'ask', 'you', true),
  // ───── знакомое: туда и сюда (записи — «Моего дня» и «По городу») ─────
  mivdivar: { ka: 'მივდივარ', ru: 'иду (туда)', ic: 'd_there', a: 'md:r_mivdivar' },
  movdivar: { ka: 'მოვდივარ', ru: 'иду (сюда)', ic: 'd_here', a: 'city:movdivar' },
  modi: { ka: 'მოდი', ru: 'иди сюда', ic: 'd_here' },
  tsadi: { ka: 'წადი', ru: 'уходи', ic: 'd_there' },
  // ───── дом ─────
  otaxi: { ka: 'ოთახი', ru: 'комната', ic: 'room', tags: ['house'] },
  otaxshi: { ka: 'ოთახში', ru: 'в комнату', ic: 'room', tags: ['house'] },
  ezo: { ka: 'ეზო', ru: 'двор', ic: 'yard', tags: ['house'] },
  ezoshi: { ka: 'ეზოში', ru: 'во двор', ic: 'yard', tags: ['house'] },
  garet: { ka: 'გარეთ', ru: 'снаружи, на улицу', ic: 'outside', tags: ['house'] },
  shignit: { ka: 'შიგნით', ru: 'внутри', ic: 'inside', tags: ['house'] },
  kibe: { ka: 'კიბე', ru: 'лестница', ic: 'stairs', tags: ['house'] },
  kibeze: { ka: 'კიბეზე', ru: 'по лестнице', ic: 'stairs', tags: ['house'] },
  lifti: { ka: 'ლიფტი', ru: 'лифт', ic: 'lift', tags: ['house'] },
  liftit: { ka: 'ლიფტით', ru: 'на лифте', ic: 'lift', tags: ['house'] },
  sartuli: { ka: 'სართული', ru: 'этаж', ic: 'floor', tags: ['house'] },
  meore_sartulze: { ka: 'მეორე სართულზე', ru: 'на втором этаже', ic: 'floor2', tags: ['house'] },
  zemot: { ka: 'ზემოთ', ru: 'наверх, наверху', ic: 'upward', tags: ['house'] },
  kvemot: { ka: 'ქვემოთ', ru: 'вниз, внизу', ic: 'downward', tags: ['house'] },
  pirveli: { ka: 'პირველი', ru: 'первый', ic: 'n1' },
  meore: { ka: 'მეორე', ru: 'второй', ic: 'n2' },
  mesame: { ka: 'მესამე', ru: 'третий', ic: 'n3' },
  xidi: { ka: 'ხიდი', ru: 'мост', ic: 'bridge', tags: ['house'] },
  xidze: { ka: 'ხიდზე', ru: 'на мост', ic: 'bridge', tags: ['house'] },
  saxuravi: { ka: 'სახურავი', ru: 'крыша', ic: 'roof', tags: ['house'] },
  saxuravze: { ka: 'სახურავზე', ru: 'на крышу', ic: 'roof', tags: ['house'] },
  aivani: { ka: 'აივანი', ru: 'балкон', ic: 'balcony', tags: ['house'] },
  aivanze: { ka: 'აივანზე', ru: 'на балкон', ic: 'balcony', tags: ['house'] },
  // ───── знакомое из «По городу» и «Моего дня» (их записи) ─────
  maghaziashi: { ka: 'მაღაზიაში', ru: 'в магазин', ic: 'shop', a: 'city:shopL' },
  saxlidan: { ka: 'სახლიდან', ru: 'из дома', ic: 'home', a: 'city:homeF' },
  saxlshi: { ka: 'სახლში', ru: 'домой, в дом', ic: 'home', a: 'city:homeL' },
  kuchaze: { ka: 'ქუჩაზე', ru: 'на улицу', ic: 'street', a: 'city:streetL' },
  gushin: { ka: 'გუშინ', ru: 'вчера', ic: 'badge_p' },
  xval: { ka: 'ხვალ', ru: 'завтра', ic: 'badge_f' },
}

const PHRASES: Record<string, PhraseData> = {
  p_otaxshi_shevdivar: { ka: 'ოთახში შევდივარ', ru: 'вхожу в комнату' }, // ⚑
  p_saxlidan_gavdivar: { ka: 'სახლიდან გავდივარ', ru: 'выхожу из дома' }, // ⚑
  p_maghaziashi_shevedi: { ka: 'მაღაზიაში შევედი', ru: 'я вошёл в магазин' }, // ⚑
  p_saxlidan_gavedi: { ka: 'სახლიდან გავედი', ru: 'я вышел из дома' }, // ⚑
  p_kuchaze_gadavdivar: { ka: 'ქუჩაზე გადავდივარ', ru: 'перехожу улицу' }, // ⚑
  p_meore_sartulze_avdivar: { ka: 'მეორე სართულზე ავდივარ', ru: 'поднимаюсь на второй этаж' }, // ⚑
  p_liftit_avdivar: { ka: 'ლიფტით ავდივარ', ru: 'поднимаюсь на лифте' }, // ⚑
  p_kata_otaxshi_shevida: { ka: 'კატა ოთახში შევიდა', ru: 'кот вошёл в комнату' }, // ⚑
  p_kata_saxuravze_avida: { ka: 'კატა სახურავზე ავიდა', ru: 'кот поднялся на крышу' }, // ⚑
  p_ezoshi_shemodi: { ka: 'ეზოში შემოდი', ru: 'заходи во двор' }, // ⚑
  p_meore_sartulze_amodi: { ka: 'მეორე სართულზე ამოდი', ru: 'поднимайся на второй этаж' }, // ⚑
  p_lifti_ar_mushaobs: { ka: 'ლიფტი არ მუშაობს.', ru: 'Лифт не работает.' },
  p_kari_gaaghe: { ka: 'კარი გააღე.', ru: 'Открой дверь.' }, // ⚑
  p_me_aivanze_var: { ka: 'მე აივანზე ვარ.', ru: 'Я на балконе.' }, // ⚑
  q_sad_iqavi: { ka: 'სად იყავი?', ru: 'где ты был?' },
  p_kargi: { ka: 'კარგი!', ru: 'хорошо!' },
}

// Вопросы финала (план, 10.6). Шестое задание («где кот?» на слух) играется на сцене дома, не плитками.
const QUESTIONS: QuestionData[] = [
  { ka: '', ru: 'Бомбора идёт вверх по лестнице. Что он говорит?', answer: ['ავდივარ'], traps: ['ჩავდივარ', 'შევდივარ', 'გავდივარ'] },
  { ka: 'სად იყავი?', ru: 'Где ты был? (следы ведут в магазин)', audio: 'q_sad_iqavi', answer: ['მაღაზიაში', 'შევედი'], traps: ['გავედი', 'შევალ'] },
  { ka: '', ru: 'Сосед сверху зовёт к себе. Что он скажет?', answer: ['ამოდი'], traps: ['ჩამოდი', 'ადი', 'გადი'] },
  { ka: '', ru: 'Скажи: завтра я поднимусь на крышу', answer: ['ხვალ', 'სახურავზე', 'ავალ'], traps: ['ავედი', 'ჩავალ'] },
  { ka: '', ru: 'Скажи: я выхожу из дома и перехожу улицу', answer: ['სახლიდან', 'გავდივარ', 'ქუჩაზე', 'გადავდივარ'], traps: ['შევდივარ', 'სახლში'] },
]

export const DATA: ModuleData = { id: 'plans-directions', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PLANS_DIRECTIONS_DATA = DATA
