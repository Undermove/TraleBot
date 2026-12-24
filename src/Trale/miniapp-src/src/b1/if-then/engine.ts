// Модуль «Если…» (if-then) — раздел 11 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: Нино (она) и Бомбора (он) планируют выходные, а погода в Батуми капризная: «если пойдёт дождь — останемся дома».
// Потом — что надо сделать (უნდა + форма «чтобы») и что можно (შეიძლება). Урок = день в календаре Нино.
// Грузинский — копией из таблицы 17.7 плана и репозитория (material.json рядом); список и пометки — в data.ts.
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { ForecastOpts, MustOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const forecastLevel = MECHANICS.forecastLevel(kit), mustLevel = MECHANICS.mustLevel(kit)
const forecast = (o: ForecastOpts): Step => S.of('forecastLevel', forecastLevel, o)
const must = (o: MustOpts): Step => S.of('mustLevel', mustLevel, o)
const forecastPart = (o: Omit<ForecastOpts, 'lbl'>): Part => P.of('forecastLevel', forecastLevel, o)
const mustPart = (o: Omit<MustOpts, 'lbl'>): Part => P.of('mustLevel', mustLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
Object.assign(kit.CAP, { if: 'если…', then: 'тогда…', must: 'надо', may: 'можно' })

/* ═════════ Мультики-правила (раздел 11.3): ученик сам лепит «если» и меняет форму ═════════ */
const EP_IF: EpisodeDef = {
  title: 'Если дождь', cat: { x: 86 }, props: [{ id: 'cloud', ic: 'raining', x: 40, y: 30, w: 76 }, { id: 'umb', ic: 'umbrella_open', x: 64, y: 12, w: 78, off: true }],
  async run(a) {
    a.at(18); a.word('წვიმს', 'идёт дождь', 'tsvims'); await a.wait(1000)
    await a.tap('cloud', 'Над Батуми тучи. Нажми на тучу')
    a.mood('think'); a.cat('sad', 'sit')
    await a.prefix({ add: 'თუ', to: 'თუ წვიმს', toRu: 'если идёт дождь', toA: 'if_rain', space: true, drag: `А вдруг завтра так? Прилепи ${ka('თუ')} — «если»` })
    a.note(`${ka('თუ')} — «если». Ставим его в начало.`); await a.wait(2600); a.unnote()
    await a.join({ left: 'თუ წვიმს,', glue: 'ქოლგა', right: 'წაიღე', to: 'თუ წვიმს, ქოლგა წაიღე', toRu: 'если идёт дождь, возьми зонт', toA: 'p_rain_umbrella', hint: 'А что тогда? Добавь зонт' })
    a.gone('cloud'); a.show('umb'); a.mood('cheer'); a.pose('jump'); a.cat('happy', 'tilt')
    a.note(`Сначала «если…», после запятой — что тогда: ${ka('ქოლგა წაიღე')} — возьми зонт.`); await a.wait(3400)
  },
}
const EP_SUN: EpisodeDef = {
  title: 'Если будет солнце', cat: { x: 86 }, props: [{ id: 'sun', ic: 'sunny', x: 46, y: 30, w: 70 }, { id: 'walk', ic: 'stroll', x: 64, y: 12, w: 74, off: true }],
  async run(a) {
    a.at(18); a.word('მზეა', 'солнечно', 'mzea'); await a.wait(1000)
    await a.tap('sun', 'Сегодня солнечно. А завтра? Нажми на солнце')
    a.word('თუ მზე იქნება', 'если будет солнце', 'if_sun')
    a.note(`Про завтра — ${ka('იქნება')}, «будет».`); await a.wait(2600); a.unnote()
    await a.join({ left: 'თუ მზე იქნება,', glue: 'გავალთ', right: 'სასეირნოდ', to: 'თუ მზე იქნება, გავალთ სასეირნოდ', toRu: 'если будет солнце, пойдём гулять', toA: 'p_sun_walk', hint: 'Что тогда? Прилепи «пойдём»' })
    a.gone('sun'); a.show('walk'); a.mood('cheer'); a.pose('jump')
    a.note(`${ka('გავალთ სასეირნოდ')} — пойдём гулять.`); await a.wait(3000)
  },
}
const EP_MUST: EpisodeDef = {
  title: 'Надо идти', cat: { x: 86 }, props: [{ id: 'door', ic: 'come', x: 62, y: 12, w: 74 }, { id: 'bag', ic: 'd_buy', x: 60, y: 12, w: 70, off: true }],
  async run(a) {
    a.at(20); a.word('წავალ', 'я пойду', 'tsaval'); await a.wait(1000)
    await a.tap('door', 'Бомборе пора. Нажми на дверь')
    a.mood('think'); a.pose('point')
    await a.swapAt(3, 'იდე', { len: 2, hint: `Не «пойду», а «надо пойти». Поменяй ${ka('ალ')} на ${ka('იდე')}`, to: 'წავიდე', toRu: '(чтобы) я пошёл', toA: 'tsavide', choice: ['იდე', 'ედი'], why: { 'ედი': `${ka('წავედი')} — уже ушёл. А тут ещё надо: ${ka('იდე')}` } })
    await a.prefix({ add: 'უნდა', to: 'უნდა წავიდე', toRu: 'мне надо идти', toA: 'unda_tsavide', space: true, drag: `Прилепи ${ka('უნდა')} — «надо»` })
    a.mood('cheer'); a.note(`${ka('უნდა')} — надо. После него — ${ka('წავიდე')}, а не ${ka('წავალ')}.`); await a.wait(3200); a.unnote()
    a.gone('door'); a.show('bag'); a.mood('happy'); a.pose('rest')
    a.word('ვიყიდი', 'я куплю', 'vikidi'); await a.wait(900)
    await a.swapAt(5, 'ო', { len: 1, hint: `Надо купить хлеб. Поменяй ${ka('ი')} на ${ka('ო')}`, to: 'ვიყიდო', toRu: '(чтобы) я купил', toA: 'vikido' })
    await a.prefix({ add: 'უნდა', to: 'უნდა ვიყიდო', toRu: 'мне надо купить', toA: 'unda_vikido', space: true, drag: `И снова ${ka('უნდა')} в начало` })
    a.note(`После «надо» и «можно» — эта форма: ${ka('წავიდე')}, ${ka('ვიყიდო')}.`); await a.wait(3600)
  },
}
const EP_NOT: EpisodeDef = {
  title: 'Не надо', cat: { x: 58 }, props: [{ id: 'vase', ic: 'vase_p', x: 38, y: 12, w: 80 }],
  async run(a) {
    a.at(14); a.word('უნდა', 'надо', 'unda'); await a.wait(900)
    a.cat('happy', 'hop'); a.catSay('?'); await a.wait(800)
    await a.tap('vase', 'Кот лезет к вазе. Нажми на вазу')
    a.catHush(); a.mood('think')
    await a.prefix({ add: 'არ', to: 'არ უნდა', toRu: 'не надо, не должно', toA: 'ar_unda', space: true, drag: `Не надо! Прилепи ${ka('არ')} — «не»` })
    a.word('ეს არ უნდა მოხდეს', 'этого не должно случиться', 'p_ar_unda'); a.mood('cheer')
    a.note(`${ka('არ უნდა')} — не надо, не должно.`); await a.wait(3000)
  },
}
const EP_MAY: EpisodeDef = {
  title: 'Можно?', cat: { x: 30 }, props: [{ id: 'door', ic: 'door_p', x: 56, y: 12, w: 80 }, { id: 'open', ic: 'may', x: 56, y: 12, w: 80, off: true }],
  async run(a) {
    a.at(84); a.cat('happy', 'sit'); a.catSay('შეიძლება?', 'q_may'); await a.wait(1400)
    await a.tap('door', 'Кот просится в дверь. Нажми — пусть войдёт')
    a.catHush(); a.gone('door'); a.show('open'); a.cat('cheer', 'hop'); a.mood('cheer')
    a.word('შეიძლება', 'можно', 'sheidzleba')
    a.note(`${ka('შეიძლება?')} — можно? Ответ — ${ka('შეიძლება')} или ${ka('არ შეიძლება')}.`); await a.wait(3000); a.unnote()
    a.word('წავიდე', '(чтобы) я пошёл', 'tsavide'); await a.wait(700)
    await a.prefix({ add: 'შეიძლება', to: 'შეიძლება წავიდე?', toRu: 'можно мне пойти?', toA: 'p_may_go', space: true, drag: `Бомбора тоже хочет погулять. Прилепи ${ka('შეიძლება')}` })
    a.note(`После «можно» — та же форма, что после «надо»: ${ka('წავიდე')}.`); await a.wait(3200)
  },
}

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const cards = (pairs: [string, string][], n: number, why: (k: string, side: 'l' | 'r') => string): SortCard[] =>
  many(pairs.flatMap(([a, b]) => [[a, 'l'], [b, 'r']] as [string, 'l' | 'r'][]), n).map(([k, side]) => ({ ic: String(W(k).ic), frame: W(k).ka, ru: '', side, audio: k, why: why(k, side) }))
const MUST_WANT = { l: { cap: 'надо', ka: 'უნდა' }, r: { cap: 'хочу', ka: 'მინდა' } }
const mustWant = (n: number) => cards([['unda_shevchamo', 'p_want_eat'], ['unda_vistsavlo', 'p_want_greek'], ['unda_tsavide', 'p_want_see']], n,
  (k, s) => s === 'l' ? `${ka(W(k).ka)} — ${W(k).ru}: ${ka('უნდა')}, надо` : `${ka(W(k).ka)} — ${W(k).ru}: ${ka('მინდა')}, хочу`)
const sortPart = (make: () => SortCard[], zones: typeof MUST_WANT): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse: true, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ План Нино (урок 14) ═════════ */
const PLAN_TEXT: [string, string, string][] = ['p_free_meet', 'p_sun_walk', 'p_rain_home', 'p_come_cook', 'unda_movamzado', 'p_time_call'].map((k) => [W(k).ka, W(k).ru, k])
const PLAN_QS: [string, boolean][] = [['Если будет солнце, они пойдут гулять', true], ['Если будет дождь, они пойдут на море', false], ['Нино приготовит обед', true], ['Нино просит написать ей письмо', false]]

/* ═════════ «Пишу сам» и разбор ═════════ */
// форма «чтобы» и ловушки: «сделал» и «сделаю» → после უნდა и შეიძლება нужна форма «чтобы»
const OPT: Record<string, string> = {
  'წავედი': 'წავიდე', 'წავალ': 'წავიდე', 'ვიყიდე': 'ვიყიდო', 'ვიყიდი': 'ვიყიდო', 'დავრეკე': 'დავრეკო', 'დავრეკავ': 'დავრეკო',
  'დავისვენე': 'დავისვენო', 'დავისვენებ': 'დავისვენო', 'ვისწავლე': 'ვისწავლო', 'ვისწავლი': 'ვისწავლო', 'მოვამზადე': 'მოვამზადო', 'მოვამზადებ': 'მოვამზადო',
  'დავლიე': 'დავლიო', 'დავლევ': 'დავლიო', 'შევჭამე': 'შევჭამო', 'შევჭამ': 'შევჭამო', 'ვიმუშავე': 'ვიმუშაო', 'ვნახე': 'ვნახო',
}
const OPTS = ['წავიდე', 'ვიყიდო', 'დავრეკო', 'დავისვენო', 'ვისწავლო', 'მოვამზადო', 'დავლიო', 'შევჭამო', 'ვიმუშაო', 'ვნახო', 'წახვიდე', 'წავიდეს']
const THEN = ['წაიღე', 'გავალთ', 'დამირეკე', 'გეტყვი', 'დაგეხმარები', 'აიღე', 'დავრჩებით', 'შევხვდეთ', 'მოგიმზადებ', 'წადი', 'იყიდე', 'შეძლებ', 'დაგირეკავ', 'მოვალ', 'წავალ', 'დავრეკავ']
const RULES: ReviewRules = {
  verbs: [...OPTS, ...THEN, ...Object.keys(OPT), 'იქნება', 'წვიმს', 'თოვს', 'მზეა', 'ქარია', 'გექნება', 'დამირეკავ', 'გინდა', 'მოგწონს', 'ხარ', 'მოხვალ', 'იპოვე', 'გაქვს', 'მოინდომებ', 'მინდა', 'შეიძლება', 'შემიძლია', 'შეგიძლია'],
  verbsHint: 'Не хватает слова-действия: возьми, пойдём, позвони, надо купить…',
  ru: { 'თუ': 'если', 'წვიმს': 'идёт дождь', 'წვიმა': 'дождь', 'მზე': 'солнце', 'მზეა': 'солнечно', 'თოვს': 'идёт снег', 'ქარია': 'ветрено', 'იქნება': 'будет', 'კარგი': 'хорошая', 'ამინდი': 'погода',
    'ქოლგა': 'зонт', 'წაიღე': 'возьми', 'გავალთ': 'пойдём', 'სასეირნოდ': 'гулять', 'დრო': 'время', 'გექნება': 'у тебя будет', 'დამირეკე': 'позвони мне', 'დამირეკავ': 'позвонишь мне', 'გეტყვი': 'скажу тебе',
    'გინდა': 'хочешь', 'დაგეხმარები': 'помогу тебе', 'მოგწონს': 'нравится', 'აიღე': 'возьми', 'სახლში': 'дома', 'დავრჩებით': 'останемся', 'ხვალ': 'завтра', 'თავისუფალი': 'свободен', 'ხარ': 'ты (есть)',
    'შევხვდეთ': 'встретимся', 'მოხვალ': 'придёшь', 'მოგიმზადებ': 'приготовлю тебе', 'სადილს': 'обед', 'ტაქსი': 'такси', 'ვერ': 'не смог', 'იპოვე': 'нашёл', 'მეტროთი': 'на метро', 'წადი': 'езжай',
    'ფული': 'деньги', 'გაქვს': 'у тебя есть', 'იყიდე': 'купи', 'მოინდომებ': 'постараешься', 'ყველაფერს': 'всё', 'შეძლებ': 'сможешь', 'დაგირეკავ': 'позвоню тебе', 'მოვალ': 'приду', 'წავალ': 'пойду', 'დავრეკავ': 'позвоню',
    'უნდა': 'надо', 'არ': 'не', 'შეიძლება': 'можно', 'ცოტა': 'немного', 'მინდა': 'хочу', 'შემიძლია': 'я могу', 'შეგიძლია': 'ты можешь', 'პური': 'хлеб', 'ჩაი': 'чай', 'ყავა': 'кофе', 'ზღვაზე': 'на море', 'დღეს': 'сегодня',
    'წავიდე': 'пойти', 'ვიყიდო': 'купить', 'დავრეკო': 'позвонить', 'დავისვენო': 'отдохнуть', 'ვისწავლო': 'выучить', 'მოვამზადო': 'приготовить', 'დავლიო': 'выпить', 'შევჭამო': 'съесть', 'ვიმუშაო': 'поработать', 'ვნახო': 'увидеть',
    'წახვიდე': 'тебе пойти', 'წავიდეს': 'ему пойти' },
  topics: { must: '«Надо идти»', may: '«Можно?»', tu: '«Если дождь»' },
  praise: 'Ты договорился «если…, то…» без ошибок.',
  soft: true,
  checks: [
    // после უნდა и შეიძლება — форма «чтобы»: უნდა ვიყიდი → უნდა ვიყიდო
    (words, out, fixes, topics) => {
      words.forEach((w, i) => {
        const fix = OPT[w]
        if (!fix) return
        const prev = words.slice(Math.max(0, i - 2), i)
        const st = prev.includes('უნდა') ? 'უნდა' : prev.includes('შეიძლება') ? 'შეიძლება' : null
        if (!st) return
        out[i] = `<s>${w}</s> <ins>${fix}</ins>`
        fixes.push(`После ${ka(st)} — форма «чтобы»: ${ka(fix)}, а не ${ka(w)}`)
        topics.add(st === 'უნდა' ? 'must' : 'may')
      })
    },
    // თუ + «если бы» (წავიდოდი) → просто будущее: თუ წავალ
    (words, out, fixes, topics) => {
      if (!words.includes('თუ')) return
      words.forEach((w, i) => { if (w === 'წავიდოდი') { out[i] = `<s>${w}</s> <ins>წავალ</ins>`; fixes.push(`С ${ka('თუ')} — просто «пойду»: ${ka('წავალ')}`); topics.add('tu') } })
    },
  ],
}
// образцы — без запятых и знаков: на грузинской клавиатуре набора их нет, разбор их не требует
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
export const WRITES: Record<string, WriteOpts> = {
  ifs: {
    topic: 'Что сделаем, если…?', ask: 'q_sun', min: 2,
    need: [{ label: 'если: თუ', hasAny: ['თუ'] }],
    rules: rules(['თუ მზე იქნება გავალთ სასეირნოდ', 'თუ წვიმს ქოლგა წაიღე']),
    bank: ['თუ', 'მზე', 'იქნება', 'წვიმს', 'ქოლგა', 'წაიღე', 'გავალთ', 'სასეირნოდ'],
  },
  must: {
    topic: 'Что тебе надо сделать завтра?', ask: { ka: 'ხვალ?', ru: 'завтра? что тебе надо сделать?', a: 'q_free' }, pics: ['d_buy', 'd_call', 'd_rest'], min: 3,
    need: [{ label: 'надо: უნდა', hasAny: ['უნდა'] }, { label: 'форма «чтобы»: ვიყიდო, წავიდე…', hasAny: OPTS }],
    rules: rules(['უნდა ვიყიდო', 'უნდა დავრეკო', 'უნდა დავისვენო']),
    bank: ['უნდა', 'ვიყიდო', 'დავრეკო', 'დავისვენო', 'წავიდე', 'ვისწავლო', 'პური', 'ხვალ'], fold: true,
  },
  plan: {
    topic: 'Твой план на выходные', ask: { ka: 'ხვალ?', ru: 'завтра? какой у тебя план?', a: 'q_free' }, min: 4,
    need: [{ label: 'если: თუ', hasAny: ['თუ'] }, { label: 'надо: უნდა', hasAny: ['უნდა'] }, { label: 'форма «чтобы»', hasAny: OPTS }],
    rules: rules(['თუ მზე იქნება გავალთ სასეირნოდ', 'თუ წვიმა იქნება სახლში დავრჩებით', 'უნდა ვიყიდო', 'უნდა მოვამზადო']),
  },
  final: {
    topic: 'Договорись с Нино', ask: { ka: 'შეგიძლია მოხვიდე?', ru: 'ты можешь прийти?', a: 'p_can_come' }, pics: ['can_come', 'if_rain'], min: 4,
    need: [{ label: 'если: თუ', hasAny: ['თუ'] }, { label: 'надо или можно', hasAny: ['უნდა', 'შეიძლება'] }, { label: 'форма «чтобы»', hasAny: OPTS }],
    rules: rules(['თუ დრო გექნება დამირეკე', 'თუ წვიმს ქოლგა წაიღე', 'უნდა ვიყიდო', 'შეიძლება წავიდე']),
  },
}

/* ═════════ Уроки (раздел 11.3): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Если будет… ──
  () => ({ act: 0, title: 'Если дождь', sub: 'თუ', levels: [
    { review: true, name: 'Из «Завтра»: что будет', run: recall.plansTomorrow.timeline() },
    { name: 'Мультик: если дождь', run: S.episode(EP_IF) },
    { name: 'Если…', run: S.learnRow(['tu', 'if_rain', 'then_umbrella']) },
    { name: 'Прогноз погоды', run: forecast({ halves: 3, mode: 'text', pool: ['rain', 'sun', 'time'], hint: true }) },
  ], end: { big: 'თუ წვიმს, ქოლგა წაიღე', text: 'Первый прогноз: если дождь — бери зонт.', items: kit.items(['tu', 'p_rain_umbrella']) } }),

  () => ({ act: 0, title: 'Если будет солнце', sub: 'თუ მზე იქნება', levels: [
    { review: true, name: 'Из «Просьб»: сделай', run: recall.plansRequests.do() },
    { name: 'Мультик: если будет солнце', run: S.episode(EP_SUN) },
    { name: 'Прогноз: три дня', run: forecast({ halves: 3, mode: 'text', pool: ['sun', 'rain', 'time', 'want'] }) },
    { name: 'История «Прогноз на субботу»', run: S.storyListen(STORY.forecast, 1, STORY_QS.forecast[1]!) },
  ], end: { big: 'თუ მზე იქნება, გავალთ სასეირნოდ', text: 'Будет солнце — пойдёте гулять.', items: kit.items(['p_sun_walk']) } }),

  () => ({ act: 0, title: 'Если будет время', sub: 'თუ დრო გექნება', levels: [
    { review: true, name: 'Из «Завтра»: неделя', run: recall.plansTomorrow.week() },
    { name: 'Позвони, скажу', run: S.learnRow(['p_time_call', 'p_call_tell', 'dagirekav']) },
    { name: 'Прогноз: собери «тогда…»', run: forecast({ halves: 3, side: 'then', pool: ['time', 'call', 'rain', 'sun'] }) },
    { name: 'На слух: что тогда', run: S.bubbleRounds({ pool: ['then_call', 'then_tell', 'dagirekav', 'then_umbrella'], n: 3, rounds: 3, listen: true, hint: true, intro: 'Позвони мне или позвоню тебе? Слушай' }) },
  ], end: { big: 'თუ დრო გექნება, დამირეკე', text: 'Будет время — позвонишь.', items: kit.items(['p_time_call', 'p_call_tell']) } }),

  () => ({ act: 0, title: 'Если хочешь', sub: 'თუ გინდა', levels: [
    { review: true, name: 'Прогноз: два дня', run: forecast({ halves: 2, mode: 'text', pool: ['rain', 'sun', 'time', 'call'], hint: false }) },
    { name: 'Если хочешь, если нравится', run: S.learnRow(['p_want_help', 'p_like_take']) },
    { name: 'Прогноз на слух', run: forecast({ halves: 3, mode: 'ear', pool: ['want', 'rain', 'sun', 'call'] }) },
    { name: 'Пары: картинка и фраза', run: S.pairsLevel(['p_want_help', 'p_like_take', 'p_rain_umbrella', 'p_time_call']) },
    { name: 'Пишу сам: если будет…', run: S.writeLevel(WRITES.ifs) },
  ], end: { big: 'თუ გინდა, დაგეხმარები', text: 'Хочешь — помогу. И две свои фразы с «если».', items: kit.items(['p_want_help', 'p_like_take']) } }),

  () => ({ act: 0, title: 'Если…', sub: 'თუ წვიმა იქნება', levels: [
    { review: true, name: 'На слух: если…', run: S.bubbleRounds({ pool: ['if_rain', 'if_sun', 'if_time', 'if_want'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Прогноз на пять дней', run: forecast({ halves: 5, mode: 'ear', pool: ['rain_f', 'sun', 'time', 'want', 'call', 'like'] }) },
    { name: 'История «Дождь»', run: S.storyListen(STORY.rain, 2, STORY_QS.rain[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      forecastPart({ halves: 1, side: 'then', pool: ['rain_f', 'sun', 'rain'] }),
      P.bubble({ pool: ['p_rain_home', 'p_sun_walk', 'p_rain_umbrella'], n: 3, listen: true }),
      forecastPart({ halves: 1, pool: ['time', 'want', 'call'] }),
      recall.random(),
    ]) },
  ], end: { big: 'თუ წვიმა იქნება, სახლში დავრჩებით', text: 'Часть «Если будет…» пройдена: договоришься на любую погоду.', items: kit.items(['p_rain_home']) } }),

  // ── Часть II. Надо ──
  () => ({ act: 1, title: 'Надо идти', sub: 'უნდა წავიდე', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Мультик: надо идти', run: S.episode(EP_MUST) },
    { name: 'Мне, тебе, ему надо', run: S.learnRow(['unda_tsavide', 'unda_tsakhvide', 'unda_tsavides']) },
    { name: 'Надо и можно: план дня', run: must({ rounds: 4, ask: 'must', pool: ['unda_tsavide', 'unda_vikido', 'unda_davreko', 'unda_davlio'], hint: true }) },
  ], end: { big: 'უნდა წავიდე', text: 'Надо идти — უნდა წავიდე. Не წავალ!', items: kit.items(['unda_tsavide', 'unda_tsakhvide', 'unda_tsavides']) } }),

  () => ({ act: 1, title: 'Надо купить', sub: 'უნდა ვიყიდო', levels: [
    { review: true, name: 'План дня', run: must({ rounds: 2, ask: 'must', pool: ['unda_tsavide', 'unda_davlio'], hint: false }) },
    { name: 'Купить и позвонить', run: S.learnRow(['vikido', 'unda_vikido', 'unda_davreko']) },
    { name: 'План дня: собери сам', run: must({ rounds: 5, ask: 'must', build: true }) },
    { name: 'История «Снежное утро»', run: S.storyListen(STORY.snow, 3, STORY_QS.snow[3]!) },
  ], end: { big: 'უნდა ვიყიდო', text: 'Надо купить — უნდა ვიყიდო.', items: kit.items(['vikido', 'unda_vikido', 'unda_davreko']) } }),

  () => ({ act: 1, title: 'Надо отдохнуть', sub: 'უნდა დავისვენო', levels: [
    { review: true, name: 'Прогноз на слух', run: forecast({ halves: 2, mode: 'ear', pool: ['rain', 'sun', 'free', 'money'], hint: false }) },
    { name: 'Отдохнуть, выучить', run: S.learnRow(['tsavide', 'unda_davisveno', 'unda_vistsavlo']) },
    { name: 'План дня на слух', run: must({ rounds: 5, ask: 'must', ear: true }) },
    { name: 'Надо или хочу', run: S.sortRounds({ cards: mustWant(4), zones: MUST_WANT, intro: 'უნდა — надо, მინდა — хочу. Форма после них одна' }) },
  ], end: { big: 'უნდა დავისვენო', text: 'Надо отдохнуть. Хочу — მინდა, надо — უნდა.', items: kit.items(['unda_davisveno', 'unda_vistsavlo', 'unda_vimushao']) } }),

  () => ({ act: 1, title: 'Не надо', sub: 'არ უნდა', levels: [
    { review: true, name: 'Надо или хочу', run: S.sortRounds({ cards: mustWant(3), zones: MUST_WANT, hint: false }) },
    { name: 'Мультик: не надо', run: S.episode(EP_NOT) },
    { name: 'План дня', run: must({ rounds: 4, ask: 'must' }) },
    { name: 'История «Гости» по кадрам', run: S.storyListen(STORY.guests, 4, STORY_QS.guests[4]!) },
    { name: 'Пишу сам: что надо сделать', run: S.writeLevel(WRITES.must) },
  ], end: { big: 'არ უნდა', text: 'Не надо — არ უნდა. И три свои фразы про дела.', items: kit.items(['ar_unda', 'p_ar_unda']) } }),

  // урок 10 — финал части II: игры, потом мини-разговор из трёх вопросов
  (ctx) => {
    kit.talkGame({
      title: 'Надо', sub: ctx.sub, who: 'спрашивает, что тебе надо сделать', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'План дня: собери на слух', run: must({ rounds: 4, ask: 'must', build: true, ear: true }) },
        { name: 'Всё вместе', run: kit.mix([
          mustPart({ rounds: 1, ask: 'must' }),
          forecastPart({ halves: 1, pool: ['rain', 'sun', 'rain_f'] }),
          sortPart(() => mustWant(2), MUST_WANT),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Можно и нельзя ──
  () => ({ act: 2, title: 'Можно?', sub: 'შეიძლება', levels: [
    { review: true, name: 'План дня', run: must({ rounds: 2, ask: 'must', hint: false }) },
    { name: 'Мультик: можно?', run: S.episode(EP_MAY) },
    { name: 'Можно', run: S.learnRow(['sheidzleba', 'p_may_see', 'p_may_go']) },
    { name: 'Можно? План дня', run: must({ rounds: 3, ask: 'may', hint: true }) },
  ], end: { big: 'შეიძლება წავიდე?', text: 'Можно? — შეიძლება? После него та же форма.', items: kit.items(['sheidzleba', 'p_may_see', 'p_may_go']) } }),

  () => ({ act: 2, title: 'Можешь?', sub: 'შეგიძლია · შემიძლია', levels: [
    { review: true, name: 'На слух: можно или нельзя', run: S.bubbleRounds({ pool: ['sheidzleba', 'ar_sheidzleba', 'p_may_go', 'unda'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Можешь и могу', run: S.learnRow(['shegidzlia', 'shemidzlia', 'p_can_come']) },
    { name: 'История «Звонок Нино»', run: S.storyListen(STORY.call, 5, STORY_QS.call[5]!) },
    { name: 'Надо или можно', run: must({ rounds: 5, ask: 'mix', hint: true }) },
  ], end: { big: 'შეგიძლია მოხვიდე?', text: 'Можешь прийти? — Могу: შემიძლია.', items: kit.items(['shegidzlia', 'shemidzlia']) } }),

  () => ({ act: 2, title: 'Если — то надо', sub: 'თუ … წადი', levels: [
    { review: true, name: 'Надо или можно', run: must({ rounds: 2, ask: 'mix', hint: false }) },
    { name: 'Если нет такси', run: S.learnRow(['if_taxi', 'then_metro']) },
    { name: 'Прогноз: по смыслу', run: forecast({ halves: 4, side: 'both', pool: ['taxi', 'money', 'try', 'come', 'sun'], hint: true }) },
    { name: 'На слух: что делать', run: S.bubbleRounds({ pool: ['p_taxi_metro', 'p_money_buy', 'p_try_can', 'p_come_cook'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'თუ ტაქსი ვერ იპოვე, მეტროთი წადი', text: 'Нет такси — на метро.', items: kit.items(['p_taxi_metro']) } }),

  () => ({ act: 2, title: 'План Нино', sub: 'читаем план выходных', levels: [
    { review: true, name: 'Прогноз на слух', run: forecast({ halves: 3, mode: 'ear', hint: false }) },
    { name: 'План Нино на выходные', run: S.readLevel({ title: 'План Нино', text: PLAN_TEXT, qs: PLAN_QS }) },
    { name: 'Пишу сам: мой план', run: S.writeLevel(WRITES.plan) },
    { name: 'Пары: картинка и фраза', run: S.pairsLevel(['p_free_meet', 'p_come_cook', 'p_rain_home', 'unda_movamzado']) },
  ], end: { big: 'план прочитан', text: 'Ты прочитал план Нино без перевода и написал свой.', items: PLAN_TEXT.slice(0, 3).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: прогноз, план дня, история голосовым, «Пишу сам», потом Нино спрашивает вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Договоримся', sub: ctx.sub, who: 'договаривается про выходные и спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Прогноз: всё вперемешку', run: forecast({ halves: 4, mode: 'ear', hint: false }) },
  { name: 'План дня: собери сам', run: must({ rounds: 4, ask: 'mix', build: true, hint: false }) },
  { name: 'История «Выходные»', run: S.storyListen(STORY.weekend, 5, STORY_QS.weekend[5]!) },
  { name: 'Пишу сам: договорись с Нино', run: S.writeLevel(WRITES.final) },
]
const CAN = ['договорюсь «если…, то…»', 'скажу, что мне надо сделать', 'спрошу, можно ли', 'спрошу «можешь?» и отвечу «могу»']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
const ALSO: Record<string, string[]> = {
  'ქოლგა წაიღე': ['ქოლგა იყიდე'],
  'შემიძლია': ['შეიძლება'],
}
const MID_QS = talkQs([
  { ka: 'ხვალ?', ru: 'завтра? что тебе надо?', audio: 'q_free', answer: ['უნდა', 'ვიყიდო'], traps: ['ვიყიდე', 'ვიყიდი'] },
  { ka: '', ru: 'Скажи: «мне надо идти»', answer: ['უნდა', 'წავიდე'], traps: ['წავედი', 'წავალ'] },
  { ka: '', ru: 'Скажи: «мне надо отдохнуть»', answer: ['უნდა', 'დავისვენო'], traps: ['დავისვენე', 'დავისვენებ'] },
], ALSO)
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: 'შეგიძლია მოხვიდე?', ru: 'ты можешь прийти?', audio: 'p_can_come', answer: ['შემიძლია'], traps: ['შეგიძლია', 'შეიძლება'] },
  { ka: '', ru: 'Скажи: «мне надо купить»', answer: ['უნდა', 'ვიყიდო'], traps: ['ვიყიდე', 'შეიძლება'] },
  { ka: '', ru: 'Спроси: «можно мне пойти?»', answer: ['შეიძლება', 'წავიდე'], traps: ['წავედი', 'უნდა'] },
], ALSO)
export const TALK_QS = [...MID_QS, ...OWN_QS]
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'ვიყიდე': 'я купил', 'ვიყიდი': 'я куплю', 'წავედი': 'я пошёл', 'დავისვენე': 'я отдохнул', 'დავისვენებ': 'я отдохну' } }, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 11.3). */
export const ADDS: number[] = [2, 1, 2, 2, 1, 3, 3, 3, 1, 0, 3, 2, 1, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
