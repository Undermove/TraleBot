// Проверки модуля «Завтра»: план уроков, копилка, записи, сверка грузинского с таблицей материала плана.
import { describe, expect, it, vi } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, readFileSync } from 'node:fs'
import { checkModule, lessonsOf, checkTalk } from '../../lessonkit/testkit'
import engine from './engine'
import { DATA } from './data'
import { ART } from './art'
import { MECHANICS, RECALL } from './mechanics'
import material from './material.json'

vi.mock('../../api', () => ({ api: { lessonQuestions: vi.fn(), recordAnswer: vi.fn(), completeLesson: vi.fn() }, markUiHintSeen: vi.fn(() => Promise.resolve()) }))

const KA = /[ა-ჿ]+/g
const rows = [...material.table, ...material.plan, ...material.repo].map((r: { ka: string }) => r.ka)
const words = new Set(rows.flatMap(r => r.match(KA) ?? []))
const DIR = 'src/a2/plans-tomorrow'

describe('plans-tomorrow: уроки', () => {
  const info = lessonsOf(engine)
  it('15 уроков; первый шаг — разминка; соседние шаги — разные механики; записи на месте; слова из материала', () => {
    expect(info.length).toBe(15)
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d: string, id: string) => existsSync(`public/audio/${d}/${id}.m4a`) })
    // урок 11 — пять дней недели разом: так в плане (раздел 8.4), дни собираются из знакомых чисел
    expect(r.problems).toEqual(['урок 11: 5 новых единиц (больше 4)'])
  })
  it('копилка — 44 единицы, как в плане', () => {
    expect(ADDS.reduce((a, b) => a + b, 0)).toBe(44)
  })
  it('новые механики стоят там, где их вводит план', () => {
    const at = (m: string) => info.filter(l => l.mechs.includes(m)).map(l => l.n)
    expect(at('weekLevel')).toEqual([1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14])
    expect(at('timelineLevel')).toEqual([1, 4, 6, 7, 8, 9, 14])
    expect(at('episode')).toEqual([1, 2, 3, 6, 7, 11, 12])
    expect(info[9].custom && info[14].custom).toBe(true)
    expect(Object.keys(MECHANICS).sort()).toEqual(['timelineLevel', 'weekLevel'])
    expect(Object.keys(RECALL).sort()).toEqual(['timeline', 'week'])
  })
})

describe('plans-tomorrow: грузинский только из материала', () => {
  it('каждое грузинское слово в исходниках модуля есть в material.json', () => {
    const miss: string[] = []
    for (const f of ['engine.ts', 'mechanics.ts', 'data.ts', 'scene.ts', 'art.ts', 'meta.ts']) {
      const src: string = readFileSync(`${DIR}/${f}`, 'utf8')
      for (const w of new Set<string>(src.match(KA) ?? [])) if (!words.has(w) && !PIECES.has(w)) miss.push(`${f}: ${w}`)
    }
    expect(miss).toEqual([])
  })
  it('кусочки слов из мультиков — части слов материала', () => {
    for (const p of PIECES) expect([...words].some(w => w.includes(p)), p).toBe(true)
  })
})

describe('plans-tomorrow: данные', () => {
  it('у каждого слова есть картинка, у фраз улицы — день и дело', () => {
    for (const [k, w] of Object.entries(DATA.WORDS)) {
      const ic = (w as { ic?: string }).ic
      if (ic && !ic.includes(':')) expect(ART[ic], `${k}: нет картинки ${ic}`).toBeTruthy()
      if (k.includes('__')) { const [d, a] = k.split('__'); expect(DATA.WORDS[d], k).toBeTruthy(); expect(DATA.WORDS[a] ?? a, k).toBeTruthy() }
    }
  })
  it('у карточек ленты есть место во времени', () => {
    const src: string = readFileSync(`${DIR}/engine.ts`, 'utf8')
    for (const m of src.matchAll(/(?:tlStep|T)\(\[([^\]]+)\]\)/g)) for (const k of m[1].split(',').map(s => s.trim().replace(/'/g, ''))) expect(typeof DATA.WORDS[k]?.t, k).toBe('number')
  })
})

// кусочки слов, которые мультики прилепляют и подсвечивают (приставки, окончания, основы)
const PIECES = new Set(['და', 'გა', 'შე', 'წა', 'ვწერ', 'ე', 'ი', 'ვ', 'ს', 'ში', 'ზე', 'შაბათი'])
const ADDS = [3, 3, 4, 4, 3, 2, 3, 3, 4, 0, 5, 4, 4, 2, 0]

describe('plans-tomorrow: разговоры', () => {
  it('разговоры: верный ответ принят, каждая ловушка поправлена, у каждого слова есть перевод', async () => {
    const { TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    expect(checkTalk(createKit({ module: 'talk-test', words: {} }).review, TALK_RULES, TALK_QS)).toEqual([])
  })
})
