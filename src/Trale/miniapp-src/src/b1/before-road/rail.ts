// Таблицы механик «Поезд по Грузии» и «Маршрут по рассказу» (план B1, раздел 7.2): только данные.
// Слова — ключи DATA.WORDS модуля (весь грузинский там и в material.json). Здесь — только кусочки слов:
// приставки (ა, ჩა, შე, გა, გადა, მი, მო) и хвосты (ვდიოდი, ვედი, დიოდა, ვიდა), которые показывает механика.

export type Pre = 'a' | 'cha' | 'she' | 'ga' | 'gada' | 'mi' | 'mo'
export type Dir = 'up' | 'down' | 'over' | 'in' | 'out' | 'there' | 'here'
export type Tense = 'going' | 'went'
export type Who = 'me' | 'he'

export const PRE: Record<Pre, { ka: string; dir: Dir; ru: string }> = {
  a: { ka: 'ა', dir: 'up', ru: 'вверх' },
  cha: { ka: 'ჩა', dir: 'down', ru: 'вниз, туда' },
  she: { ka: 'შე', dir: 'in', ru: 'внутрь' },
  ga: { ka: 'გა', dir: 'out', ru: 'наружу' },
  gada: { ka: 'გადა', dir: 'over', ru: 'через' },
  mi: { ka: 'მი', dir: 'there', ru: 'туда' },
  mo: { ka: 'მო', dir: 'here', ru: 'сюда' },
}
/** Хвост после приставки: «шёл, ехал» (в пути, подолгу) и «дошёл, сделал». */
export const STEM: Record<Who, Record<Tense, string>> = {
  me: { going: 'ვდიოდი', went: 'ვედი' },
  he: { going: 'დიოდა', went: 'ვიდა' },
}
/** Слово (ключ DATA.WORDS) для приставки, вида и лица. */
export const FORMS: Record<Who, Record<Tense, Partial<Record<Pre, string>>>> = {
  me: {
    going: { mi: 'mivdiodi', mo: 'movdiodi', a: 'avdiodi', cha: 'chavdiodi', she: 'shevdiodi', ga: 'gavdiodi', gada: 'gadavdiodi' },
    went: { a: 'avedi', cha: 'chavedi', she: 'shevedi', ga: 'gavedi', gada: 'gadavedi' },
  },
  he: {
    going: { mi: 'midioda', mo: 'modioda', a: 'adioda', cha: 'chadioda', she: 'shedioda', ga: 'gadioda' },
    went: { a: 'avida', cha: 'chavida', she: 'shevida', ga: 'gavida', gada: 'gadavida' },
  },
}
/** Фраза с местом для «дошёл» (ключ DATA.WORDS, место — первое слово): მთაზე ___ვედი. */
export const CTX: Partial<Record<Pre, string[]>> = {
  a: ['p_mta_avedi'],
  cha: ['p_bat_chavedi'],
  she: ['p_vagon_shevedi', 'p_maghazia_shevedi'],
  ga: ['p_saxlidan_gavedi'],
  gada: ['p_khid_gadavedi'],
}
/** «Он» с местом: ის ___ვიდა მთაზე. */
export const CTX_HE: Partial<Record<Pre, string[]>> = { a: ['p_is_avida'], cha: ['p_is_chavida'] }
/** Подпись направления для стрелки и подсказки. */
export const DIR_RU: Record<Dir, string> = { up: 'вверх, на гору', down: 'вниз, к морю', over: 'через мост', in: 'внутрь, в вокзал', out: 'наружу, в поле', there: 'туда, вдаль', here: 'сюда, к Нино' }

/* ───────── «Маршрут по рассказу»: карта от Тбилиси (справа) до Батуми и моря (слева) ───────── */
export type PointId = 'home' | 'st' | 'stop' | 'mount' | 'bridge' | 'bat' | 'shop' | 'sea'
/** Точки карты в координатах viewBox 400×300 и картинка точки. */
export const POINTS: Record<PointId, { x: number; y: number; ic: string; ru: string }> = {
  home: { x: 364, y: 246, ic: 'home', ru: 'дом в Тбилиси' },
  st: { x: 318, y: 186, ic: 'wagon', ru: 'поезд на вокзале в Тбилиси' },
  stop: { x: 246, y: 168, ic: 'station', ru: 'станция в пути' },
  mount: { x: 206, y: 66, ic: 'mount', ru: 'гора' },
  bridge: { x: 160, y: 204, ic: 'bridge', ru: 'мост через реку' },
  bat: { x: 92, y: 184, ic: 'batumi', ru: 'Батуми' },
  shop: { x: 110, y: 252, ic: 'shop', ru: 'магазин' },
  sea: { x: 34, y: 120, ic: 'sea', ru: 'море' },
}
export interface RouteLine { key: string; to: PointId }
export interface RouteDef { id: string; title: string; lines: RouteLine[] }
/** Маршруты: каждая фраза ведёт в свою точку; старт — дом в Тбилиси. */
export const ROUTES: Record<string, RouteDef> = {
  r1: { id: 'route1', title: 'Первая поездка', lines: [{ key: 'p_vagon_shevedi', to: 'st' }, { key: 'p_tb_bat', to: 'bat' }, { key: 'p_zghva', to: 'sea' }] },
  r2: { id: 'route2', title: 'Остановка в пути', lines: [{ key: 'p_vagon_shevedi', to: 'st' }, { key: 'p_gacherda', to: 'stop' }, { key: 'p_mta_avedi', to: 'mount' }, { key: 'p_bat_chavedi', to: 'bat' }] },
  r3: { id: 'route3', title: 'Мост и магазин', lines: [{ key: 'p_vagon_shevedi', to: 'st' }, { key: 'p_khid_gadavedi', to: 'bridge' }, { key: 'p_bat_chavedi', to: 'bat' }, { key: 'p_maghazia_shevedi', to: 'shop' }] },
  r4: { id: 'route4', title: 'Туда и обратно', lines: [{ key: 'p_vagon_shevedi', to: 'st' }, { key: 'p_mta_avedi', to: 'mount' }, { key: 'p_khid_gadavedi', to: 'bridge' }, { key: 'p_zghva', to: 'sea' }, { key: 'p_saxlshi_davbrundi', to: 'home' }] },
  r5: { id: 'route5', title: 'Назад домой', lines: [{ key: 'p_vagon_shevedi', to: 'st' }, { key: 'p_gacherda', to: 'stop' }, { key: 'p_bat_chavedi', to: 'bat' }, { key: 'p_ukan_davbrundi', to: 'home' }] },
  r6: { id: 'route6', title: 'Всё путешествие', lines: [{ key: 'p_vagon_shevedi', to: 'st' }, { key: 'p_mta_avedi', to: 'mount' }, { key: 'p_khid_gadavedi', to: 'bridge' }, { key: 'p_bat_chavedi', to: 'bat' }, { key: 'p_zghva', to: 'sea' }] },
}
/** Железная дорога на карте (точки viewBox): вокзал Тбилиси → станция → мост → Батуми. */
export const RAILWAY: [number, number][] = [[318, 186], [282, 180], [246, 168], [206, 182], [160, 204], [126, 196], [92, 184]]
