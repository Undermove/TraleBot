// Пары «если… — то…» для «Прогноза» и дела для «Надо и можно». Только данные (ключи слов из data.ts).
// Грузинский — из data.ts (таблица 17.7): здесь лишь ключи, слова-плитки (куски фраз) и ловушки-формы.

export type Sky = 'sun' | 'rain' | 'storm' | 'cloud' | 'wind' | 'snow' | 'evening'
export type Act = 'umbrella' | 'walk' | 'phone' | 'help' | 'take' | 'home' | 'meet' | 'cook' | 'metro' | 'buy' | 'cheer'
export interface Pair {
  /** Левая половинка «თუ …», правая «то…», целая фраза. */
  left: string; right: string; full: string
  /** Правая половинка по словам — для сборки плитками (side: 'then'). */
  words: string[]
  /** Небо, когда пара защёлкнулась, и что делают герои. */
  sky: Sky; act: Act
}
export const PAIRS: Record<string, Pair> = {
  rain: { left: 'if_rain', right: 'then_umbrella', full: 'p_rain_umbrella', words: ['ქოლგა', 'წაიღე'], sky: 'rain', act: 'umbrella' },
  sun: { left: 'if_sun', right: 'then_walk', full: 'p_sun_walk', words: ['გავალთ', 'სასეირნოდ'], sky: 'sun', act: 'walk' },
  time: { left: 'if_time', right: 'then_call', full: 'p_time_call', words: ['დამირეკე'], sky: 'cloud', act: 'phone' },
  call: { left: 'if_call', right: 'then_tell', full: 'p_call_tell', words: ['გეტყვი'], sky: 'evening', act: 'phone' },
  want: { left: 'if_want', right: 'then_help', full: 'p_want_help', words: ['დაგეხმარები'], sky: 'wind', act: 'help' },
  like: { left: 'if_like', right: 'then_take', full: 'p_like_take', words: ['აიღე'], sky: 'sun', act: 'take' },
  rain_f: { left: 'if_rain_f', right: 'then_home', full: 'p_rain_home', words: ['სახლში', 'დავრჩებით'], sky: 'storm', act: 'home' },
  free: { left: 'if_free', right: 'then_meet', full: 'p_free_meet', words: ['შევხვდეთ'], sky: 'sun', act: 'meet' },
  come: { left: 'if_come', right: 'then_cook', full: 'p_come_cook', words: ['მოგიმზადებ', 'სადილს'], sky: 'evening', act: 'cook' },
  taxi: { left: 'if_taxi', right: 'then_metro', full: 'p_taxi_metro', words: ['მეტროთი', 'წადი'], sky: 'rain', act: 'metro' },
  money: { left: 'if_money', right: 'then_buy', full: 'p_money_buy', words: ['იყიდე'], sky: 'sun', act: 'buy' },
  try: { left: 'if_try', right: 'then_can', full: 'p_try_can', words: ['ყველაფერს', 'შეძლებ'], sky: 'wind', act: 'cheer' },
}
/** Пары, которые в одном раунде путают по смыслу: «если дождь — останемся дома» тоже годится к «если идёт дождь». */
const CLASH: [string, string][] = [
  ['rain', 'rain_f'], ['rain', 'taxi'], ['rain_f', 'taxi'], ['time', 'free'], ['time', 'come'], ['free', 'come'], ['sun', 'free'],
  ['want', 'like'], ['want', 'money'], ['like', 'money'], ['try', 'want'], ['call', 'time'],
]
export const clash = (a: string, b: string) => CLASH.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
/** Слова-ловушки для сборки правой половинки: формы, которые звучат похоже, но значат другое. */
export const WORD_TRAPS: Record<string, string[]> = {
  rain: ['იყიდე'], sun: ['სახლში'], time: ['დაგირეკავ'], call: ['დაგირეკავ'], want: ['აიღე'], like: ['იყიდე'],
  rain_f: ['გავალთ'], free: ['მოვალ'], come: ['მოვალ'], taxi: ['ქოლგა'], money: ['აიღე'], try: ['სახლში'],
}

/* ───────── «Надо и можно» ───────── */
export type Stamp = 'must' | 'may'
export interface Deed {
  /** Ключ целой фразы (звук, перевод, картинка). */
  key: string
  stamp: Stamp
  /** Что стоит до формы (кроме значка) и после неё: «ცოტა», «?». */
  pre?: string; post?: string
  /** Форма «чтобы» и ловушки: «сделал» и «сделаю». */
  form: string; traps: string[]
  /** Подсказка, если взял ловушку. */
  why: Record<string, string>
}
const past = 'это «уже сделал»', fut = 'это «сделаю»'
const d = (key: string, stamp: Stamp, form: string, traps: [string, string?], o: Partial<Deed> = {}): Deed => ({
  key, stamp, form, traps: traps.filter(Boolean) as string[],
  why: Object.fromEntries(traps.filter(Boolean).map((t, i) => [t!, i === 0 ? past : fut])), ...o,
})
export const DEEDS: Deed[] = [
  d('unda_tsavide', 'must', 'წავიდე', ['წავედი', 'წავალ']),
  d('unda_vikido', 'must', 'ვიყიდო', ['ვიყიდე', 'ვიყიდი']),
  d('unda_davreko', 'must', 'დავრეკო', ['დავრეკე', 'დავრეკავ']),
  d('unda_davisveno', 'must', 'დავისვენო', ['დავისვენე', 'დავისვენებ']),
  d('unda_vistsavlo', 'must', 'ვისწავლო', ['ვისწავლე', 'ვისწავლი']),
  d('unda_movamzado', 'must', 'მოვამზადო', ['მოვამზადე', 'მოვამზადებ']),
  d('unda_davlio', 'must', 'დავლიო', ['დავლიე', 'დავლევ']),
  d('unda_shevchamo', 'must', 'შევჭამო', ['შევჭამე', 'შევჭამ']),
  d('unda_vimushao', 'must', 'ვიმუშაო', ['ვიმუშავე']),
  d('p_may_go', 'may', 'წავიდე', ['წავედი', 'წავალ'], { post: '?' }),
  d('p_may_see', 'may', 'ვნახო', ['ვნახე']),
  d('p_may_rest', 'may', 'დავისვენო', ['დავისვენე', 'დავისვენებ'], { pre: 'ცოტა', post: '?' }),
]
export const STAMP_KA: Record<Stamp, string> = { must: 'უნდა', may: 'შეიძლება' }
export const STAMP_RU: Record<Stamp, string> = { must: 'надо', may: 'можно' }
