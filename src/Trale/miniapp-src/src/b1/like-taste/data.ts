// Данные модуля «Нравится»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs like-taste).
// Грузинский — только копией из таблицы 17.4 плана B1 (строки ✔, ✔¹, ✔п с учётом «Проверки 20.12»),
// целых предложений Tatoeba из колонки «Источник» той же таблицы (по номеру) и строк соседних модулей репозитория.
// Снимок — material.json рядом, его сверяет тест: каждая строка здесь есть в материале целиком.
// ⚑ — фраза составная (✔п: подтверждена «Проверкой 20.12», целиком в корпусе не встретилась).
// Голоса: «я» в рассказах — Бомбора (он), вопросы — Нино, карточки-слова — Нино.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

/** Кому: я (корзина ученика), ты (Бомбора у прилавка), он / она (кот, Нино). */
export type Who = 'me' | 'you' | 'he'
/** Что: нравится, понравилось, нужно, помню, забыл. */
export type Verb = 'like' | 'liked' | 'need' | 'rem' | 'forgot'
const B = 'bombora' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Мне нравится ──
  momtsons: { ka: 'მომწონს', ru: 'мне нравится', ic: 'like_me', who: 'me', verb: 'like' },
  ar_momtsons: { ka: 'არ მომწონს', ru: 'мне не нравится', ic: 'dislike_me', who: 'me', verb: 'like', no: true },
  es_momtsons: { ka: 'ეს მომწონს', ru: 'мне это нравится', ic: 'like_this', voice: B }, // ✔¹ geofl.ge
  dzalian: { ka: 'ძალიან მომწონს', ru: 'мне очень нравится', ic: 'like_much', voice: B },
  mogtsons: { ka: 'მოგწონს', ru: 'тебе нравится', ic: 'like_you', who: 'you', verb: 'like' },
  mogtsons_q: { ka: 'მოგწონს?', ru: 'тебе нравится?', ic: 'ask_like', tags: [] },
  ra_mogtsons: { ka: 'რა მოგწონს?', ru: 'что тебе нравится?', ic: 'ask_like' },
  mostsons: { ka: 'მოსწონს', ru: 'ему нравится, ей нравится', ic: 'like_he', who: 'he', verb: 'like' },
  ar_mostsons: { ka: 'არ მოსწონს', ru: 'ему не нравится', ic: 'dislike_he', who: 'he', verb: 'like', no: true },
  ninos: { ka: 'ნინოს', ru: 'Нино (кому)', ic: 'nino' },
  katas: { ka: 'კატას', ru: 'коту', ic: 'he' },
  ninos_mostsons: { ka: 'ნინოს მოსწონს', ru: 'Нино нравится', ic: 'like_nino' }, // ✔п
  katas_tevzi: { ka: 'კატას თევზი მოსწონს', ru: 'коту нравится рыба', ic: 'cat_fish' }, // ✔п
  katas_tevzi_uqvars: { ka: 'კატას თევზი უყვარს', ru: 'кот любит рыбу', ic: 'cat_fish', tags: [] }, // ✔п
  momewona: { ka: 'მომეწონა', ru: 'мне понравилось', ic: 'liked_me', who: 'me', verb: 'liked', voice: B },
  ar_momewona: { ka: 'არ მომეწონა', ru: 'мне не понравилось', ic: 'disliked_me', who: 'me', verb: 'liked', no: true, voice: B },
  mogewona: { ka: 'მოგეწონა?', ru: 'тебе понравилось?', ic: 'liked_you', who: 'you', verb: 'liked' }, // ✔¹
  moewona: { ka: 'მოეწონა', ru: 'ему понравилось', ic: 'liked_he', who: 'he', verb: 'liked', tags: [] },
  momtsonda: { ka: 'მომწონდა', ru: 'мне нравилось (раньше)', ic: 'liked_then', tags: [] },
  // вещи и вкусы
  tevzi: { ka: 'თევზი', ru: 'рыба', ic: 'fish' },
  qveli: { ka: 'ყველი', ru: 'сыр', ic: 'cheese' },
  khachapuri: { ka: 'ხაჭაპური', ru: 'хачапури', ic: 'khach' },
  musika: { ka: 'მუსიკა', ru: 'музыка', ic: 'music' },
  pilmi: { ka: 'ფილმი', ru: 'фильм', ic: 'film' },
  tsiteli: { ka: 'წითელი', ru: 'красный', ic: 'red', tags: [] },
  mtsvane: { ka: 'მწვანე', ru: 'зелёный', ic: 'green', tags: [] },
  lurji: { ka: 'ლურჯი', ru: 'синий', ic: 'blue', tags: [] },
  zghva: { ka: 'ზღვა', ru: 'море', ic: 'sea', a: 'before-child:zghva', tags: [] },
  vashli: { ka: 'ვაშლი', ru: 'яблоко', ic: 'apple_lt', tags: [] },
  gemrielia: { ka: 'გემრიელია!', ru: 'вкусно!', ic: 'khach', tags: [] }, // ✔¹ Tatoeba #8479111
  // фразы «мне нравится» — целиком из таблицы
  p_saati: { ka: 'მომწონს ეს საათი', ru: 'мне нравятся эти часы', ic: 'watch', voice: B }, // ✔¹ Tatoeba #10852433
  p_mtsvane: { ka: 'მწვანე უფრო მომწონს', ru: 'зелёный мне нравится больше', ic: 'greener', voice: B }, // ✔¹ geofl.ge
  p_modeli: { ka: 'ეს მოდელი მომწონს', ru: 'эта модель мне нравится', ic: 'model', voice: B }, // ✔¹ geofl.ge
  p_qvisha: { ka: 'ქვიშა არ მომწონს', ru: 'я не люблю песок', ic: 'sand', voice: B }, // ✔¹ Tatoeba #13934403
  p_bindi: { ka: 'ბინდი მომწონს', ru: 'мне нравятся сумерки', ic: 'dusk', voice: B }, // ✔¹ Tatoeba #7700811
  p_pilmi: { ka: 'ეს ფილმი მომწონს', ru: 'мне нравится этот фильм', ic: 'film', voice: B, tags: [] }, // ✔п
  p_kalaki: { ka: 'ეს ქალაქი მომწონს', ru: 'мне нравится этот город', ic: 'cityv', voice: B }, // ✔п
  p_sakartvelo: { ka: 'საქართველო მოგწონს?', ru: 'тебе нравится Грузия?', ic: 'ask_like', tags: [] }, // ✔ «Знакомство», урок 5
  p_musika: { ka: 'მას მოსწონს მუსიკა.', ru: 'ему нравится музыка', ic: 'music', tags: [] }, // ✔¹ Tatoeba #8457296
  // мостик из «В детстве»
  miqvars: { ka: 'მიყვარს', ru: 'я люблю', ic: 'heart_lt', a: 'before-child:miqvars', tags: [] },
  miqvarda: { ka: 'მიყვარდა', ru: 'я любил', ic: 'heart_then', a: 'before-child:miqvarda', tags: [] },
  uqvarda: { ka: 'უყვარდა', ru: 'он любил', ic: 'dislike_he', a: 'before-child:uqvarda', tags: [] },

  // ── часть II. Мне нужно ──
  mchirdeba: { ka: 'მჭირდება', ru: 'мне нужно', ic: 'need_me', who: 'me', verb: 'need' },
  gchirdeba: { ka: 'გჭირდება', ru: 'тебе нужно', ic: 'need_you', who: 'you', verb: 'need' },
  schirdeba: { ka: 'სჭირდება', ru: 'ему нужно, ей нужно', ic: 'need_he', who: 'he', verb: 'need' },
  ra_gchirdeba: { ka: 'რა გჭირდება?', ru: 'что тебе нужно?', ic: 'ask_need' }, // ✔¹ Tatoeba #10849163
  ra_schirdeba: { ka: 'რა სჭირდება მას?', ru: 'что ему нужно?', ic: 'need_he', tags: [] }, // ✔¹ Tatoeba #13191817
  p_dakhmareba: { ka: 'დახმარება მჭირდება', ru: 'мне нужна помощь', ic: 'help', voice: B }, // ✔ Tatoeba #13042292
  p_shakari: { ka: 'შაქარი მჭირდება', ru: 'мне нужен сахар', ic: 'sugar', voice: B }, // ✔¹ Tatoeba #13877586
  p_ekimi: { ka: 'ექიმი მჭირდება', ru: 'мне нужен врач', ic: 'doctor', voice: B },
  p_puli: { ka: 'ფული მჭირდება', ru: 'мне нужны деньги', ic: 'money', voice: B }, // ✔п
  p_qolga: { ka: 'ქოლგა მჭირდება', ru: 'мне нужен зонт', ic: 'umbrella', voice: B }, // ✔п
  p_dro: { ka: 'დრო მჭირდება', ru: 'мне нужно время', ic: 'hourglass', voice: B }, // ✔п
  p_mze: { ka: 'მე მჭირდება მზე.', ru: 'мне нужно солнце', ic: 'sun', voice: B, tags: [] }, // ✔¹ Tatoeba #8450252
  p_tsamali: { ka: 'წამალი მჭირდება', ru: 'мне нужно лекарство', ic: 'pill_lt', a: 'plans-doctor:tsamali_mchirdeba', tags: [] }, // ✔ «У врача»
  puli: { ka: 'ფული', ru: 'деньги', ic: 'money', tags: [] },
  dro: { ka: 'დრო', ru: 'время', ic: 'hourglass', tags: [] },
  maintseresebs: { ka: 'მაინტერესებს', ru: 'мне интересно', ic: 'interest' },
  p_ar_maintseresebs: { ka: 'მე ეს არ მაინტერესებს!', ru: 'мне это не интересно!', ic: 'nointerest', voice: B }, // ✔¹ Tatoeba #8457349
  me: { ka: 'მე', ru: 'я, мне', ic: 'me', tags: [] },
  shen: { ka: 'შენ', ru: 'ты, тебе', ic: 'you', tags: [] },
  mas: { ka: 'მას', ru: 'ему, ей', ic: 'he', tags: [] },

  // ── часть III. Помню и забыл ──
  makhsovs: { ka: 'მახსოვს', ru: 'я помню', ic: 'rem_me', who: 'me', verb: 'rem' },
  gakhsovs: { ka: 'გახსოვს?', ru: 'помнишь?', ic: 'rem_you', who: 'you', verb: 'rem' }, // ✔¹ Tatoeba #6365624
  akhsovs: { ka: 'ახსოვს', ru: 'он помнит', ic: 'rem_he', who: 'he', verb: 'rem' },
  ar_makhsovs: { ka: 'არ მახსოვს', ru: 'не помню', ic: 'norem_me', voice: B },
  p_dghe: { ka: 'მე კარგად მახსოვს ის დღე', ru: 'я хорошо помню тот день', ic: 'day_photo', voice: B }, // ✔¹ Tatoeba #8467536
  p_sakheli: { ka: 'სახელი არ მახსოვს', ru: 'не помню имя', ic: 'nametag', voice: B }, // ✔п
  damavitsqda: { ka: 'დამავიწყდა', ru: 'я забыл', ic: 'forgot_me', who: 'me', verb: 'forgot', voice: B },
  dagavitsqda: { ka: 'დაგავიწყდა', ru: 'ты забыл', ic: 'forgot_you', who: 'you', verb: 'forgot' },
  daavitsqda: { ka: 'დაავიწყდა', ru: 'он забыл', ic: 'forgot_he', who: 'he', verb: 'forgot' }, // ✔¹
  mavitsqdeba: { ka: 'მავიწყდება', ru: 'я забываю (бывает)', ic: 'forget_often', voice: B, tags: [] }, // ✔п
  gasaghebi: { ka: 'გასაღები', ru: 'ключ', ic: 'key' },
  p_gasaghebi: { ka: 'გასაღები დამავიწყდა', ru: 'я забыл ключ', ic: 'key', voice: B }, // ✔п
  p_misamarti: { ka: 'მისამართი დამავიწყდა', ru: 'я забыл адрес', ic: 'envelope', voice: B }, // ✔п
  p_qolga_d: { ka: 'ქოლგა დამავიწყდა', ru: 'я забыл зонт', ic: 'umbrella', voice: B, tags: [] }, // ✔п
  p_puli_d: { ka: 'ფული დაგავიწყდა?', ru: 'ты забыл деньги?', ic: 'money' }, // ✔¹ Tatoeba #10482178
  ar_dagavitsqdes: { ka: 'არ დაგავიწყდეს!', ru: 'не забудь!', ic: 'reminder' }, // ✔¹ Tatoeba #9008563
  p_pasporti: { ka: 'პასპორტი არ დაგავიწყდეთ', ru: 'не забудьте паспорт', ic: 'passport' }, // ✔¹ Tatoeba #8491334
  ar_damavitsqdeba: { ka: 'არ დამავიწყდება', ru: 'не забуду', ic: 'promise', voice: B }, // ✔п
  p_vis_akvs: { ka: 'ვის აქვს გასაღები?', ru: 'у кого ключ?', ic: 'key', tags: [] }, // ✔¹ Tatoeba #13934552
  p_puli_gakra: { ka: 'ფული გაქრა.', ru: 'деньги пропали', ic: 'money', voice: B, tags: [] }, // ✔¹ Tatoeba #8480119
  ki: { ka: 'კი', ru: 'да', ic: 'yes_lt', a: 'before-child:ki', tags: [] },
  ara: { ka: 'არა', ru: 'нет', ic: 'no_lt', a: 'before-child:ara', tags: [] },
}

// Вопросы Нино (голос Нино) и записка Нино (урок 14)
const PHRASES: Record<string, PhraseData> = {
  q_ra_mogtsons: { ka: 'რა მოგწონს?', ru: 'что тебе нравится?', a: 'ra_mogtsons' },
  q_ra_gchirdeba: { ka: 'რა გჭირდება?', ru: 'что тебе нужно?', a: 'ra_gchirdeba' },
  q_mogewona: { ka: 'მოგეწონა?', ru: 'тебе понравилось?', a: 'mogewona' },
  q_gakhsovs: { ka: 'გახსოვს?', ru: 'помнишь?', a: 'gakhsovs' },
  note1: { ka: 'დახმარება მჭირდება.', ru: 'Мне нужна помощь.' },
  note2: { ka: 'შაქარი მჭირდება.', ru: 'Мне нужен сахар.' },
  note3: { ka: 'კატას თევზი მოსწონს.', ru: 'Коту нравится рыба.' },
  note4: { ka: 'მწვანე უფრო მომწონს.', ru: 'Зелёный мне нравится больше.' },
  note5: { ka: 'გასაღები დამავიწყდა.', ru: 'Я забыла ключ.' },
  note6: { ka: 'არ დაგავიწყდეს!', ru: 'Не забудь!' },
}

// Вопросы финала (урок 15): верный ответ словами по порядку и ловушки. Ответы — целые строки таблицы.
const QUESTIONS: QuestionData[] = [
  { ka: 'რა მოგწონს?', ru: 'что тебе нравится?', audio: 'ra_mogtsons', answer: ['ეს', 'მომწონს'], traps: ['მოგწონს', 'მოსწონს'] },
  { ka: 'რა გჭირდება?', ru: 'что тебе нужно?', audio: 'ra_gchirdeba', answer: ['დრო', 'მჭირდება'], traps: ['გჭირდება', 'სჭირდება'] },
  { ka: 'საქართველო მოგწონს?', ru: 'тебе нравится Грузия?', audio: 'p_sakartvelo', answer: ['ძალიან', 'მომწონს'], traps: ['მოგწონს', 'მოსწონს'] },
  { ka: 'მოგეწონა?', ru: 'тебе понравилось?', audio: 'mogewona', answer: ['არ', 'მომეწონა'], traps: ['მოგეწონა', 'მომწონს'] },
  { ka: 'გახსოვს?', ru: 'помнишь?', audio: 'gakhsovs', answer: ['არ', 'მახსოვს'], traps: ['გახსოვს', 'ახსოვს'] },
  { ka: 'ფული დაგავიწყდა?', ru: 'ты забыл деньги?', audio: 'p_puli_d', answer: ['ფული', 'დამავიწყდა'], traps: ['დაგავიწყდა', 'დაავიწყდა'] },
]

export const DATA: ModuleData = { id: 'like-taste', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const LIKE_TASTE_DATA = DATA
