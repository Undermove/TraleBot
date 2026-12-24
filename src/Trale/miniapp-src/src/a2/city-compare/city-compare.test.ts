// Проверки модуля «Что лучше?»: план уроков, копилка, записи, истории, весы и башня — и главное: весь грузинский
// взят из таблицы материала (material.json — снимок раздела 8 плана).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./city-compare.css', () => ({}))

// исходники модуля как текст и список записей — через Vite, без node:fs
const SRC = import.meta.glob(['./*.ts', './*.css', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const FILES = Object.keys(import.meta.glob('/public/audio/city-compare/*'))
const KA = /[ა-ჿ]+/g
const M = material as { plan: { ka: string; status: string }[]; repo: { ka: string }[] }
const rows = [...M.plan, ...M.repo].map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки, которые мультики и весы показывают отдельно: хвостики ზე и ში, буквы ს и ი; буквы в кружках переписки
const PARTS = ['ზე', 'ში', 'ს', 'ი', 'კ']

describe('city-compare', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, {
      adds: ADDS, material: rows,
      hasClip: (d, id) => FILES.includes(`/public/audio/${d}/${id}.m4a`),
    })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(43)
    const mechs = r.lessons.flatMap((l) => l.mechs)
    expect(mechs.filter((m) => m === 'scaleLevel').length).toBeGreaterThanOrEqual(8)
    expect(mechs.filter((m) => m === 'towerLevel').length).toBeGreaterThanOrEqual(8)
    const { MECHANICS, RECALL } = await import('./mechanics')
    expect(Object.keys(MECHANICS)).toEqual(['scaleLevel', 'towerLevel'])
    expect(Object.keys(RECALL)).toEqual(['scaleOne', 'towerOne'])
  }, 60_000)

  it('истории: реплики, кадры, вопросы, записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'city-compare' })).toEqual([])
    // каждая реплика — целая строка материала (с точностью до знаков препинания)
    const norm = (s: string) => s.replace(/[.!?,]/g, '').trim()
    const whole = new Set(rows.map(norm))
    for (const st of STORIES) for (const l of st.lines) {
      const parts = l.ka.split(/(?<=[.!?])\s+/).map(norm)
      expect(parts.every((p) => whole.has(p)) || whole.has(norm(l.ka)), `${st.id}: ${l.ka}`).toBe(true)
    }
  })

  it('весы: на поддоне одна верная вещь, цены разные; фразы «чем» — правда', async () => {
    const { trayFor, rightOf } = await import('./mechanics')
    const { PRICE, THAN } = await import('./data')
    for (const base of Object.keys(PRICE)) for (const ask of ['dz', 'ia'] as const) {
      const tray = trayFor({ base, ask })
      if (!rightOf({ base, ask })) continue // самое дорогое (дешёвое) в основу для этого вопроса не ставим
      const good = tray.filter((k) => (ask === 'dz' ? PRICE[k] > PRICE[base] : PRICE[k] < PRICE[base]))
      expect(good, `${base} ${ask}`).toHaveLength(1)
      expect(tray.every((k) => PRICE[k] !== PRICE[base])).toBe(true)
    }
    for (const [k, t] of Object.entries(THAN)) expect(t.rel === 'dz' ? PRICE[t.a] > PRICE[t.b] : PRICE[t.a] < PRICE[t.b], k).toBe(true)
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(9)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('склеенные по образцу фразы помечены в материале', () => {
    const glued = M.plan.filter((r) => r.status === '⚑п').map((r) => r.ka)
    expect(glued).toEqual(expect.arrayContaining(['ყავა უფრო ძვირია ჩაიზე', 'მე შენზე მაღალი ვარ', 'ჩაი უფრო მომწონს', 'ბათუმი უფრო პატარაა თბილისზე']))
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
