// Модуль «Который» (real-which) — B2.2, план B2, шаг 2 (_plans/b2/step-2.md, раздел 1). Грузится лениво, когда ученик открывает урок.
// Сюжет: в тбилисском дворе дом с двенадцатью окнами, кот растащил соседские вещи. Имён никто не помнит, поэтому хозяев
// описывают: «это тот, который смеётся», «у которого собака», «который открыл дверь». Лишние ставни захлопываются
// (lineupLevel), а гармошка Бомборы растягивает короткую фразу и вставляет в неё «который…» (accordionLevel).
// Правила без терминов: сам делает — რომელიც; на нём, у него, его ждут — რომელსაც; сделал — რომელმაც; чей — რომლის…ც;
// в котором, на котором, где — რომელშიც, რომელზეც, სადაც. Грузинский — копией из таблицы плана (material.json рядом).
import { createKit, questionRu, trapCheck } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, TrapQuestion, TruthCard, WriteOpts } from '../../lessonkit'
import type { QuestionData } from '../../lessonkit/data'
import { META } from './meta'
import { ANSWER_RU, DATA } from './data'
import { DATA as LIKE_FEEL } from '../../b1/like-feel/data'
import { DATA as SAY_TOLD } from '../say-told/data'
import { ART } from './art'
import { SCENES } from './folds'
import { MECHANICS } from './mechanics'
import type { AccordionOpts, LineupOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

// сцены «Гармошки» — ещё и картинки мультиков и «Так или не так»: ключ sc_<сцена>
const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: { ...ART, ...Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [`sc_${k}`, v])) } })
const { S, P, recall } = kit
const lineupLevel = MECHANICS.lineupLevel(kit), accordionLevel = MECHANICS.accordionLevel(kit)
const lineup = (o: LineupOpts): Step => S.of('lineupLevel', lineupLevel, o)
const accordion = (o: AccordionOpts): Step => S.of('accordionLevel', accordionLevel, o)
const lineupPart = (o: Omit<LineupOpts, 'lbl'>): Part => P.of('lineupLevel', lineupLevel, o)
const accordionPart = (o: Omit<AccordionOpts, 'lbl'>): Part => P.of('accordionLevel', accordionLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
const Ph = (k: string) => DATA.PHRASES[k] ?? DATA.WORDS[k]

/* Какие признаки знакомы к уроку: в уликах бывают только они */
const T1 = ['laugh', 'sing'], T2 = [...T1, 'draw', 'dance'], T3 = [...T2, 'news', 'coffee', 'sit', 'stand']
const T6 = [...T3, 'hat', 'dress'], T7 = [...T6, 'dog', 'cat', 'hair', 'glass'], T9 = [...T7, 'sleep', 'umb', 'book', 'flow']
const T11 = [...T9, 'door', 'key', 'found', 'win'], T15 = [...T11, 'cake', 'buy']

/** «Нажми — услышишь» с длинными фразами: своя плотная сетка (класс снимается после шага). */
const learn = (keys: string[], tip?: string): Step => Object.assign((s: HTMLElement, d: () => void) => { s.classList.add('rw-learn'); S.learnRow(keys, tip)(s, () => { s.classList.remove('rw-learn'); d() }) }, { mech: 'learnRow' }) as Step

/* ═════════ Мультики-правила ═════════ */
// Целая фраза в субтитре мультика: слова не рвутся, строка переносится между ними
const line = (a: Parameters<EpisodeDef['run']>[0], text: string, ru: string, audio?: string) => {
  a.word(text, ru, audio)
  const el = document.querySelector('.md .tword')
  if (el) el.innerHTML = `<span class="rw-line">${text.split(' ').map((w) => `<span>${w}</span>`).join(' ')}</span>`
}
// Сцепка двух фраз отдельным словом: вокруг него остаются пробелы
const joinWords = (a: Parameters<EpisodeDef['run']>[0], o: Parameters<Parameters<EpisodeDef['run']>[0]['join']>[0]) => {
  document.querySelector('.md .tword')?.classList.add('rw-join')
  return a.join(o)
}
const EP_TWO_IN_ONE: EpisodeDef = {
  title: 'Две фразы в одну', cat: { x: 84 }, props: [{ id: 'man', ic: 'm_laugh', x: 62, y: 10, w: 96 }, { id: 'lady', ic: 'w_sing', x: 62, y: 10, w: 96, off: true }],
  async run(a) {
    a.at(20); a.mood('think')
    await a.tap('man', 'Кто там хохочет на весь двор? Нажми на окно')
    a.word('იცინის', 'смеётся', 'laugh'); a.mood('happy'); await a.wait(1500)
    a.note(`Две коротких фразы: ${ka('ეს ის კაცია')} — «это тот мужчина», ${ka('იცინის')} — «смеётся». Сами не держатся.`); a.cat('surprised'); await a.wait(3000); a.unnote()
    await joinWords(a, { left: 'ეს ის კაცია,', right: 'იცინის', glue: 'რომელიც', to: Ph('m_laugh').ka, toRu: 'это тот мужчина, который смеётся', toA: 'm_laugh', hint: `Сцепи их крючком ${ka('რომელიც')} — «который»` })
    line(a, Ph('m_laugh').ka, 'это тот мужчина, который смеётся')
    a.mood('cheer'); a.pose('jump'); a.note(`${ka('რომელიც')} — «который». Одно слово держит две фразы.`); await a.wait(2800); a.unnote()
    a.gone('man'); a.show('lady'); a.word('მღერის', 'поёт', 'sing'); await a.wait(1400)
    await joinWords(a, { left: 'ეს ის ქალია,', right: 'მღერის', glue: 'რომელიც', to: Ph('w_sing').ka, toRu: 'это та женщина, которая поёт', toA: 'w_sing', hint: 'А теперь прицепи крючок к соседке' })
    line(a, Ph('w_sing').ka, 'это та женщина, которая поёт')
    a.note('«Который» и «которая» по-грузински — одно и то же слово.'); a.cat('cheer'); await a.wait(3000); a.unnote()
  },
}
const EP_THING: EpisodeDef = {
  title: 'Книга, которую…', calendar: true, cat: { x: 86 }, props: [{ id: 'love', ic: 'book_love', x: 62, y: 10, w: 96 }, { id: 'shop', ic: 'book_bought', x: 62, y: 10, w: 96, off: true }],
  async run(a) {
    a.at(20); a.mood('cheer')
    line(a, Ph('book_love').ka, 'у меня есть книга, которую я очень люблю', 'book_love'); await a.wait(2800)
    a.cat('think'); a.mood('happy')
    await a.rewind('Откуда она у Бомборы? Тяни солнце назад — во «вчера»', { dir: -1 })
    a.gone('love'); a.show('shop'); await a.wait(700)
    await joinWords(a, { left: 'წიგნი,', right: 'გუშინ ვიყიდე, საინტერესოა.', glue: 'რომელიც', to: Ph('book_bought').ka, toRu: 'книга, которую я вчера купил, интересная', toA: 'book_bought', hint: `Книга — та, «которую вчера купил». Вставь ${ka('რომელიც')}` })
    line(a, Ph('book_bought').ka, 'книга, которую я вчера купил, интересная')
    a.note(`Вещь, которую купил, нашёл или любишь, — тоже ${ka('რომელიც')}.`); a.mood('cheer'); a.pose('wave'); a.cat('cheer'); await a.wait(3200); a.unnote()
  },
}
const EP_HAT: EpisodeDef = {
  title: 'На котором шапка', cat: { x: 86 }, props: [{ id: 'bare', ic: 's_nohat', x: 62, y: 10, w: 96 }, { id: 'hat', ic: 'm_hat', x: 62, y: 10, w: 96, off: true }, { id: 'dog', ic: 's_hatdog', x: 62, y: 10, w: 96, off: true }],
  async run(a) {
    a.at(18); a.mood('happy')
    a.word('რომელიც', 'который — сам что-то делает', 'romelits'); await a.wait(1800)
    await a.tap('bare', 'С балкона летит шляпа! Нажми на соседа')
    a.gone('bare'); a.show('hat'); a.mood('cheer'); await a.wait(500)
    await a.swapAt(5, 'სა', { len: 1, to: 'რომელსაც', toRu: 'на котором, у которого', toA: 'romelsats', choice: ['სა', 'ი'], hint: `Шляпа <b>на нём</b>. Поменяй ${ka('ი')} на ${ka('სა')}`, why: { 'ი': `${ka('ი')} — когда сам делает. А шляпа — на нём: ${ka('სა')}` } })
    line(a, Ph('m_hat').ka, 'это тот мужчина, на котором шапка', 'm_hat'); await a.wait(2600)
    a.note(`На нём, у него — внутри слова появляется ${ka('ს')}: ${ka('რომელსაც')}.`); await a.wait(2800); a.unnote()
    a.gone('hat'); a.show('dog'); a.cat('surprised'); a.mood('think')
    await a.tap('dog', 'Ой! На ком теперь шляпа? Нажми')
    line(a, Ph('yard_dog').ka, 'во дворе собака, на которой шапка!', 'yard_dog'); a.mood('cheer'); a.cat('cheer'); await a.wait(3000)
  },
}
const EP_WAIT: EpisodeDef = {
  title: 'Кто кого ждёт', cat: { x: 90 }, props: [{ id: 'c', ic: 'sc_w_cat', x: 58, y: 10, w: 150 }, { id: 'd', ic: 'sc_w_dog', x: 58, y: 10, w: 150, off: true }],
  async run(a) {
    a.at(14); a.mood('think')
    await a.tap('c', 'Кот смотрит на часы. Кого он ждёт? Нажми')
    line(a, Ph('w_cat').ka, 'кот, который ждёт собаку', 'w_cat'); await a.wait(2800)
    a.note(`Сам ждёт — ${ka('რომელიც')}.`); await a.wait(2000); a.unnote()
    a.gone('c'); a.show('d'); a.mood('happy')
    await a.swap({ hint: 'Теперь ждёт собака. Нажми на фразу — разверни её', to: Ph('w_dog').ka, toRu: 'кот, которого ждёт собака', toA: 'w_dog' })
    await a.wait(1400)
    a.note(`Его ждут — ${ka('რომელსაც')}. А тот, кто ждёт, теперь ${ka('ძაღლი')}, без ${ka('ს')}.`); a.mood('cheer'); a.cat('cheer'); await a.wait(3600); a.unnote()
  },
}
const EP_DID: EpisodeDef = {
  title: 'Который открыл', cat: { x: 86 }, props: [{ id: 'door', ic: 'm_door', x: 62, y: 10, w: 96 }],
  async run(a) {
    a.at(18); a.mood('happy')
    a.word(Ph('boy_door').ka, 'дверь открыл мальчик', 'boy_door'); await a.wait(1800)
    await a.mark('მ', `Кто открыл? Найди букву, с которой начинается хвостик ${ka('მა')}`, 'мальчик — тот, кто сделал')
    a.note(`${ka('მა')} — у того, кто <b>сделал</b>. Помнишь «Кто это сделал»?`); await a.wait(2600); a.unnote()
    a.word('რომელიც', 'который', 'romelits'); await a.wait(1200)
    await a.swapAt(5, 'მა', { len: 1, to: 'რომელმაც', toRu: 'который (сделал)', toA: 'romelmats', choice: ['მა', 'სა', 'ი'], hint: `Этот сосед открыл дверь. Вставь хвостик ${ka('მა')}`, why: { 'სა': `${ka('სა')} — «на нём, у него». Он сделал — ${ka('მა')}`, 'ი': `${ka('ი')} — когда делает сейчас. Уже сделал — ${ka('მა')}` } })
    await a.tap('door', 'Нажми на дверь: кто это?')
    line(a, Ph('m_door').ka, 'это тот мужчина, который открыл дверь', 'm_door'); a.mood('cheer'); a.pose('jump'); await a.wait(2600)
    a.note(`Сделал — ${ka('რომელმაც')}, как у ${ka('ბიჭმა')}.`); a.cat('cheer'); await a.wait(2600); a.unnote()
  },
}
const EP_WHOSE: EpisodeDef = {
  title: 'Имени не знаю', cat: { x: 86 }, props: [{ id: 'boy', ic: 'boy_noname', x: 62, y: 10, w: 96 }],
  async run(a) {
    a.at(18); a.mood('think')
    await a.tap('boy', 'Мальчик рисует, а табличка с именем пустая. Нажми на него')
    a.word('რომლის', 'чей, у которого', 'romlis'); await a.wait(1600)
    a.note(`«Чей» — ${ka('რომლის')}. А где же ${ka('ც')} на конце? Она переехала к соседнему слову.`); await a.wait(3200); a.unnote()
    a.word('რომლის სახელი', 'чьё имя'); await a.wait(900)
    await a.join('ც', `Прилепи ${ka('ც')} к соседу`, { to: 'რომლის სახელიც', toRu: 'чьё имя' })
    line(a, Ph('noname').ka, 'это тот мальчик, имени которого я не знаю', 'noname'); a.mood('happy'); await a.wait(3000)
    a.note(`${ka('რომლის სახელიც')} — «чьё имя». Без ${ka('ც')} тоже поймут, но с ней привычнее.`); a.cat('cheer'); await a.wait(3400); a.unnote()
  },
}
const EP_PLACE: EpisodeDef = {
  title: 'В котором, на котором, где', cat: { x: 88 }, props: [{ id: 'house', ic: 'house_old', x: 62, y: 10, w: 96 }, { id: 'chair', ic: 'chair_cat', x: 62, y: 10, w: 96, off: true }, { id: 'cafe', ic: 'cafe_sea', x: 62, y: 10, w: 96, off: true }],
  async run(a) {
    a.at(16); a.mood('happy')
    await a.tap('house', 'Это дом Бомборы. Зайди внутрь: нажми')
    a.word('რომელ', 'котор…'); await a.wait(700)
    await a.morph({ add: 'შიც', to: 'რომელშიც', toRu: 'в котором', toA: 'romelshits' })
    line(a, Ph('house_old').ka, 'дом, в котором я живу, старый', 'house_old'); await a.wait(3000)
    a.gone('house'); a.show('chair'); a.mood('think')
    await a.tap('chair', 'Кот прыгнул на стул. Нажми на стул')
    a.word('რომელ', 'котор…'); await a.wait(700)
    await a.morph({ add: 'ზეც', to: 'რომელზეც', toRu: 'на котором', toA: 'romelzets' })
    line(a, Ph('chair_cat').ka, 'стул, на котором сидит кот, мой', 'chair_cat'); await a.wait(3000)
    a.gone('chair'); a.show('cafe'); a.mood('happy')
    await a.tap('cafe', 'Кафе у моря: волна смыла все хвостики. Нажми')
    a.word('სადაც', 'где', 'sadats'); await a.wait(1400)
    line(a, Ph('cafe_sea').ka, 'кафе, где работает Нино, у моря', 'cafe_sea'); await a.wait(3000)
    a.note(`Не хочешь выбирать между «в» и «на» — скажи ${ka('სადაც')}, «где».`); a.mood('cheer'); a.cat('cheer'); await a.wait(3000); a.unnote()
  },
}
const EP_MANY: EpisodeDef = {
  title: 'Которые', cat: { x: 86 }, props: [{ id: 'one', ic: 'b_laugh', x: 62, y: 10, w: 96 }, { id: 'all', ic: 'i_many', x: 62, y: 10, w: 96, off: true }],
  async run(a) {
    a.at(18); a.mood('happy')
    a.word('რომელიც', 'который — он один', 'romelits'); await a.wait(1700)
    await a.tap('one', 'Мальчик зовёт друзей. Нажми на него')
    a.gone('one'); a.show('all'); a.pose('jump'); await a.wait(600)
    await a.swapAt(3, 'ლებ', { len: 2, to: 'რომლებიც', toRu: 'которые', toA: 'romlebits', choice: ['ლებ', 'ელ'], hint: `Теперь их много. Вставь ${ka('ლებ')}`, why: { 'ელ': `${ka('ელ')} — когда он один. Их много — ${ka('ლებ')}` } })
    line(a, Ph('kids_yard').ka, 'дети, которые играют во дворе, смеются', 'kids_yard'); a.mood('cheer'); a.cat('cheer'); await a.wait(3200)
    a.note(`Их много — ${ka('რომლებიც')}, «которые».`); await a.wait(2400); a.unnote()
  },
}

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const SING_ZONES = { l: { cap: 'смеётся', ka: 'იცინის' }, r: { cap: 'поёт', ka: 'მღერის' } }
const singCards = (): SortCard[] => kit.shuffle([['m_laugh', 'l'], ['see_woman', 'r'], ['b_laugh', 'l'], ['w_sing', 'r']] as [string, 'l' | 'r'][])
  .map(([k, side]) => ({ frame: Ph(k).ka, ru: '', side, audio: k, why: side === 'l' ? `${ka('იცინის')} — «смеётся»` : `${ka('მღერის')} — «поёт»` }))
/** «Сам делает» или «на нём, у него»: слово «который» спрятано. */
const FORM_ZONES = { l: { cap: 'сам делает', ka: 'რომელიც' }, r: { cap: 'на нём, у него', ka: 'რომელსაც' } }
const formCards = (n: number, traits: string[]): SortCard[] => {
  const all = traits.flatMap((t) => { const k = Object.keys(DATA.WORDS).find((x) => x.endsWith('_' + t) && /^(m|w|b|g|gm|gp)_/.test(x)); return k ? [k] : [] })
  const side = (k: string) => (DATA.WORDS[k].ka.includes('რომელსაც') ? 'r' : 'l') as 'l' | 'r'
  const L = many(all.filter((k) => side(k) === 'l'), Math.ceil(n / 2)), R = many(all.filter((k) => side(k) === 'r'), Math.floor(n / 2))
  return kit.shuffle([...L, ...R]).map((k) => ({
    frame: DATA.WORDS[k].ka.replace(/რომელ(იც|საც)/, '…'), ru: '', side: side(k), audio: undefined,
    why: side(k) === 'l' ? `${DATA.WORDS[k].ru} Сам делает — ${ka('რომელიც')}` : `${DATA.WORDS[k].ru} На нём, у него — ${ka('რომელსაც')}`,
  }))
}
const PLACE_ZONES = { l: { cap: 'в котором', ka: 'რომელშიც' }, r: { cap: 'на котором', ka: 'რომელზეც' } }
const placeCards = (): SortCard[] => kit.shuffle([
  { frame: 'სახლი, … ვცხოვრობ, ძველია.', side: 'l' as const, why: `Живу <b>в</b> доме — ${ka('რომელშიც')}` },
  { frame: 'სკამი, … კატა ზის, ჩემია.', side: 'r' as const, why: `Кот сидит <b>на</b> стуле — ${ka('რომელზეც')}` },
  { frame: 'მიყვარს ქალაქი, … ვცხოვრობ.', side: 'l' as const, why: `Живу <b>в</b> городе — ${ka('რომელშიც')}` },
  { frame: 'მაგიდაზე, … ყვავილები დგას, არ არის.', side: 'r' as const, why: `Цветы стоят <b>на</b> столе — ${ka('რომელზეც')}` },
  { frame: 'სახლი, … ის ცხოვრობს, პარკთან არის.', side: 'l' as const, why: `Она живёт <b>в</b> доме — ${ka('რომელშიც')}` },
])
const sortPart = (make: () => SortCard[], zones: typeof FORM_ZONES): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse: true, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ «Так или не так»: сцена и фраза ═════════ */
const PAIRS: [string, string][] = [['w_cat', 'w_dog'], ['p_boy', 'p_cat'], ['s_girl', 's_dog'], ['d_dog', 'd_boy']]
const truthCards = (): TruthCard[] => kit.shuffle(PAIRS).map(([a, b], i) => {
  const [say, show] = Math.random() < 0.5 ? [a, b] : [b, a], truth = i % 2 === 0
  return { ic: `sc_${truth ? say : show}`, ka: Ph(say).ka, truth, ru: Ph(say).ru, audio: say, why: truth ? `Так и есть: ${Ph(say).ru}` : `Наоборот! Это ${Ph(show).ru}: ${ka(Ph(show).ka)}` }
})

/* ═════════ Чат с Нино ═════════ */
kit.CAP.rwWho = 'кто'; kit.CAP.rwWhich = 'который'; kit.CAP.rwDoes = 'что делает'; kit.CAP.rwOn = 'что на нём'; kit.CAP.rwSeek = 'кого ищу'
const NINO_BOY: NinoStepDef = {
  ask: [Ph('who_boy').ka, 'кто этот мальчик?', 'who_boy'], pics: ['b_draw'], slots: ['rwWho', 'rwWhich', 'rwDoes'], need: ['ეს ის ბიჭია,', 'რომელიც', 'ხატავს'],
  tiles: [['ეს ის ბიჭია,', 'rwWho'], ['ეს ის კაცია,', 'rwWho'], ['რომელიც', 'rwWhich'], ['ხატავს', 'rwDoes'], ['იცინის', 'rwDoes']],
  bad: { 'ეს ის კაცია,': `${ka('კაცი')} — «мужчина», а тут мальчик: ${ka('ბიჭი')}`, 'იცინის': `${ka('იცინის')} — «смеётся», а он рисует` }, ru: Ph('b_draw').ru, audio: 'b_draw', plain: true, guide: true,
}
const NINO_HAT: NinoStepDef = {
  ask: [Ph('who_seek').ka, 'кого ищешь?', 'who_seek'], pics: ['m_hat'], slots: ['rwSeek', 'rwWhich', 'rwOn'], need: ['ვეძებ კაცს,', 'რომელსაც', 'ქუდი ახურავს'],
  tiles: [['ვეძებ კაცს,', 'rwSeek'], ['რომელსაც', 'rwWhich'], ['რომელიც', 'rwWhich'], ['ქუდი ახურავს', 'rwOn'], ['სათვალე უკეთია', 'rwOn']],
  bad: { 'რომელიც': `Шапка <b>на нём</b> — ${ka('რომელსაც')}`, 'სათვალე უკეთია': `${ka('სათვალე')} — «очки», а на нём шапка` }, ru: Ph('seek_hat').ru, audio: 'seek_hat', plain: true,
}

/* ═════════ Чтение «Наш дом» (урок 14) ═════════ */
const HOUSE: [string, string, string][] = ['house_very_old', 'dogs_three', 'singer_daily', 'cat_kitchen', 'third_floor', 'flowers_noname', 'nbs_yard', 'house_love'].map((k) => [Ph(k).ka, Ph(k).ru, k])
const HOUSE_QS: [string, boolean][] = [['Дом новый', false], ['На первом этаже три собаки', true], ['Кот певицы ходит на нашу кухню', true], ['В рассказе сказано, как зовут мальчика', false], ['Певица живёт на третьем этаже', false]]

/* ═════════ «Пишу сам» и разбор ═════════ */
const RU: Record<string, string> = {}
for (const w of [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)]) { const p = w.ka.replace(/[.,!?]/g, '').split(' '); if (p.length === 1) RU[p[0]] = w.ru }
Object.assign(RU, {
  'რომელიც': 'который', 'რომელსაც': 'у которого, на котором', 'რომელმაც': 'который (сделал)', 'რომლის': 'чей, у которого', 'რომელშიც': 'в котором', 'რომელზეც': 'на котором', 'რომლებიც': 'которые', 'სადაც': 'где', 'ვინც': 'тот, кто',
  'ეს': 'это', 'ის': 'тот, та', 'ქალია': '(это) женщина', 'კაცია': '(это) мужчина', 'ბიჭია': '(это) мальчик', 'გოგოა': '(это) девочка', 'ბებიაა': '(это) бабушка', 'ბაბუაა': '(это) дедушка',
  'მყავს': 'у меня есть', 'მეზობელი': 'сосед, соседка', 'მეგობარი': 'друг', 'კარგად': 'хорошо', 'კატა': 'кот', 'ძაღლი': 'собака', 'ჰყავს': 'у него есть', 'აქვს': 'у него есть', 'გრძელი': 'длинные', 'თმა': 'волосы',
  'ქუდი': 'шапка', 'ახურავს': 'на голове', 'სათვალე': 'очки', 'უკეთია': 'носит (очки)', 'წითელი': 'красный', 'კაბა': 'платье', 'აცვია': 'на нём надето', 'ქოლგა': 'зонт', 'უჭირავს': 'держит', 'წიგნი': 'книга', 'ყვავილები': 'цветы',
  'გაზეთს': 'газету', 'კითხულობს': 'читает', 'ყავას': 'кофе', 'სვამს': 'пьёт', 'აივანზე': 'на балконе', 'დგას': 'стоит', 'სკამზე': 'на стуле', 'ზის': 'сидит', 'სკამი': 'стул', 'ჩემია': 'мой',
  'მიყვარს': 'я люблю', 'ქალაქი': 'город', 'სახლი': 'дом', 'ვცხოვრობ': 'я живу', 'ძველია': 'старый', 'დავიბადე': 'я родился', 'პატარაა': 'маленький', 'ძალიან': 'очень',
  'კარი': 'дверь', 'გააღო': 'открыл', 'ფანჯარა': 'окно', 'დახურა': 'закрыл', 'გასაღები': 'ключ', 'დაკარგა': 'потерял', 'იპოვა': 'нашёл', 'ტორტი': 'торт', 'მოიტანა': 'принёс', 'იყიდა': 'купил', 'შეჭამა': 'съел',
  'ფილმი': 'фильм', 'გუშინ': 'вчера', 'ვნახე': 'я увидел', 'მომეწონა': 'мне понравился', 'სახელი': 'имя', 'სახელიც': 'имя', 'არ': 'не', 'ვიცი': 'я знаю', 'ვეძებ': 'я ищу', 'კაცს': 'мужчину', 'ქალს': 'женщину', 'ბიჭს': 'мальчика', 'მაქვს': 'у меня есть',
})
const DOES = ['იცინის', 'მღერის', 'ცეკვავს', 'ხატავს', 'კითხულობს', 'სვამს', 'დგას', 'ზის']
const HAS = ['ჰყავს', 'აქვს', 'ახურავს', 'აცვია', 'უკეთია', 'უჭირავს', 'სძინავს'], DID = ['გააღო', 'დახურა', 'დაკარგა', 'იპოვა', 'მოიტანა', 'იყიდა', 'შეჭამა']
const WHICH = ['რომელიც', 'რომელსაც', 'რომელმაც', 'რომლის', 'რომელშიც', 'რომელზეც', 'რომლებიც', 'სადაც', 'ვინც', 'ვისაც']
/** Слово перед «который» — человек: про вещи «который он купил» говорят и с რომელიც, такое не трогаем. */
const PERSON = /^(კაც|ქალ|ბიჭ|გოგ|ბებია|ბაბუ|მეგობარ|მეზობ)/
const RULES: ReviewRules = {
  verbs: [...DOES, ...HAS, ...DID, 'მყავს', 'მაქვს', 'მიყვარს', 'ვცხოვრობ', 'დავიბადე', 'ვნახე', 'მომეწონა', 'ძველია', 'პატარაა', 'ჩემია', 'ვიცი', 'ვეძებ', 'კაცია', 'ქალია', 'ბიჭია', 'გოგოა', 'ბებიაა', 'ბაბუაა'],
  verbsHint: 'Не хватает главного слова: смеётся, рисует, открыл…',
  ru: RU, topics: { on: '«На котором шапка» (урок 6)', did: '«Который открыл» (урок 11)' }, praise: 'По твоим фразам каждого узнают с первого раза.', soft: true,
  checks: [
    // «на нём, у него» — რომელსაც; «сделал» — რომელმაც
    (words, out, fixes, topics) => {
      words.forEach((w, j) => {
        if ((w !== 'რომელიც' && w !== 'რომელსაც') || out[j] !== w || !PERSON.test(words[j - 1] ?? '')) return
        const stop = words.findIndex((x, i) => i > j && [...DOES, ...HAS, ...DID].includes(x)), v = words[stop]
        if (stop < 0 || stop - j > 3) return
        if (words.slice(j + 1, stop).some((x) => /მა$/.test(x))) return
        if (DID.includes(v)) { out[j] = `<s>${w}</s> <ins>რომელმაც</ins>`; fixes.push(`Он уже сделал (${ka(v)}) — ${ka('რომელმაც')}, а не ${ka(w)}`); topics.add('did') }
        else if (HAS.includes(v) && w === 'რომელიც') { out[j] = `<s>${w}</s> <ins>რომელსაც</ins>`; fixes.push(`Это на нём или у него (${ka(v)}) — ${ka('რომელსაც')}`); topics.add('on') }
        else if (DOES.includes(v) && w === 'რომელსაც' && stop === j + 1) { out[j] = `<s>${w}</s> <ins>რომელიც</ins>`; fixes.push(`Он сам делает (${ka(v)}) — ${ka('რომელიც')}`); topics.add('on') }
      })
    },
    // რომლის без ც на соседе — тоже верно: показываем букву в скобках, ошибкой не считаем
    (words, out) => { words.forEach((w, j) => { const n = words[j + 1]; if (w === 'რომლის' && n && !n.endsWith('ც') && out[j + 1] === n) out[j + 1] = `${n}<small>(ც)</small>` }) },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
/* ═════════ Разговор финала: свои вопросы и по одному из «Как ты?» и «Он сказал, что…» ═════════ */
const COLD = LIKE_FEEL.QUESTIONS.find((q) => q.audio === 'gtsiva')!, CAT_SAID = SAY_TOLD.QUESTIONS.find((q) => q.audio === 'q_cat')!
const TALK: [string, QuestionData][] = [...DATA.QUESTIONS.map((q) => [DATA.id, q] as [string, QuestionData]), [LIKE_FEEL.id, COLD], [SAY_TOLD.id, CAT_SAID]]
const TALK_RU: Record<string, string[]> = {
  ...ANSWER_RU,
  gtsiva: ['немного', 'мне холодно', 'тебе холодно', 'холодно (на улице)'],
  q_cat: ['кот', 'сказал', '«я голоден», мол', '«он голоден», мол', 'я сказал'],
}
/** Разбор видит слова без запятых — и вопросы проверяем в таком же виде. */
const cut = (a: string[] = []) => a.map((w) => w.replace(/,/g, ''))
export const TALK_QS: (TrapQuestion & QuestionData)[] = TALK.map(([, q]) => ({ ...q, answer: cut(q.answer), traps: cut(q.traps) }))
// «немного холодно» про погоду — тоже ответ на «тебе холодно?»
export const FINE = [COLD.traps![1]]
export const TALK_RULES: ReviewRules = {
  ...RULES,
  ru: { ...questionRu(TALK_QS, TALK_RU), ...RULES.ru },
  verbs: [...RULES.verbs!, ...TALK_QS.map((q) => q.answer[q.answer.length - 1]), ...FINE],
  checks: [...RULES.checks!, trapCheck(TALK_QS, { fine: FINE })],
}
/** Условие вопроса (в скобках перевода) видно сразу: по нему и поправляем. */
export const askQ = (q: QuestionData, id: string): TalkQ => {
  const [, ask, note] = /^(.*?)\s*\((.+)\)$/.exec(q.ru) ?? [, q.ru, '']
  return { ka: q.ka, q: ask!, audio: id === DATA.id ? q.audio : `${id}:${q.audio}`, words: [...q.answer, ...(q.traps ?? [])], ...(note ? { note: note[0].toUpperCase() + note.slice(1) } : {}) }
}
// образцы — без запятых: разбор их не требует
export const WRITES: Record<string, WriteOpts> = {
  neighbour: {
    topic: 'Мой сосед: кто он и что делает', ask: 'mezobeli', pics: ['w_sing', 'm_news', 'g_dance'], min: 2,
    need: [{ label: 'слово რომელიც', hasAny: WHICH }, { label: 'что он делает', hasAny: DOES }],
    rules: rules(['ეს ის ქალია რომელიც მღერის', 'მყავს მეზობელი რომელიც კარგად მღერის']),
    bank: ['ეს', 'ის', 'ქალია', 'კაცია', 'რომელიც', 'მღერის', 'ხატავს', 'მყავს', 'მეზობელი', 'კარგად'],
  },
  friend: {
    topic: 'Мой друг: кто у него есть, что на нём', ask: { ka: 'მეგობარი', ru: 'друг', a: 'alphabet-words:megobari' }, pics: ['b_dog', 'g_hair', 'm_glass'], min: 2,
    need: [{ label: 'слово რომელსაც', hasAny: ['რომელსაც', 'ვისაც'] }, { label: 'что у него есть', hasAny: HAS }],
    rules: rules(['მყავს მეგობარი რომელსაც კატა ჰყავს', 'ეს ის გოგოა რომელსაც გრძელი თმა აქვს']),
    bank: ['მყავს', 'მეგობარი', 'რომელსაც', 'რომელიც', 'კატა', 'ძაღლი', 'ჰყავს', 'ეს', 'ის', 'გოგოა', 'გრძელი', 'თმა', 'აქვს'],
  },
  home: {
    topic: 'Дом и город, где я живу', ask: { ka: Ph('q_live').ka, ru: 'где ты живёшь?', a: 'q_live' }, pics: ['house_old', 'city_small', 'chair_cat'], min: 3,
    need: [{ label: 'в котором, который или где', hasAny: ['რომელშიც', 'რომელიც', 'სადაც', 'რომელზეც'], count: 2 }, { label: 'дом или город', hasAny: ['სახლი', 'ქალაქი'] }],
    rules: rules(['მიყვარს ქალაქი რომელშიც ვცხოვრობ', 'სახლი რომელშიც ვცხოვრობ ძველია', 'ქალაქი სადაც დავიბადე პატარაა']),
    bank: ['მიყვარს', 'ქალაქი', 'სახლი', 'რომელშიც', 'სადაც', 'ვცხოვრობ', 'დავიბადე', 'ძველია', 'პატარაა'], fold: true,
  },
  party: {
    topic: 'Расскажи Нино про вечеринку: кто там был', ask: { ka: Ph('who_seek').ka, ru: 'кого ищешь?', a: 'who_seek' }, pics: ['w_buy', 'b_dog', 'm_laugh', 'gm_cake'], min: 4,
    need: [{ label: 'который делает или у которого', hasAny: ['რომელიც', 'რომელსაც', 'ვინც', 'ვისაც'] }, { label: 'который сделал: რომელმაც', hasAny: ['რომელმაც', 'ვინც'] }],
    rules: rules(['ეს ის ქალია რომელმაც ყვავილები იყიდა', 'ეს ის ბიჭია რომელსაც ძაღლი ჰყავს', 'ეს ის კაცია რომელიც იცინის', 'ის ფილმი რომელიც გუშინ ვნახე მომეწონა']),
  },
}

/* ═════════ Уроки: три части по пять ═════════ */
// Разминки из модулей шага 1 (say-*): пока их механик нет в сборке, набор берёт знакомый раунд из B1
const PLAN: LessonFactory[] = [
  // ── Часть I. Кто это? ──
  () => ({ act: 0, title: 'Тот, который смеётся', sub: 'რომელიც', levels: [
    { review: true, name: 'Из «Потому что»: цепочка', run: recall.ifWhy.chain({ links: 3, glue: ['because', 'so'], rounds: 2 }) },
    { name: 'Мультик: две фразы в одну', run: S.episode(EP_TWO_IN_ONE) },
    { name: 'Смеётся, поёт', run: learn(['romelits', 'laugh', 'sing']) },
    { name: 'Угадай, кого загадали', run: lineup({ rounds: 3, windows: 4, known: T2, ask: T1, ru: true, hint: true }) },
    { name: 'Смеётся или поёт', run: S.sortRounds({ cards: singCards(), zones: SING_ZONES, intro: 'Смеётся — влево, поёт — вправо' }) },
  ], end: { big: 'ეს ის კაცია, რომელიც იცინის', text: 'Который — რომელიც. Во дворе зажглась первая лампочка: одна вещь — один урок.', items: kit.items(['romelits', 'laugh', 'sing', 'm_laugh']) } }),

  () => ({ act: 0, title: 'Чей подарок?', sub: 'ვისია ეს საჩუქარი?', levels: [
    { review: true, name: 'Из «Кто это сделал»: два дела', run: kit.mix([recall.part('past-who.caseLevel', { suspects: 3 }), recall.part('past-who.arrowLevel', { swap: true })]) },
    { name: 'Рисует, танцует, сосед', run: learn(['draw', 'dance', 'mezobeli']) },
    { name: 'История «Чей подарок?»', run: S.storyListen(STORY.gift, 1, STORY_QS.gift[1]!) },
    { name: 'Угадай, кого загадали', run: lineup({ rounds: 3, windows: 6, known: T2 }) },
    { name: 'Нино спрашивает', run: S.ninoStep(NINO_BOY, kit.chatEl()) },
  ], end: { big: 'ეს საჩუქარი ჩემია!', text: 'Кот ушёл с подарком, а в коробке пусто. Зато ты опишешь любого соседа.', items: kit.items(['draw', 'dance', 'mezobeli', 'b_draw']) } }),

  () => ({ act: 0, title: 'На балконе', sub: 'აივანზე დგას', levels: [
    { review: true, name: 'Из «Он сказал, что…»: испорченный телефон', run: recall.use('say-told.phoneLevel', { rounds: 1, chain: 3, listens: 3, ru: true }, recall.beforeSuddenly.stretch()) },
    { name: 'Сидит, стоит, читает, пьёт', run: learn(['sit', 'stand', 'news', 'coffee']) },
    { name: 'Гармошка: куда вставить', run: accordion({ rounds: 3, mode: 'where', ru: true, hint: true }) },
    { name: 'Что он делает — на слух', run: S.bubbleRounds({ pool: ['sit', 'stand', 'news', 'coffee'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
    { name: 'Угадай на слух', run: lineup({ rounds: 2, windows: 6, known: T3, mode: 'ear' }) },
  ], end: { big: 'რომელიც აივანზე დგას', text: 'Куда вставишь «который…», про того и фраза: кот из холодильника или рыба из холодильника.', items: kit.items(['m_stand', 'g_sit', 'm_news', 'w_coffee']) } }),

  () => ({ act: 0, title: 'Книга, которую люблю', sub: 'რომელიც ძალიან მიყვარს', levels: [
    { review: true, name: 'Из «Когда был маленьким»: альбом', run: recall.beforeChild.album() },
    { name: 'Мультик: книга, которую…', run: S.episode(EP_THING) },
    { name: 'Гармошка: у каждой вещи своё', run: accordion({ rounds: 3, mode: 'swap', set: 'things', ru: true, hint: true }) },
    { name: 'Чем особенная вещь', run: S.bubbleRounds({ pool: ['book_love', 'umb_lost', 'coffee_cold', 'cake_table'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай, про какую вещь речь' }) },
    { name: 'Угадай: «это не тот»', run: lineup({ rounds: 2, windows: 9, known: T3, nots: 2 }) },
    { name: 'Пишу сам: мой сосед', run: S.writeLevel(WRITES.neighbour) },
  ], end: { big: 'წიგნი, რომელიც გუშინ ვიყიდე', text: 'Книга, которую вчера купил, зонт, который потерял, — вещи тоже რომელიც. Твои фразы висят на верёвке между балконами.', items: kit.items(['book_bought', 'umb_lost', 'coffee_cold']) } }),

  () => ({ act: 0, title: 'Кто это?', sub: 'финал части', levels: [
    { review: true, name: 'Из «Оказывается»: фонарик', run: recall.use('say-turns-out.torchLevel', { rounds: 1, mode: 'find' }, recall.likeTaste.showcase()) },
    { name: 'История «Старая фотография»', run: S.storyListen(STORY.photo, 2, STORY_QS.photo[2]!) },
    { name: 'Рассказ на слух: кто за кем', run: S.orderLevel({ keys: ['w_sing', 'm_news', 'g_dance', 'b_draw'], listen: true, who: 'Нино', sub: 'рассказывает про соседей' }) },
    { name: 'Всё вместе', run: kit.mix([
      lineupPart({ rounds: 1, windows: 9, known: T3, mode: 'ear' }),
      accordionPart({ rounds: 1, mode: 'where', only: ['hat', 'tree'] }),
      sortPart(singCards, SING_ZONES),
      recall.random(),
    ]) },
  ], end: { big: 'ვიპოვე!', text: 'Дом аплодирует. Теперь ты скажешь, о ком речь, даже если не знаешь имени.', items: kit.items(['w_sing', 'm_news', 'g_dance', 'b_draw']) } }),

  // ── Часть II. У которого… ──
  () => ({ act: 1, title: 'На котором шапка', sub: 'რომელსაც', levels: [
    { review: true, name: 'Из «Если…»: одень по погоде', run: recall.ifThen.forecast({ halves: 2 }) },
    { name: 'Мультик: на котором шапка', run: S.episode(EP_HAT) },
    { name: 'Шапка и красное платье', run: learn(['romelsats', 'hat', 'dress']) },
    { name: 'Угадай: соседи меняются вещами', run: lineup({ rounds: 3, windows: 6, clues: 2, known: T6, swapHats: true, ru: true }) },
    { name: 'Сам делает или на нём', run: S.sortRounds({ cards: formCards(6, T6), zones: FORM_ZONES, intro: 'Сам делает — влево. На нём — вправо' }) },
  ], end: { big: 'რომელსაც ქუდი ახურავს', text: 'На нём, у него — რომელსაც. А шляпа в итоге досталась коту.', items: kit.items(['romelsats', 'm_hat', 'w_dress']) } }),

  () => ({ act: 1, title: 'У которого собака', sub: 'ძაღლი ჰყავს', levels: [
    { review: true, name: 'Из «Когда был маленьким»: найди в снимке', run: recall.beforeChild.shutter() },
    { name: 'Собака, длинные волосы, очки', run: learn(['dog', 'hair', 'glass']) },
    { name: 'История «Собака в шапке»', run: S.storyListen(STORY.hatdog, 3, STORY_QS.hatdog[3]!) },
    { name: 'Угадай: выбери улику', run: lineup({ rounds: 3, windows: 9, known: T7, pick: true, ru: true }) },
    { name: 'Нино спрашивает: кого ищешь?', run: S.ninoStep(NINO_HAT, kit.chatEl()) },
  ], end: { big: 'რომელსაც ძაღლი ჰყავს', text: 'Хозяин нашёл собаку. Шапку собака не вернула.', items: kit.items(['m_dog', 'g_hair', 'm_glass']) } }),

  () => ({ act: 1, title: 'Кто кого ждёт?', sub: 'ელოდება · ეძებს', levels: [
    { review: true, name: 'Из «Нравится»: кому что', run: recall.likeTaste.taste({ cards: 2, who: 'mix' }) },
    { name: 'Мультик: кто кого ждёт', run: S.episode(EP_WAIT) },
    { name: 'Гармошка: который или которого', run: accordion({ rounds: 4, mode: 'form', set: 'wait', hint: true }) },
    { name: 'Так или не так', run: S.truthRounds({ cards: truthCards(), rounds: 4, intro: 'Фраза про эту картинку?' }) },
    { name: 'Угадай на слух', run: lineup({ rounds: 2, windows: 9, clues: 2, known: T7, mode: 'ear' }) },
  ], end: { big: 'კატა, რომელსაც ძაღლი ელოდება', text: 'Сам ждёт — რომელიც. Его ждут — რომელსაც. Кот и собака дождались друг друга.', items: [['w_cat', Ph('w_cat').ka, Ph('w_cat').ru, 's_cat'], ['w_dog', Ph('w_dog').ka, Ph('w_dog').ru, 's_hatdog']] } }),

  () => ({ act: 1, title: 'Который спит', sub: 'რომელსაც სძინავს', levels: [
    { review: true, name: 'Из «Как ты?»: позаботься', run: recall.likeFeel.cozy({ needs: 2 }) },
    { name: 'Спит, держит зонт', run: learn(['sleep', 'umb', 'gp_sleep']) },
    { name: 'Гармошка на слух: внутри кто-то есть', run: accordion({ rounds: 3, mode: 'form', set: 'wait', act: 'ear', twist: true }) },
    { name: 'Поймай признак', run: S.catchLevel({ pool: ['sleep', 'umb', 'hair', 'dog', 'glass', 'hat'], rounds: 5, n: 3 }) },
    { name: 'Пишу сам: мой друг', run: S.writeLevel(WRITES.friend) },
  ], end: { big: 'რომელსაც სძინავს', text: 'Спит — тоже რომელსაც: по-грузински «ему спится». Нино ставит печать: «Узнала!»', items: kit.items(['gp_sleep', 'w_umb', 'g_book']) } }),

  () => ({ act: 1, title: 'Загадай коту', sub: 'финал части', levels: [
    { review: true, name: 'Из «Он сказал, что…»: кто переврал', run: recall.use('say-told.phoneLevel', { rounds: 1, chain: 3, listens: 2 }, recall.ifThen.must()) },
    { name: 'Наоборот: загадываешь ты', run: lineup({ rounds: 3, windows: 9, known: T9, reverse: true, hint: true }) },
    { name: 'Всё вместе', run: kit.mix([
      accordionPart({ rounds: 1, mode: 'form', set: 'wait', act: 'ear' }),
      lineupPart({ rounds: 1, windows: 12, known: T9, pick: true }),
      sortPart(() => formCards(3, T9), FORM_ZONES),
      recall.random(),
    ]) },
  ], end: { big: 'კიდევ ერთი!', text: 'Кот угадал и требует рыбу. Горят десять лампочек: ты опишешь человека так, что его узнают.', items: kit.items(['g_book', 'b_flow', 'gm_cat', 'gp_hat']) } }),

  // ── Часть III. Который сделал ──
  () => ({ act: 2, title: 'Который открыл', sub: 'რომელმაც', levels: [
    { review: true, name: 'Из «Кто это сделал»: кто кого', run: kit.mix([recall.part('past-who.arrowLevel', { swap: true }), recall.part('past-who.arrowLevel', { swap: true, ear: true })]) },
    { name: 'Мультик: который открыл', run: S.episode(EP_DID) },
    { name: 'Открыл, потерял, нашёл', run: learn(['romelmats', 'door', 'key', 'found']) },
    { name: 'Угадай по следам', run: lineup({ rounds: 3, windows: 9, clues: 2, known: T11 }) },
    { name: 'Гармошка: три слова «который»', run: accordion({ rounds: 3, mode: 'form', set: 'three' }) },
  ], end: { big: 'რომელმაც კარი გააღო', text: 'Сделал — რომელმაც, с тем же хвостиком მა, что у ბიჭმა. Ключ вернулся к хозяину.', items: kit.items(['romelmats', 'm_door', 'b_key', 'g_found']) } }),

  () => ({ act: 2, title: 'Имени не знаю', sub: 'რომლის სახელიც', levels: [
    { review: true, name: 'Из «И тут вдруг»: комикс', run: recall.beforeSuddenly.comic() },
    { name: 'Мультик: имени не знаю', run: S.episode(EP_WHOSE) },
    { name: 'История «Ключ»', run: S.storyListen(STORY.key, 4, STORY_QS.key[4]!) },
    { name: 'Гармошка: собери сам', run: accordion({ rounds: 3, mode: 'build', only: ['noname', 'opendoor', 'flowers'] }) },
    { name: 'Какое слово звучит', run: S.bubbleRounds({ pool: ['romlis', 'romelmats', 'romelsats', 'romelits'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'რომლის სახელიც არ ვიცი', text: 'Чей — რომლის, а ც переезжает к соседнему слову. Табличка с именем упала на кота.', items: kit.items(['noname', 'opendoor']) } }),

  () => ({ act: 2, title: 'Дом, в котором…', sub: 'რომელშიც · რომელზეც · სადაც', levels: [
    { review: true, name: 'Из «Дороги»: маршрут', run: recall.beforeRoad.route() },
    { name: 'Мультик: в котором, на котором, где', run: S.episode(EP_PLACE) },
    { name: 'В котором, на котором, где', run: learn(['romelshits', 'romelzets', 'sadats']) },
    { name: 'Гармошка: у каждого места своё', run: accordion({ rounds: 3, mode: 'swap', set: 'places', twist: true }) },
    { name: 'В котором или на котором', run: S.sortRounds({ cards: placeCards(), zones: PLACE_ZONES, intro: 'В котором — влево, на котором — вправо' }) },
    { name: 'Наоборот: загадай коту', run: lineup({ rounds: 1, windows: 12, known: T15, reverse: true }) },
  ], end: { big: 'სკამი, რომელზეც კატა ზის, ჩემია', text: 'В котором — რომელშიც, на котором — რომელზეც, где — სადაც. Стул мой, но кот не встаёт.', items: kit.items(['house_old', 'chair_cat', 'cafe_sea']) } }),

  () => ({ act: 2, title: 'Наш дом', sub: 'читаем рассказ', levels: [
    { review: true, name: 'Из «Ни разу не был»', run: recall.use('say-never.neverLevel', { rounds: 1, seats: 3, mode: 'pour' }, recall.likeGift.guests()) },
    { name: 'Мультик: которые', run: S.episode(EP_MANY) },
    { name: 'Рассказ «Наш дом»', run: S.readLevel({ title: 'Наш дом', text: HOUSE, qs: HOUSE_QS }) },
    { name: 'У каждого соседа своё', run: S.pairsLevel(['cat', 'umb', 'key', 'sleep']) },
    { name: 'Пишу сам: дом, где я живу', run: S.writeLevel(WRITES.home) },
  ], end: { big: 'ეს ის სახლია, რომელიც მიყვარს', text: 'Ты прочитал целый рассказ с длинными фразами. Твой текст лежит рядом с рассказом Нино.', items: kit.items(['romlebits', 'kids_yard', 'nbs_yard']) } }),

  // ── Урок 15. Вечеринка ──
  (ctx) => {
    kit.talkGame({
      title: 'Вечеринка', sub: ctx.sub, who: 'ищет соседей во дворе', qs: kit.shuffle(TALK.map(([id, q]) => askQ(q, id))), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN_DO, rules: TALK_RULES,
    })
  },
]
const FINAL_PRE: Level[] = [
  { name: 'Весь дом: выбери улику', run: lineup({ rounds: 3, windows: 12, known: T15, pick: true, mode: 'ear', swapHats: true, party: true }) },
  { name: 'Гармошка: собери сам', run: accordion({ rounds: 2, mode: 'build', only: ['openhouse', 'flowers'] }) },
  { name: 'История «Зонт из автобуса» на слух', run: S.storyListen(STORY.umb, 5, STORY_QS.umb[5]!) },
  { name: 'Гармошка: длинные фразы', run: accordion({ rounds: 2, mode: 'swap', set: 'party+places' }) },
  { name: 'Пишу сам: кто был на вечеринке', run: S.writeLevel(WRITES.party) },
]
const CAN_DO = ['пойму длинную фразу: Бомбора растянет, а я не запутаюсь', 'опишу человека так, что его узнают: რომელიც, რომელსაც', 'отличу «который сделал» от «у которого»: რომელმაც', 'скажу, где это: რომელშიც, რომელზეც, სადაც']
/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 1.5). */
export const ADDS: number[] = [3, 3, 4, 2, 0, 3, 3, 2, 2, 0, 4, 2, 3, 1, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
