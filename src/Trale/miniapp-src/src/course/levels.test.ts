import { describe, expect, it } from 'vitest'
import { computeCourse, LEVELS, lessonsWord } from './levels'
import type { ModuleDto } from '../types'
import { COURSE_LINE, modulesBeforeExam } from '../coursemap/line'

const mod = (id: string, n: number): ModuleDto => ({ id, title: id, emoji: '', description: '', lessons: Array.from({ length: n }, (_, i) => ({ id: i + 1, title: '', short: '', theory: { title: '', goal: '', blocks: [] } })) } as unknown as ModuleDto)
const all = LEVELS.flatMap((l) => l.steps.flatMap((s) => [...s.ids, ...(s.old ?? [])])).map((id) => mod(id, 3))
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
    expect(c.levels[1].steps[0].status).toBe('done')
    expect(c.rank).toBeNull()
  })

  it('модулей, которых нет в каталоге, не считаем; пустая ступень — «скоро»', () => {
    const c = computeCourse([mod('alphabet-progressive', 31)], {})
    expect(c.levels[0].total).toBe(31)
    expect(c.levels[3].steps[1].status).toBe('soon')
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

// Экзамен «Рубеж A1» и карта курса уже на проде — экран уровней обязан показывать ту же границу.
describe('граница A1 — как у экзамена и карты', () => {
  const EXAM_A1 = ['alphabet-progressive', 'intro', 'numbers', 'my-day']

  it('уровни и ступени — те же, что станции и арки карты', () => {
    const fromMap: { code: string; steps: { title: string; main: string[]; old: string[] }[] }[] = []
    let steps: { title: string; main: string[]; old: string[] }[] = []
    for (const d of COURSE_LINE) {
      if ('exam' in d) { fromMap.push({ code: d.exam, steps }); steps = [] } else steps.push({ title: d.title, main: d.main, old: [...d.old].sort() })
    }
    expect(steps).toEqual([])
    expect(LEVELS.map((l) => ({ code: l.code, steps: l.steps.map((s) => ({ title: s.title, main: s.ids, old: [...(s.old ?? [])].sort() })) }))).toEqual(fromMap)
    for (const l of LEVELS) expect(l.steps.map((s) => s.code)).toEqual(l.steps.map((_, i) => `${l.code}.${i + 1}`))
  })

  it('A1 — «Читаю», «Знакомлюсь», «Мой день»; в счёт идут ровно четыре модуля экзамена', () => {
    expect(LEVELS[0].steps.map((s) => s.title)).toEqual(['Читаю', 'Знакомлюсь', 'Мой день'])
    expect(LEVELS[0].steps.flatMap((s) => s.ids)).toEqual(EXAM_A1)
    expect(modulesBeforeExam('A1')).toEqual(EXAM_A1)
    const c = computeCourse(all, {})
    expect(c.levels[0].total).toBe(4 * 3)
    expect(c.levels[0].steps.flatMap((s) => s.modules.filter((m) => m.counted).map((m) => m.module.id))).toEqual(EXAM_A1)
  })

  it('«Город» — первая ступень A2: «По городу» и «Кафе и рынок» свои, прежние темы рядом и открыты', () => {
    const city = LEVELS[1].steps[0]
    expect(city.code).toBe('A2.1')
    expect(city.ids).toEqual(['city', 'city-food'])
    const st = computeCourse(all, {}).levels[1].steps[0]
    expect(st.total).toBe(2 * 3)
    expect(st.modules.filter((m) => !m.counted).map((m) => m.module.id)).toEqual(['taxi', 'cafe', 'shopping', 'postpositions', 'cases', 'adjectives'])
  })

  it('четыре модуля пройдены, прежние «Местоимения» и «Настоящее время» нет — уровень A1 всё равно есть', () => {
    const c = computeCourse(all, full(EXAM_A1))
    expect(c.levels[0].achieved).toBe(true)
    expect(c.rank?.code).toBe('A1')
    expect(c.current?.def.code).toBe('A2.1')
    expect(c.nextModuleId).toBe('city')
    // прежние модули никуда не делись
    expect(c.levels[0].steps[1].modules.map((m) => m.module.id)).toEqual(['intro', 'numbers', 'pronouns'])
  })

  it('сданный рубеж A1 закрывает четыре модуля «по рубежу»: ступени и уровень A1 пройдены без единого урока', () => {
    const c = computeCourse(all, { intro: [1] }, { A1: '2026-12-09T10:00:00Z' })
    expect(c.levels[0].achieved).toBe(true)
    expect(c.levels[0].done).toBe(c.levels[0].total)
    expect(c.levels[0].steps.every((s) => s.status === 'done')).toBe(true)
    expect(c.levels[0].steps.flatMap((s) => s.modules.filter((m) => m.byExam).map((m) => m.module.id))).toEqual(EXAM_A1)
    expect(c.rank?.code).toBe('A1')
    expect(c.current?.def.code).toBe('A2.1')
    // дальше рубежа он ничего не закрывает
    expect(c.levels[1].done).toBe(0)
    expect(c.levels[0].steps[1].modules.find((m) => m.module.id === 'pronouns')).toMatchObject({ done: 0, byExam: false })
  })

  // Модули A2.2 и A2.3 вписаны в ступени заранее: пока их нет в каталоге, ступень считается по прежним модулям.
  const A2_NEW = [...LEVELS[1].steps[1].ids, ...LEVELS[1].steps[2].ids]
  const today = all.filter((m) => !A2_NEW.includes(m.id))

  it('ступень без собственных модулей считается по прежним', () => {
    expect(A2_NEW).toEqual(['past-yesterday', 'past-who', 'past-weekend', 'plans-tomorrow', 'plans-requests', 'plans-directions', 'plans-doctor'])
    const c = computeCourse(today, full(['aorist', 'verb-classes']))
    expect(c.levels[1].steps[1].status).toBe('done')
    expect(c.levels[1].steps[1].modules.map((m) => m.module.id)).toEqual(['aorist', 'verb-classes'])
  })

  it('собранные модули ступени идут в счёт, прежние остаются рядом и открыты', () => {
    const c = computeCourse(all, full(['aorist', 'verb-classes']))
    const past = c.levels[1].steps[1]
    expect(past.status).not.toBe('done')
    expect(past.modules.filter((m) => m.counted).map((m) => m.module.id)).toEqual(['past-yesterday', 'past-who', 'past-weekend'])
    expect(past.modules.filter((m) => !m.counted).map((m) => m.module.id)).toEqual(['aorist', 'verb-classes'])
  })
})
