// Проверки модуля «Сделай, пожалуйста»: план уроков, копилка, записи и главное — весь грузинский взят из таблицы материала.
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./plans-requests.css', () => ({}))

// исходники модуля как текст и список записей — через Vite, без node:fs
const SRC = import.meta.glob(['./*.ts', './*.css', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/plans-requests/*.m4a'))
const KA = /[ა-ჿ]+/g
const M = material as { plan: { ka: string }[]; repo: { ka: string }[] }
const rows = [...M.plan, ...M.repo].map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые мультики показывают отдельно (раздел 9.3 плана: მო — сюда, წა — прочь, хвостик თ, ს у ყავას)
const PARTS = ['თ', 'მო', 'წა', 'ს']

describe('plans-requests', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, {
      adds: ADDS, material: rows,
      hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`),
    })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS).toEqual([3, 3, 4, 3, 2, 3, 4, 4, 4, 3, 4, 4, 4, 0, 0])
    // новые механики стоят в уроках и отданы наружу под именами из плана
    const mechs = r.lessons.flatMap((l) => l.mechs)
    expect(mechs.filter((m) => m === 'doLevel').length).toBeGreaterThanOrEqual(12)
    expect(mechs.filter((m) => m === 'queueLevel').length).toBeGreaterThanOrEqual(7)
    const { MECHANICS, RECALL, GOALS } = await import('./mechanics')
    expect(Object.keys(MECHANICS)).toEqual(['doLevel', 'queueLevel'])
    expect(Object.keys(RECALL).length).toBeGreaterThanOrEqual(2)
    // у каждой цели очереди верная очередь собрана из слов модуля
    for (const g of Object.values(GOALS) as { sol: string[]; traps: string[] }[]) for (const k of [...g.sol, ...g.traps]) expect(DATA.WORDS[k], k).toBeTruthy()
  }, 60_000) // первая загрузка движка на занятой машине не укладывается в 5 с

  it('каждая просьба кухни озвучена и переведена', async () => {
    const { DATA, ASKS, askKey } = await import('./data')
    for (const [a, p] of ASKS) { const k = askKey(a, p); expect(DATA.PHRASES[k]?.ka, k).toBeTruthy(); expect(DATA.AUDIO[k], k).toBeTruthy() }
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(6)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
