// Демонстрационный урок набора lessonkit. Виден только тестам (?playwright=1&moduleId=lk-demo&lessonId=1):
// доказывает, что из набора собирается рабочий урок, и служит образцом строителю модуля (см. README.md).
// Разминка из колоды → мультик с новыми ходами → новое слово → смесь со случайным повторением → чужая механика → итог.
import { createKit } from '..'
import type { EpisodeDef, LessonFactory, SortCard, WriteOpts } from '..'
import { SATURDAY, SATURDAY_QS } from './saturday'
import { DATA } from './data'
import { walkLevel } from './town'
import { timed } from '../timeBadge'
import { BASE_ICONS } from '..'

// картинки с меткой времени: то же дело «сейчас» и «вчера»
const ICONS = { tsavedi: timed(BASE_ICONS.feet, 'past'), gushin: timed(BASE_ICONS.evening, 'past') }
const kit = createKit({ module: 'lk-demo', name: 'Демо', words: DATA.WORDS, icons: ICONS })
const walk = walkLevel(kit)
const { S, P, recall } = kit

// Мультик: все новые ходы A2 в одной серии. Формы — из плана (EP_WAS, EP_CAME, EP_YOU_DID, EP_DRANK).
const EP_DEMO: EpisodeDef = {
  title: 'Туда и сюда', calendar: true, cat: { x: 86 },
  props: [{ id: 'home', ic: 'home', x: 30, y: 6, w: 70 }],
  async run(a) {
    a.at(52); a.word('მოვდივარ', 'иду сюда', 'movdivar')
    await a.tap('home', 'Нажми на дом — Бомбора придёт')
    await a.move(30)
    // a.rewind: солнце назад — на календаре «вчера»
    await a.rewind('Потяни солнце назад — будет вчера')
    // a.swap: слово меняется целиком
    await a.swap({ hint: 'Нажми на слово: что было вчера?', to: 'მოვედი', toRu: 'я пришёл' })
    // a.split: два слова кусочками — приставка и общая середина
    a.split([[{ t: 'წა', kind: 'pre', ru: 'туда' }, { t: 'ვედი', kind: 'mid' }], [{ t: 'მო', kind: 'pre', ru: 'сюда' }, { t: 'ვედი', kind: 'mid' }]], 'пошёл, пришёл')
    a.note('<b lang="ka">წა</b> — туда, прочь. <b lang="ka">მო</b> — сюда. <b lang="ka">ვედი</b> у обоих.')
    await a.wait(1600)
    // a.prefix с выбором: ученик сам прилепляет приставку к началу слова
    a.word('ვედი', '…пошёл', undefined); await a.move(70)
    await a.prefix({ add: 'წა', to: 'წავედი', toRu: 'я пошёл', toA: 'tsavedi', choice: ['მო', 'წა'], why: { 'მო': '<b lang="ka">მო</b> — сюда. А Бомбора уходит' }, drag: 'Бомбора уходит из дома. Какая приставка?' })
    // a.prefix со словом через пробел
    await a.prefix({ add: 'გუშინ', to: 'გუშინ წავედი', toRu: 'вчера я пошёл', toA: 'gushin', space: true, drag: 'Прилепи «вчера» в начало' })
    // a.cutAt: буква из середины
    a.word('დავლიე', 'я выпил'); a.catSay('?')
    await a.cutAt(2, 'Убери <b lang="ka">ვ</b> — получится «ты»', { to: 'დალიე', toRu: 'ты выпил' })
    // a.dropLast: последняя буква первого слова
    a.catHush(); a.word('ყავას დავლიე', 'я выпил кофе')
    await a.dropLast('Сделал — и <b lang="ka">ს</b> отпала: смахни её', { word: 0, to: 'ყავა დავლიე', toRu: 'я выпил кофе' })
    a.note('<b lang="ka">ყავას ვსვამ</b>, но <b lang="ka">ყავა დავლიე</b>.')
  },
}

const NOW_THEN = { l: { cap: 'сейчас', ka: 'მოვდივარ' }, r: { cap: 'вчера', ka: 'წავედი' } }
const cards = (): SortCard[] => [
  { ic: 'tsavedi', frame: 'წავედი', ru: '', side: 'r', why: '<b lang="ka">წავედი</b> — я пошёл: это уже было', audio: 'tsavedi' },
  { ic: 'movdivar', frame: 'მოვდივარ', ru: '', side: 'l', why: '<b lang="ka">მოვდივარ</b> — иду сюда: это сейчас', audio: 'movdivar' },
]

// Мультик B1: новые ходы sepia, stretch, flash, swapAt, join. Только для тестов: формы — те же, что выше.
const EP_B1: EpisodeDef = {
  title: 'Тогда и вдруг', cat: { x: 86 },
  props: [{ id: 'home', ic: 'home', x: 30, y: 6, w: 70 }],
  async run(a) {
    a.at(52); a.word('წავედი', 'я пошёл')
    await a.sepia(true, 'Нажми на кадр — уйдём в прошлое')
    await a.stretch('Потяни слово — это длилось долго')
    await a.flash('Нажми — а это случилось разом')
    await a.sepia(false)
    await a.swapAt(0, 'მო', { len: 2, to: 'მოვედი', toRu: 'я пришёл', choice: ['მო', 'წა'], hint: 'Бомбора возвращается. Поменяй начало' })
    await a.join({ left: 'გუშინ', glue: 'წავედი', right: '', to: 'გუშინ წავედი', toRu: 'вчера я пошёл', hint: 'Склей: «вчера» и «пошёл»' })
  },
}

// «Пишу сам»: два предложения про вчера; образцы rules.sample закрывают чек-лист
const WRITE_DEMO: WriteOpts = {
  topic: 'что было вчера', ask: { ka: 'გუშინ', ru: 'вчера — что ты делал?' }, pics: ['feet', 'evening'], min: 2,
  need: [{ label: 'есть «вчера»', hasAny: ['გუშინ'] }, { label: 'есть «сделал»', forms: ['წავედი', 'დავლიე'] }],
  rules: { ru: { 'გუშინ': 'вчера', 'წავედი': 'я пошёл', 'ყავა': 'кофе', 'დავლიე': 'я выпил' }, sample: ['გუშინ წავედი', 'ყავა დავლიე'] },
  bank: ['გუშინ', 'წავედი', 'ყავა', 'დავლიე'],
}

const PLAN: LessonFactory[] = [
  () => ({ act: 0, title: 'Демо набора', sub: 'только для тестов', levels: [
    // разминка из колоды: четыре места «По городу» на слух, записи — его же
    { review: true, name: 'Из «По городу»: на слух', run: S.bubbleRounds({ pool: recall.pick(['places'], 4), n: 3, rounds: 2, listen: true }) },
    { name: 'Мультик: туда и сюда', run: S.episode(EP_DEMO) },
    { name: 'Два слова', run: S.learnRow(['gushin', 'tsavedi']) },
    { name: 'Сейчас или вчера', run: S.sortRounds({ cards: cards(), zones: NOW_THEN }) },
    // смесь: свой раунд, случайное повторение в родной механике, шаг «Города» его движком
    { name: 'Смесь', run: kit.mix([P.bubble({ pool: ['gushin', 'tsavedi', 'movdivar'], listen: true }), recall.random(), recall.city.where()]) },
    // чужая механика по имени: модуля в сборке ещё нет — встаёт запасной шаг (run.fallback === true)
    { review: true, name: 'Штамп «сделано»', run: recall.use('past-yesterday.stampLevel', { rows: ['coffee'], stamps: 2 }) },
  ], end: { big: 'набор работает', text: 'Разминка, мультик, механика и итог собраны из lessonkit.', items: kit.items(['gushin', 'tsavedi']) } }),
  // урок 2: объёмная сцена — город, по которому Бомбора идёт пешком и оставляет следы; награды на холсте
  () => ({ act: 0, title: 'Демо сцены', sub: 'только для тестов', levels: [
    { review: true, name: 'Из «По городу»: пары', run: S.pairsLevel(recall.pick(['places'], 3)) },
    { name: 'Прогулка по городу', run: S.of('walkLevel', walk, { goals: ['cafe', 'park', 'station', 'bank'] }) },
  ], end: { big: 'сцена работает', text: 'Один холст, следы на земле, награды поверх.', items: kit.items(['gushin', 'tsavedi']) } }),
  // урок 3: B1 — история на слух (ступени 1–3), «Пишу сам», мультик с новыми ходами
  () => ({ act: 0, title: 'Демо B1', sub: 'только для тестов', levels: [
    { review: true, name: 'Из «По городу»: на слух', run: S.bubbleRounds({ pool: recall.pick(['places'], 3), n: 3, rounds: 1, listen: true }) },
    { name: 'История: комикс', run: S.storyListen(SATURDAY, 1, SATURDAY_QS[1]) },
    { name: 'Пишу сам', run: S.writeLevel(WRITE_DEMO) },
    { name: 'История без перевода', run: S.storyListen(SATURDAY, 2, SATURDAY_QS[2]) },
    { name: 'Мультик: тогда и вдруг', run: S.episode(EP_B1) },
    { name: 'Картинки и голос', run: S.storyListen(SATURDAY, 3, SATURDAY_QS[3]) },
  ], end: { big: 'B1 работает', text: 'История на слух, свои предложения и новые ходы мультика.', items: kit.items(['gushin', 'tsavedi']) } }),
  // урок 4: B1 — верёвка с кадрами, «Пишу сам» со свёрнутым банком, голосовое
  () => ({ act: 0, title: 'Демо B1: голосовое', sub: 'только для тестов', levels: [
    { review: true, name: 'Из «По городу»: пары', run: S.pairsLevel(recall.pick(['places'], 3)) },
    { name: 'По порядку', run: S.storyListen(SATURDAY, 4, SATURDAY_QS[4]) },
    { name: 'Пишу сам', run: S.writeLevel({ ...WRITE_DEMO, fold: true }) },
    { name: 'Голосовое', run: S.storyListen(SATURDAY, 5, SATURDAY_QS[5]) },
  ], end: { big: 'голосовое понятно', text: 'Пять ступеней истории пройдены.', items: kit.items(['gushin', 'tsavedi']) } }),
  // уроки 5–6: B2 — разминки из всех девяти модулей B1 одной строкой, чужие механики на чужом наборе
  () => ({ act: 0, title: 'Демо B2: повторение 1', sub: 'только для тестов', levels: [
    { review: true, name: 'Из B1: albumLevel', run: recall.beforeChild.album() },
    { name: 'Из B1: stretchLevel', run: recall.beforeSuddenly.stretch() },
    { name: 'Из B1: trainLevel', run: recall.beforeRoad.train() },
    { name: 'Из B1: showcaseLevel', run: recall.likeTaste.showcase() },
    { name: 'Из B1: cozyLevel', run: recall.likeFeel.cozy() },
    { name: 'Из B1: wrapLevel', run: recall.likeGift.wrap() },
    { name: 'Из B1: forecastLevel', run: recall.ifThen.forecast() },
    { name: 'Из B1: balloonLevel', run: recall.ifDream.balloon() },
    { name: 'Из B1: chainLevel', run: recall.ifWhy.chain() },
  ], end: { big: 'B1 повторяется', text: 'Механики модулей B1 играют в чужом уроке.', items: kit.items(['gushin', 'tsavedi']) } }),
  () => ({ act: 0, title: 'Демо B2: повторение 2', sub: 'только для тестов', levels: [
    { review: true, name: 'Из B1: shutterLevel', run: recall.beforeChild.shutter() },
    { name: 'Из B1: comicLevel', run: recall.beforeSuddenly.comic() },
    { name: 'Из B1: routeLevel', run: recall.beforeRoad.route() },
    { name: 'Из B1: tasteLevel', run: recall.likeTaste.taste() },
    { name: 'Из B1: kindLevel', run: recall.likeFeel.kind() },
    { name: 'Из B1: guestsLevel', run: recall.likeGift.guests() },
    { name: 'Из B1: mustLevel', run: recall.ifThen.must() },
    { name: 'Из B1: wouldLevel', run: recall.ifDream.would() },
    { name: 'Из B1: catArgueLevel', run: recall.ifWhy.argue() },
  ], end: { big: 'B1 повторяется', text: 'Механики модулей B1 играют в чужом уроке.', items: kit.items(['gushin', 'tsavedi']) } }),
]

export default kit.module({ acts: ['Демо'], plan: PLAN, adds: [2, 0, 0, 0, 0, 0] })
