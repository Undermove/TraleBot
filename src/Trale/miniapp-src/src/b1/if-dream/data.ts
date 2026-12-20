// Данные модуля «Если бы я…»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs if-dream).
// Грузинский — только копией из таблицы 17.8 плана B1 (строки ✔, ✔¹, ✔п с учётом «Проверки 20.12»), целых предложений
// Tatoeba из колонки «Источник» той же таблицы (по номеру), форм verbs.json и строк соседних модулей репозитория.
// Снимок — material.json рядом, его сверяет тест: каждая строка здесь есть в материале целиком.
// ⚑ — фраза составная: каждое слово из материала, целиком в источниках не встретилась (список — в material.json, раздел composed).
// Голоса: «я» в мечтах — Бомбора (он), вопросы — Нино, карточки-слова — Нино.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const B = 'bombora' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Вот бы… ──
  netav: { ka: 'ნეტავ', ru: 'вот бы', ic: 'wish' },
  netav_sakhli: { ka: 'ნეტავ დიდი სახლი მქონდეს!', ru: 'вот бы у меня был большой дом!', ic: 'dream_house', voice: B }, // ✔¹ geofl.ge
  neta_puli: { ka: 'ნეტა ბევრი ფული მქონდეს.', ru: 'вот бы у меня было много денег', ic: 'money_bag', voice: B }, // ✔¹ Tatoeba #13788750
  minda_dzma: { ka: 'ძალიან მინდა ძმა მყავდეს', ru: 'очень хочу, чтобы у меня был брат', ic: 'brother', voice: B }, // ✔¹ geofl.ge
  minda_photo: { ka: 'მინდა ფოტოაპარატი მქონდეს', ru: 'хочу, чтобы у меня был фотоаппарат', ic: 'camera', voice: B }, // ✔¹ geofl.ge
  mkondes: { ka: 'მქონდეს', ru: 'чтобы у меня был (вещь)', ic: 'wish_box' },
  mqavdes: { ka: 'მყავდეს', ru: 'чтобы у меня был (кто-то живой)', ic: 'wish_pet' },
  netav_aq: { ka: 'ნეტავ აქ იყო.', ru: 'вот бы ты был здесь', ic: 'miss_you', voice: B, tags: [] }, // ✔ Tatoeba #12140679
  minda_davlio: { ka: 'მინდა დავლიო', ru: 'хочу пить', ic: 'glass', voice: B, tags: [] }, // ✔¹ geofl.ge
  otsneba: { ka: 'ოცნება', ru: 'мечта', ic: 'dream' },
  votsnebob: { ka: 'ვოცნებობ', ru: 'я мечтаю', ic: 'dreamer', voice: B },
  es_otsneba: { ka: 'ეს იყო ჩემი ოცნება.', ru: 'это была моя мечта', ic: 'balloon', tags: [] }, // ✔ Tatoeba #8450187
  saaero: { ka: 'საჰაერო ბურთი', ru: 'воздушный шар', ic: 'balloon_big', tags: [] }, // ✔п
  // мостик из «В детстве» и «У врача»: «есть» и «было»
  makvs: { ka: 'მაქვს', ru: 'у меня есть (вещь)', ic: 'have_box', a: 'plans-doctor:makvs', tags: [] },
  mqavs: { ka: 'მყავს', ru: 'у меня есть (кто-то живой)', ic: 'have_pet', a: 'plans-doctor:mqavs', tags: [] },
  mkonda: { ka: 'მქონდა', ru: 'у меня был (тогда)', ic: 'had_box', a: 'before-child:mkonda', tags: [] },

  // ── часть II. Я бы… ──
  tsavidodi: { ka: 'წავიდოდი', ru: 'я бы поехал', ic: 'go_me', voice: B },
  tsakhvidodi: { ka: 'წახვიდოდი', ru: 'ты бы поехал', ic: 'go_you' },
  tsavidoda: { ka: 'წავიდოდა', ru: 'он бы поехал', ic: 'go_he' },
  vitskhovrebdi: { ka: 'ვიცხოვრებდი', ru: 'я бы жил', ic: 'live_me', voice: B },
  itskhovrebdi: { ka: 'იცხოვრებდი', ru: 'ты бы жил', ic: 'live_you' },
  vitskhovreb: { ka: 'ვიცხოვრებ', ru: 'буду жить', ic: 'live_future', voice: B, tags: [] },
  vikiddi: { ka: 'ვიყიდდი', ru: 'я бы купил', ic: 'buy_me', voice: B },
  ikiddi: { ka: 'იყიდდი', ru: 'ты бы купил', ic: 'buy_you' },
  dzaghls_vikiddi: { ka: 'ძაღლს ვიყიდდი', ru: 'я бы купил собаку', ic: 'dog_dream', voice: B }, // ✔п
  did_sakhls: { ka: 'დიდ სახლს ვიყიდდი', ru: 'я бы купил большой дом', ic: 'house_buy', voice: B }, // ✔п
  vnakhavdi: { ka: 'ვნახავდი', ru: 'я бы увидел', ic: 'see_dream', voice: B },
  vistsavlidi: { ka: 'ვისწავლიდი', ru: 'я бы выучил', ic: 'learn_dream', voice: B },
  vimogzaurebdi: { ka: 'ვიმოგზაურებდი', ru: 'я бы путешествовал', ic: 'travel', voice: B },
  vikidi_f: { ka: 'ვიყიდი', ru: 'я куплю (завтра)', ic: 'buy_future', a: 'plans-tomorrow:vikidi' },
  tsaval_f: { ka: 'წავალ', ru: 'я поеду (завтра)', ic: 'go_future', a: 'plans-tomorrow:tsaval' },
  ras_izamdi: { ka: 'რას იზამდი?', ru: 'что бы ты сделал?', ic: 'ask_dream' }, // ✔п
  ras_gaaketebdi: { ka: 'რას გააკეთებდი?', ru: 'что бы ты сделал?', ic: 'ask_do', tags: [] }, // ✔п
  me_shevchamdi: { ka: 'მე შევჭამდი.', ru: 'я бы поел', ic: 'eat_dream', voice: 'cat', tags: [] }, // ✔ Tatoeba #8488759
  davisvenebdi: { ka: 'დავისვენებდი', ru: 'я бы отдохнул', ic: 'rest_dream', voice: B },
  vimgherebdi: { ka: 'ვიმღერებდი', ru: 'я бы спел', ic: 'sing_dream', voice: B, tags: [] },
  vitsekvebdi: { ka: 'ვიცეკვებდი', ru: 'я бы потанцевал', ic: 'dance_dream', voice: B, tags: [] },
  vitamashebdi: { ka: 'ვითამაშებდი', ru: 'я бы поиграл', ic: 'play_dream', voice: B, tags: [] },
  // где бы: места под шаром
  zghvis_piras: { ka: 'ზღვის პირას', ru: 'у моря', ic: 'seaside' }, // ✔п
  kundzulze: { ka: 'კუნძულზე', ru: 'на острове', ic: 'island' }, // ✔п
  mtashi: { ka: 'მთაში', ru: 'в горах, в горы', ic: 'mount' },
  tsashi: { ka: 'ცაში', ru: 'в небе', ic: 'sky', tags: [] },
  // ⚑ составные: место из таблицы + форма «бы» из таблицы
  p_live_sea: { ka: 'ზღვის პირას ვიცხოვრებდი', ru: 'я бы жил у моря', ic: 'seaside_live', voice: B }, // ⚑
  p_live_island: { ka: 'კუნძულზე ვიცხოვრებდი', ru: 'я бы жил на острове', ic: 'island_live', voice: B }, // ⚑
  p_live_mount: { ka: 'მთაში ვიცხოვრებდი', ru: 'я бы жил в горах', ic: 'mount_live', voice: B, tags: [] }, // ⚑
  p_go_mount: { ka: 'მთაში წავიდოდი', ru: 'я бы поехал в горы', ic: 'mount_go', voice: B }, // ⚑
  p_go_sea: { ka: 'ზღვაზე წავიდოდი', ru: 'я бы поехал на море', ic: 'sea_go', voice: B }, // ⚑
  sad_itskhovrebdi: { ka: 'სად იცხოვრებდი?', ru: 'где бы ты жил?', ic: 'ask_where' }, // ⚑
  sad_tsakhvidodi: { ka: 'სად წახვიდოდი?', ru: 'куда бы ты поехал?', ic: 'ask_go' }, // ⚑
  ras_ikiddi: { ka: 'რას იყიდდი?', ru: 'что бы ты купил?', ic: 'ask_buy' }, // ⚑
  p_mdidari: { ka: 'რომ მდიდარი ვიყო, ვიმოგზაურებდი', ru: 'будь я богатым, я бы путешествовал', ic: 'rich_travel', voice: B }, // ✔¹ «Условия», урок 3
  mdidari: { ka: 'მდიდარი', ru: 'богатый', ic: 'rich', tags: [] },
  // куски строк таблицы: левая и правая половинки
  p_tsigns: { ka: 'წიგნს წავიკითხავდი', ru: 'я бы прочитал книгу', ic: 'book_dream', voice: B, tags: [] },
  p_sakartvelo: { ka: 'საქართველოში წავიდოდი', ru: 'я бы поехал в Грузию', ic: 'map_go', voice: B, tags: [] },
  p_sakhlshi: { ka: 'სახლში დავრჩებოდი', ru: 'я бы остался дома', ic: 'home_stay', voice: B, tags: [] },

  // ── часть III. Если бы у меня было… ──
  rom_mkondes: { ka: 'რომ მქონდეს', ru: 'если бы у меня был', ic: 'if_have' },
  puli_rom: { ka: 'ფული რომ მქონდეს', ru: 'если бы у меня были деньги', ic: 'wallet_empty' },
  p_puli_sakhli: { ka: 'ფული რომ მქონდეს, დიდ სახლს ვიყიდდი', ru: 'если бы у меня были деньги, я бы купил большой дом', ic: 'house_coins', voice: B }, // ✔¹ geofl.ge
  rom_dro: { ka: 'რომ დრო მქონდეს', ru: 'если бы у меня было время', ic: 'clock_dream' },
  p_dro_tsigni: { ka: 'რომ დრო მქონდეს, წიგნს წავიკითხავდი', ru: 'если бы было время, я бы прочитал книгу', ic: 'book_time', voice: B }, // ✔¹
  p_dro_dakhm: { ka: 'რომ დრო მქონდეს, დაგეხმარებოდი', ru: 'если бы у меня было время, я бы тебе помог', ic: 'help_dream', voice: B, tags: [] }, // ✔ «Условия», урок 3
  p_kartuli: { ka: 'რომ ქართული მეცოდინა, საქართველოში წავიდოდი', ru: 'если бы я знал грузинский, поехал бы в Грузию', ic: 'map_dream', voice: B }, // ✔¹
  p_prinveli: { ka: 'რომ ფრინველი ვიყო, გავფრინდებოდი', ru: 'если бы я был птицей, я бы улетел', ic: 'bird_fly', voice: B }, // ✔¹
  p_tsvimdes: { ka: 'რომ წვიმდეს, სახლში დავრჩებოდი', ru: 'если бы шёл дождь, я бы остался дома', ic: 'rain_home', voice: B }, // ✔¹
  p_manqana: { ka: 'რომ მანქანა მქონდეს, სამსახურში მანქანით წავიდოდი', ru: 'если бы у меня была машина, я бы ездил на работу на машине', ic: 'car_work', voice: B, tags: [] }, // ✔¹
  p_puli_mogz: { ka: 'რომ ფული მქონოდა, ვიმოგზაურებდი', ru: 'если бы были деньги, я бы путешествовал', ic: 'suitcase', voice: B }, // ✔¹
  prinveli: { ka: 'ფრინველი', ru: 'птица', ic: 'bird' },
  gavprindebodi: { ka: 'გავფრინდებოდი', ru: 'я бы улетел', ic: 'fly_away', voice: 'bombora' },
  dagekhmarebodi: { ka: 'დაგეხმარებოდი', ru: 'я бы тебе помог', ic: 'help_hands', voice: B, tags: [] },
  gavaketebdi: { ka: 'გავაკეთებდი', ru: 'я бы сделал', ic: 'do_dream', voice: B, tags: [] },
}

// Вопросы Нино (голос Нино) и письмо Нино (урок 14)
const PHRASES: Record<string, PhraseData> = {
  q_ras_izamdi: { ka: 'რას იზამდი?', ru: 'что бы ты сделал?', a: 'ras_izamdi' },
  q_sad: { ka: 'სად იცხოვრებდი?', ru: 'где бы ты жил?', a: 'sad_itskhovrebdi' },
  letter1: { ka: 'ეს იყო ჩემი ოცნება.', ru: 'Это была моя мечта.' },
  letter2: { ka: 'ცაში ბევრი ღრუბელია.', ru: 'В небе много облаков.' },
  letter3: { ka: 'ნეტავ აქ იყო.', ru: 'Вот бы ты был здесь.' },
  letter4: { ka: 'რომ დრო მქონდეს, წიგნს წავიკითხავდი.', ru: 'Если бы было время, я бы прочитала книгу.' },
  letter5: { ka: 'ფული რომ მქონდეს, დიდ სახლს ვიყიდდი.', ru: 'Если бы у меня были деньги, я бы купила большой дом.' },
  letter6: { ka: 'ზღვის პირას ვიცხოვრებდი.', ru: 'Я бы жила у моря.' }, // ⚑
}

// Вопросы финала (урок 15): верный ответ словами по порядку и ловушки. Ответы — строки материала.
const QUESTIONS: QuestionData[] = [
  { ka: 'რას იზამდი?', ru: 'что бы ты сделал?', audio: 'ras_izamdi', answer: ['დიდ', 'სახლს', 'ვიყიდდი'], traps: ['ვიყიდი', 'ვიყიდე'] },
  { ka: 'სად იცხოვრებდი?', ru: 'где бы ты жил?', audio: 'sad_itskhovrebdi', answer: ['ზღვის', 'პირას', 'ვიცხოვრებდი'], traps: ['ვიცხოვრებ', 'ვცხოვრობდი'] },
  { ka: 'სად წახვიდოდი?', ru: 'куда бы ты поехал?', audio: 'sad_tsakhvidodi', answer: ['მთაში', 'წავიდოდი'], traps: ['წავალ', 'წავედი'] },
  { ka: 'რას იყიდდი?', ru: 'что бы ты купил?', audio: 'ras_ikiddi', answer: ['ძაღლს', 'ვიყიდდი'], traps: ['ვიყიდი', 'ვიყიდე'] },
  { ka: 'რას გააკეთებდი?', ru: 'что бы ты сделал?', audio: 'ras_gaaketebdi', answer: ['წიგნს', 'წავიკითხავდი'], traps: ['წავიკითხავ', 'წავიკითხე'] },
]

export const DATA: ModuleData = { id: 'if-dream', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const IF_DREAM_DATA = DATA
