// Проверки модуля «Дом и адрес»: план уроков, копилка, записи и главное — весь грузинский взят из таблицы материала.
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./city-home.css', () => ({}))

// исходники модуля как текст и список записей — через Vite, без node:fs
const SRC = import.meta.glob(['./*.ts', './*.css', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/city-home/*.m4a'))
const KA = /[ა-ჿ]+/g
const M = material as { plan: { ka: string }[]; repo: { ka: string }[] }
const rows = [...M.plan, ...M.repo].map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки слов, которые мультики показывают отдельно (раздел 12.3 плана: хвостики ზე и ში, буква ი, ე, ო, ა),
// и буквы в кружках переписки (домофон, курьер, гости)
const PARTS = ['ზე', 'ში', 'ი', 'ე', 'ო', 'ა', 'ბ', 'კ', 'გ']

describe('city-home', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, {
      adds: ADDS, material: rows,
      hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`),
    })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS).toEqual([3, 3, 3, 4, 2, 4, 4, 3, 3, 4, 4, 3, 3, 3, 0])
    // новые механики стоят в уроках и отданы наружу под именами из плана
    const mechs = r.lessons.flatMap((l) => l.mechs)
    expect(mechs.filter((m) => m === 'furnishLevel').length).toBeGreaterThanOrEqual(7)
    expect(mechs.filter((m) => m === 'addressLevel').length).toBeGreaterThanOrEqual(7)
    const { MECHANICS, RECALL } = await import('./mechanics')
    expect(Object.keys(MECHANICS)).toEqual(['furnishLevel', 'addressLevel'])
    expect(Object.keys(RECALL)).toEqual(['furnishOne', 'addressOne'])
  }, 60_000) // первая загрузка движка на занятой машине не укладывается в 5 с

  it('каждая просьба квартиры и каждый адрес озвучены и переведены', async () => {
    const { DATA, FURNISH, APTS, FLOOR, furnishKey, addrKey, floorOf } = await import('./data')
    for (const a of FURNISH) { const k = furnishKey(a); expect(DATA.AUDIO[k] ?? DATA.WORDS[k]?.ka, k).toBeTruthy() }
    for (const apt of APTS) for (const mode of ['apt', 'both'] as const) { const k = addrKey({ apt, floor: floorOf(apt) }, mode); expect(DATA.PHRASES[k]?.ka, k).toBeTruthy() }
    for (const k of Object.values(FLOOR)) expect(DATA.WORDS[k]?.ka, k).toBeTruthy()
    // четвёртый этаж не звучит: «на четвёртом этаже» целиком в источниках не найдено
    expect(APTS.some((a) => floorOf(a) === 4)).toBe(false)
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS])
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(8)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
