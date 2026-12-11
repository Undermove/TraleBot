// Данные модуля «Сделай, пожалуйста»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs plans-requests).
// Грузинский — только копией из таблицы материала плана (раздел 16.5, снимок — material.json рядом) и файлов репозитория.
// Составные фразы «вещь + просьба» собраны здесь же из слов таблицы по образцам из неё (წყალი მომეცი, ყველი აიღე,
// ყველი მაგიდაზე დადე, კარი გააღე, ჩაი დალიე!) и все помечены ⚑ — покажут носителю.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

const T = ['requests']
/** Слова. Ключ — он же имя записи public/audio/plans-requests/<ключ>.m4a. ruA — «что?» по-русски (для перевода просьб). */
const WORDS: Record<string, Word> = {
  // часть I: иди сюда, дай мне, вежливо, садись
  modi: { ka: 'მოდი', ru: 'иди сюда', tags: T },
  tsadi: { ka: 'წადი', ru: 'иди, уходи', tags: T },
  modiAk: { ka: 'მოდი აქ!', ru: 'иди сюда!', ic: 'modi', tags: T },
  mometsi: { ka: 'მომეცი', ru: 'дай мне', tags: T },
  machvene: { ka: 'მაჩვენე', ru: 'покажи мне', tags: T },
  mitkhari: { ka: 'მითხარი', ru: 'скажи мне', tags: T },
  mometsit: { ka: 'მომეცით', ru: 'дайте мне', tags: T },
  machvenet: { ka: 'მაჩვენეთ', ru: 'покажите мне', tags: T },
  mitkharit: { ka: 'მითხარით', ru: 'скажите мне', tags: T },
  gtkhov: { ka: 'გთხოვ', ru: 'прошу тебя, пожалуйста', tags: T },
  gtkhovt: { ka: 'გთხოვთ', ru: 'прошу вас, пожалуйста', tags: T },
  dajeki: { ka: 'დაჯექი', ru: 'садись', tags: T },
  dajekit: { ka: 'დაჯექით', ru: 'садитесь', tags: T },
  daitsade: { ka: 'დაიცადე', ru: 'подожди', tags: T },
  mobrdzandit: { ka: 'მობრძანდით', ru: 'входите, добро пожаловать', tags: T },
  dabrdzandit: { ka: 'დაბრძანდით', ru: 'садитесь, пожалуйста', tags: T },
  // часть II: то же слово, что «ты сделал»
  dalie: { ka: 'დალიე', ru: 'выпей', tags: T },
  shechame: { ka: 'შეჭამე', ru: 'съешь', tags: T },
  gaakete: { ka: 'გააკეთე', ru: 'сделай', tags: T },
  aighe: { ka: 'აიღე', ru: 'возьми', tags: T },
  dade: { ka: 'დადე', ru: 'положи', tags: T },
  gaaghe: { ka: 'გააღე', ru: 'открой', tags: T },
  dakhure: { ka: 'დახურე', ru: 'закрой', tags: T },
  iqide: { ka: 'იყიდე', ru: 'купи', tags: T },
  dareke: { ka: 'დარეკე', ru: 'позвони', tags: T },
  moamzade: { ka: 'მოამზადე', ru: 'приготовь', tags: T },
  datsere: { ka: 'დაწერე', ru: 'напиши', tags: T },
  // вежливо — с თ
  aighet: { ka: 'აიღეთ', ru: 'возьмите', ic: 'aighe', tags: T },
  gaaghet: { ka: 'გააღეთ', ru: 'откройте', ic: 'gaaghe', tags: T },
  dakhuret: { ka: 'დახურეთ', ru: 'закройте', ic: 'dakhure', tags: T },
  modit: { ka: 'მოდით', ru: 'идите сюда', ic: 'modi', tags: T },
  tsadit: { ka: 'წადით', ru: 'идите', ic: 'tsadi', tags: T },
  // часть III: не надо, можно, давай
  nu: { ka: 'ნუ', ru: 'не (делай)', tags: T },
  nuCham: { ka: 'ნუ ჭამ', ru: 'не ешь', tags: T },
  nuTser: { ka: 'ნუ წერ', ru: 'не пиши', tags: T },
  nuMidikhar: { ka: 'ნუ მიდიხარ', ru: 'не уходи', tags: T },
  nuSvam: { ka: 'ნუ სვამ', ru: 'не пей', tags: T }, // ⚑
  sheidzleba: { ka: 'შეიძლება?', ru: 'можно?', tags: T },
  arSheidzleba: { ka: 'არ შეიძლება', ru: 'нельзя', tags: T },
  damekhmare: { ka: 'დამეხმარე', ru: 'помоги мне', tags: T },
  damekhmaret: { ka: 'დამეხმარეთ', ru: 'помогите мне', tags: T },
  modiQava: { ka: 'მოდი, ყავა დავლიოთ', ru: 'давай выпьем кофе', tags: T },
  kidevErtkhel: { ka: 'კიდევ ერთხელ', ru: 'ещё раз', tags: T },
  nela: { ka: 'ნელა', ru: 'медленно', tags: T },
  chkara: { ka: 'ჩქარა', ru: 'быстро', tags: T },
  // кухня: вещи и места
  kari: { ka: 'კარი', ru: 'дверь', ruA: 'дверь', tags: ['kitchen'] },
  panjara: { ka: 'ფანჯარა', ru: 'окно', ruA: 'окно', tags: ['kitchen'] },
  magida: { ka: 'მაგიდა', ru: 'стол', tags: ['kitchen'] },
  skami: { ka: 'სკამი', ru: 'стул', tags: ['kitchen'] },
  dana: { ka: 'დანა', ru: 'нож', ruA: 'нож', tags: ['kitchen'] },
  changali: { ka: 'ჩანგალი', ru: 'вилка', ruA: 'вилку', tags: ['kitchen'] },
  kovzi: { ka: 'კოვზი', ru: 'ложка', ruA: 'ложку', tags: ['kitchen'] },
  tepshi: { ka: 'თეფში', ru: 'тарелка', ruA: 'тарелку', tags: ['kitchen'] },
  marili: { ka: 'მარილი', ru: 'соль', ruA: 'соль', tags: ['kitchen'] },
  kvertskhi: { ka: 'კვერცხი', ru: 'яйцо', ruA: 'яйцо', tags: ['kitchen'] },
  karaki: { ka: 'კარაქი', ru: 'масло', ruA: 'масло', tags: ['kitchen'] },
  tsqali: { ka: 'წყალი', ru: 'вода', ruA: 'воду', ic: 'water', tags: ['kitchen'], a: 'city:f_water' },
  qveli: { ka: 'ყველი', ru: 'сыр', ruA: 'сыр', ic: 'cheese', tags: ['kitchen'], a: 'city:f_cheese' },
  // из «Кафе и рынка» (слова — из city/engine.ts)
  puri: { ka: 'პური', ru: 'хлеб', ruA: 'хлеб', ic: 'bread', a: 'city:f_bread' },
  chai: { ka: 'ჩაი', ru: 'чай', ruA: 'чай', ic: 'tea', a: 'city:f_tea' },
  qava: { ka: 'ყავა', ru: 'кофе', ruA: 'кофе', ic: 'coffee', a: 'city:f_coffee' },
  khach: { ka: 'ხაჭაპური', ru: 'хачапури', ruA: 'хачапури', ic: 'khach', a: 'city:f_khach' },
  // «я сделал» — ловушки рядом с просьбой
  avighe: { ka: 'ავიღე', ru: 'я взял', ic: 'aighe' },
  davlie: { ka: 'დავლიე', ru: 'я выпил', ic: 'dalie' },
  viqide: { ka: 'ვიყიდე', ru: 'я купил', ic: 'iqide' },
  tsavedi: { ka: 'წავედი', ru: 'я ушёл', ic: 'tsadi' },
}

/** Действия кухни: слово-просьба другу (w) и вежливо, с თ (p). Только те пары, что есть в таблице материала. */
export const VERBS: Record<string, { w: string; p?: string }> = {
  come: { w: 'modi', p: 'modit' }, go: { w: 'tsadi', p: 'tsadit' },
  give: { w: 'mometsi', p: 'mometsit' }, show: { w: 'machvene', p: 'machvenet' }, tell: { w: 'mitkhari', p: 'mitkharit' },
  sit: { w: 'dajeki', p: 'dajekit' }, wait: { w: 'daitsade' }, help: { w: 'damekhmare', p: 'damekhmaret' },
  drink: { w: 'dalie' }, eat: { w: 'shechame' }, make: { w: 'gaakete' },
  take: { w: 'aighe', p: 'aighet' }, put: { w: 'dade' }, open: { w: 'gaaghe', p: 'gaaghet' }, close: { w: 'dakhure', p: 'dakhuret' },
  buy: { w: 'iqide' }, call: { w: 'dareke' }, cook: { w: 'moamzade' },
  again: { w: 'kidevErtkhel' }, slow: { w: 'nela' }, fast: { w: 'chkara' },
  dontEat: { w: 'nuCham' }, dontDrink: { w: 'nuSvam' }, dontGo: { w: 'nuMidikhar' },
  // в гостях: входите, садитесь (вежливые слова хозяйки)
  enter: { w: 'mobrdzandit' }, sitP: { w: 'dabrdzandit' }, sitV: { w: 'dajekit' },
}
const RU_VERB: Record<string, [string, string]> = {
  give: ['дай мне', 'дайте мне'], show: ['покажи мне', 'покажите мне'], take: ['возьми', 'возьмите'], put: ['положи', 'положите'],
  open: ['открой', 'откройте'], close: ['закрой', 'закройте'], drink: ['выпей', 'выпейте'], eat: ['съешь', 'съешьте'],
}

export interface Ask { verb: string; thing?: string; place?: string }
const ka = (k: string) => WORDS[k].ka
const ON_TABLE = 'მაგიდაზე' // «на стол» — из образца таблицы მაგიდაზე დადე
/** Ключ записи просьбы: слово, если просьба из одного слова, иначе «действие_вещь[_table][_p]». */
export const askKey = (a: Ask, polite = false): string => {
  const v = VERBS[a.verb]
  if (!a.thing && !a.place) return polite && v.p ? v.p : v.w
  return [a.verb, a.thing, a.place].filter(Boolean).join('_') + (polite ? '_p' : '')
}
const askText = (a: Ask, polite = false): PhraseData => {
  const v = VERBS[a.verb], w = polite && v.p ? v.p : v.w
  const kaText = [a.thing ? ka(a.thing) : '', a.place === 'table' ? ON_TABLE : '', ka(w)].filter(Boolean).join(' ')
  const ru = [RU_VERB[a.verb][polite ? 1 : 0], a.thing ? String(WORDS[a.thing].ruA) : '', a.place === 'table' ? 'на стол' : ''].filter(Boolean).join(' ')
  return { ka: kaText, ru }
}

/** Просьбы «вещь + слово», которые звучат в кухне. Всё, чего нет в таблице целиком, — ⚑ (собрано по её образцам). */
export const ASKS: [Ask, boolean?][] = [
  // дай мне …: образец წყალი მომეცი ⚑
  [{ verb: 'give', thing: 'tsqali' }], [{ verb: 'give', thing: 'qveli' }], [{ verb: 'give', thing: 'marili' }], [{ verb: 'give', thing: 'dana' }], [{ verb: 'give', thing: 'kvertskhi' }],
  [{ verb: 'give', thing: 'tsqali' }, true], [{ verb: 'give', thing: 'qveli' }, true], [{ verb: 'give', thing: 'marili' }, true],
  // возьми …: образец ყველი აიღე ⚑
  [{ verb: 'take', thing: 'qveli' }], [{ verb: 'take', thing: 'kvertskhi' }], [{ verb: 'take', thing: 'tepshi' }], [{ verb: 'take', thing: 'karaki' }],
  [{ verb: 'take', thing: 'qveli' }, true], [{ verb: 'take', thing: 'tepshi' }, true],
  // положи на стол: образцы მაგიდაზე დადე ⚑, ყველი მაგიდაზე დადე ⚑
  [{ verb: 'put', place: 'table' }], [{ verb: 'put', thing: 'qveli', place: 'table' }], [{ verb: 'put', thing: 'kovzi', place: 'table' }],
  [{ verb: 'put', thing: 'kvertskhi', place: 'table' }], [{ verb: 'put', thing: 'tepshi', place: 'table' }],
  // открой и закрой: образцы კარი გააღე ⚑, ფანჯარა დახურე ⚑
  [{ verb: 'open', thing: 'kari' }], [{ verb: 'close', thing: 'kari' }], [{ verb: 'open', thing: 'panjara' }], [{ verb: 'close', thing: 'panjara' }],
  [{ verb: 'open', thing: 'kari' }, true], [{ verb: 'close', thing: 'panjara' }, true], [{ verb: 'open', thing: 'panjara' }, true],
  // выпей и съешь: образец ჩაი დალიე! ⚑
  [{ verb: 'drink', thing: 'chai' }], [{ verb: 'drink', thing: 'tsqali' }], [{ verb: 'drink', thing: 'qava' }],
  [{ verb: 'eat', thing: 'khach' }], [{ verb: 'eat', thing: 'puri' }],
]

/** Записка мамы (урок 14, раздел 9.6 плана): [запись, грузинский, перевод]. Все строки, кроме «спасибо», — ⚑. */
export const NOTE: [string, string, string][] = [
  ['note1', 'ნინო, პური იყიდე.', 'Нино, купи хлеб.'],
  ['note2', 'ყველი მაგიდაზე დადე.', 'Сыр положи на стол.'],
  ['note3', 'ფანჯარა დახურე.', 'Закрой окно.'],
  ['note4', 'ხაჭაპურს ნუ ჭამ!', 'Хачапури не ешь!'],
  ['note5', 'საღამოს დედას დაურეკე.', 'Вечером позвони маме.'],
  ['note6', 'მადლობა!', 'Спасибо!'],
]

/** Фразы: ключ записи → фраза. */
const PHRASES: Record<string, PhraseData> = {
  ...Object.fromEntries(ASKS.map(([a, p]) => [askKey(a, p), askText(a, p)])),
  ...Object.fromEntries(NOTE.map(([k, kaText, ru]) => [k, { ka: kaText, ru }])),
  eseAighe: { ka: 'ეს აიღე', ru: 'возьми это' }, // ⚑
  qavaDalieQ: { ka: 'ყავა დალიე?', ru: 'ты выпил кофе?' }, // ⚑
  dalieQ: { ka: 'დალიე?', ru: 'ты выпил?' },
  shechameQ: { ka: 'შეჭამე?', ru: 'ты съел?' },
  kiSheidzleba: { ka: 'კი, შეიძლება', ru: 'да, можно' }, // ⚑
  sheidzlebaYes: { ka: 'შეიძლება', ru: 'можно' },
  machvenetGtkhovt: { ka: 'მაჩვენეთ, გთხოვთ', ru: 'покажите, пожалуйста' }, // ⚑
  mometsitGtkhovt: { ka: 'მომეცით, გთხოვთ', ru: 'дайте, пожалуйста' }, // ⚑
  damekhmaretGtkhovt: { ka: 'დამეხმარეთ, გთხოვთ', ru: 'помогите, пожалуйста' }, // ⚑ (по образцу მომეცით, გთხოვთ)
  samtsukharod: { ka: 'სამწუხაროდ, ვერ მოვალ', ru: 'к сожалению, не смогу прийти' }, // ⚑
  puriIqide: { ka: 'პური იყიდე', ru: 'купи хлеб' }, // ⚑ из записки
  dedasDaureke: { ka: 'დედას დაურეკე', ru: 'позвони маме' }, // из записки; кому звонят — с объектной формой (Tatoeba #8483110)
  kargi: { ka: 'კარგი!', ru: 'хорошо!' },
  cham: { ka: 'ჭამ', ru: 'ты ешь' },
  tser: { ka: 'წერ', ru: 'ты пишешь' },
  midikhar: { ka: 'მიდიხარ', ru: 'ты уходишь' },
  shevkhvdet: { ka: 'შევხვდეთ', ru: 'давай встретимся' },
  nuAketeb: { ka: 'ნუ აკეთებ', ru: 'не делай' },
}

/** Ситуации финала (раздел 9.6 плана): ситуация описана по-русски, ответ собирается по-грузински. Их же берёт экзамен. */
const QUESTIONS: QuestionData[] = [
  { ka: '', ru: 'Позови друга к себе', answer: ['მოდი', 'აქ'], traps: ['წადი', 'მოვდივარ'] },
  { ka: '', ru: 'В магазине: попроси показать — вежливо', answer: ['მაჩვენეთ', 'გთხოვთ'], traps: ['მაჩვენე', 'მომეცი'] },
  { ka: '', ru: 'Попроси друга открыть окно', answer: ['ფანჯარა', 'გააღე'], traps: ['გააღო', 'დახურე', 'კარი'] },
  { ka: '', ru: 'Кот ест твой сыр. Попроси не есть', answer: ['ნუ', 'ჭამ'], traps: ['არ', 'შეჭამე', 'ჭამს'] },
  { ka: '', ru: 'Предложи выпить кофе', answer: ['მოდი', 'ყავა', 'დავლიოთ'], traps: ['დავლიე', 'ყავას'] },
]

export const DATA: ModuleData = { id: 'plans-requests', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PLANS_REQUESTS_DATA = DATA
