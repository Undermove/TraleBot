// Модуль «Нравится» (like-taste) — раздел 8 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: Нино открыла маленькую лавку подарков. Бомбора помогает за прилавком: кому что нравится, кому что нужно,
// кто что забыл. Главное правило модуля — «главный тот, кому»: «мне» спрятано в самом слове (მომწონს, მჭირდება, მახსოვს),
// и одна буква меняет «мне» на «тебе» и «ему». Мультики показывают это без терминов.
// Грузинский — копией из таблицы 17.4 плана и репозитория (material.json рядом); ⚑ — составные фразы (список в data.ts).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { ShowcaseOpts, TasteOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const showcaseLevel = MECHANICS.showcaseLevel(kit), tasteLevel = MECHANICS.tasteLevel(kit)
const showcase = (o: ShowcaseOpts): Step => S.of('showcaseLevel', showcaseLevel, o)
const taste = (o: TasteOpts): Step => S.of('tasteLevel', tasteLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
Object.assign(kit.CAP, { like: 'нравится', need: 'нужно', rem: 'помню', no: 'не' })
const nino = (sub = 'за прилавком') => kit.chatEl('Нино', sub)

/* ═════════ Мультики-правила (раздел 8.3): ученик сам двигает сюжет, буква меняется на глазах ═════════ */
const EP_I_LIKE: EpisodeDef = {
  title: 'Часы на полке', cat: { x: 86 }, props: [{ id: 'watch', ic: 'watch', x: 56, y: 10, w: 56 }, { id: 'sand', ic: 'sand', x: 58, y: 20, w: 64, off: true }],
  async run(a) {
    a.at(24)
    await a.tap('watch', 'Бомбора увидел на полке часы. Нажми на них')
    a.mood('cheer'); a.pose('jump')
    a.say('მომწონს ეს საათი', 'p_saati'); a.word('მომწონს ეს საათი', 'мне нравятся эти часы', 'p_saati'); await a.wait(1800)
    a.hush(); a.pose('rest'); a.word('მომწონს', 'мне нравится', 'momtsons')
    a.note(`Главные тут — часы: это они нравятся. А Бомбора — тот, кому. «Мне» уже сидит в слове: ${ka('მ')}.`); await a.wait(3600); a.unnote()
    a.gone('watch'); a.show('sand'); a.cat('happy', 'tilt'); a.mood('think')
    await a.prefix({ add: 'არ', to: 'არ მომწონს', toRu: 'мне не нравится', toA: 'ar_momtsons', space: true, drag: 'Кот принёс песок. Бомборе он не нравится — поставь «не»',
      choice: ['არ', 'ძალიან'], why: { 'ძალიან': `${ka('ძალიან')} — «очень». А песок Бомборе не нравится` } })
    await a.wait(900)
    a.gone('sand'); a.show('watch'); a.mood('cheer'); a.word('მომწონს', 'мне нравится', 'momtsons')
    await a.prefix({ add: 'ძალიან', to: 'ძალიან მომწონს', toRu: 'мне очень нравится', toA: 'dzalian', space: true, drag: 'А часы — очень! Поставь «очень»', choice: ['ძალიან', 'არ'] })
    a.pose('jump'); await a.wait(1600)
  },
}
const EP_YOU_LIKE: EpisodeDef = {
  title: 'А тебе?', cat: { x: 80 }, props: [{ id: 'green', ic: 'green', x: 56, y: 14, w: 50 }],
  async run(a) {
    a.at(22); a.word('მომწონს', 'мне нравится', 'momtsons'); await a.wait(900)
    a.cat('happy', 'tilt'); a.catSay('მოგწონს?', 'mogtsons_q'); await a.wait(1500)
    await a.swapAt(2, 'გ', { hint: `Кот спрашивает Бомбору — «тебе». Поменяй ${ka('მ')} на ${ka('გ')}`, to: 'მოგწონს', toRu: 'тебе нравится', toA: 'mogtsons', choice: ['გ', 'ს'],
      why: { 'ს': `${ka('ს')} — «ему». Кот говорит с Бомборой: «тебе» — ${ka('გ')}` } })
    a.catHush()
    await a.tap('green', 'Бомбора отвечает. Нажми на клубок')
    a.mood('cheer'); a.say('ძალიან მომწონს', 'dzalian'); a.word('ძალიან მომწონს', 'мне очень нравится', 'dzalian')
    a.note(`Кому — буква в слове: ${ka('მ')} — мне, ${ka('გ')} — тебе.`); await a.wait(3200); a.unnote()
    a.word('რა მოგწონს?', 'что тебе нравится?', 'ra_mogtsons')
    a.note(`${ka('რა')} — что. Так спрашивает Нино.`); await a.wait(2600)
  },
}
const EP_WHO_LIKES: EpisodeDef = {
  title: 'Коту нравится', cat: { x: 84 }, props: [{ id: 'fish', ic: 'fish', x: 58, y: 18, w: 56 }],
  async run(a) {
    a.at(22); a.word('მომწონს', 'мне нравится', 'momtsons'); await a.wait(900)
    await a.tap('fish', 'Дай коту рыбу'); a.cat('cheer', 'hop')
    await a.swapAt(2, 'ს', { hint: `Рыба нравится коту — «ему». Поменяй ${ka('მ')} на ${ka('ს')}`, to: 'მოსწონს', toRu: 'ему нравится', toA: 'mostsons', choice: ['ს', 'გ'],
      why: { 'გ': `${ka('გ')} — «тебе», так спрашивают. Про кота — ${ka('ს')}` } })
    a.note(`${ka('მ')} — мне, ${ka('გ')} — тебе, ${ka('ს')} — ему и ей.`); await a.wait(3400); a.unnote()
    a.word('კატას თევზი მოსწონს', 'коту нравится рыба', 'katas_tevzi'); await a.wait(2400)
  },
}
const EP_NINO_LIKES: EpisodeDef = {
  title: 'Нино нравится', cat: { x: 86 }, props: [{ id: 'green', ic: 'green', x: 58, y: 16, w: 50 }],
  async run(a) {
    a.at(22)
    await a.tap('green', 'Нино берёт зелёный клубок. Нажми на него')
    a.word('ნინო', 'Нино'); await a.wait(700)
    await a.join('ს', `Кому нравится? Нино. «Кому» — прилепи ${ka('ს')} к имени`, { to: 'ნინოს', toRu: 'Нино (кому)', toA: 'ninos' })
    a.word('ნინოს მოსწონს', 'Нино нравится', 'ninos_mostsons'); await a.wait(1800)
    a.note(`Кому — с ${ka('ს')} на конце: ${ka('ნინოს')}, ${ka('კატას')}. А слово — ${ka('მოსწონს')}, как «ему».`); await a.wait(3600); a.unnote()
    a.cat('cheer', 'hop'); a.word('კატას თევზი მოსწონს', 'коту нравится рыба', 'katas_tevzi')
    a.note(`А рыба — без ${ka('ს')}: ${ka('თევზი')}. Главная тут рыба: это она нравится.`); await a.wait(3400)
  },
}
const EP_LIKED: EpisodeDef = {
  title: 'Понравилось', cat: { x: 86 }, props: [{ id: 'khach', ic: 'khach', x: 56, y: 14, w: 60 }],
  async run(a) {
    a.at(24); a.word('მომწონს', 'мне нравится', 'momtsons'); await a.wait(900)
    await a.tap('khach', 'Нино испекла хачапури. Дай Бомборе попробовать')
    a.gone('khach'); a.mood('chewing'); await a.wait(1200); a.mood('sated')
    await a.swap({ hint: 'Уже попробовал. Нажми на слово — оно станет «понравилось»', to: 'მომეწონა', toRu: 'мне понравилось', toA: 'momewona' })
    a.say('მომეწონა', 'momewona')
    a.note(`Попробовал — ${ka('მომეწონა')}. «Мне» — та же ${ka('მ')} в начале.`); await a.wait(3200); a.unnote()
    a.cat('happy', 'tilt'); a.catSay('მოგეწონა?', 'mogewona'); await a.wait(1600); a.catHush()
    a.note(`Кот спрашивает: ${ka('მოგეწონა?')} — тебе понравилось? Опять ${ka('გ')} — «тебе».`); await a.wait(3400)
  },
}
const EP_NEED: EpisodeDef = {
  title: 'Дождь', cat: { x: 86 }, props: [{ id: 'umb', ic: 'umbrella', x: 62, y: 16, w: 56 }],
  async run(a) {
    a.at(22); a.mood('think'); a.say('ქოლგა მჭირდება', 'p_qolga'); a.word('ქოლგა მჭირდება', 'мне нужен зонт', 'p_qolga'); await a.wait(1600)
    await a.tap('umb', 'Идёт дождь. Дай Бомборе зонт'); a.mood('cheer')
    a.word('მჭირდება', 'мне нужно', 'mchirdeba')
    a.note(`Главный — зонт: это он нужен. «Мне» — опять ${ka('მ')}, только в самом начале.`); await a.wait(3200); a.unnote()
    a.cat('happy', 'tilt'); a.catSay('?')
    await a.swapAt(0, 'გ', { hint: `Бомбора спрашивает кота: «тебе нужно?» Поменяй ${ka('მ')} на ${ka('გ')}`, to: 'გჭირდება', toRu: 'тебе нужно', toA: 'gchirdeba', choice: ['გ', 'ს'] })
    await a.swapAt(0, 'ს', { hint: `Что нужно коту? Про него — ${ka('ს')}`, to: 'სჭირდება', toRu: 'ему нужно', toA: 'schirdeba', choice: ['ს', 'მ'],
      why: { 'მ': `${ka('მ')} — «мне». Про кота — ${ka('ს')}` } })
    a.catHush(); a.word('რა სჭირდება მას?', 'что ему нужно?', 'ra_schirdeba')
    a.note(`Нужно — тот же порядок: ${ka('მ')} — мне, ${ka('გ')} — тебе, ${ka('ს')} — ему.`); await a.wait(3600)
  },
}
const EP_REMEMBER: EpisodeDef = {
  title: 'Тот день', cat: { x: 86 }, props: [{ id: 'photo', ic: 'day_photo', x: 56, y: 14, w: 66 }],
  async run(a) {
    a.at(22)
    await a.tap('photo', 'Нино нашла фото с моря. Нажми на него'); a.mood('cheer')
    a.say('მე კარგად მახსოვს ის დღე', 'p_dghe'); a.word('მე კარგად მახსოვს ის დღე', 'я хорошо помню тот день', 'p_dghe'); await a.wait(2200)
    a.hush(); a.word('მახსოვს', 'я помню', 'makhsovs')
    a.note(`«Помню» устроено так же: «мне» — ${ka('მ')} в начале.`); await a.wait(2800); a.unnote()
    await a.swapAt(0, 'გ', { hint: `Бомбора спрашивает Нино: «помнишь?» Поменяй ${ka('მ')} на ${ka('გ')}`, to: 'გახსოვს', toRu: 'ты помнишь', toA: 'gakhsovs', choice: ['გ', 'ს'] })
    a.cat('happy', 'tilt'); a.catSay('?'); await a.wait(600)
    a.word('გახსოვს', 'ты помнишь', 'gakhsovs')
    await a.cut({ hint: 'А кот помнит? Про него буквы в начале нет — смахни её', to: 'ახსოვს', toRu: 'он помнит', toA: 'akhsovs' })
    a.catHush()
    a.note(`${ka('მახსოვს')} — я, ${ka('გახსოვს')} — ты, ${ka('ახსოვს')} — он.`); await a.wait(3600)
  },
}
const EP_FORGOT: EpisodeDef = {
  title: 'Где ключ?', cat: { x: 86 }, props: [{ id: 'key', ic: 'key', x: 70, y: 22, w: 44, off: true }],
  async run(a) {
    a.at(22); a.mood('think'); a.pose('point')
    a.say('გასაღები დამავიწყდა', 'p_gasaghebi'); a.word('გასაღები დამავიწყდა', 'я забыл ключ', 'p_gasaghebi'); await a.wait(2000)
    a.hush(); a.pose('rest'); a.word('დამავიწყდა', 'я забыл', 'damavitsqda')
    a.note(`Главный — ключ: это он «забылся». «Мне» — ${ka('მ')} сразу после ${ka('და')}.`); await a.wait(3200); a.unnote()
    a.cat('cheer', 'hop'); a.show('key')
    await a.swapAt(2, 'გ', { hint: `Кот принёс ключ: «ты забыл!» Поменяй ${ka('მ')} на ${ka('გ')}`, to: 'დაგავიწყდა', toRu: 'ты забыл', toA: 'dagavitsqda', choice: ['გ', 'ს'] })
    await a.cutAt(2, `А «он забыл» — вовсе без буквы. Убери ${ka('გ')}`, { to: 'დაავიწყდა', toRu: 'он забыл', toA: 'daavitsqda' })
    a.note(`${ka('დამავიწყდა')} — я, ${ka('დაგავიწყდა')} — ты, ${ka('დაავიწყდა')} — он.`); await a.wait(3600)
  },
}
const EP_DONT_FORGET: EpisodeDef = {
  title: 'Не забудь!', cat: { x: 86 }, props: [{ id: 'pass', ic: 'passport', x: 58, y: 16, w: 52 }],
  async run(a) {
    a.at(22); a.word('დაგავიწყდა', 'ты забыл', 'dagavitsqda'); await a.wait(900)
    await a.tap('pass', 'Завтра поездка. Положи паспорт на видное место')
    await a.swap({ hint: 'Нино просит заранее. Нажми на слово — оно станет «не забудь!»', to: 'არ დაგავიწყდეს!', toRu: 'не забудь!', toA: 'ar_dagavitsqdes' })
    a.note(`Просьба — ${ka('არ დაგავიწყდეს!')}`); await a.wait(2600); a.unnote()
    a.mood('cheer'); a.pose('wave'); a.say('არ დამავიწყდება', 'ar_damavitsqdeba'); a.word('არ დამავიწყდება', 'не забуду', 'ar_damavitsqdeba')
    a.note(`Бомбора обещает: ${ka('არ დამავიწყდება')} — не забуду. И тут «мне» — ${ka('მ')}.`); await a.wait(3400)
  },
}

/* ═════════ Переписка с Нино ═════════ */
const LIKE_STEP: NinoStepDef = {
  ask: ['რა მოგწონს?', 'что тебе нравится?', 'ra_mogtsons'], pics: ['like_this'], slots: ['what', 'like'], need: ['ეს', 'მომწონს'],
  tiles: [['ეს', 'what'], ['მომწონს', 'like'], ['მოგწონს', 'like'], ['მოსწონს', 'like']],
  bad: { 'მოგწონს': `${ka('მოგწონს')} — «тебе», так спрашивают. Про себя — ${ka('მ')}: ${ka('მომწონს')}`, 'მოსწონს': `${ka('მოსწონს')} — «ему». Про себя — ${ka('მომწონს')}` },
  audio: 'es_momtsons', ru: 'мне это нравится' }
const NEED_STEP: NinoStepDef = {
  ask: ['რა გჭირდება?', 'что тебе нужно?', 'ra_gchirdeba'], pics: ['umbrella'], slots: ['what', 'need'], need: ['ქოლგა', 'მჭირდება'],
  tiles: [['ქოლგა', 'what'], ['მჭირდება', 'need'], ['გჭირდება', 'need'], ['სჭირდება', 'need']],
  bad: { 'გჭირდება': `${ka('გჭირდება')} — «тебе нужно», так спрашивают. Про себя — ${ka('მჭირდება')}`, 'სჭირდება': `${ka('სჭირდება')} — «ему нужно». Про себя — ${ka('მჭირდება')}` },
  audio: 'p_qolga', ru: 'мне нужен зонт' }
const REM_STEP: NinoStepDef = {
  ask: ['გახსოვს?', 'помнишь?', 'gakhsovs'], pics: ['norem_me'], slots: ['no', 'rem'], need: ['არ', 'მახსოვს'],
  tiles: [['არ', 'no'], ['მახსოვს', 'rem'], ['გახსოვს', 'rem'], ['ახსოვს', 'rem']],
  bad: { 'გახსოვს': `${ka('გახსოვს')} — «ты помнишь», так спрашивают. Про себя — ${ka('მახსოვს')}`, 'ახსოვს': `${ka('ახსოვს')} — «он помнит». Про себя — ${ka('მახსოვს')}` },
  audio: 'ar_makhsovs', ru: 'не помню' }
const plain = (s: NinoStepDef): NinoStepDef => ({ ...s, plain: true, intro: undefined, guide: undefined })

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
// мне / ему: по букве в слове
const WHO_ZONES = { l: { cap: 'мне', ka: 'მომწონს' }, r: { cap: 'ему, ей', ka: 'მოსწონს' } }
const whoCards = (n: number): SortCard[] => many(['p_saati', 'p_bindi', 'p_qvisha', 'p_modeli', 'katas_tevzi', 'ninos_mostsons', 'p_musika'], n).map((k) => {
  const me = W(k).ka.includes('მომწონს')
  return { ic: String(W(k).ic), frame: W(k).ka, ru: '', side: me ? 'l' : 'r', audio: k,
    why: me ? `${ka('მომწონს')} — с ${ka('მ')}: мне` : `${ka('მოსწონს')} — с ${ka('ს')}: ему, ей` }
})
// нравится / нужно
const LN_ZONES = { l: { cap: 'нравится', ka: 'მომწონს' }, r: { cap: 'нужно', ka: 'მჭირდება' } }
const lnCards = (n: number): SortCard[] => many(['p_saati', 'p_modeli', 'p_bindi', 'p_kalaki', 'p_shakari', 'p_qolga', 'p_puli', 'p_dro', 'p_ekimi'], n).map((k) => {
  const like = W(k).ka.includes('მომწონს')
  return { ic: String(W(k).ic), frame: W(k).ka, ru: '', side: like ? 'l' : 'r', audio: k,
    why: like ? `${ka('მომწონს')} — нравится` : `${ka('მჭირდება')} — нужно` }
})
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }, fuse = false): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse, hint: false, lbl }, d), { mech: 'sortRounds' })
const showPart = (o: Omit<ShowcaseOpts, 'lbl' | 'rounds'> & { rounds?: number }): Part => P.of('showcaseLevel', showcaseLevel, { rounds: 2, ...o })
const tastePart = (o: Omit<TasteOpts, 'lbl' | 'cards'> & { cards?: number }): Part => P.of('tasteLevel', tasteLevel, { cards: 2, ...o })

/* ═════════ Записка Нино (урок 14) ═════════ */
const NOTE: [string, string, string][] = ['note1', 'note2', 'note3', 'note4', 'note5', 'note6'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k])
const NOTE_QS: [string, boolean][] = [['Нино нужен сахар', true], ['Коту нравится сыр', false], ['Нино больше нравится красный', false], ['Нино забыла ключ', true]]

/* ═════════ «Пишу сам» и разбор ═════════ */
const ME_FORM: Record<string, string> = { 'მოსწონს': 'მომწონს', 'მოგწონს': 'მომწონს', 'სჭირდება': 'მჭირდება', 'გჭირდება': 'მჭირდება', 'ახსოვს': 'მახსოვს', 'გახსოვს': 'მახსოვს', 'დაგავიწყდა': 'დამავიწყდა', 'დაავიწყდა': 'დამავიწყდა' }
const HE_FORM: Record<string, string> = { 'მომწონს': 'მოსწონს', 'მოგწონს': 'მოსწონს', 'მჭირდება': 'სჭირდება', 'გჭირდება': 'სჭირდება', 'მახსოვს': 'ახსოვს', 'გახსოვს': 'ახსოვს' }
const HE_VERB = ['მოსწონს', 'სჭირდება', 'ახსოვს', 'უყვარს']
const NAMES: Record<string, string> = { 'ნინო': 'ნინოს', 'კატა': 'კატას' }
const RULES: ReviewRules = {
  verbs: ['მომწონს', 'მოგწონს', 'მოსწონს', 'მომეწონა', 'მოგეწონა', 'მოეწონა', 'მჭირდება', 'გჭირდება', 'სჭირდება', 'მაინტერესებს', 'მახსოვს', 'გახსოვს', 'ახსოვს',
    'დამავიწყდა', 'დაგავიწყდა', 'დაავიწყდა', 'მავიწყდება', 'დამავიწყდება', 'მიყვარს', 'უყვარს'],
  verbsHint: 'Не хватает главного слова: нравится, нужно, помню, забыл…',
  ru: { 'მომწონს': 'мне нравится', 'მოგწონს': 'тебе нравится', 'მოსწონს': 'ему нравится', 'მომეწონა': 'мне понравилось', 'მჭირდება': 'мне нужно', 'გჭირდება': 'тебе нужно', 'სჭირდება': 'ему нужно',
    'მაინტერესებს': 'мне интересно', 'მახსოვს': 'я помню', 'ახსოვს': 'он помнит', 'დამავიწყდა': 'я забыл', 'დამავიწყდება': 'забуду', 'მიყვარს': 'я люблю', 'უყვარს': 'он любит',
    'ეს': 'это', 'არ': 'не', 'ძალიან': 'очень', 'უფრო': 'больше', 'ნინოს': 'Нино (кому)', 'კატას': 'коту', 'მას': 'ему', 'მე': 'мне', 'თევზი': 'рыба', 'ყველი': 'сыр', 'ბინდი': 'сумерки',
    'ქვიშა': 'песок', 'მწვანე': 'зелёный', 'წითელი': 'красный', 'საათი': 'часы', 'ქალაქი': 'город', 'ფილმი': 'фильм', 'მუსიკა': 'музыка', 'შაქარი': 'сахар', 'ქოლგა': 'зонт', 'ფული': 'деньги',
    'დრო': 'время', 'ექიმი': 'врач', 'დახმარება': 'помощь', 'გასაღები': 'ключ', 'მისამართი': 'адрес', 'სახელი': 'имя', 'კარგად': 'хорошо', 'დღე': 'день', 'ის': 'тот' },
  fix: {
    'თევზს': ['თევზი', `Рыба — главная, она и нравится: ${ka('თევზი')}, без ${ka('ს')}`, 'what'],
  },
  topics: { he: '«Коту нравится»', name: '«Нино нравится»', me: '«Мне нравится»', what: '«Главный тот, кому»' },
  praise: 'Ты рассказал, что тебе нравится и что нужно, — без ошибок.',
  soft: true,
  checks: [
    // «Нино / коту / ему» + форма «мне» → форма «ему»
    (words, out, fixes, topics) => {
      if (!words.some((w) => ['ნინოს', 'კატას', 'მას'].includes(w))) return
      words.forEach((w, i) => { const t = HE_FORM[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Это про него или неё: ${ka(t)}`); topics.add('he') } })
    },
    // «нравится Нино» без ს: ნინო → ნინოს
    (words, out, fixes, topics) => {
      if (!words.some((w) => HE_VERB.includes(w))) return
      words.forEach((w, i) => { const t = NAMES[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Кому — с ${ka('ს')}: ${ka(t)}`); topics.add('name') } })
    },
    // «я» + форма «ему, тебе» → «мне»
    (words, out, fixes, topics) => {
      if (!words.includes('მე')) return
      words.forEach((w, i) => { const t = ME_FORM[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Про себя — с ${ka('მ')}: ${ka(t)}`); topics.add('me') } })
    },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
export const WRITES: Record<string, WriteOpts> = {
  like: {
    topic: 'Что тебе нравится?', ask: 'ra_mogtsons', pics: ['watch', 'dusk', 'sand'], min: 2,
    need: [{ label: 'есть მომწონს', hasAny: ['მომწონს'] }],
    rules: rules(['ბინდი მომწონს', 'ქვიშა არ მომწონს']),
    bank: ['მომწონს', 'არ', 'ძალიან', 'ეს', 'ბინდი', 'ქვიშა', 'მწვანე', 'საათი'],
  },
  need: {
    topic: 'Что тебе нужно?', ask: 'ra_gchirdeba', pics: ['umbrella', 'money', 'hourglass'], min: 3,
    need: [{ label: 'есть მჭირდება', hasAny: ['მჭირდება'] }],
    rules: rules(['ქოლგა მჭირდება', 'ფული მჭირდება', 'დრო მჭირდება']),
    bank: ['მჭირდება', 'ქოლგა', 'ფული', 'დრო', 'შაქარი', 'ექიმი', 'დახმარება'], fold: true,
  },
  rem: {
    topic: 'Что ты помнишь и что забыл?', ask: { ka: DATA.WORDS.gakhsovs.ka, ru: 'помнишь?', a: 'gakhsovs' }, pics: ['day_photo', 'key', 'envelope'], min: 4,
    need: [{ label: 'есть მახსოვს', hasAny: ['მახსოვს'] }, { label: 'есть დამავიწყდა', hasAny: ['დამავიწყდა'] }],
    rules: rules(['მე კარგად მახსოვს ის დღე', 'სახელი არ მახსოვს', 'გასაღები დამავიწყდა', 'მისამართი დამავიწყდა']),
  },
  final: {
    topic: 'Расскажи Нино о своих вкусах', ask: { ka: DATA.PHRASES.q_ra_mogtsons.ka, ru: DATA.PHRASES.q_ra_mogtsons.ru, a: 'ra_mogtsons' }, pics: ['like_me', 'need_me', 'forgot_me'], min: 4,
    need: [{ label: 'есть მომწონს', hasAny: ['მომწონს'] }, { label: 'есть მჭირდება', hasAny: ['მჭირდება'] }, { label: 'помню или забыл', hasAny: ['მახსოვს', 'დამავიწყდა'] }],
    rules: rules(['ბინდი მომწონს', 'შაქარი მჭირდება', 'სახელი არ მახსოვს', 'გასაღები დამავიწყდა']),
  },
}

/* ═════════ Уроки (раздел 8.4): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Мне нравится ──
  () => ({ act: 0, title: 'Мне нравится', sub: 'მომწონს', levels: [
    { review: true, name: 'Из «В детстве»: любил и люблю', run: recall.use('before-child.shutterLevel', { rounds: 1, side: 'both', sets: ['love'] }) },
    { name: 'Мультик: часы на полке', run: S.episode(EP_I_LIKE) },
    { name: 'Три новых слова', run: S.learnRow(['momtsons', 'ar_momtsons', 'dzalian']) },
    { name: 'Свайп вкусов', run: taste({ cards: 5, who: 'me', hint: true }) },
    { name: 'На слух: нравится или нет', run: S.bubbleRounds({ pool: ['momtsons', 'ar_momtsons', 'dzalian'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'ძალიან მომწონს', text: 'Мне нравится — მომწონს. «Мне» сидит в самом слове.', items: kit.items(['momtsons', 'ar_momtsons', 'dzalian']) } }),

  () => { const chat = nino(); return { act: 0, title: 'А тебе?', sub: 'მოგწონს?', levels: [
    { review: true, name: 'Из «Еды в городе»: прилавок', run: recall.cityFood.counter() },
    { name: 'Мультик: а тебе?', run: S.episode(EP_YOU_LIKE) },
    { name: 'Тебе и что', run: S.learnRow(['mogtsons', 'ra_mogtsons']) },
    { name: 'История «В лавке»', run: S.storyListen(STORY.shop, 1, STORY_QS.shop[1]!) },
    { name: 'Нино спрашивает', run: S.ninoStep({ ...LIKE_STEP, guide: true }, chat) },
  ], end: () => ({ big: 'რა მოგწონს?', text: 'Мне — მომწონს, тебе — მოგწონს. Понимаешь вопрос Нино.', items: kit.items(['mogtsons', 'ra_mogtsons']), chat }) } },

  () => ({ act: 0, title: 'Ему нравится', sub: 'მოსწონს', levels: [
    { review: true, name: 'На слух: мне или тебе', run: S.bubbleRounds({ pool: ['momtsons', 'mogtsons', 'ar_momtsons'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Мультик: коту нравится', run: S.episode(EP_WHO_LIKES) },
    { name: 'Ему нравится', run: S.learnRow(['mostsons', 'ar_mostsons']) },
    { name: 'Кот пробует: поставь печать', run: taste({ cards: 5, who: 'cat', hint: true }) },
    { name: 'Мне или ему', run: S.sortRounds({ cards: whoCards(4), zones: WHO_ZONES, intro: 'Смотри на букву в слове: მ — мне, ს — ему' }) },
  ], end: { big: 'მოსწონს', text: 'Мне — მომწონს, тебе — მოგწონს, ему и ей — მოსწონს.', items: kit.items(['mostsons', 'ar_mostsons']) } }),

  () => ({ act: 0, title: 'Нино нравится', sub: 'ნინოს მოსწონს', levels: [
    { review: true, name: 'Из «Моего дня»: про меня или про Нино', run: recall.myDay.meShe() },
    { name: 'Мультик: Нино нравится', run: S.episode(EP_NINO_LIKES) },
    { name: 'Нино и кот', run: S.learnRow(['ninos_mostsons', 'katas_tevzi']) },
    { name: 'Витрина: кому что нравится', run: showcase({ buyers: 3, who: ['me', 'he'], verb: 'like', hint: true }) },
    { name: 'Пишу сам: что тебе нравится', run: S.writeLevel(WRITES.like) },
  ], end: { big: 'ნინოს მოსწონს', text: 'Кому — с ს: ნინოს, კატას. И две свои фразы.', items: kit.items(['ninos_mostsons', 'katas_tevzi']) } }),

  () => { const chat = nino(); return { act: 0, title: 'Понравилось', sub: 'მომეწონა', levels: [
    { review: true, name: 'Из «В детстве»: фотоальбом', run: recall.use('before-child.albumLevel', { rounds: 1, mode: 'text', who: 'mix' }) },
    { name: 'Мультик: понравилось', run: S.episode(EP_LIKED) },
    { name: 'Попробовал: понравилось или нет', run: taste({ cards: 5, who: 'me', past: true }) },
    { name: 'История «Вечером в городе»', run: S.storyListen(STORY.evening, 2, STORY_QS.evening[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      P.nino(plain(LIKE_STEP), chat),
      sortPart(() => whoCards(2), WHO_ZONES, true),
      P.bubble({ pool: ['momewona', 'ar_momewona', 'mogewona'], listen: true }),
      recall.random(),
    ]) },
  ], end: () => ({ big: 'მომეწონა', text: 'Часть «Мне нравится» пройдена: нравится, не нравится, понравилось — про себя, про тебя и про Нино.', items: kit.items(['momewona', 'mogewona']), chat }) } },

  // ── Часть II. Мне нужно ──
  () => ({ act: 1, title: 'Мне нужно', sub: 'მჭირდება', levels: [
    { review: true, name: 'Свайп вкусов', run: taste({ cards: 3, who: 'me' }) },
    { name: 'Мультик: дождь', run: S.episode(EP_NEED) },
    { name: 'Нужно и зонт', run: S.learnRow(['mchirdeba', 'p_qolga']) },
    { name: 'Витрина: что мне нужно', run: showcase({ buyers: 2, who: ['me'], verb: 'need', hint: true }) },
    { name: 'На слух: что нужно', run: S.bubbleRounds({ pool: ['p_shakari', 'p_qolga', 'p_puli', 'p_dro'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'ქოლგა მჭირდება', text: 'Мне нужно — მჭირდება. Опять «мне» в самом слове.', items: kit.items(['mchirdeba', 'p_qolga']) } }),

  () => ({ act: 1, title: 'Тебе нужно?', sub: 'რა გჭირდება?', levels: [
    { review: true, name: 'Из «У врача»: забота', run: recall.use('plans-doctor.careLevel', { rounds: 1, parts: 6 }) },
    { name: 'Тебе, ему и вопрос', run: S.learnRow(['gchirdeba', 'schirdeba', 'ra_gchirdeba']) },
    { name: 'Витрина: кому что нужно', run: showcase({ buyers: 2, who: ['me', 'you', 'he'], verb: 'need', hint: true }) },
    { name: 'История «Что тебе нужно?»', run: S.storyListen(STORY.need, 3, STORY_QS.need[3]!) },
    { name: 'Подпиши картинки', run: S.labelLevel(['p_shakari', 'p_qolga', 'p_dro']) },
  ], end: { big: 'რა გჭირდება?', text: 'Мне — მჭირდება, тебе — გჭირდება, ему — სჭირდება.', items: kit.items(['gchirdeba', 'schirdeba', 'ra_gchirdeba']) } }),

  () => { const chat = nino(); return { act: 1, title: 'Нравится или нужно', sub: 'მომწონს · მჭირდება', levels: [
    { review: true, name: 'Витрина', run: showcase({ buyers: 2, who: ['me', 'you'], verb: 'need', rounds: 2 }) },
    { name: 'Помощь, врач, деньги', run: S.learnRow(['p_dakhmareba', 'p_ekimi', 'p_puli']) },
    { name: 'Нравится или нужно', run: S.sortRounds({ cards: lnCards(5), zones: LN_ZONES, intro: 'Нравится — влево, нужно — вправо' }) },
    { name: 'Что тебе нужно?', run: S.ninoStep({ ...NEED_STEP, guide: true }, chat) },
    { name: 'Поймай нужное слово', run: S.catchLevel({ pool: ['momtsons', 'mchirdeba', 'mogtsons', 'gchirdeba'], rounds: 4 }) },
  ], end: () => ({ big: 'დახმარება მჭირდება', text: 'Нравится — მომწონს, нужно — მჭირდება.', items: kit.items(['p_dakhmareba', 'p_ekimi', 'p_puli']), chat }) } },

  () => ({ act: 1, title: 'Мне интересно', sub: 'მაინტერესებს', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Интересно', run: S.learnRow(['maintseresebs', 'p_ar_maintseresebs']) },
    { name: 'Свайп: Бомбора и кот', run: taste({ cards: 6, who: 'mix' }) },
    { name: 'История «Бомбора простыл»', run: S.storyListen(STORY.sick, 4, STORY_QS.sick[4]!) },
    { name: 'Пишу сам: что тебе нужно', run: S.writeLevel(WRITES.need) },
  ], end: { big: 'მაინტერესებს', text: 'Мне интересно — მაინტერესებს. И три свои фразы про «нужно».', items: kit.items(['maintseresebs']) } }),

  // урок 10 — финал части II: игры, потом мини-разговор из трёх вопросов
  (ctx) => {
    const chat = nino()
    kit.talkGame({
      title: 'Что тебе нужно?', sub: ctx.sub, who: 'спрашивает за прилавком', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Витрина на слух', run: showcase({ buyers: 3, who: ['me', 'you', 'he'], verb: 'mix', ear: true, rounds: 5 }) },
        { name: 'Всё вместе', run: kit.mix([
          P.nino(plain(NEED_STEP), chat),
          sortPart(() => lnCards(2), LN_ZONES, true),
          tastePart({ who: 'mix' }),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Помню и забыл ──
  () => { const chat = nino(); return { act: 2, title: 'Помню', sub: 'მახსოვს', levels: [
    { review: true, name: 'На слух: мне, тебе, ему', run: S.bubbleRounds({ pool: ['mchirdeba', 'gchirdeba', 'schirdeba'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Мультик: тот день', run: S.episode(EP_REMEMBER) },
    { name: 'Помню, помнишь, помнит', run: S.learnRow(['makhsovs', 'gakhsovs', 'akhsovs']) },
    { name: 'Помнишь?', run: S.ninoStep({ ...REM_STEP, guide: true }, chat) },
    { name: 'Пары: что помню', run: S.pairsLevel(['p_dghe', 'p_sakheli', 'ar_makhsovs', 'makhsovs']) },
  ], end: () => ({ big: 'მე კარგად მახსოვს ის დღე', text: 'Я помню — მახსოვს, ты помнишь — გახსოვს, он помнит — ახსოვს.', items: kit.items(['makhsovs', 'gakhsovs', 'akhsovs']), chat }) } },

  () => ({ act: 2, title: 'Забыл', sub: 'დამავიწყდა', levels: [
    { review: true, name: 'Из «Завтра»: лента времени', run: recall.plansTomorrow.timeline() },
    { name: 'Мультик: где ключ?', run: S.episode(EP_FORGOT) },
    { name: 'Забыл и ключ', run: S.learnRow(['damavitsqda', 'dagavitsqda', 'p_gasaghebi']) },
    { name: 'История «Что ты забыл?»', run: S.storyListen(STORY.forgot, 5, STORY_QS.forgot[5]!) },
    { name: 'На слух: кто забыл', run: S.bubbleRounds({ pool: ['damavitsqda', 'dagavitsqda', 'daavitsqda'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'გასაღები დამავიწყდა', text: 'Я забыл — დამავიწყდა, ты забыл — დაგავიწყდა.', items: kit.items(['damavitsqda', 'dagavitsqda', 'p_gasaghebi']) } }),

  () => ({ act: 2, title: 'Не забудь!', sub: 'არ დაგავიწყდეს!', levels: [
    { review: true, name: 'Свайп вкусов', run: taste({ cards: 3, who: 'mix' }) },
    { name: 'Мультик: не забудь!', run: S.episode(EP_DONT_FORGET) },
    { name: 'Не забудь и не забуду', run: S.learnRow(['ar_dagavitsqdes', 'ar_damavitsqdeba']) },
    { name: 'Витрина: забытые вещи', run: showcase({ buyers: 3, who: ['me', 'you', 'he'], verb: 'mix', forgot: true, rounds: 6 }) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['ar_dagavitsqdes', 'ar_damavitsqdeba', 'damavitsqda', 'makhsovs'], rounds: 4 }) },
  ], end: { big: 'არ დამავიწყდება', text: 'Не забудь! — არ დაგავიწყდეს! Не забуду — არ დამავიწყდება.', items: kit.items(['ar_dagavitsqdes', 'ar_damavitsqdeba']) } }),

  () => ({ act: 2, title: 'Записка Нино', sub: 'читаем записку', levels: [
    { review: true, name: 'На слух: помню', run: S.bubbleRounds({ pool: ['makhsovs', 'gakhsovs', 'akhsovs'], n: 3, rounds: 3, listen: true, hint: false }) },
    { name: 'Записка Нино', run: S.readLevel({ title: 'Записка на прилавке', text: NOTE, qs: NOTE_QS }) },
    { name: 'Пишу сам: помню и забыл', run: S.writeLevel(WRITES.rem) },
    { name: 'Пары: что забыл', run: S.pairsLevel(['p_gasaghebi', 'p_misamarti', 'p_pasporti', 'p_dghe']) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'записка прочитана', text: 'Ты прочитал записку Нино без перевода и написал свою.', items: NOTE.slice(0, 3).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: игры на слух, история, «Пишу сам», потом Нино спрашивает по-грузински вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Что тебе нравится?', sub: ctx.sub, who: 'спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Витрина: всё вперемешку на слух', run: showcase({ buyers: 3, who: ['me', 'you', 'he'], verb: 'mix', forgot: true, ear: true, rounds: 6 }) },
  { name: 'Свайп на время', run: taste({ cards: 6, who: 'mix', fuse: true }) },
  { name: 'История «Что тебе нравится?»', run: S.storyListen(STORY.talk, 5, STORY_QS.talk[5]!) },
  { name: 'Пишу сам: расскажи Нино', run: S.writeLevel(WRITES.final) },
]
const CAN = ['скажу, что мне нравится и что нет', 'спрошу, что нравится тебе, и скажу про Нино и кота', 'скажу, что мне нужно', 'скажу, что помню и что забыл']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
const ALSO: Record<string, string[]> = {
  'არ მომეწონა': ['არ მომწონს'],
}
const MID_QS = talkQs([
  { ka: 'რა მოგწონს?', ru: 'что тебе нравится?', audio: 'ra_mogtsons', answer: ['ეს', 'მომწონს'], traps: ['მოგწონს', 'მოსწონს'] },
  { ka: 'რა გჭირდება?', ru: 'что тебе нужно?', audio: 'ra_gchirdeba', answer: ['ფული', 'მჭირდება'], traps: ['გჭირდება', 'სჭირდება'] },
  { ka: 'მოგეწონა?', ru: 'тебе понравилось?', audio: 'mogewona', answer: ['არ', 'მომეწონა'], traps: ['მოგეწონა', 'მომწონს'] },
], ALSO)
const OWN_QS = talkQs(DATA.QUESTIONS, ALSO)
// вопрос из «В детстве» (его запись): мостик «любил — люблю»
const CHILD_QS = talkQs([
  { ka: 'რა გიყვარდა?', ru: 'что ты любил?', audio: 'before-child:ra_giqvarda', answer: ['ზღვა', 'მიყვარდა'], traps: ['მიყვარს', 'უყვარდა'] },
])
export const TALK_QS = [...MID_QS, ...OWN_QS, ...CHILD_QS]
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'მოგეწონა': 'тебе понравилось', 'გახსოვს': 'ты помнишь', 'დაგავიწყდა': 'ты забыл', 'დაავიწყდა': 'он забыл', 'ზღვა': 'море', 'მიყვარდა': 'я любил', 'უყვარდა': 'он любил' } }, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS, ...CHILD_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 8.4: 28). */
export const ADDS: number[] = [3, 2, 2, 2, 2, 2, 3, 3, 1, 0, 3, 3, 2, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
