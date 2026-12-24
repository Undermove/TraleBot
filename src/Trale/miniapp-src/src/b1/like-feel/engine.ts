// Модуль «Как ты?» (like-feel) — раздел 9 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: Бомборе то холодно, то жарко, то хочется пить и спать. Ученик понимает, что с ним, и заботится:
// укрывает пледом, открывает окно, даёт воды (cozyLevel), отвечает по-доброму (kindLevel). Комната обрастает уютом.
// Главное правило без терминов: «мне» — с მ (მცივა), «тебе» — с გ (გცივა?), «ему» — сам по себе или с ს (სცივა).
// Грузинский — копией из таблицы 17.5 плана и репозитория (material.json рядом).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { CozyOpts, KindOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const cozyLevel = MECHANICS.cozyLevel(kit), kindLevel = MECHANICS.kindLevel(kit)
const cozy = (o: CozyOpts): Step => S.of('cozyLevel', cozyLevel, o)
const kind = (o: KindOpts): Step => S.of('kindLevel', kindLevel, o)
const cozyPart = (o: Omit<CozyOpts, 'lbl'>): Part => P.of('cozyLevel', cozyLevel, o)
const kindPart = (o: Omit<KindOpts, 'lbl'>): Part => P.of('kindLevel', kindLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ Что уже знакомо к уроку ═════════ */
const FEEL_1 = ['tsiva', 'mtsiva', 'dzalian_mtsiva']
const FEEL_2 = [...FEEL_1, 'tsota_mtsiva']
const FEEL_3 = [...FEEL_2, 'tskhela', 'mtskhela', 'p_here_hot']
const FEEL_5 = [...FEEL_3, 'dzalian_mtskhela']
const FEEL_6 = [...FEEL_5, 'mshia']
const FEEL_7 = [...FEEL_6, 'mtsquria']
const FEEL_8 = [...FEEL_7, 'davighale', 'medzineba', 'p_want_sleep']
const FEEL_9 = [...FEEL_8, 'meshinia']
const FEEL_ALL = [...FEEL_9, 'dzalian_mshia']

/* ═════════ Мультики-правила: ученик сам двигает сюжет, слово меняется на глазах ═════════ */
const EP_COLD: EpisodeDef = {
  title: 'За окном снег', cat: { x: 86 }, props: [{ id: 'win', ic: 'out_cold', x: 56, y: 8, w: 62 }, { id: 'blanket', ic: 'blanket', x: 58, y: 18, w: 54, off: true }],
  async run(a) {
    a.at(24); a.mood('happy')
    await a.tap('win', 'Бомбора смотрит в окно. Нажми на окно')
    a.word('ცივა', 'холодно', 'tsiva'); await a.wait(1400)
    a.note(`${ka('ცივა')} — холодно. Просто холодно: на улице, везде.`); await a.wait(2600); a.unnote()
    a.mood('think'); a.pose('rest')
    await a.prefix({ add: 'მ', to: 'მცივა', toRu: 'мне холодно', toA: 'mtsiva', drag: `А Бомборе самому холодно! Прилепи ${ka('მ')} — «мне»` })
    a.note(`${ka('მ')} впереди — «мне»: ${ka('მცივა')} — мне холодно.`); await a.wait(3000); a.unnote()
    a.cat('happy'); a.show('blanket')
    await a.tap('blanket', 'Кот принёс плед. Укрой Бомбору')
    a.gone('blanket'); a.mood('cheer'); a.pose('jump')
    a.word('ძალიან მცივა', 'мне очень холодно', 'dzalian_mtsiva'); await a.wait(1200)
    a.note(`${ka('ძალიან')} — очень. Было очень холодно — теперь тепло.`); await a.wait(2600)
  },
}
const EP_HUNGRY: EpisodeDef = {
  title: 'Кто голоден?', cat: { x: 86 }, props: [{ id: 'fridge', ic: 'fridge', x: 56, y: 8, w: 56 }, { id: 'food', ic: 'sandwich', x: 58, y: 16, w: 52, off: true }],
  async run(a) {
    a.at(24); a.mood('hungry')
    a.word('მშია', 'я голоден', 'mshia'); await a.wait(1400)
    a.note(`${ka('მშია')} — я голоден. Снова ${ka('მ')} впереди — «мне».`); await a.wait(2600); a.unnote()
    a.cat('happy'); a.mood('think')
    await a.swapAt(0, 'გ', { to: 'გშია?', toRu: 'ты голоден?', toA: 'gshia', choice: ['გ', 'ვ'], hint: `Спроси кота: «ты голоден?» Поменяй ${ka('მ')} на «тебе»`,
      why: { 'ვ': `${ka('ვ')} тут не нужна. «Мне» — ${ka('მ')}, «тебе» — ${ka('გ')}` } })
    a.note(`${ka('გ')} впереди — «тебе»: ${ka('გშია?')} — ты голоден?`); await a.wait(2800); a.unnote()
    a.catSay('შია', 'shia'); await a.wait(1200)
    a.word('შია', 'он голоден', 'shia')
    a.note(`Про кота — без буквы: ${ka('შია')}. ${ka('მ')} — мне, ${ka('გ')} — тебе.`); await a.wait(3000); a.unnote(); a.catHush()
    a.show('food')
    await a.tap('fridge', 'Открой холодильник — там бутерброд')
    a.gone('fridge'); a.mood('chewing'); a.cat('happy')
    a.word('თუ მშიერი ხარ, ჭამე', 'если голоден — поешь', 'p_if_hungry'); await a.wait(2200)
  },
}
const EP_GLAD: EpisodeDef = {
  title: 'Кто рад?', cat: { x: 86 }, props: [{ id: 'gift', ic: 'rainbow', x: 56, y: 10, w: 58 }],
  async run(a) {
    a.at(24); a.mood('cheer'); a.pose('wave')
    a.word('მიხარია', 'я рад', 'mikharia'); await a.wait(1400)
    a.note(`${ka('მიხარია')} — я рад. «Мне радостно»: снова ${ka('მ')}.`); await a.wait(2600); a.unnote()
    await a.tap('gift', 'Над комнатой радуга. Нажми на неё')
    a.pose('rest')
    await a.swapAt(0, 'გ', { to: 'გიხარია', toRu: 'ты рад', toA: 'gikharia', choice: ['გ', 'ს'], hint: `А ты рад? Поменяй ${ka('მ')} на «тебе»`,
      why: { 'ს': `«Тебе» — ${ka('გ')}` } })
    a.cat('cheer'); await a.wait(800)
    await a.swapAt(0, 'უ', { len: 2, to: 'უხარია', toRu: 'он рад', toA: 'ukharia', choice: ['უ', 'მ'], hint: `Кот тоже рад! Про него — ${ka('უ')} впереди`,
      why: { 'მ': `${ka('მ')} — это «мне». Про кота — ${ka('უ')}` } })
    a.note(`${ka('მიხარია')} — я рад, ${ka('გიხარია')} — ты рад, ${ka('უხარია')} — он рад.`); await a.wait(3600); a.unnote()
    a.mood('cheer'); a.pose('jump')
    a.word('მიხარია შენი დანახვა', 'рад тебя видеть', 'p_glad_see'); await a.wait(2000)
  },
}

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const HOTCOLD_ZONES = { l: { cap: 'холодно', ka: 'მცივა' }, r: { cap: 'жарко', ka: 'მცხელა' } }
const COLD_KEYS = ['tsiva', 'mtsiva', 'tsota_mtsiva', 'dzalian_mtsiva'], HOT_KEYS = ['tskhela', 'mtskhela', 'p_here_hot', 'dzalian_mtskhela']
const hotColdCards = (n: number, hot = HOT_KEYS.slice(0, 3)): SortCard[] => many([...COLD_KEYS, ...hot], n).map((k) => {
  const w = W(k), cold = COLD_KEYS.includes(k)
  return { ic: String(w.ic ?? k), frame: w.ka, ru: '', side: cold ? 'l' : 'r', audio: k, why: `${ka(w.ka)} — ${w.ru}` }
})
// кому: мне (მ) или ему (про Бомбору говорит кот)
const WHO_ZONES = { l: { cap: 'мне', ka: 'მცივა' }, r: { cap: 'ему', ka: 'სცივა' } }
const WHO_PAIRS: [string, 'l' | 'r'][] = [['mtsiva', 'l'], ['stsiva', 'r'], ['mshia', 'l'], ['shia', 'r'], ['meshinia', 'l'], ['eshinia', 'r'], ['medzineba', 'l'], ['edzineba', 'r']]
const whoCards = (n: number, upto = 8): SortCard[] => many(WHO_PAIRS.slice(0, upto), n).map(([k, side]) => {
  const w = W(k)
  return { frame: w.ka, ru: '', side, audio: k, why: side === 'l' ? `${ka(w.ka)} — ${w.ru}: с ${ka('მ')}, «мне»` : `${ka(w.ka)} — ${w.ru}: про него` }
})
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }, fuse = false): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ Записка Нино (урок 14) ═════════ */
const NOTE: [string, string, string][] = ['note1', 'note2', 'note3', 'note4', 'note5', 'note6', 'note7'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, String(DATA.PHRASES[k].a)])
const NOTE_QS: [string, boolean][] = [['Нино спрашивает, как дела у Бомборы', true], ['Нино просит открыть окно', false], ['Если Бомбора голоден, пусть поест', true], ['Нино просит не волноваться', true]]

/* ═════════ «Пишу сам» и разбор ═════════ */
// «мне» / «тебе» / «ему»: ключи слов (тексты — из данных, ни одной формы от себя)
const TRIO: [string, string | null, string | null][] = [
  ['mtsiva', 'gtsiva', 'stsiva'], ['mtskhela', null, 'stskhela'], ['mshia', 'gshia', 'shia'], ['mtsquria', 'gtsquria', 'stsquria'],
  ['medzineba', 'gedzineba', 'edzineba'], ['meshinia', null, 'eshinia'], ['mikharia', 'gikharia', 'ukharia'],
]
const kaOf = (k: string | null) => (k ? W(k).ka.replace(/\?$/, '') : '')
const ME_FORMS = TRIO.map(([m]) => kaOf(m))
const ME_OF: Record<string, string> = {}, HE_OF: Record<string, string> = {}
for (const [m, y, h] of TRIO) {
  for (const x of [y, h]) if (x) ME_OF[kaOf(x)] = kaOf(m)
  for (const x of [m, y]) if (x && h) HE_OF[kaOf(x)] = kaOf(h)
}
const CARE = ['ჭამე', 'დალიე', 'დაისვენე', 'ჩაიცვი', 'დაიძინე', 'ინერვიულო', 'გააღე', 'დახურე']
const RU: Record<string, string> = {}
for (const w of [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)]) {
  const parts = w.ka.replace(/[.,!?]/g, '').split(' ')
  if (parts.length === 1) RU[parts[0]] = w.ru
}
Object.assign(RU, { 'მე': 'я', 'მას': 'ему', 'ძალიან': 'очень', 'ცოტა': 'немного', 'კი': 'да', 'თუ': 'если', 'ხარ': 'ты (есть)', 'ვარ': 'я (есть)', 'მშიერი': 'голодный', 'წყალი': 'воды', 'ფანჯარა': 'окно',
  'ქურთუკი': 'куртку', 'ჩაი': 'чай', 'გინდა': 'хочешь', 'მინდა': 'хочу', 'დავიძინო': 'лечь спать', 'არ': 'не', 'ყველაფერი': 'всё', 'კარგად': 'хорошо', 'იქნება': 'будет', 'ცუდად': 'плохо',
  'აქ': 'здесь', 'ყოველთვის': 'всегда', 'თავი': 'голова', 'მტკივა': 'болит', 'როგორ': 'как', 'შენი': 'тебя', 'დანახვა': 'видеть', 'დაიღალე': 'устал', 'ინერვიულო': 'волнуйся' })
const RULES: ReviewRules = {
  verbs: [...Object.keys(RU).filter((w) => w !== 'მე' && w !== 'მას' && w !== 'ძალიან' && w !== 'ცოტა' && w !== 'თუ')],
  verbsHint: 'Не хватает главного слова: холодно, хочу пить, устал…',
  ru: RU,
  topics: { me: '«Мне холодно» (урок 1)', he: '«Ему холодно» (урок 2)', you: '«Тебе холодно?» (урок 2)' },
  praise: 'Ты рассказал, как ты, без ошибок.',
  soft: true,
  checks: [
    // «мне» — с მ, не с ვ: вместо ვ… → მ…
    (words, out, fixes, topics) => {
      words.forEach((w, j) => {
        const t = 'მ' + w.slice(1)
        if (w[0] === 'ვ' && ME_FORMS.includes(t)) { out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`«Мне» — с ${ka('მ')}, не с ${ka('ვ')}: ${ka(t)}`); topics.add('me') }
      })
    },
    // მე + «тебе / ему» → «мне»; მე ცივა → მე მცივა
    (words, out, fixes, topics) => {
      if (!words.includes('მე')) return
      words.forEach((w, j) => {
        if (out[j] !== w) return
        const t = ME_OF[w] ?? (w === W('tsiva').ka ? W('mtsiva').ka : w === W('tskhela').ka ? W('mtskhela').ka : '')
        if (t) { out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Про себя — с ${ka('მ')}: ${ka(t)}`); topics.add('me') }
      })
    },
    // მას + «мне / тебе» → «ему»
    (words, out, fixes, topics) => {
      if (!words.includes('მას')) return
      words.forEach((w, j) => {
        const t = HE_OF[w]
        if (t && out[j] === w) { out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Про него — ${ka(t)}`); topics.add('he') }
      })
    },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
/** Разбор финалов: «მწყურია.» — уже полный ответ на «გწყურია?», одно слово-состояние не считаем недоговорённым. */
export function feelReview(text: string, qs?: TalkQ[]): HTMLElement[] {
  const cards = kit.review(text, TALK_RULES, qs)
  let fixed = 0
  for (const c of cards) {
    if (!c.classList.contains('unk')) continue
    const w = (c.querySelector('.src')?.textContent ?? '').replace(/[.!?]/g, '').trim()
    if (w.includes(' ') || !RULES.verbs!.includes(w)) continue
    c.classList.replace('unk', 'ok'); const n = c.querySelector('.note'); if (n) n.textContent = 'Всё верно.'; fixed++
  }
  const sum = cards[0]?.querySelector('span')
  if (fixed && sum) sum.textContent = (sum.textContent ?? '').replace(/^[^.]*\./, `${cards.filter((c) => c.classList.contains('ok')).length} из ${cards.length - 1} без ошибок.`)
  return cards
}
// образцы — без запятых: на клавиатуре набора их нет, разбор их и не требует
export const WRITES: Record<string, WriteOpts> = {
  how: {
    topic: 'Как ты сейчас?', ask: 'rogor_khar', pics: ['f_well', 'f_chilly'], min: 2,
    need: [{ label: 'про себя: კარგად, ცუდად, слово с მ', hasAny: ['კარგად', 'ცუდად', ...ME_FORMS], count: 2 }],
    rules: rules(['კარგად ვარ', 'ცოტა მცივა']),
    bank: ['კარგად', 'ცუდად', 'ვარ', 'ცოტა', 'ძალიან', 'მცივა', 'მცხელა'],
  },
  feel: {
    topic: 'Как ты и как кот?', ask: 'rogor_khar', pics: ['f_thirsty', 'f_scared', 'cat'], min: 3,
    need: [{ label: 'про себя: слово с მ', hasAny: ME_FORMS, count: 2 }, { label: 'про кота: ему', hasAny: Object.values(HE_OF) }],
    rules: rules(['ძალიან მშია', 'მე მწყურია', 'მას ეშინია']),
    bank: ['მე', 'მას', 'ძალიან', 'მშია', 'მწყურია', 'მეძინება', 'შია', 'ეშინია', 'ეძინება'], fold: true,
  },
  note: {
    topic: 'Напиши записку Бомборе', ask: 'rogor_khar', pics: ['f_tired', 'sandwich', 'water'], min: 4,
    need: [{ label: 'спроси: როგორ ხარ', hasAny: ['როგორ'] }, { label: 'совет: поешь, выпей, отдохни…', hasAny: CARE, count: 2 }],
    rules: rules(['როგორ ხარ', 'თუ მშიერი ხარ ჭამე', 'წყალი დალიე', 'ყველაფერი კარგად იქნება']),
    bank: ['როგორ', 'ხარ', 'თუ', 'მშიერი', 'ჭამე', 'წყალი', 'დალიე', 'დაისვენე', 'ყველაფერი', 'კარგად', 'იქნება'], fold: true,
  },
  final: {
    topic: 'Расскажи Нино, как ты', ask: 'rogor_khar', pics: ['f_tired', 'f_hungry', 'f_sleepy'], min: 4,
    need: [{ label: 'про себя: слова с მ', hasAny: [...ME_FORMS, 'მომბეზრდა', 'მეზარება', 'მეცინება'], count: 2 }, { label: 'устал или плохо', hasAny: ['დავიღალე', 'ცუდად'] }],
    rules: rules(['ცოტა დავიღალე', 'მე მშია', 'ძალიან მეძინება', 'მინდა დავიძინო']),
  },
}

/* ═════════ Уроки: три части по пять ═════════ */
const nino = (sub = 'спрашивает, как ты') => kit.chatEl('Нино', sub)
const fromTaste = (o: Record<string, unknown>) => recall.use('like-taste.tasteLevel', o)

const PLAN: LessonFactory[] = [
  // ── Часть I. Мне холодно ──
  () => ({ act: 0, title: 'Холодно', sub: 'ცივა · მცივა', levels: [
    { review: true, name: 'Из «Нравится»: что тебе нравится', run: fromTaste({ cards: 3, who: 'me' }) },
    { name: 'Мультик: за окном снег', run: S.episode(EP_COLD) },
    { name: 'Позаботься о Бомборе', run: cozy({ needs: 2, who: 'me', pool: ['tsiva', 'mtsiva', 'dzalian_mtsiva'], hint: true }) },
    { name: 'Холодно на слух', run: S.bubbleRounds({ pool: ['tsiva', 'mtsiva', 'dzalian_mtsiva', 'p_jacket'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'მცივა', text: 'Холодно — ცივა, мне холодно — მცივა. Бомбора согрелся.', items: kit.items(['tsiva', 'mtsiva', 'dzalian_mtsiva', 'p_jacket']) } }),

  () => ({ act: 0, title: 'Тебе холодно?', sub: 'გცივა? · სცივა', levels: [
    { review: true, name: 'Позаботься: повтори', run: cozy({ needs: 2, who: 'me', pool: FEEL_1 }) },
    { name: 'Тебе, ему, немного', run: S.learnRow(['gtsiva', 'stsiva', 'tsota_mtsiva', 'p_close']) },
    { name: 'История «Зимний вечер»', run: S.storyListen(STORY.winter, 1, STORY_QS.winter[1]!) },
    { name: 'Бомбора спрашивает тебя', run: cozy({ needs: 3, who: 'you', pool: ['mtsiva'], hint: true }) },
  ], end: { big: 'გცივა? — ცოტა მცივა', text: 'Тебе холодно? — გცივა? Ему холодно — სცივა. Мне — с მ.', items: kit.items(['gtsiva', 'stsiva', 'tsota_mtsiva', 'p_close']) } }),

  () => ({ act: 0, title: 'Жарко', sub: 'ცხელა · მცხელა', levels: [
    { review: true, name: 'Из «Просьб»: сделай, пожалуйста', run: recall.plansRequests.do() },
    { name: 'Жарко', run: S.learnRow(['tskhela', 'mtskhela', 'p_here_hot', 'p_open']) },
    { name: 'Позаботься: холодно или жарко', run: cozy({ needs: 3, who: 'me', pool: FEEL_3, hint: true }) },
    { name: 'Холодно или жарко', run: S.sortRounds({ cards: hotColdCards(5), zones: HOTCOLD_ZONES, intro: 'Холодно — влево, жарко — вправо' }) },
  ], end: { big: 'აქ ძალიან ცხელა', text: 'Жарко — ცხელა, мне жарко — მცხელა. Окно открыли.', items: kit.items(['tskhela', 'mtskhela', 'p_here_hot', 'p_open']) } }),

  () => ({ act: 0, title: 'Как ты?', sub: 'როგორ ხარ?', levels: [
    { review: true, name: 'Холодно или жарко: повтори', run: S.sortRounds({ cards: hotColdCards(4), zones: HOTCOLD_ZONES, intro: 'Холодно — влево, жарко — вправо' }) },
    { name: 'Как ты?', run: S.learnRow(['rogor_khar', 'kargad_var', 'tsudad_var', 'p_yes_thanks']) },
    { name: 'Ответь по-доброму', run: kind({ rounds: 4, mode: 'pick', pool: ['mtsiva', 'dzalian_mtsiva', 'tsiva', 'mtskhela', 'p_here_hot'], hint: true }) },
    { name: 'Пишу сам: как ты?', run: S.writeLevel(WRITES.how) },
  ], end: { big: 'როგორ ხარ? — კარგად ვარ', text: 'Как ты? — როგორ ხარ? Хорошо — კარგად ვარ, плохо — ცუდად ვარ.', items: kit.items(['rogor_khar', 'kargad_var', 'tsudad_var', 'p_yes_thanks']) } }),

  () => { const chat = nino(); return { act: 0, title: 'Мне холодно, мне жарко', sub: 'финал части', levels: [
    { review: true, name: 'Позаботься на слух', run: cozy({ needs: 3, who: 'me', ear: true, pool: FEEL_5 }) },
    { name: 'Ответь по-доброму', run: kind({ rounds: 3, mode: 'pick', pool: ['mtsiva', 'mtskhela', 'p_here_hot', 'tsiva'] }) },
    { name: 'История «Жаркий день»', run: S.storyListen(STORY.hot, 2, STORY_QS.hot[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      cozyPart({ needs: 1, who: 'he', pool: ['mtsiva', 'mtskhela'] }),
      sortPart(() => hotColdCards(2, HOT_KEYS), HOTCOLD_ZONES, true),
      recall.random(),
    ]) },
  ], end: () => ({ big: 'ძალიან მცხელა', text: 'Часть «Мне холодно» пройдена: скажешь, холодно тебе или жарко, и спросишь «как ты?».', items: kit.items(['stskhela', 'dzalian_mtskhela']), chat }) } },

  // ── Часть II. Хочу пить, хочу есть ──
  () => ({ act: 1, title: 'Хочу есть', sub: 'მშია · გშია?', levels: [
    { review: true, name: 'Из «У врача»: что болит', run: recall.use('plans-doctor.careLevel', { rounds: 2, who: 'me' }) },
    { name: 'Мультик: кто голоден?', run: S.episode(EP_HUNGRY) },
    { name: 'Позаботься о Бомборе', run: cozy({ needs: 3, who: 'me', pool: FEEL_6, hint: true }) },
    { name: 'Мне или ему', run: S.sortRounds({ cards: whoCards(4, 4), zones: WHO_ZONES, intro: 'Мне — с მ, влево. Ему — вправо' }) },
  ], end: { big: 'მშია', text: 'Я голоден — მშია, ты голоден? — გშია?, он голоден — შია.', items: kit.items(['mshia', 'gshia', 'shia', 'p_if_hungry']) } }),

  () => ({ act: 1, title: 'Хочу пить', sub: 'მწყურია', levels: [
    { review: true, name: 'Позаботься: повтори', run: cozy({ needs: 2, who: 'mix', pool: FEEL_6 }) },
    { name: 'Хочу пить', run: S.learnRow(['mtsquria', 'gtsquria', 'p_water_q', 'p_drink']) },
    { name: 'Ответь по-доброму', run: kind({ rounds: 4, mode: 'pick', pool: ['mshia', 'mtsquria', 'mtsiva', 'mtskhela'], hint: true }) },
    { name: 'История «Голодный вечер»', run: S.storyListen(STORY.hungry, 3, STORY_QS.hungry[3]!) },
  ], end: { big: 'წყალი დალიე', text: 'Хочу пить — მწყურია. Хочешь воды? — წყალი გინდა?', items: kit.items(['mtsquria', 'gtsquria', 'p_water_q', 'p_drink']) } }),

  () => ({ act: 1, title: 'Устал, хочу спать', sub: 'დავიღალე · მეძინება', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Устал и хочу спать', run: S.learnRow(['davighale', 'p_if_tired', 'medzineba', 'p_want_sleep']) },
    { name: 'Собери добрый ответ', run: kind({ rounds: 3, mode: 'build', pool: ['davighale', 'mshia', 'mtsquria'], hint: true }) },
    { name: 'Позаботься о Бомборе', run: cozy({ needs: 4, who: 'me', pool: FEEL_8 }) },
  ], end: { big: 'მეძინება', text: 'Устал — დავიღალე, хочу спать — მეძინება, მინდა დავიძინო.', items: kit.items(['davighale', 'p_if_tired', 'medzineba', 'p_want_sleep']) } }),

  () => ({ act: 1, title: 'Ему страшно', sub: 'მეშინია · ეშინია', levels: [
    { review: true, name: 'Мне или ему: повтори', run: S.sortRounds({ cards: whoCards(4, 4), zones: WHO_ZONES, intro: 'Мне — с მ, влево. Ему — вправо' }) },
    { name: 'Позаботься: кот подсказывает', run: cozy({ needs: 3, who: 'he', pool: ['mtsiva', 'mshia', 'meshinia', 'medzineba'], hint: true }) },
    { name: 'История «Тень на стене»', run: S.storyListen(STORY.shadow, 4, STORY_QS.shadow[4]!) },
    { name: 'Пишу сам: как ты и как кот', run: S.writeLevel(WRITES.feel) },
  ], end: { big: 'არ ინერვიულო', text: 'Мне страшно — მეშინია, ему — ეშინია. Не волнуйся — არ ინერვიულო. Тебе хочется спать? — გეძინება?', items: kit.items(['meshinia', 'eshinia', 'ar_inerviulo', 'gedzineba']) } }),

  // урок 10 — финал части II: игры, потом мини-разговор из трёх вопросов
  (ctx) => {
    kit.talkGame({
      title: 'Как ты?', sub: ctx.sub, who: 'спрашивает, как ты', ka: true, again: ctx.again, bank: ctx.bank, final: false, review: feelReview, kbd: 'ka',
      pre: [
        { review: true, name: 'Позаботься на скорость', run: cozy({ needs: 4, who: 'mix', ear: true, fuse: true, pool: FEEL_ALL }) },
        { name: 'Всё вместе', run: kit.mix([
          kindPart({ rounds: 1, mode: 'pick', pool: ['mshia', 'mtsquria', 'davighale'] }),
          sortPart(() => whoCards(2, 6), WHO_ZONES, true),
          cozyPart({ needs: 1, who: 'you', pool: ['mtsquria', 'medzineba'] }),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Позабочусь ──
  () => ({ act: 2, title: 'Радуюсь', sub: 'მიხარია', levels: [
    { review: true, name: 'Из «Нравится»: кому что нравится', run: fromTaste({ cards: 3, who: 'mix' }) },
    { name: 'Мультик: кто рад?', run: S.episode(EP_GLAD) },
    { name: 'Ответь по-доброму', run: kind({ rounds: 4, mode: 'pick', pool: ['meshinia', 'tsudad_var', 'davighale', 'mtsquria'], hint: true }) },
    { name: 'Рад, ему страшно, хочет спать', run: S.bubbleRounds({ pool: ['mikharia', 'meshinia', 'medzineba', 'mtsquria', 'mshia'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Слушай и выбирай, что с Бомборой' }) },
  ], end: { big: 'მიხარია შენი დანახვა', text: 'Я рад — მიხარია, ты рад — გიხარია, он рад — უხარია.', items: kit.items(['mikharia', 'gikharia', 'ukharia', 'p_glad_see']) } }),

  () => ({ act: 2, title: 'Надоело и лень', sub: 'მომბეზრდა · მეზარება', levels: [
    { review: true, name: 'Позаботься: повтори', run: cozy({ needs: 3, who: 'mix', pool: FEEL_9 }) },
    { name: 'Надоело, лень, смешно', run: S.learnRow(['mombezrda', 'mezareba', 'metsineba', 'ar_meshinia']) },
    { name: 'История «Длинный день»', run: S.storyListen(STORY.longday, 5, STORY_QS.longday[5]!) },
    { name: 'Собери добрый ответ', run: kind({ rounds: 4, mode: 'build', pool: ['mombezrda', 'meshinia', 'mshia', 'medzineba'] }) },
  ], end: { big: 'მომბეზრდა', text: 'Надоело — მომბეზრდა, лень — მეზარება, смешно — მეცინება.', items: kit.items(['mombezrda', 'mezareba', 'metsineba', 'ar_meshinia']) } }),

  () => ({ act: 2, title: 'Позаботься', sub: 'ჩაი გინდა?', levels: [
    { review: true, name: 'Из «Просьб»: очередь дел', run: recall.plansRequests.queue() },
    { name: 'Чай, подожди, всё будет хорошо', run: S.learnRow(['p_tea_q', 'moitsade', 'qvelaperi', 'stsquria']) },
    { name: 'Позаботься обо всех', run: cozy({ needs: 4, who: 'mix', pool: FEEL_ALL }) },
    { name: 'Ответь по-доброму', run: kind({ rounds: 3, mode: 'pick', pool: ['tsudad_var', 'mombezrda', 'medzineba', 'meshinia'] }) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'ყველაფერი კარგად იქნება', text: 'Хочешь чаю? — ჩაი გინდა? Всё будет хорошо — ყველაფერი კარგად იქნება.', items: kit.items(['p_tea_q', 'moitsade', 'qvelaperi', 'stsquria']) } }),

  () => ({ act: 2, title: 'Записка Нино', sub: 'читаем записку', levels: [
    { review: true, name: 'Позаботься на слух', run: cozy({ needs: 3, who: 'me', ear: true, pool: FEEL_ALL }) },
    { name: 'Записка Нино', run: S.readLevel({ title: 'Записка Нино', text: NOTE, qs: NOTE_QS }) },
    { name: 'Пишу сам: записка Бомборе', run: S.writeLevel(WRITES.note) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'ძალიან მიხარია', text: 'Ты прочитал записку без перевода и написал свою.', items: kit.items(['dzalian_mikharia', 'dzalian_mshia', 'edzineba', 'daidzine']) } }),

  // ── Урок 15. Финал: игры, история, «Пишу сам», потом Нино спрашивает по-грузински вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Как ты?', sub: ctx.sub, who: 'спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, review: feelReview,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Позаботься: всё вперемешку', run: cozy({ needs: 4, who: 'mix', fuse: true, pool: FEEL_ALL }) },
  { name: 'История «Тень на стене»', run: S.storyListen(STORY.shadow, 5, STORY_QS.shadow[5]!) },
  { name: 'Пишу сам: расскажи Нино', run: S.writeLevel(WRITES.final) },
  { name: 'Ответь по-доброму', run: kind({ rounds: 3, mode: 'build', pool: ['davighale', 'tsudad_var', 'mtsiva', 'mtsquria'] }) },
]
const CAN = ['скажу, холодно мне или жарко', 'скажу, что хочу есть, пить и спать', 'спрошу «как ты?» и «тебе холодно?»', 'отвечу по-доброму, когда другу плохо']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
const ALSO: Record<string, string[]> = {
  'კარგად ვარ': ['ცუდად ვარ'],
  'ცოტა მცივა': ['ცოტა ცივა'],
}
const MID_QS = talkQs([
  { ka: 'გწყურია?', ru: 'ты хочешь пить?', audio: 'gtsquria', answer: ['მწყურია'], traps: ['გწყურია', 'სწყურია'] },
  { ka: 'გეძინება?', ru: 'тебе хочется спать?', audio: 'gedzineba', answer: ['ძალიან', 'მეძინება'], traps: ['გეძინება', 'ეძინება'] },
  { ka: 'გშია?', ru: 'ты голоден?', audio: 'gshia', answer: ['ძალიან', 'მშია'], traps: ['გშია', 'შია'] },
], ALSO)
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: '', ru: 'Скажи: «здесь очень жарко, открой окно»', answer: ['აქ', 'ძალიან', 'ცხელა', 'ფანჯარა', 'გააღე'], traps: ['დახურე', 'მცხელა'] },
], ALSO)
export const TALK_QS = [...MID_QS, ...OWN_QS]
export const TALK_RULES = talkRules({ ...RULES, ru: { ...RULES.ru, 'გააღე': 'открой', 'დახურე': 'закрой' } }, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 9). */
export const ADDS: number[] = [4, 4, 4, 4, 2, 4, 4, 4, 4, 0, 4, 4, 4, 4, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
