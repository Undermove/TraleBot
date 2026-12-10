// Проверки данных модуля для vitest (раздел 4.4 плана, пункт 1). Вызывать из a2/<id>/<id>.test.ts:
//   const r = checkModule(engine, DATA, { material })   →   expect(r.problems).toEqual([])
import type { GameEngine, LessonCtx, LessonDef, ModuleData } from './types'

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
