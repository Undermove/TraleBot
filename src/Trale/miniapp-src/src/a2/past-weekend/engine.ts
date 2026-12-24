// Модуль «Выходные» (past-weekend) — раздел 7 плана A2. Грузится лениво, когда ученик открывает урок.
// 15 уроков в трёх частях: I «Мы поехали» (1–5), II «Что мы делали» (6–10), III «Как было» (11–15).
// Грузинский — копией из таблицы материала (material.json рядом); ⚑ — фраза составная, покажут носителю
// (полный список — в data.ts). Термины грамматики ученику не пишем: «нас много», «хвостик», «не».
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, NinoStepDef, ReviewRules, SortCard, Step, TruthCard } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS, albumShots, albumSpread, type FrameOpts, type TripOpts } from './mechanics'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall, $ } = kit
const trip = MECHANICS.tripLevel(kit), frame = MECHANICS.frameLevel(kit)
const tripStep = (o: TripOpts) => S.of('tripLevel', trip, o)
const frameStep = (o: FrameOpts) => S.of('frameLevel', frame, o)
const PH = DATA.PHRASES
const ka = (k: string) => kit.W(k).ka
const b = (s: string) => `<b lang="ka">${s}</b>`

// подписи клеток переписки
Object.assign(kit.CAP, { went: 'поехали', was: 'были', neg: 'не', very: 'очень', howwas: 'как', did: 'сделал', no: 'нет', withw: 'с кем', tog: 'вместе' })
const chatOf = () => kit.chatEl('Нино', 'расспрашивает про выходные')
/** Несколько вопросов Нино подряд в одной переписке — один шаг урока. */
const ninoSeq = (steps: NinoStepDef[], chat: HTMLElement): Step =>
  Object.assign((stage: HTMLElement, done: () => void) => { let i = 0; const go = () => kit.ninoStep(steps[i], chat)(stage, () => (++i < steps.length ? go() : done())); go() }, { mech: 'ninoStep' })
const card = (frame: string, side: 'l' | 'r', why: string, ic?: string, audio?: string): SortCard => ({ frame, side, why, ic, audio, ru: '' })
const truth = (ic: string, phrase: string, ok: boolean, ru: string, why: string): TruthCard => ({ ic, ka: PH[phrase].ka, truth: ok, ru, why, audio: ok ? (PH[phrase].a ?? phrase) : undefined })

/** Альбом выходных: страница со снимками, которые ученик собрал в «Поездке». */
const albumStep = (title: string, text: string): Step => S.of('album', (stage: HTMLElement, _o: object, done: () => void) => {
  const box = $(`<div class="pw-albumstep"></div>`); stage.append(box)
  const shots = albumShots()
  albumSpread(kit, box, shots.length ? shots : ['sea', 'kut', 'tbi'], { title, btn: 'Дальше' }, done)
  box.querySelector('.pw-spread-t')!.insertAdjacentHTML('afterend', `<p>${text}</p>`)
}, {})

/* ───────── зоны и карточки сортировок ───────── */
const Z_ME_WE = { l: { cap: 'я один', ka: 'ვიყავი' }, r: { cap: 'мы', ka: 'ვიყავით' } }
const meWe = (pairs: [string, string][]): SortCard[] => kit.shuffle(pairs.flatMap(([me, we]) => [
  card(ka(me), 'l', `${b(ka(me))} — «${kit.W(me).ru}»: без ${b('თ')} на конце, один`, 'solo', me),
  card(ka(we), 'r', `${b(ka(we))} — «${kit.W(we).ru}»: ${b('თ')} на конце — нас много`, 'gang', we),
]))
const Z_YOU = { l: { cap: 'ты', ka: 'იყავი' }, r: { cap: 'вы', ka: 'იყავით' } }
const youCards = (): SortCard[] => kit.shuffle([
  card('იყავი', 'l', `${b('იყავი')} — «ты был»: одному`, 'solo', 'iqavi'),
  card('იყავით', 'r', `${b('იყავით')} — «вы были»: ${b('თ')} — их много`, 'gang', 'iqavit'),
  card('გუშინ სად იყავი?', 'l', `${b('იყავი')} — вопрос одному: «где ты был?»`, 'solo', 'gushin_sad_iqavi'),
  card('სად იყავით?', 'r', `${b('იყავით')} — вопрос компании: «где вы были?»`, 'gang', 'sad_iqavit'),
])
const Z_HE_THEY = { l: { cap: 'он', ka: 'იყო' }, r: { cap: 'они', ka: 'იყვნენ' } }
const theyCards = (): SortCard[] => kit.shuffle(([['iqo', 'iqvnen'], ['tsavida', 'tsavidnen'], ['movida', 'movidnen']] as [string, string][]).flatMap(([he, they]) => [
  card(ka(he), 'l', `${b(ka(he))} — «${kit.W(he).ru}»: один`, 'pal', he),
  card(ka(they), 'r', `${b(ka(they))} — «${kit.W(they).ru}»: на конце ${b('ნენ')} — они`, 'friends', they),
]))
const Z_COME_GO = { l: { cap: 'пришёл', ka: 'მოვიდა' }, r: { cap: 'ушёл', ka: 'წავიდა' } }
const comeGo = (): SortCard[] => kit.shuffle([
  card('მოვიდა', 'l', `${b('მოვიდა')} — «он пришёл»: ${b('მო')} — сюда`, 'bus_come', 'movida'),
  card('წავიდა', 'r', `${b('წავიდა')} — «он ушёл»: ${b('წა')} — прочь`, 'bus_go', 'tsavida'),
  card('წავედი', 'r', `${b('წავედი')} — «я пошёл, поехал»`, 'solo_go', 'tsavedi'),
])
const Z_WAS_NOT = { l: { cap: 'был', ka: 'ვიყავი' }, r: { cap: 'не был', ka: 'არ ვიყავი' } }
const wasNot = (): SortCard[] => kit.shuffle([
  card(PH.f_i_sea.ka, 'l', `Без ${b('არ')} — «я был на море»`, 'ph_solo_sea', 'f_i_sea'),
  card(PH.zgvaze_ar_viqavi.ka, 'r', `${b('არ')} перед словом — «не»: «я не был на море»`, 'ph_solo_home', 'zgvaze_ar_viqavi'),
  card(PH.kinoshi_viqavi.ka, 'l', `Без ${b('არ')} — «я был в кино»`, 'ph_solo_kino', 'kinoshi_viqavi'),
  card(PH.teatrshi_ar_viqavi.ka, 'r', `${b('არ')} перед словом — «я не был в театре»`, 'ph_solo_home', 'teatrshi_ar_viqavi'),
])
const Z_LIKED = { l: { cap: 'не понравилось', ka: 'ცუდი' }, r: { cap: 'понравилось', ka: 'კარგი' } }
const liked = (keys: [string, 'l' | 'r', string][]): SortCard[] => kit.shuffle(keys.map(([k, side, ic]) => card(PH[k].ka, side, `${b(PH[k].ka)} — «${PH[k].ru}»`, ic, PH[k].a ?? k)))
const Z_WARM = { l: { cap: 'тепло', ka: 'თბილი' }, r: { cap: 'холодно', ka: 'ცივი' } }
const warmCold = (): SortCard[] => kit.shuffle([
  card('თბილი', 'l', `${b('თბილი')} — тёплый`, undefined, 'tbili'), card('ცივი', 'r', `${b('ცივი')} — холодный`, undefined, 'tsivi'),
  card(ka('tbili_amindi'), 'l', `${b('თბილი ამინდი')} — тёплая погода`, undefined, 'tbili_amindi'),
  card(PH.tsivi_amindi_iqo.ka, 'r', `${b('ცივი ამინდი')} — холодная погода`, undefined, 'tsivi_amindi_iqo'),
  card(PH.f_sea_warm.ka, 'l', `${b('თბილი')} — на море было тепло`, undefined, 'f_sea_warm'),
  card(PH.f_mta_cold.ka, 'r', `${b('ცივი')} — в горах было холодно`, undefined, 'f_mta_cold'),
])

/* ───────── мультики-правила (раздел 7.3 плана) ───────── */
// Урок 1: «Нас много» — ვიყავი → ვიყავით, წავედი → წავედით
const EP_WE: EpisodeDef = {
  title: 'Нас много', scene: 'street', cat: { x: 90 },
  props: [{ id: 'sea', ic: 'sea', x: 50, y: 20, w: 176 }, { id: 'nino', ic: 'pal', x: 12, y: 4, w: 64 }],
  async run(a) {
    a.at(30); a.word('ვიყავი', 'я был', 'viqavi'); await a.wait(1100)
    await a.drag('cat', 'sea', 'Бомбора на море один. Перетащи к нему кота'); a.catMove(62); a.cat('cheer')
    await a.drag('nino', 'sea', 'И Нино тоже'); a.place('nino', 76, 4); a.mood('cheer')
    await a.morph({ add: 'თ', to: 'ვიყავით', toRu: 'мы были', toA: 'viqavit', drag: `Теперь их много. Прилепи ${b('თ')} к слову` })
    a.note(`${b('თ')} на конце — нас много. Ты уже видел ${b('თ')}: ${b('მომეცით')}, ${b('წამიყვანეთ')} — там оно делает просьбу вежливой, «вы».`); await a.wait(3400); a.unnote()
    a.catSay('ერთად!', 'ertad'); a.note(`${b('ერთად')} — вместе.`); await a.wait(2000); a.catHush(); a.unnote()
    a.word('წავედი', 'я поехал', 'tsavedi'); a.pose('point')
    await a.morph({ add: 'თ', to: 'წავედით', toRu: 'мы поехали', toA: 'tsavedit', drag: `Сам: ${b('წავედი')} — а если нас много?` })
    a.pose('wave'); a.note(`${b('წავედი')} — я поехал. ${b('წავედით')} — мы поехали.`); await a.wait(1600)
  },
}
// Урок 3: «Где вы были?» — იყავი → იყავით; ზღვაზე ვიყავით ⚑
const EP_YOU_ALL: EpisodeDef = {
  title: 'Где вы были?', scene: 'street', cat: { x: 14 },
  props: [{ id: 'nino', ic: 'pal', x: 84, y: 4, w: 50 }],
  async run(a) {
    a.at(26); a.word('იყავი', 'ты был', 'iqavi'); a.note(`Это ты знаешь: ${b('იყავი')} — ты был.`); await a.wait(2000); a.unnote()
    await a.tap('nino', 'Нино спрашивает всю компанию. Нажми на Нино')
    await a.morph({ add: 'თ', to: 'იყავით', toRu: 'вы были', toA: 'iqavit', drag: `Их много — прилепи ${b('თ')}` })
    a.word('სად იყავით?', 'где вы были?', 'sad_iqavit'); await a.wait(2000)
    a.mood('cheer'); a.pose('wave'); a.say('ზღვაზე ვიყავით!', 't_was_sea'); a.cat('cheer'); a.word('ზღვაზე ვიყავით', 'мы были на море'); await a.wait(2200); a.hush()
    a.split([{ t: 'ვ', kind: 'pre', ru: 'я или мы' }, { t: 'იყავი', kind: 'mid' }, { t: 'თ', kind: 'end', ru: 'много' }], 'мы были')
    a.note(`${b('ვ')} спереди — я или мы. ${b('თ')} сзади — много.`); await a.wait(2200)
  },
}
// Урок 4: «Они» — იყო → იყვნენ, წავიდა → წავიდნენ, მოვიდა → მოვიდნენ
const EP_THEY: EpisodeDef = {
  title: 'Они', scene: 'street', cat: { x: 90 },
  props: [{ id: 'photo', ic: 'ph_friends_sea', x: 52, y: 26, w: 112 }],
  async run(a) {
    a.at(8); a.word('იყო', 'он был', 'iqo'); await a.wait(1100)
    await a.tap('photo', 'На фото друзья — без Бомборы. Нажми на фото')
    await a.swap({ hint: 'Их много. Нажми на слово', to: 'იყვნენ', toRu: 'они были', toA: 'iqvnen' })
    a.word('წავიდა', 'он ушёл', 'tsavida', true); await a.wait(900)
    await a.morph({ add: 'ნენ', to: 'წავიდნენ', toRu: 'они ушли', toA: 'tsavidnen', drag: `Перетащи ${b('ნენ')} на место ${b('ა')}` })
    a.word('მოვიდა', 'он пришёл', 'movida', true); await a.wait(900)
    await a.morph({ add: 'ნენ', to: 'მოვიდნენ', toRu: 'они пришли', toA: 'movidnen', drag: 'И здесь сам' })
    a.mood('cheer'); a.note(`Они — на конце ${b('ნენ')}.`); await a.wait(1600)
  },
}
// Урок 6: «Сделали вместе» — შევჭამე → შევჭამეთ, დავლიე → დავლიეთ, ვითამაშე → ვითამაშეთ
const EP_DID_WE: EpisodeDef = {
  title: 'Сделали вместе', cat: { x: 90 },
  props: [{ id: 'food', ic: 'khach', x: 48, y: 10, w: 78 }, { id: 'nino', ic: 'pal', x: 72, y: 4, w: 46 }],
  async run(a) {
    a.at(14); a.word('შევჭამე', 'я съел', 'shevchame'); await a.wait(1100)
    await a.drag('nino', 'food', 'Позови к столу друзей: перетащи Нино'); a.place('nino', 62, 4)
    await a.drag('cat', 'food', 'И кота'); a.catMove(80); a.cat('cheer')
    await a.morph({ add: 'თ', to: 'შევჭამეთ', toRu: 'мы съели', toA: 'shevchamet', drag: `Едят вместе — прилепи ${b('თ')}` }); a.gone('food'); a.mood('cheer')
    a.word('დავლიე', 'я выпил', 'davlie')
    await a.morph({ add: 'თ', to: 'დავლიეთ', toRu: 'мы выпили', toA: 'davliet', drag: 'Сам: а если выпили вместе?' })
    a.word('ვითამაშე', 'я поиграл', 'vitamashe')
    await a.morph({ add: 'თ', to: 'ვითამაშეთ', toRu: 'мы поиграли', toA: 'vitamashet', drag: 'И ещё раз' })
    a.note(`То же самое ${b('თ')}: сделали вместе.`); await a.wait(1600)
  },
}
// Урок 8: «Не был» — არ перед словом; ზღვაზე არ ვიყავი ⚑
const EP_NOT: EpisodeDef = {
  title: 'Не был', cat: { x: 14 },
  props: [{ id: 'rain', ic: 'tsudi', x: 79, y: 52, w: 66 }],
  async run(a) {
    a.at(34); a.word('ზღვაზე ვიყავი', 'я был на море', 'f_i_sea'); await a.wait(1400); a.catSay('არა!', 'ara')
    await a.tap('rain', 'За окном дождь, Бомбора дома. Нажми на тучу'); a.catHush(); a.mood('sad')
    a.word('ვიყავი', 'я был')
    await a.prefix({ add: 'არ', to: 'არ ვიყავი', toRu: 'я не был', toA: 'ar_viqavi', space: true, drag: `Вставь ${b('არ')} перед словом` })
    a.word('ზღვაზე არ ვიყავი', 'я не был на море', 'zgvaze_ar_viqavi')
    a.note(`${b('არ')} перед словом — «не». Ты знаешь его из «Моего дня».`); await a.wait(3000); a.unnote(); a.mood('happy')
    a.word('წავედი', 'я поехал', 'tsavedi')
    await a.prefix({ add: 'არ', to: 'არ წავედი', toRu: 'я не поехал', toA: 'ar_tsavedi', space: true, drag: 'Сам: «не поехал»' })
    a.note(`${b('წავედი')} — поехал. ${b('არ წავედი')} — не поехал.`); await a.wait(1600)
  },
}
// Урок 11: «Как было» — გემრიელია → გემრიელი იყო; კარგი იყო ⚑
const EP_HOW: EpisodeDef = {
  title: 'Как было', calendar: true, cat: { x: 90 },
  props: [{ id: 'food', ic: 'khach', x: 56, y: 10, w: 78 }, { id: 'sea', ic: 'sea', x: 56, y: 10, w: 84, off: true }],
  async run(a) {
    a.at(22); a.word('გემრიელია', 'вкусно', 'gemrielia', true); a.mood('cheer'); await a.wait(1200)
    await a.tap('food', 'Бомбора доедает хачапури. Нажми'); a.gone('food'); a.mood('happy')
    await a.rewind('Это было вчера. Потяни солнце назад')
    await a.morph({ add: 'იყო', to: 'გემრიელი იყო', toRu: 'было вкусно', toA: 'gemrieli_iqo', drag: `${b('ა')} отпадёт. Прилепи слово ${b('იყო')}` })
    a.note(`${b('…ა')} на конце — «есть». Вчера — ${b('იყო')}.`); await a.wait(3000); a.unnote()
    a.show('sea'); a.word('კარგი', 'хороший', 'kargi')
    await a.morph({ add: 'იყო', to: 'კარგი იყო', toRu: 'было хорошо', toA: 'kargi_iqo', drag: `Сам: вчера на море. Прилепи ${b('იყო')}` })
    a.mood('cheer'); await a.wait(1200)
  },
}

/* ───────── план уроков ───────── */
const PLAN: LessonFactory[] = [
  // 1. Мы были · ვიყავით
  () => ({ act: 0, title: 'Мы были', sub: 'ვიყავით', levels: [
    { review: true, name: 'Из «Вчера»: был и пошёл', run: recall.use('past-yesterday.trailLevel', { rounds: 2, verb: 'mix' }, S.bubbleRounds({ pool: ['viqavi', 'tsavedi', 'zgvaze', 'saxlshi'], n: 3, rounds: 2 })) },
    { name: 'Мультик: нас много', run: S.episode(EP_WE) },
    { name: 'Поездка: куда мы ездили', run: tripStep({ rounds: 3, who: 'we', places: 3, ru: true }) },
    { name: 'Я или мы', run: S.sortRounds({ cards: meWe([['viqavi', 'viqavit'], ['tsavedi', 'tsavedit']]), zones: Z_ME_WE, intro: `Есть ${b('თ')} на конце — мы. Нет — я один` }) },
    { name: 'На слух: один или вместе', run: S.bubbleRounds({ pool: ['viqavi', 'viqavit', 'tsavedit', 'ertad'], n: 3, rounds: 3, listen: true }) },
  ], end: { big: 'ზღვაზე ვიყავით', text: 'Ты умеешь сказать «мы были» и «мы поехали»: хвостик თ — нас много.', items: kit.items(['viqavit', 'tsavedit', 'ertad']) } }),

  // 2. В субботу · შაბათს
  () => { const chat = chatOf(); return { act: 0, title: 'В субботу', sub: 'შაბათს', levels: [
    { review: true, name: 'Из «Моего дня»: суббота и воскресенье', run: S.ninoStep({ cue: 'В субботу отдыхаю', pics: ['md:sat', 'md:rest'], slots: ['when', 'do'], need: [ka('md:sat'), ka('md:rest')],
      tiles: [[ka('md:sat'), 'when'], [ka('md:sun'), 'when'], [ka('md:rest'), 'do'], [ka('md:work'), 'do']], ru: 'В субботу отдыхаю.', guide: true }, kit.chatEl()) },
    { name: 'Новые места', run: S.learnRow(['shabatkviras', 'sopelshi', 'mtashi']) },
    { name: 'Поездка: день и место', run: tripStep({ rounds: 4, who: 'we', places: 5, day: true, ru: true }) },
    { name: 'Подпиши места', run: S.labelLevel(['zgvaze', 'sopelshi', 'mtashi', 'kutaisshi']) },
    { name: 'Когда · куда · поехали', run: S.ninoStep({ cue: 'В субботу — в деревню, всей компанией', pics: ['sat', 'vil', 'gang'], slots: ['when', 'where', 'went'], need: ['შაბათს', 'სოფელში', 'წავედით'],
      tiles: [['შაბათს', 'when'], ['კვირას', 'when'], ['სოფელში', 'where'], ['მთაში', 'where'], ['წავედით', 'went'], ['წავედი', 'went']],
      bad: { 'წავედი': `${b('წავედი')} — «я поехал». Нас много — с ${b('თ')} на конце`, 'კვირას': `${b('კვირას')} — в воскресенье`, 'მთაში': `${b('მთაში')} — в горы` },
      ru: 'В субботу мы поехали в деревню.', audio: 't_sat_vil', reply: ['კარგი!', 'хорошо!'] }, chat) },
  ], end: { big: 'შაბათს სოფელში წავედით', text: 'Ты умеешь сказать, когда и куда вы ездили.', items: kit.items(['shabatkviras', 'sopelshi', 'mtashi']) } } },

  // 3. Где вы были? · იყავით
  () => { const chat = chatOf(); return { act: 0, title: 'Где вы были?', sub: 'იყავით', levels: [
    { review: true, name: 'Из «Вчера»: где ты был?', run: S.ninoStep({ ask: ['გუშინ სად იყავი?', 'где ты был вчера?', 'gushin_sad_iqavi'], pics: ['sea', 'solo'], slots: ['where', 'was'], need: ['ზღვაზე', 'ვიყავი'],
      tiles: [['ზღვაზე', 'where'], ['სახლში', 'where'], ['ვიყავი', 'was'], ['იყავი', 'was']], bad: { 'იყავი': `${b('იყავი')} — «ты был». Про себя — с ${b('ვ')}: ${b('ვიყავი')}`, 'სახლში': `${b('სახლში')} — дома` },
      ru: 'Я был на море.', audio: 'f_i_sea', guide: true }, kit.chatEl()) },
    { name: 'Мультик: где вы были?', run: S.episode(EP_YOU_ALL) },
    { name: 'Нино спрашивает компанию', run: ninoSeq([
      { ask: ['სად იყავით?', 'где вы были?', 'sad_iqavit'], pics: ['kut', 'gang'], slots: ['where', 'was'], need: ['ქუთაისში', 'ვიყავით'],
        tiles: [['ქუთაისში', 'where'], ['თბილისში', 'where'], ['ვიყავით', 'was'], ['ვიყავი', 'was'], ['იყავით', 'was']],
        bad: { 'ვიყავი': `${b('ვიყავი')} — «я был». Отвечает компания — ${b('ვიყავით')}`, 'იყავით': `${b('იყავით')} — «вы были», это вопрос Нино. Про себя — с ${b('ვ')}`, 'თბილისში': `${b('თბილისში')} — в Тбилиси` }, ru: 'Мы были в Кутаиси.', audio: 't_was_kut' },
      { ask: ['სად იყავით?', 'где вы были?', 'sad_iqavit'], pics: ['mta', 'gang'], slots: ['where', 'was'], need: ['მთაში', 'ვიყავით'],
        tiles: [['მთაში', 'where'], ['სოფელში', 'where'], ['ვიყავით', 'was'], ['ვიყავი', 'was'], ['იყავით', 'was']],
        bad: { 'ვიყავი': `${b('ვიყავი')} — «я был». Отвечает компания — ${b('ვიყავით')}`, 'იყავით': `${b('იყავით')} — «вы были», это вопрос. Про себя — с ${b('ვ')}`, 'სოფელში': `${b('სოფელში')} — в деревне` }, ru: 'Мы были в горах.', audio: 't_was_mta' },
    ], chat) },
    { name: 'Приехали и вернулись', run: S.learnRow(['movedit', 'dabrundit']) },
    { name: 'Поездка: туда и обратно', run: tripStep({ rounds: 3, who: 'we', places: 5, back: true, ru: true }) },
    { name: 'Ты или вы', run: S.sortRounds({ cards: youCards(), zones: Z_YOU, intro: `${b('თ')} на конце — спрашивают многих` }) },
  ], end: { big: 'სად იყავით?', text: 'Ты поймёшь вопрос «где вы были?» и ответишь за всю компанию.', items: kit.items(['iqavit', 'sad_iqavit', 'movedit', 'dabrundit']) } } },

  // 4. Они · იყვნენ
  () => ({ act: 0, title: 'Они', sub: 'იყვნენ', levels: [
    { review: true, name: 'Из «Кто это сделал»: пришёл и ушёл', run: recall.use('past-who.caseLevel', { cases: [{ who: 'nino', verb: 'tsavida', thing: 'out', line: 'c_nino_tsavida' }, { who: 'mom', verb: 'movida', thing: 'in', line: 'c_mom_movida' }], suspects: 2 }, S.sortRounds({ cards: comeGo(), zones: Z_COME_GO })) },
    { name: 'Мультик: они', run: S.episode(EP_THEY) },
    { name: 'Поездка: едут друзья', run: tripStep({ rounds: 3, who: 'they', places: 5, ru: true }) },
    { name: 'Он или они', run: S.sortRounds({ cards: theyCards(), zones: Z_HE_THEY, intro: `На конце ${b('ნენ')} — они` }) },
    { name: 'Фото друзей', run: S.truthRounds({ rounds: 3, intro: 'Посмотри на фото и прочитай подпись. Она правдивая?', cards: [
      truth('ph_friends_sea', 't_they_sea', true, 'Да: друзья были на море', `${b('იყვნენ')} — «они были». На фото друзья на море`),
      truth('ph_friends_mta', 't_they_sea', false, `На фото горы: ${b('მთაში')}`, `В подписи — ${b('ზღვაზე')}, «на море». А на фото горы`),
      truth('ph_friends_kut', 't_they_kut', true, 'Да: друзья поехали в Кутаиси', `${b('წავიდნენ')} — «они поехали». На фото Кутаиси`),
      truth('ph_gang_sea', 't_was_sea', true, 'Да: мы были на море — и Бомбора на фото', `${b('ვიყავით')} — «мы были»: Бомбора тоже на фото`),
      truth('ph_solo_sea', 't_was_sea', false, `Бомбора один: ${b('ვიყავი')}`, `${b('ვიყავით')} — «мы были». А на фото Бомбора один`),
    ] }) },
  ], end: { big: 'მეგობრები ზღვაზე იყვნენ', text: 'Ты умеешь рассказать про других: они были, уехали, приехали.', items: kit.items(['iqvnen', 'tsavidnen', 'movidnen', 'megobrebi']) } }),

  // 5. Один или вместе (финал части I)
  () => { const chat = chatOf(); return { act: 0, title: 'Один или вместе', sub: 'მარტო · ერთად', levels: [
    { review: true, name: 'Поездка на слух', run: tripStep({ rounds: 2, who: 'we', places: 5, ear: true }) },
    { name: 'Один и с друзьями', run: S.learnRow(['marto', 'megobrebtan_ertad']) },
    { name: 'Собери кадр: кто на фото', run: frameStep({ slots: 2, shots: [{ where: 'sea', who: 'i' }, { where: 'sea', who: 'we' }, { where: 'vil', who: 'we' }, { where: 'mta', who: 'i' }] }) },
    { name: 'Смесь', run: kit.mix([
      P.sort(() => meWe([['viqavi', 'viqavit']]).slice(0, 1), Z_ME_WE),
      P.nino({ cue: 'С кем ты был на море? — Вместе с друзьями', slots: ['withw', 'tog'], need: ['მეგობრებთან', 'ერთად'], tiles: [['მეგობრებთან', 'withw'], ['მეგობრები', 'withw'], ['ერთად', 'tog'], ['მარტო', 'tog']],
        bad: { 'მეგობრები': `${b('მეგობრები')} — «друзья». «С друзьями» — ${b('მეგობრებთან')}`, 'მარტო': `${b('მარტო')} — один. А ты был с друзьями` }, ru: 'Вместе с друзьями.', audio: 'megobrebtan_ertad', plain: true }, chat),
      P.of('tripLevel', trip, { rounds: 1, who: 'mix', places: 5 } as TripOpts),
      recall.random(),
    ]) },
    { name: 'Альбом: первая страница', run: albumStep('Альбом выходных', 'Первая страница готова: вы поехали, были, вернулись.') },
  ], end: { big: 'მეგობრებთან ერთად', text: 'Часть I пройдена: ты скажешь, кто ездил — я, мы или они, один или с друзьями.', items: kit.items(['marto', 'megobrebtan_ertad']) } } },

  // 6. Ели и пили вместе
  () => ({ act: 1, title: 'Ели и пили вместе', sub: 'შევჭამეთ · დავლიეთ', levels: [
    { review: true, name: 'Из «Кафе»: два гостя', run: recall.cityFood.counter() },
    { name: 'Мультик: сделали вместе', run: S.episode(EP_DID_WE) },
    { name: 'Собери кадр: что ели и пили', run: frameStep({ slots: 3, shots: [{ where: 'vil', who: 'we', what: 'mtsvadi' }, { where: 'vil', who: 'we', what: 'wine' }, { where: 'mta', who: 'we', what: 'mtsvadi' }] }) },
    { name: 'Я или мы: с хвостиком и без', run: S.sortRounds({ cards: meWe([['shevchame', 'shevchamet'], ['davlie', 'davliet']]), zones: Z_ME_WE, hint: false, intro: `Тот же хвостик ${b('თ')}` }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['shevchamet', 'davliet', 'mtsvadi', 'gvino_davliet'], n: 3, rounds: 3, listen: true }) },
  ], end: { big: 'მწვადი შევჭამეთ', text: 'Ты умеешь сказать, что вы ели и пили вместе.', items: kit.items(['shevchamet', 'davliet', 'mtsvadi', 'gvino_davliet']) } }),

  // 7. Играли, пели, танцевали
  () => ({ act: 1, title: 'Играли, пели, танцевали', sub: 'ვითამაშეთ', levels: [
    { review: true, name: 'Из «Вчера»: что я сделал', run: S.catchLevel({ pool: ['shevchame', 'davlie', 'vitamashe', 'tsavikitkhe', 'vuqure'], rounds: 4, n: 3 }) },
    { name: 'Что мы делали', run: S.learnRow(['vitamashet', 'vimgheret', 'vitsekvet', 'pekhburti']) },
    { name: 'Собери кадр: мяч, песня, танец', run: frameStep({ slots: 3, shots: [{ where: 'sea', who: 'we', what: 'ball' }, { where: 'vil', who: 'we', what: 'song' }, { where: 'sea', who: 'we', what: 'dance' }] }) },
    { name: 'Пары', run: S.pairsLevel(['vitamashet', 'vimgheret', 'vitsekvet', 'pekhburti']) },
    { name: 'Суббота по порядку — на слух', run: S.orderLevel({ keys: ['tsavedit', 'vitamashet', 'shevchamet', 'vimgheret'], listen: true, who: 'Нино', sub: 'рассказывает про субботу' }) },
  ], end: { big: 'ვითამაშეთ, ვიმღერეთ, ვიცეკვეთ', text: 'Суббота в четырёх кадрах: поехали, поиграли, поели, спели.', items: kit.items(['vitamashet', 'vimgheret', 'vitsekvet', 'pekhburti']) } }),

  // 8. Не был · არ
  () => { const chat = chatOf(); return { act: 1, title: 'Не был', sub: 'არ', levels: [
    { review: true, name: 'Из «Кто это сделал»: был или не был', run: S.truthRounds({ rounds: 3, intro: 'Он был на море? Сверь подпись с фото', cards: [
      truth('ph_pal_home', 'zgvaze_ar_iqo', true, 'Да: он не был на море — он дома', `${b('არ იყო')} — «не был». На фото он дома`),
      truth('ph_pal_sea', 'zgvaze_ar_iqo', false, `На фото он на море: ${b('ზღვაზე იყო')}`, `${b('არ იყო')} — «не был». А на фото он на море`),
      truth('ph_pal_sea', 'zgvaze_iqo', true, 'Да: он был на море', `${b('იყო')} — «был». На фото он на море`),
    ] }) },
    { name: 'Мультик: не был', run: S.episode(EP_NOT) },
    { name: 'Кино и театр', run: S.learnRow(['kinoshi', 'teatrshi', 'ar_viqavi', 'ar_tsavedi']) },
    { name: 'Поездка: ездил или нет', run: tripStep({ rounds: 4, who: 'mix', places: 5, neg: true, ru: true }) },
    { name: 'Был или не был', run: S.sortRounds({ cards: wasNot(), zones: Z_WAS_NOT, intro: `Ищи ${b('არ')} перед словом` }) },
    { name: 'Нино спрашивает про кино', run: S.ninoStep({ cue: 'Ты был в кино? — Нет…', slots: ['no', 'where', 'was'], need: ['არა', 'კინოში', 'არ ვიყავი'],
      tiles: [['არა', 'no'], ['კინოში', 'where'], ['თეატრში', 'where'], ['არ ვიყავი', 'was'], ['ვიყავი', 'was']],
      bad: { 'ვიყავი': `Без ${b('არ')} получится «был». Нужно «не был»`, 'თეატრში': `${b('თეატრში')} — в театре. Спрашивают про кино` }, ru: 'Нет, я не был в кино.', audio: 'ara_kinoshi_ar_viqavi', plain: true }, chat) },
  ], end: { big: 'კინოში არ ვიყავი', text: `Ты умеешь сказать, чего не было: ${b('არ')} перед словом.`, items: kit.items(['ar_viqavi', 'ar_tsavedi', 'kinoshi', 'teatrshi']) } } },

  // 9. Смотрел и видел
  () => { const chat = chatOf(); return { act: 1, title: 'Смотрел и видел', sub: 'ვნახე · ვუყურე', levels: [
    { review: true, name: 'Из «Кто это сделал»: кто и что', run: recall.use('past-who.arrowLevel', {}, S.sortRounds({ cards: theyCards().slice(0, 4), zones: Z_HE_THEY, hint: false })) },
    { name: 'Смотрел и видел', run: S.learnRow(['vnakhe', 'pilms_vuqure', 'pilmi', 'surati']) },
    { name: 'Собери кадр: кино и театр', run: frameStep({ slots: 3, shots: [{ where: 'kino', who: 'i', what: 'film' }, { where: 'teatri', who: 'i' }, { where: 'sea', who: 'i', what: 'ball' }] }) },
    { name: 'Что ты делал в субботу?', run: S.ninoStep({ ask: ['რა გააკეთე შაბათს?', 'что ты делал в субботу?', 'ra_gaakete_shabats'], pics: ['sat', 'film'], slots: ['when', 'what', 'did'], need: ['შაბათს', 'ფილმს', 'ვუყურე'],
      tiles: [['შაბათს', 'when'], ['კვირას', 'when'], ['ფილმს', 'what'], ['ფილმი', 'what'], ['ვუყურე', 'did'], ['ვითამაშე', 'did']],
      bad: { 'ფილმი': `${b('ფილმი')} — просто «фильм». У ${b('ვუყურე')} вещь всегда с ${b('ს')}: ${b('ფილმს')}`, 'ვითამაშე': `${b('ვითამაშე')} — «я поиграл». Фильм смотрят: ${b('ვუყურე')}`, 'კვირას': `${b('კვირას')} — в воскресенье` },
      ru: 'В субботу я посмотрел фильм.', audio: 'shabats_pilms_vuqure', intro: `У ${b('ვუყურე')} вещь всегда с ${b('ს')}: ${b('ფილმს')}` }, chat) },
    { name: 'Подпиши: что я сделал', run: S.labelLevel(['vnakhe', 'vuqure', 'vitamashe', 'tsavikitkhe']) },
  ], end: { big: 'შაბათს ფილმს ვუყურე', text: 'Ты умеешь рассказать, что смотрел и что видел. У ვუყურე вещь всегда с ს: ფილმს ვუყურე.', items: kit.items(['vnakhe', 'pilms_vuqure', 'pilmi', 'surati']) } } },

  // 10. Что вы делали? (финал части II)
  () => { const chat = chatOf(); return { act: 1, title: 'Что вы делали?', sub: 'რა გააკეთეთ?', levels: [
    { review: true, name: 'Собери кадр на слух', run: frameStep({ slots: 3, ear: true, shots: [{ where: 'sea', who: 'we', what: 'ball' }, { where: 'vil', who: 'we', what: 'wine' }] }) },
    { name: 'Поездка: я и мы, туда и обратно', run: tripStep({ rounds: 3, who: 'mix', places: 5, back: true, ear: true }) },
    { name: 'Смесь', run: kit.mix([
      P.sort(() => meWe([['shevchame', 'shevchamet'], ['vitamashe', 'vitamashet']]).slice(0, 1), Z_ME_WE),
      P.of('frameLevel', frame, { slots: 3, shots: [{ where: 'mta', who: 'we', what: 'mtsvadi' }, { where: 'vil', who: 'we', what: 'song' }] } as FrameOpts),
      P.sort(() => wasNot().slice(0, 1), Z_WAS_NOT),
      recall.random(),
    ]) },
    { name: 'Разговор с Нино', run: ninoSeq([
      { ask: ['სად იყავით?', 'где вы были?', 'sad_iqavit'], pics: ['sea', 'gang'], slots: ['where', 'was'], need: ['ზღვაზე', 'ვიყავით'],
        tiles: [['ზღვაზე', 'where'], ['მთაში', 'where'], ['ვიყავით', 'was'], ['ვიყავი', 'was']], bad: { 'ვიყავი': `Спросили «вы» — отвечай «мы»: ${b('ვიყავით')}`, 'მთაში': `${b('მთაში')} — в горах` }, ru: 'Мы были на море.', audio: 't_was_sea' },
      { ask: ['რა გააკეთეთ?', 'что вы делали?', 'ra_gaaketet'], pics: ['ball', 'gang'], slots: ['what', 'did'], need: ['ფეხბურთი', 'ვითამაშეთ'],
        tiles: [['ფეხბურთი', 'what'], ['მწვადი', 'what'], ['ვითამაშეთ', 'did'], ['ვითამაშე', 'did']], bad: { 'ვითამაშე': `Спросили «вы» — отвечай «мы»: ${b('ვითამაშეთ')}`, 'მწვადი': `${b('მწვადი')} — шашлык. В него не играют` }, ru: 'Мы играли в футбол.', audio: 'card3' },
      { cue: 'С кем? — Вместе с друзьями', slots: ['withw', 'tog'], need: ['მეგობრებთან', 'ერთად'], tiles: [['მეგობრებთან', 'withw'], ['მეგობრები', 'withw'], ['ერთად', 'tog'], ['მარტო', 'tog']],
        bad: { 'მეგობრები': `«С друзьями» — ${b('მეგობრებთან')}`, 'მარტო': `${b('მარტო')} — один` }, ru: 'Вместе с друзьями.', audio: 'megobrebtan_ertad', plain: true },
    ], chat) },
    { name: 'Альбом: вторая страница', run: albumStep('Альбом выходных', 'Вторая страница: что вы делали — ели, пили, играли, пели.') },
  ], end: { big: 'რა გააკეთეთ?', text: 'Часть II пройдена: ты расскажешь, что вы делали и чего не было.', items: kit.items(['ra_gaaketet']) } } },

  // 11. Было вкусно · იყო
  () => { const chat = chatOf(); return { act: 2, title: 'Было вкусно', sub: 'იყო', levels: [
    { review: true, name: 'Из «Кафе и рынка»: где дешевле', run: recall.cityFood.cheap() },
    { name: 'Мультик: как было', run: S.episode(EP_HOW) },
    { name: 'Понравилось или нет', run: S.sortRounds({ cards: liked([['dzalian_gemrieli_iqo', 'r', 'khach'], ['tsudi_iqo', 'l', 'tsudi'], ['dzalian_kargi_iqo', 'r', 'kargi'], ['dzalian_tsudi_iqo', 'l', 'tsudi']]), zones: Z_LIKED, intro: 'Смахни вправо, если понравилось' }) },
    { name: 'Как было?', run: S.ninoStep({ ask: ['როგორ იყო?', 'как было?', 'rogor_iqo'], pics: ['very', 'kargi'], slots: ['very', 'howwas', 'was'], need: ['ძალიან', 'კარგი', 'იყო'],
      tiles: [['ძალიან', 'very'], ['კარგი', 'howwas'], ['გემრიელია', 'howwas'], ['იყო', 'was'], ['ვიყავი', 'was']],
      bad: { 'გემრიელია': `С ${b('ა')} на конце — «вкусно» сейчас. Про вчера — ${b('გემრიელი იყო')}`, 'ვიყავი': `${b('ვიყავი')} — «я был». «Было» — ${b('იყო')}` }, ru: 'Было очень хорошо.', audio: 'dzalian_kargi_iqo', plain: true }, chat) },
    { name: 'На слух: как было', run: S.bubbleRounds({ pool: ['gemrieli_iqo', 'kargi_iqo', 'dzalian', 'tsudi'], n: 3, rounds: 3, listen: true }) },
  ], end: { big: 'ძალიან კარგი იყო', text: `Ты умеешь сказать, как было: слово и ${b('იყო')}.`, items: kit.items(['gemrieli_iqo', 'kargi_iqo', 'dzalian']) } } },

  // 12. Погода
  () => ({ act: 2, title: 'Погода', sub: 'ამინდი', levels: [
    { review: true, name: 'Поездка', run: tripStep({ rounds: 2, who: 'mix', places: 5 }) },
    { name: 'Тепло и холодно', run: S.learnRow(['amindi', 'tbili', 'tsivi', 'tbili_amindi']) },
    { name: 'Собери кадр: какая была погода', run: frameStep({ slots: 2, shots: [{ where: 'sea', what: 'sunny' }, { where: 'mta', what: 'snowy' }, { where: 'vil', what: 'sunny' }] }) },
    { name: 'Фото и погода', run: S.truthRounds({ rounds: 3, intro: 'Какая погода на фото? Сверь с подписью', cards: [
      truth('ph_sea_sunny', 'card2', true, 'Да: была тёплая погода', `${b('თბილი')} — тёплая. На фото солнце`),
      truth('ph_mta_snowy', 'card2', false, `На фото снег: ${b('ცივი ამინდი იყო')}`, `${b('თბილი')} — тёплая. А на фото снег`),
      truth('ph_mta_snowy', 'tsivi_amindi_iqo', true, 'Да: была холодная погода', `${b('ცივი')} — холодная. На фото снег`),
      truth('ph_sea_sunny', 'tsivi_amindi_iqo', false, `На фото солнце: ${b('თბილი ამინდი იყო')}`, `${b('ცივი')} — холодная. А на фото солнце`),
    ] }) },
    { name: 'Тепло или холодно — на время', run: S.sortRounds({ cards: warmCold(), zones: Z_WARM, fuse: true, intro: 'Читай быстро: фитиль горит' }) },
  ], end: { big: 'შაბათს თბილი ამინდი იყო', text: 'Ты умеешь рассказать, какая была погода.', items: kit.items(['amindi', 'tbili', 'tsivi', 'tbili_amindi']) } }),

  // 13. Красиво и интересно
  () => { const chat = chatOf(); return { act: 2, title: 'Красиво и интересно', sub: 'როგორ იყო?', levels: [
    { review: true, name: 'Какой: пары', run: S.pairsLevel(['kargi', 'tsudi', 'tbili', 'tsivi']) },
    { name: 'Три слова', run: S.learnRow(['lamazi', 'saintereso', 'rogor_iqo']) },
    { name: 'Собери кадр на слух', run: frameStep({ slots: 3, ear: true, shots: [{ where: 'kino', who: 'i', what: 'film' }, { where: 'sea', who: 'we', what: 'dance' }, { where: 'mta', who: 'we', what: 'mtsvadi' }] }) },
    { name: 'Как было?', run: ninoSeq([
      { ask: ['როგორ იყო?', 'как было?', 'rogor_iqo'], pics: ['mta', 'lamazi'], slots: ['very', 'howwas', 'was'], need: ['ძალიან', 'ლამაზი', 'იყო'],
        tiles: [['ძალიან', 'very'], ['ლამაზი', 'howwas'], ['ცივი', 'howwas'], ['იყო', 'was'], ['იყვნენ', 'was']], bad: { 'ცივი': `${b('ცივი')} — холодный. На картинке — красиво`, 'იყვნენ': `${b('იყვნენ')} — «они были». «Было» — ${b('იყო')}` }, ru: 'Было очень красиво.', audio: 'dzalian_lamazi_iqo', plain: true },
      { ask: ['როგორ იყო?', 'как было?', 'rogor_iqo'], pics: ['film', 'saintereso'], slots: ['howwas', 'was'], need: ['საინტერესო', 'იყო'],
        tiles: [['საინტერესო', 'howwas'], ['გემრიელი', 'howwas'], ['იყო', 'was'], ['ვიყავით', 'was']], bad: { 'გემრიელი': `${b('გემრიელი')} — вкусный. Фильм — интересный`, 'ვიყავით': `${b('ვიყავით')} — «мы были». «Было» — ${b('იყო')}` }, ru: 'Было интересно.', audio: 'saintereso_iqo', plain: true },
    ], chat) },
    { name: 'Понравилось или нет', run: S.sortRounds({ cards: liked([['lamazi_iqo', 'r', 'lamazi'], ['tsudi_iqo', 'l', 'tsudi'], ['saintereso_iqo', 'r', 'saintereso'], ['dzalian_tsudi_iqo', 'l', 'tsudi']]), zones: Z_LIKED, hint: false }) },
    { name: 'Случайное повторение', run: recall.random() },
  ], end: { big: 'ძალიან ლამაზი იყო', text: 'Четыре оценки: хорошо, вкусно, красиво, интересно.', items: kit.items(['lamazi', 'saintereso', 'rogor_iqo']) } } },

  // 14. Открытка от Нино — чтение (раздел 7.6 плана; строки ⚑)
  () => ({ act: 2, title: 'Открытка от Нино', sub: 'читаю сам', levels: [
    { review: true, name: 'Поездка на слух: туда и обратно', run: tripStep({ rounds: 2, who: 'we', places: 5, ear: true, back: true }) },
    { name: 'Открытка', run: S.readLevel({ title: 'Открытка от Нино', text: (['card1', 'card2', 'card3', 'card4', 'card5', 'card6'] as const).map((k) => [PH[k].ka, PH[k].ru, PH[k].a ?? k] as [string, string, string]),
      qs: [['Нино ездила на море одна', false], ['Была тёплая погода', true], ['Они играли в футбол', true], ['В воскресенье Нино была в кино', false]] }) },
    { name: 'Поездка: маршрут из открытки', run: tripStep({ rounds: 2, text: ['t_sat_sea', 't_back'], places: 5 }) },
    { name: 'Собери кадры из открытки', run: frameStep({ slots: 3, shots: [{ where: 'sea', who: 'we', what: 'ball' }, { where: 'sea', who: 'we', what: 'mtsvadi' }] }) },
    { name: 'Из «По городу»: такси', run: recall.city.taxi() },
  ], end: { big: 'ძალიან გემრიელი იყო!', text: 'Ты сам прочитал открытку из шести предложений.', items: [['card1', PH.card1.ka, PH.card1.ru, 'sea'], ['card6', PH.card6.ka, PH.card6.ru, 'saxli']] } }),

  // 15. Как прошли выходные? (финал модуля)
  (ctx) => {
    kit.talkGame({
      title: 'Как прошли выходные?', sub: ctx.sub, who: 'расспрашивает про выходные', ka: true, final: true, again: ctx.again, bank: ctx.bank, rules: TALK_RULES,
      pre: [
        { review: true, name: 'Поездка: всё сразу, на слух', run: tripStep({ rounds: 3, who: 'mix', places: 5, neg: true, ear: true }) },
        { review: true, name: 'Собери кадр на слух', run: frameStep({ slots: 3, ear: true, shots: [{ where: 'vil', who: 'we', what: 'wine' }, { where: 'sea', who: 'i', what: 'ball' }] }) },
      ],
      qs: TALK_QS.map((q) => ({ ...q, note: q.ka ? undefined : 'ответь по-грузински' })),
      can: ['скажу «мы были», «мы ездили»', 'с кем и куда', 'что делали и чего не делали', 'как было'],
    })
    // финал: в дипломе — альбом целиком и вся страна цветная, фейерверк над тремя городами
    const t = kit.every(() => {
      const d = kit.root()?.querySelector('.card.end.diploma')
      if (!d || d.querySelector('.pw-fin')) return
      clearInterval(t)
      const shots = [...new Set([...albumShots(), 'sea', 'kut', 'tbi', 'vil', 'mta', 'saxli'])].slice(0, 6)
      const host = $(`<div class="pw-fin" aria-hidden="true"></div>`)
      d.prepend($(`<div class="pw-finalbum">${shots.map((ic) => `<span class="pw-pol"><i>${kit.IC(ic)}</i></span>`).join('')}</div>`), host)
      void import('./scene').then(({ makeTripScene }) => {
        if (!host.isConnected) return
        const sc = makeTripScene(host, { visited: ['bat', 'sea', 'vil', 'kut', 'mta', 'tbi'] })
        kit.onReset(() => sc.destroy()); kit.later(() => sc.fireworks(), 500)
      })
    }, 400)
  },
]

/* ───────── разбор финала ───────── */
const ASK_WE = DATA.QUESTIONS.slice(0, 2).map((q) => q.ka)
const WE_FIX: Record<string, string> = { 'ვიყავი': 'ვიყავით', 'ვითამაშე': 'ვითამაშეთ', 'დავლიე': 'დავლიეთ', 'შევჭამე': 'შევჭამეთ', 'წავედი': 'წავედით' }
const RULES: ReviewRules = {
  fix: { 'გემრიელია': ['გემრიელი იყო', `Про вчера — не ${b('…ა')}, а ${b('იყო')}: ${b('გემრიელი იყო')}`, 'how'] },
  ru: { 'გემრიელია': 'вкусно', 'ზღვაზე': 'на море', 'ზღვა': 'море', 'ვიყავით': 'мы были', 'ვიყავი': 'я был', 'იყავით': 'вы были', 'ფეხბურთი': 'в футбол', 'ვითამაშეთ': 'мы играли', 'ვითამაშე': 'я играл', 'ღვინო': 'вино', 'დავლიეთ': 'мы выпили',
    'მეგობრებთან': 'с друзьями', 'ერთად': 'вместе', 'მარტო': 'один', 'მეგობრები': 'друзья', 'ძალიან': 'очень', 'კარგი': 'хорошо', 'იყო': 'было', 'გემრიელი იყო': 'было вкусно', 'კვირას': 'в воскресенье', 'კინოში': 'в кино', 'არ': 'не', 'არა': 'нет', 'ვარ': 'я есть',
    'ქუთაისში': 'в Кутаиси', 'წავიდნენ': 'поехали', 'წავედით': 'мы поехали', 'წავიდა': 'он уехал' },
  verbs: ['ვიყავით', 'ვიყავი', 'იყავით', 'ვითამაშეთ', 'ვითამაშე', 'დავლიეთ', 'იყო', 'წავიდნენ', 'წავედით', 'წავიდა', 'ვარ', 'ერთად'],
  topics: { we: 'урок 1 «Мы были»', not: 'урок 8 «Не был»', how: 'урок 11 «Было вкусно»', they: 'урок 4 «Они»', you: 'урок 3 «Где вы были?»' },
  checks: [(words, out, fixes, topics, ask) => {
    // спросили «вы» — про всю компанию
    const we = !!ask && ASK_WE.includes(ask.ka ?? '')
    // «мы» без хвостика: на вопросы «вы …?» отвечают «мы …» — с თ
    if (we) words.forEach((w, i) => { if (WE_FIX[w]) { out[i] = `<s>${w}</s> <ins>${WE_FIX[w]}</ins>`; fixes.push(`Спросили «вы» — отвечай «мы»: ${b(WE_FIX[w])}, с ${b('თ')} на конце`); topics.add('we') } })
    if (we) { const i = words.indexOf('იყავით'); if (i >= 0) { out[i] = `<s>იყავით</s> <ins>ვიყავით</ins>`; fixes.push(`${b('იყავით')} — «вы были», это вопрос. Про себя — с ${b('ვ')}`); topics.add('you') } }
    // არა вместо არ перед словом
    const no = words.indexOf('არა'); if (no >= 0 && no < words.length - 1 && !words.includes('არ')) { out[no] = `<s>არა</s> <ins>არ</ins>`; fixes.push(`${b('არა')} — «нет» отдельным словом. Перед словом — ${b('არ')}`); topics.add('not') }
    const var1 = words.indexOf('ვარ'); if (var1 >= 0 && words.includes('კვირას')) { out[var1] = `<s>ვარ</s> <ins>ვიყავი</ins>`; fixes.push(`${b('ვარ')} — «я есть», сейчас. Про воскресенье — ${b('ვიყავი')}`); topics.add('not') }
    // друзья + форма «он» или «мы» → форма «они»
    if (words.includes('მეგობრები')) (['წავიდა', 'წავედით'] as const).forEach((w) => { const i = words.indexOf(w); if (i >= 0) { out[i] = `<s>${w}</s> <ins>წავიდნენ</ins>`; fixes.push(`Друзья — они: на конце ${b('ნენ')}, ${b('წავიდნენ')}`); topics.add('they') } })
    const sea = words.indexOf('ზღვა'); if (sea >= 0) { out[sea] = `<s>ზღვა</s> <ins>ზღვაზე</ins>`; fixes.push(`${b('ზღვა')} — «море». «На море» — ${b('ზღვაზე')}`); topics.add('we') }
  }],
  praise: 'Нино всё поняла.', verbsHint: 'Не хватает слова-действия: были, играли, поехали…',
}
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
export const TALK_QS = talkQs(DATA.QUESTIONS, { 'მეგობრებთან ერთად': ['მარტო'] })
export const TALK_RULES = talkRules(RULES, TALK_QS)

/** Сколько слов и фраз добавляет каждый урок в копилку (по числу уроков). */
export const ADDS = [3, 3, 4, 4, 2, 4, 4, 4, 4, 1, 3, 4, 3, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
