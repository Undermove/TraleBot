// Данные модуля «Врач и срочное»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs plans-doctor).
// Грузинский — только копией из таблиц материала плана (раздел 16.7; снимок — material.json рядом).
// ⚑ — фраза составная, её покажут носителю. ⚑⚑ — составлена здесь из слов таблицы тем же приёмом, что в плане
// («часть тела + მტკივა / სტკივა»): в основной таблице целиком таких строк нет, они перечислены в COMPOSED.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

/** Части тела по порядку уроков: 1 — голова, горло, живот; 2 — рука, нога, спина; 4 — глаз, ухо, зуб. */
export const PARTS = ['tavi', 'qeli', 'mutseli', 'kheli', 'pekhi', 'zurgi', 'tvali', 'quri', 'kbili'] as const
export type PartKey = typeof PARTS[number]

const body = ['body'], doc = ['doctor'], urgent = ['urgent']

// Ключ слова — он же имя записи public/audio/plans-doctor/<ключ>.m4a.
const WORDS: Record<string, Word> = {
  // ───── часть I: что болит ─────
  tavi: { ka: 'თავი', ru: 'голова', tags: body },
  qeli: { ka: 'ყელი', ru: 'горло', tags: body },
  mutseli: { ka: 'მუცელი', ru: 'живот', tags: body },
  kheli: { ka: 'ხელი', ru: 'рука', tags: body },
  pekhi: { ka: 'ფეხი', ru: 'нога', tags: body },
  zurgi: { ka: 'ზურგი', ru: 'спина', tags: body },
  tvali: { ka: 'თვალი', ru: 'глаз', tags: body },
  quri: { ka: 'ყური', ru: 'ухо', tags: body },
  kbili: { ka: 'კბილი', ru: 'зуб', tags: body },
  mtkiva: { ka: 'მტკივა', ru: 'у меня болит', ic: 'ouch' },
  gtkiva: { ka: 'გტკივა', ru: 'у тебя болит', ic: 'ouch' },
  stkiva: { ka: 'სტკივა', ru: 'у него болит', ic: 'ouch' },
  ra_gtkiva: { ka: 'რა გტკივა?', ru: 'что у тебя болит?', ic: 'doctor' },
  ra_gtkivat: { ka: 'რა გტკივათ?', ru: 'что у вас болит?', ic: 'doctor' },
  aq_mtkiva: { ka: 'აქ მტკივა', ru: 'здесь болит', ic: 'ouch' },
  rogor_khar: { ka: 'როგორ ხარ?', ru: 'как ты?', ic: 'howq' },
  avad_var: { ka: 'ავად ვარ', ru: 'я болен', ic: 'sick' },
  kargad_var: { ka: 'კარგად ვარ', ru: 'я в порядке', ic: 'well' }, // ⚑
  minda: { ka: 'მინდა', ru: 'хочу', ic: 'f_coffee' },
  ginda: { ka: 'გინდა', ru: 'хочешь', ic: 'f_coffee' },
  makvs: { ka: 'მაქვს', ru: 'у меня есть', ic: 'phone' },
  gakvs: { ka: 'გაქვს', ru: 'у тебя есть', ic: 'phone' },
  gakvt: { ka: 'გაქვთ', ru: 'у вас есть', ic: 'phone' },
  mqavs: { ka: 'მყავს', ru: 'у меня есть (кто-то)', ic: 'doctor' },
  ki: { ka: 'კი', ru: 'да', ic: 'yes' },
  madloba: { ka: 'მადლობა', ru: 'спасибо', ic: 'thanks' },

  // ───── часть II: аптека и врач ─────
  sitskhe: { ka: 'სიცხე', ru: 'температура, жар', ic: 'fever', tags: doc },
  sitskhe_makvs: { ka: 'სიცხე მაქვს', ru: 'у меня температура', ic: 'fever', tags: doc },
  sitskhe_gakvt: { ka: 'სიცხე გაქვთ?', ru: 'у вас температура?', ic: 'fever' },
  khvela: { ka: 'ხველა', ru: 'кашель', ic: 'cough', tags: doc },
  gatsieba: { ka: 'გაციება', ru: 'простуда', ic: 'cold', tags: doc },
  alergia: { ka: 'ალერგია', ru: 'аллергия', ic: 'allergy', tags: doc },
  tsamali: { ka: 'წამალი', ru: 'лекарство', ic: 'medicine', tags: doc },
  abi: { ka: 'აბი', ru: 'таблетка', ic: 'pill', tags: doc },
  retsepti: { ka: 'რეცეპტი', ru: 'рецепт', ic: 'recipe', tags: doc },
  // запись «По городу» — заново не озвучивается
  aptiaqi: { ka: 'აფთიაქი', ru: 'аптека', ic: 'pharmacy', a: 'city:pharmacy', tags: doc },
  aptiaqi_akhlosaa: { ka: 'აფთიაქი ახლოსაა', ru: 'аптека рядом', ic: 'pharmacy' }, // ответ прохожего в уроке 13
  eqimi: { ka: 'ექიმი', ru: 'врач', ic: 'doctor', tags: doc },
  mchirdeba: { ka: 'მჭირდება', ru: 'мне нужно', ic: 'medicine' },
  eqimi_mchirdeba: { ka: 'ექიმი მჭირდება', ru: 'мне нужен врач', ic: 'doctor', tags: doc },
  tsamali_mchirdeba: { ka: 'წამალი მჭირდება', ru: 'мне нужно лекарство', ic: 'medicine' }, // ⚑
  tsamali_momecit: { ka: 'წამალი მომეცით', ru: 'дайте лекарство', ic: 'medicine' }, // ⚑
  momecit: { ka: 'მომეცით', ru: 'дайте', ic: 'medicine' },
  saavadmqopo: { ka: 'საავადმყოფო', ru: 'больница', ic: 'hospital', tags: doc },
  dgeshi_samjer: { ka: 'დღეში სამჯერ', ru: 'три раза в день', ic: 'noon', tags: doc },
  erti_abi: { ka: 'ერთი აბი', ru: 'одна таблетка', ic: 'pillW' }, // ⚑
  ori_abi: { ka: 'ორი აბი', ru: 'две таблетки', ic: 'pillP' }, // ⚑
  erti_abi_dgeshi_samjer: { ka: 'ერთი აბი დღეში სამჯერ', ru: 'одна таблетка три раза в день', ic: 'pill' }, // ⚑
  dilit: { ka: 'დილით', ru: 'утром', ic: 'morning' },
  sagamos: { ka: 'საღამოს', ru: 'вечером', ic: 'evening' },
  chamis_shemdeg: { ka: 'ჭამის შემდეგ', ru: 'после еды', ic: 'aftermeal', tags: doc },
  daliet: { ka: 'დალიეთ', ru: 'выпейте', ic: 'glass' },
  tsqali_daliet: { ka: 'წყალი დალიეთ', ru: 'выпейте воды', ic: 'glass', tags: doc }, // ⚑
  daisvenet: { ka: 'დაისვენეთ', ru: 'отдохните', ic: 'rest', tags: doc },

  // ───── часть III: срочно ─────
  davkarge: { ka: 'დავკარგე', ru: 'я потерял', ic: 'lost', tags: urgent },
  dakarga: { ka: 'დაკარგა', ru: 'он потерял', ic: 'lost' },
  vipove: { ka: 'ვიპოვე', ru: 'я нашёл', ic: 'found', tags: urgent },
  pasporti: { ka: 'პასპორტი', ru: 'паспорт', ic: 'passport', tags: urgent },
  sapule: { ka: 'საფულე', ru: 'кошелёк', ic: 'wallet', tags: urgent },
  teleponi: { ka: 'ტელეფონი', ru: 'телефон', ic: 'phone', tags: urgent },
  chanta: { ka: 'ჩანთა', ru: 'сумка', ic: 'bag', tags: urgent },
  pasporti_davkarge: { ka: 'პასპორტი დავკარგე', ru: 'я потерял паспорт', ic: 'passport' }, // ⚑
  teleponi_davkarge: { ka: 'ტელეფონი დავკარგე', ru: 'я потерял телефон', ic: 'phone' }, // ⚑
  ra_mokhda: { ka: 'რა მოხდა?', ru: 'что случилось?', ic: 'nounder' },
  damekhmaret: { ka: 'დამეხმარეთ', ru: 'помогите мне', ic: 'help', tags: urgent },
  sastsrapo: { ka: 'სასწრაფო', ru: 'скорая', ic: 'ambulance', tags: urgent },
  politsia: { ka: 'პოლიცია', ru: 'полиция', ic: 'police', tags: urgent },
  gamoidzakhet: { ka: 'გამოიძახეთ', ru: 'вызовите', ic: 'phone' },
  gamoidzakhet_sastsrapo: { ka: 'გამოიძახეთ სასწრაფო', ru: 'вызовите скорую', ic: 'ambulance', tags: urgent },
  gamoidzakhet_politsia: { ka: 'გამოიძახეთ პოლიცია', ru: 'вызовите полицию', ic: 'police', tags: urgent },
  saelcho: { ka: 'საელჩო', ru: 'посольство', ic: 'embassy', tags: urgent },
  ar_mesmis: { ka: 'არ მესმის', ru: 'я не понимаю', ic: 'nounder', tags: urgent },
  nela_gtkhovt: { ka: 'ნელა, გთხოვთ', ru: 'медленно, пожалуйста', ic: 'slow', tags: urgent }, // ⚑
  nela: { ka: 'ნელა', ru: 'медленно', ic: 'slow' },
  chkara: { ka: 'ჩქარა', ru: 'быстро', ic: 'again' },
  gtkhovt: { ka: 'გთხოვთ', ru: 'пожалуйста', ic: 'thanks' },
  kargi: { ka: 'კარგი', ru: 'хорошо', ic: 'yes' },
  kidev_ertkhel: { ka: 'კიდევ ერთხელ', ru: 'ещё раз', ic: 'again', tags: urgent },
  mitkharit: { ka: 'მითხარით', ru: 'скажите мне', ic: 'tellme', tags: urgent },
}

// «у меня болит …» и «у него болит …» для каждой части тела: слова склеены из таблицы, не перепечатаны.
// В таблице плана целиком есть თავი / მუცელი / ყელი / კბილი მტკივა (✔) и თავი / კბილი სტკივა (⚑); остальные — ⚑⚑.
for (const p of PARTS) {
  WORDS[`${p}_mtkiva`] = { ka: `${WORDS[p].ka} ${WORDS.mtkiva.ka}`, ru: `у меня болит ${WORDS[p].ru}`, ic: p }
  WORDS[`${p}_stkiva`] = { ka: `${WORDS[p].ka} ${WORDS.stkiva.ka}`, ru: `у него болит ${WORDS[p].ru}`, ic: p }
}

/** Строки, которых целиком нет в таблице плана: собраны здесь из её слов. Их тоже покажут носителю. */
export const COMPOSED: string[] = [
  ...(['kheli', 'pekhi', 'zurgi', 'tvali', 'quri'] as const).map((p) => WORDS[`${p}_mtkiva`].ka),
  ...(['qeli', 'mutseli', 'kheli', 'pekhi', 'zurgi', 'tvali', 'quri'] as const).map((p) => WORDS[`${p}_stkiva`].ka),
]

// Сообщение Бомборы (урок 14, раздел 11.6 плана): ⚑, кроме t2 (✔, Tatoeba #7749900).
const PHRASES: Record<string, PhraseData> = {
  t1: { ka: 'ნინო, თბილისში ვარ.', ru: 'Нино, я в Тбилиси.' },
  t2: { ka: 'სამწუხაროდ პასპორტი დავკარგე.', ru: 'К сожалению, я потерял паспорт.' },
  t3: { ka: 'გუშინ კაფეში ვიყავი.', ru: 'Вчера я был в кафе.' },
  t4: { ka: 'მერე ტაქსით სასტუმროში წავედი.', ru: 'Потом на такси поехал в гостиницу.' },
  t5: { ka: 'დღეს კაფეში წავედი და პასპორტი ვიპოვე!', ru: 'Сегодня пошёл в кафе и нашёл паспорт!' },
  t6: { ka: 'ხვალ სახლში მოვალ.', ru: 'Завтра приеду домой.' },
}

// Вопросы финала (урок 15, раздел 11.6): их же берёт экзамен.
const QUESTIONS: QuestionData[] = [
  { ka: 'რა გტკივათ?', ru: 'что у вас болит?', audio: 'ra_gtkivat', answer: ['ყელი', 'მტკივა'], traps: ['თავი', 'გტკივა', 'მინდა'] },
  { ka: 'სიცხე გაქვთ?', ru: 'у вас температура?', audio: 'sitskhe_gakvt', answer: ['კი', 'სიცხე', 'მაქვს'], traps: ['გაქვს', 'მტკივა'] },
  { ka: '', ru: 'Тебе плохо на улице. Попроси вызвать скорую', answer: ['გამოიძახეთ', 'სასწრაფო', 'გთხოვთ'], traps: ['პოლიცია', 'მომეცით'] },
  { ka: '', ru: 'Скажи: я потерял телефон', answer: ['ტელეფონი', 'დავკარგე'], traps: ['პასპორტი', 'დაკარგა'] },
  { ka: '', ru: 'Прохожий говорит быстро и непонятно. Что скажешь?', answer: ['არ მესმის', 'ნელა', 'გთხოვთ'], traps: ['ჩქარა', 'კარგი'] },
]

export const DATA: ModuleData = { id: 'plans-doctor', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PLANS_DOCTOR_DATA = DATA
