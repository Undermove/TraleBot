// Проверки модуля «В детстве»: план уроков, копилка, записи, истории, «Пишу сам» и главное — весь грузинский
// взят из таблицы материала (17.1 плана B1, material.json рядом).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'
import pastYesterday from '../../a2/past-yesterday/material.json'

vi.mock('./before-child.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/before-child/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/before-child/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые мультики и разбор показывают отдельно: хвосты დი / და / თ / ოდი, ვ, «кто» в начале (მი, გი, უ),
// буквы, которые меняет мультик (ს, ი, ა), окончание -ში в чек-листе
const PARTS = ['დი', 'და', 'დით', 'დათ', 'ბ', 'თ', 'ოდი', 'ვ', 'მი', 'გი', 'უ', 'ს', 'ი', 'ა', 'ვარ', 'ში']
// слова прошлых модулей (их записи и данные): ответы финала «Вчера» и «Дома и адреса»
const KNOWN = ['გუშინ', 'სად', 'იყავი', 'სახლში', 'სახლი', 'ვარ', 'რა', 'იყიდე', 'პური', 'ვიყიდე', 'პურს', 'ვყიდულობ', 'ცხოვრობ', 'ბათუმი', 'წავედი']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()

describe('before-child', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: [...rows, ...(pastYesterday as { rows: { ka: string }[] }).rows.map((r) => r.ka)], hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(34)
  })

  it('каждая фраза данных есть в материале целиком (без знаков в конце)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm))
    // части предложений ✔¹ «ადრე ვსწავლობდი, ახლა ვმუშაობ» и «… ახლა ნაკლებს ვკითხულობ» — половинки целого из материала
    const halves = new Set(rows.flatMap((r) => r.split(', ').map(norm)))
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].filter((w) => !String(w.a ?? '').includes(':')).map((w) => norm(w.ka)).filter((s) => !known.has(s) && !halves.has(s))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS, ...KNOWN])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(8)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('велосипеда в модуле нет', () => {
    for (const src of Object.values(SRC)) expect(src.includes('ველოსიპედი')).toBe(false)
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(6)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'before-child' })).toEqual([])
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'bc-test', words: {} })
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
