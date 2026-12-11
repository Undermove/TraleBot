// Данные модуля «Дом и адрес»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs city-home).
// Грузинский — только копией из таблицы материала плана (раздел 16.8, снимок — material.json рядом) и файлов репозитория.
// Составные фразы помечены ⚑: каждое слово подтверждено, фразы целиком в источниках нет — покажут носителю.
//  • «в кухне — большой стол»: образец «სამზარეულოში არის მაგიდა» (учебник «Ирбахи» A1, с. 133) + описание перед вещью;
//  • «квартира 12»: образец «ბინა 17» (детальное описание уровней, с. 53), число словом — из «Чисел» (numbers/engine.ts).
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

const T = ['home']
/** Слова. Ключ — он же имя записи public/audio/city-home/<ключ>.m4a. Поле a — чужая запись, её не переозвучиваем. */
const WORDS: Record<string, Word> = {
  // часть I: где живу, адрес, этаж
  sadTskhovrob: { ka: 'სად ცხოვრობ?', ru: 'где ты живёшь?', ic: 'sakhli', tags: T },
  vtskhovrob: { ka: 'ვცხოვრობ', ru: 'я живу', ic: 'sakhli', tags: T },
  bina: { ka: 'ბინა', ru: 'квартира', tags: T },
  sakhli: { ka: 'სახლი', ru: 'дом', a: 'city:home', tags: T },
  batumshi: { ka: 'ბათუმში', ru: 'в Батуми', ic: 'city:batumi', a: 'city:batumiL' },
  misamarti: { ka: 'მისამართი', ru: 'адрес', tags: T },
  kucha: { ka: 'ქუჩა', ru: 'улица', a: 'city:street', tags: T },
  nomeri: { ka: 'ნომერი', ru: 'номер', tags: T },
  kari: { ka: 'კარი', ru: 'дверь', a: 'plans-requests:kari', tags: T },
  gasaghebi: { ka: 'გასაღები', ru: 'ключ', tags: T },
  sartuli: { ka: 'სართული', ru: 'этаж', tags: T },
  pirvelSartulze: { ka: 'პირველ სართულზე', ru: 'на первом этаже', ic: 'sartuli', tags: T },
  meoreSartulze: { ka: 'მეორე სართულზე', ru: 'на втором этаже', ic: 'sartuli', tags: T },
  mesameSartulze: { ka: 'მესამე სართულზე', ru: 'на третьем этаже', ic: 'sartuli', tags: T },
  mekhuteSartulze: { ka: 'მეხუთე სართულზე', ru: 'на пятом этаже', ic: 'sartuli', tags: T },
  lifti: { ka: 'ლიფტი', ru: 'лифт', tags: T },
  // часть II: комнаты, мебель, какой?
  otakhi: { ka: 'ოთახი', ru: 'комната', tags: T },
  samzareulo: { ka: 'სამზარეულო', ru: 'кухня', tags: T },
  sadzinebeli: { ka: 'საძინებელი', ru: 'спальня', tags: T },
  abazana: { ka: 'აბაზანა', ru: 'ванная', tags: T },
  otakhshi: { ka: 'ოთახში', ru: 'в комнате', ic: 'otakhi' },
  samzareuloshi: { ka: 'სამზარეულოში', ru: 'на кухне', ic: 'samzareulo' },
  sadzinebelshi: { ka: 'საძინებელში', ru: 'в спальне', ic: 'sadzinebeli' },
  abazanashi: { ka: 'აბაზანაში', ru: 'в ванной', ic: 'abazana' },
  magida: { ka: 'მაგიდა', ru: 'стол', ic: 'f_table', a: 'plans-requests:magida', tags: T },
  skami: { ka: 'სკამი', ru: 'стул', ic: 'f_chair', a: 'plans-requests:skami', tags: T },
  satsoli: { ka: 'საწოლი', ru: 'кровать', ic: 'f_bed', tags: T },
  divani: { ka: 'დივანი', ru: 'диван', ic: 'f_sofa', tags: T },
  televizori: { ka: 'ტელევიზორი', ru: 'телевизор', ic: 'f_tv', tags: T },
  matsivari: { ka: 'მაცივარი', ru: 'холодильник', ic: 'f_fridge', tags: T },
  karada: { ka: 'კარადა', ru: 'шкаф', ic: 'f_wardrobe', tags: T },
  panjara: { ka: 'ფანჯარა', ru: 'окно', a: 'plans-requests:panjara' },
  didi: { ka: 'დიდი', ru: 'большой', tags: T },
  patara: { ka: 'პატარა', ru: 'маленький', tags: T },
  rogori: { ka: 'როგორი?', ru: 'какой?', tags: T },
  akhali: { ka: 'ახალი', ru: 'новый', tags: T },
  dzveli: { ka: 'ძველი', ru: 'старый', tags: T },
  lamazi: { ka: 'ლამაზი', ru: 'красивый', tags: T },
  // часть III: моё и твоё, курьер, гости
  chemi: { ka: 'ჩემი', ru: 'мой', tags: T },
  sheni: { ka: 'შენი', ru: 'твой', tags: T },
  chveni: { ka: 'ჩვენი', ru: 'наш', tags: T },
  kurieri: { ka: 'კურიერი', ru: 'курьер', tags: T },
  vinAris: { ka: 'ვინ არის?', ru: 'кто там? (кто это?)', ic: 'domofon', tags: T },
  amodi: { ka: 'ამოდი', ru: 'поднимайся', ic: 'lifti', tags: T },
  kvemot: { ka: 'ქვემოთ', ru: 'внизу', ic: 'sartuli', tags: T },
  sadarbazo: { ka: 'სადარბაზო', ru: 'подъезд', ic: 'kari', tags: T },
  mobrdzandit: { ka: 'მობრძანდით', ru: 'входите, добро пожаловать', ic: 'kari', a: 'plans-requests:mobrdzandit', tags: T },
  dabrdzandit: { ka: 'დაბრძანდით', ru: 'садитесь, пожалуйста', ic: 'f_sofa', a: 'plans-requests:dabrdzandit', tags: T },
  ketiliIqos: { ka: 'კეთილი იყოს თქვენი მობრძანება!', ru: 'добро пожаловать!', ic: 'kari', tags: T },
  akhalSakhlsGilotsav: { ka: 'ახალ სახლს გილოცავ!', ru: 'поздравляю с новым домом!', ic: 'sakhli', tags: T },
}

/** Комнаты квартиры: id сцены → слово и «в …». */
export const ROOM_OF: Record<string, { w: string; in: string }> = {
  room: { w: 'otakhi', in: 'otakhshi' }, kitchen: { w: 'samzareulo', in: 'samzareuloshi' },
  bedroom: { w: 'sadzinebeli', in: 'sadzinebelshi' }, bath: { w: 'abazana', in: 'abazanashi' },
}
/** Мебель: ключ слова → вещь сцены (furniture.ts). */
export const FURN: Record<string, string> = { magida: 'table', skami: 'chair', satsoli: 'bed', divani: 'sofa', televizori: 'tv', matsivari: 'fridge', karada: 'wardrobe' }

/** Просьба Нино в квартире: вещь и комната. big: true — «большой», false — «маленький», нет — размер не назван;
 *  old: true — «старый», false — «новый», нет — не назван. only — Нино называет только комнату (урок 6). */
export interface FurnishAsk { thing: string; room: string; big?: boolean; old?: boolean; only?: boolean }
const adjOf = (a: FurnishAsk) => a.big === true ? 'didi' : a.big === false ? 'patara' : a.old === true ? 'dzveli' : a.old === false ? 'akhali' : ''
/** Ключ записи просьбы: «комната в …» (only) или «f_вещь_комната[_прилагательное]». */
export const furnishKey = (a: FurnishAsk): string => a.only ? ROOM_OF[a.room].in : ['f', a.thing, a.room, adjOf(a)].filter(Boolean).join('_')
// «На кухне большой стол»: სამზარეულოში არის დიდი მაგიდა ⚑ (образец — «სამზარეულოში არის მაგიდა», «Ирбахи» A1, с. 133)
const furnishText = (a: FurnishAsk): PhraseData => {
  const adj = adjOf(a), w = WORDS[a.thing], r = WORDS[ROOM_OF[a.room].in]
  return { ka: `${r.ka} არის ${adj ? WORDS[adj].ka + ' ' : ''}${w.ka}`, ru: `${r.ru} — ${adj ? WORDS[adj].ru + ' ' : ''}${w.ru}`.replace(/ большой (кровать)/, ' большая $1').replace(/ маленький (кровать)/, ' маленькая $1').replace(/ новый (кровать)/, ' новая $1').replace(/ старый (кровать)/, ' старая $1') }
}
/** Все просьбы, которые звучат в квартире (уроки 6–10, 14, 15 и повторение). */
export const FURNISH: FurnishAsk[] = [
  // только комната (урок 6)
  ...(['room', 'kitchen', 'bedroom'] as const).map(room => ({ thing: 'magida', room, only: true })),
  // вещь + комната (урок 7)
  { thing: 'magida', room: 'kitchen' }, { thing: 'divani', room: 'room' }, { thing: 'satsoli', room: 'bedroom' }, { thing: 'skami', room: 'kitchen' },
  // большой / маленький (урок 8)
  { thing: 'magida', room: 'kitchen', big: true }, { thing: 'magida', room: 'room', big: false }, { thing: 'satsoli', room: 'bedroom', big: true },
  { thing: 'skami', room: 'room', big: false }, { thing: 'divani', room: 'room', big: true },
  // новый / старый (урок 9)
  { thing: 'divani', room: 'room', old: false }, { thing: 'magida', room: 'kitchen', old: true }, { thing: 'skami', room: 'kitchen', old: true }, { thing: 'satsoli', room: 'bedroom', old: false },
  // новые вещи (урок 10)
  { thing: 'televizori', room: 'room' }, { thing: 'matsivari', room: 'kitchen' }, { thing: 'karada', room: 'bedroom' },
  { thing: 'matsivari', room: 'kitchen', big: true }, { thing: 'karada', room: 'bedroom', big: false },
  // уроки 14–15 и повторение
  { thing: 'matsivari', room: 'kitchen', old: false }, { thing: 'magida', room: 'kitchen', big: false }, { thing: 'karada', room: 'bedroom', old: true },
  { thing: 'televizori', room: 'room', old: false }, { thing: 'magida', room: 'room' },
]

/** Числа номеров квартир — словами, как в «Числах» (numbers/engine.ts, numWord). */
const NUM: Record<number, string> = { 3: 'სამი', 5: 'ხუთი', 7: 'შვიდი', 8: 'რვა', 9: 'ცხრა', 12: 'თორმეტი', 17: 'ჩვიდმეტი' }
/** Этажи, которые звучат: четвёртый целиком в источниках не найден — его нет. */
export const FLOOR: Record<number, string> = { 1: 'pirvelSartulze', 2: 'meoreSartulze', 3: 'mesameSartulze', 5: 'mekhuteSartulze' }
/** На каком этаже квартира: по четыре квартиры на этаж (номера 13–16 — четвёртый этаж — не звучат). */
export const floorOf = (apt: number) => Math.min(5, Math.max(1, Math.ceil(apt / 4)))
export const APTS = Object.keys(NUM).map(Number)
export interface AddrCall { apt?: number; floor?: number }
/** Ключ записи адреса: «квартира N», «этаж» или «квартира N, этаж». */
export const addrKey = (c: AddrCall, mode: 'apt' | 'floor' | 'both'): string =>
  mode === 'floor' ? FLOOR[c.floor!] : mode === 'apt' || !c.floor ? `apt${c.apt}` : `apt${c.apt}_f${c.floor}`
const ADDR: [AddrCall, 'apt' | 'both'][] = [...APTS.map((apt): [AddrCall, 'apt'] => [{ apt }, 'apt']), ...APTS.map((apt): [AddrCall, 'both'] => [{ apt, floor: floorOf(apt) }, 'both'])]
const addrText = (c: AddrCall, mode: 'apt' | 'both'): PhraseData => {
  const apt = `${WORDS.bina.ka} ${NUM[c.apt!]}` // ⚑ «ბინა 17» словом
  if (mode === 'apt') return { ka: apt, ru: `квартира ${c.apt}` }
  const f = WORDS[FLOOR[c.floor!]]
  return { ka: `${apt}, ${f.ka}`, ru: `квартира ${c.apt}, ${f.ru}` }
}

/** Приглашение Нино (урок 14, раздел 12.6 плана): [запись или '', грузинский, перевод]. Адрес с цифрами не озвучивается. */
export const INVITE: [string, string, string][] = [
  ['', 'მისამართი: შავთელის ქუჩა 13.', 'Адрес: улица Шавтели, 13.'],
  ['inv2', 'მესამე სართულზე ვცხოვრობ.', 'Живу на третьем этаже.'], // ⚑
  ['inv3', 'ბინა თორმეტი.', 'Квартира 12.'], // ⚑
  ['inv4', 'ლიფტი არ მუშაობს.', 'Лифт не работает.'], // ⚑ (наш текст из «Как пройти»)
  ['inv5', 'მობრძანდით!', 'Приходите!'],
]

/** Фразы: ключ записи → фраза. */
const PHRASES: Record<string, PhraseData> = {
  ...Object.fromEntries(FURNISH.filter(a => !a.only).map(a => [furnishKey(a), furnishText(a)])), // ⚑ все
  ...Object.fromEntries(ADDR.map(([c, m]) => [addrKey(c, m), addrText(c, m)])), // ⚑ все
  ...Object.fromEntries(INVITE.filter(([k]) => k).map(([k, kaText, ru]) => [k, { ka: kaText, ru }])),
  batumshiVtskhovrob: { ka: 'ბათუმში ვცხოვრობ', ru: 'я живу в Батуми' }, // ⚑ (образец «я живу в Токио», Tatoeba #2750881)
  esArisChemiMisamarti: { ka: 'ეს არის ჩემი მისამართი', ru: 'вот мой адрес' },
  raArisTkveniMisamarti: { ka: 'რა არის თქვენი მისამართი?', ru: 'какой у вас адрес?' },
  romelSartulze: { ka: 'რომელ სართულზე?', ru: 'на каком этаже?' },
  korpusshi: { ka: 'მე ამ კორპუსში ვცხოვრობ მეორე სართულზე.', ru: 'я живу в этом доме, на втором этаже' },
  aqChemiBinaa: { ka: 'აქ ჩემი ბინაა.', ru: 'вот моя квартира' },
  aqSamzareuloDaAbazana: { ka: 'აქ არის სამზარეულო და აბაზანა.', ru: 'здесь кухня и ванная' },
  didiMagida: { ka: 'დიდი მაგიდა', ru: 'большой стол' }, // ⚑
  didiSatsoli: { ka: 'დიდი საწოლი', ru: 'большая кровать' }, // ⚑
  didiPanjara: { ka: 'დიდი ფანჯარა', ru: 'большое окно' }, // ⚑
  akhaliBina: { ka: 'ახალი ბინა', ru: 'новая квартира' }, // ⚑
  chemiSakhli: { ka: 'ჩემი სახლი', ru: 'мой дом' },
  sheniSakhli: { ka: 'შენი სახლი', ru: 'твой дом' },
  chemiOtakhi: { ka: 'ჩემი ოთახი', ru: 'моя комната' },
  esChemiSakhlia: { ka: 'ეს ჩემი სახლია.', ru: 'это мой дом' },
  esSheniSakhliaQ: { ka: 'ეს შენი სახლია?', ru: 'это твой дом?' }, // ⚑
  tkveniShekveta: { ka: 'თქვენი შეკვეთა', ru: 'ваш заказ' },
  kvemotVar: { ka: 'ქვემოთ ვარ.', ru: 'я внизу' }, // ⚑
  mobrDabr: { ka: 'მობრძანდით, დაბრძანდით.', ru: 'проходите, садитесь' },
}

/** Ситуации финала (раздел 12.6 плана): ситуация описана по-русски, ответ собирается по-грузински. Их же берёт экзамен. */
const QUESTIONS: QuestionData[] = [
  { ka: '', ru: 'Курьер спрашивает адрес. Скажи: «вот мой адрес»', answer: ['ეს', 'არის', 'ჩემი', 'მისამართი'], traps: ['შენი', 'ქუჩა'] },
  { ka: 'სად ცხოვრობ?', ru: 'Друг спрашивает, где ты живёшь. Ответь: в Батуми', answer: ['ბათუმში', 'ვცხოვრობ'], traps: ['ბათუმი', 'ცხოვრობ'] },
  { ka: '', ru: 'Скажи, на каком этаже: на третьем', answer: ['მესამე', 'სართულზე'], traps: ['სართული', 'პირველ'] },
  { ka: 'როგორი?', ru: 'Нино спрашивает, какой стол. Ответь: большой', answer: ['დიდი', 'მაგიდა'], traps: ['პატარა', 'სკამი'] },
  { ka: '', ru: 'Покажи на дом и скажи: «это мой дом»', answer: ['ეს', 'ჩემი', 'სახლია'], traps: ['შენი', 'სახლი'] },
  { ka: '', ru: 'Гости у двери. Пригласи войти — вежливо', answer: ['მობრძანდით'], traps: ['დაბრძანდით', 'ამოდი'] },
]

export const DATA: ModuleData = { id: 'city-home', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const CITY_HOME_DATA = DATA
