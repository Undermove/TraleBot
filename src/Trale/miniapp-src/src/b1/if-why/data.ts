// Данные модуля «Потому что и чтобы»: слова, фразы, цепочки, темы спора, вопросы финала и тексты записей. Только данные —
// ни DOM, ни набора: этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs if-why).
// Грузинский — только копией из таблицы 17.9 плана B1 (строки ✔, ✔¹, ✔п) с учётом «Проверки 20.12»
// (ka-check-b1/17.9.tsv: вместо «почему нет?» — «почему бы и нет?» (რატომაც არა?), Tatoeba #8464108) и из файлов репозитория (material.json
// соседних модулей, verbs.json, Tatoeba из столбца источников). Снимок — material.json рядом: тест сверяет каждую строку.
// ⚑ — фраза собрана из проверенных кусков (список — material.json, compose): «потому что» / «поэтому» между двумя
// готовыми половинками. Голоса: Бомбора — он (bombora), кот — cat, Нино — по умолчанию.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const B = 'bombora' as const, C = 'cat' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Потому что ──
  ratom: { ka: 'რატომ?', ru: 'почему?', ic: 'q_why', voice: C, tags: ['why'] }, // ✔ (before-child)
  imitom_rom: { ka: 'იმიტომ, რომ', ru: 'потому что', ic: 'because', voice: B, tags: ['why'] }, // ✔
  radgan: { ka: 'რადგან', ru: 'так как', ic: 'since', voice: B }, // ✔ — только узнаванием
  amitom: { ka: 'ამიტომ', ru: 'поэтому', ic: 'so', voice: B, tags: ['why'] }, // ✔
  tsiva_amitom: { ka: 'ცივა, ამიტომ', ru: 'холодно, поэтому', ic: 'cold_so', voice: B }, // ✔п
  p_cold_home: { ka: 'დღეს ცივა, ამიტომ სახლში ვართ.', ru: 'сегодня холодно, поэтому мы дома', ic: 'home_cold' }, // ✔п (17.10)
  p_kind: { ka: 'ის ყველას უყვარდა, იმიტომ რომ ის კეთილია', ru: 'его все любили, потому что он добрый', ic: 'kind' }, // ✔¹ Tatoeba #8457265
  martali_khar: { ka: 'მართალი ხარ', ru: 'ты прав', ic: 'agree', voice: B, tags: ['why'] }, // ✔¹
  vetankhmebi: { ka: 'ვეთანხმები', ru: 'согласен', ic: 'agree2', voice: B }, // ✔¹
  ar_vetankhmebi: { ka: 'არ ვეთანხმები', ru: 'не согласен', ic: 'disagree', voice: B }, // ✔¹
  ki_magram: { ka: 'კი, მაგრამ', ru: 'да, но', ic: 'yesbut', voice: B }, // ✔¹
  tumca: { ka: 'თუმცა', ru: 'хотя', ic: 'tumca', voice: B }, // ✔
  mainc: { ka: 'მაინც', ru: 'всё равно', ic: 'stubborn', voice: C }, // ✔
  ra_tkma_unda: { ka: 'რა თქმა უნდა', ru: 'конечно', ic: 'ofcourse', voice: C }, // ✔
  ratomac_ara: { ka: 'რატომაც არა?', ru: 'почему бы и нет?', ic: 'whynot', voice: C }, // ✔¹ Tatoeba #8464108 (проверка 20.12)
  zustad: { ka: 'ზუსტად', ru: 'точно', ic: 'exact', voice: C }, // ✔
  // ── часть II. Чтобы ──
  rom: { ka: 'რომ', ru: 'чтобы; что', ic: 'target', tags: ['why'] }, // ✔
  tsaval: { ka: 'წავალ', ru: 'я пойду', ic: 'go_will', voice: B }, // ✔ verbs.json: «идёт» · future
  tsavide: { ka: 'წავიდე', ru: '(чтобы) я пошёл', ic: 'go_to', voice: B }, // ✔ verbs.json: «идёт» · optative
  p_came_see: { ka: 'მოვედი, რომ გნახო', ru: 'я пришёл, чтобы тебя увидеть', ic: 'came_see', voice: B, tags: ['why'] }, // ✔¹
  p_learn_talk: { ka: 'ქართულს ვსწავლობ, რომ ქართველებს ვესაუბრო', ru: 'учу грузинский, чтобы говорить с грузинами', ic: 'talk', voice: B }, // ✔¹
  p_window_air: { ka: 'ფანჯარა გავაღე, რომ ჰაერი შემოვიდეს', ru: 'я открыл окно, чтобы зашёл воздух', ic: 'air', voice: B }, // ✔¹
  p_book: { ka: 'ვიყიდე ქართული წიგნი, რომ ვისწავლო', ru: 'я купил грузинскую книгу, чтобы учиться', ic: 'ka_book', voice: B }, // ✔¹
  p_early: { ka: 'ადრე დავწექი, რომ ადრე ავდგე', ru: 'я рано лёг, чтобы рано встать', ic: 'early', voice: B }, // ✔¹
  p_call_tell: { ka: 'დამირეკე, რომ გითხრა', ru: 'позвони мне, чтобы я тебе сказал', ic: 'call', voice: B }, // ✔¹
  p_quiet: { ka: 'ჩუმად ვიყავი, რომ არ გაეღვიძა', ru: 'я был тихим, чтобы он не проснулся', ic: 'quiet', voice: B }, // ✔¹ — только на слух
  p_town_jacket: { ka: 'ხვალ ქალაქში წავალ, რომ ქურთუკი ვიყიდო.', ru: 'завтра поеду в город, чтобы купить куртку', ic: 'shop_jacket', voice: B }, // ✔п (17.10)
  p_grandma: { ka: 'მოვედი, რომ ბებია ვნახო.', ru: 'я приехал, чтобы увидеть бабушку', ic: 'grandma', voice: B }, // ✔п (17.10)
  // ── часть III. Я думаю, что… ──
  vpikrob_rom: { ka: 'ვფიქრობ, რომ', ru: 'я думаю, что', ic: 'think', voice: B, tags: ['why'] }, // ✔
  mgoni: { ka: 'მგონი', ru: 'по-моему, кажется', ic: 'mgoni', voice: B }, // ✔
  albat: { ka: 'ალბათ', ru: 'наверное', ic: 'maybe', voice: B }, // ✔
  vitsi_rom: { ka: 'ვიცი, რომ', ru: 'я знаю, что', ic: 'know', voice: B }, // ✔
  p_knew: { ka: 'მე ვიცოდი, რომ ეს შეცდომაა', ru: 'я знал, что это ошибка', ic: 'oops', voice: B }, // ✔¹ Tatoeba #8481009
  p_didnt_know: { ka: 'არ ვიცოდი, რომ კატა გყავდა', ru: 'я не знал, что у тебя есть кот', ic: 'surprise_cat' }, // ✔¹ Tatoeba #12946212
  p_thought_alone: { ka: 'მე ვფიქრობდი, რომ აქ მარტო ვარ', ru: 'я думал, что я здесь один', ic: 'alone', voice: C }, // ✔¹ Tatoeba #8464898
  romelits: { ka: 'რომელიც', ru: 'который', ic: 'which' }, // ✔
  p_chicken: { ka: 'ქათამი შევჭამე, რომელიც მაცივარში იყო.', ru: 'я съел курицу, которая была в холодильнике', ic: 'fridge_empty', voice: C }, // ✔¹ Tatoeba #12293379
  sadats: { ka: 'სადაც', ru: 'где (который)', ic: 'where_pin' }, // ✔
  p_house: { ka: 'ეს ის სახლია, სადაც ბავშვობაში ვცხოვრობდი.', ru: 'это тот дом, где я жил в детстве', ic: 'old_house', voice: B }, // ✔¹ Tatoeba #10854427
  is_rats: { ka: 'ის, რაც', ru: 'то, что', ic: 'thing' }, // ✔
  p_advised: { ka: 'გავაკეთე ის, რაც მირჩიეს', ru: 'я сделал то, что мне посоветовали', ic: 'advice', voice: B }, // ✔¹
  p_got: { ka: 'მან მიიღო ის, რაც უნდოდა.', ru: 'он получил то, что хотел', ic: 'cat_fish' }, // ✔ Tatoeba #8491240
  p_smart: { ka: 'ვიცი რომ ჭკვიანი ხარ.', ru: 'я знаю, что ты умный', ic: 'smart', voice: C }, // ✔¹ Tatoeba #12914185

  // ── половинки для цепочек и спора: каждая — кусок проверенной фразы или своя строка материала ──
  c_open: { ka: 'ფანჯარა გავაღე', ru: 'я открыл окно', ic: 'win_open', voice: B },
  c_close: { ka: 'ფანჯარა დახურე', ru: 'закрой окно', ic: 'win_close', a: 'like-feel:p_close' },
  c_home: { ka: 'სახლში ვართ', ru: 'мы дома', ic: 'home', voice: B },
  c_jacket: { ka: 'ქურთუკი ჩაიცვი', ru: 'надень куртку', ic: 'jacket' },
  c_sleep: { ka: 'მინდა დავიძინო', ru: 'хочу лечь спать', ic: 'pillow', a: 'like-feel:p_want_sleep', voice: B },
  c_khach: { ka: 'ხაჭაპურს ვჭამ', ru: 'ем хачапури', ic: 'khach', a: 'md:khach' },
  c_cheese: { ka: 'კატამ ყველი შეჭამა', ru: 'кот съел сыр', ic: 'catcheese' },
  c_learn: { ka: 'ქართულს ვსწავლობ', ru: 'учу грузинский', ic: 'ka_book', voice: B },
  c_book: { ka: 'ვიყიდე ქართული წიგნი', ru: 'я купил грузинскую книгу', ic: 'ka_book', voice: B },
  c_early: { ka: 'ადრე დავწექი', ru: 'я рано лёг', ic: 'early', voice: B },
  c_came: { ka: 'მოვედი', ru: 'я пришёл', ic: 'came_see', voice: B },
  c_town: { ka: 'ხვალ ქალაქში წავალ', ru: 'завтра поеду в город', ic: 'shop_jacket', voice: B },
  c_call: { ka: 'დამირეკე', ru: 'позвони мне', ic: 'call' },
  // состояния (записи — из «Как ты?»)
  st_hot: { ka: 'მცხელა', ru: 'мне жарко', ic: 'f_hot', a: 'like-feel:mtskhela' },
  st_cold: { ka: 'მცივა', ru: 'мне холодно', ic: 'f_cold', a: 'like-feel:mtsiva' },
  st_tired: { ka: 'დავიღალე', ru: 'я устал', ic: 'f_tired', a: 'like-feel:davighale' },
  st_hungry: { ka: 'მშია', ru: 'я голоден', ic: 'f_hungry', a: 'like-feel:mshia' },
  st_coldout: { ka: 'ცივა', ru: 'холодно', ic: 'out_cold', a: 'like-feel:tsiva' },
  st_hotout: { ka: 'ცხელა', ru: 'жарко', ic: 'out_hot', a: 'like-feel:tskhela' },
  st_he_hungry: { ka: 'შია', ru: 'он голоден', ic: 'cat_hungry', a: 'like-feel:shia' },
  st_tasty: { ka: 'გემრიელია', ru: 'вкусно', ic: 'yum', a: 'past-weekend:gemrielia' },
  // доводы: «потому что …» (⚑ — «იმიტომ, რომ» + проверенное слово) и «чтобы …» (вторые половинки проверенных фраз)
  r_hot: { ka: 'იმიტომ, რომ მცხელა', ru: 'потому что мне жарко', ic: 'f_hot', voice: B },
  r_cold: { ka: 'იმიტომ, რომ მცივა', ru: 'потому что мне холодно', ic: 'f_cold', voice: B },
  r_tired: { ka: 'იმიტომ, რომ დავიღალე', ru: 'потому что я устал', ic: 'f_tired', voice: B },
  r_hungry: { ka: 'იმიტომ, რომ მშია', ru: 'потому что я голоден', ic: 'f_hungry', voice: B },
  r_coldout: { ka: 'იმიტომ, რომ ცივა', ru: 'потому что холодно', ic: 'out_cold', voice: B },
  r_tasty: { ka: 'იმიტომ, რომ გემრიელია', ru: 'потому что вкусно', ic: 'yum', voice: B },
  pu_air: { ka: 'რომ ჰაერი შემოვიდეს', ru: 'чтобы зашёл воздух', ic: 'air', voice: B },
  pu_talk: { ka: 'რომ ქართველებს ვესაუბრო', ru: 'чтобы говорить с грузинами', ic: 'talk', voice: B },
  pu_learn: { ka: 'რომ ვისწავლო', ru: 'чтобы учиться', ic: 'ka_book', voice: B },
  pu_up: { ka: 'რომ ადრე ავდგე', ru: 'чтобы рано встать', ic: 'early', voice: B },
  pu_see: { ka: 'რომ გნახო', ru: 'чтобы тебя увидеть', ic: 'came_see', voice: B },
  pu_tell: { ka: 'რომ გითხრა', ru: 'чтобы я тебе сказал', ic: 'call', voice: B },
  pu_jacket: { ka: 'რომ ქურთუკი ვიყიდო', ru: 'чтобы купить куртку', ic: 'shop_jacket', voice: B },
  pu_grandma: { ka: 'რომ ბებია ვნახო', ru: 'чтобы увидеть бабушку', ic: 'grandma', voice: B },
  // утверждения кота в споре
  cl_fish: { ka: 'კატას თევზი უყვარს', ru: 'кот любит рыбу', ic: 'cat_fish', a: 'like-taste:katas_tevzi_uqvars' },
  cl_hot: { ka: 'აქ ძალიან ცხელა', ru: 'здесь очень жарко', ic: 'out_room_hot', voice: C }, // ✔ (like-feel)
  cl_cold: { ka: 'დღეს ცივა', ru: 'сегодня холодно', ic: 'out_cold', voice: C },
  cl_door: { ka: 'მე ვფიქრობ, რომ ეს კარი დაკეტილია.', ru: 'я думаю, что эта дверь заперта', ic: 'door_locked', voice: C }, // ✔¹ Tatoeba #8483303
  cl_cheese: { ka: 'კატამ ყველი შეჭამა.', ru: 'кот съел сыр', ic: 'catcheese', voice: C }, // ✔¹ (Lessons/GeorgianPastWho)
}

// Целые фразы для записи: цепочки целиком (их слушают в «Цепочке» на слух и после того, как домино упало) и истории-реплики.
const PHRASES: Record<string, PhraseData> = {
  // потому что (⚑ — две проверенные половинки через «იმიტომ, რომ»)
  ch_b_hot: { ka: 'ფანჯარა გავაღე, იმიტომ, რომ მცხელა.', ru: 'Я открыл окно, потому что мне жарко.', voice: B },
  ch_b_cold: { ka: 'ფანჯარა დახურე, იმიტომ, რომ მცივა.', ru: 'Закрой окно, потому что мне холодно.', voice: B },
  ch_b_sleep: { ka: 'მინდა დავიძინო, იმიტომ, რომ დავიღალე.', ru: 'Хочу лечь спать, потому что я устал.', voice: B },
  ch_b_home: { ka: 'სახლში ვართ, იმიტომ, რომ ცივა.', ru: 'Мы дома, потому что холодно.' },
  ch_b_cheese: { ka: 'კატამ ყველი შეჭამა, იმიტომ, რომ შია.', ru: 'Кот съел сыр, потому что он голоден.' },
  // поэтому (⚑, кроме «დღეს ცივა, ამიტომ სახლში ვართ.» — она целиком из таблицы)
  ch_s_jacket: { ka: 'ცივა, ამიტომ ქურთუკი ჩაიცვი.', ru: 'Холодно, поэтому надень куртку.' },
  ch_s_open: { ka: 'მცხელა, ამიტომ ფანჯარა გავაღე.', ru: 'Мне жарко, поэтому я открыл окно.', voice: B },
  ch_s_sleep: { ka: 'დავიღალე, ამიტომ მინდა დავიძინო.', ru: 'Я устал, поэтому хочу лечь спать.', voice: B },
  ch_s_khach: { ka: 'მშია, ამიტომ ხაჭაპურს ვჭამ.', ru: 'Я голоден, поэтому ем хачапури.', voice: B },
  // два звена (⚑)
  ch_l_town: { ka: 'დღეს ცივა, ამიტომ ხვალ ქალაქში წავალ, რომ ქურთუკი ვიყიდო.', ru: 'Сегодня холодно, поэтому завтра поеду в город, чтобы купить куртку.', voice: B },
  ch_l_air: { ka: 'მცხელა, ამიტომ ფანჯარა გავაღე, რომ ჰაერი შემოვიდეს.', ru: 'Мне жарко, поэтому я открыл окно, чтобы зашёл воздух.', voice: B },
  ch_l_early: { ka: 'დავიღალე, ამიტომ ადრე დავწექი, რომ ადრე ავდგე.', ru: 'Я устал, поэтому рано лёг, чтобы рано встать.', voice: B },
  // я думаю / знаю, что… (целиком из Tatoeba)
  ch_th_mistake: { ka: 'მე ვიცოდი, რომ ეს შეცდომაა.', ru: 'Я знал, что это ошибка.', voice: B },
  // который, где, то, что (целиком из таблицы и Tatoeba)
  ch_w_key: { ka: 'აი გასაღები, რომელსაც მე ვეძებდი.', ru: 'Вот ключ, который я искал.', voice: B }, // ✔ Tatoeba #8979374
  ch_w_older: { ka: 'ლაპარაკობს ის, ვინც უფროსია', ru: 'Говорит тот, кто старше.' }, // ✔¹
  // кот: «почему?» и мир в конце спора — свои записи голосом кота нужны только этим словам (остальные — в WORDS)
  madloba: { ka: 'მადლობა', ru: 'спасибо', a: 'like-feel:madloba', voice: B },
  // письмо Бомборы коту (урок 14): каждая строка — целиком из таблицы
  letter1: { ka: 'ვიცი რომ ჭკვიანი ხარ.', ru: 'Я знаю, что ты умный.', a: 'p_smart' },
  letter2: { ka: 'კატას თევზი უყვარს.', ru: 'Коты любят рыбу.', a: 'like-taste:katas_tevzi_uqvars' },
  letter3: { ka: 'დამირეკე, რომ გითხრა.', ru: 'Позвони мне, я тебе кое-что скажу.', a: 'p_call_tell' },
  letter4: { ka: 'ხვალ ქალაქში წავალ, რომ ქურთუკი ვიყიდო.', ru: 'Завтра поеду в город, чтобы купить куртку.', a: 'p_town_jacket' },
  letter5: { ka: 'გავაკეთე ის, რაც მირჩიეს.', ru: 'Я сделал то, что мне посоветовали.', a: 'p_advised' },
  letter6: { ka: 'ყველაფერი კარგად იქნება.', ru: 'Всё будет хорошо.', a: 'like-feel:qvelaperi' },
}

/* ═════════ «Цепочка»: костяшки по порядку. Половинки — копией из данных выше ═════════ */
export type Glue = 'because' | 'so' | 'to' | 'that' | 'which'
export interface ChainDef {
  id: string
  /** Костяшки по порядку (тексты — без запятых; запятые расставляет запись целиком). */
  parts: string[]
  glue: Glue
  ru: string
  /** Запись фразы целиком. */
  a: string
  /** Костяшка-обманка: не та половинка по смыслу или не та форма. */
  decoy?: string[]
}
const ka = (k: string) => (WORDS[k] ?? PHRASES[k]).ka
export const CHAINS: ChainDef[] = [
  // потому что
  { id: 'b_hot', parts: [ka('c_open'), 'იმიტომ, რომ', ka('st_hot')], glue: 'because', ru: 'Я открыл окно, потому что мне жарко', a: 'ch_b_hot', decoy: [ka('st_cold')] },
  { id: 'b_cold', parts: [ka('c_close'), 'იმიტომ, რომ', ka('st_cold')], glue: 'because', ru: 'Закрой окно, потому что мне холодно', a: 'ch_b_cold', decoy: [ka('st_hot')] },
  { id: 'b_kind', parts: ['ის ყველას უყვარდა', 'იმიტომ რომ', 'ის კეთილია'], glue: 'because', ru: 'Его все любили, потому что он добрый', a: 'p_kind' },
  { id: 'b_sleep', parts: [ka('c_sleep'), 'იმიტომ, რომ', ka('st_tired')], glue: 'because', ru: 'Хочу лечь спать, потому что я устал', a: 'ch_b_sleep', decoy: [ka('st_hungry')] },
  { id: 'b_home', parts: [ka('c_home'), 'იმიტომ, რომ', ka('st_coldout')], glue: 'because', ru: 'Мы дома, потому что холодно', a: 'ch_b_home', decoy: [ka('st_hotout')] },
  { id: 'b_cheese', parts: [ka('c_cheese'), 'იმიტომ, რომ', ka('st_he_hungry')], glue: 'because', ru: 'Кот съел сыр, потому что он голоден', a: 'ch_b_cheese', decoy: [ka('st_tired')] },
  // поэтому
  { id: 's_jacket', parts: [ka('st_coldout'), 'ამიტომ', ka('c_jacket')], glue: 'so', ru: 'Холодно, поэтому надень куртку', a: 'ch_s_jacket', decoy: [ka('c_open')] },
  { id: 's_home', parts: ['დღეს ცივა', 'ამიტომ', ka('c_home')], glue: 'so', ru: 'Сегодня холодно, поэтому мы дома', a: 'p_cold_home' },
  { id: 's_open', parts: [ka('st_hot'), 'ამიტომ', ka('c_open')], glue: 'so', ru: 'Мне жарко, поэтому я открыл окно', a: 'ch_s_open', decoy: [ka('c_jacket')] },
  { id: 's_sleep', parts: [ka('st_tired'), 'ამიტომ', ka('c_sleep')], glue: 'so', ru: 'Я устал, поэтому хочу лечь спать', a: 'ch_s_sleep', decoy: [ka('c_khach')] },
  { id: 's_khach', parts: [ka('st_hungry'), 'ამიტომ', ka('c_khach')], glue: 'so', ru: 'Я голоден, поэтому ем хачапури', a: 'ch_s_khach', decoy: [ka('c_sleep')] },
  // чтобы (целиком из таблицы); обманка — «чтобы» из другой фразы или форма «пойду / куплю» вместо «чтобы пошёл / купил»
  { id: 't_see', parts: [ka('c_came'), 'რომ', 'გნახო'], glue: 'to', ru: 'Я пришёл, чтобы тебя увидеть', a: 'p_came_see', decoy: ['ვისწავლო'] },
  { id: 't_talk', parts: [ka('c_learn'), 'რომ', 'ქართველებს ვესაუბრო'], glue: 'to', ru: 'Учу грузинский, чтобы говорить с грузинами', a: 'p_learn_talk', decoy: ['ჰაერი შემოვიდეს'] },
  { id: 't_air', parts: [ka('c_open'), 'რომ', 'ჰაერი შემოვიდეს'], glue: 'to', ru: 'Я открыл окно, чтобы зашёл воздух', a: 'p_window_air', decoy: ['ადრე ავდგე'] },
  { id: 't_book', parts: [ka('c_book'), 'რომ', 'ვისწავლო'], glue: 'to', ru: 'Я купил грузинскую книгу, чтобы учиться', a: 'p_book', decoy: ['გნახო'] },
  { id: 't_early', parts: [ka('c_early'), 'რომ', 'ადრე ავდგე'], glue: 'to', ru: 'Я рано лёг, чтобы рано встать', a: 'p_early', decoy: ['ჰაერი შემოვიდეს'] },
  { id: 't_tell', parts: [ka('c_call'), 'რომ', 'გითხრა'], glue: 'to', ru: 'Позвони мне, чтобы я тебе сказал', a: 'p_call_tell', decoy: ['ვისწავლო'] },
  { id: 't_jacket', parts: [ka('c_town'), 'რომ', 'ქურთუკი ვიყიდო'], glue: 'to', ru: 'Завтра поеду в город, чтобы купить куртку', a: 'p_town_jacket', decoy: ['ქურთუკი ვიყიდი'] },
  { id: 't_grandma', parts: [ka('c_came'), 'რომ', 'ბებია ვნახო'], glue: 'to', ru: 'Я приехал, чтобы увидеть бабушку', a: 'p_grandma', decoy: ['ადრე ავდგე'] },
  // два звена: поэтому … чтобы …
  { id: 'l_town', parts: ['დღეს ცივა', 'ამიტომ', ka('c_town'), 'რომ', 'ქურთუკი ვიყიდო'], glue: 'so', ru: 'Сегодня холодно, поэтому завтра поеду в город, чтобы купить куртку', a: 'ch_l_town', decoy: ['ქურთუკი ვიყიდი'] },
  { id: 'l_air', parts: [ka('st_hot'), 'ამიტომ', ka('c_open'), 'რომ', 'ჰაერი შემოვიდეს'], glue: 'so', ru: 'Мне жарко, поэтому я открыл окно, чтобы зашёл воздух', a: 'ch_l_air', decoy: [ka('st_cold')] },
  { id: 'l_early', parts: [ka('st_tired'), 'ამიტომ', ka('c_early'), 'რომ', 'ადრე ავდგე'], glue: 'so', ru: 'Я устал, поэтому рано лёг, чтобы рано встать', a: 'ch_l_early', decoy: ['გნახო'] },
  // я думаю / знаю, что…
  { id: 'th_door', parts: ['მე ვფიქრობ', 'რომ', 'ეს კარი დაკეტილია'], glue: 'that', ru: 'Я думаю, что эта дверь заперта', a: 'cl_door', decoy: ['ჭკვიანი ხარ'] },
  { id: 'th_mistake', parts: ['მე ვიცოდი', 'რომ', 'ეს შეცდომაა'], glue: 'that', ru: 'Я знал, что это ошибка', a: 'ch_th_mistake', decoy: ['აქ მარტო ვარ'] },
  { id: 'th_cat', parts: ['არ ვიცოდი', 'რომ', 'კატა გყავდა'], glue: 'that', ru: 'Я не знал, что у тебя есть кот', a: 'p_didnt_know', decoy: ['ეს შეცდომაა'] },
  { id: 'th_alone', parts: ['მე ვფიქრობდი', 'რომ', 'აქ მარტო ვარ'], glue: 'that', ru: 'Я думал, что я здесь один', a: 'p_thought_alone', decoy: ['კატა გყავდა'] },
  { id: 'th_smart', parts: ['ვიცი', 'რომ', 'ჭკვიანი ხარ'], glue: 'that', ru: 'Я знаю, что ты умный', a: 'p_smart', decoy: ['ეს შეცდომაა'] },
  // который, где, то, что, тот, кто
  { id: 'w_chicken', parts: ['ქათამი შევჭამე', 'რომელიც', 'მაცივარში იყო'], glue: 'which', ru: 'Я съел курицу, которая была в холодильнике', a: 'p_chicken', decoy: ['სადაც'] },
  { id: 'w_house', parts: ['ეს ის სახლია', 'სადაც', 'ბავშვობაში ვცხოვრობდი'], glue: 'which', ru: 'Это тот дом, где я жил в детстве', a: 'p_house', decoy: ['რომელიც'] },
  { id: 'w_key', parts: ['აი გასაღები', 'რომელსაც', 'მე ვეძებდი'], glue: 'which', ru: 'Вот ключ, который я искал', a: 'ch_w_key', decoy: ['სადაც'] },
  { id: 'w_advised', parts: ['გავაკეთე ის', 'რაც', 'მირჩიეს'], glue: 'which', ru: 'Я сделал то, что мне посоветовали', a: 'p_advised', decoy: ['სადაც'] },
  { id: 'w_got', parts: ['მან მიიღო ის', 'რაც', 'უნდოდა'], glue: 'which', ru: 'Он получил то, что хотел', a: 'p_got', decoy: ['რომელიც'] },
  { id: 'w_older', parts: ['ლაპარაკობს ის', 'ვინც', 'უფროსია'], glue: 'which', ru: 'Говорит тот, кто старше', a: 'ch_w_older', decoy: ['რაც'] },
]

/* ═════════ «Спор с котом»: темы ═════════ */
/** «Почему?»: Бомбора что-то делает (say), кот спрашивает რატომ?, ученик даёт довод (right) — а не обманку (bad). */
export interface WhyTopic { say: string; right: string[]; bad: string[]; part: 1 | 2 }
export const WHY: WhyTopic[] = [
  { say: 'c_open', right: ['r_hot'], bad: ['r_cold', 'r_hungry'], part: 1 },
  { say: 'c_close', right: ['r_cold'], bad: ['r_hot', 'r_tired'], part: 1 },
  { say: 'c_sleep', right: ['r_tired'], bad: ['r_hungry', 'r_hot'], part: 1 },
  { say: 'c_home', right: ['r_coldout'], bad: ['r_hot', 'r_tasty'], part: 1 },
  { say: 'c_khach', right: ['r_hungry', 'r_tasty'], bad: ['r_cold', 'r_tired'], part: 1 },
  { say: 'c_open', right: ['pu_air'], bad: ['pu_up', 'pu_learn'], part: 2 },
  { say: 'c_learn', right: ['pu_talk'], bad: ['pu_air', 'pu_up'], part: 2 },
  { say: 'c_book', right: ['pu_learn'], bad: ['pu_air', 'pu_tell'], part: 2 },
  { say: 'c_early', right: ['pu_up'], bad: ['pu_talk', 'pu_see'], part: 2 },
  { say: 'c_came', right: ['pu_see', 'pu_grandma'], bad: ['pu_up', 'pu_air'], part: 2 },
  { say: 'c_town', right: ['pu_jacket'], bad: ['pu_up', 'pu_learn'], part: 2 },
  { say: 'c_call', right: ['pu_tell'], bad: ['pu_air', 'pu_jacket'], part: 2 },
]
/** «Прав или нет»: кот что-то утверждает (claim), картинка показывает, как на самом деле (pic). */
export interface StanceTopic { claim: string; pic: string; truth: boolean; part: 1 | 3 }
export const STANCE: StanceTopic[] = [
  { claim: 'cl_fish', pic: 'cat_fish', truth: true, part: 1 },
  { claim: 'cl_hot', pic: 'snow_win', truth: false, part: 1 },
  { claim: 'cl_hot', pic: 'sun_win', truth: true, part: 1 },
  { claim: 'cl_cold', pic: 'snow_win', truth: true, part: 1 },
  { claim: 'cl_cold', pic: 'sun_win', truth: false, part: 1 },
  { claim: 'cl_cheese', pic: 'plate_empty', truth: true, part: 1 },
  { claim: 'cl_cheese', pic: 'plate_full', truth: false, part: 1 },
  { claim: 'cl_door', pic: 'door_locked', truth: true, part: 3 },
  { claim: 'cl_door', pic: 'door_open', truth: false, part: 3 },
  { claim: 'p_smart', pic: 'smart', truth: true, part: 3 },
]
/** Чем соглашаются и чем спорят (ключи слов). */
export const AGREE = ['martali_khar', 'vetankhmebi'], DISAGREE = ['ar_vetankhmebi', 'ki_magram']

/** «Чтобы»: после რომ — форма «чтобы», не «будет». Пары — копией из verbs.json (идёт, покупает, ест, пьёт, звонит). */
export const TO_FORM: Record<string, string> = { 'წავალ': 'წავიდე', 'ვიყიდი': 'ვიყიდო', 'შევჭამ': 'შევჭამო', 'დავლევ': 'დავლიო', 'დავრეკავ': 'დავრეკო' }

// Вопросы финала: верный ответ словами по порядку и ловушки.
const QUESTIONS: QuestionData[] = [
  { ka: 'რატომ?', ru: 'почему (ты открыл окно)?', audio: 'ratom', answer: ['იმიტომ,', 'რომ', 'მცხელა'], traps: ['ამიტომ', 'მცივა'] },
  { ka: 'რატომ?', ru: 'почему (ты учишь грузинский)?', audio: 'ratom', answer: ['რომ', 'ქართველებს', 'ვესაუბრო'], traps: ['ამიტომ', 'ვისწავლო'] },
  { ka: 'ვფიქრობ, რომ', ru: 'я думаю, что… (эта дверь заперта)', audio: 'vpikrob_rom', answer: ['ეს', 'კარი', 'დაკეტილია'], traps: ['ჭკვიანი', 'ხარ'] },
  { ka: 'ცივა, ამიტომ', ru: 'холодно, поэтому… (надень куртку)', audio: 'tsiva_amitom', answer: ['ქურთუკი', 'ჩაიცვი'], traps: ['ფანჯარა', 'გავაღე'] },
]

export const DATA: ModuleData = { id: 'if-why', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const IF_WHY_DATA = DATA
