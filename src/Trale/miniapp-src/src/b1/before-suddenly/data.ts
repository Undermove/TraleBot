// Данные модуля «И тут вдруг»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs before-suddenly).
// Грузинский — только копией из таблицы 17.2 плана B1 (строки ✔, ✔¹, ✔п; «Проверка 20.12»: «было холодно» — ციოდა, без ვ в середине)
// и из таблиц материала соседних модулей (before-child, A2). Снимок — material.json рядом: тест сверяет каждую строку.
// ⚑ — фраза составная: каждое слово из материала, целиком фраза в источниках не встретилась (список — material.json, compose).
// Голоса: «я» в рассказах — Бомбора (он), вопросы Нино — Нино, погода и «оно случилось» — Нино.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

/** Как шло дело: подолгу (полоса, волнистая рамка), разом (булавка, вспышка) или сейчас. */
export type Kind = 'long' | 'once' | 'now'
const B = 'bombora' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Что делал (подолгу) ──
  vkitkhulob: { ka: 'ვკითხულობ', ru: 'я читаю', ic: 'read', kind: 'now', voice: B, tags: [] },
  vkitkhulobdi: { ka: 'ვკითხულობდი', ru: 'я читал (подолгу)', ic: 'read', kind: 'long', voice: B },
  tsavikitkhe: { ka: 'წავიკითხე', ru: 'я прочитал (разом)', ic: 'read', kind: 'once', voice: B },
  p_book_long: { ka: 'წიგნს ვკითხულობდი', ru: 'я читал книгу', ic: 'read', kind: 'long', voice: B },
  vuqurebdi: { ka: 'ვუყურებდი', ru: 'я смотрел (подолгу)', ic: 'tv', kind: 'long', voice: B },
  vamzadebdi: { ka: 'ვამზადებდი', ru: 'я готовил (подолгу)', ic: 'cook', kind: 'long', voice: B },
  p_tv: { ka: 'ტელევიზორს ვუყურებდი', ru: 'я смотрел телевизор', ic: 'tv', kind: 'long', voice: B },
  p_dinner: { ka: 'ვახშამს ვამზადებდი', ru: 'я готовил ужин', ic: 'cook', kind: 'long', voice: B }, // ✔п
  tsvimda: { ka: 'წვიმდა', ru: 'шёл дождь', ic: 'rain', kind: 'long' },
  tovda: { ka: 'თოვდა', ru: 'шёл снег', ic: 'snow', kind: 'long' },
  bneloda: { ka: 'ბნელოდა', ru: 'было темно', ic: 'dark', kind: 'long' },
  tsioda: { ka: 'ციოდა', ru: 'было холодно', ic: 'cold', kind: 'long' },
  p_very_cold: { ka: 'ძალიან ციოდა', ru: 'было очень холодно', ic: 'cold', kind: 'long', tags: [] },
  medzina: { ka: 'მეძინა', ru: 'я спал (подолгу)', ic: 'sleep', kind: 'long', voice: B },
  vtserdi: { ka: 'ვწერდი', ru: 'я писал (подолгу)', ic: 'letter', kind: 'long', voice: B },
  p_letter: { ka: 'წერილს ვწერდი', ru: 'я писал письмо', ic: 'letter', kind: 'long', voice: B },
  vchamdi: { ka: 'ვჭამდი', ru: 'я ел (подолгу)', ic: 'eat', kind: 'long', voice: B },
  mivdiodi: { ka: 'მივდიოდი', ru: 'я шёл (подолгу)', ic: 'street', kind: 'long', voice: B, tags: [] },
  p_street: { ka: 'ქუჩაში მივდიოდი', ru: 'я шёл по улице', ic: 'street', kind: 'long', voice: B },
  p_phone_ringing: { ka: 'ტელეფონი რეკავდა', ru: 'телефон звонил (долго)', ic: 'phone', kind: 'long' },
  p_sun: { ka: 'მზე ანათებდა', ru: 'светило солнце', ic: 'sun', kind: 'long', tags: [] },
  // ── часть II. И тут… (разом) ──
  dareka: { ka: 'დარეკა', ru: 'позвонил(а) (разом)', ic: 'phone', kind: 'once' },
  p_nino_rang: { ka: 'ნინომ დარეკა', ru: 'Нино позвонила', ic: 'phone', kind: 'once' },
  p_phone_rang: { ka: 'ტელეფონმა დარეკა', ru: 'зазвонил телефон', ic: 'phone', kind: 'once' },
  rotsa: { ka: 'როცა', ru: 'когда' },
  p_read_rang: { ka: 'ვკითხულობდი, როცა ნინომ დარეკა', ru: 'я читал, когда позвонила Нино', ic: 'read', voice: B },
  p_read_phone: { ka: 'ვკითხულობდი, როცა ტელეფონმა დარეკა', ru: 'я читал, когда зазвонил телефон', ic: 'read', voice: B, tags: [] },
  p_slept_rang: { ka: 'მეძინა, როცა დარეკა', ru: 'я спал, когда он позвонил', ic: 'sleep', voice: B },
  utseb: { ka: 'უცებ', ru: 'вдруг' },
  daitsqo: { ka: 'დაიწყო', ru: 'начался (разом)', ic: 'rain', kind: 'once' },
  p_rain_began: { ka: 'წვიმა დაიწყო', ru: 'начался дождь', ic: 'rain', kind: 'once' },
  p_suddenly_rain: { ka: 'უცებ წვიმა დაიწყო', ru: 'вдруг начался дождь', ic: 'rain', kind: 'once', tags: [] }, // ⚑
  p_street_rain: { ka: 'ქუჩაში მივდიოდი, როცა წვიმა დაიწყო', ru: 'я шёл по улице, когда начался дождь', ic: 'street', voice: B },
  movida: { ka: 'მოვიდა', ru: 'пришёл, пришла (разом)', ic: 'came', kind: 'once', a: 'past-who:movida' },
  p_nino_came: { ka: 'ნინო მოვიდა', ru: 'Нино пришла', ic: 'came', kind: 'once' },
  daakakuna: { ka: 'დააკაკუნა', ru: 'постучал (разом)', ic: 'knock', kind: 'once' },
  p_knock: { ka: 'კარზე დააკაკუნა', ru: 'постучал в дверь', ic: 'knock', kind: 'once' },
  p_ate_came: { ka: 'ვჭამდი, როცა ნინო მოვიდა', ru: 'я ел, когда пришла Нино', ic: 'eat', voice: B },
  chamovarda: { ka: 'ჩამოვარდა', ru: 'упало (сверху, разом)', ic: 'apple', kind: 'once' },
  p_apple: { ka: 'ვაშლი ჩამოვარდა', ru: 'яблоко упало', ic: 'apple', kind: 'once' },
  gaiqtsa: { ka: 'გაიქცა', ru: 'убежал (разом)', ic: 'run', kind: 'once' },
  p_boy_short: { ka: 'ბიჭი გაიქცა', ru: 'мальчик убежал', ic: 'run', kind: 'once', tags: [] }, // часть ✔¹ Tatoeba #8482909
  p_boy_ran: { ka: 'ბიჭი გაიქცა, როდესაც მე დამინახა', ru: 'мальчик убежал, когда увидел меня', ic: 'run', tags: [] }, // ✔¹ Tatoeba #8482909
  p_cat_ate: { ka: 'კატამ შეჭამა', ru: 'кот съел', ic: 'catcheese', kind: 'once' },
  p_light_off: { ka: 'შუქი ჩაქრა', ru: 'погас свет', ic: 'light', kind: 'once', tags: [] },
  p_bus_stop: { ka: 'ავტობუსი გაჩერდა', ru: 'автобус остановился', ic: 'bus', kind: 'once', tags: [] },
  gaitsina: { ka: 'გაიცინა', ru: 'засмеялся, засмеялась', ic: 'laugh', kind: 'once', tags: [] },
  // ── часть III. Рассказываю историю ──
  ra_mokhda: { ka: 'რა მოხდა?', ru: 'что случилось?', ic: 'what' },
  mokhda: { ka: 'მოხდა', ru: 'случилось', ic: 'what', kind: 'once' },
  davinakhe: { ka: 'დავინახე', ru: 'я увидел (разом)', ic: 'saw', kind: 'once', voice: B },
  davkarge: { ka: 'დავკარგე', ru: 'я потерял', ic: 'keylost', kind: 'once', voice: B },
  vipove: { ka: 'ვიპოვე', ru: 'я нашёл', ic: 'keyfound', kind: 'once', voice: B },
  p_key_lost: { ka: 'გასაღები დავკარგე', ru: 'я потерял ключ', ic: 'keylost', kind: 'once', voice: B }, // ⚑
  p_key_found: { ka: 'გასაღები ვიპოვე', ru: 'я нашёл ключ', ic: 'keyfound', kind: 'once', voice: B }, // ⚑
  mere: { ka: 'მერე', ru: 'потом', ic: 'then' },
  am_dros: { ka: 'ამ დროს', ru: 'в это время', ic: 'meanwhile' },
  p_cafe: { ka: 'კაფეში შევედი', ru: 'я зашёл в кафе', ic: 'cafe', kind: 'once', voice: B },
  p_tea: { ka: 'ჩაი დავლიე', ru: 'я выпил чай', ic: 'tea', kind: 'once', voice: B },
  ras_aketebdi: { ka: 'რას აკეთებდი?', ru: 'что ты делал?', ic: 'what' }, // ✔¹ Tatoeba #7750161
}

// Картинка дела «подолгу» — с волнистой рамкой (<ic>_long), «разом» — со вспышкой (<ic>_once): как кадры комикса.
// Нейтральная картинка (без метки) остаётся в поле pic: её показывают кадры, где ученик сам решает, как шло дело.
for (const w of Object.values(WORDS)) {
  if (!w.ic || w.pic) continue
  if (w.kind === 'long') { w.pic = w.ic; w.ic = w.ic + '_long' } else if (w.kind === 'once') { w.pic = w.ic; w.ic = w.ic + '_once' }
}

// Вопросы Нино и письмо Бомборы (урок 14). Голос писем — Бомбора.
const PHRASES: Record<string, PhraseData> = {
  q_when_rang: { ka: 'რას აკეთებდი, როცა დავრეკე?', ru: 'что ты делал, когда я позвонила?' }, // ✔п
  q_ras: { ka: 'რას აკეთებდი?', ru: 'что ты делал?', a: 'ras_aketebdi' },
  q_what: { ka: 'რა მოხდა?', ru: 'что случилось?', a: 'ra_mokhda' },
  letter1: { ka: 'გუშინ საღამოს წიგნს ვკითხულობდი.', ru: 'Вчера вечером я читал книгу.', voice: B }, // ⚑
  letter2: { ka: 'წვიმდა და ბნელოდა.', ru: 'Шёл дождь, и было темно.', voice: B }, // ⚑
  letter3: { ka: 'უცებ შუქი ჩაქრა.', ru: 'Вдруг погас свет.', voice: B }, // ✔п (Проверка 20.12: пример с უცებ)
  letter4: { ka: 'ტელეფონი რეკავდა.', ru: 'Телефон звонил.', voice: B },
  letter5: { ka: 'ნინომ დარეკა.', ru: 'Звонила Нино.', voice: B },
  letter6: { ka: 'მერე ნინო მოვიდა.', ru: 'Потом пришла Нино.', voice: B }, // ⚑
  letter7: { ka: 'ამ დროს კატამ ყველი შეჭამა.', ru: 'В это время кот съел сыр.', voice: B }, // ⚑
  letter8: { ka: 'ნინომ გაიცინა.', ru: 'Нино засмеялась.', voice: B }, // ⚑
}

// Вопросы финала (раздел 6.6): верный ответ словами по порядку и ловушки.
const QUESTIONS: QuestionData[] = [
  { ka: 'რას აკეთებდი?', ru: 'что ты делал?', audio: 'ras_aketebdi', answer: ['წიგნს', 'ვკითხულობდი'], traps: ['წავიკითხე', 'ვკითხულობ'] },
  { ka: 'რას აკეთებდი, როცა დავრეკე?', ru: 'что ты делал, когда я позвонила?', audio: 'q_when_rang', answer: ['ვახშამს', 'ვამზადებდი'], traps: ['ვახშამი', 'დავრეკე'] },
  { ka: 'რა მოხდა?', ru: 'что случилось?', audio: 'ra_mokhda', answer: ['წვიმა', 'დაიწყო'], traps: ['წვიმდა', 'წვიმს'] },
  { ka: 'რა მოხდა?', ru: 'что случилось? (звонок)', audio: 'ra_mokhda', answer: ['ნინომ', 'დარეკა'], traps: ['ნინო', 'დავრეკე'] },
]

export const DATA: ModuleData = { id: 'before-suddenly', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const BEFORE_SUDDENLY_DATA = DATA
