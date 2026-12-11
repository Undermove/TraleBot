// Данные модуля «Кто это сделал»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs past-who).
// Грузинский — только копией из таблиц материала плана (раздел 16.2; формы «я» из «Вчера» — раздел 16.1), снимок
// таблиц лежит рядом в material.json, тест сверяет с ним каждую строку.
//
// ⚑ — фраза составная: каждое слово есть в таблице, целиком фразы в источниках нет, её покажут носителю.
// Фразы «кто + сделал (+ что)» для дел квартиры и «кто кого увидел» собираются ниже из слов таблицы по образцам
// из неё же: «კატამ შეჭამა ხაჭაპური» (кто со значком + дело + вещь как в словаре) и «ნინო წავიდა»
// (ушёл / пришёл — без значка). Все собранные так фразы — ⚑ (кроме тех, что есть в таблице целиком).
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

/* ───────── Кто: слово как в словаре и со значком «кто сделал» ───────── */
export const WHO = {
  cat: { ka: 'კატა', m: 'კატამ', ru: 'кот', f: false },
  boy: { ka: 'ბიჭი', m: 'ბიჭმა', ru: 'мальчик', f: false },
  girl: { ka: 'გოგო', m: 'გოგომ', ru: 'девочка', f: true },
  mom: { ka: 'დედა', m: 'დედამ', ru: 'мама', f: true },
  nino: { ka: 'ნინო', m: 'ნინომ', ru: 'Нино', f: true },
  man: { ka: 'კაცი', m: 'კაცმა', ru: 'мужчина', f: false },
  woman: { ka: 'ქალი', m: 'ქალმა', ru: 'женщина', f: true },
} as const
export type WhoKey = keyof typeof WHO

/* ───────── Дела «он / она»: [грузинский, он …, она …, нужен ли значок тому, кто сделал] ───────── */
export const DID = {
  tsavida: ['წავიდა', 'ушёл', 'ушла', false],
  movida: ['მოვიდა', 'пришёл', 'пришла', false],
  shechama: ['შეჭამა', 'съел', 'съела', true],
  iqida: ['იყიდა', 'купил', 'купила', true],
  dalia: ['დალია', 'выпил', 'выпила', true],
  aigho: ['აიღო', 'взял', 'взяла', true],
  dado: ['დადო', 'положил', 'положила', true],
  gaagho: ['გააღო', 'открыл', 'открыла', true],
  dakhura: ['დახურა', 'закрыл', 'закрыла', true],
  dakarga: ['დაკარგა', 'потерял', 'потеряла', true],
  ipova: ['იპოვა', 'нашёл', 'нашла', true],
  dainakha: ['დაინახა', 'увидел', 'увидела', true],
} as const
export type DidKey = keyof typeof DID

/* ───────── Вещи квартиры: [грузинский (как в словаре), по-русски «кого, что»] ───────── */
export const THING = {
  khach: ['ხაჭაპური', 'хачапури'],
  cheese: ['ყველი', 'сыр'],
  bread: ['პური', 'хлеб'],
  cup: ['ყავა', 'кофе'],
  key: ['გასაღები', 'ключ'],
  bag: ['ჩანთა', 'сумку'],
  phone: ['ტელეფონი', 'телефон'],
  window: ['ფანჯარა', 'окно'],
  door: ['კარი', 'дверь'],
} as const
export type ThingKey = keyof typeof THING

const up = (s: string) => s[0].toUpperCase() + s.slice(1)
/** Фраза дела: кто (со значком, если дело его требует) + сделал (+ что). */
const line = (who: WhoKey, did: DidKey, thing?: ThingKey): PhraseData => {
  const w = WHO[who], [ka, he, she, mark] = DID[did]
  return { ka: [mark ? w.m : w.ka, ka, ...(thing ? [THING[thing][0]] : [])].join(' '), ru: `${up(w.ru)} ${w.f ? she : he}${thing ? ' ' + THING[thing][1] : ''}` }
}
/** Ключ записи дела: c_<кто>_<дело>[_<вещь>]. */
export const caseKey = (who: string, did: string, thing?: string) => `c_${who}_${did}${thing ? '_' + thing : ''}`

// Дела квартиры. В таблице плана целиком: ნინო წავიდა ⚑, დედა მოვიდა ⚑, კატამ შეჭამა ✔¹, ბიჭმა შეჭამა ⚑,
// კატამ შეჭამა ხაჭაპური ⚑, კატამ შეჭამა ყველი ⚑, დედამ იყიდა ✔¹, დედამ იყიდა პური ✔¹, ნინომ იყიდა ⚑, ნინომ დალია ⚑,
// ბიჭმა აიღო გასაღები ⚑, კატამ გააღო ფანჯარა ⚑. Остальные собраны по тем же образцам — ⚑, проверить носителем.
const CASE_LIST: [WhoKey, DidKey, ThingKey?][] = [
  // часть I: дверь — пришёл и ушёл, без значка
  ['nino', 'tsavida'], ['mom', 'movida'], ['cat', 'tsavida'], ['cat', 'movida'], ['nino', 'movida'], ['mom', 'tsavida'], ['boy', 'movida'], ['boy', 'tsavida'],
  // часть II: еда — со значком
  ['cat', 'shechama'], ['boy', 'shechama'], ['cat', 'shechama', 'khach'], ['cat', 'shechama', 'cheese'], ['boy', 'shechama', 'khach'],
  ['mom', 'iqida'], ['mom', 'iqida', 'bread'], ['nino', 'iqida'], ['nino', 'iqida', 'cheese'], ['nino', 'dalia'], ['nino', 'dalia', 'cup'], ['mom', 'dalia', 'cup'],
  // часть III: ключ, сумка, окно, дверь, телефон
  ['boy', 'aigho', 'key'], ['mom', 'dado', 'bag'], ['nino', 'aigho', 'bag'], ['mom', 'dado', 'key'],
  ['cat', 'gaagho', 'window'], ['nino', 'dakhura', 'door'], ['boy', 'gaagho', 'door'], ['mom', 'dakhura', 'window'],
  ['nino', 'dakarga', 'phone'], ['boy', 'ipova', 'key'], ['boy', 'dakarga', 'key'], ['mom', 'ipova', 'phone'],
]
const CASES: Record<string, PhraseData> = Object.fromEntries(CASE_LIST.map(([w, d, t]) => [caseKey(w, d, t), line(w, d, t)]))

// «Кто кого увидел» (arrowLevel). В таблице целиком: კატამ დაინახა ბიჭი ⚑, კატა დაინახა ბიჭმა ⚑; остальные пары — по тому же образцу, ⚑.
// saw_<кто>_<кого> — тот, кто сделал, стоит первым; sawr_<кто>_<кого> — тот же смысл, но он стоит вторым.
export const SAW_PAIRS: [WhoKey, WhoKey][] = [['cat', 'boy'], ['girl', 'cat'], ['mom', 'nino'], ['boy', 'girl'], ['man', 'woman']]
const SAW: Record<string, PhraseData> = {}
for (const [a, b] of SAW_PAIRS) for (const [x, y] of [[a, b], [b, a]] as [WhoKey, WhoKey][]) {
  const [ka, he, she] = DID.dainakha, X = WHO[x], Y = WHO[y]
  const ru = `${up(X.ru)} ${X.f ? she : he}: ${Y.ru} — тот, кого увидели`
  SAW[`saw_${x}_${y}`] = { ka: `${X.m} ${ka} ${Y.ka}`, ru }
  SAW[`sawr_${x}_${y}`] = { ka: `${Y.ka} ${ka} ${X.m}`, ru }
}

/* ───────── Слова модуля. Ключ — он же имя записи public/audio/past-who/<ключ>.m4a ───────── */
const WORDS: Record<string, Word> = {
  // кто — как в словаре (записи «Знакомства», где они есть) и со значком
  cat: { ka: WHO.cat.ka, ru: 'кот', a: 'intro:kata' }, catM: { ka: WHO.cat.m, ru: 'кот — кто сделал', ic: 'cat' },
  boy: { ka: WHO.boy.ka, ru: 'мальчик' }, boyM: { ka: WHO.boy.m, ru: 'мальчик — кто сделал', ic: 'boy' },
  girl: { ka: WHO.girl.ka, ru: 'девочка' }, girlM: { ka: WHO.girl.m, ru: 'девочка — кто сделал', ic: 'girl' },
  mom: { ka: WHO.mom.ka, ru: 'мама', a: 'intro:deda' }, momM: { ka: WHO.mom.m, ru: 'мама — кто сделал', ic: 'mom' },
  dad: { ka: 'მამა', ru: 'папа', a: 'intro:mama' },
  nino: { ka: WHO.nino.ka, ru: 'Нино' }, ninoM: { ka: WHO.nino.m, ru: 'Нино — кто сделал', ic: 'nino' },
  man: { ka: WHO.man.ka, ru: 'мужчина' }, manM: { ka: WHO.man.m, ru: 'мужчина — кто сделал', ic: 'man' },
  woman: { ka: WHO.woman.ka, ru: 'женщина' }, womanM: { ka: WHO.woman.m, ru: 'женщина — кто сделал', ic: 'woman' },

  // «я» из «Вчера» (раздел 16.1 плана): для разминок и пар «я — он»
  tsavedi: { ka: 'წავედი', ru: 'я ушёл', ic: 'left', tags: [] }, movedi: { ka: 'მოვედი', ru: 'я пришёл', ic: 'came', tags: [] },
  viqavi: { ka: 'ვიყავი', ru: 'я был', ic: 'was', tags: [] },
  gavighvidze: { ka: 'გავიღვიძე', ru: 'я проснулся', ic: 'woke', tags: [] }, davidzine: { ka: 'დავიძინე', ru: 'я заснул', ic: 'slept', tags: [] },
  davbrundi: { ka: 'დავბრუნდი', ru: 'я вернулся', ic: 'back', tags: [] },
  avighe: { ka: 'ავიღე', ru: 'я взял', ic: 'took', tags: [] }, davde: { ka: 'დავდე', ru: 'я положил', ic: 'put', tags: [] },
  gavaghe: { ka: 'გავაღე', ru: 'я открыл', ic: 'opened', tags: [] }, davkhure: { ka: 'დავხურე', ru: 'я закрыл', ic: 'closed', tags: [] },

  // часть I: он пришёл, она ушла
  tsavida: { ka: DID.tsavida[0], ru: 'он ушёл, она ушла', ic: 'left' }, movida: { ka: DID.movida[0], ru: 'он пришёл, она пришла', ic: 'came' },
  iqo: { ka: 'იყო', ru: 'он был, она была', ic: 'was' },
  vin: { ka: 'ვინ', ru: 'кто', ic: 'who' }, is: { ka: 'ის', ru: 'он, она', ic: 'he' },
  gaighvidza: { ka: 'გაიღვიძა', ru: 'он проснулся', ic: 'woke' }, daidzina: { ka: 'დაიძინა', ru: 'он заснул', ic: 'slept' },
  dabrunda: { ka: 'დაბრუნდა', ru: 'он вернулся', ic: 'back' },

  // часть II: кто съел
  shechama: { ka: DID.shechama[0], ru: 'он съел', ic: 'ate' }, iqida: { ka: DID.iqida[0], ru: 'он купил', ic: 'bought' },
  dalia: { ka: DID.dalia[0], ru: 'он выпил', ic: 'drank' }, dainakha: { ka: DID.dainakha[0], ru: 'он увидел', ic: 'saw' },
  ramokhda: { ka: 'რა მოხდა?', ru: 'что случилось?', ic: 'happened' }, arvitsi: { ka: 'არ ვიცი', ru: 'не знаю', ic: 'dunno', a: 'intro:ar_vici' },
  dareka: { ka: 'დარეკა', ru: 'он позвонил', ic: 'called' },

  // часть III: что случилось
  aigho: { ka: DID.aigho[0], ru: 'он взял', ic: 'took' }, dado: { ka: DID.dado[0], ru: 'он положил', ic: 'put' },
  key: { ka: THING.key[0], ru: 'ключ', a: 'intro:gasaghebi' }, bag: { ka: THING.bag[0], ru: 'сумка' },
  gaagho: { ka: DID.gaagho[0], ru: 'он открыл', ic: 'opened' }, dakhura: { ka: DID.dakhura[0], ru: 'он закрыл', ic: 'closed' },
  door: { ka: THING.door[0], ru: 'дверь', ic: 'door_shut' }, window: { ka: THING.window[0], ru: 'окно', ic: 'window_shut' },
  dakarga: { ka: DID.dakarga[0], ru: 'он потерял', ic: 'lost' }, ipova: { ka: DID.ipova[0], ru: 'он нашёл', ic: 'found' },
  phone: { ka: THING.phone[0], ru: 'телефон', a: 'intro:telefoni' },
  book: { ka: 'წიგნი', ru: 'книга' }, cup: { ka: 'ჭიქა', ru: 'стакан, чашка' },

  // еда — записи «Кафе и рынка»
  khach: { ka: THING.khach[0], ru: 'хачапури', a: 'city:f_khach' }, cheese: { ka: THING.cheese[0], ru: 'сыр', a: 'city:f_cheese' },
  bread: { ka: THING.bread[0], ru: 'хлеб', a: 'city:f_bread' }, coffee: { ka: THING.cup[0], ru: 'кофе', a: 'city:f_coffee' },

  // фразы-карточки (картинка «кто + что сделал» собирается в engine.ts); в чужие разминки не попадают — tags: []
  ...Object.fromEntries((['c_nino_tsavida', 'c_mom_movida', 'c_cat_tsavida', 'c_cat_movida', 'c_nino_movida', 'c_mom_tsavida', 'c_cat_shechama', 'c_boy_shechama', 'c_mom_iqida', 'c_nino_dalia'] as const)
    .map((k) => [k, { ...CASES[k], ic: k, tags: [] }])),
  // где была Нино: ნინო ბაზარში იყო ⚑ (таблица), ნინო ზღვაზე იყო ⚑ (таблица «Вчера»); «дома» и «в кафе» — по тому же образцу, ⚑
  n_bazaar: { ka: 'ნინო ბაზარში იყო', ru: 'Нино была на рынке', ic: 'bazaar', tags: [] },
  n_sea: { ka: 'ნინო ზღვაზე იყო', ru: 'Нино была на море', ic: 'sea', tags: [] },
  n_home: { ka: 'ნინო სახლში იყო', ru: 'Нино была дома', ic: 'home', tags: [] },
  n_cafe: { ka: 'ნინო კაფეში იყო', ru: 'Нино была в кафе', ic: 'cafe', tags: [] },
  // записка мамы: кто — что сделал (запись — самого дела)
  pn_cat: { ka: DID.shechama[0], ru: 'съел сыр — кот', ic: 'cat', a: 'shechama', tags: [] },
  pn_boy: { ka: DID.gaagho[0], ru: 'открыл окно — мальчик', ic: 'boy', a: 'gaagho', tags: [] },
  pn_friend: { ka: 'დარეკა', ru: 'позвонил — друг', ic: 'friend', a: 'dareka', tags: [] },
}

/* ───────── Фразы: ключ записи → фраза ───────── */
// «День кота» (урок 5) — все предложения ⚑, кроме первого (✔¹). Без слова «кот» при «проснулся» и «заснул»:
// со словом понадобился бы значок, а его в части I ещё нет.
export const CAT_DAY: [string, string][] = [
  ['დილით გაიღვიძა.', 'Утром он проснулся.'],
  ['მერე კატა ბაზარში წავიდა.', 'Потом кот пошёл на рынок.'],
  ['ნინო სახლში არ იყო.', 'Нино не было дома.'],
  ['საღამოს კატა სახლში დაბრუნდა.', 'Вечером кот вернулся домой.'],
  ['მერე დაიძინა.', 'Потом заснул.'],
]
// Записка мамы (урок 14) — все предложения ⚑
export const MOM_NOTE: [string, string][] = [
  ['ნინო, სახლში ვიყავი.', 'Нино, я была дома.'],
  ['პური და ყველი ვიყიდე.', 'Купила хлеб и сыр.'],
  ['კატამ ყველი შეჭამა.', 'Кот съел сыр.'],
  ['ბიჭმა ფანჯარა გააღო.', 'Мальчик открыл окно.'],
  ['მეგობარმა დარეკა.', 'Звонил друг.'],
  ['გასაღები მაგიდაზე დავდე.', 'Ключ я положила на стол.'],
]
const PHRASES: Record<string, PhraseData> = {
  ...Object.fromEntries(Object.entries(CASES).filter(([k]) => !WORDS[k])),
  ...SAW,
  q_vin_movida: { ka: 'ვინ მოვიდა?', ru: 'кто пришёл?' },             // ⚑
  q_vin_shechama: { ka: 'ვინ შეჭამა?', ru: 'кто съел?' },             // ⚑
  q_vin_iqida: { ka: 'ვინ იყიდა პური?', ru: 'кто купил хлеб?' },      // ⚑
  q_vin_gaagho: { ka: 'ვინ გააღო ფანჯარა?', ru: 'кто открыл окно?' }, // ⚑
  q_nino_sad: { ka: 'ნინო სად იყო?', ru: 'где была Нино?' },          // ⚑
  n_home_not: { ka: 'ნინო სახლში არ იყო', ru: 'Нино не было дома' },  // ⚑
  ar_iqo: { ka: 'არ იყო', ru: 'не был, не была' },
  me_ara: { ka: 'მე არა!', ru: 'не я!' },
  khach_shevchame: { ka: 'ხაჭაპური შევჭამე', ru: 'я съел хачапури' }, // ⚑ (из «Вчера»)
  aighe: { ka: 'აიღე', ru: 'ты взял' },
  ...Object.fromEntries(CAT_DAY.map(([ka, ru], i) => [`cat_${i + 1}`, { ka, ru }])),
  ...Object.fromEntries(MOM_NOTE.map(([ka, ru], i) => [`note_${i + 1}`, { ka, ru }])),
}

/* ───────── Вопросы финала (урок 15) — их же берёт экзамен ───────── */
const QUESTIONS: QuestionData[] = [
  { ka: 'ვინ მოვიდა?', ru: 'кто пришёл?', audio: 'q_vin_movida', answer: ['დედა', 'მოვიდა'], traps: ['დედამ', 'მოვედი', 'წავიდა'] },
  { ka: 'ვინ შეჭამა?', ru: 'кто съел?', audio: 'q_vin_shechama', answer: ['კატამ', 'შეჭამა'], traps: ['კატა', 'შევჭამე', 'დალია'] },
  { ka: 'ვინ იყიდა პური?', ru: 'кто купил хлеб?', audio: 'q_vin_iqida', answer: ['დედამ', 'იყიდა'], traps: ['დედა', 'ვიყიდე', 'პურს'] },
  { ka: 'რა მოხდა?', ru: 'что случилось?', audio: 'ramokhda', answer: ['ბიჭმა', 'გააღო', 'ფანჯარა'], traps: ['ბიჭი', 'დახურა', 'კარი'] },
  { ka: 'ნინო სად იყო?', ru: 'где была Нино?', audio: 'q_nino_sad', answer: ['ნინო', 'ბაზარში', 'იყო'], traps: ['ნინომ', 'ვიყავი'] },
  { ka: '', ru: 'Скажи: Нино ушла, а кот съел сыр', answer: ['ნინო', 'წავიდა', 'კატამ', 'შეჭამა', 'ყველი'], traps: ['ნინომ', 'კატა'] },
]

export const DATA: ModuleData = { id: 'past-who', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PAST_WHO_DATA = DATA
