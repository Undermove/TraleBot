// Модуль «Сделай, пожалуйста» (plans-requests) — раздел 9 плана A2. Грузится лениво, когда ученик открывает урок.
// Сюжет: мама Нино учит Бомбору печь хачапури и просит по-грузински; потом ученик сам просит Бомбору и маму.
// Грузинский — только копией из таблицы материала (раздел 16.5, снимок material.json) и файлов репозитория.
// Составные фразы «вещь + просьба» и фразы записки помечены ⚑ в data.ts — их покажут носителю.
import { createKit, vocOf, talkQs, talkRules, wholePhrase } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, NinoStepDef, Part, SortCard, Step, TruthCard, ReviewRules } from '../../lessonkit'
import { META } from './meta'
import { DATA, NOTE } from './data'
import type { Ask } from './data'
import { ART } from './art'
import { MECHANICS, mountKitchen } from './mechanics'
import type { DoOpts, QueueOpts } from './mechanics'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const doLevel = MECHANICS.doLevel(kit) as (stage: HTMLElement, o: DoOpts, done: () => void) => void
const queueLevel = MECHANICS.queueLevel(kit) as (stage: HTMLElement, o: QueueOpts, done: () => void) => void
const doStep = (o: DoOpts): Step => S.of('doLevel', doLevel, o)
const queueStep = (o: QueueOpts): Step => S.of('queueLevel', queueLevel, o)
const A = (verb: string, thing?: string, place?: string): Ask => ({ verb, thing, place })
const ka = (k: string) => DATA.WORDS[k].ka
const ph = (k: string) => DATA.PHRASES[k]
const b = (k: string) => `<b lang="ka">${DATA.WORDS[k]?.ka ?? DATA.PHRASES[k].ka}</b>`
const item = (k: string, ic: string): [string, string, string, string] => [k, ph(k).ka, ph(k).ru, ic]
kit.CAP.ask = 'просьба'; kit.CAP.no = 'не'; kit.CAP.pls = 'вежливо'; kit.CAP.what = 'что'; kit.CAP.go2 = 'приду'
const fallback = <T extends Step | Part>(s: T): T => Object.assign(s, { fallback: true as const })

/* ───────── Мультики-правила (план, раздел 9.3) ───────── */
// Урок 1: მო — сюда, წა — прочь. მოვდივარ / მივდივარ — из «По городу» (verbs.json), записи — его и «Моего дня».
const EP_COME_GO: EpisodeDef = {
  title: 'Сюда и туда', cat: { x: 84 },
  props: [{ id: 'door', ic: 'kari', x: 90, y: 6, w: 58 }],
  async run(a) {
    a.at(22); a.word('მოვდივარ', 'иду сюда', 'city:movdivar'); await a.wait(1700)
    a.word('მივდივარ', 'иду туда', 'md:r_mivdivar'); await a.wait(1700)
    a.word('მოდი', 'иди сюда')
    await a.tap('cat', 'Кот далеко. Нажми на него — Бомбора позовёт')
    a.pose('wave'); a.say('მოდი!', 'modi'); a.catMove(40); a.cat('cheer'); await a.wait(1500); a.hush()
    a.note(`<b lang="ka">მო</b> — сюда. ${b('modi')} — иди сюда.`); await a.wait(2800); a.unnote()
    a.word('წადი', 'иди, уходи')
    await a.tap('door', 'Теперь нажми на дверь — кот пойдёт гулять')
    a.pose('point'); a.say('წადი!', 'tsadi'); a.catMove(84); a.cat('happy'); await a.wait(1500); a.hush()
    a.note(`<b lang="ka">წა</b> — прочь: <b lang="ka">წავედი</b> — я ушёл, ${b('tsadi')} — иди.`); await a.wait(3000)
  },
}
// Урок 3: თ на конце — вежливо. აქ გააჩერეთ — из такси, მომეცით — из кафе.
const EP_POLITE: EpisodeDef = {
  title: 'Вежливо',
  props: [{ id: 'nino', ic: 'nino', x: 76, y: 4, w: 62 }, { id: 'mama', ic: 'mama', x: 76, y: 4, w: 66, off: true }, { id: 'cup', ic: 'coffee', x: 60, y: 30, w: 34, off: true }],
  async run(a) {
    a.at(22); a.word('აქ გააჩერეთ', 'остановите здесь', 'city:stopP'); await a.wait(1800)
    a.word('მომეცით', 'дайте мне', 'mometsit')
    await a.mark('თ', 'У обоих на конце одна буква. Нажми на неё', 'дайте мне: так говорят вежливо')
    await a.dropLast(`Нино — подруга. Смахни <b lang="ka">თ</b>`, { to: 'მომეცი', toRu: 'дай мне', toA: 'mometsi' })
    a.show('cup'); a.mood('cheer'); await a.wait(1500)
    a.gone('nino'); a.gone('cup'); a.show('mama'); a.mood('happy'); a.word('მომეცი', 'дай мне', undefined, false)
    await a.morph({ add: 'თ', to: 'მომეცით', toRu: 'дайте мне', toA: 'mometsit', drag: `Теперь перед тобой мама Нино. Верни <b lang="ka">თ</b>` })
    a.show('cup'); a.mood('cheer')
    a.note(`Другу — без <b lang="ka">თ</b>. Старшему, незнакомому или нескольким — с <b lang="ka">თ</b>.`); await a.wait(3200)
  },
}
// Урок 6: «ты сделал» и «сделай!» — одно слово. ყავა დალიე? ⚑ — вопрос из «Вчера».
const EP_SAME: EpisodeDef = {
  title: 'Сделал — сделай',
  props: [{ id: 'mama', ic: 'mama', x: 86, y: 4, w: 62 }, { id: 'cup', ic: 'coffee', x: 62, y: 8, w: 40 }, { id: 'khach', ic: 'khach', x: 62, y: 8, w: 52, off: true }],
  async run(a) {
    a.at(22); a.word('ყავა დალიე?', 'ты выпил кофе?', 'qavaDalieQ'); await a.wait(2000)
    a.word('დალიე?', 'ты выпил?', 'dalieQ')
    await a.drag('cup', 'pup', 'Кофе ещё стоит. Перетащи чашку Бомборе')
    a.place('cup', 30, 30)
    await a.swap({ hint: 'Мама говорит то же слово — иначе. Нажми на него', to: 'დალიე!', toRu: 'выпей!', toA: 'dalie' })
    a.gone('cup'); a.mood('cheer')
    a.note(`Одно слово: <b lang="ka">დალიე?</b> — ты выпил? <b lang="ka">დალიე!</b> — выпей!`); await a.wait(3000); a.unnote()
    a.mood('happy'); a.show('khach'); a.word('შეჭამე?', 'ты съел?', 'shechameQ')
    await a.swap({ hint: 'Теперь попроси сам: нажми на слово', to: 'შეჭამე!', toRu: 'съешь!', toA: 'shechame' })
    a.gone('khach'); a.mood('chewing'); await a.wait(1300)
    a.mood('cheer'); a.word('გააკეთე!', 'сделай!', 'gaakete')
    a.note(`И так со всеми: ${b('gaakete')} — «ты сделал» и «сделай!»`); await a.wait(2800)
  },
}
// Урок 11: ნუ + «делаешь» = «не делай».
const EP_DONT: EpisodeDef = {
  title: 'Не надо', cat: { x: 66 },
  props: [{ id: 'cheese', ic: 'cheese', x: 74, y: 4, w: 40 }],
  async run(a) {
    a.at(20); a.cat('chewing'); a.word('ჭამ', 'ты ешь', 'cham'); await a.wait(1600)
    await a.prefix({ add: 'ნუ', to: 'ნუ ჭამ', toRu: 'не ешь!', toA: 'nuCham', space: true, drag: `Кот ест твой сыр. Поставь <b lang="ka">ნუ</b> перед словом` })
    a.cat('happy'); a.catMove(90)
    a.note(`<b lang="ka">ნუ</b> + «делаешь» = «не делай».`); await a.wait(2600); a.unnote()
    a.word('წერ', 'ты пишешь', 'tser')
    await a.prefix({ add: 'ნუ', to: 'ნუ წერ', toRu: 'не пиши', toA: 'nuTser', space: true, drag: 'Теперь сам: «не пиши»' })
    a.word('მიდიხარ', 'ты уходишь', 'midikhar'); a.catMove(100)
    await a.prefix({ add: 'ნუ', to: 'ნუ მიდიხარ', toRu: 'не уходи', toA: 'nuMidikhar', space: true, choice: ['არ', 'ნუ'],
      why: { 'არ': `<b lang="ka">არ</b> — «не» в рассказе: не был, не пошёл. В просьбе — <b lang="ka">ნუ</b>` }, drag: 'Кот уходит. Попроси остаться' })
    a.catMove(50); a.cat('cheer'); a.mood('cheer'); await a.wait(1600)
  },
}
// Урок 12: можно? — можно. — нельзя. კი, შეიძლება ⚑.
const EP_MAY: EpisodeDef = {
  title: 'Можно?', cat: { x: 4 },
  props: [{ id: 'mama', ic: 'mama', x: 86, y: 4, w: 62 }, { id: 'khach', ic: 'khach', x: 56, y: 8, w: 54 }, { id: 'knife', ic: 'dana', x: 26, y: 8, w: 34, off: true }],
  async run(a) {
    a.at(18); a.mood('hungry'); await a.move(34); a.word('შეიძლება?', 'можно?')
    await a.tap('pup', 'Бомбора хочет хачапури, но сначала спросит. Нажми на него')
    a.say('შეიძლება?', 'sheidzleba'); await a.wait(1500)
    await a.tap('mama', 'Что ответит мама Нино? Нажми на неё')
    a.hush(); a.word('კი, შეიძლება', 'да, можно', 'kiSheidzleba'); a.mood('cheer'); a.gone('khach'); await a.wait(2000)
    a.show('knife'); a.catMove(14); a.mood('happy')
    await a.tap('cat', 'Кот тянется к ножу. Нажми на кота')
    a.word('არ შეიძლება', 'нельзя', 'arSheidzleba'); a.catMove(2); a.cat('sleep')
    a.note(`${b('sheidzleba')} — можно? ${b('arSheidzleba')} — нельзя.`); await a.wait(3000)
  },
}
// Урок 13: მოდი в начале — «давай». შევხვდეთ — из «Завтра».
const EP_LETS: EpisodeDef = {
  title: 'Давай',
  props: [{ id: 'nino', ic: 'nino', x: 80, y: 4, w: 62 }, { id: 'cup', ic: 'coffee', x: 60, y: 10, w: 36, off: true }],
  async run(a) {
    a.at(20); a.word('მოდი', 'иди сюда', 'modi'); await a.wait(1500)
    await a.morph({ add: ', ყავა დავლიოთ', to: 'მოდი, ყავა დავლიოთ', toRu: 'давай выпьем кофе', toA: 'modiQava', drag: 'Прилепи к слову продолжение' })
    a.show('cup'); await a.move(46); a.mood('cheer')
    a.note(`${b('modi')} в начале — «давай». Запомни фразу целиком.`); await a.wait(3000); a.unnote()
    a.word('შევხვდეთ', 'давай встретимся', 'shevkhvdet')
    a.note(`Знакомое из «Завтра»: ${b('shevkhvdet')} — «давай встретимся». Та же форма «давай мы…», что у <b lang="ka">დავლიოთ</b>: на конце <b lang="ka">თ</b>.`); await a.wait(3200)
  },
}

/* ───────── Карточки сортировок ───────── */
const card = (frame: string, side: 'l' | 'r', why: string, audio?: string, ic?: string, ru = ''): SortCard => ({ frame, side, why, audio, ic, ru })
const W_CARD = (k: string, side: 'l' | 'r', why: string): SortCard => card(ka(k), side, why, k, k)
const THERE_HERE = { l: { cap: 'туда', ka: 'მივდივარ' }, r: { cap: 'сюда', ka: 'მოვდივარ' } }
const thereHere = (): SortCard[] => kit.shuffle([
  card('ბაზარში მივდივარ', 'l', `<b lang="ka">მივდივარ</b> — иду туда: на рынок`, undefined, 'city:bazaar'),
  card('ბაზრიდან მოვდივარ', 'r', `<b lang="ka">მოვდივარ</b> — иду сюда: с рынка`, 'city:come_bazaar', 'city:bazaar'),
  card('სამსახურში მივდივარ', 'l', `<b lang="ka">მივდივარ</b> — иду туда: на работу`, 'md:towork', 'md:towork'),
  card('ზღვიდან მოვდივარ', 'r', `<b lang="ka">მოვდივარ</b> — иду сюда: с моря`, 'city:come_sea', 'city:sea'),
])
const MO_TSA = { l: { cap: 'сюда', ka: 'მო' }, r: { cap: 'прочь', ka: 'წა' } }
const moTsa = (): SortCard[] => kit.shuffle([
  W_CARD('modi', 'l', `${b('modi')} — иди сюда`), W_CARD('tsadi', 'r', `${b('tsadi')} — иди, уходи`), W_CARD('modiAk', 'l', `${b('modiAk')} — иди сюда`),
  card('მოვდივარ', 'l', `<b lang="ka">მოვდივარ</b> — иду сюда`, 'city:movdivar', 'modi'), card('წავედი', 'r', `<b lang="ka">წავედი</b> — я ушёл`, 'tsavedi', 'tsadi'),
])
const FRIEND_POLITE = { l: { cap: 'другу', ka: 'მომეცი' }, r: { cap: 'вежливо', ka: 'მომეცით' } }
const PAIRS: [string, string][] = [['mometsi', 'mometsit'], ['machvene', 'machvenet'], ['mitkhari', 'mitkharit'], ['dajeki', 'dajekit'], ['gtkhov', 'gtkhovt']]
const friendPolite = (pairs: [string, string][]) => (): SortCard[] => kit.shuffle(pairs.flatMap(([f, p]) => [
  W_CARD(f, 'l', `${b(f)} — без <b lang="ka">თ</b>: так говорят другу`), W_CARD(p, 'r', `${b(p)} — с <b lang="ka">თ</b> на конце: вежливо`)]))
const ASKED_TOLD = { l: { cap: 'спросили', ka: 'დალიე?' }, r: { cap: 'попросили', ka: 'დალიე!' } }
const askedTold = (): SortCard[] => kit.shuffle([
  card('ყავა დალიე?', 'l', 'Вопрос: «ты выпил кофе?»', 'qavaDalieQ', 'coffee'), card('ჩაი დალიე!', 'r', 'Просьба: «выпей чай!»', 'drink_chai', 'tea'),
  card('შეჭამე?', 'l', 'Вопрос: «ты съел?»', 'shechameQ', 'shechame'), card('შეჭამე!', 'r', 'Просьба: «съешь!»', 'shechame', 'shechame'),
  card('დალიე!', 'r', 'Просьба: «выпей!»', 'dalie', 'dalie'), card('დალიე?', 'l', 'Вопрос: «ты выпил?»', 'dalieQ', 'dalie'),
])
const DID_DO = { l: { cap: 'я сделал', ka: 'ვიყიდე' }, r: { cap: 'сделай', ka: 'იყიდე' } }
const didDo = (): SortCard[] => kit.shuffle([
  W_CARD('viqide', 'l', `${b('viqide')} — «я купил»: рассказ о себе`), W_CARD('iqide', 'r', `${b('iqide')} — «купи»: просьба`),
  W_CARD('avighe', 'l', `${b('avighe')} — «я взял»`), W_CARD('aighe', 'r', `${b('aighe')} — «возьми»`),
  W_CARD('davlie', 'l', `${b('davlie')} — «я выпил»`), W_CARD('dalie', 'r', `${b('dalie')} — «выпей»`),
])
const DO_DONT = { l: { cap: 'сделай', ka: 'დალიე' }, r: { cap: 'не делай', ka: 'ნუ' } }
const doDont = (): SortCard[] => kit.shuffle([
  W_CARD('nuCham', 'r', `${b('nuCham')} — «не ешь»`), W_CARD('shechame', 'l', `${b('shechame')} — «съешь»`), W_CARD('nuTser', 'r', `${b('nuTser')} — «не пиши»`),
  W_CARD('datsere', 'l', `${b('datsere')} — «напиши»`), W_CARD('nuMidikhar', 'r', `${b('nuMidikhar')} — «не уходи»`), W_CARD('tsadi', 'l', `${b('tsadi')} — «иди»`),
])
const MAY_NOT = { l: { cap: 'можно', ka: 'შეიძლება' }, r: { cap: 'нельзя', ka: 'არ შეიძლება' } }
const mayNot = (): SortCard[] => kit.shuffle([
  card('კი, შეიძლება', 'l', `<b lang="ka">კი, შეიძლება</b> — да, можно`, 'kiSheidzleba', 'khach', '— Можно хачапури?'),
  card('არ შეიძლება', 'r', `${b('arSheidzleba')} — нельзя`, 'arSheidzleba', 'dana', '— Коту можно нож?'),
  card('შეიძლება', 'l', `<b lang="ka">შეიძლება</b> — можно`, 'sheidzlebaYes', 'tea', '— Можно чаю?'),
  card('არ შეიძლება', 'r', `${b('arSheidzleba')} — нельзя`, 'arSheidzleba', 'khach', '— Можно съесть всё до гостей?'),
])

/* ───────── Переписка: просьбы плитками ───────── */
const chat = () => kit.chatEl('Нино', 'подруга, вместе на кухне')
const shop = () => kit.chatEl('Магазин', 'продавец слушает')
const N_WATER: NinoStepDef = { cue: 'Попроси у Нино воды', pics: ['tsqali'], slots: ['what', 'ask'], need: ['წყალი', 'მომეცი'], // ⚑ წყალი მომეცი
  tiles: [['წყალი', 'what'], ['ყველი', 'what'], ['მომეცი', 'ask'], ['მაჩვენე', 'ask']], bad: { 'ყველი': 'Это «сыр». На картинке — вода', 'მაჩვენე': `${b('machvene')} — «покажи мне». Дай мне — ${b('mometsi')}` },
  ru: 'Дай мне воды', audio: 'give_tsqali', reply: ['კარგი!', 'хорошо!'], guide: true }
const N_SHOW: NinoStepDef = { cue: 'Попроси продавца показать — вежливо', pics: ['machvenet'], slots: ['ask', 'pls'], need: ['მაჩვენეთ', 'გთხოვთ'], // ⚑ მაჩვენეთ, გთხოვთ
  tiles: [['მაჩვენეთ', 'ask'], ['მაჩვენე', 'ask'], ['გთხოვთ', 'pls'], ['გთხოვ', 'pls']],
  bad: { 'მაჩვენე': `Без <b lang="ka">თ</b> — так говорят другу. Продавцу — ${b('machvenet')}`, 'გთხოვ': `Без <b lang="ka">თ</b> — другу. Продавцу — ${b('gtkhovt')}` },
  ru: 'Покажите, пожалуйста', audio: 'machvenetGtkhovt', intro: 'Незнакомому — с вежливой буквой на конце' }
const N_GIVE_PLS: NinoStepDef = { cue: 'Ты в гостях у мамы Нино. Попроси: «дайте, пожалуйста»', pics: ['mometsit'], slots: ['ask', 'pls'], need: ['მომეცით', 'გთხოვთ'],
  tiles: [['მომეცით', 'ask'], ['მომეცი', 'ask'], ['გთხოვთ', 'pls'], ['გთხოვ', 'pls']],
  bad: { 'მომეცი': `Без <b lang="ka">თ</b> — другу. Маме Нино — ${b('mometsit')}`, 'გთხოვ': `Без <b lang="ka">თ</b> — другу. Маме Нино — ${b('gtkhovt')}` }, ru: 'Дайте, пожалуйста', audio: 'mometsitGtkhovt' }
const N_BREAD: NinoStepDef = { cue: 'Оставь Нино записку: «купи хлеб»', pics: ['puri'], slots: ['what', 'ask'], need: ['პური', 'იყიდე'], // ⚑ პური იყიდე
  tiles: [['პური', 'what'], ['ყველი', 'what'], ['იყიდე', 'ask'], ['ვიყიდე', 'ask']], bad: { 'ყველი': 'Это «сыр». Нужен хлеб', 'ვიყიდე': `${b('viqide')} — «я купил». Просьба — ${b('iqide')}` },
  ru: 'Купи хлеб', audio: 'puriIqide', intro: 'Сначала — что, потом — просьба' }
const N_CALL: NinoStepDef = { cue: 'И ещё строчка: «позвони маме»', pics: ['dareke'], slots: ['who', 'ask'], need: ['დედას', 'დაურეკე'],
  tiles: [['დედას', 'who'], ['ნინო', 'who'], ['დაურეკე', 'ask'], ['მოამზადე', 'ask']], bad: { 'ნინო': 'Нино — это кому пишем. Позвонить надо маме', 'მოამზადე': `${b('moamzade')} — «приготовь». Позвони маме — <b lang="ka">დაურეკე</b>` },
  ru: 'Позвони маме', audio: 'dedasDaureke', reply: ['კარგი!', 'хорошо!'] }
const N_STAY: NinoStepDef = { cue: 'Нино собирается уходить. Попроси остаться', pics: ['nuMidikhar'], slots: ['no', 'do'], need: ['ნუ', 'მიდიხარ'],
  tiles: [['ნუ', 'no'], ['არ', 'no'], ['მიდიხარ', 'do'], ['წადი', 'do']], bad: { 'არ': `<b lang="ka">არ</b> — «не» в рассказе. В просьбе — ${b('nu')}`, 'წადი': `После ${b('nu')} — «уходишь»: <b lang="ka">მიდიხარ</b>` },
  ru: 'Не уходи', audio: 'nuMidikhar', reply: ['კარგი!', 'хорошо!'], intro: 'Сначала — «не», потом — «уходишь»' }
const N_HELP: NinoStepDef = { cue: 'В магазине не можешь найти сыр. Попроси помочь — вежливо', pics: ['damekhmaret'], slots: ['ask', 'pls'], need: ['დამეხმარეთ', 'გთხოვთ'], // ⚑ დამეხმარეთ, გთხოვთ
  tiles: [['დამეხმარეთ', 'ask'], ['დამეხმარე', 'ask'], ['გთხოვთ', 'pls'], ['მაჩვენეთ', 'ask']],
  bad: { 'დამეხმარე': `Без <b lang="ka">თ</b> — другу. Продавцу — ${b('damekhmaret')}`, 'მაჩვენეთ': `${b('machvenet')} — «покажите». Помогите — ${b('damekhmaret')}` }, ru: 'Помогите, пожалуйста', audio: 'damekhmaretGtkhovt' }
const N_MAY: NinoStepDef = { cue: 'Хочешь попробовать сыр. Спроси разрешения', pics: ['cheese'], slots: ['ask'], need: ['შეიძლება?'],
  tiles: [['შეიძლება?', 'ask'], ['არ შეიძლება', 'ask'], ['დამეხმარე', 'ask']], bad: { 'არ შეიძლება': 'Это «нельзя». А ты спрашиваешь', 'დამეხმარე': `${b('damekhmare')} — «помоги мне»` },
  ru: 'Можно?', audio: 'sheidzleba', reply: ['კი, შეიძლება', 'да, можно'] }
const N_COFFEE: NinoStepDef = { cue: 'Позови Нино на кофе', pics: ['modiQava'], slots: ['ask', 'what', 'do'], need: ['მოდი', 'ყავა', 'დავლიოთ'],
  tiles: [['მოდი', 'ask'], ['წადი', 'ask'], ['ყავა', 'what'], ['ყავას', 'what'], ['დავლიოთ', 'do'], ['დავლიე', 'do']],
  bad: { 'წადი': `${b('tsadi')} — «уходи». Давай — ${b('modi')}`, 'ყავას': `Здесь без <b lang="ka">ს</b>: <b lang="ka">ყავა</b>`, 'დავლიე': `${b('davlie')} — «я выпил». Давай выпьем — <b lang="ka">დავლიოთ</b>` },
  ru: 'Давай выпьем кофе', audio: 'modiQava', reply: ['კარგი!', 'хорошо!'], intro: 'Начни с «давай»' }
const N_SORRY: NinoStepDef = { ask: ['მოდი, ყავა დავლიოთ', 'давай выпьем кофе', 'modiQava'], cue: 'Сегодня не сможешь. Откажи вежливо', slots: ['pls', 'no', 'go2'], need: ['სამწუხაროდ', 'ვერ', 'მოვალ'], // ⚑ სამწუხაროდ, ვერ მოვალ
  tiles: [['სამწუხაროდ', 'pls'], ['გთხოვთ', 'pls'], ['ვერ', 'no'], ['ნუ', 'no'], ['მოვალ', 'go2'], ['მოდი', 'go2']],
  bad: { 'გთხოვთ': `${b('gtkhovt')} — «пожалуйста». К сожалению — <b lang="ka">სამწუხაროდ</b>`, 'ნუ': `${b('nu')} — «не делай», это просьба. Не смогу — <b lang="ka">ვერ</b>`, 'მოდი': `${b('modi')} — «иди сюда». Приду — <b lang="ka">მოვალ</b>` },
  ru: 'К сожалению, не смогу прийти', audio: 'samtsukharod' }

// Разминка урока 13 — «встретимся?» на словах модуля «Завтра» (его слова и запись). Пока того модуля нет в сборке — запасной шаг.
const PT = vocOf('plans-tomorrow')?.words ?? {}
const meetStep: Step = PT.khval && PT.shevkhvdet && PT.gushin
  ? S.ninoStep({ cue: 'Предложи Нино встретиться завтра', pics: ['plans-tomorrow:shevkhvdet'], slots: ['when', 'do'], need: [PT.khval.ka, PT.shevkhvdet.ka],
    tiles: [[PT.khval.ka, 'when'], [PT.gushin.ka, 'when'], [PT.shevkhvdet.ka, 'do'], [ka('tsadi'), 'do']], bad: { [PT.gushin.ka]: 'Это «вчера»', [ka('tsadi')]: `${b('tsadi')} — «уходи»` },
    ru: 'Встретимся завтра?', audio: 'plans-tomorrow:q_shevkhvdet', reply: ['კარგი!', 'хорошо!'] }, kit.chatEl('Нино', 'из «Завтра»'))
  : fallback(recall.myDay.hand())
// Последний шаг урока 14 — лента времени «Завтра» на её словах; пока модуля нет — случайное повторение.
const tlCards = ([['gushin_davlie', -1], ['akhla_vsvam', 0], ['khval_davlev', 1]] as [string, number][]).filter(([k]) => PT[k]).map(([k, t]) => ({ ka: PT[k].ka, t }))

/* ───────── «Подпись верная?» — три строчки записки ───────── */
const noteCards: TruthCard[] = [
  { ic: 'iqide', ka: 'პური იყიდე', truth: true, ru: 'Да: «купи хлеб»', why: `${b('iqide')} — «купи». Подпись верная`, audio: 'puriIqide' },
  { ic: 'moamzade', ka: 'დედას დაურეკე', truth: false, ru: `На картинке готовят: ${b('moamzade')}`, why: `<b lang="ka">დედას დაურეკე</b> — «позвони маме», а на картинке готовят` },
  { ic: 'dareke', ka: 'დედას დაურეკე', truth: true, ru: 'Да: «позвони маме»', why: `<b lang="ka">დაურეკე</b> — «позвони» кому-то: маме. Подпись верная`, audio: 'dedasDaureke' },
]

// Финал модуля: стол накрывается, гости собираются — награда перед разговором
const feast: Step = Object.assign((stage: HTMLElement, done: () => void) => {
  stage.replaceChildren(); kit.fill(stage)
  const root = kit.$(`<div class="kdo"><div class="round">Хачапури готов. Гости за столом</div><div class="khost"></div></div>`)
  stage.append(root)
  const M = mountKitchen(kit, root.querySelector('.khost') as HTMLElement, { stage: 3 })
  M.ready.then(async (K: any) => {
    if (!K) return
    K.set({ bom: 'home', things: [] }); K.bake(true)
    await kit.wait(500); await K.setStage(4); await K.feast(); kit.fx.win(); kit.confetti()
    await kit.wait(2600); M.kill(); kit.unfill(stage); done()
  })
}, { mech: 'feast' })

/* ───────── Уроки (план, раздел 9.4) ───────── */
const PLAN: LessonFactory[] = [
  // ── Часть I. Иди сюда, дай мне ──
  () => ({ act: 0, title: 'Иди сюда', sub: 'მოდი', levels: [
    { review: true, name: 'Из «По городу»: туда или сюда', run: S.sortRounds({ cards: thereHere(), zones: THERE_HERE }) },
    { name: 'Мультик: сюда и туда', run: S.episode(EP_COME_GO) },
    { name: 'Кухня: позови и отпусти', run: doStep({ asks: [A('come'), A('go'), A('come'), A('go')] }) },
    { name: 'На слух: сюда или прочь', run: S.bubbleRounds({ pool: ['modi', 'tsadi'], n: 2, rounds: 3, listen: true, hint: false, intro: 'Послушай: зовут или отпускают?' }) },
    { name: 'Сюда или прочь', run: S.sortRounds({ cards: moTsa(), zones: MO_TSA, hint: false, intro: `Начинается на <b lang="ka">მო</b> — сюда, на <b lang="ka">წა</b> — прочь` }) },
  ], end: { big: 'მოდი აქ!', text: 'Ты умеешь позвать и отпустить.', items: kit.items(['modi', 'tsadi', 'modiAk']) } }),

  () => ({ act: 0, title: 'Дай мне', sub: 'მომეცი', levels: [
    { review: true, name: 'Из «Кафе и рынка»: прилавок', run: recall.cityFood.counter({ buy: ['f_cheese', 'f_bread'] }) },
    { name: 'Три просьбы', run: S.learnRow(['mometsi', 'machvene', 'mitkhari']) },
    { name: 'Кухня: дай мне', run: doStep({ asks: [A('give', 'qveli'), A('give', 'tsqali'), A('give', 'marili'), A('give', 'tsqali')] }) },
    { name: 'Попроси у Нино', run: S.ninoStep(N_WATER, chat()) },
    { name: 'Пары', run: S.pairsLevel(['mometsi', 'machvene', 'mitkhari', 'mometsit']) },
  ], end: { big: 'წყალი მომეცი', text: 'Ты умеешь попросить: дай, покажи, скажи.', items: [...kit.items(['mometsi', 'machvene', 'mitkhari']), item('give_tsqali', 'water')] } }),

  () => ({ act: 0, title: 'Вежливо', sub: 'თ на конце', levels: [
    { review: true, name: 'Из «По городу»: такси', run: recall.city.taxi() },
    { name: 'Мультик: вежливо', run: S.episode(EP_POLITE) },
    { name: 'Другу или вежливо', run: S.sortRounds({ cards: friendPolite(PAIRS.slice(0, 3))(), zones: FRIEND_POLITE }) },
    { name: 'Кухня: кого просят', run: doStep({ asks: [A('give', 'tsqali'), A('give', 'qveli'), A('give', 'marili'), A('give', 'qveli')], polite: true }) },
    { name: 'В магазине', run: S.ninoStep(N_SHOW, shop()) },
  ], end: { big: 'მომეცით, გთხოვთ', text: 'Другу — без თ. Старшему и незнакомому — с თ.', items: [...kit.items(['machvenet', 'mitkharit', 'gtkhov', 'gtkhovt']), item('mometsitGtkhovt', 'mometsit')] } }),

  () => ({ act: 0, title: 'Садись и подожди', sub: 'დაჯექი', levels: [
    { review: true, name: 'Из «Моего дня»: правда или нет', run: recall.myDay.truth() },
    { name: 'Три слова', run: S.learnRow(['dajeki', 'dajekit', 'daitsade']) },
    { name: 'Кухня: сядь и подожди', run: doStep({ asks: [A('sit'), A('wait'), A('give', 'tsqali'), A('wait'), A('sit')] }) },
    { name: 'Поймай просьбу', run: S.catchLevel({ pool: ['dajeki', 'daitsade', 'modi', 'tsadi', 'mometsi'], rounds: 4 }) },
    { name: 'Другу или вежливо: на время', run: S.sortRounds({ cards: friendPolite([PAIRS[3], PAIRS[0], PAIRS[1]])(), zones: FRIEND_POLITE, fuse: true, hint: false }) },
  ], end: { big: 'დაჯექი', text: 'Четыре просьбы в гостях: иди сюда, дай мне, садись, подожди.', items: kit.items(['dajeki', 'dajekit', 'daitsade']) } }),

  () => ({ act: 0, title: 'В гостях', sub: 'финал части', levels: [
    { review: true, name: 'Кухня на слух', run: doStep({ asks: [A('come'), A('give', 'qveli'), A('sit')], ear: true }) },
    { name: 'Слова гостеприимства', run: S.learnRow(['mobrdzandit', 'dabrdzandit'], 'Так встречают гостей. Нажми — услышишь') },
    { name: 'Смесь', run: kit.mix([P.nino(N_GIVE_PLS, kit.chatEl('Мама Нино', 'ты у неё в гостях')), P.of('doLevel', doLevel, { asks: [A('give', 'tsqali'), A('wait')] }),
      P.bubble({ pool: ['mobrdzandit', 'dabrdzandit', 'daitsade', 'tsadi'], listen: true }), recall.random()]) },
    { name: 'Ты пришёл в гости', run: doStep({ asks: [A('enter'), A('sitP'), A('wait'), A('give', 'qveli')] }) },
  ], end: { big: 'მობრძანდით', text: 'Тебя зовут в дом и сажают за стол — и ты понимаешь. На тумбе стоит первое блюдо.', items: kit.items(['mobrdzandit', 'dabrdzandit']) } }),

  // ── Часть II. Сделай ──
  () => ({ act: 1, title: 'Выпей, съешь', sub: 'то же слово', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.use('past-yesterday.stampLevel', { rows: ['p_khach', 'p_dress', 'p_breakfast'], stamps: 3, mode: 'pic' }, recall.myDay.meShe()) },
    { name: 'Мультик: сделал — сделай', run: S.episode(EP_SAME) },
    { name: 'Кухня: выпей и съешь', run: doStep({ asks: [A('drink', 'chai'), A('eat', 'khach'), A('drink', 'tsqali'), A('eat', 'puri')] }) },
    { name: 'Спросили или попросили', run: S.sortRounds({ cards: askedTold(), zones: ASKED_TOLD, intro: 'В конце вопрос — спросили. Восклицание — попросили' }) },
    { name: 'Теперь просишь ты', run: queueStep({ goal: ['tea', 'eatSit'], len: 2 }) },
  ], end: { big: 'ჩაი დალიე!', text: '«Ты выпил» и «выпей!» — одно и то же слово.', items: [...kit.items(['dalie', 'shechame', 'gaakete']), item('drink_chai', 'tea')] } }),

  () => ({ act: 1, title: 'Возьми и положи', sub: 'აიღე, დადე', levels: [
    { review: true, name: 'Из «Кто это сделал»: кто взял', run: recall.use('past-who.caseLevel', { cases: [{ who: 'boy', verb: 'aigho', thing: 'key', line: 'c_boy_aigho_key' }, { who: 'mom', verb: 'dado', thing: 'bag', line: 'c_mom_dado_bag' }], suspects: 2 }, recall.myDay.order()) },
    { name: 'Три слова', run: S.learnRow(['aighe', 'dade', 'magida']) },
    { name: 'Кухня: возьми и положи', run: doStep({ asks: [A('take', 'qveli'), A('put', undefined, 'table'), A('take', 'qveli'), A('put', 'qveli', 'table')] }) },
    { name: 'Очередь: сыр на стол', run: queueStep({ goal: ['cheese', 'comeCheese'], len: 3 }) },
    { name: 'Подпиши просьбы', run: S.labelLevel(['aighe', 'dade', 'mometsi', 'machvene']) },
  ], end: { big: 'ყველი აიღე', text: 'Возьми — აიღე. Положи на стол — მაგიდაზე დადე.', items: [...kit.items(['aighe', 'dade', 'magida']), item('put_table', 'dade')] } }),

  () => ({ act: 1, title: 'Открой и закрой', sub: 'გააღე, დახურე', levels: [
    { review: true, name: 'Из «Кто это сделал»: кто открыл', run: recall.use('past-who.caseLevel', { cases: [{ who: 'cat', verb: 'gaagho', thing: 'window', line: 'c_cat_gaagho_window' }, { who: 'nino', verb: 'dakhura', thing: 'door', line: 'c_nino_dakhura_door' }], suspects: 2 }, recall.myDay.meShe()) },
    { name: 'Четыре слова', run: S.learnRow(['gaaghe', 'dakhure', 'kari', 'panjara']) },
    { name: 'Кухня на слух: дверь и окно', run: doStep({ asks: [A('open', 'kari'), A('open', 'panjara'), A('close', 'kari'), A('close', 'panjara')], ear: true }) },
    { name: 'Очередь: три команды', run: queueStep({ goal: ['leave', 'oven'], len: 3 }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['gaaghe', 'dakhure', 'aighe', 'dade', 'kari', 'panjara'], n: 3, rounds: 4, listen: true, hint: false }) },
  ], end: { big: 'კარი გააღე', text: 'Открой — გააღე. Закрой — დახურე.', items: [...kit.items(['gaaghe', 'dakhure']), item('open_kari', 'kari'), item('close_panjara', 'panjara')] } }),

  () => ({ act: 1, title: 'На кухне', sub: 'დანა, ჩანგალი, კოვზი, თეფში', levels: [
    { review: true, name: 'Из «Кафе и рынка»: стойка', run: recall.cityFood.counter() },
    { name: 'Четыре вещи', run: S.learnRow(['dana', 'changali', 'kovzi', 'tepshi']) },
    { name: 'Подпиши', run: S.labelLevel(['dana', 'changali', 'kovzi', 'tepshi']) },
    { name: 'Кухня на слух: накрой стол', run: doStep({ asks: [A('give', 'dana'), A('take', 'tepshi'), A('put', 'kovzi', 'table'), A('put', 'tepshi', 'table')], ear: true }) },
    { name: 'Очередь с лишними словами', run: queueStep({ goal: ['window', 'ovenTable'], len: 4, chips: ['modi', 'tsadi'] }) },
  ], end: { big: 'თეფში მაგიდაზე დადე', text: 'Стол накрыт: нож, вилка, ложка, тарелка.', items: kit.items(['dana', 'changali', 'kovzi', 'tepshi']) } }),

  () => ({ act: 1, title: 'Купи и позвони', sub: 'финал части', levels: [
    { review: true, name: 'Очередь: духовка', run: queueStep({ goal: 'oven', len: 3 }) },
    { name: 'Три слова', run: S.learnRow(['iqide', 'dareke', 'moamzade']) },
    { name: 'Записка для Нино', run: S.ninoStep(N_BREAD, chat()) },
    { name: 'Смесь', run: kit.mix([P.nino(N_CALL, chat()), P.of('doLevel', doLevel, { asks: [A('take', 'qveli'), A('close', 'panjara')] }), P.sort(() => didDo().slice(0, 3), DID_DO),
      P.of('queueLevel', queueLevel, { goal: 'cheese', len: 2 as const }), recall.random()]) },
    { name: 'Подпись верная?', run: S.truthRounds({ cards: noteCards, rounds: 3, intro: 'Прочитай просьбу. Она про то, что на картинке?' }) },
  ], end: { big: 'პური იყიდე', text: 'Хачапури в печи. Ты умеешь оставить записку: купи, позвони, приготовь.', items: [...kit.items(['iqide', 'dareke', 'moamzade']), item('puriIqide', 'bread')] } }),

  // ── Часть III. Не надо. Можно? ──
  () => ({ act: 2, title: 'Не надо', sub: 'ნუ', levels: [
    { review: true, name: 'Из «Выходных»: не ездили', run: recall.use('past-weekend.tripLevel', { rounds: 2, who: 'we', places: 3, neg: true, ru: true }, recall.city.howWhere()) },
    { name: 'Мультик: не надо', run: S.episode(EP_DONT) },
    { name: 'Кухня: сделай и не делай', run: doStep({ asks: [A('eat', 'puri'), A('dontEat'), A('drink', 'chai'), A('dontDrink'), A('dontGo'), A('go')], neg: true }) },
    { name: 'Сделай или не делай', run: S.sortRounds({ cards: doDont(), zones: DO_DONT, hint: false, intro: `Есть ${b('nu')} — не делай` }) },
    { name: 'Нино уходит', run: S.ninoStep(N_STAY, chat()) },
  ], end: { big: 'ნუ მიდიხარ!', text: 'ნუ + «делаешь» = «не делай».', items: kit.items(['nu', 'nuCham', 'nuTser', 'nuMidikhar']) } }),

  () => ({ act: 2, title: 'Можно?', sub: 'შეიძლება?', levels: [
    { review: true, name: 'Из «Кафе и рынка»: цены', run: recall.cityFood.price() },
    { name: 'Мультик: можно?', run: S.episode(EP_MAY) },
    { name: 'Можно или нельзя', run: S.sortRounds({ cards: mayNot(), zones: MAY_NOT, intro: 'Что ответили: можно или нельзя?' }) },
    { name: 'В магазине', run: kit.mix([P.nino(N_MAY, shop()), P.nino(N_HELP, shop())]) },
    { name: 'Кухня на слух: кого просят', run: doStep({ asks: [A('give', 'qveli'), A('open', 'kari'), A('take', 'tepshi'), A('close', 'panjara')], polite: true, ear: true }) },
  ], end: { big: 'შეიძლება?', text: 'Спросить разрешения и попросить помочь — вежливо.', items: kit.items(['sheidzleba', 'arSheidzleba', 'damekhmare', 'damekhmaret']) } }),

  () => ({ act: 2, title: 'Давай', sub: 'მოდი …', levels: [
    { review: true, name: 'Из «Завтра»: встретимся?', run: meetStep },
    { name: 'Мультик: давай', run: S.episode(EP_LETS) },
    { name: 'Позови и откажи', run: kit.mix([P.nino(N_COFFEE, chat()), P.nino(N_SORRY, chat())]) },
    { name: 'Кухня: темп', run: doStep({ asks: [A('slow'), A('fast'), A('again'), A('slow'), A('fast')] }) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'მოდი, ყავა დავლიოთ', text: 'Ты умеешь предложить и попросить: ещё раз, медленно, быстро.', items: kit.items(['modiQava', 'kidevErtkhel', 'nela', 'chkara']) } }),

  () => ({ act: 2, title: 'Рецепт', sub: 'записка мамы', levels: [
    { review: true, name: 'Очередь: сыр на стол', run: queueStep({ goal: 'comeCheese', len: 3 }) },
    { name: 'Записка мамы', run: S.readLevel({ title: 'Записка мамы', text: NOTE.map(([k, t, ru]) => [t, ru, k]),
      qs: [['Мама просит купить хлеб', true], ['Сыр надо убрать на полку', false], ['Окно надо закрыть', true], ['Хачапури можно съесть', false], ['Вечером надо позвонить маме', true]] }) },
    { name: 'Очередь из четырёх', run: queueStep({ goal: 'comeWindow', len: 4 }) },
    { name: 'Кухня: по записке', run: doStep({ asks: [A('put', 'qveli', 'table'), A('close', 'panjara'), A('dontEat'), A('open', 'kari')], neg: true }) },
    { name: 'Вчера, сейчас, завтра', run: recall.use('plans-tomorrow.timelineLevel', { cards: tlCards }, recall.random()) },
  ], end: { big: 'მადლობა!', text: 'Ты прочитал записку и сделал всё, о чём просили.', items: NOTE.slice(0, 5).map(([k, t, ru]): [string, string, string, string] => [k, t.replace(/[.!]$/, ''), ru.replace(/[.!]$/, ''), 'datsere']) } }),

  // ── Финал модуля ──
  ctx => {
    kit.talkGame({
      title: 'Сделай, пожалуйста', sub: ctx.sub, who: 'готовит с тобой праздничный стол',
      pre: [
        { review: true, name: 'Кухня: всё сразу', run: doStep({ asks: [A('open', 'panjara'), A('dontEat'), A('take', 'tepshi'), A('put', 'tepshi', 'table'), A('wait'), A('give', 'dana')], ear: true, neg: true, fuse: true }) },
        { name: 'Очередь: длинная и вежливая', run: queueStep({ goal: ['ovenTable', 'pCome'], len: 4, polite: true }) },
        { name: 'Ты в гостях', run: doStep({ asks: [A('enter'), A('sitP')], ear: true }) },
        { name: 'Стол накрыт', run: feast },
      ],
      qs: TALK_QS.map(q => ({ ...q, q: q.ru!, words: kit.shuffle([...q.words]) })),
      rules: TALK_RULES,
      can: ['попрошу друга и вежливо попрошу старшего', 'пойму просьбу и сделаю', 'скажу «не надо» и спрошу «можно?»', 'предложу «давай»'],
      again: ctx.again, bank: ctx.bank, final: true,
    })
  },
]
/* ───────── вопросы и разбор финала ───────── */
// ALSO: верный ответ → как ещё это говорят этими же плитками (порядок слов свободный): за это не поправляем
const ALSO: Record<string, string[]> = {
  'მოდი აქ': ['აქ მოდი', 'მოდი'],
  'მაჩვენეთ გთხოვთ': ['გთხოვთ მაჩვენეთ', 'მაჩვენეთ'],
  'ფანჯარა გააღე': ['გააღე ფანჯარა'],
  'მოდი ყავა დავლიოთ': ['მოდი დავლიოთ ყავა', 'ყავა დავლიოთ', 'დავლიოთ ყავა'],
  'ანგარიში გთხოვთ': ['გთხოვთ ანგარიში'],
}
export const TALK_QS = talkQs([
  ...DATA.QUESTIONS,
  // вопрос из финала «Кафе и рынка»: слова — из city/engine.ts
  { ka: '', ru: 'Из «Кафе и рынка»: поел в кафе. Попроси счёт — вежливо', answer: ['ანგარიში', 'გთხოვთ'], traps: ['მენიუ', 'გთხოვ'] },
], ALSO).map((q, i) => ({ ...q, ru: DATA.QUESTIONS[i]?.ru ?? q.ru }))
const RULES: ReviewRules = {
  fix: {
    'წადი': ['მოდი', `${b('tsadi')} — «уходи». Позвать — ${b('modi')}`, 'come'],
    'მოვდივარ': ['მოდი', `<b lang="ka">მოვდივარ</b> — «я иду сюда». Позвать друга — ${b('modi')}`, 'come'],
    'მაჩვენე': ['მაჩვენეთ', `Продавцу — вежливо, с <b lang="ka">თ</b>: ${b('machvenet')}`, 'polite'],
    'მომეცი': ['მაჩვენეთ', `${b('mometsi')} — «дай мне», и без вежливой <b lang="ka">თ</b>. Покажите — ${b('machvenet')}`, 'polite'],
    'გთხოვ': ['გთხოვთ', `Незнакомому — с <b lang="ka">თ</b>: ${b('gtkhovt')}`, 'polite'],
    'გააღო': ['გააღე', `<b lang="ka">გააღო</b> — «он открыл». Просьба — ${b('gaaghe')}`, 'same'],
    'დახურე': ['გააღე', `${b('dakhure')} — «закрой». Открой — ${b('gaaghe')}`, 'open'],
    'კარი': ['ფანჯარა', `${b('kari')} — дверь. Окно — ${b('panjara')}`, 'open'],
    'არ': ['ნუ', `<b lang="ka">არ</b> — «не» в рассказе. В просьбе «не делай» — ${b('nu')}`, 'dont'],
    'შეჭამე': ['ჭამ', `После ${b('nu')} — «ешь», а не «съешь»: ${b('nuCham')}`, 'dont'],
    'ჭამს': ['ჭამ', `<b lang="ka">ჭამს</b> — «он ест». Коту говорят «ты»: ${b('nuCham')}`, 'dont'],
    'დავლიე': ['დავლიოთ', `${b('davlie')} — «я выпил». Давай выпьем — <b lang="ka">დავლიოთ</b>`, 'lets'],
    'ყავას': ['ყავა', `В этой фразе без <b lang="ka">ს</b>: <b lang="ka">ყავა დავლიოთ</b>`, 'lets'],
    'ავიღე': ['აიღე', `${b('avighe')} — «я взял». Просьба — ${b('aighe')}`, 'same'],
    'მენიუ': ['ანგარიში', `<b lang="ka">მენიუ</b> — меню. Счёт — <b lang="ka">ანგარიში</b>`, 'polite'],
  },
  ru: { 'წადი': 'уходи', 'მოვდივარ': 'я иду сюда', 'მაჩვენე': 'покажи', 'მომეცი': 'дай мне', 'გააღო': 'он открыл', 'დახურე': 'закрой', 'კარი': 'дверь', 'არ': 'не', 'შეჭამე': 'съешь', 'ჭამს': 'он ест', 'დავლიე': 'я выпил', 'ყავას': 'кофе', 'მენიუ': 'меню', 'გთხოვ': 'прошу (на «ты»)',
    'მოდი': 'иди сюда / давай', 'აქ': 'сюда', 'მაჩვენეთ': 'покажите', 'გთხოვთ': 'пожалуйста', 'ფანჯარა': 'окно', 'გააღე': 'открой', 'ნუ': 'не', 'ჭამ': 'ешь', 'ყავა': 'кофе', 'დავლიოთ': 'выпьем', 'ანგარიში': 'счёт' },
  topics: { come: '«Иди сюда»', polite: '«Вежливо»', same: '«Выпей, съешь»', open: '«Открой и закрой»', dont: '«Не надо»', lets: '«Давай»' },
  praise: 'Просишь как дома.',
}
// фраза без исправлений должна совпасть с верным ответом — иначе показываем полную
const TRAPS = talkRules(RULES, TALK_QS)
export const TALK_RULES: ReviewRules = { ...TRAPS, checks: [...TRAPS.checks!, wholePhrase(TALK_QS)] }

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 9.4). */
export const ADDS: number[] = [3, 3, 4, 3, 2, 3, 4, 4, 4, 3, 4, 4, 4, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
