// Данные модуля «Если…»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs if-then).
// Грузинский — только копией из таблицы 17.7 плана B1 (строки ✔, ✔¹, ✔п с учётом «Проверки 20.12»,
// ka-check-b1/17.7.tsv), предложений Tatoeba из колонки «Источник» этой таблицы и material.json модулей A2 и B1.
// Снимок — material.json рядом, его сверяет тест. Половина фразы «თუ …, …» — кусок строки таблицы по запятой.
// ✔п — фраза была ⚑ (составная) и подтверждена «Проверкой 20.12» по открытым источникам.
// Голоса: «мне надо…» и ответы — Бомбора (он), вопросы и «если…» — Нино (она).
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const B = 'bombora' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Если будет… ──
  tu: { ka: 'თუ', ru: 'если', ic: 'tu' }, // ✔
  khval: { ka: 'ხვალ', ru: 'завтра', ic: 'tomorrow', a: 'plans-tomorrow:khval', tags: [] },
  ikneba: { ka: 'იქნება', ru: 'будет', ic: 'will_be', a: 'plans-tomorrow:ikneba', tags: [] },
  tsvims: { ka: 'წვიმს', ru: 'идёт дождь', ic: 'raining' }, // ✔ (material.json «И тут вдруг»)
  tovs: { ka: 'თოვს', ru: 'идёт снег', ic: 'snowing' }, // ✔ Tatoeba #8487078
  mzea: { ka: 'მზეა', ru: 'солнечно', ic: 'sunny' }, // ✔ Tatoeba #3662961
  karia: { ka: 'ქარია', ru: 'ветрено', ic: 'windy' }, // ✔¹ geofl.ge
  kolga: { ka: 'ქოლგა', ru: 'зонт', ic: 'umbrella' }, // ✔
  tsaighe: { ka: 'წაიღე', ru: 'возьми (с собой)', ic: 'take_along' }, // ✔¹

  // половинки пазла «если…» и «то…» (куски фраз таблицы по запятой) и целые фразы
  if_rain: { ka: 'თუ წვიმს', ru: 'если идёт дождь', ic: 'if_rain' }, // ✔¹
  then_umbrella: { ka: 'ქოლგა წაიღე', ru: 'возьми зонт', ic: 'umbrella_open' }, // ✔¹
  p_rain_umbrella: { ka: 'თუ წვიმს, ქოლგა წაიღე', ru: 'если идёт дождь, возьми зонт', ic: 'umbrella_open' }, // ✔¹
  if_sun: { ka: 'თუ მზე იქნება', ru: 'если будет солнце', ic: 'if_sun' }, // ✔¹
  then_walk: { ka: 'გავალთ სასეირნოდ', ru: 'пойдём гулять', ic: 'stroll' }, // ✔¹
  p_sun_walk: { ka: 'თუ მზე იქნება, გავალთ სასეირნოდ', ru: 'если будет солнце, пойдём гулять', ic: 'stroll' }, // ✔¹
  if_time: { ka: 'თუ დრო გექნება', ru: 'если будет время', ic: 'if_time' }, // ✔
  then_call: { ka: 'დამირეკე', ru: 'позвони мне', ic: 'call_me' }, // ✔¹ (часть фразы)
  p_time_call: { ka: 'თუ დრო გექნება, დამირეკე', ru: 'если будет время, позвони мне', ic: 'call_me' }, // ✔¹
  if_call: { ka: 'თუ დამირეკავ', ru: 'если позвонишь', ic: 'if_call' }, // ✔¹ (часть фразы)
  then_tell: { ka: 'გეტყვი', ru: 'скажу тебе', ic: 'tell' }, // ✔
  p_call_tell: { ka: 'თუ დამირეკავ, გეტყვი', ru: 'если позвонишь, скажу', ic: 'tell' }, // ✔¹
  dagirekav: { ka: 'დაგირეკავ', ru: 'я позвоню тебе', ic: 'call_you', voice: B }, // ✔
  if_want: { ka: 'თუ გინდა', ru: 'если хочешь', ic: 'if_want' }, // ✔¹ (часть фразы)
  then_help: { ka: 'დაგეხმარები', ru: 'помогу тебе', ic: 'help' }, // ✔¹ (часть фразы)
  p_want_help: { ka: 'თუ გინდა, დაგეხმარები', ru: 'если хочешь, помогу тебе', ic: 'help' }, // ✔¹
  if_like: { ka: 'თუ მოგწონს', ru: 'если нравится', ic: 'if_like' }, // ✔¹ (часть фразы)
  then_take: { ka: 'აიღე', ru: 'возьми', ic: 'take', a: 'plans-requests:aighe' },
  p_like_take: { ka: 'თუ მოგწონს, აიღე', ru: 'если нравится, возьми', ic: 'take' }, // ✔¹
  if_rain_f: { ka: 'თუ წვიმა იქნება', ru: 'если будет дождь', ic: 'if_rain_f' }, // ✔¹ (часть фразы)
  then_home: { ka: 'სახლში დავრჩებით', ru: 'останемся дома', ic: 'stay_home' }, // ✔¹ (часть фразы)
  p_rain_home: { ka: 'თუ წვიმა იქნება, სახლში დავრჩებით', ru: 'если будет дождь, останемся дома', ic: 'stay_home' }, // ✔¹
  if_free: { ka: 'თუ ხვალ თავისუფალი ხარ', ru: 'если завтра свободен', ic: 'if_free' }, // ✔¹ (часть фразы)
  then_meet: { ka: 'შევხვდეთ', ru: 'встретимся', ic: 'meet' }, // ✔¹ (часть фразы)
  p_free_meet: { ka: 'თუ ხვალ თავისუფალი ხარ, შევხვდეთ', ru: 'если завтра свободен, встретимся', ic: 'meet' }, // ✔¹
  if_come: { ka: 'თუ ხვალ მოხვალ', ru: 'если завтра придёшь', ic: 'if_come' }, // ✔¹ (часть фразы)
  then_cook: { ka: 'მოგიმზადებ სადილს', ru: 'приготовлю тебе обед', ic: 'cook_for' }, // ✔¹ (часть фразы)
  p_come_cook: { ka: 'თუ ხვალ მოხვალ, მოგიმზადებ სადილს', ru: 'если завтра придёшь, приготовлю тебе обед', ic: 'cook_for' }, // ✔¹
  if_taxi: { ka: 'თუ ტაქსი ვერ იპოვე', ru: 'если не нашёл такси', ic: 'if_taxi' }, // ✔¹ (часть фразы)
  then_metro: { ka: 'მეტროთი წადი', ru: 'езжай на метро', ic: 'metro_go' }, // ✔¹ (часть фразы)
  p_taxi_metro: { ka: 'თუ ტაქსი ვერ იპოვე, მეტროთი წადი', ru: 'если не нашёл такси, езжай на метро', ic: 'metro_go' }, // ✔¹
  if_money: { ka: 'თუ ფული გაქვს', ru: 'если есть деньги', ic: 'if_money' }, // ✔¹ (часть фразы)
  then_buy: { ka: 'იყიდე', ru: 'купи', ic: 'buy', a: 'plans-requests:iqide' },
  p_money_buy: { ka: 'თუ ფული გაქვს, იყიდე', ru: 'если есть деньги, купи', ic: 'buy' }, // ✔¹
  if_try: { ka: 'თუ მოინდომებ', ru: 'если постараешься', ic: 'if_try' }, // ✔¹ (часть фразы)
  then_can: { ka: 'ყველაფერს შეძლებ', ru: 'всё сможешь', ic: 'can_all' }, // ✔¹ (часть фразы)
  p_try_can: { ka: 'თუ მოინდომებ, ყველაფერს შეძლებ', ru: 'если постараешься, всё сможешь', ic: 'can_all' }, // ✔¹
  p_good_weather: { ka: 'თუ კარგი ამინდი იქნება', ru: 'если будет хорошая погода', ic: 'if_sun', tags: [] }, // ✔¹
  p_write_when: { ka: 'მოგწერ შენ, როდესაც დრო მექნება', ru: 'напишу тебе, когда будет время', ic: 'letter_me', tags: [] }, // ✔¹ Tatoeba #8491234

  // ── часть II. Надо ──
  unda: { ka: 'უნდა', ru: 'надо', ic: 'must' }, // ✔
  tsavide: { ka: 'წავიდე', ru: '(чтобы) я пошёл', ic: 'd_go', voice: B }, // ✔
  unda_tsavide: { ka: 'უნდა წავიდე', ru: 'мне надо идти', ic: 'd_go', voice: B }, // ✔ Tatoeba #4831047
  unda_tsakhvide: { ka: 'უნდა წახვიდე', ru: 'тебе надо идти', ic: 'd_go_you' }, // ✔ Tatoeba #8467097
  unda_tsavides: { ka: 'უნდა წავიდეს', ru: 'ему надо идти', ic: 'd_go_he' }, // ✔ Tatoeba #9082671
  vikido: { ka: 'ვიყიდო', ru: '(чтобы) я купил', ic: 'd_buy', voice: B }, // ✔
  unda_vikido: { ka: 'უნდა ვიყიდო', ru: 'мне надо купить', ic: 'd_buy', voice: B }, // ✔п
  unda_davreko: { ka: 'უნდა დავრეკო', ru: 'мне надо позвонить', ic: 'd_call', voice: B }, // ✔п
  unda_davisveno: { ka: 'უნდა დავისვენო', ru: 'мне надо отдохнуть', ic: 'd_rest', voice: B }, // ✔п
  unda_vistsavlo: { ka: 'უნდა ვისწავლო', ru: 'мне надо выучить', ic: 'd_learn', voice: B }, // ✔п
  unda_movamzado: { ka: 'უნდა მოვამზადო', ru: 'мне надо приготовить', ic: 'd_cook', voice: B }, // ✔п
  unda_davlio: { ka: 'უნდა დავლიო', ru: 'мне надо выпить', ic: 'd_drink', voice: B }, // ✔п
  unda_shevchamo: { ka: 'უნდა შევჭამო', ru: 'мне надо съесть', ic: 'd_eat', voice: B }, // ✔п
  unda_vimushao: { ka: 'უნდა ვიმუშაო', ru: 'мне надо поработать', ic: 'd_work', voice: B }, // ✔п
  ar_unda: { ka: 'არ უნდა', ru: 'не надо, не должно', ic: 'must_not' }, // ✔
  p_ar_unda: { ka: 'ეს არ უნდა მოხდეს', ru: 'этого не должно случиться', ic: 'vase' }, // ✔ Tatoeba #8450585
  p_snow_roof: { ka: 'მე უნდა ავიღო თოვლი სახურავიდან', ru: 'мне надо убрать снег с крыши', ic: 'roof_snow', voice: B }, // ✔¹ Tatoeba #8487087
  p_sleep_early: { ka: 'შენ უნდა წახვიდე დასაძინებლად ადრე', ru: 'тебе надо пораньше лечь спать', ic: 'sleep_early', tags: [] }, // ✔ Tatoeba #8467097
  p_he_must: { ka: 'მან უნდა წავიდეს', ru: 'ему надо идти', ic: 'd_go_he', tags: [] }, // ✔ Tatoeba #9082671
  // «хочу» — для сортировки «надо / хочу» (Tatoeba из таблицы 17.7)
  p_want_eat: { ka: 'მინდა შევჭამო', ru: 'хочу поесть', ic: 'want_eat', voice: B, tags: [] }, // ✔ Tatoeba #9080795
  p_want_greek: { ka: 'მინდა ბერძნული ვისწავლო', ru: 'хочу выучить греческий', ic: 'want_learn', voice: B, tags: [] }, // ✔ Tatoeba #13547050
  p_want_see: { ka: 'მინდა, რომ ის ვნახო', ru: 'хочу его увидеть', ic: 'want_see', voice: B, tags: [] }, // ✔ Tatoeba #12914172
  p_need_drink: { ka: 'მე მჭირდება რაიმე დავლიო', ru: 'мне нужно что-нибудь выпить', ic: 'd_drink', tags: [] }, // ✔ Tatoeba #8462884

  // ── часть III. Можно и нельзя ──
  sheidzleba: { ka: 'შეიძლება', ru: 'можно; возможно', ic: 'may' }, // ✔
  ar_sheidzleba: { ka: 'არ შეიძლება', ru: 'нельзя', ic: 'may_not', a: 'plans-requests:arSheidzleba', tags: [] },
  p_may_go: { ka: 'შეიძლება წავიდე?', ru: 'можно мне пойти?', ic: 'may_go' }, // ✔п
  p_may_see: { ka: 'შეიძლება ვნახო', ru: 'можно посмотреть; возможно, увижу', ic: 'may_see' }, // ✔¹ geofl.ge
  p_may_rest: { ka: 'შეიძლება ცოტა დავისვენო?', ru: 'можно мне немного отдохнуть?', ic: 'may_rest', voice: B }, // ✔ Tatoeba #13877299
  p_please: { ka: 'თუ შეიძლება', ru: 'если можно, пожалуйста', ic: 'please', tags: [] }, // ✔ Tatoeba #13943682
  shegidzlia: { ka: 'შეგიძლია', ru: 'ты можешь', ic: 'can_you' }, // ✔
  shemidzlia: { ka: 'შემიძლია', ru: 'я могу', ic: 'can_i', voice: B }, // ✔
  p_can_come: { ka: 'შეგიძლია მოხვიდე?', ru: 'ты можешь прийти?', ic: 'can_come' }, // ✔ Tatoeba #6365643
  p_can_work: { ka: 'აქ შემიძლია ვიმუშაო?', ru: 'можно мне здесь поработать?', ic: 'd_work', voice: B, tags: [] }, // ✔¹ Tatoeba #3038202
  moval: { ka: 'მოვალ', ru: 'я приду', ic: 'come', a: 'plans-tomorrow:moval', tags: [] },
  // для мультика «Надо»: будущее из «Завтра» (A2) превращается в форму «чтобы»
  tsaval: { ka: 'წავალ', ru: 'я пойду', ic: 'd_go', a: 'plans-tomorrow:tsaval', tags: [] },
  vikidi: { ka: 'ვიყიდი', ru: 'я куплю', ic: 'd_buy', a: 'plans-tomorrow:vikidi', tags: [] },
  q_may: { ka: 'შეიძლება?', ru: 'можно?', ic: 'may_go', a: 'plans-requests:sheidzleba', tags: [] },
}

// Вопросы и реплики Нино (голос Нино)
const PHRASES: Record<string, PhraseData> = {
  q_rain: { ka: 'თუ წვიმს?', ru: 'а если идёт дождь?' }, // ✔¹ (половина фразы с вопросом)
  q_sun: { ka: 'თუ მზე იქნება?', ru: 'а если будет солнце?' }, // ✔¹
  q_rain_f: { ka: 'თუ წვიმა იქნება?', ru: 'а если будет дождь?' }, // ✔¹
  q_taxi: { ka: 'თუ ტაქსი ვერ იპოვე?', ru: 'а если не найдёшь такси?' }, // ✔¹
  q_free: { ka: 'ხვალ?', ru: 'завтра?' }, // ✔ Tatoeba #8479095
}

// Вопросы финала (урок 15): верный ответ словами по порядку и ловушки
const QUESTIONS: QuestionData[] = [
  { ka: 'თუ წვიმს?', ru: 'а если идёт дождь?', audio: 'q_rain', answer: ['ქოლგა', 'წაიღე'], traps: ['იყიდე', 'სახლში'] },
  { ka: 'თუ მზე იქნება?', ru: 'а если будет солнце?', audio: 'q_sun', answer: ['გავალთ', 'სასეირნოდ'], traps: ['სახლში', 'დავრჩებით'] },
  { ka: 'თუ წვიმა იქნება?', ru: 'а если будет дождь?', audio: 'q_rain_f', answer: ['სახლში', 'დავრჩებით'], traps: ['გავალთ', 'სასეირნოდ'] },
  { ka: 'თუ ტაქსი ვერ იპოვე?', ru: 'а если не найдёшь такси?', audio: 'q_taxi', answer: ['მეტროთი', 'წადი'], traps: ['ქოლგა', 'იყიდე'] },
]

export const DATA: ModuleData = { id: 'if-then', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const IF_THEN_DATA = DATA
