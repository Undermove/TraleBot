// Модуль «Если бы я…» (if-dream) — раздел 12 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: Бомбора, Нино и кот летят на воздушном шаре над Грузией и мечтают вслух: вот бы дом у моря, я бы поехал в горы,
// если бы у меня были деньги… Главное правило модуля без терминов: мечта — «вот бы» (ნეტავ + მქონდეს),
// «я бы» — хвост დი на конце слова, «если бы» — რომ + მქონდეს. Мультики показывают это на глазах.
// Грузинский — копией из таблицы 17.8 плана и репозитория (material.json рядом); ⚑ — составные фразы (список в data.ts).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { BalloonOpts, WouldOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const balloonLevel = MECHANICS.balloonLevel(kit), wouldLevel = MECHANICS.wouldLevel(kit)
const balloon = (o: BalloonOpts): Step => S.of('balloonLevel', balloonLevel, o)
const would = (o: WouldOpts): Step => S.of('wouldLevel', wouldLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ Мультики-правила (раздел 12.3): ученик сам двигает сюжет, слово меняется на глазах ═════════ */
const EP_WISH: EpisodeDef = {
  title: 'Вот бы дом', cat: { x: 86 }, props: [{ id: 'house', ic: 'dream_house', x: 58, y: 8, w: 66 }, { id: 'money', ic: 'money_bag', x: 72, y: 20, w: 48, off: true }],
  async run(a) {
    a.at(22); a.mood('think')
    await a.tap('house', 'Бомбора видит большой дом. Нажми на него')
    a.pose('point'); a.word('დიდი სახლი მქონდეს', 'большой дом был бы у меня')
    a.note(`Дома у Бомборы нет — он только мечтает. Мечта — слово ${ka('მქონდეს')}: «был бы у меня».`); await a.wait(3400); a.unnote()
    await a.prefix({ add: 'ნეტავ', to: 'ნეტავ დიდი სახლი მქონდეს!', toRu: 'вот бы у меня был большой дом!', toA: 'netav_sakhli', space: true,
      drag: 'Скажи это как мечту: поставь «вот бы» в начало', choice: ['ნეტავ', 'მაქვს'], why: { 'მაქვს': `${ka('მაქვს')} — «у меня есть». А дома пока нет — это мечта` } })
    a.mood('cheer'); a.pose('jump'); await a.wait(1400)
    a.note(`${ka('ნეტავ')} — «вот бы». Есть — ${ka('მაქვს')}, мечта — ${ka('მქონდეს')}.`); await a.wait(3400); a.unnote()
    a.show('money'); a.cat('cheer', 'hop'); a.catSay('ნეტა ბევრი ფული მქონდეს.', 'neta_puli'); a.word('ნეტა ბევრი ფული მქონდეს.', 'вот бы у меня было много денег', 'neta_puli'); await a.wait(2400)
    a.catHush(); a.note(`Кот говорит короче: ${ka('ნეტა')} — тоже «вот бы».`); await a.wait(3000)
  },
}
const EP_ALIVE: EpisodeDef = {
  title: 'Вот бы брат', cat: { x: 86 }, props: [{ id: 'cubs', ic: 'brother', x: 58, y: 10, w: 64 }],
  async run(a) {
    a.at(22); a.word('მქონდეს', 'был бы у меня (вещь)', 'mkondes'); await a.wait(1000)
    await a.tap('cubs', 'Бомбора смотрит на двух медвежат-братьев. Нажми на них')
    a.mood('think')
    await a.swapAt(1, 'ყავ', { len: 3, hint: `Брат — живой. Для живых другое слово: поменяй ${ka('ქონ')} на ${ka('ყავ')}`, to: 'მყავდეს', toRu: 'был бы у меня (кто-то живой)', toA: 'mqavdes',
      choice: ['ყავ', 'ქონ'], why: { 'ქონ': `${ka('მქონდეს')} — про вещи: дом, деньги. Брат живой` } })
    a.mood('cheer'); a.say('ძალიან მინდა ძმა მყავდეს', 'minda_dzma'); a.word('ძალიან მინდა ძმა მყავდეს', 'очень хочу, чтобы у меня был брат', 'minda_dzma'); await a.wait(2400)
    a.hush(); a.note(`Вещь — ${ka('მქონდეს')}, живой (брат, собака, кот) — ${ka('მყავდეს')}.`); await a.wait(3400); a.unnote()
    a.cat('happy', 'tilt'); a.note(`${ka('მინდა')} — «хочу». ${ka('მინდა')} + ${ka('მყავდეს')} — тоже мечта.`); await a.wait(3000)
  },
}
const EP_WOULD: EpisodeDef = {
  title: 'Я бы поехал', cat: { x: 86 }, props: [{ id: 'sea', ic: 'seaside', x: 58, y: 8, w: 66 }, { id: 'bag', ic: 'bag', x: 62, y: 20, w: 48, off: true }],
  async run(a) {
    a.at(22)
    a.word('ვიცხოვრებ', 'буду жить (это план)', 'vitskhovreb'); await a.wait(1200)
    await a.tap('sea', 'Бомбора видит море. Нажми — и он замечтается')
    a.mood('think')
    await a.morph({ add: 'დი', to: 'ვიცხოვრებდი', toRu: 'я бы жил', toA: 'vitskhovrebdi', drag: `Это не план, а мечта. Прилепи ${ka('დი')} к концу` })
    a.mood('cheer'); a.pose('jump')
    a.note(`Хвост ${ka('დი')} — это «бы». ${ka('ვიცხოვრებ')} — буду жить, ${ka('ვიცხოვრებდი')} — жил бы.`); await a.wait(3600); a.unnote()
    a.show('bag'); a.pose('rest')
    a.word('ვიყიდი', 'куплю (завтра)', 'vikidi_f'); await a.wait(1000)
    await a.dropLast('Купил бы — тот же хвост. Сначала смахни последнюю букву', { to: 'ვიყიდ' })
    await a.morph({ add: 'დი', to: 'ვიყიდდი', toRu: 'я бы купил', toA: 'vikiddi', drag: `Прилепи ${ka('დი')}` })
    a.note(`${ka('ვიყიდი')} — куплю, ${ka('ვიყიდდი')} — купил бы.`); await a.wait(3000); a.unnote()
    a.word('წავალ', 'поеду (завтра)', 'tsaval_f'); await a.wait(1000)
    await a.swap({ hint: 'А «поеду» меняется сильнее. Нажми на слово — оно станет «поехал бы»', to: 'წავიდოდი', toRu: 'я бы поехал', toA: 'tsavidodi' })
    a.note(`И тут на конце ${ka('დი')}: ${ka('წავიდოდი')} — поехал бы.`); await a.wait(3200)
  },
}
const EP_YOU: EpisodeDef = {
  title: 'А ты бы?', cat: { x: 84 }, props: [{ id: 'island', ic: 'island', x: 58, y: 10, w: 60 }],
  async run(a) {
    a.at(22); a.word('ვიცხოვრებდი', 'я бы жил', 'vitskhovrebdi'); await a.wait(1000)
    a.cat('happy', 'tilt'); a.catSay('?'); await a.wait(800)
    await a.cut({ hint: `Бомбора спрашивает кота: «а ты?» Про тебя ${ka('ვ')} в начале нет — смахни её`, to: 'იცხოვრებდი', toRu: 'ты бы жил', toA: 'itskhovrebdi' })
    a.catHush(); await a.tap('island', 'Кот отвечает: на острове! Нажми на остров'); a.cat('cheer', 'hop')
    a.note(`Я — ${ka('ვიცხოვრებდი')}, ты — ${ka('იცხოვრებდი')}: без ${ka('ვ')}.`); await a.wait(3200); a.unnote()
    a.word('წავიდოდი', 'я бы поехал', 'tsavidodi'); await a.wait(1000)
    await a.swapAt(2, 'ხვ', { hint: `«Ты бы поехал» — вместо ${ka('ვ')} в середине ${ka('ხვ')}`, to: 'წახვიდოდი', toRu: 'ты бы поехал', toA: 'tsakhvidodi', choice: ['ხვ', 'ვ'],
      why: { 'ვ': `${ka('ვ')} — это «я». Про тебя — ${ka('ხვ')}` } })
    await a.swapAt(2, 'ვ', { len: 2, hint: `А про кота — снова ${ka('ვ')}…`, to: 'წავიდოდი', toRu: 'я бы поехал', toA: 'tsavidodi', choice: ['ვ', 'ხვ'] })
    await a.swapAt(7, 'ა', { hint: `…а на конце ${ka('ა')} вместо ${ka('ი')}: «он бы поехал»`, to: 'წავიდოდა', toRu: 'он бы поехал', toA: 'tsavidoda', choice: ['ა', 'ი'] })
    a.note(`${ka('წავიდოდი')} — я, ${ka('წახვიდოდი')} — ты, ${ka('წავიდოდა')} — он.`); await a.wait(3600)
  },
}
const EP_IF_HAD: EpisodeDef = {
  title: 'Если бы деньги', cat: { x: 86 }, props: [{ id: 'wallet', ic: 'wallet_empty', x: 58, y: 14, w: 56 }, { id: 'house', ic: 'house_coins', x: 60, y: 6, w: 66, off: true }],
  async run(a) {
    a.at(22); a.mood('think')
    await a.tap('wallet', 'Бомбора открывает кошелёк. Нажми на него')
    a.note('Пусто. Но помечтать можно!'); await a.wait(1800); a.unnote()
    a.gone('wallet'); a.show('house')
    await a.join({ left: 'ფული', right: 'მქონდეს, დიდ სახლს ვიყიდდი', glue: 'რომ', to: 'ფული რომ მქონდეს, დიდ სახლს ვიყიდდი', toRu: 'если бы у меня были деньги, я бы купил большой дом', toA: 'p_puli_sakhli',
      hint: `Склей мечту: «если бы» — ${ka('რომ')}` })
    a.mood('cheer'); a.pose('jump')
    a.note(`«Если бы» — ${ka('რომ')} и ${ka('მქონდეს')}. Дальше — что бы сделал: слово с ${ka('დი')}.`); await a.wait(3800); a.unnote()
    a.cat('happy', 'tilt'); a.word('რომ დრო მქონდეს', 'если бы у меня было время', 'rom_dro')
    a.note(`${ka('რომ')} может стоять и в самом начале: ${ka('რომ დრო მქონდეს')}.`); await a.wait(3200)
  },
}

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
// есть / вот бы
const HAVE_ZONES = { l: { cap: 'есть', ka: 'მაქვს' }, r: { cap: 'вот бы', ka: 'მქონდეს' } }
const HAVE_L = ['makvs', 'mqavs'], HAVE_R = ['mkondes', 'mqavdes', 'netav_sakhli', 'neta_puli', 'minda_dzma', 'minda_photo']
const haveCards = (n: number): SortCard[] => {
  const l = many(HAVE_L, Math.ceil(n / 2)), r = many(HAVE_R, Math.floor(n / 2))
  return kit.shuffle([...l, ...r]).map((k) => {
    const have = HAVE_L.includes(k)
    return { ic: String(W(k).ic), frame: W(k).ka, ru: '', side: have ? 'l' : 'r', audio: k,
      why: have ? `${ka(W(k).ka)} — «у меня есть»: уже есть` : `${ka(W(k).ka)} — мечта: «был бы у меня»` }
  })
}
// куплю (план) / купил бы (мечта)
const PLAN_ZONES = { l: { cap: 'завтра', ka: 'ვიყიდი' }, r: { cap: 'бы', ka: 'ვიყიდდი' } }
const PLAN_L = ['vikidi_f', 'tsaval_f', 'vitskhovreb'], PLAN_R = ['vikiddi', 'tsavidodi', 'vitskhovrebdi', 'did_sakhls', 'dzaghls_vikiddi']
const planCards = (n: number): SortCard[] => {
  const l = many(PLAN_L, Math.ceil(n / 2)), r = many(PLAN_R, Math.floor(n / 2))
  return kit.shuffle([...l, ...r]).map((k) => {
    const plan = PLAN_L.includes(k)
    return { ic: String(W(k).ic), frame: W(k).ka, ru: '', side: plan ? 'l' : 'r', audio: k,
      why: plan ? `${ka(W(k).ka)} — план на завтра, без ${ka('დი')}` : `${ka(W(k).ka)} — с ${ka('დი')} на конце: «бы»` }
  })
}
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }, fuse = false): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse, hint: false, lbl }, d), { mech: 'sortRounds' })
const balloonPart = (o: Omit<BalloonOpts, 'lbl' | 'rounds'> & { rounds?: number }): Part => P.of('balloonLevel', balloonLevel, { rounds: 2, ...o })
const wouldPart = (o: Omit<WouldOpts, 'lbl' | 'cards'> & { cards?: number }): Part => P.of('wouldLevel', wouldLevel, { cards: 1, ...o })

/* ═════════ Письмо-мечта Бомборы (урок 14) ═════════ */
const LETTER: [string, string, string][] = ['letter1', 'letter2', 'letter3', 'letter4', 'letter5', 'letter6'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k])
const LETTER_QS: [string, boolean][] = [['Бомбора мечтает о большом доме', true], ['Бомбора хотел бы жить в горах', false], ['Если бы было время, он прочитал бы книгу', true], ['В небе нет облаков', false]]

/* ═════════ «Пишу сам» и разбор ═════════ */
// «я бы»: что написали вместо — «куплю» или «купил»
const WOULD_FORM: Record<string, string> = {
  'ვიყიდი': 'ვიყიდდი', 'ვიყიდე': 'ვიყიდდი', 'წავალ': 'წავიდოდი', 'წავედი': 'წავიდოდი', 'ვიცხოვრებ': 'ვიცხოვრებდი', 'ვიცხოვრე': 'ვიცხოვრებდი', 'ვცხოვრობდი': 'ვიცხოვრებდი',
  'წავიკითხავ': 'წავიკითხავდი', 'წავიკითხე': 'წავიკითხავდი', 'დავისვენებ': 'დავისვენებდი', 'დავისვენე': 'დავისვენებდი', 'ვიმღერებ': 'ვიმღერებდი', 'ვიცეკვებ': 'ვიცეკვებდი', 'ვითამაშებ': 'ვითამაშებდი',
}
// «вот бы, если бы»: что написали вместо «был бы»
const WISH_FORM: Record<string, string> = { 'მაქვს': 'მქონდეს', 'მყავს': 'მყავდეს', 'მქონდა': 'მქონდეს' }
const DREAM_WORDS = ['ნეტავ', 'ნეტა', 'მინდა', 'რომ']
const fixWish: NonNullable<ReviewRules['checks']>[number] = (words, out, fixes, topics) => {
  if (!words.some((w) => DREAM_WORDS.includes(w))) return
  words.forEach((w, i) => { const t = WISH_FORM[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Это мечта, а не то, что есть: ${ka(t)}`); topics.add('wish') } })
}
const fixWould = (always: boolean): NonNullable<ReviewRules['checks']>[number] => (words, out, fixes, topics) => {
  if (!always && !words.includes('რომ')) return
  words.forEach((w, i) => { const t = WOULD_FORM[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(w.endsWith('დი') ? `${ka(w)} — так было. «Бы» — ${ka(t)}` : `«Бы» — с ${ka('დი')} на конце: ${ka(t)}`); topics.add('would') } })
}
const BASE: ReviewRules = {
  verbs: ['მქონდეს', 'მყავდეს', 'მინდა', 'წავიდოდი', 'წახვიდოდი', 'წავიდოდა', 'ვიცხოვრებდი', 'იცხოვრებდი', 'ვიყიდდი', 'იყიდდი', 'ვნახავდი', 'ვისწავლიდი', 'ვიმოგზაურებდი',
    'წავიკითხავდი', 'დავისვენებდი', 'ვიმღერებდი', 'ვიცეკვებდი', 'ვითამაშებდი', 'შევჭამდი', 'დავრჩებოდი', 'გავფრინდებოდი', 'დაგეხმარებოდი', 'გავაკეთებდი', 'ვოცნებობ'],
  verbsHint: 'Не хватает мечты: «был бы у меня» или слова с დი на конце…',
  ru: { 'ნეტავ': 'вот бы', 'ნეტა': 'вот бы', 'მინდა': 'хочу', 'ძალიან': 'очень', 'მქონდეს': 'был бы у меня', 'მყავდეს': 'был бы у меня (живой)', 'რომ': 'если бы', 'დიდი': 'большой', 'დიდ': 'большой',
    'სახლი': 'дом', 'სახლს': 'дом', 'ძმა': 'брат', 'ფოტოაპარატი': 'фотоаппарат', 'ბევრი': 'много', 'ფული': 'деньги', 'დრო': 'время', 'ძაღლს': 'собаку', 'წიგნს': 'книгу',
    'ზღვის': 'моря', 'პირას': 'у края', 'ზღვაზე': 'на море', 'კუნძულზე': 'на острове', 'მთაში': 'в горы, в горах', 'საქართველოში': 'в Грузию', 'სახლში': 'дома', 'მდიდარი': 'богатый',
    'ფრინველი': 'птица', 'ვიყო': 'был бы', 'წვიმდეს': 'шёл бы дождь', 'მე': 'я', 'ოცნება': 'мечта', 'ვოცნებობ': 'мечтаю',
    'წავიდოდი': 'поехал бы', 'ვიცხოვრებდი': 'жил бы', 'ვიყიდდი': 'купил бы', 'ვიმოგზაურებდი': 'путешествовал бы', 'წავიკითხავდი': 'прочитал бы', 'დავისვენებდი': 'отдохнул бы',
    'ვიმღერებდი': 'спел бы', 'ვიცეკვებდი': 'танцевал бы', 'ვითამაშებდი': 'поиграл бы', 'ვნახავდი': 'увидел бы', 'ვისწავლიდი': 'выучил бы', 'დავრჩებოდი': 'остался бы',
    'გავფრინდებოდი': 'улетел бы', 'დაგეხმარებოდი': 'помог бы тебе', 'შევჭამდი': 'поел бы', 'გავაკეთებდი': 'сделал бы' },
  topics: { wish: '«Вот бы»: был бы у меня', would: '«Я бы»: хвост დი' },
  praise: 'Ты помечтал по-грузински — без ошибок.',
  soft: true,
}
const RULES: ReviewRules = { ...BASE, checks: [fixWish, fixWould(false)] }
const RULES_WOULD: ReviewRules = { ...BASE, checks: [fixWish, fixWould(true)] }
const rules = (r: ReviewRules, sample: string[]): ReviewRules => ({ ...r, sample })
export const WRITES: Record<string, WriteOpts> = {
  wish: {
    topic: 'О чём ты мечтаешь?', ask: { ka: W('netav').ka + '…', ru: 'вот бы…', a: 'netav' }, pics: ['dream_house', 'brother'], min: 2,
    need: [{ label: 'мечта: მქონდეს или მყავდეს', hasAny: ['მქონდეს', 'მყავდეს'] }],
    rules: rules(RULES, ['ნეტავ დიდი სახლი მქონდეს', 'ძალიან მინდა ძმა მყავდეს']),
    bank: ['ნეტავ', 'მინდა', 'ძალიან', 'დიდი', 'სახლი', 'ძმა', 'ფოტოაპარატი', 'მქონდეს', 'მყავდეს'],
  },
  would: {
    topic: 'Что бы ты сделал?', ask: 'ras_izamdi', pics: ['seaside_live', 'dog_dream', 'travel'], min: 3,
    need: [{ label: 'три слова с დი на конце', endsWith: ['დი'], count: 3 }],
    rules: rules(RULES_WOULD, ['ზღვის პირას ვიცხოვრებდი', 'ძაღლს ვიყიდდი', 'მთაში წავიდოდი']),
    bank: ['ზღვის', 'პირას', 'მთაში', 'ზღვაზე', 'ძაღლს', 'დიდ', 'სახლს', 'ვიცხოვრებდი', 'წავიდოდი', 'ვიყიდდი', 'ვიმოგზაურებდი'], fold: true,
  },
  if: {
    topic: 'Если бы у тебя были деньги и время…', ask: 'ras_gaaketebdi', pics: ['house_coins', 'book_time', 'bird_fly'], min: 4,
    need: [{ label: 'есть რომ', hasAny: ['რომ'] }, { label: 'есть მქონდეს', hasAny: ['მქონდეს'] }, { label: 'два слова с დი на конце', endsWith: ['დი'], count: 2 }],
    rules: rules(RULES, ['ფული რომ მქონდეს დიდ სახლს ვიყიდდი', 'რომ დრო მქონდეს წიგნს წავიკითხავდი', 'ზღვის პირას ვიცხოვრებდი', 'ნეტავ დიდი სახლი მქონდეს']),
  },
  final: {
    topic: 'Расскажи Нино о своих мечтах', ask: 'ras_izamdi', pics: ['dream', 'seaside_live', 'house_coins'], min: 4,
    need: [{ label: 'вот бы: ნეტავ или მინდა', hasAny: ['ნეტავ', 'ნეტა', 'მინდა'] }, { label: 'если бы: რომ', hasAny: ['რომ'] }, { label: 'три слова с დი на конце', endsWith: ['დი'], count: 3 }],
    rules: rules(RULES_WOULD, ['ნეტავ დიდი სახლი მქონდეს', 'ფული რომ მქონდეს დიდ სახლს ვიყიდდი', 'მთაში წავიდოდი', 'რომ დრო მქონდეს წიგნს წავიკითხავდი']),
  },
}

/* ═════════ Уроки (раздел 12.4): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Вот бы… ──
  () => ({ act: 0, title: 'Вот бы…', sub: 'ნეტავ', levels: [
    { review: true, name: 'Из «В детстве»: тогда и сейчас', run: recall.use('before-child.shutterLevel', { rounds: 1, side: 'both', sets: ['pet'] }) },
    { name: 'Мультик: вот бы дом', run: S.episode(EP_WISH) },
    { name: 'Три мечты', run: S.learnRow(['netav', 'netav_sakhli', 'neta_puli']) },
    { name: 'Воздушный шар', run: balloon({ rounds: 4, set: 'wish', half: 'then', hint: true }) },
    { name: 'На слух: какая мечта', run: S.bubbleRounds({ pool: ['netav', 'netav_sakhli', 'neta_puli'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'ნეტავ დიდი სახლი მქონდეს!', text: 'Вот бы — ნეტავ. Мечта — მქონდეს: «был бы у меня».', items: kit.items(['netav', 'netav_sakhli', 'neta_puli']) } }),

  () => ({ act: 0, title: 'Вот бы брат', sub: 'მყავდეს', levels: [
    { review: true, name: 'Из «Моего дня»: про меня или про Нино', run: recall.myDay.meShe() },
    { name: 'Мультик: вот бы брат', run: S.episode(EP_ALIVE) },
    { name: 'Для живых', run: S.learnRow(['mqavdes', 'minda_dzma']) },
    { name: 'Воздушный шар', run: balloon({ rounds: 4, set: 'wish', half: 'then', hint: true }) },
    { name: 'История «Над морем»', run: S.storyListen(STORY.sea, 1, STORY_QS.sea[1]!) },
  ], end: { big: 'ძალიან მინდა ძმა მყავდეს', text: 'Вещь — მქონდეს, живой — მყავდეს.', items: kit.items(['mqavdes', 'minda_dzma']) } }),

  () => ({ act: 0, title: 'Хочу, чтобы было', sub: 'მინდა … მქონდეს', levels: [
    { review: true, name: 'На слух: какая мечта', run: S.bubbleRounds({ pool: ['netav_sakhli', 'neta_puli', 'minda_dzma'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Хочу и был бы', run: S.learnRow(['minda_photo', 'mkondes', 'minda_davlio']) },
    { name: 'Есть или мечта', run: S.sortRounds({ cards: haveCards(5), zones: HAVE_ZONES, intro: 'Что уже есть — влево, о чём мечтаешь — вправо' }) },
    { name: 'Воздушный шар на слух', run: balloon({ rounds: 4, set: 'wish', mode: 'ear' }) },
    { name: 'Подпиши картинки', run: S.labelLevel(['minda_photo', 'minda_davlio', 'minda_dzma']) },
  ], end: { big: 'მინდა ფოტოაპარატი მქონდეს', text: 'Есть — მაქვს, мечта — მქონდეს. И «хочу» — მინდა.', items: kit.items(['minda_photo', 'mkondes', 'minda_davlio']) } }),

  () => ({ act: 0, title: 'Мечта', sub: 'ოცნება', levels: [
    { review: true, name: 'Воздушный шар', run: balloon({ rounds: 2, set: 'wish', half: 'then' }) },
    { name: 'Мечта и мечтаю', run: S.learnRow(['otsneba', 'votsnebob', 'es_otsneba']) },
    { name: 'Что скажет Бомбора', run: would({ cards: 4, set: 'wish', hint: true }) },
    { name: 'Пишу сам: о чём мечтаю', run: S.writeLevel(WRITES.wish) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'ეს იყო ჩემი ოცნება', text: 'Мечта — ოცნება. И две свои мечты по-грузински.', items: kit.items(['otsneba', 'votsnebob', 'es_otsneba']) } }),

  () => ({ act: 0, title: 'Шар над горами', sub: 'საჰაერო ბურთი', levels: [
    { review: true, name: 'Из «Еды в городе»: прилавок', run: recall.cityFood.counter() },
    { name: 'Шар и «вот бы ты был здесь»', run: S.learnRow(['saaero', 'netav_aq']) },
    { name: 'Воздушный шар на слух', run: balloon({ rounds: 5, set: 'wish', mode: 'ear' }) },
    { name: 'История «В горах»', run: S.storyListen(STORY.mount, 2, STORY_QS.mount[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      balloonPart({ set: 'wish' }),
      P.bubble({ pool: ['minda_photo', 'minda_dzma', 'netav_aq'], listen: true }),
      sortPart(() => haveCards(2), HAVE_ZONES, true),
      recall.random(),
    ]) },
  ], end: { big: 'საჰაერო ბურთი', text: 'Часть «Вот бы…» пройдена: мечтаешь о вещах и о живых.', items: kit.items(['saaero', 'netav_aq']) } }),

  // ── Часть II. Я бы… ──
  () => ({ act: 1, title: 'Я бы поехал', sub: 'წავიდოდი', levels: [
    { review: true, name: 'Из «Завтра»: лента времени', run: recall.plansTomorrow.timeline() },
    { name: 'Мультик: хвост «бы»', run: S.episode(EP_WOULD) },
    { name: 'Поехал бы, жил бы, купил бы', run: S.learnRow(['tsavidodi', 'vitskhovrebdi', 'vikiddi', 'ras_izamdi']) },
    { name: 'Воздушный шар', run: balloon({ rounds: 4, set: 'would', half: 'then', hint: true }) },
    { name: 'На слух: что бы сделал', run: S.bubbleRounds({ pool: ['tsavidodi', 'vitskhovrebdi', 'vikiddi'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'წავიდოდი', text: 'Хвост დი — это «бы»: ვიცხოვრებ — буду жить, ვიცხოვრებდი — жил бы.', items: kit.items(['tsavidodi', 'vitskhovrebdi', 'vikiddi', 'ras_izamdi']) } }),

  () => ({ act: 1, title: 'А ты бы?', sub: 'იცხოვრებდი', levels: [
    { review: true, name: 'На слух: я бы', run: S.bubbleRounds({ pool: ['tsavidodi', 'vitskhovrebdi', 'vikiddi'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Мультик: а ты бы?', run: S.episode(EP_YOU) },
    { name: 'Ты бы, он бы', run: S.learnRow(['itskhovrebdi', 'tsakhvidodi', 'tsavidoda', 'sad_itskhovrebdi']) },
    { name: 'Что бы ты сделал', run: would({ cards: 4, set: 'would', hint: true }) },
    { name: 'История «Где бы ты жил?»', run: S.storyListen(STORY.live, 3, STORY_QS.live[3]!) },
  ], end: { big: 'სად იცხოვრებდი?', text: 'Я — ვიცხოვრებდი, ты — იცხოვრებდი, он — წავიდოდა.', items: kit.items(['itskhovrebdi', 'tsakhvidodi', 'tsavidoda', 'sad_itskhovrebdi']) } }),

  () => ({ act: 1, title: 'Я бы купил', sub: 'ვიყიდდი', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Купил бы, увидел бы, выучил бы', run: S.learnRow(['did_sakhls', 'dzaghls_vikiddi', 'vnakhavdi', 'vistsavlidi']) },
    { name: 'Воздушный шар на слух', run: balloon({ rounds: 4, set: 'would', mode: 'ear' }) },
    { name: 'Завтра или бы', run: S.sortRounds({ cards: planCards(5), zones: PLAN_ZONES, intro: 'План на завтра — влево, мечта с დი — вправо' }) },
    { name: 'Поймай «бы»', run: S.catchLevel({ pool: ['tsavidodi', 'vikiddi', 'vnakhavdi', 'vistsavlidi'], rounds: 4 }) },
  ], end: { big: 'დიდ სახლს ვიყიდდი', text: 'Куплю — ვიყიდი, купил бы — ვიყიდდი.', items: kit.items(['did_sakhls', 'dzaghls_vikiddi', 'vnakhavdi', 'vistsavlidi']) } }),

  () => ({ act: 1, title: 'Путешествовал бы', sub: 'ვიმოგზაურებდი', levels: [
    { review: true, name: 'Воздушный шар', run: balloon({ rounds: 2, set: 'would', half: 'then' }) },
    { name: 'Путешествовал бы, отдохнул бы', run: S.learnRow(['vimogzaurebdi', 'davisvenebdi', 'vimgherebdi', 'vitsekvebdi']) },
    { name: 'Собери ответ', run: would({ cards: 3, set: 'would', build: true, hint: true }) },
    { name: 'История «Что бы ты купил?»', run: S.storyListen(STORY.buy, 4, STORY_QS.buy[4]!) },
    { name: 'Пишу сам: что бы ты сделал', run: S.writeLevel(WRITES.would) },
  ], end: { big: 'ვიმოგზაურებდი', text: 'Путешествовал бы, отдохнул бы, спел бы — всё с დი на конце. И три свои фразы.', items: kit.items(['vimogzaurebdi', 'davisvenebdi', 'vimgherebdi', 'vitsekvebdi']) } }),

  // урок 10 — финал части II: игры, потом мини-разговор
  (ctx) => {
    kit.talkGame({
      title: 'Что бы ты сделал?', sub: ctx.sub, who: 'спрашивает в корзине шара', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Воздушный шар на слух', run: balloon({ rounds: 5, set: 'would', mode: 'ear' }) },
        { name: 'Всё вместе', run: kit.mix([
          wouldPart({ set: 'would' }),
          sortPart(() => planCards(2), PLAN_ZONES, true),
          P.bubble({ pool: ['vimogzaurebdi', 'davisvenebdi', 'vitsekvebdi'], listen: true }),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Если бы у меня было… ──
  () => ({ act: 2, title: 'Если бы были деньги', sub: 'ფული რომ მქონდეს', levels: [
    { review: true, name: 'Что бы ты сделал', run: would({ cards: 2, set: 'would' }) },
    { name: 'Мультик: если бы деньги', run: S.episode(EP_IF_HAD) },
    { name: 'Если бы', run: S.learnRow(['puli_rom', 'p_puli_sakhli', 'rom_dro']) },
    { name: 'Воздушный шар: склей мечту', run: balloon({ rounds: 4, set: 'if', half: 'both', hint: true }) },
    { name: 'На слух: если бы', run: S.bubbleRounds({ pool: ['puli_rom', 'p_puli_sakhli', 'rom_dro'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'ფული რომ მქონდეს, დიდ სახლს ვიყიდდი', text: '«Если бы» — რომ + მქონდეს. Дальше — слово с დი.', items: kit.items(['puli_rom', 'p_puli_sakhli', 'rom_dro']) } }),

  () => ({ act: 2, title: 'Если бы было время', sub: 'რომ დრო მქონდეს', levels: [
    { review: true, name: 'Воздушный шар', run: balloon({ rounds: 2, set: 'if', half: 'then' }) },
    { name: 'Время и помощь', run: S.learnRow(['p_dro_tsigni', 'p_dro_dakhm', 'dagekhmarebodi']) },
    { name: 'Что бы ты сделал', run: would({ cards: 3, set: 'if', hint: true }) },
    { name: 'История «Мечты Бомборы»', run: S.storyListen(STORY.voice, 5, STORY_QS.voice[5]!) },
    { name: 'Пары: если бы', run: S.pairsLevel(['p_puli_sakhli', 'p_dro_tsigni', 'p_dro_dakhm', 'rom_dro']) },
  ], end: { big: 'რომ დრო მქონდეს, დაგეხმარებოდი', text: 'Если бы было время — რომ დრო მქონდეს.', items: kit.items(['p_dro_tsigni', 'p_dro_dakhm', 'dagekhmarebodi']) } }),

  () => ({ act: 2, title: 'Если бы я был птицей', sub: 'რომ ფრინველი ვიყო', levels: [
    { review: true, name: 'Из «В детстве»: фотоальбом', run: recall.use('before-child.albumLevel', { rounds: 1, mode: 'text', who: 'mix' }) },
    { name: 'Если бы я был…', run: S.learnRow(['p_prinveli', 'p_mdidari', 'p_tsvimdes']) },
    { name: 'Воздушный шар: начало мечты', run: balloon({ rounds: 5, set: 'if', half: 'if' }) },
    { name: 'Поймай «бы»', run: S.catchLevel({ pool: ['vimogzaurebdi', 'dagekhmarebodi', 'vitskhovrebdi', 'tsavidodi'], rounds: 4 }) },
    { name: 'Собери ответ', run: would({ cards: 3, set: 'if', build: true }) },
  ], end: { big: 'რომ ფრინველი ვიყო, გავფრინდებოდი', text: 'Если бы я был птицей — улетел бы. Если бы шёл дождь — остался бы дома.', items: kit.items(['p_prinveli', 'p_mdidari', 'p_tsvimdes']) } }),

  () => ({ act: 2, title: 'Письмо-мечта', sub: 'читаем письмо', levels: [
    { review: true, name: 'На слух: если бы', run: S.bubbleRounds({ pool: ['p_prinveli', 'p_tsvimdes', 'p_mdidari'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Письмо Бомборы', run: S.readLevel({ title: 'Письмо из корзины шара', text: LETTER, qs: LETTER_QS }) },
    { name: 'Пишу сам: если бы', run: S.writeLevel(WRITES.if) },
    { name: 'Пары: мечты', run: S.pairsLevel(['p_puli_sakhli', 'p_dro_tsigni', 'p_prinveli', 'p_tsvimdes']) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'письмо прочитано', text: 'Ты прочитал письмо Бомборы без перевода и написал своё.', items: LETTER.slice(0, 3).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: игры на слух, история, «Пишу сам», потом Нино спрашивает по-грузински вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'А ты о чём мечтаешь?', sub: ctx.sub, who: 'спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Воздушный шар: всё вперемешку на слух', run: balloon({ rounds: 6, set: 'mix', half: 'both', mode: 'ear' }) },
  { name: 'Что бы ты сделал', run: would({ cards: 4, set: 'if' }) },
  { name: 'История «А ты что бы сделал?»', run: S.storyListen(STORY.talk, 5, STORY_QS.talk[5]!) },
  { name: 'Пишу сам: расскажи Нино', run: S.writeLevel(WRITES.final) },
]
const CAN = ['скажу «вот бы…» о вещах и о живых', 'скажу, что бы я сделал, — и спрошу тебя', 'скажу «если бы у меня были деньги, время…»', 'прочитаю письмо-мечту и напишу своё']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
const MID_QS = talkQs([
  { ka: 'რას იზამდი?', ru: 'что бы ты сделал?', audio: 'ras_izamdi', answer: ['ვიმოგზაურებდი', 'დავისვენებდი'], traps: ['დავისვენე'] },
  { ka: 'სად იცხოვრებდი?', ru: 'где бы ты жил?', audio: 'sad_itskhovrebdi', answer: ['ზღვის', 'პირას', 'ვიცხოვრებდი'], traps: ['ვიცხოვრებ'] },
  { ka: 'რას იყიდდი?', ru: 'что бы ты купил?', audio: 'ras_ikiddi', answer: ['ძაღლს', 'ვიყიდდი'], traps: ['ვიყიდი', 'ვიყიდე'] },
])
const OWN_QS = talkQs(DATA.QUESTIONS)
export const TALK_QS = [...MID_QS, ...OWN_QS]
export const TALK_RULES = talkRules({ ...RULES_WOULD, ru: { ...RULES_WOULD.ru, 'დავისვენე': 'я отдохнул', 'ვიცხოვრებ': 'буду жить', 'ვიყიდი': 'куплю', 'ვიყიდე': 'купил', 'ვცხოვრობდი': 'я жил', 'წავალ': 'пойду', 'წავედი': 'я пошёл', 'წავიკითხავ': 'прочитаю', 'წავიკითხე': 'прочитал' } }, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 12.4). */
export const ADDS: number[] = [3, 2, 3, 3, 2, 4, 4, 4, 4, 0, 3, 3, 3, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
