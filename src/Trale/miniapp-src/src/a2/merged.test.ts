import { describe, expect, it } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { readFileSync } from 'node:fs'
// @ts-ignore
import { resolve } from 'node:path'
import { MECHANICS, mechanicOf } from '../lessonkit/recall'
import type { GameEngine, LessonCtx, LessonDef } from '../lessonkit/types'
import pastYesterday from './past-yesterday/engine'
import pastWho from './past-who/engine'
import pastWeekend from './past-weekend/engine'
import plansTomorrow from './plans-tomorrow/engine'
import plansRequests from './plans-requests/engine'
import plansDirections from './plans-directions/engine'
import plansDoctor from './plans-doctor/engine'
import plansYard from './plans-yard/engine'

// Проверки после слияния модулей A2 (план, раздел 14.5): чужие механики в разминках играют по-настоящему,
// имена механик не повторяются.

const ENGINES: Record<string, GameEngine> = {
  'past-yesterday': pastYesterday, 'past-who': pastWho, 'past-weekend': pastWeekend, 'plans-tomorrow': plansTomorrow,
  'plans-requests': plansRequests, 'plans-directions': plansDirections, 'plans-doctor': plansDoctor, 'plans-yard': plansYard,
}
/** Модули, которые уже в сборке: у них есть уроки. */
const MERGED = Object.keys(ENGINES).filter((id) => (ENGINES[id].plan ?? []).length > 0)

type Step = { name: string; run: { fallback?: boolean; wants?: string; mech?: string } }
function stepsOf(engine: GameEngine): { n: number; step: Step }[] {
  return (engine.plan ?? []).flatMap((f, n) => {
    const ctx: LessonCtx = { k: n, bank: [0, 0], again: () => {}, sub: '' }
    let L: LessonDef | undefined
    // финал (talkGame) рисует экран и плана не отдаёт — без экрана он падает, шагов в нём нет
    try { L = f(ctx) as LessonDef | undefined } catch { L = undefined }
    return (L?.levels ?? []).map((step) => ({ n: n + 1, step: step as unknown as Step }))
  })
}

describe('A2 после слияния', () => {
  it('влиты все восемь модулей', () => {
    expect(MERGED).toEqual(['past-yesterday', 'past-who', 'past-weekend', 'plans-tomorrow', 'plans-requests', 'plans-directions', 'plans-doctor', 'plans-yard'])
  })

  it('ни один recall.use не уходит в запасной шаг, если модуль механики уже влит', () => {
    const bad: string[] = []
    const waiting: string[] = []
    for (const id of MERGED) for (const { n, step } of stepsOf(ENGINES[id])) {
      if (!step.run.fallback) continue
      const mod = String(step.run.wants).split('.')[0]
      if (MERGED.includes(mod)) bad.push(`${id}, урок ${n}: «${step.name}» хотел ${step.run.wants}`)
      else waiting.push(`${id}:${n}:${step.run.wants}`)
    }
    expect(bad).toEqual([])
    expect(waiting).toEqual([])
  })

  it('имена механик не повторяются между модулями и взяты из плана', () => {
    const names = Object.entries(MECHANICS as Record<string, Record<string, unknown>>).flatMap(([id, m]) => Object.keys(m).map((name) => ({ id, name })))
    const seen = new Map<string, string>()
    const dup: string[] = []
    for (const { id, name } of names) { if (seen.has(name)) dup.push(`${name}: ${seen.get(name)} и ${id}`); seen.set(name, id) }
    expect(dup).toEqual([])
    for (const id of MERGED) expect(Object.keys((MECHANICS as Record<string, object>)[id]).length, id).toBeGreaterThan(0)
    for (const name of ['past-yesterday.trailLevel', 'past-yesterday.stampLevel', 'past-who.caseLevel', 'past-who.arrowLevel', 'plans-tomorrow.weekLevel', 'plans-tomorrow.timelineLevel', 'plans-requests.doLevel', 'plans-requests.queueLevel'])
      expect(mechanicOf(name), name).toBeTruthy()
  })

  it('обязательные параметры чужих механик переданы: без них механика падает на первом же кадре', () => {
    // чего механика не переживёт без значения: stampLevel — rows, timelineLevel — cards, weekLevel — plans, doLevel — asks, queueLevel — goal
    const MUST: Record<string, string> = { 'past-yesterday.stampLevel': 'rows', 'plans-tomorrow.timelineLevel': 'cards', 'plans-tomorrow.weekLevel': 'plans', 'plans-requests.doLevel': 'asks', 'plans-requests.queueLevel': 'goal' }
    const bad: string[] = []
    let calls = 0
    for (const id of MERGED) {
      // @ts-ignore
      const src: string = readFileSync(resolve(__dirname, id, 'engine.ts'), 'utf8')
      for (const m of src.matchAll(/recall\.(?:use|part)\('([\w-]+\.\w+)',\s*\{([^}]*)/g)) {
        calls++
        const need = MUST[m[1]]
        if (need && !new RegExp(`\\b${need}:`).test(m[2])) bad.push(`${id}: ${m[1]} без ${need}`)
      }
    }
    expect(calls).toBeGreaterThanOrEqual(25)
    expect(bad).toEqual([])
  })
})
