// Примеры из README.md одним файлом: их компилирует tsc, а lessonkit.test.tsx сверяет, что каждый блок кода
// памятки слово в слово стоит здесь. Правишь пример в README — правь и тут.
import { createKit, questionRu, trapCheck } from '..'
import type { EpisodeDef, Kit, LessonFactory, Mechanic, Part, ReviewRules, SortCard } from '..'
import { DATA as PAST } from '../../a2/past-yesterday/data'
import { DATA } from './data'

const kit = createKit({ module: 'lk-demo', name: 'Демо', words: DATA.WORDS })
const { S, P, recall } = kit

// [механика]
interface StampOpts { rows: string[]; lbl?: () => string }
const stampLevel: Mechanic<StampOpts> = (kit: Kit) => (stage, { rows, lbl }, done) => {
  let i = 0
  const round = () => {
    const w = kit.W(rows[i])
    // data-go — «это надо нажать сейчас»: по нему механику проходит автоигрок
    const b = kit.$(`<button class="cta" data-go="1"><b lang="ka">${w.ka}</b> <small>${kit.cyr(w.ka)}</small></button>`)
    b.onclick = () => { kit.fx.ok(); kit.say(rows[i]); i++; kit.later(i < rows.length ? round : done, 600) }
    stage.replaceChildren(kit.$(`<div class="round">${lbl ? lbl() : `${i + 1} из ${rows.length}`}</div>`), b)
  }
  round()
}
export const MECHANICS = { stampLevel }
export const RECALL: Record<string, (kit: Kit) => Part> = {
  stamp: (kit) => (stage, lbl, done) => stampLevel(kit)(stage, { rows: ['tsavedi'], lbl }, done),
}
// [/механика]

// [мультик]
const EP_WENT: EpisodeDef = {
  title: 'Туда', calendar: true, cat: { x: 86 },
  props: [{ id: 'home', ic: 'home', x: 30, y: 6, w: 70 }],
  async run(a) {
    a.at(30); a.word('ვედი', '…пошёл')
    await a.rewind('Потяни солнце назад — будет вчера')
    await a.prefix({ add: 'წა', to: 'წავედი', toRu: 'я пошёл', toA: 'tsavedi', choice: ['მო', 'წა'], drag: 'Бомбора уходит. Какая приставка?' })
    a.split([{ t: 'წა', kind: 'pre', ru: 'туда' }, { t: 'ვედი', kind: 'mid' }], 'я пошёл')
    await a.wait(1200)
  },
}
// [/мультик]

// [урок]
const stamp = MECHANICS.stampLevel(kit)
const cards = (): SortCard[] => [
  { frame: 'წავედი', side: 'r', why: '<b lang="ka">წავედი</b> — это уже было', audio: 'tsavedi' },
  { frame: 'მოვდივარ', side: 'l', why: '<b lang="ka">მოვდივარ</b> — это сейчас', audio: 'movdivar' },
]
const ZONES = { l: { cap: 'сейчас', ka: 'მოვდივარ' }, r: { cap: 'вчера', ka: 'წავედი' } }

const PLAN: LessonFactory[] = [
  () => ({ act: 0, title: 'Я пошёл', sub: 'первое слово о вчера', levels: [
    // разминка: карточки прошлых модулей (ключи с префиксом), сид — дата и номер урока
    { review: true, name: 'Из «По городу»: на слух', run: S.bubbleRounds({ pool: recall.pick(['places'], 4), n: 3, rounds: 2, listen: true }) },
    { name: 'Мультик: туда', run: S.episode(EP_WENT) },
    { name: 'Два слова', run: S.learnRow(['gushin', 'tsavedi']) },
    { name: 'Штамп', run: S.of('stampLevel', stamp, { rows: ['tsavedi', 'gushin'] }) },
    // смесь: свой раунд, случайное повторение в родной механике темы, шаг «Города»
    { name: 'Смесь', run: kit.mix([P.sort(cards, ZONES), recall.random(), recall.city.where()]) },
    // чужая механика по имени; пока того модуля нет в сборке — запасной шаг (третий параметр или три картинки на слух)
    { name: 'Как у соседей', run: recall.use('past-who.whoLevel', { rounds: 2 }, S.pairsLevel(['gushin', 'tsavedi', 'movdivar'])) },
  ], end: { big: 'წავედი', text: 'Ты умеешь сказать, что пошёл.', items: kit.items(['gushin', 'tsavedi']) } }),
]
export default kit.module({ acts: ['Демо'], plan: PLAN, adds: [2] })
// [/урок]

// вопрос прошлого модуля, который Нино вспоминает в финале, и перевод его слов
const OLD_QS = PAST.QUESTIONS.filter((q) => q.audio === 'ra_iqide')
const OLD_RU: Record<string, string[]> = { ra_iqide: ['хлеб', 'я купил', 'хлеб', 'я покупаю', 'он купил'] }
const RULES: ReviewRules = { ru: {}, verbs: OLD_QS.flatMap((q) => q.answer.slice(-1)) }
// [разговор]
const TALK_QS = [...DATA.QUESTIONS, ...OLD_QS] // все вопросы разговора, вместе с чужими
const FINE: string[] = [] // ловушки, с которыми ответ тоже верный
export const TALK_RULES: ReviewRules = {
  ...RULES, // правила «Пишу сам»: туда проверку не ставь, там свободная тема
  ru: { ...questionRu(OLD_QS, OLD_RU), ...RULES.ru },
  checks: [...(RULES.checks ?? []), trapCheck(TALK_QS, { fine: FINE })],
}
// [/разговор]
