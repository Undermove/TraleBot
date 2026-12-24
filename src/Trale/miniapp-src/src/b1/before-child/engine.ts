// Модуль «В детстве» (before-child) — раздел 5 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: Нино нашла у бабушки в деревне старый фотоальбом и привезла его Бомборе. Каждый вечер они листают страницы:
// «Где ты жил, когда был маленьким? Что ты любил?» Кот путает карточки — ученик раскладывает: тогда — в альбом, сейчас — на стол.
// Грузинский — копией из таблицы 17.1 плана и репозитория (material.json рядом); ⚑ — составные фразы (список в data.ts).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { AlbumOpts, ShutterOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const albumLevel = MECHANICS.albumLevel(kit), shutterLevel = MECHANICS.shutterLevel(kit)
const album = (o: AlbumOpts): Step => S.of('albumLevel', albumLevel, o)
const shutter = (o: ShutterOpts): Step => S.of('shutterLevel', shutterLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
Object.assign(kit.CAP, { lived: 'жил', loved: 'любил', had: 'было', went: 'ходил', yn: 'да / нет', how: 'как' })
const nino = (sub = 'листает альбом') => kit.chatEl('Нино', sub)

/* ═════════ Колоды альбома: что уже знакомо к уроку ═════════ */
const POOL_LIVE = ['p_live_then', 'p_live_now', 'p_child_village', 'p_city_now', 'p_village_then', 'p_village_now', 'p_batumi_now']
const POOL_PLAY = [...POOL_LIVE, 'p_play_then', 'p_play_now', 'p_child_played', 'p_football_then']
const POOL_HE = [...POOL_PLAY, 'p_bebia_lived', 'p_bread_then', 'p_garden_then', 'p_tamashobda']
const POOL_LOVE = [...POOL_HE, 'p_sea_then', 'p_sea_now', 'p_apple_then', 'p_dog_ball']
const POOL_HAD = [...POOL_LOVE, 'p_dog_then', 'p_dog_now', 'p_child_dog', 'p_cat_then', 'p_cat_now', 'p_book_then', 'p_book_now']
const POOL_ALL = [...POOL_HAD, 'p_school_then', 'p_school_now', 'p_school_often', 'p_study_then', 'p_study_now', 'p_read_then', 'p_read_now', 'p_wake_then', 'p_wake_early', 'p_bebia_summer', 'p_we_played', 'p_we_sea', 'p_play_once', 'p_football_once']

/* ═════════ Мультики-правила (раздел 5.3): ученик сам двигает сюжет, слово меняется на глазах ═════════ */
const EP_LIVED: EpisodeDef = {
  title: 'Старое фото', cat: { x: 86 }, props: [{ id: 'album', ic: 'album', x: 56, y: 10, w: 70 }, { id: 'old', ic: 'village_then', x: 56, y: 26, w: 80, off: true }],
  async run(a) {
    a.at(22); a.word('ქალაქში ვცხოვრობ', 'я живу в городе', 'p_city_now'); await a.wait(1100)
    await a.tap('album', 'Нино привезла старый альбом. Открой его')
    a.gone('album'); a.show('old'); a.pose('point')
    await a.sepia(true)
    a.word('ვცხოვრობ', 'я живу', 'vtskhovrob'); await a.wait(700)
    await a.join('დი', `Это было давно и долго. Прилепи хвост ${ka('დი')} к концу`, { to: 'ვცხოვრობდი', toRu: 'я жил (тогда, подолгу)', toA: 'vtskhovrobdi' })
    a.word('ადრე სოფელში ვცხოვრობდი', 'раньше я жил в деревне', 'p_live_then')
    a.note(`Хвост ${ka('დი')} — тогда, подолгу.`); await a.wait(3000); a.unnote()
    a.cat('happy', 'tilt'); a.catSay('?')
    a.word('სოფელში ვცხოვრობდი', 'я жил в деревне')
    await a.prefix({ add: 'ბავშვობაში', to: 'ბავშვობაში სოფელში ვცხოვრობდი', toRu: 'в детстве я жил в деревне', toA: 'p_child_village', space: true, drag: 'Когда? Прилепи «в детстве» в начало' })
    a.catHush(); a.mood('cheer'); await a.wait(1600)
  },
}
const EP_YOU_LIVED: EpisodeDef = {
  title: 'А ты где?', cat: { x: 84 }, props: [{ id: 'sea', ic: 'sea_then', x: 58, y: 18, w: 74 }],
  async run(a) {
    a.at(24); a.word('ვცხოვრობდი', 'я жил', 'vtskhovrobdi'); await a.wait(900)
    a.cat('happy', 'tilt'); a.catSay('სად ცხოვრობდი?', 'sad_tskhovrobdi'); await a.wait(1500)
    await a.cut({ hint: 'Кот спрашивает «ты». Смахни первую букву', to: 'ცხოვრობდი', toRu: 'ты жил', toA: 'tskhovrobdi' })
    a.note(`Без ${ka('ვ')} — «ты», как в «Моём дне»: ${ka('ვცხოვრობ')} — ${ka('ცხოვრობ')}.`); await a.wait(3200); a.unnote(); a.catHush()
    await a.tap('sea', 'А что любила Нино? Нажми на фото')
    a.say('ზღვა მიყვარდა', 'nino_sea'); a.word('ზღვა მიყვარდა', 'я любила море (говорит Нино)')
    a.note(`Это слово ждёт тебя в уроке 6. Пока просто послушай.`); await a.wait(2600)
  },
}
const EP_PLAYED: EpisodeDef = {
  title: 'Мяч во дворе', cat: { x: 86 }, props: [{ id: 'ball', ic: 'ball', x: 50, y: 4, w: 44 }, { id: 'now', ic: 'ball_once', x: 60, y: 22, w: 66, off: true }],
  async run(a) {
    a.at(22); a.word('ეზოში ვთამაშობ', 'играю во дворе', 'p_play_now'); await a.wait(900)
    await a.tap('ball', 'Пни мяч'); a.pose('jump'); await a.tap('ball', 'Ещё!'); await a.tap('ball', 'И ещё — каждый день так')
    a.pose('rest'); await a.sepia(true)
    a.word('ვთამაშობ', 'играю', 'vtamashob'); await a.wait(600)
    await a.join('დი', `Каждый день, много раз. Прилепи ${ka('დი')}`, { to: 'ვთამაშობდი', toRu: 'я играл (часто, подолгу)', toA: 'vtamashobdi' })
    a.word('ბავშვობაში ყოველდღე ვთამაშობდი', 'в детстве я каждый день играл', 'p_child_played')
    a.note(`${ka('ყოველდღე')} — каждый день. Каждый день, часто, всегда — тоже ${ka('დი')}.`); await a.wait(3200); a.unnote()
    await a.sepia(false); a.show('now'); a.cat('cheer', 'hop')
    a.word('გუშინ ფეხბურთი ვითამაშე', 'вчера я поиграл в футбол', 'p_football_once')
    a.note(`Один раз — ${ka('ვითამაშე')}, это ты знаешь с «Выходных». Подолгу и часто — ${ka('ვთამაშობდი')}.`); await a.wait(3600); a.unnote()
    // «быть» — исключение: хвоста დი у него нет
    a.word('როცა ბავშვი ვიყავი', 'когда я был ребёнком', 'p_when_kid')
    a.note(`А «был» — без хвоста, всегда ${ka('ვიყავი')}: ${ka('როცა ბავშვი ვიყავი')} — когда я был ребёнком.`); await a.wait(3600)
  },
}
const EP_SHE_LIVED: EpisodeDef = {
  title: 'Бабушка', cat: { x: 86 }, props: [{ id: 'photo', ic: 'grandma_then', x: 54, y: 16, w: 80 }],
  async run(a) {
    a.at(20); a.word('ვცხოვრობდი', 'я жил', 'vtskhovrobdi'); await a.wait(900)
    await a.tap('photo', 'В альбоме — фото бабушки. Нажми на него'); a.pose('point')
    await a.cut({ hint: `Это про неё, не про меня. Смахни ${ka('ვ')}`, to: 'ცხოვრობდი', toRu: 'ты жил' })
    await a.swapAt(8, 'ა', { hint: `Про неё хвост другой: поменяй ${ka('ი')} на ${ka('ა')}`, to: 'ცხოვრობდა', toRu: 'он жил, она жила', toA: 'tskhovrobda', choice: ['ა', 'ი'] })
    a.word('ბებია სოფელში ცხოვრობდა', 'бабушка жила в деревне', 'p_bebia_lived')
    a.note(`${ka('ვცხოვრობდი')} — я, ${ka('ცხოვრობდი')} — ты, ${ka('ცხოვრობდა')} — он и она.`); await a.wait(3600)
  },
}
const EP_LOVED: EpisodeDef = {
  title: 'Любил', cat: { x: 80 }, props: [],
  async run(a) {
    a.at(30); a.mood('cheer'); a.word('მიყვარს', 'люблю', 'miqvars'); await a.wait(1000)
    await a.sepia(true, 'Это было давно. Нажми на кадр — он станет старым')
    await a.swapAt(6, 'და', { hint: `Тогда — поменяй ${ka('ს')} на ${ka('და')}`, to: 'მიყვარდა', toRu: 'я любил', toA: 'miqvarda', choice: ['და', 'დი'], why: { 'დი': `${ka('დი')} — у «жил, играл». У «любил» хвост ${ka('და')}` } })
    a.cat('happy', 'tilt'); a.catSay('?'); await a.wait(900)
    await a.swapAt(0, 'უ', { len: 2, hint: `А кот любил? Про него — ${ka('უ')} в начале`, to: 'უყვარდა', toRu: 'он любил', toA: 'uqvarda', choice: ['უ', 'გი'], why: { 'გი': `${ka('გი')} — «тебе», так спрашивают: ${ka('გიყვარდა')}?` } })
    a.catHush()
    a.note(`Тут «кто» сидит в начале слова: ${ka('მი')} — мне, ${ka('გი')} — тебе, ${ka('უ')} — ему. Как в «мне нравится».`); await a.wait(3800)
  },
}
const EP_HAD_DOG: EpisodeDef = {
  title: 'Была собака', cat: { x: 86 }, props: [{ id: 'dog', ic: 'dog', x: 56, y: 4, w: 70 }],
  async run(a) {
    a.at(22); a.word('ძაღლი მყავს', 'у меня есть собака', 'p_dog_now'); await a.wait(900)
    await a.tap('dog', 'Погладь собаку'); a.mood('cheer')
    await a.sepia(true)
    await a.swapAt(10, 'და', { hint: `Это было в детстве. Поменяй ${ka('ს')} на ${ka('და')}`, to: 'ძაღლი მყავდა', toRu: 'у меня была собака', toA: 'p_dog_then' })
    a.note(`${ka('მყავს')} — есть, ${ka('მყავდა')} — было тогда.`); await a.wait(3000)
  },
}
const EP_HAD_BOOK: EpisodeDef = {
  title: 'Была книга', cat: { x: 86 }, props: [{ id: 'book', ic: 'book', x: 56, y: 6, w: 64 }],
  async run(a) {
    a.at(22); a.word('წიგნი მაქვს', 'у меня есть книга', 'p_book_now'); await a.wait(900)
    await a.tap('book', 'Открой книгу'); await a.sepia(true)
    await a.swap({ hint: 'А в детстве? Нажми на слово', to: 'წიგნი მქონდა', toRu: 'у меня была книга', toA: 'p_book_then' })
    a.note(`Живое — ${ka('მყავდა')}, вещь — ${ka('მქონდა')}. У вещи слово другое, его просто запомнить.`); await a.wait(3800)
  },
}
const EP_WENT_OFTEN: EpisodeDef = {
  title: 'Каждое утро', calendar: true, cat: { x: 86 }, props: [{ id: 'school', ic: 'school', x: 78, y: 22, w: 70 }],
  async run(a) {
    a.at(10); a.word('სკოლაში დავდივარ', 'хожу в школу', 'p_school_now'); await a.wait(900)
    a.pose('rest'); await a.move(60); a.at(10); await a.move(60); a.at(10); await a.move(60)
    await a.rewind('Это было много лет назад. Потяни солнце назад')
    await a.sepia(true)
    a.word('დავდივარ', 'хожу', 'davdivar'); await a.wait(600)
    await a.swapAt(5, 'ოდი', { len: 3, hint: `Ходил часто, много раз. Поменяй ${ka('ვარ')} на ${ka('ოდი')}`, to: 'დავდიოდი', toRu: 'я ходил (часто)', toA: 'davdiodi' })
    a.note(`Ходил часто, много раз — ${ka('დავდიოდი')}. Один раз пошёл — ${ka('წავედი')}.`); await a.wait(3600)
  },
}
const EP_WOKE: EpisodeDef = {
  title: 'Рано утром', cat: { x: 86 }, props: [{ id: 'alarm', ic: 'alarm', x: 56, y: 18, w: 60 }],
  async run(a) {
    a.at(20); a.pose('sleep'); a.mood('sleep'); a.word('ვიღვიძებ', 'просыпаюсь', 'vighvidzeb'); await a.wait(900)
    await a.tap('alarm', 'Звонит будильник. Выключи его'); a.mood('happy'); a.pose('stretch')
    await a.sepia(true)
    await a.join('დი', `Каждое утро в детстве. Прилепи ${ka('დი')}`, { to: 'ვიღვიძებდი', toRu: 'я просыпался (каждый день)', toA: 'vighvidzebdi' })
    a.word('შვიდ საათზე ვიღვიძებდი', 'я просыпался в семь', 'p_wake_then')
    a.note(`Привычка тогда — та же ${ka('დი')}, даже у длинного слова.`); await a.wait(3400)
  },
}
const EP_WE: EpisodeDef = {
  title: 'Мы вдвоём', cat: { x: 86 }, props: [{ id: 'yard', ic: 'yard_then', x: 54, y: 18, w: 80 }],
  async run(a) {
    a.at(20); a.word('ვთამაშობდი', 'я играл', 'vtamashobdi'); await a.wait(900)
    await a.tap('yard', 'На фото — маленькие Бомбора и Нино. Нажми на фото')
    await a.join('თ', `Играли вдвоём. Прилепи ${ka('თ')} к концу`, { to: 'ვთამაშობდით', toRu: 'мы играли', toA: 'vtamashobdit' })
    a.note(`${ka('თ')} на конце — «мы».`); await a.wait(2600); a.unnote()
    a.word('ყოველდღე ეზოში ვთამაშობდით', 'каждый день мы играли во дворе', 'p_we_played'); await a.wait(2400)
  },
}

/* ═════════ Переписка с Нино ═════════ */
const LIVED_STEP: NinoStepDef = {
  ask: ['ბავშვობაში სად ცხოვრობდი?', 'где ты жил в детстве?', 'q_child_where'], pics: ['village'], slots: ['where', 'lived'], need: ['სოფელში', 'ვცხოვრობდი'],
  tiles: [['სოფელში', 'where'], ['სოფელი', 'where'], ['ვცხოვრობდი', 'lived'], ['ვცხოვრობ', 'lived'], ['ცხოვრობდი', 'lived']],
  bad: { 'სოფელი': `Где — с окончанием: ${ka('სოფელში')}`, 'ვცხოვრობ': `${ka('ვცხოვრობ')} — «живу», сейчас. В детстве — ${ka('ვცხოვრობდი')}`, 'ცხოვრობდი': `${ka('ცხოვრობდი')} — «ты жил», так спрашивают. Про себя — с ${ka('ვ')}` },
  audio: 'p_village_then', ru: 'я жил в деревне' }
const LOVED_STEP: NinoStepDef = {
  ask: ['რა გიყვარდა?', 'что ты любил?', 'ra_giqvarda'], pics: ['sea'], slots: ['what', 'loved'], need: ['ზღვა', 'მიყვარდა'],
  tiles: [['ზღვა', 'what'], ['მიყვარდა', 'loved'], ['მიყვარს', 'loved'], ['უყვარდა', 'loved']],
  bad: { 'მიყვარს': `${ka('მიყვარს')} — «люблю», сейчас. Тогда — ${ka('მიყვარდა')}`, 'უყვარდა': `${ka('უყვარდა')} — «он любил». Про себя — ${ka('მი')}: ${ka('მიყვარდა')}` },
  audio: 'p_sea_then', ru: 'я любил море' }
const DOG_STEP: NinoStepDef = {
  ask: ['სოფელში ძაღლი გყავდა?', 'у тебя была собака в деревне?', 'q_village_dog'], pics: ['yes', 'dog'], slots: ['yn', 'what', 'had'], need: ['კი', 'ძაღლი', 'მყავდა'],
  tiles: [['კი', 'yn'], ['არა', 'yn'], ['ძაღლი', 'what'], ['მყავდა', 'had'], ['მყავს', 'had'], ['მქონდა', 'had']],
  bad: { 'არა': `${ka('არა')} — «нет». А на картинке — да`, 'მყავს': `${ka('მყავს')} — есть сейчас. Тогда — ${ka('მყავდა')}`, 'მქონდა': `${ka('მქონდა')} — про вещь. Собака живая: ${ka('მყავდა')}` },
  audio: 'p_ki_dog', ru: 'да, у меня была собака' }
const SCHOOL_STEP: NinoStepDef = {
  ask: ['სკოლაში როგორ დადიოდი?', 'как ты ходил в школу?', 'q_school'], pics: ['feet', 'school'], slots: ['how', 'went'], need: ['ფეხით', 'დავდიოდი'], fixed: 'სკოლაში', fixedCap: 'в школу',
  tiles: [['ფეხით', 'how'], ['დავდიოდი', 'went'], ['წავედი', 'went'], ['დადიოდი', 'went']],
  bad: { 'წავედი': `${ka('წავედი')} — пошёл один раз. Каждый день — ${ka('დავდიოდი')}`, 'დადიოდი': `${ka('დადიოდი')} — «ты ходил», так спрашивают. Про себя — ${ka('დავდიოდი')}` },
  audio: 'p_school_then', ru: 'в школу я ходил пешком' }
const plain = (s: NinoStepDef): NinoStepDef => ({ ...s, plain: true, intro: undefined, guide: undefined })

/* ═════════ Сортировки ═════════ */
const GAP = '<span class="gap"></span>'
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
// тогда / сейчас: фраза без глагола, глагол встаёт при смахивании
const LIVE_ZONES = { l: { cap: 'сейчас', ka: 'ვცხოვრობ' }, r: { cap: 'тогда', ka: 'ვცხოვრობდი' } }
const liveCards = (n: number): SortCard[] => many(['p_live_then', 'p_live_now', 'p_child_village', 'p_city_now', 'p_batumi_now'], n).map((k) => {
  const w = W(k), then = w.when === 'then', head = w.ka.split(' ').slice(0, -1).join(' ')
  return { ic: String(w.pic ?? w.ic), frame: `${head} ${GAP}`, ru: '', side: then ? 'r' : 'l', audio: k,
    why: then ? `${ka(head.split(' ')[0])} — это про тогда: ${ka('ვცხოვრობდი')}` : `Это про сейчас: ${ka('ვცხოვრობ')}` }
})
// я / он
const ME_HE = { l: { cap: 'я', ka: 'მე' }, r: { cap: 'он, она', ka: 'ის' } }
const meHe = (pairs: [string, string][], n: number): SortCard[] => many(pairs.flatMap(([a, b]) => [[a, 'l'], [b, 'r']] as [string, 'l' | 'r'][]), n).map(([k, side]) => ({
  ic: k, frame: W(k).ka, ru: '', side, audio: k, why: side === 'l' ? `${ka(W(k).ka)} — ${W(k).ru}: про себя` : `${ka(W(k).ka)} — ${W(k).ru}: про него или про неё`,
}))
// мне / ему: «любил»
const LOVE_ZONES = { l: { cap: 'я любил', ka: 'მიყვარდა' }, r: { cap: 'он любил', ka: 'უყვარდა' } }
const loveCards = (n: number): SortCard[] => many(['p_sea_then', 'p_dog_ball', 'p_apple_then'], n).map((k) => {
  const me = W(k).who === 'me'
  return { ic: String(W(k).pic), frame: W(k).ka, ru: '', side: me ? 'l' : 'r', audio: k, why: me ? `${ka('მი')} в начале — «мне»: я любил` : `${ka('უ')} в начале — «ему»: собака любила` }
})
// живое / вещь: «было»
const HAD_ZONES = { l: { cap: 'живое', ka: 'მყავდა' }, r: { cap: 'вещь', ka: 'მქონდა' } }
const HAD: [string, string, 'l' | 'r'][] = [['dog', 'ძაღლი', 'l'], ['cat', 'კატა', 'l'], ['cow', 'ძროხა', 'l'], ['book', 'წიგნი', 'r'], ['toy', 'სათამაშო', 'r'], ['ball', 'ბურთი', 'r']]
const hadCards = (n: number): SortCard[] => many(HAD, n).map(([ic, noun, side]) => ({ ic, frame: `${noun} ${GAP}`, ru: '', side, // ⚑ «… მყავდა / მქონდა»
  why: side === 'l' ? `${ka(noun)} — живое: ${ka('მყავდა')}` : `${ka(noun)} — вещь: ${ka('მქონდა')}` }))
// я / мы
const ME_WE = { l: { cap: 'я', ka: '…დი' }, r: { cap: 'мы', ka: '…დით' } }
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }, fuse = false): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse, hint: false, lbl }, d), { mech: 'sortRounds' })
const albumPart = (o: Omit<AlbumOpts, 'lbl' | 'rounds'> & { rounds?: number }): Part => P.of('albumLevel', albumLevel, { rounds: 2, ...o })

/* ═════════ Письмо Нино (урок 14, раздел 5.6) ═════════ */
const LETTER: [string, string, string][] = ['letter1', 'letter2', 'letter3', 'letter4', 'letter5', 'letter6', 'letter7', 'letter8'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k])
// «не сказано» (у Нино была кошка?) выпал: readLevel умеет только «правда / неправда»
const LETTER_QS: [string, boolean][] = [['Нино жила в деревне', true], ['Дедушка пёк хлеб', false], ['В школу Нино ходила пешком', true], ['Нино больше не любит деревню', false]]

/* ═════════ «Пишу сам» и разбор (раздел 5.6) ═════════ */
const THEN_I = ['ვცხოვრობდი', 'ვთამაშობდი', 'მიყვარდა', 'მყავდა', 'მქონდა', 'დავდიოდი', 'ვიღვიძებდი', 'ვსვამდი', 'ვჭამდი', 'ვკითხულობდი', 'ვსწავლობდი', 'ვთამაშობდით', 'დავდიოდით', 'ვიყავი']
const NOW_TO_THEN: Record<string, string> = { 'ვცხოვრობ': 'ვცხოვრობდი', 'ვთამაშობ': 'ვთამაშობდი', 'მიყვარს': 'მიყვარდა', 'დავდივარ': 'დავდიოდი', 'მყავს': 'მყავდა', 'მაქვს': 'მქონდა', 'ვიღვიძებ': 'ვიღვიძებდი', 'ვკითხულობ': 'ვკითხულობდი' }
const ONCE_TO_THEN: Record<string, string> = { 'ვიცხოვრე': 'ვცხოვრობდი', 'ვითამაშე': 'ვთამაშობდი', 'წავედი': 'დავდიოდი' }
const YOU_TO_I: Record<string, string> = { 'ცხოვრობდი': 'ვცხოვრობდი', 'გიყვარდა': 'მიყვარდა', 'თამაშობდი': 'ვთამაშობდი', 'დადიოდი': 'დავდიოდი', 'გყავდა': 'მყავდა', 'გქონდა': 'მქონდა' }
const THINGS = ['წიგნი', 'სათამაშო', 'ბურთი', 'ალბომი', 'ფოტო'], PETS = ['ძაღლი', 'კატა', 'ძროხა', 'ქათამი']
const TIME_THEN = ['ბავშვობაში', 'ადრე', 'მაშინ', 'ყოველდღე', 'ხშირად', 'ზაფხულში']
const RULES: ReviewRules = {
  verbs: [...THEN_I, ...Object.keys(NOW_TO_THEN), ...Object.keys(ONCE_TO_THEN), ...Object.keys(YOU_TO_I), 'უყვარდა', 'ცხოვრობდა', 'ვმუშაობ'],
  verbsHint: 'Не хватает слова-действия: жил, играл, любил, было…',
  ru: { 'ბავშვობაში': 'в детстве', 'ადრე': 'раньше', 'ახლა': 'сейчас', 'მაშინ': 'тогда', 'ყოველდღე': 'каждый день', 'ხშირად': 'часто', 'ზაფხულში': 'летом', 'დილით': 'утром', 'საღამოს': 'вечером',
    'სოფელში': 'в деревне', 'ქალაქში': 'в городе', 'ეზოში': 'во дворе', 'სკოლაში': 'в школу', 'ფეხით': 'пешком', 'ზღვა': 'море', 'ძაღლი': 'собака', 'კატა': 'кошка', 'ბურთი': 'мяч', 'წიგნი': 'книга', 'სათამაშო': 'игрушка',
    'ფეხბურთს': 'в футбол', 'ბებია': 'бабушка', 'ბაბუა': 'дедушка', 'კი': 'да', 'არა': 'нет', 'შვიდ': 'в семь', 'საათზე': 'часов',
    'ვცხოვრობდი': 'я жил', 'ვცხოვრობ': 'я живу', 'ვთამაშობდი': 'я играл', 'ვთამაშობ': 'я играю', 'მიყვარდა': 'я любил', 'მიყვარს': 'я люблю', 'უყვარდა': 'он любил', 'მყავდა': 'у меня был(а)', 'მქონდა': 'у меня была (вещь)',
    'დავდიოდი': 'я ходил', 'ვიღვიძებდი': 'я просыпался', 'ვსვამდი': 'я пил', 'ვჭამდი': 'я ел', 'ვკითხულობდი': 'я читал', 'ვთამაშობდით': 'мы играли', 'დავდიოდით': 'мы ходили', 'ვიყავი': 'я был', 'ცხოვრობდა': 'он жил' },
  fix: {
    'სოფელი': ['სოფელში', `Где — с окончанием: ${ka('სოფელში')}`, 'lived'],
    'ფეხბურთი': ['ფეხბურთს', `Играл во что — ${ka('ფეხბურთს')}`, 'played'],
  },
  topics: { lived: '«Жил в деревне»', played: '«Играл во дворе»', had: '«Была собака» и «Была книга»', loved: '«Он любил»', you: '«Где ты жил?»', once: '«Ходил в школу»' },
  praise: 'Ты рассказал про детство без ошибок.',
  soft: true,
  checks: [
    // «в детстве / раньше / каждый день» + форма «сейчас» → форма с хвостом
    (words, out, fixes, topics) => {
      if (!words.some((w) => TIME_THEN.includes(w))) return
      words.forEach((w, i) => { const t = NOW_TO_THEN[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Это про тогда: ${ka(t)}`); topics.add('lived') } })
    },
    // «в детстве» + «один раз» → «если подолгу или часто — …» (можно лучше)
    (words, out, fixes, topics) => {
      if (!words.includes('ბავშვობაში')) return
      words.forEach((w, i) => { const t = ONCE_TO_THEN[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Если подолгу или часто — ${ka(t)}. ${ka(w)} — один раз`); topics.add('once') } })
    },
    // живое — მყავდა, вещь — მქონდა
    (words, out, fixes, topics) => {
      const thing = words.some((w) => THINGS.includes(w)), pet = words.some((w) => PETS.includes(w))
      words.forEach((w, i) => {
        if (w === 'მყავდა' && thing && !pet) { out[i] = `<s>${w}</s> <ins>მქონდა</ins>`; fixes.push(`Вещь — ${ka('მქონდა')}`); topics.add('had') }
        if (w === 'მქონდა' && pet && !thing) { out[i] = `<s>${w}</s> <ins>მყავდა</ins>`; fixes.push(`Живое — ${ka('მყავდა')}`); topics.add('had') }
      })
    },
    // «собака любила» — ему: უყვარდა
    (words, out, fixes, topics) => {
      if (!words.includes('ძაღლს')) return
      words.forEach((w, i) => { if (w === 'მიყვარდა') { out[i] = `<s>${w}</s> <ins>უყვარდა</ins>`; fixes.push(`Любила собака — ${ka('უყვარდა')}`); topics.add('loved') } })
    },
    // ответ формой «ты»
    (words, out, fixes, topics) => {
      words.forEach((w, i) => { const me = YOU_TO_I[w]; if (me) { out[i] = `<s>${w}</s> <ins>${me}</ins>`; fixes.push(`${ka(w)} — «ты», так спрашивают. Про себя — ${ka(me)}`); topics.add('you') } })
    },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
export const WRITES: Record<string, WriteOpts> = {
  lived: {
    topic: 'Где ты жил?', ask: 'sad_tskhovrobdi', pics: ['village', 'city'], min: 2,
    need: [{ label: `есть ${'ვცხოვრობდი'}`, hasAny: ['ვცხოვრობდი'] }, { label: 'место: где — с -ში', endsWith: ['ში'] }],
    rules: rules(['ადრე სოფელში ვცხოვრობდი', 'ახლა ქალაქში ვცხოვრობ']),
    bank: ['ადრე', 'ბავშვობაში', 'სოფელში', 'ქალაქში', 'ვცხოვრობდი', 'ახლა', 'ვცხოვრობ'],
  },
  loved: {
    topic: 'Что ты любил?', ask: 'ra_giqvarda', min: 3,
    need: [{ label: 'есть მიყვარდა', hasAny: ['მიყვარდა'] }, { label: 'было: მყავდა или მქონდა', hasAny: ['მყავდა', 'მქონდა'] }],
    rules: rules(['ზღვა მიყვარდა', 'ძაღლი მყავდა', 'წიგნი მქონდა']),
    bank: ['მიყვარდა', 'მყავდა', 'მქონდა', 'ძაღლი', 'ბურთი', 'ზღვა'],
  },
  day: {
    topic: 'Мой обычный день тогда', ask: { ka: 'ბავშვობაში', ru: 'в детстве — какой был обычный день?' }, pics: ['alarm', 'school', 'yard'], min: 4,
    need: [{ label: 'две формы с хвостом დი', endsWith: ['დი'], count: 2 }, { label: 'слово времени', hasAny: ['ყოველდღე', 'დილით', 'საღამოს', 'ზაფხულში'] }],
    rules: rules(['დილით ადრე ვიღვიძებდი', 'სკოლაში ფეხით დავდიოდი', 'ყოველდღე ეზოში ვთამაშობდი', 'ზაფხულში ბებიასთან დავდიოდი']),
    bank: ['დილით', 'ყოველდღე', 'ზაფხულში', 'ვიღვიძებდი', 'დავდიოდი', 'ვთამაშობდი', 'სკოლაში', 'ეზოში', 'ფეხით'], fold: true,
  },
  final: {
    topic: 'Расскажи Нино про детство', ask: { ka: DATA.PHRASES.q_child_where.ka, ru: DATA.PHRASES.q_child_where.ru, a: 'q_child_where' }, pics: ['village', 'sea', 'dog'], min: 4,
    need: [{ label: 'есть ბავშვობაში', hasAny: ['ბავშვობაში'] }, { label: 'форма с хвостом დი', endsWith: ['დი'] }, { label: 'მიყვარდა или მყავდა', hasAny: ['მიყვარდა', 'მყავდა'] }],
    rules: rules(['ბავშვობაში სოფელში ვცხოვრობდი', 'ზღვა მიყვარდა', 'ძაღლი მყავდა', 'სკოლაში ფეხით დავდიოდი']),
  },
}

/* ═════════ Уроки (раздел 5.4): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Где я жил ──
  () => ({ act: 0, title: 'Жил в деревне', sub: 'ვცხოვრობდი', levels: [
    { review: true, name: 'Из «Дома и адреса»: позвони в квартиру', run: recall.use('city-home.addressLevel', { calls: [{ apt: 12 }], mode: 'apt' }) },
    { name: 'Мультик: старое фото', run: S.episode(EP_LIVED) },
    { name: 'Три новых слова', run: S.learnRow(['adre', 'vtskhovrobdi', 'akhla']) },
    { name: 'Фотоальбом: тогда или сейчас', run: album({ rounds: 4, mode: 'text', who: 'me', ru: true, pool: POOL_LIVE, hint: true }) },
    { name: 'Тогда или сейчас', run: S.sortRounds({ cards: liveCards(4), zones: LIVE_ZONES, intro: 'Про тогда — вправо, про сейчас — влево' }) },
  ], end: { big: 'ადრე სოფელში ვცხოვრობდი', text: 'Первая карточка в альбоме: раньше я жил в деревне.', items: kit.items(['adre', 'vtskhovrobdi', 'sopelshi']) } }),

  () => { const chat = nino(); return { act: 0, title: 'Где ты жил?', sub: 'სად ცხოვრობდი?', levels: [
    { review: true, name: 'Из «Вчера»: где он был', run: recall.pastYesterday.trail({ rounds: 2, seq: 1 }) },
    { name: 'Мультик: а ты где?', run: S.episode(EP_YOU_LIVED) },
    { name: 'История «Старый альбом»', run: S.storyListen(STORY.album, 1, STORY_QS.album[1]!) },
    { name: 'Нино спрашивает', run: S.ninoStep({ ...LIVED_STEP, guide: true }, chat) },
    { name: 'Фотоальбом без перевода', run: album({ rounds: 3, mode: 'text', who: 'me', pool: POOL_LIVE }) },
  ], end: () => ({ big: 'სად ცხოვრობდი?', text: 'Понимаешь вопрос «где ты жил?» и отвечаешь про себя.', items: kit.items(['tskhovrobdi', 'sad_tskhovrobdi', 'bavshvobashi']), chat }) } },

  () => ({ act: 0, title: 'Играл во дворе', sub: 'ვთამაშობდი', levels: [
    { review: true, name: 'Из «Выходных»: кадр', run: recall.use('past-weekend.frameLevel', { shots: [{ where: 'sea', who: 'we', what: 'ball' }], slots: 3 }) },
    { name: 'Мультик: мяч во дворе', run: S.episode(EP_PLAYED) },
    { name: 'Играл и каждый день', run: S.learnRow(['vtamashobdi', 'qoveldghe', 'khshirad']) },
    { name: 'Шторка: как было раньше', run: shutter({ rounds: 3, side: 'then', ru: true, sets: ['live', 'play'], hint: true }) },
    { name: 'На слух: играл, поиграл, играю', run: S.bubbleRounds({ pool: ['vtamashobdi', 'vitamashe', 'vtamashob'], n: 3, rounds: 3, listen: true, intro: 'Старое фото — подолгу, часы — один раз, яркое — сейчас' }) },
  ], end: { big: 'ბავშვობაში ყოველდღე ვთამაშობდი', text: 'Каждый день, часто, подолгу — с хвостом დი.', items: kit.items(['vtamashobdi', 'ezoshi', 'qoveldghe']) } }),

  () => ({ act: 0, title: 'Бабушка жила', sub: 'ცხოვრობდა', levels: [
    { review: true, name: 'Из «Кто это сделал?»: дело', run: recall.use('past-who.caseLevel', { suspects: 3 }) },
    { name: 'Мультик: бабушка', run: S.episode(EP_SHE_LIVED) },
    { name: 'Фотоальбом: бабушка и дедушка', run: album({ rounds: 4, mode: 'text', who: 'he', ru: true, pool: POOL_HE }) },
    { name: 'Я или он', run: S.sortRounds({ cards: meHe([['vtskhovrobdi', 'tskhovrobda'], ['vtamashobdi', 'tamashobda']], 4), zones: ME_HE, intro: 'С ვ и хвостом დი — я. Хвост და — он, она' }) },
    { name: 'Пишу сам: где ты жил', run: S.writeLevel(WRITES.lived) },
  ], end: { big: 'ბებია სოფელში ცხოვრობდა', text: 'Я жил — ვცხოვრობდი, она жила — ცხოვრობდა. И две свои фразы в альбоме.', items: kit.items(['tskhovrobda', 'bebia', 'babua']) } }),

  () => { const chat = nino(); return { act: 0, title: 'Тогда и теперь', sub: 'ადრე · ახლა', levels: [
    { review: true, name: 'Из «Завтра»: лента времени', run: recall.plansTomorrow.timeline() },
    { name: 'Шторка: раньше и теперь', run: shutter({ rounds: 3, side: 'both', build: true, sets: ['live', 'play'], hint: true }) },
    { name: 'История «А ты где жил?»', run: S.storyListen(STORY.where, 2, STORY_QS.where[2]!) },
    { name: 'Фотоальбом на слух', run: album({ rounds: 3, mode: 'ear', who: 'mix', pool: POOL_HE }) },
    { name: 'Всё вместе', run: kit.mix([
      P.nino(plain(LIVED_STEP), chat),
      sortPart(() => liveCards(2), LIVE_ZONES, true),
      P.bubble({ pool: ['vtskhovrobdi', 'vtskhovrob', 'vtamashobdi', 'vitamashe'], listen: true }),
      recall.random(),
    ]) },
  ], end: { big: 'ადრე სოფელში ვცხოვრობდი, ახლა ქალაქში ვცხოვრობ', text: 'Часть «Где я жил» пройдена: скажешь, где жил раньше и где живёшь теперь. А тогда — მაშინ.', items: kit.items(['mashin']) } } },

  // ── Часть II. Что я любил ──
  () => { const chat = nino(); return { act: 1, title: 'Любил', sub: 'მიყვარდა', levels: [
    { review: true, name: 'Что у меня есть сейчас', run: S.bubbleRounds({ pool: ['p_sea_now', 'p_dog_now', 'p_book_now', 'p_city_now'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Мультик: любил', run: S.episode(EP_LOVED) },
    { name: 'Любил и вопрос', run: S.learnRow(['miqvarda', 'giqvarda', 'ra_giqvarda']) },
    { name: 'Фотоальбом парами', run: album({ rounds: 4, pair: true, mode: 'text', who: 'me', pool: POOL_LOVE, hint: true }) },
    { name: 'Что ты любил?', run: S.ninoStep({ ...LOVED_STEP, guide: true }, chat) },
  ], end: () => ({ big: 'ზღვა მიყვარდა', text: 'Люблю — მიყვარს, любил — მიყვარდა.', items: kit.items(['miqvarda', 'giqvarda', 'zghva']), chat }) } },

  () => ({ act: 1, title: 'Он любил', sub: 'უყვარდა', levels: [
    { review: true, name: 'Из «Моего дня»: про меня или про Нино', run: recall.myDay.meShe() },
    { name: 'Собака и мяч', run: S.learnRow(['uqvarda', 'dzaghli', 'burti']) },
    { name: 'История «Собака детства»', run: S.storyListen(STORY.dog, 3, STORY_QS.dog[3]!) },
    { name: 'Мне или ему', run: S.sortRounds({ cards: loveCards(4), zones: LOVE_ZONES, intro: 'Смотри на начало слова: მი — мне, უ — ему' }) },
    { name: 'Шторка: любил и люблю', run: shutter({ rounds: 2, side: 'both', sets: ['love', 'live', 'play'] }) },
  ], end: { big: 'ძაღლს ბურთი უყვარდა', text: 'Я любил — მიყვარდა, он любил — უყვარდა.', items: kit.items(['uqvarda', 'dzaghli', 'burti']) } }),

  () => { const chat = nino(); return { act: 1, title: 'Была собака', sub: 'მყავდა', levels: [
    { review: true, name: 'Тогда или сейчас: на слух', run: S.bubbleRounds({ pool: ['vtskhovrobdi', 'vtskhovrob', 'miqvarda', 'miqvars'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Мультик: была собака', run: S.episode(EP_HAD_DOG) },
    { name: 'Фотоальбом по фото', run: album({ rounds: 4, mode: 'pic', who: 'me', pool: POOL_HAD, hint: true }) },
    { name: 'Собака в деревне', run: S.ninoStep({ ...DOG_STEP, intro: 'Да, собака, была' }, chat) },
    { name: 'На слух: была или есть', run: S.bubbleRounds({ pool: ['p_dog_then', 'p_dog_now', 'p_cat_then', 'p_book_then'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Старое фото — было. Яркое — есть сейчас' }) },
  ], end: () => ({ big: 'ბავშვობაში ძაღლი მყავდა', text: 'Было живое — მყავდა.', items: kit.items(['mqavda', 'gqavda', 'hqavda']), chat }) } },

  () => ({ act: 1, title: 'Была книга', sub: 'მქონდა', levels: [
    { review: true, name: 'Из «Дома и адреса»: поставь вещь', run: recall.use('city-home.furnishLevel', { asks: [{ thing: 'magida', room: 'kitchen' }] }) },
    { name: 'Мультик: была книга', run: S.episode(EP_HAD_BOOK) },
    { name: 'Живое или вещь', run: S.sortRounds({ cards: hadCards(6), zones: HAD_ZONES, intro: 'Живое — მყავდა, вещь — მქონდა' }) },
    { name: 'История по кадрам', run: S.storyListen(STORY.dog, 4, STORY_QS.dog[4]!) },
    { name: 'Пишу сам: что ты любил', run: S.writeLevel(WRITES.loved) },
  ], end: { big: 'წიგნი მქონდა', text: 'Живое — მყავდა, вещь — მქონდა. И три свои фразы в альбоме.', items: kit.items(['mkonda', 'gkonda', 'satamasho']) } }),

  // урок 10 — финал части II: игры, потом мини-разговор из трёх вопросов
  (ctx) => {
    const chat = nino()
    kit.talkGame({
      title: 'Что я любил', sub: ctx.sub, who: 'спрашивает про детство', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Фотоальбом на слух', run: album({ rounds: 2, mode: 'ear', who: 'mix', pool: POOL_HAD }) },
        { name: 'Шторка на слух', run: shutter({ rounds: 2, side: 'both', ear: true, sets: ['love', 'pet', 'live'] }) },
        { name: 'Всё вместе', run: kit.mix([
          P.nino(plain(LOVED_STEP), chat),
          albumPart({ mode: 'pic', who: 'me', pool: POOL_HAD, rounds: 2 }),
          sortPart(() => hadCards(2), HAD_ZONES, true),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Мой обычный день тогда ──
  () => { const chat = nino(); return { act: 2, title: 'Ходил в школу', sub: 'დავდიოდი', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Мультик: каждое утро', run: S.episode(EP_WENT_OFTEN) },
    { name: 'Ходил и пешком', run: S.learnRow(['davdiodi', 'dadiodi', 'pekhit']) },
    { name: 'Фотоальбом и коробка «один раз»', run: album({ rounds: 5, mode: 'text', who: 'mix', box: true, pool: POOL_ALL, hint: true }) },
    { name: 'Как ты ходил в школу?', run: S.ninoStep({ ...SCHOOL_STEP, guide: true }, chat) },
  ], end: () => ({ big: 'სკოლაში ფეხით დავდიოდი', text: 'Часто, много раз — დავდიოდი. Один раз — წავედი.', items: kit.items(['davdiodi', 'dadiodi', 'pekhit']), chat }) } },

  () => ({ act: 2, title: 'Рано вставал', sub: 'ვიღვიძებდი', levels: [
    { review: true, name: 'Из «Моего дня»: утро по порядку', run: recall.myDay.order() },
    { name: 'Мультик: рано утром', run: S.episode(EP_WOKE) },
    { name: 'Утро тогда на слух', run: S.orderLevel({ keys: ['vighvidzebdi', 'vsvamdi', 'vchamdi', 'davdiodi'], listen: true, who: 'Бомбора', sub: 'рассказывает про утро в детстве', ava: 'ბ' }) },
    { name: 'История «Лето у бабушки»', run: S.storyListen(STORY.summer, 5, STORY_QS.summer[5]!) },
    { name: 'Во сколько', run: S.handRounds({ rounds: 2, listen: true, hint: false, intro: 'Слушай, во сколько, и ставь стрелку', hours: [6, 7, 8, 9] }) },
  ], end: { big: 'შვიდ საათზე ვიღვიძებდი', text: 'Утро тогда по порядку: просыпался, пил, ел, шёл в школу.', items: kit.items(['vighvidzebdi', 'vsvamdi', 'vchamdi']) } }),

  () => ({ act: 2, title: 'Мы играли', sub: 'ვთამაშობდით', levels: [
    { review: true, name: 'Из «Вчера»: я и ты', run: recall.pastYesterday.stamp({ rows: ['p_coffee', 'p_khach'], stamps: 3, you: true }) },
    { name: 'Мультик: мы вдвоём', run: S.episode(EP_WE) },
    { name: 'Я или мы', run: S.sortRounds({ cards: meHe([['vtamashobdi', 'vtamashobdit'], ['davdiodi', 'davdiodit']], 4), zones: ME_WE, intro: 'თ на конце — мы' }) },
    { name: 'История «В школу»', run: S.storyListen(STORY.school, 5, STORY_QS.school[5]!) },
    { name: 'Шторка: собери на слух', run: shutter({ rounds: 3, side: 'both', build: true, ear: true, sets: ['live', 'play', 'love', 'study'] }) },
  ], end: { big: 'ყოველ ზაფხულს ზღვაზე დავდიოდით', text: 'Мы играли — ვთამაშობდით, мы ездили — დავდიოდით.', items: kit.items(['vtamashobdit', 'davdiodit', 'zapkhulshi']) } }),

  () => ({ act: 2, title: 'Письмо Нино', sub: 'читаем про детство', levels: [
    { review: true, name: 'Фотоальбом на слух', run: album({ rounds: 3, mode: 'ear', who: 'mix', pool: POOL_ALL }) },
    { name: 'Письмо Нино «Моё детство»', run: S.readLevel({ title: 'Моё детство', text: LETTER, qs: LETTER_QS }) },
    { name: 'Пишу сам: мой день тогда', run: S.writeLevel(WRITES.day) },
    { name: 'Пары: фото и фраза', run: S.pairsLevel(['p_dog_then', 'p_sea_then', 'p_school_then', 'p_wake_then']) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'письмо прочитано', text: 'Ты прочитал рассказ про детство без перевода и написал свой.', items: LETTER.slice(0, 3).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: игры на слух, история, «Пишу сам», потом Нино спрашивает по-грузински вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Каким ты был?', sub: ctx.sub, who: 'листает альбом и спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Фотоальбом: всё вперемешку', run: album({ rounds: 6, mode: 'ear', who: 'mix', fuse: true, box: true, pool: POOL_ALL }) },
  { name: 'Шторка: собери на слух', run: shutter({ rounds: 2, side: 'both', build: true, ear: true, sets: ['pet', 'read'] }) },
  { name: 'История «Как мы познакомились»', run: S.storyListen(STORY.met, 5, STORY_QS.met[5]!) },
  { name: 'Пишу сам: расскажи Нино', run: S.writeLevel(WRITES.final) },
]
const CAN = ['скажу, где жил', 'расскажу, во что играл и что любил', 'расскажу, какой был обычный день тогда', 'отличу «тогда, подолгу» от «один раз»']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
const ALSO: Record<string, string[]> = {
  'ადრე სოფელში ვცხოვრობდი ახლა ქალაქში ვცხოვრობ': ['ადრე სოფელში ვიცხოვრე ახლა ქალაქში ვცხოვრობ'],
}
const MID_QS = talkQs([
  { ka: 'რა გიყვარდა?', ru: 'что ты любил?', audio: 'ra_giqvarda', answer: ['ზღვა', 'მიყვარდა'], traps: ['მიყვარს', 'უყვარდა'] },
  { ka: 'ძაღლი გყავდა?', ru: 'у тебя была собака?', audio: 'q_dog', answer: ['კი', 'ძაღლი', 'მყავდა'], traps: ['მქონდა', 'მყავს'] },
  { ka: 'სად ცხოვრობდი?', ru: 'где ты жил?', audio: 'sad_tskhovrobdi', answer: ['სოფელში', 'ვცხოვრობდი'], traps: ['სოფელი', 'ვცხოვრობ'] },
], ALSO)
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: '', ru: 'Скажи: «раньше я жил в деревне, теперь живу в городе»', answer: ['ადრე', 'სოფელში', 'ვცხოვრობდი', 'ახლა', 'ქალაქში', 'ვცხოვრობ'], traps: ['ვიცხოვრე'] },
], ALSO)
// два случайных вопроса из финалов «Вчера» и «Дома и адреса» (их записи)
const PAST_QS = talkQs([
  { ka: 'გუშინ სად იყავი?', ru: 'где ты был вчера?', audio: 'past-yesterday:gushin_sad_iqavi', answer: ['სახლში', 'ვიყავი'], traps: ['სახლი', 'ვარ'] },
  { ka: 'რა იყიდე?', ru: 'что ты купил?', audio: 'past-yesterday:ra_iqide', answer: ['პური', 'ვიყიდე'], traps: ['პურს', 'ვყიდულობ'] },
])
const HOME_QS = talkQs([
  { ka: 'სად ცხოვრობ?', ru: 'где ты живёшь?', audio: 'city-home:sadTskhovrob', answer: ['ბათუმში', 'ვცხოვრობ'], traps: ['ბათუმი', 'ცხოვრობ'] },
])
export const TALK_QS = [...MID_QS, ...OWN_QS, ...PAST_QS, ...HOME_QS]
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'სახლში': 'дома', 'სახლი': 'дом', 'ვარ': 'я есть', 'პური': 'хлеб', 'პურს': 'хлеб', 'ვიყიდე': 'я купил', 'ვყიდულობ': 'я покупаю', 'ბათუმში': 'в Батуми', 'ბათუმი': 'Батуми', 'ცხოვრობ': 'ты живёшь',
  'მყავს': 'у меня есть (живое)', 'სოფელი': 'деревня', 'ცხოვრობდი': 'ты жил', 'გიყვარდა': 'ты любил', 'ფეხბურთი': 'футбол', 'ვითამაშე': 'я поиграл (один раз)', 'თამაშობდი': 'ты играл', 'წავედი': 'я пошёл (один раз)', 'დადიოდი': 'ты ходил', 'ვიცხოვრე': 'я прожил' } }, TALK_QS)
function finalQs(): TalkQ[] {
  let day = 0
  try { const d = String((window as any).__lkDate ?? new Date().toISOString().slice(0, 10)); day = [...d].reduce((s, c) => s + c.charCodeAt(0), 0) } catch { /* нет окна */ }
  return [...OWN_QS, PAST_QS[day % 2], HOME_QS[0]]
}

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 5.4: 34). */
export const ADDS: number[] = [3, 3, 3, 3, 1, 3, 3, 3, 3, 0, 3, 3, 3, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
