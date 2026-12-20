// Игры модуля «Дорога» (план B1, раздел 7.2): «Поезд по Грузии» (trainLevel) и «Маршрут по рассказу» (routeLevel).
// Грузятся лениво (mechanics.ts), когда шаг начинается: сцена поезда — холст (scene.ts), карта маршрута — SVG.
import type { Kit } from '../../lessonkit/types'
import type { StoryDef } from '../../lessonkit/data'
import { bomboraHead } from '../../lessonkit/puppets'
import { voiceMsg } from '../../lessonkit/voice'
import { timingOf } from '../../lessonkit/story'
import { makeRailScene } from './scene'
import type { RailScene } from './scene'
import { CTX, CTX_HE, DIR_RU, FORMS, POINTS, PRE, RAILWAY, ROUTES, STEM } from './rail'
import type { Dir, Pre, PointId, RouteDef, Tense, Who } from './rail'
import { ROUTE_STORIES } from './routes'
import type { TrainOpts, RouteOpts } from './mechanics'
import { BADGES } from './art'
import { EAR } from '../../lessonkit/icons'
import './before-road.css'

const ka = (s: string) => `<b lang="ka">${s}</b>`
const HEAD = `<svg viewBox="20 14 160 160">${bomboraHead('happy')}</svg>`
// стрелка-указатель на табличке: куда ведёт ветка
const ARROW: Record<Dir, string> = {
  up: 'M4 18L18 4M10 4h8v8', down: 'M4 4l14 14M18 10v8h-8', over: 'M2 14q9-14 18 0M14 10l6 4-6 3', in: 'M2 11h12M10 6l5 5-5 5M16 3v16', out: 'M8 11h12M16 6l5 5-5 5M5 3v16',
  there: 'M3 11h16M14 6l5 5-5 5', here: 'M19 11H3M8 6l-5 5 5 5',
}
const arrowSvg = (d: Dir) => `<svg viewBox="0 0 22 22" aria-hidden="true"><path d="${ARROW[d]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`

/* ═════════ «Поезд по Грузии» ═════════ */
interface TRound { pre: Pre; tense: Tense; key: string; ctx: string | null; opts: Pre[] }

export const trainLevel = (kit: Kit) => (stage: HTMLElement, o: TrainOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  const who: Who = o.who ?? 'me'
  let alive = true
  kit.onReset(() => { alive = false })
  const forks = o.forks ?? 2
  const tenseOf = (i: number): Tense => (o.tense === 'mix' ? (i % 2 ? 'went' : 'going') : o.tense === 'went' ? 'went' : 'going')
  const usable = (t: Tense) => (o.set ?? (Object.keys(PRE) as Pre[])).filter((p) => FORMS[who][t][p])
  // раунды: приставки по колоде, у соседних — разные
  const rounds: TRound[] = []
  const decks: Record<Tense, () => Pre> = { going: kit.deck(usable('going')), went: kit.deck(usable('went')) }
  const order = Array.from({ length: o.rounds }, (_, i) => tenseOf(i))
  if (o.tense === 'mix') kit.shuffle(order)
  for (const tense of order) {
    let pre = decks[tense](); if (rounds.length && rounds[rounds.length - 1].pre === pre) pre = decks[tense]()
    const ctxs = tense === 'went' && !o.ear ? (who === 'he' ? CTX_HE[pre] : CTX[pre]) : null
    const ctx = ctxs ? ctxs[Math.floor(Math.random() * ctxs.length)] : null
    // ветки — разные направления; в смеси вид выбирают потом, в конце ветки
    const nb = o.tense === 'mix' ? 2 : forks
    const others = kit.shuffle(usable(tense).filter((p) => p !== pre && PRE[p].dir !== PRE[pre].dir)).slice(0, nb - 1)
    rounds.push({ pre, tense, key: FORMS[who][tense][pre]!, ctx, opts: kit.shuffle([pre, ...others]) })
  }

  kit.fill(stage)
  stage.classList.add('br-stage')
  const head = $(`<div class="round br-head"></div>`)
  const q = $(`<div class="br-q"></div>`)
  const rail = $(`<div class="br-rail"></div>`)
  const tiles = $(`<div class="br-tiles" hidden></div>`)
  const root = $(`<div class="br-train"></div>`)
  root.append(head, q, rail, tiles)
  stage.replaceChildren(root)
  let n = 0, streak = 0, r = 0, first = !o.lbl && !!o.hint, busy = true
  const st = { round: 0, need: '' }
  ;(window as any).__train = st
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Развилки: <b>${n}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()
  // кнопки-стрелки стоят над ветками: при смене размера — переставить
  let ready: RailScene | null = null
  const place = () => { const r = ready; if (!r) return; rail.querySelectorAll<HTMLElement>('.br-sw').forEach((b) => { const at = r.switchAt(Number(b.dataset.i)); b.style.left = `${at.x}px`; b.style.top = `${at.y}px` }) }
  const sc = makeRailScene(rail, { progress: Math.min(1, kit.lessonNo() / 14), reduced: kit.reduced(), fx, onLayout: () => place() })
  ready = sc
  kit.onReset(() => sc.destroy())
  const whistle = () => { kit.tone(880, 0.32, 'triangle', 0.05); kit.later(() => kit.tone(740, 0.42, 'triangle', 0.05), 200) }
  const chug = () => { for (let i = 0; i < 4; i++) kit.later(() => kit.tone(110 + i * 6, 0.05, 'square', 0.015), i * 170) }

  // лица ветки: полосы по направлению (вверх — верх, вниз — низ, через — середина), остальные — в свободные
  const laneOf = (pres: Pre[]) => {
    const want: Partial<Record<Dir, 0 | 1 | 2>> = { up: 0, there: 0, over: 1, in: 1, down: 2, here: 2, out: 2 }
    const used = new Set<number>(), out: (0 | 1 | 2)[] = []
    for (const p of pres) { let l = want[PRE[p].dir]!; if (used.has(l)) l = ([1, 0, 2] as const).find((x) => !used.has(x))!; used.add(l); out.push(l) }
    return out
  }
  const gapHtml = (rd: TRound, fill = '') => {
    const stem = o.tense === 'mix' && !fill ? '' : STEM[who][rd.tense]
    const g = `<i class="br-gap${fill ? ' got' : ''}">${fill || '?'}</i>${stem}`
    if (!rd.ctx) return g
    const w = W(rd.ctx).ka.split(' ')
    return who === 'he' ? `${w[0]} ${g} ${w.slice(2).join(' ')}` : `${w[0]} ${g}`
  }

  async function show() {
    if (!alive) return
    untip(); unghost()
    const rd = rounds[r]
    st.round = r; st.need = rd.pre
    root.dataset.need = rd.pre
    tiles.hidden = true; tiles.replaceChildren()
    const ru = W(rd.key).ru
    // задание: место и пропуск; без места — смысл по-русски; на слух — только звук
    q.innerHTML = `${o.ear ? `<button class="ear loud br-ear" aria-label="Послушать">${EAR}</button>` : ''}
      <div class="br-qt"><b lang="ka" class="br-word">${o.ear ? '<i class="br-gap">?</i>' : gapHtml(rd)}</b>
      <span class="br-ru">${o.ear ? 'Слушай и переведи стрелку' : rd.ctx ? 'Куда стрелка?' : ru}</span></div>`
    if (o.ear) { q.querySelector<HTMLElement>('.br-ear')!.onclick = () => kit.say(rd.key); later(() => kit.say(rd.key), 300) }
    rail.querySelectorAll('.br-sw').forEach((b) => b.remove())
    const lanes = laneOf(rd.opts)
    await sc.round(rd.opts.map((p, i) => ({ dir: PRE[p].dir, lane: lanes[i] })))
    if (!alive) return
    chug()
    rd.opts.forEach((p, i) => {
      const at = sc.switchAt(i)
      const b = $(`<button class="br-sw d-${PRE[p].dir}${o.ear ? ' blind' : ''}" data-w="${p}" data-i="${i}" aria-label="${PRE[p].ru}" style="left:${at.x}px;top:${at.y}px">
        <span class="br-plate">${o.ear ? '' : `<b lang="ka">${PRE[p].ka}</b>`}${arrowSvg(PRE[p].dir)}</span></button>`)
      if (p === rd.pre) b.dataset.go = '1'
      b.onclick = () => pick(p, i, b)
      rail.append(b)
    })
    busy = false
    if (first) {
      const right = rail.querySelector<HTMLElement>('.br-sw[data-go]')
      const at = r
      later(() => { if (!alive || busy || r !== at || !right?.isConnected) return; ghost(right); tip(right, rd.ctx ? `${ka(W(rd.ctx).ka.split(' ')[0])} — ${DIR_RU[PRE[rd.pre].dir]}. Переведи стрелку` : `Едем ${DIR_RU[PRE[rd.pre].dir]}. Переведи стрелку`, 'below') }, 500)
    }
    first = false
  }

  async function pick(p: Pre, i: number, b: HTMLElement) {
    if (busy || !alive) return
    const rd = rounds[r]
    untip(); unghost(); busy = true
    rail.querySelectorAll('.br-sw').forEach((x) => x.classList.toggle('on', x === b))
    fx.pick(); haptic('tap')
    if (p !== rd.pre) {
      streak = 0; score()
      const right = rail.querySelector<HTMLElement>(`.br-sw[data-w="${rd.pre}"]`)
      await sc.drive(i, false)
      if (!alive) return
      b.classList.remove('on'); shake(b)
      right?.classList.add('blink')
      tip(right, rd.ctx ? `${ka(W(rd.ctx).ka.split(' ')[0])} — это ${DIR_RU[PRE[rd.pre].dir]}: ${ka(PRE[rd.pre].ka)}` : o.ear ? `Слышно ${ka(PRE[rd.pre].ka)} — ${DIR_RU[PRE[rd.pre].dir]}` : `${W(rd.key).ru} — ${DIR_RU[PRE[rd.pre].dir]}: ${ka(PRE[rd.pre].ka)}`, 'below')
      busy = false
      return
    }
    rail.querySelectorAll('.br-sw').forEach((x) => { delete (x as HTMLElement).dataset.go; x.classList.remove('blink') })
    let filled = false
    const fill = () => {
      if (filled || o.tense === 'mix') return
      filled = true
      q.querySelector('.br-word')!.innerHTML = gapHtml(rd, PRE[rd.pre].ka)
      kit.say(rd.ctx ?? rd.key); sc.puff(); fx.ok()
    }
    await sc.drive(i, true, fill)
    if (!alive) return
    if (o.tense === 'mix') { await tenseTiles(rd); if (!alive) return }
    else fill()
    n++; streak++; score()
    q.querySelector('.br-ru')!.textContent = W(rd.ctx ?? rd.key).ru
    q.querySelector('.br-qt')!.insertAdjacentHTML('beforeend', `<small class="br-tr">${cyr(W(rd.ctx ?? rd.key).ka)}</small>`)
    burst(q, 8); haptic('good')
    if (streak > 0 && streak % 3 === 0) { whistle(); sc.puff(true); kit.later(() => fx.level(), 200) }
    r++
    if (r < rounds.length) later(show, 900)
    else finish()
  }

  // смесь: ветка дала приставку, теперь вид — волна (ещё в пути) или вспышка (дошёл)
  function tenseTiles(rd: TRound) {
    return new Promise<void>((res) => {
      const ru = W(rd.key).ru
      q.querySelector('.br-ru')!.textContent = ru
      q.querySelector('.br-word')!.innerHTML = `<i class="br-gap got">${PRE[rd.pre].ka}</i><i class="br-gap">?</i>`
      tiles.innerHTML = (['going', 'went'] as Tense[]).map((t) => `<button class="br-tile ${t}" data-t="${t}"${t === rd.tense ? ' data-go="1"' : ''}>
        <span class="br-badge">${t === 'going' ? BADGES.wave : BADGES.flash}</span><b lang="ka">${PRE[rd.pre].ka}${STEM[who][t]}</b><small>${t === 'going' ? 'ещё в пути' : 'уже на месте'}</small></button>`).join('')
      tiles.hidden = false
      tiles.querySelectorAll<HTMLElement>('.br-tile').forEach((t) => t.onclick = () => {
        if (t.dataset.t !== rd.tense) { fx.bad(); shake(t); haptic('bad'); streak = 0; score(); tip(t, rd.tense === 'going' ? `«${ru}» — ещё в пути, подолгу: волна` : `«${ru}» — уже на месте: вспышка`, 'above'); return }
        tiles.querySelectorAll('.br-tile').forEach((x) => delete (x as HTMLElement).dataset.go)
        untip(); t.classList.add('ok')
        q.querySelector('.br-word')!.innerHTML = gapHtml(rd, PRE[rd.pre].ka)
        kit.say(rd.key); sc.puff(); fx.ok()
        later(() => { tiles.hidden = true; res() }, 500)
      })
    })
  }

  async function finish() {
    await kit.wait(500); if (!alive) return
    rail.querySelectorAll('.br-sw').forEach((b) => b.remove())
    q.innerHTML = `<div class="br-qt"><b class="br-fin">${o.lbl ? 'Поезд едет дальше' : 'Поезд едет к следующей станции'}</b></div>`
    if (!o.lbl) {
      // поезд за урок проезжает одну станцию; к уроку 15 он в Батуми
      const k = kit.lessonNo()
      await sc.ribbon(Math.max(0, k), Math.min(14, k + 1))
      if (k >= 13) whistle()
    }
    if (!alive) return
    fx.level(); later(done, 500)
  }
  void show()
}

/* ═════════ «Маршрут по рассказу» ═════════ */
// карта: море слева, горы сверху, река с мостом, железная дорога от Тбилиси до Батуми
const MAP_SVG = `<svg class="br-map-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs><linearGradient id="br-m-land" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="600"><stop offset="0" stop-color="#CFE7A6"/><stop offset="1" stop-color="#8CC46E"/></linearGradient>
  <linearGradient id="br-m-sea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="70" y2="0"><stop offset="0" stop-color="#1B5FB0"/><stop offset="1" stop-color="#4C9BE0"/></linearGradient>
  <linearGradient id="br-m-mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7C3D0"/><stop offset="1" stop-color="#7D8C9C"/></linearGradient></defs>
  <rect x="-400" y="-300" width="1200" height="900" fill="url(#br-m-land)"/>
  <path d="M-400 -300H70V0c-18 40 10 80-6 130s14 100-4 170v300H-400z" fill="url(#br-m-sea)"/>
  <g stroke="#fff" stroke-width="1.6" opacity=".6" fill="none"><path d="M12 60q6-4 12 0t12 0"/><path d="M8 200q6-4 12 0t12 0"/><path d="M20 250q6-4 12 0t12 0"/></g>
  <g stroke="#2A1F18" stroke-width="2" stroke-linejoin="round">
    <path d="M96 96l30-58 26 40 28-62 34 60 22-38 30 52 26-44 34 58 30-30 44 50z" fill="url(#br-m-mtn)"/>
    <path d="M180 16l-8 16 8-4 6 5 6-6zM126 38l-6 12 6-3 5 4zM272 38l-6 12 6-3 5 4z" fill="#fff" stroke-width="1.4"/>
  </g>
  <path d="M230 100c-20 30 10 50-30 70s-60 30-36 70 -10 50-14 60" stroke="#4C9BE0" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M230 100c-20 30 10 50-30 70s-60 30-36 70 -10 50-14 60" stroke="#BFE3F7" stroke-width="3" fill="none" stroke-dasharray="4 10" stroke-linecap="round"/>
  <path d="M${RAILWAY.map(([x, y]) => `${x} ${y}`).join(' L')}" stroke="#7A5A3A" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M${RAILWAY.map(([x, y]) => `${x} ${y}`).join(' L')}" stroke="#F3E6C8" stroke-width="2.4" fill="none" stroke-dasharray="5 5" stroke-linejoin="round"/>
  <g stroke="#2A1F18" stroke-width="1.6">${[[340, 230], [354, 220], [378, 232], [348, 262], [384, 262]].map(([x, y]) => `<path d="M${x - 7} ${y}h14v10h-14z" fill="#FFF3DC"/><path d="M${x - 9} ${y}l9-8 9 8z" fill="#C4472C"/>`).join('')}
  ${[[78, 210], [70, 170], [104, 214], [120, 228]].map(([x, y]) => `<path d="M${x - 6} ${y}h12v9h-12z" fill="#FFF3DC"/><path d="M${x - 8} ${y}l8-7 8 7z" fill="#C4472C"/>`).join('')}</g>
  <g fill="#4E9A45">${[[260, 230], [290, 260], [200, 250], [230, 280], [300, 120], [150, 140], [130, 280]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/><circle cx="${x + 6}" cy="${y - 3}" r="5"/>`).join('')}</g>
</svg>`

export const routeLevel = (kit: Kit) => (stage: HTMLElement, o: RouteOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  kit.onReset(() => { alive = false })
  const route: RouteDef = ROUTES[o.route ?? pickRoute(o)]
  const lines = route.lines
  const mode = o.mode ?? 'text'

  kit.fill(stage)
  stage.classList.add('br-stage')
  const head = $(`<div class="round br-head"></div>`)
  const tale = $(`<div class="br-tale m-${mode}"></div>`)
  const map = $(`<div class="br-map">${MAP_SVG}<svg class="br-map-route" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path class="br-done-line"/><path class="br-live-line"/></svg><div class="br-pins"></div><div class="br-me" aria-hidden="true">${HEAD}</div></div>`)
  const root = $(`<div class="br-route"></div>`)
  root.append(head, tale, map)
  stage.replaceChildren(root)
  const doneLine = map.querySelector<SVGPathElement>('.br-done-line')!, liveLine = map.querySelector<SVGPathElement>('.br-live-line')!
  const pinsEl = map.querySelector<HTMLElement>('.br-pins')!, me = map.querySelector<HTMLElement>('.br-me')!
  const st = { at: 0, need: '' }
  ;(window as any).__route = st

  // пересчёт viewBox → пиксели (meet): кнопки-точки и Бомбора на карте
  let box = { s: 1, x: 0, y: 0 }
  const fit = () => {
    const w = map.clientWidth, h = map.clientHeight, s = Math.min(w / 400, h / 300)
    box = { s, x: (w - 400 * s) / 2, y: (h - 300 * s) / 2 }
    for (const b of pinsEl.children as unknown as HTMLElement[]) { const p = POINTS[b.dataset.p as PointId]; b.style.left = `${box.x + p.x * box.s}px`; b.style.top = `${box.y + p.y * box.s}px` }
    placeMe(cur)
  }
  const toVb = (cx: number, cy: number) => { const r = map.getBoundingClientRect(); return { x: (cx - r.left - box.x) / box.s, y: (cy - r.top - box.y) / box.s } }
  const used = new Set<PointId>(['home', ...lines.map((l) => l.to)])
  for (const id of Object.keys(POINTS) as PointId[]) {
    const p = POINTS[id]
    const b = $(`<button class="br-pin p-${id}${used.has(id) ? '' : ' far'}" data-p="${id}" aria-label="${p.ru}"><span class="br-pin-ic">${kit.IC(p.ic)}</span></button>`)
    pinsEl.append(b)
  }
  const ro = new ResizeObserver(() => fit()); ro.observe(map); kit.onReset(() => ro.disconnect())

  let cur: PointId = 'home', i = 0, streak = 0, n = 0, busy = true, first = !o.lbl && mode === 'text'
  const trail: PointId[] = ['home']
  const placeMe = (id: PointId) => { const p = POINTS[id]; me.style.left = `${box.x + p.x * box.s}px`; me.style.top = `${box.y + p.y * box.s}px` }
  const pathOf = (ids: PointId[]) => ids.map((id, k) => `${k ? 'L' : 'M'}${POINTS[id].x} ${POINTS[id].y}`).join(' ')
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Маршрут: <b>${n}</b> из ${lines.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  score()

  // рассказ: строки по одной; голосовое — сначала дослушать
  const tl = $(`<div class="br-lines"></div>`)
  tale.append(tl)
  const story: StoryDef = ROUTE_STORIES[Object.keys(ROUTES).find((k) => ROUTES[k] === route)!]
  let timing: { lines: [number, number][] } | null = null
  let vm: ReturnType<typeof voiceMsg> | null = null

  function lineEl(k: number, open: boolean) {
    const w = W(lines[k].key)
    const el = $(`<div class="br-line${open ? ' open' : ''}" data-i="${k}"><button class="ear" aria-label="Послушать">${EAR}</button>
      <span class="br-l-txt">${open ? `<b lang="ka">${w.ka}</b>${mode === 'text' && !o.lbl && kit.lessonNo() < 9 ? `<small>${w.ru}</small>` : ''}` : '<i class="br-l-hid">Слушай: куда дальше?</i>'}</span></div>`)
    el.querySelector<HTMLElement>('.ear')!.onclick = () => say(k)
    return el
  }
  const say = (k: number) => {
    if (vm && timing) { const [s, e] = timing.lines[k]; void vm.play(s, e) } else kit.say(lines[k].key)
  }
  function next() {
    if (!alive) return
    untip(); unghost()
    const ln = lines[i]
    st.at = i; st.need = ln.to
    root.dataset.need = ln.to
    pinsEl.querySelectorAll<HTMLElement>('.br-pin').forEach((b) => { if (b.dataset.p === ln.to) b.dataset.go = '1'; else delete b.dataset.go; b.classList.remove('hint') })
    if (mode !== 'voice') {
      tl.querySelectorAll('.br-line').forEach((x) => x.classList.add('past'))
      const el = lineEl(i, mode === 'text')
      tl.append(el); el.classList.add('cur')
      tl.scrollTop = tl.scrollHeight
      later(() => say(i), 250)
    }
    busy = false
    if (first) {
      const pin = pinsEl.querySelector<HTMLElement>(`.br-pin[data-p="${ln.to}"]`)
      later(() => { if (!alive || !pin) return; ghost(me, pin); tip(pin, 'Веди пальцем от Бомборы сюда — или нажми на точку', 'above') }, 700)
      first = false
    }
  }

  // ведём пальцем: линия тянется от того места, где Бомбора, до пальца
  let drawing = false
  map.addEventListener('pointerdown', (e) => {
    if (busy) return
    const v = toVb(e.clientX, e.clientY), c = POINTS[cur]
    if (Math.hypot(v.x - c.x, v.y - c.y) > 40) return
    drawing = true; try { map.setPointerCapture(e.pointerId) } catch { /* */ }
    untip(); unghost(); fx.pick()
  })
  map.addEventListener('pointermove', (e) => {
    if (!drawing) return
    const v = toVb(e.clientX, e.clientY), c = POINTS[cur]
    liveLine.setAttribute('d', `M${c.x} ${c.y} L${v.x} ${v.y}`)
  })
  const release = (e: PointerEvent) => {
    if (!drawing) return
    drawing = false
    const v = toVb(e.clientX, e.clientY)
    let best: PointId | null = null, bd = 34
    for (const id of Object.keys(POINTS) as PointId[]) { const d = Math.hypot(POINTS[id].x - v.x, POINTS[id].y - v.y); if (d < bd && id !== cur) { bd = d; best = id } }
    if (best) void go(best); else liveLine.setAttribute('d', '')
  }
  map.addEventListener('pointerup', release); map.addEventListener('pointercancel', release)
  pinsEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.br-pin'); if (!b || drawing) return
    void go(b.dataset.p as PointId)
  })

  async function go(to: PointId) {
    if (busy || !alive || to === cur) { liveLine.setAttribute('d', ''); return }
    const ln = lines[i]
    untip(); unghost()
    const pin = pinsEl.querySelector<HTMLElement>(`.br-pin[data-p="${to}"]`)!
    if (to !== ln.to) {
      // ошибка: линия стирается до последней верной точки
      fx.bad(); haptic('bad'); streak = 0; score(); shake(pin)
      liveLine.classList.add('erase'); liveLine.setAttribute('d', `M${POINTS[cur].x} ${POINTS[cur].y} L${POINTS[to].x} ${POINTS[to].y}`)
      later(() => { liveLine.classList.remove('erase'); liveLine.setAttribute('d', '') }, 450)
      const right = pinsEl.querySelector<HTMLElement>(`.br-pin[data-p="${ln.to}"]`)!
      if (mode === 'text' || mode === 'ear') { right.classList.add('hint'); tip(right, `${ka(W(ln.key).ka)} — ${W(ln.key).ru}. Сюда`, 'above') }
      else tip(pin, 'Не туда. Послушай ещё раз', 'above')
      say(i)
      return
    }
    busy = true
    liveLine.setAttribute('d', '')
    fx.drop(); haptic('pop'); delete pin.dataset.go
    trail.push(to); doneLine.setAttribute('d', pathOf(trail))
    doneLine.classList.remove('grow'); void doneLine.getBoundingClientRect(); doneLine.classList.add('grow')
    cur = to; placeMe(to); me.classList.remove('hop'); void me.offsetWidth; me.classList.add('hop')
    pin.classList.add('got'); n++; streak++; score(); fx.ok(); burst(pin, 8)
    // открыть строку рассказа (на слух и голосовым — показать, что звучало)
    const el = mode === 'voice' ? lineEl(i, true) : tl.querySelector<HTMLElement>(`.br-line[data-i="${i}"]`)!
    if (mode === 'voice') { tl.append(el); tl.scrollTop = tl.scrollHeight } else el.replaceWith(lineEl(i, true))
    tl.querySelector(`.br-line[data-i="${i}"]`)?.classList.add('ok')
    if (mode !== 'text') say(i)
    if (streak > 0 && streak % 3 === 0) { kit.tone(990, 0.12, 'sine', 0.05); kit.later(() => kit.tone(1320, 0.16, 'sine', 0.05), 120) }
    i++
    await kit.wait(700); if (!alive) return
    if (i < lines.length) next()
    else finish()
  }
  async function finish() {
    root.classList.add('fin')
    doneLine.classList.add('glow')
    // Бомбора пробегает весь маршрут ещё раз
    for (const id of trail) { placeMe(id); await kit.wait(kit.reduced() ? 0 : 260); if (!alive) return }
    fx.level(); burst(map, 14)
    later(done, 900)
  }

  // старт: Бомбора дома; голосовое — сначала дослушать рассказ
  requestAnimationFrame(() => { fit() })
  if (mode === 'voice') {
    tale.classList.add('voice')
    void timingOf('before-road', story).then((T: any) => {
      if (!alive) return
      timing = T
      vm = voiceMsg(tl, {
        url: `/audio/before-road/story-${story.id}.m4a`, dur: T.dur, who: 'Бомбора', ava: HEAD, plays: 3, typing: 900, go: true, later: kit.later, tick: () => fx.pick(),
        onEnd: (heard) => { if (heard && busy && i === 0) { vm!.setGo(false); next(); tip(me, 'Теперь веди маршрут по памяти', 'below') } },
      })
    })
  } else later(next, 300)
}

function pickRoute(o: RouteOpts): string {
  if (o.back) return o.stops >= 5 ? 'r4' : 'r5'
  if (o.mode === 'voice') return 'r6'
  return o.stops <= 3 ? 'r1' : o.stops === 4 ? (o.mode === 'ear' ? 'r2' : 'r3') : 'r6'
}
