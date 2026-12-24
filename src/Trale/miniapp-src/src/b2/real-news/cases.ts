// Новости и раунды игр: что случится во дворе, если новости поверить, какие вещи пригодятся, какие станции в эфире,
// чем кот прикрыл свою выдумку и какая улика его выдаёт. Только данные; грузинский — ключами из data.ts.
import type { ActName } from './scene'

/* ═════════ «Радио» ═════════ */
export type ItemId = 'umb' | 'coat' | 'trunks' | 'weight' | 'ticket' | 'horn' | 'glasses' | 'fork' | 'hanky'
/** Что лежит на полке и что при этом надето на Бомборе. */
export const ITEMS: Record<ItemId, { ru: string; on: string[] }> = {
  umb: { ru: 'зонт', on: ['umb'] }, coat: { ru: 'куртка', on: ['coat', 'hat'] }, trunks: { ru: 'плавки', on: ['trunks'] }, weight: { ru: 'гиря', on: ['weight'] },
  ticket: { ru: 'билет', on: ['ticket'] }, horn: { ru: 'дудка', on: ['horn'] }, glasses: { ru: 'очки', on: ['glasses'] }, fork: { ru: 'вилка', on: ['fork'] }, hanky: { ru: 'платок', on: ['hanky'] },
}
export type Kind = 'rain' | 'cold' | 'hot' | 'wind' | 'city' | 'sad'
export const OUTCOME: Record<Kind, { ok: ActName; bad: ActName }> = {
  rain: { ok: 'okUmb', bad: 'soaked' }, cold: { ok: 'okCoat', bad: 'freeze' }, hot: { ok: 'okTrunks', bad: 'melt' }, wind: { ok: 'okWeight', bad: 'fly' }, city: { ok: 'okCity', bad: 'oopsCity' }, sad: { ok: 'hug', bad: 'oopsCity' },
}
/** Новость → что будет завтра. hi — слово, которое решает; why — почему нужна эта вещь. */
export interface Fact { kind: Kind; need: ItemId; place: string; hi: string; why: string; icon?: string; stage?: boolean }
const rain = (hi = 'წვიმა'): Fact => ({ kind: 'rain', need: 'umb', place: 'rain', hi, why: 'дождь — нужен зонт' })
const cold = (hi: string, why = 'снег — нужна куртка'): Fact => ({ kind: 'cold', need: 'coat', place: 'snow', hi, why })
const hot = (hi: string, why = 'солнце — пора купаться'): Fact => ({ kind: 'hot', need: 'trunks', place: 'sun', hi, why })
const gale = (): Fact => ({ kind: 'wind', need: 'weight', place: 'wind', hi: 'ქარი', why: 'сильный ветер — без гири унесёт' })
const city = (need: ItemId, place: string, hi: string, why: string, icon: string, stage = false): Fact => ({ kind: 'city', need, place, hi, why, icon, stage })
export const FACTS: Record<string, Fact> = {
  n_rain: rain(), n_brain: rain('წვიმს'), n_wrain: rain(), n_train: rain(), n_gale: gale(), n_wgale: gale(), n_bwind: { ...gale(), hi: 'ქარია' },
  n_snow: cold('თოვლი'), n_msnow: cold('თოვს'), n_m9: cold('მინუს', 'минус девять — нужна куртка'), n_sun: hot('მზიანი'), n_bsun: hot('მზიანი'), n_esun: hot('მზიანი'), n_30: hot('ოცდაათი', 'тридцать градусов — пора купаться'),
  c_concsat: city('ticket', 'concert', 'კონცერტი', 'концерт — нужен билет', 'note', true), c_khach: city('fork', 'khachfest', 'ხაჭაპურის', 'фестиваль хачапури — нужна вилка', 'cheese'), c_festsun: city('fork', 'cheesehill', 'ფესტივალი', 'фестиваль — нужна вилка', 'cheese'),
  c_library: city('glasses', 'library', 'ბიბლიოთეკა', 'библиотека — нужны очки', 'paper'),
  s_won: city('horn', 'won', 'მოიგო', 'наши выиграли — дуй в дудку', 'ball'), s_final: city('horn', 'final', 'ფინალში', 'наши в финале — дуй в дудку', 'ball'), s_lost: { kind: 'sad', need: 'hanky', place: 'lost', hi: 'წააგო', why: 'наши проиграли — нужен платок' },
}
export const WEATHER: ItemId[] = ['umb', 'coat', 'trunks', 'weight'], CITY: ItemId[] = ['ticket', 'glasses', 'fork', 'trunks'], SPORT: ItemId[] = ['horn', 'hanky', 'fork', 'umb']
export const shelfOf = (key: string): ItemId[] => { const f = FACTS[key]; return key.startsWith('s_') ? SPORT : f.kind === 'city' ? CITY : WEATHER }

export interface RadioRound {
  /** Станции в эфире (ключи новостей). */
  st: string[]
  want: string
  /** Что поймать — по-русски. */
  ask: string
  /** Вторая часть той же новости: want звучит вместе с ней; go — куда едет Бомбора. */
  also?: string
  go?: 'w' | 'e'
  /** Поймать одно слово, пока оно едет по шкале. */
  word?: string
  /** Эфир захватывает кот. */
  cat?: boolean
}
const r = (want: string, ask: string, st: string[], more: Partial<RadioRound> = {}): RadioRound => ({ want, ask, st: [want, ...st], ...more })
export const RADIO: Record<string, RadioRound[]> = {
  first: [r('n_msnow', 'Какая погода в горах?', ['n_bsun', 'c_concend']), r('n_bsun', 'Какая погода в Батуми?', ['n_msnow', 's_end']), r('n_brain', 'Какая погода в Батуми?', ['n_msnow', 'c_concend'], { cat: true })],
  expect: [r('n_rain', 'Чего ждать завтра?', ['n_msnow', 'n_bsun']), r('n_gale', 'Чего ждать завтра?', ['n_brain', 'n_msnow'], { cat: true }), r('n_snow', 'Чего ждать в горах?', ['n_gale', 'n_bsun'])],
  degrees: [r('n_30', 'Сколько градусов здесь?', ['n_m9', 'n_rain', 'n_msnow']), r('n_m9', 'Сколько градусов ночью?', ['n_30', 'n_gale', 'n_sun']), r('n_sun', 'Какая погода завтра?', ['n_5', 'n_30', 'n_msnow'], { cat: true })],
  sides: [r('n_wrain', 'Бомбора едет на запад. Что там?', ['n_30', 'n_msnow'], { also: 'n_esun', go: 'w' }), r('n_esun', 'Бомбора едет на восток. Что там?', ['n_m9', 'n_brain'], { also: 'n_wrain', go: 'e' }), r('n_wgale', 'Бомбора едет на запад. Что там?', ['n_snow', 'n_bsun', 'n_30'], { also: 'n_ecloud', go: 'w', cat: true })],
  weather: [r('n_gale', 'Чего ждать завтра?', ['n_bsun', 'n_30', 'n_msnow'], { cat: true })],
  city: [r('c_concsat', 'Что будет в субботу?', ['c_sold', 'c_rest', 'c_school']), r('c_khach', 'Что будет в воскресенье?', ['c_concdone', 'c_library', 'c_street'], { cat: true })],
  words: [r('c_museum', 'Поймай слово «выставка»', ['c_cheese', 'c_school', 'c_sold', 's_soon'], { word: 'გამოფენა' }), r('c_library', 'Поймай слово «библиотека»', ['c_school', 'c_rest', 'c_bridge', 's_trip'], { word: 'ბიბლიოთეკა' }), r('c_streetjam', 'Поймай слово «движение»', ['c_street', 'c_concsat', 's_end', 'n_rain'], { word: 'მოძრაობა' })],
  sport: [r('s_won', 'Как сыграли наши?', ['c_library', 'n_gale', 's_soon']), r('s_lost', 'Как сыграли наши?', ['s_trip', 'c_concsat', 'n_sun']), r('s_final', 'Куда вышла команда?', ['s_lost', 's_trip', 'c_museum'], { cat: true })],
  yard: [r('c_library', 'Что открылось в Батуми?', ['c_school', 'c_bakery', 'c_park', 'c_museum']), r('c_khach', 'Что будет в воскресенье?', ['c_concsat', 'c_bridge', 's_soon', 'c_cheese'], { cat: true })],
  evening: [r('n_wgale', 'Бомбора едет на запад. Что там?', ['n_snow', 'n_30', 'n_train', 'n_bsun'], { also: 'n_esun', go: 'w' }), r('s_lost', 'Как сыграли наши?', ['s_trip', 'c_bakery', 'n_rain', 's_soon'], { cat: true })],
  any: [r('n_rain', 'Чего ждать завтра?', ['n_msnow', 'n_bsun', 'c_park']), r('c_concsat', 'Что будет в субботу?', ['c_khach', 'c_rest', 's_soon']), r('s_won', 'Как сыграли наши?', ['c_library', 'n_gale', 's_soon'])],
}

/* ═════════ «Первая полоса» ═════════ */
/** Фото новости, если оно не совпадает с картинкой слова. */
export const PHOTO: Record<string, string> = {
  n_rain: 'soon', n_gale: 'wind', n_sun: 'sun', n_snow: 'snow', n_30: 'heat', c_park: 'park', c_bridge: 'bridgesoon', c_school: 'school', c_library: 'library', c_bakery: 'bakery', c_sold: 'soldout', c_rest: 'rest', c_museum: 'museum', c_street: 'streetshut',
  c_concsat: 'concertsoon', c_concdone: 'concert', c_concend: 'concertend', c_festsun: 'festsoon', c_cheese: 'cheesefest', c_bread: 'breadfest', c_khach: 'khachfest', c_bridgejam: 'bridgejam', c_streetjam: 'streetjam',
  s_won: 'win21', s_lost: 'lose12', s_21: 'win21', s_soon: 'matchsoon', s_final: 'final', s_goal: 'goal', s_trip: 'trip', s_goal2: 'goal',
}
/** Первая фраза заметки под заголовком. */
export const LEADS: Record<string, string> = { c_park: 'l_sea', c_concsat: 'c_conc8', c_library: 'l_books', c_bakery: 'c_sold', c_khach: 'l_guests', c_bridge: 'c_bridgejam', s_won: 's_21', s_soon: 's_8' }
/** Выдумки: улики (фото места и что на нём, новости рядом), какое слово врёт и почему, как двор ей поверил. */
export interface Hoax { proof: { place: string; ru: string; say?: string }[]; hi: string; why: string; act: ActName; place: string }
export const HOAXES: Record<string, Hoax> = {
  h_rain: { proof: [{ place: 'sun', ru: 'прогноз Нино', say: 'n_sun' }], hi: 'წვიმა', why: 'в прогнозе солнце, дождя нет вовсе', act: 'pSun', place: 'sun' },
  h_match: { proof: [{ place: 'win21', ru: 'табло', say: 's_won' }], hi: 'კატამ', why: 'выиграла команда, а не кот', act: 'pHoax', place: 'field' },
  h_free: { proof: [{ place: 'fishshop', ru: 'фото из рыбной лавки' }], hi: 'უფასოა', why: 'рыба стоит 12 лари', act: 'pQueue', place: 'fishshop' },
  h_bank: { proof: [{ place: 'bank', ru: 'фото двери банка' }], hi: 'გახსნა', why: 'дверь банка закрыта', act: 'pHoax', place: 'bank' },
  h_milk: { proof: [{ place: 'sea', ru: 'фото моря' }], hi: 'რძეა', why: 'море синее', act: 'pQueue', place: 'sea' },
  h_ate: { proof: [{ place: 'fishshop', ru: 'фото из рыбной лавки' }], hi: 'ყველა', why: 'в лавке полно рыбы', act: 'pHoax', place: 'fishshop' },
  s_won: { proof: [{ place: 'lose12', ru: 'табло: наши слева' }], hi: 'მოიგო', why: 'на табло 1 : 2, победили гости', act: 'pMix', place: 'lose12' },
  c_concend: { proof: [{ place: 'concertsoon', ru: 'афиша', say: 'c_concsat' }], hi: 'დასრულდა', why: 'концерт ещё впереди, в субботу', act: 'pMix', place: 'concertsoon' },
  h_cheese: { proof: [{ place: 'cheesefest', ru: 'снимок с моря', say: 'c_cheese' }], hi: 'თბილისში', why: 'фестиваль сыра прошёл в Батуми', act: 'pMix', place: 'cheesefest' },
}
export interface PressRound {
  /** Настоящие новости по местам полосы (первая — главное фото). */
  news: string[]
  hoax?: string
  lead?: boolean
  /** Заголовок этой новости ученик собирает из слов сам. */
  build?: string
  /** Минута на номер, секунд. */
  fuse?: number
  /** Срочная новость в последнюю секунду: место и новость. */
  flash?: [number, string]
}
export const PRESS: Record<string, PressRound[]> = {
  first: [{ news: ['c_park', 'c_rest'] }, { news: ['c_bridge', 'c_school'] }, { news: ['c_park', 'c_bridge'] }],
  held: [{ news: ['c_concsat', 'c_cheese', 'c_school'] }, { news: ['c_concdone', 'c_concsat', 'c_festsun'] }],
  leads: [{ news: ['c_park', 'c_rest', 'c_concsat'], lead: true }, { news: ['c_library', 'c_street', 'c_bakery'], lead: true }],
  hoax: [{ news: ['c_park', 'n_sun'], hoax: 'h_rain' }, { news: ['c_bakery', 'c_streetjam', 'c_concsat'], hoax: 'h_free' }, { news: ['c_library', 'c_bridgejam', 'c_school'], hoax: 'h_bank' }],
  minute: [{ news: ['c_library', 'c_sold', 'c_festsun', 'n_gale'], hoax: 'h_milk', fuse: 60 }, { news: ['c_bridge', 'c_museum', 'n_rain', 'c_cheese'], hoax: 'h_ate', fuse: 60, flash: [1, 'c_street'] }],
  sport: [{ news: ['s_won', 's_soon', 's_final'], lead: true }, { news: ['s_goal', 's_trip', 's_lost'], build: 's_goal' }],
  sly: [{ news: ['s_lost', 's_soon', 's_final'], hoax: 's_won' }, { news: ['c_concsat', 'c_museum', 'c_bread'], hoax: 'c_concend' }, { news: ['c_cheese', 'c_school', 'c_khach'], hoax: 'h_cheese', build: 'c_school' }],
  evening: [{ news: ['s_lost', 'c_bakery', 'n_sun', 'c_festsun'], hoax: 's_won', fuse: 60, flash: [2, 'c_bridgejam'] }],
  any: [{ news: ['c_park', 'c_concsat', 's_lost'], hoax: 'h_free' }, { news: ['c_library', 'c_rest', 'n_rain'], hoax: 'h_match' }],
}
/** Лишние слова к заголовку, который собирают из плиток. */
export const BUILD_TRAPS: Record<string, string[]> = { c_school: ['გაიხსნება', 'პარკი'], s_goal: ['მოიგო', 'გუნდი'] }
