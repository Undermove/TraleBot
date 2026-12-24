// Подписи общего набора уроков-игр. Читать вместе с README.md.
import type { ModuleData, Word, StoryDef, StoryQ, StoryLine, StoryFrame, StoryTiming, StoryVoice } from './data'
import type { CheckDef } from './write'

export type { ModuleData, Word, StoryDef, StoryQ, StoryLine, StoryFrame, StoryTiming, StoryVoice, CheckDef }

export type Done = () => void
/** Подпись раунда в смеси: «Раунд 2 из 5». */
export type Lbl = () => string
/** Шаг урока: рисует себя в stage и зовёт done, когда пройден. */
export type Step = ((stage: HTMLElement, done: Done) => void) & {
  /** Имя механики — по нему тест следит, что соседние шаги разные. */
  mech?: string
  /** Шаг-подстановка: чужой механики в сборке ещё нет (recall.use). */
  fallback?: boolean
}
/** Раунд внутри смеси (mix): один ход любой механики со сквозным счётом раундов. */
export type Part = ((stage: HTMLElement, lbl: Lbl, done: Done) => void) & { mech?: string; fallback?: boolean }

export interface Level {
  name: string
  run: Step
  /** Разминка на знакомом: помечается «Разминка · уже знаешь». */
  review?: boolean
  /** Имя механики, если run — обычная стрелка без метки. */
  mech?: string
}

/** Строка итога: [ключ записи, грузинский, русский, ключ картинки]. */
export type EndItem = [audio: string, ka: string, ru: string, ic?: string]
export interface EndDef { big: string; text: string; items?: EndItem[]; chat?: HTMLElement }
export interface LessonDef {
  /** Номер части модуля (0, 1, 2) — её название встаёт в шапку урока. */
  act: number
  title: string
  sub: string
  levels: Level[]
  end: EndDef | (() => EndDef)
}
export interface LessonCtx {
  /** Номер урока с нуля. */
  k: number
  /** Копилка «слов и фраз»: [было, стало]. */
  bank: [number, number]
  /** Сыграть этот урок заново. */
  again: () => void
  /** «Урок 15 · финал» — готовая строка над заголовком. */
  sub: string
}
/** Урок в плане: обычный (отдаёт описание) или особый — сам запускает игру (финал через talkGame) и ничего не отдаёт. */
export type LessonFactory = (ctx: LessonCtx) => LessonDef | void

export interface ModuleDef {
  /** Названия трёх частей — как в lessonkit/acts.ts. */
  acts: string[]
  plan: LessonFactory[]
  /** Сколько слов и фраз добавляет каждый урок в копилку. */
  adds: number[]
  /** Сколько в копилке до первого урока модуля. */
  bankBase?: number
  /** Записи, которые стоит скачать заранее (по умолчанию — все слова модуля). */
  clips?: string[]
}

export interface MountOpts { onExit: () => void; onDone: () => void }
/** То, что модуль отдаёт наружу (default-экспорт a2/<id>/engine.ts). */
export interface GameEngine {
  id: string
  lessons: number
  mount(host: HTMLElement, k: number, opts: MountOpts): () => void
  /** План уроков — для тестов данных (testkit.checkModule). */
  plan?: LessonFactory[]
}

export interface KitOptions {
  /** id модуля: он же папка записей public/audio/<id>/ и префикс чужих ключей («past-yesterday:wake»). */
  module: string
  /** Название модуля — в дипломе финала. */
  name?: string
  words: Record<string, Word>
  /** Картинки модуля: ключ → SVG-строка. Картинки «Моего дня» и «Города» уже есть. */
  icons?: Record<string, string>
}

export interface Fx { pick(): void; drop(): void; tick(): void; ok(): void; bad(): void; level(): void; win(): void }
export interface DragOpts { targets: () => Element[]; drop: (target: Element) => void; tap?: () => void }
export interface SpeakerEl {
  el: HTMLElement
  set(ka: string, ru?: string, audio?: string | null, o?: { hide?: boolean }): void
  ru(t: string): void
  reveal(ka: string): void
}

/* ───────── механики ───────── */
export interface BubbleOpts { pool: string[]; n?: number; rounds: number; listen?: boolean; hint?: boolean; intro?: string; lbl?: Lbl }
export interface CatchOpts { pool: string[]; rounds: number; n?: number; speed?: boolean }
export interface SortCard { ic?: string; frame: string; ru?: string; side: 'l' | 'r'; why: string; audio?: string }
export interface SortZone { cap: string; ka: string }
export interface SortOpts { cards: SortCard[]; zones: { l: SortZone; r: SortZone }; fuse?: boolean; hint?: boolean; intro?: string; lbl?: Lbl }
export interface NinoStepDef {
  /** Вопрос Нино: [грузинский, перевод, запись]. */
  ask?: [string, string, string?]
  pics?: string[]
  cue?: string
  /** Клетки: ключи CAP («где / куда», «делаю»…). */
  slots: string[]
  /** Верные слова клеток по порядку. */
  need: string[]
  /** Плитки: [слово, клетка]. */
  tiles: [string, string][]
  /** Почему ловушка не подходит: слово → объяснение. */
  bad?: Record<string, string>
  fixed?: string
  fixedCap?: string
  ru: string
  audio?: string
  reply?: [string, string]
  guide?: boolean
  intro?: string
  plain?: boolean
}
export interface OrderOpts {
  keys: string[]
  listen?: boolean
  /** Рассказ «про неё»: берётся форма she слова. */
  she?: boolean
  /** Кто рассказывает и подпись под именем. */
  who?: string
  sub?: string
  /** Буква в кружке (по умолчанию ნ). */
  ava?: string
}
export interface TruthCard { ic: string; ka: string; truth: boolean; ru: string; why: string; audio?: string }
export interface TruthOpts {
  /** Ключи дел «она …» (форма she) — как в «Моём дне»; либо готовые карточки cards. */
  pool?: string[]
  cards?: TruthCard[]
  rounds: number
  lbl?: Lbl
  intro?: string
}
export interface HandOpts { rounds: number; listen?: boolean; hint?: boolean; intro?: string; lbl?: Lbl; hours?: number[] }
export interface ReadOpts {
  title: string
  /** Строки текста: [грузинский, перевод, запись?]. */
  text: [string, string, string?][]
  /** Утверждения по-русски: [текст, правда ли]. */
  qs: [string, boolean][]
  lbl?: Lbl
}

/* ───────── мультик ───────── */
export interface EpisodeProp { id: string; ic: string; x: number; y: number; w: number; off?: boolean; label?: string }
export interface MorphOpts { add: string; to: string; toRu: string; toA?: string; drag?: string }
export interface PrefixOpts extends MorphOpts {
  /** Плитки на выбор (верная — add): ученик сам выбирает приставку. */
  choice?: string[]
  /** Объяснение, если выбрал не ту: плитка → строка. */
  why?: Record<string, string>
  /** Плитка — отдельное слово: встаёт перед словом через пробел (გუშინ, არ). */
  space?: boolean
}
export interface SplitPart { t: string; kind?: 'pre' | 'mid' | 'end' | 'dim'; ru?: string }
export interface EpisodeActions {
  wait(ms: number): Promise<void>
  mood(m: string): void
  pose(p: string): void
  move(x: number, y?: number): Promise<void>
  at(x: number, y?: number): void
  away(on: boolean): void
  say(ka: string, audio?: string): void
  hush(): void
  cat(mood?: string, pose?: string): void
  catSay(ka: string, audio?: string): void
  catHush(): void
  catMove(x: number): void
  /** Слово в субтитре. drop — последняя буква потом отвалится (для morph). */
  word(ka: string, ru: string, audio?: string, drop?: boolean): void
  /** Кусочек прилипает к КОНЦУ слова. */
  morph(o: MorphOpts): Promise<void>
  /** Кусочек прилипает к НАЧАЛУ слова. */
  prefix(o: PrefixOpts): Promise<void>
  /** Слово (или несколько слов) кусочками разного цвета. Ничего не ждёт. */
  split(parts: SplitPart[] | SplitPart[][], ru?: string): void
  mark(ch: string, hint: string, ru?: string): Promise<void>
  /** Ученик смахивает ПЕРВУЮ букву; потом, если задан add, прилепляет кусочек на конец. */
  cut(o: { hint: string; add?: string; to: string; toRu: string; toA?: string }): Promise<void>
  /** Ученик убирает букву номер i (с нуля) из середины слова. */
  cutAt(i: number, hint: string, o?: { to?: string; toRu?: string; toA?: string }): Promise<void>
  /** Ученик смахивает ПОСЛЕДНЮЮ букву (слова номер o.word в субтитре, по умолчанию первого). */
  dropLast(hint: string, o?: { word?: number; to?: string; toRu?: string; toA?: string; into?: string }): Promise<void>
  /** Ученик тянет солнце в окне: назад — «вчера», вперёд (o.dir = 1) — «завтра»; календарь перелистывается. */
  rewind(hint: string, o?: { dir?: -1 | 1; label?: string }): Promise<void>
  swap(o: { hint: string; to: string; toRu: string; toA?: string }): Promise<void>
  note(html: string): void
  unnote(): void
  tap(id: string, hint: string): Promise<void>
  drag(id: string, to: string, hint: string): Promise<void>
  gone(id: string): void
  show(id: string): void
  place(id: string, x: number, y: number): void
  fx(id: string, cls: string): void
  night(on: boolean): void
  /* ───── ходы B1 ───── */
  /** Сцена уходит в сепию («тогда», on = true) или возвращает цвет («сейчас»). С hint — по нажатию ученика на кадр. */
  sepia(on: boolean, hint?: string): Promise<void>
  /** Ученик тянет слово пальцем — оно растягивается в полосу: «длилось, подолгу». */
  stretch(hint: string): Promise<void>
  /** Ученик жмёт на слово — оно вспыхивает и встаёт булавкой: «случилось разом». */
  flash(hint: string): Promise<void>
  /** Ученик меняет букву номер i (или кусочек длиной o.len) на piece — выбирает из плиток o.choice и прилепляет.
   *  Третьим параметром можно дать просто подсказку строкой. */
  swapAt(i: number, piece: string, o?: string | { to?: string; toRu?: string; toA?: string; hint?: string; choice?: string[]; why?: Record<string, string>; len?: number }): Promise<void>
  /** Две половинки фразы склеиваются кусочком (თუ, რომ, იმიტომ, რომ) — или, со строкой, хвост прилипает к концу слова. */
  join(o: { left: string; right: string; glue: string; to?: string; toRu?: string; toA?: string; hint?: string } | string, hint?: string, more?: { to?: string; toRu?: string; toA?: string }): Promise<void>
}
export interface EpisodeDef {
  title: string
  scene?: 'street' | string
  cat?: { x: number; y?: number }
  /** Календарь на стене (для rewind): true — лист «сегодня», -1 — «вчера», 1 — «завтра». */
  calendar?: boolean | -1 | 0 | 1
  props: EpisodeProp[]
  run(a: EpisodeActions): Promise<void>
}

/* ───────── финал-разговор ───────── */
export interface TalkQ { q: string; ka?: string; ru?: string; audio?: string; words: string[]; note?: string }
export interface TalkOpts {
  title: string
  sub: string
  who: string
  qs: TalkQ[]
  /** Вопросы по-грузински, слова вперемешку. */
  ka?: boolean
  again: () => void
  bank?: [number, number]
  final?: boolean
  pre?: Level[]
  /** Что написать в «Теперь умею». */
  can?: string[]
  /** Разбор ответов: текст всех ответов → карточки. По умолчанию — review(text, rules).
   *  qs — вопросы в том порядке, в каком их задали: передай их в review, чтобы поправка была про свой вопрос. */
  review?: (text: string, qs: TalkQ[]) => HTMLElement[]
  rules?: ReviewRules
  placeholder?: string
  /** 'ka' — «Написать самому» открывает грузинскую клавиатуру набора, а не системную (B1). */
  kbd?: 'ka' | null
}
export interface ReviewRules {
  /** Ошибка → [как надо, почему, тема]. */
  fix?: Record<string, [string, string, string]>
  /** Перевод слов для строки под фразой. */
  ru?: Record<string, string>
  /** Слова-действия: фраза без них — «не хватает слова-действия». */
  verbs?: string[]
  /** Тема → название урока, где её повторить. */
  topics?: Record<string, string>
  /** Свои проверки фразы: получают слова, могут дописать исправления. */
  checks?: ((words: string[], out: string[], fixes: string[], topics: Set<string>, ask?: Pick<TalkQ, 'ka' | 'words'>) => void)[]
  /** Фраза — полный верный ответ на вопрос: сразу «Всё верно», даже одно слово и без слова-действия (talkRules). */
  whole?: (words: string[], ask?: Pick<TalkQ, 'ka' | 'words'>) => boolean
  /** Фраза в конце разбора, когда ошибок нет. */
  praise?: string
  verbsHint?: string
  /** B1: незнакомое слово (нет ни в ru, ни в fix) не ругать — «это слово я не знаю — проверь сам», балл не снимать.
   *  В writeLevel включено по умолчанию; в A2 выключено (поведение A2 не меняется). */
  soft?: boolean
  /** B1, writeLevel: готовые предложения, которые проходят чек-лист (их набирает автоигрок, их проверяет тест). */
  sample?: string[]
}

/* ───────── B1: история на слух и «Пишу сам» ───────── */
export interface StoryOpts {
  story: StoryDef
  /** Ступень поддержки: 1 — комикс с переводом, 2 — без перевода, 3 — картинки и голос, 4 — по порядку на верёвке, 5 — голосовое. */
  level: 1 | 2 | 3 | 4 | 5
  /** Вопросы после прослушивания (line — какая реплика отвечает). */
  qs: StoryQ[]
  /** Ступень 5: сколько раз можно включить голосовое (по умолчанию 3). */
  replay?: number
  lbl?: Lbl
}
export interface WriteOpts {
  /** Тема по-русски: «Где ты жил?». */
  topic: string
  /** Вопрос Нино: ключ фразы модуля (звук и перевод из данных) или { ka, ru, a }. */
  ask: string | { ka: string; ru: string; a?: string }
  /** 2–4 картинки темы: ключи иконок модуля или SVG-строки. */
  pics?: string[]
  /** Сколько предложений просим. */
  min: number
  /** Чек-лист «что обязано быть». */
  need: CheckDef[]
  /** Правила разбора (review из talk.ts); rules.sample — готовые предложения для автоигрока и теста. */
  rules: ReviewRules
  /** Банк слов над клавиатурой (нажатие вставляет слово целиком). */
  bank?: string[]
  /** Банк свёрнут под кнопкой «Слова» (уроки 6–10). */
  fold?: boolean
  /** Больше скольких предложений не брать (по умолчанию 5). */
  max?: number
  lbl?: Lbl
}

/* ───────── повторение ───────── */
export interface RecallCard { key: string; tag: string; from: string }
/** Шаг повторения годится и шагом урока, и раундом смеси (mix). */
export type RecallStep = Step & Part & { wants?: string }
export interface RecallApi {
  /** Чужая механика по имени «модуль.механика» на её родном материале. Пока её нет в сборке — запасной шаг
   *  (fallback === true): твой (третьим параметром, на знакомом материале) или три картинки на слух из прошлого. */
  use(name: string, opts?: Record<string, unknown>, fallback?: Step | Part): RecallStep
  /** То же самое (оставлено ради читаемости в смесях). */
  part(name: string, opts?: Record<string, unknown>, fallback?: Step | Part): RecallStep
  /** n ключей прошлого материала по тегам (null — любые); ключи с префиксом модуля («city:cafe») понимает любая
   *  механика набора. Сид — дата и номер урока: «Ещё раз» в тот же день даёт те же карточки. */
  pick(tags: string[] | null, n: number, o?: { lesson?: number; date?: string }): string[]
  /** Случайный раунд для mix: карточка из любой прошлой темы в её родной механике. n — номер раунда в уроке, если их несколько. */
  random(o?: { lesson?: number; date?: string; n?: number }): RecallStep
  /** Готовые шаги «По городу» и «Кафе и рынка» на их материале и записях (играет движок «Города»). */
  city: Record<'taxi' | 'where' | 'bus' | 'sign' | 'shiZe' | 'howWhere' | 'fromTo', (opts?: Record<string, unknown>) => RecallStep>
  cityFood: Record<'counter' | 'price' | 'cheap' | 'wantBuy', (opts?: Record<string, unknown>) => RecallStep>
  /** Готовые шаги «Моего дня» на его материале и записях. */
  myDay: Record<'order' | 'hand' | 'truth' | 'meShe', (opts?: Record<string, unknown>) => RecallStep>
  /** B1: разминки из A2 одной строкой — один раунд родной механики (без opts — раунд из RECALL модуля). */
  pastYesterday: Record<'stamp' | 'trail', (opts?: Record<string, unknown>) => RecallStep>
  plansTomorrow: Record<'timeline' | 'week', (opts?: Record<string, unknown>) => RecallStep>
  plansRequests: Record<'do' | 'queue', (opts?: Record<string, unknown>) => RecallStep>
  plansDirections: Record<'house' | 'flick', (opts?: Record<string, unknown>) => RecallStep>
  /** B2: разминки из B1 одной строкой, по тем же правилам. */
  beforeChild: Record<'album' | 'shutter', (opts?: Record<string, unknown>) => RecallStep>
  beforeSuddenly: Record<'stretch' | 'comic', (opts?: Record<string, unknown>) => RecallStep>
  beforeRoad: Record<'train' | 'route', (opts?: Record<string, unknown>) => RecallStep>
  likeTaste: Record<'showcase' | 'taste', (opts?: Record<string, unknown>) => RecallStep>
  likeFeel: Record<'cozy' | 'kind', (opts?: Record<string, unknown>) => RecallStep>
  likeGift: Record<'wrap' | 'guests', (opts?: Record<string, unknown>) => RecallStep>
  ifThen: Record<'forecast' | 'must', (opts?: Record<string, unknown>) => RecallStep>
  ifDream: Record<'balloon' | 'would', (opts?: Record<string, unknown>) => RecallStep>
  ifWhy: Record<'chain' | 'argue', (opts?: Record<string, unknown>) => RecallStep>
}

/** Новая механика модуля: получает набор (свой или чужой — слова и записи будут её модуля) и отдаёт функцию-шаг. */
export type Mechanic<O = any> = (kit: Kit) => (stage: HTMLElement, opts: O, done: Done) => void
export type ModuleMechanics = Record<string, Mechanic>

export interface Kit {
  id: string
  WORD: Record<string, Word>
  /** Слово по ключу; чужое — с префиксом модуля: W('city:cafe'), W('md:coffee'). */
  W(k: string): Word
  /** Картинка слова (SVG-строка). */
  IC(k: string): string
  cyr(s: string): string
  $(html: string): HTMLElement
  shuffle<T>(a: T[]): T[]
  reduced(): boolean
  say(id: string | null | undefined): void
  tone(freq: number, dur: number, type?: OscillatorType, gain?: number, slide?: number): void
  fx: Fx
  haptic(kind: 'tap' | 'pop' | 'snap' | 'good' | 'bad' | 'soft'): void
  selection(): void
  burst(target: Element | null, n?: number): void
  confetti(): void
  later(fn: () => void, ms: number): void
  every(fn: () => void, ms: number): number
  wait(ms: number): Promise<void>
  tip(target: Element | null, html: string, place?: 'above' | 'below'): void
  untip(): void
  ghost(from: Element | null, to?: Element | null): void
  unghost(): void
  draggable(el: HTMLElement, o: DragOpts): void
  shake(el: Element): void
  deck<T>(pool: T[]): () => T
  fill(stage: HTMLElement): void
  unfill(stage: HTMLElement): void
  liveChat(chat: HTMLElement): () => void
  speaker(n: number): SpeakerEl
  padBottom(): number
  mix(parts: Part[]): Step
  runGame(g: { title: string; sub: string; levels: Level[]; end: (stage: HTMLElement) => void }): void
  endCard(stage: HTMLElement, o: EndDef & { again: () => void; bank?: [number, number] }): HTMLElement & { fit(): void }
  bankEl(bank: [number, number]): string
  countUp(el: Element | null, bank: [number, number]): void
  /** Строки итога по ключам слов. */
  items(keys: string[]): EndItem[]
  /** Корень игры (.md-main) — сюда можно класть свои слои. */
  root(): HTMLElement | null
  /** Номер урока, который сейчас играется (с нуля). */
  lessonNo(): number
  /** Убрать за собой при выходе из игры (холст, слушатели, requestAnimationFrame). */
  onReset(fn: () => void): void
  /** Название модуля. */
  name: string
  /** «в N часов» — как в «Моём дне». */
  hourKa(h: number): string
  EAR: string
  BACK: string

  learnRow(stage: HTMLElement, keys: string[], done: Done, tip?: string): void
  bubbleRounds(stage: HTMLElement, o: BubbleOpts, done: Done): void
  labelLevel(stage: HTMLElement, keys: string[], done: Done): void
  pairsLevel(stage: HTMLElement, keys: string[], done: Done): void
  catchLevel(stage: HTMLElement, o: CatchOpts, done: Done): void
  sortRounds(stage: HTMLElement, o: SortOpts, done: Done): void
  ninoStep(step: NinoStepDef, chat: HTMLElement): Step
  /** Шапка переписки: кто пишет и подпись. */
  chatEl(who?: string, sub?: string, ava?: string): HTMLElement
  /** Подписи клеток ninoStep — можно дописывать свои: CAP.when = 'когда'. */
  CAP: Record<string, string>
  orderLevel(stage: HTMLElement, o: OrderOpts, done: Done): void
  truthRounds(stage: HTMLElement, o: TruthOpts, done: Done): void
  handRounds(stage: HTMLElement, o: HandOpts, done: Done): void
  dialEl(): HTMLElement
  readLevel(stage: HTMLElement, o: ReadOpts, done: Done): void
  episode(stage: HTMLElement, ep: EpisodeDef, done: Done): void
  talkGame(o: TalkOpts): void
  review(text: string, rules: ReviewRules, qs?: Pick<TalkQ, 'ka' | 'words'>[]): HTMLElement[]
  /** B1: история на слух — пять ступеней поддержки (story.ts). */
  storyListen(stage: HTMLElement, o: StoryOpts, done: Done): void
  /** B1: «Пишу сам» — свои предложения на грузинской клавиатуре, разбор правилами (write.ts). */
  writeLevel(stage: HTMLElement, o: WriteOpts, done: Done): void

  /** Шаги с меткой механики: S.catchLevel({ pool, rounds }) — то же, что (s, d) => catchLevel(s, o, d). */
  S: {
    learnRow(keys: string[], tip?: string): Step
    bubbleRounds(o: BubbleOpts): Step
    labelLevel(keys: string[]): Step
    pairsLevel(keys: string[]): Step
    catchLevel(o: CatchOpts): Step
    sortRounds(o: SortOpts): Step
    ninoStep(step: NinoStepDef, chat: HTMLElement): Step
    orderLevel(o: OrderOpts): Step
    truthRounds(o: TruthOpts): Step
    handRounds(o: HandOpts): Step
    readLevel(o: ReadOpts): Step
    episode(ep: EpisodeDef): Step
    storyListen(story: StoryDef, level: StoryOpts['level'], qs: StoryQ[], o?: Pick<StoryOpts, 'replay'>): Step
    writeLevel(o: WriteOpts): Step
    mix(parts: Part[]): Step
    /** Своя механика: S.of('stampLevel', stampLevel, opts). */
    of<O>(name: string, fn: (stage: HTMLElement, opts: O, done: Done) => void, opts: O): Step
  }
  /** Раунды для mix: по одному ходу механики, подпись раунда общая. */
  P: {
    bubble(o: Omit<BubbleOpts, 'rounds'>): Part
    catch(o: Omit<CatchOpts, 'rounds'>): Part
    sort(make: () => SortCard[], zones: SortOpts['zones']): Part
    nino(step: NinoStepDef, chat: HTMLElement): Part
    truth(o: Omit<TruthOpts, 'rounds'>): Part
    hand(o?: Omit<HandOpts, 'rounds'>): Part
    storyListen(story: StoryDef, level: StoryOpts['level'], qs: StoryQ[], o?: Pick<StoryOpts, 'replay'>): Part
    writeLevel(o: Omit<WriteOpts, 'lbl'>): Part
    /** Своя механика с параметром lbl: P.of('stampLevel', stampLevel, opts). */
    of<O>(name: string, fn: (stage: HTMLElement, opts: O, done: Done) => void, opts: O): Part
  }

  recall: RecallApi
  /** Тот же набор, но слова, картинки и записи — другого модуля (для чужих механик). */
  scope(moduleId: string): Kit
  /** Собрать модуль из плана уроков. */
  module(def: ModuleDef): GameEngine
}
