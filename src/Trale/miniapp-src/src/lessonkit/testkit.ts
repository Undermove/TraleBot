// Проверки данных модуля для vitest (раздел 4.4 плана, пункт 1). Вызывать из a2/<id>/<id>.test.ts:
//   const r = checkModule(engine, DATA, { material })   →   expect(r.problems).toEqual([])
import type { GameEngine, LessonCtx, LessonDef, ModuleData, ReviewRules, StoryDef, StoryQ, TalkQ, WriteOpts } from './types'
import { fitsOf, plain } from './traps'
import type { TrapQuestion } from './traps'
import { checkWrite, wordsOf } from './write'

export interface CheckOpts {
  /** Грузинские строки из таблицы материала плана (снимок material.json рядом с модулем). Не задан — не сверяем. */
  material?: string[]
  /** Сколько слов и фраз урок добавляет в копилку (ADDS модуля) — не больше 4 на урок. */
  adds?: number[]
  /** Запасные шаги (recall.use без чужого модуля) допустимы, пока идёт параллельная сборка. */
  allowFallback?: boolean
  /** Есть ли файл записи: (папка, id) → boolean. В vitest: (d, id) => existsSync(`public/audio/${d}/${id}.m4a`). */
  hasClip?: (dir: string, id: string) => boolean
}
export interface LessonInfo { n: number; title: string; mechs: string[]; review: boolean; fallbacks: string[]; custom: boolean }

const KA = /[ა-ჿ]/
/** Все грузинские строки данных модуля (слова, формы «она», фразы, вопросы, ответы и ловушки). */
export function georgianOf(data: ModuleData): string[] {
  const out = new Set<string>()
  const add = (v: unknown) => { if (typeof v === 'string' && KA.test(v)) out.add(v); else if (Array.isArray(v)) v.forEach(add); else if (v && typeof v === 'object') Object.values(v).forEach(add) }
  add(data.WORDS); add(data.PHRASES); add(data.QUESTIONS)
  return [...out]
}

/** План уроков без экрана: что за шаги в каждом уроке. Финал (talkGame) помечен custom. */
export function lessonsOf(engine: GameEngine): LessonInfo[] {
  return (engine.plan ?? []).map((f, n) => {
    const ctx: LessonCtx = { k: n, bank: [0, 0], again: () => {}, sub: `Урок ${n + 1} · финал` }
    const L = f(ctx) as LessonDef | undefined
    if (!L) return { n: n + 1, title: '', mechs: [], review: true, fallbacks: [], custom: true }
    const mechs = L.levels.map((l) => l.mech ?? l.run.mech ?? '')
    return { n: n + 1, title: L.title, mechs, review: !!L.levels[0]?.review, custom: false,
      fallbacks: L.levels.filter((l) => l.run.fallback).map((l) => l.name) }
  })
}

export function checkModule(engine: GameEngine, data: ModuleData, o: CheckOpts = {}) {
  const problems: string[] = []
  const lessons = lessonsOf(engine)
  for (const L of lessons) {
    if (L.custom) continue
    if (!L.review) problems.push(`урок ${L.n}: первый шаг не разминка (review: true)`)
    L.mechs.forEach((m, i) => {
      if (!m) problems.push(`урок ${L.n}, шаг ${i + 1}: у шага нет метки механики (kit.S.* или поле mech)`)
      else if (i && m === L.mechs[i - 1] && m !== 'mix') problems.push(`урок ${L.n}: шаги ${i} и ${i + 1} — одна и та же механика «${m}»`)
    })
    if (!o.allowFallback && L.fallbacks.length) problems.push(`урок ${L.n}: запасные шаги вместо чужих механик — ${L.fallbacks.join(', ')}`)
  }
  ;(o.adds ?? []).forEach((a, i) => { if (a > 4) problems.push(`урок ${i + 1}: ${a} новых единиц (больше 4)`) })
  if (o.hasClip) for (const id of Object.keys(data.AUDIO)) if (!o.hasClip(data.id, id)) problems.push(`нет записи public/audio/${data.id}/${id}.m4a`)
  if (o.material) {
    const known = new Set(o.material)
    // фраза считается известной, если она есть в материале целиком или каждое её слово есть в материале
    const words = new Set(o.material.flatMap((m) => m.split(/[\s,.!?—-]+/).filter(Boolean)))
    for (const s of georgianOf(data)) {
      if (known.has(s)) continue
      const miss = s.split(/[\s,.!?—-]+/).filter((w) => KA.test(w) && !words.has(w))
      if (miss.length) problems.push(`нет в материале плана: «${s}» (слова: ${miss.join(', ')})`)
    }
  }
  return { lessons, problems }
}

/* ───────── B1: истории на слух и «Пишу сам» (план B1, раздел 4.6, пункт 1) ───────── */
export interface StoryCheckOpts {
  /** Вопросы по историям и ступеням: STORY_QS модуля. */
  qs?: Record<string, Partial<Record<number, StoryQ[]>>>
  /** Сколько реплик допустимо (по умолчанию 8–12). */
  lines?: [number, number]
  /** Есть ли файл истории: (папка модуля, имя файла) → boolean. Проверяются story-<id>.m4a и story-<id>.json. */
  hasFile?: (dir: string, file: string) => boolean
  dir?: string
}
const VOICES = ['nino', 'bombora', 'cat', 'old', 'grand', 'kid', 'teller']
/** У каждой истории 8–12 реплик, у каждой реплики — кадр и голос, каждый кадр звучит, у вопроса line — существующая реплика. */
export function checkStories(stories: StoryDef[], o: StoryCheckOpts = {}): string[] {
  const problems: string[] = []
  const [lo, hi] = o.lines ?? [8, 12]
  const ids = new Set<string>()
  for (const st of stories) {
    const at = `история «${st.id}»`
    if (ids.has(st.id)) problems.push(`${at}: id повторяется`)
    ids.add(st.id)
    if (st.lines.length < lo || st.lines.length > hi) problems.push(`${at}: ${st.lines.length} реплик (нужно ${lo}–${hi})`)
    if (st.frames.length < 4 || st.frames.length > 8) problems.push(`${at}: ${st.frames.length} кадров (нужно 4–8)`)
    st.lines.forEach((l, i) => {
      if (!(l.frame >= 0 && l.frame < st.frames.length)) problems.push(`${at}, реплика ${i + 1}: кадра ${l.frame} нет`)
      if (!VOICES.includes(l.who)) problems.push(`${at}, реплика ${i + 1}: неизвестный голос «${l.who}»`)
      if (!KA.test(l.ka) || !l.ru) problems.push(`${at}, реплика ${i + 1}: нет текста или перевода`)
    })
    st.frames.forEach((_, f) => { if (!st.lines.some((l) => l.frame === f)) problems.push(`${at}: кадр ${f + 1} без реплик`) })
    if (o.hasFile && o.dir) for (const file of [`story-${st.id}.m4a`, `story-${st.id}.json`]) if (!o.hasFile(o.dir, file)) problems.push(`${at}: нет public/audio/${o.dir}/${file}`)
    for (const [lvl, qs] of Object.entries(o.qs?.[st.id] ?? {})) (qs ?? []).forEach((q, j) => {
      const w = `${at}, ступень ${lvl}, вопрос ${j + 1}`
      if (!(q.line >= 0 && q.line < st.lines.length)) problems.push(`${w}: реплики ${q.line} нет`)
      if (q.options.length < 2 || q.options.length > 4) problems.push(`${w}: ${q.options.length} вариантов (нужно 2–4)`)
      if (!(q.right >= 0 && q.right < q.options.length)) problems.push(`${w}: верного варианта ${q.right} нет`)
      if (q.icons && q.icons.length !== q.options.length) problems.push(`${w}: картинок не столько, сколько вариантов`)
    })
  }
  return problems
}
/** «Пишу сам»: образцы rules.sample — от двух слов, их не меньше min, и они закрывают весь чек-лист. */
export function checkWriteOpts(o: WriteOpts, where = 'writeLevel'): string[] {
  const problems: string[] = []
  const sample = o.rules.sample ?? []
  if (sample.length < o.min) problems.push(`${where}: образцов ${sample.length}, а просим ${o.min}`)
  sample.forEach((s) => { if (wordsOf(s).length < 2) problems.push(`${where}: образец «${s}» — меньше двух слов`) })
  checkWrite(sample, o.need).forEach((ok, i) => { if (!ok) problems.push(`${where}: образцы не закрывают «${o.need[i].label}»`) })
  return problems
}

/** Разговор с Нино: верный ответ (и каждый из also) — «Всё верно» без «не знаю», каждая ловушка на любом месте ответа — поправка
 *  (кроме fine), у каждого слова ответа и ловушки есть перевод. questions — все вопросы разговора, вместе с чужими. Ожидается []. */
export function checkTalk(review: (text: string, rules: ReviewRules, qs?: Pick<TalkQ, 'ka' | 'words'>[]) => HTMLElement[], rules: ReviewRules, questions: TrapQuestion[], { fine = [] }: { fine?: string[] } = {}): string[] {
  const problems: string[] = [], key = (w: string[]) => [...w].sort().join(' ')
  for (const q of questions) {
    const ask = { ka: q.ka, words: [...q.answer, ...(q.traps ?? [])] }, right = [plain(...q.answer), ...(q.also ?? []).map((a) => plain(a))]
    const see = (w: string[]) => { const c = review(w.join(' '), rules, [ask])[1]; return { text: w.join(' '), kind: ['ok', 'fix', 'unk'].find((x) => c?.classList.contains(x)), html: c?.innerHTML ?? '' } }
    for (const w of plain(...ask.words)) if (!rules.ru?.[w]) problems.push(`нет перевода: ${w}`)
    for (const r of right.map(see)) if (r.kind !== 'ok' || /не знаю|…/.test(r.html)) problems.push(`верный ответ не принят: ${r.text}`)
    for (const t of q.traps ?? []) q.answer.forEach((_, i) => {
      const w = plain(...q.answer.map((x, j) => (j === i ? t : x)))
      if ([...right, ...fitsOf(q)].some((x) => key(x) === key(w))) return
      const r = see(w)
      if (fine.includes(t) ? r.kind === 'fix' : r.kind !== 'fix' || !r.html.includes('<ins>')) problems.push(`${fine.includes(t) ? 'исключение поправлено' : 'ловушка засчитана'}: ${r.text}`)
    })
    // любой набор плиток с ловушкой: лишняя, две сразу, ловушка и пропуск — не «Всё верно»; «тоже подходит» — не поправляем
    const fits = fitsOf(q).filter((f) => f.every((w) => plain(...ask.words).includes(w)))
    for (const f of fits) if (see(f).kind === 'fix') problems.push(`подходящий ответ поправлен: ${f.join(' ')}`)
    const tiles = ask.words, wrong = plain(...(q.traps ?? [])).filter((w) => !fine.includes(w))
    if (tiles.length < 11) for (let bits = 1; bits < 1 << tiles.length; bits++) {
      const w = plain(...tiles.filter((_, i) => bits >> i & 1))
      if (w.length < 2 || !w.some((x) => wrong.includes(x) && !right.some((r) => r.includes(x))) || [...right, ...fits].some((x) => key(x) === key(w))) continue
      if (see(w).kind === 'ok') problems.push(`ловушка засчитана: ${w.join(' ')}`)
    }
  }
  return [...new Set(problems)]
}
