// Модуль «Он сказал, что…» (say-told) — план B2, step-1, раздел 3. Грузится лениво, когда ученик открывает урок.
// Сюжет: старый двор, телефон один на всех и вечно занят, поэтому новости ходят по верёвкам. Попугай повторяет слово в слово и
// дописывает -ო, рассказчик в очках переводит всё в «он сказал, что…», кот-курьер всегда добавляет про еду. Бельё и флажки во
// дворе прибавляются от урока к уроку. Правила без терминов: «-ო — это не я, это он сказал, слова не трогаем»,
// «после რომ „я“ становится „он“», «мои слова понесёшь ты — -თქო», «повторяю свои слова сам — -მეთქი».
// Грузинский — копией из таблицы 3.11 плана (material.json рядом).
import { createKit, questionRu, trapCheck } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, TrapQuestion, WriteOpts } from '../../lessonkit'
import { DATA as WHY } from '../../b1/if-why/data'
import { DATA as NEVER } from '../say-never/data'
import type { QuestionData } from '../../lessonkit/data'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { GossipOpts, PhoneOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const phoneLevel = MECHANICS.phoneLevel(kit), gossipLevel = MECHANICS.gossipLevel(kit)
const phone = (o: PhoneOpts): Step => S.of('phoneLevel', phoneLevel, o)
const gossip = (o: GossipOpts): Step => S.of('gossipLevel', gossipLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ Мультики-правила: ученик сам двигает сюжет, фраза меняется на глазах ═════════ */
const EP_PARROT: EpisodeDef = {
  title: 'Попугай', cat: { x: 80 }, props: [
    { id: 'par', ic: 'parrot', x: 50, y: 50, w: 66 }, { id: 'food', ic: 'khinkali', x: 50, y: 6, w: 64, off: true }],
  async run(a) {
    a.at(15); a.mood('happy'); a.catSay('მშია', 'd_hungry'); a.word('მშია', 'я голоден'); await a.wait(1700); a.catHush()
    await a.tap('par', 'Кот голоден! Нажми на попугая — Бомбора крикнет ему через двор')
    a.say('მშია'); a.pose('point'); await a.wait(1300); a.hush(); a.show('food'); a.place('food', 44, 8); a.mood('hungry')
    a.note('Все решили, что голоден Бомбора! Кормят не того'); await a.wait(2600); a.unnote()
    a.gone('food'); a.word('კატამ თქვა, მშია', 'кот сказал: я голоден'); await a.wait(900)
    await a.join('ო', `Прищёлкни ${ka('ო')} на конец: это не я, это он сказал`, { to: 'კატამ თქვა, მშიაო', toRu: 'кот сказал: я, мол, голоден', toA: 'p_hungry' })
    a.show('food'); a.place('food', 66, 6); a.cat('cheer'); a.mood('cheer'); a.pose('jump')
    a.note(`${ka('ო')} на конце — «это не я, это он сказал». Сами слова не трогаем.`); await a.wait(3000); a.unnote()
  },
}
const EP_CANS: EpisodeDef = {
  title: 'Консервный телефон', cat: { x: 84 }, props: [
    { id: 'can1', ic: 'can', x: 30, y: 30, w: 46 }, { id: 'can2', ic: 'can', x: 44, y: 6, w: 46 }, { id: 'ear', ic: 'nino_happy', x: 62, y: 50, w: 62 }],
  async run(a) {
    a.at(13); a.mood('happy')
    await a.drag('can2', 'ear', 'Одна банка — Бомборе. Вторую протяни Нино')
    a.place('can2', 62, 34); a.fx('can1', 'shake'); a.word('ხვალ მოვალ', 'завтра приду', 'd_tomorrow'); await a.wait(1900)
    a.note('Слова приехали по верёвке. Теперь перескажи их коту'); await a.wait(1900); a.unnote()
    a.word('ნინომ თქვა, ხვალ მოვალ', 'Нино сказала: завтра приду'); await a.wait(700)
    await a.join('ო', `Прищепка ${ka('ო')} — на последнее слово`, { to: 'ნინომ თქვა, ხვალ მოვალო', toRu: 'Нино сказала: завтра, мол, приду', toA: 'p_tomorrow' })
    a.cat('cheer'); a.mood('cheer'); a.note(`Прищепка — на последнее слово. А ${ka('მოვალ')} осталось как было: «приду»`); await a.wait(3000); a.unnote()
  },
}
const EP_TELLER: EpisodeDef = {
  title: 'Рассказчик', props: [{ id: 'par', ic: 'parrot', x: 48, y: 10, w: 72 }, { id: 'tell', ic: 'that', x: 74, y: 10, w: 78 }],
  async run(a) {
    a.at(14); a.mood('happy'); a.word('კატამ თქვა, მშიაო', 'кот сказал: я, мол, голоден', 'p_hungry'); a.fx('par', 'shake'); await a.wait(2200)
    await a.tap('tell', 'Это слова попугая. А рассказчик скажет своими. Нажми на его книгу')
    a.gone('par')
    await a.dropLast('Рассказчику прищепка не нужна. Сними её', { word: 2, to: 'კატამ თქვა, მშია', toRu: 'кот сказал… я голоден' })
    await a.join({ left: 'კატამ თქვა,', right: 'მშია', glue: 'რომ', to: 'კატამ თქვა, რომ მშია', toRu: 'кот сказал, что… я голоден?', hint: `Вставь ${ka('რომ')} — «что»` })
    a.mood('think'); a.note(`Стоп: «что я голоден»? Кто «я»?`); await a.wait(1900); a.unnote()
    await a.cutAt(16, `Преврати «я» в «он»: нажми на лишнюю букву ${ka('მ')}`, { to: 'კატამ თქვა, რომ შია', toRu: 'кот сказал, что он голоден', toA: 't_hungry' })
    a.mood('cheer'); await a.wait(1200)
    a.word('ნინომ თქვა, რომ ხვალ მოვალ', 'Нино сказала, что… завтра приду?'); await a.wait(700)
    await a.dropLast(`Ещё раз: «приду» → «придёт». Убери ${ka('ლ')}`, { word: 4, to: 'ნინომ თქვა, რომ ხვალ მოვა', toRu: 'Нино сказала, что завтра придёт', toA: 't_tomorrow' })
    a.pose('jump'); a.show('par'); a.note(`Попугай: слово в слово и ${ka('ო')}. Рассказчик: ${ka('რომ')}, и «я» — уже «он».`); await a.wait(3400); a.unnote()
  },
}
const EP_CARRY: EpisodeDef = {
  title: 'Поручение коту', cat: { x: 80 }, props: [{ id: 'note', ic: 'note', x: 42, y: 30, w: 50 }, { id: 'neck', ic: 'clothespin', x: 80, y: 40, w: 34 }, { id: 'nino', ic: 'nino_happy', x: 89, y: 6, w: 54, off: true }],
  async run(a) {
    a.at(14); a.mood('think'); a.say('მალე მოვალ', 'd_soon'); a.word('მალე მოვალ', 'скоро приду'); await a.wait(1700); a.hush()
    await a.drag('note', 'neck', 'Бомбора занят. Повесь записку на кота — он сбегает к Нино')
    a.gone('neck'); a.place('note', 80, 40); a.cat('cheer'); a.word('ნინოს უთხარი, მალე მოვალ', 'скажи Нино: скоро приду'); await a.wait(700)
    await a.join('-თქო', `Прищёлкни ${ka('-თქო')}: это мои слова, а понесёшь ты`, { to: 'ნინოს უთხარი, მალე მოვალ-თქო', toRu: 'скажи Нино: я, мол, скоро приду', toA: 'k_soon' })
    a.gone('note'); a.catMove(72); a.show('nino'); a.mood('happy'); await a.wait(900)
    a.catSay('მალე მოვალო'); a.word('მალე მოვალო', '«скоро приду», мол'); a.note(`А у Нино кот пересказывает уже чужие слова — там снова ${ka('ო')}`); await a.wait(2800); a.catHush(); a.unnote()
    a.pose('jump'); a.note(`Мои слова понесёшь ты — ${ka('-თქო')}. Сами слова опять не меняются.`); await a.wait(2800); a.unnote()
  },
}
const EP_THIRDTIME: EpisodeDef = {
  title: 'В третий раз', cat: { x: 84 }, props: [{ id: 'cake', ic: 'cake', x: 48, y: 6, w: 72 }, { id: 'paw', ic: 'paw', x: 56, y: 34, w: 46 }, { id: 'rug', ic: 'rug', x: 80, y: 0, w: 66 }],
  async run(a) {
    a.at(15); a.mood('think'); a.cat('cheer'); a.word('არა', 'нет')
    await a.drag('paw', 'rug', 'Кот тянется к торту. Убери лапу на коврик'); a.place('paw', 82, 30); a.say('არა'); await a.wait(1000); a.hush()
    a.place('paw', 55, 40); a.fx('cake', 'shake')
    await a.drag('paw', 'rug', 'Опять! Ещё раз на коврик'); a.place('paw', 82, 30); a.say('არა'); await a.wait(1000); a.hush()
    a.place('paw', 50, 34); a.fx('cake', 'shake'); a.word('ხომ გითხარი, არა', 'я же тебе сказал: нет'); await a.wait(700)
    await a.join('-მეთქი', `Третий раз! Прищёлкни ${ka('-მეთქი')}: это мои слова, я их уже говорил`, { to: 'ხომ გითხარი, არა-მეთქი', toRu: 'я же тебе сказал: нет!', toA: 'm_no' })
    a.gone('paw'); a.catMove(92); a.cat('sleep'); a.mood('cheer'); a.pose('jump')
    a.note(`Повторяю свои слова сам — ${ka('-მეთქი')}.`); await a.wait(2800); a.unnote()
  },
}

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const ruOf = (k: string) => String((DATA.WORDS[k] ?? DATA.PHRASES[k]).ru), kaOf = (k: string) => (DATA.WORDS[k] ?? DATA.PHRASES[k]).ka.replace(/\.$/, '')
const cards = (l: string[], r: string[], n: number, why: (k: string, side: 'l' | 'r') => string): SortCard[] => kit.shuffle([...many(l, Math.ceil(n / 2)).map((k) => [k, 'l'] as const), ...many(r, Math.floor(n / 2)).map((k) => [k, 'r'] as const)])
  .map(([k, side]) => ({ frame: kaOf(k), ru: '', side, why: why(k, side), audio: k }))
const SELF_ZONES = { l: { cap: 'говорит сам', ka: 'მშია' }, r: { cap: 'передают', ka: 'მშიაო' } }
const selfCards = (n: number) => cards(['d_hungry', 'd_home', 'd_cold', 'd_tomorrow'], ['p_hungry', 'p_home', 'p_cold', 'p_tomorrow'], n, (k, s) => `«${ruOf(k)}» — ${s === 'l' ? 'это его слова' : 'хвостик -ო: слова чужие'}`)
const HOW_ZONES = { l: { cap: 'попугай', ka: '…-ო' }, r: { cap: 'рассказчик', ka: 'რომ…' } }
const howCards = (n: number) => cards(['p_hungry', 'p_cold', 'p_tomorrow', 'p_fish', 'p_nofish'], ['t_hungry', 't_cold', 't_tomorrow', 't_fish', 't_nofish'], n, (k, s) => `«${ruOf(k)}» — ${s === 'l' ? 'слово в слово, с хвостиком' : 'своими словами, через რომ'}`)
const MINE_ZONES = { l: { cap: 'чужие слова', ka: '-ო' }, r: { cap: 'мои слова', ka: '-მეთქი' } }
const mineCards = (n: number) => cards(['p_soon', 'p_nofish', 'p_late', 'p_wait'], ['m_he_soon', 'm_he_dont', 'm_dont', 'm_no'], n, (k, s) => `«${ruOf(k)}» — ${s === 'l' ? 'это сказал другой' : 'это говорил я сам'}`)

/** Шаг набора со своим классом на сцене; класс снимается, когда шаг сменился. */
const styled = (cls: string, mech: string, run: Step): Step => Object.assign((s: HTMLElement, d: () => void) => { s.classList.add(cls); kit.onReset(() => s.classList.remove(cls)); run(s, d) }, { mech }) as Step
const learn = (keys: string[]): Step => styled('sd-learn', 'learnRow', S.learnRow(keys))
/** Мультик: фраза всегда в одну строку — размер букв подбирается под ширину экрана (хвостик не должен отъезжать от слова). */
const toon = (def: EpisodeDef): Step => styled('sd-ep', 'episode', (s, d) => {
  S.episode(def)(s, d)
  const word = s.querySelector<HTMLElement>('.tword'); if (!word) return
  const fit = () => {
    const room = Math.max(200, (word.parentElement?.clientWidth || 300) - 34 - (word.querySelector('.lk-gap') ? 66 : 0)), n = Math.max(1, (word.textContent ?? '').length)
    word.style.setProperty('font-size', `${Math.max(13, Math.min(30, room / (n * 0.66))).toFixed(1)}px`, 'important')
  }
  const mo = new MutationObserver(fit); mo.observe(word, { childList: true, subtree: true, characterData: true }); fit()
  kit.onReset(() => mo.disconnect())
})
const write = (o: WriteOpts): Step => styled('sd-wr', 'writeLevel', S.writeLevel(o))

/* ═════════ Сборка фразы: кто + сказал + слова с хвостиком ═════════ */
Object.assign(kit.CAP, { st_who: 'кто', st_said: 'что сделал', st_words: 'слова', st_to: 'кому', st_ask: 'попроси', st_when: 'когда', st_mine: 'мои слова' })
const chat = () => kit.chatEl('Кот', 'записывает новости двора', 'კ')
const built = (o: Omit<NinoStepDef, 'slots'>): NinoStepDef => ({ slots: ['st_who', 'st_said', 'st_words'], ...o })
const SAY_STEPS: NinoStepDef[] = [
  built({ ask: ['ნინომ რა თქვა?', 'что сказала Нино?', 'q_nino'], pics: ['o_cold'], need: ['ნინომ', 'თქვა,', 'მცივაო'], tiles: [['ნინომ', 'st_who'], ['თქვა,', 'st_said'], ['მცივაო', 'st_words'], ['მცივა', 'st_words'], ['გცივა', 'st_words']],
    bad: { 'მცივა': `Без хвостика — будто холодно тебе. Чужим словам — ${ka('-ო')}`, 'გცივა': `${ka('გცივა')} — «тебе холодно». Нино говорила о себе` }, audio: 'p_cold', ru: 'Нино сказала: мне, мол, холодно' }),
  built({ ask: ['კატამ რა თქვა?', 'что сказал кот?', 'q_cat'], pics: ['o_hungry'], need: ['კატამ', 'თქვა,', 'მშიაო'], tiles: [['კატამ', 'st_who'], ['თქვა,', 'st_said'], ['მშიაო', 'st_words'], ['მშია', 'st_words'], ['მცივაო', 'st_words']],
    bad: { 'მშია': `Без хвостика — будто голоден ты. Чужим словам — ${ka('-ო')}`, 'მცივაო': '«Мне холодно», мол. А кот голоден' }, audio: 'p_hungry', ru: 'кот сказал: я, мол, голоден' }),
  built({ ask: ['ნინომ რა თქვა?', 'что сказала Нино?', 'q_nino'], pics: ['calendar'], slots: ['st_who', 'st_said', 'st_when', 'st_words'], need: ['ნინომ', 'თქვა,', 'ხვალ', 'მოვალო'], tiles: [['ნინომ', 'st_who'], ['თქვა,', 'st_said'], ['ხვალ', 'st_when'], ['ახლა', 'st_when'], ['მოვალო', 'st_words'], ['მოხვალ', 'st_words']],
    bad: { 'ახლა': `${ka('ახლა')} — «сейчас». На картинке — завтра`, 'მოხვალ': `${ka('მოხვალ')} — «ты придёшь». Слова Нино не трогаем: ${ka('მოვალ')} и хвостик` }, audio: 'p_tomorrow', ru: 'Нино сказала: завтра, мол, приду' } as NinoStepDef),
]
const TELL_SOON: NinoStepDef = { ask: ['ნინოს რა ვუთხრა?', 'что мне сказать Нино?', 'q_tell'], pics: ['soon'], slots: ['st_to', 'st_ask', 'st_when', 'st_mine'], need: ['ნინოს', 'უთხარი,', 'მალე', 'მოვალ-თქო'],
  tiles: [['ნინოს', 'st_to'], ['უთხარი,', 'st_ask'], ['მითხრა,', 'st_ask'], ['მალე', 'st_when'], ['მოვალ-თქო', 'st_mine'], ['მოვალო', 'st_mine']],
  bad: { 'მოვალო': `С ${ka('-ო')} это чужие слова. Свои отправляй с ${ka('-თქო')}`, 'მითხრა,': `${ka('მითხრა')} — «он сказал мне». Попроси кота: ${ka('უთხარი')}` }, audio: 'k_soon', ru: 'скажи Нино: я, мол, скоро приду' }
const TELL_STEPS: NinoStepDef[] = [
  { ask: ['ნინოს რა ვუთხრა?', 'что мне сказать Нино?', 'q_tell'], pics: ['late'], slots: ['st_to', 'st_ask', 'st_mine'], need: ['ნინოს', 'უთხარი,', 'მაგვიანდება-თქო'],
    tiles: [['ნინოს', 'st_to'], ['უთხარი,', 'st_ask'], ['ვუთხარი,', 'st_ask'], ['მაგვიანდება-თქო', 'st_mine'], ['მაგვიანდებაო', 'st_mine']], bad: { 'ვუთხარი,': `${ka('ვუთხარი')} — «я сказал ему». Попроси кота: ${ka('უთხარი')}`, 'მაგვიანდებაო': `С ${ka('-ო')} это чужие слова. Опаздываешь ты: ${ka('-თქო')}` }, audio: 'k_late', ru: 'скажи Нино: я, мол, опаздываю' },
  { ask: ['ნინოს რა ვუთხრა?', 'что мне сказать Нино?', 'q_tell'], pics: ['waiting'], slots: ['st_to', 'st_ask', 'st_mine'], need: ['ნინოს', 'უთხარი,', 'გელოდები-თქო'],
    tiles: [['ნინოს', 'st_to'], ['ბებიას', 'st_to'], ['უთხარი,', 'st_ask'], ['გელოდები-თქო', 'st_mine'], ['გელოდებიო', 'st_mine']], bad: { 'ბებიას': `${ka('ბებიას')} — бабушке. А ждёшь ты Нино`, 'გელოდებიო': `С ${ka('-ო')} это чужие слова. Ждёшь ты: ${ka('-თქო')}` }, audio: 'k_wait', ru: 'скажи Нино: я, мол, тебя жду' },
]

/* ═════════ Переписка «Кто что сказал» (урок 14) ═════════ */
const LETTER = ['r_called', 'p_evening', 'm_he_soon', 'p_bread', 't_fish', 'k_late', 't_home', 'r_secret'].map((k) => [DATA.PHRASES[k].ka, k === 'm_he_soon' ? 'Я ей сказал: скоро, мол, приду.' : DATA.PHRASES[k].ru, k] as [string, string, string])
const LETTER_QS: [string, boolean][] = [['Бабушка зовёт вечером', true], ['Хлеб просит купить Нино', false], ['Кот хочет хачапури', false], ['Опаздывает Нино', false], ['Нино дома', true]]

/* ═════════ «Пишу сам» и разбор ═════════ */
const RU: Record<string, string> = {
  'კატამ': 'кот', 'ნინომ': 'Нино', 'ბებიამ': 'бабушка', 'ბომბორამ': 'Бомбора', 'თქვა': 'сказал(а)', 'მითხრა': 'сказал(а) мне', 'მკითხა': 'спросил(а) меня', 'ამბობს': 'говорит', 'ამბობენ': 'говорят', 'რომ': 'что',
  'მშიაო': '«я голоден», мол', 'მცივაო': '«мне холодно», мол', 'მოვალო': '«приду», мол', 'მინდაო': '«хочу», мол', 'იყიდეო': '«купи», мол', 'მოდიო': '«приходи», мол', 'ხარო': '«ты», мол', 'ვარო': '«я», мол', 'ვიციო': '«знаю», мол', 'გელოდებიო': '«жду тебя», мол', 'მაგვიანდებაო': '«опаздываю», мол', 'დამირეკეო': '«позвони», мол', 'დამეხმარეო': '«помоги», мол', 'დახურეო': '«закрой», мол', 'გააღეო': '«открой», мол',
  'შია': 'он голоден', 'სცივა': 'ему холодно', 'უნდა': 'он хочет', 'მოვა': 'он придёт', 'სახლშია': 'он дома', 'იცის': 'он знает', 'მიდის': 'он едет', 'იქნება': 'будет', 'არ': 'не', 'თევზი': 'рыба', 'ხაჭაპური': 'хачапури', 'პური': 'хлеб', 'კარი': 'дверь', 'ხვალ': 'завтра', 'მალე': 'скоро', 'ახლა': 'сейчас', 'საღამოს': 'вечером', 'სახლში': 'дома', 'სად': 'где', 'როგორ': 'как', 'წვიმა': 'дождь', 'ბათუმში': 'в Батуми', 'ნინო': 'Нино',
  'ნინოს': 'Нино (кому)', 'ბებიას': 'бабушке', 'უთხარი': 'скажи ему', 'ვუთხარი': 'я сказал ему', 'გითხარი': 'я сказал тебе', 'ხომ': 'ведь', 'მაგვიანდება-თქო': '«опаздываю», мол', 'მოვალ-თქო': '«приду», мол', 'გელოდები-თქო': '«жду тебя», мол', 'მიყვარხარ-თქო': '«люблю тебя», мол', 'მინდა-მეთქი': '«хочу», мол', 'მოვალ-მეთქი': '«приду», мол', 'არა-მეთქი': '«нет», мол',
  'მაგვიანდებათქო': '«опаздываю», мол', 'მოვალთქო': '«приду», мол', 'გელოდებითქო': '«жду тебя», мол', 'მიყვარხართქო': '«люблю тебя», мол', 'მინდამეთქი': '«хочу», мол', 'მოვალმეთქი': '«приду», мол', 'არამეთქი': '«нет», мол',
  'მშია': 'я голоден', 'მცივა': 'мне холодно', 'მინდა': 'я хочу', 'მოვალ': 'я приду', 'ვარ': 'я (есть)', 'ვიცი': 'я знаю', 'სვანეთში': 'в Сванети', 'რვა': 'восемь', 'სამ': 'три', 'საათზე': 'в … часов',
}
const VERBS = ['თქვა', 'მითხრა', 'მკითხა', 'ამბობს', 'ამბობენ', 'უთხარი', 'ვუთხარი', 'გითხარი']
/** «Я» после რომ → «он»: самая частая ошибка пересказа. */
const TO_HE: Record<string, string> = { 'მშია': 'შია', 'მცივა': 'სცივა', 'მინდა': 'უნდა', 'მოვალ': 'მოვა', 'ვიცი': 'იცის', 'ვარ': 'არის' }
const TAILED = /(თქო|მეთქი|ო)$/, isTailed = (w: string) => TAILED.test(w) && !['რომ'].includes(w)
/** Где в пересказе რომ: «сказал, что…». В «потому что» и «чтобы» до него нет «сказал» — там правила пересказа молчат. */
const saidThat = (words: string[]) => { const i = words.indexOf('რომ'); return words.slice(0, i < 0 ? 0 : i).some((w) => VERBS.includes(w)) ? i : -1 }
const RULES: ReviewRules = {
  verbs: VERBS, ru: RU, soft: true,
  verbsHint: `Не хватает «сказал»: ${ka('თქვა')}, ${ka('მითხრა')}, ${ka('უთხარი')}…`,
  topics: { rom: '«Рассказчик» (урок 6)', tail: '«Слово попугая» (урок 1)' },
  praise: 'Двор всё понял: кто сказал, что сказал и кому.',
  checks: [
    // хвостик клеится к словам говорящего, а не к «он голоден»
    (words, out, fixes, topics) => {
      const j = words.indexOf('შიაო'); if (j < 0) return
      out[j] = '<s>შიაო</s> <ins>მშიაო</ins>'; fixes.push(`Хвостик — к его словам как есть: ${ka('მშია')} + ${ka('ო')}`); topics.add('tail')
    },
    // რომ и хвостик вместе не бывают
    (words, out, fixes, topics) => {
      const i = saidThat(words); if (i < 0) return
      const j = words.findIndex((w, n) => n > i && isTailed(w)); if (j < 0) return
      const he = TO_HE[words[j].replace(/ო$/, '')]
      out[j] = `<s>${words[j]}</s>${he ? ` <ins>${he}</ins>` : ''}`; fixes.push(`${ka('რომ')} и хвостик вместе не бывают: выбери одно`); topics.add('rom')
    },
    // после რომ «я» становится «он»
    (words, out, fixes, topics) => {
      const i = saidThat(words); if (i < 0) return
      words.forEach((w, n) => { if (n > i && TO_HE[w]) { out[n] = `<s>${w}</s> <ins>${TO_HE[w]}</ins>`; fixes.push(`После ${ka('რომ')} — «он», а не «я»: ${ka(TO_HE[w])}`); topics.add('rom') } })
    },
    // чужие слова без хвостика и без რომ
    (words, out, fixes, topics) => {
      if (fixes.length) return
      const i = words.findIndex((w) => ['თქვა', 'მითხრა', 'მკითხა'].includes(w))
      if (i < 0 || words.includes('რომ') || i === words.length - 1 || words.slice(i + 1).some(isTailed)) return
      out[words.length - 1] += '<ins>ო</ins>'; fixes.push(`Чужие слова — с хвостиком ${ka('-ო')}, иначе решат, что это ты`); topics.add('tail')
    },
  ],
}
/* ═════════ Разговоры (10, 15): свои вопросы и по одному из «Ни разу не был» и «Потому что» ═════════ */
/** Переводы слов чужих вопросов по порядку: слова ответа, потом ловушки. */
const NEVER_RU: Record<string, string[]> = {
  q_ever: ['в Сванети', 'никогда', 'я бывал', 'ты бывал', 'он, оказывается, был', 'я был'],
  q_khink: ['хинкали', 'никогда', 'я ел', 'ты ел', 'он ел', 'я съел'],
  q_sea: ['много раз', 'я видел', 'ты видел', 'он видел', 'я увидел'],
  q_kub: ['ещё', 'не', 'я пробовал', 'ты пробовал', 'я бывал'],
  q_where: ['в Тбилиси', 'много раз', 'я бывал', 'ты бывал', 'ни разу'],
}
// у двух вопросов «Почему?» одна запись, поэтому здесь порядок вопросов, а не ключ
const WHY_RU = [
  ['потому', 'что', 'мне жарко', 'поэтому', 'мне холодно'],
  ['чтобы', 'с грузинами', 'поговорить', 'поэтому', 'выучить'],
  ['эта', 'дверь', 'заперта', 'умный', 'ты (есть)'],
  ['куртку', 'надень', 'окно', 'я открыл'],
]
const OLD_QS = [...NEVER.QUESTIONS, ...WHY.QUESTIONS]
/** Разбор видит слова без запятых — и вопросы проверяем в таком же виде. */
const bareQ = (q: TrapQuestion): TrapQuestion => { const cut = (a: string[] = []) => a.flatMap((w) => w.split(/[\s,]+/).filter(Boolean)); return { ka: q.ka, answer: cut(q.answer), traps: cut(q.traps) } }
export const TALK_QS = [...DATA.QUESTIONS, ...OLD_QS].map(bareQ)
// «много раз увидел» тоже говорят (так же решено в «Ни разу не был»)
export const FINE = ['ვნახე']
const bareRu = (ru: Record<string, string>) => Object.fromEntries(Object.entries(ru).map(([w, t]) => [w.replace(/,/g, ''), t]))
export const TALK_RULES: ReviewRules = {
  ...RULES,
  ru: { ...bareRu(Object.assign({}, questionRu(NEVER.QUESTIONS, NEVER_RU), ...WHY.QUESTIONS.map((q, i) => questionRu([q], { [q.audio!]: WHY_RU[i] })))), 'ვთქვი': 'я сказал', 'შიაო': '«он голоден», мол', 'გითხრა': 'сказал тебе', 'იყიდა': 'он купил', 'არაო': '«нет», мол', ...RU },
  verbs: [...VERBS, ...OLD_QS.flatMap((q) => q.answer.slice(-1))],
  verbsHint: 'Не хватает главного слова — посмотри ещё раз на вопрос.',
  checks: [
    // «купил» вместо «купи»: один хвостик тут не поможет
    (words, out, fixes, topics) => {
      const j = words.indexOf('იყიდა'); if (j < 1 || words.includes('იყიდეო')) return
      out[j] = '<s>იყიდა</s> <ins>იყიდეო</ins>'; fixes.push(`Бабушка просила «купи» — её слова как есть: ${ka('იყიდეო')}`); topics.add('tail')
    },
    ...RULES.checks!, trapCheck(TALK_QS, { fine: FINE }),
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
const said = (k: string) => ({ ka: DATA.PHRASES[k].ka, ru: ruOf(k), a: k })
const O_ENDS = ['აო', 'ლო', 'ეო', 'იო', 'რო']
// на клавиатуре набора нет чёрточки: -თქო и -მეთქი пишутся слитно и засчитываются
export const WRITES: Record<string, WriteOpts> = {
  windows: {
    topic: 'Кто что сказал во дворе', ask: said('q_cat'), pics: ['i_hungry', 'o_cold', 'calendar'], min: 2,
    need: [{ label: 'сказал: თქვა', hasAny: ['თქვა', 'მითხრა'] }, { label: 'хвостик -ო', endsWith: O_ENDS, count: 2 }],
    rules: rules(['კატამ თქვა მშიაო', 'ნინომ თქვა ხვალ მოვალო']), bank: ['კატამ', 'ნინომ', 'თქვა', 'მშიაო', 'მცივაო', 'ხვალ', 'მოვალო', 'თევზი', 'მინდაო'],
  },
  retell: {
    topic: 'Перескажи своими словами, что было во дворе', ask: said('q_nino'), pics: ['i_hungry', 'blanket', 'calendar'], min: 3,
    need: [{ label: 'сказал: თქვა', hasAny: ['თქვა', 'ამბობს', 'ამბობენ'] }, { label: 'что: რომ', hasAny: ['რომ'] }, { label: '«он», а не «я»', forms: ['შია', 'უნდა', 'სცივა', 'მოვა', 'იცის', 'სახლშია'], count: 2 }],
    rules: rules(['კატამ თქვა რომ შია', 'ნინომ თქვა რომ სცივა', 'ნინომ თქვა რომ ხვალ მოვა']), bank: ['კატამ', 'ნინომ', 'თქვა', 'რომ', 'შია', 'სცივა', 'უნდა', 'მოვა', 'თევზი', 'ხვალ'], fold: true,
  },
  secret: {
    topic: 'Передай через кота и пожалуйся', ask: said('q_tell'), pics: ['late', 'i_told_you', 'bread'], min: 4,
    need: [{ label: 'скажи: უთხარი … თქო', hasAny: ['უთხარი'] }, { label: 'хвостик თქო', endsWith: ['თქო'] }, { label: 'я же говорил … მეთქი', endsWith: ['მეთქი'] }, { label: 'чужие слова -ო', endsWith: O_ENDS }],
    rules: rules(['ნინოს უთხარი მაგვიანდებათქო', 'ვუთხარი არ მინდამეთქი', 'ბებიამ მითხრა პური იყიდეო', 'კატამ თქვა რომ შია']),
  },
  rumours: {
    topic: 'Слухи дня: кто что сказал', ask: said('q_nino'), pics: ['rumour', 'rain', 'o_cold'], min: 4,
    need: [{ label: 'говорят: ამბობენ', hasAny: ['ამბობენ'] }, { label: 'что: რომ', hasAny: ['რომ'] }, { label: 'хвостик -ო', endsWith: O_ENDS }, { label: 'თქო или მეთქი', endsWith: ['თქო', 'მეთქი'] }],
    rules: rules(['ამბობენ რომ ხვალ წვიმა იქნება', 'ნინომ თქვა მცივაო', 'ბებიამ მითხრა საღამოს მოდიო', 'ვუთხარი მალე მოვალმეთქი']),
  },
}

/* ═════════ Разминки на механиках соседей; запасной шаг — если чужая механика не загрузилась ═════════ */
const spare = (keys: string[]) => S.bubbleRounds({ pool: keys, n: 3, rounds: 3, listen: true, hint: false })
const WARM = {
  scratch: () => recall.use('say-never.scratchLevel', { places: 3, treasures: 1, mode: 'geo' }, recall.random({ n: 1 })),
  never: () => recall.use('say-never.neverLevel', { rounds: 1, seats: 4, mode: 'pour' }, recall.random({ n: 1 })),
  torch: () => recall.use('say-turns-out.torchLevel', { rounds: 1, mode: 'find', traps: 3, cases: ['cheese_cat', 'milk_cat', 'fish_cat', 'cake_gran'] }, spare(['mshiao', 'mindao', 'mcivao', 'movalo', 'iqideo'])),
  camera: () => recall.use('say-turns-out.cameraLevel', { rounds: 2, mode: 'stick' }, spare(['mitkhra', 'mkitkha', 'ambobs', 'ambobent', 'mova'])),
}

/* ═════════ Уроки: три части по пять ═════════ */
/** Условие вопроса (в скобках перевода) видно сразу: на голое «Почему?» и «мне холодно» — честный ответ, а поправим мы его по условию. */
export const askQ = (q: QuestionData, audio = q.audio): TalkQ => {
  const [, ask, why] = /^(.*?)\s*\((.+)\)\??$/.exec(q.ru) ?? [, q.ru, q.audio === 'martla' ? 'кот опять у торта: ты же говорил — нет' : '']
  return { ka: q.ka, q: ask!, audio, words: [...q.answer, ...(q.traps ?? [])], ...(why ? { note: why[0].toUpperCase() + why.slice(1) } : {}) }
}
const talkQ = (k: string): TalkQ => askQ(DATA.QUESTIONS.find((x) => x.audio === k)!)
const gossipPart = (o: Omit<GossipOpts, 'lbl'>): Part => P.of('gossipLevel', gossipLevel, o as GossipOpts)
const phonePart = (o: Omit<PhoneOpts, 'lbl'>): Part => P.of('phoneLevel', phoneLevel, o as PhoneOpts)
const T7 = ['hungry', 'cold', 'tomorrow', 'fish', 'nofish', 'home', 'dontknow']

const PLAN: LessonFactory[] = [
  // ── Часть I. Слово в слово ──
  () => ({ act: 0, title: 'Слово попугая', sub: 'მშიაო', levels: [
    { review: true, name: 'Из «Ни разу не был»: скретч-карта', run: WARM.scratch() },
    { name: 'Мультик: попугай', run: toon(EP_PARROT) },
    { name: 'Сказал; «я голоден», мол', run: learn(['tqva', 'mshiao']) },
    { name: 'Передай попугаю', run: gossip({ rounds: 3, to: 'parrot', pool: ['hungry', 'home', 'cold'], ru: true, hint: true }) },
    { name: 'Говорит сам или передают', run: S.sortRounds({ cards: selfCards(6), zones: SELF_ZONES, intro: 'Сам — влево, передают — вправо' }) },
  ], end: { big: 'მშიაო', text: 'Хвостик -ო: «это не я, это он сказал». Сами слова не меняются.', items: [...kit.items(['tqva', 'mshiao']), ['p_hungry', 'კატამ თქვა, მშიაო', 'кот сказал: я, мол, голоден', 'i_hungry']] } }),

  () => ({ act: 0, title: 'Кот говорит', sub: 'მინდაო', levels: [
    { review: true, name: 'Из «Кафе»: заказ', run: recall.cityFood.counter() },
    { name: 'История «Кот говорит»', run: S.storyListen(STORY.catsays, 1, STORY_QS.catsays[1]!) },
    { name: '«Хочу», мол; «не хочу», мол', run: learn(['mindao', 'ar_mindao']) },
    { name: 'Передай попугаю, чего хочет кот', run: gossip({ rounds: 3, to: 'parrot', pool: ['fish', 'nofish', 'khach', 'hungry'] }) },
    { name: 'На слух: сам или передают', run: S.bubbleRounds({ pool: ['mshiao', 'mindao', 'mshia', 'ar_mindao'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'მინდაო', text: '«Хочу», мол — მინდაო, «не хочу», мол — არ მინდაო.', items: kit.items(['mindao', 'ar_mindao']) } }),

  () => ({ act: 0, title: 'Консервный телефон', sub: 'მოვალო', levels: [
    { review: true, name: 'Из «Завтра»: план недели', run: recall.plansTomorrow.week() },
    { name: 'Мультик: консервный телефон', run: toon(EP_CANS) },
    { name: '«Приду», мол; «мне холодно», мол', run: learn(['movalo', 'mcivao']) },
    { name: 'Испорченный телефон', run: phone({ rounds: 2, chain: 3, pool: ['tomorrow', 'fish', 'bread'], ru: true, hint: true }) },
    { name: 'Кто что сказал', run: kit.mix(SAY_STEPS.map((s, i) => P.nino({ ...s, guide: i === 0 }, chat()))) },
  ], end: { big: 'მოვალო', text: '«Приду», мол — მოვალო. Прищепка — на последнее слово.', items: kit.items(['movalo', 'mcivao']) } }),

  () => ({ act: 0, title: 'Купи хлеб, мол', sub: 'იყიდეო', levels: [
    { review: true, name: 'Из «Просьб»: список дел', run: recall.plansRequests.queue() },
    { name: 'Сказал мне; «купи», мол', run: learn(['mitkhra', 'iqideo']) },
    { name: 'Передай просьбу', run: gossip({ rounds: 4, to: 'parrot', pool: ['bread', 'evening', 'call', 'help', 'close', 'open'] }) },
    { name: 'Кто что передал', run: S.pairsLevel(['w_bread', 'w_tomorrow', 'w_cold']) },
    { name: 'Пишу сам: кто что сказал', run: write(WRITES.windows) },
  ], end: { big: 'პური იყიდეო', text: 'Просьбу передаём так же: слова не трогаем, в конце -ო.', items: kit.items(['mitkhra', 'iqideo', 'w_bread']) } }),

  () => ({ act: 0, title: 'Звонок бабушки', sub: 'მკითხა', levels: [
    { review: true, name: 'Из «Оказывается»: фонарик', run: WARM.torch() },
    { name: 'Спросил меня', run: learn(['mkitkha', 'mitkhra']) },
    { name: 'Телефон: слушай с умом', run: phone({ rounds: 3, chain: 3, listens: 3, pool: ['three', 'bread', 'where', 'close', 'call', 'nofish'] }) },
    { name: 'История «Звонок бабушки»', run: S.storyListen(STORY.call, 2, STORY_QS.call[2]!) },
    { name: 'Весь двор на связи', run: kit.mix([gossipPart({ rounds: 1, to: 'parrot', pool: ['how', 'where'] }), P.bubble({ pool: ['mkitkha', 'mitkhra', 'iqideo', 'movalo'], listen: true }), gossipPart({ rounds: 1, to: 'parrot', pool: ['evening', 'late', 'wait'] }), recall.random()]) },
  ], end: { big: 'როგორ ხარო', text: 'Спросил меня — მკითხა. И вопрос тоже слово в слово: როგორ ხარო.', items: kit.items(['mkitkha', 'mitkhra']) } }),

  // ── Часть II. Своими словами ──
  () => ({ act: 1, title: 'Рассказчик', sub: 'რომ', levels: [
    { review: true, name: 'Из «Потому что»: спор с котом', run: recall.ifWhy.argue() },
    { name: 'Мультик: рассказчик', run: toon(EP_TELLER) },
    { name: 'Что; говорит', run: learn(['rom', 'ambobs']) },
    { name: 'Расскажи своими словами', run: gossip({ rounds: 4, to: 'teller', pool: ['hungry', 'cold', 'tomorrow', 'fish'], ru: true, hint: true }) },
    { name: 'Попугай или рассказчик', run: S.sortRounds({ cards: howCards(6), zones: HOW_ZONES, intro: 'Слово в слово — влево, своими словами — вправо' }) },
  ], end: { big: 'კატამ თქვა, რომ შია', text: 'После რომ «я» становится «он»: მშია → შია, მოვალ → მოვა.', items: kit.items(['rom', 'ambobs', 'mova']) } }),

  () => ({ act: 1, title: 'Завтра или сейчас?', sub: 'მეზობელი', levels: [
    { review: true, name: 'Из «Ни разу не был»: веранда', run: WARM.never() },
    { name: 'Сосед; он придёт', run: learn(['mezobeli', 'mova']) },
    { name: 'История «Испорченный телефон»', run: S.storyListen(STORY.broken, 3, STORY_QS.broken[3]!) },
    { name: 'Телефон: кто-то говорит через რომ', run: phone({ rounds: 3, chain: 4, listens: 3, retell: true, pool: ['tomorrow', 'fish', 'nofish', 'wait'] }) },
    { name: 'Кто придёт: на слух', run: S.bubbleRounds({ pool: ['moval', 'movalo', 'mova'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Сам, попугай или рассказчик?' }) },
  ], end: { big: 'ხვალ მოვა', text: 'მოვალო и რომ მოვა — разные слова об одном и том же: придёт завтра.', items: kit.items(['mezobeli', 'moval', 'movalo', 'mova']) } }),

  () => ({ act: 1, title: 'Попугай и рассказчик', sub: 'თუთიყუში', levels: [
    { review: true, name: 'Из «Дороги»: поезд', run: recall.beforeRoad.train() },
    { name: 'Попугай', run: learn(['tutiqushi', 'ambobs']) },
    { name: 'Одна новость — двум соседям', run: gossip({ rounds: 5, to: 'both', pool: T7, hint: true }) },
    { name: 'Попугай — рассказчик', run: S.pairsLevel(['w_fish_p', 'w_fish_t', 'w_home_p', 'w_home_t']) },
    { name: 'Телефон: не поймай честного', run: phone({ rounds: 2, chain: 4, listens: 3, retell: true, pool: ['nofish', 'tomorrow', 'fish'] }) },
  ], end: { big: 'თუთიყუში', text: 'Попугай: მინდაო. Рассказчик: რომ უნდა. Вместе не бывает.', items: kit.items(['tutiqushi', 'w_fish_p', 'w_fish_t']) } }),

  () => ({ act: 1, title: 'Говорят, что…', sub: 'ამბობენ', levels: [
    { review: true, name: 'Из «Если…»: прогноз', run: recall.ifThen.forecast() },
    { name: 'Говорят', run: learn(['ambobent', 'w_rain']) },
    { name: 'История «Испорченный телефон»: по порядку', run: S.storyListen(STORY.broken, 4, STORY_QS.broken[4]!) },
    { name: 'Рассказчику — на слух', run: gossip({ rounds: 3, to: 'teller', hear: true, pool: T7 }) },
    { name: 'Пишу сам: пересказ', run: write(WRITES.retell) },
  ], end: { big: 'ამბობენ, რომ…', text: 'Не знаешь, кто сказал? Говорят — ამბობენ, რომ…', items: kit.items(['ambobent', 'w_rain']) } }),

  (ctx) => {
    kit.talkGame({
      title: 'Весь двор на проводе', sub: ctx.sub, who: 'не верит ни слову', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Рассказчик: разминка', run: gossip({ rounds: 2, to: 'teller', pool: T7 }) },
        { name: 'Телефон: пять соседей', run: phone({ rounds: 4, chain: 5, listens: 3, retell: true }) },
        { name: 'Новости вперемешку', run: kit.mix([gossipPart({ rounds: 2, to: 'both', pool: T7 }), P.sort(() => howCards(2), HOW_ZONES), recall.random()]) },
      ],
      qs: ['q_cat', 'q_nino', 'q_granny'].map(talkQ),
    })
  },

  // ── Часть III. Скажи ему, что я… ──
  () => ({ act: 2, title: 'Скажи ей, что я…', sub: 'უთხარი', levels: [
    { review: true, name: 'Из «Оказывается»: камера', run: WARM.camera() },
    { name: 'Мультик: поручение коту', run: toon(EP_CARRY) },
    { name: 'Скажи ему; правда?', run: learn(['utkhari', 'martla']) },
    { name: 'Отправь кота с поручением', run: gossip({ rounds: 4, to: 'cat', hint: true }) },
    { name: 'Кот переспрашивает', run: S.ninoStep({ ...TELL_SOON, guide: true }, chat()) },
  ], end: { big: 'მალე მოვალ-თქო', text: 'Мои слова понесёшь ты — хвостик -თქო. Скажи ему — უთხარი.', items: [...kit.items(['utkhari']), ['k_soon', 'ნინოს უთხარი, მალე მოვალ-თქო', 'скажи Нино: я, мол, скоро приду', 'soon']] } }),

  () => ({ act: 2, title: 'Кот-курьер', sub: 'მაგვიანდება', levels: [
    { review: true, name: 'Из «Дороги»: доведи до дома', run: recall.plansDirections.flick() },
    { name: 'Опаздываю; жду тебя', run: learn(['maguiandeba', 'gelodebi']) },
    { name: 'История «Передай Нино»', run: S.storyListen(STORY.courier, 5, STORY_QS.courier[5]!) },
    { name: 'Телефон: кто добавил про еду?', run: phone({ rounds: 3, chain: 4, listens: 2, retell: true, pool: ['cake', 'bread', 'nofish', 'fish'] }) },
    { name: 'Поручение коту', run: kit.mix(TELL_STEPS.map((s) => P.nino(s, chat()))) },
  ], end: { big: 'მაგვიანდება-თქო', text: 'Опаздываю — მაგვიანდება, жду тебя — გელოდები.', items: kit.items(['maguiandeba', 'gelodebi', 'w_late']) } }),

  () => ({ act: 2, title: 'Я же сказал!', sub: 'გითხარი', levels: [
    { review: true, name: 'Из «И вдруг…»: почини и пойми', run: recall.beforeSuddenly.stretch() },
    { name: 'Мультик: в третий раз', run: toon(EP_THIRDTIME) },
    { name: 'Я сказал ему; я сказал тебе', run: learn(['vutkhari', 'gitkhari']) },
    { name: 'Три хвостика', run: gossip({ rounds: 5, to: 'parrot', tails: 3, hint: true }) },
    { name: 'Чужие слова или мои', run: S.sortRounds({ cards: mineCards(6), zones: MINE_ZONES, intro: 'Чужие — влево, мои — вправо' }) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'არა-მეთქი!', text: 'Повторяю свои слова сам — -მეთქი. Кот наконец слез со стола.', items: kit.items(['vutkhari', 'gitkhari', 'w_no']) } }),

  () => ({ act: 2, title: 'Кто что сказал', sub: 'არავის უთხრა!', levels: [
    { review: true, name: 'Телефон: разминка', run: phone({ rounds: 1, chain: 3, listens: 2, retell: true }) },
    { name: 'Переписка «Кто что сказал»', run: S.readLevel({ title: 'Кто что сказал', text: LETTER, qs: LETTER_QS }) },
    { name: 'Слова — кто передал', run: S.pairsLevel(['w_bread', 'w_late', 'w_no', 'w_home_t']) },
    { name: 'Пишу сам: через кота', run: write(WRITES.secret) },
  ], end: { big: 'არავის უთხრა!', text: 'Никому не говори! Переписка лежит в папке «Секретно».', items: [...kit.items(['w_late', 'w_no']), ['r_secret', 'არავის უთხრა!', 'никому не говори!', 'note']] } }),

  // ── Урок 15. Финал ──
  (ctx) => {
    kit.talkGame({
      title: 'Слухи во дворе', sub: ctx.sub, who: 'собирает слухи', ka: true, kbd: 'ka', qs: kit.shuffle([...DATA.QUESTIONS.map((q) => talkQ(q.audio!)), ...pastQs()]),
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE(), can: CAN, rules: TALK_RULES,
    })
  },
]
/** Два вопроса из прошлого: по одному из финалов «Ни разу не был» и «Потому что». */
function pastQs(): TalkQ[] {
  const of = (d: typeof WHY) => kit.shuffle([...d.QUESTIONS]).map((q) => askQ(q, q.audio && `${d.id}:${q.audio}`))
  return [...of(NEVER).slice(0, 1), ...of(WHY).slice(0, 1)]
}
const FINAL_PRE = (): Level[] => [
  { review: true, name: 'Телефон: два шутника', run: kit.mix([phonePart({ rounds: 1, chain: 5, listens: 2, retell: true }), phonePart({ rounds: 1, chain: 5, listens: 3, double: true }), phonePart({ rounds: 1, chain: 5, listens: 2, retell: true })]) },
  { name: 'Корзинка едет сама', run: gossip({ rounds: 6, to: 'both', tails: 3, hear: true, speed: 20, pool: T7 }) },
  { name: 'История «Слухи во дворе»', run: S.storyListen(STORY.rumours, 5, STORY_QS.rumours[5]!) },
  { name: 'Пишу сам: слухи дня', run: write(WRITES.rumours) },
]
const CAN = ['передам чужие слова слово в слово: …-ო', 'перескажу своими словами: თქვა, რომ…', 'попрошу передать мои: უთხარი, …-თქო', 'напомню «я же говорил!»: ხომ გითხარი, …-მეთქი']

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 3.4). */
export const ADDS: number[] = [3, 1, 2, 2, 1, 2, 1, 1, 1, 1, 2, 2, 3, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
