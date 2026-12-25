// Модуль «Наш двор» (plans-yard) — последний модуль ступени A2.3 «Планы и просьбы» перед рубежом A2. Грузится лениво.
// План: ~/repos/tralebot-wt/_plans/a2-yard-plan.md. Сюжет: Бомбора переехал в старый двор с балконами.
// Часть I — позвать соседа (хвостик ო, ბატონო) и сказать, кем он работает (ექიმად). Часть II — кот прячется: под, над,
// между; куда побежал — «в сторону дома». Часть III — кто натворил (ამან / იმან), о ком говорят (შესახებ), кем стал.
// Грузинский — только копией из таблицы проверки (_plans/ka-check-yard.tsv, снимок material.json). ⚑п — по образцу.
import { createKit, talkQs, talkRules, wholePhrase } from '../../lessonkit'
import type { EpisodeDef, LessonFactory, NinoStepDef, ReviewRules, SortCard, Step, TruthCard, WriteOpts } from '../../lessonkit'
import { META } from './meta'
import { DATA } from './data'
import { ART, catUnderCar } from './art'
import { MECHANICS, mountYard } from './mechanics'
import type { CallOpts, CaseOpts, CaseRound, Did, HideOpts, HideRound } from './mechanics'
import { bust } from './people'
import type { Who } from './people'
import { STORY, STORY_QS } from './stories'

const kit = createKit({ module: META.id, name: META.title, words: DATA.WORDS, icons: ART })
const { S, P, recall } = kit
const callLevel = MECHANICS.callLevel(kit) as (stage: HTMLElement, o: CallOpts, done: () => void) => void
const hideLevel = MECHANICS.hideLevel(kit) as (stage: HTMLElement, o: HideOpts, done: () => void) => void
const caseLevel = MECHANICS.thisThatLevel(kit) as (stage: HTMLElement, o: CaseOpts, done: () => void) => void
const call = (o: CallOpts): Step => S.of('callLevel', callLevel, o)
const hide = (o: HideOpts): Step => S.of('hideLevel', hideLevel, o)
const cases = (o: CaseOpts): Step => S.of('thisThatLevel', caseLevel, o)
const E = (k: string) => DATA.WORDS[k] ?? DATA.PHRASES[k]
const ka = (k: string) => E(k).ka
const b = (k: string) => `<b lang="ka">${ka(k)}</b>`
const g = (s: string) => `<b lang="ka">${s}</b>`
kit.CAP.call = 'кого зовём'; kit.CAP.move = 'что делать'; kit.CAP.spot = 'где / куда'; kit.CAP.job = 'кем'; kit.CAP.works = 'работает'; kit.CAP.subj = 'кто'; kit.CAP.ran = 'что сделал'
kit.CAP.whom = 'о ком'; kit.CAP.about = 'о / про'

/* ───────── Кого зовём ───────── */
const POOL4: Who[] = ['friend', 'neighbor', 'doctor', 'grandma']
const POOL6: Who[] = ['friend', 'neighbor', 'doctor', 'teacher', 'kids', 'boy']
const POOLV: Who[] = ['grandma', 'girl', 'man', 'doctor', 'neighbor', 'boy']
const POOLP: Who[] = ['giorgi', 'elene', 'neighbor', 'doctor', 'grandma', 'man']

/* ───────── Где кот ───────── */
const H: Record<string, HideRound> = {
  table: { find: 'tableUnder', among: ['tableUnder', 'tableOver'] },
  lamp: { find: 'tableOver', among: ['tableUnder', 'tableOver', 'doorOver'] },
  door: { find: 'doorOver', among: ['doorOver', 'tableUnder', 'tableOver'] },
  tree: { find: 'treeUnder', among: ['treeUnder', 'carUnder', 'tableUnder'] },
  car: { find: 'carUnder', among: ['carUnder', 'treeUnder', 'stairsUnder', 'tableOver'] },
  stairs: { find: 'stairsUnder', among: ['stairsUnder', 'doorOver', 'carUnder', 'treeUnder'] },
  trees: { find: 'trees', among: ['trees', 'treeUnder', 'chairs'] },
  chairs: { find: 'chairs', among: ['chairs', 'chairUnder', 'trees', 'tableUnder'] },
  treeHouse: { find: 'treeHouse', among: ['treeHouse', 'trees', 'chairs', 'treeUnder'] },
  window: { find: 'windowOver', among: ['windowOver', 'doorOver', 'tableOver', 'stairsUnder'] },
}
const run = (r: HideRound, to: string, toAmong: string[]): HideRound => ({ ...r, to, toAmong })

/* ───────── Кто это сделал ───────── */
const C = (near: Who, far: Who, n: Did, f: Did, ask: Did): CaseRound => ({ near, far, n, f, ask })

/* ───────── Мультики ───────── */
// Урок 1: говорим о соседе — მეზობელი, зовём — მეზობელო: ი меняется на ო.
const EP_CALL: EpisodeDef = {
  title: 'Новый двор', scene: 'yd-reel', props: [{ id: 'n', ic: 'n_neighbor', x: 64, y: 5, w: 124 }, { id: 'c', ic: 'c_neighbor', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word(ka('mezobeli'), 'сосед', 'mezobeli'); await a.wait(1300)
    a.note('Так говорят о соседе. Он не оборачивается: его никто не звал.'); await a.wait(2400); a.unnote()
    a.pose('point')
    await a.swapAt(6, 'ო', { choice: ['ო', 'ს'], why: { 'ს': `На ${g('ს')} не обернётся. Зовём — ${g('ო')}` }, to: ka('mezobelo'), toRu: 'сосед! (зовём)', toA: 'mezobelo', hint: `Позови его: поменяй ${g('ი')} на ${g('ო')}` })
    a.gone('n'); a.show('c'); a.mood('cheer'); a.pose('wave'); await a.wait(1300)
    a.word(ka('gamMegobaro'), 'привет, друг!', 'gamMegobaro'); await a.wait(1100)
    a.split([{ t: 'გამარჯობა, ', kind: 'dim', ru: 'привет' }, { t: 'მეგობარ', kind: 'mid', ru: 'друг' }, { t: 'ო', kind: 'end', ru: 'зовём' }], 'привет, друг!')
    a.note(`Зовём — в конце ${g('ო')}, будто руки рупором.`); await a.wait(3000)
  },
}
// Урок 3: слово на гласную не меняется.
const EP_ASIS: EpisodeDef = {
  title: 'Бабушка на балконе', scene: 'yd-reel', props: [{ id: 'g', ic: 'c_grandma', x: 64, y: 5, w: 124 }, { id: 'm', ic: 'c_man', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word('ბებია', 'бабушка'); await a.wait(1200)
    a.note(`Слово кончается на ${g('ა')} — рот и так открыт. Хвостик не нужен.`); await a.wait(2600); a.unnote()
    a.mood('cheer'); a.say(ka('bebiav'), 'bebiav'); a.word(ka('bebiaGtkhov'), 'бабушка, пожалуйста'); await a.wait(1500)
    a.split([{ t: 'ბებია', kind: 'pre', ru: 'как есть' }, { t: ', გთხოვ', kind: 'dim', ru: 'пожалуйста' }], 'бабушка, пожалуйста'); await a.wait(2000); a.hush()
    a.gone('g'); a.show('m'); a.word('კაცი', 'мужчина'); await a.wait(1100)
    await a.swapAt(3, 'ო', { choice: ['ო', 'ს'], why: { 'ს': `Зовём — ${g('ო')}` }, to: 'კაცო', toRu: 'дружище!', toA: 'katso', hint: `А тут на конце ${g('ი')}. Сделай, чтобы он обернулся` })
    a.note(`На ${g('ი')} — меняем на ${g('ო')}. На гласную ${g('ა')} или ${g('ო')} — зовём как есть.`); await a.wait(3200)
  },
}
// Урок 4: вежливо — ბატონო / ქალბატონო перед именем.
const EP_POLITE: EpisodeDef = {
  title: 'Шляпа и цветок', scene: 'yd-reel', props: [{ id: 'g', ic: 'c_giorgi', x: 64, y: 5, w: 124 }, { id: 'e', ic: 'c_elene', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word('გიორგი', 'Гиорги'); await a.wait(1100)
    await a.prefix({ add: 'ბატონო', to: ka('batonoGiorgi'), toRu: 'уважаемый Гиорги', toA: 'batonoGiorgi', space: true, drag: 'Старшего зовут вежливо. Поставь перед именем' })
    a.mood('cheer'); a.pose('wave'); await a.wait(1300); a.gone('g'); a.show('e')
    a.word('ელენე', 'Элене'); await a.wait(1000)
    await a.prefix({ add: 'ქალბატონო', to: ka('kalbatonoElene'), toRu: 'уважаемая Элене', toA: 'kalbatonoElene', space: true, drag: 'А к женщине — вот так' })
    a.note(`Мужчине — ${b('batono')}, женщине — ${b('kalbatono')}. Имя не меняется.`); await a.wait(3000)
  },
}
// Урок 5: переодевание. Кто — მზარეული, кем работает — მზარეულად.
const EP_JOB: EpisodeDef = {
  title: 'Шкаф с колпаками', scene: 'yd-reel', props: [{ id: 'c0', ic: 'n_cook', x: 64, y: 5, w: 124 }, { id: 'c', ic: 'j_cook', x: 64, y: 5, w: 124, off: true }, { id: 'd0', ic: 'n_doctor', x: 64, y: 5, w: 124, off: true }, { id: 'd', ic: 'j_doctor', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word(ka('mzareuli'), 'повар', 'mzareuli', true); await a.wait(1300)
    await a.morph({ add: 'ად', to: 'მზარეულად', toRu: 'поваром', drag: `Кем он работает? ${g('ი')} отвалится, прилепи ${g('ად')}` })
    a.gone('c0'); a.show('c'); a.mood('cheer'); a.word(ka('mzareulad'), 'работает поваром', 'mzareulad'); await a.wait(1800)
    a.gone('c'); a.show('d0'); a.word('ექიმი', 'врач', 'plans-doctor:eqimi', true); await a.wait(1200)
    await a.morph({ add: 'ად', to: 'ექიმად', toRu: 'врачом', drag: 'Теперь врач: кем работает?' })
    a.gone('d0'); a.show('d'); a.word(ka('ekimad'), 'работает врачом', 'ekimad'); await a.wait(1300)
    a.split([{ t: 'ექიმ', kind: 'mid', ru: 'врач' }, { t: 'ად ', kind: 'end', ru: 'кем' }, { t: 'მუშაობს', kind: 'dim', ru: 'работает' }], 'работает врачом')
    a.note(`Кем — ${g('ად')} на конце.`); await a.wait(2800)
  },
}
// Урок 6: под столом — მაგიდის ქვეშ, над столом — მაგიდის თავზე.
const EP_UNDER: EpisodeDef = {
  title: 'Кот и стол', scene: 'yd-reel', props: [{ id: 'u', ic: 'p_table_under', x: 64, y: 5, w: 124 }, { id: 'o', ic: 'p_table_over', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word('მაგიდა', 'стол'); await a.wait(1100)
    await a.swapAt(5, 'ის', { choice: ['ის', 'ზე'], why: { 'ზე': `${g('ზე')} — «на столе». А кот не на нём` }, to: 'მაგიდის', toRu: 'стола', hint: `Под чем? Поменяй ${g('ა')} на ${g('ის')}` })
    a.word(ka('tableUnder'), 'под столом', 'tableUnder'); a.mood('cheer'); await a.wait(1300)
    a.split([{ t: 'მაგიდის ', kind: 'mid', ru: 'стола' }, { t: 'ქვეშ', kind: 'end', ru: 'под' }], 'под столом'); await a.wait(2200)
    await a.swap({ hint: 'Кот запрыгнул на лампу. Нажми на слово', to: ka('tableOver'), toRu: 'над столом', toA: 'tableOver' })
    a.gone('u'); a.show('o')
    a.note(`Под — ${g('ქვეშ')}, над — ${g('თავზე')}. Перед ними слово на ${g('ის')}.`); await a.wait(3000)
  },
}
// Урок 8: между — ორ ხეს შორის.
const EP_BETWEEN: EpisodeDef = {
  title: 'Между деревьями', scene: 'yd-reel', props: [{ id: 't', ic: 'tree', x: 64, y: 5, w: 124 }, { id: 'tt', ic: 'p_trees', x: 64, y: 5, w: 124, off: true }, { id: 'h', ic: 'p_tree_house', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word(ka('tree'), 'дерево', 'tree'); await a.wait(1200)
    await a.morph({ add: 'ს', to: 'ხეს', toRu: 'дереву', drag: `Кот сел между двумя. Прилепи ${g('ს')}` })
    a.gone('t'); a.show('tt'); a.mood('cheer'); a.word(ka('trees'), 'между двумя деревьями', 'trees'); await a.wait(1500)
    a.split([{ t: 'ორ ', kind: 'dim', ru: 'два' }, { t: 'ხეს ', kind: 'mid', ru: 'дерева' }, { t: 'შორის', kind: 'end', ru: 'между' }], 'между двумя деревьями'); await a.wait(2300)
    a.gone('tt'); a.show('h'); a.word(ka('treeHouse'), 'между деревом и домом', 'treeHouse'); await a.wait(1500)
    a.note(`${g('შორის')} — «между». Слово перед ним на ${g('ს')}: ${g('ხეს')}, ${g('სახლს')}.`); await a.wait(3000)
  },
}
// Урок 9: в сторону — კენ.
const EP_TO: EpisodeDef = {
  title: 'Следы', scene: 'yd-reel', props: [{ id: 'h', ic: 'g_house', x: 64, y: 5, w: 124 }, { id: 'd', ic: 'g_door', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word('სახლის', 'дома (чей?)'); await a.wait(1200)
    await a.morph({ add: 'კენ', to: ka('toHouse'), toRu: 'к дому', toA: 'toHouse', drag: `Следы ведут в сторону дома: прилепи ${g('კენ')}` })
    a.mood('cheer'); await a.wait(1200); a.gone('h'); a.show('d')
    a.word('კარის', 'двери (чей?)'); await a.wait(1100)
    await a.morph({ add: 'კენ', to: ka('toDoor'), toRu: 'к двери', toA: 'toDoor', drag: 'А теперь — к двери' })
    a.word(ka('ranDoor'), 'он побежал к двери', 'ranDoor'); await a.wait(1400)
    a.note(`${g('კენ')} — «в сторону». Дошёл ли кот, никто не знает.`); await a.wait(2800)
  },
}
// Урок 11: этот сделал — ამან, тот — იმან.
const EP_THIS: EpisodeDef = {
  title: 'Кто съел хачапури?', scene: 'yd-reel', props: [{ id: 'n', ic: 'a_khach', x: 64, y: 5, w: 124 }, { id: 'f', ic: 'i_cup', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.say(ka('whoDid'), 'whoDid'); a.word(ka('whoDid'), 'кто это сделал?'); await a.wait(1700); a.hush(); a.pose('point')
    a.word(ka('aman'), 'этот (сделал)', 'aman'); a.note('Он рядом — рукой достать.'); await a.wait(2100); a.unnote()
    a.word(ka('amanAte'), 'этот съел', 'amanAte'); await a.wait(1300)
    a.split([{ t: 'ამან ', kind: 'pre', ru: 'этот' }, { t: 'შეჭამა', kind: 'dim', ru: 'съел' }], 'этот съел'); await a.wait(1800)
    a.gone('n'); a.show('f'); a.word(ka('aman'), 'этот (сделал)', 'aman'); await a.wait(900)
    await a.swapAt(0, 'ი', { choice: ['ი', 'ე'], why: { 'ე': `Нужна ${g('ი')}: тот, вдали` }, to: ka('iman'), toRu: 'тот (сделал)', toA: 'iman', hint: `А этот далеко. Поменяй первую букву` })
    a.note(`Рядом — ${b('aman')}. Вдали — ${b('iman')}.`); await a.wait(3000)
  },
}
// Урок 13: о коте — კატის შესახებ.
const EP_ABOUT: EpisodeDef = {
  title: 'Книга на лавке', scene: 'yd-reel', props: [{ id: 'c', ic: 'about_cat', x: 64, y: 5, w: 124 }, { id: 'g', ic: 'about_ge', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word('კატა', 'кот'); await a.wait(1100)
    await a.swapAt(3, 'ის', { choice: ['ის', 'ს'], why: { 'ს': `Как в «под столом»: ${g('ის')}` }, to: 'კატის', toRu: 'кота', hint: `О ком книга? Поменяй ${g('ა')} на ${g('ის')}` })
    a.word(ka('aboutCat'), 'о коте', 'aboutCat'); a.mood('cheer'); await a.wait(1400)
    a.split([{ t: 'კატის ', kind: 'mid', ru: 'кота' }, { t: 'შესახებ', kind: 'end', ru: 'о' }], 'о коте'); await a.wait(2200)
    a.gone('c'); a.show('g'); a.word(ka('aboutGe'), 'о Грузии', 'aboutGe'); await a.wait(1900)
    a.note(`${g('შესახებ')} — «о», «про». Стоит после слова.`); await a.wait(2800)
  },
}
// Урок 14: превратился — тот же хвостик ად.
const EP_WOLF: EpisodeDef = {
  title: 'Вечерняя сказка', scene: 'yd-reel', props: [{ id: 'd', ic: 'j_driver', x: 64, y: 5, w: 124 }, { id: 'w', ic: 'wolf', x: 64, y: 5, w: 124, off: true }],
  async run(a) {
    a.at(18); a.word(ka('mdzgholad'), 'работает водителем', 'mdzgholad'); await a.wait(1500)
    a.split([{ t: 'მძღოლ', kind: 'mid', ru: 'водитель' }, { t: 'ად ', kind: 'end', ru: 'кем' }, { t: 'მუშაობს', kind: 'dim', ru: 'работает' }], 'работает водителем'); await a.wait(2000)
    a.word('მგელი', 'волк'); await a.wait(1100)
    await a.swap({ hint: 'Взошла луна. Нажми на слово', to: ka('wolf'), toRu: 'превратился в волка', toA: 'wolf' })
    a.gone('d'); a.show('w'); a.mood('think'); await a.wait(1500)
    a.split([{ t: 'მგლ', kind: 'mid', ru: 'волк' }, { t: 'ად ', kind: 'end', ru: 'в кого' }, { t: 'გადაიქცა', kind: 'dim', ru: 'превратился' }], 'превратился в волка')
    a.note(`Кем работает, в кого превратился — один хвостик ${g('ად')}.`); await a.wait(3000)
  },
}

/* ───────── Переписка ───────── */
const chat = () => kit.chatEl('Нино', 'живёт на втором этаже')
const N_CALL: NinoStepDef = { cue: 'Врач на балконе. Позови: доктор, иди сюда', pics: ['n_doctor'], slots: ['call', 'move', 'spot'], need: ['ექიმო', 'მოდი', 'აქ'],
  tiles: [['ექიმო', 'call'], ['ექიმი', 'call'], ['მოდი', 'move'], ['აქ', 'spot']],
  bad: { 'ექიმი': `${g('ექიმი')} — о враче. Чтобы позвать — ${b('ekimo')}` }, ru: 'Доктор, иди сюда', audio: 'ekimo' }
const N_JOB: NinoStepDef = { ask: [ka('whoIsHe'), 'кто он?', 'whoIsHe'], pics: ['j_cook'], slots: ['job', 'works'], need: ['მზარეულად', 'მუშაობს'],
  tiles: [['მზარეულად', 'job'], ['მზარეული', 'job'], ['ექიმად', 'job'], ['მუშაობს', 'works']],
  bad: { 'მზარეული': `Кем — с хвостиком ${g('ად')}: ${g('მზარეულად')}`, 'ექიმად': 'Это «врачом». А на картинке колпак и кастрюля' }, ru: 'Работает поваром', audio: 'mzareulad' }
const N_RAN: NinoStepDef = { ask: [ka('catWhere'), 'куда ушёл кот?', 'catWhere'], pics: ['ran_door'], slots: ['subj', 'ran', 'spot'], need: ['ის', 'გაიქცა', 'კარისკენ'],
  tiles: [['ის', 'subj'], ['გაიქცა', 'ran'], ['კარისკენ', 'spot'], ['სახლისკენ', 'spot'], ['კარის', 'spot']],
  bad: { 'სახლისკენ': `${b('toHouse')} — к дому. Следы ведут к двери`, 'კარის': `В сторону — с ${g('კენ')}: ${b('toDoor')}` }, ru: 'Он побежал к двери', audio: 'ranDoor' }
const N_ABOUT: NinoStepDef = { ask: [ka('aboutWhat'), 'о чём он говорит?', 'aboutWhat'], pics: ['about_cat'], slots: ['whom', 'about'], need: ['კატის', 'შესახებ'],
  tiles: [['კატის', 'whom'], ['კატა', 'whom'], ['შესახებ', 'about'], ['შორის', 'about']],
  bad: { 'კატა': `Перед ${g('შესახებ')} — ${g('კატის')}`, 'შორის': `${g('შორის')} — «между»` }, ru: 'О коте', audio: 'aboutCat' }

/* ───────── «Правда или нет?» и «Хвостик или как есть» ───────── */
const tc = (ic: string, k: string, truth: boolean, why = ''): TruthCard => ({ ic, ka: ka(k), truth, ru: truth ? `Да: «${E(k).ru}»` : why, why: truth ? `${b(k)} — ${E(k).ru}. Верно` : why, audio: k })
const PLACE_CARDS: TruthCard[] = [
  tc('p_tree_under', 'treeUnder', true), tc('p_stairs_under', 'doorOver', false, `Кот под лестницей: ${b('stairsUnder')}`),
  tc('p_car_under', 'carUnder', true), tc('p_table_over', 'tableUnder', false, `Кот на лампе, над столом: ${b('tableOver')}`),
  tc('p_door_over', 'doorOver', true), tc('p_table_under', 'tableOver', false, `Кот под столом: ${b('tableUnder')}`),
]
const DID_CARDS: TruthCard[] = [
  tc('a_khach', 'amanAte', true), tc('i_cup', 'amanDrank', false, `Он вдали: ${b('imanDrank')}`), tc('a_key', 'amanTook', true),
  tc('i_cup', 'imanDrank', true), tc('a_khach', 'imanAte', false, `Он рядом: ${b('amanAte')}`), tc('a_key', 'imanTook', false, `Он рядом: ${b('amanTook')}`),
]
const TAIL = { l: { cap: 'с хвостиком', ka: 'ო' }, r: { cap: 'как есть', ka: 'ა' } }
const tailCards = (): SortCard[] => [
  { ic: 'c_doctor', frame: 'ექიმ…', ru: 'зовём врача', side: 'l', audio: 'ekimo', why: `${b('ekimo')}: вместо ${g('ი')} — ${g('ო')}` },
  { ic: 'c_grandma', frame: 'ბებია', ru: 'зовём бабушку', side: 'r', audio: 'bebiav', why: `${g('ბებია')} на гласную — как есть` },
  { ic: 'c_boy', frame: 'ბიჭ…', ru: 'зовём мальчика', side: 'l', audio: 'bicho', why: `${b('bicho')}: в конце ${g('ო')}` },
  { ic: 'c_girl', frame: 'გოგო', ru: 'зовём девочку', side: 'r', audio: 'gogov', why: `${g('გოგო')} уже на гласную — как есть` },
  { ic: 'c_teacher', frame: 'მასწავლებელ…', ru: 'зовём учителя', side: 'l', audio: 'mastsavlebelo', why: `${b('mastsavlebelo')}: в конце ${g('ო')}` },
]

/* ───────── «Пишу сам» ───────── */
const SOFT: ReviewRules = { soft: true, praise: 'Нино всё поняла.', topics: { place: '«Под столом»', to: '«К дому»', job: '«Кем он работает»' },
  ru: { 'კატა': 'кот', 'მაგიდის': 'стола', 'მანქანის': 'машины', 'ხის': 'дерева', 'კიბის': 'лестницы', 'კარის': 'двери', 'ფანჯრის': 'окна', 'ქვეშ': 'под', 'ქვეშაა': 'под (есть)', 'თავზე': 'над', 'შორის': 'между', 'ორ': 'двумя', 'ხეს': 'деревьями', 'სკამს': 'стульями',
    'ის': 'он', 'გაიქცა': 'побежал', 'კარისკენ': 'к двери', 'სახლისკენ': 'к дому', 'ხისკენ': 'к дереву', 'კიბისკენ': 'к лестнице', 'მუშაობს': 'работает', 'ექიმად': 'врачом', 'მასწავლებლად': 'учителем', 'მზარეულად': 'поваром', 'მძღოლად': 'водителем', 'მასწავლებელია': 'учитель (есть)', 'მეზობელი': 'сосед' },
  fix: { 'მაგიდა': ['მაგიდის', `Перед «под», «над» — ${g('მაგიდის')}`, 'place'], 'მანქანა': ['მანქანის', `Перед «под», «над» — ${g('მანქანის')}`, 'place'] },
  verbs: [] }
const JOBS: Record<string, string> = { 'ექიმი': 'ექიმად', 'მასწავლებელი': 'მასწავლებლად', 'მზარეული': 'მზარეულად', 'მძღოლი': 'მძღოლად' }
const JOB_RULES: ReviewRules = { ...SOFT, ru: { ...SOFT.ru, 'ექიმი': 'врач', 'მასწავლებელი': 'учитель', 'მზარეული': 'повар', 'მძღოლი': 'водитель' }, checks: [(words, out, fixes, topics) => {
  if (!words.includes('მუშაობს')) return
  words.forEach((w, i) => { const t = JOBS[w]; if (t) { out[i] = `<s>${w}</s> <ins>${t}</ins>`; fixes.push(`Кем работает — ${g(t)}`); topics.add('job') } })
}] }
export const WRITES: Record<string, WriteOpts> = {
  cat: { topic: 'Где кот?', ask: { ka: ka('catWhere'), ru: 'куда ушёл кот?', a: 'catWhere' }, pics: ['p_car_under', 'ran_door'], min: 2,
    need: [{ label: 'где: ქვეშ, თავზე', hasAny: ['ქვეშ', 'ქვეშაა', 'თავზე', 'შორის'] }, { label: 'куда: კენ', endsWith: ['კენ'] }],
    rules: { ...SOFT, sample: ['კატა მანქანის ქვეშაა', 'ის გაიქცა კარისკენ'] },
    bank: ['კატა', 'მანქანის', 'მაგიდის', 'ქვეშაა', 'ის', 'გაიქცა', 'კარისკენ', 'სახლისკენ'], fold: true },
  who: { topic: 'Кто твой сосед?', ask: { ka: ka('whoIsHe'), ru: 'кто он?', a: 'whoIsHe' }, pics: ['j_teacher', 'j_driver'], min: 2,
    need: [{ label: 'есть მუშაობს', hasAny: ['მუშაობს'] }, { label: 'кем: с ად', endsWith: ['ად'] }],
    rules: { ...JOB_RULES, sample: ['ის მასწავლებელია', 'მასწავლებლად მუშაობს'] },
    bank: ['ის', 'მასწავლებელია', 'მასწავლებლად', 'ექიმად', 'მზარეულად', 'მძღოლად', 'მუშაობს'] },
}

// Вечер во дворе: окна зажигаются одно за другим, соседи выходят — награда в конце каждой части
const evening = (title: string, key: string, who: Who[], ground = ''): Step => Object.assign((stage: HTMLElement, done: () => void) => {
  stage.replaceChildren(); kit.fill(stage)
  const root = kit.$(`<div class="yd-party"><div class="round">${title}</div><div class="yd-host"></div><p class="yd-congrats">${b(key)}<small>${kit.cyr(ka(key))} — ${E(key).ru}</small></p></div>`)
  stage.append(root)
  const host = root.querySelector('.yd-host') as HTMLElement
  const M = mountYard(kit, host, { rows: 2, cols: 3, bare: true })
  M.ready.then(async (Y: any) => {
    if (!Y) return
    await kit.wait(60); if (M.dead()) return
    const box = kit.$('<div class="yd-balc"></div>'); host.append(box)
    if (ground) host.append(kit.$(`<span class="yd-found">${ground}</span>`))
    kit.say(key)
    for (const [i, c] of Y.cells().entries()) {
      const el = kit.$(`<span class="yd-cell" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px"><span class="yd-in">${bust(who[i], 'happy')}</span></span>`); box.append(el)
      await kit.wait(200); if (M.dead()) return
      el.classList.add('on', 'hi'); Y.light(i); Y.bloom(i); kit.tone(420 + i * 70, 0.12, 'triangle', 0.05)
    }
    kit.fx.win(); kit.confetti(); await Y.party(); await kit.wait(1500)
    M.kill(); host.style.height = `${host.offsetHeight}px`; kit.unfill(stage); done()
  })
}, { mech: 'party' })

/* ───────── Уроки ───────── */
const PLAN: LessonFactory[] = [
  // ── Часть I. Знакомлюсь с двором ──
  () => ({ act: 0, title: 'Привет, сосед!', sub: 'მეზობელო', levels: [
    { review: true, name: 'Из «По городу»: где это', run: recall.city.where() },
    { name: 'Мультик: новый двор', run: S.episode(EP_CALL) },
    { name: 'Четыре слова', run: S.learnRow(['megobaro', 'mezobeli', 'mezobelo', 'gamMegobaro'], 'Первые соседи. Нажми — услышишь') },
    { name: 'Крикни с улицы', run: call({ rounds: ['neighbor', 'friend', 'neighbor'], pool: POOL4 }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['megobaro', 'mezobeli', 'mezobelo', 'gamMegobaro'], n: 3, rounds: 4, listen: true }) },
  ], end: { big: ka('mezobelo'), text: 'Зовём человека — в конце ო вместо ი.', items: kit.items(['megobaro', 'mezobeli', 'mezobelo', 'gamMegobaro']) } }),

  () => ({ act: 0, title: 'Доктор! Дети!', sub: 'ექიმო', levels: [
    { review: true, name: 'Из «У врача»: помоги Бомборе', run: recall.use('plans-doctor.careLevel', { rounds: 2, parts: 6 }) },
    { name: 'Четыре слова', run: S.learnRow(['ekimo', 'mastsavlebelo', 'bavshvebo', 'bicho'], 'Кто ещё живёт во дворе') },
    { name: 'Крикни с улицы', run: call({ rounds: ['doctor', 'teacher', 'kids', 'boy'], pool: POOL6 }) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['ekimo', 'mastsavlebelo', 'bavshvebo', 'bicho', 'mezobelo'], rounds: 4 }) },
    { name: 'Нино просит', run: S.ninoStep(N_CALL, chat()) },
  ], end: { big: ka('ekimo'), text: 'Доктор, учитель, дети, мальчик — всех зовём с ო.', items: kit.items(['ekimo', 'mastsavlebelo', 'bavshvebo', 'bicho']) } }),

  () => ({ act: 0, title: 'Бабушка на балконе', sub: 'ბებია', levels: [
    { review: true, name: 'Кого зовут?', run: call({ rounds: ['boy', 'teacher', 'neighbor'], pool: POOL6, ear: true }) },
    { name: 'Мультик: бабушка на балконе', run: S.episode(EP_ASIS) },
    { name: 'Три фразы', run: S.learnRow(['bebiaGtkhov', 'gogoStop', 'modiKatso']) },
    { name: 'Крикни с улицы', run: call({ rounds: ['grandma', 'man', 'girl', 'doctor'], pool: POOLV }) },
    { name: 'Хвостик или как есть', run: S.sortRounds({ cards: tailCards(), zones: TAIL, intro: `Зовём: ставить ${g('ო')} или оставить как есть?` }) },
  ], end: { big: ka('bebiaGtkhov'), text: 'На гласную — ბებია, გოგო — зовём как есть.', items: kit.items(['bebiaGtkhov', 'gogoStop', 'modiKatso']) } }),

  () => ({ act: 0, title: 'Уважаемый Гиорги', sub: 'ბატონო', levels: [
    { review: true, name: 'Из «Просьб»: сделай, что просят', run: recall.plansRequests.do() },
    { name: 'Мультик: шляпа и цветок', run: S.episode(EP_POLITE) },
    { name: 'Четыре слова', run: S.learnRow(['batono', 'kalbatono', 'batonoGiorgi', 'kalbatonoElene']) },
    { name: 'Крикни с улицы', run: call({ rounds: ['giorgi', 'elene', 'grandma', 'neighbor'], pool: POOLP }) },
    { name: 'История «Новый сосед»', run: S.storyListen(STORY.meet, 1, STORY_QS.meet[1]!) },
  ], end: { big: ka('batonoGiorgi'), text: 'Вежливо: ბატონო — мужчине, ქალბატონო — женщине.', items: kit.items(['batono', 'kalbatono', 'batonoGiorgi', 'kalbatonoElene']) } }),

  () => ({ act: 0, title: 'Кем он работает', sub: 'ექიმად მუშაობს', levels: [
    { review: true, name: 'Из «Моего дня»: чей это час', run: recall.myDay.order() },
    { name: 'Мультик: шкаф с колпаками', run: S.episode(EP_JOB) },
    { name: 'Четыре фразы', run: S.learnRow(['mzareuli', 'ekimad', 'mastsavleblad', 'mzareulad']) },
    { name: 'Нино спрашивает', run: S.ninoStep(N_JOB, chat()) },
    { name: 'Чайник закипает', run: call({ rounds: ['giorgi', 'kids', 'girl', 'teacher', 'friend'], pool: ['giorgi', 'elene', 'kids', 'girl', 'teacher', 'friend'], fuse: true }) },
    { name: 'Первый вечер', run: evening('Во дворе зажглись окна', 'gamMegobaro', ['friend', 'neighbor', 'doctor', 'teacher', 'grandma', 'boy']) },
  ], end: { big: ka('ekimad'), text: 'Кем работает — хвостик ად: ექიმად, მზარეულად.', items: kit.items(['mzareuli', 'ekimad', 'mastsavleblad', 'mzareulad']) } }),

  // ── Часть II. Где кот? ──
  () => ({ act: 1, title: 'Под столом', sub: 'მაგიდის ქვეშ', levels: [
    { review: true, name: 'Из «По городу»: в или на', run: recall.city.shiZe() },
    { name: 'Мультик: кот и стол', run: S.episode(EP_UNDER) },
    { name: 'Три места', run: S.learnRow(['tableUnder', 'tableOver', 'doorOver'], 'Кот прячется. Нажми — услышишь') },
    { name: 'Прятки', run: hide({ rounds: [H.table, H.door, H.lamp] }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['tableUnder', 'tableOver', 'doorOver', 'mzareulad'], n: 3, rounds: 4, listen: true }) },
  ], end: { big: ka('tableUnder'), text: 'Под — ქვეშ, над — თავზე. Стоят после слова.', items: kit.items(['tableUnder', 'tableOver', 'doorOver']) } }),

  () => ({ act: 1, title: 'Под деревом', sub: 'ხის ქვეშ', levels: [
    { review: true, name: 'Кого зовут?', run: call({ rounds: ['elene', 'grandma', 'giorgi'], pool: POOLP, ear: true }) },
    { name: 'Четыре слова', run: S.learnRow(['tree', 'treeUnder', 'carUnder', 'stairsUnder']) },
    { name: 'Прятки', run: hide({ rounds: [H.tree, H.stairs, H.car, H.lamp] }) },
    { name: 'Правда или нет?', run: S.truthRounds({ cards: PLACE_CARDS, rounds: 4, intro: 'Подпись подходит к картинке?' }) },
    { name: 'Пары', run: S.pairsLevel(['treeUnder', 'carUnder', 'stairsUnder', 'tableOver']) },
  ], end: { big: ka('treeUnder'), text: 'Под деревом, под машиной, под лестницей — ქვეშ.', items: kit.items(['tree', 'treeUnder', 'carUnder', 'stairsUnder']) } }),

  () => ({ act: 1, title: 'Между', sub: 'შორის', levels: [
    { review: true, name: 'Из «Что лучше?»: весы на рынке', run: recall.use('city-compare.scaleLevel', { rounds: [{ base: 'tea', ask: 'dz' }, { base: 'cheese', ask: 'ia' }] }) },
    { name: 'Мультик: между деревьями', run: S.episode(EP_BETWEEN) },
    { name: 'Три места', run: S.learnRow(['trees', 'chairs', 'treeHouse']) },
    { name: 'Прятки', run: hide({ rounds: [H.trees, H.chairs, H.treeHouse, H.stairs] }) },
    { name: 'Поймай слово', run: S.catchLevel({ pool: ['trees', 'chairs', 'treeHouse', 'treeUnder', 'tableUnder'], rounds: 4 }) },
  ], end: { big: ka('trees'), text: 'Между — შორის: ორ ხეს შორის.', items: kit.items(['trees', 'chairs', 'treeHouse']) } }),

  () => ({ act: 1, title: 'К дому!', sub: 'სახლისკენ', levels: [
    { review: true, name: 'Прятки на слух', run: hide({ rounds: [H.chairs, H.door], ear: true }) },
    { name: 'Мультик: следы', run: S.episode(EP_TO) },
    { name: 'Четыре фразы', run: S.learnRow(['toHouse', 'toTree', 'toDoor', 'ranDoor']) },
    { name: 'Прятки: кот удирает', run: hide({ rounds: [run(H.table, 'toHouse', ['toHouse', 'toTree']), run(H.trees, 'toDoor', ['toDoor', 'toTree', 'toCar']), run(H.stairs, 'toTree', ['toTree', 'toHouse', 'toTable'])] }) },
    { name: 'История «Где кот?»', run: S.storyListen(STORY.cat, 3, STORY_QS.cat[3]!) },
  ], end: { big: ka('ranDoor'), text: 'В сторону чего — კენ: სახლისკენ, კარისკენ.', items: kit.items(['toHouse', 'toTree', 'toDoor', 'ranDoor']) } }),

  () => ({ act: 1, title: 'Теперь прячешь ты', sub: 'финал части', levels: [
    { review: true, name: 'Из «Дел на завтра»: лента времени', run: recall.plansTomorrow.timeline() },
    { name: 'Три фразы', run: S.learnRow(['windowOver', 'toStairs', 'catCar']) },
    { name: 'Теперь прячешь ты', run: hide({ rounds: [run(H.window, 'toStairs', ['toStairs', 'toHouse', 'toCar']), { say: 'tableUnder', among: ['tableUnder', 'tableOver', 'treeUnder'] }, { say: 'chairs', among: ['chairs', 'carUnder', 'windowOver', 'treeUnder'] }] }) },
    { name: 'Пишу сам: где кот', run: S.writeLevel(WRITES.cat) },
    { name: 'Нино ищет кота', run: S.ninoStep(N_RAN, chat()) },
    { name: 'Кот дома', run: evening('Кот нашёлся!', 'catCar', ['girl', 'neighbor', 'elene', 'giorgi', 'boy', 'grandma'], catUnderCar()) },
  ], end: { big: ka('catCar'), text: 'Ты скажешь, где кот и куда он побежал.', items: kit.items(['windowOver', 'toStairs', 'catCar']) } }),

  // ── Часть III. Кто это сделал? ──
  () => ({ act: 2, title: 'Этот или тот', sub: 'ამან, იმან', levels: [
    { review: true, name: 'Из «Кто это сделал?»: дело', run: recall.use('past-who.caseLevel', { cases: [{ thing: 'khach', verb: 'shechama', who: 'cat', line: 'c_cat_shechama_khach' }], suspects: 2 }) },
    { name: 'Мультик: кто съел хачапури?', run: S.episode(EP_THIS) },
    { name: 'Четыре слова', run: S.learnRow(['whoDid', 'aman', 'iman', 'amanAte']) },
    { name: 'Этот или тот', run: cases({ rounds: [C('boy', 'grandma', 'ate', 'drank', 'ate'), C('man', 'girl', 'drank', 'ate', 'ate'), C('girl', 'giorgi', 'took', 'ate', 'took')] }) },
    { name: 'На слух', run: S.bubbleRounds({ pool: ['aman', 'iman', 'amanAte', 'whoDid'], n: 3, rounds: 4, listen: true }) },
  ], end: { big: ka('amanAte'), text: 'Рядом — ამან, вдали — იმან.', items: kit.items(['whoDid', 'aman', 'iman', 'amanAte']) } }),

  () => ({ act: 2, title: 'Кто выпил кофе?', sub: 'იმან დალია', levels: [
    { review: true, name: 'Прятки на слух', run: hide({ rounds: [H.window, run(H.car, 'toHouse', ['toHouse', 'toStairs', 'toTable'])], ear: true }) },
    { name: 'Четыре фразы', run: S.learnRow(['broke', 'imanDrank', 'amanTook', 'whoCoffee']) },
    { name: 'Этот или тот', run: cases({ rounds: [C('friend', 'grandma', 'took', 'drank', 'drank'), C('boy', 'man', 'broke', 'ate', 'broke'), C('elene', 'doctor', 'drank', 'broke', 'broke'), C('girl', 'neighbor', 'took', 'drank', 'took')] }) },
    { name: 'Правда или нет?', run: S.truthRounds({ cards: DID_CARDS, rounds: 4, intro: 'Близко или далеко? Подпись верная?' }) },
    { name: 'Кто и что: на слух', run: cases({ rounds: [C('boy', 'grandma', 'ate', 'drank', 'drank'), C('neighbor', 'giorgi', 'broke', 'took', 'broke')], ear: true }) },
  ], end: { big: ka('imanDrank'), text: 'Выпил, взял, разбил — ты знаешь, кто.', items: kit.items(['broke', 'imanDrank', 'amanTook', 'whoCoffee']) } }),

  () => ({ act: 2, title: 'О ком говорят', sub: 'შესახებ', levels: [
    { review: true, name: 'Из «Вчера»: штампы', run: recall.pastYesterday.stamp() },
    { name: 'Мультик: книга на лавке', run: S.episode(EP_ABOUT) },
    { name: 'Четыре фразы', run: S.learnRow(['aboutCat', 'aboutWhat', 'aboutGe', 'aboutHim']) },
    { name: 'Нино не расслышала', run: S.ninoStep(N_ABOUT, chat()) },
    { name: 'История «Кто разбил стекло?»', run: S.storyListen(STORY.glass, 4, STORY_QS.glass[4]!) },
  ], end: { big: ka('aboutCat'), text: 'О ком, о чём — შესახებ после слова.', items: kit.items(['aboutCat', 'aboutWhat', 'aboutGe', 'aboutHim']) } }),

  () => ({ act: 2, title: 'Сказка про волка', sub: 'მგლად გადაიქცა', levels: [
    { review: true, name: 'Повторение', run: recall.random() },
    { name: 'Мультик: вечерняя сказка', run: S.episode(EP_WOLF) },
    { name: 'Четыре фразы', run: S.learnRow(['mdzgholad', 'wolf', 'megobrebo', 'tellCat']) },
    { name: 'Пишу сам: кто сосед', run: S.writeLevel(WRITES.who) },
    { name: 'Смесь', run: kit.mix([P.of('thisThatLevel', caseLevel, { rounds: [C('man', 'girl', 'took', 'broke', 'broke')] }), P.of('hideLevel', hideLevel, { rounds: [H.treeHouse] }),
      P.bubble({ pool: ['mdzgholad', 'wolf', 'megobrebo', 'tellCat'], listen: true }), P.of('callLevel', callLevel, { rounds: ['elene'], pool: POOLP }), recall.random()]) },
  ], end: { big: ka('wolf'), text: 'Кем стал — тоже ად: მგლად გადაიქცა.', items: kit.items(['mdzgholad', 'wolf', 'megobrebo', 'tellCat']) } }),

  // ── Финал модуля ──
  ctx => {
    kit.talkGame({
      title: 'Вечер во дворе', sub: ctx.sub, who: 'накрывает общий стол и расспрашивает тебя',
      pre: [
        { review: true, name: 'Все к столу: чайник закипает', run: call({ rounds: ['elene', 'kids', 'grandma', 'neighbor', 'giorgi'], pool: ['elene', 'kids', 'grandma', 'neighbor', 'giorgi', 'boy'], fuse: true }) },
        { name: 'Кто и что: на слух', run: cases({ rounds: [C('girl', 'man', 'ate', 'took', 'took'), C('boy', 'elene', 'broke', 'drank', 'broke'), C('friend', 'doctor', 'drank', 'ate', 'ate')], ear: true }) },
        { name: 'Последние прятки', run: hide({ rounds: [run(H.treeHouse, 'toTable', ['toTable', 'toDoor', 'toCar']), { say: 'trees', among: ['trees', 'treeUnder', 'chairs', 'doorOver'] }] }) },
        { name: 'Гирлянды', run: evening('Весь двор в сборе', 'megobrebo', ['friend', 'giorgi', 'elene', 'kids', 'grandma', 'doctor']) },
      ],
      ka: true, qs: TALK_QS.map(q => ({ ...q, words: kit.shuffle([...q.words]) })),
      rules: TALK_RULES,
      can: ['позову соседа, врача, бабушку — и вежливо, и по-свойски', 'скажу, кем человек работает', 'объясню, где кот и куда он побежал', 'скажу, кто это сделал: этот или тот', 'спрошу и расскажу, о ком речь'],
      again: ctx.again, bank: ctx.bank, final: true,
    })
  },
]

/* ───────── вопросы и разбор финала ───────── */
// верный ответ → как ещё это говорят этими же плитками (порядок слов свободный): за это не поправляем
const ALSO: Record<string, string[]> = {
  'ექიმო მოდი აქ': ['მოდი აქ ექიმო', 'ექიმო აქ მოდი', 'აქ მოდი ექიმო'],
  'მზარეულად მუშაობს': ['მუშაობს მზარეულად'],
  'ის გაიქცა კარისკენ': ['ის კარისკენ გაიქცა', 'კარისკენ გაიქცა ის', 'გაიქცა კარისკენ'],
  'კატა მანქანის ქვეშაა': ['მანქანის ქვეშაა კატა'],
}
// вопрос Нино звучит по-грузински, перевод — по нажатию; что отвечать, подсказывает строка в скобках. Просьбы без вопроса — по-русски
export const TALK_QS = talkQs(DATA.QUESTIONS, ALSO).map((q, i) => {
  const d = DATA.QUESTIONS[i], [, ask, note] = /^(.*?)(?: \((.*)\))?$/.exec(d.ru) ?? []
  return d.ka ? { ...q, ru: undefined, q: ask, note: note ? note[0].toUpperCase() + note.slice(1) : undefined } : { ...q, ru: d.ru, q: d.ru }
})
const RULES: ReviewRules = {
  fix: {
    'ექიმი': ['ექიმო', `${g('ექიმი')} — о враче. Чтобы позвать — ${b('ekimo')}`, 'call'],
    'ექიმად': ['მზარეულად', `${g('ექიმად')} — «врачом». Поваром — ${g('მზარეულად')}`, 'job'],
    'მზარეული': ['მზარეულად', `Кем — с ${g('ად')}: ${g('მზარეულად')}`, 'job'],
    'კარი': ['კარისკენ', `К двери — ${b('toDoor')}`, 'to'],
    'სახლისკენ': ['კარისკენ', `${b('toHouse')} — «к дому». К двери — ${b('toDoor')}`, 'to'],
    'თავზე': ['ქვეშაა', `${g('თავზე')} — «над». Под — ${g('ქვეშ')}`, 'under'],
    'ამან': ['იმან', `${b('aman')} — «этот, рядом». Тот, вдали — ${b('iman')}`, 'this'],
    'შეჭამა': ['დალია', `${g('შეჭამა')} — «съел». Кофе выпил — ${g('დალია')}`, 'drank'],
    'ქალბატონო': ['ბატონო', `К мужчине — ${b('batono')}`, 'polite'],
    'ბატონი': ['ბატონო', `Когда зовём — ${b('batono')}`, 'polite'],
  },
  ru: { 'ექიმი': 'врач', 'ექიმო': 'доктор!', 'ექიმად': 'врачом', 'მოდი': 'иди', 'აქ': 'сюда', 'მზარეული': 'повар', 'მზარეულად': 'поваром', 'მუშაობს': 'работает', 'ის': 'он', 'გაიქცა': 'побежал', 'კარისკენ': 'к двери', 'კარი': 'дверь', 'სახლისკენ': 'к дому',
    'კატა': 'кот', 'მანქანის': 'машины', 'ქვეშაა': 'под (есть)', 'თავზე': 'над', 'შორის': 'между', 'იმან': 'тот (сделал)', 'ამან': 'этот (сделал)', 'დალია': 'выпил', 'შეჭამა': 'съел', 'კატის': 'кота', 'შესახებ': 'о', 'ბატონო': 'уважаемый', 'ქალბატონო': 'уважаемая', 'ბატონი': 'господин', 'გიორგი': 'Гиорги' },
  topics: { call: '«Доктор! Дети!»', job: '«Кем он работает»', to: '«К дому!»', under: '«Под столом»', this: '«Этот или тот»', drank: '«Кто выпил кофе?»', polite: '«Уважаемый Гиорги»' },
  praise: 'Весь двор тебя понял.',
}
const TRAPS = talkRules(RULES, TALK_QS)
export const TALK_RULES: ReviewRules = { ...TRAPS, checks: [...TRAPS.checks!, wholePhrase(TALK_QS, (words, best) =>
  words.includes('შორის') && best.includes('შესახებ') ? ` (${g('შორის')} — «между», о — ${g('შესახებ')})`
    : words.includes('შორის') ? ` (${g('შორის')} — «между», под — ${g('ქვეშ')})`
      : words.includes('კატა') && best.includes('კატის') ? ` (о коте — ${b('aboutCat')})` : '')] }

/** Сколько слов и фраз добавляет каждый урок в копилку. */
export const ADDS: number[] = [4, 4, 3, 4, 4, 3, 4, 3, 4, 3, 4, 4, 4, 4, 0]

export default kit.module({ acts: META.parts, plan: PLAN, adds: ADDS })
