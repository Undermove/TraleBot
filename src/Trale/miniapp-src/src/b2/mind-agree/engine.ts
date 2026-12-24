// Модуль «Согласен, но…» (mind-agree) — план B2, step-3, раздел 1. Грузится лениво, когда ученик открывает урок.
// Сюжет: вечер во дворе за длинным столом. С котом тянут канат: согласись («верно, море красивое»), канат провис — и дёргай
// словом «но» (ropeLevel). За столом кипит чайник: правду надо сказать так, чтобы гости не разбежались и чтобы не
// завалили добавкой (coolLevel). Гирлянда над двором разгорается от урока к уроку. Правила без терминов: «сначала
// согласись, потом скажи своё», «одно слово впереди — и чайник не свистит», «что предпочитаю + მირჩევნია».
// Грузинский — копией из таблицы 1.11 плана (material.json рядом).
import { createKit, questionRu, trapCheck } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, Part, ReviewRules, SortCard, Step, TalkQ, TrapQuestion, WriteOpts } from '../../lessonkit'
import type { QuestionData } from '../../lessonkit/data'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { CoolOpts, RopeOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, recall } = kit
const ropeLevel = MECHANICS.ropeLevel(kit), coolLevel = MECHANICS.coolLevel(kit)
const rope = (o: RopeOpts): Step => S.of('ropeLevel', ropeLevel, o)
const cool = (o: CoolOpts): Step => S.of('coolLevel', coolLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ Мультики-правила: ученик сам двигает сюжет, фраза склеивается на глазах ═════════ */
const EP_BUT: EpisodeDef = {
  title: 'Поддайся и дёрни', cat: { x: 80 }, props: [
    { id: 'tense', ic: 'rope_tense', x: 53, y: 6, w: 152 }, { id: 'slack', ic: 'rope_slack', x: 53, y: 2, w: 152, off: true }, { id: 'splash', ic: 'splash', x: 57, y: 6, w: 86, off: true }],
  async run(a) {
    a.at(15); a.mood('think')
    a.catSay('ზღვა ლამაზია'); a.word('ზღვა ლამაზია', 'море красивое'); await a.wait(1500)
    await a.tap('tense', 'Кот хвалит море. Дёрни канат!')
    a.fx('tense', 'shake'); a.note('Не едет! Кот упёрся. А если сначала согласиться?'); await a.wait(2200); a.unnote(); a.catHush()
    await a.prefix({ add: 'მართალია,', to: 'მართალია, ზღვა ლამაზია', toRu: 'верно, море красивое', toA: 'g_sea', space: true, choice: ['მართალია,', 'მაგრამ'], drag: `Согласись: прилепи ${ka('მართალია')} — «верно»`,
      why: { 'მაგრამ': `${ka('მაგრამ')} — это «но». Сначала согласись` } })
    a.gone('tense'); a.show('slack'); a.cat('cheer'); a.note('Канат провис: кот доволен и кланяется. Самое время!'); await a.wait(2200); a.unnote()
    await a.join({ left: 'მართალია, ზღვა ლამაზია,', right: 'იქ ბევრი ხალხია', glue: 'მაგრამ', to: 'მართალია, ზღვა ლამაზია, მაგრამ იქ ბევრი ხალხია', toRu: 'верно, море красивое, но там много народу', toA: 'ep_but', hint: `Дёргай словом ${ka('მაგრამ')} — «но»!` })
    a.gone('slack'); a.catMove(130); a.show('splash'); a.mood('cheer'); a.pose('jump'); await a.wait(700)
    a.note(`Бултых! ${ka('მართალია')} — сначала согласись, ${ka('მაგრამ')} — потом скажи своё.`); await a.wait(2800); a.unnote()
  },
}
const EP_SOFT: EpisodeDef = {
  title: 'Чайник кипит', cat: { x: 84 }, props: [{ id: 'calm', ic: 'kettle_calm', x: 54, y: 8, w: 78 }, { id: 'hot', ic: 'kettle_hot', x: 54, y: 8, w: 84, off: true }],
  async run(a) {
    a.at(15); a.mood('happy'); a.cat('happy'); a.catSay('სახლში თევზია', 'l_fish'); await a.wait(1700); a.catHush()
    await a.tap('calm', 'А рыбы дома нет. Нажми на чайник — Бомбора ответит')
    a.gone('calm'); a.show('hot'); a.word('შენ ცდები!', 'ты ошибаешься!', 'shen_tsdebi'); a.fx('hot', 'shake'); await a.wait(1700)
    a.note('Ой! Правда — а чайник вскипел, и кот обиделся.'); await a.wait(2200); a.unnote()
    a.word('ცდები', 'ты ошибаешься', 'e_tsdebi'); await a.wait(900)
    await a.prefix({ add: 'მგონი,', to: 'მგონი, ცდები', toRu: 'кажется, ты ошибаешься', toA: 'mgoni_tsdebi', space: true, choice: ['შენ', 'მგონი,'], drag: `Скажи мягче: поставь впереди ${ka('მგონი')} — «кажется»`,
      why: { 'შენ': `${ka('შენ')} — «ты»: опять закипит` } })
    a.gone('hot'); a.show('calm'); a.mood('cheer'); a.cat('cheer'); await a.wait(900)
    await a.join({ left: 'არ ვარ დარწმუნებული,', right: 'ეს კარგი იდეაა', glue: 'რომ', to: 'არ ვარ დარწმუნებული, რომ ეს კარგი იდეაა', toRu: 'я не уверен, что это хорошая идея', toA: 's_unsure', hint: `А теперь — про плохую идею. Склей словом ${ka('რომ')} — «что»` })
    a.note('Одно слово впереди — и чайник не свистит.'); a.pose('jump'); await a.wait(2600); a.unnote()
  },
}
const EP_VOTE: EpisodeDef = {
  title: 'Что лучше?', cat: { x: 90 }, props: [
    { id: 'tea', ic: 'tea', x: 53, y: 10, w: 60 }, { id: 'coffee', ic: 'coffee', x: 73, y: 10, w: 60 }, { id: 'paw', ic: 'paw', x: 63, y: 60, w: 46 }, { id: 'sea', ic: 'sea', x: 60, y: 10, w: 84, off: true }],
  async run(a) {
    a.at(18); a.mood('happy'); a.cat('happy')
    a.say('ჩაი თუ ყავა?', 'q_tea'); await a.wait(1600); a.hush()
    await a.drag('paw', 'tea', 'Чай или кофе? Поставь лапку на чай')
    a.place('paw', 53, 40); a.word('ჩაი მირჩევნია', 'я предпочитаю чай', 'tea_pref'); await a.wait(1800)
    a.note(`Что выбираю + ${ka('მირჩევნია')}. Конец не меняется.`); await a.wait(2400); a.unnote()
    a.gone('tea'); a.gone('coffee'); a.show('sea')
    await a.swap({ hint: `Теперь вместо чая — море. Нажми на фразу`, to: 'ზღვა მირჩევნია', toRu: 'я предпочитаю море', toA: 'sea_pref' })
    a.gone('sea'); a.show('tea'); a.show('coffee'); a.gone('paw')
    await a.tap('coffee', 'А кот? Покажи ему чашки')
    a.catMove(63); a.cat('cheer'); a.word('ორივე მომწონს', 'мне нравятся оба', 'c_both'); await a.wait(1800)
    a.mood('cheer'); a.pose('jump'); a.note(`Не можешь выбрать — ${ka('ორივე მომწონს')}.`); await a.wait(2400); a.unnote()
  },
}

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const ruOf = (k: string) => String((DATA.WORDS[k] ?? DATA.PHRASES[k]).ru), kaOf = (k: string) => (DATA.WORDS[k] ?? DATA.PHRASES[k]).ka
const cards = (l: string[], r: string[], n: number, why: (k: string, side: 'l' | 'r') => string): SortCard[] => kit.shuffle([...many(l, Math.ceil(n / 2)).map((k) => [k, 'l'] as const), ...many(r, Math.floor(n / 2)).map((k) => [k, 'r'] as const)])
  .map(([k, side]) => ({ frame: kaOf(k), ru: '', side, why: why(k, side), audio: k }))
const GIVE_ZONES = { l: { cap: 'согласился', ka: 'მართალია' }, r: { cap: 'возразил', ka: 'მაგრამ' } }
const giveCards = (n: number) => cards(['g_sea', 'g_cat', 'g_bus', 'g_village', 'srul_getankhmebi'], ['b_people', 'b_dog', 'b_train', 'b_air', 'ar_getankhmebi'], n, (k, s) => `«${ruOf(k)}» — ${s === 'l' ? 'согласие: канат провис' : 'это уже спор: рывок'}`)
const SOFT_ZONES = { l: { cap: 'резко', ka: 'შენ ცდები!' }, r: { cap: 'мягко', ka: 'მგონი, ცდები' } }
const softCards = (n: number) => cards(['h_sisulelea', 'h_tquilia', 'h_tsudi', 'h_sashinelia', 'shen_tsdebi'], ['mgoni_tsdebi', 'g_right', 'g_mesmis', 'mapatie'], n, (k, s) => `«${ruOf(k)}» — ${s === 'l' ? 'чайник вскипит' : 'чайник спокоен'}`)
const PICK_ZONES = { l: { cap: 'выбрал одно', ka: 'მირჩევნია' }, r: { cap: 'не выбрал', ka: 'ორივე' } }
const pickCards = (n: number) => cards(['tea_pref', 'sea_pref', 'mirchevnia', 'b_khach', 'b_cat'], ['orive', 'e_notlike', 'ar_var', 'srul_getankhmebi'], n, (k, s) => `«${ruOf(k)}» — ${s === 'l' ? 'выбор сделан' : 'ничего одного не выбрал'}`)

/** Шаг набора со своим классом на сцене; класс снимается, когда шаг сменился (кнопка «Дальше» — ещё часть шага). */
const styled = (cls: string, mech: string, run: Step): Step => Object.assign((s: HTMLElement, d: () => void) => { s.classList.add(cls); kit.onReset(() => s.classList.remove(cls)); run(s, d) }, { mech }) as Step
/** «Нажми — услышишь» с длинными фразами: плотная сетка 2×2. */
const learn = (keys: string[]): Step => styled('ma-learn', 'learnRow', S.learnRow(keys))

const toon = (def: EpisodeDef): Step => styled('ma-ep', 'episode', S.episode(def))

/* ═════════ Письмо Нино (урок 14) ═════════ */
const LETTER: [string, string, string][] = ['letter1', 'letter2', 'letter3', 'letter4', 'letter5', 'letter6', 'letter7', 'q_you'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k])
const LETTER_QS: [string, boolean][] = [['Бомбора любит море', true], ['Нино не хочет на море летом: там дорого', false], ['В горах чистый воздух', true], ['Кот согласен с Нино', false]]

/* ═════════ «Пишу сам» и разбор ═════════ */
const RU: Record<string, string> = {
  'ჩემი': 'моё', 'აზრით': 'по мнению', 'კატა': 'кошка', 'ძაღლი': 'собака', 'უფრო': 'более', 'ვიდრე': 'чем', 'ჭკვიანია': 'умная', 'ერთგულია': 'верная', 'მართალია': 'верно', 'მაგრამ': 'но', 'მე': 'я', 'მირჩევნია': 'предпочитаю',
  'სიმართლე': 'правду', 'გითხრა': 'сказать тебе', 'ცოტა': 'немного', 'მარილიანია': 'солёное', 'იდეა': 'идея', 'კარგია': 'хорошая', 'რესტორანში': 'в ресторан', 'წავიდეთ': 'пойдём', 'კაფეში': 'в кафе', 'გამარჯობა': 'привет', 'ნინო': 'Нино',
  'მართალი': 'прав', 'ხარ': 'ты (есть)', 'მთაში': 'в горах', 'სუფთა': 'чистый', 'ჰაერია': 'воздух', 'ზღვა': 'море', 'ჯერ': 'сначала', 'მერე': 'потом', 'ზღვაზე': 'на море', 'ხინკალი': 'хинкали', 'ხაჭაპური': 'хачапури', 'გემრიელია': 'вкусно',
  'ძვირია': 'дорого', 'იაფია': 'дёшево', 'ძალიან': 'очень', 'შენ': 'ты', 'რას': 'что', 'ფიქრობ': 'думаешь', 'მესმის': 'понимаю', 'გეთანხმები': 'согласен с тобой', 'სრულიად': 'полностью', 'არ': 'не', 'ვარ': 'я (есть)', 'დარწმუნებული': 'уверен',
  'მომწონს': 'мне нравится', 'ორივე': 'оба', 'კარგი': 'хорошая', 'იდეაა': 'идея (есть)', 'ლამაზია': 'красивое', 'უკეთესია': 'лучше', 'ცივა': 'холодно', 'ცხელა': 'жарко', 'იქ': 'там', 'ბევრი': 'много', 'ხალხია': 'народу', 'მგონი': 'кажется', 'ცდები': 'ошибаешься',
  'ერთი': 'одну', 'წუთით': 'минуту', 'მაპატიე': 'прости', 'სახლში': 'дома', 'მოვამზადოთ': 'приготовим', 'შევთანხმდით': 'договорились', 'ჩაი': 'чай', 'ყავა': 'кофе', 'ჯობია': 'лучше', 'დილით': 'утром', 'საღამოს': 'вечером', 'შეიძლება': 'может', 'მაშინ': 'тогда', 'თევზი': 'рыба',
}
const VERBS = ['ჭკვიანია', 'ერთგულია', 'მირჩევნია', 'მარილიანია', 'კარგია', 'წავიდეთ', 'გამარჯობა', 'ხარ', 'ჰაერია', 'გემრიელია', 'ძვირია', 'იაფია', 'ფიქრობ', 'მესმის', 'გეთანხმები', 'ვარ', 'მომწონს', 'იდეაა', 'ლამაზია', 'უკეთესია', 'ცივა', 'ცხელა', 'ხალხია', 'ცდები', 'მაპატიე', 'მოვამზადოთ', 'შევთანხმდით', 'ჯობია']
const HOT_WORDS = ['სისულელეა', 'ტყუილია', 'გაჩუმდი', 'საშინელია']
const RULES: ReviewRules = {
  verbs: VERBS, ru: RU, soft: true,
  verbsHint: 'Не хватает главного слова: умная, вкусно, предпочитаю, пойдём…',
  topics: { but: '«Верно, но…» (урок 3)' },
  praise: 'Согласился, возразил — и никто не обиделся.',
  checks: [
    // согласился, а своего мнения нет: მართალია без მაგრამ дальше
    (words, out, fixes, topics) => {
      const i = words.indexOf('მართალია')
      if (i < 0 || words.slice(i).includes('მაგრამ')) return
      out[out.length - 1] += ' <ins>მაგრამ…</ins>'; fixes.push(`Согласился — а своё мнение? Добавь ${ka('მაგრამ')} («но»)`); topics.add('but')
    },
    // не ошибка, а совет: «умнее — чем кто?» и «можно мягче»
    (words, out) => { if (words.includes('უფრო') && !words.includes('ვიდრე') && !words.includes('მაგრამ')) out.push(`<small class="ma-hintline">Можно добавить, чем кто: ${ka('ვიდრე')}</small>`) },
    (words, out) => { if (words.some((w) => HOT_WORDS.includes(w)) || (words[0] === 'შენ' && words[1] === 'ცდები')) out.push(`<small class="ma-hintline">Можно мягче: ${ka('მგონი, ცდები')}</small>`) },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
/* ═════════ Разговоры: вопросы урока 5 и финала ═════════ */
const MID_QS: QuestionData[] = [
  { ka: 'ზღვა თუ მთა?', ru: 'море или горы?', audio: 'q_sea', answer: ['ჩემი', 'აზრით,', 'ზღვა', 'უკეთესია'], traps: ['მთაში', 'მაგრამ'] },
  { ka: 'კატა თუ ძაღლი?', ru: 'кошка или собака?', audio: 'q_cat', answer: ['ჩემი', 'აზრით,', 'ძაღლი', 'უფრო', 'ერთგულია'], traps: ['კატა', 'ჭკვიანია'] },
  { ka: 'აქ ძალიან ცხელა', ru: 'здесь очень жарко (ты тоже так думаешь)', audio: 'l_hot', answer: ['სრულიად', 'გეთანხმები'], traps: ['არ', 'მაგრამ'] },
]
/** Разбор видит слова без запятых — и вопросы проверяем в таком же виде. */
const cut = (a: string[] = []) => a.map((w) => w.replace(/,/g, ''))
export const TALK_QS: (TrapQuestion & QuestionData)[] = [...MID_QS, ...DATA.QUESTIONS].map((q) => ({ ...q, answer: cut(q.answer), traps: cut(q.traps) }))
// это спор о вкусах: «в горах лучше», «кошка вернее», «собака умнее», «предпочитаю кофе» — такие же верные ответы
export const FINE = ['მთაში', 'კატა', 'ჭკვიანია', 'ყავა']
/** Переводы слов, которых нет в «Пишу сам», по порядку: слова ответа, потом ловушки. */
const TALK_RU: Record<string, string[]> = {
  q_tea: ['чай', 'предпочитаю', 'кофе', 'наоборот'],
  l_idea: ['не', 'я (есть)', 'уверен', 'думаю', 'прав'],
  q_where: ['в ресторан', 'пойдём', 'ресторан', 'прав'],
}
export const TALK_RULES: ReviewRules = { ...RULES, ru: { ...questionRu(TALK_QS, TALK_RU), ...RULES.ru }, verbs: [...VERBS, ...TALK_QS.map((q) => q.answer[q.answer.length - 1])], checks: [...RULES.checks!, trapCheck(TALK_QS, { fine: FINE })] }
/** Условие вопроса (в скобках перевода) видно сразу: по нему и поправляем. */
export const askQ = (q: QuestionData): TalkQ => {
  const [, ask, note] = /^(.*?)\s*\((.+)\)$/.exec(q.ru) ?? [, q.ru, '']
  return { ka: q.ka, q: ask!, audio: q.audio, words: [...q.answer, ...(q.traps ?? [])], ...(note ? { note: note[0].toUpperCase() + note.slice(1) } : {}) }
}
const YES = ['მართალია', 'მართალი', 'მესმის', 'გეთანხმები']
// образцы — без запятых: на клавиатуре набора их нет, разбор их и не требует
const said = (k: string) => ({ ka: DATA.PHRASES[k].ka, ru: ruOf(k), a: k })
export const WRITES: Record<string, WriteOpts> = {
  pets: {
    topic: 'Кот или собака? Поспорь мирно', ask: said('q_cat'), pics: ['cat_glasses', 'dog'], min: 2,
    need: [{ label: 'по-моему: ჩემი აზრით', hasAny: ['აზრით'] }, { label: 'уступи в одном: მართალია', hasAny: YES }, { label: 'но: მაგრამ', hasAny: ['მაგრამ'] }],
    rules: rules(['ჩემი აზრით კატა უფრო ჭკვიანია ვიდრე ძაღლი', 'მართალია ძაღლი უფრო ერთგულია მაგრამ მე კატა მირჩევნია']),
    bank: ['ჩემი', 'აზრით', 'მართალია', 'მაგრამ', 'კატა', 'ძაღლი', 'უფრო', 'ვიდრე', 'ჭკვიანია', 'ერთგულია', 'მირჩევნია'],
  },
  lunch: {
    topic: 'Бомбора дал солёный обед. Скажи честно и мягко', ask: said('l_lunch'), pics: ['soup_salt', 'honest', 'hungry_all'], min: 3,
    need: [{ label: 'мягкое начало: სიმართლე გითხრა', hasAny: ['სიმართლე', 'მგონი', 'მაპატიე', 'დარწმუნებული'] }, { label: 'что не так', hasAny: ['მარილიანია', 'მომწონს'] }, { label: 'предложи выход: წავიდეთ', hasAny: ['წავიდეთ', 'მოვამზადოთ'] }],
    rules: rules(['სიმართლე გითხრა ცოტა მარილიანია', 'მაგრამ იდეა კარგია', 'რესტორანში წავიდეთ']),
    bank: ['სიმართლე', 'გითხრა', 'ცოტა', 'მარილიანია', 'მაგრამ', 'იდეა', 'კარგია', 'რესტორანში', 'კაფეში', 'წავიდეთ'],
  },
  answer: {
    topic: 'Ответь Нино: море или горы?', ask: said('q_you'), pics: ['sea', 'mount', 'deal'], min: 3,
    need: [{ label: 'привет', hasAny: ['გამარჯობა'] }, { label: 'уступи: მართალი ხარ', hasAny: YES }, { label: 'выбор: მირჩევნია', hasAny: ['მირჩევნია', 'მომწონს', 'ჯობია'] }, { label: 'план: ჯერ… მერე…', hasAny: ['ჯერ', 'მერე', 'წავიდეთ'] }],
    rules: rules(['გამარჯობა ნინო', 'მართალი ხარ მთაში სუფთა ჰაერია მაგრამ ზღვა მირჩევნია', 'ჯერ მთაში წავიდეთ მერე ზღვაზე']),
    bank: ['გამარჯობა', 'ნინო', 'მართალი', 'ხარ', 'მთაში', 'სუფთა', 'ჰაერია', 'მაგრამ', 'ზღვა', 'მირჩევნია', 'ჯერ', 'მერე', 'ზღვაზე', 'წავიდეთ'], fold: true,
  },
  final: {
    topic: 'Хинкали или хачапури? Моё мнение', ask: said('q_khink'), pics: ['khinkali', 'khach', 'me_think'], min: 3,
    need: [{ label: 'твоё мнение: ჩემი აზრით', hasAny: ['აზრით', 'მგონი', 'მირჩევნია'] }, { label: 'уступи и скажи «но»', hasAny: ['მაგრამ'] }, { label: 'спроси друга: შენ რას ფიქრობ?', hasAny: ['ფიქრობ'] }],
    rules: rules(['ჩემი აზრით ხინკალი უფრო გემრიელია ვიდრე ხაჭაპური', 'მართალია ხინკალი ძვირია მაგრამ ძალიან გემრიელია', 'შენ რას ფიქრობ']),
  },
}

/** «Пишу сам»: на низких телефонах вопрос и чек-лист компактнее, чтобы клавиатура влезла целиком. */
const write = (o: WriteOpts): Step => styled('ma-wr', 'writeLevel', S.writeLevel(o))

/* ═════════ Уроки: три части по пять ═════════ */
const EARLY = ['sea', 'cat', 'khink', 'bus']
const COOL6 = ['fish_no', 'fish_yes', 'hot', 'soup_ok'], COOL7 = [...COOL6, 'sleep', 'bus'], COOL8 = [...COOL7, 'ice', 'talk', 'rest']

const PLAN: LessonFactory[] = [
  // ── Часть I. Согласен, но… ──
  () => ({ act: 0, title: 'По-моему', sub: 'ჩემი აზრით', levels: [
    { review: true, name: 'Из «Потому что»: спор с котом', run: recall.use('if-why.catArgueLevel', { rounds: 2, kinds: ['stance'], part: 1 }) },
    { name: 'По-моему, по-твоему', run: learn(['chemi_azrit', 'sheni_azrit', 'ras_pikrob', 'good_mine']) },
    { name: 'Канат: поддайся и дёрни', run: rope({ rounds: 3, mode: 'one', pool: EARLY, hint: true }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['chemi_azrit', 'sheni_azrit', 'ras_pikrob', 'good_mine'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
    { name: 'Канат: кот хочет реванш', run: rope({ rounds: 3, mode: 'one' }) },
  ], end: { big: 'ჩემი აზრით…', text: 'По-моему — ჩემი აზრით, а по-твоему? — შენი აზრით? Кот уже побывал в луже.', items: kit.items(['chemi_azrit', 'sheni_azrit', 'ras_pikrob']) } }),

  () => ({ act: 0, title: 'Согласен или нет', sub: 'გეთანხმები', levels: [
    { review: true, name: 'Канат: разминка', run: rope({ rounds: 2, mode: 'one', pool: EARLY }) },
    { name: 'Согласен и не согласен', run: learn(['getankhmebi', 'ar_getankhmebi', 'srul_getankhmebi', 'mets_ase']) },
    { name: 'Канат: а вдруг кот прав?', run: rope({ rounds: 3, mode: 'one', twist: true, hint: true }) },
    { name: 'История «Кот или собака»', run: S.storyListen(STORY.pets, 1, STORY_QS.pets[1]!) },
    { name: 'Найди пары', run: S.pairsLevel(['getankhmebi', 'ar_getankhmebi', 'srul_getankhmebi', 'mets_ase']) },
  ], end: { big: 'სრულიად გეთანხმები', text: 'Согласен — გეთანხმები, не согласен — არ გეთანხმები. Полностью согласен — სრულიად გეთანხმები.', items: kit.items(['getankhmebi', 'ar_getankhmebi', 'srul_getankhmebi']) } }),

  () => ({ act: 0, title: 'Верно, но…', sub: 'მართალია, მაგრამ', levels: [
    { review: true, name: 'Из «Что лучше?»: выше всех', run: recall.use('city-compare.towerLevel', { rounds: [{ ask: 'yvMaghali', cands: ['tw_2', 'tw_6', 'tw_4'], right: 'tw_6' }, { ask: 'uproDidi', cands: ['melon_s', 'melon_l'], right: 'melon_l' }] }) },
    { name: 'Мультик: поддайся и дёрни', run: toon(EP_BUT) },
    { name: 'Канат: по три плитки', run: rope({ rounds: 4, mode: 'pair', pool: ['sea', 'cat', 'bus', 'village'], hint: true }) },
    { name: 'Согласился или возразил', run: S.sortRounds({ cards: giveCards(6), zones: GIVE_ZONES, intro: 'Согласился — влево, возразил — вправо' }) },
    { name: 'Канат: сам, без подсказок', run: rope({ rounds: 3, mode: 'pair' }) },
  ], end: { big: 'მართალია, მაგრამ…', text: 'Сначала согласись: მართალია. Потом скажи своё: მაგრამ.', items: kit.items(['martalia_magram', 'martali_magram']) } }),

  () => ({ act: 0, title: 'Понимаю, но…', sub: 'მესმის, მაგრამ', levels: [
    { review: true, name: 'Из «Вчера»: что было', run: recall.pastYesterday.stamp() },
    { name: 'Понимаю, но; ты прав, но', run: learn(['mesmis_magram', 'martali_magram']) },
    { name: 'Канат: не согласись с котом случайно', run: rope({ rounds: 4, mode: 'pair', pool: ['mount', 'sea', 'cat', 'khink'] }) },
    { name: 'Спор по порядку', run: S.orderLevel({ keys: ['cat_smart', 'mesmis_magram', 'dog_loyal'], who: 'Нино', sub: 'рассказывает про спор' }) },
    { name: 'Пишу сам: кот или собака', run: write(WRITES.pets) },
  ], end: { big: 'მესმის, მაგრამ…', text: 'Понимаю, но — მესმის, მაგრამ. Ты прав, но — მართალი ხარ, მაგრამ.', items: kit.items(['mesmis_magram', 'martali_magram', 'dog_loyal']) } }),

  (ctx) => {
    kit.talkGame({
      title: 'Большой канат', sub: ctx.sub, who: 'судит спор', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Вспомни', run: recall.random() },
        { name: 'Канат на слух', run: rope({ rounds: 4, mode: 'ear', twist: true, hint: true }) },
        { name: 'История «Море или горы»', run: S.storyListen(STORY.seamount, 2, STORY_QS.seamount[2]!) },
        { name: 'Канат: у кота помощники', run: rope({ rounds: 4, mode: 'double' }) },
      ],
      qs: MID_QS.map(askQ),
    })
  },

  // ── Часть II. Помягче ──
  () => ({ act: 1, title: 'Чайник кипит', sub: 'მგონი, ცდები', levels: [
    { review: true, name: 'Канат: разминка', run: rope({ rounds: 2, mode: 'pair' }) },
    { name: 'Мультик: чайник кипит', run: toon(EP_SOFT) },
    { name: 'Остуди чайник', run: cool({ rounds: 4, mode: 'two', pool: COOL6, hint: true }) },
    { name: 'Резко или мягко', run: S.sortRounds({ cards: softCards(6), zones: SOFT_ZONES, intro: 'Резко — влево, мягко — вправо' }) },
    { name: 'Остуди чайник ещё раз', run: cool({ rounds: 2, mode: 'two', pool: COOL6 }) },
  ], end: { big: 'მგონი, ცდები', text: 'Кажется, ты ошибаешься — მგონი, ცდები. Одно слово впереди — и чайник не свистит.', items: kit.items(['mgoni_tsdebi', 'shen_tsdebi', 'mapatie']) } }),

  () => ({ act: 1, title: 'Я так не думаю', sub: 'მე ასე არ ვფიქრობ', levels: [
    { review: true, name: 'Из «Как ты?»: доброе слово', run: recall.use('like-feel.kindLevel', { rounds: 2, mode: 'pick' }) },
    { name: 'Я так не думаю, может, ты и прав', run: learn(['me_ase_ar', 'sheidzleba', 'mets_ase', 'mgoni_tsdebi']) },
    { name: 'Чайник: можно и перехвалить', run: cool({ rounds: 4, mode: 'three', pool: COOL7, hint: true }) },
    { name: 'История «Обед Бомборы»', run: S.storyListen(STORY.lunch, 3, STORY_QS.lunch[3]!) },
    { name: 'Поймай мягкую фразу', run: S.catchLevel({ pool: ['me_ase_ar', 'sheidzleba', 'mgoni_tsdebi', 'mets_ase', 'martali_magram'], rounds: 5, n: 3 }) },
  ], end: { big: 'მე ასე არ ვფიქრობ', text: 'Я так не думаю — მე ასე არ ვფიქრობ. Может, ты и прав — შეიძლება მართალი ხარ.', items: kit.items(['me_ase_ar', 'sheidzleba']) } }),

  () => ({ act: 1, title: 'Не уверен', sub: 'არ ვარ დარწმუნებული', levels: [
    { review: true, name: 'Из «Если…»: что надо сделать', run: recall.use('if-then.mustLevel', { rounds: 2, ask: 'must' }) },
    { name: 'Не уверен, минуту, прости', run: learn(['ar_var', 'erti_tsutit', 'mapatie', 'kargi_ideaa']) },
    { name: 'Чайник: кот предлагает идеи', run: cool({ rounds: 4, mode: 'three', pool: COOL8 }) },
    { name: 'Канат на слух', run: rope({ rounds: 3, mode: 'ear' }) },
  ], end: { big: 'არ ვარ დარწმუნებული', text: 'Не уверен — არ ვარ დარწმუნებული. Одну минуту — ერთი წუთით, прости — მაპატიე.', items: kit.items(['ar_var', 'erti_tsutit', 'mapatie']) } }),

  () => ({ act: 1, title: 'Честно говоря', sub: 'სიმართლე გითხრა', levels: [
    { review: true, name: 'Чайник: разминка', run: cool({ rounds: 2, mode: 'three', pool: COOL8 }) },
    { name: 'Честно говоря', run: learn(['simartle', 'ar_var']) },
    { name: 'Чайник: начни мягко, закончи честно', run: cool({ rounds: 4, mode: 'join', hint: true }) },
    { name: 'История «Обед Бомборы»: по порядку', run: S.storyListen(STORY.lunch, 4, STORY_QS.lunch[4]!) },
    { name: 'Пишу сам: обед Бомборы', run: write(WRITES.lunch) },
  ], end: { big: 'სიმართლე გითხრა…', text: 'Честно говоря — სიმართლე გითხრა. Дальше можно и про соль.', items: kit.items(['simartle', 'ar_var']) } }),

  () => ({ act: 1, title: 'Званый ужин', sub: 'финал части', levels: [
    { review: true, name: 'Вспомни', run: recall.random() },
    { name: 'Званый ужин: шесть гостей', run: cool({ rounds: 6, mode: 'party' }) },
    { name: 'Канат: у кота помощники', run: rope({ rounds: 3, mode: 'double' }) },
    { name: 'Смягчи чужое', run: cool({ rounds: 4, mode: 'party', soften: true }) },
  ], end: () => ({ big: 'ერთი წუთით!', text: 'Ужин удался: ты сказал правду всем, и никто не ушёл из-за стола.', items: kit.items(['erti_tsutit', 'sheidzleba', 'simartle']) }) }),

  // ── Часть III. Договорились ──
  () => ({ act: 2, title: 'Наоборот', sub: 'პირიქით', levels: [
    { review: true, name: 'Из «В дороге»: приехал, вышел', run: recall.use('before-road.routeLevel', { stops: 3, mode: 'text' }) },
    { name: 'Наоборот', run: learn(['piriqit', 'ase_jobia']) },
    { name: 'Канат: переверни мнение', run: rope({ rounds: 4, mode: 'ear', pool: ['flip', 'sea', 'coffee', 'village'] }) },
    { name: 'Кто что говорит', run: S.labelLevel(['piriqit', 'getankhmebi', 'ar_getankhmebi', 'me_ase_ar']) },
    { name: 'Чайник: две половинки', run: cool({ rounds: 3, mode: 'join' }) },
  ], end: { big: 'პირიქით!', text: 'Наоборот — პირიქით. В деревне скучно? Наоборот, очень интересно!', items: kit.items(['piriqit', 'ase_jobia']) } }),

  () => ({ act: 2, title: 'Мне больше нравится', sub: 'მირჩევნია', levels: [
    { review: true, name: 'Канат: разминка', run: rope({ rounds: 2, mode: 'pair', pool: ['khink', 'mount', 'coffee'] }) },
    { name: 'Мультик: что лучше?', run: toon(EP_VOTE) },
    { name: 'Выбрал или нет', run: S.sortRounds({ cards: pickCards(6), zones: PICK_ZONES, intro: 'Выбрал одно — влево, не выбрал — вправо' }) },
    { name: 'История «Куда пойдём ужинать?»', run: S.storyListen(STORY.supper, 5, STORY_QS.supper[5]!) },
    { name: 'Чайник: три гостя', run: cool({ rounds: 3, mode: 'three' }) },
  ], end: { big: 'ეს მირჩევნია', text: 'Что предпочитаю + მირჩევნია: ჩაი მირჩევნია, ზღვა მირჩევნია.', items: kit.items(['mirchevnia', 'tea_pref', 'sea_pref']) } }),

  () => ({ act: 2, title: 'Договорились', sub: 'შევთანხმდით!', levels: [
    { review: true, name: 'Вспомни', run: recall.random() },
    { name: 'Оба, хорошая идея, договорились', run: learn(['orive', 'kargi_ideaa', 'shevtankhmdit', 'damijere']) },
    { name: 'Канат: будет ничья', run: rope({ rounds: 4, mode: 'double', twist: true, draw: true }) },
    { name: 'Как они договорились', run: S.orderLevel({ keys: ['ras_pikrob', 'me_ase_ar', 'mirchevnia', 'kargi_ideaa', 'shevtankhmdit'], who: 'Нино', sub: 'рассказывает, как договорились' }) },
    { name: 'Званый ужин', run: cool({ rounds: 4, mode: 'party' }) },
  ], end: { big: 'შევთანხმდით!', text: 'Договорились — შევთანხმდით! Мне нравятся оба — ორივე მომწონს.', items: kit.items(['shevtankhmdit', 'orive', 'kargi_ideaa', 'damijere']) } }),

  () => ({ act: 2, title: 'Письмо Нино', sub: 'შენ რას ფიქრობ?', levels: [
    { review: true, name: 'Из «Нравится»: что тебе по вкусу', run: recall.use('like-taste.tasteLevel', { cards: 3, who: 'me' }) },
    { name: 'Письмо Нино', run: S.readLevel({ title: 'Письмо Нино Бомборе', text: LETTER, qs: LETTER_QS }) },
    { name: 'Канат: море против гор', run: rope({ rounds: 3, mode: 'pair', pool: ['sea', 'mount'] }) },
    { name: 'Пишу сам: ответ Нино', run: write(WRITES.answer) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'შენ რას ფიქრობ?', text: 'Ты прочитал письмо без перевода, поспорил и ответил.', items: kit.items(['ras_pikrob', 'mirchevnia', 'martali_magram']) } }),

  // ── Урок 15. Финал: канат на слух и с помощниками, гости подряд, история, своё мнение, потом кот спрашивает вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Большой стол', sub: ctx.sub, who: 'спрашивает, что ты думаешь', qs: kit.shuffle(DATA.QUESTIONS.map(askQ)), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE(), can: CAN, rules: TALK_RULES,
    })
  },
]
const FINAL_PRE = (): Level[] => [
  { review: true, name: 'Вспомни', run: recall.random() },
  { name: 'Канат: на слух, с помощниками', run: kit.mix([
    ...[0, 1].map(() => Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => ropeLevel(s, { rounds: 1, mode: 'ear', lbl }, d), { mech: 'ropeLevel' }) as Part),
    ...[0, 1, 2].map(() => Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => ropeLevel(s, { rounds: 1, mode: 'double', lbl }, d), { mech: 'ropeLevel' }) as Part),
  ]) },
  { name: 'Весь двор за столом', run: cool({ rounds: 5, mode: 'party' }) },
  { name: 'История «Чай или кофе» на слух', run: S.storyListen(STORY.teacoffee, 5, STORY_QS.teacoffee[5]!) },
  { name: 'Пишу сам: моё мнение', run: write(WRITES.final) },
]
const CAN = ['скажу, что думаю: ჩემი აზრით…', 'соглашусь и возражу: მართალია, მაგრამ…', 'скажу правду мягко: მგონი, ცდები; სიმართლე გითხრა…', 'выберу и договорюсь: მირჩევნია, შევთანხმდით!']

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 1.5). */
export const ADDS: number[] = [1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
