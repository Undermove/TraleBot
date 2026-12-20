// Данные модуля «В детстве»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs before-child).
// Грузинский — только копией из таблицы 17.1 плана B1 (строки ✔, ✔¹, ✔п; «Проверка 20.12») и файлов репозитория.
// Снимок материала — material.json рядом, его сверяет тест: каждая строка здесь есть в материале целиком.
// ⚑ — фраза составная (✔п: подтверждена «Проверкой 20.12» по открытым источникам, но целиком в корпусе не встретилась).
// Голоса: «я» в рассказах — Бомбора (он), вопросы и рассказы Нино — Нино, слова-карточки — Нино.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

/** Что за карточка: «тогда, подолгу», «сейчас» или «один раз» (для альбома и шторки). */
export type When = 'then' | 'now' | 'once'
const B = 'bombora' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Где я жил ──
  adre: { ka: 'ადრე', ru: 'раньше', ic: 'then' },
  akhla: { ka: 'ახლა', ru: 'сейчас', ic: 'now', a: 'plans-tomorrow:akhla' },
  mashin: { ka: 'მაშინ', ru: 'тогда', ic: 'then' },
  sopelshi: { ka: 'სოფელში', ru: 'в деревне', ic: 'village' },
  sopeli: { ka: 'სოფელი', ru: 'деревня', ic: 'village', tags: [] },
  kalakshi: { ka: 'ქალაქში', ru: 'в городе', ic: 'city' },
  vtskhovrobdi: { ka: 'ვცხოვრობდი', ru: 'я жил (тогда, подолгу)', ic: 'me_kid', when: 'then', voice: B },
  vtskhovrob: { ka: 'ვცხოვრობ', ru: 'я живу', ic: 'me_now', a: 'city-home:vtskhovrob', when: 'now' },
  vitskhovre: { ka: 'ვიცხოვრე', ru: 'я пожил (один раз, недолго)', ic: 'once', when: 'once', tags: [] },
  tskhovrobdi: { ka: 'ცხოვრობდი', ru: 'ты жил', ic: 'kid' },
  tskhovrob: { ka: 'ცხოვრობ', ru: 'ты живёшь', ic: 'me_now', tags: [] },
  sad_tskhovrobdi: { ka: 'სად ცხოვრობდი?', ru: 'где ты жил?', ic: 'kid' }, // ✔¹
  bavshvobashi: { ka: 'ბავშვობაში', ru: 'в детстве', ic: 'kid' },
  tskhovrobda: { ka: 'ცხოვრობდა', ru: 'он жил, она жила', ic: 'grandma' },
  bebia: { ka: 'ბებია', ru: 'бабушка', ic: 'grandma' },
  babua: { ka: 'ბაბუა', ru: 'дедушка', ic: 'grandpa' },
  vtamashobdi: { ka: 'ვთამაშობდი', ru: 'я играл (часто, подолгу)', ic: 'ball', when: 'then', voice: B },
  vtamashob: { ka: 'ვთამაშობ', ru: 'я играю', ic: 'ball', when: 'now', voice: B },
  vitamashe: { ka: 'ვითამაშე', ru: 'я поиграл (один раз)', ic: 'ball', a: 'past-weekend:vitamashe', when: 'once' },
  tamashobda: { ka: 'თამაშობდა', ru: 'он играл', ic: 'ball', tags: [] },
  ezoshi: { ka: 'ეზოში', ru: 'во дворе', ic: 'yard' },
  qoveldghe: { ka: 'ყოველდღე', ru: 'каждый день', ic: 'everyday' },
  khshirad: { ka: 'ხშირად', ru: 'часто', ic: 'often' },
  // ── часть II. Что я любил ──
  miqvars: { ka: 'მიყვარს', ru: 'я люблю', ic: 'sea', when: 'now', voice: B },
  miqvarda: { ka: 'მიყვარდა', ru: 'я любил', ic: 'sea', when: 'then', voice: B },
  giqvarda: { ka: 'გიყვარდა', ru: 'ты любил' , ic: 'sea' },
  uqvarda: { ka: 'უყვარდა', ru: 'он любил, она любила', ic: 'dog' },
  ra_giqvarda: { ka: 'რა გიყვარდა?', ru: 'что ты любил?', ic: 'sea' }, // ⚑
  zghva: { ka: 'ზღვა', ru: 'море', ic: 'sea' },
  dzaghli: { ka: 'ძაღლი', ru: 'собака', ic: 'dog' },
  burti: { ka: 'ბურთი', ru: 'мяч', ic: 'ball' },
  kata: { ka: 'კატა', ru: 'кошка, кот', ic: 'cat', tags: [] },
  tsigni: { ka: 'წიგნი', ru: 'книга', ic: 'book', a: 'past-who:book', tags: [] },
  mqavda: { ka: 'მყავდა', ru: 'у меня был (кто-то живой)', ic: 'dog', when: 'then', voice: B },
  gqavda: { ka: 'გყავდა', ru: 'у тебя был (кто-то живой)', ic: 'dog' },
  hqavda: { ka: 'ჰყავდა', ru: 'у него был (кто-то живой)', ic: 'dog' },
  mqavs: { ka: 'მყავს', ru: 'у меня есть (кто-то живой)', ic: 'cat', a: 'plans-doctor:mqavs', when: 'now', tags: [] },
  makvs: { ka: 'მაქვს', ru: 'у меня есть (вещь)', ic: 'book', a: 'plans-doctor:makvs', when: 'now', tags: [] },
  mkonda: { ka: 'მქონდა', ru: 'у меня была (вещь)', ic: 'book', when: 'then', voice: B },
  gkonda: { ka: 'გქონდა', ru: 'у тебя была (вещь)', ic: 'book' },
  satamasho: { ka: 'სათამაშო', ru: 'игрушка', ic: 'toy' },
  // ── часть III. Мой обычный день тогда ──
  davdiodi: { ka: 'დავდიოდი', ru: 'я ходил (часто)', ic: 'school', when: 'then', voice: B },
  dadiodi: { ka: 'დადიოდი', ru: 'ты ходил (часто)', ic: 'school' },
  davdivar: { ka: 'დავდივარ', ru: 'я хожу (часто)', ic: 'school', when: 'now', tags: [] },
  tsavedi: { ka: 'წავედი', ru: 'я пошёл (один раз)', ic: 'feet', a: 'past-yesterday:tsavedi', when: 'once', tags: [] },
  skolashi: { ka: 'სკოლაში', ru: 'в школу, в школе', ic: 'school' },
  pekhit: { ka: 'ფეხით', ru: 'пешком', ic: 'feet' },
  vighvidzebdi: { ka: 'ვიღვიძებდი', ru: 'я просыпался (каждый день)', ic: 'alarm', when: 'then', voice: B },
  vighvidzeb: { ka: 'ვიღვიძებ', ru: 'просыпаюсь', ic: 'alarm', a: 'md:wake', when: 'now', tags: [] },
  vsvamdi: { ka: 'ვსვამდი', ru: 'я пил (каждый день)', ic: 'tea', voice: B },
  vchamdi: { ka: 'ვჭამდი', ru: 'я ел (каждый день)', ic: 'bread', voice: B },
  vtamashobdit: { ka: 'ვთამაშობდით', ru: 'мы играли', ic: 'ball', voice: B },
  davdiodit: { ka: 'დავდიოდით', ru: 'мы ходили, мы ездили', ic: 'sea', voice: B },
  zapkhulshi: { ka: 'ზაფხულში', ru: 'летом', ic: 'summer' },
  shvid_saatze: { ka: 'შვიდ საათზე', ru: 'в семь часов', ic: 'alarm', a: 'md:h7', tags: [] },
  viqavi: { ka: 'ვიყავი', ru: 'я был', ic: 'kid', a: 'past-yesterday:viqavi', tags: [] },
  ki: { ka: 'კი', ru: 'да', ic: 'yes', tags: [] },
  ara: { ka: 'არა', ru: 'нет', ic: 'no', tags: [] },

  // ── фразы-карточки альбома и шторки: when — тогда / сейчас / один раз; pic — картинка; who — кто ──
  p_live_then: { ka: 'ადრე სოფელში ვცხოვრობდი', ru: 'раньше я жил в деревне', ic: 'village', when: 'then', who: 'me', voice: B }, // ✔¹ GeorgianImperfect
  p_live_now: { ka: 'ახლა ქალაქში ვცხოვრობ', ru: 'теперь я живу в городе', ic: 'city', when: 'now', who: 'me', voice: B }, // ⚑
  p_child_village: { ka: 'ბავშვობაში სოფელში ვცხოვრობდი', ru: 'в детстве я жил в деревне', ic: 'village', when: 'then', who: 'me', voice: B }, // ⚑
  p_village_then: { ka: 'სოფელში ვცხოვრობდი', ru: 'я жил в деревне', ic: 'village', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_village_now: { ka: 'სოფელში ვცხოვრობ', ru: 'я живу в деревне', ic: 'village', when: 'now', who: 'me', voice: B, tags: [] }, // ⚑
  p_city_now: { ka: 'ქალაქში ვცხოვრობ', ru: 'я живу в городе', ic: 'city', when: 'now', who: 'me', voice: B, tags: [] }, // ⚑
  p_batumi_now: { ka: 'ბათუმში ვცხოვრობ', ru: 'я живу в Батуми', ic: 'city', when: 'now', who: 'me', voice: B, tags: [] }, // ✔¹
  p_bebia_lived: { ka: 'ბებია სოფელში ცხოვრობდა', ru: 'бабушка жила в деревне', ic: 'grandma', when: 'then', who: 'he' }, // ⚑
  p_play_then: { ka: 'ყოველდღე ეზოში ვთამაშობდი', ru: 'каждый день я играл во дворе', ic: 'yard', when: 'then', who: 'me', voice: B }, // ⚑
  p_play_now: { ka: 'ეზოში ვთამაშობ', ru: 'я играю во дворе', ic: 'yard', when: 'now', who: 'me', voice: B, tags: [] }, // ⚑
  p_play_once: { ka: 'გუშინ ეზოში ვითამაშე', ru: 'вчера я поиграл во дворе', ic: 'yard', when: 'once', who: 'me', voice: B, tags: [] }, // ⚑
  p_football_once: { ka: 'გუშინ ფეხბურთი ვითამაშე', ru: 'вчера я поиграл в футбол', ic: 'ball', when: 'once', who: 'me', voice: B, tags: [] }, // ✔¹
  p_child_played: { ka: 'ბავშვობაში ყოველდღე ვთამაშობდი', ru: 'в детстве я каждый день играл', ic: 'ball', when: 'then', who: 'me', voice: B }, // ✔¹
  p_football_then: { ka: 'ფეხბურთს ვთამაშობდი', ru: 'я играл в футбол', ic: 'ball', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_tamashobda: { ka: 'თამაშობდა', ru: 'он играл', ic: 'ball', when: 'then', who: 'he', a: 'tamashobda', tags: [] },
  p_sea_then: { ka: 'ზღვა მიყვარდა', ru: 'я любил море', ic: 'sea', when: 'then', who: 'me', voice: B }, // ⚑
  p_sea_now: { ka: 'ზღვა მიყვარს', ru: 'я люблю море', ic: 'sea', when: 'now', who: 'me', voice: B, tags: [] }, // ⚑
  p_apple_then: { ka: 'ვაშლი მიყვარდა', ru: 'я любил яблоки', ic: 'apple', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_dog_then: { ka: 'ძაღლი მყავდა', ru: 'у меня была собака', ic: 'dog', when: 'then', who: 'me', voice: B }, // ⚑
  p_dog_now: { ka: 'ძაღლი მყავს', ru: 'у меня есть собака', ic: 'dog', when: 'now', who: 'me', voice: B, tags: [] }, // ✔¹
  p_child_dog: { ka: 'ბავშვობაში ძაღლი მყავდა', ru: 'в детстве у меня была собака', ic: 'dog', when: 'then', who: 'me', voice: B }, // ⚑
  p_cat_then: { ka: 'კატა მყავდა', ru: 'у меня была кошка', ic: 'cat', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_cat_now: { ka: 'ახლა კატა მყავს', ru: 'теперь у меня кот', ic: 'cat', when: 'now', who: 'me', voice: B, tags: [] }, // ⚑
  p_book_then: { ka: 'წიგნი მქონდა', ru: 'у меня была книга', ic: 'book', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_book_now: { ka: 'წიგნი მაქვს', ru: 'у меня есть книга', ic: 'book', when: 'now', who: 'me', voice: B, tags: [] }, // ✔¹
  p_dog_ball: { ka: 'ძაღლს ბურთი უყვარდა', ru: 'собака любила мяч', ic: 'dog', when: 'then', who: 'he', voice: B }, // ⚑
  p_bread_then: { ka: 'ბებია პურს აცხობდა', ru: 'бабушка пекла хлеб', ic: 'bread', when: 'then', who: 'he' }, // ⚑
  p_garden_then: { ka: 'ბაბუა ბაღში მუშაობდა', ru: 'дедушка работал в саду', ic: 'garden', when: 'then', who: 'he', tags: [] }, // ⚑
  p_read_then: { ka: 'ბავშვობაში ბევრს ვკითხულობდი', ru: 'в детстве я много читал', ic: 'books', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_read_now: { ka: 'ახლა ნაკლებს ვკითხულობ', ru: 'сейчас я читаю меньше', ic: 'book', when: 'now', who: 'me', voice: B, tags: [] }, // часть ✔¹-предложения
  p_study_then: { ka: 'ადრე ვსწავლობდი', ru: 'раньше я учился', ic: 'school', when: 'then', who: 'me', voice: B, tags: [] }, // часть ✔¹-предложения
  p_study_now: { ka: 'ახლა ვმუშაობ', ru: 'теперь я работаю', ic: 'work', when: 'now', who: 'me', voice: B, tags: [] }, // часть ✔¹-предложения
  p_school_then: { ka: 'სკოლაში ფეხით დავდიოდი', ru: 'в школу я ходил пешком', ic: 'school', when: 'then', who: 'me', voice: B }, // ⚑
  p_school_often: { ka: 'სკოლაში დავდიოდი', ru: 'я ходил в школу', ic: 'school', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_school_now: { ka: 'სკოლაში დავდივარ', ru: 'я хожу в школу', ic: 'school', when: 'now', who: 'me', voice: B, tags: [] }, // ⚑
  p_wake_then: { ka: 'შვიდ საათზე ვიღვიძებდი', ru: 'я просыпался в семь', ic: 'alarm', when: 'then', who: 'me', voice: B }, // ⚑
  p_wake_early: { ka: 'დილით ადრე ვიღვიძებდი', ru: 'утром я рано просыпался', ic: 'alarm', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_tea_then: { ka: 'ვსვამდი', ru: 'я пил (каждое утро)', ic: 'tea', when: 'then', who: 'me', a: 'vsvamdi', tags: [] },
  p_bread_ate: { ka: 'ვჭამდი', ru: 'я ел (каждое утро)', ic: 'bread', when: 'then', who: 'me', a: 'vchamdi', tags: [] },
  p_bebia_summer: { ka: 'ზაფხულში ბებიასთან დავდიოდი', ru: 'летом я ездил к бабушке', ic: 'grandma', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_we_played: { ka: 'ყოველდღე ეზოში ვთამაშობდით', ru: 'каждый день мы играли во дворе', ic: 'yard', when: 'then', who: 'we', voice: B }, // ⚑
  p_we_sea: { ka: 'ყოველ ზაფხულს ზღვაზე დავდიოდით', ru: 'каждое лето мы ездили на море', ic: 'sea', when: 'then', who: 'we', voice: B }, // ⚑
  p_when_kid: { ka: 'როცა ბავშვი ვიყავი', ru: 'когда я был ребёнком', ic: 'kid', voice: B, tags: [] }, // ✔¹
  p_ki_dog: { ka: 'კი, ძაღლი მყავდა', ru: 'да, у меня была собака', ic: 'dog', when: 'then', who: 'me', voice: B, tags: [] }, // ⚑
  p_both: { ka: 'ადრე სოფელში ვცხოვრობდი, ახლა ქალაქში ვცხოვრობ', ru: 'раньше я жил в деревне, теперь живу в городе', ic: 'village', voice: B, tags: [] }, // ⚑
  // Нино о себе (мультик «А ты где?»)
  nino_sea: { ka: 'ზღვა მიყვარდა', ru: 'я любила море', ic: 'sea', tags: [] }, // ⚑
}

// Картинка слова «тогда» — старая фотокарточка в сепии (<ic>_then), «один раз» — с часами назад (<ic>_once).
// Нейтральная картинка дела (без метки) остаётся в поле pic: её показывает альбом, где время надо узнать по слову.
for (const w of Object.values(WORDS)) {
  if (!w.ic || w.pic) continue
  if (w.when === 'then') { w.pic = w.ic; w.ic = w.ic + '_then' } else if (w.when === 'once') { w.pic = w.ic; w.ic = w.ic + '_once' }
}

// Вопросы Нино и письмо (урок 14) — голос Нино
const PHRASES: Record<string, PhraseData> = {
  q_child_where: { ka: 'ბავშვობაში სად ცხოვრობდი?', ru: 'где ты жил в детстве?' }, // ⚑
  q_dog: { ka: 'ძაღლი გყავდა?', ru: 'у тебя была собака?' }, // ⚑
  q_village_dog: { ka: 'სოფელში ძაღლი გყავდა?', ru: 'у тебя была собака в деревне?' }, // ⚑
  q_play: { ka: 'რას თამაშობდი?', ru: 'во что ты играл?' }, // ⚑
  q_school: { ka: 'სკოლაში როგორ დადიოდი?', ru: 'как ты ходил в школу?' }, // ⚑
  q_school_you: { ka: 'სკოლაში დადიოდი?', ru: 'ты ходил в школу?' }, // ⚑
  q_ra_giqvarda: { ka: 'რა გიყვარდა?', ru: 'что ты любил?', a: 'ra_giqvarda' }, // ⚑
  letter1: { ka: 'ბავშვობაში სოფელში ვცხოვრობდი.', ru: 'В детстве я жила в деревне.' },
  letter2: { ka: 'ბებია და ბაბუა ძალიან მიყვარდა.', ru: 'Я очень любила бабушку и дедушку.' },
  letter3: { ka: 'ზოგჯერ ბებია პურს აცხობდა.', ru: 'Иногда бабушка пекла хлеб.' },
  letter4: { ka: 'ბაბუა ბაღში მუშაობდა.', ru: 'Дедушка работал в саду.' },
  letter5: { ka: 'ყოველდღე ეზოში ვთამაშობდით.', ru: 'Каждый день мы играли во дворе.' },
  letter6: { ka: 'სკოლა ახლოს იყო.', ru: 'Школа была близко.' },
  letter7: { ka: 'სკოლაში ფეხით დავდიოდი.', ru: 'В школу я ходила пешком.' },
  letter8: { ka: 'ახლა თბილისში ვცხოვრობ, მაგრამ სოფელი მიყვარს.', ru: 'Сейчас я живу в Тбилиси, но люблю деревню.' },
}

// Вопросы финала (раздел 5.6): верный ответ словами по порядку и ловушки. Все ⚑.
const QUESTIONS: QuestionData[] = [
  { ka: 'ბავშვობაში სად ცხოვრობდი?', ru: 'где ты жил в детстве?', audio: 'q_child_where', answer: ['სოფელში', 'ვცხოვრობდი'], traps: ['სოფელი', 'ვცხოვრობ', 'ცხოვრობდი'] },
  { ka: 'რა გიყვარდა?', ru: 'что ты любил?', audio: 'ra_giqvarda', answer: ['ზღვა', 'მიყვარდა'], traps: ['მიყვარს', 'გიყვარდა', 'უყვარდა'] },
  { ka: 'რას თამაშობდი?', ru: 'во что ты играл?', audio: 'q_play', answer: ['ფეხბურთს', 'ვთამაშობდი'], traps: ['ფეხბურთი', 'ვითამაშე', 'თამაშობდი'] },
  { ka: 'ძაღლი გყავდა?', ru: 'у тебя была собака?', audio: 'q_dog', answer: ['კი', 'ძაღლი', 'მყავდა'], traps: ['არა', 'მქონდა', 'მყავს'] },
  { ka: 'სკოლაში როგორ დადიოდი?', ru: 'как ты ходил в школу?', audio: 'q_school', answer: ['სკოლაში', 'ფეხით', 'დავდიოდი'], traps: ['წავედი', 'დადიოდი'] },
]

export const DATA: ModuleData = { id: 'before-child', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const BEFORE_CHILD_DATA = DATA
