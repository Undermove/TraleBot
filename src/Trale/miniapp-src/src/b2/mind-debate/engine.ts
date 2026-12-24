// Модуль «Спор до конца» (mind-debate) — B2.3, план B2.3, раздел 3. Грузится лениво, когда ученик открывает урок.
// Сюжет: пропала рыба, весь двор показывает на кота. Часть I — учимся строить довод, II — взвешивать две стороны,
// III — идём в суд адвокатом. Разгадка всё время на виду: холодильник стоит в углу с первого урока и иногда гудит.
// Грузинский — копией из таблицы 3.11 плана (material.json рядом); кто с хвостиком -ს, а кто без — раздел 0.4 плана.
import { createKit } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { CourtOpts, TowerOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'
import './mind-debate.css'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, recall } = kit
const W = (k: string) => kit.W(k)
const towerLevel = MECHANICS.reasonTowerLevel(kit), courtLevel = MECHANICS.courtLevel(kit)
const tower = (o: TowerOpts): Step => S.of('reasonTowerLevel', towerLevel, o)
const court = (o: CourtOpts): Step => S.of('courtLevel', courtLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`

/* ═════════ Мультики-правила (раздел 3.4) ═════════ */
const EP_STACK: EpisodeDef = {
  title: 'Голое мнение не стоит', cat: { x: 88 },
  props: [{ id: 'claim', ic: 'ep_balloon', x: 52, y: 40, w: 104 }, { id: 'brick', ic: 'ep_brick', x: 34, y: 8, w: 78, off: true }, { id: 'photo', ic: 'ep_photo', x: 34, y: 8, w: 78, off: true }, { id: 'paw', ic: 'ep_paw', x: 78, y: 40, w: 52, off: true }],
  async run(a) {
    a.at(12); a.pose('point'); a.word('ჩემი აზრით', 'по-моему'); await a.wait(1500)
    await a.tap('claim', 'Мнение висит в воздухе. Нажми — посмотрим, устоит ли')
    a.cat('cheer', 'hop'); a.place('claim', 52, 92); a.mood('hungry'); await a.wait(900); a.gone('claim')
    a.note('Кот дунул — и мнение улетело. Под ним ничего не было.'); await a.wait(2400); a.unnote()
    a.place('claim', 56, 30); a.show('claim'); a.show('brick'); a.word('პირველ რიგში', 'прежде всего', 'pirvel')
    await a.drag('brick', 'claim', 'Подставь под мнение причину'); a.place('brick', 56, 8); a.mood('happy'); await a.wait(900)
    a.show('photo'); a.word('მაგალითად', 'например', 'mag')
    await a.drag('photo', 'claim', 'А теперь — пример'); a.place('photo', 40, 8); a.place('brick', 66, 8); a.mood('cheer')
    a.show('paw'); await a.tap('paw', 'Пусть кот бьёт лапой!'); a.cat('hungry'); a.gone('paw')
    a.pose('jump'); a.note('Мнение, причина, пример — и башня стоит.'); await a.wait(3200)
  },
}
const EP_SIDES: EpisodeDef = {
  title: 'Весы', cat: { x: 90 },
  props: [{ id: 'scale', ic: 'ep_scale', x: 54, y: 8, w: 118 }, { id: 'cloud', ic: 'ep_cloud', x: 26, y: 58, w: 46 }, { id: 'sun', ic: 'ep_sun', x: 80, y: 58, w: 46, off: true }, { id: 'even', ic: 'ep_scale0', x: 54, y: 8, w: 118, off: true }, { id: 'flat', ic: 'ep_flat', x: 54, y: 10, w: 92, off: true }],
  async run(a) {
    a.at(10); a.mood('think'); a.word('ერთი მხრივ', 'с одной стороны', 'erti'); await a.wait(1300)
    await a.drag('cloud', 'scale', 'Дорого — это минус. Положи тучу на весы'); a.gone('cloud'); a.mood('hungry'); a.note('Перекосило: одного минуса мало.'); await a.wait(2100); a.unnote()
    a.show('sun'); a.word('მეორე მხრივ', 'с другой стороны', 'meore')
    await a.drag('sun', 'scale', 'Зато вкусно! Положи солнце на другую чашу'); a.gone('sun'); a.gone('scale'); a.show('even'); a.mood('cheer'); a.cat('cheer', 'hop'); await a.wait(1400)
    a.gone('even'); a.show('flat'); a.word('ბინა პატარაა', 'квартира маленькая'); await a.wait(1500)
    a.word('სამაგიეროდ', 'зато', 'samag'); await a.tap('flat', 'Маленькая, зато… Нажми на квартиру')
    a.word('ნათელი და მყუდროა', 'светлая и уютная'); a.mood('cheer')
    a.note(`Минус, ${ka('სამაგიეროდ')}, плюс.`); await a.wait(3200)
  },
}
const EP_COURT: EpisodeDef = {
  title: 'Как говорить в суде', cat: { x: 90 },
  props: [{ id: 'dog', ic: 'ep_dog', x: 47, y: 8, w: 84 }, { id: 'shade', ic: 'ep_shade', x: 67, y: 44, w: 84, off: true }, { id: 'fish', ic: 'ep_fish', x: 58, y: 12, w: 72, off: true }, { id: 'tag', ic: 'ep_tag', x: 30, y: 48, w: 60, off: true }, { id: 'fridge', ic: 'ep_fridge', x: 60, y: 6, w: 104, off: true }, { id: 'judge', ic: 'ep_judge', x: 54, y: 8, w: 104, off: true }],
  async run(a) {
    a.at(10); a.word('თქვა, რომ', 'сказал, что', 'tkva')
    await a.tap('dog', 'Свидетель что-то видел. Нажми — пусть расскажет'); a.show('shade'); a.note(`${ka('თქვა, რომ')} — и дальше что угодно.`); await a.wait(2300); a.unnote()
    a.gone('dog'); a.gone('shade'); a.show('fish'); a.show('tag'); a.word('რომელიც', 'который', 'romel')
    await a.drag('tag', 'fish', 'Улике нужна бирка: какая это рыба?'); a.place('tag', 72, 40); a.note(`Та, ${ka('რომელიც')}… — и все поняли, о какой речь.`); await a.wait(2300); a.unnote()
    a.gone('fish'); a.gone('tag'); a.show('fridge'); a.mood('think'); a.word('თურმე', 'оказывается', 'turme')
    await a.tap('fridge', 'А что это гудит в углу? Нажми'); a.fx('fridge', 'db-hum'); a.catSay('?'); a.note('Пока закрыт. Но запомни его.'); await a.wait(2200); a.unnote(); a.catHush()
    a.gone('fridge'); a.show('judge'); a.word('უნდა ეთქვა', 'надо было сказать'); a.mood('hungry')
    await a.tap('judge', 'А судья грозит половником. Нажми на него'); a.cat('happy', 'hop'); a.mood('cheer'); a.note('Четыре фразы — и ты готов защищать кота.'); await a.wait(3000)
  },
}

/* ═════════ Сортировки ═════════ */
// связка спрятана за «…»: решает смысл, а не первое слово
const card = (k: string, side: 'l' | 'r', frame: string, why: string): SortCard => ({ ic: String(W(k).ic), frame, ru: '', side, audio: k, why })
const cut = (k: string) => '… ' + W(k).ka.split(', ').slice(1).join(', ')
const REASON = { l: { cap: 'причина', ka: 'პირველ რიგში' }, r: { cap: 'пример', ka: 'მაგალითად' } }
const reasons = () => kit.shuffle([
  ...['sea_1', 'cat_1', 'kh_1'].map((k) => card(k, 'l', cut(k), `${up1(W(k).ru)}: это причина`)),
  ...['sea_ex', 'cat_ex', 'kh_ex'].map((k) => card(k, 'r', cut(k), `${up1(W(k).ru)}: это случай из жизни, пример`)),
])
const SIGN = { l: { cap: 'минус', ka: 'ერთი მხრივ' }, r: { cap: 'плюс', ka: 'სამაგიეროდ' } }
const signs = (): SortCard[] => kit.shuffle(([
  ['ar_flat', 'l', 'ბინა პატარაა', 'квартира маленькая'], ['ar_street', 'l', 'ხმაურია', 'шумно'], ['ar_mount', 'l', 'მთაში ცივა', 'в горах холодно'],
  ['ar_food', 'r', 'გემრიელია', 'вкусно'], ['sea_2', 'r', 'ზღვაზე თბილა', 'на море тепло'], ['mt_1', 'r', 'სუფთა ჰაერია', 'чистый воздух'],
] as [string, 'l' | 'r', string, string][]).map(([k, side, f, ru]) => ({ ...card(k, side, f, `${ka(f)} — ${ru}: ${side === 'l' ? 'это минус' : 'это плюс'}`), audio: undefined })))
const TOLD = { l: { cap: 'он сказал', ka: 'თქვა, რომ' }, r: { cap: 'оказалось', ka: 'თურმე' } }
const told = () => kit.shuffle([
  ...['t_cake', 't_yard', 't_win'].map((k) => card(k, 'l', W(k).ka, `${ka('თქვა, რომ')} — это чьи-то слова: ${W(k).ru}`)),
  ...['w_cake', 'w_key', 'w_win'].map((k) => card(k, 'r', W(k).ka, `${ka('თურმე')} — это правда выплыла: ${W(k).ru}`)),
])
function up1(s: string) { return s[0].toUpperCase() + s.slice(1) }

/* ═════════ «Пишу сам» и разбор (раздел 3.8) ═════════ */
const TAIL: Record<string, string> = { 'ნინო': 'ნინოს', 'კატა': 'კატას', 'ბომბორა': 'ბომბორას', 'ძაღლი': 'ძაღლს' }
const DEED = ['შეუჭამია', 'აუღია', 'გაუღია', 'დაუკარგავს']
const RULES: ReviewRules = {
  verbs: ['უკეთესია', 'ლამაზია', 'თბილა', 'წავიდეთ', 'ცივა', 'ჰაერია', 'ვიყავი', 'მომეწონა', 'მირჩევნია', 'ჯობია', 'გემრიელია', 'იაფია', 'ძვირია', 'ხმაურია', 'არის', 'არა', 'ეძინა', 'იყო', 'თქვა', 'უყვარს', 'ყოფილა', 'გაეღო', 'ეთქვა', 'უდანაშაულოა', 'დამნაშავეა', 'ნიშნავს', 'გააღო', 'ჭკვიანია', 'მეძინა', 'ხალხია', 'პატარაა', 'მყუდროა', 'ნათელია', 'ღირს', 'იყიდა', 'შეჭამა', 'გეთანხმები', 'ღია', ...DEED],
  verbsHint: 'Не хватает главного слова: какое оно, что было, что сделал…',
  ru: { 'ჩემი': 'моё', 'აზრით': 'мнение: по-моему', 'ზღვა': 'море', 'ზღვაზე': 'на море', 'მთა': 'горы', 'მთაში': 'в горах, в горы', 'უკეთესია': 'лучше', 'ვიდრე': 'чем', 'პირველ': 'прежде', 'რიგში': 'всего', 'ლამაზია': 'красиво', 'გარდა': 'кроме', 'ამისა': 'того', 'თბილა': 'тепло', 'ასე': 'так', 'რომ': 'что', 'წავიდეთ': 'поехали',
    'ერთი': 'один', 'მეორე': 'другой', 'მხრივ': 'со стороны', 'ცივა': 'холодно', 'სუფთა': 'чистый', 'ჰაერია': 'воздух', 'სამაგიეროდ': 'зато', 'მოკლედ': 'короче', 'მაგალითად': 'например', 'გუშინ': 'вчера', 'ვიყავი': 'я был', 'და': 'и', 'ძალიან': 'очень', 'მომეწონა': 'мне понравилось', 'ჯერ': 'сначала',
    'კატა': 'кот', 'კატას': 'кот, коту', 'დამნაშავე': 'виновный', 'დამნაშავეა': 'виновен', 'უდანაშაულოა': 'невиновен', 'არ': 'не', 'არის': 'есть', 'ეძინა': 'спал', 'მოწმემ': 'свидетель', 'თქვა': 'сказал', 'ფანჯარასთან': 'у окна', 'იყო': 'был', 'სამზარეულოს': 'кухни', 'კარი': 'дверь', 'ღია': 'открыто', 'ფანჯარა': 'окно', 'ეზოში': 'во дворе',
    'თურმე': 'оказывается', 'თევზი': 'рыба', 'მაცივარში': 'в холодильнике', 'ყოფილა': 'была', 'ბომბორას': 'Бомборе', 'ბომბორა': 'Бомбора', 'მაცივარი': 'холодильник', 'უნდა': 'надо', 'გაეღო': 'открыть (ему, ей)', 'ეთქვა': 'сказать (ему, ей)', 'სიმართლე': 'правда', 'უყვარს': 'любит', 'მე': 'я', 'მირჩევნია': 'предпочитаю', 'ძაღლი': 'собака', 'ძაღლს': 'собака', 'ნინოს': 'Нино', 'ნინო': 'Нино', 'ჭკვიანია': 'умная', 'მეძინა': 'я спал', 'მაგრამ': 'но', 'მოწმე': 'свидетель', 'რომელიც': 'который', 'გაგეღო': 'открыть (тебе)', 'ტორტი': 'торт', 'ყველი': 'сыр', 'შეუჭამია': 'оказывается, съел', 'ხალხია': 'народ', 'ბევრი': 'много', 'იაფია': 'дёшево', 'ძვირია': 'дорого', 'გემრიელია': 'вкусно' },
  topics: { tower: '«Во-первых»', sides: '«С одной стороны»', tail: '«Свидетель хитрит»' },
  praise: 'Башня из твоих фраз стоит: кот дул, дул — и ушёл.',
  soft: true,
  checks: [
    // «с одной стороны» без «с другой»
    (words, _out, fixes, topics) => { if (words.includes('ერთი') && words.includes('მხრივ') && !words.includes('მეორე') && words.length <= 5) { fixes.push(`А с другой стороны? Добавь ${ka('მეორე მხრივ')}`); topics.add('sides') } },
    // «оказывается, съел» — кто с хвостиком
    (words, out, fixes, topics) => {
      if (!words.some((w) => DEED.includes(w) || w === 'გაეღო' || w === 'ეთქვა')) return
      words.forEach((w, i) => { if (!TAIL[w]) return; out[i] = `<s>${w}</s> <ins>${TAIL[w]}</ins>`; fixes.push(`Кто это сделал? Добавь хвостик: ${ka(TAIL[w])}`); topics.add('tail') })
    },
  ],
}
/** Вопросы урока 5: один из данных модуля и две просьбы «скажи». */
const SAY_QS: TalkQ[] = [
  { ru: 'Скажи: «прежде всего, море красивое»', q: 'прежде всего, море красивое', words: ['პირველ', 'რიგში', 'ზღვა', 'ლამაზია', 'მთა'] },
  { ru: 'Скажи: «так что поехали в горы»', q: 'так что поехали в горы', words: ['ასე', 'რომ', 'მთაში', 'წავიდეთ', 'ზღვაზე'] },
]
/** Все вопросы разговоров (уроки 5 и 15): верные слова и ловушки. */
export const TALKS: { answer: string[]; traps: string[] }[] = [
  ...DATA.QUESTIONS.map((q) => ({ answer: q.answer, traps: q.traps ?? [] })),
  ...SAY_QS.map((q) => ({ answer: q.words.slice(0, 4), traps: q.words.slice(4) })),
]
/** Разбор разговора: плитка-ловушка всегда поправляется — на слово, которое сюда просится, или вычёркивается. */
export const TALK_RULES: ReviewRules = {
  ...RULES,
  checks: [
    (words, out, fixes) => {
      const hit = (q: (typeof TALKS)[number]) => q.answer.filter((w) => words.includes(w)).length
      const q = TALKS.filter((x) => x.traps.some((w) => words.includes(w)) && hit(x) * 2 >= x.answer.length && words.every((w) => x.answer.includes(w) || x.traps.includes(w))).sort((a, b) => hit(b) - hit(a))[0]
      if (!q) return
      const lost = q.answer.filter((w) => !words.includes(w))
      words.forEach((w, i) => {
        if (!q.traps.includes(w)) return
        // сначала слово с тем же началом (კატა → კატას), потом — с того же места, потом любое недостающее
        const at = Math.max(lost.findIndex((x) => x.slice(0, 3) === w.slice(0, 3)), lost.indexOf(q.answer[i] ?? '')), to = lost.length ? lost.splice(Math.max(0, at), 1)[0] : ''
        out[i] = to ? `<s>${w}</s> <ins>${to}</ins>` : `<s>${w}</s>`
        fixes.push(to ? `${ka(w)} — «${RULES.ru![w]}». Сюда просится ${ka(to)} — «${RULES.ru![to]}»` : `${ka(w)} — «${RULES.ru![w]}», здесь лишнее`)
      })
    },
    ...RULES.checks!.map((f): typeof f => (words, out, fixes, topics) => { if (!out.some((x) => x.includes('<s>'))) f(words, out, fixes, topics) }),
  ],
}
// образцы — без запятых и точек: на грузинской клавиатуре набора их нет, разбор их не требует
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
const ask = (k: string) => ({ ka: DATA.PHRASES[k].ka, ru: DATA.PHRASES[k].ru, a: k })
export const WRITES: Record<string, WriteOpts> = {
  sea: {
    topic: 'Море или горы? Докажи, чтобы кот не сдул', ask: ask('why'), pics: ['sea_o'], min: 3,
    need: [{ label: 'мнение: ჩემი აზრით', hasAny: ['აზრით', 'მირჩევნია'] }, { label: 'причина', hasAny: ['რიგში', 'ამისა', 'მაგალითად'] }, { label: 'вывод', hasAny: ['წავიდეთ', 'მოკლედ'] }],
    rules: rules(['ჩემი აზრით ზღვა უკეთესია ვიდრე მთა', 'პირველ რიგში ზღვა ლამაზია', 'გარდა ამისა ზღვაზე თბილა', 'ასე რომ ზღვაზე წავიდეთ']),
    bank: ['ჩემი', 'აზრით', 'ზღვა', 'უკეთესია', 'ვიდრე', 'მთა', 'პირველ', 'რიგში', 'ლამაზია', 'გარდა', 'ამისა', 'ზღვაზე', 'თბილა', 'ასე', 'რომ', 'წავიდეთ'],
  },
  sides: {
    topic: 'Горы: что плохо, что хорошо и едем ли', ask: ask('why'), pics: ['ar_mount'], min: 3,
    need: [{ label: 'две стороны: ერთი მხრივ, მეორე მხრივ', hasAny: ['მეორე'] }, { label: 'зато: სამაგიეროდ', hasAny: ['სამაგიეროდ'] }, { label: 'вывод: მოკლედ', hasAny: ['მოკლედ', 'წავიდეთ'] }],
    rules: rules(['ერთი მხრივ მთაში ცივა მეორე მხრივ სუფთა ჰაერია', 'მთაში ცივა სამაგიეროდ ლამაზია', 'მოკლედ მთაში წავიდეთ']),
    bank: ['ერთი', 'მეორე', 'მხრივ', 'მთაში', 'ცივა', 'სუფთა', 'ჰაერია', 'სამაგიეროდ', 'ლამაზია', 'მოკლედ', 'წავიდეთ'], fold: true,
  },
  defend: {
    topic: 'Защити кота: он не виноват, и вот почему', ask: ask('why'), pics: ['law_1'], min: 3,
    need: [{ label: 'мнение: ჩემი აზრით', hasAny: ['აზრით'] }, { label: 'что делал кот', hasAny: ['ეძინა', 'იყო'] }, { label: 'свидетель: თქვა, რომ', hasAny: ['თქვა'] }],
    rules: rules(['ჩემი აზრით კატა დამნაშავე არ არის', 'პირველ რიგში კატას ეძინა', 'მოწმემ თქვა რომ კატა ფანჯარასთან იყო']),
    bank: ['ჩემი', 'აზრით', 'კატა', 'დამნაშავე', 'არ', 'არის', 'პირველ', 'რიგში', 'კატას', 'ეძინა', 'მოწმემ', 'თქვა', 'რომ', 'ფანჯარასთან', 'იყო'], fold: true,
  },
  verdict: {
    topic: 'Напиши приговор: что оказалось и кому что надо было', ask: ask('q_where'), pics: ['w_fish', 's_inno'], min: 3,
    need: [{ label: 'что оказалось: თურმე', hasAny: ['თურმე'] }, { label: 'кому что надо было: უნდა', hasAny: ['უნდა'] }, { label: 'вывод про кота', hasAny: ['უდანაშაულოა', 'დამნაშავე'] }],
    rules: rules(['თურმე თევზი მაცივარში ყოფილა', 'ბომბორას ჯერ მაცივარი უნდა გაეღო', 'ასე რომ კატა უდანაშაულოა']),
  },
}

/* ═════════ Речь адвоката (урок 14); конец дописываем уже в суде ═════════ */
const SPEECH = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k] as [string, string, string])
const SPEECH_QS: [string, boolean][] = [['Свидетель видел кота у окна', true], ['Кот в это время обедал', false], ['Кот любит рыбу', true], ['Дверь кухни была заперта', false]]

/* ═════════ Уроки (раздел 3.5): три части по пять ═════════ */
const talk = (): TalkQ[] => DATA.QUESTIONS.map((q) => ({ ka: q.ka, q: q.ru, audio: q.audio, words: [...q.answer, ...(q.traps ?? [])] }))
const PLAN: LessonFactory[] = [
  // ── Часть I. Довод ──
  () => ({ act: 0, title: 'Во-первых', sub: 'პირველ რიგში', levels: [
    { review: true, name: 'Из «Согласен, но…»: канат', run: recall.use('mind-agree.ropeLevel', { rounds: 2, mode: 'pair' }, recall.ifWhy.argue()) },
    { name: 'Мультик: голое мнение не стоит', run: S.episode(EP_STACK) },
    { name: 'Башня против лапы', run: tower({ towers: 1, mode: 'shape', pool: ['sea'], ru: true, hint: true }) },
    { name: 'Прежде всего и во-первых', run: S.learnRow(['pirvel', 'jer1']) },
    { name: 'Башня за кошку', run: tower({ towers: 1, mode: 'shape', pool: ['cat'], parts: ['o', 'one', 'so'], ru: true }) },
  ], end: { big: 'პირველ რიგში', text: 'Две башни до балкона. Хачапури был близко.', items: kit.items(['pirvel', 'jer1', 'sea_1']) } }),

  () => ({ act: 0, title: 'Например', sub: 'მაგალითად', levels: [
    { review: true, name: 'Башня против лапы', run: tower({ towers: 1, mode: 'shape', pool: ['sea'], ru: true }) },
    { name: 'Пример', run: S.learnRow(['mag', 'magaliti']) },
    { name: 'Причина или пример', run: S.sortRounds({ cards: reasons(), zones: REASON, intro: 'Причина — почему. Пример — случай из жизни' }) },
    { name: 'История «Хинкали или хачапури»', run: S.storyListen(STORY.khinkali, 1, STORY_QS.khinkali[1]!) },
    { name: 'Башня: читай первые слова', run: tower({ towers: 1, mode: 'words', pool: ['cat'] }) },
  ], end: { big: 'მაგალითად', text: 'С примером башню не сдуешь.', items: kit.items(['mag', 'magaliti', 'cat_ex']) } }),

  () => ({ act: 0, title: 'Кроме того', sub: 'გარდა ამისა', levels: [
    { review: true, name: 'Из «Надо было…»: поезд', run: recall.use('mind-should.platformLevel', { rounds: 3, mode: 'say' }, recall.ifThen.must()) },
    { name: 'И ещё причина', run: S.learnRow(['garda', 'sea_2', 'kh_2']) },
    { name: 'Две башни', run: tower({ towers: 2, mode: 'words', pool: ['khach', 'sea'] }) },
    { name: 'Поймай довод на слух', run: S.bubbleRounds({ pool: ['cat_2', 'sea_2', 'kh_2', 'kh_1'], n: 3, rounds: 3, listen: true, hint: false }) },
  ], end: { big: 'გარდა ამისა', text: 'Одна причина хорошо, две — уже спор.', items: kit.items(['garda', 'sea_2', 'kh_2']) } }),

  () => ({ act: 0, title: 'Так что', sub: 'ასე რომ', levels: [
    { review: true, name: 'Из «Потому что»: цепочка', run: recall.use('if-why.chainLevel', { links: 3, glue: ['because', 'so', 'to'], rounds: 2 }) },
    { name: 'Вывод', run: S.learnRow(['ase', 'sea_so', 'cat_so']) },
    { name: 'В башне чужие', run: tower({ towers: 2, mode: 'spy', pool: ['cat', 'sea'] }) },
    { name: 'Собери довод по порядку', run: S.orderLevel({ keys: ['mt_o', 'mt_1', 'mt_but', 'mt_so'], listen: true, who: 'Нино', sub: 'доказывает, что в горах лучше' }) },
    { name: 'Пишу сам: море или горы', run: S.writeLevel(WRITES.sea) },
  ], end: { big: 'ასე რომ, ზღვაზე წავიდეთ', text: 'Мнение, причина, вывод. Поехали!', items: kit.items(['ase', 'sea_so', 'cat_so']) } }),

  // урок 5 — финал части I
  (ctx) => {
    kit.talkGame({
      title: 'Башня на балкон', sub: ctx.sub, who: 'хочет знать, почему ты так думаешь', ka: true, kbd: 'ka', again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES,
      pre: [
        { review: true, name: 'Из прошлых тем', run: recall.random() },
        { name: 'В башне чужие', run: tower({ towers: 2, mode: 'spy', pool: ['mount', 'khach'] }) },
        { name: 'История «Квартира»', run: S.storyListen(STORY.flat, 2, STORY_QS.flat[2]!) },
        { name: 'Кот строит рядом', run: tower({ towers: 2, mode: 'race', pool: ['cat', 'mount'], hint: false }) },
      ],
      qs: kit.shuffle([
        { ka: DATA.PHRASES.q_pet.ka, q: DATA.PHRASES.q_pet.ru, audio: 'q_pet', words: ['მე', 'კატა', 'მირჩევნია', 'მაგრამ', 'ვიდრე'] },
        ...SAY_QS,
      ] as TalkQ[]),
    })
  },

  // ── Часть II. С одной стороны… ──
  () => ({ act: 1, title: 'С одной стороны', sub: 'ერთი მხრივ', levels: [
    { review: true, name: 'Из «Дома»: расставь мебель', run: recall.use('city-home.furnishLevel', { asks: [{ thing: 'magida', room: 'kitchen' }, { thing: 'satsoli', room: 'bedroom' }] }) },
    { name: 'Мультик: весы', run: S.episode(EP_SIDES) },
    { name: 'Уравновесь кота', run: tower({ towers: 2, mode: 'arms', pool: ['food', 'street'], ru: true, hint: true }) },
    { name: 'Пары: две стороны', run: S.pairsLevel(['ar_food', 'ar_mount', 'ar_street', 'erti']) },
  ], end: { big: 'ერთი მხრივ', text: 'Весы стоят ровно, кот на середине.', items: kit.items(['erti', 'meore', 'ar_food']) } }),

  () => ({ act: 1, title: 'Зато', sub: 'სამაგიეროდ', levels: [
    { review: true, name: 'Весы', run: tower({ towers: 1, mode: 'arms', pool: ['mount'] }) },
    { name: 'Зато!', run: S.learnRow(['samag', 'ar_flat', 'ar_sea']) },
    { name: 'Минус или плюс', run: S.sortRounds({ cards: signs(), zones: SIGN, intro: 'Минус — влево, плюс — вправо' }) },
    { name: 'История «Кто съел рыбу?»', run: S.storyListen(STORY.fish, 3, STORY_QS.fish[3]!) },
    { name: 'Весы: минус, зато плюс', run: tower({ towers: 2, mode: 'arms', pool: ['flat', 'sea'] }) },
  ], end: { big: 'სამაგიეროდ', text: 'Маленькая, зато светлая. Теперь так можно про всё.', items: kit.items(['samag', 'ar_flat', 'ar_sea']) } }),

  () => ({ act: 1, title: 'Короче', sub: 'მოკლედ', levels: [
    { review: true, name: 'Из «Согласен, но…»: чайник', run: recall.use('mind-agree.coolLevel', { rounds: 2, mode: 'two' }, recall.ifDream.would()) },
    { name: 'Короче и в итоге', run: S.learnRow(['mokled', 'sabol', 'mt_end']) },
    { name: 'Башня вверх ногами', run: tower({ towers: 2, mode: 'race', pool: ['khach', 'mount2'], flip: true }) },
    { name: 'Поймай на слух', run: S.catchLevel({ pool: ['mokled', 'samag', 'garda', 'mag', 'ase'], rounds: 4 }) },
  ], end: { big: 'მოკლედ', text: 'Кот начал с конца, а ты всё перевернул.', items: kit.items(['mokled', 'sabol', 'mt_end']) } }),

  () => ({ act: 1, title: 'Это ничего не значит', sub: 'ეს არაფერს ნიშნავს', levels: [
    { review: true, name: 'Из «Надо было…»: машина времени', run: recall.use('mind-should.rewindLevel', { rounds: 2, mode: 'find' }, recall.beforeSuddenly.comic()) },
    { name: 'Спорим с гусем', run: S.learnRow(['nothing', 'disagree']) },
    { name: 'Дело «Торт»', run: court({ cases: ['cake'], acts: ['witness', 'object', 'twist'], ru: true, hint: true }) },
    { name: 'История «Кто съел рыбу?» по кадрам', run: S.storyListen(STORY.fish, 4, STORY_QS.fish[4]!) },
    { name: 'Пишу сам: две стороны', run: S.writeLevel(WRITES.sides) },
  ], end: { big: 'ეს არაფერს ნიშნავს', text: 'Гусь без парика, торт раскрыт.', items: kit.items(['nothing', 'disagree', 'w_cake']) } }),

  () => ({ act: 1, title: 'Спор двора', sub: 'ავტობუსი იაფია', levels: [
    { review: true, name: 'Из прошлых тем', run: recall.random() },
    { name: 'Кот строит рядом', run: tower({ towers: 3, mode: 'race', pool: ['sea', 'khach', 'cat'] }) },
    { name: 'Дело «Торт» на слух', run: court({ cases: ['cake'], acts: ['witness', 'proof', 'object', 'speech'], ear: true }) },
    { name: 'Весы: всё сразу', run: tower({ towers: 2, mode: 'arms', pool: ['mount2', 'street'] }) },
  ], end: { big: 'ავტობუსი იაფია, სამაგიეროდ მატარებელი უფრო სწრაფია', text: 'Публика заняла скамьи. Пора в суд.', items: kit.items(['ar_bus', 'ase', 'meore', 'garda']) } }),

  // ── Часть III. Кошачий суд ──
  () => ({ act: 2, title: 'Суд идёт', sub: 'მოსამართლე', levels: [
    { review: true, name: 'Из «Оказывается…»: фонарик', run: recall.use('say-turns-out.torchLevel', { rounds: 1, mode: 'find', traps: 3 }) },
    { name: 'Мультик: как говорить в суде', run: S.episode(EP_COURT) },
    { name: 'Кто есть кто в суде', run: S.learnRow(['mosam', 'motsme', 'advok', 'mtkits']) },
    { name: 'Дело «Ключ»', run: court({ cases: ['key'], acts: ['witness', 'proof', 'twist', 'speech'] }) },
  ], end: { big: 'მოწმე', text: 'Ключ нашёлся. Кот всё видел и молчал.', items: kit.items(['mosam', 'motsme', 'advok', 'mtkits']) } }),

  () => ({ act: 2, title: 'Виновен?', sub: 'დამნაშავე', levels: [
    { review: true, name: 'Из «Который»: угадай, кого загадали', run: recall.use('real-which.lineupLevel', { rounds: 2, windows: 6, clues: 2, known: ['laugh', 'sing', 'draw', 'dance', 'news', 'coffee', 'sit', 'stand'] }, court({ cases: ['cake', 'key'], acts: ['proof'] })) },
    { name: 'Виновен или нет', run: S.learnRow(['damnash', 'udanash']) },
    { name: 'История «Свидетель»', run: S.storyListen(STORY.witness, 5, STORY_QS.witness[5]!) },
    { name: 'Дело «Окно»: гусь перевирает', run: court({ cases: ['window'], acts: ['witness', 'object', 'proof', 'twist', 'speech'] }) },
  ], end: { big: 'კატა უდანაშაულოა', text: 'Окно открыла Нино. Коту — рыбку за нервы.', items: kit.items(['damnash', 'udanash', 's_not']) } }),

  () => ({ act: 2, title: 'Свидетель хитрит', sub: 'თურმე', levels: [
    { review: true, name: 'Из «Он сказал»: сплетни', run: recall.use('say-told.gossipLevel', { rounds: 2, to: 'both' }, recall.use('say-turns-out.cameraLevel', { rounds: 1, mode: 'stick' })) },
    { name: 'Дело «Сыр» на слух', run: court({ cases: ['cheese'], acts: ['witness', 'object', 'proof', 'twist', 'speech'], ear: true }) },
    { name: 'Сказал или оказалось', run: S.sortRounds({ cards: told(), zones: TOLD, intro: 'Чьи-то слова — влево, правда — вправо' }) },
    { name: 'Что надо было виноватым', run: recall.use('mind-should.rewindLevel', { rounds: 3, mode: 'other', reels: ['cat_say', 'call_nino', 'umb_he'] }, S.pairsLevel(['w_cheese', 'w_key', 's_say', 's_truth'])) },
  ], end: { big: 'თურმე ძაღლს ყველი შეუჭამია', text: 'Свидетель сам и съел. Бывает.', items: kit.items(['turme', 'tkva', 'w_cheese']) } }),

  () => ({ act: 2, title: 'Речь адвоката', sub: 'ადვოკატი', levels: [
    { review: true, name: 'Из «Тогда и сейчас»: альбом', run: recall.use('before-child.albumLevel', { rounds: 2, mode: 'text', who: 'mix' }) },
    { name: 'Черновик речи: конец допишем в суде', run: S.readLevel({ title: 'Речь адвоката', text: SPEECH, qs: SPEECH_QS }) },
    { name: 'Башня из речи', run: tower({ towers: 2, mode: 'spy', pool: ['law', 'cat'] }) },
    { name: 'Пишу сам: защити кота', run: S.writeLevel(WRITES.defend) },
    { name: 'Из прошлых тем', run: recall.random({ n: 2 }) },
  ], end: { big: 'კატა დამნაშავე არ არის', text: 'Речь готова. Кот гладит галстук.', items: kit.items(['law_o', 'law_1', 'law_2', 'law_so']) } }),

  // ── Урок 15. Большой суд ──
  (ctx) => {
    kit.talkGame({
      title: 'Большой суд', sub: ctx.sub, who: 'судья: у него к тебе вопросы', qs: talk(), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE(), can: CAN, rules: TALK_RULES,
    })
  },
]
const FINAL_PRE = (): Level[] => [
  { review: true, name: 'Из прошлых тем', run: recall.random() },
  { name: 'Кот строит рядом', run: tower({ towers: 2, mode: 'race', pool: ['law', 'khach'] }) },
  { name: 'Дело «Рыба»: свидетели, гусь, улики', run: court({ cases: ['fish'], acts: ['witness', 'object', 'proof'], ear: true }) },
  { name: 'История «Приговор»', run: S.storyListen(STORY.verdict, 5, STORY_QS.verdict[5]!) },
  { name: 'Пишу сам: приговор', run: S.writeLevel(WRITES.verdict) },
  { name: 'Последнее слово', run: court({ cases: ['fish'], acts: ['twist', 'speech'], credits: true }) },
]
const CAN = ['построю довод: мнение, причина, пример, вывод', 'взвешу две стороны и скажу «зато»', 'вежливо поспорю: «не согласен», «это ничего не значит»', 'перескажу, кто что сказал и что оказалось на самом деле']

/** Сколько слов и фраз добавляет каждый урок в копилку. */
export const ADDS: number[] = [2, 2, 3, 3, 0, 2, 3, 3, 2, 1, 4, 2, 2, 0, 0]
export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
