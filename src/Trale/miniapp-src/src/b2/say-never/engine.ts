// Модуль «Ни разу не был» (say-never) — B2.1, план B2.1, раздел 2. Грузится лениво, когда ученик открывает урок.
// Сюжет: после дня рождения гости сидят на веранде, на столе кувшин лимонада, на стене карта Грузии под фольгой.
// Бомбора (он) объездил полстраны, но не был в Сванети; Нино (она) едет туда впервые; кот (он) уверяет, что рыбу не крал.
// Часть I — «я ни разу…», II — кто что пробовал, III — правда и враньё.
// Грузинский — копией из таблицы 2.11 плана (material.json рядом). Кто ел, пил, видел — с хвостиком -ს, кто бывал — без.
import { createKit } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { DATA as ROAD } from '../../b1/before-road/data'
import { DATA as TURNS_OUT } from '../say-turns-out/data'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { NeverOpts, ScratchOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'
import './say-never.css'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
Object.assign(kit.CAP, { place: 'где', times: 'сколько раз', was: 'был', yn: 'да / нет', thing: 'что', tried: 'пробовал', such: 'такой', which: 'какой', saw: 'видел' })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const neverLevel = MECHANICS.neverLevel(kit), scratchLevel = MECHANICS.scratchLevel(kit)
const never = (o: NeverOpts): Step => S.of('neverLevel', neverLevel, o)
const scratch = (o: ScratchOpts): Step => S.of('scratchLevel', scratchLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/* ═════════ Мультики-правила (раздел 2.3) ═════════ */
// неразрывный пробел: в рамке мультика обычный пробел перед новым словом схлопывается
const nb = (s: string) => s.replace(/ /g, '\u00a0')
const EP_BLANKMAP: EpisodeDef = {
  title: 'Пустая карта', cat: { x: 88 },
  props: [{ id: 'svan', ic: 'x_svan', x: 66, y: 52, w: 70 }, { id: 'album', ic: 'x_album', x: 60, y: 8, w: 74 }],
  async run(a) {
    a.at(12); a.pose('point'); a.word('სვანეთში', 'в Сванети', 'svan'); await a.wait(1500)
    await a.tap('album', 'Есть ли у Бомборы фото из Сванети? Полистай альбом'); a.cat('happy', 'hop'); a.catSay('Пусто')
    await a.tap('album', 'Листай дальше'); a.mood('think'); a.catSay('Опять пусто')
    await a.tap('album', 'И последняя страница'); a.mood('hungry'); a.catSay('Ни одного!'); await a.wait(700); a.catHush()
    await a.join({ left: 'სვანეთში', right: 'ვყოფილვარ', glue: 'არასდროს', to: nb('სვანეთში არასდროს ვყოფილვარ'), toRu: 'в Сванети я ни разу не был', toA: 'n_svan', hint: `Ни разу — ${ka('არასდროს')}. Поставь его перед словом «бывал»` })
    a.note(`${ka('არასდროს')} — ни разу. Отдельное «не» тут не нужно.`); await a.wait(3200)
  },
}
const EP_ASK: EpisodeDef = {
  title: 'А ты?', cat: { x: 90 },
  props: [{ id: 'nino', ic: 'p_nino', x: 60, y: 6, w: 78 }, { id: 'tbil', ic: 'x_tbil', x: 76, y: 48, w: 72 }],
  async run(a) {
    a.at(12); a.word('ვყოფილვარ', 'я бывал', 'was_me'); await a.wait(1500)
    await a.cutAt(0, `Спроси про друга. Сначала смахни первую ${ka('ვ')}: она про «я»`)
    await a.swapAt(5, 'ხარ', { len: 3, hint: `Поменяй конец: я — ${ka('ვარ')}, ты — ${ka('ხარ')}`, choice: ['ხარ', 'ვარ'], why: { 'ვარ': `${ka('ვარ')} — это «я»` }, to: 'ყოფილხარ', toRu: 'ты бывал', toA: 'was_you' })
    a.word('თბილისში ყოფილხარ?', 'ты бывал в Тбилиси?', 'q_tbil'); await a.wait(1700)
    await a.tap('tbil', 'Бомбора бывал! Нажми на Тбилиси'); a.fx('tbil', 'sn-wag'); a.mood('cheer'); a.pose('jump')
    a.word('კი, ვყოფილვარ', 'да, бывал', 'yes_was'); a.note(`${ka('ვარ')} — я, ${ka('ხარ')} — ты. Как в «я есть» и «ты есть».`); await a.wait(3200)
  },
}
const EP_HE: EpisodeDef = {
  title: 'Кот и коту', props: [{ id: 'kot', ic: 'p_cat', x: 58, y: 6, w: 96 }, { id: 'case', ic: 'x_suitcase', x: 80, y: 8, w: 62 }, { id: 'snow', ic: 'x_snow', x: 82, y: 50, w: 66, off: true }],
  async run(a) {
    a.at(12); a.word('კატა ზღვაზე არასდროს ყოფილა', 'кот ни разу не был на море', 'h_catsea'); await a.wait(2000)
    a.note(`Бывал — просто ${ka('კატა')}.`); await a.wait(1600); a.unnote()
    a.gone('case'); a.show('snow'); a.word('კატა', 'кот'); await a.wait(600)
    await a.morph({ add: 'ს', to: 'კატას', toRu: 'коту', drag: `А видеть снег — «коту доводилось». Прилепи ${ka('ს')}` })
    a.word('კატას თოვლი არასდროს უნახავს', 'кот ни разу не видел снега', 'h_catsnow'); a.fx('kot', 'sn-wag'); await a.wait(2300)
    a.word('მინახავს', 'я видел', 'saw_me'); a.pose('point'); await a.wait(1100)
    await a.swapAt(0, 'გ', { hint: `Теперь про тебя: ${ka('მ')} поменяй на ${ka('გ')}`, to: 'გინახავს', toRu: 'ты видел', toA: 'saw_you' })
    await a.swapAt(0, 'უ', { len: 2, hint: `А теперь про кота: в начале ${ka('უ')}`, to: 'უნახავს', toRu: 'он видел', toA: 'saw_he' })
    a.mood('cheer'); a.note(`${ka('მი')} — я, ${ka('გი')} — ты, ${ka('უ')} — он. Как «мне, тебе, ему».`); await a.wait(3400)
  },
}
const EP_YET: EpisodeDef = {
  title: 'Ещё не', props: [{ id: 'kot', ic: 'p_cat', x: 56, y: 6, w: 96 }, { id: 'sun', ic: 'x_sun', x: 84, y: 60, w: 52 }, { id: 'hill', ic: 'x_mta', x: 84, y: 8, w: 66 }, { id: 'snow', ic: 'x_snow', x: 70, y: 56, w: 84, off: true }],
  async run(a) {
    a.at(12); a.word('ჯერ არ მინახავს', 'я ещё не видел', 'yet_saw'); await a.wait(2000)
    a.note(`Кот ждёт снега. ${ka('ჯერ არ')} — пока нет.`); await a.wait(1800); a.unnote()
    await a.drag('sun', 'hill', 'Спрячь солнце за гору — пусть похолодает')
    a.gone('sun'); a.show('snow'); a.fx('kot', 'sn-wag'); a.mood('cheer'); await a.wait(700)
    await a.swap({ hint: 'Снег пошёл! Нажми на слова — кот скажет по-новому', to: nb('ერთხელ მინახავს'), toRu: 'один раз видел', toA: 'once_saw' })
    a.note(`${ka('ჯერ არ')} — пока нет, но может случиться.`); await a.wait(3000)
  },
}
const EP_REFUSED: EpisodeDef = {
  title: 'Не ел и не стал', cat: { x: 86 },
  props: [{ id: 'empty', ic: 'x_plate', x: 44, y: 8, w: 76 }, { id: 'full', ic: 'khinkali', x: 44, y: 46, w: 76 }, { id: 'spot', ic: 'x_plate', x: 66, y: 8, w: 76 }],
  async run(a) {
    a.at(10); a.gone('spot'); a.word('ხინკალი არ მიჭამია', 'я не ел хинкали: не доводилось', 'noate'); await a.wait(2300)
    a.note('Тарелка пустая: хинкали коту ещё не попадались.'); await a.wait(2000); a.unnote(); a.show('spot')
    await a.drag('full', 'spot', 'Поставь перед котом полную тарелку')
    a.place('full', 66, 12); a.cat('sleep'); a.catSay('Не хочу'); a.word('ხინკალი არ ვჭამე', 'я не стал есть хинкали', 'notate'); await a.wait(2400); a.catHush()
    a.word('ხინკალი არ მიჭამია', 'не доводилось', 'noate'); await a.tap('empty', 'К какой тарелке эта подпись? Нажми на неё'); a.fx('empty', 'sn-wag')
    a.word('ხინკალი არ ვჭამე', 'мог, но не стал', 'notate'); await a.tap('full', 'А эта?'); a.fx('full', 'sn-wag')
    a.mood('cheer'); a.note(`Не доводилось — ${ka('მიჭამია')}. Мог, но не стал — ${ka('ვჭამე')}.`); await a.wait(3400)
  },
}
const EP_TWOFACES: EpisodeDef = {
  title: 'Одно слово, два лица', cat: { x: 90 },
  props: [{ id: 'nino', ic: 'p_nino', x: 56, y: 6, w: 78 }, { id: 'bag', ic: 'x_bag', x: 72, y: 8, w: 56, off: true }, { id: 'svan', ic: 'x_svan', x: 78, y: 52, w: 66 }],
  async run(a) {
    a.at(12); a.word('ნინო სვანეთში ყოფილა', 'Нино в Сванети… бывала?'); a.mood('think'); await a.wait(1900)
    await a.prefix({ add: 'თურმე', space: true, to: nb('თურმე ნინო სვანეთში ყოფილა'), toRu: 'оказывается, Нино бывала в Сванети!', toA: 't_nino', drag: `Вот её рюкзак, весь в наклейках! Поставь ${ka('თურმე')} — «оказывается»` })
    a.show('bag'); a.fx('bag', 'sn-wag'); a.mood('cheer'); a.cat('cheer', 'hop'); await a.wait(1500); a.gone('bag')
    await a.join({ left: nb('ნინო სვანეთში'), right: 'ყოფილა', glue: 'არასდროს', to: nb('ნინო სვანეთში არასდროს ყოფილა'), toRu: 'Нино ни разу не была в Сванети', toA: 'h_nino', hint: `Рюкзак чужой! Поставь ${ka('არასდროს')}` })
    a.mood('hungry'); a.note(`С ${ka('თურმე')} — «оказывается, да». С ${ka('არასდროს')} — «ни разу».`); await a.wait(3400)
  },
}

/* ═════════ Переписка: ответь Нино ═════════ */
const chat = () => kit.chatEl('Нино', 'сидит с картой на веранде', 'ნ')
const q = (k: string): [string, string, string] => [W(k).ka, cap(W(k).ru), k]
const LOC: Record<string, string> = { 'სვანეთში': 'svan', 'თბილისში': 'tbil', 'კახეთში': 'kakh' }
// «где + ни разу + не был»: место подсказывает картинка
const whereStep = (loc: string, trap: string, key: string): NinoStepDef => ({
  ...(key === 'n_svan' ? { ask: q('q_svan') } : key === 'n_tbil' ? { ask: q('q_tbil') } : { ask: q('q_where') }),
  pics: [`x_${LOC[loc]}`], cue: 'ни разу', slots: ['place', 'times', 'was'], need: [loc, 'არასდროს', 'ვყოფილვარ'], plain: true,
  tiles: [[loc, 'place'], [trap, 'place'], ['არასდროს', 'times'], ['ბევრჯერ', 'times'], ['ვყოფილვარ', 'was']],
  bad: { [trap]: 'Посмотри на картинку: это другое место', 'ბევრჯერ': 'Это «много раз»' }, ru: key === 'n_kakh' ? 'В Кахети я ни разу не был' : cap(W(key).ru), audio: key,
})
const STEP_TBIL: NinoStepDef = { ask: q('q_tbil'), pics: ['x_tbil'], cue: 'да!', slots: ['yn', 'was'], need: ['კი', 'ვყოფილვარ'], tiles: [['კი', 'yn'], ['ვყოფილვარ', 'was'], ['ყოფილხარ', 'was'], ['ყოფილა', 'was']], plain: true,
  bad: { 'ყოფილხარ': 'Это «ты бывал»', 'ყოფილა': 'Это «он бывал»' }, ru: 'Да, бывал', audio: 'yes_was', intro: 'Нино спрашивает про тебя' }
const STEP_KUB: NinoStepDef = { ask: q('q_kub'), pics: ['x_kubdari'], cue: 'ещё нет', slots: ['times', 'tried'], need: ['ჯერ არ', 'გამისინჯავს'], tiles: [['ჯერ არ', 'times'], ['ბევრჯერ', 'times'], ['გამისინჯავს', 'tried'], ['გაგისინჯავს', 'tried']], plain: true,
  bad: { 'ბევრჯერ': 'Это «много раз»', 'გაგისინჯავს': 'Это «ты пробовал»' }, ru: 'Я ещё не пробовал', audio: 'yet_tried', reply: [W('try').ka, 'Обязательно попробую!'] }
const STEP_SEA: NinoStepDef = { ask: q('q_sea'), pics: ['x_sea'], cue: 'много раз', slots: ['times', 'saw'], need: ['ბევრჯერ', 'მინახავს'], tiles: [['ბევრჯერ', 'times'], ['არასდროს', 'times'], ['მინახავს', 'saw'], ['გინახავს', 'saw']], plain: true,
  bad: { 'არასდროს': 'Это «ни разу»', 'გინახავს': 'Это «ты видел»' }, ru: 'Много раз видел', audio: 'many_saw' }
const STEP_ATE: NinoStepDef = { ask: q('q_khink'), pics: ['khinkali'], cue: 'ни разу', slots: ['times', 'tried'], need: ['არასდროს', 'მიჭამია'], tiles: [['არასდროს', 'times'], ['ბევრჯერ', 'times'], ['მიჭამია', 'tried'], ['გიჭამია', 'tried'], ['მინახავს', 'tried']], plain: true,
  bad: { 'ბევრჯერ': 'Это «много раз»', 'გიჭამია': 'Это «ты ел»', 'მინახავს': 'Это «видел», а спросили про еду' }, ru: 'Я ни разу не ел', audio: 'never_ate' }
const wowStep = (cue: string, adj: string, trap: string, thing: string, other: string, verb: string, key: string, pic: string): NinoStepDef => ({
  pics: [pic], cue, slots: ['such', 'which', 'thing'], need: ['ასეთი', adj, thing], fixed: `არასდროს ${verb}`, fixedCap: 'никогда', plain: true,
  tiles: [['ასეთი', 'such'], [adj, 'which'], [trap, 'which'], [thing, 'thing'], [other, 'thing']],
  bad: { [trap]: 'Перечитай, какой именно', [other]: 'Это про другое' }, ru: cap(W(key).ru), audio: key })
const STEP_A_KH = wowStep('такие вкусные!', 'გემრიელი', 'ლამაზი', 'ხინკალი', 'ზღვა', 'მიჭამია', 'a_khink', 'khinkali')
const STEP_A_SEA = wowStep('такое красивое!', 'ლამაზი', 'გემრიელი', 'ზღვა', 'ხინკალი', 'მინახავს', 'a_sea', 'x_sea')

/* ═════════ Сортировки ═════════ */
const card = (k: string, side: 'l' | 'r', why: string, frame = W(k).ka, ic = String(W(k).ic)): SortCard => ({ ic, frame, ru: '', side, audio: k, why })
const MANY_NEVER = { l: { cap: 'много раз', ka: 'ბევრჯერ' }, r: { cap: 'ни разу', ka: 'არასდროს' } }
// картинка без подсказки «сколько раз»: решают слова
const manyNever = (): SortCard[] => kit.shuffle([['m_tbil', 'l', 'x_tbil'], ['m_sea', 'l', 'x_sea'], ['m_bat', 'l', 'x_bat'], ['n_svan', 'r', 'x_svan'], ['n_sea', 'r', 'x_sea'], ['n_khink', 'r', 'khinkali']] as [string, 'l' | 'r', string][])
  .map(([k, s, ic]) => card(k, s, `${ka(W(k).ka)} — ${W(k).ru}`, W(k).ka, ic))
const CAT_TAIL = { l: { cap: 'кот — бывал', ka: 'კატა' }, r: { cap: 'коту — доводилось', ka: 'კატას' } }
const catTail = (): SortCard[] => kit.shuffle([
  card('h_catsea', 'l', `Бывал — без хвостика: ${ka(W('h_catsea').ka)}`, '… ზღვაზე არასდროს ყოფილა', 'x_sea'),
  card('h_nino', 'l', `Бывала — без хвостика: ${ka(W('h_nino').ka)}`, '… სვანეთში არასდროს ყოფილა', 'x_svan'),
  card('h_catsnow', 'r', `Видел — с хвостиком: ${ka(W('h_catsnow').ka)}`, '… თოვლი არასდროს უნახავს', 'x_snow'),
  card('h_catkh', 'r', `Ел — с хвостиком: ${ka(W('h_catkh').ka)}`, '… ხინკალი არასდროს უჭამია', 'khinkali'),
])
const NOT_REFUSED = { l: { cap: 'не доводилось', ka: 'მიჭამია' }, r: { cap: 'было дело, но нет', ka: 'ვჭამე' } }
const notRefused = (): SortCard[] => kit.shuffle([
  card('noate', 'l', `${ka(W('noate').ka)} — хинкали ему не попадались`, undefined, 'khinkali'), card('n_svan', 'l', `${ka(W('n_svan').ka)} — ни разу за всю жизнь`, undefined, 'x_svan'),
  card('notate', 'r', `${ka(W('notate').ka)} — мог, но не стал`, undefined, 'khinkali'), card('nowas', 'r', `${ka(W('nowas').ka)} — тогда, в тот день`, undefined, 'x_svan'),
])
const TWO_FACES = { l: { cap: 'оказывается, да', ka: 'თურმე' }, r: { cap: 'ни разу', ka: 'არასდროს' } }
const twoFaces = (): SortCard[] => kit.shuffle([
  card('t_nino', 'l', `${ka('თურმე')} — оказывается, бывала`, '… ნინო სვანეთში ყოფილა!', 'x_svan'), card('t_milk', 'l', `${ka('თურმე')} — оказывается, выпил`, '… კატას რძე დაულევია.', 'x_milk'),
  card('h_nino', 'r', `${ka('არასდროს')} — ни разу не была`, 'ნინო სვანეთში … ყოფილა.', 'x_svan'), card('h_catkh', 'r', `${ka('არასდროს')} — ни разу не ел`, 'კატას ხინკალი … უჭამია.', 'khinkali'),
])

/* ═════════ «Пишу сам» и разбор (раздел 2.8) ═════════ */
const NEVER = ['არასდროს', 'არასოდეს']
const HAVE_ME = ['ვყოფილვარ', 'მიჭამია', 'მინახავს', 'დამილევია', 'გამისინჯავს', 'მიცეკვია', 'მიმღერია', 'მითამაშია', 'მომიპარავს', 'ვმჯდარვარ', 'ვყოფილვართ']
const HAVE_HE = ['უნახავს', 'უჭამია']
const PLACES_IN = ['სვანეთში', 'თბილისში', 'ბათუმში', 'კახეთში', 'მთაში', 'აქ']
const NAME: Record<string, string> = { 'კატა': 'კატას', 'ბომბორა': 'ბომბორას' }
const BARE = Object.fromEntries(Object.entries(NAME).map(([a, b]) => [b, a]))
const RULES: ReviewRules = {
  verbs: [...HAVE_ME, ...HAVE_HE, 'ყოფილა', 'ყოფილხარ', 'გიჭამია', 'გინახავს', 'მინდა', 'წავალ', 'გავსინჯავ', 'ვარ', 'მოვალ', 'ვიყავი', 'ვჭამე', 'ვნახე', 'მიყვარს', 'მეშინია', 'მოგიპარავს'],
  verbsHint: 'Не хватает слова-действия: бывал, ел, видел, хочу…',
  ru: {
    'არასდროს': 'ни разу', 'არასოდეს': 'ни разу', 'ბევრჯერ': 'много раз', 'ერთხელ': 'один раз', 'ოდესმე': 'когда-нибудь', 'ჯერ': 'ещё', 'არ': 'не', 'ერთხელაც': 'ни разу', 'კი': 'да', 'არა': 'нет', 'და': 'и', 'მაგრამ': 'но', 'მინდა': 'хочу', 'აუცილებლად': 'обязательно', 'ძალიან': 'очень', 'მალე': 'скоро', 'აქ': 'здесь', 'მე': 'я',
    'სვანეთში': 'в Сванети', 'თბილისში': 'в Тбилиси', 'ბათუმში': 'в Батуми', 'კახეთში': 'в Кахети', 'მთაში': 'в горах', 'ზღვაზე': 'на море', 'ცხენზე': 'на лошади',
    'ხინკალი': 'хинкали', 'კუბდარი': 'кубдари', 'ჩურჩხელა': 'чурчхела', 'ზღვა': 'море', 'თოვლი': 'снег', 'თევზი': 'рыба', 'ფეხბურთი': 'футбол', 'ტარხუნის': '«Тархун»', 'ლიმონათი': 'лимонад', 'რძე': 'молоко',
    'ვყოფილვარ': 'я бывал', 'ყოფილხარ': 'ты бывал', 'ყოფილა': 'он бывал', 'ვყოფილვართ': 'мы бывали', 'მიჭამია': 'я ел', 'გიჭამია': 'ты ел', 'უჭამია': 'он ел', 'მინახავს': 'я видел', 'გინახავს': 'ты видел', 'უნახავს': 'он видел', 'დამილევია': 'я пил', 'გამისინჯავს': 'я пробовал', 'მიცეკვია': 'я танцевал', 'მიმღერია': 'я пел', 'მითამაშია': 'я играл', 'მომიპარავს': 'я крал', 'ვმჯდარვარ': 'я сидел', 'წავალ': 'поеду', 'გავსინჯავ': 'попробую', 'ვარ': 'я есть', 'მოვალ': 'приеду', 'ვიყავი': 'я был', 'ვჭამე': 'я съел', 'ვნახე': 'я увидел', 'გაგისინჯავს': 'ты пробовал', 'მიყვარს': 'люблю', 'მეშინია': 'боюсь', 'მოგიპარავს': 'ты крал',
    'კატა': 'кот', 'კატას': 'коту', 'ნინო': 'Нино', 'ბომბორა': 'Бомбора', 'ბომბორას': 'Бомборе',
  },
  topics: { tail: '«А кот?»', me: '«Ты бывал?»' },
  praise: 'Ты рассказал, где бывал и чего ни разу не делал, без ошибок.',
  soft: true,
  checks: [
    // видел, ел — «коту» с хвостиком; бывал — просто «кот»
    (words, out, fixes, topics) => {
      const had = words.some((w) => HAVE_HE.includes(w)), was = words.includes('ყოფილა')
      words.forEach((w, i) => {
        if (had && NAME[w]) { out[i] = `<s>${w}</s> <ins>${NAME[w]}</ins>`; fixes.push(`Кому довелось? С хвостиком: ${ka(NAME[w])}`); topics.add('tail') }
        if (was && BARE[w]) { out[i] = `<s>${w}</s> <ins>${BARE[w]}</ins>`; fixes.push(`Бывал — без хвостика: ${ka(BARE[w])}`); topics.add('tail') }
      })
    },
    // «я кот… უნახავს»: про кота сказал «я видел»
    (words, out, fixes, topics) => {
      if (!words.includes('კატას') && !words.includes('ბომბორას')) return
      const he: Record<string, string> = { 'მინახავს': 'უნახავს', 'მიჭამია': 'უჭამია' }
      words.forEach((w, i) => { if (he[w]) { out[i] = `<s>${w}</s> <ins>${he[w]}</ins>`; fixes.push(`Про другого — ${ka(he[w])}`); topics.add('me') } })
    },
  ],
}
/** Разговоры (10, 15): слова вопросов из прошлых модулей — ответ, потом ловушки, по порядку в их данных. */
const OLD_RU: Record<string, string[]> = {
  q_cheese: ['кот', 'сыр', 'оказывается, съел', 'кот (видел сам)', 'кот', 'съел (видел сам)', 'оказывается, я съел'],
  q_who: ['бабушка', 'оказывается, пришла', 'бабушка', 'пришла (видел сам)', 'оказывается, ушла'],
  q_buy: ['Нино', 'подарок', 'оказывается, купила', 'Нино (видел сам)', 'Нино', 'купила (видел сам)', 'торт'],
  q_cup: ['оказывается', 'Бомбора', 'чашка', 'оказывается, разбил', 'Бомбора', 'разбил (видел сам)', 'кот'],
  q_what: ['оказывается', 'я, оказывается, уснул', 'ты, оказывается, уснул', 'он, оказывается, уснул', 'я спал'],
  q_sad_chakhvedi: ['в Батуми', 'я доехал', 'я поднялся', 'я спускался', 'ты доехал'],
  q_mtaze_akhvedi: ['да', 'на гору', 'я поднялся', 'я доехал', 'ты поднялся', 'я поднимался'],
  q_rogor: ['на поезде', 'я ехал', 'ты ехал', 'поезд', 'я уехал'],
  q_rodis: ['вчера', 'я вернулся', 'ты вернулся', 'я возвращался', 'назад'],
}
const OLD_QS = [...TURNS_OUT.QUESTIONS, ...ROAD.QUESTIONS]
const oldWords = OLD_QS.flatMap((q) => [...q.answer, ...(q.traps ?? [])].map((w, i) => [w, OLD_RU[q.audio!]?.[i]] as [string, string])).filter(([, ru]) => ru)
// «много раз увидел» тоже говорят — за это не поправляем
const FINE = ['ვნახე']
export const TALK_RULES: ReviewRules = {
  ...RULES,
  ru: { ...Object.fromEntries(oldWords), ...RULES.ru },
  verbs: [...RULES.verbs!, ...OLD_QS.flatMap((q) => q.answer.slice(-1))],
  checks: [
    ...RULES.checks!,
    // ответ верный, кроме одной плитки-ловушки: показываем, какое слово сюда просится
    (words, out, fixes) => {
      if (fixes.length) return
      for (const q of [...DATA.QUESTIONS, ...OLD_QS]) {
        const extra = words.filter((w) => !q.answer.includes(w)), lost = q.answer.filter((w) => !words.includes(w))
        if (words.length !== q.answer.length || extra.length !== 1 || lost.length !== 1) continue
        if (!(q.traps ?? []).includes(extra[0]!) || FINE.includes(extra[0]!)) continue
        out[words.indexOf(extra[0]!)] = `<s>${extra[0]}</s> <ins>${lost[0]}</ins>`
        fixes.push(`На вопрос ${ka(q.ka)} здесь ответь ${ka(lost[0]!)}`)
        return
      }
    },
  ],
}
// образцы — без запятых и точек: на грузинской клавиатуре набора их нет, разбор их не требует
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
const ask = (k: string) => { const w = DATA.WORDS[k] ?? DATA.PHRASES[k]; return { ka: w.ka, ru: cap(w.ru), a: k } }
export const WRITES: Record<string, WriteOpts> = {
  first: {
    topic: 'Где ты ни разу не был и чего ни разу не ел?', ask: ask('q_where'), pics: ['x_map'], min: 2,
    need: [{ label: 'ни разу: არასდროს', hasAny: NEVER }, { label: 'был, ел: მიჭამია', hasAny: HAVE_ME }],
    rules: rules(['სვანეთში არასდროს ვყოფილვარ', 'ხინკალი არასდროს მიჭამია']),
    bank: ['სვანეთში', 'თბილისში', 'ხინკალი', 'არასდროს', 'ვყოფილვარ', 'მიჭამია'], fold: true,
  },
  cat: {
    topic: 'Чего кот ни разу не делал?', ask: ask('q_cat'), pics: ['p_cat'], min: 3,
    need: [{ label: 'кот: კატა, კატას', hasAny: ['კატა', 'კატას'] }, { label: 'видел: უნახავს', hasAny: ['ყოფილა', ...HAVE_HE] }, { label: 'ни разу: არასდროს', hasAny: NEVER }],
    rules: rules(['კატა ზღვაზე არასდროს ყოფილა', 'კატას თოვლი არასდროს უნახავს', 'კატას ხინკალი არასდროს უჭამია']),
    bank: ['კატა', 'კატას', 'ზღვაზე', 'თოვლი', 'ხინკალი', 'არასდროს', 'ყოფილა', 'უნახავს', 'უჭამია'], fold: true,
  },
  card: {
    topic: 'Ответь Нино открыткой: где был, что пробовал, чего хочешь', ask: ask('q_where'), pics: ['x_svan'], min: 4,
    need: [{ label: 'ни разу: არასდროს', hasAny: NEVER }, { label: 'ещё не: ჯერ არ', hasAny: ['ჯერ'] }, { label: 'много раз: ბევრჯერ', hasAny: ['ბევრჯერ', 'ერთხელ'] }, { label: 'хочу: მინდა', hasAny: ['მინდა'] }],
    rules: rules(['სვანეთში არასდროს ვყოფილვარ მაგრამ მინდა', 'კუბდარი ჯერ არ გამისინჯავს', 'ზღვა ბევრჯერ მინახავს', 'აუცილებლად წავალ']),
  },
  map: {
    topic: 'Моя карта Грузии: где был, где ещё нет, что пробовал', ask: ask('q_where'), pics: ['x_map'], min: 4,
    need: [{ label: 'где: სვანეთში', hasAny: PLACES_IN }, { label: 'бывал: ვყოფილვარ', hasAny: ['ვყოფილვარ', 'ვყოფილვართ'] }, { label: 'еда: ხინკალი', hasAny: ['კუბდარი', 'ხინკალი', 'ჩურჩხელა', 'ლიმონათი'] }, { label: 'хочу: მინდა', hasAny: ['მინდა', 'აუცილებლად'] }],
    rules: rules(['თბილისში ბევრჯერ ვყოფილვარ', 'სვანეთში ჯერ არ ვყოფილვარ', 'კუბდარი არასდროს გამისინჯავს', 'აუცილებლად გავსინჯავ']),
  },
}

/* ═════════ Открытка Нино (урок 14) ═════════ */
const CARD = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k] as [string, string, string])
const CARD_QS: [string, boolean][] = [['Нино уже бывала в Сванети раньше', false], ['В Батуми она была много раз', true], ['Кубдари она уже попробовала', false], ['Кот ни разу не видел снега', true], ['Нино скоро приедет', true]]

/* ═════════ Уроки (раздел 2.4): три части по пять ═════════ */
const talk = (keys: string[]): TalkQ[] => DATA.QUESTIONS.filter((x) => keys.includes(x.audio!)).map((x) => ({ ka: x.ka, q: x.ru, audio: x.audio, words: [...x.answer, ...(x.traps ?? [])] }))
// по вопросу из финалов «Оказывается…» и «Дороги» (первого ещё может не быть в сборке — тогда оба из «Дороги»)
const borrowed = (): TalkQ[] => {
  const from = (d: typeof ROAD, n: number) => kit.shuffle([...d.QUESTIONS]).slice(0, n).map((x) => ({ ka: x.ka, q: x.ru, audio: x.audio ? `${d.id}:${x.audio}` : undefined, words: [...x.answer, ...(x.traps ?? [])] }))
  return TURNS_OUT.QUESTIONS.length ? [...from(TURNS_OUT, 1), ...from(ROAD, 1)] : from(ROAD, 2)
}
const PLAN: LessonFactory[] = [
  // ── Часть I. Я ──
  () => { const c = chat(); return { act: 0, title: 'Ни разу не был', sub: 'არასდროს ვყოფილვარ', levels: [
    { review: true, name: 'Из «Оказывается…»: видел или догадался', run: recall.use('say-turns-out.cameraLevel', { rounds: 2, mode: 'stick', hint: false }, recall.beforeRoad.train()) },
    { name: 'Мультик: пустая карта', run: S.episode(EP_BLANKMAP) },
    { name: 'Был, ни разу, много раз', run: S.learnRow(['never', 'many', 'was_me', 'svan']) },
    { name: 'Скретч-карта', run: scratch({ places: 4, treasures: 2, mode: 'geo', ru: true, hint: true, pool: ['tbil', 'svan', 'bat', 'kakh'] }) },
    { name: 'Нино спрашивает, где ты не был', run: S.mix([P.nino({ ...whereStep('სვანეთში', 'თბილისში', 'n_svan'), guide: true }, c), P.nino(whereStep('თბილისში', 'კახეთში', 'n_tbil'), c), P.nino(whereStep('კახეთში', 'სვანეთში', 'n_kakh'), c)]) },
  ], end: { big: 'არასდროს ვყოფილვარ', text: 'На карте открыты первые два места. Сванети ждёт.', items: kit.items(['never', 'many', 'was_me', 'svan']) } } },

  () => ({ act: 0, title: 'Ты бывал?', sub: 'ყოფილხარ?', levels: [
    { review: true, name: 'Из «Дороги»: покажи дом', run: recall.plansDirections.house() },
    { name: 'Мультик: а ты?', run: S.episode(EP_ASK) },
    { name: 'Ты бывал, когда-нибудь', run: S.learnRow(['was_you', 'ever']) },
    { name: 'Нино спрашивает про Тбилиси', run: S.ninoStep(STEP_TBIL, chat()) },
    { name: 'Скретч-карта на слух', run: scratch({ places: 5, treasures: 2, mode: 'geo', hear: true, pool: ['tbil', 'svan', 'bat', 'kakh', 'mta'] }) },
  ], end: { big: 'თბილისში ყოფილხარ?', text: 'Нино ставит на Тбилиси флажок.', items: kit.items(['was_you', 'ever']) } }),

  () => ({ act: 0, title: 'Первые хинкали', sub: 'მიჭამია', levels: [
    { review: true, name: 'Из «Кафе»: закажи', run: recall.cityFood.counter({ orders: [['f_khinkali'], ['f_coffee']], goods: ['f_coffee', 'f_tea', 'f_water', 'f_khach', 'f_khinkali'] }) },
    { name: 'Я ел, ты ел', run: S.learnRow(['ate_me', 'ate_you', 'lemon']) },
    { name: 'История «Первые хинкали»', run: S.storyListen(STORY.khinkali, 1, STORY_QS.khinkali[1]!) },
    { name: 'Я никогда не…', run: never({ rounds: 3, seats: 3, mode: 'pour', ru: true, hint: true, pool: ['khink', 'svan', 'tbil', 'bat'] }) },
    { name: 'На слух: кто ел', run: S.bubbleRounds({ pool: ['ate_me', 'ate_you', 'lemon', 'was_you'], n: 3, rounds: 3, listen: true, hint: true, intro: 'Слушай первые буквы: მი — я, გი — ты' }) },
  ], end: { big: 'ხინკალი გიჭამია?', text: 'Бомбора по уши в бульоне и счастлив.', items: kit.items(['ate_me', 'ate_you', 'lemon']) } }),

  () => { const c = chat(); return { act: 0, title: 'Видел ли ты море?', sub: 'მინახავს', levels: [
    { review: true, name: 'Из «Если…»: прогноз', run: recall.ifThen.forecast() },
    { name: 'Видел я, видел ты', run: S.learnRow(['saw_me', 'saw_you', 'snow']) },
    { name: 'Я никогда не… без перевода', run: never({ rounds: 3, seats: 3, mode: 'pour', pool: ['sea', 'snow', 'khink', 'svan'] }) },
    { name: 'Вопрос и ответ', run: S.mix([P.nino(STEP_SEA, c), P.nino(STEP_ATE, c), P.nino(whereStep('სვანეთში', 'თბილისში', 'n_svan'), c)]) },
    { name: 'Пишу сам: чего я ни разу не делал', run: S.writeLevel(WRITES.first) },
  ], end: { big: 'ზღვა გინახავს?', text: 'Две твои строчки — на обороте карты.', items: kit.items(['saw_me', 'saw_you', 'snow']) } } },

  () => ({ act: 0, title: 'Много раз!', sub: 'ბევრჯერ', levels: [
    { review: true, name: 'Из «Вкусов»: витрина', run: recall.likeTaste.showcase() },
    { name: 'Скретч-карта: шесть мест', run: scratch({ places: 6, treasures: 3, mode: 'geo', pool: ['tbil', 'svan', 'bat', 'sea', 'mta', 'kakh', 'snow'] }) },
    { name: 'История «Кто где был»', run: S.storyListen(STORY.where, 2, STORY_QS.where[2]!) },
    { name: 'Веранда и всё вперемешку', run: S.mix([P.of('neverLevel', neverLevel, { rounds: 1, mode: 'pour', pool: ['khink', 'sea', 'snow', 'svan', 'tbil'] } as NeverOpts), P.sort(manyNever, MANY_NEVER), P.of('neverLevel', neverLevel, { rounds: 1, seats: 4, mode: 'pour', pool: ['khink', 'sea', 'snow', 'svan', 'bat'] } as NeverOpts), P.sort(manyNever, MANY_NEVER), recall.random()]) },
  ], end: { big: 'ბევრჯერ ვყოფილვარ', text: 'Карта открыта наполовину. Кот объявлен диванным путешественником.', items: kit.items(['many_was', 'many_saw', 'never_ate']) } }),

  // ── Часть II. Кто что пробовал ──
  () => ({ act: 1, title: 'А кот?', sub: 'უნახავს', levels: [
    { review: true, name: 'Из «Оказывается…»: фонарик', run: recall.use('say-turns-out.torchLevel', { rounds: 1, mode: 'find', cases: ['cheese_cat'], hint: false }, recall.use('past-who.caseLevel', { suspects: 3, ru: false })) },
    { name: 'Мультик: кот и коту', run: S.episode(EP_HE) },
    { name: 'Он бывал, ел, видел', run: S.learnRow(['ate_he', 'saw_he', 'was_he']) },
    { name: 'Бабушка угадывает', run: never({ rounds: 3, seats: 4, mode: 'pour', who: 'he', ru: true, hint: true }) },
    { name: 'Кот или коту', run: S.sortRounds({ cards: catTail(), zones: CAT_TAIL, intro: 'Бывал — კატა. Видел, ел — კატას' }) },
  ], end: { big: 'კატას თოვლი არასდროს უნახავს', text: 'Кот прижимает к груди карту моря.', items: kit.items(['was_he', 'ate_he', 'saw_he']) } }),

  () => ({ act: 1, title: 'Ещё не пробовал', sub: 'ჯერ არ', levels: [
    { review: true, name: 'Из «Врача»: лекарство', run: recall.use('plans-doctor.careLevel', { rounds: 1, parts: 6 }) },
    { name: 'Мультик: ещё не', run: S.episode(EP_YET) },
    { name: 'Ещё не, пил, «Тархун»', run: S.learnRow(['yet', 'drank_me', 'drank_you', 'tarkhun']) },
    { name: 'История «Белое молоко»', run: S.storyListen(STORY.milk, 3, STORY_QS.milk[3]!) },
    { name: 'На слух: ещё не, много раз, ни разу', run: S.bubbleRounds({ pool: ['yet_saw', 'many_saw', 'n_snow', 'n_tar'], n: 3, rounds: 4, listen: true, hint: true, intro: 'Слушай начало: сколько раз?' }) },
  ], end: { big: 'ჯერ არ მინახავს', text: 'Теперь видел: у кота белые усы из снега.', items: kit.items(['yet', 'drank_me', 'drank_you', 'tarkhun']) } }),

  () => ({ act: 1, title: 'Вкусная карта', sub: 'გამისინჯავს', levels: [
    { review: true, name: 'Из «Подарков»: угости гостей', run: recall.likeGift.guests() },
    { name: 'Пробовал кубдари и чурчхелу', run: S.learnRow(['tried_me', 'tried_you', 'kubdari', 'church']) },
    { name: 'Вкусная карта', run: scratch({ places: 4, treasures: 3, mode: 'food', hint: false }) },
    { name: 'Нино спрашивает про кубдари', run: S.ninoStep(STEP_KUB, chat()) },
    { name: 'Я никогда не… про еду', run: never({ rounds: 3, seats: 4, mode: 'pour', pool: ['khink', 'kub', 'tar', 'sea', 'snow'] }) },
  ], end: { big: 'კუბდარი გაგისინჯავს?', text: 'Вкусная половина карты открыта.', items: kit.items(['tried_me', 'tried_you', 'kubdari', 'church']) } }),

  () => ({ act: 1, title: 'Не ел или не стал?', sub: 'ნამყოფი ვარ', levels: [
    { review: true, name: 'Из «Просьб»: попроси вежливо', run: recall.plansRequests.do() },
    { name: 'Мультик: не ел и не стал', run: S.episode(EP_REFUSED) },
    { name: 'Один раз, бывал', run: S.learnRow(['once', 'nam']) },
    { name: 'Не доводилось или не стал', run: S.sortRounds({ cards: notRefused(), zones: NOT_REFUSED, intro: 'Не попадалось — или сам не захотел?' }) },
    { name: 'История «Белое молоко» по кадрам', run: S.storyListen(STORY.milk, 4, STORY_QS.milk[4]!) },
    { name: 'Пишу сам: чего кот ни разу не делал', run: S.writeLevel(WRITES.cat) },
  ], end: { big: 'კი, ნამყოფი ვარ', text: 'Кот обиженно отодвигает тарелку. Но подпись верная.', items: kit.items(['once', 'nam', 'noate', 'notate']) } }),

  // урок 10 — финал части II: игры, потом три вопроса
  (ctx) => {
    const c = chat()
    kit.talkGame({
      title: 'Самая весёлая веранда', sub: ctx.sub, who: 'расспрашивает, где ты бывал и что пробовал', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Скретч-карта на слух', run: scratch({ places: 3, treasures: 2, mode: 'geo', hear: true, pool: ['tbil', 'bat', 'sea', 'svan', 'snow'] }) },
        { name: 'Ни разу — ещё сильнее', run: S.learnRow(['notonce']) },
        { name: 'Я никогда не… на слух', run: never({ rounds: 4, seats: 4, mode: 'pour', hear: true, pool: ['khink', 'sea', 'snow', 'kub', 'tar', 'svan', 'tbil', 'bat'] }) },
        { name: 'Всё вперемешку', run: S.mix([P.nino(STEP_SEA, c), P.of('scratchLevel', scratchLevel, { places: 3, treasures: 1, mode: 'geo', pool: ['svan', 'tbil', 'sea', 'bat'] } as ScratchOpts), P.of('neverLevel', neverLevel, { rounds: 1, seats: 3, mode: 'bluff', pool: ['khink'] } as NeverOpts), recall.random()]) },
      ],
      qs: kit.shuffle(talk(['q_where', 'q_khink', 'q_sea'])),
    })
  },

  // ── Часть III. Правда и враньё ──
  () => ({ act: 2, title: 'Враньё!', sub: 'ტყუილია!', levels: [
    { review: true, name: 'Из «Оказывается…»: видел или догадался', run: recall.use('say-turns-out.cameraLevel', { rounds: 2, mode: 'build', hint: false }, recall.beforeSuddenly.comic()) },
    { name: 'Мультик: одно слово, два лица', run: S.episode(EP_TWOFACES) },
    { name: 'Крал, украл, враньё', run: S.learnRow(['stole_me', 'stole_you', 'lie']) },
    { name: 'Правда или враньё', run: never({ rounds: 4, seats: 3, mode: 'bluff', hint: true, pool: ['fish', 'khink', 'sea', 'snow', 'svan', 'kub', 'bat'] }) },
    { name: 'Оказывается или ни разу', run: S.sortRounds({ cards: twoFaces(), zones: TWO_FACES, intro: 'Какого слова не хватает?' }) },
  ], end: { big: 'თურმე მოგიპარავს!', text: 'Из-за спины кота торчит рыбий хвост.', items: kit.items(['stole_me', 'stole_you', 'lie']) } }),

  () => { const c = chat(); return { act: 2, title: 'Таких хинкали не ел никогда!', sub: 'ასეთი გემრიელი', levels: [
    { review: true, name: 'Из «Чувств»: добрые слова', run: recall.likeFeel.kind() },
    { name: 'На лошади', run: S.learnRow(['rode', 'onhorse']) },
    { name: 'Голосовое из Сванети', run: S.storyListen(STORY.voice, 5, STORY_QS.voice[5]!) },
    { name: 'Похвали от души', run: S.mix([P.nino({ ...STEP_A_KH, intro: 'Сначала «такие»' }, c), P.nino(STEP_A_SEA, c)]) },
    { name: 'Скретч-карта: держи в голове', run: scratch({ places: 6, treasures: 3, mode: 'geo', hear: true, batch: 2, pool: ['tbil', 'svan', 'bat', 'sea', 'snow', 'kakh', 'mta'] }) },
  ], end: { big: 'ასეთი გემრიელი ხინკალი არასდროს მიჭამია!', text: 'Повар краснеет и дарит ещё одну порцию.', items: kit.items(['rode', 'onhorse', 'a_khink']) } } },

  () => ({ act: 2, title: 'Ни разу не танцевал', sub: 'მიცეკვია', levels: [
    { review: true, name: 'Из «Мечты»: воздушный шар', run: recall.ifDream.balloon() },
    { name: 'Танцевал, пел, играл', run: S.learnRow(['danced', 'sang', 'played', 'was_we']) },
    { name: 'Своя фраза: напои кого надо', run: never({ rounds: 4, seats: 4, mode: 'author', hint: true, pool: ['dance', 'sing', 'ball', 'horse', 'sea', 'khink'] }) },
    { name: 'Пары: картинка и слово', run: S.pairsLevel(['danced', 'sang', 'played', 'rode']) },
    { name: 'Из прошлых тем', run: recall.random() },
  ], end: { big: 'არასდროს მიცეკვია', text: 'А теперь танцует вся веранда. Кот — на столе.', items: kit.items(['danced', 'sang', 'played', 'was_we']) } }),

  () => ({ act: 2, title: 'Открытка Нино', sub: 'მალე მოვალ!', levels: [
    { review: true, name: 'Я никогда не… на слух', run: never({ rounds: 2, seats: 4, mode: 'pour', hear: true, pool: ['horse', 'dance', 'sing', 'ball', 'kub', 'svan'] }) },
    { name: 'Открытка из Сванети', run: S.readLevel({ title: 'Открытка из Сванети', text: CARD, qs: CARD_QS }) },
    { name: 'Моя карта', run: scratch({ places: 4, treasures: 4, mode: 'free' }) },
    { name: 'Пишу сам: ответ Нино', run: S.writeLevel(WRITES.card) },
  ], end: { big: 'აუცილებლად წავალ!', text: 'Открытка с твоей картой — в почтовом ящике.', items: kit.items(['want', 'go', 'try']) } }),

  // ── Урок 15. Финал: игры, история голосовым, «Пишу сам», потом Нино спрашивает вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Вечер лимонада', sub: ctx.sub, who: 'спрашивает, где ты бывал и что пробовал', ka: true, kbd: 'ka', again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE(), can: CAN, rules: TALK_RULES,
      qs: kit.shuffle([...talk(['q_ever', 'q_khink', 'q_sea', 'q_kub', 'q_where']), { ru: 'Скажи: «кот ни разу не видел снега»', q: 'кот ни разу не видел снега', words: ['კატას', 'თოვლი', 'არასდროს', 'უნახავს', 'კატა', 'მინახავს'] }, ...borrowed()] as TalkQ[]),
    })
  },
]
const FINAL_PRE = (): Level[] => [
  { review: true, name: 'Правда или враньё на слух', run: never({ rounds: 4, seats: 4, mode: 'bluff', hear: true, pool: ['fish', 'khink', 'dance', 'horse', 'sea', 'ball', 'snow'] }) },
  { name: 'Карта открыта целиком', run: scratch({ places: 9, treasures: 4, mode: 'geo', hear: true, batch: 3, pool: ['svan', 'tbil', 'bat', 'sea', 'snow', 'kakh', 'mta', 'khink', 'kub'] }) },
  { name: 'История «Вечер лимонада»', run: S.storyListen(STORY.evening, 5, STORY_QS.evening[5]!) },
  { name: 'Пишу сам: моя карта Грузии', run: S.writeLevel(WRITES.map) },
]
const CAN = ['скажу, где бывал и где ни разу не был', 'спрошу друга, что он пробовал', 'расскажу о другом: чего он ни разу не делал', 'отличу «не доводилось» от «не стал»']

/** Сколько слов и фраз добавляет каждый урок в копилку. */
export const ADDS: number[] = [4, 2, 3, 3, 0, 3, 4, 4, 2, 1, 3, 2, 4, 0, 0]
export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
