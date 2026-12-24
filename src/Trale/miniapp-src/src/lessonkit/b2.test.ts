// Основа уровня B2 (_plans/b2/00-concept.md): заготовки скрыты от учеников и вписаны во все реестры, повторение с весами B2,
// разминки из B1 одной строкой. Строителям модулей править этот файл не нужно: проверки годятся и для готового модуля.
import { describe, it, expect } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync } from 'node:fs'
import { withoutHidden } from '../api'
import type { CatalogDto, ModuleDto } from '../types'
import { PRO_MODULE_IDS } from '../types'
import { A2_MODULE_IDS, B1_MODULE_IDS, B2_MODULES, B2_MODULE_IDS, HIDDEN_MODULE_IDS } from './modules'
import { B2_STORIES } from '../b2/stories'
import { computeCourse, LEVELS, MODULE_PROMISES } from '../course/levels'
import { MODULE_ACCENTS, MODULE_GEO, MODULE_ICONS } from '../course/moduleMeta'
import { MODULE_SKILLS } from '../course/skills'
import { hasStationArt } from '../coursemap/stationArt'
import { COURSE_ORDER, createKit, mechanicOf, vocOf } from '.'
import { MODULE_SECTIONS } from './acts'
import { GAME_MODULES } from './Interlude'
import { MECHANICS, pastOf } from './recall'

const IDS = ['say-turns-out', 'say-never', 'say-told', 'real-which', 'real-signs', 'real-news', 'mind-agree', 'mind-should', 'mind-debate']

describe('заготовки модулей B2', () => {
  it('девять модулей по порядку курса; модуль либо строится (soon, 0 уроков), либо готов (15 уроков)', () => {
    expect(B2_MODULE_IDS).toEqual(IDS)
    for (const m of B2_MODULES) {
      expect(m.lessons, m.id).toBe(m.soon ? 0 : 15)
      for (const f of ['meta', 'data', 'art', 'mechanics', 'stories', 'engine']) expect(existsSync(`src/b2/${m.id}/${f}.ts`), `${m.id}/${f}.ts`).toBe(true)
    }
    expect(Object.keys(B2_STORIES)).toEqual(IDS)
    expect(COURSE_ORDER.slice(-IDS.length)).toEqual(IDS)
    expect(COURSE_ORDER.indexOf('say-turns-out')).toBe(COURSE_ORDER.indexOf('if-why') + 1)
  })

  it('модуль вписан во все реестры: описание, навыки, иконка, платность, движок', async () => {
    for (const m of B2_MODULES) {
      expect(MODULE_SECTIONS[m.id].map((s) => s.title), m.id).toEqual(m.parts)
      expect(MODULE_GEO[m.id], m.id).toBe(m.ka)
      expect(MODULE_ICONS[m.id], m.id).toBe(m.ka[0])
      expect(MODULE_ACCENTS[m.id], m.id).toBeTruthy()
      expect(MODULE_PROMISES[m.id], m.id).toBeTruthy()
      expect(MODULE_SKILLS[m.id], m.id).toHaveLength(3)
      expect(hasStationArt(m.id), m.id).toBe(true)
      expect(PRO_MODULE_IDS.has(m.id), m.id).toBe(true)
      expect(vocOf(m.id), m.id).toBeTruthy()
      const engine = (await GAME_MODULES[m.id].load!()).default
      expect(engine.id).toBe(m.id)
      expect(engine.lessons, `${m.id}: lessons в meta.ts должно равняться числу уроков в engine.ts`).toBe(m.lessons)
      expect(GAME_MODULES[m.id].lessons, m.id).toBe(m.lessons)
    }
  })

  it('пока модуль строится, ученик его не видит, даже если сервер уже отдаёт его уроки', () => {
    const cat = { botUsername: 'b', miniAppEnabled: true, modules: ['if-why', ...IDS].map((id) => ({ id })) } as unknown as CatalogDto
    expect(withoutHidden(cat).modules.map((m) => m.id)).toEqual(['if-why', ...IDS.filter((id) => !HIDDEN_MODULE_IDS.has(id))])
    for (const m of B2_MODULES) expect(HIDDEN_MODULE_IDS.has(m.id), m.id).toBe(!!m.soon || m.lessons === 0)
  })

  it('имена новых механик не повторяют механики других модулей', () => {
    const owner = new Map<string, string>(), clash: string[] = []
    for (const id of [...A2_MODULE_IDS, ...B1_MODULE_IDS, ...IDS]) for (const n of Object.keys((MECHANICS as Record<string, object>)[id])) {
      if (owner.has(n)) clash.push(`${id}.${n} — уже есть у ${owner.get(n)}`)
      owner.set(n, id)
    }
    expect(clash).toEqual([])
  })
})

describe('уровень B2 до появления модулей: ранги и счёт учеников не меняются', () => {
  const mod = (id: string, n: number) => ({ id, title: id, emoji: '', description: '', lessons: Array.from({ length: n }, (_, i) => ({ id: i + 1 })) }) as unknown as ModuleDto
  const before = LEVELS.slice(0, 3).flatMap((l) => l.steps.flatMap((s) => s.ids))
  const catalog = [...before.map((id) => mod(id, 15)), mod('pronoun-declension', 6)]
  const exams = { A1: '2026-12-09T10:00:00Z', A2: '2026-12-11T10:00:00Z', B1: '2026-12-21T10:00:00Z' }

  it('B2.1 считается по «Местоимениям в падежах», B2.2 и B2.3 — пустые, без счёта', () => {
    const c = computeCourse(catalog, {}, exams)
    expect(c.levels[3].steps.map((s) => [s.def.code, s.def.title, s.status, s.total])).toEqual([
      ['B2.1', 'Говорят, что…', 'now', 6], ['B2.2', 'Читаю настоящее', 'empty', 0], ['B2.3', 'Моё мнение', 'empty', 0]])
    expect(c.rank?.code).toBe('B1')
    expect(c.nextModuleId).toBe('pronoun-declension')
  })
  it('прежний модуль пройден — ранг B2.1, как и раньше; уровень B2 пустыми ступенями не даётся', () => {
    const c = computeCourse(catalog, { 'pronoun-declension': [1, 2, 3, 4, 5, 6] }, exams)
    expect(c.rank?.code).toBe('B2.1')
    expect(c.levels[3]).toMatchObject({ achieved: false, awaitsExam: false })
  })
})

describe('повторение B2', () => {
  it('прошлый модуль 35%, остальные B2 25%, B1 25%, A2 10%, A1 5%', () => {
    const { groups } = pastOf('real-which')
    expect(groups.map(([w]) => w)).toEqual([0.35, 0.25, 0.25, 0.1, 0.05])
    expect(groups.map(([, m]) => m)).toEqual([['say-told'], ['say-turns-out', 'say-never'], B1_MODULE_IDS, ['city', 'city-food', ...A2_MODULE_IDS], ['alphabet', 'intro', 'numbers', 'my-day']])
  })
  it('первому модулю B2 предшествует последний модуль B1; у B1 и A2 веса прежние', () => {
    const { groups } = pastOf('say-turns-out')
    expect(groups[0][1]).toEqual(['if-why'])
    expect(groups[1][1]).toEqual([])
    expect(groups[2][1]).toEqual(B1_MODULE_IDS.slice(0, -1))
    expect(pastOf('if-why').groups.map(([w]) => w)).toEqual([0.4, 0.3, 0.2, 0.1])
    expect(pastOf('plans-doctor').groups.map(([w]) => w)).toEqual([0.4, 0.35, 0.25])
  })
  it('готовые разминки из B1: механика есть, метка своя, запасных шагов нет', () => {
    const { recall } = createKit({ module: 'say-turns-out', words: {} })
    const steps = {
      'before-child': recall.beforeChild, 'before-suddenly': recall.beforeSuddenly, 'before-road': recall.beforeRoad,
      'like-taste': recall.likeTaste, 'like-feel': recall.likeFeel, 'like-gift': recall.likeGift,
      'if-then': recall.ifThen, 'if-dream': recall.ifDream, 'if-why': recall.ifWhy,
    }
    expect(Object.keys(steps)).toEqual(B1_MODULE_IDS)
    for (const [id, group] of Object.entries(steps)) {
      const mechs = Object.values(group).map((make) => make())
      expect(mechs.map((s) => s.mech), id).toEqual(Object.keys((MECHANICS as Record<string, object>)[id]))
      for (const s of mechs) { expect(mechanicOf(`${id}.${s.mech}`), id).toBeTypeOf('function'); expect(s.fallback, id).toBeFalsy() }
    }
  })
})
