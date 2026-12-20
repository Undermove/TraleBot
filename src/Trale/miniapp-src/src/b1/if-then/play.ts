// Игры модуля «Если…» (план B1, раздел 11.2): «Прогноз погоды» (forecastLevel) и «Надо и можно» (mustLevel).
// Грузятся лениво (mechanics.ts), когда шаг начинается. Сцена прогноза — холст Батуми (scene.ts), план дня — DOM.
import type { Kit } from '../../lessonkit/types'
import { bomboraHead } from '../../lessonkit/puppets'
import { EAR } from '../../lessonkit/icons'
import { makeForecastScene } from './scene'
import { PAIRS, clash, WORD_TRAPS, DEEDS, STAMP_KA, STAMP_RU } from './pairs'
import type { Deed, Pair, Stamp } from './pairs'
import type { ForecastOpts, MustOpts } from './mechanics'
import { ART } from './art'
import './if-then.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`
const HEAD = `<svg viewBox="20 14 160 160">${bomboraHead('happy')}</svg>`
const DAYS = ['Сб', 'Вс', 'Пн', 'Вт', 'Ср', 'Чт']
const SKY_IC: Record<string, string> = { sun: 'sunny', rain: 'raining', storm: 'rain_f', cloud: 'if_time', wind: 'windy', snow: 'snowing', evening: 'sunny' }

/** Пары без путаницы по смыслу. Первая в пуле — новая пара урока, она есть всегда; остальные — вразнобой.
 *  Ищем такой набор, чтобы ни одна пара не спорила с другой (для сборки плитками спор не мешает). */
function pickPairs(kit: Kit, pool: string[], n: number, strict: boolean): string[] {
  const all = Object.keys(PAIRS)
  let best: string[] = []
  for (let t = 0; t < 60 && best.length < n; t++) {
    const out = [pool[0]]
    const fits = (k: string) => !out.includes(k) && (!strict || !out.some((x) => clash(x, k)))
    for (const k of kit.shuffle(pool.slice(1))) { if (out.length < n && fits(k)) out.push(k) }
    for (const k of kit.shuffle([...all])) { if (out.length < n && fits(k)) out.push(k) }
    if (out.length > best.length) best = out
  }
  return kit.shuffle(best)
}

/* ═════════ «Прогноз погоды» ═════════ */
export const forecastLevel = (kit: Kit) => (stage: HTMLElement, o: ForecastOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const side = o.side ?? 'if', mode = o.mode ?? 'text'
  const keys = pickPairs(kit, o.pool ?? kit.shuffle(Object.keys(PAIRS)), Math.max(1, o.halves), side !== 'then')
  const pairs = keys.map((k) => PAIRS[k])

  kit.fill(stage)
  stage.classList.add('it-stage')
  const head = $(`<div class="round it-head"></div>`)
  const board = $(`<div class="it-board">
    <div class="it-days">${keys.map((k, i) => `<span class="it-day" data-i="${i}"><small>${DAYS[i % DAYS.length]}</small><i></i></span>`).join('')}</div>
    <div class="it-puz"><div class="it-pc l"></div><div class="it-slot"></div></div>
    <div class="it-say"></div></div>`)
  const skyEl = $(`<div class="it-sky"></div>`)
  const tray = $(`<div class="it-tray"></div>`)
  const root = $(`<div class="it-fc s-${side} m-${mode}"></div>`)
  root.append(head, board, skyEl, tray)
  stage.replaceChildren(root)
  const left = board.querySelector<HTMLElement>('.it-pc.l')!, slot = board.querySelector<HTMLElement>('.it-slot')!, say = board.querySelector<HTMLElement>('.it-say')!
  const sc = makeForecastScene(skyEl, { progress: Math.min(1, kit.lessonNo() / 14), reduced: kit.reduced(), fx })
  kit.onReset(() => sc.destroy())
  const st = { round: 0, need: '' }
  ;(window as any).__forecast = st

  let n = 0, streak = 0, r = 0, busy = true, first = !o.lbl && o.hint !== false
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Прогноз: <b>${n}</b> из ${pairs.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  const chime = () => { kit.tone(660, 0.18, 'triangle', 0.05); later(() => kit.tone(880, 0.22, 'triangle', 0.05), 120); later(() => kit.tone(1175, 0.3, 'triangle', 0.05), 240) }
  const piece = (k: string, side: 'l' | 'r', extra = '') =>
    `<span class="it-ic">${kit.IC(String(W(k).ic))}</span><span class="it-tx"><b lang="ka">${W(k).ka}</b>${extra}</span>`

  function leftHtml(p: Pair, open: boolean) {
    if (side === 'both' && !open) return `<span class="it-ic q">?</span><span class="it-tx"><b>если…</b></span>`
    if (mode === 'ear' && !open) return `<button class="ear loud it-ear" aria-label="Послушать">${EAR}</button><span class="it-tx"><b class="it-hid">თუ …</b><small>слушай</small></span>`
    return piece(p.left, 'l', mode === 'text' || open ? `<small>${W(p.left).ru}</small>` : '')
  }
  function show() {
    if (!alive) return
    untip(); unghost()
    const p = pairs[r]
    st.round = r; st.need = keys[r]
    root.dataset.need = keys[r]
    board.querySelectorAll('.it-day').forEach((d, i) => d.classList.toggle('on', i === r))
    left.className = 'it-pc l'; left.innerHTML = leftHtml(p, false)
    slot.className = 'it-slot'; slot.innerHTML = side === 'then' ? '<span class="it-built"></span>' : '<i>?</i>'
    say.innerHTML = side === 'both' ? `<span class="it-cue">${W(p.full).ru}</span>` : ''
    if (mode === 'ear') {
      const ear = left.querySelector<HTMLElement>('.it-ear')
      if (ear) ear.onclick = () => kit.say(p.left)
      later(() => { if (alive && r === st.round) kit.say(p.left) }, 350)
    }
    if (side === 'then') buildTray(p)
    else if (side === 'both') leftTray(p)
    else rightTray(p)
    busy = false
  }
  // правые половинки: верная + другие из шага + запасные, всего до четырёх, без путаницы по смыслу
  function rightTray(p: Pair) {
    const me = keys[r]
    const others = keys.filter((k) => k !== me)
    const spare = kit.shuffle(Object.keys(PAIRS).filter((k) => !keys.includes(k) && !clash(k, me)))
    const opts = kit.shuffle([me, ...kit.shuffle(others).slice(0, 2), ...spare].filter((k, i, a) => a.indexOf(k) === i).slice(0, Math.min(4, keys.length + 1 + (keys.length < 3 ? 1 : 0))))
    tray.className = 'it-tray rights'
    tray.innerHTML = opts.map((k) => `<button class="it-pc r" data-k="${k}"${k === me ? ' data-go="1"' : ''} aria-label="${W(PAIRS[k].right).ru}">${piece(PAIRS[k].right, 'r')}</button>`).join('')
    tray.querySelectorAll<HTMLElement>('.it-pc.r').forEach((b) => kit.draggable(b, { targets: () => [slot], drop: () => pickRight(b), tap: () => pickRight(b) }))
    hint(tray.querySelector<HTMLElement>('[data-go]'), side === 'both' ? 'А теперь вторая половинка' : 'Что тогда? Перетащи половинку к «если…»')
  }
  // «по смыслу»: сначала левая половинка к русской фразе
  function leftTray(p: Pair) {
    const me = keys[r]
    const opts = kit.shuffle([me, ...kit.shuffle(Object.keys(PAIRS).filter((k) => k !== me && !clash(k, me))).slice(0, 2)])
    tray.className = 'it-tray lefts'
    tray.innerHTML = opts.map((k) => `<button class="it-pc l" data-k="${k}"${k === me ? ' data-go="1"' : ''} aria-label="${W(PAIRS[k].left).ru}">${piece(PAIRS[k].left, 'l')}</button>`).join('')
    tray.querySelectorAll<HTMLElement>('.it-pc.l').forEach((b) => kit.draggable(b, { targets: () => [left], drop: () => pickLeft(b), tap: () => pickLeft(b) }))
    hint(tray.querySelector<HTMLElement>('[data-go]'), 'Найди «если…» к этой фразе')
  }
  // правая половинка плитками: слова по порядку и ловушка
  function buildTray(p: Pair) {
    const me = keys[r]
    const traps = (WORD_TRAPS[me] ?? []).filter((w) => !p.words.includes(w))
    const extra = kit.shuffle(Object.keys(PAIRS).filter((k) => k !== me && !clash(k, me)).flatMap((k) => PAIRS[k].words).filter((w) => !p.words.includes(w) && !traps.includes(w))).slice(0, p.words.length > 1 ? 1 : 2)
    const tiles = kit.shuffle([...p.words, ...traps, ...extra])
    tray.className = 'it-tray tiles'
    tray.innerHTML = tiles.map((w) => `<button class="it-tile" data-w="${w}"><b lang="ka">${w}</b></button>`).join('')
    let at = 0
    const mark = () => { tray.querySelectorAll<HTMLElement>('.it-tile').forEach((t) => { delete t.dataset.go }); const nx = [...tray.querySelectorAll<HTMLElement>('.it-tile:not(.used)')].find((t) => t.dataset.w === p.words[at]); if (nx) nx.dataset.go = '1' }
    mark()
    const built = slot.querySelector<HTMLElement>('.it-built')!
    tray.querySelectorAll<HTMLElement>('.it-tile').forEach((t) => kit.draggable(t, { targets: () => [slot], drop: () => put(t), tap: () => put(t) }))
    function put(t: HTMLElement) {
      if (busy || !alive || t.classList.contains('used')) return
      untip(); unghost()
      if (t.dataset.w !== p.words[at]) {
        miss(t, p, `${ka(t.dataset.w!)} — не отсюда. ${at === 0 ? 'Начни' : 'Дальше'}: что сделаем, если ${W(p.left).ru.replace(/^если /, '')}?`)
        return
      }
      fx.pick(); haptic('tap')
      t.classList.add('used'); built.insertAdjacentHTML('beforeend', `<b lang="ka" class="it-w">${t.dataset.w}</b>`)
      at++
      if (at >= p.words.length) { tray.querySelectorAll<HTMLElement>('.it-tile').forEach((x) => delete x.dataset.go); void right(p) } else mark()
    }
    hint(tray.querySelector<HTMLElement>('[data-go]'), 'Собери «тогда…» из плиток по порядку')
  }
  function hint(el: HTMLElement | null, text: string) {
    if (!first || !el) return
    first = false
    const at = r
    later(() => { if (!alive || busy || r !== at || !el.isConnected) return; ghost(el, side === 'both' && !left.classList.contains('got') ? left : slot); tip(el, text, 'above') }, 600)
  }
  function miss(b: HTMLElement, p: Pair, why: string) {
    streak = 0; score()
    fx.bad(); haptic('bad'); shake(b); b.classList.add('bounce'); later(() => b.classList.remove('bounce'), 450)
    sc.weather(p.sky, true)
    tip(b, why, 'above')
  }
  function pickLeft(b: HTMLElement) {
    if (busy || !alive) return
    const p = pairs[r], k = b.dataset.k!
    untip(); unghost()
    if (k !== keys[r]) { miss(b, p, `${ka(W(PAIRS[k].left).ka)} — «${W(PAIRS[k].left).ru}». А нужно: «${W(p.full).ru}»`); return }
    fx.pick(); haptic('snap'); kit.say(p.left)
    left.innerHTML = piece(p.left, 'l', `<small>${W(p.left).ru}</small>`); left.classList.add('got')
    busy = true
    later(() => { busy = false; rightTray(p) }, 450)
  }
  function pickRight(b: HTMLElement) {
    if (busy || !alive) return
    const p = pairs[r], k = b.dataset.k!
    untip(); unghost()
    if (k !== keys[r]) { miss(b, p, `${ka(W(PAIRS[k].right).ka)} — «${W(PAIRS[k].right).ru}». Не к «${W(p.left).ru}»`); return }
    b.remove()
    slot.innerHTML = piece(p.right, 'r')
    void right(p)
  }
  async function right(p: Pair) {
    busy = true
    tray.querySelectorAll<HTMLElement>('[data-go]').forEach((x) => delete x.dataset.go)
    slot.classList.add('got'); left.classList.add('got')
    if (mode === 'ear' || side === 'both') left.innerHTML = piece(p.left, 'l', `<small>${W(p.left).ru}</small>`)
    fx.ok(); haptic('good'); kit.say(p.full); burst(slot, 8)
    say.innerHTML = `<span class="it-cue">${W(p.full).ru}</span><small class="it-tr">${cyr(W(p.full).ka)}</small>`
    n++; streak++; score()
    const day = board.querySelector<HTMLElement>(`.it-day[data-i="${r}"]`)!
    day.classList.add('done'); day.querySelector('i')!.innerHTML = kit.IC(SKY_IC[p.sky])
    sc.weather(p.sky)
    if (streak > 0 && streak % 3 === 0) { sc.rainbow(); chime() }
    tray.classList.add('fade')
    await sc.act(p.act, kit.IC(String(W(p.right).ic)))
    if (!alive) return
    tray.classList.remove('fade')
    r++
    if (r < pairs.length) later(show, 250)
    else void finish()
  }
  async function finish() {
    tray.className = 'it-tray end'
    tray.innerHTML = `<div class="it-cal"><span class="it-me">${HEAD}</span><b>${o.lbl ? 'Прогноз сбылся' : `Нино отметила день ${kit.lessonNo() + 1}`}</b></div>`
    board.querySelectorAll<HTMLElement>('.it-day').forEach((d, i) => { d.classList.remove('on'); d.style.animationDelay = `${i * 140}ms`; d.classList.add('tick') })
    if (!o.lbl) sc.party()
    fx.level(); burst(tray, 10)
    await kit.wait(1100); if (!alive) return
    done()
  }
  score(); show()
}

/* ═════════ «Надо и можно» ═════════ */
const CLOCK = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#FFFDF6" stroke="#2A1F18" stroke-width="2.4"/><path class="it-hh" d="M20 20V11" stroke="#2A1F18" stroke-width="3" stroke-linecap="round"/><path d="M20 20l7 3" stroke="#E01A3C" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="20" r="2" fill="#2A1F18"/></svg>`

export const mustLevel = (kit: Kit) => (stage: HTMLElement, o: MustOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const ask = o.ask
  const pool = DEEDS.filter((d) => (o.pool ? o.pool.includes(d.key) : ask === 'mix' ? true : d.stamp === ask))
  // дела по колоде; в смеси — «надо» и «можно» вперемешку, «можно» хотя бы раз
  const deck = kit.deck(pool)
  const deeds: Deed[] = []
  for (let i = 0; i < o.rounds; i++) {
    let d = deck(); if (deeds.length && deeds[deeds.length - 1].key === d.key) d = deck()
    if (ask === 'mix' && i === 1 && !deeds.some((x) => x.stamp === 'may') && d.stamp !== 'may') d = kit.shuffle(pool.filter((x) => x.stamp === 'may'))[0] ?? d
    deeds.push(d)
  }

  kit.fill(stage)
  stage.classList.add('it-stage')
  const head = $(`<div class="round it-head it-mhead"></div>`)
  const plan = $(`<div class="it-plan">${deeds.map((_, i) => `<span class="it-slotd" data-i="${i}"></span>`).join('')}<span class="it-clock">${CLOCK}<b>9:00</b></span></div>`)
  const card = $(`<div class="it-card"></div>`)
  const tray = $(`<div class="it-mtray"></div>`)
  const root = $(`<div class="it-must a-${ask}${o.build ? ' build' : ''}"></div>`)
  root.append(head, plan, card, tray)
  stage.replaceChildren(root)
  const st = { round: 0, need: '' }
  ;(window as any).__must = st

  let n = 0, streak = 0, r = 0, busy = true, first = !o.lbl && o.hint !== false, hour = 9
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Дел в плане: <b>${n}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const cue = (d: Deed) => (o.ear ? `<button class="ear loud it-ear" aria-label="Послушать">${EAR}</button><span class="it-cuetx">слушай и собери</span>` : `<span class="it-cuetx">${W(d.key).ru}</span>`)

  function line(d: Deed, stamp: Stamp | null, form: string | null, extra: string[] = []) {
    const s = stamp ? `<b lang="ka" class="it-st s-${stamp}">${STAMP_KA[stamp]}</b>` : `<i class="it-gap st">?</i>`
    const pre = d.pre ? (extra.includes(d.pre) || !o.build ? ` <b lang="ka">${d.pre}</b>` : ` <i class="it-gap">?</i>`) : ''
    const f = form ? `<b lang="ka" class="it-form">${form}</b>` : `<i class="it-gap">?</i>`
    return `${s}${pre} ${f}${d.post ?? ''}`
  }
  function show() {
    if (!alive) return
    untip(); unghost()
    const d = deeds[r]
    st.round = r; st.need = d.key
    root.dataset.need = d.key
    const preStamp = ask !== 'mix' && !o.build ? d.stamp : null
    // в «надо или можно» цвет карточки не подсказывает: он появляется вместе с печатью
    card.className = ask === 'mix' ? 'it-card' : `it-card s-${d.stamp}`
    card.innerHTML = `<span class="it-cic">${kit.IC(String(W(d.key).ic))}</span><div class="it-ctx"><div class="it-cue2">${cue(d)}</div><div class="it-line" lang="ka">${line(d, preStamp, null)}</div></div>`
    if (o.ear) {
      card.querySelector<HTMLElement>('.it-ear')!.onclick = () => kit.say(d.key)
      later(() => { if (alive && st.round === r) kit.say(d.key) }, 350)
    }
    if (o.build) buildTiles(d)
    else if (ask === 'mix') stampTray(d)
    else formTray(d, d.stamp)
    busy = false
  }
  function hintAt(el: HTMLElement | null, text: string) {
    if (!first || !el) return
    first = false
    const at = r
    later(() => { if (!alive || busy || r !== at || !el.isConnected) return; ghost(el, card.querySelector('.it-gap')); tip(el, text, 'above') }, 600)
  }
  function wrong(b: HTMLElement, why: string) {
    streak = 0; score()
    fx.bad(); haptic('bad'); shake(b)
    tip(b, why, 'above')
  }
  // значки «надо» и «можно» — печати
  function stampTray(d: Deed) {
    tray.className = 'it-mtray stamps'
    tray.innerHTML = (['must', 'may'] as Stamp[]).map((s) => `<button class="it-stamp s-${s}" data-s="${s}"${s === d.stamp ? ' data-go="1"' : ''} aria-label="${STAMP_RU[s]}"><span class="it-sic">${kit.IC(s)}</span><b lang="ka">${STAMP_KA[s]}</b><small>${STAMP_RU[s]}</small></button>`).join('')
    tray.querySelectorAll<HTMLElement>('.it-stamp').forEach((b) => kit.draggable(b, { targets: () => [card], drop: () => stamp(b), tap: () => stamp(b) }))
    hintAt(tray.querySelector('[data-go]'), 'Это надо или можно? Поставь печать')
    function stamp(b: HTMLElement) {
      if (busy || !alive) return
      untip(); unghost()
      const s = b.dataset.s as Stamp
      if (s !== d.stamp) { wrong(b, `«${W(d.key).ru}» — это ${STAMP_RU[d.stamp]}: ${ka(STAMP_KA[d.stamp])}`); return }
      fx.drop(); haptic('snap'); kit.tone(180, 0.08, 'square', 0.05)
      card.classList.add(`s-${s}`)
      card.querySelector('.it-line')!.innerHTML = line(d, s, null)
      card.querySelector('.it-st')?.classList.add('thump')
      busy = true; later(() => { busy = false; formTray(d, s) }, 380)
    }
  }
  // форма «чтобы» и ловушки «сделал», «сделаю»
  function formTray(d: Deed, s: Stamp) {
    tray.className = 'it-mtray forms'
    const opts = kit.shuffle([d.form, ...d.traps])
    tray.innerHTML = opts.map((f) => `<button class="it-tile" data-f="${f}"${f === d.form ? ' data-go="1"' : ''}><b lang="ka">${f}</b></button>`).join('')
    tray.querySelectorAll<HTMLElement>('.it-tile').forEach((b) => kit.draggable(b, { targets: () => [card], drop: () => pick(b), tap: () => pick(b) }))
    hintAt(tray.querySelector('[data-go]'), `После ${ka(STAMP_KA[s])} — форма «чтобы»`)
    function pick(b: HTMLElement) {
      if (busy || !alive) return
      untip(); unghost()
      const f = b.dataset.f!
      if (f !== d.form) { wrong(b, `${ka(f)} — ${d.why[f] ?? 'не та форма'}. После ${ka(STAMP_KA[s])} — ${ka(d.form)}`); return }
      void ok(d)
    }
  }
  // собрать фразу целиком: печать, «немного», форма
  function buildTiles(d: Deed) {
    const order = [STAMP_KA[d.stamp], ...(d.pre ? [d.pre] : []), d.form]
    const other: Stamp = d.stamp === 'must' ? 'may' : 'must'
    const tiles = kit.shuffle([...order, STAMP_KA[other], ...d.traps.slice(0, 2)])
    tray.className = 'it-mtray tiles'
    tray.innerHTML = tiles.map((w) => `<button class="it-tile${w === 'უნდა' || w === 'შეიძლება' ? ' stw' : ''}" data-w="${w}"><b lang="ka">${w}</b></button>`).join('')
    let at = 0
    const got: string[] = []
    const mark = () => { tray.querySelectorAll<HTMLElement>('.it-tile').forEach((t) => delete t.dataset.go); const nx = [...tray.querySelectorAll<HTMLElement>('.it-tile:not(.used)')].find((t) => t.dataset.w === order[at]); if (nx) nx.dataset.go = '1' }
    mark()
    tray.querySelectorAll<HTMLElement>('.it-tile').forEach((t) => kit.draggable(t, { targets: () => [card], drop: () => put(t), tap: () => put(t) }))
    hintAt(tray.querySelector('[data-go]'), 'Собери фразу по порядку')
    function put(t: HTMLElement) {
      if (busy || !alive || t.classList.contains('used')) return
      untip(); unghost()
      const w = t.dataset.w!
      if (w !== order[at]) {
        const why = at === 0 ? `Сначала печать: «${W(d.key).ru}» — ${STAMP_RU[d.stamp]}, ${ka(STAMP_KA[d.stamp])}` : d.why[w] ? `${ka(w)} — ${d.why[w]}. После ${ka(STAMP_KA[d.stamp])} — ${ka(d.form)}` : `${ka(w)} — не сюда`
        wrong(t, why); return
      }
      fx.pick(); haptic('tap'); t.classList.add('used'); got.push(w); at++
      const stampDone = at >= 1 ? d.stamp : null
      const formDone = at >= order.length ? d.form : null
      card.querySelector('.it-line')!.innerHTML = line(d, stampDone, formDone, got)
      if (at >= order.length) { tray.querySelectorAll<HTMLElement>('.it-tile').forEach((x) => delete x.dataset.go); void ok(d) } else mark()
    }
  }
  async function ok(d: Deed) {
    busy = true
    tray.querySelectorAll<HTMLElement>('[data-go]').forEach((x) => delete x.dataset.go)
    card.querySelector('.it-line')!.innerHTML = line(d, d.stamp, d.form, d.pre ? [d.pre] : [])
    card.querySelector('.it-cue2')!.innerHTML = `<span class="it-cuetx">${W(d.key).ru}</span><small class="it-tr">${cyr(W(d.key).ka)}</small>`
    card.classList.add('ok'); fx.ok(); haptic('good'); kit.say(d.key); burst(card, 8)
    streak++; score()
    if (streak > 0 && streak % 3 === 0) { card.insertAdjacentHTML('beforeend', `<span class="it-gold">${ART.can_all}</span>`); kit.tone(784, 0.2, 'triangle', 0.05); later(() => kit.tone(1046, 0.3, 'triangle', 0.05), 140) }
    // дело летит в план, часы идут
    await kit.wait(1100); if (!alive) return
    const slotEl = plan.querySelector<HTMLElement>(`.it-slotd[data-i="${r}"]`)!
    slotEl.innerHTML = kit.IC(String(W(d.key).ic)); slotEl.classList.add('got', `s-${d.stamp}`)
    n++; score()
    hour++; plan.querySelector('.it-clock b')!.textContent = `${hour}:00`
    plan.querySelector<SVGElement>('.it-hh')!.style.transform = `rotate(${(hour - 9) * 30}deg)`
    kit.tone(1320, 0.04, 'square', 0.02)
    card.classList.add('fly')
    await kit.wait(380); if (!alive) return
    r++
    if (r < deeds.length) show()
    else void finish()
  }
  async function finish() {
    card.className = 'it-card end'
    card.innerHTML = `<span class="it-me">${HEAD}</span><div class="it-ctx"><b class="it-fin">${o.lbl ? 'План готов' : 'План на день готов'}</b><small>Бомбора бежит по списку</small></div>`
    tray.replaceChildren()
    plan.querySelectorAll<HTMLElement>('.it-slotd').forEach((s, i) => { s.style.animationDelay = `${i * 160}ms`; s.classList.add('tick') })
    fx.level(); burst(plan, 10); if (!o.lbl) kit.confetti()
    await kit.wait(1100); if (!alive) return
    done()
  }
  score(); show()
}
