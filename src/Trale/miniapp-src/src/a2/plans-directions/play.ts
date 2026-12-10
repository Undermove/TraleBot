// @ts-nocheck — тела двух новых механик модуля; подписи параметров — в mechanics.ts (HouseOpts, FlickOpts).
/* Новые механики модуля «Туда и обратно» (план A2, раздел 10.2). Грузится лениво — вместе со сценой дома.

   houseLevel — «Проведи Бомбору»: сверху фраза, ниже дом. Ученик тащит героя по дому (или нажимает место);
   путь пальца и есть смысл приставки. Вчера — герой уже на месте, ученик показывает, откуда он пришёл.
   «Сюда / туда» (who: 'eye') — ученик ставит кота-наблюдателя: там, куда идут (с მო), или там, откуда уходят.

   flickLevel — «Куда приставка»: серединка слова на шайбе, вокруг гнёзда по настоящим направлениям. Смахнул шайбу —
   приставка прилипла, слово прозвучало. С here — вторым движением тянешь слово к коту, в него вклеивается მო. */
import './plans-directions.css'
import { DATA, DIRS, HERE, CORES, type Dir } from './data'
import { makeHouse, moveOf, reach, originOf, buildOf, pathName, nodeOpen, NODE_RU, NODES, FH } from './scene'

const PH = DATA.PHRASES
/** Слово с цветной приставкой: შე·ვდივარ, ჩა·მო·დის. */
export function colored(w) {
  if (!w?.dir) return w?.ka ?? ''
  const pre = DIRS[w.dir].pre
  if (!w.ka.startsWith(pre)) return w.ka
  let rest = w.ka.slice(pre.length), mo = ''
  if (w.here && rest.startsWith(HERE.pre)) { mo = `<i class="pd-mo" style="color:${HERE.color}">${HERE.pre}</i>`; rest = rest.slice(HERE.pre.length) }
  return `<i class="pd-pre" style="color:${DIRS[w.dir].color}">${pre}</i>${mo}${rest}`
}
// место рядом со словом движения: по-русски — в той форме, что отвечает на «куда» или «как»
const PLACE_RU = { garet: 'наружу', zemot: 'наверх', kvemot: 'вниз', saxlshi: 'в дом', xidze: 'по мосту' }
const DIR_RU = { in: 'внутрь', out: 'наружу', up: 'вверх', down: 'вниз', over: 'через' }
const store = { get: (k, d) => { try { return +(localStorage.getItem(k) ?? d) } catch { return d } }, set: (k, v) => { try { localStorage.setItem(k, String(v)) } catch {} } }

/* ───────────────────────── houseLevel ───────────────────────── */
export const houseLevel = (kit) => (stage, opts, done) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, burst, EAR } = kit
  const { moves, tense = 'mix', who = 'me', ear = false, chain = 1, lbl, final = false } = opts
  const end = () => { kit.unfill(stage); done() }
  const own = kit.id === 'plans-directions'
  const build = opts.build ?? (own ? buildOf(kit.lessonNo()) : 4)
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="house"><div class="round"></div>
    <div class="hs-say"><div class="hs-lines"></div><button class="ear loud" aria-label="Послушать">${EAR}</button></div>
    <div class="hs-wrap"></div></div>`)
  stage.append(root)
  const wrap = root.querySelector('.hs-wrap'), linesEl = root.querySelector('.hs-lines'), roundEl = root.querySelector('.round')
  const seen = own ? Math.min(build, store.get('pd-build', 0)) : build
  // что попадает в кадр: места ходов этого шага и их соседи по дорожкам
  const view = new Set(); { let at = moves[0].from ?? 'Y'
    for (const m of moves) { const d = kit.W(m.verb).dir, f = m.from ?? (moveOf(at, m.to, build)?.dir === d ? at : originOf(m.to, d, build)) ?? at
      for (const n of [f, m.to, ...reach(f, build), ...(kit.W(m.verb).t === 'past' ? reach(m.to, build) : [])]) view.add(n); at = m.to } }
  const scene = makeHouse(wrap, { build: seen, later, tone: kit.tone, reduced: kit.reduced(), view: [...view] })
  if (seen < build) later(() => { scene.setBuild(build, true); fx.level(); tip(wrap, build === 1 ? 'Дом вырос: этажи, лестница и лифт' : build === 2 ? 'Через улицу построили мостик' : build === 3 ? 'У дома появилась крыша' : 'Рядом вырос соседний дом', 'below'); later(untip, 2200) }, 500)
  if (own) store.set('pd-build', Math.max(build, store.get('pd-build', 0)))
  const handle = $(`<button class="hs-hero" aria-label="Герой: потяни"></button>`); scene.el.append(handle)
  let alive = true
  // экран изменил размер (повернули телефон, догрузился шрифт) — ручка героя переезжает вместе с домом
  const hro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (alive && !handle.hidden) place() }) : null
  hro?.observe(scene.el)
  kit.onReset(() => { alive = false; hro?.disconnect(); scene.destroy(); try { if (window.__scene === hook) delete window.__scene } catch {} })
  const actorWho = who === 'cat' ? 'cat' : who === 'courier' ? 'courier' : 'bom'
  scene.actor('hero', { who: actorWho, node: moves[0].from ?? 'Y' })

  let i = 0, steps = 0, streak = 0, first = true, cur = null
  const score = () => { roundEl.innerHTML = `${lbl ? lbl() + ' · ' : ''}Шагов по дому: <b>${steps}</b>${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const textOf = (m) => {
    const w = kit.W(m.verb)
    if (m.say) return { ka: PH[m.say].ka, ru: PH[m.say].ru, html: PH[m.say].ka.replace(w.ka, colored(w)) }
    const p = m.place ? kit.W(m.place) : null
    return { ka: (p ? p.ka + ' ' : '') + w.ka, ru: w.ru + (p ? ' ' + (PLACE_RU[m.place] ?? p.ru) : ''), html: (p ? p.ka + ' ' : '') + colored(w) }
  }
  const speak = (m) => { if (m.say) return kit.say(m.say); if (m.place) { kit.say(m.place); later(() => alive && kit.say(m.verb), 950) } else kit.say(m.verb) }
  const modeOf = (m) => { const t = kit.W(m.verb).t; return who === 'eye' ? 'eye' : (tense === 'past' || (tense === 'mix' && t === 'past')) && t === 'past' ? 'past' : (tense === 'future' || (tense === 'mix' && t === 'future')) ? 'plan' : 'now' }
  const place = () => { const a = scene.state().actors.hero; const [x, y] = scene.at(a.node), s = Math.max(44, scene.size().u * 3.4); handle.style.cssText = `left:${x - s / 2}px;top:${y - s * 0.85}px;width:${s}px;height:${s}px` }

  // строки фразы: цепочка из chain ходов видна целиком, текущий подсвечен
  function drawLines() {
    const g0 = Math.floor(i / chain) * chain, group = moves.slice(g0, g0 + chain)
    linesEl.innerHTML = group.map((m, j) => {
      const t = textOf(m), k = g0 + j, st = k < i ? 'done' : k === i ? 'cur' : ''
      const hide = ear && k >= i
      return `<div class="hl ${st}">${group.length > 1 ? `<i class="n">${j + 1}</i>` : ''}<div>${hide ? '<span class="hidden-txt">Слушай…</span>' : `<b lang="ka">${k < i ? t.html : t.ka}</b><span class="tr">${cyr(t.ka)}${k < i || opts.ru !== false ? ` — ${t.ru}` : ''}</span>`}</div></div>`
    }).join('')
  }
  const clearBtns = () => (Object.keys(NODES)).forEach((n) => { const b = scene.btn(n); b.classList.remove('can', 'bad', 'ok', 'eye'); delete b.dataset.go; b.onclick = null; b.onpointerdown = null })

  function next() {
    if (!alive) return
    if (i >= moves.length) return finish()
    untip(); unghost(); clearBtns(); scene.sweep()
    const m = moves[i], w = kit.W(m.verb), dir = w.dir, mode = modeOf(m), color = DIRS[dir].color
    const hero = scene.state().actors.hero.node
    const to = m.to, from = m.from ?? (moveOf(hero, to, build)?.dir === dir ? hero : originOf(to, dir, build))
    cur = { m, w, dir, mode, from, to, color, busy: false }
    root.dataset.path = pathName(dir); root.dataset.to = to; root.dataset.mode = mode
    score(); drawLines()
    root.querySelector('.ear').onclick = () => { fx.pick(); speak(m) }
    later(() => alive && cur?.m === m && speak(m), 350)
    scene.actor('cat', { hidden: true }); scene.actor('ghost', { hidden: true })
    if (mode === 'past') {
      // он уже здесь; покажи, откуда пришёл
      scene.actor('hero', { node: to, style: 'solid' }); handle.hidden = true
      const cands = reach(to, build)
      if (cands.length < 2) for (const n of Object.keys(NODES).filter((x) => x !== to && nodeOpen(x, build) && !cands.includes(x)).sort((p, q) => Math.hypot(NODES[p][0] - NODES[to][0], NODES[p][1] - NODES[to][1]) - Math.hypot(NODES[q][0] - NODES[to][0], NODES[q][1] - NODES[to][1])).slice(0, 2)) cands.push(n)
      for (const n of cands) armOrigin(n)
      scene.btn(from).dataset.go = '1'
      if (first) later(() => { if (!alive || cur?.m !== m || cur.busy) return; ghost(scene.btn(from), scene.btn(to)); tip(root.querySelector('.hs-say'), 'Он уже пришёл. Покажи, откуда: нажми место или проведи оттуда', 'below') }, 700)
    } else if (mode === 'eye') {
      // он идёт from → to; где сидит кот: там, куда идут (с მო), или там, откуда уходят
      scene.actor('hero', { node: from, style: 'solid' }); handle.hidden = true
      const right = w.here ? to : from
      for (const n of [from, to]) { const b = scene.btn(n); b.classList.add('can', 'eye'); b.onclick = () => pickEye(n, right) }
      scene.btn(right).dataset.go = '1'
      const pulse = () => { if (alive && cur?.m === m && !cur.busy) { scene.flash(from, to, color); later(pulse, 2100) } }
      later(pulse, 500)
      if (first) later(() => { if (!alive || cur?.m !== m || cur.busy) return; ghost(scene.btn(right)); tip(root.querySelector('.hs-say'), w.t === 'ask' ? 'Кто зовёт? Зовёт к себе — он там, куда идти. Нажми, где он' : 'Где кот? Со словом «сюда» — там, куда идут. Нажми место', 'below') }, 900)
    } else {
      if (hero !== from) scene.actor('hero', { node: from })
      scene.actor('hero', { style: mode === 'plan' ? 'plan' : 'solid' })
      handle.hidden = false; place()
      for (const n of reach(from, build)) { const b = scene.btn(n); b.classList.add('can'); b.onclick = () => attempt(n) }
      scene.btn(to).dataset.go = '1'
      if (first) later(() => { if (!alive || cur?.m !== m || cur.busy) return; ghost(handle, scene.btn(to)); tip(root.querySelector('.hs-say'), mode === 'plan' ? 'Это будет завтра. Проведи пунктирного Бомбору туда, куда он пойдёт' : 'Потяни героя по дому — туда, куда сказано', 'below') }, 700)
    }
    first = false
  }

  function good(n) {
    const { w, color } = cur
    steps++; streak++; i++
    fx.ok(); scene.light(n); burst(scene.btn(n), 10)
    score(); drawLines()
    const pre = linesEl.querySelector('.hl.done:last-of-type .pd-pre, .hl.done .pd-pre'); pre?.classList.add('flash')
    if (streak === 3 || streak === 6) { scene.cheer(streak / 3); kit.haptic('pop'); kit.tone(1175, 0.18, 'triangle', 0.08) }
    void w
    later(next, 1100)
  }
  function miss(why) {
    streak = 0; score(); fx.bad()
    const { from, to, color, m } = cur
    scene.flash(from, to, color)
    if (ear) { const t = textOf(m); const el = linesEl.querySelector('.hl.cur div'); if (el) el.innerHTML = `<b lang="ka">${t.ka}</b><span class="tr">${cyr(t.ka)} — ${t.ru}</span>` }
    tip(root.querySelector('.hs-say'), why, 'below')
  }
  const whyDir = (made) => { const { dir } = cur; return made === dir ? 'Туда, да не туда: посмотри, какое место названо' : `Это <b lang="ka">${DIRS[made].pre}</b> — ${DIR_RU[made]}. А в слове <b lang="ka">${DIRS[dir].pre}</b> — ${DIR_RU[dir]}` }

  async function attempt(n) {
    if (!cur || cur.busy || !alive) return
    cur.busy = true; untip(); unghost(); handle.hidden = true
    const { from, to, m, color } = cur, mv = moveOf(from, n, build)
    const free = m.any || (!m.place && !m.say)
    const ok = (n === to || (free && mv?.dir === cur.dir)) && (!m.by || mv?.path.kind === m.by)
    if (ok) { await scene.walk('hero', n, { color }); if (!alive) return; scene.actor('hero', { style: 'solid' }); good(n); return }
    scene.btn(n).classList.add('bad')
    await scene.walk('hero', n, { fast: true }); if (!alive) return
    await scene.walk('hero', from, { fast: true }); if (!alive) return
    scene.btn(n).classList.remove('bad')
    miss(mv ? (m.by && n === to ? 'Место то, а дорога другая' : whyDir(mv.dir)) : 'Туда отсюда не пройти')
    cur.busy = false; handle.hidden = false; place()
  }
  // вчера: ученик выбирает, откуда пришёл герой (нажал место или провёл от него)
  function armOrigin(n) {
    const b = scene.btn(n); b.classList.add('can')
    let moved = false, pid = null
    b.onpointerdown = (e) => { if (cur.busy) return; pid = e.pointerId; moved = false; try { b.setPointerCapture(pid) } catch {} scene.actor('ghost', { who: actorWho, node: n, style: 'ghost', hidden: false }); fx.pick(); unghost() }
    b.onpointermove = (e) => { if (e.pointerId !== pid || cur.busy || !moveOf(n, cur.to, build)) return; const r = scene.el.getBoundingClientRect(); moved = true; scene.drag('ghost', n, e.clientX - r.left, e.clientY - r.top) }
    b.onpointerup = b.onpointercancel = (e) => { if (e.pointerId !== pid) return; pid = null; void moved; pickOrigin(n) }
    b.onclick = () => { if (pid === null && !cur.busy) pickOrigin(n) }
  }
  async function pickOrigin(n) {
    if (!cur || cur.busy || !alive) return
    cur.busy = true; untip(); unghost()
    const { from, to, color } = cur
    const mv0 = moveOf(n, to, build)
    if (!mv0) { cur.busy = false; scene.actor('ghost', { hidden: true }); scene.btn(n).classList.add('bad'); later(() => scene.btn(n).classList.remove('bad'), 500); return miss('Оттуда одним ходом сюда не попасть') }
    scene.actor('ghost', { who: actorWho, node: n, style: 'ghost', hidden: false })
    if (n === from || (!cur.m.say && mv0.dir === cur.dir)) { await scene.walk('ghost', to, { color, from: n }); if (!alive) return; scene.actor('ghost', { hidden: true }); good(to); return }
    scene.btn(n).classList.add('bad')
    await scene.walk('ghost', to, { fast: true, from: n }); if (!alive) return
    scene.actor('ghost', { hidden: true }); scene.sweep(); scene.btn(n).classList.remove('bad')
    const mv = moveOf(n, to, build)
    miss(mv ? `Оттуда было бы <b lang="ka">${DIRS[mv.dir].pre}</b> — ${DIR_RU[mv.dir]}. А в слове <b lang="ka">${DIRS[cur.dir].pre}</b> — ${DIR_RU[cur.dir]}` : 'Оттуда сюда не пройти')
    cur.busy = false
  }
  async function pickEye(n, right) {
    if (!cur || cur.busy || !alive) return
    untip(); unghost()
    const { from, to, color, w } = cur
    if (n !== right) { scene.btn(n).classList.add('bad'); later(() => scene.btn(n).classList.remove('bad'), 500)
      return miss(w.here ? `<b lang="ka">${HERE.pre}</b> — сюда, ко мне. Кот там, куда идут` : `Без <b lang="ka">${HERE.pre}</b> — туда, от меня. Кот там, откуда уходят`) }
    cur.busy = true
    scene.actor('cat', { who: 'cat', node: n, dx: n === from ? 1.5 : -1.5, hidden: false }); fx.drop()
    await scene.walk('hero', to, { color: w.here ? HERE.color : color }); if (!alive) return
    good(to)
  }

  // палец тащит героя: он прилипает к дорожкам
  let pid = null, hit = null, moved = false
  handle.onpointerdown = (e) => { if (!cur || cur.busy) return; pid = e.pointerId; hit = null; moved = false; try { handle.setPointerCapture(pid) } catch {} fx.pick(); unghost(); untip() }
  handle.onpointermove = (e) => {
    if (e.pointerId !== pid || !cur || cur.busy) return
    const r = scene.el.getBoundingClientRect(), h = scene.drag('hero', cur.from, e.clientX - r.left, e.clientY - r.top)
    moved = true
    if (h !== hit) { hit = h; if (h) kit.selection(); Object.keys(NODES).forEach((n) => scene.btn(n).classList.toggle('over', n === h)) }
  }
  handle.onpointerup = handle.onpointercancel = (e) => {
    if (e.pointerId !== pid) return; pid = null
    Object.keys(NODES).forEach((n) => scene.btn(n).classList.remove('over'))
    if (moved && hit) attempt(hit); else scene.release('hero')
  }

  function finish() {
    clearBtns(); handle.hidden = true; untip(); unghost()
    root.dataset.path = ''; root.dataset.to = ''
    if (lbl) return later(end, 500) // раунд смеси: без вечерней сцены
    linesEl.innerHTML = `<div class="hl sum"><div><b>Шагов по дому: ${steps}</b><span class="tr">${final ? 'праздник на крыше' : 'вечер, в доме зажгли свет'}</span></div></div>`
    root.querySelector('.ear').style.display = 'none'; roundEl.textContent = 'Готово'
    root.classList.add('fin')
    if ((build >= 3 || final) && who !== 'cat') scene.actor('cat', { who: 'cat', node: build >= 3 ? 'RF' : 'Y', dx: 1.4, hidden: false })
    scene.cheer(2); scene.finish(final); fx.win()
    later(end, final ? 4200 : 2800)
  }

  // для автоигрока и тестов (план, 10.2): __scene.walk(path), pose(), state()
  const hook = { walk: (path) => { if (cur && pathName(cur.dir) === path) { cur.mode === 'past' ? pickOrigin(cur.from) : cur.mode === 'eye' ? pickEye(cur.w.here ? cur.to : cur.from, cur.w.here ? cur.to : cur.from) : attempt(cur.to); return true } return false },
    pose: () => scene.state().actors.hero?.node, state: () => ({ ...scene.state(), i, steps, streak, mode: cur?.mode, to: cur?.to, from: cur?.from }), spin: (on) => scene.spin(on), finish: (p) => scene.finish(p), cheer: (n) => scene.cheer(n) }
  try { window.__scene = hook } catch {}
  void nodeOpen; void NODE_RU; void FH
  later(next, 250)
}

/* ───────────────────────── flickLevel ───────────────────────── */
// (серединка, направление, «сюда») → ключ слова
const FORMS = {}
for (const [k, w] of Object.entries(DATA.WORDS)) {
  if (!w.dir) continue
  const core = Object.keys(CORES).find((c) => CORES[c].t === w.t && CORES[c].who === w.who)
  if (core) FORMS[`${core}|${w.dir}|${w.here ? 1 : 0}`] = k
}
// ⚑ შედი — только там, где стоит в плане (урок 5, карточка и просьба в доме); в шайбу не попадает
delete FORMS['დი|in|0']
export const formOf = (core, dir, here = false) => FORMS[`${core}|${dir}|${here ? 1 : 0}`] ?? null
const SETS = { 2: ['in', 'out'], 4: ['in', 'out', 'up', 'down'], 5: ['in', 'out', 'up', 'down', 'over'] }
const ARROW = { up: 'M12 20V5M5 11l7-7 7 7', down: 'M12 4v15M5 13l7 7 7-7', in: 'M3 12h15M12 5l7 7-7 7', out: 'M21 12H6M12 5l-7 7 7 7', over: 'M3 18C6 4 18 4 21 16M21 16l-6-1M21 16l1-6' }

export const flickLevel = (kit) => (stage, opts, done) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, burst, deck } = kit
  const { dirs = 4, here = false, lbl, blind = false, time = 0 } = opts
  const end = () => { kit.unfill(stage); done() }
  const cores = Array.isArray(opts.core) ? opts.core : [opts.core ?? 'ვდივარ']
  const set = (opts.set ?? SETS[dirs] ?? SETS[4]).filter((d) => !here || d !== 'over')
  const pool = cores.flatMap((c) => set.map((d) => formOf(c, d, here)).filter(Boolean))
  const rounds = opts.rounds ?? (lbl ? 1 : Math.max(4, Math.min(8, pool.length + 1)))
  const nextKey = deck(pool)
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="flick${blind ? ' blind' : ''}${here ? ' here' : ''}"><div class="round"></div>${time ? '<div class="fuse"><i></i></div>' : ''}
    <div class="fk-cue"><span class="ic"></span><div><b></b><span class="tr"></span></div></div>
    <div class="fk-arena"><div class="fk-ring"></div>
      ${set.map((d) => `<button class="fk-s ${d}" data-d="${d}" style="--c:${DIRS[d].color}" aria-label="${DIR_RU[d]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ARROW[d]}"/></svg><b lang="ka">${DIRS[d].pre}</b><small>${DIR_RU[d]}</small></button>`).join('')}
      <button class="fk-cat" hidden aria-label="К коту — сюда"><span class="ic"></span><small>ко мне · <b lang="ka">${HERE.pre}</b></small></button>
      <button class="fk-puck" aria-label="Шайба: смахни"><span class="w" lang="ka"></span><small class="tr"></small></button>
    </div></div>`)
  stage.append(root)
  const arena = root.querySelector('.fk-arena'), puck = root.querySelector('.fk-puck'), wEl = puck.querySelector('.w'), trEl = puck.querySelector('.tr')
  const cue = root.querySelector('.fk-cue'), roundEl = root.querySelector('.round'), cat = root.querySelector('.fk-cat')
  cat.querySelector('.ic').innerHTML = `<svg viewBox="0 0 40 40"><path d="M7 18L9 4l9 7h4l9-7 2 14c2 11-5 18-13 18S5 29 7 18z" fill="#9AA0A6" stroke="#565B61" stroke-width="2" stroke-linejoin="round"/><circle cx="15" cy="20" r="2.4" fill="#15100A"/><circle cx="25" cy="20" r="2.4" fill="#15100A"/><path d="M18 26l2 2 2-2" stroke="#15100A" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`
  const sockets = Object.fromEntries([...root.querySelectorAll('.fk-s')].map((s) => [s.dataset.d, s]))
  let alive = true; kit.onReset(() => { alive = false })
  // круг — квадрат, который целиком помещается под подсказкой
  const fit = () => { if (!root.isConnected) return; const prev = arena.previousElementSibling; const room = stage.getBoundingClientRect().bottom - (prev ? prev.getBoundingClientRect().bottom + 8 : arena.getBoundingClientRect().top) - 4; arena.style.setProperty('--s', Math.max(190, Math.min(root.clientWidth, room, 400)) + 'px') }
  fit(); later(fit, 80); const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null; ro?.observe(stage); kit.onReset(() => ro?.disconnect())

  let n = 0, streak = 0, best = store.get('pd-flick-best', 0), key = null, w = null, core = '', phase = 0, busy = false, first = true, left = time, over = false
  const score = () => { roundEl.innerHTML = time ? `Собрано слов: <b>${n}</b> · рекорд ${Math.max(best, n)}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` : `${lbl ? lbl() + ' · ' : ''}Собрано ${n} из ${rounds}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const showPuck = (html, tr) => { wEl.innerHTML = html; trEl.textContent = tr }

  function round() {
    if (!alive || over) return
    untip(); unghost(); busy = false; phase = 0
    key = nextKey(); w = kit.W(key); core = Object.keys(CORES).find((c) => CORES[c].t === w.t && CORES[c].who === w.who)
    root.dataset.dir = w.dir
    score()
    const badge = w.t === 'past' ? 'badge_p' : w.t === 'future' ? 'badge_f' : ''
    cue.querySelector('.ic').innerHTML = badge ? kit.IC(badge) : ''; cue.querySelector('.ic').hidden = !badge
    cue.querySelector('b').textContent = w.ru
    cue.querySelector('.tr').textContent = CORES[core].ru === 'сейчас' ? 'собери слово' : `${CORES[core].ru} · собери слово`
    cue.classList.remove('pop'); void cue.offsetWidth; cue.classList.add('pop')
    puck.className = 'fk-puck'; puck.style.transform = ''; showPuck(`<span class="dots">…</span>${core}`, cyr(core))
    cat.hidden = true; delete cat.dataset.go
    Object.values(sockets).forEach((s) => { s.classList.remove('got', 'blink', 'dim'); delete s.dataset.go })
    sockets[w.dir].dataset.go = '1'
    if (first) later(() => { if (phase === 0 && !busy) { ghost(puck, sockets[w.dir]); tip(cue, 'Смахни шайбу туда, куда идёт движение', 'below') } }, 600)
  }

  function flick(d) {
    if (busy || phase !== 0 || !alive || over) return
    untip(); unghost()
    if (d !== w.dir) {
      fx.bad(); streak = 0; score()
      puck.classList.remove('bounce'); void puck.offsetWidth; puck.classList.add('bounce')
      sockets[w.dir].classList.remove('blink'); void sockets[w.dir].offsetWidth; sockets[w.dir].classList.add('blink')
      tip(cue, `<b lang="ka">${DIRS[d].pre}</b> — ${DIR_RU[d]}. Нужно ${DIR_RU[w.dir]}`, 'below')
      return
    }
    busy = true; first = false
    // шайба летит в гнездо, приставка прилипает
    const a = arena.getBoundingClientRect(), s = sockets[d].getBoundingClientRect()
    puck.classList.add('fly'); puck.style.transform = `translate(${(s.left + s.width / 2 - a.left - a.width / 2) * 0.82}px, ${(s.top + s.height / 2 - a.top - a.height / 2) * 0.82}px) scale(.8)`
    fx.drop(); delete sockets[d].dataset.go
    later(() => {
      if (!alive) return
      sockets[d].classList.add('got'); burst(sockets[d], 10)
      puck.style.transform = ''
      if (here) {
        // вторым движением — к коту: в слово вклеится მო
        showPuck(`<i class="pd-pre" style="color:${DIRS[d].color}">${DIRS[d].pre}</i><span class="gap">·</span>${core}`, 'теперь — к коту')
        Object.values(sockets).forEach((x) => x.classList.add('dim'))
        phase = 1; busy = false; cat.hidden = false; cat.dataset.go = '1'; fx.tick()
        if (n === 0) later(() => { if (phase === 1) { ghost(puck, cat); tip(cue, `Он идёт сюда. Потяни слово к коту — вклеится <b lang="ka">${HERE.pre}</b>`, 'below') } }, 500)
      } else win()
    }, 330)
  }
  function pull() {
    if (busy || phase !== 1 || !alive || over) return
    busy = true; untip(); unghost(); delete cat.dataset.go
    const a = arena.getBoundingClientRect(), s = cat.getBoundingClientRect()
    puck.classList.add('fly'); puck.style.transform = `translate(${(s.left + s.width / 2 - a.left - a.width / 2) * 0.6}px, ${(s.top + s.height / 2 - a.top - a.height / 2) * 0.6}px)`
    fx.drop()
    later(() => { if (!alive) return; puck.style.transform = ''; burst(cat, 10); win() }, 330)
  }
  function win() {
    n++; streak++; fx.ok(); kit.say(key)
    puck.classList.remove('fly'); puck.classList.add('done')
    showPuck(colored(w), `${cyr(w.ka)} — ${w.ru}`)
    burst(puck, streak >= 3 ? 20 : 12); if (streak >= 3) kit.haptic('pop')
    score()
    if (!time && n >= rounds) return later(finish, 1200)
    later(round, 1250)
  }
  function finish() {
    if (over) return; over = true; untip(); unghost()
    if (time) { const rec = n > best; if (rec) store.set('pd-flick-best', n); roundEl.innerHTML = `Время! Собрано слов: <b>${n}</b>${rec ? ' — новый рекорд' : ` · рекорд ${best}`}`; fx.win(); return later(end, 1800) }
    end()
  }

  // жест: смахнуть шайбу в сторону гнезда (или нажать гнездо)
  let pid = null, sx = 0, sy = 0, dx = 0, dy = 0
  puck.onpointerdown = (e) => { if (busy || over) return; pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = dy = 0; try { puck.setPointerCapture(pid) } catch {} puck.classList.remove('bounce', 'fly'); puck.classList.add('lift'); fx.pick(); unghost() }
  puck.onpointermove = (e) => { if (e.pointerId !== pid) return; dx = e.clientX - sx; dy = e.clientY - sy; puck.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)` }
  puck.onpointerup = puck.onpointercancel = (e) => {
    if (e.pointerId !== pid) return; pid = null; puck.classList.remove('lift')
    const L = Math.hypot(dx, dy)
    if (L < 34) { puck.style.transform = ''; return }
    const a = arena.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2
    const ang = (el) => { const r = el.getBoundingClientRect(); return Math.atan2(r.top + r.height / 2 - cy, r.left + r.width / 2 - cx) }
    const diff = (p, q) => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q)))
    const my = Math.atan2(dy, dx)
    if (phase === 1) { if (diff(my, ang(cat)) < 0.9) pull(); else puck.style.transform = ''; return }
    const d = set.map((x) => [diff(my, ang(sockets[x])), x]).sort((p, q) => p[0] - q[0])[0]
    puck.style.transform = ''
    flick(d[1])
  }
  Object.entries(sockets).forEach(([d, s]) => { s.onclick = () => flick(d) })
  cat.onclick = () => pull()

  if (time) {
    const bar = root.querySelector('.fuse i')
    const tick = () => { if (!alive || over) return; left -= 0.25; bar.style.transform = `scaleX(${Math.max(0, left / time)})`; if (left <= 10) bar.parentElement.classList.add('low'); if (left <= 0) return busy ? later(finish, 600) : finish(); later(tick, 250) }
    later(tick, 250)
  }
  round()
}
