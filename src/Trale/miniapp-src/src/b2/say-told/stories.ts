// «Истории на слух» модуля «Он сказал, что…» (план B2, step-1, раздел 3.6): только данные. Их играет storyListen, читает экзамен
// «Рубеж B2» (b2/stories.ts) и озвучивает скрипт: node scripts/audio/gen-clips.mjs say-told --story all
// Реплики — копией из таблицы 3.11 (material.json). Кадры — в storyArt.ts. Бомбора и кот — он, Нино и бабушка — она.
import type { StoryDef, StoryQ } from '../../lessonkit/data'
import { FRAMES, STORY_CSS } from './storyArt'
import { ART } from './art'

const G: Record<string, string> = {
  'მშია': 'я голоден', 'ნინო': 'Нино', 'კატამ': 'кот', 'თქვა': 'сказал', 'მშიაო': '«я голоден», мол', 'თევზი': 'рыба', 'უნდა': 'он хочет', 'არ': 'не', 'მინდა': 'я хочу',
  'მინდაო': '«хочу», мол', 'რა': 'что', 'ხაჭაპური': 'хачапури', 'მეც': 'я тоже',
}
const gloss = (ka: string) => Object.fromEntries((ka.match(/[ა-ჿ]+/g) ?? []).map((w) => [w, G[w]]))
const l = (who: StoryDef['lines'][number]['who'], frame: number, ka: string, ru: string, g = false) => ({ who, frame, ka, ru, ...(g ? { gloss: gloss(ka) } : {}) })

/** А «Кот говорит» (урок 2, ступень 1). */
const CATSAYS: StoryDef = { id: 'catsays', title: 'Кот говорит', place: 'yard', css: STORY_CSS, frames: FRAMES.catsays, lines: [
  l('cat', 0, 'მშია!', 'Я голоден!', true),
  l('bombora', 1, 'ნინო, კატამ თქვა, მშიაო.', 'Нино, кот сказал: я, мол, голоден.', true),
  l('nino', 2, 'თევზი უნდა?', 'Он хочет рыбу?', true),
  l('cat', 3, 'თევზი არ მინდა!', 'Не хочу рыбу!', true),
  l('bombora', 4, 'კატამ თქვა, თევზი არ მინდაო.', 'Кот сказал: рыбу, мол, не хочу.', true),
  l('nino', 4, 'რა უნდა?', 'А чего он хочет?', true),
  l('cat', 5, 'ხაჭაპური მინდა!', 'Хочу хачапури!', true),
  l('bombora', 5, 'კატამ თქვა, ხაჭაპური მინდაო.', 'Кот сказал: хочу, мол, хачапури.', true),
  l('nino', 5, 'მეც მინდა!', 'Я тоже хочу!', true),
] }
/** Б «Звонок бабушки» (урок 5, ступень 2). */
const CALL: StoryDef = { id: 'call', title: 'Звонок бабушки', place: 'kitchen', css: STORY_CSS, frames: FRAMES.call, lines: [
  l('nino', 0, 'ბებიამ დარეკა.', 'Бабушка звонила.'),
  l('bombora', 0, 'რა თქვა?', 'Что она сказала?'),
  l('nino', 1, 'ბებიამ მკითხა, როგორ ხარო.', 'Бабушка спросила меня: как ты, мол.'),
  l('bombora', 1, 'კიდევ რა თქვა?', 'Что ещё сказала?'),
  l('nino', 2, 'ბებიამ მითხრა, პური იყიდეო.', 'Бабушка сказала мне: купи, мол, хлеб.'),
  l('nino', 3, 'ბებიამ მითხრა, საღამოს მოდიო.', 'Бабушка сказала мне: приходи, мол, вечером.'),
  l('bombora', 4, 'მეც მინდა!', 'Я тоже хочу!'),
  l('cat', 5, 'მე არ წავალ!', 'А я не пойду!'),
] }
/** В «Испорченный телефон» (урок 7 — ступень 3, урок 9 — ступень 4). */
const BROKEN: StoryDef = { id: 'broken', title: 'Испорченный телефон', place: 'yard', css: STORY_CSS, frames: FRAMES.broken, lines: [
  l('nino', 0, 'ხვალ მოვალ.', 'Завтра приду.'),
  l('bombora', 1, 'ნინომ თქვა, ხვალ მოვალო.', 'Нино сказала: завтра, мол, приду.'),
  l('cat', 2, 'ნინომ თქვა, ახლა მოვალო.', 'Нино сказала: сейчас, мол, приду.'),
  l('old', 3, 'ხაჭაპური გამოვაცხვე!', 'Я испекла хачапури!'),
  l('old', 4, 'ნინო სად არის?', 'А где Нино?'),
  l('bombora', 4, 'ნინომ თქვა, სახლში ვარო.', 'Нино сказала: я, мол, дома.'),
  l('old', 5, 'ხაჭაპური ვის უნდა?', 'Кто хочет хачапури?'),
  l('cat', 5, 'მე მინდა!', 'Я хочу!'),
] }
/** Г «Передай Нино» (урок 12, ступень 5). */
const COURIER: StoryDef = { id: 'courier', title: 'Передай Нино', place: 'street', css: STORY_CSS, frames: FRAMES.courier, lines: [
  l('bombora', 0, 'ნინოს უთხარი, მაგვიანდება-თქო.', 'Скажи Нино: я, мол, опаздываю.'),
  l('bombora', 1, 'რვა საათზე მოვალ.', 'Приду в восемь.'),
  l('cat', 2, 'ნინო, ბომბორამ თქვა, მაგვიანდებაო.', 'Нино, Бомбора сказал: опаздываю, мол.'),
  l('cat', 2, 'ბომბორამ თქვა, რვა საათზე მოვალო.', 'Бомбора сказал: в восемь, мол, приду.'),
  l('nino', 2, 'კიდევ რა თქვა?', 'Что ещё сказал?'),
  l('cat', 3, 'ტორტი კატას მიეციო!', 'Торт, мол, отдай коту!'),
  l('nino', 3, 'მართლა?', 'Правда?'),
  l('cat', 3, 'ასე მითხრა.', 'Так он мне сказал.'),
  l('bombora', 4, 'მე ეს არ მითქვამს!', 'Я этого не говорил!'),
] }
/** Д «Слухи во дворе» (урок 15, ступень 5). */
const RUMOURS: StoryDef = { id: 'rumours', title: 'Слухи во дворе', place: 'yard', css: STORY_CSS, frames: FRAMES.rumours, lines: [
  l('old', 0, 'ამბობენ, რომ ნინო ბათუმში მიდის.', 'Говорят, что Нино едет в Батуми.'),
  l('cat', 1, 'ნინომ მითხრა, სვანეთში მივდივარო.', 'Нино сказала мне: еду, мол, в Сванети.'),
  l('bombora', 1, 'ნინო სვანეთში არასდროს ყოფილა!', 'Нино ни разу не была в Сванети!'),
  l('old', 2, 'თურმე ნინოს ბილეთი უყიდია!', 'Оказывается, Нино купила билет!'),
  l('bombora', 3, 'ნინო, სად მიდიხარ?', 'Нино, куда ты идёшь?'),
  l('nino', 4, 'მაღაზიაში მივდივარ.', 'Я иду в магазин.'),
  l('nino', 4, 'ვუთხარი, მაღაზიაში მივდივარ-მეთქი!', 'Я же ему сказала: иду, мол, в магазин!'),
  l('cat', 5, 'მე მეძინა.', 'А я спал.'),
] }
export const STORIES: StoryDef[] = [CATSAYS, CALL, BROKEN, COURIER, RUMOURS]
export const STORY = { catsays: CATSAYS, call: CALL, broken: BROKEN, courier: COURIER, rumours: RUMOURS }

const p = (k: string) => ART[k]
/** Верный вариант в данных стоит первым; на экране место сдвигается на k — «всегда первый» не выигрывает. */
const rot = (q: StoryQ, k: number): StoryQ => {
  const n = q.options.length, idx = [...Array(n).keys()].map((i) => (i - k + n * 2) % n)
  return { ...q, options: idx.map((i) => q.options[i]), icons: q.icons && idx.map((i) => q.icons![i]), who: q.who && idx.map((i) => q.who![i]), right: (q.right + k) % n }
}
// Вопросы по ступеням; line — реплика (с нуля), которая отвечает. Картинки в одном вопросе все разные.
export const STORY_QS: Record<string, Partial<Record<1 | 2 | 3 | 4 | 5, StoryQ[]>>> = {
  catsays: { 1: [
    rot({ ask: 'Чего кот не хочет?', options: ['рыбу', 'хачапури', 'молоко'], icons: [p('fish'), p('khach'), p('milk')], right: 0, line: 3 }, 1),
    rot({ ask: 'Чего он хочет?', options: ['хачапури', 'рыбу', 'спать'], icons: [p('khach'), p('fish'), p('cat_sleep')], right: 0, line: 6 }, 2),
    rot({ ask: 'Кто ещё хочет хачапури?', options: ['Нино', 'бабушка', 'никто'], right: 0, line: 8 }, 0),
  ] },
  call: { 2: [
    rot({ ask: 'О чём спросила бабушка?', options: ['как дела', 'где ключ', 'который час'], icons: [p('how_q'), p('key'), p('clock3')], right: 0, line: 2 }, 2),
    rot({ ask: 'Что надо купить?', options: ['хлеб', 'рыбу', 'сыр'], icons: [p('bread'), p('fish'), p('cheese')], right: 0, line: 4 }, 0),
    rot({ ask: 'Когда прийти?', options: ['вечером', 'утром', 'завтра'], right: 0, line: 5 }, 1),
  ] },
  broken: { 3: [
    rot({ ask: 'Когда на самом деле придёт Нино?', options: ['завтра', 'сейчас', 'вечером'], right: 0, line: 0 }, 2),
    rot({ ask: 'Кто переврал?', options: ['кот', 'Бомбора', 'бабушка'], icons: [p('cat_happy'), p('bom_happy'), p('gran_happy')], right: 0, line: 2 }, 1),
    rot({ ask: 'Кто спросил: «Кто хочет хачапури?»', options: ['бабушка', 'Нино', 'кот'], icons: [p('gran_happy'), p('nino_happy'), p('cat_happy')], right: 0, line: 6 }, 0),
  ], 4: [
    rot({ ask: 'Зачем кот переврал?', options: ['хотел хачапури', 'не расслышал', 'ждал Нино'], icons: [p('cat_eats'), p('really'), p('waiting')], right: 0, line: 7 }, 1),
    rot({ ask: 'Где была Нино?', options: ['дома', 'в гостях', 'в магазине'], right: 0, line: 5 }, 2),
  ] },
  courier: { 5: [
    rot({ ask: 'Что просил передать Бомбора?', options: ['что опаздывает', 'что купит торт', 'что не придёт'], right: 0, line: 0 }, 1),
    rot({ ask: 'Во сколько он придёт?', options: ['в восемь', 'в три', 'завтра'], icons: [p('clock8'), p('clock3'), p('calendar')], right: 0, line: 1 }, 2),
    rot({ ask: 'Что кот добавил от себя?', options: ['про торт', 'про рыбу', 'про дождь'], icons: [p('cake'), p('fish'), p('rain')], right: 0, line: 5 }, 0),
    rot({ ask: 'Поверила ли Нино?', options: ['переспросила: «Правда?»', 'сразу отдала торт', 'рассердилась'], right: 0, line: 6 }, 1),
  ] },
  rumours: { 5: [
    rot({ ask: 'Куда Нино идёт на самом деле?', options: ['в магазин', 'в Батуми', 'в Сванети'], icons: [p('bag'), p('sea'), p('mountains')], right: 0, line: 5 }, 2),
    rot({ ask: 'Кто сказал про Сванети?', options: ['кот', 'бабушка', 'Бомбора'], icons: [p('cat_happy'), p('gran_happy'), p('bom_happy')], right: 0, line: 1 }, 1),
    rot({ ask: 'Что, по слухам, купила Нино?', options: ['билет', 'торт', 'зонт'], icons: [p('ticket'), p('cake'), p('umbrella')], right: 0, line: 3 }, 0),
    rot({ ask: 'Как кот оправдался?', options: ['спал', 'пошутил', 'не расслышал'], right: 0, line: 7 }, 1),
  ] },
}
