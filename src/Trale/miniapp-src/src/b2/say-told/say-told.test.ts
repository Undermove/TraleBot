// Проверки модуля «Он сказал, что…»: план уроков, копилка, записи, истории, «Пишу сам», раунды двух игр, главное правило модуля
// (с хвостиком слова не меняются, после რომ «я» становится «он») и весь грузинский — из таблицы материала (material.json).
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkTalk, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./say-told.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const CLIPS = Object.keys(import.meta.glob('/public/audio/*/*.m4a'))
const FILES = Object.keys(import.meta.glob('/public/audio/say-told/*'))
const KA = /[ა-ჿ]+/g
const { rows, extra } = material as { rows: { ka: string; status: string }[]; extra: { ka: string }[] }
const text = [...rows, ...extra].map((r) => r.ka)
const words = new Set(text.flatMap((r) => r.match(KA) ?? []))
const bare = (s: string) => s.replace(/[.!?]+$/g, '').trim()
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const kit = { shuffle, deck: <T,>(p: T[]) => { let b: T[] = []; return () => { if (!b.length) b = shuffle(p); return b.shift()! } } }
/** «Сами слова»: без хвостика и чёрточки. */
const stem = (s: string) => bare(s).replace(/(-თქო|-მეთქი|ო)$/, '')

describe('say-told', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, hasClip: (d, id) => CLIPS.includes(`/public/audio/${d}/${id}.m4a`) })
    expect(r.problems).toEqual([])
    expect(r.lessons).toHaveLength(15)
  }, 30_000)

  it('каждая фраза данных и историй — строка таблицы или её целый кусок (сами слова — без хвостика)', async () => {
    const { DATA } = await import('./data')
    const { STORIES } = await import('./stories')
    const all = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES), ...STORIES.flatMap((s) => s.lines)].map((w) => w.ka)
    const known = text.map(bare)
    expect(all.filter((s) => { const b = bare(s); return !known.some((r) => r === b || r.endsWith(' ' + b) || r.startsWith(b + ' ') || stem(r).endsWith(' ' + b) || stem(r) === b) })).toEqual([])
    expect(rows.every((r) => ['✔', '✔¹', '✔п'].includes(r.status))).toBe(true)
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    // куски разборов и чек-листов: конец слова, слитное написание хвостика (на клавиатуре нет чёрточки), буквы для мультиков, ловушка финала
    const glued = new Set([...words].flatMap((w) => [`${w}თქო`, `${w}მეთქი`, `${w}ო`]))
    const parts = new Set(['აო', 'ლო', 'ეო', 'იო', 'რო', 'მ', 'ლ', 'კ', 'ვთქვი', 'არის', 'შიაო', 'ვარო', 'ბებიას', 'ბებიამ', 'იყიდა', 'ვნახე', 'ა', 'ჿ'])
    const bad: string[] = []
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!words.has(w) && !glued.has(w) && !parts.has(w) && ![...words].some((x) => x === w + 'ო')) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('главное правило: с хвостиком чужие слова повторяются как есть, после რომ хвостика нет и слова другие', async () => {
    const { DATA, NEWS, ERRANDS, TAILS } = await import('./data')
    const ka = (k: string) => DATA.PHRASES[k].ka
    for (const n of NEWS) {
      expect(bare(ka(n.p)), n.id).toBe(`${n.who} ${bare(ka(n.dir))}ო`)
      if (!n.faces) continue
      const body = (w: string) => [n.fix, w].filter(Boolean).join(' ')
      expect(bare(ka(n.dir)), n.id).toBe(body(n.faces[0]))
      expect(bare(ka(n.t!)), n.id).toBe(`${n.who} რომ ${body(n.faces[2])}`)
      expect(bare(ka(n.t!)).endsWith('აო')).toBe(false)
      expect(new Set(n.faces).size).toBe(3)
    }
    for (const e of ERRANDS) expect(bare(ka(e.full)), e.id).toBe(`${e.to === 'nino' ? 'ნინოს' : 'ბებიას'} უთხარი, ${e.quote}-თქო`)
    for (const t of TAILS) expect(bare(ka(t.full)), t.id).toBe(`${t.frame} ${t.quote}${{ o: 'ო', tko: '-თქო', metki: '-მეთქი' }[t.tail]}`)
  })

  it('телефон: врёт только шутник, остальные передают, что услышали; починка собирает верную фразу', async () => {
    const { phoneRounds } = await import('./mechanics')
    const { CASES, DATA } = await import('./data')
    const { ACT_NAMES } = await import('./scene')
    for (const c of CASES) {
      expect(bare(DATA.PHRASES[c.truth.p].ka), c.id).toBe([c.pre, c.right, c.post].filter(Boolean).join(' '))
      expect(c.tiles[0]).toBe(c.right); expect(new Set(c.tiles).size).toBe(3)
      for (const t of c.tiles.slice(1)) expect(c.why[t], `${c.id}: ${t}`).toBeTruthy()
      for (const l of c.lies) expect(c.tiles, c.id).toContain(l.tile)
      for (const a of [c.act, ...c.lies.map((l) => l.act)]) expect(ACT_NAMES).toContain(a)
    }
    const seats = new Set<number>(); let retold = 0
    for (let k = 0; k < 80; k++) for (const chain of [3, 4, 5] as const) for (const double of [false, true]) {
      const list = phoneRounds(kit, { rounds: 3, chain, double, retell: true })
      for (const r of list) {
        expect(r.chain).toHaveLength(chain); expect(new Set(r.chain).size).toBe(chain)
        expect(r.outs.filter((o) => o.liar)).toHaveLength(double ? 2 : 1)
        expect(r.liars).toEqual(r.outs.flatMap((o, i) => (o.liar ? [i] : [])))
        r.liars.forEach((l) => seats.add(l))
        for (let i = 0; i < r.liars[0]; i++) expect([r.c.truth.p, r.c.truth.t]).toContain(r.outs[i].k)
        const last = r.c.lies.find((l) => l.p === r.outs[chain - 1].k || l.t === r.outs[chain - 1].k)
        expect(last, 'последний слышит враньё').toBeTruthy(); expect(r.act).toBe(last!.act)
        if (r.outs.some((o) => !o.liar && o.k.startsWith('t_'))) retold++
      }
    }
    expect(seats.size).toBe(5); expect(retold).toBeGreaterThan(20)
  })

  it('корзинка: верный набор один на каждого соседа, каждая ошибка кончается по-своему', async () => {
    const { gossipRounds, judge } = await import('./mechanics')
    const tails = [null, 'o', 'tko', 'metki'] as const
    for (const o of [{ to: 'parrot' }, { to: 'teller' }, { to: 'both' }, { to: 'cat' }, { to: 'parrot', tails: 3 }, { to: 'both', tails: 3 }] as const) for (let k = 0; k < 30; k++) for (const r of gossipRounds(kit, { rounds: 6, ...o })) {
      const good: string[] = []
      const dir = r.news?.dir ?? r.errand?.quote ?? r.tail!.quote
      for (const quote of [dir, 'x']) for (const face of r.news ? [0, 1, 2] : [0]) for (const rom of r.news ? [false, true] : [false]) for (const tail of tails) for (const dest of r.errand ? (['nino', 'granny'] as const) : [undefined]) {
        if (r.tail && quote === 'x') continue
        if (judge(r, { quote, face, rom, tail, dest }) === 'ok') good.push([quote, face, rom, tail, dest].join())
      }
      expect(good).toHaveLength(1)
    }
    const n = gossipRounds(kit, { rounds: 1, to: 'both', pool: ['hungry'] }).find((r) => r.news)!, d = { quote: 'd_hungry', face: 0, rom: false, tail: null }
    const P = { ...n, to: 'parrot' as const }, T = { ...n, to: 'teller' as const }
    expect(judge(P, d)).toBe('bare')
    expect(judge(P, { ...d, face: 2, tail: 'o' })).toBe('offended')
    expect(judge(P, { ...d, rom: true })).toBe('cough')
    expect(judge(P, { ...d, rom: true, tail: 'o' })).toBe('knot')
    expect(judge(T, { ...d, rom: true })).toBe('glasses')
    expect(judge(T, { ...d, rom: true, face: 1 })).toBe('you')
    // обоим подряд — одна и та же новость
    const both = gossipRounds(kit, { rounds: 4, to: 'both' })
    expect(both[0].news!.id).toBe(both[1].news!.id); expect(both[0].to).not.toBe(both[1].to)
  })

  it('подсказки корзинки — про ту самую ошибку: «я», «ты» и «он» без რომ различаются', async () => {
    const { explain, gossipRounds, judge } = await import('./mechanics')
    const { NEWS, ERRANDS, TAILS } = await import('./data')
    const round = (id: string, to: 'parrot' | 'teller') => gossipRounds(kit, { rounds: 1, to, pool: [id] })[0]
    for (const n of NEWS.filter((x) => x.faces)) {
      const T = round(n.id, 'teller'), P = round(n.id, 'parrot'), d = { quote: n.dir, face: 0, rom: false, tail: null }
      // «я» без რომ — решили, что это про тебя
      expect(judge(T, d)).toBe('bare'); expect(explain(T, d)).toContain('про тебя'); expect(explain(T, d)).toContain(n.faces![0])
      // «он» без რომ — лицо верное, не хватает только რომ
      const he = { ...d, face: 2 }
      expect(judge(T, he)).toBe('norom'); expect(explain(T, he)).toContain('нужен <b lang="ka">რომ</b>'); expect(explain(T, he)).toContain('верно'); expect(explain(T, he)).not.toContain('про тебя'); expect(explain(T, he)).toContain(n.faces![2])
      // «ты» — рассказчик думает, что речь о нём, и с რომ, и без
      for (const rom of [false, true]) { expect(judge(T, { ...d, face: 1, rom })).toBe('you'); expect(explain(T, { ...d, face: 1, rom })).toContain('«ты»') }
      expect(explain(T, { ...d, rom: true })).toContain('— это «я»')
      // лишняя прищепка у рассказчика: любая, а не «чужим — -ო»
      for (const tail of ['o', 'tko', 'metki'] as const) { expect(judge(T, { ...he, tail })).toBe('offended'); expect(explain(T, { ...he, tail })).toContain('без прищепки') }
      expect(explain(T, { ...he, rom: true, tail: 'tko' })).toContain('-თქო')
      // попугай: чужое лицо — «слова не трогай», забытая прищепка — «про тебя», чужая прищепка — «чужим -ო»
      for (const face of [1, 2]) for (const tail of [null, 'o'] as const) expect(explain(P, { ...d, face, tail })).toContain('слова не трогай')
      expect(explain(P, d)).toContain('про тебя'); expect(explain(P, { ...d, tail: 'metki' })).toContain('Чужим')
    }
    const ask = (id: string) => explain(round(id, 'parrot'), { quote: NEWS.find((x) => x.id === id)!.dir, face: 0, rom: false, tail: null })
    expect(ask('where')).toContain('спрашиваешь ты'); expect(ask('bread')).toContain('просишь ты')
    // забытый хвостик в поручениях и «трёх хвостиках» — вопрос «чьи слова?», а не кормёжка Бомборы
    for (const t of TAILS) expect(judge({ to: 'tail', tail: t, full: t.full }, { quote: t.quote, face: 0, rom: false, tail: null })).toBe('whose')
    for (const e of ERRANDS) expect(explain({ to: 'cat', errand: e, full: e.full }, { quote: e.quote, face: 0, rom: false, tail: 'tko', dest: e.to === 'nino' ? 'granny' : 'nino' })).toContain('не к той')
  })

  it('подсказки телефона: честный до шутника, после него, между двумя и пересказчик', async () => {
    const { honestTip } = await import('./mechanics')
    const { CASES } = await import('./data')
    const c = CASES.find((x) => x.id === 'tomorrow')!, ok = { k: c.truth.p, tag: '', liar: false }, lie = { k: c.lies[0].p, tag: '', liar: true }
    const r = (outs: { k: string; tag: string; liar: boolean }[]) => ({ c, chain: ['par', 'curl', 'dog', 'boy'] as const, outs, liars: outs.flatMap((o, i) => (o.liar ? [i] : [])), act: '' }) as unknown as Parameters<typeof honestTip>[0]
    expect(honestTip(r([ok, ok, lie, lie]), 0, new Set(), true)).toBe('Не он: тут новость ещё целая. Прослушивание вернулось')
    expect(honestTip(r([ok, ok, lie, lie]), 1, new Set(), false)).toBe('Не она: тут новость ещё целая.')
    expect(honestTip(r([lie, { ...lie, liar: false }, lie, lie]), 1, new Set(), true)).toContain('Испортили раньше')
    expect(honestTip(r([lie, { ...lie, liar: false }, lie, lie]), 1, new Set([0]), true)).toContain('Второй — дальше')
    expect(honestTip(r([{ ...ok, k: c.truth.t! }, lie, lie, lie]), 0, new Set(), false)).toContain('смысл тот же')
  })

  it('картинки: есть у каждого слова; в одном наборе выбора все разные', async () => {
    const { DATA, CASES, NEWS, ERRANDS, TAILS } = await import('./data')
    const { ART, THINGS } = await import('./art')
    for (const w of Object.values(DATA.WORDS)) expect(ART[String(w.ic)], String(w.ic)).toBeTruthy()
    for (const k of [...CASES, ...NEWS, ...ERRANDS, ...TAILS].map((x) => x.pic)) expect(ART[k], k).toBeTruthy()
    for (const n of NEWS) { expect(THINGS[n.gift], n.gift).toBeTruthy(); expect(new Set([n.dir, ...n.off]).size).toBe(4); for (const k of n.off) expect(DATA.PHRASES[k], k).toBeTruthy() }
    const main = Object.entries(DATA.WORDS).filter(([k]) => !k.startsWith('w_')).map(([, w]) => String(w.ic))
    expect(new Set(main).size).toBe(main.length)
  })

  it('истории: реплики, кадры, вопросы и записи', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'say-told' })).toEqual([])
    for (const byLvl of Object.values(STORY_QS)) for (const qs of Object.values(byLvl)) for (const q of qs ?? []) if (q.icons) { expect(q.icons.every(Boolean), q.ask).toBe(true); expect(new Set(q.icons).size).toBe(q.icons.length) }
    for (const s of STORIES) for (const x of s.lines) if (x.gloss) expect(Object.values(x.gloss).every(Boolean), x.ka).toBe(true)
  })

  it('«Пишу сам»: образцы проходят без исправлений; разбор ловит ром с хвостиком, «я» после რომ и забытый -ო', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const k = createKit({ module: 'sd-test', words: {} })
    for (const [n, o] of Object.entries(WRITES)) {
      expect(checkWriteOpts(o, n)).toEqual([])
      expect(k.review(o.rules.sample!.join('\n'), o.rules).filter((c) => c.classList.contains('fix') || c.classList.contains('unk')).map((c) => c.textContent)).toEqual([])
    }
    const html = (s: string) => k.review(s, WRITES.retell.rules).map((c) => c.innerHTML).join(' ')
    expect(html('კატამ თქვა რომ მშია')).toContain('<ins>შია</ins>')
    expect(html('ნინომ თქვა რომ მოვალო')).toContain('вместе не бывают')
    expect(html('კატამ თქვა მშია')).toContain('<ins>ო</ins>')
    expect(html('კატამ თქვა მშიაო')).not.toContain('<ins>')
  })

  it('разговоры: верный ответ принят, каждая ловушка поправлена — и в своих вопросах, и в чужих', async () => {
    const { FINE, TALK_QS, TALK_RULES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const k = createKit({ module: 'sd-talk', words: {} })
    expect(TALK_QS).toHaveLength(15)
    expect(checkTalk(k.review, TALK_RULES, TALK_QS, { fine: FINE })).toEqual([])
    const html = (s: string) => k.review(s, TALK_RULES)[1]!.innerHTML
    expect(html('ნინომ თქვა, რომ ხვალ მოვალო')).toMatch(/<ins>მოვა<[^]*вместе не бывают/)
    expect(html('ბებიამ მითხრა, პური იყიდა')).toMatch(/<ins>იყიდეო<[^]*как есть/)
    expect(html('ბებიამ მითხრა, პური იყიდა')).not.toContain('<ins>ო</ins>')
    // «потому что мне холодно» — не пересказ: нужно «жарко», а не «он»
    expect(html('იმიტომ, რომ მცივა')).toMatch(/<ins>მცხელა/)
    expect(html('იმიტომ, რომ მცივა')).not.toContain('სცივა')
    // слово в слово без რომ — тоже грамотный ответ
    expect(html('ნინომ თქვა, ხვალ მოვალო')).toContain('Всё верно')
  })

  it('разговоры: условие вопроса видно сразу, а не только в переводе', async () => {
    const { DATA } = await import('./data')
    const { askQ } = await import('./engine')
    const { DATA: WHY } = await import('../../b1/if-why/data')
    for (const q of [...DATA.QUESTIONS, ...WHY.QUESTIONS]) { const t = askQ(q); expect(t.note, q.ru).toBeTruthy(); expect(t.q, q.ru).not.toMatch(/[()]/) }
  })
})
