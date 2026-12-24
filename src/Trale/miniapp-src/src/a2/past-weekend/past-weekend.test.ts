// Проверки модуля «Выходные»: план уроков, копилка, записи и главное — весь грузинский взят из таблицы материала.
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./past-weekend.css', () => ({}))

// исходники модуля как текст и список записей — через Vite, без node:fs
const SRC = import.meta.glob(['./*.ts', './*.css', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/past-weekend/*.m4a'))
const CITY = import.meta.glob('../../city/engine.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// части слов, которые мультики показывают отдельно (хвостики и приставки из таблицы и раздела 7.3 плана),
// и слова прошлых модулей, на которые мультик ссылается («ты уже видел თ»)
const PARTS = ['თ', 'ნენ', 'ა', 'ვ', 'მო', 'წა', 'იყავი', 'ს'] // ს — пометка «у ვუყურე вещь всегда с ს»
const KNOWN = ['მომეცით', 'წამიყვანეთ']

describe('past-weekend', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, {
      adds: ADDS, material: rows,
      hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`),
    })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS).toHaveLength(15)
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS, ...KNOWN])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(6)
    for (const [f, src] of Object.entries(SRC)) {
      // одиночные буквы в scene.ts — рисунок башни с алфавитом в Батуми, не слова
      for (const w of src.match(KA) ?? []) if (!ok.has(w) && !(f.endsWith('scene.ts') && w.length === 1)) bad.push(`${f}: ${w}`)
    }
    expect([...new Set(bad)]).toEqual([])
  })

  it('слова прошлых модулей в мультиках есть в их данных', () => {
    const city = Object.values(CITY).join('')
    for (const w of KNOWN) expect(city.includes(w), w).toBe(true)
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
