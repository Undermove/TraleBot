// Новые механики модуля «Потому что и чтобы» (план B1, раздел 13.2): chainLevel «Цепочка» и catArgueLevel «Спор с котом».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('if-why.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена домино (scene.ts) грузится отдельным куском, когда «Цепочка» открывается.
import type { Kit, Lbl, ModuleMechanics, Part } from '../../lessonkit/types'
import { bomboraBody, catBody } from '../../lessonkit/puppets'
import { CHAINS, WHY, STANCE, AGREE, DISAGREE, TO_FORM } from './data'
import type { ChainDef, Glue, WhyTopic, StanceTopic } from './data'
import './if-why.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`
const GLUE_WORDS = ['იმიტომ, რომ', 'იმიტომ რომ', 'ამიტომ', 'რომ', 'რომელიც', 'რომელსაც', 'სადაც', 'რაც', 'ვინც']
const GLUE_RU: Record<string, string> = {
  'იმიტომ, რომ': 'потому что', 'იმიტომ რომ': 'потому что', 'ამიტომ': 'поэтому', 'რომ': 'чтобы / что',
  'რომელიც': 'который', 'რომელსაც': 'которого', 'სადაც': 'где', 'რაც': 'то, что', 'ვინც': 'тот, кто',
}
/** Обманка «не тот клей»: для каждого вида цепочки. */
const WRONG_GLUE: Record<Glue, string> = { because: 'ამიტომ', so: 'იმიტომ, რომ', to: 'ამიტომ', that: 'ამიტომ', which: 'ამიტომ' }

/* ═════════ «Цепочка» (chainLevel) ═════════ */
export interface ChainOpts {
  /** Сколько костяшек в цепочке. */
  links: 3 | 4 | 5
  /** Какие связки: потому что (because), поэтому (so), чтобы (to); для части III — «что» (that) и «который» (which). */
  glue: Glue[]
  /** На слух: цель — запись фразы, перевод — после того как цепочка упала. */
  ear?: boolean
  /** Сколько цепочек подряд (по умолчанию 3, на пять звеньев — 2). */
  rounds?: number
  /** Только эти цепочки (id из data.ts CHAINS). */
  only?: string[]
  hint?: boolean
  lbl?: Lbl
}
/** Цепочка нужной длины: длинные куски режутся по словам, пока костяшек не станет links. */
export function chainOf(c: ChainDef, links: number): string[] | null {
  const parts = [...c.parts]
  while (parts.length < links) {
    let best = -1, bestN = 1
    parts.forEach((p, i) => { const n = p.split(' ').length; if (!GLUE_WORDS.includes(p) && n > bestN) { best = i; bestN = n } })
    if (best < 0) return null
    const w = parts[best].split(' ')
    const cut = Math.ceil(w.length / 2)
    parts.splice(best, 1, w.slice(0, cut).join(' '), w.slice(cut).join(' '))
  }
  return parts.length === links ? parts : null
}
export function chainsFor(glue: Glue[], links: number, only?: string[]): { c: ChainDef; parts: string[] }[] {
  const out: { c: ChainDef; parts: string[] }[] = []
  for (const c of CHAINS) {
    if (only ? !only.includes(c.id) : !glue.includes(c.glue)) continue
    if (!only && links < 5 && c.parts.length === 5) continue
    if (!only && links === 5 && c.parts.length < 4) continue
    const parts = chainOf(c, links)
    if (parts) out.push({ c, parts })
  }
  return out
}

const melody = (kit: Kit) => [523, 659, 784, 1047].forEach((f, i) => kit.later(() => kit.tone(f, 0.14, 'triangle', 0.05), i * 120))

const chainLevel = (kit: Kit) => (stage: HTMLElement, o: ChainOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic } = kit
  let alive = true
  const offs: (() => void)[] = []
  kit.onReset(() => { alive = false; offs.forEach((f) => f()) })
  const ruOf = (s: string) => {
    for (const w of Object.values(kit.WORD)) if (w.ka.replace(/[.!?]$/, '') === s) return w.ru
    return GLUE_RU[s] ?? ''
  }

  // колода цепочек: соседние — разные
  const pool = chainsFor(o.glue, o.links, o.only)
  const n = Math.max(1, o.rounds ?? (o.links === 5 ? 2 : 3))
  const deck = kit.deck(pool)
  const list: typeof pool = []
  for (let i = 0; i < n && pool.length; i++) { let x = deck(); if (list.length && x.c.id === list[list.length - 1].c.id && pool.length > 1) x = deck(); list.push(x) }

  kit.fill(stage)
  stage.classList.add('iw-ch-stage')
  const head = $(`<div class="round iw-head"></div>`)
  const goal = $(`<div class="iw-goal"><button class="iw-say" aria-label="Послушать">${kit.EAR}</button><div class="t"></div></div>`)
  const strip = $(`<div class="iw-strip" aria-label="Цепочка"></div>`)
  const table = $(`<div class="iw-table"></div>`)
  const tray = $(`<div class="iw-tray"></div>`)
  stage.replaceChildren(head, goal, strip, table, tray)
  const goalT = goal.querySelector<HTMLElement>('.t')!
  let r = 0, score = 0, streak = 0, clean = true, at = 0, busy = true, first = !o.lbl && !!o.hint, cur = list[0]
  let t0 = 0, lastPut = 0
  const scoreEl = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Цепочек: <b>${score}</b> из ${list.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  scoreEl()
  goal.querySelector<HTMLElement>('.iw-say')!.onclick = () => kit.say(cur?.c.a)
  ;(window as any).__chain = { r: 0 }

  let sc: import('./scene').DominoScene | null = null
  let goals: import('./scene').Goal[] = ['lamp', 'fish', 'bell', 'flag']
  import('./scene').then(({ makeDominoScene, GOALS }) => {
    if (!alive) return
    goals = GOALS
    sc = makeDominoScene(table, { lesson: kit.lessonNo() + 1, trophies: kit.lessonNo(), reduced: kit.reduced(), tone: (f, d, t, g) => kit.tone(f, d, t as OscillatorType, g), wait: (ms) => kit.wait(ms) })
    offs.push(() => sc?.destroy())
    round()
  })

  function round() {
    if (!alive) return
    untip(); unghost()
    cur = list[r]; at = 0; clean = true
    ;(window as any).__chain = { r, id: cur.c.id }
    const glueIdx = cur.parts.map((p, i) => (GLUE_WORDS.includes(p) ? i : -1)).filter((i) => i >= 0)
    sc?.setChain(cur.parts.length, glueIdx, goals[(kit.lessonNo() + r) % goals.length])
    goalT.innerHTML = o.ear ? `<span class="hid">Слушай и собери цепочку</span>` : `<span class="ru">${cur.c.ru}</span>`
    goal.classList.toggle('ear', !!o.ear)
    strip.innerHTML = cur.parts.map((p, i) => `<span class="iw-slot${GLUE_WORDS.includes(p) ? ' glue' : ''}" data-i="${i}"><i class="pips p${(i % 3) + 1}" style="--c:${['#E01A3C', '#1B5FB0', '#2E8B57', '#8E44AD', '#F59E0B'][i % 5]}"></i><span class="w"></span></span>`).join('')
    // поднос: нужные куски вперемешку + обманки (не тот клей, не та половинка, «куплю» вместо «чтобы купил»)
    const traps = new Set<string>()
    const glue = cur.parts.find((p) => GLUE_WORDS.includes(p))
    const wrongGlue = WRONG_GLUE[cur.c.glue]
    if (wrongGlue && !cur.parts.includes(wrongGlue)) traps.add(wrongGlue)
    for (const d of cur.c.decoy ?? []) if (!cur.parts.includes(d) && traps.size < (o.links >= 5 ? 2 : 2)) traps.add(d)
    if (!glue && traps.size === 0) traps.add('ამიტომ')
    const tiles = kit.shuffle([...cur.parts.map((t, i) => ({ t, i })), ...[...traps].slice(0, 2).map((t) => ({ t, i: -1 }))])
    tray.innerHTML = tiles.map((x, j) => `<button class="iw-tile${GLUE_WORDS.includes(x.t) ? ' glue' : ''}" data-j="${j}" lang="ka"><b>${x.t}</b><small>${cyr(x.t)}</small></button>`).join('')
    const btns = [...tray.querySelectorAll<HTMLElement>('.iw-tile')]
    btns.forEach((b) => {
      const x = tiles[+b.dataset.j!]
      const act = () => put(x, b)
      kit.draggable(b, { targets: () => [strip, table], drop: act, tap: act })
    })
    mark()
    later(() => alive && kit.say(o.ear ? cur.c.a : null), 300)
    if (first) later(() => { const b = tray.querySelector<HTMLElement>('[data-go]'); if (alive && b) { ghost(b, strip.querySelector('.iw-slot')); tip(strip, o.ear ? 'Слушай фразу и ставь костяшки по порядку' : 'Ставь костяшки по порядку — как во фразе сверху', 'below') } first = false }, 900)
    t0 = performance.now(); lastPut = t0
    busy = false
  }
  function mark() {
    tray.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
    const want = cur.parts[at]
    const b = [...tray.querySelectorAll<HTMLElement>('.iw-tile:not(.used)')].find((x) => x.querySelector('b')!.textContent === want)
    b?.setAttribute('data-go', '1')
    strip.querySelectorAll('.iw-slot').forEach((s, i) => s.classList.toggle('next', i === at))
  }
  async function put(x: { t: string; i: number }, b: HTMLElement) {
    if (busy || !alive || b.classList.contains('used')) return
    untip(); unghost()
    const want = cur.parts[at]
    if (x.t !== want) {
      busy = true; clean = false; streak = 0; scoreEl()
      fx.bad(); haptic('bad'); shake(b)
      tip(b, why(x.t, want), 'above')
      if (sc) await sc.miss(at)
      busy = false
      return
    }
    // верно: костяшка встаёт, слово ложится в ленту, «тук» — тем выше, чем быстрее
    const fast = performance.now() - lastPut < 2500
    lastPut = performance.now()
    b.classList.add('used'); b.removeAttribute('data-go')
    const slot = strip.querySelector<HTMLElement>(`.iw-slot[data-i="${at}"]`)!
    slot.querySelector('.w')!.textContent = x.t; slot.classList.add('got')
    sc?.place(at)
    kit.tone(fast ? 520 + at * 80 : 440 + at * 40, 0.06, 'square', 0.035); fx.tick(); haptic('tap')
    at++
    if (at < cur.parts.length) { mark(); return }
    busy = true
    strip.querySelectorAll('.iw-slot').forEach((s) => s.classList.remove('next'))
    await finish()
  }
  function why(t: string, want: string): string {
    if (TO_FORM[t.split(' ').pop()!] && want.split(' ').pop() === TO_FORM[t.split(' ').pop()!]) {
      const f = t.split(' ').pop()!
      return `${ka(f)} — «пойду / куплю потом». После ${ka('რომ')} («чтобы») — ${ka(TO_FORM[f])}`
    }
    if (GLUE_WORDS.includes(t) && GLUE_WORDS.includes(want)) {
      if (want.startsWith('იმიტომ')) return `${ka(t)} — «${GLUE_RU[t]}». Здесь сначала дело, а потом причина: ${ka(want)} — «потому что»`
      if (want === 'ამიტომ') return `${ka(t)} — «${GLUE_RU[t]}». Здесь сначала причина, а потом что из неё вышло: ${ka('ამიტომ')} — «поэтому»`
      if (want === 'რომ' && cur.c.glue === 'to') return `${ka(t)} — «${GLUE_RU[t]}». Здесь «зачем»: ${ka('რომ')} — «чтобы»`
      return `${ka(t)} — «${GLUE_RU[t]}». Здесь нужно ${ka(want)} — «${GLUE_RU[want]}»`
    }
    if (cur.parts.includes(t)) return 'Это звено есть, но дальше. Сначала — то, что идёт по порядку'
    const ru = ruOf(t)
    return `${ka(t)}${ru ? ` — «${ru}»` : ''}. По смыслу не подходит: ${o.ear ? 'послушай ещё раз' : cur.c.ru.toLowerCase()}`
  }
  async function finish() {
    if (!alive) return
    // Бомбора толкает первую — костяшки падают, слова в ленте вспыхивают по очереди, звучит фраза целиком
    kit.say(cur.c.a)
    const slots = [...strip.querySelectorAll<HTMLElement>('.iw-slot')]
    if (sc) await sc.run((i) => { slots[i]?.classList.add('fell'); kit.burst(slots[i], 3) })
    if (!alive) return
    fx.ok(); haptic('good')
    if (o.ear) goalT.innerHTML = `<span class="ru">${cur.c.ru}</span>`
    score++; streak = clean ? streak + 1 : 0
    scoreEl()
    if (streak > 0 && streak % 3 === 0) { head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot'); melody(kit); if (sc) await sc.loop() }
    ;(window as any).__chain = { r, id: cur.c.id, done: true }
    r++
    await kit.wait(500)
    if (!alive) return
    if (r < list.length) round(); else finale()
  }
  async function finale() {
    untip(); unghost()
    tray.innerHTML = `<div class="iw-fin">Кот аплодирует!</div>`
    head.classList.add('fin')
    sc?.trophy()
    if (sc) await sc.applaud()
    if (!alive) return
    ;(window as any).__chain = null
    fx.level(); later(done, 400)
  }
}

/* ═════════ «Спор с котом» (catArgueLevel) ═════════ */
export interface CatArgueOpts {
  rounds: number
  /** pick — выбрать довод из трёх; build — собрать довод из плиток. */
  mode?: 'pick' | 'build'
  /** Какие раунды: why — «Почему?» (довод), stance — «Прав или нет?» (согласиться или поспорить). */
  kinds?: ('why' | 'stance')[]
  /** Какие темы: 1 — «потому что», 2 — «чтобы» (и немного «потому что»), 3 — «я думаю, что…» (и всё прошлое). */
  part?: 1 | 2 | 3
  /** На слух: реплику кота слышно, текст — после ответа. */
  ear?: boolean
  hint?: boolean
  lbl?: Lbl
}
type ArgRound = { kind: 'why'; t: WhyTopic } | { kind: 'stance'; t: StanceTopic }

const catArgueLevel = (kit: Kit) => (stage: HTMLElement, o: CatArgueOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic, burst } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const mode = o.mode ?? 'pick'
  const part = o.part ?? 1
  const kinds = mode === 'build' ? ['why'] : o.kinds ?? ['why', 'stance']
  const whyPool = WHY.filter((t) => (part === 1 ? t.part === 1 : part === 2 ? t.part === 2 || (mode === 'pick' && t.say !== 'c_open') : true) && t.say in kit.WORD)
  const stancePool = STANCE.filter((t) => (part === 3 ? true : t.part === 1) && t.claim in kit.WORD)
  const dW = kit.deck(whyPool.length ? whyPool : WHY), dS = kit.deck(stancePool.length ? stancePool : STANCE)
  const list: ArgRound[] = []
  for (let i = 0; i < o.rounds; i++) {
    const k = kinds[i % kinds.length]
    if (k === 'stance') { let t = dS(); if (list.length && list[list.length - 1].kind === 'stance' && (list[list.length - 1].t as StanceTopic).claim === t.claim) t = dS(); list.push({ kind: 'stance', t }) }
    else { let t = dW(); if (list.length && list[list.length - 1].kind === 'why' && (list[list.length - 1].t as WhyTopic).say === t.say) t = dW(); list.push({ kind: 'why', t }) }
  }

  kit.fill(stage)
  stage.classList.add('iw-ar-stage', `m-${mode}`)
  const head = $(`<div class="round iw-head"></div>`)
  const arena = $(`<div class="iw-arena">
    <div class="iw-pic" hidden></div>
    <div class="iw-bub b" hidden><button class="iw-say" aria-label="Послушать">${kit.EAR}</button><div class="t"></div></div>
    <div class="iw-bub c" hidden><svg class="clock" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/></svg><button class="iw-say" aria-label="Послушать">${kit.EAR}</button><div class="t"></div></div>
    <div class="iw-saw"><div class="plank"><div class="pile b"></div><div class="pile c"></div><div class="seat b">${bomboraBody('happy')}</div><div class="seat c">${catBody('happy')}</div></div><div class="fulcrum"></div><div class="iw-flags" aria-label="Флажки кота"></div></div>
  </div>`)
  const ctl = $(`<div class="iw-ctl"></div>`)
  stage.replaceChildren(head, arena, ctl)
  const plank = arena.querySelector<HTMLElement>('.plank')!, pileB = arena.querySelector<HTMLElement>('.pile.b')!, pileC = arena.querySelector<HTMLElement>('.pile.c')!
  const seatB = arena.querySelector<HTMLElement>('.seat.b')!, seatC = arena.querySelector<HTMLElement>('.seat.c')!
  const bubB = arena.querySelector<HTMLElement>('.iw-bub.b')!, bubC = arena.querySelector<HTMLElement>('.iw-bub.c')!, pic = arena.querySelector<HTMLElement>('.iw-pic')!
  const flags = arena.querySelector<HTMLElement>('.iw-flags')!
  let i = 0, me = 0, cat = 0, streak = 0, busy = true, first = !o.lbl && !!o.hint, cur: ArgRound | null = null, catScored = false, t0 = 0, sayB = '', sayC = ''
  const scoreEl = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Доводов: <b>${me}</b> · у кота: <b>${cat}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  scoreEl()
  bubB.querySelector<HTMLElement>('.iw-say')!.onclick = () => kit.say(sayB)
  bubC.querySelector<HTMLElement>('.iw-say')!.onclick = () => kit.say(sayC)
  ;(window as any).__argue = { i: 0 }
  const tilt = () => { const d = Math.max(-3, Math.min(3, me - cat)); plank.style.setProperty('--tilt', `${-d * 5}deg`) }
  const setCat = (m: string) => { seatC.innerHTML = catBody(m) }
  const setBom = (m: string) => { seatB.innerHTML = bomboraBody(m) }
  const bubble = (el: HTMLElement, key: string, ear = false) => {
    const w = W(key)
    el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop')
    el.querySelector('.t')!.innerHTML = ear ? `<span class="hid">${el === bubB ? 'Слушай Бомбору' : 'Слушай кота'}</span>` : `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small>`
  }
  const reveal = (el: HTMLElement, key: string) => { const w = W(key); el.querySelector('.t')!.innerHTML = `<b lang="ka">${w.ka}</b><small>${cyr(w.ka)}</small><span class="ru">${w.ru}</span>` }

  function round() {
    if (!alive) return
    untip(); unghost()
    cur = list[i]; catScored = false
    ;(window as any).__argue = { i, kind: cur.kind }
    bubB.hidden = true; bubC.hidden = true; pic.hidden = true; ctl.innerHTML = ''
    setCat('happy'); setBom('happy')
    if (cur.kind === 'why') {
      // Бомбора говорит, что сделал; кот: «Почему?»
      sayB = cur.t.say; bubble(bubB, cur.t.say, o.ear); later(() => kit.say(cur!.kind === 'why' ? (cur!.t as WhyTopic).say : null), 200)
      later(() => { if (!alive) return; sayC = 'ratom'; bubble(bubC, 'ratom'); kit.say('ratom'); startClock(); if (mode === 'pick') pickWhy(cur!.t as WhyTopic); else buildWhy(cur!.t as WhyTopic) }, 1100)
    } else {
      // кот что-то утверждает; картинка показывает, как на самом деле
      const t = cur.t
      pic.hidden = false; pic.innerHTML = kit.IC(t.pic); pic.classList.remove('pop'); void pic.offsetWidth; pic.classList.add('pop')
      sayC = t.claim; bubble(bubC, t.claim, o.ear); later(() => kit.say(t.claim), 250)
      later(() => { if (!alive) return; startClock(); pickStance(t) }, 700)
    }
    t0 = performance.now()
    busy = false
  }
  // часики у кота: не успел — кот подкидывает свой довод («всё равно!»)
  let clockGen = 0
  function startClock() {
    const my = ++clockGen
    const ms = mode === 'build' ? 14000 : 9000
    const c = bubC.querySelector<SVGElement>('.clock')!
    c.classList.remove('run'); void (c as unknown as HTMLElement).getBoundingClientRect(); c.style.setProperty('--ms', `${ms}ms`); c.classList.add('run')
    later(() => { if (alive && my === clockGen && !busy && !catScored) catPoint('Кот успел первым: «всё равно!»') }, ms)
  }
  function catPoint(msg: string) {
    catScored = true; cat++; scoreEl(); tilt()
    pileC.insertAdjacentHTML('beforeend', `<i class="blk c"></i>`)
    setCat('cheer'); kit.say('mainc'); kit.tone(150, 0.2, 'sawtooth', 0.035, 90)
    tip(seatC, msg, 'above'); later(untip, 1600)
  }
  // ── «Почему?»: выбрать довод ──
  function pickWhy(t: WhyTopic) {
    const right = kit.shuffle(t.right.filter((k) => k in kit.WORD))[0]
    const opts = kit.shuffle([right, ...kit.shuffle(t.bad).slice(0, 2)])
    ctl.innerHTML = `<div class="iw-opts">${opts.map((k) => `<button class="iw-card${o.ear ? ' bare' : ''}" data-k="${k}"${k === right ? ' data-go="1"' : ''}>${o.ear ? '' : `<span class="pic">${kit.IC(String(W(k).ic))}</span>`}<b lang="ka">${W(k).ka}</b><small>${cyr(W(k).ka)}</small></button>`).join('')}</div>`
    ctl.querySelectorAll<HTMLElement>('.iw-card').forEach((b) => {
      const k = b.dataset.k!
      const act = () => answer(k === right, b, k, k === right ? '' : `${ka(W(k).ka)} — «${W(k).ru}». Бомбора ${W(t.say).ru} — почему? Нужен другой довод`)
      kit.draggable(b, { targets: () => [seatB, pileB], drop: act, tap: act })
    })
    if (first) later(() => { const b = ctl.querySelector<HTMLElement>('[data-go]'); if (alive && b) { ghost(b, seatB); tip(ctl, 'Кот спрашивает «почему?». Дай Бомборе довод', 'above') } first = false }, 700)
  }
  // ── «Почему?»: собрать довод из плиток ──
  function buildWhy(t: WhyTopic) {
    const right = kit.shuffle(t.right.filter((k) => k in kit.WORD))[0]
    const text = W(right).ka
    const words = text.startsWith('იმიტომ, რომ') ? ['იმიტომ, რომ', ...text.slice('იმიტომ, რომ '.length).split(' ')] : text.split(' ')
    const decoy = W(kit.shuffle(t.bad)[0]).ka.split(' ').pop()!
    const trap = words[0] === 'რომ' ? 'ამიტომ' : 'ამიტომ'
    const tiles = kit.shuffle([...words.map((w) => ({ w })), { w: trap }, ...(words.includes(decoy) ? [] : [{ w: decoy }])])
    ctl.innerHTML = `<div class="iw-build"><div class="line">${words.map(() => '<span class="slot"></span>').join('')}</div><span class="pic">${kit.IC(String(W(right).ic))}</span></div>
      <div class="iw-tiles">${tiles.map((x) => `<button class="iw-btile" lang="ka" data-w="${x.w}">${x.w}</button>`).join('')}</div>`
    const slots = [...ctl.querySelectorAll<HTMLElement>('.slot')]
    let at = 0
    const markGo = () => { ctl.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go')); const b = [...ctl.querySelectorAll<HTMLElement>('.iw-btile:not(.used)')].find((x) => x.dataset.w === words[at]); b?.setAttribute('data-go', '1'); return b }
    const b0 = markGo()
    if (first && b0) { later(() => { if (alive) { ghost(b0, slots[0]); tip(ctl, 'Собери довод по порядку: картинка подскажет, о чём он', 'above') } }, 700); first = false }
    ctl.querySelectorAll<HTMLElement>('.iw-btile').forEach((b) => b.onclick = () => {
      if (busy || !alive || b.classList.contains('used')) return
      untip(); unghost()
      if (b.dataset.w !== words[at]) {
        fx.bad(); haptic('bad'); shake(b); streak = 0; scoreEl()
        if (!catScored) catPoint('Довод сбился — кот тут же отвечает')
        const w = b.dataset.w!
        tip(b, words.includes(w) ? 'Не по порядку' : w === 'ამიტომ' ? `${ka('ამიტომ')} — «поэтому». А кот спрашивает «почему?» — отвечаем ${ka(words[0])}` : `${ka(w)} — не отсюда. Довод: ${W(right).ru}`, 'above'); return
      }
      fx.tick(); b.classList.add('used'); b.removeAttribute('data-go'); slots[at].textContent = b.dataset.w!; slots[at].classList.add('got'); at++
      if (at < words.length) { markGo(); return }
      later(() => answer(true, ctl.querySelector('.iw-build') as HTMLElement, right, ''), 200)
    })
  }
  // ── «Прав или нет?»: согласиться или поспорить ──
  function pickStance(t: StanceTopic) {
    const right = t.truth ? AGREE : DISAGREE
    const opts = kit.shuffle([...AGREE, ...DISAGREE])
    const go = kit.shuffle(right)[0]
    ctl.innerHTML = `<div class="iw-opts four">${opts.map((k) => `<button class="iw-card st" data-k="${k}"${k === go ? ' data-go="1"' : ''}><span class="pic">${kit.IC(String(W(k).ic))}</span><b lang="ka">${W(k).ka}</b><small>${cyr(W(k).ka)}</small></button>`).join('')}</div>`
    ctl.querySelectorAll<HTMLElement>('.iw-card').forEach((b) => {
      const k = b.dataset.k!, ok = right.includes(k)
      const act = () => answer(ok, b, k, ok ? '' : t.truth ? `Посмотри на картинку: кот прав — ${W(t.claim).ru}. Соглашайся: ${ka(W('martali_khar').ka)}` : `Посмотри на картинку: кот не прав. Спорь: ${ka(W('ar_vetankhmebi').ka)}`)
      kit.draggable(b, { targets: () => [seatB, pileB], drop: act, tap: act })
    })
    if (first) later(() => { const b = ctl.querySelector<HTMLElement>('[data-go]'); if (alive && b) { ghost(b, seatB); tip(pic, 'Кот прав? Посмотри на картинку и ответь', 'below') } first = false }, 700)
  }

  function answer(ok: boolean, el: HTMLElement, k: string, whyBad: string) {
    if (busy || !alive) return
    untip(); unghost()
    if (!ok) {
      fx.bad(); haptic('bad'); shake(el); streak = 0; scoreEl()
      if (!catScored) catPoint('Не тот довод — кот хитро щурится')
      later(() => tip(el, whyBad, 'above'), 300); return
    }
    busy = true; clockGen++
    bubC.querySelector('.clock')?.classList.remove('run')
    ctl.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
    // довод летит на доску к Бомборе: доска клонится, кот взлетает, у кота — белый флажок
    const a = el.getBoundingClientRect(), p = pileB.getBoundingClientRect()
    el.style.transition = 'transform .4s cubic-bezier(.4,1.4,.6,1), opacity .4s'
    el.style.transform = `translate(${p.left + p.width / 2 - a.left - a.width / 2}px, ${p.top - a.top - a.height / 2}px) scale(.4) rotate(-10deg)`; el.style.opacity = '.2'
    kit.say(k)
    if (cur!.kind === 'stance') reveal(bubC, (cur!.t as StanceTopic).claim)
    else reveal(bubB, (cur!.t as WhyTopic).say)
    const fast = performance.now() - t0 < 6000
    later(() => {
      if (!alive) return
      const gain = fast && !catScored ? 2 : 1
      for (let j = 0; j < gain; j++) pileB.insertAdjacentHTML('beforeend', `<i class="blk b${j ? ' gold' : ''}"></i>`)
      me += gain; streak++; scoreEl(); tilt()
      flags.insertAdjacentHTML('beforeend', `<i class="flag"></i>`)
      setBom('cheer'); fx.ok(); haptic('good'); burst(seatB, fast ? 14 : 8)
      kit.tone(220, 0.12, 'triangle', 0.05); later(() => kit.tone(660, 0.18, 'triangle', 0.05, 990), 120)
      if (fast && !catScored) { head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot'); tip(seatB, 'Быстрый довод — вдвое тяжелее!', 'above'); later(untip, 1300) }
      if (streak > 0 && streak % 3 === 0) { melody(kit); kit.confetti() }
    }, 420)
    i++
    later(() => { if (!alive) return; if (i < list.length) round(); else finale() }, 2600)
  }
  function finale() {
    if (!alive) return
    untip(); unghost(); bubB.hidden = true; pic.hidden = true
    const won = me > cat
    head.classList.add('fin')
    // спор кончается миром: кот соглашается (или «конечно» — ничья), доска выравнивается
    sayC = won ? 'ra_tkma_unda' : 'ratomac_ara'
    bubble(bubC, sayC); reveal(bubC, sayC); kit.say(sayC)
    ctl.innerHTML = `<div class="iw-fin">${won ? 'Ты переспорил кота! Он машет флажком' : 'Ничья — и мир'}</div>`
    later(() => { if (!alive) return; setCat('cheer'); setBom('cheer'); arena.classList.add('peace'); fx.level(); kit.confetti() }, 700)
    later(done, 2000)
  }
  later(round, 200)
}

export const MECHANICS: ModuleMechanics = { chainLevel, catArgueLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const part = (mech: string, run: (stage: HTMLElement, lbl: Lbl, done: () => void) => void): Part => Object.assign(run, { mech })
export const RECALL: Record<string, (kit: Kit) => Part> = {
  chain: (kit) => part('chainLevel', (stage, lbl, done) => chainLevel(kit)(stage, { links: 3, glue: ['because', 'so', 'to'], rounds: 1, lbl }, done)),
  argue: (kit) => part('catArgueLevel', (stage, lbl, done) => catArgueLevel(kit)(stage, { rounds: 2, mode: 'pick', part: 2, lbl }, done)),
}
