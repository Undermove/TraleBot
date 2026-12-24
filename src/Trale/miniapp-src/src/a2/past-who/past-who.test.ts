// @ts-nocheck — тест читает файлы модуля через node:fs
// Проверки данных модуля «Кто это сделал»: план уроков, записи, материал плана.
import { describe, expect, it, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { checkModule, lessonsOf, checkTalk } from '../../lessonkit/testkit'
import engine from './engine'
import { DATA, WHO, DID, caseKey, SAW_PAIRS } from './data'
import { META } from './meta'
import { MECHANICS, RECALL } from './mechanics'
import material from './material.json'

vi.mock('../../api', () => ({ api: { lessonQuestions: vi.fn(), recordAnswer: vi.fn(), completeLesson: vi.fn() }, markUiHintSeen: vi.fn(() => Promise.resolve()) }))

const ADDS = [3, 3, 3, 1, 0, 4, 4, 4, 3, 2, 4, 4, 4, 0, 0]
const rows: string[] = [...material.rows, ...material.pastYesterday].map((r: { ka: string }) => r.ka)
const words = new Set(rows.flatMap(s => s.split(/[\s,.!?—·→-]+/).filter(Boolean)))
// Кусочки слов, которые показывают мультики и подсветка значка: каждый — часть слова из материала
const PIECES = ['გა', 'ვ', 'იღვიძ', 'ე', 'ა', 'ი', 'ო', 'მა', 'მ', 'ს', 'დ', 'კ']

describe('past-who: план уроков', () => {
  it('15 уроков, первый шаг — разминка, соседние шаги — разные механики, записи на месте, грузинский — из материала', () => {
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => existsSync(`public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
    expect(META.lessons).toBe(15)
    expect(engine.lessons).toBe(15)
  })

  it('уроки 10 и 15 — разговор; остальные — от 3 до 6 шагов; запасных шагов нет: «Вчера» в сборке', () => {
    const ls = lessonsOf(engine)
    expect(ls.filter(l => l.custom).map(l => l.n)).toEqual([10, 15])
    for (const l of ls.filter(x => !x.custom)) { expect(l.mechs.length).toBeGreaterThanOrEqual(3); expect(l.mechs.length).toBeLessThanOrEqual(6) }
    expect(ls.filter(l => l.fallbacks.length).map(l => l.n)).toEqual([])
  })

  it('обе новые механики стоят в уроках и отданы для повторения', () => {
    const mechs = lessonsOf(engine).flatMap(l => l.mechs)
    expect(mechs.filter(m => m === 'caseLevel').length).toBeGreaterThanOrEqual(8)
    expect(mechs.filter(m => m === 'arrowLevel').length).toBeGreaterThanOrEqual(4)
    expect(Object.keys(MECHANICS).sort()).toEqual(['arrowLevel', 'caseLevel'])
    expect(Object.keys(RECALL).sort()).toEqual(['arrow', 'case'])
  })
})

describe('past-who: грузинский только из материала плана', () => {
  it('каждое грузинское слово в файлах модуля есть в material.json (или это кусочек слова оттуда)', () => {
    for (const f of ['engine.ts', 'mechanics.ts', 'scene.ts', 'data.ts', 'meta.ts']) {
      const src = readFileSync(`src/a2/past-who/${f}`, 'utf8')
      const miss = [...new Set(src.match(/[ა-ჿ]+/g) ?? [])].filter(w => !words.has(w) && !(PIECES.includes(w) && [...words].some(x => x.includes(w))))
      expect(miss, f).toEqual([])
    }
  })

  it('значок у того, кто сделал: слово на ი теряет её и получает მა, слово на гласную — მ', () => {
    for (const w of Object.values(WHO)) expect(w.m).toBe(w.ka.endsWith('ი') ? w.ka.slice(0, -1) + 'მა' : w.ka + 'მ')
  })

  it('фразы дел: ушёл и пришёл — без значка, остальные дела — со значком; фразы «кто кого» есть в обе стороны', () => {
    expect(DATA.WORDS[caseKey('nino', 'tsavida')].ka).toBe(`${WHO.nino.ka} ${DID.tsavida[0]}`)
    expect(DATA.WORDS[caseKey('cat', 'shechama')].ka).toBe(`${WHO.cat.m} ${DID.shechama[0]}`)
    expect(DATA.PHRASES[caseKey('boy', 'aigho', 'key')].ka.startsWith(WHO.boy.m)).toBe(true)
    for (const [a, b] of SAW_PAIRS) for (const k of [`saw_${a}_${b}`, `saw_${b}_${a}`, `sawr_${a}_${b}`, `sawr_${b}_${a}`]) expect(DATA.PHRASES[k], k).toBeTruthy()
  })

  it('каждое дело в уроках ссылается на существующую фразу', () => {
    const src = readFileSync('src/a2/past-who/engine.ts', 'utf8')
    const calls = [...src.matchAll(/C\('(\w+)', '(\w+)', '(\w+)'(?:, (?:\[[^\]]*\]|undefined)(?:, '')?)?\)/g)]
    expect(calls.length).toBeGreaterThan(30)
    for (const [all, who, verb, thing] of calls) {
      const key = caseKey(who, verb, /, ''\)$/.test(all) || ['in', 'out'].includes(thing) ? undefined : thing)
      expect(DATA.WORDS[key] ?? DATA.PHRASES[key], `${all} → ${key}`).toBeTruthy()
    }
  })

  it('в интерфейсе нет латинской транслитерации грузинского и запретных слов', () => {
    for (const f of ['engine.ts', 'mechanics.ts']) {
      const src = readFileSync(`src/a2/past-who/${f}`, 'utf8')
      expect(src).not.toMatch(/падеж|эргатив|аорист|Oswald/i)
    }
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
