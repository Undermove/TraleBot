// Модуль «Завтра» (plans-tomorrow) — раздел 8 плана A2. Грузится лениво, когда ученик открывает урок.
// Памятка строителю — lessonkit/README.md; рабочий образец урока — lessonkit/demo/engine.ts.
//
// Сюжет: Нино зовёт Бомбору в гости на этой неделе, но у всех дела. Расписываем неделю: что когда сделаю,
// когда приду, где встретимся. В конце — встреча в субботу.
// Грузинский — только из таблицы материала плана (раздел 16.4, снимок material.json); ⚑ — фразы, которые покажут
// носителю (пометки стоят в data.ts у каждой фразы, полный список — в отчёте строителя и в описании PR).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, Level, NinoStepDef, Part, SortCard, Step, TalkQ, TruthCard } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { TimelineCard, TimelineOpts, WeekOpts, WeekPlan } from './mechanics'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const week = MECHANICS.weekLevel(kit) as (stage: HTMLElement, o: WeekOpts, done: () => void) => void
const timeline = MECHANICS.timelineLevel(kit) as (stage: HTMLElement, o: TimelineOpts, done: () => void) => void
const weekStep = (o: WeekOpts) => S.of('weekLevel', week, o)
const tlStep = (keys: string[]) => S.of('timelineLevel', timeline, { cards: T(keys) })

// слово модуля по ключу: грузинский берётся из данных, а не перепечатывается
const ka = (k: string) => DATA.WORDS[k].ka
const b = (k: string) => `<b lang="ka">${ka(k)}</b>`
/** Карточки ленты времени из слов модуля: место на ленте — поле t слова. */
const T = (keys: string[]): TimelineCard[] => keys.map(k => ({ ka: ka(k), t: DATA.WORDS[k].t as number }))
const plan = (day: string, act: string, hour?: number): WeekPlan => ({ day, act, hour })

// несколько шагов переписки подряд — один шаг урока (соседние шаги урока — разные механики)
const chain = (...steps: Step[]): Step => Object.assign((stage: HTMLElement, done: () => void) => { let i = 0; const next = () => (i < steps.length ? steps[i++](stage, next) : done()); next() }, { mech: 'ninoStep' })
// смесь: подсказка и палец последнего раунда не остаются висеть над следующим шагом
const mixed = (parts: Part[]): Step => { const m = kit.mix(parts); // раунды чужих модулей живут в своих наборах — их подсказки убираем прямо с экрана
  const tidy = () => { kit.untip(); kit.unghost(); document.querySelectorAll('.md .game > .tip, .md .game > .hg').forEach(e => e.remove()) }
  // подсказка раунда выезжает с задержкой: если раунд пройден быстрее, она появилась бы уже над следующим шагом
  return Object.assign((s: HTMLElement, d: () => void) => m(s, () => { tidy(); for (const ms of [300, 800, 1500, 2400]) window.setTimeout(tidy, ms); d() }), { mech: 'mix' }) }
// шаг повторения целиком (не одним раундом) как запасной для чужой механики
const whole = (step: Step & { mech?: string }): Step => Object.assign((s: HTMLElement, d: () => void) => step(s, d), { mech: step.mech })
// ответ-вопрос: переписка ставит в конце точку — у вопроса меняем её на «?»
const asking = (chat: HTMLElement) => {
  const o = new MutationObserver(() => { const m = chat.querySelector('.msg.me:last-of-type b'); if (m && chat.lastElementChild?.classList.contains('me')) { m.textContent = (m.textContent ?? '').replace(/\.$/, '?'); o.disconnect() } })
  o.observe(chat, { childList: true })
}
kit.CAP.when = 'когда'; kit.CAP.pol = 'вежливо'; kit.CAP.no = 'не'; kit.CAP.verb = 'действие'; kit.CAP.hour = 'час'; kit.CAP.what = 'что'

/* ───────── Мультики-правила (план, раздел 8.3) ───────── */

// Урок 1: был — есть — буду
const EP_WILL_BE: EpisodeDef = {
  title: 'Завтра дома', calendar: -1, cat: { x: 86 },
  props: [{ id: 'home', ic: 'pt_home', x: 58, y: 8, w: 92 }],
  async run(a) {
    a.at(22); a.word(ka('was_home'), 'я был дома', 'was_home'); await a.wait(1100)
    await a.rewind('Потяни солнце вперёд — наступит сегодня', { dir: 1 })
    a.word(ka('am_home'), 'я дома', 'am_home'); a.pose('wave'); await a.wait(1200); a.pose('rest')
    await a.rewind('Ещё раз вперёд — будет завтра', { dir: 1 })
    await a.swap({ hint: 'Нажми на слово: как сказать про завтра?', to: ka('be_home'), toRu: 'я буду дома', toA: 'be_home' })
    a.note(`${b('vikavi')} — был, ${b('var')} — есть, ${b('viknebi')} — буду.`); await a.wait(1800)
    await a.prefix({ add: ka('khval'), to: ka('khval_be_home'), toRu: 'завтра я буду дома', toA: 'khval_be_home', space: true, drag: `Прилепи ${b('khval')} — «завтра» — в начало` })
    a.mood('cheer')
  },
}
// Урок 2: пошёл — иду — пойду; пришёл — приду
const EP_WILL_GO: EpisodeDef = {
  title: 'Пойду', calendar: -1, cat: { x: 88 },
  props: [{ id: 'sea', ic: 'pt_sea', x: 70, y: 22, w: 88 }, { id: 'steps', ic: 'pt_steps', x: 46, y: 5, w: 46, off: true }],
  async run(a) {
    a.at(8); a.word(ka('tsavedi'), 'я пошёл — вчера', 'tsavedi'); await a.wait(1300)
    await a.rewind('Потяни солнце вперёд — в сегодня', { dir: 1 })
    a.word(ka('mivdivar'), 'я иду — сейчас', 'mivdivar'); await a.move(26)
    await a.rewind('И ещё раз — в завтра', { dir: 1 })
    await a.tap('sea', 'Завтра Бомбора пойдёт на море. Нажми на море')
    a.show('steps')
    await a.swap({ hint: 'Нажми на слово: «пойду»', to: ka('tsaval'), toRu: 'я пойду', toA: 'tsaval' })
    a.note(`Приставка та же, ${b('tsaval').replace(ka('tsaval'), 'წა')}: ${b('tsavedi')} — пошёл, ${b('tsaval')} — пойду.`); await a.wait(2200)
    a.unnote(); a.gone('steps'); a.word(ka('movedi'), 'я пришёл', 'movedi'); a.catSay('?')
    await a.swap({ hint: 'А «приду»? Нажми на слово', to: ka('moval'), toRu: 'я приду', toA: 'moval' })
    a.catHush(); a.note(`${b('movedi')} — пришёл, ${b('moval')} — приду.`)
  },
}
// Урок 3: приду — придёшь
const EP_YOU_WILL: EpisodeDef = {
  title: 'А ты придёшь?', calendar: 0, cat: { x: 84 },
  props: [{ id: 'door', ic: 'pt_door', x: 54, y: 8, w: 80 }],
  async run(a) {
    a.at(24); a.word(ka('moval'), 'я приду', 'moval'); await a.wait(1000)
    await a.mark('ვ', 'Нажми на <b lang="ka">ვ</b> — это «я»', 'я приду')
    a.cat('happy', 'hop')
    await a.swap({ hint: 'Как спросить кота: «ты придёшь»? Нажми на слово', to: ka('mokhval'), toRu: 'ты придёшь', toA: 'mokhval' })
    a.note(`Как вчера: ${b('movedi')} — ${b('mokhvedi')}, так и завтра: ${b('moval')} — ${b('mokhval')}.`); await a.wait(2400)
    a.unnote(); a.catSay(`<b lang="ka">${ka('rodis_mokhval')}</b>`, 'rodis_mokhval'); await a.wait(1400)
    a.word(ka('moval'), 'я приду')
    await a.prefix({ add: ka('khval'), to: ka('khval_moval'), toRu: 'я приду завтра', toA: 'khval_moval', space: true, choice: [ka('gushin'), ka('khval')],
      why: { [ka('gushin')]: `${b('gushin')} — вчера. А кот спрашивает, когда придёшь` }, drag: 'Кот спрашивает: когда придёшь? Ответь — прилепи слово в начало' })
    a.catHush(); a.cat('cheer')
  },
}
// Урок 6: приставка + «делаю» = «сделаю»
const EP_PREFIX: EpisodeDef = {
  title: 'Приставка — и завтра', calendar: 0, cat: { x: 88 },
  props: [{ id: 'letter', ic: 'pt_letter', x: 62, y: 10, w: 66, off: true }, { id: 'tasks', ic: 'pt_tasks', x: 62, y: 8, w: 62, off: true }],
  async run(a) {
    a.at(30); a.word(ka('vtser'), 'я пишу', 'vtser'); a.pose('point'); await a.wait(1100)
    await a.rewind('Потяни солнце вперёд — в завтра', { dir: 1 })
    await a.prefix({ add: 'და', to: ka('davtser'), toRu: 'я напишу', toA: 'davtser', drag: 'Прилепи <b lang="ka">და</b> к началу слова' })
    a.show('letter'); a.pose('rest'); a.note('Приставка + «делаю» = «сделаю».'); await a.wait(1800)
    a.split([[{ t: 'ვწერ', kind: 'mid', ru: 'пишу' }], [{ t: 'და', kind: 'pre' }, { t: 'ვწერ', kind: 'mid' }, { t: 'ე', kind: 'end', ru: 'написал' }], [{ t: 'და', kind: 'pre' }, { t: 'ვწერ', kind: 'mid', ru: 'напишу' }]])
    a.note('Вчера — приставка и <b lang="ka">ე</b>. Завтра — только приставка.'); await a.wait(3000)
    a.unnote(); a.gone('letter'); a.show('tasks'); a.word(ka('vaketeb'), 'я делаю', 'vaketeb')
    await a.prefix({ add: 'გა', to: ka('gavaketeb'), toRu: 'я сделаю', toA: 'gavaketeb', drag: 'Теперь сам: прилепи <b lang="ka">გა</b> — получится «сделаю»' })
    a.mood('cheer')
  },
}
// Урок 7: у «пить» и «купить» свои слова, «съесть» — по правилу
const EP_OTHER: EpisodeDef = {
  title: 'Особые', calendar: 0, cat: { x: 88 },
  props: [{ id: 'cup', ic: 'pt_cup', x: 60, y: 8, w: 62 }, { id: 'bag', ic: 'pt_bag', x: 60, y: 8, w: 64, off: true }, { id: 'meal', ic: 'pt_meal', x: 60, y: 8, w: 70, off: true }],
  async run(a) {
    a.at(28); a.word(ka('vsvam'), 'я пью', 'vsvam'); await a.wait(1000)
    a.word(ka('davlie'), 'я выпил — знакомая пара', 'davlie'); await a.wait(1300)
    await a.rewind('Потяни солнце вперёд — в завтра', { dir: 1 })
    await a.tap('cup', 'Чашка на завтра. Нажми на неё')
    await a.swap({ hint: 'Нажми на слово: «выпью»', to: ka('davlev'), toRu: 'я выпью', toA: 'davlev' })
    a.note(`У «пить» своё слово и вчера, и завтра: ${b('davlie')}, ${b('davlev')}.`); await a.wait(2400)
    a.unnote(); a.gone('cup'); a.show('bag'); a.word(ka('vikide'), 'я купил', 'vikide')
    await a.swap({ hint: 'А «куплю»? Нажми на слово', to: ka('vikidi'), toRu: 'я куплю', toA: 'vikidi' })
    a.note(`${b('vkidulob')} — покупаю, ${b('vikide')} — купил, ${b('vikidi')} — куплю.`); await a.wait(2400)
    a.unnote(); a.gone('bag'); a.show('meal'); a.word(ka('vcham'), 'я ем', 'vcham')
    await a.prefix({ add: 'შე', to: ka('shevcham'), toRu: 'я съем', toA: 'shevcham', drag: 'А здесь по правилу: прилепи <b lang="ka">შე</b>' })
    a.mood('cheer')
  },
}
// Урок 11: дни недели считаются от субботы
const EP_DAYS: EpisodeDef = {
  title: 'Дни от субботы', calendar: false, cat: { x: 86 },
  props: [{ id: 'cal', ic: 'pt_day1', x: 62, y: 12, w: 84 }],
  async run(a) {
    a.at(20); a.word(DATA.WORDS.shabats.nom as string, 'суббота', 'shabats'); await a.wait(1100)
    await a.prefix({ add: 'ორ', to: DATA.WORDS.orshabats.nom as string, toRu: 'понедельник — «вторая после субботы»', choice: ['სამ', 'ორ'], why: { 'სამ': '<b lang="ka">სამ</b> — это «три». Нужно «два»' }, drag: 'Понедельник — второй день после субботы. Какое число прилепить?' })
    a.split([[{ t: 'ორ', kind: 'pre', ru: 'два' }, { t: 'შაბათი', kind: 'mid', ru: 'пн' }], [{ t: 'სამ', kind: 'pre', ru: 'три' }, { t: 'შაბათი', kind: 'mid', ru: 'вт' }]])
    await a.wait(2400)
    a.split([[{ t: 'ოთხ', kind: 'pre', ru: 'четыре' }, { t: 'შაბათი', kind: 'mid', ru: 'ср' }], [{ t: 'ხუთ', kind: 'pre', ru: 'пять' }, { t: 'შაბათი', kind: 'mid', ru: 'чт' }]])
    a.note(`Числа ты знаешь — дни уже тоже. Особняком пятница и воскресенье: ${`<b lang="ka">${DATA.WORDS.paraskevs.nom}</b>`}, ${`<b lang="ka">${DATA.WORDS.kviras.nom}</b>`}.`); await a.wait(2800)
    a.unnote(); a.word(DATA.WORDS.khutshabats.nom as string, 'четверг')
    await a.morph({ add: 'ს', to: ka('khutshabats'), toRu: 'в четверг', toA: 'khutshabats', drag: 'А «в четверг»? Прилепи <b lang="ka">ს</b> на конец' })
    a.note(`«Когда?» — с ${'<b lang="ka">ს</b>'} на конце: ${b('shabats')}, ${b('kviras')}, ${b('khutshabats')}.`)
  },
}
// Урок 12: არ — просто «не»; ვერ — не могу
const EP_CANT: EpisodeDef = {
  title: 'Не смогу', calendar: 1, cat: { x: 86 },
  props: [{ id: 'busy', ic: 'pt_busy', x: 60, y: 6, w: 78, off: true }],
  async run(a) {
    a.at(26); a.word(ka('moval'), 'я приду', 'moval'); a.catSay(`<b lang="ka">${ka('rodis_mokhval')}</b>`, 'rodis_mokhval'); await a.wait(1500)
    await a.prefix({ add: 'არ', to: ka('ar_moval'), toRu: 'я не приду', toA: 'ar_moval', space: true, drag: 'Бомбора занят. Прилепи <b lang="ka">არ</b> — «не»' })
    a.catHush(); a.cat('sad'); a.note(`${b('ar_moval')} — «не приду»: просто «не», сам так решил. Кот загрустил.`); await a.wait(2400)
    a.unnote(); a.show('busy'); a.pose('point'); a.word(ka('moval'), 'я приду')
    await a.prefix({ add: 'ვერ', to: ka('ver_moval'), toRu: 'я не смогу прийти', toA: 'ver_moval', space: true, choice: ['არ', 'არა', 'ვერ'],
      why: { 'არ': 'Так снова выйдет просто «не приду». А у Бомборы гора дел — он не может', 'არა': '<b lang="ka">არა</b> — это «нет» отдельным словом. Перед действием его не ставят' }, drag: 'У Бомборы гора дел. Как сказать «не могу»?' })
    a.cat('happy'); a.pose('rest'); a.note('<b lang="ka">არ</b> — просто «не»: не приду. <b lang="ka">ვერ</b> — не могу. Так отказывают вежливо.'); await a.wait(2600)
    a.unnote()
    await a.prefix({ add: 'სამწუხაროდ,', to: ka('sorry_cant'), toRu: 'к сожалению, не смогу прийти', toA: 'sorry_cant', space: true, drag: 'Ещё вежливее: прилепи «к сожалению» в начало' })
    a.cat('cheer')
  },
}

/* ───────── Корзины и карточки сортировок ───────── */
const Z_TIME = { l: { cap: 'вчера', ka: ka('gushin') }, r: { cap: 'завтра', ka: ka('khval') } }
const Z_ME_YOU = { l: { cap: 'я', ka: 'მე' }, r: { cap: 'ты', ka: 'შენ' } }
const Z_ME_HE = { l: { cap: 'я', ka: 'მე' }, r: { cap: 'он, она', ka: 'ის' } }
const Z_S = { l: { cap: 'с', ka: 'ს' }, r: { cap: 'без ს', ka: '' } }
const Z_CAN = { l: { cap: 'приду', ka: ka('moval') }, r: { cap: 'не приду', ka: 'ვერ' } }
const card = (k: string, side: 'l' | 'r', why: string): SortCard => ({ ic: k, frame: ka(k), ru: '', side, why, audio: k })
const pick = <X,>(all: X[], n: number): X[] => kit.shuffle(all).slice(0, n)
const timeCards = (n: number) => pick([
  card('tsavedi', 'l', `${b('tsavedi')} — «я пошёл»: это уже было`), card('tsaval', 'r', `${b('tsaval')} — «я пойду»: это будет`),
  card('movedi', 'l', `${b('movedi')} — «я пришёл»: это уже было`), card('moval', 'r', `${b('moval')} — «я приду»: это будет`),
  card('vikavi', 'l', `${b('vikavi')} — «я был»: это уже было`), card('viknebi', 'r', `${b('viknebi')} — «я буду»: это будет`),
], n)
const youCards = (n: number) => pick([
  card('moval', 'l', `${b('moval')} — «я приду». «Ты придёшь» — ${b('mokhval')}`), card('mokhval', 'r', `${b('mokhval')} — «ты придёшь». «Я приду» — ${b('moval')}`),
  card('viknebi', 'l', `${b('viknebi')} — «я буду»: с <b lang="ka">ვ</b> в начале`), card('iknebi', 'r', `${b('iknebi')} — «ты будешь»: без <b lang="ka">ვ</b>`),
  card('tsaval', 'l', `${b('tsaval')} — «я пойду». «Ты пойдёшь» — ${b('tsakhval')}`), card('tsakhval', 'r', `${b('tsakhval')} — «ты пойдёшь». «Я пойду» — ${b('tsaval')}`),
  card('movedi', 'l', `${b('movedi')} — «я пришёл»`), card('mokhvedi', 'r', `${b('mokhvedi')} — «ты пришёл»`),
], n)
const heCards = (n: number) => pick([
  card('moval', 'l', `${b('moval')} — «я приду». «Он придёт» — ${b('mova')}`), card('mova', 'r', `${b('mova')} — «он придёт». «Я приду» — ${b('moval')}`),
  card('tsaval', 'l', `${b('tsaval')} — «я пойду». «Он пойдёт» — ${b('tsava')}`), card('tsava', 'r', `${b('tsava')} — «он пойдёт». «Я пойду» — ${b('tsaval')}`),
  card('viknebi', 'l', `${b('viknebi')} — «я буду». «Он будет» — ${b('ikneba')}`), card('ikneba', 'r', `${b('ikneba')} — «он будет». «Я буду» — ${b('viknebi')}`),
], n)
// «с ს / без ს»: вещь при «делаю» и «сделаю» — с ს, при «сделал» — без (все «сделаю» — из таблицы плана, ⚑)
const gap = (k: string, noun: string) => ka(k).replace(noun, `${noun.replace(/ს$/, '')}<span class="gap"></span>`)
const sCards = (): SortCard[] => kit.shuffle([
  { ic: 'pt_cup', frame: gap('qavas_vsvam', 'ყავას'), ru: 'я пью кофе', side: 'l' as const, why: `Сейчас — с <b lang="ka">ს</b>: ${b('qavas_vsvam')}`, audio: 'qavas_vsvam' },
  { ic: 'pt_cup_p', frame: gap('qava_davlie', 'ყავა'), ru: 'я выпил кофе', side: 'r' as const, why: `Сделал — вещь как в словаре: ${b('qava_davlie')}`, audio: 'qava_davlie' },
  { ic: 'pt_cup_f', frame: gap('qavas_davlev', 'ყავას'), ru: 'я выпью кофе', side: 'l' as const, why: `Завтра вещь снова с <b lang="ka">ს</b>, как сейчас: ${b('qavas_davlev')}`, audio: 'qavas_davlev' },
  { ic: 'pt_letter', frame: gap('tserils_vtser', 'წერილს'), ru: 'я пишу письмо', side: 'l' as const, why: `Сейчас — с <b lang="ka">ს</b>: ${b('tserils_vtser')}`, audio: 'tserils_vtser' },
  { ic: 'pt_letter_f', frame: gap('tserils_davtser', 'წერილს'), ru: 'я напишу письмо', side: 'l' as const, why: `Завтра вещь снова с <b lang="ka">ს</b>: ${b('tserils_davtser')}`, audio: 'tserils_davtser' },
  { ic: 'pt_bag_f', frame: gap('buy_bread', 'პურს'), ru: 'завтра я куплю хлеб', side: 'l' as const, why: `Завтра вещь снова с <b lang="ka">ს</b>: ${b('buy_bread')}`, audio: 'buy_bread' },
]).sort((x, y) => Number(x.audio === 'qavas_davlev') - Number(y.audio === 'qavas_davlev')) // новый поворот — в конце, после знакомых
const canCards = (n: number) => pick([
  card('ver_moval', 'r', `${b('ver_moval')} — «не смогу прийти»`), card('khval_moval', 'l', `${b('khval_moval')} — «приду завтра»`),
  card('dro_ar', 'r', `${b('dro_ar')} — «у меня нет времени»: значит, не приду`), card('dro_makvs', 'l', `${b('dro_makvs')} — «у меня есть время»: приду`),
  card('sorry_cant', 'r', `${b('sorry_cant')} — вежливый отказ`), card('eve_moval', 'l', `${b('eve_moval')} — «приду завтра вечером»`),
  card('ar_moval', 'r', `${b('ar_moval')} — «не приду»`),
], n)

// Фото с подписью про Нино (урок 5)
const P_ = DATA.PHRASES
const NINO_CARDS: TruthCard[] = [
  { ic: 'pt_she_come', ka: `${ka('nino_mova')}.`, truth: true, ru: 'Да: Нино придёт завтра', why: `Верно: ${b('mova')} — «придёт», на фото дверь и лист «завтра»`, audio: 'nino_mova' },
  { ic: 'pt_she_sea', ka: `${P_.nino_tsava_sea.ka}.`, truth: true, ru: 'Да: Нино пойдёт на море', why: `Верно: ${b('tsava')} — «пойдёт», на фото море`, audio: 'nino_tsava_sea' },
  { ic: 'pt_she_be', ka: `${P_.nino_tsava_sea.ka}.`, truth: false, ru: `На фото: <b lang="ka">${P_.nino_ikneba_home.ka}</b> — Нино будет дома`, why: 'В подписи — «пойдёт на море», а на фото дом' },
  { ic: 'pt_she_sea', ka: `${P_.nino_ikneba_home.ka}.`, truth: false, ru: `На фото: <b lang="ka">${P_.nino_tsava_sea.ka}</b> — Нино пойдёт на море`, why: 'В подписи — «будет дома», а на фото море' },
  { ic: 'pt_she_be', ka: `${P_.nino_ikneba_home.ka}.`, truth: true, ru: 'Да: Нино будет дома', why: `Верно: ${b('ikneba')} — «будет»`, audio: 'nino_ikneba_home' },
]

/* ───────── Переписка с Нино ───────── */
const N_WHERE_GO: NinoStepDef = { cue: 'Куда пойдёшь завтра?', pics: ['pt_sea'], slots: ['when', 'where', 'go'], need: ['ხვალ', 'ზღვაზე', 'წავალ'],
  tiles: [['ხვალ', 'when'], ['გუშინ', 'when'], ['ზღვაზე', 'where'], ['ბაზარში', 'where'], ['წავალ', 'go'], ['წავედი', 'go']],
  bad: { 'წავედი': `${b('tsavedi')} — «пошёл», это уже было. Завтра — ${b('tsaval')}`, 'გუშინ': `${b('gushin')} — вчера. Нино спрашивает про завтра`, 'ბაზარში': 'Это «на рынок». А на картинке море' },
  ru: 'Завтра пойду на море.', audio: 'khval_go_sea', reply: [ka('kargi'), 'хорошо!'], guide: true }
const N_WHEN: NinoStepDef = { ask: [ka('rodis_mokhval'), 'когда ты придёшь?', 'rodis_mokhval'], cue: 'Завтра', slots: ['when', 'go'], need: ['ხვალ', 'მოვალ'],
  tiles: [['ხვალ', 'when'], ['გუშინ', 'when'], ['მოვალ', 'go'], ['მოხვალ', 'go'], ['მოვედი', 'go']],
  bad: { 'მოხვალ': `${b('mokhval')} — «ты придёшь». Про себя — ${b('moval')}`, 'მოვედი': `${b('movedi')} — «я пришёл», это уже было`, 'გუშინ': `${b('gushin')} — вчера` },
  ru: 'Приду завтра.', audio: 'khval_moval', intro: 'Нино спрашивает «ты придёшь» — отвечай «я приду»' }
const N_WHERE_BE: NinoStepDef = { ask: [P_.q_sad_iknebi.ka, 'где ты будешь завтра?', 'q_sad_iknebi'], pics: ['pt_home'], slots: ['where', 'be'], need: ['სახლში', 'ვიქნები'],
  tiles: [['სახლში', 'where'], ['ზღვაზე', 'where'], ['ვიქნები', 'be'], ['იქნები', 'be'], ['ვიყავი', 'be']],
  bad: { 'იქნები': `${b('iknebi')} — «ты будешь». Про себя — ${b('viknebi')}`, 'ვიყავი': `${b('vikavi')} — «я был», это вчера`, 'ზღვაზე': 'Это «на море». А на картинке дом' },
  ru: 'Буду дома.', audio: 'be_home', reply: [ka('kargi'), 'хорошо!'] }
const N_WHAT: NinoStepDef = { ask: [P_.q_ras.ka, 'что ты будешь делать завтра?', 'q_ras'], pics: ['pt_bazaar'], slots: ['when', 'where', 'go'], need: ['ხვალ', 'ბაზარში', 'წავალ'],
  tiles: [['ხვალ', 'when'], ['ბაზარში', 'where'], ['კაფეში', 'where'], ['წავალ', 'go'], ['წავედი', 'go']],
  bad: { 'წავედი': `${b('tsavedi')} — «пошёл». Завтра — ${b('tsaval')}`, 'კაფეში': 'Это «в кафе». А на картинке рынок' }, ru: 'Завтра пойду на рынок.', audio: 'a_khval_bazaar' }
const N_SAT: NinoStepDef = { cue: 'В субботу отдыхаю', pics: ['md:rest'], slots: ['when', 'do'], need: ['შაბათს', 'ვისვენებ'],
  tiles: [['შაბათს', 'when'], ['კვირას', 'when'], ['ვისვენებ', 'do'], ['ვმუშაობ', 'do']],
  bad: { 'კვირას': `${b('kviras')} — в воскресенье. Нужна суббота`, 'ვმუშაობ': 'Это «работаю». А на картинке отдых' }, ru: 'В субботу отдыхаю.', audio: 'md:rest' }
const N_SORRY: NinoStepDef = { ask: [P_.q_shevkhvdet.ka, 'встретимся завтра?', 'q_shevkhvdet'], cue: 'Не сможешь. Откажи вежливо', slots: ['pol', 'no', 'go'], need: ['სამწუხაროდ', 'ვერ', 'მოვალ'],
  tiles: [['სამწუხაროდ', 'pol'], ['ვერ', 'no'], ['არ', 'no'], ['არა', 'no'], ['მოვალ', 'go']],
  bad: { 'არ': `${b('ar_moval')} — просто «не приду». Вежливо — <b lang="ka">ვერ</b>: не могу`, 'არა': '<b lang="ka">არა</b> — «нет» отдельным словом. Перед действием — <b lang="ka">ვერ</b>' },
  ru: 'К сожалению, не смогу прийти.', audio: 'sorry_cant', reply: [ka('rodis_mokhval'), 'когда придёшь?'] }
const N_NOTIME: NinoStepDef = { cue: 'Объясни: у меня нет времени', slots: ['what', 'no', 'verb'], need: ['დრო', 'არ', 'მაქვს'],
  tiles: [['დრო', 'what'], ['არ', 'no'], ['ვერ', 'no'], ['არა', 'no'], ['მაქვს', 'verb']],
  bad: { 'ვერ': 'Здесь не «не могу», а просто «нет»: <b lang="ka">არ</b>', 'არა': '<b lang="ka">არა</b> — «нет» отдельным словом. Перед действием — <b lang="ka">არ</b>' },
  ru: 'У меня нет времени.', audio: 'dro_ar', reply: [ka('kargi'), 'хорошо!'] }
const N_MEET: NinoStepDef = { cue: 'Предложи встретиться завтра', slots: ['when', 'verb'], need: ['ხვალ', 'შევხვდეთ'],
  tiles: [['ხვალ', 'when'], ['გუშინ', 'when'], ['შევხვდეთ', 'verb'], ['მოვედი', 'verb']],
  bad: { 'გუშინ': `${b('gushin')} — вчера`, 'მოვედი': `${b('movedi')} — «я пришёл»` }, ru: 'Встретимся завтра?', audio: 'q_shevkhvdet', reply: [`${ka('kargi')} ${ka('romel_saatze')}`, 'хорошо! во сколько?'], intro: 'Сначала — когда, потом — «давай встретимся»' }
const N_HOUR: NinoStepDef = { cue: 'В семь', pics: ['md:clock7'], slots: ['hour', 'when'], need: ['შვიდ', 'საათზე'],
  tiles: [['შვიდ', 'hour'], ['შვიდი', 'hour'], ['საათზე', 'when'], ['საათი', 'when']],
  bad: { 'შვიდი': 'Перед «часов» число теряет <b lang="ka">ი</b>: <b lang="ka">შვიდ</b>', 'საათი': '«В … часов» — с <b lang="ka">ზე</b> на конце: <b lang="ka">საათზე</b>' }, ru: 'В семь часов.', audio: 'a_shvid', reply: [ka('sad_shevkhvdet'), 'где встретимся?'] }
const N_PLACE: NinoStepDef = { cue: 'В кафе', pics: ['pt_cafe'], slots: ['where'], need: ['კაფეში'], tiles: [['კაფეში', 'where'], ['კაფე', 'where'], ['კაფედან', 'where']],
  bad: { 'კაფე': 'Это просто «кафе». «В кафе» — с <b lang="ka">ში</b>', 'კაფედან': 'Это «из кафе»' }, ru: 'В кафе.', audio: 'a_kafeshi', reply: [`${ka('kargi')} ${ka('khvalamde')}!`, 'хорошо! до завтра!'] }

/* ───────── Финал: вопросы Нино и разбор ───────── */
// «нет, не смогу прийти» — тоже ответ на «встретимся завтра?»
export const TALK_QS = talkQs(DATA.QUESTIONS, { 'სამწუხაროდ ვერ მოვალ': ['არა ვერ მოვალ'] })
const QS: TalkQ[] = TALK_QS
const RU: Record<string, string> = Object.fromEntries(Object.values(DATA.WORDS).filter(w => !w.ka.includes(' ')).map(w => [w.ka.replace(/[?!]/g, ''), w.ru.replace(/^я /, '')]))
Object.assign(RU, { 'ვარ': 'я есть', 'სახლში': 'дома', 'ბაზარში': 'на рынок', 'ზღვაზე': 'на море', 'საღამოს': 'вечером', 'მერე': 'потом', 'ვერ': 'не (могу)', 'არა': 'нет', 'არ': 'не', 'კარგი': 'хорошо', 'შვიდ': 'семь', 'შვიდი': 'семь', 'საათზე': 'часов (в)', 'საათი': 'час', 'ხვალ': 'завтра', 'გუშინ': 'вчера' })
// «сделал» → «сделаю» и обратно; «ты» → «я»
const PAST_FUT: [string, string][] = [['ვიყავი', 'ვიქნები'], ['წავედი', 'წავალ'], ['მოვედი', 'მოვალ'], ['დავისვენე', 'დავისვენებ']]
const YOU_ME: Record<string, string> = { 'იქნები': 'ვიქნები', 'მოხვალ': 'მოვალ' }
const RULES = {
  ru: RU,
  verbs: ['ვიქნები', 'ვიყავი', 'ვარ', 'იქნები', 'მოვალ', 'მოვედი', 'მოხვალ', 'წავალ', 'წავედი', 'დავისვენებ', 'დავისვენე', 'საათზე', 'კარგი'],
  topics: { time: 'урок 10 «Вчера, сейчас, завтра»', you: 'урок 3 «Когда придёшь?»', no: 'урок 12 «Не смогу»', hour: 'урок 4 «Утром или вечером»' },
  praise: 'Ты договорился с Нино — встреча в субботу.',
  verbsHint: 'Не хватает слова-действия: буду, приду, пойду.',
  checks: [(words: string[], out: string[], fixes: string[], topics: Set<string>) => {
    // время задаёт последнее слово «вчера / завтра» перед действием; без него вопрос финала — про завтра
    let when: 'past' | 'fut' = words.includes('გუშინ') && !words.includes('ხვალ') ? 'past' : 'fut'
    words.forEach((w, i) => {
      if (w === 'გუშინ') when = 'past'
      if (w === 'ხვალ') when = 'fut'
      const pf = PAST_FUT.find(p => p.includes(w))
      if (pf && pf[when === 'past' ? 0 : 1] !== w) {
        const to = pf[when === 'past' ? 0 : 1]
        out[i] = `<s>${w}</s> <ins>${to}</ins>`; topics.add('time')
        fixes.push(when === 'past' ? `<b lang="ka">გუშინ</b> — вчера: нужно «сделал», <b lang="ka">${to}</b>` : `Речь про завтра: нужно «сделаю», <b lang="ka">${to}</b>. <b lang="ka">${w}</b> — это уже было`)
      }
      if (w === 'ვარ' && words.includes('ხვალ')) { out[i] = `<s>${w}</s> <ins>ვიქნები</ins>`; topics.add('time'); fixes.push('<b lang="ka">ვარ</b> — «есть», сейчас. Завтра — <b lang="ka">ვიქნები</b>') }
      if (YOU_ME[w]) { out[i] = `<s>${w}</s> <ins>${YOU_ME[w]}</ins>`; topics.add('you'); fixes.push(`<b lang="ka">${w}</b> — это «ты». Про себя — <b lang="ka">${YOU_ME[w]}</b>`) }
      if (w === 'არა' && ['მოვალ', 'წავალ'].includes(words[i + 1])) { out[i] = `<s>არა</s> <ins>ვერ</ins>`; topics.add('no'); fixes.push('<b lang="ka">არა</b> — «нет» отдельным словом. Перед действием — <b lang="ka">არ</b> (не приду) или <b lang="ka">ვერ</b> (не смогу)') }
      if (w === 'საათი' || w === 'შვიდი') { out[i] = `<s>${w}</s> <ins>${w === 'საათი' ? 'საათზე' : 'შვიდ'}</ins>`; topics.add('hour'); fixes.push('«В семь часов» — <b lang="ka">შვიდ საათზე</b>') }
    })
  }],
}
export const TALK_RULES = talkRules(RULES, TALK_QS)
const CAN = ['скажу, где буду и куда пойду', 'скажу, что сделаю завтра', 'назову день и час', 'договорюсь о встрече и вежливо откажу']

/* ───────── Уроки (план, раздел 8.4) ───────── */
const PLAN: LessonFactory[] = [
  // 1. Буду дома
  () => ({ act: 0, title: 'Буду дома', sub: ka('viknebi'), levels: [
    { review: true, name: 'Где я был: на слух', run: recall.use('past-yesterday.trailLevel', { rounds: 2, verb: 'was' }, S.bubbleRounds({ pool: recall.pick(['where'], 4), n: 3, rounds: 2, listen: true })) },
    { name: 'Мультик: завтра дома', run: S.episode(EP_WILL_BE) },
    { name: 'Был, есть, буду', run: tlStep(['am_home', 'was_home', 'be_home', 'gushin', 'khval']) },
    { name: 'Улица: где я буду', run: weekStep({ days: 3, plans: [plan('khval', 'be_cafe'), plan('zeg', 'be_sea'), plan('dghes', 'am_home')] }) },
    { name: 'На слух: был, есть, буду', run: S.bubbleRounds({ pool: ['be_home', 'was_home', 'am_home', 'khval'], n: 3, rounds: 4, listen: true }) },
  ], end: { big: ka('khval_be_home'), text: 'Ты умеешь сказать, где будешь завтра.', items: kit.items(['khval', 'viknebi', 'be_home']) } }),

  // 2. Пойду
  () => ({ act: 0, title: 'Пойду', sub: ka('tsaval'), levels: [
    { review: true, name: 'Такси по Батуми', run: recall.city.taxi() },
    { name: 'Мультик: пойду', run: S.episode(EP_WILL_GO) },
    { name: 'Улица: куда пойду', run: weekStep({ days: 3, plans: [plan('khval', 'go_bazaar'), plan('zeg', 'go_sea'), plan('dghes', 'go_cinema')] }) },
    { name: 'Вчера или завтра', run: S.sortRounds({ cards: timeCards(6), zones: Z_TIME, intro: 'Уже было — влево. Ещё будет — вправо' }) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_WHERE_GO, kit.chatEl()) },
  ], end: { big: ka('khval_go_sea'), text: 'Ты умеешь сказать, куда пойдёшь и когда придёшь.', items: kit.items(['tsaval', 'moval', 'go_sea']) } }),

  // 3. Когда придёшь?
  () => { const chat = kit.chatEl(); return { act: 0, title: 'Когда придёшь?', sub: ka('rodis'), levels: [
    { review: true, name: 'Я или она', run: recall.use('past-yesterday.stampLevel', { rows: ['q_dalie', 'q_tsakhvedi', 'q_mokhvedi'], stamps: 4, you: true }, whole(recall.myDay.meShe())) },
    { name: 'Мультик: а ты придёшь?', run: S.episode(EP_YOU_WILL) },
    { name: 'Нино спрашивает', run: chain(kit.ninoStep(N_WHEN, chat), kit.ninoStep(N_WHERE_BE, chat)) },
    { name: 'Я или ты', run: S.sortRounds({ cards: youCards(6), zones: Z_ME_YOU, intro: 'Про себя — влево. Про тебя — вправо' }) },
    { name: 'Улица: на слух', run: weekStep({ days: 3, ear: true, plans: [plan('khval', 'be_home'), plan('zeg', 'go_sea'), plan('khval', 'go_bazaar')] }) },
  ], end: { big: ka('rodis_mokhval'), text: 'Ты умеешь спросить, когда придут, и ответить.', items: kit.items(['rodis', 'mokhval', 'rodis_mokhval', 'iknebi']) } } },

  // 4. Утром или вечером
  () => ({ act: 0, title: 'Утром или вечером', sub: ka('khval_saghamos'), levels: [
    { review: true, name: 'Часы', run: recall.myDay.hand({ rounds: 3 }) },
    { name: 'Когда именно', run: S.learnRow(['khval_dilit', 'khval_saghamos', 'dghes_saghamos', 'male']) },
    { name: 'Улица: день и час', run: weekStep({ days: 3, clock: true, plans: [plan('khval', 'moval', 7), plan('zeg', 'tsaval', 9), plan('dghes', 'be_home', 8)] }) },
    { name: 'Лента: утро и вечер', run: tlStep(['akhla', 'gushin', 'dghes_saghamos', 'khval_dilit', 'khval_saghamos', 'zeg']) },
    { name: 'Планы Нино на завтра', run: S.orderLevel({ keys: ['go_bazaar', 'go_sea', 'go_cinema', 'be_home'], listen: true, sub: 'рассказывает про завтра' }) },
  ], end: { big: ka('eve_moval'), text: 'Ты умеешь назвать не только день, но и время.', items: kit.items(['khval_dilit', 'khval_saghamos', 'dghes_saghamos', 'male']) } }),

  // 5. Он придёт — финал части I
  () => ({ act: 0, title: 'Он придёт', sub: ka('mova'), levels: [
    { review: true, name: 'Кто пришёл, кто ушёл', run: recall.use('past-who.caseLevel', { cases: [{ who: 'nino', verb: 'tsavida', thing: 'out', line: 'c_nino_tsavida' }, { who: 'mom', verb: 'movida', thing: 'in', line: 'c_mom_movida' }], suspects: 2 }) },
    { name: 'Про Нино', run: S.learnRow(['mova', 'tsava', 'ikneba']) },
    { name: 'Я или она', run: S.sortRounds({ cards: heCards(6), zones: Z_ME_HE, intro: 'Про себя — влево. Про Нино — вправо' }) },
    { name: 'Фото от Нино', run: S.truthRounds({ cards: NINO_CARDS, rounds: 3, intro: 'Нино прислала планы. Подпись верная?' }) },
    { name: 'Смесь', run: mixed([
      P.of('timelineLevel', timeline, { cards: T(['am_home', 'was_home', 'be_home']) }),
      P.nino(N_WHEN, kit.chatEl()),
      P.of('weekLevel', week, { days: 3, plans: [plan('khval', 'go_sea')] }),
      recall.random(),
    ]) },
  ], end: { big: ka('nino_mova'), text: 'Часть «Буду и пойду» пройдена: на улице три дома цветные.', items: kit.items(['mova', 'tsava', 'ikneba']) } }),

  // 6. Напишу · приставка
  () => ({ act: 1, title: 'Напишу', sub: 'приставка — и завтра', levels: [
    { review: true, name: 'Что я делаю', run: recall.use('past-yesterday.stampLevel', { rows: ['bread', 'cheese', 'coffee'], stamps: 3 }, S.pairsLevel(['md:coffee', 'md:read', 'md:call'])) },
    { name: 'Мультик: приставка', run: S.episode(EP_PREFIX) },
    { name: 'Лента: пишу, написал, напишу', run: tlStep(['vtser', 'davtsere', 'davtser', 'tsavedi', 'tsaval', 'vaketeb']) },
    { name: 'Улица: пять домов', run: weekStep({ days: 5, plans: [plan('khval', 'davtser'), plan('zeg', 'gavaketeb'), plan('shabats', 'go_sea'), plan('kviras', 'be_home')] }) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_WHAT, kit.chatEl()) },
  ], end: { big: ka('khval_davtser'), text: 'Приставка + «делаю» = «сделаю».', items: kit.items(['davtser', 'gavaketeb']) } }),

  // 7. Выпью, съем, куплю
  () => ({ act: 1, title: 'Выпью, съем, куплю', sub: ka('davlev'), levels: [
    { review: true, name: 'Стойка кафе', run: recall.cityFood.counter() },
    { name: 'Мультик: особые', run: S.episode(EP_OTHER) },
    { name: 'Лента: без подсказок', run: tlStep(['vsvam', 'davlie', 'davlev', 'vikide', 'vikidi', 'vcham']) },
    // «вещь + сделаю» — только фразы из таблицы плана (⚑): ხვალ პურს ვიყიდი, ყავას დავლევ
    { name: 'Улица: покупки и дела', run: weekStep({ days: 5, plans: [plan('khval', 'buy_bread'), plan('zeg', 'qavas_davlev'), plan('shabats', 'go_bazaar')] }) },
    { name: 'На слух: когда это', run: S.bubbleRounds({ pool: ['davlev', 'davlie', 'vsvam', 'vikidi', 'vikide', 'shevcham', 'vcham'], n: 3, rounds: 5, listen: true }) },
  ], end: { big: ka('buy_bread'), text: 'У «пить» и «купить» свои слова, «съем» — по правилу.', items: kit.items(['davlev', 'shevcham', 'vikidi']) } }),

  // 8. Прочитаю, приготовлю, позвоню
  () => ({ act: 1, title: 'Прочитаю, приготовлю, позвоню', sub: ka('davrekav'), levels: [
    { review: true, name: 'Пары: что я делаю', run: S.pairsLevel(['md:read', 'md:cook', 'md:call']) },
    { name: 'Три дела на завтра', run: S.learnRow(['tsavikitkhav', 'movamzadeb', 'davrekav']) },
    { name: 'Улица: на слух', run: weekStep({ days: 5, ear: true, plans: [plan('khval', 'tsavikitkhav'), plan('zeg', 'movamzadeb'), plan('shabats', 'davrekav'), plan('kviras', 'davtser')] }) },
    { name: 'Подпиши дела', run: S.labelLevel(['tsavikitkhav', 'movamzadeb', 'davrekav', 'davtser']) },
    { name: 'Лента времени', run: tlStep(['akhla_vsvam', 'davtsere', 'davrekav', 'vikide', 'movamzadeb', 'vcham']) },
  ], end: { big: 'три дела на завтра', text: 'Прочитаю, приготовлю, позвоню — всё с приставкой.', items: kit.items(['tsavikitkhav', 'movamzadeb', 'davrekav']) } }),

  // 9. Проснусь, отдохну, засну
  () => ({ act: 1, title: 'Проснусь, отдохну, засну', sub: ka('gavighvidzeb'), levels: [
    { review: true, name: 'Утро по порядку', run: recall.myDay.order() },
    { name: 'Завтрашний день', run: S.learnRow(['gavighvidzeb', 'davisveneb', 'davidzineb', 'davbrundebi']) },
    { name: 'Улица: день и час', run: weekStep({ days: 5, clock: true, plans: [plan('khval', 'gavighvidzeb', 7), plan('zeg', 'davbrundebi', 9), plan('shabats', 'davidzineb', 11), plan('kviras', 'davisveneb')] }) },
    { name: 'Лента: без подсказок', run: tlStep(['vtser', 'davisvene', 'vikide', 'vcham', 'davisveneb', 'davidzineb']) },
    { name: 'Завтрашний день на слух', run: S.orderLevel({ keys: ['gavighvidzeb', 'davbrundebi', 'davisveneb', 'davidzineb'], listen: true, sub: 'рассказывает про завтра' }) },
  ], end: { big: 'завтрашний день по порядку', text: 'Ты умеешь рассказать завтрашний день от утра до ночи.', items: kit.items(['gavighvidzeb', 'davisveneb', 'davidzineb', 'davbrundebi']) } }),

  // 10. Вчера, сейчас, завтра — финал части II: разминка, сортировка, смесь и мини-разговор
  ctx => { const chat = kit.chatEl(); kit.talkGame({
    title: 'Вчера, сейчас, завтра', sub: `Урок 10 · ${META.parts[1]}`, who: 'спрашивает про завтра', ka: true, again: ctx.again, bank: ctx.bank, rules: TALK_RULES,
    pre: [
      { review: true, name: 'Лента времени', run: tlStep(['akhla_vsvam', 'gushin_davlie', 'khval_davlev', 'dghes_saghamos']) },
      { name: 'С ს или без', run: S.sortRounds({ cards: sCards(), zones: Z_S, intro: 'Делаю и сделаю — вещь с ს. Сделал — без' }) },
      { name: 'Смесь', run: mixed([
        P.of('weekLevel', week, { days: 5, plans: [plan('shabats', 'go_sea')] }),
        recall.part('past-yesterday.stampLevel', { rows: ['coffee', 'tea', 'khach'], stamps: 2 }, P.sort(() => timeCards(1), Z_TIME)),
        P.nino(N_WHAT, chat),
        recall.random(),
      ]) },
    ],
    qs: [QS[1], QS[2], QS[0]],
  }) },

  // 11. Дни недели
  () => ({ act: 2, title: 'Дни недели', sub: ka('orshabats'), levels: [
    { review: true, name: 'Суббота и воскресенье', run: S.ninoStep(N_SAT, kit.chatEl()) },
    { name: 'Мультик: дни от субботы', run: S.episode(EP_DAYS) },
    { name: 'Пять дней', run: S.learnRow(['orshabats', 'samshabats', 'otkhshabats', 'khutshabats', 'paraskevs'], 'Нажми — услышишь, как сказать «в этот день»') },
    { name: 'Подпиши дни', run: S.labelLevel(['orshabats', 'samshabats', 'khutshabats', 'paraskevs']) },
    { name: 'Улица: вся неделя', run: weekStep({ days: 7, plans: [plan('khutshabats', 'moval'), plan('samshabats', 'go_bazaar'), plan('paraskevs', 'go_cinema'), plan('otkhshabats', 'davisveneb')] }) },
    { name: 'Поймай день', run: S.catchLevel({ pool: ['orshabats', 'samshabats', 'otkhshabats', 'khutshabats', 'paraskevs', 'shabats', 'kviras'], rounds: 5, speed: true }) },
  ], end: { big: 'вся неделя', text: 'Теперь у каждого дома на улице есть имя.', items: kit.items(['orshabats', 'samshabats', 'otkhshabats', 'khutshabats', 'paraskevs']) } }),

  // 12. Не смогу
  () => { const chat = kit.chatEl(); return { act: 2, title: 'Не смогу', sub: 'ვერ', levels: [
    { review: true, name: 'Вчера или завтра', run: S.sortRounds({ cards: timeCards(4), zones: Z_TIME, hint: false }) },
    { name: 'Мультик: не смогу', run: S.episode(EP_CANT) },
    { name: 'Нино зовёт в гости', run: chain(kit.ninoStep(N_SORRY, chat), kit.ninoStep(N_NOTIME, chat)) },
    { name: 'Улица: когда смогу', run: weekStep({ days: 7, plans: [plan('otkhshabats', 'ver_moval'), plan('khutshabats', 'moval'), plan('paraskevs', 'ver_moval'), plan('shabats', 'moval')] }) },
    { name: 'Приду или нет', run: S.sortRounds({ cards: canCards(6), zones: Z_CAN, intro: 'Придёт — влево. Не придёт — вправо' }) },
  ], end: { big: ka('sorry_cant'), text: 'Ты умеешь отказать вежливо: не просто «не приду», а «не могу».', items: kit.items(['ar_moval', 'ver_moval', 'samtsukharod', 'dro_ar']) } } },

  // 13. Встретимся?
  () => { const chat = kit.chatEl('Нино', 'договариваемся о встрече'); return { act: 2, title: 'Встретимся?', sub: ka('shevkhvdet'), levels: [
    { review: true, name: 'Табличка маршрутки', run: recall.city.sign() },
    { name: 'Слова для встречи', run: S.learnRow(['shevkhvdet', 'sad_shevkhvdet', 'romel_saatze', 'kargi']) },
    { name: 'Договорись с Нино', run: chain((s, d) => { asking(chat); kit.ninoStep(N_MEET, chat)(s, d) }, kit.ninoStep(N_HOUR, chat), kit.ninoStep(N_PLACE, chat)) },
    { name: 'Улица: день и час на слух', run: weekStep({ days: 7, ear: true, clock: true, plans: [plan('khutshabats', 'moval', 7), plan('shabats', 'moval', 8), plan('paraskevs', 'go_sea', 10)] }) },
    { name: 'К месту встречи', run: mixed([recall.city.taxi(), recall.random()]) },
  ], end: { big: 'встреча назначена', text: 'День, час и место — ты договорился сам.', items: kit.items(['shevkhvdet', 'sad_shevkhvdet', 'romel_saatze', 'kargi']) } } },

  // 14. Сообщения
  () => ({ act: 2, title: 'Сообщения', sub: ka('khvalamde'), levels: [
    { review: true, name: 'Улица: на слух', run: weekStep({ days: 7, ear: true, plans: [plan('samshabats', 'davrekav'), plan('otkhshabats', 'davisveneb'), plan('kviras', 'go_sea')] }) },
    { name: 'Как попрощаться', run: S.learnRow(['khvalamde', 'nakhvamdis']) },
    // переписка — план, раздел 8.6 (⚑, кроме первой и третьей строк)
    { name: 'Переписка', run: S.readLevel({ title: 'Нино и Бомбора', text: [
      [P_.chat_1.ka, `Нино: ${P_.chat_1.ru}`, 'chat_1'], [P_.chat_2.ka, `Бомбора: ${P_.chat_2.ru}`, 'chat_2'], [ka('rodis_mokhval'), 'Нино: Когда придёшь?', 'rodis_mokhval'],
      [P_.chat_4.ka, `Бомбора: ${P_.chat_4.ru}`, 'chat_4'], [P_.chat_5.ka, `Нино: ${P_.chat_5.ru}`, 'chat_5'], [P_.chat_6.ka, `Бомбора: ${P_.chat_6.ru}`, 'chat_6'],
    ], qs: [['Бомбора придёт завтра', false], ['Он придёт в четверг', true], ['Встреча в восемь', false], ['Бомбора не может завтра', true]] }) },
    { name: 'Смесь: планы из переписки', run: mixed([
      P.of('weekLevel', week, { days: 7, clock: true, plans: [plan('khutshabats', 'moval', 7)] }),
      recall.random(),
      P.of('weekLevel', week, { days: 7, plans: [plan('paraskevs', 'ver_moval')] }),
    ]) },
    { name: 'Лента: всё вперемешку', run: tlStep(['akhla_vsvam', 'gushin_davlie', 'davtsere', 'vikide', 'dghes_saghamos', 'khval_dilit', 'eve_moval', 'zeg']) },
  ], end: { big: ka('khvalamde'), text: 'Ты прочитал переписку и расписал неделю.', items: kit.items(['khvalamde', 'nakhvamdis']) } }),

  // 15. Что будешь делать? — финал модуля
  ctx => kit.talkGame({
    title: 'Что будешь делать?', sub: ctx.sub, who: 'зовёт в гости в субботу', ka: true, again: ctx.again, bank: ctx.bank, final: true, can: CAN,
    pre: [
      // ловушка-прошедшее: «вчера ходил на рынок» — в дом слева от «сегодня»
      { review: true, name: 'Улица: вся неделя', run: weekStep({ days: 7, ear: true, clock: true, plans: [plan('khutshabats', 'moval', 7), plan('gushin', 'went_bazaar'), plan('paraskevs', 'go_cinema'), plan('shabats', 'moval', 8)] }) },
      { review: true, name: 'Лента: без подсказок', run: tlStep(['vsvam', 'davlie', 'davlev', 'tsavedi', 'tsaval', 'davisvene', 'davisveneb', 'vtser']) },
      { review: true, name: 'Вперемешку', run: mixed([recall.random({ n: 1 }), P.sort(() => canCards(1), Z_CAN), recall.random({ n: 2 })]) },
    ],
    qs: kit.shuffle(QS),
    review: (text, qs) => [...kit.review(text, TALK_RULES, qs), finale()],
  }),
]

// Финал модуля: в субботнем доме зажигается свет и открывается дверь — встреча состоялась
function finale(): HTMLElement {
  const el = kit.$(`<div class="pt-finale"><div class="pt-finale-street"></div><p><b lang="ka">${ka('shabats')}</b> — суббота. Дверь открыта: встреча состоялась.</p></div>`)
  const host = el.querySelector<HTMLElement>('.pt-finale-street')!
  const names = ['orshabats', 'samshabats', 'otkhshabats', 'khutshabats', 'paraskevs', 'shabats', 'kviras']
  void import('./scene').then(({ makeWeekScene }) => {
    const start = () => {
      if (!host.isConnected) { kit.later(start, 300); return }
      const sc = makeWeekScene(host, { reduced: kit.reduced(), fx: kit.fx, houses: names.map((k, i) => ({ key: k, name: DATA.WORDS[k].ru, label: DATA.WORDS[k].nom as string, state: i < 5 ? 'past' as const : i === 5 ? 'today' as const : 'future' as const })) })
      kit.onReset(() => sc.destroy())
      kit.later(() => { void sc.open(5) }, 500)
    }
    start()
  })
  return el
}

/** Сколько слов и фраз добавляет каждый урок в копилку (план: 44). */
const ADDS = [3, 3, 4, 4, 3, 2, 3, 3, 4, 0, 5, 4, 4, 2, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
