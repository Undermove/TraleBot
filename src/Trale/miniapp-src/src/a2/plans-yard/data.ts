// Данные модуля «Наш двор»: слова, фразы, вопросы финала. Только данные — ни DOM, ни набора: файл читают разминки
// других модулей и скрипт озвучки (scripts/audio/gen-clips.mjs plans-yard).
// Грузинский — только копией из таблицы проверки (~/repos/tralebot-wt/_plans/ka-check-yard.tsv, снимок — material.json
// рядом). Фразы, склеенные по образцу с источником, помечены ⚑п (образец — в таблице).
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

const T = ['yard']
/** Слова и фразы, которые ученик учит (у каждой своя картинка). Ключ — он же имя записи public/audio/plans-yard/<ключ>.m4a. */
const WORDS: Record<string, Word> = {
  // ── часть I: позвать соседа, кем он работает ──
  megobaro: { ka: 'მეგობარო', ru: 'друг!', ic: 'c_friend', tags: T },
  mezobeli: { ka: 'მეზობელი', ru: 'сосед', ic: 'n_neighbor', tags: T },
  mezobelo: { ka: 'მეზობელო', ru: 'сосед! (зовём)', ic: 'c_neighbor', tags: T },
  gamMegobaro: { ka: 'გამარჯობა, მეგობარო!', ru: 'привет, друг!', ic: 'c_hello', tags: T },
  ekimo: { ka: 'ექიმო', ru: 'доктор!', ic: 'c_doctor', tags: T },
  mastsavlebelo: { ka: 'მასწავლებელო', ru: 'учитель!', ic: 'c_teacher', tags: T },
  bavshvebo: { ka: 'ბავშვებო', ru: 'дети!', ic: 'c_kids', tags: T },
  bicho: { ka: 'ბიჭო', ru: 'мальчик!', ic: 'c_boy', tags: T },
  bebiaGtkhov: { ka: 'ბებია, გთხოვ', ru: 'бабушка, пожалуйста', ic: 'c_grandma', tags: T },
  gogoStop: { ka: 'გოგო, გაჩერდი!', ru: 'девочка, стой!', ic: 'c_girl', tags: T },
  modiKatso: { ka: 'მოდი, კაცო!', ru: 'иди сюда, дружище!', ic: 'c_man', tags: T },
  batono: { ka: 'ბატონო', ru: 'уважаемый (мужчине)', ic: 'c_batono', tags: T },
  kalbatono: { ka: 'ქალბატონო', ru: 'уважаемая (женщине)', ic: 'c_kalbatono', tags: T },
  batonoGiorgi: { ka: 'ბატონო გიორგი', ru: 'уважаемый Гиорги', ic: 'c_giorgi', tags: T },
  kalbatonoElene: { ka: 'ქალბატონო ელენე', ru: 'уважаемая Элене', ic: 'c_elene', tags: T },
  mzareuli: { ka: 'მზარეული', ru: 'повар', ic: 'n_cook', tags: T },
  ekimad: { ka: 'ექიმად მუშაობს', ru: 'работает врачом', ic: 'j_doctor', tags: T },
  mastsavleblad: { ka: 'მასწავლებლად მუშაობს', ru: 'работает учителем', ic: 'j_teacher', tags: T },
  mzareulad: { ka: 'მზარეულად მუშაობს', ru: 'работает поваром', ic: 'j_cook', tags: T },
  // ── часть II: где кот ──
  tableUnder: { ka: 'მაგიდის ქვეშ', ru: 'под столом', ic: 'p_table_under', tags: T },
  tableOver: { ka: 'მაგიდის თავზე', ru: 'над столом', ic: 'p_table_over', tags: T },
  doorOver: { ka: 'კარის თავზე', ru: 'над дверью', ic: 'p_door_over', tags: T },
  tree: { ka: 'ხე', ru: 'дерево', ic: 'tree', tags: T },
  treeUnder: { ka: 'ხის ქვეშ', ru: 'под деревом', ic: 'p_tree_under', tags: T },
  carUnder: { ka: 'მანქანის ქვეშ', ru: 'под машиной', ic: 'p_car_under', tags: T },
  stairsUnder: { ka: 'კიბის ქვეშ', ru: 'под лестницей', ic: 'p_stairs_under', tags: T },
  trees: { ka: 'ორ ხეს შორის', ru: 'между двумя деревьями', ic: 'p_trees', tags: T },
  chairs: { ka: 'ორ სკამს შორის', ru: 'между двумя стульями', ic: 'p_chairs', tags: T },
  treeHouse: { ka: 'ხესა და სახლს შორის', ru: 'между деревом и домом', ic: 'p_tree_house', tags: T },
  toHouse: { ka: 'სახლისკენ', ru: 'к дому', ic: 'g_house', tags: T },
  toTree: { ka: 'ხისკენ', ru: 'к дереву', ic: 'g_tree', tags: T },
  toDoor: { ka: 'კარისკენ', ru: 'к двери', ic: 'g_door', tags: T },
  ranDoor: { ka: 'ის გაიქცა კარისკენ', ru: 'он побежал к двери', ic: 'ran_door', tags: T },
  windowOver: { ka: 'ფანჯრის თავზე', ru: 'над окном', ic: 'p_window_over', tags: T },
  toStairs: { ka: 'კიბისკენ', ru: 'к лестнице', ic: 'g_stairs', tags: T },
  catCar: { ka: 'კატა მანქანის ქვეშაა', ru: 'кот под машиной', ic: 'cat_car', tags: T },
  // ── часть III: этот или тот; о ком ──
  whoDid: { ka: 'ეს ვინ გააკეთა?', ru: 'кто это сделал?', ic: 'who_did', tags: T },
  aman: { ka: 'ამან', ru: 'этот (сделал)', ic: 'aman', tags: T },
  iman: { ka: 'იმან', ru: 'тот (сделал)', ic: 'iman', tags: T },
  amanAte: { ka: 'ამან შეჭამა', ru: 'этот съел', ic: 'a_khach', tags: T },
  broke: { ka: 'გატეხა', ru: 'разбил', ic: 'broke', tags: T },
  imanDrank: { ka: 'იმან დალია', ru: 'тот выпил', ic: 'i_cup', tags: T }, // ⚑п
  amanTook: { ka: 'ამან აიღო', ru: 'этот взял', ic: 'a_key', tags: T },
  whoCoffee: { ka: 'ვინ დალია ჩემი ყავა?', ru: 'кто выпил мой кофе?', ic: 'my_coffee', tags: T },
  aboutCat: { ka: 'კატის შესახებ', ru: 'о коте', ic: 'about_cat', tags: T },
  aboutWhat: { ka: 'რის შესახებ საუბრობს ის?', ru: 'о чём он говорит?', ic: 'about_what', tags: T },
  aboutGeorgia: { ka: 'ეს არის წიგნი საქართველოს შესახებ', ru: 'это книга о Грузии', ic: 'about_ge', tags: T },
  aboutHer: { ka: 'მე ყველაფერი ვიცი მის შესახებ', ru: 'я знаю о нём всё', ic: 'about_her', tags: T },
  mdzgholad: { ka: 'მძღოლად მუშაობს', ru: 'работает водителем', ic: 'j_driver', tags: T },
  wolf: { ka: 'მგლად გადაიქცა', ru: 'превратился в волка', ic: 'wolf', tags: T },
  megobrebo: { ka: 'გამარჯობა, მეგობრებო!', ru: 'привет, друзья!', ic: 'c_friends', tags: T },
  tellCat: { ka: 'მომიყევი კატის შესახებ', ru: 'расскажи мне о коте', ic: 'tell_cat', tags: T }, // ⚑п
  // ── знакомое: чужие записи, заново не озвучиваем ──
  modiAk: { ka: 'მოდი აქ', ru: 'иди сюда', ic: 'come', a: 'plans-requests:modiAk' },
  ekimi: { ka: 'ექიმი', ru: 'врач', ic: 'n_doctor', a: 'plans-doctor:eqimi' },
}

/** Фразы: только звучат (игры, истории) — без своей картинки. */
const PHRASES: Record<string, PhraseData> = {
  // имена и слова, которые зовут без хвостика; «дружище» отдельно
  bebiav: { ka: 'ბებია!', ru: 'бабушка!' },
  gogov: { ka: 'გოგო!', ru: 'девочка!' },
  katso: { ka: 'კაცო!', ru: 'дружище!' },
  chairUnder: { ka: 'სკამის ქვეშ', ru: 'под стулом' },
  toTable: { ka: 'მაგიდისკენ', ru: 'к столу' },
  toCar: { ka: 'მანქანისკენ', ru: 'к машине' },
  // этот / тот + дело (⚑п — образцы «ამან შეჭამა», «ამან აიღო», «იმან დაწერა»)
  imanAte: { ka: 'იმან შეჭამა', ru: 'тот съел' }, // ⚑п
  amanDrank: { ka: 'ამან დალია', ru: 'этот выпил' }, // ⚑п
  imanTook: { ka: 'იმან აიღო', ru: 'тот взял' }, // ⚑п
  amanBroke: { ka: 'ამან გატეხა', ru: 'этот разбил' }, // ⚑п
  imanBroke: { ka: 'იმან გატეხა', ru: 'тот разбил' }, // ⚑п
  whoGlass: { ka: 'ვინ გატეხა მინა?', ru: 'кто разбил стекло?' },
  catWhere: { ka: 'კატა სად წავიდა?', ru: 'куда ушёл кот?' }, // ⚑п
  whoIsHe: { ka: 'ვინ არის ის?', ru: 'кто он?' },
}

/** Вопросы финала: разговор по-грузински, ответ собирается плитками. */
const QUESTIONS: QuestionData[] = [
  { ka: '', ru: 'Врач стоит на балконе. Позови: «доктор, иди сюда»', answer: ['ექიმო', 'მოდი', 'აქ'], traps: ['ექიმი', 'ექიმად'] },
  { ka: 'ვინ არის ის?', ru: 'кто он? (сосед в белом колпаке, с половником)', audio: 'whoIsHe', answer: ['მზარეულად', 'მუშაობს'], traps: ['მზარეული', 'ექიმად'] },
  { ka: 'კატა სად წავიდა?', ru: 'куда ушёл кот? (он побежал к двери)', audio: 'catWhere', answer: ['ის', 'გაიქცა', 'კარისკენ'], traps: ['კარი', 'სახლისკენ'] },
  { ka: '', ru: 'Нино ищет кота. Скажи: кот под машиной', answer: ['კატა', 'მანქანის', 'ქვეშაა'], traps: ['თავზე', 'შორის'] },
  { ka: 'ვინ დალია ჩემი ყავა?', ru: 'кто выпил мой кофе? (вон тот, дальний)', audio: 'whoCoffee', answer: ['იმან', 'დალია'], traps: ['ამან', 'შეჭამა'] },
  { ka: 'რის შესახებ საუბრობს ის?', ru: 'о чём он говорит? (о коте)', audio: 'aboutWhat', answer: ['კატის', 'შესახებ'], traps: ['კატა', 'შორის'] },
  { ka: '', ru: 'Гиорги спускается к столу. Обратись вежливо: «уважаемый Гиорги»', answer: ['ბატონო', 'გიორგი'], traps: ['ქალბატონო', 'ბატონი'] },
]

export const DATA: ModuleData = { id: 'plans-yard', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Данные модуля для разминок. */
export const PLANS_YARD_DATA = DATA
