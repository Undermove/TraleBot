// Модуль «И тут вдруг» (before-suddenly) — раздел 6 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: Бомбора рисует комикс про вчерашний вечер. Кадр «шло подолгу» — в волнистой рамке, «случилось разом» — со вспышкой.
// На ленте времени то, что шло, тянется полосой, а то, что случилось, втыкается булавкой. Кот путает рамки — ученик правит.
// Грузинский — копией из таблицы 17.2 плана и репозитория (material.json рядом); ⚑ — составные фразы (список в material.json).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { ComicOpts, StretchOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const stretchLevel = MECHANICS.stretchLevel(kit), comicLevel = MECHANICS.comicLevel(kit)
const stretch = (o: StretchOpts): Step => S.of('stretchLevel', stretchLevel, o)
const comic = (o: ComicOpts): Step => S.of('comicLevel', comicLevel, o)
const stretchPart = (o: Omit<StretchOpts, 'lbl'>): Part => P.of('stretchLevel', stretchLevel, o)
const comicPart = (o: Omit<ComicOpts, 'lbl'>): Part => P.of('comicLevel', comicLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
Object.assign(kit.CAP, { did: 'делал', what: 'что', who: 'кто', happened: 'что случилось' })
const nino = (sub = 'спрашивает про вчера') => kit.chatEl('Нино', sub)

/* ═════════ Колоды ленты: что уже знакомо к уроку ═════════ */
const POOL_1 = ['vkitkhulobdi', 'p_book_long', 'tsavikitkhe']
const POOL_2 = [...POOL_1, 'p_tv', 'p_dinner', 'vamzadebdi', 'p_cafe', 'p_tea']
const POOL_4 = [...POOL_2, 'tovda', 'bneloda', 'tsioda', 'medzina', 'p_letter']
const POOL_6 = [...POOL_4, 'p_nino_rang', 'p_phone_rang', 'p_phone_ringing']
const POOL_8 = [...POOL_6, 'p_rain_began', 'p_street', 'tsvimda', 'p_nino_came', 'p_knock']
const POOL_ALL = [...POOL_8, 'p_apple', 'p_cat_ate', 'gaiqtsa', 'p_key_lost', 'p_key_found', 'p_very_cold', 'p_sun']

/* ═════════ Мультики-правила (раздел 6.3): ученик сам двигает сюжет, слово меняется на глазах ═════════ */
const EP_WAS_READING: EpisodeDef = {
  title: 'Весь вечер с книгой', cat: { x: 86 }, props: [{ id: 'book', ic: 'read', x: 56, y: 12, w: 62 }, { id: 'done', ic: 'read_once', x: 56, y: 12, w: 62, off: true }],
  async run(a) {
    a.at(22); a.word('ვკითხულობ', 'я читаю', 'vkitkhulob'); await a.wait(1000)
    await a.tap('book', 'Бомбора читает. Перелистни страницу')
    a.pose('point'); await a.sepia(true)
    a.word('ვკითხულობ', 'я читаю', 'vkitkhulob'); await a.wait(500)
    await a.stretch('Вчера он читал весь вечер — подолгу. Растяни слово пальцем')
    await a.join('დი', `Шло подолгу — прилепи хвост ${ka('დი')} к концу`, { to: 'ვკითხულობდი', toRu: 'я читал (подолгу)', toA: 'vkitkhulobdi' })
    a.note(`Шло подолгу — хвост ${ka('დი')}, как в «В детстве». Это полоса на ленте.`); await a.wait(3200); a.unnote()
    a.gone('book'); a.show('done'); a.cat('happy', 'tilt')
    a.word('წავიკითხე', 'я прочитал (разом)', 'tsavikitkhe')
    await a.flash('А тут дочитал — разом, и всё. Нажми на слово')
    a.note(`Разом — без хвоста: ${ka('წავიკითხე')}. Это булавка на ленте.`); await a.wait(3200); a.unnote()
    a.mood('cheer'); a.word('წიგნს ვკითხულობდი', 'я читал книгу', 'p_book_long'); await a.wait(1800)
  },
}
const EP_WEATHER: EpisodeDef = {
  title: 'Погода за окном', cat: { x: 86 }, props: [{ id: 'dark', ic: 'dark', x: 56, y: 12, w: 60 }, { id: 'snow', ic: 'snow', x: 56, y: 12, w: 60, off: true }, { id: 'cold', ic: 'cold', x: 56, y: 12, w: 60, off: true }],
  async run(a) {
    a.at(22); a.pose('rest'); await a.sepia(true)
    a.word('ბნელოდა', 'было темно', 'bneloda')
    await a.stretch('Вчера вечером за окном было темно. Весь вечер — растяни')
    await a.tap('dark', 'А что ещё было за окном? Нажми на окно')
    a.gone('dark'); a.show('snow'); a.word('თოვდა', 'шёл снег', 'tovda')
    await a.stretch('Снег шёл долго. Тяни полосой')
    a.gone('snow'); a.show('cold'); a.mood('think'); a.cat('sleep')
    a.word('ციოდა', 'было холодно', 'tsioda')
    await a.stretch('И холодно было весь вечер')
    a.note(`Погода тогда — всегда подолгу: ${ka('ბნელოდა')}, ${ka('თოვდა')}, ${ka('ციოდა')}. Хвост ${ka('და')}.`); await a.wait(3600); a.unnote()
    a.word('ძალიან ციოდა', 'было очень холодно', 'p_very_cold')
    a.note(`${ka('ძალიან')} — очень.`); await a.wait(2200)
  },
}
const EP_RANG: EpisodeDef = {
  title: 'И тут звонок', cat: { x: 86 }, props: [{ id: 'book', ic: 'read_long', x: 54, y: 12, w: 60 }, { id: 'phone', ic: 'phone_once', x: 54, y: 12, w: 60, off: true }],
  async run(a) {
    a.at(22); a.word('ვკითხულობდი', 'я читал (подолгу)', 'vkitkhulobdi'); await a.wait(700)
    await a.stretch('Бомбора читал весь вечер. Растяни')
    a.gone('book'); a.show('phone'); a.pose('jump'); a.cat('cheer', 'hop')
    a.word('ნინომ დარეკა', 'Нино позвонила', 'p_nino_rang')
    await a.flash('И тут — звонок! Разом. Нажми — вспышка')
    a.note(`${ka('დარეკა')} — позвонила, разом. Кто позвонил — с ${ka('მ')}: ${ka('ნინომ')}.`); await a.wait(3400); a.unnote()
    a.pose('rest')
    await a.join({ left: 'ვკითხულობდი,', right: 'ნინომ დარეკა', glue: 'როცა', toRu: 'я читал, когда позвонила Нино', toA: 'p_read_rang', hint: `Склей половинки словом «когда» — ${ka('როცა')}` })
    a.note(`Что шло — потом ${ka('როცა')} — что случилось.`); await a.wait(2800)
  },
}
const EP_SUDDENLY: EpisodeDef = {
  title: 'Вдруг дождь', cat: { x: 88 }, props: [{ id: 'sun', ic: 'sun', x: 70, y: 4, w: 40 }, { id: 'rain', ic: 'rain_once', x: 58, y: 8, w: 62, off: true }],
  async run(a) {
    a.at(12); a.word('მივდიოდი', 'я шёл (подолгу)', 'mivdiodi'); await a.move(34)
    await a.stretch('Бомбора шёл по улице долго. Растяни')
    a.word('ქუჩაში მივდიოდი', 'я шёл по улице', 'p_street'); await a.wait(1400)
    a.gone('sun'); a.show('rain'); a.mood('think'); a.cat('sleep')
    a.word('წვიმა დაიწყო', 'начался дождь', 'p_rain_began'); await a.wait(600)
    await a.prefix({ add: 'უცებ', to: 'უცებ წვიმა დაიწყო', toRu: 'вдруг начался дождь', toA: 'p_suddenly_rain', space: true, drag: `Вдруг! Прилепи ${ka('უცებ')} в начало` })
    await a.flash('Случилось разом — вспышка!')
    a.note(`${ka('უცებ')} — вдруг. После него почти всегда разовое: ${ka('დაიწყო')}, а не ${ka('წვიმდა')}.`); await a.wait(3800)
  },
}
const EP_WHAT_HAPPENED: EpisodeDef = {
  title: 'Что случилось?', cat: { x: 86 }, props: [{ id: 'eat', ic: 'eat_long', x: 54, y: 12, w: 58 }, { id: 'came', ic: 'came_once', x: 54, y: 12, w: 58, off: true }],
  async run(a) {
    a.at(22); a.cat('happy', 'tilt'); a.catSay('რა მოხდა?', 'ra_mokhda'); await a.wait(1500)
    a.note(`${ka('რა მოხდა?')} — что случилось? Кот хочет историю.`); await a.wait(2200); a.unnote(); a.catHush()
    a.word('ვჭამდი', 'я ел (подолгу)', 'vchamdi')
    await a.stretch('Бомбора ужинал. Долго. Растяни')
    a.gone('eat'); a.show('came'); a.pose('wave')
    await a.join({ left: 'ვჭამდი,', right: 'ნინო მოვიდა', glue: 'როცა', toRu: 'я ел, когда пришла Нино', toA: 'p_ate_came', hint: `И тут пришла Нино. Склей: ${ka('როცა')}` })
    a.note(`Пришла — без ${ka('მ')}: ${ka('ნინო მოვიდა')}. Позвонила — с ${ka('მ')}: ${ka('ნინომ დარეკა')}.`); await a.wait(3800)
  },
}
const EP_THEN: EpisodeDef = {
  title: 'Потом и в это время', cat: { x: 86 }, props: [{ id: 'tea', ic: 'tea', x: 56, y: 14, w: 48 }, { id: 'cheese', ic: 'catcheese', x: 56, y: 12, w: 58, off: true }],
  async run(a) {
    a.at(22); a.word('კაფეში შევედი', 'я зашёл в кафе', 'p_cafe'); await a.wait(1200)
    await a.tap('tea', 'А что было потом? Нажми на чай')
    a.word('ჩაი დავლიე', 'я выпил чай', 'p_tea'); await a.wait(500)
    await a.prefix({ add: 'მერე', to: 'მერე ჩაი დავლიე', toRu: 'потом я выпил чай', space: true, drag: `Одно за другим: прилепи ${ka('მერე')} — «потом»` })
    a.note(`${ka('მერე')} — потом: сначала одно, затем другое.`); await a.wait(2600); a.unnote()
    a.gone('tea'); a.show('cheese'); a.cat('cheer', 'hop')
    a.word('კატამ ყველი შეჭამა.', 'кот съел сыр', 'letter7'); await a.wait(400)
    await a.prefix({ add: 'ამ დროს', to: 'ამ დროს კატამ ყველი შეჭამა.', toRu: 'в это время кот съел сыр', toA: 'letter7', space: true, drag: `Пока Бомбора пил чай, кот… Прилепи ${ka('ამ დროს')}` })
    a.note(`${ka('ამ დროს')} — в это время: пока шло одно, случилось другое.`); await a.wait(3200)
  },
}

/* ═════════ Переписка с Нино ═════════ */
const WHEN_STEP: NinoStepDef = {
  ask: ['რას აკეთებდი, როცა დავრეკე?', 'что ты делал, когда я позвонила?', 'q_when_rang'], pics: ['read_long'], slots: ['what', 'did'], need: ['წიგნს', 'ვკითხულობდი'],
  tiles: [['წიგნს', 'what'], ['ჩაის', 'what'], ['ვკითხულობდი', 'did'], ['წავიკითხე', 'did'], ['ვკითხულობ', 'did']],
  bad: { 'ჩაის': `Посмотри на картинку: там книга — ${ka('წიგნს')}`, 'წავიკითხე': `${ka('წავიკითხე')} — прочитал, разом. А читал, когда она звонила, — подолгу: ${ka('ვკითხულობდი')}`, 'ვკითხულობ': `${ka('ვკითხულობ')} — читаю сейчас. Вчера, подолгу — ${ka('ვკითხულობდი')}` },
  audio: 'p_book_long', ru: 'я читал книгу' }
const RAS_STEP: NinoStepDef = {
  ask: ['რას აკეთებდი?', 'что ты делал?', 'ras_aketebdi'], pics: ['tv_long'], slots: ['what', 'did'], need: ['ტელევიზორს', 'ვუყურებდი'],
  tiles: [['ტელევიზორს', 'what'], ['ტელევიზორი', 'what'], ['ვუყურებდი', 'did'], ['ვამზადებდი', 'did']],
  bad: { 'ტელევიზორი': `Смотрел что — ${ka('ტელევიზორს')}, с ${ka('ს')} на конце`, 'ვამზადებდი': `${ka('ვამზადებდი')} — готовил. На картинке телевизор: ${ka('ვუყურებდი')}` },
  audio: 'p_tv', ru: 'я смотрел телевизор' }
const RAIN_STEP: NinoStepDef = {
  ask: ['რა მოხდა?', 'что случилось?', 'ra_mokhda'], pics: ['rain_once'], slots: ['what', 'happened'], need: ['წვიმა', 'დაიწყო'],
  tiles: [['წვიმა', 'what'], ['დაიწყო', 'happened'], ['წვიმდა', 'happened'], ['წვიმს', 'happened']],
  bad: { 'წვიმდა': `${ka('წვიმდა')} — шёл подолгу. А «что случилось» — разом: ${ka('წვიმა დაიწყო')}`, 'წვიმს': `${ka('წვიმს')} — идёт сейчас. Случилось вчера: ${ka('დაიწყო')}` },
  audio: 'p_rain_began', ru: 'начался дождь' }
const RANG_STEP: NinoStepDef = {
  ask: ['რა მოხდა?', 'что случилось?', 'ra_mokhda'], pics: ['phone_once'], slots: ['who', 'happened'], need: ['ნინომ', 'დარეკა'],
  tiles: [['ნინომ', 'who'], ['ნინო', 'who'], ['დარეკა', 'happened'], ['დავრეკე', 'happened']],
  bad: { 'ნინო': `Позвонила — «кто сделал», с ${ka('მ')}: ${ka('ნინომ')}`, 'დავრეკე': `${ka('დავრეკე')} — «я позвонил». Позвонила Нино: ${ka('დარეკა')}` },
  audio: 'p_nino_rang', ru: 'Нино позвонила' }
const plain = (s: NinoStepDef): NinoStepDef => ({ ...s, plain: true, intro: undefined, guide: undefined })

/* ═════════ Сортировки ═════════ */
const GAP = '<span class="gap"></span>'
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
// подолгу / разом: картинка без метки (её надо угадать)
const KIND_ZONES = { l: { cap: 'шло подолгу', ka: '…დი' }, r: { cap: 'случилось разом', ka: 'წავიკითხე' } }
const kindCards = (pool: string[], n: number): SortCard[] => many(pool, n).map((k) => {
  const w = W(k), long = w.kind === 'long'
  return { ic: String(w.pic ?? w.ic), frame: w.ka, ru: '', side: long ? 'l' : 'r', audio: k,
    why: long ? `${ka(w.ka)} — ${w.ru}: шло подолгу, полосой` : `${ka(w.ka)} — ${w.ru}: случилось разом, булавкой` }
})
// кто пришёл / кто позвонил: ნინო или ნინომ
const WHO_ZONES = { l: { cap: 'пришла', ka: 'ნინო' }, r: { cap: 'позвонила', ka: 'ნინომ' } }
const WHO: [string, string, 'l' | 'r', string][] = [['came', 'მოვიდა', 'l', 'Нино пришла'], ['came', 'შემოვიდა', 'l', 'Нино вошла'], ['phone', 'დარეკა', 'r', 'Нино позвонила'], ['laugh', 'გაიცინა', 'r', 'Нино засмеялась']]
const whoCards = (n: number): SortCard[] => many(WHO, n).map(([ic, verb, side, ru]) => ({ ic, frame: `${GAP} ${verb}`, ru, side, // ⚑ «ნინო(მ) …»
  why: side === 'l' ? `${ka(verb)} — пришла, вошла: без ${ka('მ')}` : `${ka(verb)} — «кто сделал»: с ${ka('მ')}, ${ka('ნინომ')}` }))
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }, fuse = false): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ Письмо Бомборы (урок 14, раздел 6.5) ═════════ */
const LETTER: [string, string, string][] = ['letter1', 'letter2', 'letter3', 'letter4', 'letter5', 'letter6', 'letter7', 'letter8'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k])
const LETTER_QS: [string, boolean][] = [['Бомбора вчера вечером читал книгу', true], ['Вечером светило солнце', false], ['Свет погас вдруг', true], ['Кот съел хлеб', false]]

/* ═════════ «Пишу сам» и разбор (раздел 6.5) ═════════ */
const LONG_I = ['ვკითხულობდი', 'ვუყურებდი', 'ვამზადებდი', 'მეძინა', 'ვწერდი', 'ვჭამდი', 'მივდიოდი', 'ვსვამდი']
const ONCE = ['წავიკითხე', 'დარეკა', 'დაიწყო', 'მოვიდა', 'შემოვიდა', 'დააკაკუნა', 'ჩამოვარდა', 'გაიქცა', 'შეჭამა', 'ჩაქრა', 'გაიცინა', 'დავინახე', 'დავკარგე', 'ვიპოვე', 'შევედი', 'დავლიე', 'მოხდა', 'წავედი']
const WEATHER = ['წვიმდა', 'თოვდა', 'ბნელოდა', 'ციოდა', 'ანათებდა', 'რეკავდა']
// разом вместо «шло» перед როცა: что шло фоном, то подолгу
const ONCE_TO_LONG: Record<string, string> = { 'წავიკითხე': 'ვკითხულობდი', 'წავედი': 'მივდიოდი' }
const NOW_TO_LONG: Record<string, string> = { 'ვკითხულობ': 'ვკითხულობდი', 'წვიმს': 'წვიმდა' }
// «кто сделал» с მ: позвонила, засмеялась, съел; пришла, вошла, убежала — без მ
const ERG = ['დარეკა', 'გაიცინა', 'შეჭამა', 'დააკაკუნა'], ABS = ['მოვიდა', 'შემოვიდა', 'გაიქცა']
const RULES: ReviewRules = {
  verbs: [...LONG_I, ...ONCE, ...WEATHER, ...Object.keys(NOW_TO_LONG), 'დავრეკე', 'ვიყავი', 'იყავი', 'ვიყიდე'],
  verbsHint: 'Не хватает слова-действия: читал, позвонила, начался…',
  ru: { 'გუშინ': 'вчера', 'საღამოს': 'вечером', 'დილით': 'утром', 'უცებ': 'вдруг', 'როცა': 'когда', 'მერე': 'потом', 'ამ': 'в это', 'დროს': 'время', 'და': 'и', 'მე': 'я',
    'წიგნს': 'книгу', 'წერილს': 'письмо', 'ტელევიზორს': 'телевизор', 'ვახშამს': 'ужин', 'ქუჩაში': 'по улице', 'სახლში': 'дома', 'კაფეში': 'в кафе', 'ჩაი': 'чай', 'ყველი': 'сыр', 'ვაშლი': 'яблоко',
    'წვიმა': 'дождь', 'ტელეფონი': 'телефон', 'ტელეფონმა': 'телефон', 'ნინო': 'Нино', 'ნინომ': 'Нино', 'კატა': 'кот', 'კატამ': 'кот', 'ბიჭი': 'мальчик', 'შუქი': 'свет', 'მზე': 'солнце', 'კარზე': 'в дверь', 'გასაღები': 'ключ', 'ძალიან': 'очень', 'კი': 'да', 'არა': 'нет',
    'ვკითხულობდი': 'я читал', 'ვუყურებდი': 'я смотрел', 'ვამზადებდი': 'я готовил', 'მეძინა': 'я спал', 'ვწერდი': 'я писал', 'ვჭამდი': 'я ел', 'მივდიოდი': 'я шёл', 'ვსვამდი': 'я пил',
    'წვიმდა': 'шёл дождь', 'თოვდა': 'шёл снег', 'ბნელოდა': 'было темно', 'ციოდა': 'было холодно', 'ანათებდა': 'светило', 'რეკავდა': 'звонил',
    'წავიკითხე': 'я прочитал', 'დარეკა': 'позвонил(а)', 'დაიწყო': 'начался', 'მოვიდა': 'пришёл, пришла', 'შემოვიდა': 'вошла', 'დააკაკუნა': 'постучал', 'ჩამოვარდა': 'упало', 'გაიქცა': 'убежал',
    'შეჭამა': 'съел', 'ჩაქრა': 'погас', 'გაიცინა': 'засмеялась', 'დავინახე': 'я увидел', 'დავკარგე': 'я потерял', 'ვიპოვე': 'я нашёл', 'შევედი': 'я зашёл', 'დავლიე': 'я выпил', 'მოხდა': 'случилось', 'წავედი': 'я пошёл',
    'ვიყავი': 'я был', 'ვიყიდე': 'я купил' },
  fix: {},
  topics: { suddenly: '«Вдруг начался дождь»', when: '«Читал, когда позвонила»', who: '«Нино позвонила» и «Нино пришла»', long: '«Шло подолгу»' },
  praise: 'Ты рассказал историю без ошибок.',
  soft: true,
  checks: [
    // «вдруг» + «шёл дождь» → случилось разом: начался дождь
    (words, out, fixes, topics) => {
      const i = words.indexOf('უცებ')
      if (i < 0) return
      words.forEach((w, j) => { if (j > i && w === 'წვიმდა') { out[j] = `<s>${w}</s> <ins>წვიმა დაიწყო</ins>`; fixes.push(`После ${ka('უცებ')} — разовое: ${ka('წვიმა დაიწყო')}`); topics.add('suddenly') } })
    },
    // до როცა — то, что шло фоном: подолгу
    (words, out, fixes, topics) => {
      const at = words.indexOf('როცა')
      if (at < 0) return
      words.forEach((w, j) => { const t = ONCE_TO_LONG[w]; if (j < at && t) { out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Фоном шло подолгу — ${ka(t)}. ${ka(w)} — разом, до конца`); topics.add('when') } })
    },
    // вчера + «сейчас» → подолгу тогда
    (words, out, fixes, topics) => {
      if (!words.some((w) => ['გუშინ', 'როცა', 'საღამოს'].includes(w))) return
      words.forEach((w, j) => { const t = NOW_TO_LONG[w]; if (t && out[j] === w) { out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Это было вчера, подолгу: ${ka(t)}`); topics.add('long') } })
    },
    // ნინო / ნინომ, კატა / კატამ
    (words, out, fixes, topics) => {
      words.forEach((w, j) => {
        const v = words.slice(j + 1, j + 4)
        if ((w === 'ნინო' || w === 'კატა') && v.some((x) => ERG.includes(x))) { out[j] = `<s>${w}</s> <ins>${w}მ</ins>`; fixes.push(`«Кто сделал» с ${ka('მ')}: ${ka(w + 'მ')}`); topics.add('who') }
        if ((w === 'ნინომ' || w === 'კატამ') && v.some((x) => ABS.includes(x))) { const b = w.slice(0, -1); out[j] = `<s>${w}</s> <ins>${b}</ins>`; fixes.push(`Пришла, убежал — без ${ka('მ')}: ${ka(b)}`); topics.add('who') }
      })
    },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
// образцы — без запятых: на клавиатуре набора их нет, разбор их и не требует
export const WRITES: Record<string, WriteOpts> = {
  evening: {
    topic: 'Что ты делал вчера вечером?', ask: 'ras_aketebdi', pics: ['tv_long', 'cook_long'], min: 2,
    need: [{ label: 'форма с хвостом დი', endsWith: ['დი'] }],
    rules: rules(['ტელევიზორს ვუყურებდი', 'ვახშამს ვამზადებდი']),
    bank: ['გუშინ', 'საღამოს', 'ტელევიზორს', 'ვუყურებდი', 'ვახშამს', 'ვამზადებდი', 'წიგნს', 'ვკითხულობდი'],
  },
  when: {
    topic: 'Что ты делал, когда…?', ask: 'q_when_rang', pics: ['read_long', 'phone_once'], min: 3,
    need: [{ label: 'есть როცა', hasAny: ['როცა'] }, { label: 'форма с хвостом დი', endsWith: ['დი'] }],
    rules: rules(['ვკითხულობდი როცა ნინომ დარეკა', 'ქუჩაში მივდიოდი როცა წვიმა დაიწყო', 'ვჭამდი როცა ნინო მოვიდა']),
    bank: ['როცა', 'ვკითხულობდი', 'ვჭამდი', 'მივდიოდი', 'ნინომ', 'დარეკა', 'ნინო', 'მოვიდა', 'წვიმა', 'დაიწყო'],
  },
  story: {
    topic: 'Что случилось вчера?', ask: 'ra_mokhda', pics: ['street_long', 'rain_once', 'came_once'], min: 4,
    need: [{ label: 'есть როცა', hasAny: ['როცა'] }, { label: 'есть უცებ', hasAny: ['უცებ'] }],
    rules: rules(['გუშინ წიგნს ვკითხულობდი', 'უცებ ტელეფონმა დარეკა', 'ნინომ დარეკა', 'ქუჩაში მივდიოდი როცა წვიმა დაიწყო']),
    bank: ['გუშინ', 'უცებ', 'როცა', 'მერე', 'ვკითხულობდი', 'მივდიოდი', 'დარეკა', 'დაიწყო', 'მოვიდა'], fold: true,
  },
  final: {
    topic: 'Расскажи Нино, что случилось', ask: { ka: DATA.PHRASES.q_what.ka, ru: DATA.PHRASES.q_what.ru, a: 'ra_mokhda' }, pics: ['read_long', 'phone_once', 'catcheese_once'], min: 4,
    need: [{ label: 'есть როცა', hasAny: ['როცა'] }, { label: 'форма с хвостом დი', endsWith: ['დი'] }, { label: 'случилось разом', hasAny: ONCE }],
    rules: rules(['გუშინ საღამოს ვახშამს ვამზადებდი', 'უცებ ტელეფონმა დარეკა', 'ვჭამდი როცა ნინო მოვიდა', 'მერე კატამ ყველი შეჭამა']),
  },
}

/* ═════════ Уроки (раздел 6.4): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Что я делал ──
  () => ({ act: 0, title: 'Читал', sub: 'ვკითხულობდი', levels: [
    { review: true, name: 'Из «В детстве»: фотоальбом', run: recall.use('before-child.albumLevel', { rounds: 2, mode: 'text', who: 'me' }) },
    { name: 'Мультик: весь вечер с книгой', run: S.episode(EP_WAS_READING) },
    { name: 'Лента времени: полоса или булавка', run: stretch({ rounds: 3, mode: 'text', ru: true, pool: POOL_1, hint: true }) },
    { name: 'Подолгу или разом', run: S.sortRounds({ cards: kindCards(POOL_1, 4), zones: KIND_ZONES, intro: 'Шло подолгу — влево, случилось разом — вправо' }) },
  ], end: { big: 'წიგნს ვკითხულობდი', text: 'Читал подолгу — ვკითხულობდი, прочитал разом — წავიკითხე.', items: kit.items(['vkitkhulobdi', 'tsavikitkhe']) } }),

  () => ({ act: 0, title: 'Смотрел и готовил', sub: 'ვუყურებდი · ვამზადებდი', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Смотрел и готовил', run: S.learnRow(['vuqurebdi', 'vamzadebdi', 'p_dinner']) },
    { name: 'История «Тихий вечер»', run: S.storyListen(STORY.evening, 1, STORY_QS.evening[1]!) },
    { name: 'Лента времени на слух', run: stretch({ rounds: 4, mode: 'ear', pool: POOL_2 }) },
  ], end: { big: 'ვახშამს ვამზადებდი', text: 'Вечер на ленте: ужин и телевизор — подолгу.', items: kit.items(['vuqurebdi', 'vamzadebdi', 'p_dinner']) } }),

  () => ({ act: 0, title: 'Погода тогда', sub: 'ციოდა', levels: [
    { review: true, name: 'Из «Завтра»: неделя', run: recall.plansTomorrow.week() },
    { name: 'Мультик: погода за окном', run: S.episode(EP_WEATHER) },
    { name: 'Комикс: подпиши кадры', run: comic({ frames: 3, mode: 'pick', strip: 'weather', hint: true }) },
    { name: 'На слух: какая была погода', run: S.bubbleRounds({ pool: ['bneloda', 'tovda', 'tsioda', 'tsvimda'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'ძალიან ციოდა', text: 'Погода тогда — подолгу: ბნელოდა, თოვდა, ციოდა.', items: kit.items(['bneloda', 'tovda', 'tsioda']) } }),

  () => ({ act: 0, title: 'Спал и писал', sub: 'მეძინა · ვწერდი', levels: [
    { review: true, name: 'Из «В детстве»: фотоальбом на слух', run: recall.use('before-child.albumLevel', { rounds: 2, mode: 'ear', who: 'mix' }) },
    { name: 'Спал и писал', run: S.learnRow(['medzina', 'vtserdi', 'p_letter']) },
    { name: 'Лента времени: весь вечер', run: stretch({ rounds: 4, mode: 'text', pool: POOL_4 }) },
    { name: 'Пишу сам: что ты делал вечером', run: S.writeLevel(WRITES.evening) },
  ], end: { big: 'წერილს ვწერდი', text: 'Спал — მეძინა, писал — ვწერდი. И две свои фразы про вечер.', items: kit.items(['medzina', 'vtserdi', 'p_letter']) } }),

  () => { const chat = nino(); return { act: 0, title: 'Весь вечер', sub: 'финал части', levels: [
    { review: true, name: 'Лента времени: повтори', run: stretch({ rounds: 3, mode: 'ear', pool: POOL_4 }) },
    { name: 'Комикс: четыре кадра', run: comic({ frames: 4, mode: 'pick', strip: ['night', 'cozy'] }) },
    { name: 'История «Снежный вечер»', run: S.storyListen(STORY.snow, 2, STORY_QS.snow[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      P.nino(plain(RAS_STEP), chat),
      sortPart(() => kindCards(POOL_4, 2), KIND_ZONES, true),
      recall.random(),
    ]) },
  ], end: () => ({ big: 'თოვდა და ძალიან ციოდა', text: 'Часть «Что я делал» пройдена: расскажешь, что шло весь вечер.', items: kit.items(['p_very_cold', 'p_tv']), chat }) } },

  // ── Часть II. И тут… ──
  () => { const chat = nino('позвонила вчера'); return { act: 1, title: 'Позвонила', sub: 'დარეკა', levels: [
    { review: true, name: 'Из «Кто это сделал?»: дело', run: recall.use('past-who.caseLevel', { suspects: 3 }) },
    { name: 'Мультик: и тут звонок', run: S.episode(EP_RANG) },
    { name: 'Лента: булавка в полосу', run: stretch({ rounds: 2, pin: true, ru: true, pool: ['p_read_rang', 'p_read_phone'], hint: true }) },
    { name: 'Что ты делал, когда я позвонила?', run: S.ninoStep({ ...WHEN_STEP, guide: true }, chat) },
  ], end: () => ({ big: 'ვკითხულობდი, როცა ნინომ დარეკა', text: 'Шло — полоса, случилось — булавка, а между ними როცა.', items: kit.items(['dareka', 'p_nino_rang', 'rotsa']), chat }) } },

  () => ({ act: 1, title: 'Вдруг', sub: 'უცებ', levels: [
    { review: true, name: 'Из «Вчера»: где он был', run: recall.pastYesterday.trail({ rounds: 2, seq: 1 }) },
    { name: 'Мультик: вдруг дождь', run: S.episode(EP_SUDDENLY) },
    { name: 'Комикс: кот спрятал рамки', run: comic({ frames: 3, mode: 'pick', hide: true, strip: 'call', hint: true }) },
    { name: 'История «Дождь»', run: S.storyListen(STORY.rain, 3, STORY_QS.rain[3]!) },
  ], end: { big: 'უცებ წვიმა დაიწყო', text: 'უცებ — вдруг. После него — то, что случилось разом.', items: kit.items(['utseb', 'p_rain_began', 'p_street']) } }),

  () => ({ act: 1, title: 'Пришёл и постучал', sub: 'მოვიდა · დააკაკუნა', levels: [
    { review: true, name: 'Из «Дома и адреса»: позвони в квартиру', run: recall.use('city-home.addressLevel', { calls: [{ apt: 12 }], mode: 'apt' }) },
    { name: 'Пришёл и постучал', run: S.learnRow(['movida', 'daakakuna', 'p_knock']) },
    { name: 'Лента: булавка и склейка', run: stretch({ rounds: 2, pin: true, join: true, pool: ['p_ate_came', 'p_street_rain'], hint: true }) },
    { name: 'Пришла или позвонила', run: S.sortRounds({ cards: whoCards(4), zones: WHO_ZONES, intro: 'Пришла — без მ, позвонила — с მ' }) },
  ], end: { big: 'კარზე დააკაკუნა', text: 'Пришла — ნინო მოვიდა, позвонила — ნინომ დარეკა.', items: kit.items(['movida', 'daakakuna', 'p_knock']) } }),

  () => ({ act: 1, title: 'Упало и убежало', sub: 'ჩამოვარდა · გაიქცა', levels: [
    { review: true, name: 'Из «В детстве»: фотоальбом по фото', run: recall.use('before-child.albumLevel', { rounds: 2, mode: 'pic', who: 'me' }) },
    { name: 'Упало, убежал, съел', run: S.learnRow(['p_apple', 'gaiqtsa', 'p_cat_ate']) },
    { name: 'Комикс: собери подписи', run: comic({ frames: 4, mode: 'build', strip: 'cheese' }) },
    { name: 'История «Кот и сыр»', run: S.storyListen(STORY.cheese, 4, STORY_QS.cheese[4]!) },
    { name: 'Пишу сам: что ты делал, когда…', run: S.writeLevel(WRITES.when) },
  ], end: { big: 'კატამ ყველი შეჭამა', text: 'Яблоко упало, кот съел сыр и убежал — всё разом.', items: kit.items(['p_apple', 'gaiqtsa', 'p_cat_ate']) } }),

  // урок 10 — финал части II: игры, потом мини-разговор из трёх вопросов
  (ctx) => {
    const chat = nino()
    kit.talkGame({
      title: 'И тут…', sub: ctx.sub, who: 'спрашивает, что было вчера', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Лента на слух: булавка и склейка', run: stretch({ rounds: 2, pin: true, join: true, mode: 'ear', pool: ['p_read_rang', 'p_slept_rang'] }) },
        { name: 'Всё вместе', run: kit.mix([
          P.nino(plain(RANG_STEP), chat),
          comicPart({ frames: 3, mode: 'pick', strip: 'call' }),
          sortPart(() => whoCards(2), WHO_ZONES, true),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Рассказываю историю ──
  () => { const chat = nino('слушает историю'); return { act: 2, title: 'Что случилось?', sub: 'რა მოხდა?', levels: [
    { review: true, name: 'Из «Моего дня»: правда или нет', run: recall.myDay.truth() },
    { name: 'Мультик: что случилось?', run: S.episode(EP_WHAT_HAPPENED) },
    { name: 'Нино спрашивает: дождь', run: S.ninoStep({ ...RAIN_STEP, guide: true }, chat) },
    { name: 'Комикс: рассказ по кадрам', run: comic({ frames: 4, mode: 'build', strip: 'rain' }) },
    { name: 'Нино спрашивает: звонок', run: S.ninoStep(RANG_STEP, chat) },
  ], end: () => ({ big: 'რა მოხდა?', text: 'На «что случилось?» отвечаешь тем, что случилось разом.', items: kit.items(['ra_mokhda', 'mokhda']), chat }) } },

  () => ({ act: 2, title: 'Увидел и потерял', sub: 'დავკარგე', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Увидел, потерял, нашёл', run: S.learnRow(['davinakhe', 'p_key_lost', 'p_key_found']) },
    { name: 'История «Потерянный ключ»', run: S.storyListen(STORY.key, 5, STORY_QS.key[5]!) },
    { name: 'Лента на слух', run: stretch({ rounds: 5, mode: 'ear', pool: POOL_ALL }) },
  ], end: { big: 'გასაღები ვიპოვე!', text: 'Потерял — დავკარგე, нашёл — ვიპოვე. Разом.', items: kit.items(['davinakhe', 'p_key_lost', 'p_key_found']) } }),

  () => ({ act: 2, title: 'Потом и в это время', sub: 'მერე · ამ დროს', levels: [
    { review: true, name: 'Из «Моего дня»: утро по порядку', run: recall.myDay.order() },
    { name: 'Мультик: потом и в это время', run: S.episode(EP_THEN) },
    { name: 'Комикс: набери подписи', run: comic({ frames: 5, mode: 'type', strip: 'key', hint: true }) },
    { name: 'История по порядку на слух', run: S.orderLevel({ keys: ['p_street', 'p_rain_began', 'p_cafe', 'p_tea', 'p_nino_came'], listen: true, who: 'Бомбора', sub: 'рассказывает, что было вчера', ava: 'ბ' }) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'ამ დროს კატამ ყველი შეჭამა', text: 'მერე — потом, ამ დროს — в это время.', items: kit.items(['mere', 'am_dros']) } }),

  () => ({ act: 2, title: 'Письмо Бомборы', sub: 'читаем историю', levels: [
    { review: true, name: 'Лента на слух', run: stretch({ rounds: 3, mode: 'ear', pool: POOL_ALL }) },
    { name: 'Письмо Бомборы «Вчерашний вечер»', run: S.readLevel({ title: 'Вчерашний вечер', text: LETTER, qs: LETTER_QS }) },
    { name: 'Пишу сам: что случилось', run: S.writeLevel(WRITES.story) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'письмо прочитано', text: 'Ты прочитал историю без перевода и написал свою.', items: LETTER.slice(0, 3).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: игры, история, «Пишу сам», потом Нино спрашивает по-грузински вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Расскажи, что было', sub: ctx.sub, who: 'спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Лента: всё вперемешку', run: stretch({ rounds: 5, mode: 'ear', pool: POOL_ALL }) },
  { name: 'Комикс: набери подписи', run: comic({ frames: 5, mode: 'type', strip: 'evening' }) },
  { name: 'История «Дождь»', run: S.storyListen(STORY.rain, 5, STORY_QS.rain[5]!) },
  { name: 'Пишу сам: расскажи Нино', run: S.writeLevel(WRITES.final) },
]
const CAN = ['расскажу, что шло подолгу вчера вечером', 'скажу, что вдруг случилось', 'склею «шло» и «случилось» словом როცა', 'отвечу на «что случилось?» и «что ты делал?»']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
const MID_QS = talkQs([
  { ka: 'რას აკეთებდი, როცა დავრეკე?', ru: 'что ты делал, когда я позвонила?', audio: 'q_when_rang', answer: ['წიგნს', 'ვკითხულობდი'], traps: ['წავიკითხე', 'ვკითხულობ'] },
  { ka: 'რა მოხდა?', ru: 'что случилось?', audio: 'ra_mokhda', answer: ['უცებ', 'წვიმა', 'დაიწყო'], traps: ['წვიმდა'] },
  { ka: 'რა მოხდა?', ru: 'что случилось? (звонок)', audio: 'ra_mokhda', answer: ['ნინომ', 'დარეკა'], traps: ['ნინო', 'დავრეკე'] },
])
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: '', ru: 'Скажи: «я шёл по улице, когда начался дождь»', answer: ['ქუჩაში', 'მივდიოდი', 'როცა', 'წვიმა', 'დაიწყო'], traps: ['წავედი', 'წვიმდა'] },
])
// вопрос из финала «Вчера» (его запись)
const PAST_QS = talkQs([
  { ka: 'გუშინ სად იყავი?', ru: 'где ты был вчера?', audio: 'past-yesterday:gushin_sad_iqavi', answer: ['სახლში', 'ვიყავი'], traps: ['იყავი'] },
])
export const TALK_QS = [...MID_QS, ...OWN_QS, ...PAST_QS]
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'ვკითხულობ': 'я читаю', 'დავრეკე': 'я позвонил', 'ვახშამი': 'ужин', 'წვიმს': 'идёт дождь', 'იყავი': 'ты был' } }, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS, ...PAST_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 6.4: 30). */
export const ADDS: number[] = [2, 3, 3, 3, 0, 3, 3, 3, 3, 0, 2, 3, 2, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
