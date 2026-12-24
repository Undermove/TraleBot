// Модуль «Новости» (real-news) — B2.2, план B2.2, раздел 3. Грузится лениво, когда ученик открывает урок.
// Сюжет: Бомбора (он) и Нино (она) делают вечерний выпуск двора — радио и газету. Кот (он) подбрасывает выдумки.
// Часть I — погода, II — город, III — спорт и выдумки. На верёвке в редакции — по странице за каждый урок.
// Грузинский — копией из таблицы 3.10 плана (material.json рядом): «уже» — хвост ა, «ещё будет» — хвост ება.
import { createKit, questionRu, trapCheck } from '../../lessonkit'
import type { EpisodeDef, Level, LessonFactory, NinoStepDef, Part, ReviewRules, SortCard, Step, TalkQ, TrapQuestion, TruthCard, WriteOpts } from '../../lessonkit'
import type { QuestionData } from '../../lessonkit/data'
import { ANSWER_RU as SIGNS_RU, DATA as SIGNS, SEEN } from '../real-signs/data'
import { ANSWER_RU as WHICH_RU, DATA as WHICH } from '../real-which/data'
import { RECALL as WHICH_RECALL } from '../real-which/mechanics'
import { META } from './meta'
import { ANSWER_RU, DATA } from './data'
import { ART } from './art'
import { MECHANICS } from './mechanics'
import type { FrontPageOpts, RadioOpts } from './mechanics'
import { STORY, STORY_QS } from './stories'
import './real-news.css'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall, CAP } = kit
const W = (k: string) => kit.W(k), Ph = (k: string) => DATA.PHRASES[k]
const radioLevel = MECHANICS.radioLevel(kit), frontPageLevel = MECHANICS.frontPageLevel(kit)
const radio = (o: RadioOpts): Step => S.of('radioLevel', radioLevel, o)
const press = (o: FrontPageOpts): Step => S.of('frontPageLevel', frontPageLevel, o)
const ka = (s: string) => `<b lang="ka">${s}</b>`
CAP.what = 'что'; CAP.whose = 'чья'; CAP.who = 'кто'; CAP.did = 'что сделал'

/* ═════════ Мультики-правила (раздел 3.4) ═════════ */
const EP_EXPECT: EpisodeDef = {
  title: 'Туча на завтра', scene: 'rn-wet', cat: { x: 84 },
  props: [{ id: 'now', ic: 'p_rain', x: 50, y: 50, w: 76 }, { id: 'cal', ic: 'calsat', x: 58, y: 8, w: 66, off: true }, { id: 'cloud', ic: 'cloud', x: 40, y: 58, w: 62, off: true }, { id: 'bowl', ic: 'bowl', x: 70, y: 4, w: 54, off: true }],
  async run(a) {
    a.at(14); a.mood('hungry'); a.word('დღეს ბათუმში წვიმს', 'сегодня в Батуми идёт дождь', 'n_brain'); a.note('Дождь за окном: он идёт сейчас.'); await a.wait(2100); a.unnote()
    await a.tap('now', 'Загляни в завтра: нажми на окно'); a.gone('now'); a.show('cal'); a.show('cloud'); a.mood('think'); a.note('Завтра ещё не наступило. Туча только летит.'); await a.wait(1700); a.unnote()
    await a.drag('cloud', 'cal', 'Поставь тучу на завтрашний листок'); a.fx('cloud', 'st-shake'); a.cat('cheer', 'hop')
    a.word('ხვალ მოსალოდნელია წვიმა', 'завтра ожидается дождь', 'n_rain'); await a.wait(2300)
    a.word('მოსალოდნელია', 'ожидается', 'expected'); a.note(`${ka('მოსალოდნელია')} — ещё не случилось, но ждут.`); await a.wait(2600)
    a.show('bowl'); a.cat('wow', 'hop'); a.mood('cheer'); a.note('Кот поставил под тучу миску. Он ждёт рыбу.'); await a.wait(2600)
  },
}
const EP_DEGREES: EpisodeDef = {
  title: 'Градусник', cat: { x: 88 },
  props: [{ id: 'therm', ic: 'p_mild', x: 54, y: 14, w: 104 }, { id: 'hot', ic: 'p_heat', x: 54, y: 14, w: 104, off: true }, { id: 'cold', ic: 'p_frost', x: 54, y: 14, w: 104, off: true }, { id: 'up', ic: 'up', x: 36, y: 58, w: 50 }, { id: 'down', ic: 'down', x: 36, y: 58, w: 50, off: true }],
  async run(a) {
    a.at(14); a.word('გრადუსი', 'градус', 'degree'); await a.wait(1300)
    await a.drag('up', 'therm', 'Поддай жару: тяни стрелку к градуснику'); a.gone('up'); a.gone('therm'); a.show('hot'); a.mood('hungry')
    a.word('აქ ოცდაათი გრადუსია', 'здесь тридцать градусов', 'n_30'); a.note('Бомбора тает, как мороженое.'); await a.wait(2600); a.unnote(); a.show('down')
    await a.drag('down', 'hot', 'Теперь ночь. Тяни столбик вниз, ниже нуля'); a.gone('down'); a.gone('hot'); a.show('cold'); a.night(true); a.mood('sleep'); a.cat('wow', 'hop')
    a.word('ღამით იქნება მინუს ცხრა გრადუსი', 'ночью будет минус девять градусов', 'n_m9'); await a.wait(2700)
    a.note(`Ниже нуля — ${ka('მინუს')}: сначала оно, потом число.`); await a.wait(3000)
  },
}
const EP_OPENED: EpisodeDef = {
  title: 'Ленточка', cat: { x: 88 },
  props: [{ id: 'soon', ic: 'gatesoon', x: 64, y: 8, w: 96 }, { id: 'open', ic: 'gate', x: 64, y: 8, w: 96, off: true }, { id: 'sc', ic: 'scissors', x: 40, y: 56, w: 54 }],
  async run(a) {
    a.at(12); a.mood('think'); a.note('Парк готов, но ленточка на месте.'); await a.wait(1500); a.unnote(); a.word('გაიხსნება', 'откроется', 'willopen'); await a.wait(1500)
    await a.drag('sc', 'soon', 'Разрежь ленточку: ножницы к воротам'); a.gone('sc'); a.gone('soon'); a.show('open'); a.fx('open', 'st-shake'); a.cat('cheer', 'hop'); a.pose('jump')
    await a.swap({ hint: 'Открылся! Переверни слово: хвост сменится', to: 'გაიხსნა', toRu: 'открылся', toA: 'opened' }); await a.wait(700)
    a.mood('cheer'); a.word('ქალაქში ახალი პარკი გაიხსნა', 'в городе открылся новый парк', 'c_park'); await a.wait(2300)
    a.catMove(66); a.note(`Впереди — ${ka('გაიხსნება')}. Уже — ${ka('გაიხსნა')}. Кот первым занял горку.`); await a.wait(3500)
  },
}
const EP_HELD: EpisodeDef = {
  title: 'Афиша', cat: { x: 88 },
  props: [{ id: 'post', ic: 'poster', x: 58, y: 10, w: 88 }, { id: 'cal', ic: 'calsat', x: 40, y: 58, w: 58 }, { id: 'sun', ic: 'calsun', x: 40, y: 58, w: 58, off: true }, { id: 'stage', ic: 'stage', x: 62, y: 8, w: 112, off: true }],
  async run(a) {
    a.at(12); a.mood('cheer'); a.word('შაბათს კონცერტი გაიმართება', 'в субботу состоится концерт', 'c_concsat'); await a.wait(2400)
    a.word('გაიმართება', 'состоится', 'willbe'); a.note('Концерт впереди.'); await a.wait(1400); a.unnote()
    await a.tap('cal', 'Оторви субботу: пусть настанет воскресенье'); a.gone('cal'); a.show('sun'); a.gone('post'); a.show('stage'); a.mood('hungry'); a.note('Сцена пустая, летает конфетти. Проспал!'); await a.wait(1900); a.unnote()
    await a.swap({ hint: 'Концерт уже был. Переверни слово', to: 'გაიმართა', toRu: 'состоялся', toA: 'washeld' }); a.cat('cheer', 'hop')
    a.word('ქალაქში კონცერტი გაიმართა', 'в городе прошёл концерт', 'c_concdone'); a.note(`То же самое: ${ka('ება')} — будет, ${ka('ა')} — было.`); await a.wait(3500)
  },
}
const EP_TEAM: EpisodeDef = {
  title: 'Хвостик для команды', cat: { x: 88 },
  props: [{ id: 'net', ic: 'net', x: 66, y: 8, w: 104 }, { id: 'ball', ic: 'i_ball', x: 40, y: 60, w: 46, off: true }, { id: 'tail', ic: 'tailma', x: 40, y: 58, w: 56 }, { id: 'b21', ic: 'board21', x: 54, y: 52, w: 92, off: true }, { id: 'b12', ic: 'board12', x: 54, y: 52, w: 92, off: true }],
  async run(a) {
    a.at(12); a.word('გუნდი', 'команда', 'team'); a.note('Команда на поле. Пока она ничего не сделала.'); await a.wait(1900); a.unnote()
    await a.drag('tail', 'net', `Команда забьёт! Дай ей хвостик ${ka('მა')}`); a.gone('tail'); a.word('ჩვენმა გუნდმა', 'наша команда — это сделала она', 'our_team'); a.show('ball'); await a.wait(1500)
    await a.drag('ball', 'net', 'А теперь мяч в ворота'); a.gone('ball'); a.fx('net', 'st-shake'); a.show('b21'); a.mood('cheer'); a.pose('jump'); a.cat('cheer', 'hop')
    a.word('ჩვენმა გუნდმა მოიგო', 'наша команда выиграла', 'won_ex'); await a.wait(2300)
    await a.tap('b21', 'А если счёт другой? Нажми на табло'); a.gone('b21'); a.show('b12'); a.mood('hungry'); a.cat('wow')
    a.word('ჩვენმა გუნდმა წააგო', 'наша команда проиграла', 'lost_ex'); a.note(`Выиграла или проиграла — всё равно с хвостиком: ${ka('გუნდმა')}.`); await a.wait(3400)
  },
}
const EP_HOAX: EpisodeDef = {
  title: 'Кто это придумал?', cat: { x: 86 },
  props: [{ id: 'typer', ic: 'typer', x: 66, y: 10, w: 76 }, { id: 'sea', ic: 'seapic', x: 56, y: 12, w: 96, off: true }, { id: 'glass', ic: 'glass', x: 40, y: 58, w: 48, off: true }, { id: 'water', ic: 'glassw', x: 40, y: 58, w: 52, off: true }, { id: 'stamp', ic: 'i_stamp', x: 40, y: 58, w: 54, off: true }, { id: 'park', ic: 'parkphoto', x: 56, y: 12, w: 96, off: true }],
  async run(a) {
    a.at(12); a.mood('think'); await a.tap('typer', 'Кот стучит на машинке. Посмотри, что вышло'); a.cat('cheer', 'hop'); a.word('ზღვაში რძეა', 'в море молоко', 'h_milk'); await a.wait(2000)
    a.gone('typer'); a.show('sea'); a.show('glass'); await a.drag('glass', 'sea', 'Проверь: зачерпни море стаканом'); a.gone('glass'); a.show('water'); a.note('Вода. Солёная. Никакого молока.'); await a.wait(1700); a.unnote(); a.gone('water'); a.show('stamp')
    await a.drag('stamp', 'sea', 'Прихлопни новость печатью'); a.gone('stamp'); a.fx('sea', 'st-shake'); a.cat('wow', 'hop'); a.word('ეს ტყუილია!', 'это ложь!', 'lie_ex'); await a.wait(2000)
    a.gone('sea'); a.show('park'); await a.tap('park', 'А Нино принесла снимок парка. Он настоящий?'); a.mood('cheer'); a.word('ეს სიმართლეა', 'это правда', 'truth_ex'); await a.wait(1900)
    a.word('ეს კატამ მოიგონა!', 'это придумал кот!', 'cat_made'); a.cat('cheer', 'hop'); a.note('Кот кланяется. Ему кажется, что его хвалят.'); await a.wait(3200)
  },
}

/* ═════════ Сортировки: картинка одна и та же — решает только слово ═════════ */
const card = (k: string, side: 'l' | 'r', why: string): SortCard => ({ ic: 'radio', frame: W(k).ka, ru: '', side, audio: k, why })
const byEar = (k: string, side: 'l' | 'r', why: string): SortCard => { const x = DATA.WORDS[k] ?? Ph(k); return { frame: `<button class="rn-hear" data-a="${k}" aria-label="Послушать">${kit.EAR}</button>`, ru: '', side, why: `${ka(x.ka)} ${why}` } }
/** Карточка на слух: звучит, как только легла на стол. */
const sortEar = (make: () => SortCard[], zones: typeof UMB, intro: string): Step => Object.assign((s: HTMLElement, d: () => void) => {
  const hear = () => { const b = s.querySelector<HTMLElement>('.rn-hear:not([data-on])'); if (!b) return; b.dataset.on = '1'; kit.later(() => kit.say(b.dataset.a!), 250); b.onclick = () => kit.say(b.dataset.a!) }
  const eye = new MutationObserver(hear); eye.observe(s, { childList: true, subtree: true }); kit.onReset(() => eye.disconnect())
  S.sortRounds({ cards: make(), zones, intro })(s, () => { eye.disconnect(); d() }); hear()
}, { mech: 'sortRounds' }) as Step
const UMB = { l: { cap: 'беру зонт', ka: 'წვიმა' }, r: { cap: 'зонт не нужен', ka: 'მზიანი' } }
const umbCards = () => kit.shuffle([card('n_brain', 'l', `${ka('წვიმს')} — идёт дождь`), card('n_train', 'l', `${ka('წვიმა')} — дождь`), card('n_bsun', 'r', `${ka('მზიანი')} — солнечно`), card('n_msnow', 'r', `${ka('თოვს')} — снег, а не дождь`), card('n_bwind', 'r', `${ka('ქარია')} — ветер. Зонт только сломает`)])
const SIDES = { l: { cap: 'запад', ka: 'დასავლეთ' }, r: { cap: 'восток', ka: 'აღმოსავლეთ' } }
const sideCards = () => kit.shuffle([card('n_wrain', 'l', `${ka('დასავლეთ')} — запад`), card('n_wgale', 'l', `${ka('დასავლეთ')} — запад`), card('west', 'l', `${ka('დასავლეთ')} — запад`), card('n_esun', 'r', `${ka('აღმოსავლეთ')} — восток`), card('n_ecloud', 'r', `${ka('აღმოსავლეთ')} — восток`)])
const WHEN = { l: { cap: 'уже', ka: 'გაიხსნა' }, r: { cap: 'ещё будет', ka: 'გაიხსნება' } }
const openCards = () => kit.shuffle([card('c_park', 'l', `${ka('გაიხსნა')} — уже открылся`), card('opened', 'l', 'хвост короткий — уже'), card('c_rest', 'l', `${ka('დაიხურა')} — уже закрылся`), card('c_bridge', 'r', `${ka('გაიხსნება')} — ещё откроется`), card('willopen', 'r', `хвост ${ka('ება')} — ещё впереди`)])
const wasCards = () => kit.shuffle([card('c_concdone', 'l', `${ka('გაიმართა')} — уже был`), card('c_cheese', 'l', `${ka('გაიმართა')} — уже был`), card('c_library', 'l', `${ka('გაიხსნა')} — уже открылась`), card('c_concsat', 'r', `${ka('გაიმართება')} — ещё будет`), card('c_khach', 'r', `${ka('გაიმართება')} — ещё будет`), card('c_bridge', 'r', `${ka('გაიხსნება')} — ещё откроется`)])
const JOY = { l: { cap: 'радуемся', ka: 'მოიგო' }, r: { cap: 'утешаем', ka: 'წააგო' } }
const joyCards = () => kit.shuffle([byEar('won_ex', 'l', '— выиграла'), byEar('s_won', 'l', '— выиграла'), byEar('s_final', 'l', '— вышла в финал'), byEar('lost_ex', 'r', '— проиграла'), byEar('s_lost', 'r', '— проиграла')])

/* ═════════ Правда или нет: подпись и картинка ═════════ */
const tr = (k: string, shown = k): TruthCard => ({ ic: String(W(shown).ic), ka: W(k).ka, truth: k === shown, ru: W(k).ru, audio: k, why: k === shown ? '' : `Написано «${W(k).ru}», а на картинке «${W(shown).ru}»` })
const SKY: TruthCard[] = [tr('n_rain'), tr('n_gale', 'n_sun'), tr('n_msnow'), tr('n_bsun', 'n_rain')]
const TOWN: TruthCard[] = [tr('c_library'), tr('c_rest', 'c_bakery'), tr('c_sold'), tr('c_concend', 'c_concdone'), tr('c_school', 'c_museum')]

/* ═════════ Нино спрашивает ═════════ */
const N_WON: NinoStepDef = {
  ask: [Ph('q_who').ka, Ph('q_who').ru.toLowerCase(), 'q_who'], pics: ['s_21'], slots: ['whose', 'who', 'did'], need: ['ჩვენმა', 'გუნდმა', 'მოიგო'],
  tiles: [['ჩვენმა', 'whose'], ['ბათუმის', 'whose'], ['გუნდმა', 'who'], ['გუნდი', 'who'], ['მოიგო', 'did'], ['წააგო', 'did']],
  bad: { 'ბათუმის': `${ka('ბათუმის')} — батумская. А мы болеем за нашу: ${ka('ჩვენმა')}`, 'გუნდი': `Кто выиграл — с хвостиком: ${ka('გუნდმა')}`, 'წააგო': `${ka('წააგო')} — проиграла. А на табло 2 : 1 в нашу пользу` },
  ru: 'Наша команда выиграла', audio: 'won_ex', intro: 'Чья — кто — что сделал',
}

/* ═════════ «Пишу сам» и разбор (раздел 3.7) ═════════ */
const SOON: Record<string, string> = { 'გაიხსნა': 'გაიხსნება', 'გაიმართა': 'გაიმართება' }, PAST: Record<string, string> = { 'გაიხსნება': 'გაიხსნა', 'გაიმართება': 'გაიმართა' }
const WEATHER = ['წვიმა', 'წვიმს', 'თოვლი', 'თოვს', 'ქარი', 'ქარია', 'მზიანი', 'ღრუბლიანი', 'ნალექი', 'ტემპერატურა', 'გრადუსი', 'გრადუსია'], CITY = ['პარკი', 'პარკში', 'სკოლა', 'ხიდი', 'ბიბლიოთეკა', 'საცხობი', 'რესტორანი', 'გამოფენა', 'კონცერტი', 'ფესტივალი', 'ქუჩა'], SPORT = ['გუნდი', 'გუნდმა', 'მატჩი', 'გოლი', 'ფინალში'], HOAX = ['თევზი', 'თევზის', 'რძეა', 'კატამ']
const PLACE = ['ბათუმში', 'თბილისში', 'ქალაქში', 'პარკში', 'მუზეუმში', 'მთაში', 'საცხობში'], TIME = ['დღეს', 'ხვალ', 'გუშინ', 'შაბათს', 'კვირას', 'საღამოს', 'ღამით']
/** Вопросы финалов соседей и их слова с переводом — чтобы разбор знал чужие слова. */
/** Разбор видит слова без запятых — и вопросы проверяем в таком же виде. */
const cut = (a: string[] = []) => a.map((w) => w.replace(/,/g, ''))
const bareQ = (q: QuestionData): TrapQuestion & QuestionData => ({ ...q, answer: cut(q.answer), traps: cut(q.traps) })
const NEAR = [{ d: SIGNS, ru: SIGNS_RU }, { d: WHICH, ru: WHICH_RU }].map(({ d, ru }) => ({ id: d.id, qs: d.QUESTIONS, ru: questionRu(d.QUESTIONS.map(bareQ), ru) }))
const RULES: ReviewRules = {
  verbs: ['გაიხსნა', 'გაიხსნება', 'დაიხურა', 'გაიმართა', 'გაიმართება', 'ჩატარდა', 'დაიწყება', 'დასრულდა', 'გაიყიდა', 'შეიზღუდება', 'მოიგო', 'წააგო', 'გაიტანა', 'გავიდა', 'ითამაშებს', 'მოიგონა', 'შეჭამა', 'გახსნა', 'იქნება', 'მოსალოდნელია', 'წვიმს', 'თოვს', 'ამინდია', 'გრადუსია', 'ქარია', 'უფასოა', 'რძეა', 'ტყუილია', 'სიმართლეა', 'დაკეტილია', 'არის'],
  verbsHint: 'Не хватает слова-действия: открылся, состоится, будет…',
  ru: { ...NEAR[0].ru, ...NEAR[1].ru,
    'დღეს': 'сегодня', 'ხვალ': 'завтра', 'გუშინ': 'вчера', 'შაბათს': 'в субботу', 'კვირას': 'в воскресенье', 'საღამოს': 'вечером', 'ღამით': 'ночью', 'ბათუმში': 'в Батуми', 'თბილისში': 'в Тбилиси', 'ქალაქში': 'в городе', 'პარკში': 'в парке', 'მუზეუმში': 'в музее', 'მთაში': 'в горах', 'საცხობში': 'в пекарне', 'ზღვაში': 'в море', 'ფინალში': 'в финал', 'აქ': 'здесь',
    'ახალი': 'новый', 'ძლიერი': 'сильный', 'მზიანი': 'солнечный', 'ღრუბლიანი': 'облачный', 'მცირე': 'небольшой', 'პირველი': 'первый', 'მეორე': 'второй', 'ყველა': 'все', 'ყველაფერი': 'всё', 'ამინდი': 'погода', 'ამინდია': 'погода', 'წვიმა': 'дождь', 'წვიმს': 'идёт дождь', 'თოვლი': 'снег', 'თოვს': 'идёт снег', 'ქარი': 'ветер', 'ქარია': 'ветрено', 'ნალექი': 'осадки', 'ტემპერატურა': 'температура', 'გრადუსი': 'градусов', 'გრადუსია': 'градусов', 'ოცი': 'двадцать', 'ოცდაათი': 'тридцать', 'ხუთი': 'пять', 'მინუს': 'минус', 'ცხრა': 'девять', 'რვა': 'восемь', 'საათზე': 'часов (в)',
    'იქნება': 'будет', 'მოსალოდნელია': 'ожидается', 'გაიხსნა': 'открылся', 'გაიხსნება': 'откроется', 'დაიხურა': 'закрылся', 'გაიმართა': 'состоялся', 'გაიმართება': 'состоится', 'ჩატარდა': 'прошёл', 'დაიწყება': 'начнётся', 'დასრულდა': 'закончился', 'გაიყიდა': 'распродали', 'შეიზღუდება': 'ограничат', 'მოძრაობა': 'движение', 'დაკეტილია': 'закрыта', 'უფასოა': 'бесплатный', 'შესვლა': 'вход',
    'პარკი': 'парк', 'სკოლა': 'школа', 'ხიდი': 'мост', 'ბიბლიოთეკა': 'библиотека', 'საცხობი': 'пекарня', 'რესტორანი': 'ресторан', 'გამოფენა': 'выставка', 'ქუჩა': 'улица', 'კონცერტი': 'концерт', 'ფესტივალი': 'фестиваль', 'ყველის': 'сыра', 'პურის': 'хлеба', 'ხაჭაპურის': 'хачапури',
    'გუნდი': 'команда', 'გუნდმა': 'команда', 'ჩვენმა': 'наша', 'მატჩი': 'матч', 'გოლი': 'гол', 'მოიგო': 'выиграла', 'წააგო': 'проиграла', 'გაიტანა': 'забил', 'გავიდა': 'вышла', 'ითამაშებს': 'сыграет', 'ორით': 'два', 'ერთი': 'один', 'გიორგიმ': 'Гиорги',
    'კატამ': 'кот', 'ბანკი': 'банк', 'გახსნა': 'открыл', 'თევზი': 'рыба', 'თევზის': 'рыбный', 'რძეა': 'молоко', 'შეჭამა': 'съел', 'მოიგონა': 'придумал', 'ეს': 'это', 'არა': 'нет', 'ტყუილია': 'ложь', 'სიმართლეა': 'правда', 'არის': 'есть' },
  topics: { when: '«Открылся парк»', team: '«Наши выиграли!»', sky: '«Ожидается»' },
  praise: 'Готово в печать. Такой выпуск я бы читала сама.',
  soft: true,
  checks: [
    (words, out, fixes, topics) => {
      const put = (i: number, to: string, why: string, t: string) => { out[i] = `<s>${words[i]}</s> <ins>${to}</ins>`; fixes.push(why); topics.add(t) }
      const later = words.includes('ხვალ'), before = words.includes('გუშინ')
      words.forEach((w, i) => {
        if (later && SOON[w]) put(i, SOON[w], `Завтра — ещё впереди, хвост ${ka('ება')}: ${ka(SOON[w])}`, 'when')
        if (before && PAST[w]) put(i, PAST[w], `Вчера — уже было, хвост ${ka('ა')}: ${ka(PAST[w])}`, 'when')
        if (w === 'გუნდი' && (words.includes('მოიგო') || words.includes('წააგო'))) put(i, 'გუნდმა', `Кто выиграл или проиграл — с хвостиком: ${ka('გუნდმა')}`, 'team')
        if (w === 'მოსალოდნელია' && words.includes('მზიანი')) put(i, 'იქნება', `${ka('მოსალოდნელია')} говорят про дождь, снег и ветер. Про солнце — ${ka('ხვალ მზიანი ამინდი იქნება')}`, 'sky')
      })
    },
  ],
}
// образцы — без запятых и точек: на грузинской клавиатуре набора их нет, разбор их не требует
const rules = (sample: string[]): ReviewRules => ({ ...RULES, sample })
/* ═════════ Разговор финала: свои вопросы и по одному из «Сделано, закрыто» и «Который» ═════════ */
export const TALK_QS = [...DATA.QUESTIONS, ...NEAR.flatMap((d) => d.qs)].map(bareQ)
export const TALK_RULES: ReviewRules = {
  ...RULES,
  ru: { ...questionRu(DATA.QUESTIONS, ANSWER_RU), ...RULES.ru },
  verbs: [...RULES.verbs!, ...TALK_QS.map((q) => q.answer[q.answer.length - 1])],
  checks: [...RULES.checks!, trapCheck(TALK_QS)],
}
/** Условие вопроса (в скобках перевода, у «Сделано, закрыто» — что видно на витрине) видно сразу: по нему и поправляем. */
export const askQ = (q: QuestionData, id = DATA.id): TalkQ => {
  const [, ask, why] = /^(.*?)\s*\((.+)\)$/.exec(q.ru) ?? [, q.ru, '']
  const note = id === SIGNS.id ? SEEN[q.audio!] : why && why[0].toUpperCase() + why.slice(1)
  return { ka: q.ka, q: ask!, audio: id === DATA.id ? q.audio : `${id}:${q.audio}`, words: [...q.answer, ...(q.traps ?? [])], ...(note ? { note } : {}) }
}
const ask = (k: string) => ({ ka: Ph(k).ka, ru: Ph(k).ru, a: k })
export const WRITES: Record<string, WriteOpts> = {
  forecast: {
    topic: 'Прогноз на завтра', ask: ask('q_weather'), pics: ['p_wind', 'p_mild'], min: 2,
    need: [{ label: 'завтра: ხვალ', hasAny: ['ხვალ'] }, { label: 'погода: ветер, дождь…', hasAny: WEATHER }],
    rules: rules(['ხვალ მოსალოდნელია ძლიერი ქარი', 'ტემპერატურა ოცი გრადუსი იქნება']),
    bank: ['ხვალ', 'მოსალოდნელია', 'ძლიერი', 'ქარი', 'წვიმა', 'ტემპერატურა', 'ოცი', 'გრადუსი', 'იქნება'],
  },
  yard: {
    topic: 'Новость нашего двора: что и когда', ask: ask('q_city'), pics: ['p_park', 'p_concertsoon'], min: 2,
    need: [{ label: 'открылся, прошёл или состоится', hasAny: ['გაიხსნა', 'გაიმართა', 'გაიმართება'] }],
    rules: rules(['ქალაქში ახალი პარკი გაიხსნა', 'შაბათს კონცერტი გაიმართება']),
    bank: ['ქალაქში', 'ახალი', 'პარკი', 'გაიხსნა', 'შაბათს', 'კვირას', 'კონცერტი', 'ფესტივალი', 'გაიმართება'],
  },
  mine: {
    topic: 'Моя новость: что, где и когда', ask: ask('q_paper'), pics: ['p_cheesefest', 'free', 'p_festsoon'], min: 3,
    need: [{ label: 'где: с хвостом ში', hasAny: PLACE }, { label: 'когда: შაბათს, ხვალ…', hasAny: TIME }],
    rules: rules(['ბათუმში ყველის ფესტივალი გაიმართა', 'პარკში შესვლა უფასოა', 'კვირას ფესტივალი გაიმართება']),
    bank: ['ბათუმში', 'პარკში', 'ყველის', 'ფესტივალი', 'გაიმართა', 'გაიმართება', 'შესვლა', 'უფასოა', 'კვირას'], fold: true,
  },
  issue: {
    topic: 'Выпуск на завтра: погода, город, спорт и одна выдумка кота', ask: ask('q_paper'), pics: ['p_sun', 'p_school', 'p_won', 'h_free'], min: 4,
    need: [{ label: 'погода', hasAny: WEATHER }, { label: 'город', hasAny: CITY }, { label: 'спорт', hasAny: SPORT }, { label: 'выдумка: рыба, молоко, кот', hasAny: HOAX }],
    rules: rules(['ხვალ მზიანი ამინდი იქნება', 'თბილისში ახალი სკოლა გაიხსნა', 'ჩვენმა გუნდმა მატჩი მოიგო', 'ქალაქში თევზი უფასოა']),
  },
}

/* ═════════ «Газета двора» (урок 14) ═════════ */
const PAPER = ['g1', 'c_library', 'l_books', 'c_khach', 'g5', 'l_guests', 'g7', 'won_ex', 'g9', 'n_gale'].map((k) => { const x = DATA.WORDS[k] ?? Ph(k); return [x.ka, x.ru, k] as [string, string, string] })
const PAPER_QS: [string, boolean][] = [['В Батуми открылась новая библиотека', true], ['Фестиваль хачапури — в субботу', false], ['Матч был вчера вечером', true], ['Наша команда проиграла', false], ['Завтра ждут сильный ветер', true]]

/* ═════════ Повторение: соседи по уровню, которых в сборке может ещё не быть ═════════ */
/** Запасной шаг — на своём знакомом материале, другой механикой, чем соседние шаги урока. */
const spare = (mech: string, f: (s: HTMLElement, lbl: () => string, d: () => void) => void): Part => Object.assign(f, { mech })
const onEar = (pool: string[]): Part => spare('bubbleRounds', (s, lbl, d) => kit.bubbleRounds(s, { pool, n: 3, rounds: lbl() ? 1 : 3, listen: true, hint: false }, d))
const pairsOf = (keys: string[]): Part => spare('pairsLevel', (s, _l, d) => kit.pairsLevel(s, keys, d))
/** Разминка «Который сделал»: раунд для повторения сам знает свои признаки. */
const lineup = (fallback: Part): Step => WHICH_RECALL.lineup
  ? Object.assign((s: HTMLElement, d: () => void) => WHICH_RECALL.lineup(kit.scope('real-which'))(s, () => '', d), { mech: 'lineupLevel' }) as Step
  : recall.use('real-which.lineupLevel', {}, fallback)

/* ═════════ Уроки (раздел 3.5): три части по пять ═════════ */
/** Два вопроса из финалов соседей: «Сделано, закрыто» и «Который». */
const past = (): TalkQ[] => NEAR.map((d) => askQ(kit.shuffle([...d.qs])[0], d.id))
const PLAN: LessonFactory[] = [
  // ── Часть I. Погода ──
  () => ({ act: 0, title: 'Дождь и ветер', sub: 'ამინდის პროგნოზი', levels: [
    { review: true, name: 'Из «Если…»: прогноз', run: recall.ifThen.forecast() },
    { name: 'Дождь, снег, ветер, солнце', run: S.learnRow(['rain', 'snow', 'wind', 'sunny']) },
    { name: 'Радио: поймай погоду', run: radio({ set: 'first', ru: true, hint: true }) },
    { name: 'Пары: погода', run: S.pairsLevel(['rain', 'snow', 'wind', 'sunny']) },
    { name: 'Брать ли зонт?', run: S.sortRounds({ cards: umbCards(), zones: UMB, intro: 'Читай прогноз: дождь или нет?' }) },
  ], end: { big: 'დღეს ბათუმში წვიმს', text: 'Бомбора сухой. Под его зонтом уже четверо соседей.', items: kit.items(['rain', 'snow', 'wind', 'sunny']) } }),

  () => ({ act: 0, title: 'Ожидается', sub: 'მოსალოდნელია', levels: [
    { review: true, name: 'Из «Сделано, закрыто»: дела в городе', run: recall.use('real-signs.errandLevel', { errands: 2, doors: 4, ru: true, hint: false }, onEar(['rain', 'snow', 'wind', 'sunny'])) },
    { name: 'Мультик: туча на завтра', run: S.episode(EP_EXPECT) },
    { name: 'История «Зонт на пляже»', run: S.storyListen(STORY.beach, 1, STORY_QS.beach[1]!) },
    { name: 'Радио: чего ждать завтра', run: radio({ set: 'expect', ru: true, hint: false }) },
    { name: 'Прогноз и небо', run: S.truthRounds({ cards: SKY, rounds: 4, intro: 'Прочитай прогноз. Он подходит к картинке?' }) },
  ], end: { big: 'ხვალ მოსალოდნელია წვიმა', text: 'Дождя не было. Зонт спас всех от солнца.', items: kit.items(['expected', 'gale']) } }),

  () => ({ act: 0, title: 'Тридцать градусов', sub: 'გრადუსი', levels: [
    { review: true, name: 'Из «Самочувствия»: уют', run: recall.likeFeel.cozy() },
    { name: 'Мультик: градусник', run: S.episode(EP_DEGREES) },
    { name: 'Температура, градус, ночью', run: S.learnRow(['temp', 'degree', 'night']) },
    { name: 'На слух: сколько градусов', run: S.bubbleRounds({ pool: ['n_30', 'n_m9', 'n_20', 'n_5'], n: 3, rounds: 4, listen: true, hint: false, intro: 'Слушай градусы и жми на картинку' }) },
    { name: 'Радио: волна уплывает', run: radio({ set: 'degrees', drift: true, hint: false }) },
  ], end: { big: 'აქ ოცდაათი გრადუსია', text: 'На месте куртки осталась лужа. Бомбора сидит в море.', items: kit.items(['temp', 'degree', 'night']) } }),

  () => ({ act: 0, title: 'Восток и запад', sub: 'დასავლეთ საქართველოში', levels: [
    { review: true, name: 'Из «Дороги»: поезд', run: recall.beforeRoad.train() },
    { name: 'Запад, восток, осадки', run: S.learnRow(['west', 'east', 'precip']) },
    { name: 'Радио: куда едет Бомбора', run: radio({ set: 'sides', drift: true, hint: false }) },
    { name: 'Запад или восток', run: S.sortRounds({ cards: sideCards(), zones: SIDES, intro: 'Где это? Решает первое слово' }) },
    { name: 'Пишу сам: прогноз на завтра', run: S.writeLevel(WRITES.forecast) },
  ], end: { big: 'დასავლეთ საქართველოში წვიმა იქნება', text: 'Твой прогноз прочитали в эфире. Кот слушал из-под зонта.', items: kit.items(['west', 'east', 'precip']) } }),

  () => ({ act: 0, title: 'Погода на неделю', sub: 'ხვალ როგორი ამინდი იქნება?', levels: [
    { review: true, name: 'Из «Сделано, закрыто»: пекарня', run: recall.use('real-signs.bakeryLevel', { stations: ['table', 'oven', 'pack', 'counter'], trays: 3 }, pairsOf(['gale', 'precip', 'night', 'degree'])) },
    { name: 'Облачно', run: S.learnRow(['cloudy']) },
    { name: 'История «Едем в горы»', run: S.storyListen(STORY.hills, 2, STORY_QS.hills[2]!) },
    { name: 'Радио: четыре станции', run: radio({ set: 'weather', drift: true, hint: false }) },
    { name: 'Смесь', run: S.mix([P.bubble({ pool: ['n_ecloud', 'n_wrain', 'n_snow', 'n_dry', 'n_gale'], listen: true }), P.sort(sideCards, SIDES), P.truth({ cards: SKY }), recall.random()]) },
  ], end: { big: 'ხვალიდან მზიანი ამინდია', text: 'Шапка вернулась с кота на Бомбору. На верёвке уже пять страниц.', items: kit.items(['cloudy', 'n_snow', 'n_dry']) } }),

  // ── Часть II. Город ──
  () => ({ act: 1, title: 'Открылся парк', sub: 'გაიხსნა', levels: [
    { review: true, name: 'Из «Сделано, закрыто»: хозяин и таблички', run: recall.use('real-signs.errandLevel', { owner: 1, hint: false }, onEar(['n_30', 'n_rain', 'n_snow', 'n_gale'])) },
    { name: 'Мультик: ленточка', run: S.episode(EP_OPENED) },
    { name: 'Открылся, откроется, закрылся', run: S.learnRow(['opened', 'willopen', 'closed']) },
    { name: 'Первая полоса: заголовок к фото', run: press({ set: 'first', ru: true, hint: true }) },
    { name: 'Уже или ещё будет', run: S.sortRounds({ cards: openCards(), zones: WHEN, intro: 'Смотри на хвост слова' }) },
  ], end: { big: 'ქალაქში ახალი პარკი გაიხსნა', text: 'Первый номер вышел. На странице 6 отпечаталась лапа в краске.', items: kit.items(['opened', 'willopen', 'closed']) } }),

  () => ({ act: 1, title: 'Состоится концерт', sub: 'გაიმართება', levels: [
    { review: true, name: 'Из «Планов»: неделя', run: recall.plansTomorrow.week() },
    { name: 'Мультик: афиша', run: S.episode(EP_HELD) },
    { name: 'Был, будет, фестиваль, концерт', run: S.learnRow(['willbe', 'washeld', 'festival', 'concert']) },
    { name: 'Первая полоса: три фото', run: press({ set: 'held', hint: false }) },
    { name: 'На слух: был или будет', run: S.bubbleRounds({ pool: ['c_concsat', 'c_concdone', 'c_festsun', 'c_cheese'], n: 3, rounds: 4, listen: true, hint: false }) },
    { name: 'Радио: городские новости', run: radio({ set: 'city', drift: true, hint: false }) },
  ], end: { big: 'შაბათს კონცერტი გაიმართება', text: 'Афиша висит на заборе. Кот вписал себя мелким шрифтом.', items: kit.items(['willbe', 'washeld', 'festival', 'concert']) } }),

  () => ({ act: 1, title: 'Вход бесплатный', sub: 'შესვლა უფასოა', levels: [
    { review: true, name: 'Из «Сделано, закрыто»: дела в городе', run: recall.use('real-signs.errandLevel', { errands: 2, doors: 4, hint: false }, onEar(['c_park', 'c_bridge', 'c_concsat', 'c_concdone'])) },
    { name: 'Бесплатно, начнётся, закончился', run: S.learnRow(['free', 'begins', 'ended']) },
    { name: 'История «Концерт в парке»', run: S.storyListen(STORY.concert, 3, STORY_QS.concert[3]!) },
    { name: 'Первая полоса: заметка под заголовком', run: press({ set: 'leads', hint: false }) },
    { name: 'На слух: во сколько начнётся', run: S.handRounds({ rounds: 3, listen: true, hint: false, intro: 'Слушай, во сколько, и ставь стрелку', hours: [8, 9, 12, 5] }) },
  ], end: { big: 'პარკში შესვლა უფასოა', text: 'На сцене поёт кот. Уходить нельзя: все уже хлопают.', items: kit.items(['free', 'begins', 'ended']) } }),

  () => ({ act: 1, title: 'Что случилось?', sub: 'რა მოხდა?', levels: [
    { review: true, name: 'Из «Он сказал, что…»: испорченный телефон', run: recall.use('say-told.phoneLevel', { rounds: 1, chain: 3, listens: 3, ru: true }, recall.beforeSuddenly.comic()) },
    { name: 'Что случилось, ограничат, распродали', run: S.learnRow(['what', 'limit', 'sold']) },
    { name: 'Первая полоса: кот подложил выдумку', run: press({ set: 'hoax', ru: true, hint: true }) },
    { name: 'Пары: слово и новость', run: S.pairsLevel(['what', 'begins', 'sold', 'c_street', 'free', 'closed']) },
    { name: 'Пишу сам: новость нашего двора', run: S.writeLevel(WRITES.yard) },
  ], end: { big: 'რა მოხდა?', text: 'Первая утка поймана. Очередь котов у лавки расходится.', items: kit.items(['what', 'limit', 'sold']) } }),

  () => ({ act: 1, title: 'Номер в печать', sub: 'გაზეთი იბეჭდება', levels: [
    { review: true, name: 'Из «Он сказал, что…»: передай дальше', run: recall.use('say-told.gossipLevel', { rounds: 1, to: 'both' }, recall.ifThen.must()) },
    { name: 'Первая полоса: минута на номер', run: press({ set: 'minute', hint: false }) },
    { name: 'Радио: поймай слово', run: radio({ set: 'words', hint: false }) },
    { name: 'Смесь', run: S.mix([P.truth({ cards: TOWN }), P.sort(wasCards, WHEN), P.bubble({ pool: ['c_bridgejam', 'c_sold', 'c_museum', 'c_bakery', 'c_street'], listen: true }), recall.random()]) },
  ], end: { big: 'გაზეთი იბეჭდება', text: 'На верёвке десять страниц. Верёвка держится на честном слове.', items: kit.items(['c_museum', 'c_sold', 'c_bridgejam']) } }),

  // ── Часть III. Спорт и выдумки ──
  () => ({ act: 2, title: 'Наши выиграли!', sub: 'მოიგო', levels: [
    { review: true, name: 'Из «Который»: кого загадали', run: lineup(pairsOf(['concert', 'sold', 'closed', 'begins'])) },
    { name: 'Мультик: хвостик для команды', run: S.episode(EP_TEAM) },
    { name: 'Команда, матч, выиграл, проиграл', run: S.learnRow(['team', 'match', 'won', 'lost']) },
    { name: 'Радио: как сыграли наши', run: radio({ set: 'sport', drift: true, hint: false }) },
    { name: 'На слух: радуемся или утешаем', run: sortEar(joyCards, JOY, 'Слушай новость: радоваться или утешать?') },
  ], end: { big: 'ჩვენმა გუნდმა მოიგო', text: 'Бомбора так обнял вратаря, что тот пропустил ужин.', items: kit.items(['team', 'match', 'won', 'lost']) } }),

  () => ({ act: 2, title: 'Два — один', sub: 'ორით ერთი', levels: [
    { review: true, name: 'Из «И тут вдруг»: длилось и случилось', run: recall.beforeSuddenly.stretch() },
    { name: 'Гол, счёт, финал', run: S.learnRow(['goal', 'score', 'final']) },
    { name: 'История «Кот на поле» по кадрам', run: S.storyListen(STORY.field, 4, STORY_QS.field[4]!) },
    { name: 'Первая полоса: спортивный номер', run: press({ set: 'sport', hint: false }) },
    { name: 'Нино спрашивает: кто выиграл', run: S.ninoStep(N_WON, kit.chatEl('Нино', 'проспала матч и хочет знать всё')) },
    { name: 'Из прошлых тем', run: recall.random() },
  ], end: { big: 'მატჩი ორით ერთი დასრულდა', text: 'Второй гол на счету кошачьего хвоста. Судья засчитал.', items: kit.items(['goal', 'score', 'final']) } }),

  () => ({ act: 2, title: 'Правда или выдумка?', sub: 'ტყუილი', levels: [
    { review: true, name: 'Из «Оказывается»: камера', run: recall.use('say-turns-out.cameraLevel', { rounds: 1, mode: 'stick', films: [['cheese!', 'milk']], hint: false }) },
    { name: 'Мультик: кто это придумал?', run: S.episode(EP_HOAX) },
    { name: 'Правда, ложь, придумал', run: S.learnRow(['truth', 'lie', 'invented', 'known']) },
    { name: 'Первая полоса: выдумки похитрее', run: press({ set: 'sly', hint: false }) },
    { name: 'Лови слово на лету', run: S.catchLevel({ pool: ['truth', 'lie', 'invented', 'known'], rounds: 4 }) },
  ], end: { big: 'ეს კატამ მოიგონა!', text: 'Кот вырезал свою утку из номера и повесил в рамку.', items: kit.items(['truth', 'lie', 'invented', 'known']) } }),

  () => ({ act: 2, title: 'Газета двора', sub: 'დღის მთავარი ამბავი', levels: [
    { review: true, name: 'Из «Сделано, закрыто»: пекарня', run: recall.use('real-signs.bakeryLevel', { stations: ['oven', 'pack', 'counter'], trays: 2 }, onEar(['s_final', 's_lost', 'c_sold', 'c_library'])) },
    { name: 'Читаю газету', run: S.readLevel({ title: 'Газета двора', text: PAPER, qs: PAPER_QS }) },
    { name: 'Радио: то, о чём ты прочёл', run: radio({ set: 'yard', drift: true, hear: true, hint: false }) },
    { name: 'Пишу сам: моя новость', run: S.writeLevel(WRITES.mine) },
  ], end: { big: 'დღის მთავარი ამბავი', text: 'Твоя заметка на первой полосе. Соседи просят автограф.', items: kit.items(['c_khach', 'c_library', 'n_gale']) } }),

  // урок 15 — финал модуля: обе игры, история, разговор в эфире и свой выпуск
  (ctx) => {
    kit.talkGame({
      title: 'Вечерний выпуск', sub: ctx.sub, who: 'ведёт эфир, ты — корреспондент', ka: true, kbd: 'ka', again: ctx.again, bank: ctx.bank, final: true, pre: FINAL_PRE(), can: CAN, rules: TALK_RULES,
      qs: kit.shuffle([...DATA.QUESTIONS.map((q) => askQ(q)), ...past()]),
    })
  },
]
const FINAL_PRE = (): Level[] => [
  { review: true, name: 'Радио: вечерний эфир', run: radio({ set: 'evening', drift: true, hear: true, hint: false }) },
  { name: 'Первая полоса: последний номер', run: press({ set: 'evening', hint: false }) },
  { name: 'История «Вечерний выпуск»', run: S.storyListen(STORY.evening, 5, STORY_QS.evening[5]!) },
  { name: 'Пишу сам: выпуск на завтра', run: S.writeLevel(WRITES.issue) },
]
const CAN = ['пойму прогноз погоды', 'прочту городскую новость', 'расскажу, как сыграли', 'поймаю выдумку']

/** Сколько слов и фраз добавляет каждый урок в копилку. */
export const ADDS: number[] = [4, 2, 3, 3, 1, 3, 4, 3, 3, 0, 4, 3, 4, 0, 0]
export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
