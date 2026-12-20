// Данные модуля «Дорога»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs before-road).
// Грузинский — только копией из таблицы 17.3 плана B1 (строки ✔, ✔¹, ✔п с учётом «Проверки 20.12») и файлов
// репозитория (material.json модулей A2, verbs.json, Tatoeba). Снимок — material.json рядом, его сверяет тест.
// ⚑ — фраза составная (✔п: подтверждена «Проверкой 20.12» по открытым источникам, ka-check-b1/17.3.tsv).
// Голоса: «я» в рассказах — Бомбора (он), вопросы Нино — Нино, слова про «он» и карточки — Нино.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const B = 'bombora' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Ехал ──
  matareblit: { ka: 'მატარებლით', ru: 'на поезде', ic: 'train' },
  matarebeli: { ka: 'მატარებელი', ru: 'поезд', ic: 'train', tags: [] },
  mivdiodi: { ka: 'მივდიოდი', ru: 'я ехал, шёл (туда)', ic: 'go_there', voice: B },
  gzashi: { ka: 'გზაში', ru: 'в дороге', ic: 'road' },
  mivdivar: { ka: 'მივდივარ', ru: 'еду, иду (туда)', ic: 'go_there', a: 'plans-directions:mivdivar', tags: [] },
  movdivar: { ka: 'მოვდივარ', ru: 'еду, иду (сюда)', ic: 'go_here', a: 'plans-directions:movdivar', tags: [] },
  movdiodi: { ka: 'მოვდიოდი', ru: 'я ехал, шёл (сюда)', ic: 'go_here', voice: B },
  midioda: { ka: 'მიდიოდა', ru: 'он ехал (туда)', ic: 'go_there' },
  modioda: { ka: 'მოდიოდა', ru: 'он ехал, шёл (сюда)', ic: 'go_here' },
  avdiodi: { ka: 'ავდიოდი', ru: 'я поднимался', ic: 'up', voice: B },
  chavdiodi: { ka: 'ჩავდიოდი', ru: 'я спускался, ехал вниз', ic: 'down', voice: B },
  avdivar: { ka: 'ავდივარ', ru: 'поднимаюсь', ic: 'up', voice: B, tags: [] },
  chavdivar: { ka: 'ჩავდივარ', ru: 'спускаюсь', ic: 'down', voice: B, tags: [] },
  mta: { ka: 'მთა', ru: 'гора', ic: 'mount' },
  mtaze: { ka: 'მთაზე', ru: 'на гору, на горе', ic: 'mount', tags: [] },
  shevdiodi: { ka: 'შევდიოდი', ru: 'я входил', ic: 'in', voice: B },
  gavdiodi: { ka: 'გავდიოდი', ru: 'я выходил', ic: 'out', voice: B },
  gadavdiodi: { ka: 'გადავდიოდი', ru: 'я переходил, переезжал', ic: 'over', voice: B, tags: [] },
  sadguri: { ka: 'სადგური', ru: 'вокзал, станция', ic: 'station' },
  sadgurze: { ka: 'სადგურზე', ru: 'на вокзале', ic: 'station', tags: [] },
  vagoni: { ka: 'ვაგონი', ru: 'вагон', ic: 'wagon', tags: [] },
  bileti: { ka: 'ბილეთი', ru: 'билет', ic: 'ticket', tags: [] },
  // «он» в пути: для поезда на слух в уроке 13 (verbs.json, «он», делал подолгу)
  adioda: { ka: 'ადიოდა', ru: 'он поднимался', ic: 'up', tags: [] },
  chadioda: { ka: 'ჩადიოდა', ru: 'он спускался', ic: 'down', tags: [] },
  shedioda: { ka: 'შედიოდა', ru: 'он входил', ic: 'in', tags: [] },
  gadioda: { ka: 'გადიოდა', ru: 'он выходил', ic: 'out', tags: [] },

  // ── часть II. Туда и обратно ──
  chavedi: { ka: 'ჩავედი', ru: 'я доехал, приехал (туда)', ic: 'arrive', voice: B },
  avedi: { ka: 'ავედი', ru: 'я поднялся', ic: 'up_done', voice: B },
  shevedi: { ka: 'შევედი', ru: 'я вошёл', ic: 'in_done', voice: B },
  gavedi: { ka: 'გავედი', ru: 'я вышел', ic: 'out_done', voice: B },
  gadavedi: { ka: 'გადავედი', ru: 'я перешёл, переехал', ic: 'over_done', voice: B },
  khidi: { ka: 'ხიდი', ru: 'мост', ic: 'bridge', a: 'plans-directions:xidi' },
  khidze: { ka: 'ხიდზე', ru: 'на мост, по мосту', ic: 'bridge', a: 'plans-directions:xidze', tags: [] },
  chakhvedi: { ka: 'ჩახვედი', ru: 'ты доехал', ic: 'arrive', tags: [] },
  akhvedi: { ka: 'ახვედი', ru: 'ты поднялся', ic: 'up_done', tags: [] },
  tsavedi: { ka: 'წავედი', ru: 'я пошёл, уехал', ic: 'go_there', a: 'past-yesterday:tsavedi', tags: [] },
  movedi: { ka: 'მოვედი', ru: 'я пришёл', ic: 'go_here', a: 'past-yesterday:movedi', tags: [] },
  ki: { ka: 'კი', ru: 'да', ic: 'yes', a: 'past-yesterday:ki', tags: [] },
  ara: { ka: 'არა', ru: 'нет', ic: 'no', a: 'past-yesterday:ara', tags: [] },
  gushin: { ka: 'გუშინ', ru: 'вчера', ic: 'yesterday', a: 'past-yesterday:gushin', tags: [] },
  // «он» сделал: в поезде на слух (урок 13) — A2 («Туда и обратно») и verbs.json
  shevida: { ka: 'შევიდა', ru: 'он вошёл', ic: 'in_done', tags: [] },
  gavida: { ka: 'გავიდა', ru: 'он вышел', ic: 'out_done', tags: [] },
  gadavida: { ka: 'გადავიდა', ru: 'он перешёл', ic: 'over_done', tags: [] },

  // ── часть III. Путешествие ──
  chamovedi: { ka: 'ჩამოვედი', ru: 'я приехал (сюда, к нам)', ic: 'come_here', voice: B },
  chamovida: { ka: 'ჩამოვიდა', ru: 'он приехал (сюда, к нам)', ic: 'come_here' },
  davbrundi: { ka: 'დავბრუნდი', ru: 'я вернулся', ic: 'back', voice: B },
  dabrundi: { ka: 'დაბრუნდი', ru: 'ты вернулся', ic: 'back', tags: [] },
  vbrundebodi: { ka: 'ვბრუნდებოდი', ru: 'я возвращался', ic: 'back_going', voice: B },
  ukan: { ka: 'უკან', ru: 'назад, обратно', ic: 'back', tags: [] },
  avida: { ka: 'ავიდა', ru: 'он поднялся', ic: 'up_done' },
  chavida: { ka: 'ჩავიდა', ru: 'он спустился, доехал (туда)', ic: 'arrive' },
  gamovida: { ka: 'გამოვიდა', ru: 'он вышел (сюда)', ic: 'out_here' },

  // ── фразы: «я» — голос Бомборы ──
  p_mat_mivdiodi: { ka: 'მატარებლით მივდიოდი', ru: 'я ехал на поезде', ic: 'train', voice: B }, // ⚑ ✔п
  p_tb_bat: { ka: 'თბილისიდან ბათუმში მივდიოდი', ru: 'я ехал из Тбилиси в Батуми', ic: 'train', voice: B }, // ⚑ ✔п
  p_bat_tsavedi: { ka: 'ბათუმში მატარებლით წავედი', ru: 'я поехал в Батуми на поезде', ic: 'train', voice: B, tags: [] }, // ⚑ ✔п
  p_bat_chavedi: { ka: 'ბათუმში ჩავედი', ru: 'я приехал в Батуми', ic: 'arrive', voice: B }, // ⚑ ✔п
  p_mta_avedi: { ka: 'მთაზე ავედი', ru: 'я поднялся на гору', ic: 'up_done', voice: B }, // ✔¹ Tatoeba #11133142
  p_khid_gadavedi: { ka: 'ხიდზე გადავედი', ru: 'я перешёл через мост', ic: 'over_done', voice: B }, // ⚑ ✔п
  p_vagon_shevedi: { ka: 'ვაგონში შევედი', ru: 'я вошёл в вагон', ic: 'in_done', voice: B }, // ⚑ ✔п
  p_saxlidan_gavedi: { ka: 'სახლიდან გავედი', ru: 'я вышел из дома', ic: 'out_done', a: 'plans-directions:p_saxlidan_gavedi', tags: [] },
  p_maghazia_shevedi: { ka: 'მაღაზიაში შევედი', ru: 'я вошёл в магазин', ic: 'shop', a: 'plans-directions:p_maghaziashi_shevedi', tags: [] },
  p_gacherda: { ka: 'მატარებელი გაჩერდა', ru: 'поезд остановился', ic: 'station' }, // ⚑ ✔п
  p_chamovedi_mat: { ka: 'მატარებლიდან ჩამოვედი', ru: 'я сошёл с поезда', ic: 'station', voice: B }, // ⚑ ✔п
  p_zghva: { ka: 'ზღვა დავინახე', ru: 'я увидел море', ic: 'sea', voice: B }, // ⚑ ✔п
  p_bat_chamovedi: { ka: 'ბათუმში ჩამოვედი', ru: 'я приехал в Батуми (к вам, сюда)', ic: 'come_here', voice: B, tags: [] }, // ⚑ ✔п (16.3)
  p_gushin_chamovedi: { ka: 'გუშინ მატარებლით ჩამოვედი', ru: 'вчера я приехал на поезде', ic: 'come_here', voice: B, tags: [] }, // ⚑ ✔п (17.10)
  p_chventan: { ka: 'ჩვენთან მოვიდა', ru: 'он пришёл к нам', ic: 'come_here' }, // ✔¹ geofl.ge
  p_sopel_tsamovida: { ka: 'სოფლიდან წამოვიდა', ru: 'он приехал из деревни', ic: 'come_here', tags: [] }, // ✔¹ geofl.ge
  p_saxlshi_davbrundi: { ka: 'სახლში დავბრუნდი', ru: 'я вернулся домой', ic: 'back', voice: B }, // ⚑ ✔п
  p_ukan_davbrundi: { ka: 'უკან დავბრუნდი', ru: 'я вернулся обратно', ic: 'back', voice: B, tags: [] }, // ⚑ ✔п
  p_gushin_davbrundit: { ka: 'გუშინ დავბრუნდით სახლში გვიანად', ru: 'вчера мы вернулись домой поздно', ic: 'back', voice: B, tags: [] }, // ✔¹
  p_khshirad: { ka: 'მე ხშირად ვბრუნდებოდი სახლში გვიან', ru: 'я часто возвращался домой поздно', ic: 'back_going', voice: B }, // ✔¹
  p_is_avida: { ka: 'ის ავიდა მთაზე', ru: 'он поднялся на гору', ic: 'up_done' }, // ✔¹
  p_is_chavida: { ka: 'ის ჩავიდა მეტროში', ru: 'он спустился в метро', ic: 'metro' }, // ✔¹
  p_isini: { ka: 'ისინი ავიდნენ მთაზე', ru: 'они поднялись на гору', ic: 'up_done', tags: [] }, // ⚑ ✔п
  p_shemovida: { ka: 'სახლში შემოვიდა', ru: 'он вошёл в дом', ic: 'in_here' }, // ✔п
  p_gamovida: { ka: 'ეზოში გამოვიდა', ru: 'он вышел во двор', ic: 'out_here' }, // ✔¹ geofl.ge
  p_kibeze: { ka: 'კიბეზე ჩამოვიდა', ru: 'он спустился по лестнице', ic: 'down', tags: [] }, // ✔¹ geofl.ge
  p_maghla: { ka: 'მაღლა ამოვიდა', ru: 'он поднялся наверх', ic: 'up', tags: [] }, // ✔¹ geofl.ge
  p_trip: { ka: 'ეს იყო გასაოცარი მოგზაურობა', ru: 'это было удивительное путешествие', ic: 'sea', voice: B, tags: [] }, // ✔¹ Tatoeba #8482584
}

// Вопросы Нино (голос Нино)
const PHRASES: Record<string, PhraseData> = {
  q_sad_chakhvedi: { ka: 'სად ჩახვედი?', ru: 'куда ты доехал?' }, // ⚑ ✔п
  q_mtaze_akhvedi: { ka: 'მთაზე ახვედი?', ru: 'ты поднялся на гору?' }, // ⚑ ✔п
  q_rogor: { ka: 'როგორ მიდიოდი?', ru: 'как ты ехал?' }, // ⚑ ✔п
  q_rodis: { ka: 'როდის დაბრუნდი?', ru: 'когда ты вернулся?' }, // ⚑ ✔п
  q_moxzauroba: { ka: 'შენ გიყვარს მოგზაურობა?', ru: 'ты любишь путешествовать?' }, // ✔¹ Tatoeba #8478633
  q_matareblit: { ka: 'შენ წამოხვალ მატარებლით?', ru: 'ты поедешь поездом?' }, // ✔¹ Tatoeba #8481003
}

// Вопросы финала (урок 15): верный ответ словами по порядку и ловушки. Ответ «да / вчера + …» — ⚑ (слова ✔).
const QUESTIONS: QuestionData[] = [
  { ka: 'სად ჩახვედი?', ru: 'куда ты доехал?', audio: 'q_sad_chakhvedi', answer: ['ბათუმში', 'ჩავედი'], traps: ['ავედი', 'ჩავდიოდი', 'ჩახვედი'] },
  { ka: 'მთაზე ახვედი?', ru: 'ты поднялся на гору?', audio: 'q_mtaze_akhvedi', answer: ['კი', 'მთაზე', 'ავედი'], traps: ['ჩავედი', 'ახვედი', 'ავდიოდი'] },
  { ka: 'როგორ მიდიოდი?', ru: 'как ты ехал?', audio: 'q_rogor', answer: ['მატარებლით', 'მივდიოდი'], traps: ['მიდიოდი', 'მატარებელი', 'წავედი'] },
  { ka: 'როდის დაბრუნდი?', ru: 'когда ты вернулся?', audio: 'q_rodis', answer: ['გუშინ', 'დავბრუნდი'], traps: ['დაბრუნდი', 'ვბრუნდებოდი', 'უკან'] },
]

export const DATA: ModuleData = { id: 'before-road', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const BEFORE_ROAD_DATA = DATA
