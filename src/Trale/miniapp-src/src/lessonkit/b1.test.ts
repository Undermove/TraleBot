// Основа уровня B1 (план B1, раздел 4): заготовки модулей скрыты от учеников, повторение с весами B1,
// проверки историй и «Пишу сам», клавиатура, разбор правилами без ИИ, метка «раньше, подолгу».
import { describe, it, expect } from 'vitest'
// @ts-ignore — тесты идут в Node, а типов Node в мини-аппе нет
import { existsSync, readFileSync } from 'node:fs'
import { withoutHidden } from '../api'
import type { CatalogDto } from '../types'
import { B1_MODULES, B1_MODULE_IDS, HIDDEN_MODULE_IDS } from './modules'
import { B1_STORIES } from '../b1/stories'
import { COURSE_ORDER, createKit, mechanicOf, vocOf } from '.'
import { pastOf } from './recall'
import { checkStories, checkWriteOpts } from './testkit'
import { checkWrite, matchCount, wordsOf } from './write'
import { kbd, KA_LETTERS } from './keyboard'
import { estimateTiming, VOICE_NAME, whoIcon } from './story'
import { photo, timeBadge, timed } from './timeBadge'
import { SATURDAY, SATURDAY_QS } from './demo/saturday'
import type { StoryTiming } from './data'

describe('заготовки модулей B1', () => {
  it('девять модулей по порядку курса, у каждого папка; модуль либо строится (soon, 0 уроков), либо готов (15 уроков)', () => {
    expect(B1_MODULE_IDS).toEqual(['before-child', 'before-suddenly', 'before-road', 'like-taste', 'like-feel', 'like-gift', 'if-then', 'if-dream', 'if-why'])
    for (const m of B1_MODULES) {
      if (m.soon) expect(m.lessons, m.id).toBe(0)
      else expect(m.lessons, m.id).toBe(15)
      for (const f of ['meta', 'data', 'art', 'mechanics', 'stories', 'engine']) expect(existsSync(`src/b1/${m.id}/${f}.ts`), `${m.id}/${f}.ts`).toBe(true)
    }
    expect(Object.keys(B1_STORIES)).toEqual(B1_MODULE_IDS)
  })

  it('каталог с сервера не показывает ученикам модуль, пока он строится', () => {
    const cat = { botUsername: 'b', miniAppEnabled: true, modules: [{ id: 'past-yesterday' }, { id: 'before-child' }, { id: 'if-why' }] } as unknown as CatalogDto
    expect(withoutHidden(cat).modules.map((m) => m.id)).toEqual(['past-yesterday', ...['before-child', 'if-why'].filter((id) => !HIDDEN_MODULE_IDS.has(id))])
    for (const m of B1_MODULES) expect(HIDDEN_MODULE_IDS.has(m.id), m.id).toBe(!!m.soon || m.lessons === 0)
  })

  it('модули B1 стоят в порядке курса после A2; пустой модуль в повторение не попадает', () => {
    const at = COURSE_ORDER.indexOf('before-child')
    expect(at).toBeGreaterThan(COURSE_ORDER.indexOf('plans-yard'))
    expect(COURSE_ORDER.slice(at, at + B1_MODULE_IDS.length)).toEqual(B1_MODULE_IDS)
    for (const m of B1_MODULES.filter((x) => x.soon)) expect(Object.keys(vocOf(m.id)!.words), m.id).toEqual([])
  })
})

describe('повторение B1 (раздел 4.4): прошлый модуль 40%, остальные B1 30%, A2 20%, A1 10%', () => {
  it('веса и группы у модуля B1', () => {
    const { groups } = pastOf('like-taste')
    expect(groups.map(([w]) => w)).toEqual([0.4, 0.3, 0.2, 0.1])
    expect(groups[0][1]).toEqual(['before-road'])
    expect(groups[1][1]).toEqual(['before-child', 'before-suddenly'])
    expect(groups[2][1]).toContain('past-yesterday')
    expect(groups[2][1]).toContain('city')
    expect(groups[3][1]).toEqual(['alphabet', 'intro', 'numbers', 'my-day'])
  })
  it('у модуля A2 — как было: 40 / 35 / 25', () => {
    expect(pastOf('plans-doctor').groups.map(([w]) => w)).toEqual([0.4, 0.35, 0.25])
    expect(pastOf('plans-yard').groups.map(([w]) => w)).toEqual([0.4, 0.35, 0.25])
  })
  it('готовые шаги разминок B1 — механики A2 по имени, с меткой механики', () => {
    for (const n of ['past-yesterday.stampLevel', 'past-yesterday.trailLevel', 'plans-tomorrow.timelineLevel', 'plans-requests.doLevel', 'plans-directions.houseLevel']) expect(mechanicOf(n), n).toBeTypeOf('function')
    const kit = createKit({ module: 'lk-demo', words: {} })
    expect(kit.recall.pastYesterday.stamp().mech).toBe('stampLevel')
    expect(kit.recall.pastYesterday.trail().mech).toBe('trailLevel')
    expect(kit.recall.plansTomorrow.timeline().mech).toBe('timelineLevel')
    expect(kit.recall.plansRequests.do().mech).toBe('doLevel')
    expect(kit.recall.plansDirections.house().mech).toBe('houseLevel')
  })
})

describe('истории на слух', () => {
  it('демо-история «Суббота Бомборы»: кадры, голоса, вопросы и запись на месте', () => {
    const qs = { saturday: SATURDAY_QS }
    const has = (d: string, f: string) => existsSync(`public/audio/${d}/${f}`)
    expect(checkStories([SATURDAY], { qs, lines: [7, 12], hasFile: has, dir: 'lk-demo' })).toEqual([])
  })
  it('проверка ловит кривую историю: мало реплик, нет кадра, вопрос на несуществующую реплику', () => {
    const bad = { ...SATURDAY, id: 'bad', lines: SATURDAY.lines.slice(0, 3).map((l, i) => (i === 2 ? { ...l, frame: 9 } : l)) }
    const p = checkStories([bad], { qs: { bad: { 1: [{ ask: '?', options: ['a', 'b'], right: 0, line: 5 }] } } })
    expect(p).toContain('история «bad»: 3 реплик (нужно 8–12)')
    expect(p).toContain('история «bad», реплика 3: кадра 9 нет')
    expect(p).toContain('история «bad», ступень 1, вопрос 1: реплики 5 нет')
  })
  it('истории модулей B1 (пока пустые) проходят проверку', () => {
    for (const [id, list] of Object.entries(B1_STORIES)) expect(checkStories(list, { dir: id }), id).toEqual([])
  })
  it('время слов: из json скрипта озвучки совпадает с репликами; без json — оценка по длине', () => {
    const t: StoryTiming = JSON.parse(readFileSync('public/audio/lk-demo/story-saturday.json', 'utf8'))
    expect(t.lines.length).toBe(SATURDAY.lines.length)
    t.words.forEach((ws, i) => expect(ws.map(([w]) => w).join(' ')).toBe(SATURDAY.lines[i].ka.replace(/[.!?,]/g, '')))
    const e = estimateTiming(SATURDAY)
    expect(e.lines.length).toBe(SATURDAY.lines.length)
    expect(e.lines.every(([s, f], i) => f > s && (i === 0 || s > e.lines[i - 1][1]))).toBe(true)
  })
  it('кто это сказал: у каждого голоса имя и лицо-картинка (SVG, без эмодзи)', () => {
    for (const v of ['nino', 'bombora', 'cat', 'old', 'grand', 'kid', 'teller'] as const) {
      expect(VOICE_NAME[v]).toBeTruthy()
      expect(whoIcon(v)).toMatch(/^<svg/)
    }
  })
})

describe('«Пишу сам»: чек-лист и разбор правилами', () => {
  const need = [{ label: 'вчера', hasAny: ['გუშინ'] }, { label: 'две формы на ედი', endsWith: ['ედი'], count: 2 }]
  it('строка чек-листа считает разные подходящие слова; хвост длиннее слова не считается', () => {
    expect(wordsOf('გუშინ წავედი, მოვედი.')).toEqual(['გუშინ', 'წავედი', 'მოვედი'])
    expect(matchCount(['წავედი', 'წავედი', 'ედი'], need[1])).toBe(1)
    expect(checkWrite(['გუშინ წავედი'], need)).toEqual([true, false])
    expect(checkWrite(['გუშინ წავედი', 'მერე მოვედი'], need)).toEqual([true, true])
  })
  it('образцы rules.sample закрывают свой чек-лист (демо-урок) и проверка ловит недостающее', () => {
    const o = { topic: 't', ask: { ka: 'გუშინ', ru: 'вчера' }, min: 2, need, rules: { sample: ['გუშინ წავედი', 'მერე მოვედი'] } }
    expect(checkWriteOpts(o)).toEqual([])
    expect(checkWriteOpts({ ...o, rules: { sample: ['გუშინ'] } })).toEqual(['writeLevel: образцов 1, а просим 2', 'writeLevel: образец «გუშინ» — меньше двух слов', 'writeLevel: образцы не закрывают «две формы на ედი»'])
  })
  it('незнакомое слово (soft) не ругается и не снимает балл; без soft — как в A2', () => {
    const kit = createKit({ module: 'lk-demo', words: {} })
    const rules = { ru: { 'გუშინ': 'вчера', 'წავედი': 'я пошёл' }, verbs: ['წავედი'] }
    const soft = kit.review('გუშინ ვისეირნე', { ...rules, soft: true })[1]
    expect(soft.className).toContain('ok')
    expect(soft.textContent).toContain('Это слово я не знаю — проверь сам')
    expect(kit.review('გუშინ ვისეირნე', rules)[1].className).toContain('unk')
    expect(kit.review('გუშინ წავედი', rules)[1].textContent).toContain('Всё верно.')
  })
})

describe('грузинская клавиатура', () => {
  it('буквы, пробел, стирание и «готово»; латиница с физической клавиатуры не набирается', () => {
    const host = document.createElement('div'); document.body.append(host)
    let done = ''
    const p = kbd(host, { onDone: (v) => { done = v } })
    const press = (k: string) => host.querySelector<HTMLElement>(`.lk-key[data-k="${k}"]`)!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    for (const ch of 'გუშინ') press(ch)
    press(' '); press(' '); press('წ')
    expect(p.value()).toBe('გუშინ წ')
    press('⌫'); expect(p.value()).toBe('გუშინ ')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ა' }))
    expect(p.value()).toBe('გუშინ ა')
    p.insert('წავედი'); expect(p.value()).toBe('გუშინ ა წავედი')
    press('⏎'); expect(done).toBe('გუშინ ა წავედი')
    expect(host.querySelectorAll('.lk-key').length).toBe(KA_LETTERS.size + 3)
    p.destroy(); expect(host.querySelector('.lk-kbd')).toBeNull()
  })
})

describe('метка «раньше, подолгу» и фотокарточка в сепии', () => {
  it('третья метка времени — фотокарточка; на картинке дела — той же SVG 64×64', () => {
    expect(timeBadge('long')).toContain('lk-time-long')
    expect(timed('<svg viewBox="0 0 64 64"><circle r="4"/></svg>', 'long')).toContain('lk-timed-long')
  })
  it('photo(): картинка в рамке, один фильтр сепии со своим id', () => {
    const out = photo('<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="10" fill="red"/></svg>', 'x')
    expect(out).toContain('id="b1-sepia-x"')
    expect(out.match(/<filter/g)!.length).toBe(1)
    expect(out).toContain('<circle cx="32" cy="32" r="10" fill="red"/>')
  })
})
