import { describe, expect, it } from 'vitest'
import type { CatalogDto } from '../types'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { readFileSync } from 'node:fs'
import { buildLine, COURSE_LINE, FALLBACK_STATION, modulesBeforeExam, reachableModules, stationOfModule, stationsOf, withPassedExams } from './line'

// Список модулей берём из настоящего реестра бэкенда: появится новый модуль — тест проверит, что он виден с карты.
const registry: string = readFileSync(`${(globalThis as any).process.cwd()}/../MiniApp/ModuleRegistry.cs`, 'utf8')
const REGISTRY_IDS = [...registry.matchAll(/\["([a-z0-9-]+)"\]\s*=\s*new\("\1",\s*"[^"]+",\s*(\d+)\)/g)].map((m: RegExpMatchArray) => ({ id: m[1], lessons: +m[2] }))

const lessons = (n: number) => Array.from({ length: n }, (_, i) => ({ id: i + 1, title: `Урок ${i + 1}`, short: '', theory: { title: '', goal: '', blocks: [] } }))
const catalogOf = (mods: { id: string; lessons: number }[]): CatalogDto => ({
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [...mods.map((m) => ({ id: m.id, title: m.id, emoji: '', description: '', lessons: lessons(m.lessons) })),
    { id: 'my-vocabulary', title: 'Мой словарь', emoji: '', description: '', lessons: [] }],
} as unknown as CatalogDto)

describe('линия курса из каталога', () => {
  it('реестр модулей прочитан', () => {
    expect(REGISTRY_IDS.length).toBeGreaterThanOrEqual(24)
    expect(REGISTRY_IDS.map((m) => m.id)).toContain('alphabet-progressive')
  })

  it('каждый модуль каталога стоит в таблице; старые темы видны только на станциях без своих уроков', () => {
    const { line, unplaced } = buildLine(catalogOf(REGISTRY_IDS), {})
    const reachable = reachableModules(line)
    expect(unplaced).toEqual([])
    for (const st of stationsOf(line)) if (st.lessons.length) expect(st.exits, `на улице «${st.title}» остались старые темы`).toEqual([])
    // свои модули станций видны всегда, старые темы станций с новыми уроками — нет (решение юзера 11.12)
    for (const d of COURSE_LINE) if (!('exam' in d)) for (const id of d.main) if (REGISTRY_IDS.some((m) => m.id === id)) expect(reachable.has(id), id).toBe(true)
    expect(reachable.has('pronouns')).toBe(false)
    // Каждый модуль стоит ровно на одной станции.
    const seen = stationsOf(line).flatMap((s) => [...new Set(s.lessons.map((l) => l.moduleId)), ...s.exits.map((x) => x.id)])
    expect(new Set(seen).size).toBe(seen.length)
    // Личный словарь — не модуль курса.
    expect(reachable.has('my-vocabulary')).toBe(false)
  })

  it('уроков на карте столько же, сколько у видимых с карты модулей', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    const reachable = reachableModules(line)
    const onMap = stationsOf(line).reduce((s, st) => s + st.lessons.length + st.exits.reduce((a, x) => a + x.total, 0), 0)
    expect(onMap).toBe(REGISTRY_IDS.filter((m) => reachable.has(m.id)).reduce((s, m) => s + m.lessons, 0))
  })

  it('незнакомый модуль попадает в unplaced; на запасной станции свои уроки, поэтому на улицу он не встаёт', () => {
    const { line, unplaced } = buildLine(catalogOf([...REGISTRY_IDS, { id: 'brand-new', lessons: 3 }]), {})
    expect(unplaced).toEqual(['brand-new'])
    expect(stationsOf(line).find((s) => s.id === FALLBACK_STATION)!.lessons.length).toBeGreaterThan(0)
    expect(stationOfModule(line, 'brand-new')).toBeNull()
  })

  it('десять станций по лестнице и четыре рубежа', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {})
    expect(stationsOf(line).map((s) => s.title)).toEqual(['Читаю', 'Знакомлюсь', 'Мой день', 'Город', 'Что было', 'Планы и просьбы', 'Как было раньше', 'Если бы…', 'Говорят, что…', 'Моё мнение'])
    expect(line.filter((x) => x.kind === 'exam').map((x) => (x as any).code)).toEqual(['A1', 'A2', 'B1', 'B2'])
    expect(line.map((x) => x.kind === 'exam' ? x.code : x.id)).toEqual(['start', 'read', 'meet', 'day', 'A1', 'city', 'past', 'plans', 'A2', 'before', 'if', 'B1', 'say', 'mind', 'B2'])
    expect(COURSE_LINE.length).toBe(14)
  })

  it('прогресс станции — настоящие пройденные уроки её модулей', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), { intro: [1, 2, 3], numbers: [1], pronouns: [1, 2], 'no-such': [1] })
    const meet = stationsOf(line).find((s) => s.id === 'meet')!
    expect(meet.state).toBe('open')
    expect(meet.total).toBe(33 + 11)
    expect(meet.done).toBe(4)
    expect(meet.lessons[0]).toMatchObject({ moduleId: 'intro', lessonId: 1, passed: true })
    expect(meet.lessons[33]).toMatchObject({ moduleId: 'numbers', lessonId: 1, passed: true })
    expect(meet.exits).toEqual([])
  })

  it('станция без своих уроков строится, но её старые темы открыты; пройденной она не считается', () => {
    const { line } = buildLine(catalogOf(REGISTRY_IDS), { aorist: [1, 2, 3, 4, 5, 6] })
    const past = stationsOf(line).find((s) => s.id === 'past')!
    expect(past).toMatchObject({ state: 'building', done: 0, total: 1, lessons: [] })
    expect(past.exits.map((x) => x.id)).toEqual(['aorist', 'verb-classes'])
    expect(past.exits[0]).toMatchObject({ done: 6, total: 6 })
  })

  it('стенд: сданный рубеж закрывает станции до арки, «кроме последнего урока» оставляет один урок', () => {
    const cat = catalogOf(REGISTRY_IDS)
    const a2 = buildLine(cat, {}, { passedExams: ['A2'] }).line
    expect(a2.filter((x) => x.kind === 'exam').map((x) => (x as any).passed)).toEqual([true, true, false, false])
    expect(stationsOf(a2).map((s) => s.done === s.total)).toEqual([true, true, true, true, true, true, false, false, false, false])
    const forced = buildLine(cat, {}, { forced: { day: { except: 'my-day:30' } } }).line
    const day = stationsOf(forced).find((s) => s.id === 'day')!
    expect(day.done).toBe(29)
    expect(day.lessons.filter((l) => !l.passed).map((l) => l.key)).toEqual(['my-day:30'])
  })

  it('настоящий рубеж A1: до арки — алфавит, знакомство, числа и «Мой день»; сдача закрывает станции, уроки не трогает', () => {
    expect(modulesBeforeExam('A1')).toEqual(['alphabet-progressive', 'intro', 'numbers', 'my-day'])
    const o = withPassedExams({ passedExams: ['A2'] }, { A1: '2026-12-09T10:00:00Z' })
    expect(o.passedExams!.sort()).toEqual(['A1', 'A2'])
    const { line } = buildLine(catalogOf(REGISTRY_IDS), {}, withPassedExams({}, { A1: '2026-12-09T10:00:00Z' }))
    expect(stationsOf(line).filter((s) => s.n <= 3).every((s) => s.done === s.total)).toBe(true)
    expect(stationsOf(line).find((s) => s.id === 'city')!.done).toBe(0)
    // пока карта не сыграла праздник, рубеж для неё «не сдан»
    expect(withPassedExams({}, { A1: 'x' }, 'A1').passedExams).toEqual([])
  })

  it('«Город»: «По городу» и «Кафе и рынок» — собственные уроки станции, прежних тем на улице нет', () => {
    expect(REGISTRY_IDS.map((m) => m.id)).toEqual(expect.arrayContaining(['city', 'city-food']))
    const { line } = buildLine(catalogOf(REGISTRY_IDS), { city: [1, 2], 'city-food': [1] })
    const city = stationsOf(line).find((s) => s.id === 'city')!
    expect(city.state).toBe('open')
    expect([...new Set(city.lessons.map((l) => l.moduleId))]).toEqual(['city', 'city-food'])
    expect(city.total).toBe(15 + 15)
    expect(city.done).toBe(3)
    expect(city.exits).toEqual([])
    // рубеж A1 «Город» не закрывает и его модули не проверяет
    expect(modulesBeforeExam('A1')).not.toContain('city')
    const passed = buildLine(catalogOf(REGISTRY_IDS), {}, { passedExams: ['A1'] }).line
    expect(stationsOf(passed).find((s) => s.id === 'city')!.done).toBe(0)
  })
})
