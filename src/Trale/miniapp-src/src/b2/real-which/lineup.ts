// @ts-nocheck
// lineupLevel — «Угадай, кого загадали» (план B2, шаг 2, раздел 1.3). Во дворе лежит чужая вещь. Приходит улика «это тот,
// который…»: ученик захлопывает ставни у всех, кто НЕ подходит (тапом или одним росчерком пальца), и вещь сама летит в
// последнее открытое окно. Закрыл того самого — он распахивает ставни обратно, а загадка меняется: перебором не выиграть.
// Режимы: текст или слух (ear), «не тот» (nots), выбор улики из трёх (pick), соседи меняются вещами (swapHats),
// наоборот — загадывает ученик, угадывает кот (reverse). Сцена — scene.ts, отдельным куском.
import type { Kit, Lbl } from '../../lessonkit/types'
import { TRAITS, KIND_KA, CAN, NEIGHBOURS } from './data'

export interface LineupOpts {
  rounds: number
  windows: 4 | 6 | 9 | 12
  /** Улика текстом или на слух (текст открывается, когда угадал или ошибся). */
  mode?: 'text' | 'ear'
  /** Сколько улик ведут к хозяину, если ученик их не выбирает. */
  clues?: 1 | 2 | 3
  /** Сначала столько улик «это не тот». */
  nots?: number
  /** Три улики на выбор: сильная закрывает полдома, слабая — одно окно. */
  pick?: boolean
  /** Раз за игру двое соседей меняются вещами посреди раунда. */
  swapHats?: boolean
  /** Загадывает ученик, угадывает кот. */
  reverse?: boolean
  /** Какие признаки уже знакомы: только они бывают в уликах. */
  known: string[]
  /** Признаки, про которые спрашиваем (по умолчанию — все знакомые). */
  ask?: string[]
  /** Перевод под уликой сразу. */
  ru?: boolean
  /** Рука закрывает первую ставню. */
  hint?: boolean
  /** После игры соседи выходят плясать (урок 15). */
  party?: boolean
  lbl?: Lbl
}
const GROUPS = ['do', 'has', 'did']
const GRID = { 4: [2, 2], 6: [3, 2], 9: [3, 3], 12: [3, 4] }
const THINGS = ['gift', 'umb', 'key', 'hat', 'fish', 'cake']
const THING_RU = { gift: 'подарок', umb: 'зонт', key: 'ключ', hat: 'шляпу', fish: 'рыбу', cake: 'торт' }
export const KIND_RU = { m: 'мужчина', w: 'женщина', b: 'мальчик', g: 'девочка', gm: 'бабушка', gp: 'дедушка' }
const rnd = (a) => a[Math.floor(Math.random() * a.length)]
const mix = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1])
const sig = (p) => `${p.kind}|${p.do ?? ''}|${p.has ?? ''}|${p.did ?? ''}`
const traitOf = (p, g) => p[g]
/** Кто подходит под улику «кто + признак». */
export const fits = (p, c) => p.kind === c.kind && (p.do === c.t || p.has === c.t || p.did === c.t)
const clue = (p, g) => ({ kind: p.kind, t: traitOf(p, g), g })

/** Все соседи, которые бывают в доме при знакомых признаках. Неизвестного ученику в окнах нет, кроме поз (do). */
export function allPeople(known) {
  const out = []
  for (const kind of Object.keys(CAN)) {
    const c = CAN[kind]
    const pick = (g) => { const a = c[g].filter((t) => known.includes(t)); return a.length ? a : [undefined] }
    const dos = pick('do'), hs = GROUPS.includes('has') ? pick('has') : [undefined], ds = pick('did')
    if (dos[0] === undefined && hs[0] === undefined && ds[0] === undefined) continue
    // пока вещей знакомо мало, часть соседей ходит без них: иначе шапка была бы на каждом
    const hh = hs[0] && hs.length < 2 && kind !== 'gm' && kind !== 'gp' ? [...hs, undefined] : hs
    for (const d of dos) for (const h of hh) for (const x of ds) if (!(d === 'draw' && x === 'found')) out.push({ kind, do: d, has: h, did: x })
  }
  return out
}
/** План улик: каждая сужает круг, последняя оставляет одного. */
export function planClues(people, target, n, ask, first) {
  const gs = GROUPS.filter((g) => target[g] && ask.includes(target[g]))
  let best = null
  const orders = gs.flatMap((a) => [[a], ...gs.filter((b) => b !== a).flatMap((b) => [[a, b], ...gs.filter((c) => c !== a && c !== b).map((c) => [a, b, c])])])
  for (const o of mix(orders)) {
    if (o.length !== n || (first && o[0] !== first)) continue
    let open = people, ok = true
    for (const g of o) { const next = open.filter((p) => fits(p, clue(target, g))); if (next.length >= open.length) ok = false; open = next }
    if (ok && open.length === 1) { best = o.map((g) => clue(target, g)); break }
  }
  return best
}
/** Дом на раунд: разные соседи, один загадан, план улик есть. */
export function makeRound(o, avoid = '') {
  const known = o.known, ask = o.ask ?? known, n = o.windows
  const all = allPeople(known)
  const need = o.pick || o.reverse ? 0 : o.clues ?? 1
  let fallback = null
  for (let k = 0; k < 900; k++) {
    // соседи с одним видом — кучкой: чтобы первая улика оставляла двух-трёх
    const crowd = need > 1 || o.pick || o.reverse ? rnd(['m', 'm', 'w', 'w', 'b', 'g']) : null
    const bag = mix(all).sort((a, b) => (crowd ? (b.kind === crowd) - (a.kind === crowd) : 0))
    const head = crowd ? bag.slice(0, Math.min(Math.ceil(n * 0.45), 5)) : []
    const people = []
    const seen = new Set()
    for (const p of [...head, ...mix(bag)]) {
      if (people.length >= n) break
      if (seen.has(sig(p))) continue
      // без вещей и дел хватает позы: двух одинаковых поз у одного вида не бывает
      if (people.filter((q) => q.kind === p.kind).length >= (crowd === p.kind ? 5 : Math.max(2, Math.ceil(n / 4)))) continue
      seen.add(sig(p)); people.push({ ...p })
    }
    if (people.length < n) { for (const p of mix(all)) { if (people.length >= n) break; if (!seen.has(sig(p))) { seen.add(sig(p)); people.push({ ...p }) } } }
    if (people.length < n) return fallback
    const house = mix(people).map((p, i) => ({ ...p, c: (i + k) % 4 }))
    const targets = mix(house.map((_, i) => i)).filter((i) => GROUPS.some((g) => ask.includes(house[i][g])) && sig(house[i]) !== avoid)
    for (const ti of targets) {
      const t = house[ti]
      if (o.nots) {
        const c = planClues(house, t, 1, ask)
        const others = mix(house.map((_, i) => i).filter((i) => i !== ti)).map((i) => clue(house[i], 'do')).filter((x) => ask.includes(x.t) && house.filter((p) => fits(p, x)).length === 1)
        if (c && others.length >= o.nots) return { house, target: ti, clues: [...others.slice(0, o.nots).map((x) => ({ ...x, not: true })), ...c] }
        continue
      }
      if (o.reverse) {
        const gs = GROUPS.filter((g) => t[g] && ask.includes(t[g]))
        if (gs.length > 1 && gs.reduce((op, g) => op.filter((p) => fits(p, clue(t, g))), house).length === 1) return { house, target: ti, clues: [] }
        continue
      }
      if (o.pick) {
        const gs = GROUPS.filter((g) => t[g] && ask.includes(t[g]))
        const cs = gs.map((g) => clue(t, g))
        if (cs.reduce((op, c) => op.filter((p) => fits(p, c)), house).length !== 1) continue
        const left = cs.map((c) => house.filter((p) => fits(p, c)).length)
        if (Math.max(...left) < 2 && cs.length > 1) { fallback = fallback ?? { house, target: ti, clues: cs, pick: true }; continue }
        // третья карточка — слабая: «это не тот», закрывает ровно одно окно
        if (cs.length < 3) {
          const w = mix(house.filter((_, i) => i !== ti)).map((p) => clue(p, rnd(GROUPS.filter((g) => p[g] && ask.includes(p[g])).length ? GROUPS.filter((g) => p[g] && ask.includes(p[g])) : ['do']))).find((c) => ask.includes(c.t) && house.filter((p) => fits(p, c)).length === 1)
          if (w) cs.push({ ...w, not: true })
        }
        return { house, target: ti, clues: mix(cs), pick: true }
      }
      const c = planClues(house, t, need, ask, o.first)
      if (c) return { house, target: ti, clues: c }
      if (!fallback) { const f = planClues(house, t, 1, ask) ?? planClues(house, t, 2, ask); if (f) fallback = { house, target: ti, clues: f } }
    }
  }
  return fallback
}

export const lineupLevel = (kit: Kit) => (stage: HTMLElement, o: LineupOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, haptic } = kit
  const known = o.known, ask = o.ask ?? known
  let alive = true, sc = null
  const offs = []
  kit.onReset(() => { alive = false; offs.forEach((f) => f()); (window as any).__lineup = null })
  kit.fill(stage); stage.classList.add('rw-lu')
  const head = $('<div class="round rw-head"></div>')
  const card = $('<div class="rw-clue"></div>')
  const house = $('<div class="rw-house"><div class="rw-wins"></div></div>')
  const tray = $('<div class="rw-tray" hidden></div>')
  stage.replaceChildren(head, card, house, tray)
  const wins = house.querySelector('.rw-wins')
  let r = 0, returned = 0, used = 0, streak = 0, misses = 0, busy = true, first = !!o.hint
  let cur = null, at = 0, active = null, swapped = false, last = ''
  const thingAt = Math.floor(Math.random() * 6)
  const setHead = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}${o.reverse ? `Кот угадал: <b>${returned}</b> · подсказок: <b>${used}</b>` : `Вернул: <b>${returned}</b> · улик: <b>${used}</b>`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const K = (c) => `${c.kind}_${c.t}`
  const W = (c) => kit.W(K(c))
  const open = () => cur.house.map((_, i) => i).filter((i) => !sc.isShut(i))
  /** Какие открытые окна надо закрыть по улике. */
  const toClose = (c) => open().filter((i) => (c.not ? fits(cur.house[i], c) : !fits(cur.house[i], c)))
  const publish = () => { (window as any).__lineup = { r, open: open().length, target: cur.target, clue: active ? K(active) : null, not: !!active?.not, reverse: !!o.reverse } }

  const splitKa = (c) => { const s = W(c).ka, i = s.indexOf(', '); return [s.slice(0, i + 1), s.slice(i + 2)] }
  function clueHtml(c, { ru = false, hid = false } = {}) {
    const [a, b] = splitKa(c)
    return `<div class="t">${hid ? '<span class="hid">Слушай: про кого это?</span>' : `<b lang="ka">${a} <i>${b}</i></b>${ru ? `<span class="ru">${c.not ? 'Не тот! ' : ''}${W(c).ru}</span>` : `<span class="ru soft">${c.not ? 'это НЕ тот — закрой его' : ''}</span>`}`}</div>${c.not ? '<span class="stamp" lang="ka">ეს ის არ არის.</span>' : ''}`
  }
  let shown = false // текст улики на слух уже открыт
  function drawClue(o2 = {}) {
    const c = active
    card.className = `rw-clue${c.not ? ' not' : ''}${o2.bad ? ' bad' : ''}`
    card.innerHTML = `<button class="rw-say" aria-label="Послушать">${kit.EAR}</button>${clueHtml(c, { ru: (o.ru && r === 0) || misses >= 2 || o2.ru, hid: o.mode === 'ear' && !shown })}`
    card.querySelector('.rw-say').onclick = () => kit.say(K(c))
  }
  function buttons() {
    const R = sc.rects(), n = cur.house.length
    wins.innerHTML = cur.house.map((_, i) => `<button class="rw-win" data-i="${i}" aria-label="Окно ${i + 1}"></button>`).join('')
    const lay = () => { sc.rects().forEach((q, i) => { const b = wins.children[i]; if (b && Number.isFinite(q.x)) { b.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px` } }) }
    lay(); buttons.lay = lay
    void R; void n
  }
  // росчерк: палец идёт по окнам — ставни захлопываются под ним
  let stroke = null
  const under = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.rw-win'); return el && wins.contains(el) ? +el.dataset.i : -1 }
  wins.addEventListener('pointerdown', (e) => { stroke = { from: under(e), moved: false, x: e.clientX, y: e.clientY } })
  const mv = (e) => {
    if (!stroke || busy || o.reverse || !active) return
    if (!stroke.moved && Math.hypot(e.clientX - stroke.x, e.clientY - stroke.y) < 14) return
    if (!stroke.moved) { stroke.moved = true; if (stroke.from >= 0) hit(stroke.from) }
    if (!stroke) return
    const i = under(e); if (i >= 0 && i !== stroke.from) { stroke.from = i; hit(i) }
  }
  const up = () => { const s = stroke; if (s?.moved) later(() => { if (stroke === s) stroke = null }, 60) }
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  offs.push(() => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) })
  wins.addEventListener('click', (e) => {
    const b = e.target.closest?.('.rw-win'); if (!b) return
    if (stroke?.moved) { stroke = null; return }
    stroke = null
    if (o.reverse) chooseSecret(+b.dataset.i); else hit(+b.dataset.i)
  })
  const clearGo = () => stage.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))
  function markGo() {
    clearGo()
    if (!active) return
    toClose(active).forEach((i, k) => wins.children[i]?.setAttribute('data-go', String(k + 1)))
  }

  import('./scene').then(({ makeHouse }) => {
    if (!alive) return
    sc = makeHouse(house, { lesson: kit.lessonNo() + 1, reduced: kit.reduced(), tone: (f, d, t, g) => kit.tone(f, d, t, g), wait: (ms) => kit.wait(ms) })
    offs.push(() => sc?.destroy())
    sc.onLayout(() => buttons.lay?.())
    setHead(); start()
  })

  function start() {
    if (!alive) return
    untip(); unghost(); misses = 0
    const opts = o.swapHats && !swapped && r === Math.min(1, o.rounds - 1) ? { ...o, first: 'has' } : o
    cur = makeRound(opts, last); last = sig(cur.house[cur.target])
    const [c, w] = GRID[o.windows]
    sc.setHouse(c, w, cur.house); buttons(); buttons.lay()
    sc.thing(THINGS[(thingAt + r) % 6])
    at = 0; active = null
    if (o.reverse) { reverseStart(); return }
    if (cur.pick) pickCards(); else playClue(cur.clues[0])
  }

  /* ── улики ── */
  function pickCards() {
    active = null; clearGo(); busy = false
    // шумная подсказка не нужна: видно только фразы; сильнейшая — та, что закроет больше окон
    const cs = cur.clues.filter((c) => !c.done && toClose(c).length)
    const best = [...cs].sort((a, b) => toClose(b).length - toClose(a).length)[0]
    card.className = 'rw-clue ask'
    card.innerHTML = `<div class="t"><span class="ru">${used && at ? 'Ещё одна улика. Какая сильнее?' : `Вернём ${THING_RU[THINGS[(thingAt + r) % 6]]}! Какая улика закроет больше окон?`}</span></div>`
    tray.hidden = false; tray.className = 'rw-tray cards'
    tray.innerHTML = cs.map((c, i) => `<button class="rw-card${c.not ? ' not' : ''}" data-i="${i}">${c.not ? '<span class="x" aria-hidden="true"></span>' : ''}<b lang="ka">${W(c).ka}</b>${c.not ? '<small>это НЕ тот</small>' : ''}</button>`).join('')
    ;[...tray.children].forEach((b, i) => {
      if (cs[i] === best) b.setAttribute('data-go', '1')
      b.onclick = () => {
        if (busy) return
        const n = toClose(cs[i]).length, top = toClose(best).length
        cs[i].done = true; tray.hidden = true; untip()
        if (n === top && n > 2) kit.tone(660, 0.12, 'triangle', 0.05)
        playClue(cs[i], n === top ? '' : n === 1 ? 'Слабая улика: закроет одно окно' : '')
      }
    })
    publish()
  }
  function playClue(c, note = '') {
    if (!alive) return
    active = c; used++; shown = false; setHead(); drawClue(); markGo(); publish()
    kit.say(K(c)); busy = false
    if (note) later(() => alive && active === c && tip(card, note, 'below'), 200)
    if (first) {
      first = false
      later(() => { const b = wins.querySelector('[data-go]'); if (!alive || !b || active !== c) return; ghost(b); tip(card, 'Закрой ставни у всех, кто <b>не</b> подходит', 'below') }, 1100)
    }
    // соседи меняются вещами, пока ученик читает
    if (o.swapHats && !swapped && r === Math.min(1, o.rounds - 1) && c.g === 'has' && !c.not) trySwap(c)
    if (!toClose(c).length) solved()
  }
  function trySwap(c) {
    const T = cur.target, a = cur.house[T]
    for (const j of mix(open())) {
      const b = cur.house[j]
      if (j === T || b.kind !== a.kind || b.has === a.has) continue
      const na = { ...a, has: b.has }, nb = { ...b, has: a.has }
      const h2 = cur.house.map((p, i) => (i === T ? na : i === j ? nb : p))
      if (new Set(h2.map(sig)).size < h2.length) continue
      const rest = planClues(h2, nb, 1, ask, 'has') ?? planClues(h2, nb, 2, ask, 'has') ?? planClues(h2, nb, 3, ask, 'has')
      if (!rest) continue
      swapped = true; busy = true; clearGo()
      later(async () => {
        if (!alive) return
        await sc.swap(T, na, j, nb)
        if (!alive) return
        cur.house = h2; cur.target = j; cur.clues = rest; at = 0; active = rest[0]
        markGo(); publish(); busy = false; haptic('pop')
        tip(card, 'Соседи поменялись вещами! Смотри заново', 'below')
      }, 1300)
      return
    }
  }

  /* ── ход: закрыть окно ── */
  function hit(i) {
    if (busy || !active || sc.isShut(i)) return
    untip(); unghost()
    const p = cur.house[i], good = active.not ? fits(p, active) : !fits(p, active)
    if (!good) { miss(i); return }
    sc.close(i); haptic('tap'); markGo(); publish()
    if (!toClose(active).length) solved()
  }
  async function miss(i) {
    busy = true; stroke = null; streak = 0; misses++; clearGo(); setHead()
    fx.bad(); haptic('bad')
    const c = active
    shown = true; drawClue({ bad: true }); shake(card)
    await sc.outrage(i)
    if (!alive) return
    later(() => { if (alive) drawClue({ bad: true, ru: true }) }, 700)
    kit.say(K(c))
    const p = cur.house[i], t = GROUPS.map((g) => p[g]).filter(Boolean)
    tip(card, c.not ? 'Закрыть надо только того, про кого улика' : `Эй! Это он и есть: <b lang="ka">${kit.W(c.t).ka}</b> — «${kit.W(c.t).ru}»`, 'below')
    void t
    await kit.wait(2600)
    if (!alive) return
    // дом распахивается, загадка новая: перебором не выиграть
    untip(); sc.openAll(); await kit.wait(500)
    if (!alive) return
    const nx = makeRound({ ...o, pick: false, clues: cur.pick ? 2 : o.clues }, sig(cur.house[cur.target]))
    if (nx) { cur = o.pick ? { ...makeRound(o, last) } : nx; last = sig(cur.house[cur.target]); const [a, b] = GRID[o.windows]; sc.setHouse(a, b, cur.house); buttons(); buttons.lay() }
    at = 0; used = Math.max(0, used)
    if (cur.pick) pickCards(); else playClue(cur.clues[0], 'Загадка новая: теперь вещь другого соседа')
  }
  async function solved() {
    busy = true; clearGo(); shown = true
    const left = open()
    haptic('pop')
    if (left.length > 1) {
      drawClue({ ru: true })
      left.forEach((i) => sc.hop(i))
      at++
      await kit.wait(cur.clues[at - 1]?.not || active.not ? 750 : 1000)
      if (!alive) return
      if (cur.pick) { pickCards(); return }
      playClue(cur.clues[at]); return
    }
    // последнее окно: вещь летит домой
    drawClue({ ru: true }); fx.ok(); haptic('good')
    returned++; if (!misses) streak++; setHead()
    await sc.fly(left[0])
    if (!alive) return
    kit.burst(wins.children[left[0]], 8)
    if (cur.pick && at === 0) tip(card, 'С одной улики! Сильный выбор', 'below')
    await kit.wait(cur.pick && at === 0 ? 1300 : 800)
    if (!alive) return
    if (streak > 0 && streak % 3 === 0) { head.classList.remove('hot'); void head.offsetWidth; head.classList.add('hot'); sc.openAll(); await sc.sing() }
    if (!alive) return
    next()
  }
  async function next() {
    r++
    if (r < o.rounds) { start(); return }
    untip(); clearGo(); (window as any).__lineup = null
    sc.openAll(0.04)
    if (o.party) {
      card.className = 'rw-clue fin'; card.innerHTML = '<div class="t"><span class="ru">Все вещи дома. Весь дом выходит во двор!</span></div>'
      await sc.party(NEIGHBOURS.map((p, i) => ({ ...p, c: i % 4 }))); kit.confetti()
    } else { card.className = 'rw-clue fin'; card.innerHTML = `<div class="t"><span class="ru">${o.reverse ? 'Кот угадал всех и требует рыбу' : used <= returned ? 'Ни одной лишней улики!' : `Вещи дома. Потрачено улик: ${used}`}</span></div>`; await sc.sing() }
    if (!alive) return
    fx.level(); later(done, 300)
  }

  /* ── наоборот: загадывает ученик ── */
  const sel = { step: 0, form: null }
  function reverseStart() {
    // загадать можно любого, кого получится описать до конца
    cur.can = cur.house.map((p, i) => { const gs = GROUPS.filter((g) => p[g] && ask.includes(p[g])); return gs.reduce((op, g) => op.filter((q) => fits(q, clue(p, g))), cur.house).length === 1 ? i : -1 }).filter((i) => i >= 0)
    cur.secret = -1; cur.told = []
    card.className = 'rw-clue ask'; card.innerHTML = '<div class="t"><span class="ru">Загадай соседа — коту не говори! Тапни окно</span></div>'
    tray.hidden = false; tray.className = 'rw-tray build'; tray.innerHTML = '<div class="rw-wait">Кот отвернулся и не подглядывает</div>'
    clearGo(); wins.children[cur.target]?.setAttribute('data-go', '1')
    sc.cat('sleep'); busy = false; publish()
    if (first) { first = false; later(() => { if (alive && cur.secret < 0) ghost(wins.children[cur.target]) }, 700) }
  }
  function chooseSecret(i) {
    if (busy || cur.secret >= 0) return
    unghost()
    if (!cur.can.includes(i)) { tip(card, 'У этого есть двойник: загадай другого', 'below'); shake(card); return }
    cur.secret = i; cur.target = i; haptic('pop'); sc.hop(i); sc.cat('happy')
    wins.children[i].classList.add('mine'); fx.pick()
    build()
  }
  const FORMS = ['რომელიც', 'რომელსაც', 'რომელმაც']
  function build() {
    if (!alive) return
    const p = cur.house[cur.secret]
    sel.step = cur.told.length ? 1 : 0; sel.form = null; busy = false; sc.look(false)
    const groups = GROUPS.filter((g) => p[g] && ask.includes(p[g]) && !cur.told.includes(g))
    // самая сильная подсказка — для автоигрока и руки
    const best = [...groups].sort((a, b) => open().filter((i) => fits(cur.house[i], clue(p, a))).length - open().filter((i) => fits(cur.house[i], clue(p, b))).length)[0]
    const kinds = mix([p.kind, ...mix([...new Set(cur.house.map((q) => q.kind))].filter((k) => k !== p.kind)).slice(0, 2)])
    const forms = FORMS.filter((f) => ask.some((t) => TRAITS[t].form === f))
    const mine = groups.map((g) => p[g])
    const others = mix(ask.filter((t) => !mine.includes(t) && !cur.told.some((g) => p[g] === t))).slice(0, Math.max(1, 4 - mine.length))
    const attrs = mix([...mine, ...others])
    const said = { kind: cur.told.length ? p.kind : null, form: null }
    const paint = () => {
      card.className = 'rw-clue mk'
      card.innerHTML = `<div class="t"><b lang="ka"><u class="${said.kind ? 'on' : ''}">${said.kind ? KIND_KA[said.kind] + ',' : 'кто'}</u> <u class="${said.form ? 'on' : ''}">${said.form ?? '…'}</u> <u>…</u></b><span class="ru">${cur.told.length ? 'Осталось несколько: расскажи о нём ещё' : 'Опиши его коту: кто это и чем он особенный'}</span></div>`
      tray.innerHTML = `${cur.told.length ? '' : `<div class="rw-row${said.kind ? ' did' : ''}">${kinds.map((k) => `<button class="rw-tile" data-k="${k}" ${said.kind ? 'disabled' : ''}><b lang="ka">${KIND_KA[k]}</b></button>`).join('')}</div>`}
        <div class="rw-row form${!said.kind ? ' later' : said.form ? ' did' : ''}">${forms.map((f) => `<button class="rw-tile f" data-f="${f}" ${!said.kind || said.form ? 'disabled' : ''}><b lang="ka">${f}</b></button>`).join('')}</div>
        <div class="rw-row${!said.form ? ' later' : ''}">${attrs.map((t) => `<button class="rw-tile" data-t="${t}" ${!said.form ? 'disabled' : ''}><b lang="ka">${TRAITS[t].ka}</b></button>`).join('')}</div>`
      clearGo()
      const go = !said.kind ? `[data-k="${p.kind}"]` : !said.form ? `[data-f="${TRAITS[p[best]].form}"]` : `[data-t="${mine.find((t) => TRAITS[t].form === said.form) ?? p[best]}"]`
      tray.querySelector(go)?.setAttribute('data-go', '1')
      tray.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { if (busy) return; fx.tick(); unghost(); said.kind = b.dataset.k; if (said.kind !== p.kind) { wrong('kind', b.dataset.k); return } paint(); hand() } })
      tray.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { if (busy) return; fx.tick(); unghost(); said.form = b.dataset.f; paint(); hand() } })
      tray.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { if (busy) return; unghost(); tell(b.dataset.t) } })
    }
    const hand = () => { if (o.hint && r === 0 && !cur.told.length && !misses) later(() => { const b = tray.querySelector('[data-go]'); if (alive && b && !busy) ghost(b) }, 350) }
    async function wrong(why, x) {
      busy = true; misses++; streak = 0; used++; setHead(); clearGo(); fx.bad(); haptic('bad')
      if (why === 'form') {
        // не та форма — кот не понял ничего: захлопывает весь дом и прячется сам
        sc.cat('surprised')
        for (const i of open()) { sc.close(i); await kit.wait(60); if (!alive) return }
        const T = TRAITS[x]
        tip(card, `Кот запутался и закрыл всё! <b lang="ka">${T.ka}</b> — ${T.group === 'has' || T.form === 'რომელსაც' ? 'это на нём или у него' : T.group === 'did' ? 'это он сделал' : 'это он делает'}: нужно <b lang="ka">${T.form}</b>`, 'below')
        await kit.wait(2600); if (!alive) return
        sc.openAll()
        // закрытые прежними подсказками снова закрываем
        for (const g of cur.told) cur.house.forEach((q, i) => { if (!fits(q, clue(p, g))) sc.close(i) })
      } else {
        await sc.outrage(cur.secret); if (!alive) return
        tip(card, why === 'kind' ? `Кот ищет не того: <b lang="ka">${KIND_KA[x]}</b> — «это тот… ${KIND_RU[x]}»` : `Кот ищет другого: <b lang="ka">${TRAITS[x].ka}</b> — «${kit.W(x).ru}», а твой — нет`, 'below')
        await kit.wait(2400); if (!alive) return
      }
      untip(); build()
    }
    async function tell(t) {
      const T = TRAITS[t]
      if (T.form !== said.form) { wrong('form', t); return }
      if (!mine.includes(t)) { wrong('trait', t); return }
      busy = true; clearGo(); used++; setHead()
      const c = { kind: p.kind, t, g: T.group }
      active = c; card.className = 'rw-clue'; card.innerHTML = `<button class="rw-say">${kit.EAR}</button>${clueHtml(c, { ru: true })}`; card.querySelector('.rw-say').onclick = () => kit.say(K(c))
      kit.say(K(c)); sc.cat('think')
      await kit.wait(900)
      for (const i of open()) if (!fits(cur.house[i], c)) { sc.close(i); await kit.wait(130); if (!alive) return }
      cur.told.push(T.group); publish()
      if (open().length > 1) { sc.look(true); fx.tick(); tray.innerHTML = '<div class="rw-wait">Кот смотрит то на одного, то на другого…</div>'; await kit.wait(1500); if (alive) build(); return }
      wins.children[cur.secret].classList.remove('mine')
      tray.innerHTML = '<div class="rw-wait">Кот угадал!</div>'
      fx.ok(); haptic('good'); returned++; if (!misses) streak++; setHead(); sc.cat('cheer')
      await sc.fly(cur.secret); if (!alive) return
      await kit.wait(700); if (alive) next()
    }
    paint(); hand()
  }
}
