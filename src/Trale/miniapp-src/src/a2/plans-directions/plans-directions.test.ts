// @ts-nocheck — тест идёт в Node (читает файлы модуля), а типов Node в мини-аппе нет
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { checkModule } from '../../lessonkit/testkit'
import engine from './engine'
import { DATA, DIRS } from './data'
import { META } from './meta'
import { ART } from './art'
import { NODES, PATHS, buildOf, moveOf, originOf, pathName, reach } from './scene'
import { MECHANICS, RECALL } from './mechanics'
import material from './material.json'

const DIR = join(process.cwd(), 'src/a2/plans-directions')
const SPLIT = /[\s,.!?—·…+→/'"`:;()«»<>=[\]{}|-]+/
const known = new Set<string>([...material.rows.flatMap((r) => r.ka.split(SPLIT)), ...material.section10])

describe('plans-directions: данные и план уроков', () => {
  it('15 уроков, разминка первой, соседние шаги разные, записи на месте, грузинский — из материала', () => {
    expect(META.lessons).toBe(15)
    expect(engine.lessons).toBe(15)
    const r = checkModule(engine, DATA, {
      adds: [3, 4, 2, 4, 3, 3, 4, 3, 4, 2, 4, 4, 0, 0, 0],
      material: [...material.rows.map((x) => x.ka), ...material.section10],
      // чужие механики (trailLevel, caseLevel, doLevel, queueLevel, timelineLevel, tripLevel) приходят после слияния веток
      hasClip: (d, id) => existsSync(join(process.cwd(), 'public/audio', d, `${id}.m4a`)),
    })
    expect(r.problems).toEqual([])
    expect(r.lessons.filter((l) => !l.custom)).toHaveLength(14)
    // в каждом уроке есть хотя бы одна из двух новых механик модуля (или они в смеси и финале)
    for (const l of r.lessons.filter((x) => !x.custom)) expect(l.mechs.some((m) => m === 'houseLevel' || m === 'flickLevel' || m === 'mix'), `урок ${l.n}`).toBe(true)
  })

  it('каждое грузинское слово в исходниках модуля есть в снимке материала плана', () => {
    const bad: string[] = []
    for (const f of readdirSync(DIR).filter((x) => /\.(ts|css)$/.test(x) && !x.endsWith('.test.ts'))) {
      const src = readFileSync(join(DIR, f), 'utf8').replace(/<\/?[a-z][^>]*>/gi, '')
      for (const w of new Set(src.match(/[ა-ჿ]+/g) ?? [])) if (!known.has(w)) bad.push(`${f}: ${w}`)
    }
    expect(bad).toEqual([])
  })

  it('слово shedi (помечено в плане) стоит только в уроке 5; во фразах и финальных вопросах его нет', () => {
    const src = readFileSync(join(DIR, 'engine.ts'), 'utf8')
    const lessons = src.split(/\n {2}\/\/ \d+\. /).slice(1)
    expect(lessons).toHaveLength(15)
    lessons.forEach((l, i) => { if (/'shedi'/.test(l)) expect(i + 1, 'урок со словом shedi').toBe(5) })
    const flagged = DATA.WORDS.shedi.ka
    expect(Object.values(DATA.PHRASES).some((p) => p.ka.split(/\s+/).includes(flagged))).toBe(false)
    expect(DATA.QUESTIONS.some((q) => [...q.answer, ...(q.traps ?? [])].includes(flagged))).toBe(false)
  })

  it('у слов движения приставка совпадает с направлением; формы «я» с «сюда» не заведены', () => {
    for (const [k, w] of Object.entries(DATA.WORDS) as [string, Record<string, unknown>][]) {
      if (w.here) expect(w.who, k).not.toBe('i')
      if (w.dir) expect((w.ka as string).startsWith(DIRS[w.dir as keyof typeof DIRS].pre), `${k}: приставка`).toBe(true)
      if (w.dir) expect(ART[w.ic as string], `картинка ${String(w.ic)} для ${k}`).toBeTruthy()
    }
  })

  it('механики зарегистрированы под именами из плана', () => {
    expect(Object.keys(MECHANICS).sort()).toEqual(['flickLevel', 'houseLevel'])
    expect(Object.keys(RECALL).length).toBeGreaterThan(0)
  })
})

describe('plans-directions: дом', () => {
  it('ход по дорожке даёт направление приставки', () => {
    expect(moveOf('Y', 'R1', 4)?.dir).toBe('in')
    expect(moveOf('R1', 'Y', 4)?.dir).toBe('out')
    expect(moveOf('S', 'Y', 4)?.dir).toBe('in')
    expect(moveOf('Y', 'L3', 4)?.dir).toBe('up')
    expect(moveOf('RF', 'Y', 4)?.dir).toBe('down')
    expect(moveOf('R1', 'R3', 4)?.path.kind).toBe('lift')
    expect(moveOf('S', 'X', 4)?.dir).toBe('over')
    expect(moveOf('X', 'S', 4)?.dir).toBe('over')
    expect(moveOf('R1', 'RF', 4)).toBeFalsy()
    expect(pathName('in')).toBe('door-in'); expect(pathName('over')).toBe('bridge')
  })
  it('дом достраивается по урокам', () => {
    expect([0, 4, 5, 6, 7, 8, 9, 10, 14].map(buildOf)).toEqual([0, 0, 1, 1, 2, 2, 3, 4, 4])
    expect(Object.keys(NODES)).toHaveLength(10)
    expect(PATHS.every((p) => p.nodes.every((n: string) => NODES[n]))).toBe(true)
    expect(reach('Y', 4)).toContain('RF')
  })
  it('каждый ход по дому в уроках возможен при стройке этого урока, а направление совпадает со словом', () => {
    const src = readFileSync(join(DIR, 'engine.ts'), 'utf8')
    const lessons = src.split(/\n {2}\/\/ \d+\. /).slice(1)
    lessons.forEach((l, k) => {
      const build = buildOf(k)
      let prev: string | undefined
      for (const m of l.matchAll(/(H|HP)\(\{|mv\('(\w+)', '(\w+)'(?:, \{([^}]*)\})?\)/g)) {
        if (m[1]) { prev = undefined; continue }
        const [, , verb, to, rest = ''] = m, w = DATA.WORDS[verb] as Record<string, string>, from = /from: '(\w+)'/.exec(rest)?.[1]
        expect(w?.dir, `урок ${k + 1}: слово ${verb}`).toBeTruthy()
        const origin = from ?? (prev && moveOf(prev as never, to as never, build)?.dir === w.dir ? prev : originOf(to as never, w.dir as never, build))
        expect(origin, `урок ${k + 1}: ${verb} → ${to} — неоткуда прийти`).toBeTruthy()
        expect(moveOf(origin as never, to as never, build)?.dir, `урок ${k + 1}: ${verb} ${origin} → ${to}`).toBe(w.dir)
        prev = to
      }
    })
  })

  it('разговор: верный ответ принят, каждая ловушка на любом месте ответа поправлена', async () => {
    const { reviewFinal } = await import('./engine')
    const right = DATA.QUESTIONS.map((q) => q.answer.join(' '))
    // карточка вопроса i, если на него ответили w, а на остальные — верно
    const cls = (i: number, w: string[]) => reviewFinal(right.map((r, j) => (j === i ? w.join(' ') : r)).join('. '))[i + 1].className
    const bad: string[] = []
    DATA.QUESTIONS.forEach((q, i) => {
      if (!cls(i, q.answer).includes('ok')) bad.push(`верный ответ не принят: ${right[i]}`)
      for (const t of q.traps ?? []) q.answer.forEach((_, n) => { const w = q.answer.map((x, j) => (j === n ? t : x)); if (!cls(i, w).includes('fix')) bad.push(`ловушка засчитана: ${w.join(' ')}`) })
    })
    expect(bad).toEqual([])
  })
})
