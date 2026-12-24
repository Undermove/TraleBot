// Модуль «Туда и обратно» (plans-directions) — раздел 10 плана A2. Грузится лениво, когда ученик открывает урок.
// Памятка строителю — lessonkit/README.md. Грузинский — только из таблицы материала (material.json рядом).
// ⚑ — фразы и формы, которые покажут носителю: все они лежат в data.ts (PHRASES) и помечены там же;
// составные «место + движение» в ходах по дому (ეზოში შევდივარ, აივანზე გავედი …) собираются из двух слов таблицы — тоже ⚑.
import { createKit } from '../../lessonkit'
import type { EndItem, EpisodeDef, LessonFactory, Level, NinoStepDef, SortCard, TruthCard } from '../../lessonkit'
import { META } from './meta'
import './plans-directions.css' // цвета приставок нужны уже в первом мультике, до первой механики
import { DATA, DIRS, HERE } from './data'
import { ART } from './art'
import { MECHANICS, type FlickOpts, type HouseMove, type HouseOpts } from './mechanics'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const PH = DATA.PHRASES
const house = MECHANICS.houseLevel(kit), flick = MECHANICS.flickLevel(kit)
const H = (o: HouseOpts) => S.of('houseLevel', house, o)
const F = (o: FlickOpts) => S.of('flickLevel', flick, o)
const HP = (o: HouseOpts) => P.of('houseLevel', house, o)
const FP = (o: FlickOpts) => P.of('flickLevel', flick, o)
kit.CAP.ask = 'просьба'; kit.CAP.ok = 'ответ'; kit.CAP.move = 'иду'

const b = (ka: string) => `<b lang="ka">${ka}</b>`
const phrase = (k: string, ic: string): EndItem => [k, PH[k].ka.replace(/\.$/, ''), PH[k].ru.replace(/\.$/, '').toLowerCase(), ic]
const card = (k: string, side: 'l' | 'r', why: string, pic = false, ru = false): SortCard => ({ ic: pic ? k : undefined, frame: W(k).ka, ru: ru ? W(k).ru : '', side, why, audio: k })

/* ───────── сортировки ───────── */
const TH = { l: { cap: 'туда, от меня', ka: '' }, r: { cap: 'сюда, ко мне', ka: HERE.pre } }
const thCards = (): SortCard[] => kit.shuffle([
  card('mivdivar', 'l', `${b('მივდივარ')} — иду туда`), card('movdivar', 'r', `${b('მოვდივარ')} — иду сюда: внутри ${b('მო')}`),
  card('modi', 'r', `${b('მოდი')} — иди сюда`), card('tsadi', 'l', `${b('წადი')} — уходи, прочь`),
])
const IO = { l: { cap: 'внутри', ka: 'შიგნით' }, r: { cap: 'снаружи', ka: 'გარეთ' } }
const ioCards = (): SortCard[] => kit.shuffle([
  { ic: 'room', frame: W('otaxi').ka, ru: 'комната', side: 'l', why: `Комната — внутри: ${b('შიგნით')}`, audio: 'otaxi' },
  { ic: 'yard', frame: W('ezo').ka, ru: 'двор', side: 'r', why: `Двор — снаружи: ${b('გარეთ')}`, audio: 'ezo' },
  { ic: 'city:street', frame: W('city:street').ka, ru: 'улица', side: 'r', why: `Улица — снаружи: ${b('გარეთ')}`, audio: 'city:street' },
  { ic: 'inside', frame: W('shignit').ka, ru: '', side: 'l', why: `${b('შიგნით')} — внутри`, audio: 'shignit' },
])
const ME = { l: { cap: 'я', ka: '' }, r: { cap: 'он', ka: '' } }
const meCards = (keys: [string, 'l' | 'r'][]) => () => keys.map(([k, side]) => card(k, side, side === 'l' ? `${b(W(k).ka)} — «${W(k).ru}»: это про себя` : `${b(W(k).ka)} — «${W(k).ru}»: это про него`, false, true))
const WHEN = (l: string, r: string) => ({ l: { cap: l, ka: '' }, r: { cap: r, ka: '' } })
const whenCards = (keys: [string, 'l' | 'r'][], hint = true) => () => keys.map(([k, side]) => card(k, side, `${b(W(k).ka)} — «${W(k).ru}»`, false, hint))
const UO = { l: { cap: 'вверх', ka: DIRS.up.pre }, r: { cap: 'через', ka: DIRS.over.pre } }
const uoCards = (): SortCard[] => kit.shuffle([
  card('avdivar', 'l', `${b('ა')} — вверх`), card('gadavdivar', 'r', `${b('გადა')} — через`), card('gadavedi', 'r', `${b('გადა')} — через: я перешёл`),
  card('kibe', 'l', 'По лестнице — вверх', true), card('xidi', 'r', 'По мосту — через', true),
])
const HT = { l: { cap: 'туда', ka: '' }, r: { cap: 'сюда', ka: HERE.pre } }
const htCards = (): SortCard[] => kit.shuffle([
  card('shedis', 'l', `${b('შედის')} — входит туда`, false, false), card('shemodis', 'r', `${b('შემოდის')} — входит сюда: внутри ${b('მო')}`),
  card('gadis', 'l', `${b('გადის')} — выходит туда`), card('gamodis', 'r', `${b('გამოდის')} — выходит сюда: внутри ${b('მო')}`),
  card('shemovida', 'r', `${b('შემოვიდა')} — вошёл сюда: внутри ${b('მო')}`), card('shevida', 'l', `${b('შევიდა')} — вошёл туда`),
])

/* ───────── мультики (план, 10.3) ───────── */
// приставка, прилепленная в мультике, красится в цвет своего направления — тот же, что в доме и на шайбе
const PRE_COLOR: Record<string, string> = { ...Object.fromEntries(Object.values(DIRS).map((d) => [d.pre, d.color])), [HERE.pre]: HERE.color }
const tint = () => document.querySelectorAll<HTMLElement>('.md.plans-directions .tword i.pre').forEach((el) => { const c = PRE_COLOR[el.textContent ?? '']; if (c && el.style.color !== c) el.style.color = c })
if (typeof MutationObserver === 'function' && typeof document !== 'undefined') new MutationObserver(tint).observe(document.documentElement, { childList: true, subtree: true })
const pc = (t: string, kind: string, ru?: string) => ({ t, kind: kind as 'pre', ru })
const mid = (t: string, ru?: string) => ({ t, kind: 'mid' as const, ru })

// Урок 1: знакомое «иду туда» — и та же серединка с новой приставкой
const EP_IN: EpisodeDef = {
  title: 'Внутрь', scene: 'street',
  props: [{ id: 'house', ic: 'ep_door', x: 72, y: 14, w: 124 }, { id: 'out', ic: 'ep_spot', x: 20, y: 0, w: 84 }],
  async run(a) {
    a.at(8); a.split([pc('მი', 'pre', 'туда'), mid('ვდივარ', 'иду')], 'иду туда'); await a.wait(900)
    await a.drag('pup', 'house', 'Заведи Бомбору в дверь'); await a.move(60); a.away(true)
    a.split([pc('შე', 'pre d-in', 'внутрь'), mid('ვდივარ')], 'вхожу'); kit.say('shevdivar')
    a.note(`${b('შე')} — внутрь.`); await a.wait(2200); a.unnote()
    a.away(false); await a.drag('pup', 'out', 'А теперь выведи его наружу'); await a.move(12)
    a.split([pc('გა', 'pre d-out', 'наружу'), mid('ვდივარ')], 'выхожу'); kit.say('gavdivar')
    a.note(`${b('გა')} — наружу. Серединка та же: ${b('ვდივარ')} — иду.`); await a.wait(2600)
  },
}
// Урок 3: вчера — серединка ვედი, приставка говорит куда
const EP_PAST: EpisodeDef = {
  title: 'Вошёл', scene: 'street', calendar: -1,
  props: [{ id: 'house', ic: 'ep_door', x: 72, y: 14, w: 124 }],
  async run(a) {
    a.at(14); a.split([[pc('წა', 'pre', 'туда'), mid('ვედი')], [pc('მო', 'pre d-here', 'сюда'), mid('ვედი')]], 'пошёл, пришёл')
    a.note(`Это ты знаешь: ${b('ვედი')} — про вчера.`); await a.wait(2400); a.unnote()
    a.word('ვედი', '…вчера'); await a.move(60); a.away(true)
    await a.prefix({ add: 'შე', to: 'შევედი', toRu: 'я вошёл', toA: 'shevedi', choice: ['შე', 'გა'], why: { 'გა': `${b('გა')} — наружу. А он вошёл в дом` }, drag: 'Бомбора вошёл в дом. Какая приставка?' })
    a.away(false); await a.move(14); a.word('ვედი', '…вчера')
    await a.prefix({ add: 'გა', to: 'გავედი', toRu: 'я вышел', toA: 'gavedi', choice: ['შე', 'გა'], why: { 'შე': `${b('შე')} — внутрь. А он вышел` }, drag: 'А теперь он вышел. Какая приставка?' })
    a.note(`Вчера — ${b('ვედი')}, а приставка говорит куда.`); await a.wait(2400)
  },
}
// Урок 6: лестница — вверх и вниз; запоминалка из знакомых слов (учебный приём, не про происхождение слов)
const EP_UP: EpisodeDef = {
  title: 'Вверх и вниз', scene: 'street',
  props: [{ id: 'stairs', ic: 'ep_stairs', x: 50, y: 2, w: 176 }, { id: 'top', ic: 'ep_spot', x: 74, y: 50, w: 70 }, { id: 'bottom', ic: 'ep_spot', x: 18, y: 0, w: 70 }],
  async run(a) {
    a.at(6); a.word('ვდივარ', 'иду…'); await a.wait(700)
    await a.drag('pup', 'top', 'Веди Бомбору вверх по лестнице'); await a.move(58, 46)
    a.split([pc('ა', 'pre d-up', 'вверх'), mid('ვდივარ')], 'поднимаюсь'); kit.say('avdivar')
    a.note(`${b('ა')} — вверх.`); await a.wait(2200); a.unnote()
    await a.drag('pup', 'bottom', 'А теперь вниз'); await a.move(6, 3)
    a.split([pc('ჩა', 'pre d-down', 'вниз'), mid('ვდივარ')], 'спускаюсь'); kit.say('chavdivar')
    a.note(`${b('ჩა')} — вниз.`); await a.wait(2200); a.unnote()
    a.word('ავიღე', 'я взял')
    await a.mark('ა', 'Знакомое слово. Нажми на первую букву', 'я взял — как будто поднял вверх')
    a.note(`Запоминалка: ${b('ავიღე')} — взял, «поднял вверх». А ${b('ჩავიცვი')} — оделся: «вниз, в одежду».`); await a.wait(3400)
  },
}
// Урок 8: мостик — через
const EP_OVER: EpisodeDef = {
  title: 'Через', scene: 'street',
  props: [{ id: 'bridge', ic: 'ep_bridge', x: 46, y: 0, w: 190 }, { id: 'shop', ic: 'shop', x: 88, y: 26, w: 60 }, { id: 'far', ic: 'ep_spot', x: 86, y: 0, w: 64 }],
  async run(a) {
    a.at(0); a.word('ვდივარ', 'иду…'); await a.wait(600)
    await a.drag('pup', 'far', 'Веди Бомбору по мостику на ту сторону'); await a.move(34, 30); await a.move(70, 3)
    a.split([pc('გადა', 'pre d-over', 'через'), mid('ვდივარ')], 'перехожу'); kit.say('gadavdivar')
    a.note(`${b('გადა')} — через.`); await a.wait(2200); a.unnote()
    a.word('ვედი', '…вчера')
    await a.prefix({ add: 'გადა', to: 'გადავედი', toRu: 'я перешёл', toA: 'gadavedi', choice: ['გადა', 'ჩა', 'შე'], why: { 'ჩა': `${b('ჩა')} — вниз. А он шёл через мост`, 'შე': `${b('შე')} — внутрь. А он шёл через мост` }, drag: 'Вчера он перешёл мост. Какая приставка?' })
    a.note(`Вчера — ${b('ვედი')}, приставка та же: ${b('გადა')}.`); await a.wait(2200)
  },
}
// Урок 9: одна дверь, три дня — приставка не меняется, меняется серединка
const EP_THREE: EpisodeDef = {
  title: 'Три времени', scene: 'street', calendar: -1,
  props: [{ id: 'house', ic: 'ep_door', x: 72, y: 14, w: 124 }],
  async run(a) {
    a.at(56); a.away(true); a.word('ვედი', '…вчера')
    await a.prefix({ add: 'შე', to: 'შევედი', toRu: 'я вошёл', toA: 'shevedi', drag: 'Вчера Бомбора вошёл. Прилепи приставку' })
    a.away(false); a.at(12)
    await a.rewind('Потяни солнце вперёд — будет сегодня', { dir: 1 })
    a.word('ვდივარ', '…сейчас'); await a.move(56); a.away(true)
    await a.prefix({ add: 'შე', to: 'შევდივარ', toRu: 'я вхожу', toA: 'shevdivar', drag: 'Сейчас он входит. Приставка та же' })
    a.away(false); a.at(12)
    await a.rewind('И ещё раз вперёд — в завтра', { dir: 1 })
    a.word('ვალ', '…завтра')
    await a.prefix({ add: 'შე', to: 'შევალ', toRu: 'я войду', toA: 'sheval', drag: 'Завтра он войдёт. И снова она' })
    a.split([[pc('შე', 'pre d-in'), mid('ვედი', 'вчера')], [pc('შე', 'pre d-in'), mid('ვდივარ', 'сейчас')], [pc('შე', 'pre d-in'), mid('ვალ', 'завтра')]])
    a.note(`Приставка не меняется. Меняется серединка — как у ${b('მოვედი')} — ${b('მოვდივარ')} — ${b('მოვალ')}.`); await a.wait(3600); a.unnote()
    a.word('ვალ', '…завтра')
    await a.prefix({ add: 'ა', to: 'ავალ', toRu: 'я поднимусь', toA: 'aval', choice: ['ა', 'ჩა', 'გა'], why: { 'ჩა': `${b('ჩა')} — вниз`, 'გა': `${b('გა')} — наружу` }, drag: 'Сам: завтра он поднимется. Какая приставка?' })
  },
}
// Урок 11: смотрим глазами кота — «сюда» вклеивается после приставки
const EP_HERE: EpisodeDef = {
  title: 'Сюда', scene: 'street', cat: { x: 84 },
  props: [{ id: 'house', ic: 'ep_door', x: 46, y: 14, w: 110 }],
  async run(a) {
    a.at(4); a.word('შედის', 'он входит (туда)', 'shedis'); await a.wait(1100)
    await a.drag('pup', 'cat', 'Кот ждёт в комнате. Веди Бомбору к нему'); await a.move(60)
    a.cat('cheer'); a.word('დის', '…идёт')
    await a.prefix({ add: 'მო', to: 'მოდის', toRu: 'он идёт сюда', drag: `Он идёт к коту. Прилепи ${b('მო')} — «сюда»` })
    await a.prefix({ add: 'შე', to: 'შემოდის', toRu: 'он входит сюда, ко мне', toA: 'shemodis', choice: ['შე', 'გა'], why: { 'გა': `${b('გა')} — наружу. А он входит` }, drag: 'И он входит. Какая приставка — в начало?' })
    a.split([pc('შე', 'pre d-in', 'внутрь'), pc('მო', 'pre d-here', 'сюда'), mid('დის')], 'входит сюда, ко мне')
    a.note(`${b('მო')} — сюда, ты его знаешь: ${b('მოდი')}. Вклей ${b('მო')} после приставки — движение ко мне.`); await a.wait(3400); a.unnote()
    a.word('ადის', 'он поднимается (туда)', 'adis')
    await a.swap({ hint: 'Кот наверху и ждёт. Нажми на слово — вклеим «сюда»', to: 'ამოდის', toRu: 'он поднимается сюда', toA: 'amodis' })
    a.split([pc('ა', 'pre d-up', 'вверх'), pc('მო', 'pre d-here', 'сюда'), mid('დის')], 'поднимается сюда'); await a.wait(1500)
    a.word('ჩადის', 'он спускается (туда)', 'chadis')
    await a.swap({ hint: 'Кот внизу. Нажми на слово', to: 'ჩამოდის', toRu: 'он спускается сюда', toA: 'chamodis' })
    a.split([pc('ჩა', 'pre d-down', 'вниз'), pc('მო', 'pre d-here', 'сюда'), mid('დის')], 'спускается сюда'); await a.wait(1500)
  },
}

/* ───────── переписка ───────── */
const tiles = (need: [string, string][], traps: [string, string][]): [string, string][] => [...need, ...traps]
const nino = (o: Omit<Partial<NinoStepDef>, 'need'> & { need: [string, string][]; traps: [string, string][]; ru: string }): NinoStepDef =>
  ({ slots: o.need.map(([, k]) => k), tiles: tiles(o.need, o.traps), ...o, need: o.need.map(([w]) => w) }) as unknown as NinoStepDef

const N_SHOP = nino({ ask: ['სად იყავი?', 'где ты был?', 'q_sad_iqavi'], pics: ['city:shop'], need: [['მაღაზიაში', 'where'], ['შევედი', 'move']], traps: [['ოთახში', 'where'], ['გავედი', 'move'], ['შევდივარ', 'move']],
  bad: { 'გავედი': `${b('გა')} — наружу: «я вышел». А ты вошёл`, 'შევდივარ': 'Это «вхожу» — сейчас. А было вчера', 'ოთახში': 'Это «в комнату». На картинке магазин' }, ru: 'я вошёл в магазин', audio: 'p_maghaziashi_shevedi', guide: true })
const N_COMEOUT = nino({ cue: 'Ты во дворе, сосед у себя дома. Позови его к себе', need: [['გამოდი', 'ask']], traps: [['შემოდი', 'ask'], ['გადი', 'ask']],
  bad: { 'შემოდი': `${b('შე')} — внутрь: «войди сюда». А ему надо выйти`, 'გადი': `Почти: ${b('გადი')} — «выйди (туда)». Ты зовёшь к себе — нужен ${b('მო')}` }, ru: 'выйди сюда', audio: 'gamodi' })
const N_FLOOR = nino({ cue: 'Курьер: «На каком вы этаже?» Ты на втором', need: [['მეორე სართულზე', 'where']], traps: [['ეზოში', 'where'], ['ოთახში', 'where']],
  bad: { 'ეზოში': 'Это «во дворе»', 'ოთახში': 'Это «в комнате» — курьеру нужен этаж' }, ru: 'на втором этаже', audio: 'meore_sartulze', intro: 'Ответь одним словом-местом' })
const N_BALCONY = nino({ cue: 'Скажи: я на балконе', need: [['მე', 'who'], ['აივანზე', 'where']], traps: [['სახურავზე', 'where'], ['ეზოში', 'where']], fixed: 'ვარ', fixedCap: 'я есть',
  bad: { 'სახურავზე': 'Это «на крыше»', 'ეზოში': 'Это «во дворе»' }, ru: 'я на балконе', audio: 'p_me_aivanze_var' })
const N_ROOF = nino({ cue: 'Куда идёшь? Вверх, на крышу', need: [['სახურავზე', 'where'], ['ავდივარ', 'move']], traps: [['ჩავდივარ', 'move'], ['აივანზე', 'where']],
  bad: { 'ჩავდივარ': `${b('ჩა')} — вниз. А ты идёшь вверх`, 'აივანზე': 'Это «на балкон»' }, ru: 'поднимаюсь на крышу' })
const N_CALLOUT = nino({ cue: 'Ты на балконе. Позови Нино выйти к тебе', need: [['აივანზე', 'where'], ['გამოდი', 'ask']], traps: [['შემოდი', 'ask'], ['ეზოში', 'where']],
  bad: { 'შემოდი': `${b('შე')} — внутрь. А на балкон — наружу`, 'ეზოში': 'Это «во двор»' }, ru: 'выйди на балкон, ко мне' })
const N_COMEUP = nino({ ask: ['ამოდი!', 'поднимайся!', 'amodi'], cue: 'Нино зовёт с балкона. Согласись и скажи, что идёшь к ней', need: [['კარგი!', 'ok'], ['მოვდივარ', 'move']], traps: [['მივდივარ', 'move'], ['ჩამოდი', 'move']],
  bad: { 'მივდივარ': `Это «иду туда». К ней — ${b('მოვდივარ')}`, 'ჩამოდი': 'Это просьба «спустись сюда», а не ответ' }, ru: 'хорошо! иду', audio: 'p_kargi', guide: true })
const N_YARD = nino({ cue: 'Курьер у ворот. Скажи ему: заходи во двор', need: [['ეზოში', 'where'], ['შემოდი', 'ask']], traps: [['გამოდი', 'ask'], ['ოთახში', 'where']],
  bad: { 'გამოდი': `${b('გა')} — наружу. А ему — внутрь`, 'ოთახში': 'Это «в комнату»' }, ru: 'заходи во двор', audio: 'p_ezoshi_shemodi' })
const N_UP2 = nino({ cue: 'Теперь: поднимайся на второй этаж', need: [['მეორე სართულზე', 'where'], ['ამოდი', 'ask']], traps: [['ჩამოდი', 'ask'], ['სახურავზე', 'where']],
  bad: { 'ჩამოდი': `${b('ჩა')} — вниз. А ему — вверх`, 'სახურავზე': 'Это «на крышу»' }, ru: 'поднимайся на второй этаж', audio: 'p_meore_sartulze_amodi' })

/* ───────── правда или нет: картинка и подпись ───────── */
const tc = (ic: string, k: string, truth: boolean, real?: string): TruthCard => ({ ic, ka: W(k).ka, truth, audio: truth ? k : undefined,
  ru: truth ? `Да: ${W(k).ru}` : `На картинке — ${b(W(real!).ka)}: ${W(real!).ru}`, why: truth ? `Верно: ${b(W(k).ka)} — ${W(k).ru}` : `${b(W(k).ka)} — «${W(k).ru}», а стрелка на картинке другая` })
const TRUTH_HE: TruthCard[] = [tc('d_in', 'shedis', true), tc('d_out', 'shedis', false, 'gadis'), tc('d_out_p', 'gavida', true), tc('d_in_p', 'gavida', false, 'shevida'), tc('d_out', 'gadis', true)]

/* ───────── уроки (план, 10.4) ───────── */
const mv = (verb: string, to: HouseMove['to'], o: Partial<HouseMove> = {}): HouseMove => ({ verb, to, ...o })

const PLAN: LessonFactory[] = [
  // 1. Вхожу · შე и გა
  () => ({ act: 0, title: 'Вхожу', sub: 'შე и გა', levels: [
    { review: true, name: 'Туда или сюда', run: S.sortRounds({ cards: thCards(), zones: TH }) },
    { name: 'Мультик: внутрь', run: S.episode(EP_IN) },
    { name: 'Проведи Бомбору', run: H({ moves: [mv('shevdivar', 'R1', { from: 'Y', say: 'p_otaxshi_shevdivar' }), mv('gavdivar', 'Y'), mv('shevdivar', 'R1'), mv('gavdivar', 'Y'), mv('gavdivar', 'S')] }) },
    { name: 'Куда приставка', run: F({ core: 'ვდივარ', dirs: 2, rounds: 5 }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['shevdivar', 'gavdivar', 'otaxi', 'mivdivar'], n: 3, rounds: 3, listen: true }) },
  ], end: { big: 'ოთახში შევდივარ', text: 'Серединка ვდივარ — «иду». Спереди — куда: შე — внутрь, გა — наружу.', items: [...kit.items(['shevdivar', 'gavdivar']), phrase('p_otaxshi_shevdivar', 'room')] } }),

  // 2. Двор и улица
  () => ({ act: 0, title: 'Двор и улица', sub: 'внутри и снаружи', levels: [
    { review: true, name: 'Откуда — докуда', run: recall.city.sign() },
    { name: 'Четыре слова', run: S.learnRow(['ezo', 'ezoshi', 'garet', 'shignit']) },
    { name: 'Подпиши картинки', run: S.labelLevel(['ezo', 'otaxi', 'city:street', 'city:home']) },
    { name: 'Из дома — во двор', run: H({ chain: 2, moves: [mv('gavdivar', 'Y', { from: 'R1', say: 'p_saxlidan_gavdivar' }), mv('gavdivar', 'S', { place: 'garet' }), mv('shevdivar', 'Y', { place: 'ezoshi' }), mv('shevdivar', 'R1', { place: 'saxlshi' })] }) },
    { name: 'Внутри или снаружи', run: S.sortRounds({ cards: ioCards(), zones: IO }) },
  ], end: { big: 'სახლიდან გავდივარ', text: 'Двор, улица, внутри и снаружи — и выход из дома.', items: [...kit.items(['ezo', 'garet', 'shignit']), phrase('p_saxlidan_gavdivar', 'd_out')] } }),

  // 3. Вошёл и вышел
  () => { const chat = kit.chatEl('Нино', 'спрашивает, где ты был'); return { act: 0, title: 'Вошёл и вышел', sub: 'вчера — ვედი', levels: [
    { review: true, name: 'Пошёл и пришёл', run: recall.use('past-yesterday.trailLevel', { rounds: 2, verb: 'went' }, S.bubbleRounds({ pool: ['shevdivar', 'gavdivar', 'otaxi', 'ezo'], n: 3, rounds: 3, listen: true, hint: false })) },
    { name: 'Мультик: вошёл', run: S.episode(EP_PAST) },
    { name: 'Откуда он пришёл', run: H({ tense: 'past', moves: [mv('shevedi', 'Y', { place: 'ezoshi' }), mv('gavedi', 'Y', { say: 'p_saxlidan_gavedi' }), mv('shevedi', 'SH', { say: 'p_maghaziashi_shevedi' }), mv('gavedi', 'S', { place: 'garet' })] }) },
    { name: 'Вчера или сейчас', run: recall.use('plans-tomorrow.timelineLevel', { cards: [{ ka: 'შევედი', t: -1 }, { ka: 'შევდივარ', t: 0 }, { ka: 'გავედი', t: -1 }, { ka: 'გავდივარ', t: 0 }] },
      S.sortRounds({ cards: whenCards([['shevedi', 'l'], ['shevdivar', 'r'], ['gavedi', 'l'], ['gavdivar', 'r']])(), zones: WHEN('вчера', 'сейчас') })) },
    { name: 'Где ты был?', run: S.ninoStep(N_SHOP, chat) },
  ], end: { big: 'მაღაზიაში შევედი', text: 'Вчера — серединка ვედი, а приставка говорит куда.', chat, items: [...kit.items(['shevedi', 'gavedi']), phrase('p_maghaziashi_shevedi', 'd_in_p')] } } },

  // 4. Он входит
  () => ({ act: 0, title: 'Он входит', sub: 'про кота и соседа', levels: [
    { review: true, name: 'Кто пришёл, кто ушёл', run: recall.use('past-who.caseLevel', { cases: [{ who: 'nino', verb: 'tsavida', thing: 'out', line: 'c_nino_tsavida' }, { who: 'mom', verb: 'movida', thing: 'in', line: 'c_mom_movida' }], suspects: 2 }, S.bubbleRounds({ pool: ['shevedi', 'gavedi', 'shevdivar', 'gavdivar'], n: 3, rounds: 3, listen: true, hint: false })) },
    { name: 'Я или он', run: S.sortRounds({ cards: meCards([['shevdivar', 'l'], ['shedis', 'r'], ['gavedi', 'l'], ['gavida', 'r'], ['gadis', 'r'], ['shevida', 'r']])(), zones: ME, intro: 'Про себя — влево, про него — вправо' }) },
    { name: 'Проведи кота', run: H({ who: 'cat', moves: [mv('shedis', 'R1', { from: 'Y' }), mv('gadis', 'Y'), mv('gadis', 'S'), mv('shevida', 'Y', { place: 'ezoshi' }), mv('shevida', 'R1', { say: 'p_kata_otaxshi_shevida' })] }) },
    { name: 'Подпись верная?', run: S.truthRounds({ cards: TRUTH_HE, rounds: 4, intro: 'Посмотри на стрелку и прочитай подпись. Она про это?' }) },
    { name: 'Куда приставка: он', run: F({ core: 'დის', dirs: 2, rounds: 4 }) },
  ], end: { big: 'კატა ოთახში შევიდა', text: 'Про него: შედის — входит, გადის — выходит; вчера — შევიდა, გავიდა.', items: [...kit.items(['shedis', 'gadis', 'shevida', 'gavida'])] } }),

  // 5. Войди! (финал части I). შედი — карточка и одна просьба в доме, как в плане
  () => { const chat = kit.chatEl('Сосед', 'сидит дома', 'С'); return { act: 0, title: 'Войди!', sub: 'просьбы у двери', levels: [
    { review: true, name: 'Иди сюда, уходи', run: recall.use('plans-requests.doLevel', { asks: [{ verb: 'come' }, { verb: 'go' }, { verb: 'come' }] }, S.sortRounds({ cards: thCards(), zones: TH })) },
    { name: 'Четыре просьбы', run: S.learnRow(['shemodi', 'gamodi', 'gadi', 'shedi']) },
    { name: 'Соседи зовут', run: H({ ear: true, moves: [mv('shemodi', 'Y', { from: 'S', say: 'p_ezoshi_shemodi' }), mv('gamodi', 'Y', { from: 'R1' }), mv('shedi', 'R1'), mv('gadi', 'Y'), mv('gadi', 'S')] }) },
    { name: 'Смесь', run: kit.mix([FP({ core: 'ვდივარ', dirs: 2, rounds: 2 }), P.nino(N_COMEOUT, chat), HP({ moves: [mv('shevdivar', 'R1', { from: 'Y', say: 'p_otaxshi_shevdivar' })] }), recall.random()]) },
  ], end: { big: 'შემოდი', text: 'Ты понимаешь просьбы у двери. Дом растёт: дальше — этажи и лестница.', chat, items: kit.items(['shemodi', 'gamodi', 'gadi']) } } },

  // 6. Вверх и вниз · ა и ჩა
  () => ({ act: 1, title: 'Вверх и вниз', sub: 'ა и ჩა', levels: [
    { review: true, name: 'Первый, второй, третий', run: S.pairsLevel(['pirveli', 'meore', 'mesame']) },
    { name: 'Мультик: вверх и вниз', run: S.episode(EP_UP) },
    { name: 'Три слова', run: S.learnRow(['avdivar', 'chavdivar', 'kibe']) },
    { name: 'По лестнице', run: H({ moves: [mv('avdivar', 'L2', { from: 'Y' }), mv('avdivar', 'L3'), mv('chavdivar', 'L2'), mv('shevdivar', 'R2', { place: 'otaxshi' }), mv('gavdivar', 'L2'), mv('chavdivar', 'Y')] }) },
    { name: 'Куда приставка', run: F({ core: 'ვდივარ', dirs: 4 }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['avdivar', 'chavdivar', 'kibe', 'shevdivar', 'gavdivar'], n: 3, rounds: 4, listen: true, hint: false }) },
  ], end: { big: 'ავდივარ — ჩავდივარ', text: 'ა — вверх, ჩა — вниз. Серединка всё та же.', items: kit.items(['avdivar', 'chavdivar', 'kibe']) } }),

  // 7. Этажи
  () => { const chat = kit.chatEl('Курьер', 'везёт посылку', 'К'); return { act: 1, title: 'Этажи', sub: 'лифт или лестница', levels: [
    { review: true, name: 'На чём или куда', run: recall.city.howWhere() },
    { name: 'Четыре слова', run: S.learnRow(['sartuli', 'liftit', 'zemot', 'kvemot']) },
    { name: 'Лифт или лестница', run: H({ moves: [mv('avdivar', 'L2', { from: 'Y', say: 'p_meore_sartulze_avdivar' }), mv('avdivar', 'R2', { from: 'R1', say: 'p_liftit_avdivar', by: 'lift', any: true }), mv('chavdivar', 'R1', { from: 'R3', place: 'liftit', by: 'lift', any: true }), mv('avdivar', 'L3', { from: 'Y', place: 'zemot', any: true }), mv('chavdivar', 'Y', { place: 'kvemot', any: true })] }) },
    { name: 'На каком вы этаже?', run: S.ninoStep(N_FLOOR, chat) },
    { name: 'Поймай', run: S.catchLevel({ pool: ['sartuli', 'lifti', 'kibe', 'zemot', 'kvemot'], rounds: 4 }) },
  ], end: { big: 'ლიფტით ავდივარ', text: 'Этаж, лифт, наверх и вниз.', chat, items: [...kit.items(['sartuli', 'meore_sartulze', 'zemot', 'kvemot']), phrase('p_liftit_avdivar', 'lift')] } } },

  // 8. Через · გადა
  () => ({ act: 1, title: 'Через', sub: 'გადა', levels: [
    { review: true, name: 'Такси: повороты', run: recall.city.taxi() },
    { name: 'Мультик: через', run: S.episode(EP_OVER) },
    { name: 'Три слова', run: S.learnRow(['xidi', 'gadavdivar', 'gadavedi']) },
    { name: 'Через улицу', run: H({ chain: 2, moves: [mv('gavdivar', 'S', { from: 'Y', place: 'garet' }), mv('gadavdivar', 'X', { say: 'p_kuchaze_gadavdivar' }), mv('gadavdivar', 'S', { place: 'xidze' }), mv('shevdivar', 'Y', { place: 'ezoshi' })] }) },
    { name: 'Куда приставка', run: F({ core: 'ვდივარ', dirs: 5 }) },
    { name: 'Вверх или через', run: S.sortRounds({ cards: uoCards(), zones: UO, fuse: true, hint: false, intro: 'Быстро: фитиль горит' }) },
  ], end: { big: 'ქუჩაზე გადავდივარ', text: 'გადა — через: улицу, мост.', items: [...kit.items(['xidi', 'gadavdivar', 'gadavedi']), phrase('p_kuchaze_gadavdivar', 'd_over')] } }),

  // 9. Вчера, сейчас, завтра
  () => ({ act: 1, title: 'Вчера, сейчас, завтра', sub: 'три времени × пять приставок', levels: [
    { review: true, name: 'Лента времени', run: recall.use('plans-tomorrow.timelineLevel', { cards: [{ ka: W('plans-tomorrow:tsavedi').ka, t: -1 }, { ka: W('plans-tomorrow:mivdivar').ka, t: 0 }, { ka: W('plans-tomorrow:tsaval').ka, t: 1 }] }, S.sortRounds({ cards: whenCards([['shevedi', 'l'], ['shevdivar', 'r'], ['gadavedi', 'l'], ['gadavdivar', 'r'], ['gavedi', 'l']], false)(), zones: WHEN('вчера', 'сейчас') })) },
    { name: 'Мультик: три времени', run: S.episode(EP_THREE) },
    { name: 'Куда приставка: вчера и завтра', run: F({ core: ['ვედი', 'ვალ'], dirs: 4, rounds: 6 }) },
    { name: 'Вчера, сейчас, завтра', run: H({ tense: 'mix', moves: [mv('avedi', 'L2'), mv('aval', 'L3', { from: 'L2' }), mv('chavedi', 'Y'), mv('gavdivar', 'S', { from: 'Y' }), mv('gadaval', 'X'), mv('sheval', 'SH')] }) },
    { name: 'Когда это', run: recall.use('plans-tomorrow.timelineLevel', { cards: [{ ka: 'ავედი', t: -1 }, { ka: 'ავალ', t: 1 }, { ka: 'ჩავედი', t: -1 }, { ka: 'ჩავალ', t: 1 }, { ka: 'გადავალ', t: 1 }] },
      S.truthRounds({ rounds: 4, intro: 'Значок — когда, подпись — что. Сходится?', cards: [tc('d_up_p', 'avedi', true), tc('d_up_f', 'avedi', false, 'aval'), tc('d_down_f', 'chaval', true), tc('d_over_f', 'gadaval', true), tc('d_down_p', 'chaval', false, 'chavedi')] })) },
  ], end: { big: 'შევედი — შევდივარ — შევალ', text: 'Приставка та же, меняется серединка: ვედი — вчера, ვდივარ — сейчас, ვალ — завтра.', items: kit.items(['avedi', 'chavedi', 'sheval', 'gaval', 'aval', 'chaval', 'gadaval']) } }),

  // 10. Крыша и балкон (финал части II)
  () => { const chat = kit.chatEl('Нино', 'пишет с соседнего балкона'); return { act: 1, title: 'Крыша и балкон', sub: 'дом достроен', levels: [
    { review: true, name: 'Из дома — на второй этаж', run: H({ chain: 2, moves: [mv('gavdivar', 'Y', { from: 'R1', say: 'p_saxlidan_gavdivar' }), mv('avdivar', 'L2', { say: 'p_meore_sartulze_avdivar' })] }) },
    { name: 'Четыре слова', run: S.learnRow(['saxuravi', 'saxuravze', 'aivani', 'aivanze']) },
    { name: 'Где он был: на слух', run: H({ chain: 3, ear: true, tense: 'mix', moves: [mv('gavedi', 'L2', { from: 'R2', place: 'aivanze' }), mv('avedi', 'RF', { place: 'saxuravze' }), mv('chavedi', 'Y', { place: 'ezoshi' })] }) },
    { name: 'Смесь', run: kit.mix([FP({ core: ['ვდივარ', 'ვედი', 'ვალ'], dirs: 5, rounds: 2 }), P.sort(meCards([['avdivar', 'l'], ['adis', 'r']]), ME), P.nino(N_BALCONY, chat), P.nino(N_CALLOUT, chat), recall.random()]) },
    { name: 'Куда идёшь?', run: S.ninoStep(N_ROOF, chat) },
  ], end: { big: 'სახურავზე ავდივარ', text: 'Дом достроен до крыши. Ты ходишь по нему в трёх временах.', chat, items: kit.items(['saxuravi', 'saxuravze', 'aivani', 'aivanze']) } } },

  // 11. Сюда · მო внутри
  () => ({ act: 2, title: 'Сюда', sub: 'მო внутри слова', levels: [
    { review: true, name: 'Иди сюда, уходи', run: recall.use('plans-requests.doLevel', { asks: [{ verb: 'come' }, { verb: 'go' }] }, S.sortRounds({ cards: thCards(), zones: TH, hint: false })) },
    { name: 'Мультик: сюда', run: S.episode(EP_HERE) },
    { name: 'Где кот?', run: H({ who: 'eye', moves: [mv('shemodis', 'R1', { from: 'Y' }), mv('shedis', 'R2', { from: 'L2' }), mv('gamodis', 'Y', { from: 'R1' }), mv('gadis', 'L2', { from: 'R2' }), mv('shemodis', 'Y', { from: 'S' })] }) },
    { name: 'Туда или сюда', run: S.sortRounds({ cards: htCards(), zones: HT, hint: false, intro: `Есть ${b('მო')} внутри — сюда` }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['shemodis', 'gamodis', 'shedis', 'gadis'], n: 3, rounds: 4, listen: true, hint: false }) },
  ], end: { big: 'შემოდის', text: 'მო после приставки — движение сюда, ко мне.', items: kit.items(['shemodis', 'gamodis', 'shemovida', 'gamovida']) } }),

  // 12. Поднимись ко мне
  () => { const chat = kit.chatEl('Нино', 'зовёт с балкона'); return { act: 2, title: 'Поднимись ко мне', sub: 'ამოდი, ჩამოდი', levels: [
    { review: true, name: 'Куда приставка', run: F({ core: 'ვდივარ', dirs: 4, rounds: 4 }) },
    { name: 'Четыре слова', run: S.learnRow(['amodis', 'chamodis', 'amodi', 'chamodi']) },
    { name: 'Где тот, кто зовёт?', run: H({ who: 'eye', moves: [mv('amodi', 'L2', { from: 'Y' }), mv('chamodi', 'L2', { from: 'L3' }), mv('adi', 'L3', { from: 'L2' }), mv('chamodi', 'Y', { from: 'L2' }), mv('amodis', 'RF', { from: 'L3' })] }) },
    { name: 'Куда приставка: сюда', run: F({ core: ['დის', 'დი'], dirs: 4, here: true, rounds: 5 }) },
    { name: 'Нино зовёт', run: S.ninoStep(N_COMEUP, chat) },
  ], end: { big: 'ამოდი', text: 'Зовут к себе наверх — ამოდი, к себе вниз — ჩამოდი.', chat, items: kit.items(['amodi', 'chamodi', 'amodis', 'chamodis']) } } },

  // 13. Где курьер?
  () => { const chat = kit.chatEl('Курьер', 'ищет твою дверь', 'К'); return { act: 2, title: 'Где курьер?', sub: 'объясни дорогу', levels: [
    { review: true, name: 'Маршрутка', run: recall.city.bus() },
    { name: 'Объясни курьеру', run: kit.mix([P.nino(N_YARD, chat), P.nino(N_UP2, chat)]) },
    { name: 'Веди курьера', run: H({ who: 'courier', moves: [mv('shemodi', 'Y', { from: 'S', say: 'p_ezoshi_shemodi' }), mv('amodi', 'L2', { say: 'p_meore_sartulze_amodi' }), mv('shemodi', 'R2', { place: 'otaxshi' })] }) },
    { name: 'Команды по порядку', run: recall.use('plans-requests.queueLevel', { goal: 'comeCheese', len: 3 }, S.bubbleRounds({ pool: ['city:left', 'city:right', 'city:straight', 'amodi', 'chamodi'], n: 3, rounds: 4, listen: true, hint: false })) },
    { name: 'Повторение', run: kit.mix([recall.random(), FP({ core: ['დის', 'დი'], dirs: 4, here: true, rounds: 2 })]) },
  ], end: { big: 'курьер дошёл', text: 'Ты объяснил дорогу: во двор, на второй этаж, в комнату.', chat, items: [phrase('p_ezoshi_shemodi', 'd_in_a_h'), phrase('p_meore_sartulze_amodi', 'd_up_a_h')] } } },

  // 14. Записка соседа. ⚑ текст записки — из плана, 10.6
  () => ({ act: 2, title: 'Записка соседа', sub: 'читаю, как пройти', levels: [
    { review: true, name: 'На слух: на балкон и во двор', run: H({ chain: 2, ear: true, moves: [mv('gavdivar', 'L2', { from: 'R2', place: 'aivanze' }), mv('chavdivar', 'Y', { place: 'ezoshi' })] }) },
    { name: 'Записка', run: S.readLevel({ title: 'Записка соседа', text: ['p_ezoshi_shemodi', 'p_meore_sartulze_amodi', 'p_lifti_ar_mushaobs', 'p_kari_gaaghe', 'p_me_aivanze_var'].map((k) => [PH[k].ka.replace(/\.?$/, '.'), PH[k].ru.replace(/\.$/, ''), k] as [string, string, string]),
      qs: [['Сосед просит зайти во двор', true], ['Подняться надо на третий этаж', false], ['Лифт работает', false], ['Сосед ждёт на балконе', true]] }) },
    { name: 'Иди по записке', run: H({ chain: 3, ru: false, moves: [mv('shemodi', 'Y', { from: 'S', say: 'p_ezoshi_shemodi' }), mv('amodi', 'L2', { say: 'p_meore_sartulze_amodi', by: 'stairs' }), mv('shemodi', 'R2', { place: 'otaxshi' })] }) },
    { name: 'Повторение', run: kit.mix([recall.part('past-weekend.tripLevel', { rounds: 1 }), recall.random()]) },
    { name: 'Шайба на время', run: F({ core: ['ვდივარ', 'ვედი', 'ვალ'], dirs: 5, time: 60 }) },
  ], end: { big: 'прочитал, как пройти', text: 'Записка по-грузински — и ты дошёл по ней до двери.', items: [phrase('p_lifti_ar_mushaobs', 'lift'), phrase('p_kari_gaaghe', 'd_in_a'), phrase('p_me_aivanze_var', 'balcony')] } }),

  // 15. Туда и обратно (финал модуля)
  (ctx) => {
    const pre: Level[] = [
      { name: 'По дому на слух', mech: 'houseLevel', run: H({ chain: 3, tense: 'mix', ear: true, moves: [mv('gavdivar', 'S', { from: 'Y', place: 'garet' }), mv('gadavedi', 'X'), mv('sheval', 'SH')] }) },
      { name: 'Шайба без подписей', mech: 'flickLevel', run: F({ core: ['დის', 'დი'], dirs: 4, here: true, blind: true, rounds: 4 }) },
      // ⚑ კატა სახურავზე ავიდა: на слух — отведи кота туда, где он оказался
      { name: 'Где кот?', mech: 'houseLevel', run: H({ who: 'cat', ear: true, tense: 'now', final: true, moves: [mv('avida', 'RF', { from: 'Y', say: 'p_kata_saxuravze_avida' })] }) },
    ]
    kit.talkGame({
      title: 'Туда и обратно', sub: ctx.sub, who: 'спрашивает с балкона', ka: true, pre, again: ctx.again, bank: ctx.bank, final: true,
      qs: DATA.QUESTIONS.map((q) => ({ q: q.ru, ka: q.ka || undefined, ru: q.ka ? undefined : q.ru, audio: q.audio, words: [...q.answer, ...(q.traps ?? [])], note: q.ka ? 'следы ведут в магазин' : undefined })),
      review: reviewFinal,
      can: ['войду и выйду', 'поднимусь, спущусь, перейду', 'расскажу об этом вчера и завтра', 'пойму «сюда» и «туда»'],
    })
  },
]

/* ───────── разбор финала (план, 10.6): приставка не того направления, не то время, «из дома» вместо «в дом» ───────── */
interface MoveWord { ka: string; dir: keyof typeof DIRS; t: string; here?: boolean }
const BY_KA = Object.fromEntries(Object.values(DATA.WORDS).filter((w) => w.dir).map((w) => [w.ka, w as unknown as MoveWord])) as Record<string, MoveWord | undefined>
const T_RU: Record<string, string> = { now: 'сейчас', past: 'вчера', future: 'завтра', ask: 'просьба' }
export function reviewFinal(text: string): HTMLElement[] {
  const got = text.split('. ').map((s) => s.replace(/\.$/, '').split(/\s+/).filter(Boolean))
  let good = 0
  const cards = DATA.QUESTIONS.map((q, i) => {
    const words = got[i] ?? [], notes: string[] = []
    const out = words.map((w) => {
      if (q.answer.includes(w)) return w
      const mine = BY_KA[w]
      const want = q.answer.map((x) => BY_KA[x]).find((x) => x && !words.includes(x.ka))
      if (mine && want) {
        if (mine.dir !== want.dir) notes.push(`<i style="color:${DIRS[mine.dir].color};font-style:normal">${DIRS[mine.dir].pre}</i> — ${DIRS[mine.dir].ru}, а нужно ${DIRS[want.dir].ru}: <i style="color:${DIRS[want.dir].color};font-style:normal">${DIRS[want.dir].pre}</i>`)
        else if (mine.t !== want.t) notes.push(`Это «${T_RU[mine.t]}», а нужно «${T_RU[want.t]}»: вчера — ${b('ვედი')}, сейчас — ${b('ვდივარ')}, завтра — ${b('ვალ')}`)
        else if (!!mine.here !== !!want.here) notes.push(`Зовут к себе — нужен ${b('მო')} внутри`)
        return `<s>${w}</s> <ins>${want.ka}</ins>`
      }
      if (w === 'სახლში' && q.answer.includes('სახლიდან')) { notes.push(`«Из дома» — ${b('სახლიდან')}: ${b('-დან')} — «из»`); return `<s>${w}</s> <ins>სახლიდან</ins>` }
      notes.push(`${b(w)} здесь лишнее`); return `<s>${w}</s>`
    })
    const missing = q.answer.filter((w) => !words.includes(w) && !out.some((o) => o.includes(`<ins>${w}</ins>`)))
    if (missing.length) notes.push(`Не хватает: ${missing.map(b).join(' ')}`)
    const ok = !notes.length; if (ok) good++
    return kit.$(`<div class="rv ${ok ? 'ok' : 'fix'}"><div class="src" lang="ka">${out.join(' ')}.</div><div class="ru">${q.ru}</div><div class="note">${ok ? 'Всё верно.' : notes.join('<br>')}</div></div>`)
  })
  cards.unshift(kit.$(`<div class="coach"><b>Разбор</b><span>${good ? `${good} из ${cards.length} без ошибок.` : 'Посмотри, как ответить, и попробуй ещё раз.'}${good === cards.length ? ' Дом твой: ходи куда хочешь.' : ' Приставка говорит куда, серединка — когда.'}</span></div>`))
  return cards
}

/** Сколько слов и фраз добавляет каждый урок в копилку. В плане — [3,4,2,4,3,3,5,3,7,2,4,4,0,0,0] = 44;
 *  набор не пропускает больше 4 новых единиц на урок, поэтому уроки 7 и 9 считаются по 4 (всего 40). */
const ADDS: number[] = [3, 4, 2, 4, 3, 3, 4, 3, 4, 2, 4, 4, 0, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
