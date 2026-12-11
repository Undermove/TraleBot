// Данные модуля «Вчера»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs past-yesterday).
// Грузинский — только копией из таблиц материала плана (раздел 16.1) и файлов репозитория (места — city/engine.ts,
// дела в настоящем — myday/engine.ts). Снимок материала — material.json рядом, его сверяет тест.
// ⚑ — фраза составная (каждое слово есть в источнике, целиком нигде не встретилась): покажут носителю.
// Все фразы «место + ვიყავი / წავედი», «ჯერ / მერე + …», «… არ ვიყავი», «ნინო … იყო» и вопросы «ты» — ⚑.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

// Места города: «в / на» — из «По городу» (city/engine.ts, PLACES). Девять домов сцены «Следы по Батуми».
export const PLACE: Record<string, { at: string; ru: string; was: string; went: string }> = {
  home: { at: 'სახლში', ru: 'дом', was: 'дома', went: 'домой' },
  cafe: { at: 'კაფეში', ru: 'кафе', was: 'в кафе', went: 'в кафе' },
  bazaar: { at: 'ბაზარში', ru: 'рынок', was: 'на рынке', went: 'на рынок' },
  bank: { at: 'ბანკში', ru: 'банк', was: 'в банке', went: 'в банк' },
  pharmacy: { at: 'აფთიაქში', ru: 'аптека', was: 'в аптеке', went: 'в аптеку' },
  park: { at: 'პარკში', ru: 'парк', was: 'в парке', went: 'в парк' },
  station: { at: 'სადგურზე', ru: 'вокзал', was: 'на вокзале', went: 'на вокзал' },
  museum: { at: 'მუზეუმში', ru: 'музей', was: 'в музее', went: 'в музей' },
  hotel: { at: 'სასტუმროში', ru: 'гостиница', was: 'в гостинице', went: 'в гостиницу' },
}
export const PLACES = Object.keys(PLACE)
const AWAY = PLACES.filter((p) => p !== 'home')
/** «Не был» — фразы-ловушки сцены (часть III). */
export const NOT_PLACES = ['bank', 'pharmacy', 'museum', 'hotel']

// Служебные записи сцены (не карточки): tags: [] — в колоды повторения не попадают
const trail: Record<string, Word> = {}
for (const p of PLACES) {
  const P = PLACE[p]
  trail['was_' + p] = { ka: `${P.at} ვიყავი`, ru: `я был ${P.was}`, ic: p, place: p, tags: [] } // ⚑ (სახლში ვიყავი — ✔¹)
  // «я здесь» — записи «По города»: კაფეში ვარ и др.; дома — своя (სახლში ვარ ✔)
  trail['now_' + p] = { ka: `${P.at} ვარ`, ru: `я ${P.was}`, ic: p, place: p, tags: [], ...(p === 'home' ? {} : { a: `city:var_${p}` }) }
}
for (const p of AWAY) {
  const P = PLACE[p]
  trail['went_' + p] = { ka: `${P.at} წავედი`, ru: `я пошёл ${P.went}`, ic: p, place: p, tags: [] } // ⚑
  trail['jer_' + p] = { ka: `ჯერ ${P.at} წავედი`, ru: `сначала пошёл ${P.went}`, ic: p, place: p, tags: [] } // ⚑
  trail['mere_' + p] = { ka: `მერე ${P.at} წავედი`, ru: `потом пошёл ${P.went}`, ic: p, place: p, tags: [] } // ⚑
}
for (const p of NOT_PLACES) trail['not_' + p] = { ka: `${PLACE[p].at} არ ვიყავი`, ru: `${PLACE[p].was} я не был`, ic: p, place: p, not: true, tags: [] } // ⚑

const WORDS: Record<string, Word> = {
  // ── часть I. Где я был ──
  gushin: { ka: 'გუშინ', ru: 'вчера' },
  dghes: { ka: 'დღეს', ru: 'сегодня' },
  viqavi: { ka: 'ვიყავი', ru: 'я был', ic: 'me_was' },
  iqavi: { ka: 'იყავი', ru: 'ты был', ic: 'you_was' },
  iqo: { ka: 'იყო', ru: 'он был, она была', ic: 'she_was' },
  var: { ka: 'ვარ', ru: 'я есть (сейчас)', ic: 'me_now', tags: [] },
  sad_iqavi: { ka: 'სად იყავი?', ru: 'где ты был?', ic: 'you_was', tags: [] },
  tsavedi: { ka: 'წავედი', ru: 'я пошёл', ic: 'went' },
  movedi: { ka: 'მოვედი', ru: 'я пришёл', ic: 'came' },
  mere: { ka: 'მერე', ru: 'потом' },
  jer: { ka: 'ჯერ', ru: 'сначала' },
  came_home: { ka: 'სახლში მოვედი', ru: 'я пришёл домой', ic: 'came', place: 'home', tags: [] }, // ⚑
  mere_home: { ka: 'მერე სახლში მოვედი', ru: 'потом пришёл домой', ic: 'came', place: 'home', tags: [] }, // ⚑
  // знакомое в настоящем — записи «Моего дня» и «По городу»
  mivdivar: { ka: 'მივდივარ', ru: 'иду (сейчас)', ic: 'feet', a: 'md:r_mivdivar', tags: [] },
  movdivar: { ka: 'მოვდივარ', ru: 'иду сюда (сейчас)', ic: 'home', a: 'city:movdivar', tags: [] },
  vsvam: { ka: 'ვსვამ', ru: 'пью (сейчас)', ic: 'coffee', a: 'md:r_vsvam', tags: [] },
  vcham: { ka: 'ვჭამ', ru: 'ем (сейчас)', ic: 'khach', a: 'md:r_vcham', tags: [] },
  vaketeb: { ka: 'ვაკეთებ', ru: 'делаю (сейчас)', ic: 'doing', tags: [] },
  vqidulob: { ka: 'ვყიდულობ', ru: 'покупаю (сейчас)', ic: 'coin', tags: [] },

  // ── часть II. Что я сделал ──
  gavakete: { ka: 'გავაკეთე', ru: 'я сделал', ic: 'done' },
  gaakete: { ka: 'გააკეთე', ru: 'ты сделал', ic: 'done', tags: [] },
  ra_gaakete: { ka: 'რა გააკეთე?', ru: 'что ты сделал?', ic: 'what', tags: [] },
  davlie: { ka: 'დავლიე', ru: 'я выпил', ic: 'cup_empty' },
  shevchame: { ka: 'შევჭამე', ru: 'я съел', ic: 'plate_empty' },
  viqide: { ka: 'ვიყიდე', ru: 'я купил', ic: 'bag' },
  // строки листка «вчера» (stampLevel): now — как было в «Моём дне» и «Кафе и рынке», ka — что стало после штампа
  p_coffee: { ka: 'ყავა დავლიე', ru: 'я выпил кофе', now: 'ყავას ვსვამ', nowRu: 'пью кофе', nowA: 'md:coffee', nowIc: 'coffee', stamp: 'davlie' },
  p_tea: { ka: 'ჩაი დავლიე', ru: 'я выпил чай', now: 'ჩაის ვსვამ', nowRu: 'пью чай', nowA: 'md:tea', nowIc: 'tea', stamp: 'davlie', tags: [] }, // ⚑
  p_khach: { ka: 'ხაჭაპური შევჭამე', ru: 'я съел хачапури', now: 'ხაჭაპურს ვჭამ', nowRu: 'ем хачапури', nowA: 'md:khach', nowIc: 'khach', stamp: 'shevchame' }, // ⚑
  p_bread: { ka: 'პური ვიყიდე', ru: 'я купил хлеб', now: 'პურს ვყიდულობ', nowRu: 'покупаю хлеб', nowA: 'city:buy_f_bread', nowIc: 'bread', stamp: 'viqide' }, // ⚑
  p_cheese: { ka: 'ყველი ვიყიდე', ru: 'я купил сыр', now: 'ყველს ვყიდულობ', nowRu: 'покупаю сыр', nowA: 'city:buy_f_cheese', nowIc: 'cheese', stamp: 'viqide', tags: [] }, // ⚑
  p_wake: { ka: 'გავიღვიძე', ru: 'я проснулся', now: 'ვიღვიძებ', nowRu: 'просыпаюсь', nowA: 'md:wake', nowIc: 'wake' },
  p_dress: { ka: 'ჩავიცვი', ru: 'я оделся', now: 'ვიცვამ', nowRu: 'одеваюсь', nowA: 'md:dress', nowIc: 'dress' },
  p_breakfast: { ka: 'ვისაუზმე', ru: 'я позавтракал', now: 'ვსაუზმობ', nowRu: 'завтракаю', nowA: 'md:breakfast', nowIc: 'breakfast' },

  // ── часть III. Вчерашний день ──
  p_work: { ka: 'ვიმუშავე', ru: 'я поработал', now: 'ვმუშაობ', nowRu: 'работаю', nowA: 'md:work', nowIc: 'work' },
  p_lunch: { ka: 'ვისადილე', ru: 'я пообедал', now: 'ვსადილობ', nowRu: 'обедаю', nowA: 'md:lunch', nowIc: 'lunch' },
  p_rest: { ka: 'დავისვენე', ru: 'я отдохнул', now: 'ვისვენებ', nowRu: 'отдыхаю', nowA: 'md:rest', nowIc: 'rest' },
  p_read: { ka: 'წიგნი წავიკითხე', ru: 'я прочитал книгу', now: 'წიგნს ვკითხულობ', nowRu: 'читаю книгу', nowA: 'md:read', nowIc: 'read', stamp: 'tsavikitkhe' }, // ⚑
  p_cook: { ka: 'ვახშამი მოვამზადე', ru: 'я приготовил ужин', now: 'ვახშამს ვამზადებ', nowRu: 'готовлю ужин', nowA: 'md:cook', nowIc: 'cook', stamp: 'movamzade' }, // ⚑
  p_sleep: { ka: 'დავიძინე', ru: 'я заснул', now: 'ვიძინებ', nowRu: 'засыпаю', nowA: 'md:sleep', nowIc: 'sleep' },
  tsavikitkhe: { ka: 'წავიკითხე', ru: 'я прочитал', ic: 'p_read', tags: [] },
  movamzade: { ka: 'მოვამზადე', ru: 'я приготовил', ic: 'p_cook', tags: [] },
  // «а ты?»: строки-вопросы (stampLevel, you) — было «я», после штампа без ვ стало «ты»
  dalie: { ka: 'დალიე', ru: 'ты выпил', ic: 'cup_empty', tags: [] },
  shechame: { ka: 'შეჭამე', ru: 'ты съел', ic: 'plate_empty', tags: [] },
  tsakhvedi: { ka: 'წახვედი', ru: 'ты пошёл', ic: 'went', tags: [] },
  mokhvedi: { ka: 'მოხვედი', ru: 'ты пришёл', ic: 'came', tags: [] },
  iqide: { ka: 'იყიდე', ru: 'ты купил', ic: 'bag', tags: [] },
  q_dalie: { ka: 'ყავა დალიე?', ru: 'ты выпил кофе?', ic: 'cup_empty', now: 'ყავა დავლიე', nowRu: 'я выпил кофе', nowA: 'p_coffee', nowIc: 'cup_empty', stamp: 'dalie', tags: [] }, // ⚑
  q_shechame: { ka: 'ხაჭაპური შეჭამე?', ru: 'ты съел хачапури?', ic: 'plate_empty', now: 'ხაჭაპური შევჭამე', nowRu: 'я съел хачапури', nowA: 'p_khach', nowIc: 'plate_empty', stamp: 'shechame', tags: [] }, // ⚑
  q_tsakhvedi: { ka: 'ბაზარში წახვედი?', ru: 'ты пошёл на рынок?', ic: 'went', now: 'ბაზარში წავედი', nowRu: 'я пошёл на рынок', nowA: 'went_bazaar', nowIc: 'went', stamp: 'tsakhvedi', tags: [] }, // ⚑
  q_mokhvedi: { ka: 'სახლში მოხვედი?', ru: 'ты пришёл домой?', ic: 'came', now: 'სახლში მოვედი', nowRu: 'я пришёл домой', nowA: 'came_home', nowIc: 'came', stamp: 'mokhvedi', tags: [] }, // ⚑
  q_iqide: { ka: 'პური იყიდე?', ru: 'ты купил хлеб?', ic: 'bag', now: 'პური ვიყიდე', nowRu: 'я купил хлеб', nowA: 'p_bread', nowIc: 'bag', stamp: 'iqide', tags: [] }, // ⚑
  // пары «делаю — сделал» (урок 14): на картинке — слово «сейчас», в паре — оно же в прошедшем
  pair_davlie: { ka: 'დავლიე', ru: 'я выпил', ic: 'wp_vsvam', a: 'davlie', tags: [] },
  pair_shevchame: { ka: 'შევჭამე', ru: 'я съел', ic: 'wp_vcham', a: 'shevchame', tags: [] },
  pair_viqide: { ka: 'ვიყიდე', ru: 'я купил', ic: 'wp_vqidulob', a: 'viqide', tags: [] },
  pair_tsavedi: { ka: 'წავედი', ru: 'я пошёл', ic: 'wp_mivdivar', a: 'tsavedi', tags: [] },
  ki: { ka: 'კი', ru: 'да', tags: [] },
  ara: { ka: 'არა', ru: 'нет', tags: [] },
  ...trail,
}

// Фразы со своей записью: вопросы Нино, ответы переписки, письмо, подписи к фото
const PHRASES: Record<string, PhraseData> = {
  gushin_was_home: { ka: 'გუშინ სახლში ვიყავი', ru: 'вчера я был дома' }, // ⚑
  gushin_sad_iqavi: { ka: 'გუშინ სად იყავი?', ru: 'где ты был вчера?' },
  dghes_sad_khar: { ka: 'დღეს სად ხარ?', ru: 'где ты сегодня?' }, // ⚑ დღეს + სად ხარ? («По городу»)
  nino_sea: { ka: 'ნინო ზღვაზე იყო', ru: 'Нино была на море' }, // ⚑
  nino_cafe: { ka: 'ნინო კაფეში იყო', ru: 'Нино была в кафе' }, // ⚑
  nino_bazaar: { ka: 'ნინო ბაზარში იყო', ru: 'Нино была на рынке' }, // ⚑
  nino_park: { ka: 'ნინო პარკში იყო', ru: 'Нино была в парке' }, // ⚑
  sad_tsakhvedi: { ka: 'სად წახვედი?', ru: 'куда ты пошёл?' }, // ⚑
  ra_gaakete_gushin: { ka: 'რა გააკეთე გუშინ?', ru: 'что ты делал вчера?' }, // ⚑
  ra_iqide: { ka: 'რა იყიდე?', ru: 'что ты купил?' }, // ⚑
  dilit_coffee: { ka: 'დილით ყავა დავლიე', ru: 'утром я выпил кофе' }, // ⚑
  ara_tea: { ka: 'არა, ჩაი დავლიე', ru: 'нет, я выпил чай' }, // ⚑
  ki_khach: { ka: 'კი, ხაჭაპური შევჭამე', ru: 'да, я съел хачапури' }, // ⚑
  worked_rested: { ka: 'გუშინ ვიმუშავე, მერე დავისვენე', ru: 'вчера я работал, потом отдохнул' }, // ⚑
  // письмо Нино (урок 14) — все пять предложений ⚑
  letter1: { ka: 'გუშინ ბაზარში წავედი.', ru: 'Вчера я пошла на рынок.' },
  letter2: { ka: 'პური და ყველი ვიყიდე.', ru: 'Купила хлеб и сыр.' },
  letter3: { ka: 'მერე კაფეში ყავა დავლიე.', ru: 'Потом выпила кофе в кафе.' },
  letter4: { ka: 'საღამოს სახლში ვიყავი.', ru: 'Вечером была дома.' },
  letter5: { ka: 'წიგნი წავიკითხე და დავიძინე.', ru: 'Прочитала книгу и заснула.' },
}

// Вопросы финала (урок 15) — план, раздел 5.6. Их же берёт экзамен.
const QUESTIONS: QuestionData[] = [
  { ka: 'გუშინ სად იყავი?', ru: 'где ты был вчера?', audio: 'gushin_sad_iqavi', answer: ['სახლში', 'ვიყავი'], traps: ['სახლი', 'ვარ', 'იყავი'] },
  { ka: 'რა გააკეთე გუშინ?', ru: 'что ты делал вчера?', audio: 'ra_gaakete_gushin', answer: ['ყავა', 'დავლიე'], traps: ['ყავას', 'ვსვამ', 'წიგნი', 'წავიკითხე'] },
  { ka: 'სად წახვედი?', ru: 'куда ты ходил?', audio: 'sad_tsakhvedi', answer: ['ბაზარში', 'წავედი'], traps: ['ბაზრიდან', 'მივდივარ', 'წახვედი'] },
  { ka: 'რა იყიდე?', ru: 'что ты купил?', audio: 'ra_iqide', answer: ['პური', 'ვიყიდე'], traps: ['პურს', 'ვყიდულობ', 'იყიდე'] },
  { ka: 'ყავა დალიე?', ru: 'ты выпил кофе?', audio: 'q_dalie', answer: ['კი', 'ყავა', 'დავლიე'], traps: ['არა', 'ჩაი', 'დალიე'] },
]

export const DATA: ModuleData = { id: 'past-yesterday', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PAST_YESTERDAY_DATA = DATA
