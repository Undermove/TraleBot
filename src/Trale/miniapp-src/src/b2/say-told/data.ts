// Данные модуля «Он сказал, что…»: слова, фразы, случаи «Испорченного телефона», новости «Передай дальше», вопросы финала и
// тексты записей. Только данные — ни DOM, ни набора: файл читают разминки других модулей, экзамен и скрипт озвучки
// (scripts/audio/gen-clips.mjs say-told).
// Грузинский — копией из таблицы 3.11 плана (_plans/b2/step-1.md), снимок со ссылками — material.json рядом: тест сверяет каждую
// строку. Прямые слова (მალე მოვალ, გელოდები…) — те же строки без хвоста.
// Главное правило модуля: с -ო, -თქო, -მეთქი слова повторяются как есть, лицо НЕ меняется; меняется оно только после რომ.
// Голоса: попугай — kid, рассказчик в очках — teller, кот — cat, бабушка — old, Бомбора — он (bombora), Нино — по умолчанию.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const B = 'bombora' as const, C = 'cat' as const, G = 'old' as const, K = 'kid' as const, T = 'teller' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Слово в слово ──
  tqva: { ka: 'თქვა', ru: 'сказал', ic: 'said', tags: ['say'] },
  mshia: { ka: 'მშია', ru: 'я голоден', ic: 'i_hungry', voice: C },
  mshiao: { ka: 'მშიაო', ru: '«я голоден», мол', ic: 'o_hungry', voice: K, tags: ['say'] },
  mindao: { ka: 'მინდაო', ru: '«хочу», мол', ic: 'o_want', voice: K, tags: ['say'] },
  ar_mindao: { ka: 'არ მინდაო', ru: '«не хочу», мол', ic: 'o_dont', voice: K, tags: ['say'] },
  mcivao: { ka: 'მცივაო', ru: '«мне холодно», мол', ic: 'o_cold', voice: K, tags: ['say'] },
  movalo: { ka: 'მოვალო', ru: '«приду», мол', ic: 'o_come', voice: K, tags: ['say'] },
  moval: { ka: 'მოვალ', ru: 'я приду', ic: 'i_come' },
  mitkhra: { ka: 'მითხრა', ru: 'сказал мне', ic: 'told_me', tags: ['say'] },
  iqideo: { ka: 'იყიდეო', ru: '«купи», мол', ic: 'o_buy', voice: K, tags: ['say'] },
  mkitkha: { ka: 'მკითხა', ru: 'спросил меня', ic: 'asked_me', tags: ['say'] },
  // ── часть II. Своими словами ──
  rom: { ka: 'რომ', ru: 'что', ic: 'that', voice: T, tags: ['say'] },
  ambobs: { ka: 'ამბობს', ru: 'говорит', ic: 'talks', tags: ['say'] },
  mezobeli: { ka: 'მეზობელი', ru: 'сосед', ic: 'neighbour' },
  mova: { ka: 'მოვა', ru: 'он придёт', ic: 'he_come', voice: T },
  tutiqushi: { ka: 'თუთიყუში', ru: 'попугай', ic: 'parrot' },
  ambobent: { ka: 'ამბობენ', ru: 'говорят', ic: 'rumour', tags: ['say'] },
  martla: { ka: 'მართლა?', ru: 'правда?', ic: 'really', voice: C, tags: ['say'] },
  // ── часть III. Скажи ему, что я… ──
  utkhari: { ka: 'უთხარი', ru: 'скажи ему', ic: 'tell_him', voice: B, tags: ['say'] },
  maguiandeba: { ka: 'მაგვიანდება', ru: 'я опаздываю', ic: 'late', voice: B },
  gelodebi: { ka: 'გელოდები', ru: 'жду тебя', ic: 'waiting', voice: B },
  vutkhari: { ka: 'ვუთხარი', ru: 'я сказал ему', ic: 'i_told', voice: B, tags: ['say'] },
  gitkhari: { ka: 'გითხარი', ru: 'я сказал тебе', ic: 'i_told_you', voice: B, tags: ['say'] },
  // ── пары: кто как передал ──
  w_bread: { ka: 'ბებიამ მითხრა, პური იყიდეო', ru: 'бабушка сказала мне: купи, мол, хлеб', ic: 'bread', voice: B },
  w_tomorrow: { ka: 'ნინომ თქვა, ხვალ მოვალო', ru: 'Нино сказала: завтра, мол, приду', ic: 'calendar', voice: K },
  w_cold: { ka: 'ნინომ თქვა, მცივაო', ru: 'Нино сказала: мне, мол, холодно', ic: 'blanket', voice: K },
  w_fish_p: { ka: 'კატამ თქვა, თევზი მინდაო', ru: 'кот сказал: хочу, мол, рыбу', ic: 'o_want', voice: K },
  w_fish_t: { ka: 'კატამ თქვა, რომ თევზი უნდა', ru: 'кот сказал, что хочет рыбу', ic: 't_fish', voice: T },
  w_home_p: { ka: 'ნინომ თქვა, სახლში ვარო', ru: 'Нино сказала: я, мол, дома', ic: 'o_home', voice: K },
  w_home_t: { ka: 'ნინომ თქვა, რომ სახლშია', ru: 'Нино сказала, что она дома', ic: 't_home', voice: T },
  w_late: { ka: 'ნინოს უთხარი, მაგვიანდება-თქო', ru: 'скажи Нино: я, мол, опаздываю', ic: 'late', voice: B },
  w_no: { ka: 'ხომ გითხარი, არა-მეთქი!', ru: 'я же тебе сказал: нет!', ic: 'i_told_you', voice: B },
  w_rain: { ka: 'ამბობენ, რომ ხვალ წვიმა იქნება', ru: 'говорят, что завтра будет дождь', ic: 'rain' },
}

const PHRASES: Record<string, PhraseData> = {
  // ── сами слова: кто сказал ──
  d_hungry: { ka: 'მშია.', ru: 'Я голоден.', voice: C },
  d_cold: { ka: 'მცივა.', ru: 'Мне холодно.' },
  d_tomorrow: { ka: 'ხვალ მოვალ.', ru: 'Завтра приду.' },
  d_soon: { ka: 'მალე მოვალ', ru: 'Скоро приду' },
  d_three: { ka: 'სამ საათზე მოვალ.', ru: 'Приду в три часа.' },
  d_eight: { ka: 'რვა საათზე მოვალ.', ru: 'Приду в восемь.', voice: B },
  d_fish: { ka: 'თევზი მინდა!', ru: 'Хочу рыбу!', voice: C },
  d_nofish: { ka: 'თევზი არ მინდა!', ru: 'Не хочу рыбу!', voice: C },
  d_khach: { ka: 'ხაჭაპური მინდა!', ru: 'Хочу хачапури!', voice: C },
  d_home: { ka: 'სახლში ვარ.', ru: 'Я дома.' },
  d_dontknow: { ka: 'არ ვიცი', ru: 'Не знаю' },
  d_bread: { ka: 'პური იყიდე.', ru: 'Купи хлеб.', voice: G },
  d_evening: { ka: 'საღამოს მოდი', ru: 'Приходи вечером', voice: G },
  d_call: { ka: 'დამირეკე', ru: 'Позвони мне' },
  d_help: { ka: 'დამეხმარე', ru: 'Помоги мне' },
  d_close: { ka: 'კარი დახურე', ru: 'Закрой дверь' },
  d_open: { ka: 'კარი გააღე', ru: 'Открой дверь' },
  d_wait: { ka: 'გელოდები', ru: 'Жду тебя' },
  d_late: { ka: 'მაგვიანდება', ru: 'Я опаздываю' },
  d_how: { ka: 'როგორ ხარ?', ru: 'Как ты?', voice: G },
  d_where: { ka: 'სად ხარ?', ru: 'Где ты?' },
  // ── слово в слово: хвостик -ო ──
  p_hungry: { ka: 'კატამ თქვა, მშიაო.', ru: 'Кот сказал: я, мол, голоден.', voice: K },
  p_cold: { ka: 'ნინომ თქვა, მცივაო.', ru: 'Нино сказала: мне, мол, холодно.', voice: K },
  p_tomorrow: { ka: 'ნინომ თქვა, ხვალ მოვალო.', ru: 'Нино сказала: завтра, мол, приду.', voice: K },
  p_soon: { ka: 'ნინომ თქვა, მალე მოვალო.', ru: 'Нино сказала: скоро, мол, приду.', voice: K },
  p_now: { ka: 'ნინომ თქვა, ახლა მოვალო.', ru: 'Нино сказала: сейчас, мол, приду.', voice: C },
  p_three: { ka: 'ნინომ თქვა, სამ საათზე მოვალო.', ru: 'Нино сказала: в три, мол, приду.', voice: K },
  p_eight: { ka: 'ნინომ თქვა, რვა საათზე მოვალო.', ru: 'Нино сказала: в восемь, мол, приду.', voice: K },
  p_fish: { ka: 'კატამ თქვა, თევზი მინდაო.', ru: 'Кот сказал: хочу, мол, рыбу.', voice: K },
  p_nofish: { ka: 'კატამ თქვა, თევზი არ მინდაო.', ru: 'Кот сказал: рыбу, мол, не хочу.', voice: K },
  p_khach: { ka: 'კატამ თქვა, ხაჭაპური მინდაო.', ru: 'Кот сказал: хочу, мол, хачапури.', voice: K },
  p_home: { ka: 'ნინომ თქვა, სახლში ვარო.', ru: 'Нино сказала: я, мол, дома.', voice: K },
  p_dontknow: { ka: 'ნინომ თქვა, არ ვიციო.', ru: 'Нино сказала: не знаю, мол.', voice: K },
  p_wait: { ka: 'ნინომ მითხრა, გელოდებიო.', ru: 'Нино сказала мне: жду, мол, тебя.', voice: K },
  p_late: { ka: 'ნინომ მითხრა, მაგვიანდებაო.', ru: 'Нино сказала мне: опаздываю, мол.', voice: K },
  p_bread: { ka: 'ბებიამ მითხრა, პური იყიდეო.', ru: 'Бабушка сказала мне: купи, мол, хлеб.', voice: K },
  p_buyfish: { ka: 'ბებიამ მითხრა, თევზი იყიდეო.', ru: 'Бабушка сказала мне: купи, мол, рыбу.', voice: C },
  p_evening: { ka: 'ბებიამ მითხრა, საღამოს მოდიო.', ru: 'Бабушка сказала мне: приходи, мол, вечером.', voice: K },
  p_call: { ka: 'ნინომ მითხრა, დამირეკეო.', ru: 'Нино сказала мне: позвони, мол.', voice: K },
  p_help: { ka: 'ნინომ მითხრა, დამეხმარეო.', ru: 'Нино сказала мне: помоги, мол.', voice: K },
  p_close: { ka: 'ნინომ მითხრა, კარი დახურეო.', ru: 'Нино сказала мне: закрой, мол, дверь.', voice: K },
  p_open: { ka: 'ნინომ მითხრა, კარი გააღეო.', ru: 'Нино сказала мне: открой, мол, дверь.', voice: K },
  p_how: { ka: 'ბებიამ მკითხა, როგორ ხარო.', ru: 'Бабушка спросила меня: как ты, мол.', voice: K },
  p_where: { ka: 'ნინომ მკითხა, სად ხარო.', ru: 'Нино спросила меня: где ты, мол.', voice: K },
  p_b8: { ka: 'ბომბორამ თქვა, რვა საათზე მოვალო.', ru: 'Бомбора сказал: в восемь, мол, приду.', voice: K },
  p_cake: { ka: 'ტორტი კატას მიეციო!', ru: 'Торт, мол, отдай коту!', voice: C },
  // ── своими словами: რომ, и «я» становится «он» ──
  t_hungry: { ka: 'კატამ თქვა, რომ შია.', ru: 'Кот сказал, что он голоден.', voice: T },
  t_cold: { ka: 'ნინომ თქვა, რომ სცივა.', ru: 'Нино сказала, что ей холодно.', voice: T },
  t_tomorrow: { ka: 'ნინომ თქვა, რომ ხვალ მოვა.', ru: 'Нино сказала, что завтра придёт.', voice: T },
  t_fish: { ka: 'კატამ თქვა, რომ თევზი უნდა.', ru: 'Кот сказал, что хочет рыбу.', voice: T },
  t_nofish: { ka: 'კატამ თქვა, რომ თევზი არ უნდა.', ru: 'Кот сказал, что не хочет рыбу.', voice: T },
  t_home: { ka: 'ნინომ თქვა, რომ სახლშია.', ru: 'Нино сказала, что она дома.', voice: T },
  t_dontknow: { ka: 'ნინომ თქვა, რომ არ იცის.', ru: 'Нино сказала, что не знает.', voice: T },
  // ── скажи ему, что я… (-თქო) ──
  k_soon: { ka: 'ნინოს უთხარი, მალე მოვალ-თქო.', ru: 'Скажи Нино: я, мол, скоро приду.', voice: B },
  k_late: { ka: 'ნინოს უთხარი, მაგვიანდება-თქო.', ru: 'Скажи Нино: я, мол, опаздываю.', voice: B },
  k_wait: { ka: 'ნინოს უთხარი, გელოდები-თქო.', ru: 'Скажи Нино: я, мол, тебя жду.', voice: B },
  k_neighbour: { ka: 'ბებიას უთხარი, მეზობელი მოვიდა-თქო.', ru: 'Скажи бабушке: сосед, мол, пришёл.', voice: B },
  k_love: { ka: 'ბებიას უთხარი, მიყვარხარ-თქო.', ru: 'Скажи бабушке: я, мол, тебя люблю.', voice: B },
  // ── я же говорил (-მეთქი) ──
  m_no: { ka: 'ხომ გითხარი, არა-მეთქი!', ru: 'Я же тебе сказал: нет!', voice: B },
  m_dont: { ka: 'ხომ გითხარი, არ მინდა-მეთქი!', ru: 'Я же тебе сказал: не хочу!', voice: B },
  m_he_dont: { ka: 'ვუთხარი, არ მინდა-მეთქი.', ru: 'Я ему сказал: не хочу, мол.', voice: B },
  m_he_soon: { ka: 'ვუთხარი, მალე მოვალ-მეთქი.', ru: 'Я ему сказал: скоро, мол, приду.', voice: B },
  // ── двор отвечает ──
  notme: { ka: 'მე ეს არ მითქვამს!', ru: 'Я этого не говорил!', voice: C },
  notme_n: { ka: 'მე ეს არ მითქვამს!', ru: 'Я этого не говорила!' },
  notme_g: { ka: 'მე ეს არ მითქვამს!', ru: 'Я этого не говорила!', voice: G },
  so_told: { ka: 'ასე მითხრა.', ru: 'Так он мне сказал.', voice: K },
  // ── вопросы разговоров и финала ──
  q_cat: { ka: 'კატამ რა თქვა?', ru: 'Что сказал кот?' },
  q_nino: { ka: 'ნინომ რა თქვა?', ru: 'Что сказала Нино?', voice: C },
  q_granny: { ka: 'ბებიამ რა გითხრა?', ru: 'Что тебе сказала бабушка?' },
  q_asked: { ka: 'ბებიამ რა გკითხა?', ru: 'Что тебя спросила бабушка?' },
  q_tell: { ka: 'ნინოს რა ვუთხრა?', ru: 'Что мне сказать Нино?', voice: C },
  // ── переписка (урок 14) ──
  r_called: { ka: 'ბებიამ დარეკა.', ru: 'Бабушка звонила.' },
  r_secret: { ka: 'არავის უთხრა!', ru: 'Никому не говори!' },
}

/* ═════════ «Испорченный телефон» (phoneLevel) ═════════ */
/** Как это передают: p — слово в слово с хвостиком, t — рассказчик с რომ (выглядит иначе, а значит то же). */
export interface Say { p: string; t?: string; tag: string; tagT?: string }
export type Folk = 'nino' | 'cat' | 'granny' | 'bombora'
export interface PhoneCase {
  id: string
  who: Folk
  /** Что сказал первый (запись), и картинка смысла. */
  dir: string
  pic: string
  doer: Folk
  truth: Say
  /** Во что переврали: act — что из-за этого натворит последний, ru — слово по-русски для разбора. */
  lies: (Say & { act: string; ru: string; tile: string })[]
  act: string
  /** Починка: начало фразы, верный кусок, конец; tiles — плитки (верная первая). */
  pre: string; right: string; post: string
  tiles: string[]
  /** Почему не та: плитка → смысл. */
  why: Record<string, string>
  /** Что стряслось у последнего — одной строкой. */
  oops: string
}
export const CASES: PhoneCase[] = [
  { id: 'tomorrow', who: 'nino', dir: 'd_tomorrow', pic: 'calendar', doer: 'granny', truth: { p: 'p_tomorrow', t: 't_tomorrow', tag: 'ხვალ მოვალო', tagT: 'ხვალ მოვა' },
    lies: [{ p: 'p_now', tag: 'ახლა მოვალო', act: 'feast', ru: 'сейчас', tile: 'ახლა' }, { p: 'p_soon', tag: 'მალე მოვალო', act: 'feast', ru: 'скоро', tile: 'მალე' }],
    act: 'nap', pre: 'ნინომ თქვა,', right: 'ხვალ', post: 'მოვალო', tiles: ['ხვალ', 'ახლა', 'მალე'], why: { 'ახლა': 'сейчас', 'მალე': 'скоро' }, oops: 'Бабушка за секунду накрыла стол на двадцать человек' },
  { id: 'three', who: 'nino', dir: 'd_three', pic: 'clock3', doer: 'granny', truth: { p: 'p_three', tag: 'სამ საათზე' },
    lies: [{ p: 'p_eight', tag: 'რვა საათზე', act: 'pyjama', ru: 'в восемь', tile: 'რვა საათზე' }],
    act: 'greet', pre: 'ნინომ თქვა,', right: 'სამ საათზე', post: 'მოვალო', tiles: ['სამ საათზე', 'რვა საათზე', 'ხვალ'], why: { 'რვა საათზე': 'в восемь часов', 'ხვალ': 'завтра' }, oops: 'Три часа, Нино пришла, а бабушка ещё спит в ночном колпаке' },
  { id: 'bread', who: 'granny', dir: 'd_bread', pic: 'bread', doer: 'bombora', truth: { p: 'p_bread', tag: 'პური იყიდეო' },
    lies: [{ p: 'p_buyfish', tag: 'თევზი იყიდეო', act: 'bigfish', ru: 'рыбу', tile: 'თევზი' }],
    act: 'bread', pre: 'ბებიამ მითხრა,', right: 'პური', post: 'იყიდეო', tiles: ['პური', 'თევზი', 'ხაჭაპური'], why: { 'თევზი': 'рыба', 'ხაჭაპური': 'хачапури' }, oops: 'Бомбора тащит к завтраку рыбу размером с себя' },
  { id: 'fish', who: 'cat', dir: 'd_fish', pic: 'fish', doer: 'nino', truth: { p: 'p_fish', t: 't_fish', tag: 'თევზი მინდაო', tagT: 'თევზი უნდა' },
    lies: [{ p: 'p_nofish', t: 't_nofish', tag: 'თევზი არ მინდაო', tagT: 'თევზი არ უნდა', act: 'fishaway', ru: 'не хочу', tile: 'არ მინდაო' }],
    act: 'fishgive', pre: 'კატამ თქვა, თევზი', right: 'მინდაო', post: '', tiles: ['მინდაო', 'არ მინდაო', 'გინდაო'], why: { 'არ მინდაო': '«не хочу», мол', 'გინდაო': '«ты хочешь», мол. А кот говорил о себе: მინდა' }, oops: 'Нино выкинула рыбу в окно. Кот смотрит ей вслед' },
  { id: 'nofish', who: 'cat', dir: 'd_nofish', pic: 'nofish', doer: 'nino', truth: { p: 'p_nofish', t: 't_nofish', tag: 'თევზი არ მინდაო', tagT: 'თევზი არ უნდა' },
    lies: [{ p: 'p_fish', t: 't_fish', tag: 'თევზი მინდაო', tagT: 'თევზი უნდა', act: 'fishrain', ru: 'хочу', tile: 'მინდაო' }],
    act: 'milk', pre: 'კატამ თქვა, თევზი', right: 'არ მინდაო', post: '', tiles: ['არ მინდაო', 'მინდაო', 'არ გინდაო'], why: { 'მინდაო': '«хочу», мол', 'არ გინდაო': '«ты не хочешь», мол. А кот говорил о себе: მინდა' }, oops: 'На кота высыпали целую гору рыбы' },
  { id: 'close', who: 'nino', dir: 'd_close', pic: 'door_shut', doer: 'bombora', truth: { p: 'p_close', tag: 'კარი დახურეო' },
    lies: [{ p: 'p_open', tag: 'კარი გააღეო', act: 'wind', ru: 'открой', tile: 'გააღეო' }],
    act: 'shut', pre: 'ნინომ მითხრა, კარი', right: 'დახურეო', post: '', tiles: ['დახურეო', 'გააღეო', 'იყიდეო'], why: { 'გააღეო': '«открой», мол', 'იყიდეო': '«купи», мол. Дверь покупать не надо' }, oops: 'Бомбора распахнул дверь, и его сдуло сквозняком' },
  { id: 'open', who: 'nino', dir: 'd_open', pic: 'door_open', doer: 'bombora', truth: { p: 'p_open', tag: 'კარი გააღეო' },
    lies: [{ p: 'p_close', tag: 'კარი დახურეო', act: 'bump', ru: 'закрой', tile: 'დახურეო' }],
    act: 'welcome', pre: 'ნინომ მითხრა, კარი', right: 'გააღეო', post: '', tiles: ['გააღეო', 'დახურეო', 'დამირეკეო'], why: { 'დახურეო': '«закрой», мол', 'დამირეკეო': '«позвони мне», мол' }, oops: 'Дверь захлопнулась. Нино стоит за ней с тортом на носу' },
  { id: 'where', who: 'nino', dir: 'd_where', pic: 'map_q', doer: 'bombora', truth: { p: 'p_where', tag: 'სად ხარო' },
    lies: [{ p: 'l_how', tag: 'როგორ ხარო', act: 'dance', ru: 'как', tile: 'როგორ' }],
    act: 'here', pre: 'ნინომ მკითხა,', right: 'სად', post: 'ხარო', tiles: ['სად', 'როგორ', 'რა'], why: { 'როგორ': 'как', 'რა': 'что' }, oops: 'Нино его ищет, а Бомбора пляшет: у него всё отлично!' },
  { id: 'wait', who: 'nino', dir: 'd_wait', pic: 'waiting', doer: 'bombora', truth: { p: 'p_wait', tag: 'გელოდებიო' },
    lies: [{ p: 'p_late', tag: 'მაგვიანდებაო', act: 'hammock', ru: 'опаздываю', tile: 'მაგვიანდებაო' }],
    act: 'run', pre: 'ნინომ მითხრა,', right: 'გელოდებიო', post: '', tiles: ['გელოდებიო', 'მაგვიანდებაო', 'დამეხმარეო'], why: { 'მაგვიანდებაო': '«опаздываю», мол', 'დამეხმარეო': '«помоги», мол' }, oops: 'Нино ждёт, а Бомбора уснул в гамаке: торопиться-то некуда' },
  { id: 'call', who: 'nino', dir: 'd_call', pic: 'phone', doer: 'bombora', truth: { p: 'p_call', tag: 'დამირეკეო' },
    lies: [{ p: 'p_help', tag: 'დამეხმარეო', act: 'rescue', ru: 'помоги', tile: 'დამეხმარეო' }],
    act: 'phone', pre: 'ნინომ მითხრა,', right: 'დამირეკეო', post: '', tiles: ['დამირეკეო', 'დამეხმარეო', 'გელოდებიო'], why: { 'დამეხმარეო': '«помоги», мол', 'გელოდებიო': '«жду тебя», мол' }, oops: 'Бомбора прибежал спасать: каска, лестница и ведро воды' },
  { id: 'cake', who: 'bombora', dir: 'd_eight', pic: 'clock8', doer: 'nino', truth: { p: 'p_b8', tag: 'რვა საათზე' },
    lies: [{ p: 'p_cake', tag: 'ტორტი კატას', act: 'catcake', ru: 'торт — коту', tile: 'ტორტი კატას მიეციო' }],
    act: 'cakesafe', pre: 'ბომბორამ თქვა,', right: 'რვა საათზე მოვალო', post: '', tiles: ['რვა საათზე მოვალო', 'ტორტი კატას მიეციო', 'მაგვიანდებაო'], why: { 'ტორტი კატას მიეციო': '«торт отдай коту», мол', 'მაგვიანდებაო': '«опаздываю», мол' }, oops: 'Торт достался коту. Кот стал круглым' },
]
PHRASES.l_how = { ka: 'ნინომ მკითხა, როგორ ხარო.', ru: 'Нино спросила меня: как ты, мол.', voice: C }

/* ═════════ «Передай дальше» (gossipLevel) ═════════ */
/** Слово-перевёртыш: я / ты / он. */
export type Faces = [string, string, string]
export interface News {
  id: string
  src: Folk
  /** Сами слова (запись) и картинка смысла. */
  dir: string
  pic: string
  /** «Кот сказал». */
  who: string
  /** Кусок перед словом-перевёртышем (თევზი არ) и лица слова; без лиц — слово целиком в fix. */
  fix?: string
  faces?: Faces
  p: string
  t?: string
  /** Чужие слова на плитках-ловушках: такие же «сами слова» других новостей. */
  off: string[]
  /** Что прилетит адресату. */
  gift: string
  /** Просьба или вопрос: соседи делают, а не угощают. */
  ask?: boolean
}
export const NEWS: News[] = [
  { id: 'hungry', src: 'cat', dir: 'd_hungry', pic: 'i_hungry', who: 'კატამ თქვა,', faces: ['მშია', 'გშია', 'შია'], p: 'p_hungry', t: 't_hungry', off: ['d_cold', 'd_fish', 'd_late'], gift: 'khinkali' },
  { id: 'cold', src: 'nino', dir: 'd_cold', pic: 'blanket', who: 'ნინომ თქვა,', faces: ['მცივა', 'გცივა', 'სცივა'], p: 'p_cold', t: 't_cold', off: ['d_hungry', 'd_home', 'd_soon'], gift: 'blanket' },
  { id: 'tomorrow', src: 'nino', dir: 'd_tomorrow', pic: 'calendar', who: 'ნინომ თქვა,', fix: 'ხვალ', faces: ['მოვალ', 'მოხვალ', 'მოვა'], p: 'p_tomorrow', t: 't_tomorrow', off: ['d_soon', 'd_three', 'd_home'], gift: 'calendar' },
  { id: 'fish', src: 'cat', dir: 'd_fish', pic: 'fish', who: 'კატამ თქვა,', fix: 'თევზი', faces: ['მინდა', 'გინდა', 'უნდა'], p: 'p_fish', t: 't_fish', off: ['d_nofish', 'd_khach', 'd_hungry'], gift: 'fish' },
  { id: 'nofish', src: 'cat', dir: 'd_nofish', pic: 'nofish', who: 'კატამ თქვა,', fix: 'თევზი არ', faces: ['მინდა', 'გინდა', 'უნდა'], p: 'p_nofish', t: 't_nofish', off: ['d_fish', 'd_khach', 'd_dontknow'], gift: 'milk' },
  { id: 'home', src: 'nino', dir: 'd_home', pic: 'house', who: 'ნინომ თქვა,', faces: ['სახლში ვარ', 'სახლში ხარ', 'სახლშია'], p: 'p_home', t: 't_home', off: ['d_dontknow', 'd_tomorrow', 'd_cold'], gift: 'house' },
  { id: 'dontknow', src: 'nino', dir: 'd_dontknow', pic: 'dunno', who: 'ნინომ თქვა,', fix: 'არ', faces: ['ვიცი', 'იცი', 'იცის'], p: 'p_dontknow', t: 't_dontknow', off: ['d_home', 'd_cold', 'd_soon'], gift: 'book' },
  { id: 'khach', src: 'cat', dir: 'd_khach', pic: 'khach', who: 'კატამ თქვა,', p: 'p_khach', off: ['d_fish', 'd_nofish', 'd_hungry'], gift: 'khach' },
  { id: 'soon', src: 'nino', dir: 'd_soon', pic: 'soon', who: 'ნინომ თქვა,', p: 'p_soon', off: ['d_tomorrow', 'd_three', 'd_late'], gift: 'tea' },
  { id: 'late', src: 'nino', dir: 'd_late', pic: 'late', who: 'ნინომ მითხრა,', p: 'p_late', off: ['d_wait', 'd_soon', 'd_help'], gift: 'clock3' },
  { id: 'wait', src: 'nino', dir: 'd_wait', pic: 'waiting', who: 'ნინომ მითხრა,', p: 'p_wait', off: ['d_late', 'd_call', 'd_home'], gift: 'tea' },
  { id: 'bread', src: 'granny', dir: 'd_bread', pic: 'bread', who: 'ბებიამ მითხრა,', p: 'p_bread', off: ['d_evening', 'd_close', 'd_help'], gift: 'bread', ask: true },
  { id: 'evening', src: 'granny', dir: 'd_evening', pic: 'evening', who: 'ბებიამ მითხრა,', p: 'p_evening', off: ['d_bread', 'd_call', 'd_open'], gift: 'cake', ask: true },
  { id: 'call', src: 'nino', dir: 'd_call', pic: 'phone', who: 'ნინომ მითხრა,', p: 'p_call', off: ['d_help', 'd_open', 'd_evening'], gift: 'phone', ask: true },
  { id: 'help', src: 'nino', dir: 'd_help', pic: 'help', who: 'ნინომ მითხრა,', p: 'p_help', off: ['d_call', 'd_close', 'd_bread'], gift: 'ladder', ask: true },
  { id: 'close', src: 'nino', dir: 'd_close', pic: 'door_shut', who: 'ნინომ მითხრა,', p: 'p_close', off: ['d_open', 'd_call', 'd_bread'], gift: 'door_shut', ask: true },
  { id: 'open', src: 'nino', dir: 'd_open', pic: 'door_open', who: 'ნინომ მითხრა,', p: 'p_open', off: ['d_close', 'd_help', 'd_evening'], gift: 'door_open', ask: true },
  { id: 'how', src: 'granny', dir: 'd_how', pic: 'how_q', who: 'ბებიამ მკითხა,', p: 'p_how', off: ['d_where', 'd_bread', 'd_evening'], gift: 'tea', ask: true },
  { id: 'where', src: 'nino', dir: 'd_where', pic: 'map_q', who: 'ნინომ მკითხა,', p: 'p_where', off: ['d_how', 'd_help', 'd_call'], gift: 'house', ask: true },
]
/** Поручение коту (урок 11): свои слова понесёт другой — хвостик -თქო. */
export interface Errand { id: string; to: 'nino' | 'granny'; quote: string; full: string; pic: string; ru: string; off: string[] }
export const ERRANDS: Errand[] = [
  { id: 'soon', to: 'nino', quote: 'მალე მოვალ', full: 'k_soon', pic: 'soon', ru: 'Передай Нино, что ты скоро придёшь', off: ['მაგვიანდება', 'გელოდები'] },
  { id: 'late', to: 'nino', quote: 'მაგვიანდება', full: 'k_late', pic: 'late', ru: 'Передай Нино, что ты опаздываешь', off: ['მალე მოვალ', 'მიყვარხარ'] },
  { id: 'wait', to: 'nino', quote: 'გელოდები', full: 'k_wait', pic: 'waiting', ru: 'Передай Нино, что ты её ждёшь', off: ['მაგვიანდება', 'მეზობელი მოვიდა'] },
  { id: 'neighbour', to: 'granny', quote: 'მეზობელი მოვიდა', full: 'k_neighbour', pic: 'neighbour', ru: 'Передай бабушке, что пришёл сосед', off: ['მალე მოვალ', 'გელოდები'] },
  { id: 'love', to: 'granny', quote: 'მიყვარხარ', full: 'k_love', pic: 'love', ru: 'Передай бабушке, что ты её любишь', off: ['გელოდები', 'მაგვიანდება'] },
]
export type Tail = 'o' | 'tko' | 'metki'
/** Три хвостика (урок 13): какой нужен, решает начало фразы. */
export interface TailCase { id: string; frame: string; quote: string; tail: Tail; full: string; pic: string }
export const TAILS: TailCase[] = [
  { id: 'o_soon', frame: 'ნინომ თქვა,', quote: 'მალე მოვალ', tail: 'o', full: 'p_soon', pic: 'soon' },
  { id: 'o_late', frame: 'ნინომ მითხრა,', quote: 'მაგვიანდება', tail: 'o', full: 'p_late', pic: 'late' },
  { id: 'o_nofish', frame: 'კატამ თქვა,', quote: 'თევზი არ მინდა', tail: 'o', full: 'p_nofish', pic: 'nofish' },
  { id: 'o_wait', frame: 'ნინომ მითხრა,', quote: 'გელოდები', tail: 'o', full: 'p_wait', pic: 'waiting' },
  { id: 'k_soon', frame: 'ნინოს უთხარი,', quote: 'მალე მოვალ', tail: 'tko', full: 'k_soon', pic: 'soon' },
  { id: 'k_late', frame: 'ნინოს უთხარი,', quote: 'მაგვიანდება', tail: 'tko', full: 'k_late', pic: 'late' },
  { id: 'k_wait', frame: 'ნინოს უთხარი,', quote: 'გელოდები', tail: 'tko', full: 'k_wait', pic: 'waiting' },
  { id: 'm_soon', frame: 'ვუთხარი,', quote: 'მალე მოვალ', tail: 'metki', full: 'm_he_soon', pic: 'soon' },
  { id: 'm_he', frame: 'ვუთხარი,', quote: 'არ მინდა', tail: 'metki', full: 'm_he_dont', pic: 'dont' },
  { id: 'm_you', frame: 'ხომ გითხარი,', quote: 'არ მინდა', tail: 'metki', full: 'm_dont', pic: 'dont' },
  { id: 'm_no', frame: 'ხომ გითხარი,', quote: 'არა', tail: 'metki', full: 'm_no', pic: 'i_told_you' },
]

// Вопросы финала (план, раздел 3.9): верный ответ словами по порядку и ловушки.
const QUESTIONS: QuestionData[] = [
  { ka: 'კატამ რა თქვა?', ru: 'что сказал кот? (он голоден; слово в слово)', audio: 'q_cat', answer: ['კატამ', 'თქვა,', 'მშიაო'], traps: ['შიაო', 'ვთქვი'] },
  { ka: 'ნინომ რა თქვა?', ru: 'что сказала Нино? (завтра придёт; ответь со словом რომ)', audio: 'q_nino', answer: ['ნინომ თქვა,', 'რომ', 'ხვალ', 'მოვა'], traps: ['მოვალ', 'მოვალო'] },
  { ka: 'ბებიამ რა გითხრა?', ru: 'что тебе сказала бабушка? (купи хлеб; слово в слово)', audio: 'q_granny', answer: ['ბებიამ', 'მითხრა,', 'პური', 'იყიდეო'], traps: ['გითხრა,', 'იყიდა'] },
  { ka: 'ბებიამ რა გკითხა?', ru: 'что тебя спросила бабушка? (как ты?)', audio: 'q_asked', answer: ['ბებიამ', 'მკითხა,', 'როგორ', 'ხარო'], traps: ['ვარო', 'მითხრა,'] },
  { ka: 'ნინოს რა ვუთხრა?', ru: 'что мне сказать Нино? (ты опаздываешь)', audio: 'q_tell', answer: ['ნინოს', 'უთხარი,', 'მაგვიანდება-თქო'], traps: ['მაგვიანდებაო', 'ვუთხარი,'] },
  { ka: 'მართლა?', ru: 'кот опять у торта. Скажи: я же тебе сказал — нет!', audio: 'martla', answer: ['ხომ', 'გითხარი,', 'არა-მეთქი'], traps: ['არაო', 'მითხრა,'] },
]

export const DATA: ModuleData = { id: 'say-told', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B2»: данные модуля. */
export const SAY_TOLD_DATA = DATA
