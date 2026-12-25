// Проверки модуля «Вчера»: план уроков (разминка первой, механики не повторяются подряд), копилка,
// записи и — главное — что весь грузинский модуля взят из таблицы материала плана или из файлов репозитория.
import { describe, expect, it } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, readFileSync } from 'node:fs'
import engine from './engine'
import { DATA } from './data'
import { META } from './meta'
import { MECHANICS, RECALL, TOWN } from './mechanics'
import { PAINT_ORDER, paintedAt, route } from './scene'
import { checkModule, lessonsOf, checkTalk } from '../../lessonkit/testkit'
import material from './material.json'

const KA = /[ა-ჿ]+/g
// ი — буква в мультиках «ს станет ი» (ხაჭაპურს → ხაჭაპური), не слово
const known = new Set<string>([...[...material.rows, ...material.repo].flatMap((r) => r.ka.match(KA) ?? []), 'ი'])
const ADDS = [3, 3, 2, 2, 3, 3, 4, 4, 3, 2, 3, 4, 4, 0, 0]
const clip = (dir: string, id: string) => existsSync(`public/audio/${dir}/${id}.m4a`)

describe('past-yesterday «Вчера»', () => {
  it('15 уроков: разминка первой, соседние шаги — разные механики, чужие механики на месте', () => {
    const r = checkModule(engine, DATA, { adds: ADDS, material: [...material.rows, ...material.repo].map((x) => x.ka), hasClip: clip })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(META.lessons).toBe(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(40)
    expect(r.lessons[14].custom).toBe(true)
    // новые механики стоят там, где их ждёт план
    const at = (m: string) => r.lessons.filter((l) => l.mechs.includes(m)).map((l) => l.n)
    expect(at('trailLevel')).toEqual([1, 2, 4, 5, 10, 14])
    expect(at('stampLevel')).toEqual([7, 8, 9, 10, 11, 12, 13])
    expect(at('episode')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 13])
    // в каждом уроке не меньше пяти шагов
    for (const l of r.lessons.slice(0, 14)) expect(l.mechs.length, `урок ${l.n}`).toBeGreaterThanOrEqual(5)
  })

  it('весь грузинский в файлах модуля — из material.json (таблица плана и файлы репозитория)', () => {
    const bad: string[] = []
    for (const f of ['data.ts', 'engine.ts', 'mechanics.ts', 'art.ts', 'scene.ts']) {
      const src: string = readFileSync(`src/a2/past-yesterday/${f}`, 'utf8')
      for (const t of src.match(KA) ?? []) if (!known.has(t)) bad.push(`${f}: ${t}`)
    }
    expect([...new Set(bad)]).toEqual([])
    // три прежних модуля убраны из курса 25.12.2026: их файлы остались в истории git
    const removed = /Lessons\/Georgian(Cases|Postpositions|PronounDeclension)\//
    for (const r of material.repo) if (!removed.test(r.source)) expect(existsSync(`../../../${r.source}`), r.source).toBe(true)
  })

  it('чужие записи, на которые ссылаются слова модуля, лежат на диске', () => {
    const DIR: Record<string, string> = { md: 'myday' }
    const miss: string[] = []
    const check = (a: unknown) => { if (typeof a !== 'string' || !a.includes(':')) return; const [m, id] = a.split(':'); if (!clip(DIR[m] ?? m, id)) miss.push(a) }
    for (const w of Object.values(DATA.WORDS) as Record<string, unknown>[]) { check(w.a); check(w.nowA) }
    for (const s of readFileSync('src/a2/past-yesterday/engine.ts', 'utf8').match(/'(?:city|md):[a-z_0-9]+'/gi) ?? []) check(s.slice(1, -1))
    expect(miss).toEqual([])
  })

  it('механики экспортированы под именами плана, есть раунды для случайного повторения', () => {
    expect(Object.keys(MECHANICS).sort()).toEqual(['stampLevel', 'trailLevel'])
    expect(Object.keys(RECALL).sort()).toEqual(['stamp', 'trail'])
  })

  it('строки листка: у каждой есть «как было», печать и слово на печати совпадает с концом новой фразы', () => {
    for (const [k, w] of Object.entries(DATA.WORDS) as [string, Record<string, string>][]) {
      if (!w.now) continue
      expect(w.nowRu, k).toBeTruthy()
      const st = DATA.WORDS[w.stamp ?? k] as Record<string, string>
      expect(st, k).toBeTruthy()
      expect(w.ka.replace('?', '').split(' ').pop(), k).toBe(st.ka.replace('?', '').split(' ').pop())
    }
  })

  it('сцена: дом в центре, кварталы красятся по одному, путь идёт по тротуарам', () => {
    expect(TOWN).toHaveLength(9)
    expect(TOWN[4]).toBe('home')
    expect([...PAINT_ORDER].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
    expect(paintedAt(0)).toEqual([])
    expect(paintedAt(1)).toEqual([4])
    expect(paintedAt(14)).toHaveLength(9)
    expect(route(4, 4)).toHaveLength(1)
    expect(route(3, 5)).toHaveLength(2)
    const r = route(4, 0)
    expect(r).toHaveLength(4)
    for (let i = 1; i < r.length; i++) expect(r[i][0] === r[i - 1][0] || r[i][1] === r[i - 1][1]).toBe(true)
  })

  it('без терминов и запрещённого в текстах для ученика', () => {
    const src = ['data.ts', 'engine.ts', 'mechanics.ts'].map((f) => readFileSync(`src/a2/past-yesterday/${f}`, 'utf8')).join('\n')
    const text = src.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')
    for (const w of ['аорист', 'эргатив', 'преверб', 'номинатив', 'датив', 'Oswald', 'мини-аб']) expect(text.toLowerCase().includes(w.toLowerCase()), w).toBe(false)
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
