// Проверки модуля «Наш двор»: план уроков, копилка, записи, истории, «Пишу сам», раунды игр — и главное: весь
// грузинский взят из таблицы проверки (material.json — её снимок).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./plans-yard.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const FILES = Object.keys(import.meta.glob('/public/audio/plans-yard/*'))
const KA = /[ა-ჿ]+/g
const M = material as { plan: { ka: string; status: string }[]; repo: { ka: string }[] }
const rows = [...M.plan, ...M.repo].map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// кусочки, которые игры и мультики показывают отдельно: хвостики и основы без хвостика
const PARTS = ['ო', 'ი', 'ა', 'ე', 'ს', 'ის', 'ად', 'კენ', 'ზე', 'ჰ', 'მეგობარ', 'მეზობელ', 'ექიმ', 'მასწავლებელ', 'ბავშვებ', 'ბიჭ', 'კაც', 'მძღოლ', 'მგლ']

describe('plans-yard', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => FILES.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(52)
    const mechs = r.lessons.flatMap((l) => l.mechs)
    for (const [m, n] of [['callLevel', 6], ['hideLevel', 6], ['thisThatLevel', 3], ['storyListen', 3], ['writeLevel', 2]] as const) expect(mechs.filter((x) => x === m).length, m).toBeGreaterThanOrEqual(n)
    const { MECHANICS, RECALL } = await import('./mechanics')
    expect(Object.keys(MECHANICS)).toEqual(['callLevel', 'hideLevel', 'thisThatLevel'])
    expect(Object.keys(RECALL)).toEqual(['callOne', 'hideOne', 'caseOne'])
  }, 60_000)

  it('истории: реплики, кадры, вопросы, записи; каждая реплика — строка материала', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'plans-yard' })).toEqual([])
    const norm = (s: string) => s.replace(/[.!?,]/g, '').trim()
    const whole = new Set(rows.map(norm))
    for (const st of STORIES) for (const l of st.lines) expect(whole.has(norm(l.ka)), `${st.id}: ${l.ka}`).toBe(true)
    for (const byLevel of Object.values(STORY_QS)) for (const qs of Object.values(byLevel)) for (const q of qs!) if (q.icons) { expect(q.icons.every(Boolean), q.ask).toBe(true); expect(new Set(q.icons).size, q.ask).toBe(q.icons.length) }
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const ok = new Set([...words, ...PARTS]), bad: string[] = []
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!ok.has(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('у каждого слова своя картинка', async () => {
    const { DATA } = await import('./data'), { ART } = await import('./art')
    const ics = Object.values(DATA.WORDS).map((w) => w.ic!)
    for (const i of ics) expect(ART[i], i).toBeTruthy()
    expect(new Set(ics.map((i) => ART[i])).size).toBe(ics.length)
  })

  it('соседи: собранное обращение — ровно фраза из данных', async () => {
    const { NEIGHBORS } = await import('./people'), { DATA } = await import('./data')
    for (const [id, n] of Object.entries(NEIGHBORS)) {
      const said = n.pre ? `${n.pre} ${n.stem}` : n.stem + n.end
      expect((DATA.WORDS[n.key] ?? DATA.PHRASES[n.key]).ka.replace(/[!,]/g, ''), id).toBe(said)
    }
  })

  it('двор пряток: все места и цели помещаются в поле на любом экране', async () => {
    const { layoutOf } = await import('./scene')
    for (const [W, H] of [[362, 520], [362, 420], [332, 380], [292, 420], [700, 520], [362, 250]]) {
      const L = layoutOf(W, H)
      for (const [k, p] of Object.entries(L.spots)) { const [x, y] = L.px(p.x, p.y); expect(x > 0 && x < W && y - 30 * p.k * L.s > -4 && y <= H, `${W}×${H} ${k}: ${x},${y}`).toBe(true) }
      for (const [k, p] of Object.entries(L.targets)) { const [x, y] = L.px(p.x, p.y); expect(x > 0 && x < W && y > 0 && y < H, `${W}×${H} ${k}`).toBe(true) }
      // места не налезают друг на друга: в палец
      const pts = Object.entries(L.spots).map(([k, p]) => [k, ...L.px(p.x, p.y - 18 * p.k)] as [string, number, number])
      for (const [a, ax, ay] of pts) for (const [c, cx, cy] of pts) if (a < c) expect(Math.hypot(ax - cx, ay - cy), `${W}×${H}: ${a} и ${c}`).toBeGreaterThan(24)
    }
  })

  it('«Пишу сам» и разговор: образцы проходят, ловушки поправлены, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES, WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
