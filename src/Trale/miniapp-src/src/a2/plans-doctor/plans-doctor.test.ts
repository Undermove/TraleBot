// @vitest-environment jsdom
// Проверки модуля «Врач и срочное»: уроки собраны по правилам, весь грузинский — из снимка таблицы плана.
import { describe, expect, it } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { checkModule, georgianOf, checkTalk } from '../../lessonkit/testkit'
import engine, { ADDS } from './engine'
import { COMPOSED, DATA, PARTS } from './data'
import { MECHANICS, RECALL } from './mechanics'
import { __zonesAt } from './scene'
import material from './material.json'

const rows = [...(material as any).plan, ...(material as any).repo] as { ka: string }[]
const MATERIAL = rows.map((r) => r.ka)
const here = 'src/a2/plans-doctor'
const join = (a: string, b: string) => `${a}/${b}`
const KA = /[ა-ჿ]+/g

describe('plans-doctor', () => {
  it('15 уроков собраны по правилам набора', () => {
    const r = checkModule(engine, DATA, { adds: ADDS, material: MATERIAL, hasClip: (d: string, id: string) => existsSync(`public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(48)
  })

  it('каждая грузинская строка данных — целиком из таблицы плана или из списка составных', () => {
    const known = new Set([...MATERIAL, ...COMPOSED])
    const strip = (s: string) => s.replace(/[!?.]+$/, '')
    const bare = new Set([...known].map(strip))
    const bad = georgianOf(DATA).filter((s) => !known.has(s) && !bare.has(strip(s)))
    expect(bad).toEqual([])
  })

  it('составные строки — только «часть тела + მტკივა / სტკივა» из слов таблицы', () => {
    const words = new Set(MATERIAL.flatMap((m) => m.match(KA) ?? []))
    for (const c of COMPOSED) for (const w of c.match(KA) ?? []) expect(words.has(w), `${c}: ${w}`).toBe(true)
  })

  it('в исходниках модуля нет грузинских слов мимо таблицы плана', () => {
    const words = new Set(MATERIAL.flatMap((m) => m.match(KA) ?? []))
    const bad: string[] = []
    for (const f of (readdirSync(here) as string[]).filter((f) => /\.(ts|css)$/.test(f) && !f.endsWith('.test.ts'))) {
      for (const w of readFileSync(join(here, f), 'utf8').match(KA) ?? []) if (w.length > 1 && !words.has(w)) bad.push(`${f}: ${w}`)
    }
    expect([...new Set(bad)]).toEqual([])
  })

  it('нет фраз про языки (урок 13 — про «ещё раз, помедленнее»)', () => {
    const all = (readdirSync(here) as string[]).map((f) => readFileSync(join(here, f), 'utf8')).join('\n')
    const stop = MATERIAL.filter((m) => /რუსულად|ქართულად/.test(m))
    expect(/რუსულად|ქართულად/.test((readdirSync(here) as string[]).filter((f) => !f.endsWith('.json') && !f.endsWith('.test.ts')).map((f) => readFileSync(join(here, f), 'utf8')).join('\n'))).toBe(false)
    expect(all.length).toBeGreaterThan(0); void stop
  })

  it('механики и раунды повторения названы как в плане', () => {
    expect(Object.keys(MECHANICS).sort()).toEqual(['careLevel', 'pillboxLevel'])
    expect(Object.keys(RECALL).length).toBeGreaterThan(0)
  })

  it('кукла: спина видна только сзади, лицо — только спереди', () => {
    const vis = (y: number) => Object.entries(__zonesAt(y)).filter(([, z]) => z.vis).map(([p]) => p)
    const front = vis(0), back = vis(Math.PI)
    expect(front).not.toContain('zurgi'); expect(back).toContain('zurgi')
    for (const p of ['tvali', 'kbili', 'qeli', 'mutseli']) { expect(front).toContain(p); expect(back).not.toContain(p) }
    for (const p of PARTS) expect([...front, ...back]).toContain(p)
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
