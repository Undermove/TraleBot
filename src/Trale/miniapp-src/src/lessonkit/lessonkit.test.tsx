import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, waitFor } from '@testing-library/react'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, readFileSync } from 'node:fs'
import { api as mocked } from '../api'
import Practice from '../screens/Practice'
import { defaultProgress } from '../progress'
import type { CatalogDto, ModuleDto } from '../types'
import { PRO_MODULE_IDS } from '../types'
import { computeCourse, LEVELS, MODULE_PROMISES } from '../course/levels'
import { MODULE_ACCENTS, MODULE_GEO, MODULE_ICONS } from '../course/moduleMeta'
import { buildLine, reachableModules, stationsOf } from '../coursemap/line'
import { GAME_MODULES, isGameLesson } from './Interlude'
import { MODULE_SECTIONS } from './acts'
import { A2_MODULES, A2_MODULE_IDS } from './modules'
import { clipUrl, createKit, COURSE_ORDER, DECKS, MUST_RECALL, pickKeys, vocOf } from '.'
import { checkModule, georgianOf, lessonsOf } from './testkit'
import { timeBadge, timed } from './timeBadge'
import { townFront, townRoute } from './scene/town'
import { isoDir } from './puppets'
import { isoCamera } from './scene/iso'
import { BASE_ICONS } from './icons'
import demo from './demo/engine'
import { DATA as DEMO_DATA } from './demo/data'

vi.mock('../api', () => ({
  api: { lessonQuestions: vi.fn(), recordAnswer: vi.fn(), completeLesson: vi.fn() },
  markUiHintSeen: vi.fn(() => Promise.resolve())
}))
const api = vi.mocked(mocked)

const SEVEN = ['past-yesterday', 'past-who', 'past-weekend', 'plans-tomorrow', 'plans-requests', 'plans-directions', 'plans-doctor', 'plans-yard']
// модули на общем наборе: «Дом и адрес» и «Что лучше?» (A2.1, третий и четвёртый «Города») и семь модулей A2.2–A2.3
const KIT = ['city-home', 'city-compare', ...SEVEN]
const lessons = (n: number) => Array.from({ length: n }, (_, i) => ({ id: i + 1, title: `Урок ${i + 1}`, short: '', theory: { title: '', goal: '', blocks: [] } }))
const mod = (id: string, n: number) => ({ id, title: id, emoji: '', description: '', lessons: lessons(n) }) as unknown as ModuleDto
const catalogOf = (mods: ModuleDto[]) => ({ botUsername: 'TraleBot', miniAppEnabled: true, modules: mods }) as unknown as CatalogDto
const OLD = LEVELS.flatMap((l) => l.steps.flatMap((s) => [...s.ids, ...(s.old ?? [])])).filter((id) => !KIT.includes(id))

describe('реестры: модули A2 на общем наборе вписаны заранее', () => {
  it('порядок курса и описания', () => {
    expect(A2_MODULE_IDS).toEqual(KIT)
    expect(COURSE_ORDER.slice(COURSE_ORDER.indexOf(KIT[0]), COURSE_ORDER.indexOf('before-child'))).toEqual(KIT)
    for (const m of A2_MODULES) {
      expect(m.parts).toHaveLength(3)
      expect(MODULE_SECTIONS[m.id].map((s) => s.from)).toEqual([1, 6, 11])
      expect(MODULE_SECTIONS[m.id].map((s) => s.title)).toEqual(m.parts)
      expect(MODULE_GEO[m.id]).toBe(m.ka)
      expect(MODULE_ICONS[m.id]).toBeTruthy()
      expect(MODULE_ACCENTS[m.id]).toBeTruthy()
      expect(MODULE_PROMISES[m.id]).toBeTruthy()
      expect(PRO_MODULE_IDS.has(m.id)).toBe(true)
      expect(GAME_MODULES[m.id].load).toBeTypeOf('function')
    }
  })

  it('число уроков в meta.ts совпадает с планом уроков движка; у каждого модуля свои данные и место под механики', async () => {
    for (const m of A2_MODULES) {
      const engine = (await GAME_MODULES[m.id].load!()).default
      expect(engine.id).toBe(m.id)
      expect(engine.lessons, `${m.id}: поставь lessons в meta.ts равным числу уроков в engine.ts`).toBe(m.lessons)
      expect(GAME_MODULES[m.id].lessons).toBe(m.lessons)
      expect(vocOf(m.id)).toBeTruthy()
    }
  })

  it('«По городу» и «Кафе и рынок» зарегистрированы первыми и остались играми на 15 уроков', () => {
    expect(Object.keys(GAME_MODULES).slice(0, 2)).toEqual(['city', 'city-food'])
    expect(isGameLesson('city', 1) && isGameLesson('city', 15) && isGameLesson('city-food', 15)).toBe(true)
    expect(isGameLesson('city', 16)).toBe(false)
    expect(isGameLesson('my-day', 1)).toBe(false)
  })
})

describe('пустой модуль ученику не виден', () => {
  const empty = A2_MODULES.filter((m) => m.lessons === 0).map((m) => m.id)

  it('урок пустого модуля — не игра (обычный экран, которого у ученика тоже нет: модуля нет в каталоге)', () => {
    for (const id of empty) expect(isGameLesson(id, 1)).toBe(false)
  })

  it('экран уровней: модуля нет в каталоге или в нём нет уроков — его нет в ступени, ступень считается по прежним', () => {
    for (const extra of [[], KIT.map((id) => mod(id, 0))]) {
      const c = computeCourse([...OLD.map((id) => mod(id, 3)), ...extra], { aorist: [1, 2, 3], 'verb-classes': [1, 2, 3] })
      const shown = c.levels.flatMap((l) => l.steps.flatMap((s) => s.modules.map((m) => m.module.id)))
      for (const id of KIT) expect(shown).not.toContain(id)
      const past = c.levels[1].steps[1]
      expect(past.def.code).toBe('A2.2')
      expect(past.status).toBe('done')
      expect(past.modules.map((m) => m.module.id)).toEqual(['aorist', 'verb-classes'])
    }
  })

  it('экран уровней: собранный модуль встаёт в свою ступень и идёт в счёт вместо прежних', () => {
    const c = computeCourse([...OLD.map((id) => mod(id, 3)), mod('past-yesterday', 15)], {})
    const past = c.levels[1].steps[1]
    expect(past.modules.filter((m) => m.counted).map((m) => m.module.id)).toEqual(['past-yesterday'])
    expect(past.total).toBe(15)
  })

  it('карта: пустого модуля нет ни уроками станции, ни старой темой; собранный — уроки станции', () => {
    for (const extra of [[], KIT.map((id) => mod(id, 0))]) {
      const { line, unplaced } = buildLine(catalogOf([...OLD.map((id) => mod(id, 3)), ...extra]), {})
      const seen = reachableModules(line)
      for (const id of KIT) expect(seen.has(id)).toBe(false)
      expect(unplaced).toEqual([])
      expect(stationsOf(line).find((s) => s.id === 'past')).toMatchObject({ state: 'building', lessons: [] })
    }
    const { line, unplaced } = buildLine(catalogOf([...OLD.map((id) => mod(id, 3)), mod('plans-tomorrow', 15)]), {})
    expect(unplaced).toEqual([])
    const plans = stationsOf(line).find((s) => s.id === 'plans')!
    expect(plans.state).toBe('open')
    expect(plans.lessons).toHaveLength(15)
    expect(plans.lessons[0].moduleId).toBe('plans-tomorrow')
  })
})

describe('записи: папка по префиксу', () => {
  it('свой модуль, «Мой день», «По городу», числа', () => {
    expect(clipUrl('past-yesterday:gushin')).toBe('/audio/past-yesterday/gushin.m4a')
    expect(clipUrl('md:coffee')).toBe('/audio/myday/coffee.m4a')
    expect(clipUrl('city:cafe')).toBe('/audio/city/cafe.m4a')
    expect(clipUrl('num:7')).toBe('/audio/numbers/n/7.m4a')
  })

  it('у каждой карточки колод A1 и «Города» есть слово и файл записи', () => {
    const kit = createKit({ module: 'lk-test', words: {} })
    for (const d of DECKS) {
      expect(d.keys.length, d.tag).toBeGreaterThan(0)
      for (const key of d.keys) {
        expect(kit.W(key)?.ka, key).toBeTruthy()
        const url = clipUrl((kit as any).clipOf(key))
        expect(existsSync(`public${url}`), `${key} → ${url}`).toBe(true)
      }
    }
    for (const t of MUST_RECALL) expect(DECKS.some((d) => d.tag === t), t).toBe(true)
  })
})

describe('повторение', () => {
  it('pick: один день и урок — одни и те же карточки, другой день — другие; только из прошлых модулей', () => {
    const a = pickKeys('past-who', null, 6, { lesson: 3, date: '2026-12-10' })
    expect(pickKeys('past-who', null, 6, { lesson: 3, date: '2026-12-10' })).toEqual(a)
    expect(pickKeys('past-who', null, 6, { lesson: 3, date: '2026-12-11' })).not.toEqual(a)
    expect(new Set(a).size).toBe(6)
    // «По городу» стоит раньше «Кафе и рынка»: еду и цены в его разминки не берём
    const city = pickKeys('city-food', null, 40, { lesson: 0, date: '2026-12-10' })
    expect(city.some((k) => k.startsWith('city:f_') || k.startsWith('city:lari_'))).toBe(false)
    expect(city.some((k) => k.startsWith('city:'))).toBe(true)
    expect(city.some((k) => k.startsWith('md:'))).toBe(true)
  })

  it('pick по тегу отдаёт только этот материал', () => {
    const k = pickKeys('past-yesterday', ['places'], 4, { lesson: 0, date: '2026-12-10' })
    expect(k).toHaveLength(4)
    for (const key of k) expect(key.startsWith('city:')).toBe(true)
  })

  it('use: чужой механики нет в сборке — запасной шаг с меткой; своя подстановка тоже помечается', () => {
    const kit = createKit({ module: 'lk-test', words: {} })
    const step = kit.recall.use('past-yesterday.noSuchLevel', { rows: [] })
    expect(step.fallback).toBe(true)
    expect(step.wants).toBe('past-yesterday.noSuchLevel')
    const own = kit.recall.use('plans-doctor.noSuchLevel', {}, kit.S.bubbleRounds({ pool: ['city:cafe', 'city:bank'], rounds: 1 }))
    expect(own.fallback).toBe(true)
    expect(own.mech).toBe('bubbleRounds')
    expect(kit.mix([kit.recall.random(), own]).fallback).toBe(true)
  })

  it('слово чужого модуля — по ключу с префиксом, со своей картинкой и записью', () => {
    const kit = createKit({ module: 'lk-test', words: { mine: { ka: 'გუშინ', ru: 'вчера' } } })
    expect(kit.W('mine').ru).toBe('вчера')
    expect(kit.W('city:cafe').ka).toBe('კაფე')
    expect(kit.W('md:coffee').ka).toBe('ყავას ვსვამ')
    expect(kit.IC('city:cafe')).toContain('<svg')
    expect((kit as any).clipOf('city:mdHome')).toBe('md:r_sakhlshi')
    expect(kit.scope('md').W('coffee').ka).toBe('ყავას ვსვამ')
  })
})

describe('разбор ответов по правилам модуля', () => {
  it('исправление из словаря, тема для повторения и фраза без слова-действия', () => {
    const kit = createKit({ module: 'lk-test', words: {} })
    const cards = kit.review('გუშინ სახლში ვარ. გუშინ წავედი. გუშინ', {
      fix: { 'ვარ': ['ვიყავი', 'Вчера — <b lang="ka">ვიყავი</b>.', 'был'] }, verbs: ['ვიყავი', 'წავედი', 'ვარ'], topics: { 'был': '«Был дома»' }, ru: { 'გუშინ': 'вчера' },
    })
    expect(cards).toHaveLength(4)
    expect(cards[0].textContent).toContain('1 из 3 без ошибок')
    expect(cards[0].textContent).toContain('«Был дома»')
    expect(cards[1].className).toContain('fix')
    expect(cards[2].className).toContain('ok')
    expect(cards[3].className).toContain('unk')
  })
})

describe('демонстрационный урок набора (только для тестов)', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve())
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false })))
    api.lessonQuestions.mockResolvedValue([1, 2, 3, 4].map((i) => ({ id: `q${i}`, lemma: 'გუშინ', question: `Вопрос ${i}`, options: ['верно', 'неверно'], answerIndex: 0, explanation: '' })) as never)
  })

  it('открывается сразу игрой: разминка первой, шесть шагов', async () => {
    const { container } = render(<Practice moduleId="lk-demo" lessonId={1} progress={defaultProgress} setProgress={() => {}} authenticated navigate={() => {}} />)
    await waitFor(() => expect(container.querySelector('.md .lvl')).toBeTruthy())
    expect(container.querySelector('.md.city.lk')).toBeTruthy()
    expect(container.querySelector('.md .lvl')?.textContent).toContain('Разминка')
    expect(container.querySelectorAll('.md .steps i')).toHaveLength(6)
    expect(isGameLesson('lk-demo', 2)).toBe(true)
    expect(container.querySelector('.md .game')?.getAttribute('data-mech')).toBe('bubbleRounds')
  })

  it('проверка данных: первый шаг — разминка, соседние шаги разные, запасной шаг виден', () => {
    const [L, L2] = lessonsOf(demo)
    expect(L2.mechs).toEqual(['pairsLevel', 'walkLevel'])
    expect(L.review).toBe(true)
    // пока модуля «Вчера» нет в сборке, вместо его «Штампа» встаёт запасной шаг; с модулем — сама механика
    const real = L.mechs[5] === 'stampLevel'
    expect(L.mechs).toEqual(['bubbleRounds', 'episode', 'learnRow', 'sortRounds', 'mix', real ? 'stampLevel' : 'bubbleRounds'])
    expect(L.fallbacks).toEqual(real ? [] : ['Штамп «сделано»'])
    const strict = checkModule(demo, DEMO_DATA, { adds: [2, 0] })
    expect(strict.problems).toEqual(real ? [] : ['урок 1: запасные шаги вместо чужих механик — Штамп «сделано»'])
    expect(checkModule(demo, DEMO_DATA, { allowFallback: true, hasClip: (d: string, id: string) => existsSync(`public/audio/${d}/${id}.m4a`) }).problems).toEqual([])
  })

  it('сверка с материалом плана: незнакомое слово находится', () => {
    expect(georgianOf(DEMO_DATA).sort()).toEqual(['გუშინ', 'მოვდივარ', 'წავედი'].sort())
    expect(checkModule(demo, DEMO_DATA, { allowFallback: true, material: ['გუშინ', 'მოვდივარ'] }).problems).toEqual(['нет в материале плана: «წავედი» (слова: წავედი)'])
  })

  it('демо не зарегистрировано в обычной сборке: флаг — только ?playwright=1 или vitest', () => {
    const src: string = readFileSync('src/lessonkit/Interlude.tsx', 'utf8')
    expect(src).toContain("...(TEST ? { 'lk-demo'")
  })
})

describe('памятка строителю', () => {
  it('каждый пример кода из README.md слово в слово лежит в demo/readme.ts, который компилирует tsc', () => {
    const readme: string = readFileSync('src/lessonkit/README.md', 'utf8')
    const code: string = readFileSync('src/lessonkit/demo/readme.ts', 'utf8')
    const blocks = [...readme.matchAll(/```ts\n([\s\S]*?)```/g)].map((m) => m[1].trim())
    expect(blocks.length).toBe(4)
    for (const b of blocks) expect(code.includes(b), b.slice(0, 60)).toBe(true)
  })
})

describe('метка времени на картинке дела', () => {
  it('отдельной картинкой и поверх картинки дела — одной SVG 64×64 с прежней обводкой', () => {
    expect(timeBadge('past')).toContain('lk-time-past')
    expect(timeBadge('future')).toContain('lk-time-future')
    const src = BASE_ICONS.coffee, out = timed(src, 'past')
    expect(out.match(/<svg/g)).toHaveLength(1)
    expect(out).toContain('viewBox="0 0 64 64"')
    expect(out).toContain('lk-timed-past')
    const root = /^<svg\b([^>]*)>/.exec(src)![1]
    for (const a of root.match(/\s(?:fill|stroke[\w-]*)="[^"]*"/g) ?? []) expect(out).toContain(a.trim())
    expect(out).toContain(src.slice(src.indexOf('>') + 1, src.lastIndexOf('</svg>')))
    expect(timed('не картинка', 'future')).toBe('не картинка')
  })
})

describe('сцены: город для пешехода и камера', () => {
  it('путь Бомборы идёт по тротуарам: в своём ряду — прямо, в другой ряд — через восточный тротуар', () => {
    expect(townRoute(4, 4)).toEqual([townFront(4)])
    expect(townRoute(3, 5)).toEqual([townFront(3), townFront(5)])
    const r = townRoute(0, 8)
    expect(r).toHaveLength(4)
    expect(r[0]).toEqual(townFront(0)); expect(r[3]).toEqual(townFront(8))
    // каждый отрезок — вдоль одной оси
    for (let i = 1; i < r.length; i++) expect(r[i][0] === r[i - 1][0] || r[i][1] === r[i - 1][1]).toBe(true)
  })

  it('направление спрайта по шагу в мире', () => {
    expect([isoDir(1, 0), isoDir(0, 1), isoDir(-1, 0), isoDir(0, -1)]).toEqual([0, 1, 2, 3])
  })

  it('камера комнаты: мир целиком в кадре, обратное преобразование возвращает точку', () => {
    const cam = isoCamera(360, 300, { w: 100, d: 80, up: 40, sin: 0.5 })
    for (const [x, y, z] of [[0, 0, 0], [100, 0, 0], [0, 80, 0], [100, 80, 0], [0, 0, 40], [100, 80, 40]]) {
      const [X, Y] = cam.P(x, y, z)
      expect(X).toBeGreaterThanOrEqual(0); expect(X).toBeLessThanOrEqual(360)
      expect(Y).toBeGreaterThanOrEqual(0); expect(Y).toBeLessThanOrEqual(300)
    }
    const p = cam.P(30, 55)
    const [x, y] = cam.inv(p[0], p[1])
    expect(x).toBeCloseTo(30, 5); expect(y).toBeCloseTo(55, 5)
  })
})

describe('финал-разговор (talkGame)', () => {
  it('второе нажатие «Отправить» ответ не дублирует: кнопка неактивна до следующего вопроса', async () => {
    vi.useFakeTimers()
    try {
      vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve())
      vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false })))
      const kit = createKit({ module: 'lk-test', words: { gushin: { ka: 'გუშინ', ru: 'вчера' }, viqavi: { ka: 'ვიყავი', ru: 'я был' } } })
      const qs = [1, 2].map((n) => ({ q: `Вопрос ${n}`, ka: 'გუშინ', audio: 'gushin', words: ['გუშინ', 'ვიყავი'] }))
      const engine = kit.module({ acts: ['Тест'], plan: [() => { kit.talkGame({ title: 'Разговор', sub: 'финал', who: 'в сети', qs, again: () => {}, bank: [0, 2], final: true }) }], adds: [2] })
      const host = document.createElement('div'); host.className = 'md'; document.body.append(host)
      const off = engine.mount(host, 0, { onExit: () => {}, onDone: () => {} })
      await vi.advanceTimersByTimeAsync(1500)
      const send = () => host.querySelector<HTMLButtonElement>('.qrow .send')!
      expect(send().disabled).toBe(true)
      host.querySelector<HTMLButtonElement>('.tray .chip')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      host.querySelector<HTMLElement>('.tray .chip')!.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      host.querySelector<HTMLElement>('.tray .chip')!.dispatchEvent(new Event('pointerup', { bubbles: true }))
      await vi.advanceTimersByTimeAsync(50)
      const first = send()
      if (first.disabled) {
        // в jsdom касание плитки могло не сработать — ответ набираем сами
        host.querySelector<HTMLButtonElement>('.qrow .type')!.click()
        const ta = host.querySelector<HTMLTextAreaElement>('textarea')!
        ta.value = 'გუშინ ვიყავი'; ta.dispatchEvent(new Event('input', { bubbles: true }))
      }
      expect(first.disabled).toBe(false)
      const click = first.onclick!
      first.click(); first.click()
      // и обработчик, вызванный напрямую (нажатие успело встать в очередь), второго сообщения не даёт
      click.call(first, new MouseEvent('click') as PointerEvent)
      expect(host.querySelectorAll('.chat .msg.me')).toHaveLength(1)
      expect(first.disabled).toBe(true)
      // следующий вопрос: кнопка новая и снова ждёт ответа
      await vi.advanceTimersByTimeAsync(3000)
      expect(host.querySelectorAll('.chat .msg.her')).toHaveLength(2)
      expect(send()).not.toBe(first)
      expect(host.querySelectorAll('.chat .msg.me')).toHaveLength(1)
      off()
      host.remove()
    } finally { vi.useRealTimers() }
  })
})
