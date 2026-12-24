// Проверки модуля «Спор до конца»: план уроков, копилка, записи, истории, башни, весы, дела, «Пишу сам»;
// весь грузинский взят из таблицы материала (3.11 плана B2.3, material.json рядом), а каждое объяснение ошибки
// говорит именно о том слове, на котором человек ошибся.
import { describe, expect, it, vi } from 'vitest'
import { checkModule, checkStories, checkWriteOpts } from '../../lessonkit/testkit'
import material from './material.json'

vi.mock('./mind-debate.css', () => ({}))

const SRC = import.meta.glob(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const FILES = Object.keys(import.meta.glob('/public/audio/mind-debate/*'))
const KA = /[ა-ჿ]+/g
const rows = (material as { rows: { ka: string }[] }).rows.map((r) => r.ka)
const words = new Set(rows.flatMap((r) => r.match(KA) ?? []))
// имя без хвостика (ловушка), хвостик из объяснений и заголовок модуля (en.wiktionary.org/wiki/კამათი)
const PARTS = ['ნინო', 'ს', 'კამათი']
const norm = (s: string) => s.replace(/[.!?]+$/g, '').trim()
const bare = (s: string) => ` ${s.replace(/[.,!?]/g, '')} `
const kaIn = (html: string) => [...html.matchAll(/<b lang="ka">([^<]+)<\/b>/g)].map((m) => m[1])
const plain = (html: string) => html.replace(/<[^>]+>/g, '')

describe('mind-debate', () => {
  it('план уроков, копилка, записи, материал', async () => {
    const { default: engine, ADDS } = await import('./engine')
    const { DATA } = await import('./data')
    const r = checkModule(engine, DATA, { adds: ADDS, material: rows, hasClip: (d, id) => FILES.includes(`/public/audio/${d}/${id}.m4a`) })
    // соседние модули B2 строятся параллельно: пока механики соседа нет в сборке, в разминке — запасной шаг
    const need: Record<number, [() => Promise<{ MECHANICS: Record<string, unknown> }>, string][]> = {
      1: [[() => import('../mind-agree/mechanics'), 'ropeLevel']], 8: [[() => import('../mind-agree/mechanics'), 'coolLevel']],
      3: [[() => import('../mind-should/mechanics'), 'platformLevel']], 9: [[() => import('../mind-should/mechanics'), 'rewindLevel']],
      12: [[() => import('../real-which/mechanics'), 'lineupLevel']], 13: [[() => import('../say-told/mechanics'), 'gossipLevel'], [() => import('../mind-should/mechanics'), 'rewindLevel']],
    }
    const waiting = new Set<number>()
    for (const [n, list] of Object.entries(need)) for (const [load, name] of list) if (!(await load()).MECHANICS[name]) waiting.add(+n)
    expect(r.problems.filter((p) => { const m = /^урок (\d+): запасные шаги/.exec(p); return !(m && waiting.has(+m[1])) })).toEqual([])
    expect(r.lessons).toHaveLength(15)
  })

  it('каждая фраза данных есть в материале целиком (или куском реплики, или это одно слово из материала)', async () => {
    const { DATA } = await import('./data')
    const known = new Set(rows.map(norm))
    const bad = [...Object.values(DATA.WORDS), ...Object.values(DATA.PHRASES)].map((w) => norm(w.ka))
      .filter((s) => !known.has(s) && !rows.some((x) => bare(x).includes(bare(s))) && !(s.match(KA)?.length === 1 && words.has(s)))
    expect(bad).toEqual([])
  })

  it('весь грузинский в файлах модуля — из material.json', () => {
    const bad: string[] = []
    expect(Object.keys(SRC).length).toBeGreaterThanOrEqual(12)
    for (const [f, src] of Object.entries(SRC)) for (const w of src.match(KA) ?? []) if (!words.has(w) && !PARTS.includes(w)) bad.push(`${f}: ${w}`)
    expect([...new Set(bad)]).toEqual([])
  })

  it('истории: реплики, кадры, вопросы и записи; ступени по частям', async () => {
    const { STORIES, STORY_QS } = await import('./stories')
    expect(STORIES).toHaveLength(5)
    expect(checkStories(STORIES, { qs: STORY_QS, hasFile: (d, f) => FILES.includes(`/public/audio/${d}/${f}`), dir: 'mind-debate' })).toEqual([])
    expect(Object.fromEntries(Object.entries(STORY_QS).map(([k, v]) => [k, Object.keys(v).join()]))).toEqual({ khinkali: '1', flat: '2', fish: '3,4', witness: '5', verdict: '5' })
  })

  it('башни: порядок держится на ролях, у каждого неверного хода — объяснение про этот самый блок', async () => {
    const { TOWERS, check, connOf, whyNot } = await import('./towers')
    const { DATA } = await import('./data')
    const { ART } = await import('./art')
    const seen = new Set<string>()
    for (const [id, T] of Object.entries(TOWERS)) {
      const keys = T.blocks.map((b) => b.key)
      expect(T.spies.length, id).toBeGreaterThan(0)
      expect(ART['ep_brick']).toBeTruthy()
      // пройти башню и на каждой высоте попробовать все блоки
      const placed: string[] = []
      while (placed.length < keys.length) {
        for (const k of [...keys.filter((x) => !placed.includes(x)), ...T.spies.map((s) => s.key)]) {
          const r = check(T.blocks, placed, k)
          if (r.ok) continue
          const why = whyNot(id, k, r.miss), first = kaIn(why)[0]
          seen.add(r.miss)
          if (r.miss === 'spy') { if (first) expect(DATA.WORDS[k].ka, `${id}/${k}: ${why}`).toContain(first) } else {
            expect(first, `${id}/${k}: ${why}`).toBe(connOf(k))
            expect(plain(why), why).not.toContain('undefined')
            // просим то, чего ещё нет: мнение или первую причину
            const ask = kaIn(why)[1]
            if (ask) expect(T.blocks.some((b) => !placed.includes(b.key) && DATA.WORDS[b.key].ka.startsWith(ask)), `${id}/${k}: ${why}`).toBe(true)
          }
        }
        const next = keys.find((k) => !placed.includes(k) && check(T.blocks, placed, k).ok)!
        expect(next, `${id}: некуда ходить`).toBeTruthy(); placed.push(next)
      }
      for (const s of T.spies) expect(keys).not.toContain(s.key)
    }
    expect([...seen].sort()).toEqual(['early', 'nofirst', 'roof', 'spy'])
  })

  it('весы: фраза складывается из минуса и плюса, объяснение — про взятую плитку и её чашу', async () => {
    const { ARMS, whyArm } = await import('./towers')
    const { DATA } = await import('./data')
    for (const [id, A] of Object.entries(ARMS)) {
      const full = A.glue === 'samag' ? `${A.con.ka}, სამაგიეროდ ${A.pro.ka}` : `ერთი მხრივ, ${A.con.ka}, მეორე მხრივ, ${A.pro.ka}`
      expect(norm(DATA.WORDS[A.key].ka), id).toBe(full)
      const all = [A.con, A.pro, ...A.spies]
      expect(new Set(all.map((x) => x.ka)).size, id).toBe(4)
      for (const side of ['con', 'pro'] as const) for (const x of all) if (x !== A[side]) {
        const why = whyArm(A, side, x)
        expect(kaIn(why)[0]).toBe(x.ka); expect(why).toContain(x.ru)
        expect(why).toMatch(A.spies.includes(x) ? /Это про другое/ : side === 'con' ? /Это плюс!/ : /Это минус!/)
      }
    }
  })

  it('дела: верный ход один, объяснение называет слово, на котором ошиблись, и правду о выбранном', async () => {
    const { CASES, SPOTS, THING_RU, AT_RU, whyPaw, whyPhoto, whySpot } = await import('./cases')
    const { DATA } = await import('./data')
    const W = (k: string) => DATA.WORDS[k]
    for (const [id, K] of Object.entries(CASES)) {
      expect(K.id).toBe(id); expect(DATA.PHRASES[K.ask], id).toBeTruthy()
      for (const w of K.witness) {
        expect(w.spots.filter((s) => s === w.at), id).toHaveLength(1)
        expect(W(w.say).ka).toContain(w.word)
        for (const s of w.spots) { expect(SPOTS[s], s).toBeTruthy(); if (s === w.at) continue; const why = whySpot(w, s); expect(kaIn(why)).toEqual([w.word]); expect(why).toContain(w.ru); expect(why).toMatch(/А ты (поставил|открыл)/) }
      }
      for (const c of K.claims) {
        const why = whyPaw(c), said = kaIn(why)
        // первое, что объясняем, — слова самого гуся
        expect(W(c.say).ka, `${id}/${c.say}`).toContain(said[0])
        expect(why).toMatch(c.paw === 'nothing' ? /ничего не доказывает/ : /переврал|спорим|Спорь/)
        // «переврал» — значит, настоящий свидетель этого дела сказал другое, и оно названо
        if (/переврал/.test(why)) expect(K.witness.some((w) => W(w.say).ka.includes(said[1])), why).toBe(true)
      }
      const p = K.proof
      if (p.a) expect(W(p.say).ka).toContain(p.a.word)
      expect(W(p.say).ka).toContain(p.b.word)
      const pics = [p.ok, ...p.others]
      expect(new Set(pics.map((x) => `${x.a}-${x.b}`)).size, id).toBe(4)
      for (const x of pics) { expect(THING_RU[x.a], x.a).toBeTruthy(); expect(AT_RU[x.b], x.b).toBeTruthy() }
      for (const x of p.others) {
        const why = whyPhoto(p, x), byThing = !!p.a && x.a !== p.ok.a
        if (!byThing) expect(x.b, `${id}: фото ${x.a}-${x.b} тоже верное`).not.toBe(p.ok.b)
        expect(kaIn(why)).toEqual([byThing ? p.a!.word : p.b.word])
        expect(why).toContain(byThing ? THING_RU[x.a] : AT_RU[x.b])
      }
      for (const b of [K.twist, ...K.speech]) {
        const ans = W(b.say).ka.split(' ')
        expect(new Set(ans).size, b.say).toBe(ans.length)
        expect(b.traps.length).toBeGreaterThan(0)
        for (const t of b.traps) {
          expect(ans, `${b.say}: ${t.t}`).not.toContain(t.t)
          expect(kaIn(t.why)[0].split(' ')[0], `${b.say}: ${t.why}`).toBe(t.t)
          // остальное, что названо в объяснении, — слова ответа
          for (const x of kaIn(t.why).slice(1)) expect(bare(W(b.say).ka), `${b.say}: ${t.why}`).toContain(bare(x))
        }
      }
      // «оказывается, съел…» и «надо было сказать» — деятель с хвостиком
      for (const b of [K.twist, ...K.speech]) if (/(შეუჭამია|აუღია|გაუღია|უნდა ეთქვა|უნდა გაეღო)/.test(W(b.say).ka)) expect(W(b.say).ka).toMatch(/(ბომბორას|ნინოს|ძაღლს|კატას)/)
    }
  })

  it('картинки: у каждого слова и вопроса историй есть рисунок, у картинок модуля — разный рисунок', async () => {
    const { DATA } = await import('./data')
    const { ART, photo } = await import('./art')
    const { CASES } = await import('./cases')
    const { TOWERS, ARMS } = await import('./towers')
    const { THINGS } = await import('./things')
    const { STORY_QS } = await import('./stories')
    expect(Object.entries(DATA.WORDS).filter(([, w]) => !ART[String(w.ic)]).map(([k]) => k)).toEqual([])
    for (const lv of Object.values(STORY_QS)) for (const qs of Object.values(lv)) for (const q of qs ?? []) if (q.icons) {
      for (const ic of q.icons) expect(String(ic), q.ask).toMatch(/^<svg/)
      expect(new Set(q.icons).size, q.ask).toBe(q.icons.length)
    }
    const bodies = Object.entries(ART).map(([k, v]) => [k, v.replace(/data-art="[^"]*"/, '')])
    expect(bodies.filter(([k, v], i) => !String(k).startsWith('ep_') && bodies.findIndex(([, x]) => x === v) !== i).map(([k]) => k)).toEqual([])
    for (const v of Object.values(ART)) expect(v).not.toMatch(/undefined|NaN/)
    for (const K of Object.values(CASES)) for (const x of [K.proof.ok, ...K.proof.others]) expect(photo(x.a, x.b)).not.toMatch(/undefined|NaN/)
    for (const T of Object.values(TOWERS)) for (const b of T.blocks) expect(THINGS[b.pic], b.pic).toBeTruthy()
    for (const A of Object.values(ARMS)) expect(THINGS[A.pic], A.pic).toBeTruthy()
  })

  it('«Пишу сам»: образцы закрывают чек-лист и проходят разбор без исправлений', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    for (const [k, o] of Object.entries(WRITES)) expect(checkWriteOpts(o, k)).toEqual([])
    const kit = createKit({ module: 'it-test', words: {} })
    for (const o of Object.values(WRITES)) {
      const html = kit.review(o.rules.sample!.join('\n'), o.rules).map((c) => c.innerHTML).join(' ')
      expect(html).not.toMatch(/<ins>|исправ|Добавь/)
    }
  })

  it('разбор: вторая сторона и хвостик у того, кто сделал', async () => {
    const { WRITES } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    const txt = (s: string) => kit.review(s, WRITES.verdict.rules).map((c) => c.innerHTML).join(' ')
    expect(txt('ერთი მხრივ მთაში ცივა')).toMatch(/მეორე მხრივ/)
    expect(txt('თურმე ბომბორა ტორტი შეუჭამია')).toMatch(/<ins>ბომბორას/)
    expect(txt('ბომბორა ჯერ მაცივარი უნდა გაეღო')).toMatch(/<ins>ბომბორას/)
    expect(txt('თურმე თევზი მაცივარში ყოფილა')).not.toMatch(/<ins>/)
  })

  it('разговоры: верный ответ — «Всё верно», каждая ловушка поправляется, у каждого слова есть перевод', async () => {
    const { TALK_RULES, TALKS } = await import('./engine')
    const { createKit } = await import('../../lessonkit')
    const kit = createKit({ module: 'it-test', words: {} })
    const card = (w: string[]) => kit.review(w.join(' '), TALK_RULES)[1]!
    const bad: string[] = []
    expect(TALKS).toHaveLength(8)
    for (const q of TALKS) {
      const c = card(q.answer)
      if (!c.classList.contains('ok') || /не знаю|…/.test(c.textContent!)) bad.push(`верный: ${q.answer.join(' ')} → ${c.textContent}`)
      for (const w of [...q.answer, ...q.traps]) if (!TALK_RULES.ru![w]) bad.push(`нет перевода: ${w}`)
      for (const t of q.traps) {
        // ловушка вместо любого слова ответа — просим именно пропавшее слово
        q.answer.forEach((lost, i) => { const h = card(q.answer.map((w, j) => (j === i ? t : w))); if (!h.innerHTML.includes(`<ins>${lost}</ins>`) || h.classList.contains('ok') || !h.innerHTML.includes(t)) bad.push(`${t} вместо ${lost}: ${h.textContent}`) })
        // и лишней
        const h = card([...q.answer, t]); if (!h.innerHTML.includes(`<s>${t}</s>`) || h.classList.contains('ok')) bad.push(`${t} лишнее: ${h.textContent}`)
      }
      if (q.traps.length > 1 && q.answer.length > 3) { const h = card([...q.answer.slice(2), ...q.traps]); if (q.traps.some((t) => !h.innerHTML.includes(`<s>${t}</s>`))) bad.push(`две ловушки: ${h.textContent}`) }
    }
    expect(bad).toEqual([])
  })
})
