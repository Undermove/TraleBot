// Модуль «Для кого» (like-gift) — раздел 10 плана B1. Грузится лениво, когда ученик открывает урок.
// Сюжет: канун Нового года и день рождения Нино. Бомбора пакует подарки, вешает бирки «кому», встречает гостей.
// Главное правило без терминов: ი — себе (ვიყიდე), უ — ему, ей (ვუყიდე); «маме» — с უ (დედას ვუყიდე), «для мамы» — დედისთვის … ვიყიდე.
// Грузинский — копией из таблицы 17.6 плана и репозитория (material.json рядом); ⚑ — составные фразы (список в material.json).
import { createKit, talkQs, talkRules } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS, TO_RU } from './mechanics'
import type { GuestsOpts, WrapOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const W = (k: string) => kit.W(k)
const wrapLevel = MECHANICS.wrapLevel(kit), guestsLevel = MECHANICS.guestsLevel(kit)
const wrap = (o: WrapOpts): Step => S.of('wrapLevel', wrapLevel, o)
const guests = (o: GuestsOpts): Step => S.of('guestsLevel', guestsLevel, o)
const wrapPart = (o: Omit<WrapOpts, 'lbl'>): Part => P.of('wrapLevel', wrapLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
Object.assign(kit.CAP, { whom: 'кому', what: 'что', did: 'сделал' })
const nino = (sub = 'спрашивает про подарки') => kit.chatEl('Нино', sub)

/* ═════════ Колоды «Упаковки»: что уже знакомо к уроку ═════════ */
const FOR_1 = ['chemtvis', 'shentvis', 'ninostvis', 'es_shentvis']
const FOR_2 = [...FOR_1, 'dedistvis', 'mistvis', 'es_shentvisaa']
const NOW_3 = ['vimzadeb', 'vumzadeb', 'p_tamar']
const NOW_4 = [...NOW_3, 'vitser', 'vutser', 'p_deda_tserili']
const NOW_5 = [...NOW_4, 'viketeb', 'vuketeb', 'p_sauzme', 'p_mas_sachukars']
const PAST_6 = ['viqide', 'vuqide', 'giqide', 'p_shen_sachukari']
const PAST_7 = [...PAST_6, 'miqida', 'p_mamam', 'p_dedas_qvavilebi', 'p_dedas_sachukari']
const PAST_8 = [...PAST_7, 'gachuqe', 'machuqa', 'p_nino_tsigni', 'p_ninom_machuqa', 'p_dedistvis_sachukari', 'p_ninostvis_torti']
const FUT_9 = ['viqidi', 'vuqidi', 'p_dedas_vuqidi', 'p_mogtsem']
const PAST_11 = [...PAST_8, 'gavugzavne', 'gamogigzavne', 'gamomigzavna', 'p_message', 'p_ninom_message']
const PAST_12 = [...PAST_11, 'davureke', 'damireka', 'p_dedas_davureke', 'vutkhari', 'mitkhra', 'p_tvitom']
const ALL = [...FOR_2, ...NOW_5, ...PAST_12, ...FUT_9, 'movumzade', 'mogimzade', 'p_dedas_vakhshami', 'gavukete', 'mogimzadeb', 'gagiketeb', 'p_tu_mokhval']

/* ═════════ Мультики-правила (раздел 10.3): ученик сам двигает сюжет, слово меняется на глазах ═════════ */
const EP_FOR_WHOM: EpisodeDef = {
  title: 'Для кого подарок?', cat: { x: 84 }, props: [{ id: 'red', ic: 'gift_red', x: 50, y: 12, w: 54 }, { id: 'blue', ic: 'gift_blue', x: 50, y: 12, w: 54, off: true }, { id: 'teal', ic: 'gift_teal', x: 50, y: 12, w: 54, off: true }],
  async run(a) {
    a.at(22); a.cat('happy', 'tilt'); a.catSay('ეს ვისთვის?', 'q_es_vistvis'); await a.wait(1600)
    a.note(`${ka('ვისთვის?')} — для кого? Кот увидел коробку и хочет знать.`); await a.wait(2600); a.unnote(); a.catHush()
    a.word('ჩემთვის', 'для меня', 'chemtvis')
    await a.tap('red', 'Красная коробка — Бомборе. Нажми на неё')
    a.mood('cheer'); a.gone('red'); a.show('blue'); a.pose('point')
    a.word('შენთვის', 'для тебя', 'shentvis')
    await a.tap('blue', 'А синяя — тебе. Нажми')
    a.gone('blue'); a.show('teal'); a.pose('rest')
    a.word('ნინო', 'Нино', 'past-who:nino'); await a.wait(700)
    await a.join('სთვის', `А эта — для Нино. Прилепи хвост ${ka('სთვის')}`, { to: 'ნინოსთვის', toRu: 'для Нино', toA: 'ninostvis' })
    a.note(`Хвост ${ka('თვის')} — «для»: ${ka('ჩემთვის')}, ${ka('შენთვის')}, ${ka('ნინოსთვის')}.`); await a.wait(3400); a.unnote()
    a.cat('cheer', 'hop'); a.word('ეს შენთვის', 'это тебе', 'es_shentvis'); await a.wait(1800)
  },
}
const EP_FOR_MOM: EpisodeDef = {
  title: 'Подарок маме', cat: { x: 86 }, props: [{ id: 'gift', ic: 'gift_pink', x: 52, y: 12, w: 56 }, { id: 'tag', ic: 'r_mom', x: 54, y: 46, w: 40, off: true }],
  async run(a) {
    a.at(22); a.word('დედა', 'мама', 'past-who:mom'); await a.wait(1000)
    await a.tap('gift', 'Этот подарок Бомбора приготовил маме. Нажми на коробку')
    a.show('tag'); a.pose('point')
    await a.swapAt(3, 'ისთვის', { len: 1, hint: `«Для мамы»: последнюю ${ka('ა')} убери, вместо неё — ${ka('ისთვის')}`, to: 'დედისთვის', toRu: 'для мамы', toA: 'dedistvis', choice: ['ისთვის', 'სთვის'], why: { 'სთვის': `У ${ka('დედა')} хвост другой: ${ka('ა')} уходит, получается ${ka('დედისთვის')}` } })
    a.note(`Нино — ${ka('ნინოსთვის')}, а мама — ${ka('დედისთვის')}: ${ka('ა')} на конце уходит.`); await a.wait(3400); a.unnote()
    a.cat('happy', 'tilt'); a.catSay('მისთვის?', 'mistvis'); await a.wait(1400); a.catHush()
    a.note(`${ka('მისთვის')} — для него, для неё. Кот надеется, что это ему.`); await a.wait(2800); a.unnote()
    a.mood('cheer'); a.word('საჩუქარი', 'подарок', 'sachukari'); await a.wait(1800)
  },
}
const EP_SELF_HIM: EpisodeDef = {
  title: 'Себе или ему', cat: { x: 86 }, props: [{ id: 'pan', ic: 'cook_self', x: 50, y: 12, w: 60 }, { id: 'pan2', ic: 'cook_him', x: 50, y: 12, w: 60, off: true }],
  async run(a) {
    a.at(22); a.word('ვიმზადებ', 'я готовлю (себе)', 'vimzadeb'); await a.wait(900)
    await a.tap('pan', 'Бомбора жарит яичницу себе. Нажми на сковородку')
    a.note(`${ka('ვი')} в начале — себе. Стрелка возвращается к Бомборе.`); await a.wait(2800); a.unnote()
    a.cat('cheer', 'hop'); a.gone('pan'); a.show('pan2')
    await a.swapAt(1, 'უ', { hint: `Кот смотрит голодными глазами — теперь Бомбора готовит ему. Поменяй ${ka('ი')} на ${ka('უ')}`, to: 'ვუმზადებ', toRu: 'я готовлю (ему)', toA: 'vumzadeb', choice: ['უ', 'ი'], why: { 'ი': `${ka('ი')} — себе. А тут кому-то другому: ${ka('უ')}` } })
    a.note(`${ka('ი')} — себе, ${ka('უ')} — ему, ей. Одна буква, и подарок уходит другому.`); await a.wait(3400); a.unnote()
    a.mood('happy'); a.word('მე თამარს საჭმელს ვუმზადებ', 'я готовлю Тамаре еду', 'p_tamar')
    a.note(`${ka('თამარს')} — Тамаре. Раз есть «кому», в глаголе ${ka('უ')}.`); await a.wait(3000)
  },
}
const EP_BOUGHT_YOU: EpisodeDef = {
  title: 'Купил тебе', cat: { x: 86 }, props: [{ id: 'bag', ic: 'bag_self', x: 52, y: 12, w: 58 }, { id: 'bag2', ic: 'bag_him', x: 52, y: 12, w: 58, off: true }, { id: 'bag3', ic: 'bag_you', x: 52, y: 12, w: 58, off: true }],
  async run(a) {
    a.at(22); a.pose('rest'); a.word('ვიყიდე', 'я купил (себе)', 'viqide'); await a.wait(900)
    await a.tap('bag', 'Бомбора вернулся с рынка. Это он купил себе — нажми на пакет')
    a.gone('bag'); a.show('bag2'); a.cat('happy', 'tilt')
    await a.swapAt(1, 'უ', { hint: `А этот пакет — коту. Поменяй ${ka('ი')} на ${ka('უ')}`, to: 'ვუყიდე', toRu: 'я купил (ему)', toA: 'vuqide', choice: ['უ', 'ი'] })
    a.gone('bag2'); a.show('bag3'); a.pose('point'); a.mood('cheer')
    a.word('ვიყიდე', 'я купил (себе)', 'viqide'); await a.wait(500)
    await a.swapAt(0, 'გ', { hint: `А этот — тебе! Тебе — ${ka('გ')} в начале вместо ${ka('ვ')}`, to: 'გიყიდე', toRu: 'я купил тебе', toA: 'giqide', choice: ['გ', 'მ'], why: { 'მ': `${ka('მ')} — «мне»: ${ka('მიყიდა')}, мне купили. А тут тебе: ${ka('გ')}` } })
    a.note(`${ka('ვიყიდე')} — себе, ${ka('ვუყიდე')} — ему, ${ka('გიყიდე')} — тебе.`); await a.wait(3600); a.unnote()
    a.word('შენ საჩუქარი გიყიდე', 'я купил тебе подарок', 'p_shen_sachukari'); await a.wait(1800)
  },
}
const EP_SENT: EpisodeDef = {
  title: 'Письмо летит', cat: { x: 86 }, props: [{ id: 'him', ic: 'send_him', x: 52, y: 12, w: 58 }, { id: 'you', ic: 'send_you', x: 52, y: 12, w: 58, off: true }, { id: 'me', ic: 'message_in', x: 52, y: 12, w: 58, off: true }],
  async run(a) {
    a.at(22); a.word('გავუგზავნე', 'я отправил ему', 'gavugzavne'); await a.wait(800)
    await a.tap('him', 'Бомбора отправляет открытку коту. Нажми — пусть летит')
    a.cat('cheer', 'hop')
    a.note(`${ka('გავუ')}… — отправил ему, ей. Опять ${ka('უ')}: кому-то другому.`); await a.wait(3000); a.unnote()
    a.gone('him'); a.show('you'); a.pose('point')
    a.word('გამოგიგზავნე', 'я отправил тебе', 'gamogigzavne')
    await a.tap('you', 'А эта открытка летит к тебе. Нажми')
    a.note(`${ka('გამოგი')}… — к тебе: ${ka('გ')} — тебе, как в ${ka('გიყიდე')}.`); await a.wait(3200); a.unnote()
    a.gone('you'); a.show('me'); a.mood('cheer')
    a.word('ნინომ შეტყობინება გამომიგზავნა', 'Нино прислала мне сообщение', 'p_ninom_message')
    await a.tap('me', 'И Бомборе пришло сообщение. Открой')
    a.note(`${ka('გამომი')}… — мне: ${ka('მ')} — мне, как в ${ka('მიყიდა')}.`); await a.wait(3200)
  },
}

/* ═════════ Переписка с Нино ═════════ */
const VIS_STEP: NinoStepDef = {
  ask: ['ვის?', 'кому (купил цветы)?', 'q_vis'], pics: ['flowers_mom'], slots: ['whom', 'what', 'did'], need: ['დედას', 'ყვავილები', 'ვუყიდე'],
  tiles: [['დედას', 'whom'], ['დედისთვის', 'whom'], ['ყვავილები', 'what'], ['ვუყიდე', 'did'], ['ვიყიდე', 'did']],
  bad: { 'დედისთვის': `${ka('დედისთვის')} — «для мамы», с ним ${ka('ვიყიდე')}. А «маме» — ${ka('დედას')}`, 'ვიყიდე': `${ka('ვიყიდე')} — себе. Маме — ${ka('ვუყიდე')}, с ${ka('უ')}` },
  audio: 'p_dedas_qvavilebi', ru: 'я купил маме цветы' }
const FOR_STEP: NinoStepDef = {
  ask: ['ეს ვისთვის?', 'это для кого?', 'q_es_vistvis'], pics: ['cake_nino'], slots: ['what', 'whom'], need: ['ეს', 'ნინოსთვის'],
  tiles: [['ეს', 'what'], ['ნინოსთვის', 'whom'], ['ნინოს', 'whom'], ['ჩემთვის', 'whom']],
  bad: { 'ნინოს': `${ka('ნინოს')} — «Нино» (кому). «Для Нино» — ${ka('ნინოსთვის')}`, 'ჩემთვის': `${ka('ჩემთვის')} — для меня. На картинке торт Нино` },
  audio: 'a_es_ninostvis', ru: 'это для Нино' }
const SENT_STEP: NinoStepDef = {
  ask: ['ვის გაუგზავნე შენ პირველი წერილი?', 'кому ты отправил первое письмо?', 'q_vis_gaugzavne'], pics: ['letter_mom'], slots: ['whom', 'did'], need: ['დედას', 'გავუგზავნე'],
  tiles: [['დედას', 'whom'], ['დედისთვის', 'whom'], ['გავუგზავნე', 'did'], ['გამოგიგზავნე', 'did']],
  bad: { 'დედისთვის': `Кому отправил — ${ka('დედას')}, «маме»`, 'გამოგიგზავნე': `${ka('გამოგიგზავნე')} — отправил тебе. Маме — ${ka('გავუგზავნე')}` },
  audio: 'a_dedas_gavugzavne', ru: 'я отправил маме' }
const plain = (s: NinoStepDef): NinoStepDef => ({ ...s, plain: true, intro: undefined, guide: undefined })

/* ═════════ Сортировки ═════════ */
const many = <T,>(pool: T[], n: number): T[] => { const d = kit.deck(pool); return Array.from({ length: n }, () => d()) }
const OWN = new Set(['self'])
// себе / кому-то: ი или უ (и გ, მ — тоже «кому-то»)
const SELF_ZONES = { l: { cap: 'себе', ka: 'ვი…' }, r: { cap: 'ему, ей, тебе', ka: 'ვუ… გი…' } }
const selfCards = (pool: string[], n: number): SortCard[] => many(pool.filter((k) => W(k).to && W(k).to !== 'me'), n).map((k) => {
  const w = W(k), self = OWN.has(String(w.to))
  return { ic: String(w.ic), frame: w.ka, ru: '', side: self ? 'l' : 'r', audio: k,
    why: self ? `${ka(w.ka)} — ${w.ru}: себе` : `${ka(w.ka)} — ${w.ru}: ${TO_RU[w.to as keyof typeof TO_RU]}` }
})
// мне / ему: кто кому
const ME_ZONES = { l: { cap: 'мне', ka: 'მი…' }, r: { cap: 'ему, ей', ka: 'ვუ…' } }
const ME_POOL = ['damireka', 'mitkhra', 'machuqa', 'miqida', 'gamomigzavna', 'davureke', 'vutkhari', 'vuqide', 'gavugzavne', 'movumzade']
const meCards = (n: number): SortCard[] => many(ME_POOL, n).map((k) => {
  const w = W(k), me = w.to === 'me'
  return { ic: String(w.ic), frame: w.ka, ru: '', side: me ? 'l' : 'r', audio: k,
    why: me ? `${ka(w.ka)} — ${w.ru}: Бомборе, ${ka('მ')}` : `${ka(w.ka)} — ${w.ru}: другому, ${ka('უ')}` }
})
const sortPart = (make: () => SortCard[], zones: { l: { cap: string; ka: string }; r: { cap: string; ka: string } }, fuse = false): Part =>
  Object.assign((s: HTMLElement, lbl: () => string, d: () => void) => kit.sortRounds(s, { cards: make(), zones, fuse, hint: false, lbl }, d), { mech: 'sortRounds' })

/* ═════════ Письмо Нино (урок 14) ═════════ */
const LETTER: [string, string, string][] = ['letter1', 'letter2', 'letter3', 'letter4', 'letter5', 'letter6'].map((k) => [DATA.PHRASES[k].ka, DATA.PHRASES[k].ru, k])
const LETTER_QS: [string, boolean][] = [['Папа купил Нино книгу', true], ['Нино купила маме торт', false], ['Нино приготовит обед, если Бомбора придёт', true], ['Нино прислала письмо коту', false]]

/* ═════════ «Пишу сам» и разбор ═════════ */
// кому (дательный): с ним в глаголе უ, не ი
const WHOM = ['დედას', 'ნინოს', 'მას', 'თამარს', 'შვილს', 'მეგობარს']
const I_TO_U: Record<string, string> = { 'ვიყიდე': 'ვუყიდე', 'ვიყიდი': 'ვუყიდი', 'ვიმზადებ': 'ვუმზადებ', 'ვიკეთებ': 'ვუკეთებ', 'ვიწერ': 'ვუწერ' }
const U_TO_I: Record<string, string> = Object.fromEntries(Object.entries(I_TO_U).map(([a, b]) => [b, a]))
const VERBS = ['ვიყიდე', 'ვუყიდე', 'გიყიდე', 'მიყიდა', 'უყიდა', 'ვიყიდი', 'ვუყიდი', 'ვიმზადებ', 'ვუმზადებ', 'ვიწერ', 'ვუწერ', 'ვიკეთებ', 'ვუკეთებ',
  'ვაჩუქე', 'გაჩუქე', 'მაჩუქა', 'აჩუქა', 'მივეცი', 'მოგცემ', 'გავუგზავნე', 'გამოგიგზავნე', 'გამომიგზავნა', 'ვუგზავნი', 'დავურეკე', 'დამირეკა', 'ვუთხარი', 'მითხრა',
  'მოვამზადე', 'მოვუმზადე', 'მოგიმზადე', 'მოგიმზადებ', 'გაგიკეთებ', 'გავუკეთე', 'გილოცავ']
const RULES: ReviewRules = {
  verbs: VERBS,
  verbsHint: 'Не хватает слова-действия: купил, подарил, приготовил…',
  ru: { 'ეს': 'это', 'და': 'и', 'მე': 'я', 'შენ': 'тебе', 'მას': 'ему, ей', 'დედას': 'маме', 'ნინოს': 'Нино', 'თამარს': 'Тамаре', 'შვილს': 'ребёнку', 'მეგობარს': 'другу', 'ნინომ': 'Нино', 'მამამ': 'папа',
    'ჩემთვის': 'для меня', 'შენთვის': 'для тебя', 'მისთვის': 'для него', 'დედისთვის': 'для мамы', 'ნინოსთვის': 'для Нино', 'ვისთვის': 'для кого', 'შენთვისაა': 'для тебя',
    'საჩუქარი': 'подарок', 'საჩუქარს': 'подарок', 'საჩუქრად': 'в подарок', 'ყვავილები': 'цветы', 'ტორტი': 'торт', 'წიგნი': 'книгу', 'შარფი': 'шарф', 'სათამაშოს': 'игрушку', 'ღვინო': 'вино',
    'წერილს': 'письмо', 'ვახშამი': 'ужин', 'სადილს': 'обед', 'საუზმეს': 'завтрак', 'საჭმელს': 'еду', 'შეტყობინება': 'сообщение', 'შეტყობინებას': 'сообщение',
    'დაბადების': 'рождения', 'დღეს': 'с днём', 'თუ': 'если', 'მოხვალ': 'придёшь',
    'ვიყიდე': 'я купил (себе)', 'ვუყიდე': 'я купил (ему)', 'გიყიდე': 'я купил тебе', 'მიყიდა': 'купил мне', 'უყიდა': 'купил ему', 'ვიყიდი': 'я куплю (себе)', 'ვუყიდი': 'я куплю (ему)',
    'ვიმზადებ': 'я готовлю (себе)', 'ვუმზადებ': 'я готовлю (ему)', 'ვიწერ': 'я записываю (себе)', 'ვუწერ': 'я пишу (ему)', 'ვიკეთებ': 'я делаю (себе)', 'ვუკეთებ': 'я делаю (ему)',
    'ვაჩუქე': 'я подарил', 'გაჩუქე': 'я подарил тебе', 'მაჩუქა': 'подарил мне', 'აჩუქა': 'подарил', 'მივეცი': 'я дал', 'მოგცემ': 'я дам тебе',
    'გავუგზავნე': 'я отправил ему', 'გამოგიგზავნე': 'я отправил тебе', 'გამომიგზავნა': 'отправил мне', 'ვუგზავნი': 'я отправляю ему', 'დავურეკე': 'я позвонил ему', 'დამირეკა': 'позвонил мне',
    'ვუთხარი': 'я сказал ему', 'მითხრა': 'сказал мне', 'მოვამზადე': 'я приготовил', 'მოვუმზადე': 'я приготовил ему', 'მოგიმზადე': 'я приготовил тебе', 'მოგიმზადებ': 'я приготовлю тебе',
    'გაგიკეთებ': 'я сделаю тебе', 'გავუკეთე': 'я сделал ему', 'გილოცავ': 'поздравляю' },
  fix: { 'დედასთვის': ['დედისთვის', `«Для мамы» — ${ka('დედისთვის')}: ${ka('ა')} уходит`, 'mom'] },
  topics: { u: '«Себе или ему»', mom: '«Для мамы»', self: '«Купил тебе»' },
  praise: 'Ты сказал, кому что, без ошибок.',
  soft: true,
  checks: [
    // «маме» (дательный) + форма «себе» → форма «ему»
    (words, out, fixes, topics) => {
      if (!words.some((w) => WHOM.includes(w))) return
      words.forEach((w, j) => { const t = I_TO_U[w]; if (t && out[j] === w) { out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Есть «кому» — в глаголе ${ka('უ')}: ${ka(t)}. ${ka(w)} — себе`); topics.add('u') } })
    },
    // «для меня» + форма «ему» → форма «себе»
    (words, out, fixes, topics) => {
      if (!words.includes('ჩემთვის') || words.some((w) => WHOM.includes(w))) return
      words.forEach((w, j) => { const t = U_TO_I[w]; if (t && out[j] === w) { out[j] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Себе — ${ka('ი')}: ${ka(t)}`); topics.add('self') } })
    },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
const U_FORMS = ['ვუწერ', 'ვუმზადებ', 'ვუკეთებ', 'ვუყიდე', 'ვუყიდი', 'მოვუმზადე', 'გავუგზავნე', 'დავურეკე', 'ვუთხარი', 'გავუკეთე']
// образцы — без запятых: на клавиатуре набора их нет, разбор их и не требует
export const WRITES: Record<string, WriteOpts> = {
  mom: {
    topic: 'Что ты делаешь для мамы?', ask: 'vistvis', pics: ['letter_mom', 'craft'], min: 2,
    need: [{ label: 'кому-то: форма с უ', hasAny: U_FORMS }],
    rules: rules(['დედას ვუწერ წერილს', 'მას ვუკეთებ საჩუქარს']),
    bank: ['დედას', 'მას', 'ვუწერ', 'ვუკეთებ', 'ვიკეთებ', 'წერილს', 'საჩუქარს', 'საუზმეს'],
  },
  buy: {
    topic: 'Кому что купишь к празднику?', ask: 'q_vis', pics: ['cart_mom', 'toy', 'flowers_mom'], min: 3,
    need: [{ label: 'кому-то: форма с უ', hasAny: U_FORMS }, { label: 'кому: დედას или შვილს', hasAny: ['დედას', 'შვილს', 'ნინოს', 'მას'] }],
    rules: rules(['დედას ვუყიდი', 'შვილს ვუყიდი სათამაშოს', 'დედას ყვავილები ვუყიდე']),
    bank: ['დედას', 'შვილს', 'ვუყიდი', 'ვიყიდი', 'ვუყიდე', 'სათამაშოს', 'ყვავილები'],
  },
  gifts: {
    topic: 'Кому что подарил и купил?', ask: 'q_es_vistvis', pics: ['flowers_mom', 'book_gift', 'cake_nino'], min: 4,
    need: [{ label: 'кому: დედას или ნინოს', hasAny: ['დედას', 'ნინოს'] }, { label: 'для кого: …თვის', endsWith: ['თვის'] }],
    rules: rules(['დედას ყვავილები ვუყიდე', 'ნინოს წიგნი ვაჩუქე', 'ნინოსთვის ტორტი ვიყიდე', 'დედას ვახშამი მოვუმზადე']),
    bank: ['დედას', 'ნინოს', 'ნინოსთვის', 'დედისთვის', 'ვუყიდე', 'ვიყიდე', 'ვაჩუქე', 'ტორტი', 'წიგნი', 'ყვავილები'], fold: true,
  },
  final: {
    topic: 'Расскажи Нино про праздник', ask: { ka: DATA.PHRASES.q_es_vistvis.ka, ru: DATA.PHRASES.q_es_vistvis.ru, a: 'q_es_vistvis' }, pics: ['bdcake', 'flowers_mom', 'gift_you'], min: 4,
    need: [{ label: 'поздравь: გილოცავ', hasAny: ['გილოცავ'] }, { label: 'кому-то: форма с უ', hasAny: U_FORMS }, { label: 'тебе: форма с გ', hasAny: ['გიყიდე', 'გაჩუქე', 'მოგიმზადე', 'გამოგიგზავნე', 'მოგიმზადებ', 'გაგიკეთებ'] }],
    rules: rules(['დაბადების დღეს გილოცავ', 'ნინოსთვის ტორტი ვიყიდე', 'დედას ყვავილები ვუყიდე', 'შენ საჩუქარი გიყიდე']),
  },
}

/* ═════════ Уроки (раздел 10.3): три части по пять ═════════ */
// разминка урока 1 — витрина из «Нравится» (like-taste); пока её нет в сборке — штамп из «Вчера»
const PLAN: LessonFactory[] = [
  // ── Часть I. Для себя и для тебя ──
  () => ({ act: 0, title: 'Для кого?', sub: 'ვისთვის?', levels: [
    { review: true, name: 'Из «Нравится»: витрина', run: recall.use('like-taste.showcaseLevel', { buyers: 2, who: ['me', 'you'], verb: 'like', rounds: 2 }, recall.pastYesterday.stamp()) },
    { name: 'Мультик: для кого подарок?', run: S.episode(EP_FOR_WHOM) },
    { name: 'Упаковка: прицепи бирку', run: wrap({ rounds: 3, mode: 'text', ru: true, pool: FOR_1, tags: ['self', 'you', 'nino'], hint: true }) },
    { name: 'На слух: для кого', run: S.bubbleRounds({ pool: ['chemtvis', 'shentvis', 'ninostvis', 'vistvis'], n: 3, rounds: 3, listen: true, hint: false, intro: 'Слушай и выбирай подарок' }) },
  ], end: { big: 'ეს შენთვის', text: 'Для меня — ჩემთვის, для тебя — შენთვის, для Нино — ნინოსთვის.', items: kit.items(['vistvis', 'chemtvis', 'shentvis', 'ninostvis']) } }),

  () => ({ act: 0, title: 'Для мамы', sub: 'დედისთვის', levels: [
    { review: true, name: 'Упаковка на слух', run: wrap({ rounds: 2, mode: 'ear', pool: FOR_1, tags: ['self', 'you', 'nino'] }) },
    { name: 'Мультик: подарок маме', run: S.episode(EP_FOR_MOM) },
    { name: 'История «Список подарков»', run: S.storyListen(STORY.list, 1, STORY_QS.list[1]!) },
    { name: 'Упаковка: четыре бирки', run: wrap({ rounds: 4, mode: 'text', pool: FOR_2, tags: ['self', 'you', 'mom', 'he', 'nino'] }) },
  ], end: { big: 'დედისთვის', text: 'Для мамы — დედისთვის, для него — მისთვის.', items: kit.items(['dedistvis', 'mistvis', 'sachukari']) } }),

  () => ({ act: 0, title: 'Себе или ему', sub: 'ვიმზადებ · ვუმზადებ', levels: [
    { review: true, name: 'Из «Вчера»: штамп «сделано»', run: recall.pastYesterday.stamp() },
    { name: 'Мультик: себе или ему', run: S.episode(EP_SELF_HIM) },
    { name: 'Себе или другому', run: S.sortRounds({ cards: selfCards(NOW_3, 4), zones: SELF_ZONES, intro: 'Себе — влево, кому-то — вправо' }) },
    { name: 'Упаковка: собери фразу', run: wrap({ rounds: 3, mode: 'build', pool: NOW_3, tags: ['self', 'he', 'tamar'], hint: true }) },
  ], end: { big: 'ვუმზადებ', text: 'ი — себе, უ — ему, ей. Одна буква меняет, кому.', items: kit.items(['vimzadeb', 'vumzadeb', 'p_tamar']) } }),

  () => ({ act: 0, title: 'Пишу маме', sub: 'ვიწერ · ვუწერ', levels: [
    { review: true, name: 'Из «Завтра»: неделя', run: recall.plansTomorrow.week() },
    { name: 'Пишу себе и маме', run: S.learnRow(['vitser', 'vutser', 'p_deda_tserili']) },
    { name: 'Упаковка на слух', run: wrap({ rounds: 4, mode: 'ear', pool: NOW_4, tags: ['self', 'he', 'mom', 'tamar'] }) },
    { name: 'Пишу сам: что ты делаешь для мамы', run: S.writeLevel(WRITES.mom) },
  ], end: { big: 'დედას ვუწერ წერილს', text: 'Маме — дательный დედას и в глаголе უ: ვუწერ.', items: kit.items(['vitser', 'vutser', 'p_deda_tserili']) } }),

  () => { const chat = nino('спрашивает, кому что'); return { act: 0, title: 'Утро подарков', sub: 'финал части', levels: [
    { review: true, name: 'Упаковка: повтори', run: wrap({ rounds: 3, mode: 'text', pool: NOW_4, tags: ['self', 'he', 'mom', 'tamar'] }) },
    { name: 'Себе и ему', run: S.learnRow(['viketeb', 'vuketeb', 'p_sauzme', 'p_mas_sachukars']) },
    { name: 'История «Утро»', run: S.storyListen(STORY.morning, 2, STORY_QS.morning[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      P.nino(plain(FOR_STEP), chat),
      sortPart(() => selfCards(NOW_5, 2), SELF_ZONES, true),
      wrapPart({ rounds: 2, mode: 'build', pool: NOW_5, tags: ['self', 'he', 'mom'] }),
      recall.random(),
    ]) },
  ], end: () => ({ big: 'მას ვუკეთებ საჩუქარს', text: 'Часть «Для себя и для тебя» пройдена: скажешь, кому что делаешь.', items: kit.items(['p_sauzme', 'p_mas_sachukars']), chat }) } },

  // ── Часть II. Подарки ──
  () => ({ act: 1, title: 'Купил тебе', sub: 'გიყიდე', levels: [
    { review: true, name: 'Из «В детстве»: фотоальбом', run: recall.use('before-child.albumLevel', { rounds: 2, mode: 'text', who: 'me' }) },
    { name: 'Мультик: купил тебе', run: S.episode(EP_BOUGHT_YOU) },
    { name: 'Упаковка: что купил и кому', run: wrap({ rounds: 4, mode: 'text', when: 'past', pool: PAST_6, tags: ['self', 'he', 'you'], hint: true }) },
    { name: 'Себе или другому', run: S.sortRounds({ cards: selfCards(PAST_6, 4), zones: SELF_ZONES, intro: 'Себе — влево, ему или тебе — вправо' }) },
  ], end: { big: 'შენ საჩუქარი გიყიდე', text: 'ვიყიდე — себе, ვუყიდე — ему, გიყიდე — тебе.', items: kit.items(['viqide', 'vuqide', 'giqide', 'p_shen_sachukari']) } }),

  () => ({ act: 1, title: 'Купил мне', sub: 'მიყიდა', levels: [
    { review: true, name: 'Из «Моего дня»: я или она', run: recall.myDay.meShe() },
    { name: 'Мне и маме', run: S.learnRow(['miqida', 'p_mamam', 'p_dedas_qvavilebi', 'p_dedas_sachukari']) },
    { name: 'Упаковка на слух', run: wrap({ rounds: 4, mode: 'ear', when: 'past', pool: PAST_7, tags: ['self', 'me', 'you', 'mom', 'he'] }) },
    { name: 'История «Подарки под ёлкой»', run: S.storyListen(STORY.tree, 3, STORY_QS.tree[3]!) },
  ], end: { big: 'დედას ყვავილები ვუყიდე', text: 'Мне купили — მიყიდა. Маме купил — დედას … ვუყიდე.', items: kit.items(['miqida', 'p_mamam', 'p_dedas_qvavilebi', 'p_dedas_sachukari']) } }),

  () => { const chat = nino('спрашивает про цветы'); return { act: 1, title: 'Подарил', sub: 'ვაჩუქე', levels: [
    { review: true, name: 'Упаковка: повтори', run: wrap({ rounds: 2, mode: 'text', when: 'past', pool: PAST_7, tags: ['self', 'me', 'you', 'mom'] }) },
    { name: 'Подарил', run: S.learnRow(['vachuqe', 'gachuqe', 'machuqa', 'p_nino_tsigni']) },
    { name: 'Упаковка: собери фразу', run: wrap({ rounds: 3, mode: 'build', pool: ['p_nino_tsigni', 'p_dedas_qvavilebi', 'p_dedistvis_sachukari', 'p_ninostvis_torti', 'p_shen_sachukari'], tags: ['nino', 'mom', 'you'], hint: true }) },
    { name: 'Нино спрашивает: кому?', run: S.ninoStep({ ...VIS_STEP, guide: true }, chat) },
  ], end: () => ({ big: 'ნინოს წიგნი ვაჩუქე', text: 'Подарил — ვაჩუქე, тебе — გაჩუქე, мне — მაჩუქა.', items: kit.items(['vachuqe', 'gachuqe', 'machuqa', 'p_nino_tsigni']), chat }) } },

  () => ({ act: 1, title: 'Куплю маме', sub: 'ვუყიდი', levels: [
    { review: true, name: 'Из «Завтра»: лента дня', run: recall.plansTomorrow.timeline() },
    { name: 'Куплю', run: S.learnRow(['viqidi', 'vuqidi', 'p_dedas_vuqidi', 'p_shvils']) },
    { name: 'История «Рынок подарков»', run: S.storyListen(STORY.market, 4, STORY_QS.market[4]!) },
    { name: 'Себе или другому', run: S.sortRounds({ cards: selfCards(FUT_9, 4), zones: SELF_ZONES, intro: 'Куплю себе — влево, кому-то — вправо' }) },
    { name: 'Пишу сам: кому что купишь', run: S.writeLevel(WRITES.buy) },
  ], end: { big: 'დედას ვუყიდი', text: 'Куплю себе — ვიყიდი, маме — დედას ვუყიდი.', items: kit.items(['viqidi', 'vuqidi', 'p_dedas_vuqidi', 'p_shvils']) } }),

  // урок 10 — финал части II: игры, потом мини-разговор из трёх вопросов
  (ctx) => {
    const chat = nino()
    kit.talkGame({
      title: 'Подарки', sub: ctx.sub, who: 'спрашивает, кому что', ka: true, again: ctx.again, bank: ctx.bank, final: false, rules: TALK_RULES, kbd: 'ka',
      pre: [
        { review: true, name: 'Упаковка на слух', run: wrap({ rounds: 3, mode: 'ear', when: 'past', pool: PAST_8, tags: ['self', 'me', 'you', 'mom', 'nino'] }) },
        { name: 'Всё вместе', run: kit.mix([
          P.nino(plain(VIS_STEP), chat),
          wrapPart({ rounds: 2, mode: 'build', pool: ['p_shen_sachukari', 'p_dedas_sachukari', 'p_ninostvis_torti'], tags: ['you', 'mom', 'nino'] }),
          sortPart(() => selfCards([...PAST_8, ...FUT_9], 2), SELF_ZONES, true),
          recall.random(),
        ]) },
      ],
      qs: kit.shuffle([...MID_QS]),
    })
  },

  // ── Часть III. Гости ──
  () => { const chat = nino('ждёт письма'); return { act: 2, title: 'Отправил', sub: 'გავუგზავნე', levels: [
    { review: true, name: 'Из «Вчера»: где он был', run: recall.pastYesterday.trail({ rounds: 2, seq: 1 }) },
    { name: 'Мультик: письмо летит', run: S.episode(EP_SENT) },
    { name: 'Упаковка: открытки', run: wrap({ rounds: 4, mode: 'text', pool: ['gavugzavne', 'gamogigzavne', 'gamomigzavna', 'p_message', 'p_ninom_message', 'p_dedas_davureke'], tags: ['he', 'you', 'me', 'mom'], hint: true }) },
    { name: 'Нино спрашивает: кому письмо?', run: S.ninoStep({ ...SENT_STEP, guide: true }, chat) },
  ], end: () => ({ big: 'შეტყობინება გამოგიგზავნე', text: 'Отправил ему — გავუგზავნე, тебе — გამოგიგზავნე, мне — გამომიგზავნა.', items: kit.items(['gavugzavne', 'gamogigzavne', 'gamomigzavna', 'p_message']), chat }) } },

  () => ({ act: 2, title: 'Позвонил и сказал', sub: 'დავურეკე · ვუთხარი', levels: [
    { review: true, name: 'Упаковка на слух', run: wrap({ rounds: 2, mode: 'ear', pool: PAST_11, tags: ['he', 'you', 'me', 'mom'] }) },
    { name: 'Позвонил и сказал', run: S.learnRow(['davureke', 'damireka', 'vutkhari', 'mitkhra']) },
    { name: 'История «Кто кому звонил»', run: S.storyListen(STORY.calls, 5, STORY_QS.calls[5]!) },
    { name: 'Мне или ему', run: S.sortRounds({ cards: meCards(5), zones: ME_ZONES, intro: 'Мне — влево, ему — вправо' }) },
  ], end: { big: 'დედას დავურეკე', text: 'Мне — მ: დამირეკა, მითხრა. Ему — უ: დავურეკე, ვუთხარი.', items: kit.items(['davureke', 'damireka', 'vutkhari', 'mitkhra']) } }),

  () => ({ act: 2, title: 'Гости пришли', sub: 'მოვუმზადე', levels: [
    { review: true, name: 'Из «Просьб»: проходите', run: recall.plansRequests.do() },
    { name: 'Приготовил и приготовлю', run: S.learnRow(['movumzade', 'p_dedas_vakhshami', 'mogimzadeb', 'gagiketeb']) },
    { name: 'Гости: встреть и угости', run: guests({ guests: 2, hint: true }) },
    { name: 'Упаковка: собери фразу', run: wrap({ rounds: 2, mode: 'build', pool: ['p_dedas_vakhshami', 'p_tu_mokhval', 'p_ninostvis_torti'], tags: ['mom', 'you', 'nino'] }) },
  ], end: { big: 'დედას ვახშამი მოვუმზადე', text: 'Приготовил маме — მოვუმზადე, приготовлю тебе — მოგიმზადებ.', items: kit.items(['movumzade', 'p_dedas_vakhshami', 'mogimzadeb', 'gagiketeb']) } }),

  () => ({ act: 2, title: 'Письмо от Нино', sub: 'читаем', levels: [
    { review: true, name: 'Мне или ему', run: S.sortRounds({ cards: meCards(3), zones: ME_ZONES, intro: 'Мне — влево, ему — вправо' }) },
    { name: 'Письмо от Нино', run: S.readLevel({ title: 'Письмо от Нино', text: LETTER, qs: LETTER_QS }) },
    { name: 'Пишу сам: кому что', run: S.writeLevel(WRITES.gifts) },
    { name: 'Повторение', run: recall.random() },
  ], end: { big: 'письмо прочитано', text: 'Ты прочитал письмо без перевода и написал своё.', items: LETTER.slice(1, 4).map(([k, r, a]) => [a, k, r] as [string, string, string]) } }),

  // ── Урок 15. Финал: гости, упаковка, история, «Пишу сам», потом Нино спрашивает по-грузински вразнобой ──
  (ctx) => {
    kit.talkGame({
      title: 'Праздник', sub: ctx.sub, who: 'спрашивает вразнобой', qs: kit.shuffle(finalQs()), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN, rules: TALK_RULES,
    })
  },
]

const FINAL_PRE: Level[] = [
  { name: 'Гости: трое за столом', run: guests({ guests: 3, dishes: 4, ear: true }) },
  { name: 'Упаковка: всё вперемешку', run: wrap({ rounds: 5, mode: 'mix', when: 'mix', pool: ALL, tags: ['self', 'me', 'you', 'he', 'mom', 'nino'], fuse: true }) },
  { name: 'История «Подарки под ёлкой»', run: S.storyListen(STORY.tree, 5, STORY_QS.tree[5]!) },
  { name: 'Пишу сам: расскажи Нино', run: S.writeLevel(WRITES.final) },
]
const CAN = ['скажу, для кого подарок: ჩემთვის, შენთვის, დედისთვის', 'отличу «себе» и «ему»: ვიყიდე и ვუყიდე', 'скажу «купил тебе» и «купил мне»', 'встречу гостей и поздравлю с днём рождения']
/* Вопросы разговоров: урок 10 и финал. Поправка за ловушку — trapCheck (lessonkit/traps.ts). */
// верный ответ → что ещё можно ответить этими же плитками: за это не поправляем
const ALSO: Record<string, string[]> = {
  'ეს ნინოსთვის': ['ეს ჩემთვის'],
}
const MID_QS = talkQs([
  { ka: 'ვის?', ru: 'кому (купил цветы)?', audio: 'q_vis', answer: ['დედას', 'ყვავილები', 'ვუყიდე'], traps: ['ვიყიდე'] },
  { ka: 'ეს ვისთვის?', ru: 'это для кого?', audio: 'q_es_vistvis', answer: ['ეს', 'ნინოსთვის'], traps: ['ნინოს', 'ჩემთვის'] },
  { ka: '', ru: 'Скажи: «я купил тебе подарок»', answer: ['შენ', 'საჩუქარი', 'გიყიდე'], traps: ['ვიყიდე'] },
], ALSO)
const OWN_QS = talkQs([
  ...DATA.QUESTIONS,
  { ka: '', ru: 'Скажи: «я приготовил маме ужин»', answer: ['დედას', 'ვახშამი', 'მოვუმზადე'], traps: ['მოვამზადე', 'დედისთვის'] },
], ALSO)
export const TALK_QS = [...MID_QS, ...OWN_QS]
export const TALK_RULES = talkRules(RULES, TALK_QS)
const finalQs = (): TalkQ[] => [...OWN_QS]

/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 10.3: 34). */
export const ADDS: number[] = [3, 3, 2, 3, 2, 2, 2, 3, 3, 0, 3, 3, 2, 0, 3]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
