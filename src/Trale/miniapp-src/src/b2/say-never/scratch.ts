// «Скретч-карта» (scratchLevel): сапёр из фраз. Герой говорит, где бывал, — там под фольгой клад; где ни разу не был — там спит кот.
// Стираешь пальцем (или нажимаешь — сотрётся само). Клад подписываешь фразой героя. batch — фразы идут подряд, их держишь в голове.
// free — своя карта: любая честная фраза верна, проверяется только форма.
import type { Kit } from '../../lessonkit/types'
import { EAR } from '../../lessonkit/icons'
import { bomboraHead } from '../../lessonkit/puppets'
import { createMap } from './mapScene'
import { MY_PLACES, NEAR, PLACES, TIMES, type Line } from './cues'
import type { ScratchOpts } from './mechanics'
import './say-never.css'

interface Clue { id: string; gold: boolean; line: Line; ans: string }
const HERO = `<svg viewBox="20 6 160 160" aria-hidden="true">${bomboraHead('happy')}</svg>`
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const wordsOf = (ka: string) => ka.replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean)
const STORE = 'sn_map'
const saved = (): string[] => { try { return JSON.parse(localStorage.getItem(STORE) ?? '[]') } catch { return [] } }
const save = (id: string) => { try { localStorage.setItem(STORE, JSON.stringify([...new Set([...saved(), id])])) } catch { /* нет хранилища */ } }

export const scratchLevel = (kit: Kit) => (stage: HTMLElement, o: ScratchOpts, done: () => void) => {
  const { $, fx, later, tip, untip, ghost, unghost, shake, burst, haptic, shuffle } = kit
  // фразы и вопросы лежат в разных списках данных — берём и те и другие
  const W = (k: string) => kit.W(k) ?? { ka: '', ru: '' }
  const free = o.mode === 'free', batch = o.batch ?? 1
  let alive = true
  const live = () => alive
  kit.onReset(() => { alive = false })

  /* ── карта и фразы ── */
  const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
  const pool = free ? MY_PLACES.map((p) => p.id) : (o.pool ?? Object.keys(PLACES)).filter((k) => PLACES[k] && (o.mode === 'food' ? PLACES[k].food : !PLACES[k].food || !!o.pool))
  const gold = free ? pool : shuffle(pool.filter((k) => PLACES[k].yes.length)).slice(0, o.treasures)
  const dark = free ? [] : shuffle(pool.filter((k) => !gold.includes(k))).slice(0, o.places - gold.length)
  const used = new Set<string>()
  const clue = (id: string, g: boolean): Clue => {
    const all = g ? PLACES[id].yes : PLACES[id].no, fresh = all.filter((l) => !used.has(Array.isArray(l) ? l[1] : l)), line = rnd(fresh.length ? fresh : all)
    const ans = Array.isArray(line) ? line[1] : line; used.add(ans); return { id, gold: g, line, ans }
  }
  let clues: Clue[] = shuffle([...gold.map((k) => clue(k, true)), ...dark.slice(0, Math.max(1, gold.length)).map((k) => clue(k, false))])
  // первая фраза первой игры — всегда про клад: рука показывает, как стирать
  if (o.hint) clues = [...clues.filter((c) => c.gold).slice(0, 1), ...clues.filter((c) => !c.gold).slice(0, 1), ...clues.filter((c) => c.gold).slice(1), ...clues.filter((c) => !c.gold).slice(1)]
  const groups: Clue[][] = []; for (let i = 0; i < clues.length; i += batch) groups.push(clues.slice(i, i + batch))
  // в каждой связке есть хотя бы один клад — иначе связка пустая
  if (batch > 1) groups.forEach((gr, i) => { if (!gr.some((c) => c.gold)) { const from = groups.find((x) => x.filter((c) => c.gold).length > 1); if (from) { const j = from.findIndex((c) => c.gold), t = from[j]; from[j] = gr[0]; groups[i][0] = t } } })

  /* ── экран ── */
  kit.fill(stage)
  const root = $(`<div class="sn-sm m-${o.mode}"><div class="round sn-head"></div><div class="sn-scene map"></div><div class="sn-say"></div><div class="sn-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.sn-head'), host = q('.sn-scene'), say = q('.sn-say'), tray = q('.sn-tray')
  const sc = createMap(host, { reduced: kit.reduced(), fx, emboss: o.mode === 'food' })
  kit.onReset(() => sc.destroy())
  const ids = shuffle([...gold, ...dark])
  sc.spots(ids.map((id) => ({ id, gold: gold.includes(id) })))
  const btn: Record<string, HTMLElement> = {}
  for (const id of ids) { const b = $(`<button class="sn-spot" data-id="${id}" aria-label="Стереть фольгу: ${PLACES[id].ka}"></button>`); btn[id] = b; host.append(b); wire(b, id) }
  const place = () => ids.forEach((id) => { const x = sc.box(id); btn[id].style.cssText = `left:${x.x}px;top:${x.y}px;width:${x.w}px;height:${x.h}px` })
  place(); const ro = new ResizeObserver(place); ro.observe(host); kit.onReset(() => ro.disconnect())

  let r = 0, busy = true, streak = 0, found = 0, clean = true, first = !!o.hint && !o.lbl, talk = 0
  const opened: string[] = []
  const cur = () => groups[r] ?? []
  const paintHead = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}${free ? 'Моя карта' : 'Кладов'}: <b>${found}</b> из ${free ? ids.length : gold.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const setGo = (el: HTMLElement | null, v = '1') => { root.querySelectorAll<HTMLElement>('[data-go]').forEach((x) => delete x.dataset.go); if (el) el.dataset.go = v }
  const left = () => cur().filter((c) => c.gold && !opened.includes(c.id))
  const mark = () => { const l = left()[0]; if (busy) setGo(null); else if (l) setGo(btn[l.id], `place-${l.id}`); else setGo(tray.querySelector('.sn-done')) }

  /* ── реплика героя ── */
  const sayLine = async (l: Line) => { if (Array.isArray(l)) { kit.say(l[0]); await sc.pause(1700); if (alive) kit.say(l[1]) } else kit.say(l) }
  const ruLine = (l: Line) => Array.isArray(l) ? `${cap(W(l[0]).ru)} — ${cap(W(l[1]).ru)}` : cap(W(l).ru)
  const kaLine = (l: Line) => Array.isArray(l) ? `<b lang="ka" class="sn-q">${W(l[0]).ka}</b> <b lang="ka">${W(l[1]).ka}</b>` : `<b lang="ka">${W(l).ka}</b>`
  function paintSay(open: boolean, only?: Clue) {
    const g = cur()
    if (batch > 1 && !only) {
      say.innerHTML = `<span class="sn-face">${HERO}</span><span class="sn-ph"><b>Запомни, где он бывал</b><span class="sn-ears">${g.map((c, i) => `<button class="sn-ear" data-i="${i}" aria-label="Фраза ${i + 1}">${EAR}<i>${i + 1}</i></button>`).join('')}</span></span>`
      say.querySelectorAll<HTMLElement>('.sn-ear').forEach((b) => { b.onclick = () => { talk++; void sayLine(g[+b.dataset.i!].line) } })
      return
    }
    const c = only ?? g[0]
    say.innerHTML = `<button class="sn-face" aria-label="Послушать ещё раз">${HERO}<i>${EAR}</i></button><span class="sn-ph">${o.hear && !open ? '<b>Был он там или нет?</b><small>Слушай и ищи место на карте</small>' : `${kaLine(c.line)}<small>${o.ru || open ? ruLine(c.line) : 'Держи палец на фразе — увидишь перевод'}</small>`}</span>`
    say.querySelector<HTMLElement>('.sn-face')!.onclick = () => { talk++; void sayLine(c.line) }
    if (!o.ru && !open && !o.hear) { let h = 0; const p = say.querySelector<HTMLElement>('.sn-ph')!, sm = p.querySelector('small')!; p.onpointerdown = () => { h = window.setTimeout(() => { sm.textContent = ruLine(c.line) }, 400) }; p.onpointerup = p.onpointerleave = () => clearTimeout(h) }
  }
  async function show() {
    if (!alive) return
    busy = true; clean = true; untip(); unghost(); paintHead(); setGo(null)
    if (free) { showFree(); return }
    tray.innerHTML = `<button class="sn-done"><b>${batch > 1 ? 'Больше кладов нет' : 'Тут клада нет'}</b></button>`
    tray.querySelector<HTMLElement>('.sn-done')!.onclick = () => void skip()
    paintSay(false); say.classList.remove('in'); void say.offsetWidth; say.classList.add('in')
    const id = ++talk
    if (batch > 1) for (let i = 0; i < cur().length; i++) { const e = say.querySelectorAll('.sn-ear')[i]; e?.classList.add('on'); await sayLine(cur()[i].line); await sc.pause(1500); if (!live() || talk !== id) break; e?.classList.remove('on') }
    else later(() => { if (alive && talk === id) void sayLine(cur()[0].line) }, 250)
    if (!live()) return
    busy = false; mark()
    const c = cur()[0]
    if (first && c.gold) later(() => { if (alive && !busy && cur()[0] === c) { ghost(btn[c.id]); tip(say, 'Был много раз — значит, там клад. Сотри фольгу пальцем', 'above') } }, 700)
    else if (first) { first = false; later(() => { if (alive && !busy && cur()[0] === c) { ghost(tray.querySelector('.sn-done')); tip(say, 'Ни разу не был — там спит кот. Не буди!', 'above') } }, 700) }
  }

  /* ── палец по фольге ── */
  function wire(b: HTMLElement, id: string) {
    let on = false, moved = 0, x0 = 0, y0 = 0
    const at = (e: PointerEvent) => { const R = host.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top] as const }
    b.addEventListener('pointerdown', (e) => { if (!can(id)) return; on = true; moved = 0; x0 = e.clientX; y0 = e.clientY; sc.lift(id); unghost(); try { b.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } })
    b.addEventListener('pointermove', (e) => { if (!on || busy) return; moved = Math.max(moved, Math.hypot(e.clientX - x0, e.clientY - y0)); if (moved < 5) return; const [x, y] = at(e); rasp(); step(id, sc.rub(id, x, y)) })
    const end = () => { on = false }
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end)
    b.onclick = () => { if (moved >= 5 || !can(id)) return; if (!mine(id)) { step(id, 1); return } sc.auto(id, (k: number) => { rasp(); step(id, k) }) }
  }
  let lastRasp = 0
  const rasp = () => { const t = performance.now(); if (t - lastRasp < 70) return; lastRasp = t; kit.tone(2600 + Math.random() * 1400, 0.045, 'sawtooth', 0.012); haptic('soft') }
  const can = (id: string) => !busy && alive && !opened.includes(id)
  const mine = (id: string) => free ? id === pending : cur().some((c) => c.id === id)
  function step(id: string, k: number) {
    if (busy) return
    const good = free ? id === pending : cur().some((c) => c.id === id && c.gold)
    if (good ? k > 0.55 : k > 0.2) void (good ? hit(id) : miss(id))
  }
  async function hit(id: string) {
    busy = true; first = first && false; setGo(null); untip(); unghost()
    opened.push(id); found++; save(id); fx.ok(); haptic('good'); paintHead(); [660, 880, 1320].forEach((f, i) => later(() => kit.tone(f, 0.12, 'triangle', 0.06), i * 80))
    await sc.open(id); if (!live()) return
    if (free) { nextFree(); return }
    if (clean) { streak++; if (streak % 3 === 0) sc.glint() }
    paintHead()
    const c = cur().find((x) => x.id === id)!
    if (batch > 1) { stampOf(c); busy = false; mark(); return }
    caption(c)
  }
  async function miss(id: string) {
    busy = true; clean = false; streak = 0; setGo(null); paintHead(); untip(); unghost(); talk++
    const c = cur().find((x) => x.id === id)
    fx.bad(); haptic('bad')
    if (!c) { sc.seal(id); await sc.pause(350); if (!live()) return; busy = false; mark(); tip(say, free ? 'Сначала подпиши это место' : 'Он говорил про другое место', 'above'); return }
    kit.tone(300, 0.8, 'sawtooth', 0.03, 520)
    paintSay(true, c); say.classList.add('blink')
    await sc.cat(id, rnd(['Мяу?! Я сплю!', 'Кто тут шуршит?', 'Опять клеить…'])); if (!live()) return
    say.classList.remove('blink'); sc.flash(id)
    void sayLine(c.line); await sc.pause(900); if (!live()) return
    busy = false; mark(); tip(say, 'Тут он не был. Читай, сколько раз', 'above')
    if (batch > 1) later(() => { if (alive && !busy) paintSay(false) }, 3200)
  }
  async function skip() {
    if (busy || !alive) return
    const l = left()
    if (l.length) {
      clean = false; streak = 0; paintHead(); fx.bad(); haptic('bad'); shake(tray.querySelector('.sn-done')!); talk++
      paintSay(true, l[0]); void sayLine(l[0].line); tip(say, 'Он там был — клад под фольгой!', 'above'); mark(); return
    }
    busy = true; setGo(null); untip(); unghost(); fx.pick()
    const g = cur()
    if (batch === 1) { fx.ok(); haptic('good'); if (clean) { streak++; if (streak % 3 === 0) sc.glint() } paintHead(); sc.cap(g[0].id, timesOf(g[0]) || '–'); kit.tone(150, 0.5, 'sine', 0.05, 110); await sc.pause(500); if (!live()) return; next(); return }
    // связка кончилась: одну находку подписываем фразой
    caption(rnd(g.filter((c) => c.gold)))
  }

  /* ── подпись: фраза героя из плиток ── */
  const timesOf = (c: Clue) => { const ka = W(c.ans).ka; return TIMES.find((t) => ka.includes(t)) ?? (ka.includes('ჯერ არ') && !ka.includes('ბევრჯერ') ? 'ჯერ არ' : ka.startsWith('კი') ? 'კი' : ka.includes('არასდროს') ? 'არასდროს' : '') }
  const stampOf = (c: Clue) => { const t = timesOf(c); if (t) sc.cap(c.id, t) }
  function caption(c: Clue) {
    const need = wordsOf(W(c.ans).ka), tiles = need.length === 1 ? shuffle([...new Set([need[0], ...TIMES])]).slice(0, 3) : shuffle([...need, ...new Set(need.map((w) => NEAR[w]).filter(Boolean))])
    if (need.length === 1 && !tiles.includes(need[0])) tiles[0] = need[0]
    assemble(need, tiles, 'Подпиши место его словами', async () => {
      stampOf(c); kit.say(c.ans); await sc.pause(1100); if (live()) next()
    }, Array.isArray(c.line) ? c.line[0] : undefined)
  }
  function assemble(need: string[], tiles: string[], title: string, then: () => void, ask?: string) {
    busy = true; let i = 0
    say.innerHTML = `<span class="sn-face">${HERO}</span><span class="sn-ph">${ask ? `<b lang="ka" class="sn-q">${W(ask).ka}</b>` : `<small>${title}</small>`}<span class="sn-line">${need.map(() => '<i class="sn-gap"></i>').join(' ')}</span></span>`
    tray.innerHTML = `<div class="sn-tiles">${tiles.map((w) => `<button class="sn-tile" data-w="${w}"><b lang="ka">${w}</b></button>`).join('')}</div>`
    const goNext = () => setGo(tray.querySelector(`.sn-tile[data-w="${need[i]}"]:not(.used)`))
    tray.querySelectorAll<HTMLElement>('.sn-tile').forEach((b) => { b.onclick = () => {
      if (i >= need.length || b.classList.contains('used') || !alive) return
      untip()
      if (b.dataset.w !== need[i]) { fx.bad(); haptic('bad'); shake(b); clean = false; tip(b, need.includes(b.dataset.w!) ? 'Не сейчас: сначала другое слово' : 'Он сказал не так', 'above'); return }
      const gap = say.querySelectorAll('.sn-gap')[i]; gap.classList.add('got'); gap.innerHTML = `<b lang="ka">${need[i]}</b>`
      b.classList.add('used'); fx.drop(); i++
      if (i === need.length) { setGo(null); fx.ok(); burst(say, 8); then() } else goNext()
    } })
    goNext()
  }
  function next() { r++; if (r < groups.length) void show(); else void finish() }

  /* ── своя карта ── */
  let pending = '', fr = 0
  const order = MY_PLACES.filter((p) => ids.includes(p.id))
  function showFree() {
    const p = order[fr], P = PLACES[p.id], verbs = shuffle([p.verb, NEAR[p.verb], p.verb === 'ვყოფილვარ' ? 'ყოფილა' : 'უნახავს'])
    const T: [string, string][] = [['many', 'ბევრჯერ'], ['once', 'ერთხელ'], ['yet', 'ჯერ არ'], ['never', 'არასდროს']]
    let times = '', done1 = false
    sc.flash(p.id); kit.say(p.ask)
    say.innerHTML = `<button class="sn-face" aria-label="Послушать вопрос">${HERO}<i>${EAR}</i></button><span class="sn-ph"><b lang="ka" class="sn-q">${W(p.ask).ka}</b><span class="sn-line"><b lang="ka">${P.ka}</b> <i class="sn-gap" data-g="t"></i> <i class="sn-gap" data-g="v"></i></span></span>`
    say.querySelector<HTMLElement>('.sn-face')!.onclick = () => kit.say(p.ask)
    tray.innerHTML = `<div class="sn-tiles">${T.map(([k, w]) => `<button class="sn-tile obj" data-t="${k}" data-w="${w}"><b lang="ka">${w}</b></button>`).join('')}${verbs.map((w) => `<button class="sn-tile verb" data-w="${w}"><b lang="ka">${w}</b></button>`).join('')}</div>`
    if (fr === 0) later(() => { if (alive && !times) tip(say, 'Это твоя карта: отвечай честно, как было у тебя', 'above') }, 500)
    const go = () => setGo(times ? tray.querySelector(`.sn-tile.verb[data-w="${p.verb}"]`) : tray.querySelector(`.sn-tile[data-t="${['many', 'never', 'once', 'yet'][fr % 4]}"]`))
    tray.querySelectorAll<HTMLElement>('.sn-tile').forEach((b) => { b.onclick = async () => {
      if (done1 || !alive) return
      untip(); fx.pick()
      if (b.dataset.t) { times = b.dataset.t; const g = say.querySelector('[data-g="t"]')!; g.classList.add('got'); g.innerHTML = `<b lang="ka">${b.dataset.w}</b>`; tray.querySelectorAll('.obj').forEach((x) => x.classList.toggle('on', x === b)); go(); return }
      if (!times) { tip(b, 'Сначала скажи, сколько раз', 'above'); return }
      if (b.dataset.w !== p.verb) { fx.bad(); haptic('bad'); shake(b); tip(b, 'Это не про тебя. Как сказать «я»?', 'above'); return }
      done1 = true; setGo(null)
      const g = say.querySelector('[data-g="v"]')!; g.classList.add('got'); g.innerHTML = `<b lang="ka">${p.verb}</b>`; fx.ok(); burst(say, 8); kit.say(p.say[times])
      sc.cap(p.id, tray.querySelector<HTMLElement>(`.obj[data-t="${times}"]`)!.dataset.w!)
      await sc.pause(900); if (!live()) return
      if (times === 'many' || times === 'once') { pending = p.id; busy = false; tray.innerHTML = '<p class="sn-rule">Был — значит, стирай!</p>'; ghost(btn[p.id]); setGo(btn[p.id], `place-${p.id}`) }
      else { sc.flag(p.id); found++; paintHead(); tray.innerHTML = '<p class="sn-rule">Флажок: сюда ещё поедем</p>'; await sc.pause(900); if (live()) nextFree() }
    } })
    go()
  }
  function nextFree() { pending = ''; fr++; if (fr < order.length) void show(); else void finish() }

  async function finish() {
    busy = true; setGo(null); untip(); tray.innerHTML = ''; paintHead()
    const all = Object.keys(PLACES).length, k = saved().filter((x) => PLACES[x]).length
    say.innerHTML = free ? '<b class="sn-fin">Карта готова — такой больше ни у кого нет</b>' : `<b class="sn-fin">Кот проспал все клады!<small>Мест открыто за модуль: ${k} из ${all}</small></b>`
    sc.party(); fx.level(); if (!free && dark[0]) void sc.cat(dark[0], 'Что я пропустил?')
    await kit.wait(o.lbl ? 1000 : 2400); if (live()) done()
  }
  ;(window as unknown as Record<string, unknown>).__scratch = { get ids() { return cur().map((c) => c.id) }, get safe() { return left().map((c) => c.id) }, opened, get busy() { return busy }, get round() { return r } }
  void show()
}
