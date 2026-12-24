// Модуль «Надо было…» (mind-should) — B2.3, план B2.3, раздел 2. Грузится лениво, когда ученик открывает урок.
// Сюжет: Бомбора (он) нашёл на чердаке кинопроектор, плёнка показывает его вчерашний день — сплошные неприятности —
// и её можно крутить назад. Часть I — «мне надо было», II — «тебе, ему, ей», III — «ещё надо» против «уже надо было».
// Грузинский — копией из таблицы 2.11 плана (material.json рядом); кто с хвостиком -ს, а кто без — раздел 0.4 плана.
import { createKit, trapCheck } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, ReviewRules, SortCard, Step, TalkQ, TrapQuestion, WriteOpts } from '../../lessonkit'
import type { QuestionData } from '../../lessonkit/data'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { PlatformOpts, RewindOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'
import './mind-should.css'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const rewindLevel = MECHANICS.rewindLevel(kit), platformLevel = MECHANICS.platformLevel(kit)
const rewind = (o: RewindOpts): Step => S.of('rewindLevel', rewindLevel, o)
const platform = (o: PlatformOpts): Step => S.of('platformLevel', platformLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ Мультики-правила (раздел 2.4) ═════════ */
// неразрывный пробел: в рамке мультика обычный пробел перед новым словом схлопывается
const nb = (s: string) => s.replace(/ /g, '\u00a0')
const EP_WAS: EpisodeDef = {
  title: 'Поезд ушёл, слово изменилось', cat: { x: 88 },
  props: [{ id: 'train', ic: 't_train', x: 67, y: 12, w: 92 }, { id: 'umb', ic: 't_umbrella', x: 46, y: 12, w: 46 }, { id: 'burnt', ic: 't_burnt', x: 60, y: 12, w: 80, off: true }],
  async run(a) {
    a.at(12); a.word('ქოლგა უნდა ავიღო', 'надо взять зонт', 'umb_now'); await a.wait(1500)
    await a.tap('train', 'Поезд ещё стоит, зонт взять можно. А теперь — гудок! Нажми на поезд')
    a.place('train', 130, 14); a.mood('hungry'); a.cat('cheer', 'hop'); await a.wait(700); a.gone('train')
    await a.swapAt(11, 'ამეღო', { len: 5, hint: 'Поезд ушёл, а зонт остался. Поменяй последнее слово', choice: ['ამეღო', 'ავიღო'], why: { 'ავიღო': `${ka('ავიღო')} — ещё можно взять. А поезда уже нет` }, to: nb('ქოლგა უნდა ამეღო'), toRu: 'надо было взять зонт', toA: 'umb_me' })
    a.note(`Поздно? Меняй последнее слово. ${ka('უნდა')} остаётся как было.`); await a.wait(2800); a.unnote()
    a.gone('umb'); a.show('burnt'); a.mood('think')
    a.word('უნდა ვთქვა', 'надо сказать', 'say_now'); await a.wait(1200)
    await a.swapAt(5, 'მეთქვა', { len: 4, hint: 'Торт уже сгорел: говорить поздно. Поменяй сам', choice: ['ვთქვა', 'მეთქვა'], why: { 'ვთქვა': `${ka('ვთქვა')} — ещё не поздно сказать. А торт уже сгорел` }, to: nb('უნდა მეთქვა'), toRu: 'надо было сказать', toA: 'say_me' })
    a.mood('cheer'); a.pose('jump'); a.note(`Надо было: ${ka('უნდა ამეღო')}, ${ka('უნდა მეთქვა')}.`); await a.wait(3000)
  },
}
const EP_WHO: EpisodeDef = {
  title: 'Чьё «надо было»', cat: { x: 88 },
  props: [{ id: 'umb', ic: 't_umbrella', x: 47, y: 12, w: 54 }, { id: 'nino', ic: 'p_nino', x: 68, y: 6, w: 72 }, { id: 'say', ic: 't_bubble', x: 47, y: 34, w: 60, off: true }],
  async run(a) {
    a.at(12); a.pose('point'); a.word('ამეღო', 'взять — мне', 'f_amegho'); await a.wait(1500)
    await a.swapAt(1, 'გ', { hint: `Теперь про тебя. Поменяй ${ka('მ')} на ${ka('გ')}`, to: 'აგეღო', toRu: 'взять — тебе', toA: 'f_agegho' })
    a.note(`${ka('მ')} — мне, ${ka('გ')} — тебе.`); await a.wait(2000); a.unnote()
    await a.tap('nino', 'А если зонт надо было взять Нино? Нажми на неё')
    await a.cutAt(1, `Про неё и про него буква не нужна. Смахни ${ka('გ')}`, { to: 'აეღო', toRu: 'взять — ему или ей', toA: 'f_aegho' })
    a.gone('umb'); a.show('say'); a.mood('think'); a.word('მეთქვა', 'сказать — мне', 'f_metkva'); await a.wait(1100)
    await a.swapAt(0, 'გ', { hint: 'Сделай «сказать — тебе»', choice: ['გ', 'მ'], why: { 'მ': `${ka('მ')} — это мне. Тебе — ${ka('გ')}` }, to: 'გეთქვა', toRu: 'сказать — тебе', toA: 'f_getkva' })
    a.cat('happy', 'hop'); a.catSay('?')
    await a.cutAt(0, `А теперь про кота: убери ${ka('გ')}`, { to: 'ეთქვა', toRu: 'сказать — ему или ей', toA: 'f_etkva' })
    a.catHush(); a.mood('cheer'); a.note(`${ka('მ')} — мне, ${ka('გ')} — тебе, без них — ему или ей.`); await a.wait(3400)
  },
}
const EP_TAIL: EpisodeDef = {
  title: 'Хвостик', props: [{ id: 'kot', ic: 'p_cat', x: 56, y: 6, w: 96 }, { id: 'cake', ic: 't_cake', x: 85, y: 10, w: 70 }, { id: 'tail', ic: 'tail', x: 56, y: 62, w: 44 }],
  async run(a) {
    a.at(12); a.word('კატა', 'кот'); await a.wait(1100)
    await a.drag('tail', 'kot', `Это про кота: ему не надо было. Дай ему хвостик ${ka('ს')}`)
    a.gone('tail'); a.fx('kot', 'ms-wag'); a.mood('cheer')
    await a.morph({ add: 'ს', to: 'კატას', toRu: 'коту', drag: `Прилепи ${ka('ს')} к концу слова` })
    a.word('კატას ტორტი არ უნდა შეეჭამა', 'коту не надо было есть торт', 'nocake_cat'); await a.wait(1600)
    await a.tap('cake', 'А торту хвостик не нужен. Нажми на торт'); a.gone('cake')
    a.note('Кому надо было — с хвостиком, вещь — без.'); await a.wait(3400)
  },
}
const EP_GO: EpisodeDef = {
  title: 'Ушёл — хвостик оставил', cat: { x: 90 },
  props: [{ id: 'nino', ic: 'p_nino', x: 49, y: 6, w: 72 }, { id: 'phone', ic: 't_phone', x: 70, y: 12, w: 46 }, { id: 'door', ic: 't_door', x: 74, y: 6, w: 84, off: true },
    { id: 'tail', ic: 'tail', x: 50, y: 62, w: 44, off: true }, { id: 'case', ic: 't_suitcase', x: 52, y: 8, w: 56, off: true }],
  async run(a) {
    a.at(12); a.word('ნინოს უნდა დაერეკა', 'Нино надо было позвонить', 'call_nino'); await a.wait(1600)
    a.note(`Кому надо было позвонить? С хвостиком: ${ka('ნინოს')}.`); await a.wait(2200); a.unnote()
    a.gone('phone'); a.show('door')
    a.word('ნინოს', 'Нино — кому'); a.place('nino', 60, 6)
    await a.dropLast('А теперь Нино идёт домой — и роняет хвостик на пороге. Смахни его', { to: 'ნინო', toRu: 'Нино — кто идёт' })
    a.word('ნინო ადრე უნდა მოსულიყო', 'Нино надо было прийти раньше', 'come_nino'); a.mood('cheer'); await a.wait(2200)
    a.gone('nino'); a.gone('door'); a.show('case'); a.word('ბომბორა ადრე უნდა წასულიყო', 'Бомборе надо было уйти раньше', 'go_bomb'); await a.wait(1500)
    await a.tap('case', 'Бомбора уходит — тоже без хвостика. Подай ему чемодан'); a.gone('case')
    a.show('phone'); a.show('nino'); a.place('nino', 49, 6); a.show('tail')
    await a.drag('tail', 'nino', 'Нино снова звонит. Дай ей хвостик')
    a.gone('tail'); a.word('ნინოს უნდა დაერეკა', 'Нино надо было позвонить', 'call_nino')
    a.note('Пойти, прийти, быть — без хвостика. Позвонить, взять, сказать — с ним.'); await a.wait(3600)
  },
}

/* ═════════ Сортировки ═════════ */
const card = (k: string, side: 'l' | 'r', why: string, frame = W(k).ka, ic = String(W(k).ic)): SortCard => ({ ic, frame, ru: '', side, audio: k, why })
const WAS_NOT = { l: { cap: 'надо было', ka: 'უნდა' }, r: { cap: 'не надо было', ka: 'არ უნდა' } }
const wasNot = () => kit.shuffle([...['umb_me', 'wake_me', 'tick_me'].map((k) => card(k, 'l', `${ka(W(k).ka)} — ${W(k).ru}`)), ...['nosay_me', 'nomuch_me', 'nocake_me'].map((k) => card(k, 'r', `${ka(W(k).ka)} — ${W(k).ru}: тут есть ${ka('არ')}`))])
const ME_YOU = { l: { cap: 'мне', ka: 'მეთქვა' }, r: { cap: 'тебе', ka: 'გეთქვა' } }
// картинка у пары «мне — тебе» одна и та же вещь: решает только слово
const meYou = (): SortCard[] => kit.shuffle([['say_me', 'l', 't_bubble'], ['umb_me', 'l', 't_umbrella'], ['call_me', 'l', 't_phone'], ['say_you', 'r', 't_bubble'], ['umb_you', 'r', 't_umbrella'], ['call_you', 'r', 't_phone']] as [string, 'l' | 'r', string][])
  .map(([k, s, ic]) => card(k, s, s === 'l' ? `${ka(W(k).ka)}: ${ka('მ')} — мне` : `${ka(W(k).ka)}: ${ka('გ')} — тебе`, W(k).ka, ic))
const NOW_WAS = { l: { cap: 'ещё можно', ka: 'ავიღო' }, r: { cap: 'уже поздно', ka: 'ამეღო' } }
const nowWas = (): SortCard[] => kit.shuffle([['umb_now', 'l', 't_umbrella'], ['tick_now', 'l', 't_ticket'], ['call_now', 'l', 't_phone'], ['umb_me', 'r', 't_umbrella'], ['tick_me', 'r', 't_ticket'], ['call_me', 'r', 't_phone']] as [string, 'l' | 'r', string][])
  .map(([k, s, ic]) => card(k, s, `${ka(W(k).ka)} — ${W(k).ru}`, W(k).ka, ic))
const TAIL = { l: { cap: 'с хвостиком', ka: 'ნინოს' }, r: { cap: 'без хвостика', ka: 'ნინო' } }
const tailCards = (): SortCard[] => kit.shuffle([
  card('call_nino', 'l', `Позвонить — с хвостиком: ${ka('ნინოს უნდა დაერეკა')}`, '… უნდა დაერეკა', 't_phone'),
  card('say_cat', 'l', `Сказать — с хвостиком: ${ka('კატას უნდა ეთქვა')}`, '… უნდა ეთქვა', 't_bubble'),
  card('umb_he', 'l', `Взять — с хвостиком: ${ka('ბომბორას ქოლგა უნდა აეღო')}`, '… ქოლგა უნდა აეღო', 't_umbrella'),
  card('nocake_cat', 'l', `Есть — с хвостиком: ${ka('კატას ტორტი არ უნდა შეეჭამა')}`, '… ტორტი არ უნდა შეეჭამა', 't_cake'),
  card('come_nino', 'r', `Кто идёт — без хвостика: ${ka('ნინო ადრე უნდა მოსულიყო')}`, '… ადრე უნდა მოსულიყო', 't_house'),
  card('go_bomb', 'r', `Кто идёт — без хвостика: ${ka('ბომბორა ადრე უნდა წასულიყო')}`, '… ადრე უნდა წასულიყო', 't_suitcase'),
])

/* ═════════ «Пишу сам» и разбор (раздел 2.8) ═════════ */
// «ещё можно» → «уже поздно»: для вчерашнего дня нужна вторая
const LATE: Record<string, string> = { 'ავიღო': 'ამეღო', 'ვიყიდო': 'მეყიდა', 'დავრეკო': 'დამერეკა', 'დავხურო': 'დამეხურა', 'ჩავიცვა': 'ჩამეცვა', 'ვთქვა': 'მეთქვა', 'დავიძინო': 'დამეძინა', 'წავიდე': 'წავსულიყავი', 'დავიწყო': 'დამეწყო' }
const DONE_ME = ['ამეღო', 'მეყიდა', 'დამერეკა', 'დამეხურა', 'ჩამეცვა', 'მეთქვა', 'დამეძინა', 'წავსულიყავი', 'დამეწყო', 'გამეღვიძა', 'გამეკეთებინა', 'შემეჭამა', 'მოვსულიყავი', 'ვყოფილიყავი']
const DONE_YOU = ['აგეღო', 'გეყიდა', 'დაგერეკა', 'დაგეხურა', 'ჩაგეცვა', 'გეთქვა', 'დაგეძინა', 'გეფიქრა', 'წასულიყავი', 'გაგეღო']
const DONE_HE = ['აეღო', 'დაერეკა', 'დაეხურა', 'ეთქვა', 'შეეჭამა']
const WALK = ['წასულიყო', 'მოსულიყო']
const NAME: Record<string, string> = { 'ნინო': 'ნინოს', 'კატა': 'კატას', 'ბომბორა': 'ბომბორას' }
const BARE = Object.fromEntries(Object.entries(NAME).map(([a, b]) => [b, a]))
const RULES: ReviewRules = {
  verbs: [...DONE_ME, ...DONE_YOU, ...DONE_HE, ...WALK, ...Object.keys(LATE), 'დავიგვიანე', 'დავტოვე', 'დაიწყო', 'იყო', 'წავიდა', 'ვიყავი', 'ავიღებ', 'დალიე', 'უშავს', 'დამავიწყდა', 'ვნანობ', 'შევჭამე', 'დაიწვა', 'შეჭამა', 'მაქვს', 'მქონდა', 'მოხდა', 'დაურეკე', 'წავიდეთ', 'ცივა'],
  verbsHint: 'Не хватает слова-действия: взять, купить, сказать, ушёл…',
  ru: { 'დღეს': 'сегодня', 'გუშინ': 'вчера', 'დავიგვიანე': 'я опоздал', 'ადრე': 'раньше', 'უნდა': 'надо', 'არ': 'не', 'ეს': 'это', 'ტაქსით': 'на такси', 'ქოლგა': 'зонт', 'ქოლგას': 'зонт', 'ქურთუკი': 'куртка', 'ბილეთი': 'билет', 'ფანჯარა': 'окно', 'კარი': 'дверь', 'გასაღები': 'ключ', 'ტორტი': 'торт', 'საჩუქარი': 'подарок', 'ფული': 'деньги',
    'არა': 'не', 'უშავს': 'страшно (с არა — «ничего страшного»)', 'ჩაი': 'чай', 'დალიე': 'выпей', 'ცუდი': 'плохой', 'დღე': 'день', 'იყო': 'был', 'სახლში': 'дома, домой', 'დავტოვე': 'я оставил', 'წვიმა': 'дождь', 'კი': 'а, же', 'მე': 'я', 'დაიწყო': 'начался', 'შემდეგ': 'следующий', 'ჯერზე': 'раз', 'ავიღებ': 'возьму', 'მატარებელი': 'поезд', 'ავტობუსი': 'автобус', 'წავიდა': 'ушёл', 'ვიყავი': 'я был', 'უკვე': 'уже', 'გვიანია': 'поздно', 'ვნანობ': 'жалею', 'დამავიწყდა': 'я забыл',
    'ამეღო': 'взять (мне)', 'მეყიდა': 'купить (мне)', 'დამერეკა': 'позвонить (мне)', 'დამეხურა': 'закрыть (мне)', 'ჩამეცვა': 'надеть (мне)', 'მეთქვა': 'сказать (мне)', 'დამეძინა': 'лечь спать (мне)', 'წავსულიყავი': 'уйти, поехать (мне)', 'დამეწყო': 'начать (мне)', 'გამეღვიძა': 'проснуться (мне)', 'გამეკეთებინა': 'сделать (мне)', 'შემეჭამა': 'съесть (мне)', 'მოვსულიყავი': 'прийти (мне)', 'ვყოფილიყავი': 'быть (мне)',
    'აგეღო': 'взять (тебе)', 'გეყიდა': 'купить (тебе)', 'დაგერეკა': 'позвонить (тебе)', 'დაგეხურა': 'закрыть (тебе)', 'ჩაგეცვა': 'надеть (тебе)', 'გეთქვა': 'сказать (тебе)', 'დაგეძინა': 'лечь спать (тебе)', 'გეფიქრა': 'подумать (тебе)', 'წასულიყავი': 'уйти, поехать (тебе)', 'გაგეღო': 'открыть (тебе)',
    'აეღო': 'взять (ему, ей)', 'დაერეკა': 'позвонить (ему, ей)', 'დაეხურა': 'закрыть (ему, ей)', 'ეთქვა': 'сказать (ему, ей)', 'შეეჭამა': 'съесть (ему, ей)', 'წასულიყო': 'уйти (ему, ей)', 'მოსულიყო': 'прийти (ему, ей)',
    'ავიღო': 'взять (ещё можно)', 'ვიყიდო': 'купить (ещё можно)', 'დავრეკო': 'позвонить (ещё можно)', 'დავხურო': 'закрыть (ещё можно)', 'ჩავიცვა': 'надеть (ещё можно)', 'ვთქვა': 'сказать (ещё можно)', 'დავიძინო': 'лечь спать (ещё можно)', 'წავიდე': 'пойти (ещё можно)', 'დავიწყო': 'начать (ещё можно)',
    'ნინო': 'Нино', 'ნინოს': 'Нино (кому)', 'კატა': 'кот', 'კატას': 'коту', 'ბომბორა': 'Бомбора', 'ბომბორას': 'Бомборе' },
  topics: { late: '«Поезд ещё здесь»', tail: '«Коту не надо было»', walk: '«Нино надо было прийти»' },
  praise: 'Ты рассказал, что надо было, без ошибок.',
  soft: true,
  checks: [
    // вчера + «ещё можно» → «уже поздно»: გუშინ უნდა ვიყიდო → გუშინ უნდა მეყიდა
    (words, out, fixes, topics) => {
      if (!words.includes('გუშინ') || !words.includes('უნდა')) return
      words.forEach((w, i) => { const f = LATE[w]; if (!f) return; out[i] = `<s>${w}</s> <ins>${f}</ins>`; fixes.push(`Это было вчера: поменяй последнее слово — ${ka(f)}`); topics.add('late') })
    },
    // кому надо было — с хвостиком; кто идёт — без
    (words, out, fixes, topics) => {
      const u = words.indexOf('უნდა')
      if (u < 0) return
      const deed = words.some((w) => DONE_HE.includes(w)), walk = words.some((w) => WALK.includes(w))
      words.slice(0, u).forEach((w, i) => {
        if (deed && NAME[w]) { out[i] = `<s>${w}</s> <ins>${NAME[w]}</ins>`; fixes.push(`Кому? Добавь хвостик: ${ka(NAME[w])}`); topics.add('tail') }
        if (walk && BARE[w]) { out[i] = `<s>${w}</s> <ins>${BARE[w]}</ins>`; fixes.push(`Кто идёт — без хвостика: ${ka(BARE[w])}`); topics.add('walk') }
      })
    },
  ],
}
// образцы — без запятых и точек: на грузинской клавиатуре набора их нет, разбор их не требует
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
/* ═════════ Разговоры: вопросы урока 5 и финала ═════════ */
/** Без вопроса по-грузински — просьба по-русски. */
const SAY_IT: QuestionData = { ka: '', ru: 'Скажи: «не надо было этого говорить»', answer: ['ეს', 'არ', 'უნდა', 'მეთქვა'], traps: ['ვთქვა'] }
export const TALK_QS: (TrapQuestion & QuestionData)[] = [...DATA.QUESTIONS, SAY_IT]
export const TALK_RULES: ReviewRules = { ...RULES, ru: { ...RULES.ru, 'მართალი': 'прав', 'ხარ': 'ты (есть)' }, checks: [...RULES.checks!, trapCheck(TALK_QS)] }
/** Условие вопроса (в скобках перевода) видно сразу: по нему и поправляем. */
export const askQ = (q: QuestionData): TalkQ => {
  const [, ask, note] = /^(.*?)\s*\((.+)\)$/.exec(q.ru) ?? [, q.ru, '']
  return { q: ask!, words: [...q.answer, ...(q.traps ?? [])], ...(q.ka ? { ka: q.ka, audio: q.audio } : { ru: q.ru }), ...(note ? { note: note[0].toUpperCase() + note.slice(1) } : {}) }
}
const talk = (keys: string[]): TalkQ[] => DATA.QUESTIONS.filter((q) => keys.includes(q.audio!)).map(askQ)
const ask = (k: string) => ({ ka: DATA.PHRASES[k].ka, ru: DATA.PHRASES[k].ru, a: k })
export const WRITES: Record<string, WriteOpts> = {
  late: {
    topic: 'Ты опоздал. Что надо было сделать?', ask: ask('q_late'), pics: ['t_alarm'], min: 2,
    need: [{ label: 'надо было: უნდა', hasAny: ['უნდა'] }, { label: 'что именно: გამეღვიძა…', hasAny: DONE_ME }],
    rules: rules(['დღეს დავიგვიანე', 'ადრე უნდა გამეღვიძა', 'ტაქსით უნდა წავსულიყავი']),
    bank: ['დღეს', 'დავიგვიანე', 'ადრე', 'უნდა', 'გამეღვიძა', 'ტაქსით', 'წავსულიყავი', 'დამეძინა'], fold: true,
  },
  friend: {
    topic: 'Друг промок и замёрз. Скажи, что ему надо было сделать, и утешь', ask: ask('q_what'), pics: ['rain', 't_jacket'], min: 3,
    need: [{ label: 'тебе надо было: აგეღო…', hasAny: DONE_YOU }, { label: 'утешь: არა უშავს', hasAny: ['უშავს', 'დალიე', 'ჯერზე'] }],
    rules: rules(['ქოლგა უნდა აგეღო', 'ქურთუკი უნდა ჩაგეცვა', 'არა უშავს', 'ჩაი დალიე']),
    bank: ['ქოლგა', 'უნდა', 'აგეღო', 'ქურთუკი', 'ჩაგეცვა', 'არა', 'უშავს', 'ჩაი', 'დალიე'], fold: true,
  },
  day: {
    topic: 'Твой плохой день: что было и что надо было сделать', ask: ask('q_what'), pics: ['rain'], min: 3,
    need: [{ label: 'что было: იყო, დაიწყო…', hasAny: ['იყო', 'დაიწყო', 'დავტოვე', 'დავიგვიანე', 'წავიდა', 'დაიწვა', 'დამავიწყდა'] }, { label: 'надо было: უნდა', hasAny: ['უნდა'] }, { label: 'в следующий раз: შემდეგ ჯერზე', hasAny: ['ჯერზე'] }],
    rules: rules(['გუშინ ცუდი დღე იყო', 'ქოლგა სახლში დავტოვე', 'წვიმა დაიწყო', 'ქოლგა უნდა ამეღო', 'შემდეგ ჯერზე ქოლგას ავიღებ']),
    bank: ['გუშინ', 'ცუდი', 'დღე', 'იყო', 'წვიმა', 'დაიწყო', 'ქოლგა', 'უნდა', 'ამეღო', 'შემდეგ', 'ჯერზე', 'ავიღებ'], fold: true,
  },
  train: {
    topic: 'Поезд ушёл. Что надо было вчера и что надо сегодня?', ask: ask('q_what'), pics: ['traingone', 't_ticket'], min: 4,
    need: [{ label: 'надо было: უნდა მეყიდა…', hasAny: DONE_ME }, { label: 'ещё надо: უნდა ვიყიდო…', hasAny: Object.keys(LATE) }],
    rules: rules(['გუშინ მატარებელი წავიდა', 'ადრე უნდა გამეღვიძა', 'ბილეთი გუშინ უნდა მეყიდა', 'დღეს ბილეთი უნდა ვიყიდო']),
  },
}

/* ═════════ Дневник кота (урок 14) ═════════ */
const DIARY = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k] as [string, string, string])
const DIARY_QS: [string, boolean][] = [['Утром кот съел много рыбы', true], ['Дождь застал его в парке', false], ['Дверь закрыл Бомбора', true], ['Коту надо было взять зонт', false]]

/* ═════════ Уроки (раздел 2.5): три части по пять ═════════ */
const PLAN: LessonFactory[] = [
  // ── Часть I. Мне надо было ──
  () => ({ act: 0, title: 'Надо было взять', sub: 'უნდა ამეღო', levels: [
    { review: true, name: 'Из «Если…»: план дня', run: recall.use('if-then.mustLevel', { rounds: 2, ask: 'must', hint: false }) },
    { name: 'Мультик: поезд ушёл', run: S.episode(EP_WAS) },
    { name: 'Машина времени', run: rewind({ rounds: 3, mode: 'show', reels: ['umb', 'burnt', 'key'], hint: true }) },
    { name: 'Взять, сказать, сделать', run: S.learnRow(['take_me', 'say_me', 'do_me']) },
    { name: 'Ещё два вчера', run: rewind({ rounds: 2, mode: 'show', reels: ['burnt', 'umb'], hint: false }) },
  ], end: { big: 'ქოლგა უნდა ამეღო', text: 'Две беды отмотаны назад: зонт взят, торт спасён.', items: kit.items(['umb_me', 'say_me', 'do_me']) } }),

  () => ({ act: 0, title: 'Надо было раньше', sub: 'ადრე', levels: [
    { review: true, name: 'Машина времени', run: rewind({ rounds: 2, mode: 'show', reels: ['umb', 'key'], hint: false }) },
    { name: 'Проснуться, лечь, начать', run: S.learnRow(['wake_me', 'sleep_me', 'amit_me', 'start_me']) },
    { name: 'Найди тот самый миг', run: rewind({ rounds: 3, mode: 'find', reels: ['wake', 'sleep', 'burnt'], hint: true }) },
    { name: 'История «Зонт»', run: S.storyListen(STORY.umbrella, 1, STORY_QS.umbrella[1]!) },
    { name: 'Пары: картинка и фраза', run: S.pairsLevel(['wake_me', 'sleep_me', 'umb_me', 'say_me']) },
  ], end: { big: 'ადრე უნდა გამეღვიძა', text: 'Проспал автобус? Теперь есть что сказать.', items: kit.items(['wake_me', 'sleep_me', 'amit_me']) } }),

  () => ({ act: 0, title: 'Закрыть, надеть, купить', sub: 'უნდა დამეხურა', levels: [
    { review: true, name: 'Из «Согласен, но…»: канат', run: recall.use('mind-agree.ropeLevel', { rounds: 2, mode: 'pair' }, recall.ifWhy.argue()) },
    { name: 'Окно, куртка, билет', run: S.learnRow(['win_me', 'coat_me', 'tick_me', 'call_me']) },
    { name: 'Машина времени: четыре беды', run: rewind({ rounds: 4, mode: 'find', reels: ['win', 'coat', 'tick', 'call'], hint: false }) },
    { name: 'На слух: что надо было', run: S.bubbleRounds({ pool: ['win_me', 'coat_me', 'tick_me', 'umb_me'], n: 3, rounds: 3, listen: true, hint: true, intro: 'Слушай и лови нужную картинку' }) },
  ], end: { big: 'ბილეთი უნდა მეყიდა', text: 'Попугай дома, куртка на тебе, билет в кармане.', items: kit.items(['win_me', 'coat_me', 'tick_me']) } }),

  () => ({ act: 0, title: 'Не надо было', sub: 'არ უნდა', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Не надо было', run: S.learnRow(['nosay_me', 'nomuch_me', 'nocake_me']) },
    { name: 'Вырви из рук!', run: rewind({ rounds: 4, mode: 'find', reels: ['much', 'blab', 'cake', 'win'], hint: false }) },
    { name: 'Надо было или не надо было', run: S.sortRounds({ cards: wasNot(), zones: WAS_NOT, intro: 'არ — «не». Ищи его в середине' }) },
    { name: 'Пишу сам: я опоздал', run: S.writeLevel(WRITES.late) },
  ], end: { big: 'ეს არ უნდა მეთქვა', text: 'Проболтался, объелся — и честно в этом признался.', items: kit.items(['nosay_me', 'nomuch_me', 'nocake_me']) } }),

  // урок 5 — финал части I: игры и история, потом три вопроса
  (ctx) => {
    kit.talkGame({
      title: 'Ужасный день', sub: ctx.sub, who: 'хочет знать, что вчера пошло не так', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Из прошлых тем', run: recall.random() },
        { name: 'Две беды на одной плёнке', run: rewind({ rounds: 3, mode: 'double', reels: ['umb', 'wake', 'key', 'coat', 'tick', 'call'], hint: false }) },
        { name: 'История «Автобус ушёл»', run: S.storyListen(STORY.bus, 2, STORY_QS.bus[2]!) },
        { name: 'Машина времени на слух', run: rewind({ rounds: 4, mode: 'find', ear: true, reels: ['sleep', 'win', 'blab', 'burnt'], hint: false }) },
      ],
      qs: kit.shuffle([...talk(['q_umb', 'q_late']), askQ(SAY_IT)]),
    })
  },

  // ── Часть II. Тебе надо было ──
  () => ({ act: 1, title: 'Тебе надо было', sub: 'უნდა გეთქვა', levels: [
    { review: true, name: 'Машина времени', run: rewind({ rounds: 2, mode: 'find', reels: ['call', 'umb'], hint: false }) },
    { name: 'Мультик: чьё «надо было»', run: S.episode(EP_WHO) },
    { name: 'Чужая катушка', run: rewind({ rounds: 3, mode: 'other', reels: ['umb_you', 'say_you', 'call_you'], hint: true }) },
    { name: 'Мне или тебе', run: S.sortRounds({ cards: meYou(), zones: ME_YOU, intro: 'Ищи букву: მ — мне, გ — тебе' }) },
    { name: 'Скажи Бомборе', run: rewind({ rounds: 2, mode: 'other', reels: ['coat_you', 'sleep_you'], hint: false }) },
  ], end: { big: 'უნდა გეთქვა', text: 'Одна буква — и совет уже не себе, а другу.', items: kit.items(['say_you', 'nosay_you']) } }),

  () => ({ act: 1, title: 'Раньше надо было думать', sub: 'ადრე უნდა გეფიქრა', levels: [
    { review: true, name: 'Из «Согласен, но…»: чайник', run: recall.use('mind-agree.coolLevel', { rounds: 2, mode: 'two' }, recall.ifDream.would()) },
    { name: 'Взять, позвонить, подумать', run: S.learnRow(['umb_you', 'call_you', 'think_you', 'door_you']) },
    { name: 'История «Торт»', run: S.storyListen(STORY.cake, 3, STORY_QS.cake[3]!) },
    { name: 'Машина времени: скажи другу', run: rewind({ rounds: 4, mode: 'other', reels: ['say_you', 'umb_you', 'sleep_you', 'call_you'], hint: false }) },
  ], end: { big: 'ადრე უნდა გეფიქრა', text: 'Фраза, которую любит говорить каждая бабушка.', items: kit.items(['umb_you', 'call_you', 'think_you']) } }),

  () => ({ act: 1, title: 'Коту не надо было', sub: 'კატას', levels: [
    { review: true, name: 'Из «Кто это сделал»: сыщик', run: recall.use('past-who.caseLevel', { suspects: 3, ru: false }) },
    { name: 'Мультик: хвостик', run: S.episode(EP_TAIL) },
    { name: 'Катушки Нино, кота и Бомборы', run: rewind({ rounds: 4, mode: 'other', reels: ['cat_cake', 'call_nino', 'umb_he', 'cat_say'], hint: false }) },
    { name: 'Кому что надо было', run: S.labelLevel(['say_cat', 'umb_he', 'call_nino']) },
  ], end: { big: 'კატას ტორტი არ უნდა შეეჭამა', text: 'Торт цел, кот с хвостиком.', items: kit.items(['say_cat', 'nocake_cat', 'umb_he', 'call_nino']) } }),

  () => ({ act: 1, title: 'Жаль, но не беда', sub: 'არა უშავს', levels: [
    { review: true, name: 'Это же вчера!', run: rewind({ rounds: 2, mode: 'time', reels: ['key', 'win'], hint: false }) },
    { name: 'Пожалеть и утешить', run: S.learnRow(['vnanob', 'late', 'nebeda', 'nexttime']) },
    { name: 'Утешь, а не добей', run: recall.use('mind-agree.coolLevel', { rounds: 3, mode: 'three' }, S.bubbleRounds({ pool: ['vnanob', 'late', 'nebeda', 'nexttime'], n: 3, rounds: 4, listen: true, hint: false })) },
    { name: 'История «Торт» по кадрам', run: S.storyListen(STORY.cake, 4, STORY_QS.cake[4]!) },
    { name: 'Пишу сам: совет другу', run: S.writeLevel(WRITES.friend) },
  ], end: { big: 'არა უშავს', text: 'Ничего страшного: в следующий раз получится.', items: kit.items(['vnanob', 'late', 'nebeda', 'nexttime']) } }),

  () => ({ act: 1, title: 'Чужие катушки', sub: 'ჩემი ბრალია', levels: [
    { review: true, name: 'Из прошлых тем', run: recall.random() },
    { name: 'Зрители принесли свои катушки', run: rewind({ rounds: 4, mode: 'other', reels: ['door_he', 'call_nino', 'coat_you', 'cat_cake'], hint: false }) },
    { name: 'Ах, как жаль!', run: S.learnRow(['fault', 'pity', 'forgot', 'burnt']) },
    { name: 'Беды гостей: по две на плёнке', run: rewind({ rounds: 3, mode: 'double', reels: ['cat_say', 'umb_he', 'sleep_you', 'call_nino', 'door_he', 'umb_you'], hint: false }) },
    { name: 'Поймай на слух', run: S.catchLevel({ pool: ['say_you', 'say_cat', 'call_you', 'call_nino', 'pity'], rounds: 4 }) },
  ], end: { big: 'რა სამწუხაროა!', text: 'Зрители аплодируют, голубь бросает на сцену билет.', items: kit.items(['fault', 'pity', 'forgot', 'burnt']) } }),

  // ── Часть III. Надо или надо было ──
  () => ({ act: 2, title: 'Поезд ещё здесь', sub: 'უნდა ავიღო', levels: [
    { review: true, name: 'Из «Дороги»: стрелки', run: recall.beforeRoad.train() },
    { name: 'До поезда и после', run: platform({ rounds: 5, mode: 'show', pool: ['umb', 'tick', 'coat', 'call', 'say'], hint: true }) },
    { name: 'Ещё можно или уже поздно', run: S.sortRounds({ cards: nowWas(), zones: NOW_WAS, intro: 'Вещь та же, слово другое' }) },
    { name: 'Скажи сам', run: platform({ rounds: 5, mode: 'say', pool: ['umb', 'tick', 'win', 'call', 'sleep'], hint: true }) },
  ], end: { big: 'ქოლგა უნდა ავიღო', text: 'Поезд стоит — надо. Ушёл — надо было.', items: kit.items(['umb_now', 'tick_now', 'call_now']) } }),

  () => ({ act: 2, title: 'Нино надо было прийти', sub: 'მოსულიყო', levels: [
    { review: true, name: 'Машина времени', run: rewind({ rounds: 2, mode: 'other', reels: ['call_nino', 'umb_he'], hint: false }) },
    { name: 'Мультик: ушёл — хвостик оставил', run: S.episode(EP_GO) },
    { name: 'С хвостиком или без', run: S.sortRounds({ cards: tailCards(), zones: TAIL, intro: 'Кто идёт — без хвостика' }) },
    { name: 'История «Поезд»', run: S.storyListen(STORY.train, 5, STORY_QS.train[5]!) },
    { name: 'До поезда и после: кому?', run: platform({ rounds: 4, mode: 'who', pool: ['come_nino', 'call_nino', 'go_bomb', 'say_cat'], hint: true }) },
  ], end: { big: 'ნინო ადრე უნდა მოსულიყო', text: 'Кто идёт, хвостик оставляет дома.', items: kit.items(['come_nino', 'go_bomb', 'home_you']) } }),

  () => ({ act: 2, title: 'Поезд вернулся', sub: 'უნდა წავიდე', levels: [
    { review: true, name: 'Из прошлых тем', run: recall.random() },
    { name: 'Туман на перроне', run: platform({ rounds: 6, mode: 'ear', twist: true, hint: false }) },
    { name: 'Уйти, поехать, быть дома', run: S.learnRow(['go_me', 'go_now', 'taxi_we', 'home_me']) },
    { name: 'Машина времени: это же вчера!', run: rewind({ rounds: 3, mode: 'time', reels: ['late', 'tick', 'sleep'], hint: false }) },
    { name: 'Что за чем случилось', run: S.orderLevel({ keys: ['rain', 'keyleft', 'busgone', 'cold'], listen: true, who: 'Бомбора', sub: 'рассказывает про свой день', ava: 'ბ' }) },
    { name: 'До поезда и после: кому?', run: platform({ rounds: 4, mode: 'who', pool: ['umb_me', 'umb_you', 'umb_he', 'umb_now'], hint: false }) },
  ], end: { big: 'ადრე უნდა წავსულიყავი', text: 'Кот дёрнул стоп-кран, и ты успел.', items: kit.items(['go_me', 'go_now', 'taxi_we', 'home_me']) } }),

  () => ({ act: 2, title: 'Дневник кота', sub: 'ცუდი დღე', levels: [
    { review: true, name: 'Из «И тут вдруг»: комикс', run: recall.beforeSuddenly.comic() },
    { name: 'Дневник кота', run: S.readLevel({ title: 'Дневник кота', text: DIARY, qs: DIARY_QS }) },
    { name: 'Катушки по дневнику', run: rewind({ rounds: 3, mode: 'double', reels: ['home_cat', 'much', 'door_he', 'come_cat', 'cat_cake', 'umb_he'], hint: false }) },
    { name: 'Пишу сам: мой плохой день', run: S.writeLevel(WRITES.day) },
    { name: 'Из прошлых тем', run: recall.random({ n: 2 }) },
  ], end: { big: 'გუშინ ცუდი დღე იყო', text: 'Ты прочитал чужой дневник. Кот не против.', items: DIARY.slice(2, 5).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: игры, история голосовым, «Пишу сам», киносеанс, потом кот спрашивает вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Лучший день Бомборы', sub: ctx.sub, who: 'спрашивает, что вчера пошло не так', qs: kit.shuffle(talk(['q_umb', 'q_late', 'q_do', 'q_who', 'q_told'])), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE(), can: CAN, rules: TALK_RULES,
    })
  },
]
const FINAL_PRE = (): Level[] => [
  { review: true, name: 'Из прошлых тем', run: recall.random() },
  { name: 'Машина времени: всё вперемешку', run: rewind({ rounds: 4, mode: 'double', reels: ['go_bomb', 'wake', 'come_nino', 'tick', 'cat_say', 'late', 'door_he', 'coat_you'], hint: false }) },
  { name: 'Туман на перроне', run: platform({ rounds: 6, mode: 'ear', twist: true, hint: false }) },
  { name: 'История «Мамин день рождения»', run: S.storyListen(STORY.mama, 5, STORY_QS.mama[5]!) },
  { name: 'До поезда и после: кому?', run: platform({ rounds: 5, mode: 'who', hint: false }) },
  { name: 'Пишу сам: поезд ушёл', run: S.writeLevel(WRITES.train) },
  { name: 'Киносеанс «Лучший день Бомборы»', run: rewind({ rounds: 8, mode: 'movie', reels: ['umb', 'wake', 'burnt', 'win', 'coat', 'tick', 'blab', 'call'] }) },
]
const CAN = ['скажу, что мне надо было сделать', 'скажу другу, что ему надо было, и утешу', 'расскажу, кому и что надо было', 'отличу «надо» от «надо было»']

/** Сколько слов и фраз добавляет каждый урок в копилку. */
export const ADDS: number[] = [4, 4, 4, 3, 0, 2, 4, 4, 4, 4, 3, 3, 4, 0, 2]
void P
export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
