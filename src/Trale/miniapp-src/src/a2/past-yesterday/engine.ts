// Модуль «Вчера» (past-yesterday) — раздел 5 плана A2. Грузится лениво, когда ученик открывает урок.
// Сюжет: Нино уехала на неделю в Тбилиси и каждый вечер пишет: «Где ты был? Что делал?» Бомбора днём гуляет
// по Батуми, кот вечером идёт по его следам. Только «я» и вопрос «ты»; «он / она» с -მა — следующий модуль.
// Грузинский — копией из плана (раздел 16.1) и репозитория; ⚑ — составные фразы, их покажут носителю (список в data.ts).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, TruthCard } from '../../lessonkit'
import { META } from './meta'
import { DATA, PLACE } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { StampOpts, TrailOpts } from './mechanics'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const trailLevel = MECHANICS.trailLevel(kit), stampLevel = MECHANICS.stampLevel(kit)
const trail = (o: TrailOpts): Step => S.of('trailLevel', trailLevel, o)
const stamp = (o: StampOpts): Step => S.of('stampLevel', stampLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
Object.assign(kit.CAP, { was: 'был', went: 'пошёл', did: 'сделал', bought: 'купил', yn: 'да / нет' })
// два шага переписки подряд — один шаг урока (соседние шаги должны быть разными механиками)
const ninoSeq = (steps: NinoStepDef[], chat: HTMLElement, mech = 'ninoStep'): Step => Object.assign((stage: HTMLElement, done: () => void) => {
  let i = 0
  const next = () => { stage.replaceChildren(); kit.ninoStep(steps[i], chat)(stage, () => { i++; if (i < steps.length) next(); else done() }) }
  next()
}, { mech })
const nino = (sub: string) => kit.chatEl('Нино', sub)
// название места без окончания — из «По городу» (ловушка «место без -ში»)
const bare = (p: string) => W('city:' + p).ka

/* ═════════ Мультики-правила (раздел 5.3): ученик сам двигает сюжет, слово меняется на глазах ═════════ */
const EP_WAS: EpisodeDef = {
  title: 'Вчера дома', calendar: true, cat: { x: 84 }, props: [],
  async run(a) {
    a.at(34); a.word('სახლში ვარ', 'я дома', 'now_home'); await a.wait(1100)
    await a.rewind('Потяни солнце назад — наступит вчера')
    await a.swap({ hint: 'Это было вчера. Нажми на слово', to: 'სახლში ვიყავი', toRu: 'я был дома', toA: 'was_home' })
    a.note(`${ka('ვარ')} — я есть. ${ka('ვიყავი')} — я был.`); await a.wait(2800); a.unnote()
    a.cat('happy', 'tilt'); a.catSay('?')
    await a.prefix({ add: 'გუშინ', to: 'გუშინ სახლში ვიყავი', toRu: 'вчера я был дома', toA: 'gushin_was_home', space: true, drag: 'Когда? Прилепи «вчера» в начало' })
    a.catHush(); a.pose('wave'); a.note(`${ka('გუშინ')} — вчера.`); await a.wait(2000)
  },
}
const EP_YOU_WERE: EpisodeDef = {
  title: 'Кот спрашивает', scene: 'street', cat: { x: 12 }, props: [{ id: 'bazaar', ic: 'bazaar', x: 80, y: 24, w: 76 }],
  async run(a) {
    a.at(34); a.word('ვიყავი', 'я был', 'viqavi'); await a.wait(900)
    a.cat('happy', 'tilt'); a.catSay('სად იყავი?', 'sad_iqavi'); await a.wait(1500)
    await a.cut({ hint: 'Кот спрашивает «ты». Смахни первую букву', to: 'იყავი', toRu: 'ты был', toA: 'iqavi' })
    a.note(`Без ${ka('ვ')} — «ты». Так же, как ${ka('ვსვამ')} — ${ka('სვამ')} в «Моём дне».`); await a.wait(3200); a.unnote()
    await a.tap('bazaar', 'Где был Бомбора? Нажми на рынок')
    a.catHush(); a.mood('cheer'); a.pose('point'); a.say('ბაზარში ვიყავი', 'was_bazaar'); a.word('ბაზარში ვიყავი', 'я был на рынке')
    a.note(`${ka('სად იყავი?')} — где ты был? ${ka('ბაზარში ვიყავი')} — я был на рынке.`); await a.wait(3200)
  },
}
const EP_HE_WAS: EpisodeDef = {
  title: 'Фото Нино', cat: { x: 86 }, props: [{ id: 'photo', ic: 'she_was', x: 54, y: 16, w: 78 }],
  async run(a) {
    a.at(20); a.word('ვიყავი', 'я был', 'viqavi'); await a.wait(900)
    await a.tap('photo', 'На столе фото: Нино у моря. Нажми на фото')
    a.pose('point')
    await a.swap({ hint: 'А как сказать про неё? Нажми на слово', to: 'იყო', toRu: 'он был, она была', toA: 'iqo' })
    a.say('ნინო ზღვაზე იყო', 'nino_sea'); a.word('ნინო ზღვაზე იყო', 'Нино была на море')
    a.note(`${ka('ვიყავი')} — я, ${ka('იყავი')} — ты, ${ka('იყო')} — он и она.`); await a.wait(3600)
  },
}
const EP_WENT: EpisodeDef = {
  title: 'Иду и пошёл', scene: 'street', props: [{ id: 'bazaar', ic: 'bazaar', x: 80, y: 24, w: 76 }, { id: 'steps', ic: 'went', x: 34, y: 2, w: 56, off: true }],
  async run(a) {
    a.at(8); a.word('მივდივარ', 'иду', 'mivdivar'); await a.wait(700)
    await a.tap('bazaar', 'Бомбора идёт на рынок. Нажми на рынок')
    await a.move(60); a.away(true)
    a.night(true); await a.wait(1300); a.night(false); a.show('steps'); await a.wait(500)
    await a.swap({ hint: 'Новый день. На земле — вчерашние следы. Нажми на слово', to: 'წავედი', toRu: 'я пошёл', toA: 'tsavedi' })
    a.note(`Иду — ${ka('მივდივარ')}. Пошёл — ${ka('წავედი')}. Слово другое, как в русском: иду — пошёл.`); await a.wait(3400); a.unnote()
    await a.prefix({ add: 'ბაზარში', to: 'ბაზარში წავედი', toRu: 'я пошёл на рынок', toA: 'went_bazaar', space: true, drag: 'Куда? Прилепи знакомое слово в начало' })
  },
}
const EP_CAME: EpisodeDef = {
  title: 'Туда и сюда', scene: 'street', cat: { x: 32 }, props: [{ id: 'home', ic: 'home', x: 14, y: 24, w: 74 }],
  async run(a) {
    a.at(76); a.cat('happy', 'tilt'); a.word('მოვდივარ', 'иду сюда', 'movdivar'); await a.wait(700)
    await a.tap('home', 'Кот ждёт дома. Нажми на дом — Бомбора придёт')
    await a.move(50); a.mood('cheer'); a.cat('cheer', 'hop')
    await a.swap({ hint: 'Пришёл! Нажми на слово', to: 'მოვედი', toRu: 'я пришёл', toA: 'movedi' })
    a.split([[{ t: 'წა', kind: 'pre', ru: 'туда' }, { t: 'ვედი', kind: 'mid' }], [{ t: 'მო', kind: 'pre', ru: 'сюда' }, { t: 'ვედი', kind: 'mid' }]], 'пошёл, пришёл')
    a.note(`${ka('წა')} — туда, прочь. ${ka('მო')} — сюда. ${ka('ვედი')} у обоих.`); await a.wait(3600); a.unnote()
    a.word('ვედი', '…'); a.cat('happy', 'tilt'); await a.move(78)
    await a.prefix({ add: 'წა', to: 'წავედი', toRu: 'я пошёл', toA: 'tsavedi', choice: ['მო', 'წა'], why: { 'მო': `${ka('მო')} — сюда. А Бомбора уходит` }, drag: 'Бомбора снова уходит из дома. Какая приставка?' })
  },
}
const EP_DONE: EpisodeDef = {
  title: 'Сделано', cat: { x: 86 }, props: [{ id: 'dough', ic: 'doing', x: 50, y: 8, w: 84 }, { id: 'khach', ic: 'khach', x: 50, y: 8, w: 88, off: true }],
  async run(a) {
    a.at(18); a.word('ვაკეთებ', 'делаю', 'vaketeb'); await a.wait(700)
    await a.tap('dough', 'Бомбора лепит хачапури. Нажми на тесто'); a.pose('point')
    await a.tap('dough', 'Ещё раз')
    await a.tap('dough', 'И ещё — готово!')
    a.gone('dough'); a.show('khach'); a.mood('cheer'); a.pose('jump'); await a.wait(900)
    await a.prefix({ add: 'გა', to: 'გავაკეთე', toRu: 'я сделал', toA: 'gavakete', drag: 'Дело сделано. Прилепи приставку к началу слова' })
    a.note(`Приставка ${ka('გა')} спереди и ${ka('ე')} на конце вместо ${ka('ებ')} — дело сделано.`); await a.wait(3600); a.unnote()
    a.cat('happy', 'tilt'); a.catSay('რა გააკეთე?', 'ra_gaakete'); await a.wait(1500)
    await a.cutAt(2, `Кот спрашивает «ты». Убери ${ka('ვ')} из середины`, { to: 'გააკეთე', toRu: 'ты сделал', toA: 'gaakete' })
    a.note(`${ka('რა გააკეთე?')} — что ты сделал?`); await a.wait(2400)
  },
}
const EP_DRANK: EpisodeDef = {
  title: 'Чашка пустая', cat: { x: 86 }, props: [{ id: 'cup', ic: 'coffee', x: 56, y: 8, w: 58 }, { id: 'empty', ic: 'cup_empty', x: 56, y: 8, w: 62, off: true }, { id: 'khach', ic: 'khach', x: 56, y: 8, w: 80, off: true }],
  async run(a) {
    a.at(20); a.word('ყავას ვსვამ', 'пью кофе', 'md:coffee'); await a.wait(900)
    await a.drag('cup', 'pup', 'Дай Бомборе чашку')
    a.gone('cup'); a.mood('cheer'); await a.wait(900); a.show('empty'); a.mood('happy')
    a.word('ვსვამ', 'пью')
    await a.swap({ hint: 'Чашка пустая. Нажми на слово', to: 'დავლიე', toRu: 'я выпил', toA: 'davlie' })
    a.note(`Слово другое, но узор тот же: приставка ${ka('და')} и ${ka('ე')} на конце.`); await a.wait(3200); a.unnote()
    a.word('ყავას ვსვამ', 'пью кофе'); await a.wait(600)
    await a.dropLast(`Выпил — и кофе снова как в словаре: ${ka('ყავა')}. Смахни ${ka('ს')}`, { word: 0, to: 'ყავა დავლიე', toRu: 'я выпил кофе', toA: 'p_coffee' })
    a.note(`Сделал — вещь как в словаре: ${ka('ყავას ვსვამ')}, но ${ka('ყავა დავლიე')}.`); await a.wait(3600); a.unnote()
    // второй заход — без подсказок
    a.gone('empty'); a.show('khach'); a.word('ხაჭაპურს ვჭამ', 'ем хачапури', 'md:khach'); await a.wait(700)
    await a.drag('khach', 'pup', 'А теперь хачапури')
    a.gone('khach'); a.mood('cheer'); a.pose('jump')
    await a.dropLast(`Съел. Нажми на ${ka('ს')} — она станет ${ka('ი')}`, { word: 0, to: 'ხაჭაპური შევჭამე', toRu: 'я съел хачапури', toA: 'p_khach', into: 'ი' })
    a.note(`${ka('ვჭამ')} — ем, ${ka('შევჭამე')} — съел. Вещь как в словаре: ${ka('ხაჭაპურს')} → ${ka('ხაჭაპური')}.`); await a.wait(2800)
  },
}
const EP_BOUGHT: EpisodeDef = {
  title: 'С рынка', scene: 'street', cat: { x: 8 }, props: [{ id: 'bazaar', ic: 'bazaar', x: 80, y: 24, w: 76 }, { id: 'coin', ic: 'coin', x: 38, y: 4, w: 40 }, { id: 'bread', ic: 'bread', x: 56, y: 4, w: 46, off: true }],
  async run(a) {
    a.at(24); a.word('პურს ვყიდულობ', 'покупаю хлеб', 'city:buy_f_bread'); await a.wait(900)
    await a.drag('coin', 'bazaar', 'Отнеси монетку на рынок')
    a.gone('coin'); await a.move(62); a.show('bread'); a.mood('cheer'); await a.wait(500)
    a.place('bread', 30, 4); await a.move(30)
    a.word('ვყიდულობ', 'покупаю')
    await a.swap({ hint: 'Бомбора идёт домой с хлебом. Нажми на слово', to: 'ვიყიდე', toRu: 'я купил', toA: 'viqide' })
    a.word('პურს ვყიდულობ', 'покупаю хлеб'); await a.wait(600)
    await a.dropLast(`Купил — ${ka('ს')} станет ${ka('ი')}. Нажми на неё`, { word: 0, to: 'პური ვიყიდე', toRu: 'я купил хлеб', toA: 'p_bread', into: 'ი' })
    a.note(`${ka('ვყიდულობ')} — покупаю, ${ka('ვიყიდე')} — купил. Хлеб как в словаре: ${ka('პურს')} → ${ka('პური')}.`); await a.wait(3200)
  },
}
const EP_YOU_DID: EpisodeDef = {
  title: 'А ты?', cat: { x: 84 }, props: [{ id: 'empty', ic: 'cup_empty', x: 50, y: 8, w: 60 }],
  async run(a) {
    a.at(22); a.word('დავლიე', 'я выпил', 'davlie'); await a.wait(900)
    a.cat('happy', 'tilt'); a.catSay('ყავა დალიე?', 'q_dalie'); await a.wait(1600)
    await a.cutAt(2, `Кот спрашивает «ты». Нажми на ${ka('ვ')} — она улетит`, { to: 'დალიე', toRu: 'ты выпил', toA: 'dalie' })
    a.note(`${ka('ვ')} прячется сразу после приставки. Убери её — получится «ты».`); await a.wait(3200); a.unnote(); a.catHush()
    a.word('შევჭამე', 'я съел', 'shevchame'); await a.wait(700)
    await a.cutAt(2, `Теперь сам: где тут ${ka('ვ')}?`, { to: 'შეჭამე', toRu: 'ты съел', toA: 'shechame' })
    a.word('წავედი', 'я пошёл', 'tsavedi'); await a.wait(700)
    await a.swap({ hint: 'А у «пошёл» по-другому. Нажми на слово', to: 'წახვედი', toRu: 'ты пошёл', toA: 'tsakhvedi' })
    a.note(`У «пошёл» вместо ${ka('ვ')} — ${ka('ხვ')}: ${ka('წახვედი')}, ${ka('მოხვედი')}. Запомни как есть.`); await a.wait(3400)
  },
}

/* ═════════ Переписка с Нино ═════════ */
const ASK_WHERE: [string, string, string] = ['გუშინ სად იყავი?', 'где ты был вчера?', 'gushin_sad_iqavi']
const ASK_DID: [string, string, string] = ['რა გააკეთე გუშინ?', 'что ты делал вчера?', 'ra_gaakete_gushin']
const ASK_BOUGHT: [string, string, string] = ['რა იყიდე?', 'что ты купил?', 'ra_iqide']
// «я был в …»: ловушки — «я есть», «ты был», место без окончания
const wasStep = (p: string, extra: Partial<NinoStepDef> = {}): NinoStepDef => ({
  ask: ASK_WHERE, pics: [p], slots: ['where', 'was'], need: [PLACE[p].at, 'ვიყავი'],
  tiles: [[PLACE[p].at, 'where'], [bare(p), 'where'], ['ვიყავი', 'was'], ['ვარ', 'was'], ['იყავი', 'was']],
  bad: { [bare(p)]: `Где был — с окончанием: ${ka(PLACE[p].at)}`, 'ვარ': `${ka('ვარ')} — «я есть», сейчас. Вчера — ${ka('ვიყავი')}`, 'იყავი': `${ka('იყავი')} — «ты был». Про себя — с ${ka('ვ')}: ${ka('ვიყავი')}` },
  audio: 'was_' + p, ru: `я был ${PLACE[p].was}`, ...extra })
// «я пошёл в …»
const wentStep = (p: string, extra: Partial<NinoStepDef> = {}): NinoStepDef => ({
  ask: ['სად წახვედი?', 'куда ты пошёл?', 'sad_tsakhvedi'], pics: [p], slots: ['where', 'went'], need: [PLACE[p].at, 'წავედი'],
  tiles: [[PLACE[p].at, 'where'], [bare(p), 'where'], ['წავედი', 'went'], ['მივდივარ', 'went'], ['ვიყავი', 'went']],
  bad: { [bare(p)]: `Куда — с окончанием: ${ka(PLACE[p].at)}`, 'მივდივარ': `${ka('მივდივარ')} — «иду», сейчас. Вчера — ${ka('წავედი')}`, 'ვიყავი': `${ka('ვიყავი')} — «я был». Спрашивают, куда пошёл: ${ka('წავედი')}` },
  audio: 'went_' + p, ru: `я пошёл ${PLACE[p].went}`, ...extra })
// «я купил …»: предмет без -ს
const boughtStep = (key: string, obj: string, objS: string, pic: string, extra: Partial<NinoStepDef> = {}): NinoStepDef => ({
  ask: ASK_BOUGHT, pics: [pic], slots: ['what', 'bought'], need: [obj, 'ვიყიდე'],
  tiles: [[obj, 'what'], [objS, 'what'], ['ვიყიდე', 'bought'], ['ვყიდულობ', 'bought'], ['იყიდე', 'bought']],
  bad: { [objS]: `Купил — уже без ${ka('ს')}: ${ka(obj)}`, 'ვყიდულობ': `${ka('ვყიდულობ')} — «покупаю», сейчас. Купил — ${ka('ვიყიდე')}`, 'იყიდე': `${ka('იყიდე')} — «ты купил». Про себя — ${ka('ვიყიდე')}` },
  audio: key, ru: String(W(key).ru), ...extra })
// сегодня — «я есть»: знакомая фраза «По городу», ловушка из нового
const TODAY: NinoStepDef = {
  ask: ['დღეს სად ხარ?', 'где ты сегодня?', 'dghes_sad_khar'], pics: ['cafe'], slots: ['where', 'be'], need: ['კაფეში', 'ვარ'],
  tiles: [['კაფეში', 'where'], [bare('cafe'), 'where'], ['ვარ', 'be'], ['ვიყავი', 'be']],
  bad: { [bare('cafe')]: `Где — с окончанием: ${ka('კაფეში')}`, 'ვიყავი': `${ka('ვიყავი')} — «я был». А вопрос про сегодня: ${ka('ვარ')}` },
  audio: 'now_cafe', ru: 'я в кафе', reply: ['კარგი!', 'хорошо!'] }
const FROM_BAZAAR: NinoStepDef = {
  ask: ['საიდან მოდიხარ?', 'откуда идёшь?', 'city:q_come'], pics: ['bazaar'], slots: ['from', 'go'], need: ['ბაზრიდან', 'მოვდივარ'],
  tiles: [['ბაზრიდან', 'from'], ['ბაზარში', 'from'], ['მოვდივარ', 'go'], ['მივდივარ', 'go']],
  bad: { 'ბაზარში': `${ka('ბაზარში')} — «на рынок». Откуда — ${ka('ბაზრიდან')}`, 'მივდივარ': `${ka('მივდივარ')} — «иду туда». Иду оттуда, сюда — ${ka('მოვდივარ')}` },
  audio: 'city:come_bazaar', ru: 'иду с рынка' }
const MORNING_COFFEE: NinoStepDef = {
  ask: ASK_DID, pics: ['morning', 'cup_empty'], slots: ['when', 'what', 'did'], need: ['დილით', 'ყავა', 'დავლიე'],
  tiles: [['დილით', 'when'], ['საღამოს', 'when'], ['ყავა', 'what'], ['ყავას', 'what'], ['დავლიე', 'did'], ['ვსვამ', 'did']],
  bad: { 'საღამოს': `${ka('საღამოს')} — «вечером». На картинке утро: ${ka('დილით')}`, 'ყავას': `Выпил — уже без ${ka('ს')}: ${ka('ყავა')}`, 'ვსვამ': `${ka('ვსვამ')} — «пью», сейчас. Выпил — ${ka('დავლიე')}` },
  audio: 'dilit_coffee', ru: 'утром я выпил кофе', intro: 'Три клетки: когда, что и что сделал' }
const NO_TEA: NinoStepDef = {
  ask: ['ყავა დალიე?', 'ты выпил кофе?', 'q_dalie'], pics: ['ara', 'tea'], slots: ['yn', 'what', 'did'], need: ['არა', 'ჩაი', 'დავლიე'],
  tiles: [['არა', 'yn'], ['კი', 'yn'], ['ჩაი', 'what'], ['ყავა', 'what'], ['დავლიე', 'did'], ['დალიე', 'did']],
  bad: { 'კი': `${ka('კი')} — «да». А на картинке — нет: ${ka('არა')}`, 'ყავა': 'На картинке чай', 'დალიე': `${ka('დალიე')} — «ты выпил», так спрашивают. Отвечаешь про себя — с ${ka('ვ')}: ${ka('დავლიე')}` },
  audio: 'ara_tea', ru: 'нет, я выпил чай', intro: 'Спросили «ты» — ответь про себя' }
const YES_KHACH: NinoStepDef = {
  ask: ['ხაჭაპური შეჭამე?', 'ты съел хачапури?', 'q_shechame'], pics: ['ki', 'khach'], slots: ['yn', 'what', 'did'], need: ['კი', 'ხაჭაპური', 'შევჭამე'],
  tiles: [['კი', 'yn'], ['არა', 'yn'], ['ხაჭაპური', 'what'], ['ხაჭაპურს', 'what'], ['შევჭამე', 'did'], ['შეჭამე', 'did']],
  bad: { 'არა': `${ka('არა')} — «нет». А на картинке — да: ${ka('კი')}`, 'ხაჭაპურს': `Съел — уже без ${ka('ს')}: ${ka('ხაჭაპური')}`, 'შეჭამე': `${ka('შეჭამე')} — «ты съел». Про себя — с ${ka('ვ')}: ${ka('შევჭამე')}` },
  audio: 'ki_khach', ru: 'да, я съел хачапури' }
const plain = (s: NinoStepDef): NinoStepDef => ({ ...s, plain: true, intro: undefined, guide: undefined })

/* ═════════ Сортировки: карточка влево или вправо ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const GAP = '<span class="gap"></span>'
// сейчас / вчера: «… ვარ» или «… ვიყავი»
const NOW_THEN = { l: { cap: 'сейчас', ka: 'ვარ' }, r: { cap: 'вчера', ka: 'ვიყავი' } }
const nowThen = (n: number): SortCard[] => many(['cafe', 'bank', 'bazaar', 'park', 'station', 'museum'], n).map((p) => {
  const past = Math.random() < 0.5, k = (past ? 'was_' : 'now_') + p
  return { ic: p, frame: W(k).ka, ru: '', side: past ? 'r' : 'l', audio: k, why: past ? `${ka('ვიყავი')} — «я был»: это вчера` : `${ka('ვარ')} — «я есть»: это сейчас` }
})
// я / она: «მე … ვიყავი» или «ნინო … იყო»
const ME_SHE = { l: { cap: 'я', ka: 'ვიყავი' }, r: { cap: 'она', ka: 'იყო' } }
const meShe = (n: number): SortCard[] => many(['cafe', 'bazaar', 'park', 'home', 'bank'], n).map((p) => {
  const me = Math.random() < 0.5
  return { ic: p, frame: `${me ? 'მე' : 'ნინო'} ${PLACE[p].at} ${GAP}`, ru: me ? `я был ${PLACE[p].was}` : `Нино была ${PLACE[p].was}`, side: me ? 'l' : 'r',
    why: me ? `Про себя — ${ka('ვიყავი')}` : `Про Нино — ${ka('იყო')}: он был, она была` }
})
// туда / сюда: приставки წა и მო
const AWAY_HERE = { l: { cap: 'туда', ka: 'წა' }, r: { cap: 'сюда', ka: 'მო' } }
const awayHere = (n: number): SortCard[] => many(['tsavedi', 'movedi', 'mivdivar', 'movdivar', 'went_bazaar', 'came_home'], n).map((k) => {
  const here = ['movedi', 'movdivar', 'came_home'].includes(k)
  return { ic: k, frame: W(k).ka, ru: String(W(k).ru), side: here ? 'r' : 'l', audio: k, why: here ? `${ka('მო')} — сюда: ${W(k).ru}` : `${ka('წა')} и ${ka('მი')} — туда, прочь: ${W(k).ru}` }
})
// делаю / сделал
const DO_DID = { l: { cap: 'сейчас', ka: 'დღეს' }, r: { cap: 'уже было', ka: 'გუშინ' } }
const DO_PAIRS: [string, string][] = [['vaketeb', 'gavakete'], ['mivdivar', 'tsavedi'], ['var', 'viqavi'], ['movdivar', 'movedi']]
const DRINK_PAIRS: [string, string][] = [['vsvam', 'davlie'], ['vcham', 'shevchame'], ['vqidulob', 'viqide']]
const doDid = (pairs: [string, string][], n: number): SortCard[] => many(pairs.flatMap(([a, b]) => [[a, 'l'], [b, 'r']] as [string, 'l' | 'r'][]), n).map(([k, side]) => ({
  ic: k, frame: W(k).ka, ru: '', side, audio: k, why: side === 'l' ? `${ka(W(k).ka)} — ${W(k).ru}` : `${ka(W(k).ka)} — ${W(k).ru}: это уже было`,
}))
// предмет с -ს или без: «ყავას …» — пью, «ყავა …» — выпил
const S_OR_NOT = { l: { cap: 'сейчас', ka: '-ს' }, r: { cap: 'сделал', ka: 'без -ს' } }
const sCards = (keys: string[], n: number): SortCard[] => many(keys.flatMap((k) => [[k, 'l'], [k, 'r']] as [string, 'l' | 'r'][]), n).map(([k, side]) => {
  const w = W(k), now = String(w.now).split(' '), past = w.ka.split(' ')
  return side === 'l'
    ? { ic: String(w.nowIc), frame: `${now[0]} ${GAP}`, ru: String(w.nowRu), side, audio: String(w.nowA), why: `С ${ka('ს')} — дело идёт сейчас: ${ka(String(w.now))}` }
    : { ic: k, frame: `${past[0]} ${GAP}`, ru: String(w.ru), side, audio: k, why: `Без ${ka('ს')} — уже сделал: ${ka(w.ka)}` }
})
const sZones = (keys: string[]) => ({ l: { cap: 'сейчас', ka: [...new Set(keys.map((k) => String(W(k).now).split(' ')[1]))].join(' · ') }, r: { cap: 'вчера', ka: [...new Set(keys.map((k) => W(k).ka.split(' ')[1]))].join(' · ') } })
void S_OR_NOT
// я / ты в прошедшем
const I_YOU = { l: { cap: 'я', ka: 'მე' }, r: { cap: 'ты', ka: 'შენ' } }
const YOU_PAIRS: [string, string][] = [['davlie', 'dalie'], ['tsavedi', 'tsakhvedi'], ['shevchame', 'shechame'], ['movedi', 'mokhvedi'], ['viqide', 'iqide'], ['gavakete', 'gaakete'], ['viqavi', 'iqavi']]
const iYou = (n: number): SortCard[] => many(YOU_PAIRS.flatMap(([a, b]) => [[a, 'l'], [b, 'r']] as [string, 'l' | 'r'][]), n).map(([k, side]) => ({
  ic: k, frame: W(k).ka, ru: '', side, audio: k, why: side === 'l' ? `${ka(W(k).ka)} — ${W(k).ru}: про себя` : `${ka(W(k).ka)} — ${W(k).ru}: так спрашивают`,
}))
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }, fuse = false): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ Фото Нино: правда или нет (урок 3) ═════════ */
const NINO_PHOTOS: TruthCard[] = [
  { ic: 'sea', ka: 'ნინო ზღვაზე იყო', truth: true, ru: 'Да: Нино была на море', why: `На фото море: ${ka('ზღვაზე')}`, audio: 'nino_sea' },
  { ic: 'cafe', ka: 'ნინო ბაზარში იყო', truth: false, ru: `На фото кафе: ${ka('ნინო კაფეში იყო')}`, why: 'В подписи — «на рынке», а на фото кафе', audio: 'nino_cafe' },
  { ic: 'bazaar', ka: 'ნინო ბაზარში იყო', truth: true, ru: 'Да: Нино была на рынке', why: `На фото рынок: ${ka('ბაზარში')}`, audio: 'nino_bazaar' },
  { ic: 'park', ka: 'ნინო კაფეში იყო', truth: false, ru: `На фото парк: ${ka('ნინო პარკში იყო')}`, why: 'В подписи — «в кафе», а на фото парк', audio: 'nino_park' },
]

/* ═════════ Письмо Нино (урок 14, раздел 5.6) — все предложения ⚑ ═════════ */
const LETTER: [string, string, string][] = ['letter1', 'letter2', 'letter3', 'letter4', 'letter5'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k])
const LETTER_QS: [string, boolean][] = [['Нино купила хлеб', true], ['Нино пила чай', false], ['Вечером Нино была в кафе', false], ['Нино читала книгу', true], ['Сначала Нино пошла на рынок', true]]
const LETTER_PATH = [{ ka: LETTER[0][0], ru: LETTER[0][1], at: 'bazaar' }, { ka: LETTER[1][0], ru: LETTER[1][1] }, { ka: LETTER[2][0], ru: LETTER[2][1], at: 'cafe' }, { ka: LETTER[3][0], ru: LETTER[3][1], at: 'home' }]

const ROWS_MORNING = ['p_wake', 'p_dress', 'p_breakfast'], ROWS_DAY = ['p_work', 'p_lunch', 'p_rest'], ROWS_EVENING = ['p_read', 'p_cook', 'p_sleep']

/* ═════════ Уроки (раздел 5.4): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Где я был ──
  () => ({ act: 0, title: 'Был дома', sub: 'ვიყავი', levels: [
    { review: true, name: 'Из «По городу»: где я сейчас', run: S.bubbleRounds({ pool: ['now_cafe', 'now_bank', 'now_bazaar', 'now_park'], n: 3, rounds: 3, listen: true }) },
    { name: 'Мультик: вчера дома', run: S.episode(EP_WAS) },
    { name: 'Три новых слова', run: S.learnRow(['gushin', 'viqavi', 'was_home']) },
    { name: 'Следы: где он был вчера', run: trail({ rounds: 3, seq: 1, verb: 'was', ru: true }) },
    { name: 'Сейчас или вчера', run: S.sortRounds({ cards: nowThen(5), zones: NOW_THEN }) },
  ], end: { big: 'გუშინ სახლში ვიყავი', text: 'Ты сказал, где был: вчера я был дома.', items: kit.items(['gushin', 'viqavi', 'was_home']) } }),

  () => { const chat = nino('пишет из Тбилиси'); return { act: 0, title: 'Где ты был?', sub: 'სად იყავი?', levels: [
    { review: true, name: 'Из «По городу»: близко или далеко', run: recall.city.where() },
    { name: 'Мультик: кот спрашивает', run: S.episode(EP_YOU_WERE) },
    { name: 'Вопрос и «сегодня»', run: S.learnRow(['iqavi', 'sad_iqavi', 'dghes']) },
    { name: 'Нино спрашивает', run: S.ninoStep(wasStep('bazaar', { guide: true }), chat) },
    { name: 'Следы без перевода', run: trail({ rounds: 3, seq: 1, verb: 'was' }) },
    { name: 'А сегодня?', run: S.ninoStep(TODAY, chat) },
  ], end: () => ({ big: 'სად იყავი?', text: 'Понимаешь вопрос «где ты был?» и отвечаешь: вчера — ვიყავი, сегодня — ვარ.', items: kit.items(['iqavi', 'sad_iqavi', 'dghes']), chat }) } },

  () => ({ act: 0, title: 'Она была', sub: 'იყო', levels: [
    { review: true, name: 'Из «Моего дня»: про меня или про Нино', run: recall.myDay.meShe() },
    { name: 'Мультик: фото Нино', run: S.episode(EP_HE_WAS) },
    { name: 'Фото Нино: подпись верная?', run: S.truthRounds({ cards: NINO_PHOTOS, rounds: 4, intro: 'Нино прислала фото: где она была. Подпись правдивая?' }) },
    { name: 'Я или она', run: S.sortRounds({ cards: meShe(5), zones: ME_SHE, fuse: true, intro: 'Кто был: я или Нино? Успей, пока горит фитиль' }) },
    { name: 'На слух: был, была, есть', run: S.bubbleRounds({ pool: ['viqavi', 'iqo', 'var', 'iqavi'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Текста нет — слушай. Динамик — ещё раз' }) },
  ], end: { big: 'ვიყავი · იყავი · იყო', text: 'Три слова о вчера: я был, ты был, он и она были.', items: kit.items(['viqavi', 'iqavi', 'iqo']) } }),

  () => { const chat = nino('пишет из Тбилиси'); return { act: 0, title: 'Пошёл', sub: 'წავედი', levels: [
    { review: true, name: 'Из «По городу»: одна поездка', run: recall.city.taxi({ rides: 1 }) },
    { name: 'Мультик: иду и пошёл', run: S.episode(EP_WENT) },
    { name: 'Следы: куда он пошёл', run: trail({ rounds: 3, seq: 1, verb: 'went', ru: true }) },
    { name: 'Подпиши: сейчас или вчера', run: S.labelLevel(['mivdivar', 'tsavedi', 'var', 'viqavi']) },
    { name: 'Куда ты пошёл?', run: S.ninoStep(wentStep('bazaar', { intro: 'Куда — и «пошёл»' }), chat) },
  ], end: () => ({ big: 'ბაზარში წავედი', text: 'Иду — მივდივარ, пошёл — წავედი.', items: kit.items(['tsavedi', 'went_bazaar']), chat }) } },

  () => { const chat = nino('пишет из Тбилиси'), chat2 = nino('пишет из Тбилиси'); return { act: 0, title: 'Пришёл', sub: 'მოვედი', levels: [
    { review: true, name: 'Из «По городу»: откуда идёшь', run: S.ninoStep(FROM_BAZAAR, chat) },
    { name: 'Мультик: туда и сюда', run: S.episode(EP_CAME) },
    { name: 'Пришёл и потом', run: S.learnRow(['movedi', 'mere', 'came_home']) },
    { name: 'Следы: пошёл, потом пришёл домой', run: trail({ rounds: 3, seq: 2, verb: 'went', ru: true }) },
    { name: 'Всё вместе', run: kit.mix([
      P.nino(plain(wasStep('park')), chat2),
      P.bubble({ pool: ['tsavedi', 'movedi', 'viqavi', 'gushin'], listen: true }),
      sortPart(() => awayHere(2), AWAY_HERE),
      recall.random(),
      sortPart(() => awayHere(2), AWAY_HERE),
    ]) },
  ], end: { big: 'был · пошёл · пришёл', text: 'Часть «Где я был» пройдена: ვიყავი, წავედი, მოვედი — и вечерний Батуми с огнями по твоему пути.', items: kit.items(['movedi', 'mere', 'came_home']) } } },

  // ── Часть II. Что я сделал ──
  () => { const chat = nino('пишет из Тбилиси'); return { act: 1, title: 'Сделал', sub: 'გავაკეთე', levels: [
    { review: true, name: 'Из «Моего дня»: утро по порядку', run: recall.myDay.order() },
    { name: 'Мультик: сделано', run: S.episode(EP_DONE) },
    { name: 'Сделал и вопрос', run: S.learnRow(['gavakete', 'gaakete', 'ra_gaakete']) },
    { name: 'Что ты делал вчера?', run: ninoSeq([
      { ...wentStep('bazaar'), ask: ASK_DID, intro: 'Вопрос новый, а ответ ты уже умеешь' },
      { ...wasStep('home'), ask: undefined, cue: 'а вечером?' },
    ], chat) },
    { name: 'Сейчас или уже было', run: S.sortRounds({ cards: doDid(DO_PAIRS, 6), zones: DO_DID }) },
  ], end: () => ({ big: 'რა გააკეთე გუშინ?', text: 'Понимаешь вопрос «что ты делал вчера?» и отвечаешь знакомым.', items: kit.items(['gavakete', 'gaakete', 'ra_gaakete']), chat }) } },

  () => ({ act: 1, title: 'Выпил и съел', sub: 'დავლიე, შევჭამე', levels: [
    { review: true, name: 'Из «Кафе и рынка»: два гостя', run: recall.cityFood.counter() },
    { name: 'Мультик: чашка пустая', run: S.episode(EP_DRANK) },
    { name: 'Штамп «сделано»', run: stamp({ rows: ['p_coffee', 'p_tea', 'p_khach'], stamps: 2 }) },
    { name: 'С -ს или без', run: S.sortRounds({ cards: sCards(['p_coffee', 'p_tea', 'p_khach'], 6), zones: sZones(['p_coffee', 'p_khach']), intro: 'Смотри на конец слова: с -ს — сейчас, без — уже сделал' }) },
    { name: 'На слух: пью или выпил', run: S.bubbleRounds({ pool: ['davlie', 'shevchame', 'vsvam', 'vcham'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Чашка полная — сейчас. Пустая, с часами — вчера' }) },
  ], end: { big: 'ყავა დავლიე', text: 'Выпил и съел — уже без -ს: ყავას ვსვამ, но ყავა დავლიე.', items: kit.items(['davlie', 'shevchame', 'p_coffee', 'p_khach']) } }),

  () => { const chat = nino('пишет из Тбилиси'); return { act: 1, title: 'Купил', sub: 'ვიყიდე', levels: [
    { review: true, name: 'Из «Кафе и рынка»: хочу или покупаю', run: recall.cityFood.wantBuy() },
    { name: 'Мультик: с рынка', run: S.episode(EP_BOUGHT) },
    { name: 'Штамп: три печати', run: stamp({ rows: ['p_bread', 'p_cheese', 'p_coffee'], stamps: 3 }) },
    { name: 'Что ты купил?', run: S.ninoStep(boughtStep('p_bread', 'პური', 'პურს', 'bread', { intro: 'Что — и «купил»' }), chat) },
    { name: 'Сколько стоило', run: recall.cityFood.price() },
  ], end: () => ({ big: 'პური ვიყიდე', text: 'ვყიდულობ — покупаю, ვიყიდე — купил. И снова без -ს.', items: kit.items(['viqide', 'iqide', 'p_bread']), chat }) } },

  () => ({ act: 1, title: 'Вчера утром', sub: 'გავიღვიძე', levels: [
    { review: true, name: 'Из «Моего дня»: поймай утро', run: S.catchLevel({ pool: ['md:wake', 'md:dress', 'md:coffee', 'md:breakfast'], rounds: 4 }) },
    { name: 'Три дела — уже вчера', run: S.learnRow(ROWS_MORNING) },
    { name: 'Штамп: утро', run: S.of('stampLevel', (s: HTMLElement, _o: null, d: () => void) => stampLevel(s, { rows: ROWS_MORNING, stamps: 3 }, () => stampLevel(s, { rows: kit.shuffle(ROWS_MORNING), stamps: 3, mode: 'pic' }, d)), null) },
    { name: 'Во сколько проснулся', run: S.handRounds({ rounds: 2, listen: true, hint: false, intro: 'Слушай, во сколько, и ставь стрелку', hours: [6, 7, 9, 10] }) },
    { name: 'Вчерашнее утро по порядку', run: S.orderLevel({ keys: ['p_wake', 'p_dress', 'p_breakfast', 'p_coffee'], who: 'Бомбора', sub: 'рассказывает про вчерашнее утро', ava: 'ბ' }) },
  ], end: { big: 'გავიღვიძე · ჩავიცვი · ვისაუზმე', text: 'Четыре утренних дела — уже в прошедшем.', items: kit.items(ROWS_MORNING) } }),

  () => { const chat = nino('пишет из Тбилиси'), chat2 = nino('спрашивает про вчера'); return { act: 1, title: 'Сначала и потом', sub: 'ჯერ… მერე…', levels: [
    { review: true, name: 'Штамп на слух', run: stamp({ rows: ['p_coffee', 'p_bread', 'p_wake'], stamps: 3, mode: 'ear' }) },
    { name: 'Сначала и потом', run: S.learnRow(['jer', 'mere']) },
    { name: 'Следы на слух: сначала, потом, потом', run: trail({ rounds: 2, seq: 3, verb: 'went', ear: true }) },
    { name: 'Всё вместе', run: kit.mix([
      P.nino(plain(boughtStep('p_cheese', 'ყველი', 'ყველს', 'cheese')), chat),
      P.of('stampLevel', stampLevel, { rows: ['p_khach', 'p_dress', 'p_breakfast'], stamps: 3, mode: 'pic' as const }),
      sortPart(() => nowThen(2), NOW_THEN, true),
      recall.random(),
    ]) },
    { name: 'Нино: три вопроса про вчера', run: ninoSeq([plain(wasStep('cafe')), plain(boughtStep('p_bread', 'პური', 'პურს', 'bread')), plain({ ...MORNING_COFFEE, pics: ['cup_empty'], slots: ['what', 'did'], need: ['ყავა', 'დავლიე'], tiles: MORNING_COFFEE.tiles.slice(2), audio: 'p_coffee', ru: 'я выпил кофе' })], chat2, 'talk') },
  ], end: () => ({ big: 'сделал · выпил · съел · купил', text: 'Часть «Что я сделал» пройдена: рассказываешь про вчера по порядку — ჯერ… მერე…', items: kit.items(['jer', 'gavakete', 'davlie', 'viqide']), chat: chat2 }) } },

  // ── Часть III. Вчерашний день ──
  () => { const chat = nino('пишет из Тбилиси'); return { act: 2, title: 'Работал и отдыхал', sub: 'ვიმუშავე, დავისვენე', levels: [
    { review: true, name: 'Из «Моего дня»: правда или нет', run: recall.myDay.truth({ pool: ['work', 'lunch', 'rest', 'home'] }) },
    { name: 'Три дела дня — уже вчера', run: S.learnRow(ROWS_DAY) },
    { name: 'Штамп: четыре печати', run: stamp({ rows: ROWS_DAY, stamps: 4 }) },
    { name: 'Когда, что, сделал', run: S.ninoStep(MORNING_COFFEE, chat) },
    { name: 'На слух: день', run: S.bubbleRounds({ pool: [...ROWS_DAY, 'p_wake', 'p_breakfast', 'davlie'], n: 3, rounds: 4, listen: true, hint: false }) },
  ], end: () => ({ big: 'ვიმუშავე · ვისადილე · დავისვენე', text: 'День целиком: утро, работа, отдых.', items: kit.items(ROWS_DAY), chat }) } },

  () => ({ act: 2, title: 'Вчера вечером', sub: 'წავიკითხე, დავიძინე', levels: [
    { review: true, name: 'Из «Моего дня»: вечер парами', run: S.pairsLevel(['md:read', 'md:cook', 'md:sleep']) },
    { name: 'Три дела вечера — уже вчера', run: S.learnRow(ROWS_EVENING) },
    { name: 'Штамп по картинкам', run: stamp({ rows: ROWS_EVENING, stamps: 4, mode: 'pic' }) },
    { name: 'С -ს или без', run: S.sortRounds({ cards: sCards(['p_read', 'p_cook', 'p_coffee', 'p_bread'], 6), zones: { l: { cap: 'сейчас', ka: '-ს' }, r: { cap: 'сделал', ka: 'გუშინ' } }, hint: false, intro: 'Книга, ужин, кофе, хлеб: с -ს — сейчас, без — уже сделал' }) },
    { name: 'Вчерашний вечер на слух', run: S.orderLevel({ keys: ['came_home', 'p_cook', 'p_read', 'p_sleep'], listen: true, who: 'Бомбора', sub: 'рассказывает про вчерашний вечер', ava: 'ბ' }) },
  ], end: { big: 'წიგნი წავიკითხე', text: 'Двенадцать дел — в прошедшем. Вечер: приготовил ужин, прочитал книгу, заснул.', items: kit.items(ROWS_EVENING) } }),

  () => { const chat = nino('пишет из Тбилиси'); return { act: 2, title: 'А ты?', sub: 'დალიე?', levels: [
    { review: true, name: 'Из «Моего дня»: про меня или про неё', run: recall.myDay.meShe({ pool: ['coffee', 'tea', 'khach', 'work'] }) },
    { name: 'Мультик: а ты?', run: S.episode(EP_YOU_DID) },
    { name: 'Штамп: спроси кота', run: stamp({ rows: ['q_dalie', 'q_shechame', 'q_tsakhvedi', 'q_mokhvedi', 'q_iqide'].slice(0, 3), stamps: 4, you: true }) },
    { name: 'Нино спрашивает тебя', run: ninoSeq([NO_TEA, YES_KHACH], chat) },
    { name: 'Я или ты', run: S.sortRounds({ cards: iYou(6), zones: I_YOU, fuse: true, hint: false, intro: 'Про себя или вопрос «ты»? Фитиль горит' }) },
    { name: 'Повторение', run: recall.random() },
  ], end: () => ({ big: 'დალიე? — დავლიე', text: 'Спрашиваешь «а ты?» и отвечаешь про себя: без ვ — ты, с ვ — я.', items: kit.items(['dalie', 'shechame', 'tsakhvedi', 'mokhvedi']), chat }) } },

  () => ({ act: 2, title: 'Письмо Нино', sub: 'читаем про вчера', levels: [
    { review: true, name: 'Следы на слух', run: trail({ rounds: 2, seq: 2, verb: 'went', ear: true }) },
    { name: 'Письмо Нино', run: S.readLevel({ title: 'Письмо из Тбилиси', text: LETTER, qs: LETTER_QS }) },
    { name: 'Путь Нино по письму', run: trail({ rounds: 1, seq: 3, text: LETTER_PATH }) },
    { name: 'Пары: делаю — сделал', run: S.pairsLevel(['pair_davlie', 'pair_shevchame', 'pair_viqide', 'pair_tsavedi']) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'письмо прочитано', text: 'Ты прочитал рассказ про вчера без перевода и прошёл по нему в городе.', items: LETTER.slice(0, 3).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: игры на слух, потом Нино спрашивает по-грузински вразнобой; разбор правилами ──
  (ctx) => {
    kit.talkGame({
      title: 'Что ты делал вчера?', sub: ctx.sub, who: 'вернулась из Тбилиси и спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true,
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

/* ═════════ Финал (раздел 5.6) ═════════ */
const FINAL_PRE: Level[] = [
  { name: 'Следы только на слух', run: trail({ rounds: 2, seq: 3, verb: 'mix', ear: true }) },
  { name: 'Штамп на слух и на время', run: stamp({ rows: ['p_coffee', 'p_khach', 'p_bread', 'p_work', 'p_read', 'p_sleep'], stamps: 4, mode: 'ear', fuse: 22000 }) },
]
const CAN = ['скажу, где был', 'расскажу, куда ходил и когда пришёл', 'скажу, что сделал, выпил, съел, купил', 'спрошу «а ты?»']
// шесть своих вопросов и два случайных из финалов «По городу» и «Кафе и рынка» (скопированы оттуда вместе с записями)
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: '', ru: 'Скажи: «Вчера я работал, потом отдохнул»', answer: ['გუშინ', 'ვიმუშავე', 'მერე', 'დავისვენე'], traps: ['ვმუშაობ', 'ვისვენებ'] },
])
const CITY_QS = talkQs([
  { ka: 'სად ხარ?', ru: 'где ты?', audio: 'city:sad_khar', answer: ['კაფეში', 'ვარ'], traps: ['კაფე', 'სადგურზე', 'სადგურში', 'არის'] },
  { ka: 'საიდან მოდიხარ?', ru: 'откуда идёшь?', audio: 'city:q_come', answer: ['ბაზრიდან', 'მოვდივარ'], traps: ['ბაზარიდან', 'სახლიდან', 'სახლდან', 'მივდივარ'] },
], { 'კაფეში ვარ': ['სადგურზე ვარ', 'სადგურში ვარ'], 'ბაზრიდან მოვდივარ': ['სახლიდან მოვდივარ'] })
const FOOD_QS = talkQs([
  { ka: 'რა გინდათ?', ru: 'что хотите?', audio: 'city:q_want', answer: ['ყავა', 'მინდა'], traps: ['ყავას', 'ვსვამ', 'ხაჭაპური'] },
  { ka: 'ბაზარში რას ყიდულობ?', ru: 'что покупаешь на рынке?', audio: 'city:q_buy', answer: ['პურს', 'ვყიდულობ'], traps: ['პური', 'ყველს', 'მინდა'] },
], { 'ყავა მინდა': ['ხაჭაპური მინდა'], 'პურს ვყიდულობ': ['ყველს ვყიდულობ', 'პური მინდა'] })
export const TALK_QS = [...OWN_QS, ...CITY_QS, ...FOOD_QS]
function finalQs(): TalkQ[] {
  // случайные вопросы меняются по дням (как колода повторения): в один день «Ещё раз» даёт те же
  let day = 0
  try { const d = String((window as any).__lkDate ?? new Date().toISOString().slice(0, 10)); day = [...d].reduce((s, c) => s + c.charCodeAt(0), 0) } catch { /* нет окна */ }
  return [...OWN_QS, CITY_QS[day % 2], FOOD_QS[(day >> 1) % 2]]
}
const PAST_I = ['ვიყავი', 'წავედი', 'მოვედი', 'გავაკეთე', 'დავლიე', 'შევჭამე', 'ვიყიდე', 'ვიმუშავე', 'დავისვენე', 'წავიკითხე']
const DID_I = ['დავლიე', 'შევჭამე', 'ვიყიდე', 'წავიკითხე']
const NO_S: Record<string, string> = { 'ყავას': 'ყავა', 'პურს': 'პური', 'წიგნს': 'წიგნი' }
const PRESENT_TO_PAST: Record<string, [string, string]> = { 'ვარ': ['ვიყავი', 'where'], 'მივდივარ': ['წავედი', 'went'], 'ვსვამ': ['დავლიე', 'drank'], 'ვყიდულობ': ['ვიყიდე', 'bought'], 'ვმუშაობ': ['ვიმუშავე', 'day'], 'ვისვენებ': ['დავისვენე', 'day'] }
const YOU_TO_I: Record<string, string> = { 'იყავი': 'ვიყავი', 'დალიე': 'დავლიე', 'წახვედი': 'წავედი', 'იყიდე': 'ვიყიდე' }
const RULES: ReviewRules = {
  verbs: [...PAST_I, ...Object.keys(PRESENT_TO_PAST), ...Object.keys(YOU_TO_I), 'მოვდივარ', 'მინდა', 'არის'],
  verbsHint: 'Не хватает слова-действия: был, пошёл, выпил, купил…',
  ru: { 'გუშინ': 'вчера', 'მერე': 'потом', 'სახლში': 'дома', 'ბაზარში': 'на рынок', 'ვიყავი': 'я был', 'წავედი': 'я пошёл', 'დავლიე': 'я выпил', 'ვიყიდე': 'я купил', 'წავიკითხე': 'я прочитал',
    'ვიმუშავე': 'я работал', 'დავისვენე': 'я отдохнул', 'ყავა': 'кофе', 'ჩაი': 'чай', 'პური': 'хлеб', 'წიგნი': 'книгу', 'კი': 'да', 'არა': 'нет', 'ვარ': 'я есть', 'კაფეში': 'в кафе', 'სადგურზე': 'на вокзале',
    'ბაზრიდან': 'с рынка', 'სახლიდან': 'из дома', 'მოვდივარ': 'иду сюда', 'მინდა': 'хочу', 'ვყიდულობ': 'покупаю', 'პურს': 'хлеб', 'ყველს': 'сыр', 'ხაჭაპური': 'хачапури', 'ვსვამ': 'пью', 'ყავას': 'кофе', 'მივდივარ': 'иду' },
  fix: {
    'სახლი': ['სახლში', `Где был — с окончанием: ${ka('სახლში')}`, 'where'],
    'კაფე': ['კაფეში', `Где — с окончанием: ${ka('კაფეში')}`, 'city'],
    'სადგურში': ['სადგურზე', `Вокзал — «на»: ${ka('სადგურზე')}`, 'city'],
    'ბაზარიდან': ['ბაზრიდან', `${ka('ბაზარი')} сжимается: ${ka('ბაზრიდან')}`, 'city'],
    'სახლდან': ['სახლიდან', `Из дома — ${ka('სახლიდან')}`, 'city'],
  },
  topics: { where: '«Был дома» и «Где ты был?»', went: '«Пошёл» и «Пришёл»', drank: '«Выпил и съел»', bought: '«Купил»', day: '«Работал и отдыхал»', you: '«А ты?»', city: 'модуль «По городу»' },
  praise: 'Ты рассказал про вчера без ошибок.',
  checks: [
    // сделал — вещь как в словаре: ყავას დავლიე → ყავა დავლიე, პურს ვიყიდე → პური ვიყიდე
    (words, out, fixes, topics) => {
      if (!words.some((w) => DID_I.includes(w))) return
      words.forEach((w, i) => { if (NO_S[w]) { out[i] = `<s>${w}</s> <ins>${NO_S[w]}</ins>`; fixes.push(`Сделал — вещь как в словаре: ${ka(NO_S[w])}`); topics.add(w === 'პურს' ? 'bought' : 'drank') } })
    },
    // «вчера» + «сейчас»: გუშინ … ვარ → ვიყავი
    (words, out, fixes, topics) => {
      if (!words.includes('გუშინ')) return
      words.forEach((w, i) => { const p = PRESENT_TO_PAST[w]; if (p) { out[i] = `<s>${w}</s> <ins>${p[0]}</ins>`; fixes.push(`Вчера — уже было: ${ka(p[0])}`); topics.add(p[1]) } })
    },
    // ответ формой «ты»: დალიე → დავლიე
    (words, out, fixes, topics) => {
      words.forEach((w, i) => { const me = YOU_TO_I[w]; if (me) { out[i] = `<s>${w}</s> <ins>${me}</ins>`; fixes.push(`${ka(w)} — «ты», так спрашивают. Про себя — ${ka(me)}`); topics.add('you') } })
    },
  ],
}
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'სახლი': 'дом', 'იყავი': 'ты был', 'წახვედი': 'ты пошёл', 'იყიდე': 'ты купил', 'დალიე': 'ты выпил', 'ვმუშაობ': 'я работаю', 'ვისვენებ': 'я отдыхаю',
  'კაფე': 'кафе', 'სადგურში': 'на вокзале', 'არის': 'он, она есть', 'ბაზარიდან': 'с рынка', 'სახლდან': 'из дома' } }, TALK_QS)

/** Сколько слов и фраз добавляет каждый урок в копилку (план: 40; в уроке 12 — не больше четырёх новых). */
const ADDS: number[] = [3, 3, 2, 2, 3, 3, 4, 4, 3, 2, 3, 4, 4, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
