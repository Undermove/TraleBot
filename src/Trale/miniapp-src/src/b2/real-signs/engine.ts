// Модуль «Сделано, закрыто» (real-signs) — B2.2, план B2, шаг 2 (_plans/b2/step-2.md, раздел 2). Грузится лениво, когда ученик открывает урок.
// Сюжет: Бомбора бегает по городу и упирается носом в закрытые двери, потом снимает лавку, печёт и сам вешает таблички.
// Кот — дегустатор, хотя его никто не нанимал. Табличка лавки (scene.ts) меняется от урока к уроку.
// Правила без терминов: делается — იკეტება, შენდება, ცხვება; уже сделано — хвост ულია или ილია: დაკეტილია, აშენებულია.
// დახურულია и დაკეტილია не противопоставляем: и то и другое «закрыто». Грузинский — копией из таблицы плана (material.json).
import { createKit, questionRu, trapCheck } from '../../lessonkit'
import type { EndItem, EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, TrapQuestion, TruthCard, WriteOpts } from '../../lessonkit'
import type { QuestionData } from '../../lessonkit/data'
import { META } from './meta'
import { ANSWER_RU, DATA, SEEN } from './data'
import { ANSWER_RU as WHICH_RU, DATA as REAL_WHICH } from '../real-which/data'
import { DATA as DIRECTIONS } from '../../a2/plans-directions/data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { BakeryOpts, ErrandOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'
import { vitrina } from './scene'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const errandLevel = MECHANICS.errandLevel(kit), bakeryLevel = MECHANICS.bakeryLevel(kit), shopLevel = vitrina(kit)
const errand = (o: ErrandOpts): Step => S.of('errandLevel', errandLevel, o)
const bakery = (o: BakeryOpts): Step => S.of('bakeryLevel', bakeryLevel, o)
const errandPart = (o: Omit<ErrandOpts, 'lbl'>): Part => P.of('errandLevel', errandLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
const Ph = (k: string) => DATA.PHRASES[k] ?? DATA.WORDS[k]
/** Витрина в начале урока: passed — сколько уроков пройдено. Табличка в ней знакомая, поэтому это тоже разминка. */
const shop = (passed: number): Level => ({ review: true, name: 'Витрина: что на табличке?', run: S.of('vitrina', shopLevel, { passed, from: Math.max(0, passed - 1) }) })
const shopTurns = (passed: number): Level => ({ name: 'Табличка меняется', run: S.of('vitrina', shopLevel, { passed, from: passed - 1 }) })
/** «Нажми — услышишь» с длинными фразами: плотная сетка (класс снимается после шага). */
const learn = (keys: string[], tip?: string): Step => Object.assign((s: HTMLElement, d: () => void) => { s.classList.add('sg-learn'); S.learnRow(keys, tip)(s, () => { s.classList.remove('sg-learn'); d() }) }, { mech: 'learnRow' }) as Step

const PIC: Record<string, string> = { s_break12: 'lunch', s_lift: 'broken', b_fresh: 'baked', t_packed: 'packed', t_knead: 'knead', sorry: 'sold', no_smoke: 'nono', wall_ok: 'painted', found_call: 'call' }
/** Строки итога: слова модуля и целые фразы. */
const items = (keys: string[]): EndItem[] => keys.map((k) => [k, Ph(k).ka, Ph(k).ru, DATA.WORDS[k]?.ic ?? PIC[k]] as EndItem)

/** Рецепт: фразы длиннее слов, поэтому на низком экране список и ячейки плотнее (класс снимается после шага). */
const recipe = (keys: string[], listen = false): Step => Object.assign((s: HTMLElement, d: () => void) => { s.classList.add('sg-ord'); S.orderLevel({ keys, listen, who: 'Бомбора', sub: listen ? 'диктует рецепт' : 'читает рецепт', ava: 'ბ' })(s, () => { s.classList.remove('sg-ord'); d() }) }, { mech: 'orderLevel' }) as Step

/* ═════════ Мультики-правила ═════════ */
type Act = Parameters<EpisodeDef['run']>[0]
// Целая фраза в субтитре: слова не рвутся, строка переносится между ними; tail — хвост, который подсвечиваем
const line = (a: Act, k: string, o: { mute?: boolean; tail?: string } = {}) => {
  const p = Ph(k); a.word(p.ka, p.ru, o.mute ? undefined : k)
  const el = document.querySelector('.md .tword'); if (!el) return
  el.innerHTML = `<span class="sg-line">${p.ka.split(' ').map((w) => { const i = o.tail ? w.lastIndexOf(o.tail) : -1; return `<span>${i > 0 ? `${w.slice(0, i)}<mark>${o.tail}</mark>${w.slice(i + o.tail!.length)}` : w}</span>` }).join(' ')}</span>`
}
const BIG = { x: 60, y: 8, w: 104 }
const EP_DOOR: EpisodeDef = {
  title: 'Дверь', cat: { x: 88 }, props: [{ id: 'go', ic: 'doorgo', ...BIG }, { id: 'shut', ic: 'shut', ...BIG, off: true }, { id: 'open', ic: 'open', ...BIG, off: true }],
  async run(a) {
    a.at(18); a.mood('happy')
    line(a, 'd_goes'); await a.wait(1900)
    await a.tap('go', 'Дверь едет. Толкни её — нажми')
    a.gone('go'); a.show('shut'); a.fx('shut', 'shake'); a.mood('think'); a.cat('surprised')
    line(a, 'd_shut', { tail: 'ილია' }); await a.wait(2200)
    a.note(`Дверь едет — ${ka('იკეტება')}. Щёлк, уже закрыто — ${ka('დაკეტილია')}.`); await a.wait(3000); a.unnote()
    await a.tap('shut', 'Кот принёс ключ. Нажми на дверь')
    a.gone('shut'); a.show('open'); a.mood('cheer'); a.pose('jump'); a.cat('cheer')
    line(a, 'd_open'); await a.wait(2200)
    a.note(`${ka('ღიაა')} — открыто. Одно слово, и нос цел.`); await a.wait(2600); a.unnote()
  },
}
const EP_BUILD: EpisodeDef = {
  title: 'Стройка', cat: { x: 90 }, props: [{ id: 'site', ic: 'crane', ...BIG }, { id: 'home', ic: 'built', ...BIG, off: true }],
  async run(a) {
    a.at(16); a.mood('happy')
    line(a, 'h_builds'); await a.wait(2000)
    for (const h of ['Кран несёт блок. Нажми — поставь первый', 'Ещё один!', 'И последний']) { await a.tap('site', h); a.fx('site', 'shake'); await a.wait(350) }
    a.gone('site'); a.show('home'); a.mood('cheer'); a.pose('jump')
    line(a, 'h_built', { tail: 'ულია' }); await a.wait(2600)
    a.note(`Хвост ${ka('ულია')} или ${ka('ილია')} — дело сделано.`); await a.wait(3000); a.unnote()
    a.catMove(62); a.cat('cheer'); await a.wait(700)
    a.note(`Строится — ${ka('შენდება')}. Построен — ${ka('აშენებულია')}. Кот уже въехал.`); await a.wait(3200); a.unnote()
  },
}
const EP_SOLD: EpisodeDef = {
  title: 'Продаётся — продано', cat: { x: 90 }, props: [{ id: 'sale', ic: 'forsale', ...BIG }, { id: 'sold', ic: 'sold', ...BIG, off: true }, { id: 'rent', ic: 'rent', ...BIG, off: true }],
  async run(a) {
    a.at(16); a.mood('think')
    line(a, 'h_sells'); await a.wait(2300)
    await a.tap('sale', 'Покупатель ждёт. Нажми — отдай ему ключи')
    a.gone('sale'); a.show('sold'); a.mood('cheer'); a.cat('surprised')
    line(a, 'h_sold', { tail: 'ულია' }); await a.wait(2500)
    a.note('Дом продан. Вместе с котом.'); await a.wait(2300); a.unnote()
    a.gone('sold'); a.show('rent'); a.cat('think'); a.mood('happy')
    await a.tap('rent', 'А тут можно просто пожить. Нажми на дом')
    line(a, 'rent'); await a.wait(1900)
    a.note(`${ka('იყიდება')} — купить. ${ka('ქირავდება')} — снять и пожить.`); a.cat('cheer'); await a.wait(3300); a.unnote()
  },
}
const EP_DOUGH: EpisodeDef = {
  title: 'Тесто', cat: { x: 88 }, props: [{ id: 'mix', ic: 'knead', ...BIG }, { id: 'ball', ic: 'dough', ...BIG, off: true }, { id: 'ready', ic: 'ready', ...BIG, off: true }],
  async run(a) {
    a.at(16); a.mood('cheer')
    line(a, 'r_knead'); await a.wait(2200)
    for (const h of ['Меси! Жми на тесто', 'Ещё! Мука летит на кота', 'И последний раз']) { await a.tap('mix', h); a.fx('mix', 'shake'); a.cat('surprised'); await a.wait(320) }
    a.gone('mix'); a.show('ball'); a.mood('happy')
    line(a, 't_knead', { tail: 'ილია' }); await a.wait(2400)
    a.note(`Замешано: ${ka('მოზელილია')}. Хвост ${ka('ილია')} уже знакомый.`); await a.wait(2800); a.unnote()
    a.catMove(72); await a.tap('ball', 'Кот хочет проверить лапой. Нажми — пусти его')
    a.gone('ball'); a.show('ready'); a.cat('cheer'); a.pose('jump')
    line(a, 't_dough'); await a.wait(2200)
    a.note(`${ka('მზად არის')} — готово. След лапы — знак качества.`); await a.wait(2800); a.unnote()
  },
}
const EP_BAKE: EpisodeDef = {
  title: 'В печи', cat: { x: 90 }, props: [{ id: 'in', ic: 'baking', ...BIG }, { id: 'out', ic: 'baked', ...BIG, off: true }],
  async run(a) {
    a.at(16); a.mood('happy')
    line(a, 'baking'); await a.wait(2200)
    a.word('ცხვება', 'печётся'); await a.stretch(`Хлеб печётся долго. Тяни ${ka('ცხვება')} пальцем — жди, пока подрумянится`)
    a.gone('in'); a.show('out'); a.mood('cheer'); a.pose('jump')
    line(a, 'b_baked'); await a.wait(2300)
    a.note(`Печётся — ${ka('ცხვება')}. Испечён — ${ka('გამომცხვარია')}. Это слово запомни целиком.`); await a.wait(3300); a.unnote()
    a.catMove(70); a.cat('cheer'); line(a, 'b_fresh'); await a.wait(2600)
    a.note('Кот приплыл на запах.'); await a.wait(1900); a.unnote()
  },
}
const EP_NO: EpisodeDef = {
  title: 'Нельзя', cat: { x: 84 }, props: [{ id: 'vase', ic: 'hands', ...BIG }, { id: 'smoke', ic: 'nono', ...BIG, off: true }],
  async run(a) {
    a.at(14); a.mood('think'); a.cat('happy')
    a.catMove(72); await a.tap('vase', 'Кот тянет лапу к вазе. Нажми — поставь табличку')
    line(a, 'hands'); a.cat('surprised'); a.mood('happy'); await a.wait(2400)
    a.note(`${ka('ნუ')} — «не надо». Руками не трогает. Хвостом — трогает: про хвост не написано.`); a.cat('cheer'); await a.wait(3600); a.unnote()
    a.gone('vase'); a.show('smoke'); a.mood('think')
    await a.tap('smoke', 'Из окна тянет дымом. Нажми на знак')
    line(a, 'no_smoke', { tail: 'ულია' }); await a.wait(2600)
    a.note(`${ka('აკრძალულია')} — «запрещено». Тут уже не просят.`); a.mood('happy'); a.cat('think'); await a.wait(3200); a.unnote()
  },
}
const EP_LOST: EpisodeDef = {
  title: 'Пропал зонт', cat: { x: 90 }, props: [{ id: 'umb', ic: 'lost', ...BIG }, { id: 'post', ic: 'notice', ...BIG, off: true }, { id: 'ring', ic: 'call', ...BIG, off: true }],
  async run(a) {
    a.at(18); a.mood('think'); a.fx('umb', 'shake')
    line(a, 'lost'); await a.wait(1800)
    a.gone('umb'); a.show('post')
    await a.tap('post', 'Ветер унёс зонт. Нажми — приклей листок')
    line(a, 'a_umb'); await a.wait(2600)
    await a.tap('post', 'Нажми ещё — оторви полоску с номером')
    a.gone('post'); a.show('ring'); a.mood('happy')
    line(a, 'found_call'); await a.wait(3200)
    a.note(`Просим незнакомых: ${ka('დარეკეთ!')} — «звоните!»`); await a.wait(2600); a.unnote()
    a.gone('ring'); a.show('umb'); a.cat('cheer'); a.mood('cheer'); a.pose('jump')
    a.note('Зонт всё это время стоял у Бомборы за спиной.'); await a.wait(2800); a.unnote()
  },
}
const EP_BROKEN: EpisodeDef = {
  title: 'Сломано — починено', cat: { x: 90 }, props: [{ id: 'bad', ic: 'smoke', ...BIG }, { id: 'ok', ic: 'fixed', ...BIG, off: true }, { id: 'wall', ic: 'painted', ...BIG, off: true }],
  async run(a) {
    a.at(16); a.mood('think'); a.fx('bad', 'shake')
    line(a, 'tel_x', { tail: 'ულია' }); await a.wait(2500)
    for (const h of ['Нажми — подкрути отвёрткой', 'Ещё оборот!']) { await a.tap('bad', h); a.fx('bad', 'shake'); await a.wait(320) }
    a.gone('bad'); a.show('ok'); a.mood('cheer'); a.pose('jump')
    line(a, 'tel_ok', { tail: 'ულია' }); await a.wait(2600)
    a.gone('ok'); a.show('wall'); a.cat('happy'); a.catMove(74)
    await a.tap('wall', 'Бомбора заодно покрасил стену. Нажми на неё')
    line(a, 'wall_ok', { tail: 'ილია' }); a.cat('surprised'); await a.wait(2500)
    a.note('Кот прислонился раньше, чем прочитал. Теперь он в полоску.'); await a.wait(3000); a.unnote()
  },
}

/* ═════════ Карточки сортировок и «Так или не так» ═════════ */
const some = <T,>(a: T[], n: number): T[] => kit.shuffle(a).slice(0, n)
const card = (k: string, side: 'l' | 'r', why: string, ic?: string): SortCard => ({ ic, frame: Ph(k).ka, ru: '', side, why: `${Ph(k).ru} ${why}`, audio: k })
const balanced = (l: string[], r: string[], n: number, wl: string, wr: string) => kit.shuffle([...some(l, Math.ceil(n / 2)).map((k) => card(k, 'l', wl)), ...some(r, Math.floor(n / 2)).map((k) => card(k, 'r', wr))])
const ENTER_ZONES = { l: { cap: 'войдёшь', ka: 'ღიაა' }, r: { cap: 'не войдёшь', ka: 'შესვენებაა' } }
const enterCards = (n: number, more = false) => () => balanced(['s_bazari', 's_shop', 's_pharm', 's_24', 's_cafe', 'd_open'], ['s_shopx', 's_bankx', 's_postx', ...(more ? ['s_break', 'repair', 's_works', 's_soldall', 's_noseats', 'dayoff'] : [])], n, 'Заходи.', 'Не сейчас.')
const DONE_ZONES = { l: { cap: 'делается', ka: 'შენდება' }, r: { cap: 'уже сделано', ka: 'აშენებულია' } }
const DOING = ['h_builds', 'p_draws', 'd_goes'], DONE = ['h_built', 'p_drawn', 'd_shut']
const doneCards = (n: number, more = false) => () => balanced([...DOING, ...(more ? ['baking', 's_works'] : [])], [...DONE, ...(more ? ['b_baked', 't_knead', 'h_sold', 't_packed'] : [])], n, 'Это ещё идёт.', 'Дело сделано.')
const MAY_ZONES = { l: { cap: 'можно', ka: 'შესასვლელი' }, r: { cap: 'нельзя', ka: 'აკრძალულია' } }
const mayCards = (n: number) => () => balanced(['yes_push', 'yes_free', 'yes_entry', 'd_open', 'free'], ['no_smoke', 'no_enter', 'hands', 'no_lean', 'no_hall'], n, 'Можно.', 'Нельзя.')
/** Сортировка на слух: на карточке только динамик, фраза звучит сама один раз; почему — после промаха. */
const byEar = (cards: SortCard[]): SortCard[] => cards.map((c) => ({ ...c, frame: `<button class="sg-hear" data-a="${c.audio}" aria-label="Послушать">${kit.EAR}</button>`, why: `${ka(Ph(c.audio!).ka)} ${c.why}` }))
const sortEar = (make: () => SortCard[], zones: typeof DONE_ZONES, intro: string): Step => Object.assign((s: HTMLElement, d: () => void) => {
  const hear = () => { const b = s.querySelector<HTMLElement>('.sg-hear:not([data-on])'); if (!b) return; b.dataset.on = '1'; kit.later(() => kit.say(b.dataset.a), 250); b.onclick = () => kit.say(b.dataset.a) }
  const mo = new MutationObserver(hear); mo.observe(s, { childList: true, subtree: true }); kit.onReset(() => mo.disconnect())
  S.sortRounds({ cards: byEar(make()), zones, intro })(s, () => { mo.disconnect(); d() })
}, { mech: 'sortRounds' }) as Step
const sorting = (make: () => SortCard[], zones: typeof DONE_ZONES, intro: string, fuse = false): Step => Object.assign((s: HTMLElement, d: () => void) => S.sortRounds({ cards: make(), zones, intro, fuse })(s, d), { mech: 'sortRounds' }) as Step

const T = (ic: string, k: string, truth: boolean, why: string): TruthCard => ({ ic, ka: Ph(k).ka, truth, ru: Ph(k).ru, why, audio: k })
const TRUTH_SALE = () => some([T('forsale', 'a_house', true, 'Дом продаётся.'), T('rent', 'a_flat', false, `На картинке ключ на время — ${ka('ქირავდება')}.`), T('sold', 'h_sells', false, `Ключи уже отдали — ${ka('გაყიდულია')}.`), T('bike', 'a_bike', true, 'Велосипед продаётся.'), T('car', 'a_car', true, 'Машина продаётся.'), T('bike', 'a_car', false, 'На картинке велосипед.')], 6)
const TRUTH_BAKE = () => some([T('baking', 'b_baked', false, `Хлеб ещё в печи — ${ka('ცხვება')}.`), T('packed', 't_packed', true, 'С бантом.'), T('empty', 'empty', true, 'На полках пусто.'), T('dough', 't_khready', false, `Это пока тесто — ${ka('ცომი')}.`), T('baked', 'b_baked', true, 'Из печи.')], 5)
const TRUTH_FIX = () => some([T('smoke', 'tel_ok', false, `Дымит — ${ka('გაფუჭებულია')}.`), T('fixed', 'tel_ok', true, 'Работает.'), T('painted', 'wall_ok', true, 'Краска ещё капает.'), T('smoke', 'tel_x', true, 'Дымит.'), T('painted', 'fridge_x', false, 'Это стена, и она покрашена.'), T('car', 'car_x', false, 'Машина целая, даже блестит.')], 6)

/* ═════════ Переписка с Нино ═════════ */
Object.assign(kit.CAP, { sgYes: 'да или нет', sgWhat: 'что', sgState: 'что с ним' })
const NINO_DOUGH: NinoStepDef = {
  ask: [Ph('q_dough').ka, 'тесто готово?', 'q_dough'], pics: ['dough'], slots: ['sgYes', 'sgWhat', 'sgState'], need: ['კი,', 'ცომი', 'მოზელილია'],
  tiles: [['კი,', 'sgYes'], ['არა,', 'sgYes'], ['ცომი', 'sgWhat'], ['ღუმელი', 'sgWhat'], ['მოზელილია', 'sgState'], ['დაკეტილია', 'sgState']],
  bad: { 'არა,': 'Тесто на столе, круглое и довольное: «да»', 'ღუმელი': `${ka('ღუმელი')} — «печь», а спрашивают про тесто`, 'დაკეტილია': `${ka('დაკეტილია')} — «закрыто»` }, ru: Ph('a_kneaded').ru, audio: 'a_kneaded', guide: true, plain: true,
}
const NINO_BREAD: NinoStepDef = {
  ask: [Ph('q_bread').ka, 'хлеб есть?', 'q_bread'], pics: ['empty'], slots: ['sgYes', 'sgWhat', 'sgState'], need: ['არა,', 'პური', 'აღარ გვაქვს'],
  tiles: [['არა,', 'sgYes'], ['კი,', 'sgYes'], ['პური', 'sgWhat'], ['ცომი', 'sgWhat'], ['აღარ გვაქვს', 'sgState'], ['ღიაა', 'sgState']],
  bad: { 'კი,': 'Полка пустая: «нет»', 'ცომი': `${ka('ცომი')} — «тесто», а спросили про хлеб`, 'ღიაა': `${ka('ღიაა')} — «открыто»` }, ru: Ph('a_nobread').ru, audio: 'a_nobread', plain: true,
}

/* ═════════ Чтение «Доска объявлений» (урок 14) ═════════ */
const BOARD: [string, string, string][] = ['a_table', 'n_newtable', 'n_200', 'a_center', 'n_room', 'a_umb', 'found_call', 's_bakery', 'n_fresh', 'no_smoke'].map((k) => [Ph(k).ka, Ph(k).ru, k])
const BOARD_QS: [string, boolean][] = [['Продают и стол, и стулья', true], ['Комната далеко от центра', false], ['В листке сказано, когда пропал зонт', false], ['Свежий хлеб есть с восьми утра', true], ['В пекарне можно курить', false]]

/* ═════════ «Пишу сам» и разбор ═════════ */
const ask = (k: string) => ({ ka: Ph(k).ka, ru: Ph(k).ru, a: k })
const RU: Record<string, string> = {}
for (const w of [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)]) { const p = w.ka.replace(/[.,!?:]/g, '').split(' '); if (p.length === 1) RU[p[0]] = w.ru }
Object.assign(RU, {
  'იყიდება': 'продаётся', 'ქირავდება': 'сдаётся', 'ფასი': 'цена', 'ლარი': 'лари', 'ორასი': 'двести', 'ბინა': 'квартира', 'სახლი': 'дом', 'მანქანა': 'машина', 'ველოსიპედი': 'велосипед', 'ოთახი': 'комната', 'მაგიდა': 'стол', 'სკამი': 'стул', 'და': 'и', 'ოთხი': 'четыре',
  'დარეკეთ': 'звоните', 'ნომერზე': 'по номеру', 'ქალაქის': 'города', 'ცენტრში': 'в центре', 'თითქმის': 'почти', 'ახალია': 'новый', 'თბილი': 'тёплый', 'ნათელია': 'светлый', 'მზად': 'готов', 'არის': 'есть', 'ცხელია': 'горячий', 'ხაჭაპური': 'хачапури', 'პური': 'хлеб', 'ცომი': 'тесто', 'ღუმელი': 'печь',
  'უკვე': 'уже', 'ჯერ': 'пока, ещё', 'არ': 'не', 'აღარ': 'больше не', 'გვაქვს': 'у нас есть', 'ყველაფერი': 'всё', 'საჩუქარი': 'подарок', 'ცხვება': 'печётся', 'შავი': 'чёрный', 'ქოლგა': 'зонт', 'კატა': 'кот', 'ძაღლი': 'собака', 'თუ': 'если', 'იპოვეთ': 'нашли', 'გთხოვთ': 'пожалуйста', 'დაგვირეკოთ': 'позвоните нам',
  'საცხობი': 'пекарня', 'ყოველდღე': 'каждый день', 'დღეს': 'сегодня', 'კვირა': 'воскресенье', 'დასვენების': 'отдыха', 'დღეა': '(это) день', 'ახალი': 'новый, свежий', 'დილის': 'утра', 'საღამოს': 'вечера', 'რვა': 'восемь', 'ცხრა': 'девять', 'შვიდ': 'семь', 'საათზე': 'часов (в)', 'საათიდან': 'часов (с)', 'საათამდე': 'часов (до)', 'აქ': 'здесь', 'მოწევა': 'курить', 'გამომცხვარი': 'испечённый', 'გასაღები': 'ключ',
})
const STATES = ['დაკეტილია', 'დახურულია', 'გაყიდულია', 'დაკავებულია', 'დაჯავშნილია', 'მოზელილია', 'გამომცხვარია', 'შეფუთულია', 'აკრძალულია', 'გაფუჭებულია', 'შეკეთებულია', 'შეღებილია', 'აშენებულია', 'დახატულია', 'გაკეთებულია', 'გარემონტებულია']
const TIME = ['ყოველდღე', 'საათზე', 'საათიდან', 'საათამდე', 'საათი', 'დილის', 'საღამოს', 'დღეს', 'კვირა', 'დღეა']
/** «Уже …» + то, что ещё делается → готовая форма. */
const TO_DONE: Record<string, string> = { 'იკეტება': 'დაკეტილია', 'შენდება': 'აშენებულია', 'ცხვება': 'გამომცხვარია', 'იხატება': 'დახატულია', 'კეთდება': 'გაკეთებულია' }
const RULES: ReviewRules = {
  verbs: [...STATES, ...Object.keys(TO_DONE), 'ღიაა', 'თავისუფალია', 'რემონტია', 'იყიდება', 'ქირავდება', 'იხსნება', 'არის', 'მუშაობს', 'გვაქვს', 'დაიკარგა', 'დარეკეთ', 'დარეკე', 'დაგვირეკოთ', 'იპოვეთ', 'ცხელია', 'ახალია', 'ნათელია', 'დღეა', 'ფასი', 'მაქვს', 'გაქვთ', 'ნუ', 'კი', 'დიახ', 'არა', 'საათზე', 'საათამდე'],
  verbsHint: 'Не хватает главного слова: открыто, продаётся, готово…',
  ru: RU, topics: { done: '«Печётся и испечено» (урок 7)', extra: '«Ремонт» (урок 3)' }, praise: 'Такую табличку прочтёт весь город.', soft: true,
  checks: [
    // «уже» требует готовой формы: უკვე ცხვება → უკვე გამომცხვარია
    (words, out, fixes, topics) => { words.forEach((w, j) => { if (words[j - 1] !== 'უკვე' || !TO_DONE[w]) return; out[j] = `<s>${w}</s> <ins>${TO_DONE[w]}</ins>`; fixes.push(`«Уже» — значит, сделано: ${ka(TO_DONE[w])}`); topics.add('done') }) },
    // დაკეტილია არის → «есть» уже внутри, в ა на конце
    (words, out, fixes, topics) => { words.forEach((w, j) => { if (w !== 'არის') return; const n = [words[j - 1], words[j + 1]].find((x) => x && STATES.includes(x)); if (!n || words[j - 1] === 'მზად') return; out[j] = `<s>${w}</s>`; fixes.push(`${ka('ა')} на конце ${ka(n)} уже значит «есть» — ${ka('არის')} лишнее`); topics.add('extra') }) },
  ],
}
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
/* ═════════ Разговор финала: свои вопросы и по одному из «Который» и «Куда идёшь» ═════════ */
const SEEK = REAL_WHICH.QUESTIONS.find((q) => q.audio === 'who_seek')!, WHERE_WAS = DIRECTIONS.QUESTIONS.find((q) => q.audio === 'q_sad_iqavi')!
const TALK: [string, QuestionData][] = [...DATA.QUESTIONS.map((q) => [DATA.id, q] as [string, QuestionData]), [REAL_WHICH.id, SEEK], [DIRECTIONS.id, WHERE_WAS]]
const TALK_RU: Record<string, string[]> = { ...WHICH_RU, ...ANSWER_RU, q_sad_iqavi: ['в магазин', 'я зашёл', 'я вышел', 'я зайду'] }
/** Разбор видит слова без запятых — и вопросы проверяем в таком же виде. */
const cut = (a: string[] = []) => a.map((w) => w.replace(/,/g, ''))
export const TALK_QS: (TrapQuestion & QuestionData)[] = TALK.map(([, q]) => ({ ...q, answer: cut(q.answer), traps: cut(q.traps) }))
export const TALK_RULES: ReviewRules = {
  ...RULES,
  ru: { ...questionRu(TALK_QS, TALK_RU), ...RULES.ru },
  verbs: [...RULES.verbs!, ...TALK_QS.map((q) => q.answer[q.answer.length - 1])],
  checks: [...RULES.checks!, trapCheck(TALK_QS)],
}
/** Что видно, когда Нино спрашивает (витрина, а у чужих вопросов — условие из скобок перевода): по этому и поправляем. */
export const askQ = (q: QuestionData, id: string): TalkQ => {
  const [, ask, why] = /^(.*?)\s*\((.+)\)$/.exec(q.ru) ?? [, q.ru, '']
  const note = id === DATA.id ? SEEN[q.audio!] : why && why[0].toUpperCase() + why.slice(1)
  return { ka: q.ka, q: ask!, audio: id === DATA.id ? q.audio : `${id}:${q.audio}`, words: [...q.answer, ...(q.traps ?? [])], ...(note ? { note } : {}) }
}
// образцы — без знаков и цифр: на клавиатуре урока их нет, разбор их не требует
export const WRITES: Record<string, WriteOpts> = {
  ad: {
    topic: 'Моё объявление: продай что-нибудь или сдай', ask: ask('what_sign'), pics: ['bike', 'room', 'car'], min: 2,
    need: [{ label: 'продаю или сдаю', hasAny: ['იყიდება', 'ქირავდება'] }, { label: 'цена', hasAny: ['ფასი', 'ლარი'] }],
    rules: rules(['იყიდება ველოსიპედი', 'ფასი ორასი ლარი']),
    bank: ['იყიდება', 'ქირავდება', 'ველოსიპედი', 'ბინა', 'ოთახი', 'მანქანა', 'ფასი', 'ორასი', 'ლარი', 'დარეკეთ', 'ნომერზე'], fold: true,
  },
  ready: {
    topic: 'Что уже готово в пекарне', ask: ask('q_bread'), pics: ['ready', 'oven', 'baked'], min: 3,
    need: [{ label: 'что готово — дважды', hasAny: [...STATES, 'მზად'], count: 2 }],
    rules: rules(['ცომი მზად არის', 'ღუმელი ცხელია', 'ხაჭაპური გამომცხვარია']),
    bank: ['ცომი', 'ხაჭაპური', 'პური', 'ღუმელი', 'მზად', 'არის', 'ცხელია', 'მოზელილია', 'გამომცხვარია', 'შეფუთულია'], fold: true,
  },
  lost: {
    topic: 'Пропала вещь: листок на столб', ask: ask('what_sign'), pics: ['lost', 'notice'], min: 3,
    need: [{ label: 'что пропало', hasAny: ['დაიკარგა'] }, { label: 'просьба позвонить', hasAny: ['დარეკეთ', 'დაგვირეკოთ', 'დარეკე'] }],
    rules: rules(['დაიკარგა შავი ქოლგა', 'თუ იპოვეთ გთხოვთ დაგვირეკოთ', 'დარეკეთ ნომერზე']),
    bank: ['დაიკარგა', 'შავი', 'ქოლგა', 'კატა', 'ძაღლი', 'თუ', 'იპოვეთ', 'გთხოვთ', 'დაგვირეკოთ', 'დარეკეთ', 'ნომერზე'], fold: true,
  },
  bakery: {
    topic: 'Объявление моей пекарни: когда открыто, что готово, чего нельзя', ask: ask('what_sign'), pics: ['q_bakery', 'baked', 'nono'], min: 4,
    need: [{ label: 'открыто', hasAny: ['ღიაა'] }, { label: 'когда', hasAny: TIME }, { label: 'сделано, готово или запрещено', hasAny: [...STATES, 'მზად'] }],
    rules: rules(['საცხობი ყოველდღე ღიაა', 'კვირა დასვენების დღეა', 'ახალი პური დილის რვა საათზე მზად არის', 'აქ მოწევა აკრძალულია']), fold: true,
  },
}

/* ═════════ Уроки: три части по пять ═════════ */
// Разминки из модулей, которых ещё может не быть в сборке (real-which, say-never, say-told): тогда набор берёт знакомый раунд
const PLAN: LessonFactory[] = [
  // ── Часть I. Дела в городе ──
  () => ({ act: 0, title: 'Открыто или закрыто?', sub: 'ღიაა', levels: [
    { review: true, name: 'Из «Который»: угадай соседа', run: recall.use('real-which.lineupLevel', { rounds: 1, windows: 6, clues: 1, known: ['laugh', 'sing', 'draw', 'dance', 'news', 'coffee', 'sit', 'stand'] }, recall.use('say-turns-out.torchLevel', { rounds: 1, mode: 'find' }, recall.likeTaste.showcase())) },
    shop(0),
    { name: 'Мультик: дверь', run: S.episode(EP_DOOR) },
    { name: 'Открыто, закрыто', run: learn(['open', 'shut', 'shutters'], 'Два слова «закрыто» — на табличках бывает и то и другое') },
    { name: 'Дела в городе', run: errand({ errands: 2, doors: 4, level: 1, ru: true, hint: true }) },
    { name: 'Войдёшь или нет', run: sorting(enterCards(5), ENTER_ZONES, 'Пустят — влево, не пустят — вправо') },
  ], end: { big: 'კარი ღიაა', text: 'ღიაა — открыто. Нос цел, в сумке хлеб, а кот уже знает, где дверь.', items: items(['open', 'shut', 'shutters']) } }),

  () => ({ act: 0, title: 'Перерыв', sub: 'შესვენება', levels: [
    { review: true, name: 'Из «Во сколько встретимся»: неделя', run: recall.plansTomorrow.week() },
    shop(1),
    { name: 'Перерыв, выходной, часы', run: learn(['lunch', 'dayoff', 'hours']) },
    { name: 'История «Нужен хлеб»', run: S.storyListen(STORY.bread, 1, STORY_QS.bread[1]!) },
    { name: 'Дела: успей до перерыва', run: errand({ errands: 2, doors: 5, level: 2, days: 2, clock: 'break', must: ['s_break', 'dayoff'] }) },
    { name: 'Во сколько откроется', run: S.handRounds({ rounds: 3, hint: false, intro: 'На табличке час. Поставь стрелку', hours: [1, 2, 3, 7, 9, 10] }) },
  ], end: { big: 'შესვენება აქვს', text: 'Перерыв — შესვენება. Продавец доел хинкали и открыл дверь.', items: items(['lunch', 'dayoff', 'hours', 's_break12']) } }),

  () => ({ act: 0, title: 'Ремонт', sub: 'რემონტია', levels: [
    { review: true, name: 'Из «Квартиры»: расставь мебель', run: recall.use('city-home.furnishLevel', { asks: [{ thing: 'magida', room: 'kitchen' }] }) },
    shop(2),
    { name: 'Ремонт, не работает, скоро открытие', run: learn(['repair', 'broken', 'soon']) },
    { name: 'Мультик: стройка', run: S.episode(EP_BUILD) },
    { name: 'Делается или сделано', run: sorting(doneCards(6), DONE_ZONES, 'Ещё идёт — влево, готово — вправо') },
    { name: 'Дела: где не стройка', run: errand({ errands: 3, doors: 5, level: 3, must: ['repair', 'soon', 'broken'] }) },
    { name: 'Что с дверью — на слух', run: S.bubbleRounds({ pool: ['open', 'shut', 'lunch', 'repair', 'broken', 'soon'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'ლიფტი არ მუშაობს', text: 'Не работает — არ მუშაობს. Лифт стоит, Бомбора идёт пешком, кот едет на Бомборе.', items: items(['repair', 'broken', 'soon', 's_lift']) } }),

  () => ({ act: 0, title: 'Продаётся', sub: 'იყიდება', levels: [
    { review: true, name: 'Из «Кафе и рынка»: цена', run: recall.cityFood.price() },
    shop(3),
    { name: 'Мультик: продаётся — продано', run: S.episode(EP_SOLD) },
    { name: 'Продаётся, сдаётся, продано', run: learn(['forsale', 'rent', 'sold']) },
    { name: 'Какое объявление про что', run: S.pairsLevel(['a_bike', 'a_car', 'a_room', 'a_flat']) },
    { name: 'Верить ли листку', run: S.truthRounds({ cards: TRUTH_SALE(), rounds: 4, intro: 'Листок про эту картинку?' }) },
    { name: 'Пишу сам: моё объявление', run: S.writeLevel(WRITES.ad) },
  ], end: { big: 'იყიდება ველოსიპედი', text: 'Купить — იყიდება, снять — ქირავდება. Твой листок висит на столбе, кот уже оторвал полоску.', items: items(['forsale', 'rent', 'sold', 'a_bike']) } }),

  () => ({ act: 0, title: 'Свободно?', sub: 'финал части', levels: [
    { review: true, name: 'Из «Который»: гармошка', run: recall.use('real-which.accordionLevel', { rounds: 1, mode: 'form', set: 'three' }, recall.use('say-turns-out.cameraLevel', { rounds: 1, mode: 'stick' }, recall.ifWhy.chain())) },
    shop(4),
    { name: 'Свободно, занято, забронировано', run: learn(['free', 'busy', 'booked']) },
    { name: 'История «Сдаётся»', run: S.storyListen(STORY.rent, 2, STORY_QS.rent[2]!) },
    { name: 'Всё вместе', run: kit.mix([
      errandPart({ errands: 3, doors: 6, level: 5, wind: 1, tables: true }),
      P.sort(enterCards(3, true), ENTER_ZONES),
      recall.random(),
    ]) },
    shopTurns(5),
  ], end: { big: 'რემონტია', text: 'Бомбора снял лавку. На двери რემონტია, внутри стремянка и кот в краске.', items: items(['free', 'busy', 'booked', 'repair']) } }),

  // ── Часть II. Пекарня ──
  () => ({ act: 1, title: 'Тесто готово', sub: 'ცომი მზად არის', levels: [
    { review: true, name: 'Из «Попроси»: сделай', run: recall.plansRequests.do() },
    { name: 'Мультик: тесто', run: S.episode(EP_DOUGH) },
    { name: 'Тесто, замешано, готово', run: learn(['dough', 'knead', 'ready']) },
    { name: 'Пекарня: месить, печь, упаковать', run: bakery({ stations: ['table', 'oven', 'pack'], trays: 5, level: 6, ru: true, hint: true }) },
    { name: 'Нино спрашивает про тесто', run: S.ninoStep(NINO_DOUGH, kit.chatEl()) },
  ], end: { big: 'ცომი მზად არის', text: 'Готово — მზად არის. Первый поднос уехал в печь, мука осталась на потолке.', items: items(['dough', 'knead', 'ready', 't_knead']) } }),

  () => ({ act: 1, title: 'Печётся и испечено', sub: 'გამომცხვარია', levels: [
    { review: true, name: 'Из «И тут вдруг»: подолгу или разом', run: recall.beforeSuddenly.stretch() },
    shop(6),
    { name: 'Мультик: в печи', run: S.episode(EP_BAKE) },
    { name: 'Печь, печётся, испечено', run: learn(['oven', 'baking', 'baked']) },
    { name: 'Пекарня: кот под колпаком', run: bakery({ stations: ['table', 'oven', 'pack', 'door'], trays: 6, level: 7, cat: true }) },
    { name: 'Делается или сделано — на слух', run: sortEar(doneCards(5, true), DONE_ZONES, 'Слушай: ещё идёт — влево, готово — вправо') },
    { name: 'Дела: таблички на слух', run: errand({ errands: 3, doors: 5, level: 7, ear: true }) },
  ], end: { big: 'რა კარგი სუნია!', text: 'Печётся — ცხვება, испечён — გამომცხვარია. Пахнет так, что улица перешла на вашу сторону.', items: items(['oven', 'baking', 'baked', 'b_fresh']) } }),

  () => ({ act: 1, title: 'Упаковано', sub: 'შეფუთულია', levels: [
    { review: true, name: 'Из «Подарка»: для кого', run: recall.likeGift.wrap() },
    shop(7),
    { name: 'Упаковано, больше нет', run: learn(['packed', 'empty']) },
    { name: 'Пекарня: бирки на слух', run: bakery({ stations: ['table', 'oven', 'pack', 'counter'], trays: 6, level: 8, orders: true, ear: true }) },
    { name: 'Покупатель спрашивает', run: S.ninoStep(NINO_BREAD, kit.chatEl('Нино', 'стоит у прилавка')) },
    { name: 'Что с хлебом — на слух', run: S.bubbleRounds({ pool: ['dough', 'baking', 'baked', 'packed', 'empty', 'ready'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
  ], end: { big: 'პური აღარ გვაქვს', text: 'Полка пуста, колокольчик молчит, хозяин счастлив. Больше нет — აღარ გვაქვს.', items: items(['packed', 'empty', 't_packed', 'sorry']) } }),

  () => ({ act: 1, title: 'Рецепт', sub: 'მოვზილოთ ცომი', levels: [
    { review: true, name: 'Из «Если…»: надо', run: recall.ifThen.must() },
    shop(8),
    { name: 'Мука, тесто, печь', run: learn(['flour', 'r_knead', 'r_both']) },
    { name: 'Рецепт хачапури по порядку', run: recipe(['r_knead', 'r_roll', 'r_cheese', 'r_oven', 'r_butter']) },
    { name: 'История «Первый хачапури»', run: S.storyListen(STORY.first, 3, STORY_QS.first[3]!) },
    { name: 'Пекарня: все пять станций', run: bakery({ stations: ['table', 'oven', 'pack', 'counter', 'door'], trays: 7, level: 9, cat: true }) },
    { name: 'Пишу сам: что уже готово', run: S.writeLevel(WRITES.ready) },
  ], end: { big: 'გემრიელად მივირთვათ!', text: 'Рецепт висит на стене с жирным пятном: значит, по нему готовили.', items: items(['flour', 'r_knead', 'r_oven', 'r_butter']) } }),

  () => ({ act: 1, title: 'Час пик', sub: 'финал части', levels: [
    { review: true, name: 'Из «Ни разу не был»: сотри и узнай', run: recall.use('say-never.scratchLevel', { places: 3, treasures: 1, mode: 'geo' }, recall.beforeChild.shutter()) },
    shop(9),
    { name: 'Пекарня: две ленты', run: bakery({ stations: ['table', 'oven', 'pack', 'counter'], trays: 9, level: 9, belts: 2, rush: true, cat: true }) },
    { name: 'Теперь ты хозяин', run: errand({ owner: 3, level: 10, hint: true }) },
    { name: 'Всё вместе', run: kit.mix([
      Object.assign((s: HTMLElement, _: unknown, d: () => void) => recipe(['flour', 'r_knead', 'r_oven', 'r_butter'], true)(s, d), { mech: 'orderLevel' }) as unknown as Part,
      P.truth({ cards: TRUTH_BAKE(), intro: 'Так или не так?' }),
      recall.random(),
    ]) },
    shopTurns(10),
  ], end: { big: 'ღიაა', text: 'Ткань упала с вывески: пекарня открыта. Кот перерезал ленточку и съел её.', items: items(['open', 'baked', 'packed', 'empty']) } }),

  // ── Часть III. Объявления ──
  () => ({ act: 2, title: 'Нельзя', sub: 'აკრძალულია', levels: [
    { review: true, name: 'Из «Врача»: осторожнее', run: recall.use('plans-doctor.careLevel', { rounds: 1, parts: 6 }) },
    { name: 'Мультик: нельзя', run: S.episode(EP_NO) },
    { name: 'Запрещено, не трогать, осторожно', run: learn(['nono', 'hands', 'careful']) },
    { name: 'Поймай табличку', run: S.catchLevel({ pool: ['nono', 'hands', 'careful', 'free', 'repair', 'open'], rounds: 5, n: 3 }) },
    { name: 'Можно или нельзя', run: sorting(mayCards(6), MAY_ZONES, 'Можно — влево, нельзя — вправо') },
  ], end: { big: 'ხელით ნუ შეეხებით!', text: 'Ваза цела. В вазе — хвост: про хвост на табличке ни слова.', items: items(['nono', 'hands', 'careful', 'no_smoke']) } }),

  () => ({ act: 2, title: 'Пропал кот', sub: 'დაიკარგა', levels: [
    { review: true, name: 'Из «Он сказал, что…»: сплетня', run: recall.use('say-told.gossipLevel', { rounds: 1, to: 'both' }, recall.beforeSuddenly.comic()) },
    shop(11),
    { name: 'Мультик: пропал зонт', run: S.episode(EP_LOST) },
    { name: 'Пропал, объявление, звоните', run: learn(['lost', 'notice', 'call']) },
    { name: 'История «Пропал чёрный кот»', run: S.storyListen(STORY.lost, 4, STORY_QS.lost[4]!) },
    { name: 'Кто что потерял', run: S.pairsLevel(['a_umb', 'a_cat', 'a_dog', 'a_table']) },
    { name: 'Дела: большой список', run: errand({ errands: 4, doors: 6, level: 12, wind: 1, clock: 'evening' }) },
  ], end: { big: 'დაიკარგა კატა', text: 'Кот нашёлся: он сам ответил на звонок и попросил рыбы.', items: items(['lost', 'notice', 'call', 'a_cat']) } }),

  () => ({ act: 2, title: 'Сломано, покрашено', sub: 'შეღებილია', levels: [
    { review: true, name: 'Из «Который»: кто это сделал', run: recall.use('real-which.lineupLevel', { rounds: 1, windows: 9, clues: 2, known: ['door', 'key', 'found', 'win', 'cake', 'buy', 'dog', 'cat', 'hat'] }, recall.use('say-turns-out.torchLevel', { rounds: 1, mode: 'find' }, recall.likeFeel.cozy())) },
    shop(12),
    { name: 'Мультик: сломано — починено', run: S.episode(EP_BROKEN) },
    { name: 'Сломано, починено, покрашено', run: learn(['smoke', 'fixed', 'painted']) },
    { name: 'Что случилось — на слух', run: S.bubbleRounds({ pool: ['smoke', 'fixed', 'painted', 'careful', 'repair'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай и выбирай картинку' }) },
    { name: 'Хозяин: спасай очередь', run: errand({ owner: 4, level: 13 }) },
    { name: 'Так или не так', run: S.truthRounds({ cards: TRUTH_FIX(), rounds: 4, intro: 'Фраза про эту картинку?' }) },
  ], end: { big: 'ფრთხილად, შეღებილია!', text: 'Сломано — გაფუჭებულია, починено — შეკეთებულია, покрашено — შეღებილია. Кот теперь зебра.', items: items(['smoke', 'fixed', 'painted', 'wall_ok']) } }),

  () => ({ act: 2, title: 'Доска объявлений', sub: 'читаем листки', levels: [
    { review: true, name: 'Из «Города»: вывески', run: recall.city.sign() },
    shop(13),
    { name: 'Доска объявлений', run: S.readLevel({ title: 'Доска объявлений', text: BOARD, qs: BOARD_QS }) },
    { name: 'Кому какой листок', run: S.pairsLevel(['a_table', 'a_center', 'a_umb', 'a_bike']) },
    { name: 'Пишу сам: пропала вещь', run: S.writeLevel(WRITES.lost) },
  ], end: { big: 'განცხადება', text: 'Целая доска прочитана. На ней прибавился листок, и он твой.', items: items(['a_table', 'a_center', 'found_call']) } }),

  // ── Урок 15. День открытия ──
  (ctx) => {
    kit.talkGame({
      title: 'Открытие', sub: ctx.sub, who: 'звонит в пекарню', qs: kit.shuffle(TALK.map(([id, q]) => askQ(q, id))), ka: true, kbd: 'ka',
      again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE, can: CAN_DO, rules: TALK_RULES,
    })
  },
]
const FINAL_PRE: Level[] = [
  { name: 'Дела: всё сразу', run: errand({ errands: 4, doors: 6, wind: 2, ear: true, tables: true, clock: 'break' }) },
  { name: 'Пекарня: день открытия', run: bakery({ stations: ['table', 'oven', 'pack', 'counter'], trays: 9, belts: 2, rush: true, orders: true, ear: true, cat: true }) },
  { name: 'История «День открытия» на слух', run: S.storyListen(STORY.opening, 5, STORY_QS.opening[5]!) },
  { name: 'Пишу сам: объявление моей пекарни', run: S.writeLevel(WRITES.bakery) },
  shopTurns(15),
]
const CAN_DO = ['пойму табличку на двери: открыто, перерыв, ремонт, занято', 'скажу, что уже сделано: დაკეტილია, გამომცხვარია', 'прочту объявление и рецепт', 'напишу своё объявление']
/** Сколько слов и фраз добавляет каждый урок в копилку (план, раздел 2.5). */
export const ADDS: number[] = [3, 3, 3, 3, 3, 3, 3, 2, 3, 0, 3, 3, 3, 0, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
