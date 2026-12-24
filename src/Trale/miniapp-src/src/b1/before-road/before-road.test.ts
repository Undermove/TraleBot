// Проверки модуля «Дорога»: план уроков, копилка, записи, истории, маршруты, «Пишу сам» и главное — весь грузинский
// взят из таблицы материала (17.3 плана B1 с «Проверкой 20.12», material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./before-road.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/before-road/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/before-road/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые показывают поезд, мультики и разбор: приставки (ა, ჩა, შე, გა, გადა, მი, მო, ჩამო),
// хвосты (ვდიოდი, დიოდი, ვედი, ედი, იდა, ოდი, ვარ), вставка მოვ и окончания -ში, -ზე в чек-листе
const PARTS = ['ა', 'ჩა', 'შე', 'გა', 'გადა', 'მი', 'მო', 'ვდიოდი', 'დიოდი', 'ვედი', 'ედი', 'იდა', 'ვიდა', 'ოდი', 'ვარ', 'მოვ', 'ჩამო', 'დიოდა', 'ში', 'ზე']
// слова прошлых модулей (их записи и данные): «Батуми» из «По городу», вопрос финала «Туда и обратно»
const KNOWN = ['ბათუმი']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('before-road', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
  })

  it('каждая фраза данных есть в материале целиком (без знаков в конце)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm))
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].filter((w) => !String(w.a ?? '').includes(':')).map((w) => norm(w.ka)).filter((s) => !known.has(s))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS, ...KNOWN])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(10)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('не берём გცხელა; წამოვედი — «ушёл, уехал оттуда»', () => {
    for (const src of Object.values(SRC)) expect(src.includes('გცხელა')).toBe(false)
    const row = (material as { rows: { ka: string; ru: string }[] }).rows.find((r) => r.ka === 'წამოვედი')
    expect(row?.ru).toMatch(/оттуда/)
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(6)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'before-road' })).toEqual([])
    // каждая часть: история на своих ступенях (I — 1–2, II — 3–4, III — 5)
    expect(Object.keys(STORY_QS.morning)).toEqual(['1'])
    expect(Object.keys(STORY_QS.stop)).toEqual(['2'])
    expect(Object.keys(STORY_QS.mount)).toEqual(['3'])
    expect(Object.keys(STORY_QS.batumi)).toEqual(['4'])
    expect(Object.keys(STORY_QS.back)).toEqual(['5'])
  })

  it('маршруты: голосовые записаны, каждая точка — фраза модуля', async () => {
    const { ROUTES, POINTS } = await import('./rail')
    const { DATA } = await import('./data')
    for (const r of Object.values(ROUTES)) {
      for (const f of [`story-${r.id}.m4a`, `story-${r.id}.json`]) expect(FILES).toContain(`/public/audio/before-road/${f}`)
      for (const l of r.lines) { expect(DATA.WORDS[l.key]).toBeTruthy(); expect(POINTS[l.to]).toBeTruthy() }
      // соседние точки разные: ведёшь всегда в новое место
      r.lines.forEach((l, i) => expect(l.to).not.toBe(i ? r.lines[i - 1].to : 'home'))
    }
  })

  it('поезд: у каждой приставки есть слово, у места — фраза', async () => {
    const { FORMS, CTX, CTX_HE, PRE } = await import('./rail')
    const { DATA } = await import('./data')
    for (const who of Object.values(FORMS)) for (const t of Object.values(who)) for (const [p, k] of Object.entries(t)) {
      expect(DATA.WORDS[k!], k).toBeTruthy()
      expect(DATA.WORDS[k!].ka.startsWith(PRE[p as keyof typeof PRE].ka), k).toBe(true)
    }
    for (const ctx of [CTX, CTX_HE]) for (const [p, ks] of Object.entries(ctx)) for (const k of ks!) expect(DATA.WORDS[k].ka.split(' ').some((w) => w.startsWith(PRE[p as keyof typeof PRE].ka) && /(ედი|იდა)$/.test(w)), k).toBe(true)
  })

  it('картинки: у каждого слова и вопроса историй есть рисунок', async () => {
    const { DATA } = await import('./data')
    const { ART } = await import('./art')
    const { BASE_ICONS } = await import('../../lessonkit/icons')
    const { STORY_QS } = await import('./stories')
    const has = (k: string) => !!(ART[k] ?? BASE_ICONS[k])
    const miss = Object.entries(DATA.WORDS).filter(([, w]) => w.ic && !has(String(w.ic))).map(([k, w]) => `${k}: ${w.ic}`)
    for (const lv of Object.values(STORY_QS)) for (const qs of Object.values(lv)) for (const q of qs ?? []) for (const ic of q.icons ?? []) if (!String(ic).startsWith('<svg')) miss.push(`вопрос «${q.ask}»: нет картинки`)
    expect(miss).toEqual([])
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'br-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const cards = kit.review(o.rules.sample!.join('\n'), o.rules)
      expect(cards.map((c) => c.textContent).join(' ')).not.toMatch(/→|исправ/)
    }
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
