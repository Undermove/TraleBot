// Данные модуля «Согласен, но…»: слова, фразы, темы споров, вечер за столом, вопросы финала и тексты записей. Только данные —
// ни DOM, ни набора: этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs mind-agree).
// Грузинский — только копией из таблицы 1.11 плана (_plans/b2/step-3.md), снимок со ссылками — material.json рядом: тест сверяет
// каждую строку. Половинки фраз («уступка» и «но») — куски тех же строк, разрезанные по запятой.
// Голоса: Бомбора — он (bombora), кот — cat, Нино — по умолчанию, повар — grand, попугай — kid.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const B = 'bombora' as const, C = 'cat' as const, G = 'grand' as const, K = 'kid' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Согласен, но… ──
  chemi_azrit: { ka: 'ჩემი აზრით', ru: 'по-моему', ic: 'me_think', voice: B, tags: ['mind'] },
  sheni_azrit: { ka: 'შენი აზრით?', ru: 'а по-твоему?', ic: 'you_think', tags: ['mind'] },
  ras_pikrob: { ka: 'რას ფიქრობ?', ru: 'что думаешь?', ic: 'ask_think', tags: ['mind'] },
  good_mine: { ka: 'ჩემი აზრით, ეს კარგი იდეაა', ru: 'по-моему, это хорошая идея', ic: 'bulb', voice: B },
  getankhmebi: { ka: 'გეთანხმები', ru: 'согласен с тобой', ic: 'nod', voice: B, tags: ['mind'] },
  ar_getankhmebi: { ka: 'არ გეთანხმები', ru: 'не согласен с тобой', ic: 'nope', voice: B, tags: ['mind'] },
  srul_getankhmebi: { ka: 'სრულიად გეთანხმები', ru: 'полностью с тобой согласен', ic: 'hug', voice: B, tags: ['mind'] },
  mets_ase: { ka: 'მეც ასე ვფიქრობ', ru: 'я тоже так думаю', ic: 'two_think', tags: ['mind'] },
  martalia_magram: { ka: 'მართალია, მაგრამ', ru: 'это верно, но', ic: 'true_but', voice: B, tags: ['mind'] },
  martali_magram: { ka: 'მართალი ხარ, მაგრამ', ru: 'ты прав, но', ic: 'right_but', voice: B, tags: ['mind'] },
  mesmis_magram: { ka: 'მესმის, მაგრამ', ru: 'понимаю, но', ic: 'ear_but', voice: B, tags: ['mind'] },
  cat_smart: { ka: 'კატა უფრო ჭკვიანია!', ru: 'кошка умнее!', ic: 'cat_glasses', voice: C },
  dog_loyal: { ka: 'ძაღლი ძალიან ერთგულია.', ru: 'собака очень верная', ic: 'dog' },
  // ── часть II. Помягче ──
  mgoni_tsdebi: { ka: 'მგონი, ცდები', ru: 'кажется, ты ошибаешься', ic: 'soft_wrong', voice: B, tags: ['soft'] },
  shen_tsdebi: { ka: 'შენ ცდები!', ru: 'ты ошибаешься!', ic: 'hot_wrong', voice: B },
  me_ase_ar: { ka: 'მე ასე არ ვფიქრობ', ru: 'я так не думаю', ic: 'think_no', voice: B, tags: ['soft'] },
  sheidzleba: { ka: 'შეიძლება მართალი ხარ', ru: 'может, ты и прав', ic: 'maybe_right', voice: B, tags: ['soft'] },
  ar_var: { ka: 'არ ვარ დარწმუნებული', ru: 'я не уверен', ic: 'unsure', voice: B, tags: ['soft'] },
  erti_tsutit: { ka: 'ერთი წუთით', ru: 'одну минуту', ic: 'minute', voice: B, tags: ['soft'] },
  mapatie: { ka: 'მაპატიე', ru: 'прости', ic: 'sorry', voice: B, tags: ['soft'] },
  simartle: { ka: 'სიმართლე გითხრა', ru: 'честно говоря', ic: 'honest', voice: B, tags: ['soft'] },
  // ── часть III. Договорились ──
  piriqit: { ka: 'პირიქით', ru: 'наоборот', ic: 'flip', voice: B, tags: ['mind'] },
  mirchevnia: { ka: 'ეს მირჩევნია', ru: 'я предпочитаю это', ic: 'pick_one', voice: B, tags: ['mind'] },
  tea_pref: { ka: 'ჩაი მირჩევნია', ru: 'я предпочитаю чай', ic: 'tea', tags: ['mind'] },
  sea_pref: { ka: 'ზღვა მირჩევნია', ru: 'я предпочитаю море', ic: 'sea', voice: B },
  ase_jobia: { ka: 'ასე ჯობია', ru: 'так лучше', ic: 'better' },
  damijere: { ka: 'დამიჯერე, ეს ჯობია', ru: 'поверь, это лучше', ic: 'trust' },
  orive: { ka: 'ორივე მომწონს', ru: 'мне нравятся оба', ic: 'both', voice: B, tags: ['mind'] },
  kargi_ideaa: { ka: 'კარგი იდეაა', ru: 'хорошая идея', ic: 'bulb_two', voice: B, tags: ['mind'] },
  shevtankhmdit: { ka: 'შევთანხმდით!', ru: 'договорились!', ic: 'deal', tags: ['mind'] },
}

const PHRASES: Record<string, PhraseData> = {
  // ── резкое (чайник кипит) ──
  h_sisulelea: { ka: 'სისულელეა!', ru: 'ерунда!', voice: B },
  h_tquilia: { ka: 'ტყუილია!', ru: 'неправда!', voice: B },
  h_tsudi: { ka: 'ცუდი იდეაა!', ru: 'плохая идея!', voice: B },
  h_gachumdi: { ka: 'გაჩუმდი!', ru: 'замолчи!', voice: B },
  h_sashinelia: { ka: 'საშინელია!', ru: 'ужас!', voice: B },
  // ── канат: что говорит кот ──
  c_sea: { ka: 'ზღვა უკეთესია, ვიდრე მთა', ru: 'море лучше, чем горы', voice: C },
  c_cat: { ka: 'კატა უფრო ჭკვიანია, ვიდრე ძაღლი', ru: 'кошка умнее собаки', voice: C },
  c_khink: { ka: 'ხინკალი უფრო გემრიელია, ვიდრე ხაჭაპური', ru: 'хинкали вкуснее, чем хачапури', voice: C },
  c_bus: { ka: 'ავტობუსი იაფია', ru: 'автобус дешёвый', voice: C },
  c_village: { ka: 'სოფელში მოსაწყენია', ru: 'в деревне скучно', voice: C },
  c_mount: { ka: 'მთაში სუფთა ჰაერია', ru: 'в горах чистый воздух', voice: C },
  c_coffee: { ka: 'დილით ყავა უკეთესია', ru: 'утром лучше кофе', voice: C },
  c_both: { ka: 'ორივე მომწონს', ru: 'мне нравятся оба', voice: C },
  c_two: { ka: 'კატა ჭკვიანია, ძაღლი კი ერთგულია', ru: 'кошка умная, а собака верная', voice: C },
  c_hot: { ka: 'აქ ძალიან ცხელა', ru: 'здесь очень жарко', voice: C },
  // ── канат: уступка ──
  g_sea: { ka: 'მართალია, ზღვა ლამაზია', ru: 'верно, море красивое', voice: B },
  g_cat: { ka: 'მართალია, კატა ჭკვიანია', ru: 'верно, кошка умная', voice: B },
  g_dog: { ka: 'მართალია, ძაღლი უფრო ერთგულია', ru: 'верно, собака вернее', voice: B },
  g_khink: { ka: 'მართალია, ხინკალი გემრიელია', ru: 'верно, хинкали вкусные', voice: B },
  g_pricey: { ka: 'მართალია, ხინკალი ძვირია', ru: 'верно, хинкали дорогие', voice: B },
  g_bus: { ka: 'მართალია, ავტობუსი იაფია', ru: 'верно, автобус дешёвый', voice: B },
  g_village: { ka: 'მართალია, სოფელში მოსაწყენია', ru: 'верно, в деревне скучно', voice: B },
  g_mount: { ka: 'მართალი ხარ, მთაში სუფთა ჰაერია', ru: 'ты прав, в горах чистый воздух', voice: B },
  g_coffee: { ka: 'მართალია, დილით ყავა კარგია', ru: 'верно, утром кофе хорош', voice: B },
  g_right: { ka: 'მართალი ხარ', ru: 'ты прав', voice: B },
  g_mesmis: { ka: 'მესმის', ru: 'понимаю', voice: B },
  g_hot: { ka: 'გეთანხმები, აქ ძალიან ცხელა', ru: 'согласен, здесь очень жарко', voice: B },
  // ── канат: «но» ──
  b_people: { ka: 'მაგრამ იქ ბევრი ხალხია', ru: 'но там много народу', voice: B },
  b_summer: { ka: 'მაგრამ ზაფხულში იქ ძალიან ცხელა', ru: 'но летом там очень жарко', voice: B },
  b_sea: { ka: 'მაგრამ ზღვა მირჩევნია', ru: 'но я предпочитаю море', voice: B },
  b_dog: { ka: 'მაგრამ ძაღლი უფრო ერთგულია', ru: 'но собака вернее', voice: B },
  b_cat: { ka: 'მაგრამ მე კატა მირჩევნია', ru: 'но я предпочитаю кошку', voice: B },
  b_khach: { ka: 'მაგრამ ხაჭაპური მირჩევნია', ru: 'но я предпочитаю хачапури', voice: B },
  b_pricey: { ka: 'მაგრამ ძვირია', ru: 'но дорого', voice: B },
  b_tasty: { ka: 'მაგრამ ძალიან გემრიელია', ru: 'но очень вкусные', voice: B },
  b_train: { ka: 'მაგრამ მატარებელი უფრო სწრაფია', ru: 'но поезд быстрее', voice: B },
  b_air: { ka: 'მაგრამ იქ სუფთა ჰაერია', ru: 'но там чистый воздух', voice: B },
  b_cold: { ka: 'მაგრამ მთაში ცივა', ru: 'но в горах холодно', voice: B },
  b_tea: { ka: 'მაგრამ საღამოს ჩაი ჯობია', ru: 'но вечером лучше чай', voice: B },
  b_fun: { ka: 'სოფელში ძალიან საინტერესოა', ru: 'в деревне очень интересно', voice: B },
  // ── чайник: что говорят гости ──
  l_lunch: { ka: 'სადილი მოვამზადე!', ru: 'я приготовил обед!', voice: G },
  l_idea: { ka: 'ეს კარგი იდეაა?', ru: 'это хорошая идея?', voice: C },
  l_fish: { ka: 'სახლში თევზია', ru: 'дома рыба', voice: C },
  l_bus: { ka: 'ავტობუსი იაფია', ru: 'автобус дешёвый' },
  l_what: { ka: 'რას ფიქრობ?', ru: 'что думаешь?', voice: C },
  l_talk: { ka: 'ჩაი თუ ყავა?', ru: 'чай или кофе?', voice: K },
  l_rest: { ka: 'რესტორანში წავიდეთ!', ru: 'пойдём в ресторан!' },
  l_hot: { ka: 'აქ ძალიან ცხელა', ru: 'здесь очень жарко' },
  // ── чайник: что отвечает Бомбора ──
  s_salty: { ka: 'სიმართლე გითხრა, ცოტა მარილიანია', ru: 'честно говоря, немного солоно', voice: B },
  s_notlike: { ka: 'სიმართლე გითხრა, არ მომწონს', ru: 'честно говоря, мне не нравится', voice: B },
  s_unsure: { ka: 'არ ვარ დარწმუნებული, რომ ეს კარგი იდეაა', ru: 'я не уверен, что это хорошая идея', voice: B },
  s_train: { ka: 'შეიძლება მართალი ხარ, მაგრამ მატარებელი უფრო სწრაფია', ru: 'может, ты и прав, но поезд быстрее', voice: B },
  s_yum: { ka: 'ძალიან გემრიელია', ru: 'очень вкусно', voice: B },
  // конец фразы отдельно (начало крутишь, конец выбираешь)
  e_salty: { ka: 'ცოტა მარილიანია', ru: 'немного солоно', voice: B },
  e_notlike: { ka: 'არ მომწონს', ru: 'мне не нравится', voice: B },
  e_idea: { ka: 'რომ ეს კარგი იდეაა', ru: 'что это хорошая идея', voice: B },
  e_tsdebi: { ka: 'ცდები', ru: 'ты ошибаешься', voice: B },
  e_mgoni: { ka: 'მგონი', ru: 'кажется', voice: B },
  // ── вопросы финала ──
  q_sea: { ka: 'ზღვა თუ მთა?', ru: 'море или горы?', voice: C },
  q_cat: { ka: 'კატა თუ ძაღლი?', ru: 'кошка или собака?', voice: C },
  q_khink: { ka: 'ხინკალი თუ ხაჭაპური?', ru: 'хинкали или хачапури?', voice: C },
  q_tea: { ka: 'ჩაი თუ ყავა?', ru: 'чай или кофе?', voice: C },
  q_where: { ka: 'სად წავიდეთ?', ru: 'куда пойдём?', voice: C },
  q_you: { ka: 'შენ რას ფიქრობ?', ru: 'а ты что думаешь?' },
  // ── письмо Нино ──
  letter1: { ka: 'გამარჯობა, ბომბორა!', ru: 'Привет, Бомбора!' },
  letter2: { ka: 'ვიცი, რომ ზღვა გიყვარს.', ru: 'Я знаю, что ты любишь море.' },
  letter3: { ka: 'მართალია, ზღვა ლამაზია, მაგრამ ზაფხულში იქ ძალიან ცხელა.', ru: 'Верно, море красивое, но летом там очень жарко.' },
  letter4: { ka: 'ჩემი აზრით, მთაში უკეთესია.', ru: 'По-моему, в горах лучше.' },
  letter5: { ka: 'იქ სუფთა ჰაერია და ხმაური არ არის.', ru: 'Там чистый воздух и нет шума.' },
  letter6: { ka: 'კატა არ მეთანხმება.', ru: 'Кот со мной не согласен.' },
  letter7: { ka: 'ის ფიქრობს, რომ მთაში თევზი არ არის.', ru: 'Он думает, что в горах нет рыбы.' },
  // ── мультики ──
  ep_but: { ka: 'მართალია, ზღვა ლამაზია, მაგრამ იქ ბევრი ხალხია', ru: 'верно, море красивое, но там много народу', voice: B },
}

/* ═════════ «Канат» (ropeLevel): темы спора ═════════ */
export interface RopeTopic {
  id: string
  /** Что говорит кот. */
  claim: string
  /** Уступка к месту (первая — основная) и «но» к месту (второе — для раундов с помощником). */
  gives: string[]
  buts: string[]
  /** Не по теме: уступки и «но». Подобраны вручную — ни одно не годится ответом даже с натяжкой. */
  offGives: string[]
  offButs: string[]
  /** «Но», которое играет за кота: согласился, а не возразил. */
  hug?: string
  /** Почему ловушка не подходит: ключ → строка. */
  why?: Record<string, string>
  pic: string
}
export const TOPICS: RopeTopic[] = [
  { id: 'sea', claim: 'c_sea', gives: ['g_sea'], buts: ['b_people', 'b_summer'], offGives: ['g_mount', 'g_cat', 'g_bus'], offButs: ['b_dog', 'b_train', 'b_khach'], hug: 'b_sea', pic: 'sea',
    why: { g_mount: 'Кот хвалит море, а ты — горы. Похвали то же, что и кот' } },
  { id: 'cat', claim: 'c_cat', gives: ['g_cat'], buts: ['b_dog'], offGives: ['g_dog', 'g_sea', 'g_coffee'], offButs: ['b_train', 'b_cold', 'b_people'], hug: 'b_cat', pic: 'cat_glasses',
    why: { g_dog: 'Кот говорил про кошку. Уступи про неё, а собаку прибереги для рывка' } },
  { id: 'khink', claim: 'c_khink', gives: ['g_khink'], buts: ['b_khach', 'b_pricey'], offGives: ['g_pricey', 'g_village', 'g_cat'], offButs: ['b_dog', 'b_cold', 'b_train'], hug: 'b_tasty', pic: 'khinkali',
    why: { g_pricey: 'Кот сказал «вкуснее», а не «дорогие». Согласись с тем, что он сказал' } },
  { id: 'bus', claim: 'c_bus', gives: ['g_bus'], buts: ['b_train'], offGives: ['g_sea', 'g_khink', 'g_coffee'], offButs: ['b_dog', 'b_khach', 'b_tea'], pic: 'bus' },
  { id: 'village', claim: 'c_village', gives: ['g_village'], buts: ['b_air'], offGives: ['g_bus', 'g_sea', 'g_cat'], offButs: ['b_dog', 'b_khach', 'b_tea'], pic: 'village' },
  { id: 'mount', claim: 'c_mount', gives: ['g_right', 'g_mesmis', 'g_mount'], buts: ['b_cold', 'b_sea'], offGives: ['g_sea', 'g_khink', 'g_bus'], offButs: ['b_dog', 'b_train', 'b_tea'], hug: 'b_air', pic: 'mount' },
  { id: 'coffee', claim: 'c_coffee', gives: ['g_coffee'], buts: ['b_tea'], offGives: ['g_khink', 'g_village', 'g_sea'], offButs: ['b_dog', 'b_train', 'b_cold'], pic: 'coffee' },
]
/** «Наоборот»: ответ начинается с პირიქით, а не с уступки. */
export const FLIP: RopeTopic = { id: 'flip', claim: 'c_village', gives: ['piriqit'], buts: ['b_fun'], offGives: ['g_sea', 'g_khink', 'g_coffee'], offButs: ['b_cold', 'b_dog', 'b_train'], pic: 'village' }
/** Поворот: кот говорит то, с чем не поспоришь. Верный ход — согласиться и бросить канат. */
export const TWISTS: { id: string; claim: string; yes: string; off: string[]; pic: string }[] = [
  { id: 'both', claim: 'c_both', yes: 'srul_getankhmebi', off: ['g_sea', 'g_bus'], pic: 'both' },
  { id: 'two', claim: 'c_two', yes: 'srul_getankhmebi', off: ['g_khink', 'g_coffee'], pic: 'dog' },
  { id: 'hot', claim: 'c_hot', yes: 'g_hot', off: ['g_mount', 'g_bus'], pic: 'sun' },
]

/* ═════════ «Остуди чайник» (coolLevel): вечер за столом ═════════ */
export type CoolWho = 'cook' | 'cat' | 'nino' | 'parrot'
export interface CoolAsk {
  id: string
  who: CoolWho
  /** Что говорит гость. */
  line: string
  /** Картинка: что на самом деле. Она решает, правду ли ты говоришь. */
  pic: string
  hot: string
  /** Мягкая правда или мягкое несогласие. */
  soft: string
  /** Похвала или согласие. */
  sweet: string
  /** Что здесь к месту. */
  right: 'soft' | 'sweet'
  /** Что посыплется на стол, если польстить (картинка), и чем это кончилось. */
  flood: string
  sweetWhy: string
  /** Если тихо возразить там, где надо похвалить. */
  softWhy?: string
  /** Фраза из двух частей: начало (ручка) и конец (плитка). */
  join?: { begin: string; end: string; ends: string[] }
}
export const ASKS: CoolAsk[] = [
  { id: 'soup', who: 'cook', line: 'l_lunch', pic: 'soup_salt', hot: 'h_sashinelia', soft: 's_salty', sweet: 's_yum', right: 'soft', flood: 'soup',
    sweetWhy: 'Повар растроган: вот тебе ещё три порции солёного!', join: { begin: 'simartle', end: 'e_salty', ends: ['e_idea', 'e_tsdebi'] } },
  { id: 'soup_ok', who: 'cook', line: 'l_lunch', pic: 'soup_yum', hot: 'h_sashinelia', soft: 's_notlike', sweet: 's_yum', right: 'sweet', flood: 'soup',
    sweetWhy: '', softWhy: 'Суп-то вкусный! Повар снял колпак и вздыхает' },
  { id: 'sleep', who: 'cat', line: 'l_idea', pic: 'sleep_all', hot: 'h_sisulelea', soft: 'me_ase_ar', sweet: 'srul_getankhmebi', right: 'soft', flood: 'pillow',
    sweetWhy: 'Кот принёс всем подушки. Отпуск проспали!' },
  { id: 'ice', who: 'cat', line: 'l_idea', pic: 'ice_swim', hot: 'h_tsudi', soft: 's_unsure', sweet: 'kargi_ideaa', right: 'soft', flood: 'icecube',
    sweetWhy: 'Все нырнули в прорубь. Теперь за столом сосульки!', join: { begin: 'ar_var', end: 'e_idea', ends: ['e_salty', 'e_tsdebi'] } },
  { id: 'fish_no', who: 'cat', line: 'l_fish', pic: 'fish_none', hot: 'shen_tsdebi', soft: 'mgoni_tsdebi', sweet: 'g_right', right: 'soft', flood: 'plate_empty',
    sweetWhy: 'Кот накрыл на всех. А рыбы-то нет!', join: { begin: 'e_mgoni', end: 'e_tsdebi', ends: ['e_salty', 'e_idea'] } },
  { id: 'fish_yes', who: 'cat', line: 'l_fish', pic: 'fish_full', hot: 'shen_tsdebi', soft: 'mgoni_tsdebi', sweet: 'g_right', right: 'sweet', flood: 'fish',
    sweetWhy: '', softWhy: 'Рыба на месте, кот прав. Он обиженно показывает на неё хвостом' },
  { id: 'bus', who: 'nino', line: 'l_bus', pic: 'late', hot: 'h_tquilia', soft: 's_train', sweet: 'srul_getankhmebi', right: 'soft', flood: 'bus',
    sweetWhy: 'Поехали на автобусе — и опоздали. Все три раза!', join: { begin: 'sheidzleba', end: 'b_train', ends: ['e_salty', 'e_idea'] } },
  { id: 'talk', who: 'parrot', line: 'l_talk', pic: 'chatter', hot: 'h_gachumdi', soft: 'erti_tsutit', sweet: 'srul_getankhmebi', right: 'soft', flood: 'bubble',
    sweetWhy: 'Попугай в восторге: наконец-то слушают! Теперь он не замолчит' },
  { id: 'hat', who: 'cat', line: 'l_what', pic: 'fish_hat', hot: 'h_sashinelia', soft: 's_notlike', sweet: 'kargi_ideaa', right: 'soft', flood: 'fish_hat',
    sweetWhy: 'Кот счастлив: такие шляпы теперь у всех!', join: { begin: 'simartle', end: 'e_notlike', ends: ['e_idea', 'e_tsdebi'] } },
  { id: 'rest', who: 'nino', line: 'l_rest', pic: 'hungry_all', hot: 'h_sisulelea', soft: 'ar_var', sweet: 'kargi_ideaa', right: 'sweet', flood: 'khinkali',
    sweetWhy: '', softWhy: 'Все голодные! Животы урчат на весь двор' },
  { id: 'hot', who: 'nino', line: 'l_hot', pic: 'sun', hot: 'h_tquilia', soft: 'mgoni_tsdebi', sweet: 'g_hot', right: 'sweet', flood: 'sun',
    sweetWhy: '', softWhy: 'Солнце печёт вовсю. Нино права — просто согласись' },
]
/** «Смягчи чужое»: гость сказал резко, ты переводишь соседу мягко. off — мягкие фразы о другом. */
export const SOFTEN: { hot: string; soft: string; off: [string, string]; who: CoolWho }[] = [
  { hot: 'shen_tsdebi', soft: 'mgoni_tsdebi', off: ['erti_tsutit', 's_salty'], who: 'cat' },
  { hot: 'h_tsudi', soft: 's_unsure', off: ['erti_tsutit', 's_salty'], who: 'cat' },
  { hot: 'h_sashinelia', soft: 's_notlike', off: ['erti_tsutit', 'mgoni_tsdebi'], who: 'cat' },
  { hot: 'h_gachumdi', soft: 'erti_tsutit', off: ['mgoni_tsdebi', 's_unsure'], who: 'cat' },
  { hot: 'h_sisulelea', soft: 'me_ase_ar', off: ['erti_tsutit', 's_salty'], who: 'cat' },
]

// Вопросы финала (план, раздел 1.9): верный ответ словами по порядку и ловушки.
const QUESTIONS: QuestionData[] = [
  { ka: 'ზღვა თუ მთა?', ru: 'море или горы?', audio: 'q_sea', answer: ['ზღვა', 'მირჩევნია'], traps: ['მაგრამ', 'ცდები'] },
  { ka: 'კატა თუ ძაღლი?', ru: 'кошка или собака?', audio: 'q_cat', answer: ['ორივე', 'მომწონს'], traps: ['არ', 'ვიდრე'] },
  { ka: 'ხინკალი თუ ხაჭაპური?', ru: 'хинкали или хачапури?', audio: 'q_khink', answer: ['ჩემი', 'აზრით,', 'ხინკალი', 'უფრო', 'გემრიელია'], traps: ['ძაღლი', 'ვიდრე'] },
  { ka: 'ჩაი თუ ყავა?', ru: 'чай или кофе?', audio: 'q_tea', answer: ['ჩაი', 'მირჩევნია'], traps: ['ყავა', 'პირიქით'] },
  { ka: 'ეს კარგი იდეაა?', ru: 'это хорошая идея? (ты сомневаешься)', audio: 'l_idea', answer: ['არ', 'ვარ', 'დარწმუნებული'], traps: ['ვფიქრობ', 'მართალი'] },
  { ka: 'სად წავიდეთ?', ru: 'куда пойдём? (в ресторан)', audio: 'q_where', answer: ['რესტორანში', 'წავიდეთ'], traps: ['რესტორანი', 'მართალი'] },
]

export const DATA: ModuleData = { id: 'mind-agree', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B2»: данные модуля. */
export const MIND_AGREE_DATA = DATA
