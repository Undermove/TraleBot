// Демонстрационный урок набора lessonkit. Виден только тестам (?playwright=1&moduleId=lk-demo&lessonId=1):
// доказывает, что из набора собирается рабочий урок, и служит образцом строителю модуля (см. README.md).
// Разминка из колоды → мультик с новыми ходами → новое слово → смесь со случайным повторением → чужая механика → итог.
import { createKit } from '..'
import type { EpisodeDef, LessonFactory, SortCard } from '..'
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
]

export default kit.module({ acts: ['Демо'], plan: PLAN, adds: [2, 0] })
