// @ts-nocheck
// bakeryLevel — «Пекарня» (план B2, шаг 2, раздел 2.3). По ленте едут подносы под одинаковыми колпаками: что внутри, говорит
// только бирка. Ученик смахивает поднос на станцию (или жмёт станцию — уедет крайний). Один и тот же хачапури проходит путь:
// замешано → печь → испечено → упаковка → упаковано → прилавок. Ошибся — уголь, а кот рисует им автопортрет на стене;
// сырое тесто уходит из печи на своих ногах. Серия 5 — печь поёт, золотые подносы за два. rush — две ленты и разгон.
import type { Kit, Lbl } from '../../lessonkit/types'
import { catBody } from '../../lessonkit/puppets'
import { TAGS, lineOf, type Station } from './data'
import { RED, SUN, s, at, catG, bomG, man, blob, ball, khach, loaf, parcel, coal, portrait, oven, shelf, table, spark, zzz } from './art'

export interface BakeryOpts {
  stations: Station[]
  /** Сколько подносов развезти с первого раза. */
  trays: number
  level?: number
  belts?: 1 | 2
  rush?: boolean
  /** Покупатель спрашивает «готов?» — отвечаешь по бирке. */
  orders?: boolean
  /** Бирки голосом. */
  ear?: boolean
  ru?: boolean
  hint?: boolean
  /** Под одним из колпаков кот. */
  cat?: boolean
  lbl?: Lbl
}
const ST = {
  table: ['Месить', `${bomG(50, 96, 0.27, 'happy')}<rect x="4" y="66" width="92" height="28" fill="#C98B4A" ${s(3)}/>${ball(50, 62, 0.62)}`], oven: ['В печь', oven(50, 94, 0.8)],
  pack: ['Упаковать', `<path d="M16 48 h68 v44 h-68z" fill="#D9A86C" ${s(3)}/><path d="M16 48 L4 30 H36 L50 48 L64 30 H96 L84 48" fill="#E6BE8A" ${s(3)}/><path d="M22 70 h56" stroke="${RED}" stroke-width="7"/><circle cx="74" cy="22" r="11" fill="none" stroke="${RED}" stroke-width="7"/>`],
  counter: ['Продать', `${at(50, 92, 0.86, man('w', { arms: [[-26, -52, -14, -44], [26, -52, 14, -44]] }))}<rect x="4" y="68" width="92" height="26" fill="#4E9BD9" ${s(3)}/><path d="M12 68 v26 M34 68 v26 M56 68 v26 M78 68 v26" stroke="#fff" stroke-width="6" opacity=".7"/>`],
  door: ['На дверь', `<rect x="24" y="10" width="52" height="84" fill="#3F8F7A" ${s(3)}/><path d="M50 26 L36 40 M50 26 L64 40" ${s(2)}/><rect x="30" y="40" width="40" height="22" rx="3" fill="${RED}" ${s(2.4)}/><path d="M37 51 h26" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="67" cy="74" r="3" fill="${SUN}" ${s(1.4)}/>`],
}
const IN = { raw: () => blob(0, 0, 0.9), dough: () => ball(0, 2, 0.95), baked: () => khach(0, 0, 0.95), packed: () => parcel(0, 0, 0.95), gift: () => parcel(0, 0, 0.95, '#8FC7E8'), empty: () => `<ellipse rx="24" ry="5" cy="8" fill="#fff" ${s(2)}/><circle cx="-6" cy="6" r="1.6" fill="#E8A24A"/><circle cx="5" cy="8" r="1.8" fill="#E8A24A"/>`, cat: () => catG(0, 16, 0.24, 'happy') }
const NEXT = { table: 'dough', oven: 'baked', pack: 'packed' }
const dome = (gold) => `<svg class="dm" viewBox="0 0 120 74" aria-hidden="true"><ellipse cx="60" cy="64" rx="54" ry="8" fill="${gold ? '#F5B820' : '#B9C2CE'}" ${s(2.6)}/><path d="M16 60 Q16 14 60 14 Q104 14 104 60z" fill="${gold ? '#FFD95E' : '#DCE3EA'}" ${s(2.8)}/><path d="M28 50 Q32 28 52 23" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="10" r="6" fill="${gold ? '#F5B820' : '#B9C2CE'}" ${s(2.4)}/></svg>`

/** Чем кончилась ошибка: [картинка 320×170, подпись]. */
function oops(st, inn) {
  const S = (g, bg) => `<svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="170" fill="${bg}"/><rect y="142" width="320" height="28" fill="#C98B4A"/><path d="M0 142 H320" ${s(2.4)}/>${g}</svg>`
  const food = IN[inn]()
  if (st === 'oven') {
    if (inn === 'cat') return [S(`${oven(170, 150, 1.25)}${catG(170, 58, 0.42, 'happy')}${zzz(214, 24, 1.4)}`, '#F3D9CB'), 'Кот не печётся. Кот греется сверху']
    if (inn === 'raw') return [S(`${oven(92, 150, 1.25)}<g class="sg-stroll">${blob(214, 122, 1.4, { legs: true })}</g>${catG(290, 164, 0.34, 'surprised')}`, '#F3D9CB'), 'Рано! Тесто вышло из печи и ушло гулять']
    if (inn === 'empty') return [S(`${oven(110, 150, 1.25)}${bomG(230, 164, 0.46, 'think')}`, '#F3D9CB'), 'Бомбора полчаса пёк пустую тарелку']
    return [S(`${oven(80, 150, 1.2)}${coal(176, 124, 1.3)}<g class="sg-hop">${portrait(262, 46, 1.3)}</g>${catG(262, 164, 0.44, 'cheer')}`, '#F3D9CB'), 'Второй раз в печь — и вышел уголь. Кот рисует им себя']
  }
  if (st === 'table') {
    if (inn === 'cat') return [S(`${table(150, 100, 200, 44)}<g class="sg-knead">${bomG(80, 164, 0.46, 'cheer')}</g>${catG(178, 98, 0.44, 'surprised')}<g fill="#fff" ${s(1.6)}><circle cx="160" cy="48" r="7"/><circle cx="196" cy="60" r="8"/><circle cx="170" cy="76" r="6"/></g>`, '#FFE9C9'), 'Кот был серый, стал мучной']
    const paper = inn === 'packed' || inn === 'gift'
    return [S(`<g class="sg-knead">${bomG(150, 166, 0.56, 'cheer')}</g><rect x="50" y="116" width="220" height="50" fill="#C98B4A" ${s(3)}/>${inn === 'empty' ? '' : `<g transform="translate(150 110) scale(1.5 .6)">${food}</g>`}<path d="M96 96 l-14 -8 M206 96 l14 -8" ${s(3)}/>${catG(292, 164, 0.32, 'think')}`, '#FFE9C9'), paper ? 'Замесил прямо с бумагой и бантом' : inn === 'empty' ? 'Месит воздух. Воздух поддаётся' : inn === 'baked' ? 'Готовый хачапури замесили. Теперь это блин' : 'Второй раз месить незачем: тесто устало']
  }
  if (st === 'pack') {
    if (inn === 'cat') return [S(`${catG(160, 156, 0.78, 'happy')}<g transform="translate(160 92) scale(1.4)"><path d="M0 0 q-20 -18 -22 -4 q2 10 22 4 q20 6 22 -4 q-2 -14 -22 4z" fill="${RED}" ${s(2)}/></g>${spark(80, 50, 2)}${spark(244, 60, 1.6)}`, '#E6EEDD'), 'Кот упакован. Бант ему идёт']
    if (inn === 'empty') return [S(`${parcel(160, 104, 2)}${bomG(56, 164, 0.44, 'cheer')}`, '#E6EEDD'), 'Красиво упаковали ничего']
    if (inn === 'packed' || inn === 'gift') return [S(`${parcel(160, 96, 2.6)}<g transform="translate(160 40)">${parcel(0, 0, 0.8, '#fff')}</g>${catG(282, 164, 0.34, 'think')}`, '#E6EEDD'), 'Коробка в коробке. Внутри ещё коробка']
    return [S(`<path d="M50 92 h84 v52 h-84z" fill="#D9A86C" ${s(3)}/><path d="M50 92 l-16 -20 h38 M134 92 l16 -20 h-38" fill="#E6BE8A" ${s(3)}/><g class="sg-stroll">${blob(214, 122, 1.3, { legs: true })}</g><path d="M190 100 q26 -30 52 0" fill="none" stroke="${RED}" stroke-width="6"/>`, '#E6EEDD'), 'Сырое тесто вышло из коробки. С бантом']
  }
  if (st === 'counter') {
    if (inn === 'cat') return [S(`${at(96, 158, 1.3, man('w', { face: 'wow' }))}<rect y="118" width="320" height="52" fill="#4E9BD9" ${s(3)}/>${catG(210, 118, 0.56, 'happy')}`, '#D6EAFB'), 'Просила хачапури, а дали кота. Берёт обоих']
    if (inn === 'baked') return [S(`${at(160, 150, 1.4, man('gp', { face: 'wow', arms: [[-34, -70, -30, -92], [34, -70, 30, -92]] }))}<g class="sg-hop">${khach(160, 14, 0.9)}</g><path d="M116 26 q-6 -8 0 -14 M204 26 q-6 -8 0 -14" fill="none" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>`, '#D6EAFB'), 'Без упаковки горячо! Покупатель жонглирует']
    if (inn === 'empty') return [S(`${at(110, 158, 1.3, man('gm', { face: 'sad' }))}<rect y="118" width="320" height="52" fill="#4E9BD9" ${s(3)}/>${at(200, 108, 1.6, IN.empty())}`, '#D6EAFB'), 'На тарелке крошка. Одна']
    return [S(`${at(96, 158, 1.3, man('m', { face: 'wow' }))}<rect y="118" width="320" height="52" fill="#4E9BD9" ${s(3)}/><g class="sg-shiver">${blob(206, 98, 1.7)}</g>`, '#D6EAFB'), 'Покупатель смотрит на тесто. Тесто — на покупателя']
  }
  return [S(`<rect x="44" y="6" width="92" height="136" fill="#3F8F7A" ${s(3)}/>${at(90, 66, 1.25, food)}${at(204, 158, 1.1, `<g transform="scale(-1 1)">${man('gp', { face: 'sad' })}</g>`)}${at(246, 158, 1.1, man('w', { face: 'sad' }))}${catG(292, 164, 0.32, 'cheer')}`, '#CFEAF8'), 'Повесили на дверь. Кот одобряет, очередь уходит']
}

export const bakeryLevel = (kit: Kit) => (stage: HTMLElement, o: BakeryOpts, next: () => void) => {
  const done = () => { stage.classList.remove('sg-bk', 'party'); next() }
  const { $, fx, later, tip, untip, ghost, unghost, haptic } = kit
  let alive = true, raf = 0
  kit.onReset(() => { alive = false; cancelAnimationFrame(raf); (window as any).__bakery = null })
  kit.fill(stage); stage.classList.add('sg-bk')
  const head = $('<div class="sg-bhead"><div class="round sg-head"></div><div class="sg-shelf" aria-hidden="true"></div></div>'), wall = $('<div class="sg-floor"><div class="arts" aria-hidden="true"></div></div>'), row = $('<div class="sg-stations"></div>'), over = $('<div class="sg-over" hidden></div>')
  stage.replaceChildren(head, wall, row, over)
  const txt = head.querySelector('.sg-head'), shelfEl = head.querySelector('.sg-shelf'), arts = wall.querySelector('.arts')
  arts.insertAdjacentHTML('beforebegin', `<svg class="room" viewBox="0 0 400 230" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 0 h400 v18 h-400z" fill="#D9A25E"/><path d="M96 18 v26 M304 18 v26" ${s(3)}/><path d="M74 62 q22 -40 44 0z M282 62 q22 -40 44 0z" fill="${RED}" ${s(2.6)}/><path d="M80 64 L40 190 H152 L112 64z M288 64 L248 190 H360 L320 64z" fill="#FFF3B0" opacity=".45"/><rect x="164" y="54" width="72" height="62" fill="#BFE3F6" ${s(3)}/><path d="M200 54 v62 M164 85 h72" ${s(2.4)}/><path d="M158 118 h84" ${s(6)}/><path d="M0 188 h400 v42 h-400z" fill="#EBC79A"/><path d="M0 188 h400" ${s(2)} opacity=".4"/></svg>`)
  const nB = o.belts ?? 1, lvl = o.level ?? 14
  const belts = Array.from({ length: nB }, (_, i) => { const b = $(`<div class="sg-belt b${i}"><div class="band"></div></div>`); wall.append(b); return b })
  const still = kit.reduced(), quick = () => ((window as any).__fast ? 3 : 1)
  const pool = TAGS.filter((x) => x.lvl <= lvl && o.stations.includes(x.st) && (x.in !== 'cat' || o.cat))
  let trays = [], q = [], score = 0, streak = 0, miss = 0, made = 0, pause = false, gold = 0, last = performance.now(), first = !!o.hint, active = null, sent = 0, doodles = 0, wantOrder = 0, catLeft = o.cat ? 1 : 0, lastKey = '', over2 = false
  row.className = `sg-stations n${o.stations.length}`
  row.innerHTML = o.stations.map((k) => `<button class="sg-st" data-st="${k}"><svg viewBox="0 0 100 98" aria-hidden="true">${ST[k][1]}</svg><span>${ST[k][0]}</span></button>`).join('')
  row.querySelectorAll('.sg-st').forEach((b) => { b.onclick = () => active && send(active, b.dataset.st) })
  const stEl = (k) => row.querySelector(`[data-st="${k}"]`)
  const setHead = () => {
    txt.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Развезли: <b>${Math.min(score, o.trays)}</b> из ${o.trays}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}`
    shelfEl.innerHTML = Array.from({ length: o.trays }, (_, i) => `<i class="${i < score ? 'on' : ''}"></i>`).join('')
  }
  /** Следующая бирка: сначала продолжение того же хачапури, иначе — станция, которой давно не было. */
  function pick(inn) {
    const seen = {}; trays.concat(q).forEach((x) => { seen[x.tag.st] = (seen[x.tag.st] ?? 0) + 1 })
    let c = pool.filter((x) => (inn ? x.in === inn : true) && x.key !== lastKey && !trays.some((y) => y.tag.key === x.key) && !q.some((y) => y.tag.key === x.key) && x.in !== 'cat')
    if (catLeft && made > 3) { catLeft = 0; return pool.find((x) => x.in === 'cat') }
    if (!c.length) c = pool.filter((x) => x.key !== lastKey && x.in !== 'cat')
    c = kit.shuffle(c); if (!inn) c.sort((a, b) => (seen[a.st] ?? 0) - (seen[b.st] ?? 0))
    return c[0]
  }
  const tagHtml = (x) => { const l = lineOf(x.tag.key); return o.ear && !x.open ? `<span class="tg earb">${kit.EAR}</span>` : `<span class="tg"><b lang="ka" class="${l.ka.length > 18 ? 'sm' : ''}">${l.ka}</b>${o.ru || x.open ? `<small>${l.ru}</small>` : ''}</span>` }
  const TW = () => Math.min(142, wall.clientWidth * 0.42)
  function spawn(b) {
    const back = q.shift(), tag = back?.tag ?? pick(), open = back?.open
    if (!tag) return
    lastKey = tag.key; made++
    const x = { tag, open, b, id: made, gold: gold > 0, el: $(`<button class="sg-tray${gold > 0 ? ' gold' : ''}${tag.in === 'cat' ? ' alive' : ''}" aria-label="Поднос"></button>`), dead: false }
    x.el.innerHTML = tagHtml(x) + `<span class="plate"><svg class="food" viewBox="-40 -40 80 64" aria-hidden="true">${IN[tag.in]()}</svg>${dome(gold > 0)}</span>`
    const w = wall.clientWidth, tw = TW(); x.x = b ? -tw : w; x.el.style.width = `${tw}px`
    kit.draggable(x.el, { targets: () => [...row.querySelectorAll('.sg-st')], drop: (t) => send(x, t.closest('.sg-st').dataset.st), tap: () => { kit.say(tag.key); if (!o.ear) return; x.heard = true } })
    belts[b].append(x.el); trays.push(x)
  }
  const speed = () => (still ? 0 : (o.rush ? 24 + Math.min(26, sent * 1.8) : 46) * quick())
  function tick(now) {
    if (!alive) return
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    if (pause) return
    if (gold > 0) { gold -= dt * quick(); if (gold <= 0) { stage.classList.remove('party'); txt.parentElement.classList.remove('hot') } }
    const w = wall.clientWidth, tw = TW(), v = speed()
    for (let b = 0; b < nB; b++) {
      const line = trays.filter((x) => x.b === b && !x.dead).sort((p, r) => (b ? r.x - p.x : p.x - r.x)), dir = b ? 1 : -1
      // спокойный режим: крайний поднос останавливается и ждёт; в час пик — уезжает к коту
      line.forEach((x, i) => {
        const stop = b ? w - tw - 8 - i * (tw + 10) : 8 + i * (tw + 10)
        if (still) x.x = stop
        else if (o.rush) x.x += dir * dt * (x.in || (x.in = b ? x.x >= 4 : x.x <= w - tw - 4) ? v : 300 * quick())
        else x.x = b ? Math.min(stop, x.x + 210 * quick() * dt) : Math.max(stop, x.x - 210 * quick() * dt)
        // въезжающий поднос не наезжает на соседа
        if (o.rush && i) { const p = line[i - 1]; x.x = b ? Math.min(x.x, p.x - tw - 6) : Math.max(x.x, p.x + tw + 6) }
        x.el.style.transform = `translate3d(${x.x.toFixed(1)}px,0,0)`
        if (o.rush && (b ? x.x > w - tw * 0.35 : x.x < -tw * 0.65)) lost(x)
      })
      if (!still && !(line.length && !o.rush && line.every((x, i) => Math.abs(x.x - (8 + i * (tw + 10))) < 1))) belts[b].style.setProperty('--run', `${((now * v * dir) / 1000) % 40}px`)
      const tail = line[line.length - 1], room = !tail || (b ? tail.x > 14 : tail.x < w - tw - 14)
      if (room && line.length < 3 && !over2) spawn(b)
    }
    front()
  }
  /** Крайний поднос — тот, что уедет первым: на него действует нажатие на станцию. */
  function front() {
    const w = wall.clientWidth, tw = TW()
    const a = trays.filter((x) => !x.dead && x.x > -tw * 0.4 && x.x < w - tw * (x.b ? 0.6 : 0.94) && !(x.b && x.x < -tw * 0.06)).sort((p, r) => (p.b ? w - tw - p.x : p.x) - (r.b ? w - tw - r.x : r.x))[0] ?? null
    if (a === active) return
    active?.el.classList.remove('act'); active = a
    row.querySelectorAll('[data-go]').forEach((x) => x.removeAttribute('data-go'))
    ;(window as any).__bakery = { tray: a?.tag.key, station: a?.tag.st, streak }
    if (!a) return
    a.el.classList.add('act'); stEl(a.tag.st)?.setAttribute('data-go', '1')
    if (o.ear && !a.heard) { a.heard = true; kit.say(a.tag.key) }
    if (first) { first = false; later(() => alive && active && ghost(active.el, stEl(active.tag.st)), 600) }
  }
  function lost(x) {
    x.dead = true; x.el.remove(); trays = trays.filter((y) => y !== x); q.push({ tag: x.tag, open: x.open }); streak = 0; setHead()
    if (active === x) active = null
    kit.tone(500, 0.3, 'triangle', 0.05, 160); haptic('soft')
    const c = $(`<div class="sg-paw b${x.b}">${catBody('surprised')}</div>`); wall.append(c); later(() => c.remove(), 900)
  }
  function remove(x) { x.dead = true; trays = trays.filter((y) => y !== x); if (active === x) { active = null; row.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go')) } }
  async function send(x, st) {
    if (pause || x.dead) return
    unghost(); untip(); haptic('tap'); remove(x)
    const el = stEl(st), a = x.el.getBoundingClientRect(), b = el.getBoundingClientRect(), ok = x.tag.st === st
    x.el.classList.remove('act'); x.el.classList.add('go')
    x.el.animate?.([{ transform: `translate3d(${x.x}px,0,0)` }, { transform: `translate3d(${x.x + b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top}px,0) scale(.5)` }], { duration: still ? 1 : 260, easing: 'ease-in', fill: 'forwards' })
    kit.tone(ok ? 620 : 300, 0.08, 'triangle', 0.05, ok ? 900 : 180)
    if (!ok) { pause = true; miss++; streak = 0; gold = 0; stage.classList.remove('party'); setHead() }
    await kit.wait(270); if (!alive) return
    x.el.remove()
    if (!ok) { await wrong(x, st); return }
    sent++; kit.say(x.tag.key)
    const counts = !x.open || o.ru || miss > 6
    if (counts) { score += x.gold ? 2 : 1; streak++ }
    fx.ok(); haptic('good'); setHead()
    el.classList.remove('yum'); void el.offsetWidth; el.classList.add('yum')
    const pop = $(`<div class="sg-pop"><svg viewBox="-40 -40 80 64" aria-hidden="true">${st === 'oven' ? khach(0, 0, 1) : st === 'pack' ? parcel(0, 0, 1) : IN[x.tag.in]()}</svg></div>`); el.append(pop); later(() => pop.remove(), 700)
    if (x.tag.in === 'cat') { kit.burst(el, 8); tip(el, 'Кот счастлив и свободен', 'above'); later(untip, 1200) }
    // тот же хачапури вернётся в новом виде
    if (NEXT[st] && o.stations.length > 2) { const t = pick(NEXT[st]); if (t && q.length < 2) q.push({ tag: t }) }
    if (streak === 5) { party(); }
    if (score >= o.trays) { over2 = true; pause = true; await fin(); return }
    wantOrder++
    if (o.orders && wantOrder % 3 === 0) { await order() }
  }
  function party() {
    gold = 6; stage.classList.add('party'); trays.forEach((x) => { x.gold = true; x.el.classList.add('gold'); x.el.querySelector('.dm').outerHTML = dome(true) })
    ;[523, 659, 784, 1047, 784, 1047].forEach((f, i) => later(() => kit.tone(f, 0.18, 'sine', 0.05), i * 120)); kit.burst(txt, 12); txt.parentElement.classList.add('hot')
  }
  /** Игра на паузе: под карточкой ничего не подсвечено, после неё ближний поднос выбирается заново. */
  const hush = () => { active?.el.classList.remove('act'); active = null; row.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go')) }
  const press = (b) => new Promise((ok) => { b.onclick = () => { b.onclick = null; fx.tick(); ok() } })
  async function wrong(x, st) {
    const [pic, cap] = oops(st, x.tag.in), l = lineOf(x.tag.key)
    hush(); fx.bad(); haptic('bad')
    if (st === 'oven' && ['baked', 'packed', 'gift'].includes(x.tag.in)) { doodles++; if (doodles < 6) arts.insertAdjacentHTML('beforeend', `<svg viewBox="-26 -28 52 56">${portrait(0, 0, 1)}</svg>`) }
    over.hidden = false; over.className = 'sg-over in'
    over.innerHTML = `<div class="pic">${pic}</div><div class="cap"><b lang="ka">${l.ka}</b><span>${l.ru}</span><em>${cap}</em></div><button class="sg-go" data-go="1">Дальше</button>`
    later(() => alive && !over.hidden && kit.say(x.tag.key), 400)
    await press(over.querySelector('.sg-go')); if (!alive) return
    over.hidden = true; q.unshift({ tag: x.tag, open: true }); last = performance.now(); pause = false
  }
  /** «Хачапури готов?» — ответ по бирке ближнего подноса; соврал — покупатель поднимает колпак. */
  async function order() {
    pause = true; hush()
    const t = kit.shuffle(TAGS.filter((x) => x.ask && x.lvl <= lvl && !(x.key === 't_dough')))[0], yes = t.in === 'baked' || t.in === 'packed'
    const l = lineOf(t.key), qn = lineOf('q_kh'), as = [['a_yes', true], ['t_notyet', false]]
    over.hidden = false; over.className = 'sg-over in ask'
    const draw = (lift) => `<div class="pic"><svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="170" fill="#D6EAFB"/>${at(80, 160, 1.4, man('gp', { face: lift ? 'wow' : 'happy' }))}<rect y="126" width="320" height="44" fill="#4E9BD9" ${s(3)}/><g transform="translate(214 104) scale(1.5)">${IN[t.in]()}</g><g transform="translate(${lift ? 262 : 124} ${lift ? -6 : 18}) rotate(${lift ? 24 : 0}) scale(1.5)">${dome(false).replace(/^<svg[^>]*>/, '').replace('</svg>', '')}</g></svg><span class="tg"><b lang="ka">${l.ka}</b></span></div>`
    over.innerHTML = `${draw(false)}<button class="sg-q">${kit.EAR}<b lang="ka">${qn.ka}</b></button><div class="ans">${as.map(([k, v]) => { const p = lineOf(k); return `<button class="sg-a" data-v="${v}"${v === yes ? ' data-go="1"' : ''}><b lang="ka">${p.ka}</b>${o.ru ? `<small>${p.ru}</small>` : ''}</button>` }).join('')}</div>`
    kit.say('q_kh'); over.querySelector('.sg-q').onclick = () => kit.say('q_kh')
    const v = await new Promise((ok) => over.querySelectorAll('.sg-a').forEach((b) => { b.onclick = () => ok(b.dataset.v === 'true') }))
    if (!alive) return
    kit.say(v ? 'a_yes' : 't_notyet')
    const right = v === yes; if (right) { fx.ok(); haptic('good') } else { fx.bad(); haptic('bad') }
    over.innerHTML = `${draw(true)}<div class="cap"><b lang="ka">${l.ka}</b><span>${l.ru}</span><em>${right ? (yes ? 'Правда готов! Чаевые — кусочек корочки' : 'Честно. Покупатель подождёт') : yes ? 'А он готов! Покупатель нашёл его сам' : 'Под колпаком тесто. И оно смотрит'}</em></div><button class="sg-go" data-go="1">Дальше</button>`
    if (right) kit.burst(over, 8)
    await press(over.querySelector('.sg-go')); if (!alive) return
    over.hidden = true; last = performance.now(); pause = false
  }
  async function fin() {
    (window as any).__bakery = null; cancelAnimationFrame(raf)
    over.hidden = false; over.className = 'sg-over in win'
    over.innerHTML = `<div class="pic"><svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="190" fill="#FFE9C4"/>${shelf(20, 52, 280)}${shelf(20, 102, 280)}${[44, 92, 140, 188, 236, 280].map((x, i) => (i % 2 ? loaf(x, 44, 0.8) : khach(x, 40, 0.75)) + (i < 5 ? parcel(x + 10, 88, 0.8, i % 2 ? '#8FC7E8' : '#D9A86C') : '')).join('')}<rect y="166" width="320" height="24" fill="#C98B4A"/><path d="M0 166 H320" ${s(2.4)}/><g class="sg-hop">${bomG(120, 186, 0.36, 'cheer')}</g>${catG(210, 186, 0.36, 'cheer', 'sg-hop')}${doodles ? portrait(276, 142, 0.8) : ''}</svg></div><div class="cap"><em>${doodles ? `Полка полная! И выставка кота: ${doodles}` : miss ? 'Полка полная, пахнет на всю улицу' : 'Ни одного уголька! Коту нечем рисовать'}</em></div>`
    fx.level(); kit.burst(over, 14); await kit.wait(1500); if (alive) done()
  }
  setHead(); raf = requestAnimationFrame((n) => { last = n; tick(n) })
}

