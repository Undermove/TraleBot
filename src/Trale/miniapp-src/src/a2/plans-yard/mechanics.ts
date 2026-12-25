// @ts-nocheck — механики рисуют DOM и водят сцену; подписи параметров — в интерфейсах ниже.
// Новые механики модуля «Наш двор»: callLevel «Крикни с улицы», hideLevel «Прятки», thisThatLevel «Этот или тот».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё нужное она берёт из kit, поэтому её могут
// запустить и другие модули (recall.use('plans-yard.<имя>', opts)). Сцена двора (scene.ts) грузится лениво.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import { bomboraBody } from '../../lessonkit/puppets'
import { DATA } from './data'
import { bust, NEIGHBORS, propSvg } from './people'
import type { Who } from './people'
import { THINGS } from './art'
import './plans-yard.css'

/** Крикни с улицы: who — кого позвать, pool — кто живёт на балконах (4 или 6). ear — слышишь зов, показываешь соседа. */
export interface CallOpts { rounds: Who[]; pool: Who[]; ear?: boolean; fuse?: boolean; lbl?: Lbl }
/** Прятки. find — где кот (ключ места), among — все места раунда; to — куда он потом побежал, toAmong — предметы на выбор.
 *  say — прячешь ты: кладёшь кота в это место (или в другое из among) и сам говоришь Бомборе, где он. */
export interface HideRound { find?: string; say?: string; among: string[]; to?: string; toAmong?: string[] }
export interface HideOpts { rounds: HideRound[]; ear?: boolean; lbl?: Lbl }
export type Did = 'ate' | 'drank' | 'took' | 'broke'
/** Этот или тот: near — рядом, far — вдали; что сделал каждый; ask — о каком деле спрашивают. ear — свидетель говорит, ученик показывает. */
export interface CaseRound { near: Who; far: Who; n: Did; f: Did; ask: Did }
export interface CaseOpts { rounds: CaseRound[]; ear?: boolean; lbl?: Lbl }

const WD = DATA.WORDS, PH = DATA.PHRASES
const T = key => PH[key] ?? WD[key]
const svg64 = b => `<svg viewBox="0 0 64 64" aria-hidden="true">${b}</svg>`
const scene = () => import('./scene')
const headOf = (kit, lbl, word) => {
  const el = kit.$(`<div class="round"></div>`)
  return { el, set(i, total, streak) { el.innerHTML = `${lbl ? lbl() : `${word} ${Math.min(i + 1, total)} из ${total}`}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` } }
}
const clearGo = root => root.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
const go = el => el?.setAttribute('data-go', '1')
// плитка с транскрипцией: нажатие или перетаскивание в строку
const tile = (kit, w, small) => kit.$(`<button class="chip yd-tile" data-w="${w}"><b${/[ა-ჰ]/.test(w) ? ' lang="ka"' : ''}>${w || 'как есть'}</b><span class="tr">${small ?? (w ? kit.cyr(w) : 'без хвостика')}</span></button>`)
const expose = (name, state) => { try { window.__scene = Object.assign(window.__scene ?? {}, { [name]: { state }, pose: () => JSON.stringify(state()), state }) } catch {} }

/** Двор с балконами: холст грузится отдельным куском. */
export function mountYard(kit, host, o = {}) {
  let Y = null, dead = false
  const ready = scene().then(m => {
    if (dead || !host.isConnected) return null
    Y = m.makeYard(host, { lesson: kit.lessonNo() + 1, reduced: kit.reduced(), ...o })
    expose('yard', () => Y.state())
    return Y
  })
  const kill = () => { if (dead) return; dead = true; Y?.destroy(); Y = null }
  kit.onReset(kill)
  return { ready, kill, dead: () => dead }
}
const RAIL = `<svg class="yd-rail" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M2 5H98M2 30H98" stroke="#2A1F18" stroke-width="8" stroke-linecap="round"/><path d="${[8, 20, 32, 44, 56, 68, 80, 92].map(x => `M${x} 7V29`).join('')}" stroke="#2A1F18" stroke-width="4"/><path d="M2 5H98M2 30H98" stroke="#C98B4A" stroke-width="3.5" stroke-linecap="round"/></svg>`
/** Балконы-кнопки поверх холста. */
function balconies(kit, host, pool, Y, tag = 'span') {
  const box = kit.$(`<div class="yd-balc"></div>`)
  const els = pool.map((w, i) => { const el = kit.$(`<${tag} class="yd-cell" data-who="${w}" aria-label="балкон ${i + 1}"><span class="yd-in"></span>${RAIL}</${tag}>`); box.append(el); return el })
  host.append(box)
  const place = () => Y.cells().forEach((c, i) => els[i] && Object.assign(els[i].style, { left: `${c.x}px`, top: `${c.y}px`, width: `${c.w}px`, height: `${c.h}px` }))
  place()
  const ro = new ResizeObserver(place); ro.observe(host); kit.onReset(() => ro.disconnect())
  return { els, el: w => els[pool.indexOf(w)], show(w, mood = 'calm') { const e = this.el(w); e.classList.add('on'); e.querySelector('.yd-in').innerHTML = bust(w, mood) }, hide(w) { this.el(w).classList.remove('on') } }
}

/* ───────── callLevel «Крикни с улицы» ─────────
   Бомбора стоит во дворе, над ним балконы. Портрет сверху — кого позвать. Ученик собирает обращение (слово + хвостик ო
   или «как есть») и жмёт «Крикнуть»: голос идёт волной по стене, на балконе зажигается свет. Позвал не того — выглядывает
   другой и роняет на Бомбору что-нибудь своё. Забыл ო — крик глохнет: о соседе говорят, а не зовут. Чайник греется. */
export const callLevel: Mechanic<CallOpts> = (kit: Kit) => (stage, o, done) => {
  const { rounds, pool, ear, fuse, lbl } = o
  const $ = kit.$
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="yd-call"></div>`), head = headOf(kit, lbl, ear ? 'Голос' : 'Сосед')
  const spk = ear ? kit.speaker(0) : null
  const order = $(`<div class="yd-order"></div>`)
  const host = $(`<div class="yd-host"><div class="yd-bomb">${bomboraBody('happy')}</div><div class="yd-shout" hidden></div></div>`)
  const pad = $(`<div class="yd-pad"></div>`)
  root.append(head.el, ear ? spk.el : order, host); if (!ear) root.append(pad)
  stage.append(root)
  const bomb = host.querySelector('.yd-bomb'), shout = host.querySelector('.yd-shout')
  const MY = mountYard(kit, host, { rows: 2, cols: pool.length > 4 ? 3 : 2 })
  const total = rounds.length
  let i = 0, streak = 0, best = 0, busy = true, first = true, Y = null, B = null, R = null, heat = 0, timer = 0
  const called = []
  const wrap = () => { clearInterval(timer); timer = 0 }
  const startFuse = () => { if (!fuse || timer) return
    timer = kit.every(() => { if (busy || !Y) return; heat = Math.min(1, heat + 1 / (total * 95)); Y.boil(heat); if (heat >= 1) { heat = 0.25; streak = 0; head.set(i, total, streak); kit.tone(1500, 0.7, 'sine', 0.05, 2100); kit.fx.bad(); Y.boil(heat); kit.tip(host, 'Чайник убежал! Бомбора долил воды. Зови дальше', 'above') } }, 100) }
  const N = w => NEIGHBORS[w]
  const at = el => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2] }

  function round() {
    if (MY.dead()) return
    kit.untip(); kit.unghost(); head.set(i, total, streak)
    const w = rounds[i], n = N(w); R = { w, n, a: null, b: null }
    shout.hidden = true; shout.className = 'yd-shout'
    root.dataset.need = JSON.stringify({ who: w, say: T(n.key).ka })
    if (ear) {
      pool.forEach(p => B.show(p, 'calm'))
      spk.set(T(n.key).ka, 'кого зовут?', n.key, { hide: true })
      busy = false; clearGo(root); go(B.el(w))
    } else {
      order.innerHTML = `<span class="yd-face">${bust(w)}</span><span><small>Позови во двор</small><b>${n.ru}</b></span><span class="yd-line" lang="ka"><i class="s1"></i><i class="s2"></i></span>`
      const names = !!n.pre
      const mates = kit.shuffle(pool.filter(p => p !== w && !!N(p).pre === names)).slice(0, 2)
      const aTiles = names ? ['ბატონო', 'ქალბატონო'] : [n.stem, ...mates.map(p => N(p).stem)]
      const bTiles = names ? [n.stem, ...mates.map(p => N(p).stem)] : ['ო', 'ი', ...(pool.some(p => !N(p).end) ? [''] : [])]
      R.names = names; R.need = names ? [n.pre, n.stem] : [n.stem, n.end]
      const rowA = $(`<div class="yd-row"></div>`), rowB = $(`<div class="yd-row"></div>`)
      kit.shuffle([...new Set(aTiles)]).forEach(t => rowA.append(mk(t, 'a')))
      ;(names ? kit.shuffle([...new Set(bTiles)]) : bTiles).forEach(t => rowB.append(mk(t, 'b')))
      const btn = $(`<button class="cta yd-go" disabled><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 10v4h4l8 5V5L7 10z" fill="currentColor"/><path d="M18 8q3 4 0 8" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>Крикнуть</button>`)
      btn.onclick = yell; rowB.append(btn)
      pad.replaceChildren(rowA, rowB)
      busy = false; mark()
      if (first && !lbl) { first = false; kit.later(() => { if (busy || R.a != null) return; kit.ghost(pad.querySelector('[data-go]')); kit.tip(order, names ? 'Сначала вежливое слово, потом имя — и кричи' : 'Собери, как его позвать, и крикни', 'below') }, 700) }
    }
    if (ear && first && !lbl) { first = false; kit.later(() => { if (!busy) kit.tip(spk.el, 'Слушай, кого зовут, и нажми на этого соседа', 'below') }, 700) }
    startFuse()
  }
  function mk(t, side) {
    const el = tile(kit, t); el.dataset.side = side
    kit.draggable(el, { targets: () => [order], drop: () => pick(el, t, side), tap: () => pick(el, t, side) })
    return el
  }
  function pick(el, t, side) {
    if (busy) return
    kit.unghost(); kit.untip(); kit.fx.pick()
    R[side] = t
    pad.querySelectorAll(`.yd-tile[data-side="${side}"]`).forEach(x => x.classList.toggle('sel', x === el))
    order.querySelector('.s1').textContent = R.a ?? ''; order.querySelector('.s2').textContent = R.names ? (R.b ? ' ' + R.b : '') : R.b ?? ''
    pad.querySelector('.yd-go').disabled = R.a == null || R.b == null
    mark()
  }
  function mark() {
    clearGo(root); if (busy) return
    const q = (s, v) => pad.querySelector(`.yd-tile[data-side="${s}"][data-w="${v}"]`)
    if (R.a !== R.need[0]) go(q('a', R.need[0])); else if (R.b !== R.need[1]) go(q('b', R.need[1])); else go(pad.querySelector('.yd-go'))
  }
  const text = () => (R.names ? `${R.a} ${R.b}` : R.a + R.b)
  async function yell() {
    if (busy || R.a == null || R.b == null) return
    busy = true; clearGo(root); kit.untip()
    const ok = R.a === R.need[0] && R.b === R.need[1]
    // чья это основа: вышел бы другой сосед?
    const other = !ok && pool.find(p => p !== R.w && (R.names ? N(p).pre === R.a && N(p).stem === R.b : N(p).stem === R.a && N(p).end === R.b))
    bomb.classList.remove('yell'); void bomb.offsetWidth; bomb.classList.add('yell')
    shout.hidden = false; shout.className = 'yd-shout'; shout.innerHTML = `<b lang="ka">${text()}!</b>`
    const [x, y] = at(bomb)
    if (ok || other) { Y.wave(x + 14, y - 30, true); kit.say(N(other || R.w).key); kit.tone(260, 0.25, 'triangle', 0.08, 520) }
    else { Y.wave(x + 14, y - 30, false); kit.tone(240, 0.3, 'sawtooth', 0.04, 90) }
    await kit.wait(650)
    if (MY.dead()) return
    if (ok) return success()
    streak = 0; head.set(i, total, streak); kit.fx.bad()
    if (other) await oops(other)
    else {
      shout.classList.add('fall')
      const n = N(R.w), stem = pool.find(p => N(p).stem === R.a)
      kit.tip(order, R.names ? 'Мужчине — <b lang="ka">ბატონო</b>, женщине — <b lang="ka">ქალბატონო</b>. И проверь имя'
        : stem && !N(stem).end ? `<b lang="ka">${N(stem).stem}</b> на гласную: зовём как есть, без хвостика`
          : R.b === 'ი' ? `<b lang="ka">${text()}</b> — это ты о ком-то говоришь. Чтобы позвать, в конце <b lang="ka">ო</b>` : `Никто не обернулся. Чтобы позвать, в конце <b lang="ka">ო</b>`, 'below')
      if (stem) { B.show(stem, 'calm'); B.el(stem).classList.add('deaf') }
      await kit.wait(1500)
      if (MY.dead()) return
      if (stem) { B.el(stem).classList.remove('deaf'); if (!called.includes(stem)) B.hide(stem) }
    }
    if (MY.dead()) return
    shout.hidden = true; busy = false; mark(); kit.say(N(R.w).key)
  }
  // вышел не тот: сосед удивлён и роняет на Бомбору что-нибудь своё
  async function oops(w) {
    B.show(w, 'silly')
    const [x0, y0] = at(B.el(w)), [x1, y1] = at(bomb)
    const p = $(`<span class="yd-prop" style="--x0:${x0}px;--y0:${y0}px;--x1:${x1}px;--y1:${y1 - bomb.clientHeight * 0.45}px">${propSvg(N(w).prop)}</span>`)
    host.append(p)
    kit.tip(ear ? spk.el : order, `Это ${N(w).who}: ${N(w).gag}. ${ear ? `А звали: <b lang="ka">${T(R.n.key).ka}</b> — ${T(R.n.key).ru}` : `А нам нужно позвать ${R.n.ru}`}`, 'below')
    await kit.wait(620); bomb.classList.remove('bonk'); void bomb.offsetWidth; bomb.classList.add('bonk'); kit.tone(140, 0.12, 'square', 0.06)
    await kit.wait(1100); p.remove()
    if (!MY.dead() && !called.includes(w) && !ear) B.hide(w)
    if (!MY.dead() && ear) B.show(w, 'calm')
  }
  async function success() {
    busy = true; clearGo(root); streak++; best = Math.max(best, streak)
    const w = R.w
    B.show(w, 'happy'); B.el(w).classList.add('hi'); const k = pool.indexOf(w); Y.light(k); Y.bloom(k)
    kit.fx.ok(); if (streak >= 3) kit.burst(B.el(w), 12)
    if (!called.includes(w)) called.push(w)
    i++; head.set(i, total, streak)
    if (!fuse) Y.boil((i / total) * 0.75)
    if (ear) { spk.reveal(T(R.n.key).ka); spk.ru(T(R.n.key).ru) }
    await kit.wait(ear ? 1000 : 1250)
    if (MY.dead()) return
    B.el(w).classList.remove('hi')
    if (i < total) return round()
    wrap()
    if (!lbl) {
      shout.hidden = true
      const row = $(`<div class="yd-guests">${called.map((c, j) => `<span style="--d:${j * 0.12}s">${bust(c, 'happy')}<i>${svg64(THINGS.cup)}</i></span>`).join('')}</div>`)
      const card = $(`<div class="yd-reward"><b>Чай готов, все в сборе</b><small>Соседей: ${called.length} · серия ×${best}</small></div>`)
      host.append(row, card); kit.fx.win(); kit.confetti(); await Y.party(); await kit.wait(1300)
    } else await kit.wait(200)
    MY.kill(); host.style.height = `${host.offsetHeight}px`; kit.unfill(stage); done()
  }
  MY.ready.then(m => {
    if (!m) return
    Y = m
    kit.later(() => {
      B = balconies(kit, host, pool, Y, ear ? 'button' : 'span')
      if (ear) B.els.forEach((el, j) => { el.onclick = async () => {
        if (busy) return
        kit.untip(); const w = pool[j]
        if (w === R.w) return success()
        busy = true; clearGo(root); streak = 0; head.set(i, total, streak); kit.fx.bad(); await oops(w)
        if (MY.dead()) return
        busy = false; go(B.el(R.w)); kit.say(R.n.key)
      } })
      round()
    }, 60)
  })
}

/* ───────── hideLevel «Прятки» ─────────
   Живой двор: в нескольких местах блестят глаза. Сосед говорит, где кот: «მაგიდის ქვეშ». Нажал не туда — выскочит курица,
   голубь или ёж. Нашёл — кот удирает, следы ведут туда, куда он побежал: «სახლისკენ» — нажми, куда. Потом роли меняются:
   прячешь кота ты и сам собираешь подсказку, а Бомбора идёт ровно туда, куда ты сказал. */
const RELS = ['ქვეშ', 'თავზე', 'შორის']
const splitPlace = key => { const w = WD[key]?.ka ?? PH[key].ka, k = w.lastIndexOf(' '); return [w.slice(0, k), w.slice(k + 1)] }
export const hideLevel: Mechanic<HideOpts> = (kit: Kit) => (stage, o, done) => {
  const { rounds, ear, lbl } = o
  const $ = kit.$
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="yd-hide"></div>`), head = headOf(kit, lbl, 'Прятки')
  const spk = kit.speaker(1)
  const host = $(`<div class="yd-host yd-field"><div class="yd-art"></div><div class="yd-over"></div><div class="yd-seek" hidden>${bomboraBody('think')}</div></div>`)
  const pad = $(`<div class="yd-pad" hidden></div>`)
  root.append(head.el, spk.el, host, pad); stage.append(root)
  const art = host.querySelector('.yd-art'), over = host.querySelector('.yd-over'), seek = host.querySelector('.yd-seek')
  const total = rounds.reduce((a, r) => a + 1 + (r.to ? 1 : 0), 0)
  let M = null, L = null, i = 0, step = 0, streak = 0, best = 0, busy = true, first = true, at = {}, R = null, dead = false, misses = 0, phase = ''
  kit.onReset(() => { dead = true })
  const draw = () => { if (!M || !host.clientWidth) return; const W = host.clientWidth, H = host.clientHeight; L = M.layoutOf(W, H); art.innerHTML = M.yardSvg(W, H, { lesson: kit.lessonNo() + 1, at }) }
  const zone = (k, t, cls) => {
    const p = t ? L.targets[k] : L.spots[k], [x, y] = L.px(p.x, p.y), w = (t ? p.w : 52) * L.s, h = (t ? p.h : 48) * L.s
    const el = $(`<button class="yd-zone ${cls}" data-k="${k}" aria-label="место"></button>`)
    Object.assign(el.style, { left: `${x}px`, top: `${t ? y : y - 18 * p.k * L.s}px`, width: `${Math.max(42, w)}px`, height: `${Math.max(42, h)}px` })
    over.append(el); return el
  }
  const mid = k => { const p = L.spots[k] ?? L.targets[k]; return L.px(p.x, L.spots[k] ? p.y - 16 * p.k : p.y) }
  let zonesFn = () => {}
  const ro = new ResizeObserver(() => { if (M && L && (host.clientWidth !== ro.w || host.clientHeight !== ro.h)) { ro.w = host.clientWidth; ro.h = host.clientHeight; draw(); zonesFn() } })
  kit.onReset(() => ro.disconnect())
  const score = () => head.set(step, total, streak)
  const good = () => { streak++; best = Math.max(best, streak); step++; score(); kit.fx.ok() }
  const miss = () => { streak = 0; score(); kit.fx.bad() }

  function round() {
    if (dead) return
    kit.untip(); kit.unghost(); score()
    R = rounds[i]; at = {}; misses = 0; seek.hidden = true; host.querySelectorAll('.yd-paw,.yd-pot').forEach(e => e.remove())
    if (R.say) return hideMe()
    phase = 'find'; pad.hidden = true
    R.among.forEach(k => { at[k] = M.CRITTER.eyes })
    draw(); spk.el.hidden = false
    const t = T(R.find)
    spk.set(t.ka, 'где кот?', R.find, { hide: !!ear })
    root.dataset.need = JSON.stringify({ find: R.find })
    zonesFn = () => { over.replaceChildren(); R.among.forEach(k => { zone(k, false, 'spot').onclick = () => find(k) }); if (!busy) go(over.querySelector(`[data-k="${R.find}"]`)) }
    busy = false; zonesFn()
    if (first && !lbl) { first = false; kit.later(() => { if (busy) return; kit.ghost(over.querySelector('[data-go]')); kit.tip(spk.el, ear ? 'Слушай, где кот, и ищи там' : 'Сосед говорит, где кот. Ищи там', 'below') }, 700) }
  }
  async function find(k) {
    if (busy || phase !== 'find') return
    kit.untip(); kit.unghost(); busy = true; clearGo(root)
    const t = T(R.find)
    if (k !== R.find) {
      const c = ['hen', 'pigeon', 'hedgehog'][misses++ % 3]
      at[k] = M.CRITTER[c]; draw(); miss(); spk.reveal(t.ka); spk.ru(t.ru)
      const who = { hen: 'Тут курица', pigeon: 'Тут голубь', hedgehog: 'Тут ёж' }[c]
      kit.tip(spk.el, `${who}: это ${T(k).ru}, <b lang="ka">${T(k).ka}</b>. А кот — ${t.ru}`, 'below')
      kit.tone(620, 0.09, 'square', 0.04, 380); kit.say(R.find)
      await kit.wait(1300); if (dead) return
      delete at[k]; draw(); R = { ...R, among: R.among.filter(x => x !== k) }; busy = false; zonesFn(); return
    }
    at[k] = M.CRITTER.cat; draw(); over.replaceChildren(); good(); spk.reveal(t.ka); spk.ru(t.ru)
    kit.tone(700, 0.18, 'triangle', 0.07, 1050)
    const [x, y] = mid(k); pop(x, y)
    await kit.wait(1150); if (dead) return
    if (R.to) return chase(k)
    next()
  }
  function pop(x, y) { const p = $(`<i class="yd-ring" style="left:${x}px;top:${y}px"></i>`); host.append(p); kit.later(() => p.remove(), 900) }
  // кот удрал: следы начинаются от места, где он сидел; куда — скажет голос
  function chase(from) {
    phase = 'to'; at = {}; draw()
    const t = T(R.to)
    spk.set(t.ka, 'куда он побежал?', R.to, { hide: !!ear })
    root.dataset.need = JSON.stringify({ to: R.to })
    zonesFn = () => { over.replaceChildren(); R.toAmong.forEach(k => { zone(k, true, 'target').onclick = () => run(k, from) }); if (!busy) go(over.querySelector(`[data-k="${R.to}"]`)) }
    busy = false; zonesFn()
    if (!lbl && i === 0) kit.tip(spk.el, 'Удрал! Покажи, в какую сторону', 'below')
  }
  async function run(k, from) {
    if (busy || phase !== 'to') return
    kit.untip(); busy = true; clearGo(root)
    const t = T(R.to)
    if (k !== R.to) {
      miss(); kit.shake(over.querySelector(`[data-k="${k}"]`)); spk.reveal(t.ka); spk.ru(t.ru)
      kit.tip(spk.el, `Там следов нет: это ${T(k).ru}. <b lang="ka">${t.ka}</b> — ${t.ru}`, 'below'); kit.say(R.to)
      await kit.wait(1100); if (dead) return
      busy = false; go(over.querySelector(`[data-k="${R.to}"]`)); return
    }
    over.replaceChildren(); good(); spk.reveal(t.ka); spk.ru(t.ru)
    const [x0, y0] = mid(from), [x1, y1] = mid(k), n = 7, a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI + 90
    for (let j = 1; j <= n; j++) { const u = j / n, s = j % 2 ? 5 : -5; host.append($(`<svg class="yd-paw" viewBox="-8 -8 16 16" style="left:${x0 + (x1 - x0) * u + s}px;top:${y0 + (y1 - y0) * u}px;--a:${a}deg;animation-delay:${j * 0.09}s"><ellipse cy="2" rx="4" ry="3.2"/><circle cx="-4" cy="-2.5" r="1.7"/><circle cy="-4.4" r="1.7"/><circle cx="4" cy="-2.5" r="1.7"/></svg>`)) }
    kit.tone(520, 0.05, 'square', 0.03); kit.later(() => kit.tone(620, 0.05, 'square', 0.03), 130)
    await kit.wait(1300); if (dead) return
    next()
  }
  /* прячешь ты */
  function hideMe() {
    phase = 'say'; let spot = null, a = null, b = null
    draw(); seek.hidden = false; seek.className = 'yd-seek eyes'; seek.style.cssText = ''
    spk.el.hidden = false; spk.set('', '', null); spk.el.hidden = true
    pad.hidden = false
    const line = $(`<div class="yd-say"><small>Бомбора не смотрит. Куда спрячешь кота?</small><span lang="ka"><i class="s1"></i> <i class="s2"></i></span></div>`)
    const nouns = [...new Set(R.among.map(k => splitPlace(k)[0]))]
    const rowA = $(`<div class="yd-row"></div>`), rowB = $(`<div class="yd-row"></div>`)
    const btn = $(`<button class="cta yd-go" disabled>Сказать</button>`)
    const mkT = (t, side) => { const el = tile(kit, t); el.dataset.side = side; const p = () => { if (busy) return; if (!spot) { kit.tip(line, 'Сначала спрячь кота: нажми на место во дворе', 'above'); return } kit.untip(); kit.fx.pick(); if (side === 'a') a = t; else b = t; pad.querySelectorAll(`.yd-tile[data-side="${side}"]`).forEach(x => x.classList.toggle('sel', x === el)); line.querySelector('.s1').textContent = a ?? ''; line.querySelector('.s2').textContent = b ?? ''; btn.disabled = !a || !b; mark() }
      kit.draggable(el, { targets: () => [line], drop: p, tap: p }); return el }
    kit.shuffle(nouns).forEach(t => rowA.append(mkT(t, 'a'))); RELS.forEach(t => rowB.append(mkT(t, 'b'))); rowB.append(btn)
    pad.replaceChildren(line, rowA, rowB)
    const mark = () => { clearGo(root); if (busy) return
      if (!spot) return go(over.querySelector(`[data-k="${R.say}"]`))
      const [x, y] = splitPlace(spot)
      if (a !== x) go(pad.querySelector(`[data-side="a"][data-w="${x}"]`)); else if (b !== y) go(pad.querySelector(`[data-side="b"][data-w="${y}"]`)); else go(btn) }
    zonesFn = () => { over.replaceChildren(); if (!busy) R.among.forEach(k => { const z = zone(k, false, 'spot free' + (k === spot ? ' cat' : '')); z.onclick = () => { if (busy) return; kit.unghost(); kit.untip(); spot = k; at = { [k]: M.CRITTER.cat }; draw(); zonesFn(); kit.fx.drop(); line.querySelector('small').textContent = 'Теперь скажи Бомборе, где кот'; mark() } }); mark() }
    // после раскладки поля (плитки заняли место) — зоны заново
    busy = false; kit.later(() => { if (dead) return; draw(); zonesFn() }, 60); draw(); zonesFn()
    if (!lbl) kit.later(() => { if (!spot && !busy) { kit.ghost(over.querySelector('[data-go]')); kit.tip(line, 'Теперь прячешь ты: нажми на место', 'above') } }, 700)
    btn.onclick = async () => {
      if (busy || !a || !b || !spot) return
      busy = true; clearGo(root); kit.untip(); over.replaceChildren()
      const said = Object.keys(L.spots).find(k => T(k) && T(k).ka === `${a} ${b}`)
      const ok = said === spot
      if (said) kit.say(said)
      seek.className = 'yd-seek go'
      if (!said) {
        miss(); seek.className = 'yd-seek shrug'
        kit.tip(line, `Бомбора чешет голову: «${a} ${b}» — такого места тут нет`, 'above'); await kit.wait(1500)
      } else {
        const [x, y] = mid(said)
        Object.assign(seek.style, { left: `${Math.max(4, Math.min(host.clientWidth - 70, x - (x > host.clientWidth / 2 ? 66 : -8)))}px`, bottom: `${Math.max(2, Math.min(host.clientHeight - 96, host.clientHeight - y - 40))}px` })
        await kit.wait(900); if (dead) return
        if (!ok) {
          miss(); const c = ['hen', 'hedgehog', 'pigeon'][misses++ % 3]; at = { [spot]: M.CRITTER.cat, [said]: M.CRITTER[c] }; draw()
          seek.classList.add('bonk'); seek.append($(`<span class="yd-pot">${svg64('<path d="M8 40Q6 12 32 12Q58 12 56 40Z" fill="#B4632E" stroke="#2A1F18" stroke-width="4"/><path d="M4 40H60V50H4Z" fill="#C97A40" stroke="#2A1F18" stroke-width="4"/>')}</span>`)); kit.tone(150, 0.15, 'square', 0.06)
          kit.tip(line, `Ты сказал: ${T(said).ru}. Бомбора туда и полез! А кот — ${T(spot).ru}`, 'above'); await kit.wait(1900)
        }
      }
      if (dead) return
      if (ok) {
        good(); const [x, y] = mid(spot); pop(x, y); seek.className = 'yd-seek joy'; kit.tone(700, 0.18, 'triangle', 0.07, 1050)
        line.querySelector('small').textContent = 'Нашёл с первого слова!'; await kit.wait(1500); if (dead) return
        pad.hidden = true; return next()
      }
      seek.querySelector('.yd-pot')?.remove(); seek.style.cssText = ''; seek.className = 'yd-seek eyes'
      at = { [spot]: M.CRITTER.cat }; draw(); busy = false; zonesFn()
    }
  }
  async function next() {
    i++
    if (i < rounds.length) return round()
    busy = true; score()
    if (!lbl) {
      at = Object.fromEntries(['treeHouse', 'chairs'].map(k => [k, k === 'chairs' ? M.CRITTER.cat : M.CRITTER.hen])); over.replaceChildren(); host.querySelectorAll('.yd-paw').forEach(e => e.remove()); draw()
      host.append($(`<div class="yd-reward"><b>Кот сдаётся</b><small>Найдено: ${step} · серия ×${best}</small></div>`)); kit.fx.win(); kit.confetti(); await kit.wait(1700)
    } else await kit.wait(200)
    if (dead) return
    host.style.height = `${host.offsetHeight}px`; kit.unfill(stage); done()
  }
  scene().then(m => { if (dead || !host.isConnected) return; M = m; kit.later(() => { if (dead) return; draw(); ro.w = host.clientWidth; ro.h = host.clientHeight; ro.observe(host); round() }, 40); expose('hide', () => ({ i, step, phase, streak })) })
}

/* ───────── thisThatLevel «Этот или тот» ─────────
   Двое: один рядом, другой вдали. У каждого улика (надкушенный хачапури, пустая чашка, ключ, мяч). Вопрос называет дело —
   ученик показывает лапой на того, у кого улика, и собирает «ამან / იმან + сделал». Сцена повторяется: видно правду.
   Режим ear: улик не видно, свидетель говорит «იმან დალია» — раздай улику тому, о ком сказали. */
const DID = {
  ate: { verb: 'შეჭამა', n: 'amanAte', f: 'imanAte', ask: 'past-who:q_vin_shechama', askKa: 'ვინ შეჭამა?', ru: 'Пропал хачапури', thing: 'khach', act: 'съел' },
  drank: { verb: 'დალია', n: 'amanDrank', f: 'imanDrank', ask: 'whoCoffee', ru: 'Кто-то выпил кофе', thing: 'cup', act: 'выпил' },
  took: { verb: 'აიღო', n: 'amanTook', f: 'imanTook', ask: 'whoDid', ru: 'Пропал ключ', thing: 'key', act: 'взял' },
  broke: { verb: 'გატეხა', n: 'amanBroke', f: 'imanBroke', ask: 'whoGlass', ru: 'Разбито окно', thing: 'glass', act: 'разбил' },
}
const PROOF = { ...THINGS, khach: THINGS.khach + '<circle cx="54" cy="16" r="12" fill="#FFF7E6"/><circle cx="60" cy="30" r="8" fill="#FFF7E6"/>', cup: THINGS.cup.replace('#6A3E1C', '#F1EBDD'),
  glass: '<circle cx="30" cy="34" r="22" fill="#fff" stroke="#2A1F18" stroke-width="4"/><path d="M30 24l9 7-4 11H25l-4-11z" fill="#2A1F18"/><path d="M50 4l8 12-10 2zM58 26l5 9-9-1z" fill="#BFE4F7" stroke="#2A1F18" stroke-width="3" stroke-linejoin="round"/>' }
export const thisThatLevel: Mechanic<CaseOpts> = (kit: Kit) => (stage, o, done) => {
  const { rounds, ear, lbl } = o
  const $ = kit.$
  stage.replaceChildren(); kit.fill(stage)
  const root = $(`<div class="yd-case${ear ? ' yd-byear' : ''}"></div>`), head = headOf(kit, lbl, 'Дело')
  const spk = kit.speaker(0)
  const host = $(`<div class="yd-host yd-field"><div class="yd-art"></div><button class="yd-sus far" data-side="f" aria-label="тот, вдали"></button><button class="yd-sus near" data-side="n" aria-label="этот, рядом"></button><svg class="yd-ray" aria-hidden="true"><path/></svg><div class="yd-det">${bomboraBody('think')}</div></div>`)
  const pad = $(`<div class="yd-pad"></div>`)
  root.append(head.el, spk.el, host, pad); stage.append(root)
  const art = host.querySelector('.yd-art'), ray = host.querySelector('.yd-ray'), det = host.querySelector('.yd-det')
  const sus = { n: host.querySelector('.near'), f: host.querySelector('.far') }
  const total = rounds.length
  let i = 0, streak = 0, best = 0, busy = true, first = true, R = null, dead = false, M = null
  kit.onReset(() => { dead = true })
  const draw = () => { if (M && host.clientWidth) art.innerHTML = M.yardSvg(host.clientWidth, host.clientHeight, { lesson: kit.lessonNo() + 1, bare: true }) }
  const ro = new ResizeObserver(() => draw()); kit.onReset(() => ro.disconnect())
  const face = (s, mood, proof) => { const w = s === 'n' ? R.near : R.far; sus[s].innerHTML = `<span class="yd-body">${bust(w, mood)}</span>${proof ? `<i class="yd-proof">${svg64(PROOF[DID[R[s]].thing])}</i>` : ''}` }
  const aim = s => { host.querySelectorAll('.yd-sus').forEach(e => e.classList.toggle('aim', e.dataset.side === s)); det.className = `yd-det ${s ? 'at-' + s : ''}`
    if (!s) { ray.classList.remove('on'); return }
    const h = host.getBoundingClientRect(), a = det.getBoundingClientRect(), b = sus[s].getBoundingClientRect()
    const x0 = a.left - h.left + a.width * 0.82, y0 = a.top - h.top + a.height * 0.5, x1 = b.left - h.left + b.width * 0.5, y1 = b.top - h.top + b.height * 0.62
    ray.firstElementChild.setAttribute('d', `M${x0} ${y0}Q${(x0 + x1) / 2} ${Math.min(y0, y1) - 26} ${x1} ${y1}`); ray.classList.add('on') }

  function round() {
    if (dead) return
    kit.untip(); kit.unghost(); head.set(i, total, streak)
    R = { ...rounds[i], who: null, a: null, b: null }
    R.right = R.n === R.ask ? 'n' : 'f'; const D = DID[R.ask], key = D[R.right]; R.D = D; R.key = key
    aim(null); face('n', 'calm', !ear); face('f', 'calm', !ear)
    root.dataset.need = JSON.stringify({ side: R.right, say: T(key).ka })
    if (ear) spk.set(T(key).ka, 'кто и что сделал?', key, { hide: true })
    else spk.set(D.askKa ?? T(D.ask).ka, D.ru, D.ask)
    pad.replaceChildren()
    if (ear) {
      const row = $(`<div class="yd-row yd-evid"></div>`)
      kit.shuffle(['ate', 'drank', 'took', 'broke']).forEach(d => { const el = $(`<button class="yd-thing" data-d="${d}" aria-label="${DID[d].act}">${svg64(THINGS[DID[d].thing])}</button>`)
        kit.draggable(el, { targets: () => Object.values(sus), drop: t => { if (busy) return; R.b = d; R.who = t.dataset.side; aim(R.who); judge() }, tap: () => { if (busy) return; R.b = d; row.querySelectorAll('.yd-thing').forEach(x => x.classList.toggle('sel', x === el)); kit.fx.pick(); if (R.who) judge(); else mark() } }); row.append(el) })
      pad.append(row)
    } else {
      const other = R.ask === R.n ? R.f : R.n
      const rowA = $(`<div class="yd-row"></div>`)
      kit.shuffle(['ამან', 'იმან']).forEach(t => rowA.append(mk(t, 'a'))); const verbs = [...new Set([R.ask, other, ...['ate', 'drank', 'took', 'broke'].filter(d => d !== R.ask && d !== other)])].slice(0, 2)
      rowA.append($(`<i class="yd-sep"></i>`)); kit.shuffle(verbs).forEach(d => rowA.append(mk(DID[d].verb, 'b')))
      pad.append(rowA)
    }
    busy = false; mark()
    if (first && !lbl) { first = false; kit.later(() => { if (busy || R.who) return; kit.ghost(root.querySelector('[data-go]')); kit.tip(spk.el, ear ? 'Слушай: этот или тот? Покажи на него и дай ему улику' : 'У кого улика? Покажи на него и скажи', 'below') }, 700) }
  }
  function mk(t, side) { const el = tile(kit, t); el.dataset.side = side
    const p = () => { if (busy) return; kit.untip(); kit.unghost(); if (!R.who) { kit.tip(host, 'Сначала покажи на кого-нибудь лапой', 'above'); return } R[side] = t; pad.querySelectorAll(`[data-side="${side}"]`).forEach(x => x.classList.toggle('sel', x === el)); kit.fx.pick(); if (R.a && R.b) judge(); else mark() }
    kit.draggable(el, { targets: () => [host], drop: p, tap: p }); return el }
  for (const s of ['n', 'f']) sus[s].onclick = () => {
    if (busy) return
    kit.untip(); kit.unghost(); R.who = s; aim(s); kit.tone(s === 'n' ? 330 : 520, 0.1, 'triangle', 0.07)
    if (ear) { if (R.b) judge(); else mark(); return }
    if (s !== R.right) { miss(); face(s, 'grump', true); kit.shake(sus[s]); kit.tip(spk.el, `«Не я!» Тут другая улика. Ищем, кто ${R.D.act}`, 'below'); R.who = null; kit.later(() => { if (!dead && !R.who) aim(null) }, 900) }
    mark()
  }
  const miss = () => { streak = 0; head.set(i, total, streak); kit.fx.bad() }
  function mark() {
    clearGo(root); if (busy) return
    if (R.who !== R.right) return go(sus[R.right])
    if (ear) return go(pad.querySelector(`[data-d="${R.ask}"]`))
    const w = R.right === 'n' ? 'ამან' : 'იმან'
    go(pad.querySelector(`[data-side="${R.a !== w ? 'a' : 'b'}"][data-w="${R.a !== w ? w : R.D.verb}"]`))
  }
  async function judge() {
    busy = true; clearGo(root)
    const w = R.right === 'n' ? 'ამან' : 'იმან', t = T(R.key)
    const okWho = R.who === R.right, okB = ear ? R.b === R.ask : R.b === R.D.verb, okA = ear || R.a === w
    if (okWho && okB && okA) return success()
    miss()
    if (ear) {
      spk.reveal(t.ka); spk.ru(t.ru); face(R.who, 'grump')
      kit.tip(spk.el, `<b lang="ka">${t.ka}</b> — ${t.ru}. ${okWho ? 'Улика не та' : `<b lang="ka">${w}</b> — ${R.right === 'n' ? 'этот, рядом' : 'тот, вдали'}`}`, 'below'); kit.say(R.key); R.who = null; R.b = null
    } else if (!okA) {
      // сказал «этот» вместо «тот»: лапа Бомборы сама поворачивается на другого, и тот обижается
      const s = R.a === 'ამან' ? 'n' : 'f'; aim(s); face(s, 'shock', true)
      kit.tip(spk.el, `<b lang="ka">${R.a}</b> — ${s === 'n' ? 'этот, рядом' : 'тот, вдали'}. Все обернулись не туда!`, 'below'); kit.tone(400, 0.2, 'sawtooth', 0.04, 200); R.a = null
    } else { kit.tip(spk.el, `<b lang="ka">${R.b}</b> — «${Object.values(DID).find(d => d.verb === R.b).act}». Улика говорит: ${R.D.act}`, 'below'); R.b = null }
    await kit.wait(1500); if (dead) return
    face('n', 'calm', !ear); face('f', 'calm', !ear); aim(R.who)
    pad.querySelectorAll('.sel').forEach(x => { if ((x.dataset.side === 'a' && !R.a) || (x.dataset.side === 'b' && !R.b) || (ear && !R.b)) x.classList.remove('sel') })
    busy = false; mark()
  }
  async function success() {
    streak++; best = Math.max(best, streak); i++; head.set(i, total, streak); kit.fx.ok()
    const t = T(R.key), s = R.right
    spk.set(t.ka, t.ru, R.key); aim(s)
    // повтор: как всё было
    face(s, 'shock', true); await kit.wait(500); if (dead) return
    face(s, 'happy', true); sus[s].classList.add('replay', 'r-' + R.ask); kit.tone(R.ask === 'broke' ? 1400 : 300, 0.12, R.ask === 'broke' ? 'square' : 'triangle', 0.06, R.ask === 'broke' ? 500 : 420)
    if (R.ask === 'broke') { const c = $(`<i class="yd-crash">${svg64(THINGS.glass)}</i>`); host.append(c); kit.later(() => c.remove(), 1300) }
    await kit.wait(1300); if (dead) return
    sus[s].classList.remove('replay', 'r-' + R.ask)
    if (i < total) return round()
    if (!lbl) { host.append($(`<div class="yd-reward"><b>Все дела раскрыты</b><small>Дел: ${total} · серия ×${best}</small></div>`)); kit.fx.win(); kit.confetti(); await kit.wait(1600) } else await kit.wait(200)
    if (dead) return
    host.style.height = `${host.offsetHeight}px`; kit.unfill(stage); done()
  }
  scene().then(m => { if (dead || !host.isConnected) return; M = m; kit.later(() => { if (dead) return; draw(); ro.observe(host); round() }, 40); expose('case', () => ({ i, streak })) })
}

export const MECHANICS: ModuleMechanics = { callLevel, hideLevel, thisThatLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
const pick = list => list[Math.floor(Math.random() * list.length)]
export const RECALL: Record<string, (kit: Kit) => Part> = {
  callOne: kit => Object.assign((stage, lbl, done) => callLevel(kit)(stage, { rounds: [pick(['doctor', 'neighbor', 'friend'])], pool: ['doctor', 'neighbor', 'friend', 'teacher'], lbl }, done), { mech: 'callLevel' }),
  hideOne: kit => Object.assign((stage, lbl, done) => hideLevel(kit)(stage, { rounds: [pick([{ find: 'tableUnder', among: ['tableUnder', 'tableOver', 'doorOver'] }, { find: 'trees', among: ['trees', 'treeUnder', 'carUnder'] }])], lbl }, done), { mech: 'hideLevel' }),
  caseOne: kit => Object.assign((stage, lbl, done) => thisThatLevel(kit)(stage, { rounds: [pick([{ near: 'boy', far: 'grandma', n: 'ate', f: 'drank', ask: 'ate' }, { near: 'girl', far: 'man', n: 'took', f: 'drank', ask: 'drank' }])], lbl }, done), { mech: 'thisThatLevel' }),
}
