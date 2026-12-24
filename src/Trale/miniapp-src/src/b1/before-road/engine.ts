// Модуль «Дорога» (before-road) — раздел 7 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: Бомбора (он) едет поездом из Тбилиси в Батуми к Нино (она): ехал, поднимался в горы, переезжал мосты,
// доехал, приехал к нам — и вернулся домой. Поезд проезжает одну станцию за урок; к уроку 15 он в Батуми, над морем закат.
// Грузинский — копией из таблицы 17.3 плана и репозитория (material.json рядом); ⚑ — составные фразы (список в data.ts).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { RouteOpts, TrainOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const trainLevel = MECHANICS.trainLevel(kit), routeLevel = MECHANICS.routeLevel(kit)
const train = (o: TrainOpts): Step => S.of('trainLevel', trainLevel, o)
const route = (o: RouteOpts): Step => S.of('routeLevel', routeLevel, o)
const trainPart = (o: Omit<TrainOpts, 'lbl'>): Part => P.of('trainLevel', trainLevel, o)
const routePart = (o: Omit<RouteOpts, 'lbl'>): Part => P.of('routeLevel', routeLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
Object.assign(kit.CAP, { arrived: 'доехал', going: 'ехал', yn: 'да / нет', back: 'вернулся', up: 'поднялся' })
const nino = (sub = 'ждёт Бомбору в Батуми') => kit.chatEl('Нино', sub)

/* ═════════ Мультики-правила (раздел 7.3): ученик сам двигает поезд, слово меняется на глазах ═════════ */
const EP_GOING: EpisodeDef = {
  title: 'Ехал поездом', cat: { x: 86 }, props: [{ id: 'train', ic: 'train', x: 52, y: 12, w: 76 }, { id: 'road', ic: 'road', x: 52, y: 26, w: 70, off: true }],
  async run(a) {
    a.at(18); a.word('მივდივარ', 'еду (туда)', 'mivdivar'); await a.wait(1000)
    await a.tap('train', 'Бомбора едет в Батуми. Нажми на поезд — пусть едет')
    a.pose('point'); await a.wait(500)
    await a.stretch('Ехал долго, всю дорогу. Потяни слово')
    await a.swapAt(5, 'ოდი', { len: 3, hint: `Это было, и ехал подолгу. Поменяй ${ka('ვარ')} на ${ka('ოდი')}`, to: 'მივდიოდი', toRu: 'я ехал (туда, подолгу)', toA: 'mivdiodi' })
    a.note(`${ka('მივდივარ')} — еду сейчас. ${ka('მივდიოდი')} — ехал, был в пути.`); await a.wait(3200); a.unnote()
    await a.prefix({ add: 'მატარებლით', to: 'მატარებლით მივდიოდი', toRu: 'я ехал на поезде', toA: 'p_mat_mivdiodi', space: true, drag: 'На чём? Прилепи «на поезде» в начало' })
    a.gone('train'); a.show('road'); a.cat('happy', 'tilt')
    a.word('გზაში', 'в дороге', 'gzashi'); a.note(`${ka('გზაში')} — в дороге, в пути.`); await a.wait(2600)
  },
}
const EP_UP_DOWN: EpisodeDef = {
  title: 'Вверх и вниз', cat: { x: 86 }, props: [{ id: 'mount', ic: 'mount', x: 34, y: 6, w: 66 }, { id: 'sea', ic: 'sea', x: 66, y: 26, w: 66 }],
  async run(a) {
    a.at(20); a.word('ავდიოდი', 'я поднимался', 'avdiodi'); await a.wait(900)
    await a.tap('mount', 'Поезд ползёт в гору. Нажми на гору'); a.pose('stretch')
    a.note(`${ka('ა')} в начале — вверх.`); await a.wait(2200); a.unnote()
    await a.tap('sea', 'А теперь — вниз, к морю. Нажми на море'); a.pose('rest')
    await a.swapAt(0, 'ჩა', { len: 1, hint: `Вниз — поменяй ${ka('ა')} на ${ka('ჩა')}`, to: 'ჩავდიოდი', toRu: 'я спускался, ехал вниз', toA: 'chavdiodi', choice: ['ჩა', 'შე', 'გა'], why: { 'შე': `${ka('შე')} — внутрь, в вагон. Вниз — ${ka('ჩა')}`, 'გა': `${ka('გა')} — наружу. Вниз — ${ka('ჩა')}` } })
    a.note(`${ka('ა')} — вверх, ${ka('ჩა')} — вниз. Середина та же: ${ka('ვდიოდი')} — был в пути.`); await a.wait(3400)
  },
}
// ჩა- со словом-городом — просто «доехал туда» (без «вниз»)
const EP_ARRIVED: EpisodeDef = {
  title: 'Доехал', cat: { x: 86 }, props: [{ id: 'train', ic: 'train', x: 40, y: 12, w: 70 }, { id: 'bat', ic: 'arrive', x: 64, y: 14, w: 76, off: true }],
  async run(a) {
    a.at(16); a.word('თბილისიდან ბათუმში მივდიოდი', 'я ехал из Тбилиси в Батуми', 'p_tb_bat'); await a.wait(1600)
    a.word('მივდიოდი', 'я ехал (был в пути)', 'mivdiodi')
    await a.tap('train', 'Поезд ещё в пути. Нажми — пусть доедет')
    a.gone('train'); a.show('bat'); a.mood('cheer'); a.pose('jump')
    await a.swap({ hint: 'Приехали! Нажми на слово', to: 'ჩავედი', toRu: 'я доехал (туда)', toA: 'chavedi' })
    await a.flash('Доехал — и всё, уже на месте. Нажми на слово')
    a.pose('rest'); a.word('ბათუმში ჩავედი', 'я доехал до Батуми', 'p_bat_chavedi')
    a.note(`${ka('ჩა')} с городом — просто «доехал туда». Был в пути — ${ka('მივდიოდი')}, доехал — ${ka('ჩავედი')}.`); await a.wait(3800)
  },
}
const EP_IN_OUT: EpisodeDef = {
  title: 'Зашёл и вышел', cat: { x: 86 }, props: [{ id: 'wagon', ic: 'wagon', x: 52, y: 12, w: 80 }, { id: 'home', ic: 'home', x: 52, y: 14, w: 64, off: true }],
  async run(a) {
    a.at(18); a.word('შევდიოდი', 'я входил', 'shevdiodi'); await a.wait(900)
    await a.tap('wagon', 'Бомбора заходит в вагон. Нажми на дверь')
    await a.swapAt(3, 'ედი', { len: 5, hint: `Вошёл — уже внутри. Поменяй ${ka('დიოდი')} на ${ka('ედი')}`, to: 'შევედი', toRu: 'я вошёл', toA: 'shevedi' })
    a.word('ვაგონში შევედი', 'я вошёл в вагон', 'p_vagon_shevedi'); await a.wait(1800)
    a.gone('wagon'); a.show('home'); a.word('შევედი', 'я вошёл', 'shevedi')
    await a.swapAt(0, 'გა', { len: 2, hint: `А утром он вышел из дома. Наружу — ${ka('გა')}`, to: 'გავედი', toRu: 'я вышел', toA: 'gavedi', choice: ['გა', 'ა', 'ჩა'], why: { 'ა': `${ka('ა')} — вверх. Наружу — ${ka('გა')}`, 'ჩა': `${ka('ჩა')} — вниз. Наружу — ${ka('გა')}` } })
    a.word('სახლიდან გავედი', 'я вышел из дома', 'p_saxlidan_gavedi')
    a.note(`Хвост ${ka('ედი')} — уже сделал: ${ka('შევედი')}, ${ka('გავედი')}. Хвост ${ka('დიოდი')} — был в пути.`); await a.wait(3600)
  },
}
const EP_ACROSS: EpisodeDef = {
  title: 'Через мост', cat: { x: 86 }, props: [{ id: 'bridge', ic: 'bridge', x: 52, y: 14, w: 84 }],
  async run(a) {
    a.at(14); a.word('შევედი', 'я вошёл', 'shevedi'); await a.wait(900)
    await a.tap('bridge', 'Впереди река и мост. Нажми на мост'); a.pose('point')
    await a.swapAt(0, 'გადა', { len: 2, hint: `Через — ${ka('გადა')}. Поставь её вместо ${ka('შე')}`, to: 'გადავედი', toRu: 'я перешёл, переехал', toA: 'gadavedi', choice: ['გადა', 'გა', 'ა'], why: { 'გა': `${ka('გა')} — наружу. Через — ${ka('გადა')}`, 'ა': `${ka('ა')} — вверх. Через — ${ka('გადა')}` } })
    a.mood('cheer'); await a.move(78)
    a.word('ხიდზე გადავედი', 'я переехал через мост', 'p_khid_gadavedi')
    a.note(`${ka('ხიდზე გადავედი')} — через мост. По мосту — ${ka('ხიდზე')}, с ${ka('ზე')}.`); await a.wait(3400)
  },
}
// ჩამო — «приехал сюда, к нам»; წამოვედი — «ушёл, уехал оттуда»
const EP_HERE: EpisodeDef = {
  title: 'Приехал к нам', cat: { x: 84 }, props: [{ id: 'come', ic: 'come_here', x: 56, y: 12, w: 80 }],
  async run(a) {
    a.at(18); a.word('ჩავედი', 'я доехал (туда)', 'chavedi'); await a.wait(900)
    await a.tap('come', 'А тут Нино ждёт Бомбору на перроне. Нажми — она машет')
    a.catSay('?'); await a.wait(800)
    await a.swapAt(2, 'მოვ', { len: 1, hint: `Приехал сюда, к нам — вставь ${ka('მო')} в середину`, to: 'ჩამოვედი', toRu: 'я приехал (сюда, к нам)', toA: 'chamovedi' })
    a.catHush(); a.mood('cheer')
    a.word('ბათუმში ჩამოვედი', 'я приехал в Батуми (к вам)', 'p_bat_chamovedi')
    a.note(`${ka('ჩავედი')} — доехал туда. ${ka('ჩამოვედი')} — приехал сюда, к нам. ${ka('მო')} — значит «сюда».`); await a.wait(4000); a.unnote()
    a.note(`А ${ka('წამოვედი')} — ушёл, уехал оттуда. Тоже с ${ka('მო')}: «оттуда — к себе».`); await a.wait(3400)
  },
}
const EP_BACK: EpisodeDef = {
  title: 'Вернулся', cat: { x: 86 }, props: [{ id: 'home', ic: 'home', x: 60, y: 14, w: 66 }],
  async run(a) {
    a.at(84); a.word('ვბრუნდებოდი', 'я возвращался (в пути)', 'vbrundebodi'); await a.wait(900)
    await a.stretch('Обратно ехал долго. Потяни слово')
    await a.move(46)
    await a.tap('home', 'Вот и дом. Нажми на дверь')
    await a.swap({ hint: 'Уже дома! Нажми на слово', to: 'დავბრუნდი', toRu: 'я вернулся', toA: 'davbrundi' })
    a.mood('cheer'); a.word('სახლში დავბრუნდი', 'я вернулся домой', 'p_saxlshi_davbrundi')
    a.note(`Ехал обратно — ${ka('ვბრუნდებოდი')}. Вернулся — ${ka('დავბრუნდი')}. Назад, обратно — ${ka('უკან')}.`); await a.wait(3800)
  },
}
const EP_HE: EpisodeDef = {
  title: 'А кот?', cat: { x: 70 }, props: [{ id: 'mount', ic: 'mount', x: 50, y: 6, w: 70 }],
  async run(a) {
    a.at(18); a.word('ავედი', 'я поднялся', 'avedi'); await a.wait(900)
    await a.tap('mount', 'Кот тоже залез на гору. Нажми на вершину'); a.cat('cheer', 'hop')
    await a.swapAt(2, 'იდა', { len: 3, hint: `Про него хвост другой: поменяй ${ka('ედი')} на ${ka('იდა')}`, to: 'ავიდა', toRu: 'он поднялся', toA: 'avida', choice: ['იდა', 'ედი'] })
    a.word('ის ავიდა მთაზე', 'он поднялся на гору', 'p_is_avida')
    a.note(`Я — ${ka('ავედი')}, он и она — ${ka('ავიდა')}. Так же ${ka('ჩავედი')} — ${ka('ჩავიდა')}.`); await a.wait(3600)
  },
}

/* ═════════ Переписка с Нино ═════════ */
const ARRIVED_STEP: NinoStepDef = {
  ask: ['სად ჩახვედი?', 'куда ты доехал?', 'q_sad_chakhvedi'], pics: ['batumi'], slots: ['where', 'arrived'], need: ['ბათუმში', 'ჩავედი'],
  tiles: [['ბათუმში', 'where'], ['ბათუმი', 'where'], ['ჩავედი', 'arrived'], ['ჩახვედი', 'arrived'], ['ჩავდიოდი', 'arrived']],
  bad: { 'ბათუმი': `Куда — с окончанием: ${ka('ბათუმში')}`, 'ჩახვედი': `${ka('ჩახვედი')} — «ты доехал», так спрашивают. Про себя — ${ka('ჩავედი')}`, 'ჩავდიოდი': `${ka('ჩავდიოდი')} — ещё ехал. Доехал — ${ka('ჩავედი')}` },
  audio: 'p_bat_chavedi', ru: 'я доехал до Батуми' }
const UP_STEP: NinoStepDef = {
  ask: ['მთაზე ახვედი?', 'ты поднялся на гору?', 'q_mtaze_akhvedi'], pics: ['yes', 'mount'], slots: ['yn', 'where', 'up'], need: ['კი', 'მთაზე', 'ავედი'],
  tiles: [['კი', 'yn'], ['არა', 'yn'], ['მთაზე', 'where'], ['ავედი', 'up'], ['ახვედი', 'up'], ['ჩავედი', 'up']],
  bad: { 'არა': `${ka('არა')} — «нет». А на картинке — да`, 'ახვედი': `${ka('ახვედი')} — «ты поднялся», так спрашивают. Про себя — ${ka('ავედი')}`, 'ჩავედი': `${ka('ჩავედი')} — вниз, доехал. На гору — ${ka('ავედი')}` },
  audio: 'p_mta_avedi', ru: 'да, я поднялся на гору' }
const HOW_STEP: NinoStepDef = {
  ask: ['როგორ მიდიოდი?', 'как ты ехал?', 'q_rogor'], pics: ['train'], slots: ['how', 'going'], need: ['მატარებლით', 'მივდიოდი'],
  tiles: [['მატარებლით', 'how'], ['მატარებელი', 'how'], ['მივდიოდი', 'going'], ['მიდიოდი', 'going'], ['მივდივარ', 'going']],
  bad: { 'მატარებელი': `На чём — ${ka('მატარებლით')}`, 'მიდიოდი': `${ka('მიდიოდი')} — «ты ехал», так спрашивают. Про себя — ${ka('მივდიოდი')}`, 'მივდივარ': `${ka('მივდივარ')} — еду сейчас. Ехал — ${ka('მივდიოდი')}` },
  audio: 'p_mat_mivdiodi', ru: 'я ехал на поезде' }
const plain = (s: NinoStepDef): NinoStepDef => ({ ...s, plain: true, intro: undefined, guide: undefined })

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const cards = (pairs: [string, string][], n: number, why: (k: string, side: 'l' | 'r') => string): SortCard[] =>
  many(pairs.flatMap(([a, b]) => [[a, 'l'], [b, 'r']] as [string, 'l' | 'r'][]), n).map(([k, side]) => ({ ic: String(W(k).ic), frame: W(k).ka, ru: '', side, audio: k, why: why(k, side) }))
const UP_DOWN = { l: { cap: 'вверх', ka: 'ა…' }, r: { cap: 'вниз', ka: 'ჩა…' } }
const upDown = (n: number) => cards([['avdiodi', 'chavdiodi'], ['avdivar', 'chavdivar']], n, (k, s) => s === 'l' ? `${ka(W(k).ka)}: ${ka('ა')} в начале — вверх` : `${ka(W(k).ka)}: ${ka('ჩა')} в начале — вниз`)
const GOING_DONE = { l: { cap: 'был в пути', ka: '…დიოდი' }, r: { cap: 'уже на месте', ka: '…ედი' } }
const goingDone = (n: number) => cards([['shevdiodi', 'shevedi'], ['gavdiodi', 'gavedi'], ['gadavdiodi', 'gadavedi']], n, (k, s) => s === 'l' ? `${ka(W(k).ka)} — ${W(k).ru}: хвост ${ka('დიოდი')}, был в пути` : `${ka(W(k).ka)} — ${W(k).ru}: хвост ${ka('ედი')}, уже сделал`)
const THERE_HERE = { l: { cap: 'туда', ka: 'ჩავედი' }, r: { cap: 'сюда, к нам', ka: 'ჩამოვედი' } }
const thereHere = (n: number) => cards([['chavedi', 'chamovedi'], ['p_bat_chavedi', 'p_bat_chamovedi'], ['tsavedi', 'movedi']], n, (k, s) => s === 'l' ? `${ka(W(k).ka)} — ${W(k).ru}: туда` : `${ka(W(k).ka)} — ${W(k).ru}: с ${ka('მო')}, сюда`)
const ME_HE = { l: { cap: 'я', ka: '…ედი' }, r: { cap: 'он, она', ka: '…იდა' } }
const meHe = (n: number) => cards([['avedi', 'avida'], ['chavedi', 'chavida'], ['shevedi', 'shevida'], ['gavedi', 'gavida']], n, (k, s) => s === 'l' ? `${ka(W(k).ka)} — ${W(k).ru}: про себя` : `${ka(W(k).ka)} — ${W(k).ru}: про него или про неё`)
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse: true, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ Письмо Бомборы с дороги (урок 14) ═════════ */
const LETTER: [string, string, string][] = ['p_tb_bat', 'p_vagon_shevedi', 'p_gacherda', 'p_chamovedi_mat', 'p_mta_avedi', 'p_khid_gadavedi', 'p_zghva', 'p_trip'].map((k) => [W(k).ka, W(k).ru, k])
const LETTER_QS: [string, boolean][] = [['Бомбора ехал из Тбилиси в Батуми', true], ['Поезд нигде не останавливался', false], ['Бомбора поднялся на гору', true], ['Моря он так и не увидел', false]]

/* ═════════ «Пишу сам» и разбор ═════════ */
const GOING_I = ['მივდიოდი', 'მოვდიოდი', 'ავდიოდი', 'ჩავდიოდი', 'შევდიოდი', 'გავდიოდი', 'გადავდიოდი', 'ვბრუნდებოდი']
const DONE_I = ['ჩავედი', 'ავედი', 'შევედი', 'გავედი', 'გადავედი', 'ჩამოვედი', 'დავბრუნდი', 'წავედი', 'მოვედი', 'დავინახე', 'დავლიე', 'ვიყიდე', 'დავისვენე', 'დავიძინე', 'გავიღვიძე', 'შევჭამე', 'გაჩერდა']
const YOU_TO_I: Record<string, string> = { 'მიდიოდი': 'მივდიოდი', 'ჩახვედი': 'ჩავედი', 'ახვედი': 'ავედი', 'დაბრუნდი': 'დავბრუნდი' }
// место требует своей приставки: на гору — ა, через мост — გადა, в вагон, в магазин — შე, из дома — გა
const PLACE_PRE: [string, string, string, string][] = [
  ['მთაზე', 'ავედი', `На гору — вверх: ${ka('ავედი')}`, 'up'], ['ხიდზე', 'გადავედი', `Через мост — ${ka('გადავედი')}`, 'over'],
  ['ვაგონში', 'შევედი', `В вагон — внутрь: ${ka('შევედი')}`, 'in'], ['მაღაზიაში', 'შევედი', `В магазин — внутрь: ${ka('შევედი')}`, 'in'], ['სახლიდან', 'გავედი', `Из дома — наружу: ${ka('გავედი')}`, 'in'],
]
const RULES: ReviewRules = {
  verbs: [...GOING_I, ...DONE_I, ...Object.keys(YOU_TO_I), 'იყო'],
  verbsHint: 'Не хватает слова-действия: ехал, доехал, поднялся, вернулся…',
  ru: { 'მატარებლით': 'на поезде', 'მატარებელი': 'поезд', 'მატარებლიდან': 'с поезда', 'თბილისიდან': 'из Тбилиси', 'ბათუმში': 'в Батуми', 'მთაზე': 'на гору', 'ხიდზე': 'по мосту', 'ვაგონში': 'в вагон',
    'მაღაზიაში': 'в магазин', 'სახლიდან': 'из дома', 'სახლში': 'домой', 'ზღვა': 'море', 'ჩაი': 'чай', 'ყავა': 'кофе', 'პური': 'хлеб', 'ხაჭაპური': 'хачапури', 'გზაში': 'в дороге', 'უკან': 'назад',
    'გუშინ': 'вчера', 'კი': 'да', 'არა': 'нет', 'ძალიან': 'очень', 'კარგი': 'хороший', 'თბილი': 'тёплая', 'ამინდი': 'погода', 'ეს': 'это', 'გასაოცარი': 'удивительное', 'მოგზაურობა': 'путешествие', 'ჩვენთან': 'к нам',
    'მივდიოდი': 'я ехал (туда)', 'მოვდიოდი': 'я ехал (сюда)', 'ავდიოდი': 'я поднимался', 'ჩავდიოდი': 'я спускался', 'შევდიოდი': 'я входил', 'გავდიოდი': 'я выходил', 'გადავდიოდი': 'я переходил', 'ვბრუნდებოდი': 'я возвращался',
    'ჩავედი': 'я доехал', 'ავედი': 'я поднялся', 'შევედი': 'я вошёл', 'გავედი': 'я вышел', 'გადავედი': 'я перешёл', 'ჩამოვედი': 'я приехал (к нам)', 'დავბრუნდი': 'я вернулся', 'წავედი': 'я уехал', 'მოვედი': 'я пришёл',
    'დავინახე': 'я увидел', 'დავლიე': 'я выпил', 'ვიყიდე': 'я купил', 'დავისვენე': 'я отдохнул', 'დავიძინე': 'я уснул', 'გავიღვიძე': 'я проснулся', 'შევჭამე': 'я съел', 'გაჩერდა': 'остановился', 'იყო': 'было' },
  fix: {
    'ბათუმი': ['ბათუმში', `Куда — с окончанием: ${ka('ბათუმში')}`, 'where'],
    'მთა': ['მთაზე', `На гору — ${ka('მთაზე')}`, 'up'],
    'ხიდი': ['ხიდზე', `Через мост — ${ka('ხიდზე')}`, 'over'],
  },
  topics: { how: '«Ехал поездом»', where: '«Доехал»', up: '«Поднимался и спускался»', over: '«Перешёл мост»', in: '«Зашёл и вышел»', you: '«Доехал»' },
  praise: 'Ты рассказал про дорогу без ошибок.',
  soft: true,
  checks: [
    // место и приставка: «на гору» + не та приставка → ავედი и т. п.
    (words, out, fixes, topics) => {
      for (const [place, right, why, topic] of PLACE_PRE) {
        if (!words.includes(place)) continue
        words.forEach((w, i) => { if (w !== right && w.endsWith('ედი') && DONE_I.includes(w) && ['ავედი', 'ჩავედი', 'შევედი', 'გავედი', 'გადავედი'].includes(w)) { out[i] = `<s>${w}</s> <ins>${right}</ins>`; fixes.push(why); topics.add(topic) } })
      }
    },
    // ответ формой «ты»
    (words, out, fixes, topics) => {
      words.forEach((w, i) => { const me = YOU_TO_I[w]; if (me) { out[i] = `<s>${w}</s> <ins>${me}</ins>`; fixes.push(`${ka(w)} — «ты», так спрашивают. Про себя — ${ka(me)}`); topics.add('you') } })
    },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
export const WRITES: Record<string, WriteOpts> = {
  going: {
    topic: 'Как ты ехал?', ask: { ka: DATA.PHRASES.q_rogor.ka, ru: DATA.PHRASES.q_rogor.ru, a: 'q_rogor' }, min: 2,
    need: [{ label: 'в пути: …დიოდი', endsWith: ['დიოდი'] }, { label: 'на чём или куда', hasAny: ['მატარებლით', 'ბათუმში', 'მთაზე', 'გზაში'] }],
    rules: rules(['მატარებლით მივდიოდი', 'თბილისიდან ბათუმში მივდიოდი']),
    bank: ['მატარებლით', 'თბილისიდან', 'ბათუმში', 'მივდიოდი', 'ავდიოდი', 'ჩავდიოდი', 'გზაში'],
  },
  went: {
    topic: 'Куда ты доехал?', ask: { ka: DATA.PHRASES.q_sad_chakhvedi.ka, ru: DATA.PHRASES.q_sad_chakhvedi.ru, a: 'q_sad_chakhvedi' }, pics: ['arrive', 'up_done'], min: 3,
    need: [{ label: 'уже сделал: …ედი', endsWith: ['ედი'], count: 2 }, { label: 'куда: ში или ზე', endsWith: ['ში', 'ზე'] }],
    rules: rules(['ბათუმში ჩავედი', 'მთაზე ავედი', 'ხიდზე გადავედი']),
    bank: ['ბათუმში', 'მთაზე', 'ხიდზე', 'ვაგონში', 'ჩავედი', 'ავედი', 'გადავედი', 'შევედი'], fold: true,
  },
  trip: {
    topic: 'Письмо с дороги', ask: { ka: DATA.PHRASES.q_moxzauroba.ka, ru: DATA.PHRASES.q_moxzauroba.ru, a: 'q_moxzauroba' }, min: 4,
    need: [{ label: 'მივდიოდი', hasAny: ['მივდიოდი'] }, { label: '…ედი', endsWith: ['ედი'] }, { label: 'დავბრუნდი', hasAny: ['დავბრუნდი'] }],
    rules: rules(['მატარებლით მივდიოდი', 'მთაზე ავედი', 'ბათუმში ჩავედი', 'სახლში დავბრუნდი']),
    bank: ['მატარებლით', 'მივდიოდი', 'მთაზე', 'ავედი', 'ზღვა', 'დავინახე', 'სახლში', 'დავბრუნდი'], fold: true,
  },
  final: {
    topic: 'Расскажи Нино про поездку', ask: { ka: DATA.PHRASES.q_rodis.ka, ru: DATA.PHRASES.q_rodis.ru, a: 'q_rodis' }, pics: ['train', 'sea'], min: 4,
    need: [{ label: 'მივდიოდი', hasAny: ['მივდიოდი'] }, { label: 'доехал: …ედი', endsWith: ['ედი'] }, { label: 'вернулся', hasAny: ['ჩამოვედი', 'დავბრუნდი'] }],
    rules: rules(['თბილისიდან ბათუმში მივდიოდი', 'ხიდზე გადავედი', 'ზღვა დავინახე', 'ბათუმში ჩამოვედი']),
  },
}

/* ═════════ Уроки (раздел 7.4): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Ехал ──
  () => ({ act: 0, title: 'Ехал поездом', sub: 'მივდიოდი', levels: [
    { review: true, name: 'Из «Туда и обратно»: шайба', run: recall.plansDirections.flick() },
    { name: 'Мультик: ехал поездом', run: S.episode(EP_GOING) },
    { name: 'Три новых слова', run: S.learnRow(['matareblit', 'mivdiodi', 'gzashi']) },
    { name: 'Маршрут по рассказу', run: route({ stops: 3, mode: 'text', route: 'r1' }) },
    { name: 'На слух: еду или ехал', run: S.bubbleRounds({ pool: ['mivdiodi', 'mivdivar', 'matareblit'], n: 3, rounds: 3, listen: true, hint: true, intro: 'Поезд в пути — ехал. Сейчас — еду' }) },
  ], end: { big: 'მატარებლით მივდიოდი', text: 'Поезд тронулся: ты рассказал, как ехал.', items: kit.items(['matareblit', 'mivdiodi', 'gzashi']) } }),

  () => ({ act: 0, title: 'Туда и сюда', sub: 'მი · მო', levels: [
    { review: true, name: 'Из «Вчера»: где он был', run: recall.pastYesterday.trail() },
    { name: 'Сюда и он', run: S.learnRow(['movdiodi', 'midioda', 'modioda']) },
    { name: 'Поезд по Грузии', run: train({ forks: 2, tense: 'going', rounds: 4, set: ['mi', 'mo'], hint: true }) },
    { name: 'История «Утренний поезд»', run: S.storyListen(STORY.morning, 1, STORY_QS.morning[1]!) },
    { name: 'На слух: туда или сюда', run: S.bubbleRounds({ pool: ['mivdiodi', 'movdiodi', 'midioda', 'modioda'], n: 3, rounds: 3, listen: true }) },
  ], end: { big: 'მივდიოდი · მოვდიოდი', text: 'Туда — მი, сюда — მო.', items: kit.items(['movdiodi', 'midioda', 'modioda']) } }),

  () => ({ act: 0, title: 'Вверх и вниз', sub: 'ავდიოდი · ჩავდიოდი', levels: [
    { review: true, name: 'Из «Туда и обратно»: по дому', run: recall.plansDirections.house() },
    { name: 'Мультик: вверх и вниз', run: S.episode(EP_UP_DOWN) },
    { name: 'Гора', run: S.learnRow(['avdiodi', 'chavdiodi', 'mta']) },
    { name: 'Поезд по Грузии: гора и море', run: train({ forks: 2, tense: 'going', rounds: 5, set: ['a', 'cha', 'mi'] }) },
    { name: 'Вверх или вниз', run: S.sortRounds({ cards: upDown(4), zones: UP_DOWN, intro: 'ა — вверх, ჩა — вниз' }) },
  ], end: { big: 'მთაზე ავდიოდი', text: 'ა — вверх, ჩა — вниз.', items: kit.items(['avdiodi', 'chavdiodi', 'mta']) } }),

  () => ({ act: 0, title: 'Вокзал', sub: 'შევდიოდი · გავდიოდი', levels: [
    { review: true, name: 'Поезд: гора и море', run: train({ forks: 2, tense: 'going', rounds: 2, set: ['a', 'cha'] }) },
    { name: 'Внутрь и наружу', run: S.learnRow(['shevdiodi', 'gavdiodi', 'sadguri']) },
    { name: 'Поезд по Грузии: три ветки', run: train({ forks: 3, tense: 'going', rounds: 5, set: ['a', 'cha', 'she', 'ga'] }) },
    { name: 'Пишу сам: как ты ехал', run: S.writeLevel(WRITES.going) },
  ], end: { big: 'სადგური', text: 'Вокзал пройден. И две свои фразы про дорогу.', items: kit.items(['shevdiodi', 'gavdiodi', 'sadguri']) } }),

  () => { const chat = nino(); return { act: 0, title: 'В пути', sub: 'გზაში', levels: [
    { review: true, name: 'На слух: был в пути', run: S.bubbleRounds({ pool: ['avdiodi', 'chavdiodi', 'shevdiodi', 'gavdiodi'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Маршрут на слух', run: route({ stops: 4, mode: 'ear', route: 'r2' }) },
    { name: 'История «Остановка»', run: S.storyListen(STORY.stop, 2, STORY_QS.stop[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      P.nino(plain(HOW_STEP), chat),
      trainPart({ forks: 3, tense: 'going', rounds: 1 }),
      sortPart(() => upDown(2), UP_DOWN),
      recall.random(),
    ]) },
  ], end: () => ({ big: 'გზაში', text: 'Часть «Ехал» пройдена: скажешь, куда и как ехал.', items: kit.items(['matarebeli', 'vagoni', 'bileti']), chat }) } },

  // ── Часть II. Туда и обратно ──
  () => { const chat = nino(); return { act: 1, title: 'Доехал', sub: 'ჩავედი', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Мультик: доехал', run: S.episode(EP_ARRIVED) },
    { name: 'Доехал и ты', run: S.learnRow(['chavedi', 'chakhvedi']) },
    { name: 'Куда ты доехал?', run: S.ninoStep({ ...ARRIVED_STEP, guide: true }, chat) },
    { name: 'Поезд: доехал', run: train({ forks: 2, tense: 'went', rounds: 4, set: ['cha', 'a', 'she'], hint: true }) },
  ], end: () => ({ big: 'ბათუმში ჩავედი', text: 'Был в пути — მივდიოდი, доехал — ჩავედი.', items: kit.items(['chavedi', 'chakhvedi']), chat }) } },

  () => ({ act: 1, title: 'Зашёл и вышел', sub: 'შევედი · გავედი', levels: [
    { review: true, name: 'Поезд: был в пути', run: train({ forks: 2, tense: 'going', rounds: 2 }) },
    { name: 'Мультик: зашёл и вышел', run: S.episode(EP_IN_OUT) },
    { name: 'Поезд: зашёл, вышел, доехал', run: train({ forks: 3, tense: 'went', rounds: 5, set: ['she', 'ga', 'cha'] }) },
    { name: 'История «В горы»', run: S.storyListen(STORY.mount, 3, STORY_QS.mount[3]!) },
    { name: 'Был в пути или уже на месте', run: S.sortRounds({ cards: goingDone(4), zones: GOING_DONE, intro: 'დიოდი — был в пути, ედი — уже сделал' }) },
  ], end: { big: 'ვაგონში შევედი', text: 'Вошёл — შევედი, вышел — გავედი.', items: kit.items(['shevedi', 'gavedi']) } }),

  () => ({ act: 1, title: 'Через мост', sub: 'გადავედი', levels: [
    { review: true, name: 'Зашёл или вышел', run: S.bubbleRounds({ pool: ['shevedi', 'gavedi', 'chavedi'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Мультик: через мост', run: S.episode(EP_ACROSS) },
    { name: 'Мост', run: S.learnRow(['gadavedi', 'khidi', 'khidze']) },
    { name: 'Маршрут по рассказу', run: route({ stops: 4, mode: 'text', route: 'r3' }) },
    { name: 'Поезд: через мост', run: train({ forks: 3, tense: 'went', rounds: 4, set: ['gada', 'she', 'cha', 'a'] }) },
  ], end: { big: 'ხიდზე გადავედი', text: 'Через мост — გადავედი.', items: kit.items(['gadavedi', 'khidi', 'khidze']) } }),

  () => { const chat = nino(); return { act: 1, title: 'На гору', sub: 'ავედი', levels: [
    { review: true, name: 'Маршрут на слух', run: route({ stops: 4, mode: 'ear', route: 'r2' }) },
    { name: 'Поднялся и ты', run: S.learnRow(['avedi', 'akhvedi']) },
    { name: 'Ты поднялся на гору?', run: S.ninoStep({ ...UP_STEP, guide: true }, chat) },
    { name: 'Поезд: был в пути или доехал', run: train({ forks: 2, tense: 'mix', rounds: 4 }) },
    { name: 'История «Батуми» по кадрам', run: S.storyListen(STORY.batumi, 4, STORY_QS.batumi[4]!) },
    { name: 'Пишу сам: куда ты доехал', run: S.writeLevel(WRITES.went) },
  ], end: () => ({ big: 'მთაზე ავედი', text: 'Поднялся — ავედი. И три свои фразы про дорогу.', items: kit.items(['avedi', 'akhvedi', 'mtaze']), chat }) } },

  // урок 10 — финал части II: игры, потом мини-разговор из трёх вопросов
  (ctx) => {
    const chat = nino()
    kit.talkGame({
      title: 'Туда и обратно', sub: ctx.sub, who: 'спрашивает про дорогу', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Маршрут: туда и обратно', run: route({ stops: 5, mode: 'ear', back: true, route: 'r4' }) },
        { name: 'Всё вместе', run: kit.mix([
          P.nino(plain(ARRIVED_STEP), chat),
          trainPart({ forks: 2, tense: 'mix', rounds: 1 }),
          sortPart(() => goingDone(2), GOING_DONE),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Путешествие ──
  () => ({ act: 2, title: 'Приехал к нам', sub: 'ჩამოვედი', levels: [
    { review: true, name: 'Поезд: всё вперемешку', run: train({ forks: 3, tense: 'went', rounds: 3 }) },
    { name: 'Мультик: приехал к нам', run: S.episode(EP_HERE) },
    { name: 'Приехал сюда', run: S.learnRow(['chamovedi', 'chamovida', 'p_chventan']) },
    { name: 'Туда или к нам', run: S.sortRounds({ cards: thereHere(5), zones: THERE_HERE, intro: 'С მო — сюда, к нам. Без него — туда' }) },
    { name: 'На слух: туда или сюда', run: S.bubbleRounds({ pool: ['chavedi', 'chamovedi', 'tsavedi', 'movedi'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'ბათუმში ჩამოვედი', text: 'Доехал туда — ჩავედი, приехал к нам — ჩამოვედი.', items: kit.items(['chamovedi', 'chamovida', 'p_chventan']) } }),

  () => ({ act: 2, title: 'Вернулся', sub: 'დავბრუნდი', levels: [
    { review: true, name: 'Туда или к нам', run: S.sortRounds({ cards: thereHere(3), zones: THERE_HERE, hint: false }) },
    { name: 'Мультик: вернулся', run: S.episode(EP_BACK) },
    { name: 'Назад', run: S.learnRow(['davbrundi', 'vbrundebodi', 'ukan']) },
    { name: 'История «Назад в Тбилиси»', run: S.storyListen(STORY.back, 5, STORY_QS.back[5]!) },
    { name: 'Маршрут: назад домой', run: route({ stops: 4, mode: 'text', back: true, route: 'r5' }) },
  ], end: { big: 'სახლში დავბრუნდი', text: 'Возвращался — ვბრუნდებოდი, вернулся — დავბრუნდი.', items: kit.items(['davbrundi', 'vbrundebodi', 'ukan']) } }),

  () => ({ act: 2, title: 'Он поднялся', sub: 'ავიდა · ჩავიდა', levels: [
    { review: true, name: 'Вернулся или возвращался', run: S.bubbleRounds({ pool: ['davbrundi', 'vbrundebodi', 'dabrundi'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Мультик: а кот?', run: S.episode(EP_HE) },
    { name: 'Он поднялся, он спустился', run: S.learnRow(['avida', 'chavida', 'p_is_chavida']) },
    { name: 'Поезд: про него, на слух', run: train({ forks: 2, tense: 'went', rounds: 4, who: 'he', ear: true, set: ['a', 'cha', 'she', 'ga'] }) },
    { name: 'Я или он', run: S.sortRounds({ cards: meHe(4), zones: ME_HE, intro: 'ედი — я, იდა — он, она' }) },
  ], end: { big: 'ის ავიდა მთაზე', text: 'Я поднялся — ავედი, он поднялся — ავიდა.', items: kit.items(['avida', 'chavida', 'p_shemovida']) } }),

  () => ({ act: 2, title: 'Письмо с дороги', sub: 'читаем про поездку', levels: [
    { review: true, name: 'Поезд на слух', run: train({ forks: 3, tense: 'went', rounds: 3, ear: true }) },
    { name: 'Письмо Бомборы «Дорога»', run: S.readLevel({ title: 'Дорога', text: LETTER, qs: LETTER_QS }) },
    { name: 'Пишу сам: письмо с дороги', run: S.writeLevel(WRITES.trip) },
    { name: 'Пары: картинка и фраза', run: S.pairsLevel(['p_mta_avedi', 'p_khid_gadavedi', 'p_vagon_shevedi', 'p_saxlshi_davbrundi']) },
  ], end: { big: 'письмо прочитано', text: 'Ты прочитал рассказ про поездку без перевода и написал свой.', items: LETTER.slice(0, 3).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: поезд, маршрут голосовым, история, «Пишу сам», потом Нино спрашивает вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Путешествие', sub: ctx.sub, who: 'встречает Бомбору в Батуми и спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Поезд: всё вперемешку', run: train({ forks: 2, tense: 'mix', rounds: 4 }) },
  { name: 'Маршрут голосовым', run: route({ stops: 5, mode: 'voice', route: 'r6' }) },
  { name: 'История «Путешествие»', run: S.storyListen(STORY.trip, 5, STORY_QS.trip[5]!) },
  { name: 'Пишу сам: расскажи Нино', run: S.writeLevel(WRITES.final) },
]
const CAN = ['расскажу, куда и как ехал', 'скажу «доехал», «поднялся», «перешёл мост»', 'отличу «туда» от «к нам»', 'расскажу, как вернулся домой']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
const ALSO: Record<string, string[]> = {
  'მატარებლით მივდიოდი': ['მატარებლით წავედი'],
  'მაღაზიაში შევედი': ['მაღაზიაში გავედი', 'სახლში შევედი'],
}
const MID_QS = talkQs([
  { ka: 'სად ჩახვედი?', ru: 'куда ты доехал?', audio: 'q_sad_chakhvedi', answer: ['ბათუმში', 'ჩავედი'], traps: ['ბათუმი', 'ჩავდიოდი'] },
  { ka: 'მთაზე ახვედი?', ru: 'ты поднялся на гору?', audio: 'q_mtaze_akhvedi', answer: ['კი', 'მთაზე', 'ავედი'], traps: ['ახვედი', 'ჩავედი'] },
  { ka: 'როგორ მიდიოდი?', ru: 'как ты ехал?', audio: 'q_rogor', answer: ['მატარებლით', 'მივდიოდი'], traps: ['მატარებელი', 'მიდიოდი'] },
], ALSO)
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: '', ru: 'Скажи: «я приехал в Батуми, к вам»', answer: ['ბათუმში', 'ჩამოვედი'], traps: ['ჩავედი', 'ბათუმი'] },
], ALSO)
// вопрос из финала «Туда и обратно» (его запись)
const PD_QS = talkQs([
  { ka: 'სად იყავი?', ru: 'где ты был?', audio: 'plans-directions:q_sad_iqavi', answer: ['მაღაზიაში', 'შევედი'], traps: ['გავედი', 'სახლში'] },
], ALSO)
export const TALK_QS = [...MID_QS, ...OWN_QS, ...PD_QS]
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'ბათუმი': 'Батуми', 'ახვედი': 'ты поднялся', 'მიდიოდი': 'ты ехал', 'ჩახვედი': 'ты доехал', 'დაბრუნდი': 'ты вернулся' } }, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS, ...PD_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 7.4). */
export const ADDS: number[] = [3, 3, 3, 3, 0, 2, 2, 3, 2, 0, 3, 3, 3, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
