import { describe, expect, it } from 'vitest'
import { computeCourse, LEVELS, lessonsWord } from './levels'
import type { ModuleDto } from '../types'

const mod = (id: string, n: number): ModuleDto => ({ id, title: id, emoji: '', description: '', lessons: Array.from({ length: n }, (_, i) => ({ id: i + 1, title: '', short: '', theory: { title: '', goal: '', blocks: [] } })) } as unknown as ModuleDto)
const all = LEVELS.flatMap((l) => l.steps.flatMap((s) => s.ids)).map((id) => mod(id, 3))
const full = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, [1, 2, 3]]))

describe('computeCourse', () => {
  it('новичок: ранга нет, сейчас «Читаю», продолжаем алфавит', () => {
    const c = computeCourse(all, {})
    expect(c.rank).toBeNull()
    expect(c.current?.def.code).toBe('A1.1')
    expect(c.nextModuleId).toBe('alphabet-progressive')
  })

  it('алфавит пройден, знакомство начато: ранг A1.1, сейчас A1.2, продолжаем начатое', () => {
    const c = computeCourse(all, { ...full(['alphabet-progressive']), numbers: [1], intro: [1, 2] })
    expect(c.rank?.code).toBe('A1.1')
    expect(c.current?.def.code).toBe('A1.2')
    expect(c.nextModuleId).toBe('intro')
    expect(c.levels[0].done).toBe(3 + 1 + 2)
  })

  it('все ступени A1 пройдены: ранг — уровень A1', () => {
    const c = computeCourse(all, full(LEVELS[0].steps.flatMap((s) => s.ids)))
    expect(c.levels[0].achieved).toBe(true)
    expect(c.rank?.code).toBe('A1')
    expect(c.current?.def.code).toBe('A2.1')
  })

  it('ранг идёт подряд с начала: пройденный «Город» без алфавита ранга не даёт', () => {
    const c = computeCourse(all, full(LEVELS[1].steps[0].ids))
    expect(c.rank).toBeNull()
  })

  it('модулей, которых нет в каталоге, не считаем; пустая ступень — «скоро»', () => {
    const c = computeCourse([mod('alphabet-progressive', 31)], {})
    expect(c.levels[0].total).toBe(31)
    expect(c.levels[2].steps[3].status).toBe('soon')
  })

  it('уроки сверх каталога и чужие id не ломают счёт', () => {
    const c = computeCourse([mod('numbers', 2)], { numbers: [1, 2, 7, 9] })
    const s = c.levels[0].steps[1]
    expect(s.done).toBe(2)
    expect(s.status).toBe('done')
  })

  it('склонение «урок»', () => {
    expect([1, 2, 5, 11, 21, 22].map(lessonsWord)).toEqual(['1 урок', '2 урока', '5 уроков', '11 уроков', '21 урок', '22 урока'])
  })
})
