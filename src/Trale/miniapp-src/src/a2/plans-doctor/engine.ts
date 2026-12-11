// Модуль «Врач и срочное» (plans-doctor) — раздел 11 плана A2. Грузится лениво, когда ученик открывает урок.
// Памятка строителю — lessonkit/README.md.
// Грузинский здесь не набирается: слова и фразы берутся из data.ts по ключу (ka('tavi')), а data.ts сверяется
// со снимком таблицы плана (material.json). Исключение — отдельные буквы в мультиках (მ, გ, თ, ვ, ე, ი): они тоже
// есть в таблице. ⚑ — фразу покажут носителю (пометки стоят в data.ts).
import { createKit } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, Level, NinoStepDef, SortCard, Step, TalkQ, TruthCard } from '../../lessonkit'
import { META } from './meta'
import { DATA, PARTS } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { CareOpts, PillboxOpts } from './mechanics'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
// картинки, занятые у «Города»: аптека и кофе (слова aptiaqi и minda ссылаются на них по ключу)
for (const [k, from] of [['pharmacy', 'city:pharmacy'], ['f_coffee', 'city:f_coffee']] as const) if (!ART[k]) ART[k] = kit.IC(from)
const care = MECHANICS.careLevel(kit) as (stage: HTMLElement, o: CareOpts, done: () => void) => void
const pillbox = MECHANICS.pillboxLevel(kit) as (stage: HTMLElement, o: PillboxOpts, done: () => void) => void

const ka = (k: string) => kit.W(k)?.ka ?? ''
const B = (k: string) => `<b lang="ka">${ka(k)}</b>`
const L = (ch: string) => `<b lang="ka">${ch}</b>`
const gap = '<span class="gap"></span>'
const mt = (p: string) => `${p}_mtkiva`, st = (p: string) => `${p}_stkiva`
const P3 = PARTS.slice(0, 3), P6 = PARTS.slice(0, 6), P9 = [...PARTS]

// подписи клеток переписки
Object.assign(kit.CAP, { hurt: 'болит', have: 'есть', yes: 'да / нет', feel: 'как я', need: 'нужно', count: 'сколько', call: 'вызовите', whom: 'кого', say: 'скажи', speed: 'как', thanks: 'спасибо', found: 'что сделал' })

const chatNino = () => kit.chatEl('Нино', 'волнуется за Бомбору')
const chatDoc = () => kit.chatEl('Врач', 'на приёме', 'ე')
const chatStreet = () => kit.chatEl('Прохожий', 'на улице в Тбилиси', 'გ')
const chatPolice = () => kit.chatEl('Полицейский', 'в участке', 'პ')

/** Несколько реплик одной переписки подряд — один шаг урока. */
const talk = (chat: HTMLElement, ...steps: NinoStepDef[]): Step => Object.assign((s: HTMLElement, d: () => void) => {
  let i = 0
  const go = () => { if (i < steps.length) kit.ninoStep(steps[i++], chat)(s, go); else d() }
  go()
}, { mech: 'ninoStep' })

/* ───────── Мультики-правила (раздел 11.3) ───────── */
// Урок 1: «мне больно» устроено как знакомые «мне хочется» и «у меня есть»
const EP_HURTS: EpisodeDef = {
  title: 'Мне больно', cat: { x: 86 },
  props: [{ id: 'head', ic: 'spot', x: 49, y: 37, w: 46, off: true }, { id: 'throat', ic: 'spot', x: 49, y: 25, w: 40, off: true }],
  async run(a) {
    a.at(36); a.word(ka('minda'), 'мне хочется', 'minda')
    a.note(`Знакомое слово: ${B('minda')} — «мне хочется».`)
    await a.mark('მ', `Нажми на первую букву`, 'мне хочется')
    a.note(`${L('მ')} в начале — «мне». Так же ${B('makvs')} — «у меня есть».`); await a.wait(2600); a.unnote()
    a.mood('think'); a.word(ka('mtkiva'), 'мне больно', 'mtkiva'); a.show('head')
    await a.tap('head', 'Бомбора трёт голову. Нажми на неё')
    a.gone('head'); a.say(ka(mt('tavi')), mt('tavi')); a.word(ka(mt('tavi')), 'у меня болит голова')
    a.note(`${B('mtkiva')} — мне больно. Что болит — как в словаре: ${B('tavi')}.`); await a.wait(3000); a.unnote(); a.hush()
    a.show('throat')
    await a.tap('throat', 'А теперь горло. Нажми')
    a.gone('throat'); a.say(ka(mt('qeli')), mt('qeli')); a.word(ka(mt('qeli')), 'у меня болит горло')
    a.cat('cheer'); a.note(`Меняется только первое слово: ${B('tavi')}, ${B('qeli')} — а ${B('mtkiva')} стоит на месте.`); await a.wait(2800)
  },
}
// Урок 3: მ — мне, გ — тебе; вежливый хвостик თ
const GTKIVAT = ka('ra_gtkivat').split(' ')[1].replace('?', '')
const EP_YOU_HURT: EpisodeDef = {
  title: 'А у тебя?', cat: { x: 84 },
  props: [{ id: 'steth', ic: 'doctor', x: 70, y: 8, w: 34 }],
  async run(a) {
    a.at(18); a.mood('think'); a.word(ka('mtkiva'), 'мне больно', 'mtkiva')
    a.note(`Кот сегодня врач. Он хочет спросить Бомбору. ${L('მ')} — это «мне». А «тебе»?`); await a.wait(2400); a.unnote()
    await a.cutAt(0, `Убери ${L('მ')} — «мне»`)
    await a.prefix({ add: 'გ', to: ka('gtkiva'), toRu: 'тебе больно', toA: 'gtkiva', choice: ['მ', 'გ'], why: { 'მ': `${L('მ')} — «мне». А врач спрашивает «тебе»` }, drag: 'Врач спрашивает Бомбору. Какая буква — «тебе»?' })
    a.catSay(ka('ra_gtkiva'), 'ra_gtkiva')
    a.note(`${L('მ')} — мне, ${L('გ')} — тебе. Так же: ${B('minda')} — ${B('ginda')}, ${B('makvs')} — ${B('gakvs')}.`); await a.wait(3400); a.unnote(); a.catHush()
    a.word(ka('gtkiva'), 'тебе больно')
    await a.morph({ add: 'თ', to: GTKIVAT, toRu: 'вам больно', drag: `Врачу и взрослым — вежливо, с ${L('თ')} на конце: прилепи` })
    a.say(ka('ra_gtkivat'), 'ra_gtkivat'); a.mood('happy')
    a.note(`${B('ra_gtkivat')} — «что у вас болит?» Тот же вежливый хвостик ${L('თ')}.`); await a.wait(3000)
  },
}
// Урок 7: «хочу» и «мне нужно»
const EP_NEED: EpisodeDef = {
  title: 'Мне нужно', scene: 'street', cat: { x: 8 },
  props: [{ id: 'pharmacy', ic: 'pharmacy', x: 76, y: 24, w: 78 }, { id: 'med', ic: 'medicine', x: 60, y: 6, w: 38 }, { id: 'doc', ic: 'doctor', x: 60, y: 6, w: 38, off: true }],
  async run(a) {
    a.at(22); a.mood('think'); a.word(ka('minda'), 'хочу', 'minda')
    await a.swap({ hint: 'Бомбора простыл. Ему не «хочется», а «нужно» — нажми на слово', to: ka('mchirdeba'), toRu: 'мне нужно', toA: 'mchirdeba' })
    a.note(`Тоже с ${L('მ')}: ${B('mchirdeba')} — мне нужно.`); await a.wait(2400); a.unnote()
    await a.drag('med', 'pup', 'Что ему нужно? Дай Бомборе лекарство')
    a.gone('med'); a.word(ka('tsamali_mchirdeba'), 'мне нужно лекарство', 'tsamali_mchirdeba'); a.mood('happy') // ⚑
    await a.wait(2200)
    a.show('doc')
    await a.tap('doc', 'А теперь нужен врач. Нажми')
    a.gone('doc'); a.pose('wave'); a.word(ka('eqimi_mchirdeba'), 'мне нужен врач', 'eqimi_mchirdeba')
    a.note(`Что нужно — впереди и как в словаре: ${B('tsamali')}, ${B('eqimi')}.`); await a.wait(3000)
  },
}
// Урок 11: «он потерял» → «я потерял» → одна буква — и «я заблудился»
const DAV = ka('davkarge'), DAVI = ka('davikarge')
const EP_LOST: EpisodeDef = {
  title: 'Потерял', scene: 'street', cat: { x: 90 },
  props: [{ id: 'pass', ic: 'passport', x: 64, y: 8, w: 36 }, { id: 'map', ic: 'lostmap', x: 64, y: 8, w: 44, off: true }],
  async run(a) {
    a.at(26); a.mood('think'); a.word(ka('dakarga'), 'он потерял', 'dakarga', true)
    a.note(`Знакомое: ${B('dakarga')} — он потерял. А если потерял я сам?`); await a.wait(2400); a.unnote()
    await a.morph({ add: 'ე', to: DAV, toRu: 'я потерял', toA: 'davkarge', drag: `Про себя — на конце ${L('ე')}: прилепи` })
    a.split([{ t: DAV.slice(0, 2), kind: 'dim' }, { t: DAV[2], kind: 'pre', ru: 'я' }, { t: DAV.slice(3, -1), kind: 'dim' }, { t: DAV.slice(-1), kind: 'end' }], 'я потерял')
    a.note(`Про себя — с ${L('ვ')} внутри и на ${L('ე')}.`); await a.wait(3000); a.unnote()
    a.word(DAV, 'я потерял')
    await a.tap('pass', 'Что потерял Бомбора? Нажми на паспорт')
    a.gone('pass'); a.say(ka('pasporti_davkarge'), 'pasporti_davkarge'); a.word(ka('pasporti_davkarge'), 'я потерял паспорт') // ⚑
    a.note(`Вещь — как в словаре: ${B('pasporti')}.`); await a.wait(2800); a.unnote(); a.hush()
    a.word(DAV, 'я потерял')
    await a.swap({ hint: 'Одна буква меняет смысл. Нажми на слово', to: DAVI, toRu: 'я заблудился', toA: 'davikarge' })
    a.show('map'); a.split([{ t: DAVI.slice(0, 3), kind: 'dim' }, { t: DAVI[3], kind: 'pre', ru: 'сам' }, { t: DAVI.slice(4), kind: 'dim' }], 'я заблудился')
    a.note(`${B('davkarge')} — потерял вещь. ${B('davikarge')} — потерялся сам.`); await a.wait(3400)
  },
}

/* ───────── Карточки сортировок ───────── */
const pickN = <T,>(list: T[], n: number) => kit.shuffle(list).slice(0, n)
// «мне / тебе» — по первой букве
const ME_YOU = { l: { cap: 'мне', ka: 'მ…' }, r: { cap: 'тебе', ka: 'გ…' } }
const meYou = (n: number): SortCard[] => pickN([['mtkiva', 'l'], ['gtkiva', 'r'], ['minda', 'l'], ['ginda', 'r'], ['makvs', 'l'], ['gakvs', 'r']] as [string, 'l' | 'r'][], n).map(([k, side]) => (
  { ic: 'ouch', frame: ka(k), ru: '', side, audio: k, why: `${B(k)} — «${kit.W(k).ru}»: ${side === 'l' ? `${L('მ')} — мне` : `${L('გ')} — тебе`}` }))
// «у меня / у него»
const ME_HE = { l: { cap: 'у меня', ka: ka('mtkiva') }, r: { cap: 'у него', ka: ka('stkiva') } }
const meHe = (n: number, pool: readonly string[] = P9): SortCard[] => pickN([...pool], n).map((p, i) => {
  const me = (i + (n > 1 ? 0 : Math.round(Math.random()))) % 2 === 0, k = me ? mt(p) : st(p)
  return { ic: p, frame: `${ka(p)} ${gap}`, ru: kit.W(k).ru, side: me ? 'l' : 'r', audio: k, why: me ? `Про себя — ${B('mtkiva')}: ${L('მ')} — «мне»` : `Про него — ${B('stkiva')}` } as SortCard
})
// «у меня есть»: вещь или кто-то живой (из «Знакомства»)
const HAVE = { l: { cap: 'вещь', ka: ka('makvs') }, r: { cap: 'кто-то живой', ka: ka('mqavs') } }
const haveCards = (): SortCard[] => {
  const out: SortCard[] = []
  for (const [id, side, ic] of [['makvs_manqana', 'l', 'taxi'], ['myavs_dzaghli', 'r', 'spot'], ['myavs_da', 'r', 'spot']] as [string, 'l' | 'r', string][]) {
    const w = kit.W('intro:' + id); if (!w) continue
    out.push({ ic, frame: w.ka.replace(side === 'l' ? ka('makvs') : ka('mqavs'), gap), ru: w.ru, side, audio: 'intro:' + id, why: side === 'l' ? `Вещь — ${B('makvs')}` : `Кто-то живой — ${B('mqavs')}` })
  }
  out.push({ ic: 'phone', frame: `${ka('teleponi')} ${gap}`, ru: 'у меня есть телефон', side: 'l', why: `Телефон — вещь: ${B('makvs')}` })
  out.push({ ic: 'passport', frame: `${ka('pasporti')} ${gap}`, ru: 'у меня есть паспорт', side: 'l', why: `Паспорт — вещь: ${B('makvs')}` })
  return kit.shuffle(out).slice(0, 4)
}
// «хочу / нужно»
const WANT_NEED = { l: { cap: 'хочу', ka: ka('minda') }, r: { cap: 'мне нужно', ka: ka('mchirdeba') } }
const wantNeed = (): SortCard[] => kit.shuffle<SortCard>([
  { ic: 'city:f_coffee', frame: `${ka('city:f_coffee')} ${gap}`, ru: 'хочу кофе', side: 'l', why: `Кофе хочется: ${B('minda')}` },
  { ic: 'medicine', frame: `${ka('tsamali')} ${gap}`, ru: 'мне нужно лекарство', side: 'r', audio: 'tsamali_mchirdeba', why: `Лекарство нужно: ${B('mchirdeba')}` },
  { ic: 'city:f_khach', frame: `${ka('city:f_khach')} ${gap}`, ru: 'хочу хачапури', side: 'l', why: `Хачапури хочется: ${B('minda')}` },
  { ic: 'doctor', frame: `${ka('eqimi')} ${gap}`, ru: 'мне нужен врач', side: 'r', audio: 'eqimi_mchirdeba', why: `Врач нужен: ${B('mchirdeba')}` },
])
// «другу / вежливо»: хвостик თ
const POLITE = { l: { cap: 'другу', ka: ka('gakvs') }, r: { cap: 'вежливо', ka: ka('gakvt') } }
const politeCards = (): SortCard[] => kit.shuffle<SortCard>([
  { ic: 'doctor', frame: ka('ra_gtkiva'), ru: '', side: 'l', audio: 'ra_gtkiva', why: `Без ${L('თ')} на конце — так спрашивают друга` },
  { ic: 'doctor', frame: ka('ra_gtkivat'), ru: '', side: 'r', audio: 'ra_gtkivat', why: `С ${L('თ')} на конце — вежливо, на «вы»` },
  { ic: 'fever', frame: ka('sitskhe_gakvt'), ru: '', side: 'r', audio: 'sitskhe_gakvt', why: `${B('gakvt')} — с ${L('თ')}: вежливо` },
  { ic: 'phone', frame: ka('gakvs'), ru: '', side: 'l', audio: 'gakvs', why: `${B('gakvs')} — без ${L('თ')}: другу` },
])
// «потерял вещь / потерялся сам»
const LOST = { l: { cap: 'потерял вещь', ka: ka('davkarge') }, r: { cap: 'потерялся сам', ka: ka('davikarge') } }
const lostCards = (): SortCard[] => kit.shuffle<SortCard>([
  { ic: 'passport', frame: `${ka('pasporti')} ${gap}`, ru: 'я потерял паспорт', side: 'l', audio: 'pasporti_davkarge', why: `Вещь потерял: ${B('davkarge')}` },
  { ic: 'lostmap', frame: gap, ru: 'я заблудился', side: 'r', audio: 'davikarge', why: `Потерялся сам — с ${L('ი')}: ${B('davikarge')}` },
  { ic: 'phone', frame: `${ka('teleponi')} ${gap}`, ru: 'я потерял телефон', side: 'l', audio: 'teleponi_davkarge', why: `Вещь потерял: ${B('davkarge')}` },
])
// «скорая / полиция» по ситуации
const WHO_HELPS = { l: { cap: 'скорая', ka: ka('sastsrapo') }, r: { cap: 'полиция', ka: ka('politsia') } }
const helpCards = (): SortCard[] => kit.shuffle<SortCard>([
  { ic: 'fever', frame: ka('sitskhe_makvs'), ru: 'у меня температура', side: 'l', audio: 'sitskhe_makvs', why: 'Температура — это к врачам: скорая' },
  { ic: 'passport', frame: ka('pasporti_davkarge'), ru: 'я потерял паспорт', side: 'r', audio: 'pasporti_davkarge', why: 'Пропал паспорт — это в полицию' },
  { ic: 'sick', frame: ka('avad_var'), ru: 'я болен', side: 'l', audio: 'avad_var', why: 'Болен — это к врачам: скорая' },
  { ic: 'phone', frame: ka('teleponi_davkarge'), ru: 'я потерял телефон', side: 'r', audio: 'teleponi_davkarge', why: 'Пропал телефон — это в полицию' },
])
// Нино про Бомбору: подпись к картинке верная?
const heTruth = (): TruthCard[] => [
  { ic: 'kbili', ka: ka(st('kbili')), truth: true, ru: 'Да: у него болит зуб', why: `Верно: ${B(st('kbili'))} — у него болит зуб`, audio: st('kbili') },
  { ic: 'quri', ka: ka(st('tavi')), truth: false, ru: `На картинке ухо: ${B(st('quri'))}`, why: 'В подписи — голова, а на картинке ухо' },
  { ic: 'tvali', ka: ka(st('tvali')), truth: true, ru: 'Да: у него болит глаз', why: `Верно: ${B(st('tvali'))} — у него болит глаз`, audio: st('tvali') },
  { ic: 'zurgi', ka: ka(st('pekhi')), truth: false, ru: `На картинке спина: ${B(st('zurgi'))}`, why: 'В подписи — нога, а на картинке спина' },
]

/* ───────── Реплики переписок ───────── */
const hurtsStep = (p: string, trap: string, o: Partial<NinoStepDef> = {}): NinoStepDef => ({
  ask: [ka('ra_gtkivat'), 'что у вас болит?', 'ra_gtkivat'], pics: [p], slots: ['what', 'hurt'], need: [ka(p), ka('mtkiva')],
  tiles: [[ka(p), 'what'], [ka(trap), 'what'], [ka('mtkiva'), 'hurt'], [ka('gtkiva'), 'hurt']],
  bad: { [ka('gtkiva')]: `${L('გ')} — это «тебе». Про себя — ${B('mtkiva')}`, [ka(trap)]: `Это «${kit.W(trap).ru}». Посмотри на картинку` },
  ru: `У меня болит ${kit.W(p).ru}.`, audio: mt(p), ...o,
})
const feverStep = (o: Partial<NinoStepDef> = {}): NinoStepDef => ({
  ask: [ka('sitskhe_gakvt'), 'у вас температура?', 'sitskhe_gakvt'], pics: ['fever'], slots: ['yes', 'what', 'have'], need: [ka('ki'), ka('sitskhe'), ka('makvs')],
  tiles: [[ka('ki'), 'yes'], [ka('sitskhe'), 'what'], [ka('makvs'), 'have'], [ka('gakvs'), 'have']],
  bad: { [ka('gakvs')]: `${B('gakvs')} — «у тебя есть». Про себя — ${B('makvs')}` },
  ru: 'Да, у меня температура.', audio: 'sitskhe_makvs', ...o,
})

/* ───────── Уроки (раздел 11.4) ───────── */
const lesson = (act: number, title: string, sub: string, levels: Level[], end: { big: string; text: string; items: string[] }) =>
  ({ act, title, sub, levels, end: { big: end.big, text: end.text, items: kit.items(end.items) } })
const careStep = (o: CareOpts): Step => S.of('careLevel', care, o)
const pillStep = (o: PillboxOpts): Step => S.of('pillboxLevel', pillbox, o)
// случайное повторение отдельным шагом урока
const randomStep = (n = 0): Step => { const r = recall.random({ n }); return Object.assign((s: HTMLElement, d: () => void) => r(s, d), { mech: 'recall' }) }

const PLAN: LessonFactory[] = [
  // ───── Часть I: что болит ─────
  () => lesson(0, 'Болит голова', 'მტკივა — мне больно', [
    { review: true, name: 'Из «Кафе»: хочу или покупаю', run: recall.cityFood.wantBuy() },
    { name: 'Мультик: мне больно', run: S.episode(EP_HURTS) },
    { name: 'Голова, горло, живот', run: S.learnRow(P3) },
    { name: 'Помоги Бомборе', run: careStep({ rounds: 4, parts: 3 }) },
    { name: 'Что болит — на слух', run: S.bubbleRounds({ pool: P3.map(mt), n: 3, rounds: 3, listen: true }) },
  ], { big: ka(mt('tavi')), text: 'Ты умеешь сказать, что болит: слово + მტკივა.', items: [...P3, mt('tavi')] }),

  () => lesson(0, 'Руки, ноги, спина', 'ещё три слова про тело', [
    // чужая механика по имени; пока «Сделай, пожалуйста» не в сборке — запасной шаг на своих словах
    { review: true, name: 'Сделай, что просят', run: recall.use('plans-requests.doLevel', { asks: [{ verb: 'give', thing: 'tsqali' }, { verb: 'sit' }, { verb: 'give', thing: 'qveli' }] }, S.catchLevel({ pool: P3, rounds: 3 })) },
    { name: 'Рука, нога, спина', run: S.learnRow(['kheli', 'pekhi', 'zurgi', 'aq_mtkiva']) },
    { name: 'Подпиши', run: S.labelLevel(['kheli', 'pekhi', 'zurgi', 'tavi']) },
    { name: 'Спина — сзади', run: careStep({ rounds: 5, parts: 6, turn: true }) },
    { name: 'Пары', run: S.pairsLevel(P6) },
  ], { big: 'шесть слов про тело', text: 'Спина сзади — Бомбору пришлось повернуть.', items: ['kheli', 'pekhi', 'zurgi', 'aq_mtkiva'] }),

  () => lesson(0, 'Что у тебя болит?', 'რა გტკივა?', [
    { review: true, name: 'Тело — на слух', run: S.catchLevel({ pool: P6, rounds: 4 }) },
    { name: 'Мультик: а у тебя?', run: S.episode(EP_YOU_HURT) },
    { name: 'На приёме', run: (() => { const c = chatDoc(); return talk(c, hurtsStep('qeli', 'tavi', { guide: true }), hurtsStep('zurgi', 'mutseli')) })() },
    { name: 'Врач спрашивает тебя', run: careStep({ rounds: 3, parts: 6, who: 'you' }) },
    { name: 'Мне или тебе', run: S.sortRounds({ cards: meYou(5), zones: ME_YOU, intro: 'Смотри на первую букву' }) },
  ], { big: 'отвечаешь врачу', text: 'რა გტკივათ? — что у вас болит? Ответ — с მტკივა.', items: ['ra_gtkiva', 'ra_gtkivat', 'gtkiva'] }),

  () => lesson(0, 'Глаз, ухо, зуб', 'и как сказать про другого', [
    { review: true, name: 'Прочитай и найди', run: S.bubbleRounds({ pool: P6, n: 3, rounds: 3 }) },
    { name: 'Глаз, ухо, зуб', run: S.learnRow(['tvali', 'quri', 'kbili']) },
    { name: 'Девять мест — на слух', run: careStep({ rounds: 5, parts: 9, ear: true, turn: true }) },
    { name: 'Нино про Бомбору', run: S.truthRounds({ cards: heTruth(), rounds: 3, intro: 'სტკივა — «у него болит». Подпись про картинку?' }) },
    { name: 'У меня или у него', run: S.sortRounds({ cards: meHe(4), zones: ME_HE }) },
  ], { big: 'девять слов про тело', text: 'მტკივა — у меня, გტკივა — у тебя, სტკივა — у него.', items: ['tvali', 'quri', 'kbili', 'stkiva'] }),

  () => lesson(0, 'Как ты?', 'финал части «Что болит»', [
    { review: true, name: 'Помоги на слух', run: careStep({ rounds: 3, parts: 9, ear: true }) },
    { name: 'Как ты?', run: S.learnRow(['rogor_khar', 'avad_var', 'kargad_var']) },
    { name: 'Нино пишет', run: (() => { const c = chatNino(); return talk(c,
      { ask: [ka('rogor_khar'), 'как ты?', 'rogor_khar'], pics: ['sick'], slots: ['feel'], need: [ka('avad_var')], tiles: [[ka('avad_var'), 'feel'], [ka('kargad_var'), 'feel']],
        bad: { [ka('kargad_var')]: `${B('kargad_var')} — «я в порядке». А на картинке Бомбора болеет` }, ru: 'Я болен.', audio: 'avad_var', guide: true },
      { cue: 'Скажи, что болит', pics: ['qeli'], slots: ['what', 'hurt'], need: [ka('qeli'), ka('mtkiva')], tiles: [[ka('qeli'), 'what'], [ka('tavi'), 'what'], [ka('mtkiva'), 'hurt'], [ka('gtkiva'), 'hurt']],
        bad: { [ka('gtkiva')]: `${L('გ')} — это «тебе». Про себя — ${B('mtkiva')}`, [ka('tavi')]: 'Это «голова». На картинке горло' }, ru: 'У меня болит горло.', audio: mt('qeli') }) })() },
    { name: 'Смесь', run: kit.mix([
      P.of('careLevel', care, { rounds: 1, parts: 9, turn: true }), P.sort(() => meHe(1), ME_HE),
      P.bubble({ pool: P9.map(mt), listen: true }), recall.random(), P.of('careLevel', care, { rounds: 1, parts: 9, who: 'you' })]) },
  ], { big: 'первая открытка на стене', text: 'Скажешь, как ты и что болит. В кабинете врача копятся открытки — по одной за урок.', items: ['rogor_khar', 'avad_var', 'kargad_var'] }),

  // ───── Часть II: аптека и врач ─────
  () => lesson(1, 'Температура', 'სიცხე მაქვს', [
    { review: true, name: 'Из «Знакомства»: у меня есть…', run: S.sortRounds({ cards: haveCards(), zones: HAVE, intro: 'Вещь — მაქვს, кто-то живой — მყავს' }) },
    { name: 'Жар, кашель, простуда', run: S.learnRow(['sitskhe', 'sitskhe_makvs', 'khvela', 'gatsieba']) },
    { name: 'Врач спрашивает', run: talk(chatDoc(), feverStep({ guide: true })) },
    { name: 'Грелка или градусник', run: careStep({ rounds: 4, parts: ['fever', 'tavi', 'qeli', 'mutseli'] }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['sitskhe', 'khvela', 'gatsieba'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], { big: ka('sitskhe_makvs'), text: 'Температура — как вещь: «у меня есть», მაქვს.', items: ['sitskhe', 'sitskhe_makvs', 'khvela', 'gatsieba'] }),

  () => lesson(1, 'Мне нужен врач', 'მჭირდება — мне нужно', [
    { review: true, name: 'Такси по городу', run: recall.city.taxi({ rides: 1 }) },
    { name: 'Мультик: мне нужно', run: S.episode(EP_NEED) },
    { name: 'Нино и аптека', run: talk(chatNino(),
      { cue: 'Скажи: мне нужен врач', pics: ['doctor'], slots: ['what', 'need'], need: [ka('eqimi'), ka('mchirdeba')], tiles: [[ka('eqimi'), 'what'], [ka('tsamali'), 'what'], [ka('mchirdeba'), 'need'], [ka('minda'), 'need']],
        bad: { [ka('minda')]: `${B('minda')} — «хочу». А «нужно» — ${B('mchirdeba')}`, [ka('tsamali')]: 'Это «лекарство». На картинке врач' }, ru: 'Мне нужен врач.', audio: 'eqimi_mchirdeba', guide: true },
      { cue: 'В аптеке вежливо попроси лекарство', pics: ['medicine'], slots: ['what', 'pol'], need: [ka('tsamali'), ka('momecit')], tiles: [[ka('tsamali'), 'what'], [ka('eqimi'), 'what'], [ka('momecit'), 'pol'], [ka('mtkiva'), 'pol']],
        bad: { [ka('mtkiva')]: `${B('mtkiva')} — «болит». Проси: ${B('momecit')} — дайте`, [ka('eqimi')]: 'Это «врач». На картинке лекарство' }, ru: 'Дайте лекарство.', audio: 'tsamali_momecit' }) }, // ⚑
    { name: 'Прилавок: вода и чай', run: recall.cityFood.counter({ orders: [['f_water'], ['f_tea']] }) },
    { name: 'Хочу или нужно', run: S.sortRounds({ cards: wantNeed(), zones: WANT_NEED }) },
  ], { big: ka('eqimi_mchirdeba'), text: 'მჭირდება — мне нужно. Что нужно — впереди.', items: ['mchirdeba', 'eqimi_mchirdeba', 'tsamali', 'aptiaqi'] }),

  () => lesson(1, 'Три раза в день', 'рецепт и таблетница', [
    { review: true, name: 'Часы: на слух', run: recall.myDay.hand({ listen: true, hours: [1, 2, 3, 4, 5] }) },
    { name: 'Таблетка и рецепт', run: S.learnRow(['abi', 'retsepti', 'erti_abi', 'dgeshi_samjer']) },
    { name: 'Таблетница', run: pillStep({ recipes: [{ pill: 'white', times: 3, n: 1 }, { pill: 'pink', times: 3, n: 1 }, { pill: 'blue', times: 3, n: 2 }] }) },
    { name: 'Нино спрашивает', run: talk(chatNino(), { cue: 'Что сказал врач? Одна таблетка три раза в день', slots: ['count', 'freq'], need: [ka('erti_abi'), ka('dgeshi_samjer')],
      tiles: [[ka('erti_abi'), 'count'], [ka('ori_abi'), 'count'], [ka('dgeshi_samjer'), 'freq'], [ka('sagamos'), 'freq']],
      bad: { [ka('ori_abi')]: `${B('ori_abi')} — две таблетки. Врач сказал: одна`, [ka('sagamos')]: `${B('sagamos')} — «вечером». А надо три раза в день` }, ru: 'Одна таблетка три раза в день.', audio: 'erti_abi_dgeshi_samjer', guide: true }) }, // ⚑
    { name: 'Сколько стоит', run: recall.cityFood.price({ rounds: [['f_water'], ['f_tea', 'f_water']] }) },
  ], { big: ka('erti_abi_dgeshi_samjer'), text: 'Одна таблетка три раза в день — так пишут в рецепте.', items: ['abi', 'retsepti', 'erti_abi', 'dgeshi_samjer'] }),

  () => lesson(1, 'Выпейте и отдохните', 'что говорит врач', [
    { review: true, name: 'Другу или вежливо', run: S.sortRounds({ cards: politeCards(), zones: POLITE, intro: 'Вежливо — с თ на конце' }) },
    { name: 'Что назначил врач', run: S.learnRow(['daliet', 'tsqali_daliet', 'daisvenet', 'chamis_shemdeg']) },
    { name: 'Сделай, что просит врач', run: recall.use('plans-requests.doLevel', { asks: [{ verb: 'give', thing: 'tsqali' }, { verb: 'give', thing: 'qveli' }, { verb: 'give', thing: 'marili' }], polite: true }, S.bubbleRounds({ pool: ['tsqali_daliet', 'daisvenet', 'chamis_shemdeg'], n: 3, rounds: 3, listen: true, hint: false })) },
    { name: 'Утром и вечером', run: pillStep({ ear: true, recipes: [{ pill: 'white', when: ['m', 'e'], n: 1 }, { pill: 'blue', when: ['e'], n: 2, after: true }, { pill: 'pink', when: ['m'], n: 1, after: true }] }) },
    { name: 'Назначения по порядку', run: S.orderLevel({ keys: ['tsqali_daliet', 'erti_abi', 'daisvenet'], listen: true, who: 'Врач', sub: 'говорит, что делать', ava: 'ე' }) },
  ], { big: 'понимаешь назначения', text: 'დალიეთ, დაისვენეთ — вежливые просьбы с თ на конце.', items: ['daliet', 'tsqali_daliet', 'daisvenet', 'chamis_shemdeg'] }),

  () => lesson(1, 'У врача', 'финал части «Аптека и врач»', [
    { review: true, name: 'Два рецепта', run: pillStep({ recipes: [{ pill: 'pink', times: 3, n: 1 }, { pill: 'white', when: ['m', 'e'], n: 2 }] }) },
    { name: 'Аллергия и больница', run: S.learnRow(['alergia', 'saavadmqopo']) },
    { name: 'Смесь', run: kit.mix([
      P.of('careLevel', care, { rounds: 1, parts: 9, who: 'you' }), P.nino(feverStep(), chatDoc()),
      P.of('pillboxLevel', pillbox, { recipes: [[{ pill: 'white', times: 3, n: 1 }, { pill: 'blue', when: ['e'], n: 1 }]] }), recall.random(),
      P.of('careLevel', care, { rounds: 1, parts: ['fever', 'qeli', 'zurgi', 'kbili'], ear: true })]) },
    { name: 'Приём у врача', run: (() => { const c = chatDoc(); return talk(c, hurtsStep('tavi', 'qeli'), feverStep({ reply: [ka('tsqali_daliet'), 'выпейте воды'] }),
      { cue: 'Поблагодари врача', slots: ['thanks'], need: [ka('madloba')], tiles: [[ka('madloba'), 'thanks'], [ka('ki'), 'thanks'], [ka('minda'), 'thanks']],
        bad: { [ka('ki')]: `${B('ki')} — «да»`, [ka('minda')]: `${B('minda')} — «хочу»` }, ru: 'Спасибо.', audio: 'madloba', reply: [ka('daisvenet'), 'отдохните'] }) })() },
    { name: 'Что назначили — на слух', run: S.bubbleRounds({ pool: ['tsqali_daliet', 'daisvenet', 'erti_abi_dgeshi_samjer', 'chamis_shemdeg'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], { big: 'Бомбора без шарфа', text: 'Ты прошёл приём у врача: сказал, что болит, и понял назначения.', items: ['alergia', 'saavadmqopo'] }),

  // ───── Часть III: срочно ─────
  () => lesson(2, 'Потерял', 'დავკარგე — я потерял', [
    { review: true, name: 'Кто это сделал', run: recall.use('past-who.caseLevel', { suspects: 2 }) },
    { name: 'Мультик: потерял', run: S.episode(EP_LOST) },
    { name: 'Паспорт и кошелёк', run: S.learnRow(['pasporti', 'sapule', 'davkarge', 'davikarge']) },
    { name: 'Потерял или заблудился', run: S.sortRounds({ cards: lostCards(), zones: LOST }) },
    { name: 'В полиции', run: talk(chatPolice(), { ask: [ka('ra_mokhda'), 'что случилось?', 'ra_mokhda'], pics: ['passport'], slots: ['what', 'do'], need: [ka('pasporti'), ka('davkarge')],
      tiles: [[ka('pasporti'), 'what'], [ka('teleponi'), 'what'], [ka('davkarge'), 'do'], [ka('davikarge'), 'do']],
      bad: { [ka('davikarge')]: `${B('davikarge')} — «я заблудился». Вещь — ${B('davkarge')}`, [ka('teleponi')]: 'Это «телефон». На картинке паспорт' }, ru: 'Я потерял паспорт.', audio: 'pasporti_davkarge', guide: true }) }, // ⚑
  ], { big: ka('pasporti_davkarge'), text: 'დავკარგე — потерял вещь. დავიკარგე — потерялся сам.', items: ['davkarge', 'pasporti', 'sapule', 'davikarge'] }),

  () => lesson(2, 'Помогите!', 'как спокойно позвать на помощь', [
    { review: true, name: 'Сделай, что просят', run: recall.use('plans-requests.doLevel', { asks: [{ verb: 'give', thing: 'tsqali' }, { verb: 'give', thing: 'qveli' }, { verb: 'give', thing: 'marili' }], polite: true }, S.catchLevel({ pool: ['pasporti', 'sapule', 'teleponi', 'chanta'], rounds: 3 })) },
    { name: 'Позвать на помощь', run: S.learnRow(['damekhmaret', 'politsia', 'gamoidzakhet_sastsrapo', 'gamoidzakhet_politsia']) },
    { name: 'Скорая или полиция', run: S.sortRounds({ cards: helpCards(), zones: WHO_HELPS }) },
    { name: 'Попроси прохожего', run: talk(chatStreet(),
      { cue: 'Тебе нехорошо на улице. Попроси вызвать скорую', pics: ['ambulance'], slots: ['call', 'whom'], need: [ka('gamoidzakhet'), ka('sastsrapo')], tiles: [[ka('gamoidzakhet'), 'call'], [ka('momecit'), 'call'], [ka('sastsrapo'), 'whom'], [ka('politsia'), 'whom']],
        bad: { [ka('politsia')]: 'Это «полиция». Нехорошо — нужна скорая', [ka('momecit')]: `${B('momecit')} — «дайте». Вызовите — ${B('gamoidzakhet')}` }, ru: 'Вызовите скорую.', audio: 'gamoidzakhet_sastsrapo', guide: true },
      { cue: 'Пропал паспорт. Попроси вызвать полицию', pics: ['police'], slots: ['call', 'whom'], need: [ka('gamoidzakhet'), ka('politsia')], tiles: [[ka('gamoidzakhet'), 'call'], [ka('damekhmaret'), 'call'], [ka('politsia'), 'whom'], [ka('sastsrapo'), 'whom']],
        bad: { [ka('sastsrapo')]: 'Это «скорая». Пропал паспорт — нужна полиция', [ka('damekhmaret')]: `${B('damekhmaret')} — «помогите мне». Здесь — «вызовите»` }, ru: 'Вызовите полицию.', audio: 'gamoidzakhet_politsia' }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['damekhmaret', 'gamoidzakhet_sastsrapo', 'gamoidzakhet_politsia'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], { big: ka('damekhmaret') + '!', text: 'Позвать на помощь — спокойно и вежливо, с თ на конце.', items: ['damekhmaret', 'gamoidzakhet_sastsrapo', 'politsia', 'gamoidzakhet_politsia'] }),

  () => lesson(2, 'Ещё раз, пожалуйста', 'если не расслышал', [
    { review: true, name: 'Из «Знакомства»: как дела', run: (() => {
      const q = kit.W('intro:rogor'), a = kit.W('intro:kargad_madloba'), [w1, w2] = (a?.ka ?? '').split(/,\s*/)
      return talk(chatNino(), { ask: [q?.ka ?? ka('rogor_khar'), 'как дела?', q ? 'intro:rogor' : 'rogor_khar'], cue: 'ответь: хорошо, спасибо', slots: ['feel', 'thanks'], need: [w1, w2],
        tiles: [[w1, 'feel'], [w2, 'thanks'], [ka('ki'), 'thanks']], bad: { [ka('ki')]: `${B('ki')} — «да»` }, ru: 'Хорошо, спасибо.', audio: 'intro:kargad_madloba' })
    })() },
    { name: 'Не понял? Скажи', run: S.learnRow(['ar_mesmis', 'nela_gtkhovt', 'kidev_ertkhel', 'mitkharit']) },
    { name: 'Прохожий говорит быстро', run: talk(chatStreet(),
      { cue: 'Прохожий сказал что-то очень быстро. Скажи, что не понял', slots: ['say'], need: [ka('ar_mesmis')], tiles: [[ka('ar_mesmis'), 'say'], [ka('kargi'), 'say'], [ka('madloba'), 'say']],
        bad: { [ka('kargi')]: `${B('kargi')} — «хорошо». Но ты же не понял`, [ka('madloba')]: `${B('madloba')} — «спасибо». Сначала скажи, что не понял` }, ru: 'Я не понимаю.', audio: 'ar_mesmis', guide: true },
      { cue: 'Попроси говорить медленнее', slots: ['speed', 'pol'], need: [ka('nela'), ka('gtkhovt')], tiles: [[ka('nela'), 'speed'], [ka('chkara'), 'speed'], [ka('gtkhovt'), 'pol'], [ka('madloba'), 'pol']],
        bad: { [ka('chkara')]: `${B('chkara')} — «быстро». Тебе нужно ${B('nela')} — медленно`, [ka('madloba')]: `${B('madloba')} — «спасибо». В просьбе — ${B('gtkhovt')}` }, ru: 'Медленнее, пожалуйста.', audio: 'nela_gtkhovt' }, // ⚑
      { cue: 'И попроси повторить', slots: ['say'], need: [ka('kidev_ertkhel')], tiles: [[ka('kidev_ertkhel'), 'say'], [ka('nela'), 'say'], [ka('ar_mesmis'), 'say']],
        bad: { [ka('nela')]: `${B('nela')} — «медленно». Повторить — ${B('kidev_ertkhel')}`, [ka('ar_mesmis')]: 'Это ты уже сказал. Теперь попроси ещё раз' }, ru: 'Ещё раз.', audio: 'kidev_ertkhel',
        reply: [`${ka('aptiaqi')} ${ka('city:near')}`, 'аптека близко — теперь понятно'] }) },
    { name: 'Такси: на слух', run: recall.city.taxi({ rides: 1, ear: true }) },
    { name: 'Что сказать — на слух', run: S.bubbleRounds({ pool: ['ar_mesmis', 'nela_gtkhovt', 'kidev_ertkhel', 'mitkharit'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Случайное повторение', run: randomStep() },
  ], { big: 'переспросишь и поймёшь', text: 'არ მესმის. ნელა, გთხოვთ. კიდევ ერთხელ — и тебе повторят.', items: ['ar_mesmis', 'nela_gtkhovt', 'kidev_ertkhel', 'mitkharit'] }),

  () => lesson(2, 'Нашёл!', 'сообщение Бомборы из Тбилиси', [
    { review: true, name: 'Где был вчера', run: recall.use('past-yesterday.trailLevel', { rounds: 2, seq: 3 }) },
    { name: 'Нашёл и посольство', run: S.learnRow(['vipove', 'saelcho']) },
    { name: 'Сообщение Бомборы', run: S.readLevel({ title: 'Бомбора пишет Нино', text: Object.entries(DATA.PHRASES).map(([k, p]) => [p.ka, p.ru, k] as [string, string, string]),
      qs: [['Бомбора сейчас в Тбилиси', true], ['Он потерял телефон', false], ['Вчера он был в кафе', true], ['Паспорт нашёлся в гостинице', false], ['Завтра он едет домой', true]] }) },
    { name: 'Нино спрашивает', run: talk(chatNino(), { ask: [ka('ra_mokhda'), 'что случилось?', 'ra_mokhda'], pics: ['passport', 'found'], slots: ['what', 'found'], need: [ka('pasporti'), ka('vipove')],
      tiles: [[ka('pasporti'), 'what'], [ka('sapule'), 'what'], [ka('vipove'), 'found'], [ka('davkarge'), 'found']],
      bad: { [ka('davkarge')]: `${B('davkarge')} — «потерял». А паспорт уже нашёлся: ${B('vipove')}`, [ka('sapule')]: 'Это «кошелёк». Бомбора нашёл паспорт' }, ru: 'Я нашёл паспорт.', audio: 'vipove' }) },
    { name: 'Планы на неделю', run: recall.use('plans-tomorrow.weekLevel', { days: 3, plans: [{ day: 'khval', act: 'go_bazaar' }, { day: 'zeg', act: 'go_sea' }, { day: 'khval', act: 'be_home' }] }, randomStep(1)) },
    { name: 'Пары: вещи', run: S.pairsLevel(['pasporti', 'sapule', 'teleponi', 'chanta', 'saelcho', 'vipove']) },
  ], { big: 'паспорт нашёлся', text: 'ვიპოვე — я нашёл. Ты прочитал целое сообщение по-грузински.', items: ['vipove', 'saelcho'] }),

  // ───── Финал: что случилось? ─────
  (ctx) => {
    const RU: Record<string, string> = {}
    for (const w of Object.values(DATA.WORDS)) if (!w.ka.includes(' ')) RU[w.ka] = w.ru
    Object.assign(RU, { 'არ': 'не', 'მესმის': 'понимаю' })
    const qs: TalkQ[] = DATA.QUESTIONS.map((q) => q.ka
      ? { q: q.ru, ka: q.ka, audio: q.audio, words: [...q.answer, ...(q.traps ?? [])] }
      : { q: q.ru, ru: q.ru, words: [...q.answer, ...(q.traps ?? [])] })
    const has = (w: string[], k: string) => w.includes(ka(k))
    kit.talkGame({
      title: 'Что случилось?', sub: ctx.sub, who: 'спрашивает за врача и прохожего', qs, ka: true, again: ctx.again, bank: ctx.bank, final: true,
      pre: [
        { name: 'Что болит — на слух', run: careStep({ rounds: 4, parts: 9, who: 'mix', ear: true, turn: true }) },
        { name: 'Рецепт на слух', run: pillStep({ ear: true, recipes: [{ pill: 'white', times: 3, n: 1 }, [{ pill: 'pink', when: ['m', 'e'], n: 1 }, { pill: 'blue', when: ['e'], n: 2 }]] }) },
      ],
      can: ['Скажу, что болит', 'Пойму врача и рецепт', 'Попрошу о помощи', 'Скажу, что потерял, и переспрошу, если не расслышал'],
      rules: {
        ru: RU, praise: 'Бомбора здоров и гуляет по набережной.',
        topics: { hurt: '«Что у тебя болит?»', lost: '«Потерял»', slow: '«Ещё раз, пожалуйста»', help: '«Помогите!»', fever: '«Температура»' },
        fix: {
          [ka('gtkiva')]: [ka('mtkiva'), `${B('gtkiva')} — «у тебя болит». Про себя — ${B('mtkiva')}`, 'hurt'],
          [ka('davikarge')]: [ka('davkarge'), `${B('davikarge')} — «я заблудился». Потерял вещь — ${B('davkarge')}`, 'lost'],
          [ka('dakarga')]: [ka('davkarge'), `${B('dakarga')} — «он потерял». Про себя — ${B('davkarge')}`, 'lost'],
          [ka('chkara')]: [ka('nela'), `${B('chkara')} — «быстро». Просишь медленнее — ${B('nela')}`, 'slow'],
          [ka('gakvs')]: [ka('makvs'), `${B('gakvs')} — «у тебя есть». Про себя — ${B('makvs')}`, 'fever'],
        },
        checks: [(words, _out, fixes, topics) => {
          if (has(words, 'gamoidzakhet') && has(words, 'politsia') && !has(words, 'sastsrapo')) { fixes.push(`Тебе нехорошо — нужна скорая: ${B('gamoidzakhet_sastsrapo')}`); topics.add('help') }
          if (has(words, 'sastsrapo') && has(words, 'momecit')) { fixes.push(`${B('momecit')} — «дайте». Скорую вызывают: ${B('gamoidzakhet')}`); topics.add('help') }
          if (has(words, 'pasporti') && (has(words, 'davkarge') || has(words, 'davikarge') || has(words, 'dakarga'))) { fixes.push(`Просили про телефон: ${B('teleponi_davkarge')}`); topics.add('lost') }
          if (has(words, 'minda') && (has(words, 'qeli') || has(words, 'tavi'))) { fixes.push(`${B('minda')} — «хочу». Болит — ${B('mtkiva')}`); topics.add('hurt') }
          if (has(words, 'sitskhe') && has(words, 'mtkiva')) { fixes.push(`Температура не «болит», она «есть»: ${B('sitskhe_makvs')}`); topics.add('fever') }
        }],
      },
    })
  },
]
/** Сколько слов и фраз добавляет каждый урок в копилку (раздел 11.4 плана): всего 48. */
export const ADDS: number[] = [4, 4, 3, 4, 2, 4, 3, 4, 4, 2, 4, 4, 4, 2, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
