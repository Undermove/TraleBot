// Модуль «Дом и адрес» (city-home) — раздел 12 плана A2, третий модуль ступени A2.1 «Город». Грузится лениво.
// Сюжет: Нино переехала в новую квартиру в Батуми. Бомбора ищет её дом по адресу (часть I), обставляет квартиру
// по её словам (часть II), разносит посылки курьером и встречает гостей на новоселье (часть III).
// Грузинский — только копией из таблицы материала (раздел 16.8, снимок material.json) и файлов репозитория.
// Составные фразы помечены ⚑ в data.ts — их покажут носителю.
import { createKit, talkQs, talkRules, wholePhrase } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, NinoStepDef, SortCard, Step, TruthCard, ReviewRules } from '../../lessonkit'
import { META } from './meta'
import { DATA, FLOOR, FURNISH, INVITE, furnishKey, floorOf } from './data'
import type { AddrCall, FurnishAsk } from './data'
import { ART } from './art'
import { MECHANICS, mountFlat } from './mechanics'
import type { AddressOpts, FurnishOpts } from './mechanics'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const furnishLevel = MECHANICS.furnishLevel(kit) as (stage: HTMLElement, o: FurnishOpts, done: () => void) => void
const addressLevel = MECHANICS.addressLevel(kit) as (stage: HTMLElement, o: AddressOpts, done: () => void) => void
const furnish = (o: FurnishOpts): Step => S.of('furnishLevel', furnishLevel, o)
const address = (o: AddressOpts): Step => S.of('addressLevel', addressLevel, o)
const ka = (k: string) => DATA.WORDS[k]?.ka ?? DATA.PHRASES[k].ka
const b = (k: string) => `<b lang="ka">${ka(k)}</b>`
const item = (k: string, ic: string): [string, string, string, string] => [k, DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, ic]
kit.CAP.live = 'живу'; kit.CAP.this = 'это'; kit.CAP.is = 'есть'; kit.CAP.whose = 'чей'; kit.CAP.num = 'какой'; kit.CAP.floor = 'этаж'
kit.CAP.kind = 'какой'; kit.CAP.sit = 'садитесь'

// Просьба Нино в квартире — только из списка FURNISH (у каждой есть запись); опечатка в плане ломает тест сразу
const F = (thing: string, room: string, o: Partial<FurnishAsk> = {}): FurnishAsk => {
  const a = { thing, room, ...o }
  if (!FURNISH.some(x => furnishKey(x) === furnishKey(a))) throw new Error(`city-home: нет фразы для ${furnishKey(a)}`)
  return a
}
// Звонок: квартира и этаж; этаж — по номеру квартиры (четыре квартиры на этаж), как на табличке у лифта
const C = (apt: number): AddrCall => ({ apt, floor: floorOf(apt) })
const Fl = (floor: number): AddrCall => { if (!FLOOR[floor]) throw new Error(`city-home: этаж ${floor} не звучит`); return { floor } }

/* ───────── Мультики-правила (план, раздел 12.3) ───────── */
// Урок 4: этаж с ზე; номер этажа — перед словом; პირველი перед ზე теряет ი.
const EP_FLOOR: EpisodeDef = {
  title: 'На каком этаже',
  props: [{ id: 'lift', ic: 'lifti', x: 84, y: 4, w: 64 }],
  async run(a) {
    a.at(18); a.word('ქუჩაზე', 'на улице', 'city:streetL'); await a.wait(1600)
    a.note(`Знакомое из «По городу»: <b lang="ka">ზე</b> на конце — «на».`); await a.wait(2400); a.unnote()
    a.word('სართული', 'этаж', 'sartuli', true)
    await a.morph({ add: 'ზე', to: 'სართულზე', toRu: 'на этаже', drag: `Прилепи <b lang="ka">ზე</b> к слову «этаж» — <b lang="ka">ი</b> отвалится` })
    await a.move(48); a.mood('happy')
    await a.prefix({ add: 'მესამე', to: 'მესამე სართულზე', toRu: 'на третьем этаже', toA: 'mesameSartulze', space: true, choice: ['მესამე', 'პირველი'],
      why: { 'პირველი': `<b lang="ka">პირველი</b> — «первый». Лифт едет на третий — <b lang="ka">მესამე</b>` }, drag: 'Лифт едет на третий. Поставь номер перед словом' })
    a.mood('cheer'); a.note('Номер этажа — перед словом. Хвостик <b lang="ka">ზე</b> — у слова «этаж».'); await a.wait(3000); a.unnote()
    a.word('პირველი სართულზე', 'на первом этаже')
    await a.dropLast(`Перед <b lang="ka">ზე</b> у «первый» отпадает <b lang="ka">ი</b>. Смахни её`, { word: 0, to: 'პირველ სართულზე', toRu: 'на первом этаже', toA: 'pirvelSartulze' })
    a.note(`Описание на <b lang="ka">ი</b> перед <b lang="ka">ზე</b> и <b lang="ka">ში</b> — без <b lang="ka">ი</b>: ${b('pirvelSartulze')}. На <b lang="ka">ე</b> — как есть: ${b('mesameSartulze')}.`)
    await a.wait(3400)
  },
}
// Урок 6: ში — «в». ოთახი → ოთახში, სამზარეულო → სამზარეულოში.
const EP_ROOM_IN: EpisodeDef = {
  title: 'В комнате', cat: { x: 86 },
  props: [{ id: 'door', ic: 'kari', x: 62, y: 6, w: 52 }],
  async run(a) {
    a.at(16); a.word('ბათუმი', 'Батуми', 'city:batumi', true)
    await a.morph({ add: 'ში', to: 'ბათუმში', toRu: 'в Батуми', toA: 'city:batumiL', drag: `Знакомое из «По городу»: прилепи <b lang="ka">ში</b>` })
    a.word('ოთახი', 'комната', 'otakhi', true)
    await a.morph({ add: 'ში', to: 'ოთახში', toRu: 'в комнате', toA: 'otakhshi', drag: `Теперь комната: прилепи <b lang="ka">ში</b>` })
    await a.move(50); a.cat('happy')
    a.word('სამზარეულო', 'кухня', 'samzareulo', false)
    await a.morph({ add: 'ში', to: 'სამზარეულოში', toRu: 'на кухне', toA: 'samzareuloshi', drag: `Кухня кончается на <b lang="ka">ო</b>: прилепи <b lang="ka">ში</b>, ничего не отпадёт` })
    a.mood('cheer'); a.note(`<b lang="ka">ში</b> — «в». На <b lang="ka">ი</b> слово теряет <b lang="ka">ი</b>, на <b lang="ka">ო</b> и <b lang="ka">ა</b> — нет.`); await a.wait(3200)
  },
}
// Урок 8: описание стоит перед вещью и не меняется по роду: большой стол, большая кровать, большое окно — одно დიდი.
const EP_KIND: EpisodeDef = {
  title: 'Какой?',
  props: [{ id: 'table', ic: 'f_table', x: 66, y: 6, w: 70 }, { id: 'bed', ic: 'f_bed', x: 66, y: 6, w: 74, off: true }, { id: 'win', ic: 'panjara', x: 70, y: 34, w: 54, off: true }],
  async run(a) {
    a.at(18); a.word('მაგიდა', 'стол', 'magida'); await a.wait(1400)
    await a.prefix({ add: 'დიდი', to: 'დიდი მაგიდა', toRu: 'большой стол', toA: 'didiMagida', space: true, choice: ['დიდი', 'პატარა'],
      why: { 'პატარა': `<b lang="ka">პატარა</b> — «маленький». Стол большой — <b lang="ka">დიდი</b>` }, drag: 'Какой стол? Поставь описание перед словом' })
    a.mood('cheer'); await a.wait(900)
    a.gone('table'); a.show('bed')
    await a.tap('bed', 'А кровать? Нажми на неё')
    a.word('დიდი საწოლი', 'большая кровать', 'didiSatsoli'); await a.wait(1200)
    a.split([{ t: 'დიდი ', kind: 'pre', ru: 'большая' }, { t: 'საწოლი', kind: 'dim', ru: 'кровать' }], 'большая кровать'); await a.wait(1800)
    a.show('win')
    await a.tap('win', 'А окно? Нажми на него')
    a.word('დიდი ფანჯარა', 'большое окно', 'didiPanjara'); await a.wait(1200)
    a.split([{ t: 'დიდი ', kind: 'pre', ru: 'большое' }, { t: 'ფანჯარა', kind: 'dim', ru: 'окно' }], 'большое окно')
    a.note(`Какой? — ${b('rogori')} Описание — перед вещью. Большой, большая, большое — одно ${b('didi')}.`); await a.wait(3400)
  },
}
// Урок 11: ჩემი — мой, моя, моё; შენი — твой, твоя, твоё.
const EP_MINE: EpisodeDef = {
  title: 'Моё и твоё',
  props: [{ id: 'house', ic: 'sakhli', x: 58, y: 6, w: 70 }, { id: 'nino', ic: 'plans-requests:nino', x: 86, y: 4, w: 60, off: true }],
  async run(a) {
    a.at(18); a.word('სახლი', 'дом', 'sakhli'); await a.wait(1300)
    a.pose('point')
    await a.prefix({ add: 'ჩემი', to: 'ჩემი სახლი', toRu: 'мой дом', toA: 'chemiSakhli', space: true, choice: ['ჩემი', 'შენი'],
      why: { 'შენი': `<b lang="ka">შენი</b> — «твой». Бомбора говорит про свой дом — <b lang="ka">ჩემი</b>` }, drag: 'Бомбора показывает на свой дом. Поставь «мой» перед словом' })
    a.mood('cheer'); a.show('nino'); await a.wait(900)
    await a.swap({ hint: 'Пришла Нино. Бомбора спрашивает про её дом — нажми на слово', to: 'შენი სახლი', toRu: 'твой дом', toA: 'sheniSakhli' })
    a.word('ჩემი ოთახი', 'моя комната', 'chemiOtakhi'); await a.wait(1200)
    a.split([{ t: 'ჩემი ', kind: 'pre', ru: 'моя' }, { t: 'ოთახი', kind: 'dim', ru: 'комната' }], 'моя комната')
    a.note(`Мой, моя, моё — ${b('chemi')}. Твой, твоя, твоё — ${b('sheni')}.`); await a.wait(3200)
  },
}

/* ───────── Сортировки ───────── */
const card = (frame: string, side: 'l' | 'r', why: string, audio?: string, ic?: string, ru = ''): SortCard => ({ frame, side, why, audio, ic, ru })
const BIG_SMALL = { l: { cap: 'большой', ka: 'დიდი' }, r: { cap: 'маленький', ka: 'პატარა' } }
const bigSmall = (): SortCard[] => kit.shuffle([
  card(ka('magida'), 'l', `Стол большой — ${b('didi')}`, 'magida', 'f_table'), card(ka('magida'), 'r', `Стол маленький — ${b('patara')}`, 'magida', 'f_table_s'),
  card(ka('satsoli'), 'l', `Кровать большая — ${b('didi')}`, 'satsoli', 'f_bed'), card(ka('skami'), 'r', `Стул маленький — ${b('patara')}`, 'skami', 'f_chair_s'),
  card(ka('divani'), 'l', `Диван большой — ${b('didi')}`, 'divani', 'f_sofa'),
])
const NEW_OLD = { l: { cap: 'новый', ka: 'ახალი' }, r: { cap: 'старый', ka: 'ძველი' } }
const newOld = (): SortCard[] => kit.shuffle([
  card(ka('divani'), 'l', `Диван блестит — ${b('akhali')}`, 'divani', 'f_sofa'), card(ka('divani'), 'r', `Диван в трещинах — ${b('dzveli')}`, 'divani', 'f_sofa_o'),
  card(ka('magida'), 'r', `Стол старый — ${b('dzveli')}`, 'magida', 'f_table_o'), card(ka('satsoli'), 'l', `Кровать новая — ${b('akhali')}`, 'satsoli', 'f_bed'),
  card(ka('skami'), 'r', `Стул старый — ${b('dzveli')}`, 'skami', 'f_chair_o'),
])
const MINE_YOURS = { l: { cap: 'моё', ka: 'ჩემი' }, r: { cap: 'твоё', ka: 'შენი' } }
const mineYours = (): SortCard[] => kit.shuffle([
  card(ka('chemiSakhli'), 'l', `${b('chemi')} — мой`, 'chemiSakhli', 'chemi', 'мой дом'), card(ka('sheniSakhli'), 'r', `${b('sheni')} — твой`, 'sheniSakhli', 'sheni', 'твой дом'),
  card(ka('chemiOtakhi'), 'l', `${b('chemi')} — моя`, 'chemiOtakhi', 'chemi', 'моя комната'), card(ka('esSheniSakhliaQ'), 'r', `${b('sheni')} — твой`, 'esSheniSakhliaQ', 'sheni', 'это твой дом?'),
  card(ka('esChemiSakhlia'), 'l', `${b('chemi')} — мой`, 'esChemiSakhlia', 'chemi', 'это мой дом'),
])

/* ───────── Переписка ───────── */
const chat = () => kit.chatEl('Нино', 'переехала в новую квартиру')
const door = () => kit.chatEl('Домофон', 'подъезд Нино', 'ბ')
const N_LIVE: NinoStepDef = { ask: ['სად ცხოვრობ?', 'где ты живёшь?', 'sadTskhovrob'], cue: 'Ответь Нино: ты живёшь в Батуми', pics: ['city:batumi'], slots: ['where', 'live'], need: ['ბათუმში', 'ვცხოვრობ'], // ⚑ ბათუმში ვცხოვრობ
  tiles: [['ბათუმში', 'where'], ['ბათუმი', 'where'], ['ვცხოვრობ', 'live'], ['ცხოვრობ', 'live']],
  bad: { 'ბათუმი': `Где? — с <b lang="ka">ში</b>: ${b('batumshi')}`, 'ცხოვრობ': `<b lang="ka">ცხოვრობ</b> — «ты живёшь». Я живу — ${b('vtskhovrob')}` },
  ru: 'Я живу в Батуми', audio: 'batumshiVtskhovrob', guide: true }
const N_ADDR: NinoStepDef = { ask: ['რა არის თქვენი მისამართი?', 'какой у вас адрес?', 'raArisTkveniMisamarti'], cue: 'Курьер спрашивает адрес. Покажи бумажку и скажи: «вот мой адрес»', pics: ['misamarti'],
  slots: ['this', 'is', 'whose', 'what'], need: ['ეს', 'არის', 'ჩემი', 'მისამართი'],
  tiles: [['ეს', 'this'], ['არის', 'is'], ['ჩემი', 'whose'], ['მისამართი', 'what'], ['ქუჩა', 'what']], bad: { 'ქუჩა': `${b('kucha')} — улица. Адрес — ${b('misamarti')}` },
  ru: 'Вот мой адрес', audio: 'esArisChemiMisamarti', intro: 'Фраза целиком: «это есть мой адрес»' }
const N_FLOOR: NinoStepDef = { ask: ['რომელ სართულზე?', 'на каком этаже?', 'romelSartulze'], cue: 'Нино спрашивает, на каком этаже ты. Ответь: на третьем', pics: ['sartuli'], slots: ['num', 'floor'], need: ['მესამე', 'სართულზე'],
  tiles: [['მესამე', 'num'], ['პირველ', 'num'], ['სართულზე', 'floor'], ['სართული', 'floor']],
  bad: { 'პირველ': `<b lang="ka">პირველ</b> — первом. Третьем — <b lang="ka">მესამე</b>`, 'სართული': `Где? — с <b lang="ka">ზე</b>: <b lang="ka">სართულზე</b>` },
  ru: 'На третьем этаже', audio: 'mesameSartulze' }
const N_KIND: NinoStepDef = { ask: ['როგორი?', 'какой?', 'rogori'], cue: 'Нино спрашивает, какой стол на кухне. Ответь: большой стол', pics: ['f_table'], slots: ['kind', 'what'], need: ['დიდი', 'მაგიდა'], // ⚑ დიდი მაგიდა
  tiles: [['დიდი', 'kind'], ['პატარა', 'kind'], ['მაგიდა', 'what'], ['სკამი', 'what']],
  bad: { 'პატარა': `${b('patara')} — маленький. Большой — ${b('didi')}`, 'სკამი': `${b('skami')} — стул. Стол — ${b('magida')}` },
  ru: 'Большой стол', audio: 'didiMagida', intro: 'Сначала — какой, потом — что' }
const N_MINE: NinoStepDef = { ask: ['ეს შენი სახლია?', 'это твой дом?', 'esSheniSakhliaQ'], cue: 'Ответь Нино: «это мой дом»', pics: ['sakhli'], slots: ['this', 'whose', 'what'], need: ['ეს', 'ჩემი', 'სახლია'],
  tiles: [['ეს', 'this'], ['ჩემი', 'whose'], ['შენი', 'whose'], ['სახლია', 'what']], bad: { 'შენი': `${b('sheni')} — «твой». Про свой дом — ${b('chemi')}` },
  ru: 'Это мой дом', audio: 'esChemiSakhlia' }
const N_WHO: NinoStepDef = { ask: ['ვინ არის?', 'кто там?', 'vinAris'], cue: 'Ты курьер. В домофоне спрашивают: «кто там?» Ответь', pics: ['kurieri'], slots: ['who'], need: ['კურიერი'],
  tiles: [['კურიერი', 'who'], ['კარი', 'who'], ['ლიფტი', 'who']], bad: { 'კარი': `${b('kari')} — дверь`, 'ლიფტი': `${b('lifti')} — лифт` },
  ru: 'Курьер', audio: 'kurieri', reply: ['მობრძანდით!', 'входите!'] }
const N_UP: NinoStepDef = { ask: ['ქვემოთ ვარ.', 'я внизу', 'kvemotVar'], cue: 'Нино внизу. Позови её подняться', pics: ['lifti'], slots: ['do'], need: ['ამოდი'],
  tiles: [['ამოდი', 'do'], ['დაბრძანდით', 'do'], ['ქვემოთ', 'do']], bad: { 'დაბრძანდით': `${b('dabrdzandit')} — «садитесь». Поднимайся — ${b('amodi')}`, 'ქვემოთ': `${b('kvemot')} — «внизу». Позови: ${b('amodi')}` },
  ru: 'Поднимайся', audio: 'amodi' }
const N_GUESTS: NinoStepDef = { cue: 'Гости у двери. Пригласи войти, потом сесть — вежливо', pics: ['kari'], slots: ['do', 'sit'], need: ['მობრძანდით', 'დაბრძანდით'],
  tiles: [['მობრძანდით', 'do'], ['ამოდი', 'do'], ['დაბრძანდით', 'sit']], bad: { 'ამოდი': `${b('amodi')} — «поднимайся», так говорят другу на «ты». Гостям — ${b('mobrdzandit')}` },
  ru: 'Проходите, садитесь', audio: 'mobrDabr' }

/* ───────── «Подпись верная?» ───────── */
const addrCards: TruthCard[] = [
  { ic: 'misamarti', ka: ka('misamarti'), truth: true, ru: 'Да: «адрес»', why: `${b('misamarti')} — адрес. Подпись верная`, audio: 'misamarti' },
  { ic: 'kucha', ka: ka('bina'), truth: false, ru: `На картинке улица: ${b('kucha')}`, why: `${b('bina')} — квартира, а на картинке улица` },
  { ic: 'bina', ka: ka('bina'), truth: true, ru: 'Да: «квартира»', why: `${b('bina')} — квартира. Подпись верная`, audio: 'bina' },
  { ic: 'city:street', ka: ka('misamarti'), truth: false, ru: `Это улица: ${b('kucha')}`, why: `${b('misamarti')} — адрес, а на картинке улица` },
]

// Новоселье в квартире Нино: гирлянды, свет во всех комнатах, салют — награда в конце части II и в финале
const housewarm = (title: string): Step => Object.assign((stage: HTMLElement, done: () => void) => {
  stage.replaceChildren(); kit.fill(stage)
  const root = kit.$(`<div class="hfu"><div class="round">${title}</div><div class="hhost"></div><p class="hcongrats"><b lang="ka">${ka('akhalSakhlsGilotsav')}</b><small>${kit.cyr(ka('akhalSakhlsGilotsav'))} — поздравляю с новым домом!</small></p></div>`)
  stage.append(root)
  const M = mountFlat(kit, root.querySelector('.hhost') as HTMLElement, {})
  M.ready.then(async (Fl: any) => {
    if (!Fl) return
    kit.say('akhalSakhlsGilotsav'); await kit.wait(400)
    await Fl.party(); kit.fx.win(); kit.confetti()
    await kit.wait(2200); M.kill(); kit.unfill(stage); done()
  })
}, { mech: 'party' })

/* ───────── Уроки (план, раздел 12.4) ───────── */
const PLAN: LessonFactory[] = [
  // ── Часть I. Мой адрес ──
  () => ({ act: 0, title: 'Где ты живёшь', sub: 'სად ცხოვრობ?', levels: [
    { review: true, name: 'Из «По городу»: такси', run: recall.city.taxi() },
    { name: 'Три слова', run: S.learnRow(['sadTskhovrob', 'vtskhovrob', 'bina']) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['sadTskhovrob', 'vtskhovrob', 'bina', 'sakhli'], n: 3, rounds: 4, listen: true }) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_LIVE, chat()) },
    { name: 'Пары', run: S.pairsLevel(['sadTskhovrob', 'vtskhovrob', 'bina', 'sakhli']) },
  ], end: { big: 'ბათუმში ვცხოვრობ', text: 'Ты умеешь спросить, где живут, и ответить.', items: [...kit.items(['sadTskhovrob', 'vtskhovrob', 'bina']), item('batumshiVtskhovrob', 'city:batumi')] } }),

  () => ({ act: 0, title: 'Мой адрес', sub: 'მისამართი', levels: [
    { review: true, name: 'Из «По городу»: табличка', run: recall.city.sign() },
    { name: 'Адрес', run: S.learnRow(['misamarti', 'kucha', 'nomeri']) },
    { name: 'Подпиши', run: S.labelLevel(['misamarti', 'kucha', 'bina', 'sakhli']) },
    { name: 'Курьер спрашивает', run: S.ninoStep(N_ADDR, kit.chatEl('Курьер', 'везёт посылку Нино', 'კ')) },
    { name: 'Подпись верная?', run: S.truthRounds({ cards: addrCards, rounds: 3, intro: 'Подпись подходит к картинке?' }) },
  ], end: { big: 'ეს არის ჩემი მისამართი', text: 'Адрес, улица, номер — и фраза «вот мой адрес».', items: [...kit.items(['misamarti', 'kucha', 'nomeri']), item('esArisChemiMisamarti', 'misamarti')] } }),

  () => ({ act: 0, title: 'Домофон', sub: 'ბინა 12', levels: [
    { review: true, name: 'Из «Кафе и рынка»: цены на слух', run: recall.cityFood.price() },
    { name: 'Дверь и ключ', run: S.learnRow(['kari', 'gasaghebi', 'nomeri'], 'У двери Нино. Нажми — услышишь') },
    { name: 'Домофон', run: address({ calls: [C(12), C(5), C(9), C(17)], mode: 'apt' }) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['kari', 'gasaghebi', 'bina', 'kucha', 'misamarti'], rounds: 4 }) },
    { name: 'Домофон на слух', run: address({ calls: [C(3), C(8), C(12)], mode: 'apt', ear: true }) },
  ], end: { big: 'ბინა თორმეტი', text: 'Ты набираешь квартиру по номеру на слух.', items: [...kit.items(['kari', 'gasaghebi']), item('apt12', 'domofon')] } }),

  () => ({ act: 0, title: 'Этаж', sub: 'სართული', levels: [
    { review: true, name: 'Домофон на слух', run: address({ calls: [C(5), C(17)], mode: 'apt', ear: true }) },
    { name: 'Мультик: на каком этаже', run: S.episode(EP_FLOOR) },
    { name: 'Лифт', run: address({ calls: [Fl(3), Fl(1), Fl(2), Fl(5)], mode: 'floor' }) },
    { name: 'На слух: этажи', run: S.bubbleRounds({ pool: ['pirvelSartulze', 'meoreSartulze', 'mesameSartulze', 'mekhuteSartulze'], n: 3, rounds: 4, listen: true, hint: false }) },
    { name: 'Лифт на слух', run: address({ calls: [Fl(2), Fl(5), Fl(1)], mode: 'floor', ear: true }) },
  ], end: { big: 'მესამე სართულზე', text: 'Номер этажа — перед словом, ზე — у слова «этаж».', items: kit.items(['sartuli', 'pirvelSartulze', 'meoreSartulze', 'mesameSartulze']) } }),

  () => ({ act: 0, title: 'В гости к Нино', sub: 'финал части', levels: [
    { review: true, name: 'Из «По городу»: маршрутка', run: recall.city.bus() },
    { name: 'Лифт', run: S.learnRow(['lifti', 'mekhuteSartulze'], 'Нино живёт высоко. Нажми — услышишь') },
    { name: 'Смесь', run: kit.mix([P.of('addressLevel', addressLevel, { calls: [C(9)], mode: 'both' }), P.nino(N_FLOOR, chat()),
      P.bubble({ pool: ['lifti', 'sartuli', 'kari', 'bina'], listen: true }), recall.random()]) },
    { name: 'Домофон и лифт на слух', run: address({ calls: [C(12), C(7)], mode: 'both', ear: true }) },
  ], end: { big: 'მე ამ კორპუსში ვცხოვრობ მეორე სართულზე.', text: 'Бомбора у двери Нино: адрес, квартира, этаж.', items: [...kit.items(['lifti', 'mekhuteSartulze']), item('korpusshi', 'sakhli')] } }),

  // ── Часть II. Квартира ──
  () => ({ act: 1, title: 'Комнаты', sub: 'ოთახი', levels: [
    { review: true, name: 'Из «По городу»: в или на', run: recall.city.shiZe() },
    { name: 'Четыре комнаты', run: S.learnRow(['otakhi', 'samzareulo', 'sadzinebeli', 'abazana']) },
    { name: 'Мультик: в комнате', run: S.episode(EP_ROOM_IN) },
    { name: 'Квартира: куда поставить', run: furnish({ asks: [F('magida', 'kitchen', { only: true }), F('magida', 'room', { only: true }), F('magida', 'bedroom', { only: true })], signs: true, tray: 1 }) },
    { name: 'Подпиши комнаты', run: S.labelLevel(['otakhi', 'samzareulo', 'sadzinebeli', 'abazana']) },
  ], end: { big: 'სამზარეულოში', text: 'Комната, кухня, спальня, ванная — и «в …» с ში.', items: kit.items(['otakhi', 'samzareulo', 'sadzinebeli', 'abazana']) } }),

  () => ({ act: 1, title: 'Мебель', sub: 'მაგიდა, საწოლი', levels: [
    { review: true, name: 'Из «Кафе и рынка»: прилавок', run: recall.cityFood.counter() },
    { name: 'Четыре вещи', run: S.learnRow(['magida', 'skami', 'satsoli', 'divani']) },
    { name: 'Квартира: что и куда', run: furnish({ asks: [F('magida', 'kitchen'), F('divani', 'room'), F('satsoli', 'bedroom'), F('skami', 'kitchen')] }) },
    { name: 'Пары', run: S.pairsLevel(['magida', 'skami', 'satsoli', 'divani']) },
    { name: 'Квартира на слух', run: furnish({ asks: [F('divani', 'room'), F('magida', 'kitchen')], ear: true }) },
  ], end: { big: 'სამზარეულოში არის მაგიდა', text: 'Стол, стул, кровать, диван — каждый на своём месте.', items: [...kit.items(['magida', 'skami', 'satsoli', 'divani']), item('f_magida_kitchen', 'f_table')] } }),

  () => ({ act: 1, title: 'Какой?', sub: 'დიდი, პატარა', levels: [
    { review: true, name: 'Квартира: что и куда', run: furnish({ asks: [F('satsoli', 'bedroom'), F('skami', 'kitchen')] }) },
    { name: 'Мультик: какой?', run: S.episode(EP_KIND) },
    { name: 'Квартира: большой или маленький', run: furnish({ asks: [F('magida', 'kitchen', { big: true }), F('magida', 'room', { big: false }), F('satsoli', 'bedroom', { big: true }), F('skami', 'room', { big: false })] }) },
    { name: 'Большой или маленький', run: S.sortRounds({ cards: bigSmall(), zones: BIG_SMALL, intro: 'Посмотри на вещь: она большая или маленькая?' }) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_KIND, chat()) },
  ], end: { big: 'დიდი მაგიდა', text: 'Описание — перед вещью и не меняется по роду: დიდი стол, დიდი кровать.', items: [...kit.items(['didi', 'patara', 'rogori']), item('didiMagida', 'f_table')] } }),

  () => ({ act: 1, title: 'Новый и старый', sub: 'ახალი, ძველი', levels: [
    { review: true, name: 'Из «Кафе и рынка»: дёшево или дорого', run: recall.cityFood.cheap() },
    { name: 'Три слова', run: S.learnRow(['akhali', 'dzveli', 'lamazi']) },
    { name: 'Квартира: новый или старый', run: furnish({ asks: [F('divani', 'room', { old: false }), F('magida', 'kitchen', { old: true }), F('satsoli', 'bedroom', { old: false }), F('skami', 'kitchen', { old: true })] }) },
    { name: 'Новый или старый', run: S.sortRounds({ cards: newOld(), zones: NEW_OLD, hint: false, intro: 'Блестит — новый. В трещинах — старый' }) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['didi', 'patara', 'akhali', 'dzveli', 'lamazi', 'magida'], rounds: 4 }) },
  ], end: { big: 'ახალი ბინა', text: 'Новый, старый, красивый — описание стоит перед вещью.', items: [...kit.items(['akhali', 'dzveli', 'lamazi']), item('akhaliBina', 'bina')] } }),

  () => ({ act: 1, title: 'Квартира готова', sub: 'финал части', levels: [
    { review: true, name: 'Из «Кафе и рынка»: хочу купить', run: recall.cityFood.wantBuy() },
    { name: 'Ещё три вещи', run: S.learnRow(['televizori', 'matsivari', 'karada']) },
    { name: 'Квартира на слух', run: furnish({ asks: [F('televizori', 'room'), F('matsivari', 'kitchen'), F('karada', 'bedroom')], ear: true }) },
    { name: 'Смесь', run: kit.mix([P.of('furnishLevel', furnishLevel, { asks: [F('matsivari', 'kitchen', { big: true })] }), P.sort(() => bigSmall().slice(0, 3), BIG_SMALL),
      P.bubble({ pool: ['televizori', 'matsivari', 'karada', 'divani'], listen: true }), P.of('furnishLevel', furnishLevel, { asks: [F('karada', 'bedroom', { big: false })], ear: true }), recall.random()]) },
    { name: 'Новоселье', run: housewarm('Квартира готова. Новоселье!') },
  ], end: { big: 'ახალ სახლს გილოცავ!', text: 'Квартира обставлена: в каждой комнате горит свет.', items: kit.items(['televizori', 'matsivari', 'karada', 'akhalSakhlsGilotsav']) } }),

  // ── Часть III. Курьер и гости ──
  () => ({ act: 2, title: 'Моё и твоё', sub: 'ჩემი, შენი', levels: [
    { review: true, name: 'Из «Моего дня»: про меня или про Нино', run: recall.myDay.meShe() },
    { name: 'Мультик: моё и твоё', run: S.episode(EP_MINE) },
    { name: 'Моё или твоё', run: S.sortRounds({ cards: mineYours(), zones: MINE_YOURS, intro: `Мой — ${b('chemi')}, твой — ${b('sheni')}` }) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_MINE, chat()) },
    { name: 'Пары', run: S.pairsLevel(['chemi', 'sheni', 'chveni', 'sakhli']) },
  ], end: { big: 'ეს ჩემი სახლია.', text: 'Мой — ჩემი, твой — შენი, наш — ჩვენი. Для всех родов одно слово.', items: [...kit.items(['chemi', 'sheni', 'chveni']), item('esChemiSakhlia', 'sakhli')] } }),

  () => ({ act: 2, title: 'Курьер', sub: 'კურიერი', levels: [
    { review: true, name: 'Домофон', run: address({ calls: [C(7), C(3)], mode: 'apt' }) },
    { name: 'Курьер', run: S.learnRow(['kurieri', 'vinAris'], 'Бомбора теперь курьер. Нажми — услышишь') },
    { name: 'Посылки: квартира и этаж', run: address({ calls: [C(9), C(3), C(17)], mode: 'both', tips: true }) },
    { name: 'Звонок в домофон', run: S.ninoStep(N_WHO, door()) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['kurieri', 'vinAris', 'kari', 'lifti', 'gasaghebi'], rounds: 4 }) },
  ], end: { big: 'თქვენი შეკვეთა', text: 'Ты привёз заказ: квартира, этаж, «кто там?» — «курьер!».', items: [...kit.items(['kurieri', 'vinAris']), item('tkveniShekveta', 'kurieri')] } }),

  () => ({ act: 2, title: 'Поднимайся', sub: 'ამოდი', levels: [
    { review: true, name: 'Из «По городу»: близко или далеко', run: recall.city.where() },
    { name: 'Три слова', run: S.learnRow(['amodi', 'kvemot', 'sadarbazo']) },
    { name: 'Нино внизу', run: S.ninoStep(N_UP, chat()) },
    { name: 'Посылки на слух: этаж', run: address({ calls: [Fl(2), Fl(5), Fl(3)], mode: 'floor', ear: true, tips: true }) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'ამოდი!', text: 'Внизу — ქვემოთ. Позвать наверх — ამოდი.', items: kit.items(['amodi', 'kvemot', 'sadarbazo']) } }),

  () => ({ act: 2, title: 'Гости', sub: 'მობრძანდით', levels: [
    { review: true, name: 'Квартира на слух', run: furnish({ asks: [F('matsivari', 'kitchen', { old: false }), F('magida', 'room')], ear: true }) },
    { name: 'Слова гостеприимства', run: S.learnRow(['mobrdzandit', 'dabrdzandit', 'ketiliIqos'], 'Так встречают гостей. Нажми — услышишь') },
    { name: 'Приглашение Нино', run: S.readLevel({ title: 'Нино зовёт на новоселье', text: INVITE.map(([k, t, ru]) => (k ? [t, ru, k] : [t, ru]) as [string, string, string?]),
      qs: [['Нино живёт на улице Шавтели', true], ['Нино живёт на первом этаже', false], ['Квартира 12', true], ['Лифт работает', false], ['Нино зовёт в гости', true]] }) },
    { name: 'Смесь', run: kit.mix([P.of('addressLevel', addressLevel, { calls: [C(12)], mode: 'both' }), P.nino(N_GUESTS, kit.chatEl('Гости', 'стоят у двери', 'გ')), recall.random()]) },
    { name: 'Гости пришли', run: housewarm('Гости пришли') },
  ], end: { big: 'მობრძანდით!', text: 'Ты встречаешь гостей: входите, садитесь, добро пожаловать.', items: [...kit.items(['mobrdzandit', 'dabrdzandit', 'ketiliIqos'])] } }),

  // ── Финал модуля ──
  ctx => {
    kit.talkGame({
      title: 'Дом и адрес', sub: ctx.sub, who: 'переехала и зовёт тебя в гости',
      pre: [
        { review: true, name: 'Посылки на слух', run: address({ calls: [C(7), C(12), C(3)], mode: 'both', ear: true, tips: true }) },
        { name: 'Квартира на слух', run: furnish({ asks: [F('magida', 'kitchen', { big: false }), F('karada', 'bedroom', { old: true }), F('televizori', 'room', { old: false })], ear: true }) },
        { name: 'Новоселье', run: housewarm('Новоселье у Нино') },
      ],
      qs: TALK_QS.map(q => ({ ...q, q: q.ru!, words: kit.shuffle([...q.words]) })),
      rules: TALK_RULES,
      can: ['скажу, где живу, и назову адрес', 'объясню курьеру квартиру и этаж', 'опишу квартиру: какие комнаты и что в них стоит', 'встречу гостей'],
      again: ctx.again, bank: ctx.bank, final: true,
    })
  },
]
/* ───────── вопросы и разбор финала ───────── */
// ALSO: верный ответ → как ещё это говорят этими же плитками (порядок слов свободный): за это не поправляем
const ALSO: Record<string, string[]> = {
  'ეს არის ჩემი მისამართი': ['ეს ჩემი მისამართი არის'],
  'ბათუმში ვცხოვრობ': ['ვცხოვრობ ბათუმში', 'ბათუმში'],
  'დიდი მაგიდა': ['დიდი'],
  'ანგარიში გთხოვთ': ['გთხოვთ ანგარიში'],
}
export const TALK_QS = talkQs([
  ...DATA.QUESTIONS,
  // вопрос из финала «Кафе и рынка»: слова — из city/engine.ts
  { ka: '', ru: 'Из «Кафе и рынка»: поел в кафе. Попроси счёт — вежливо', answer: ['ანგარიში', 'გთხოვთ'], traps: ['მენიუ', 'მადლობა'] },
], ALSO).map((q, i) => ({ ...q, ru: DATA.QUESTIONS[i]?.ru ?? q.ru }))
const RULES: ReviewRules = {
  fix: {
    'შენი': ['ჩემი', `${b('sheni')} — «твой». Про своё — ${b('chemi')}`, 'mine'],
    'ქუჩა': ['მისამართი', `${b('kucha')} — улица. Адрес — ${b('misamarti')}`, 'addr'],
    'ბათუმი': ['ბათუმში', `Где? — с <b lang="ka">ში</b>: ${b('batumshi')}`, 'live'],
    'ცხოვრობ': ['ვცხოვრობ', `<b lang="ka">ცხოვრობ</b> — «ты живёшь». Я живу — ${b('vtskhovrob')}`, 'live'],
    'სართული': ['სართულზე', `На этаже — с <b lang="ka">ზე</b>: <b lang="ka">სართულზე</b>`, 'floor'],
    'პირველ': ['მესამე', `<b lang="ka">პირველ</b> — «первом». На третьем — <b lang="ka">მესამე</b>`, 'floor'],
    'პატარა': ['დიდი', `${b('patara')} — маленький. Большой — ${b('didi')}`, 'kind'],
    'სკამი': ['მაგიდა', `${b('skami')} — стул. Стол — ${b('magida')}`, 'kind'],
    'სახლი': ['სახლია', `«Это мой дом» — целиком: <b lang="ka">ეს ჩემი სახლია</b>`, 'mine'],
    'დაბრძანდით': ['მობრძანდით', `${b('dabrdzandit')} — «садитесь». Войти — ${b('mobrdzandit')}`, 'guests'],
    'ამოდი': ['მობრძანდით', `${b('amodi')} — «поднимайся», так зовут друга. Гостям вежливо — ${b('mobrdzandit')}`, 'guests'],
    'მენიუ': ['ანგარიში', `<b lang="ka">მენიუ</b> — меню. Счёт — <b lang="ka">ანგარიში</b>`, 'bill'],
    'მადლობა': ['გთხოვთ', `<b lang="ka">მადლობა</b> — спасибо. Попроси — <b lang="ka">გთხოვთ</b>`, 'bill'],
  },
  ru: { 'შენი': 'твой', 'ქუჩა': 'улица', 'ბათუმი': 'Батуми', 'ცხოვრობ': 'ты живёшь', 'სართული': 'этаж', 'პირველ': 'первом', 'პატარა': 'маленький', 'სკამი': 'стул', 'სახლი': 'дом', 'დაბრძანდით': 'садитесь', 'ამოდი': 'поднимайся', 'მენიუ': 'меню', 'მადლობა': 'спасибо',
    'ეს': 'это', 'არის': 'есть', 'ჩემი': 'мой', 'მისამართი': 'адрес', 'ბათუმში': 'в Батуми', 'ვცხოვრობ': 'я живу', 'მესამე': 'третьем', 'სართულზე': 'на этаже',
    'დიდი': 'большой', 'მაგიდა': 'стол', 'სახლია': 'дом (есть)', 'მობრძანდით': 'входите', 'ანგარიში': 'счёт', 'გთხოვთ': 'пожалуйста' },
  topics: { addr: '«Мой адрес»', live: '«Где ты живёшь»', floor: '«Этаж»', kind: '«Какой?»', mine: '«Моё и твоё»', guests: '«Гости»', bill: '«Кафе и рынок»' },
  praise: 'Как у себя дома.',
}
// фраза без исправлений должна совпасть с верным ответом — иначе показываем полную
const TRAPS = talkRules(RULES, TALK_QS)
export const TALK_RULES: ReviewRules = { ...TRAPS, checks: [...TRAPS.checks!, wholePhrase(TALK_QS)] }

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 12.4). */
export const ADDS: number[] = [3, 3, 3, 4, 2, 4, 4, 3, 3, 4, 4, 3, 3, 3, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
