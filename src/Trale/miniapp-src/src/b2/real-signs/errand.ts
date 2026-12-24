// @ts-nocheck
// errandLevel — «Дела в городе» (план B2, шаг 2, раздел 2.3). Улица с лавками, у Бомборы список дел и кот, который ждёт дома.
// Каждая дверь стоит полчаса. Значок лавки говорит только, что тут продают; пустят ли — знает одна табличка, поэтому у
// каждого дела есть двойник. Сунулся не туда — смотришь изнутри, чем это кончилось. Кот не дождался — второй заход, таблички
// другие. Сложнее: перерыв по часам, ветер путает таблички, столик в кафе, таблички только на слух. owner — см. owner.ts.
import type { Kit, Lbl } from '../../lessonkit/types'
import { bomboraBody, bomboraRig, catBody } from '../../lessonkit/puppets'
import { ERRAND, lineOf, type Kind } from './data'
import { makeStreet, isOpen, nextDoor, swapSigns } from './street'
import { GAGS, LATE, HOME } from './gags'
import { s, KIND, ITEM, clockFace, chair, table, catG } from './art'
import { ownerLevel } from './owner'

export interface ErrandOpts {
  errands?: number
  doors?: number
  /** Урок, до которого открыты таблички (по умолчанию — все). */
  level?: number
  /** Сколько дней подряд. */
  days?: number
  clock?: 'break' | 'evening'
  /** Сколько раз ветер перепутает таблички. */
  wind?: number
  /** В кафе надо ещё выбрать столик. */
  tables?: boolean
  /** Таблички на слух: текст виден, только когда послушал. */
  ear?: boolean
  ru?: boolean
  hint?: boolean
  must?: string[]
  skip?: string[]
  slack?: number
  /** Режим «Хозяин»: столько случаев в пекарне. */
  owner?: number
  lbl?: Lbl
}
const WALLS = ['#F1C98F', '#E6B7A9', '#BFD9C4', '#C7C3E6', '#F5DB8E', '#A9CFE0', '#E8C1D4'], AWN = ['#E0573A', '#3F8F7A', '#4E79A8', '#B9518A', '#C98B2A', '#5E7F6B']
const hhmm = (t) => `${Math.floor(t)}:${t % 1 ? '30' : '00'}`
const TABLES = [['free', 'free'], ['busy', 'busy'], ['booked', 's_tablex']]

const roof = (i, kind) => `<svg class="roof" viewBox="0 0 150 92" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M4 92 V44 q0 -6 6 -6 h130 q6 0 6 6 v48z" fill="${WALLS[i % 7]}"/><path d="M4 92 V44 M146 92 V44" ${s(3)}/>${i % 3 === 0 ? `<path d="M0 44 L20 20 H130 L150 44z" fill="#C9503A" ${s(3)}/>` : i % 3 === 1 ? `<path d="M2 44 h146 v-10 h-14 v-8 h-14 v8 h-90 v-8 h-14 v8 h-14z" fill="#B98A5E" ${s(3)}/>` : `<path d="M2 44 Q75 -6 148 44z" fill="#4E79A8" ${s(3)}/>`}<circle cx="75" cy="38" r="26" fill="#FFFDF6" ${s(3)}/><g transform="translate(75 38)">${KIND[kind]}</g><path d="M8 72 h134 l6 18 H2z" fill="${AWN[i % 6]}" ${s(2.6)}/><path d="M34 72 l-3 18 M62 72 l-1 18 M90 72 l1 18 M116 72 l3 18" stroke="#fff" stroke-width="7" opacity=".85"/></svg>`
const porch = (i) => `<svg class="porch" viewBox="0 0 150 92" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect x="14" y="8" width="52" height="46" rx="3" fill="#8FC7E8" ${s(2.6)}/><path d="M20 26 l14 -14 M20 40 l28 -28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>${i % 2 ? `<path d="M10 58 h60 v8 h-60z" fill="#B9773A" ${s(2.2)}/><circle cx="24" cy="54" r="5" fill="#F76C8A" ${s(1.6)}/><circle cx="40" cy="53" r="5" fill="#FFD23F" ${s(1.6)}/><circle cx="55" cy="54" r="5" fill="#F76C8A" ${s(1.6)}/>` : `<path d="M10 56 h60" ${s(4)}/>`}<rect x="82" y="0" width="50" height="92" fill="#3A2A20" ${s(2.6)}/><g class="leaf"><rect x="82" y="0" width="50" height="92" fill="${AWN[(i + 2) % 6]}" ${s(2.6)}/><rect x="90" y="8" width="34" height="30" fill="#DFF1FF" ${s(2)}/><circle cx="123" cy="54" r="3.4" fill="#FFD23F" ${s(1.4)}/></g></svg>`
const home = `<svg viewBox="0 0 110 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-4 200 V70 H92 V200z" fill="#F7D9A0" ${s(3)}/><path d="M-12 72 L44 22 L102 72z" fill="#E0573A" ${s(3)}/><rect x="16" y="92" width="58" height="50" fill="#FFF3B0" ${s(3)}/>${catG(45, 142, 0.3, 'happy')}<path d="M10 143 h70" ${s(5)}/><rect x="28" y="160" width="34" height="44" fill="#9A6434" ${s(2.6)}/></svg>`

/** Холмы и дома на той стороне: улица не висит в пустом небе. */
const hills = (n) => { const w = 130 + n * 165; return `<svg viewBox="0 0 ${w} 220" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><path d="M0 220 V150 ${Array.from({ length: Math.ceil(w / 170) }, (_, i) => `q85 ${i % 2 ? -90 : -150} 170 0`).join(' ')} V220z" fill="#A5D3A0"/><path d="M${w * 0.62} 92 l5 -54 l5 54z M${w * 0.62 - 7} 66 h24" fill="#E0573A" stroke="#E0573A" stroke-width="3"/>${Array.from({ length: Math.ceil(w / 74) }, (_, i) => `<g transform="translate(${i * 74 + 8} ${128 + (i * 37) % 26})"><rect width="38" height="100" fill="${['#F5E1BE', '#EBCFC0', '#DDE3CF'][i % 3]}"/><path d="M-4 0 L19 -18 L42 0z" fill="${['#D98B72', '#C99A78'][i % 2]}"/><path d="M8 14 h8 v11 h-8z M22 14 h8 v11 h-8z" fill="#8FB6CC"/></g>`).join('')}</svg>` }

export const errandLevel = (kit: Kit) => (stage: HTMLElement, o: ErrandOpts, next: () => void) => {
  // свой класс снимаем с экрана: следующий шаг рисует другая механика
  const done = () => { stage.classList.remove('sg-er', 'sg-ow'); next() }
  if (o.owner) return ownerLevel(kit)(stage, o, done)
  const { $, cyr, fx, later, tip, untip, ghost, unghost, haptic } = kit
  let alive = true, raf = 0
  kit.onReset(() => { alive = false; cancelAnimationFrame(raf); (window as any).__errand = null })
  kit.fill(stage); stage.classList.add('sg-er')
  const top = $('<div class="sg-top"><div class="sg-list"></div><button class="sg-bag" aria-label="Сумка"></button></div>')
  const day = $('<div class="sg-day"><span class="clk"></span><b class="now"></b><span class="bar"><i class="fill"></i></span><span class="cat"></span></div>')
  const view = $('<div class="sg-view"><div class="sg-street"><div class="strip"></div></div><div class="sg-map" aria-hidden="true"></div><div class="sg-over" hidden></div></div>')
  stage.replaceChildren(top, day, view)
  const list = top.querySelector('.sg-list'), bagEl = top.querySelector('.sg-bag'), street = view.querySelector('.sg-street'), strip = view.querySelector('.strip'), over = view.querySelector('.sg-over'), map = view.querySelector('.sg-map')
  day.querySelector('.cat').innerHTML = catBody('happy')
  const days = o.days ?? 1, level = o.level ?? 14
  let dayNo = 0, st = null, left = [], bag = [], t = 0, at = -1, busy = true, clean = true, winds = 0, first = !!o.hint, rig = null, me = null, lateN = 0, lastKinds = ''
  const W = () => strip.querySelector('.sg-door')?.getBoundingClientRect().width ?? 150
  const doorEl = (i) => strip.querySelector(`.sg-door[data-i="${i}"]`)
  const publish = () => { (window as any).__errand = { time: t, bag: [...bag], left: [...left], door: st && left.length ? nextDoor(st.doors, left, t) : -1 } }
  const clearGo = () => stage.querySelectorAll('[data-go]').forEach((b) => b.removeAttribute('data-go'))

  function startDay(needs) {
    if (!alive) return
    // два дня подряд — разные дела
    let tries = 0
    do { st = makeStreet({ errands: o.errands ?? 3, doors: o.doors ?? 5, level, clock: needs ? undefined : o.clock, slack: (o.slack ?? 1) + (needs ? 1 : 0), must: o.must, needs, skip: o.skip }) } while (!needs && days > 1 && [...st.needs].sort().join() === lastKinds && ++tries < 12)
    lastKinds = [...st.needs].sort().join()
    left = [...st.needs]; if (!needs) { bag = []; clean = true; winds = o.wind ?? 0 }
    t = st.start; at = -1; over.hidden = true; busy = false
    draw(); drawTop(); clock(); mark()
    if (first) { const d = nextDoor(st.doors, left, t); later(() => alive && !busy && ghost(doorEl(d)?.querySelector('.porch')), 900) }
  }
  function drawTop() {
    list.innerHTML = `${o.lbl || days > 1 ? `<span class="n">${o.lbl ? o.lbl() : `День ${dayNo + 1} из ${days}`}</span>` : ''}` + st.needs.concat(bag.filter((k) => !st.needs.includes(k))).map((k) => { const p = lineOf(ERRAND[k]); return `<button class="sg-need${bag.includes(k) ? ' ok' : ''}" data-need="${k}" aria-label="${p.ru}"><svg viewBox="-24 -24 48 48" aria-hidden="true">${KIND[k]}</svg><span class="tx"><b lang="ka">${p.ka}</b>${o.ru ? `<small>${p.ru}</small>` : ''}</span></button>` }).join('')
    list.querySelectorAll('.sg-need').forEach((b) => { b.onclick = () => { const p = lineOf(ERRAND[b.dataset.need]); kit.say(ERRAND[b.dataset.need]); tip(b, p.ru, 'below') } })
    drawBag()
  }
  const drawBag = () => { bagEl.innerHTML = `<svg viewBox="0 0 80 74" aria-hidden="true">${bag.includes('bread') ? '<g transform="translate(20 34) rotate(-14)"><path d="M-6 0 V-30 q6 -8 12 0 V0z" fill="#E8A24A" ' + s(2.2) + '/><path d="M-5 -22 l10 6 M-5 -12 l10 6" ' + s(1.6) + '/></g>' : ''}${bag.filter((k) => k !== 'bread').map((k, i) => `<g transform="translate(${36 + i * 13} ${24 - (i % 2) * 5}) scale(.72)">${ITEM[k]}</g>`).join('')}<path d="M${14 - bag.length * 2} 72 q${-6 - bag.length} -34 8 -42 h${36 + bag.length * 4} q${14 + bag.length} 8 8 42z" fill="#C9A26A" ${s(2.6)}/><path d="M28 30 q12 -16 26 0" fill="none" ${s(3)}/></svg>` }
  const signHtml = (d, i) => { const l = lineOf(d.sign.key), hid = o.ear && !d.heard; return `<span class="pl" data-sign="${i}">${hid ? `<span class="earb">${kit.EAR}</span>` : `<b lang="ka" class="${l.ka.length > 34 ? 'xs' : l.ka.length > 18 ? 'sm' : ''}">${l.ka}</b>${o.ru || d.seen ? `<small>${l.ru}</small>` : ''}`}</span>` }
  function draw() {
    strip.innerHTML = `<div class="sg-sky">${hills(st.doors.length)}</div><div class="sg-home">${home}</div>${st.doors.map((d, i) => `<button class="sg-door" data-i="${i}" aria-label="Дверь ${i + 1}" style="--wall:${WALLS[(i + dayNo * 2) % 7]}">${roof((i + dayNo * 2) % 42, d.kind)}<span class="wall"><i class="str"></i>${signHtml(d, i)}</span>${porch(i + dayNo)}</button>`).join('')}<div class="sg-road"></div><div class="sg-me">${bomboraBody('happy')}</div>`
    me = strip.querySelector('.sg-me'); rig = bomboraRig(me.querySelector('svg')); place(-1, 0)
    street.scrollLeft = 0
    strip.querySelectorAll('.sg-door').forEach((b) => { b.onclick = (e) => { const i = +b.dataset.i; if (e.target.closest('.pl')) listen(i); else go(i) } })
    map.innerHTML = st.doors.map((_, i) => `<i data-m="${i}"></i>`).join('')
    street.onscroll = seeMap; seeMap()
  }
  function seeMap() { const r = street.getBoundingClientRect(); map.querySelectorAll('i').forEach((m, i) => { const d = doorEl(i)?.getBoundingClientRect(); if (d) m.classList.toggle('on', d.left + d.width / 2 > r.left && d.left + d.width / 2 < r.right) }) }
  function clock() {
    day.querySelector('.clk').innerHTML = `<svg viewBox="-24 -24 48 48" aria-hidden="true">${clockFace(0, 0, 1.05, Math.floor(t), t % 1 ? 30 : 0)}</svg>`
    day.querySelector('.now').textContent = hhmm(t)
    const n = Math.round((st.end - st.start) * 2), k = Math.round((t - st.start) * 2)
    day.querySelector('.bar').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'gone' : ''}"></i>`).join('')
    day.classList.toggle('last', n - k <= 1); view.classList.toggle('dusk', t >= 18.5)
  }
  function mark() { clearGo(); publish(); if (busy || !left.length) return; const d = nextDoor(st.doors, left, t); doorEl(d)?.querySelector('.porch').setAttribute('data-go', '1') }
  /** Послушать табличку, не заходя. */
  function listen(i) {
    if (busy) return
    const d = st.doors[i]; unghost(); untip(); kit.say(d.sign.key); haptic('tap')
    const pl = doorEl(i).querySelector('.pl')
    if (o.ear && !d.heard) { d.heard = true; pl.outerHTML = signHtml(d, i) } else { pl.classList.remove('hop'); void pl.offsetWidth; pl.classList.add('hop') }
  }

  /* ── прогулка ── */
  const xOf = (i) => (i < 0 ? 54 : doorEl(i).offsetLeft + W() * 0.32)
  function place(i, ms) { me.style.transition = ms ? `transform ${ms}ms linear` : 'none'; me.style.transform = `translateX(${xOf(i)}px) translateX(-50%)` }
  function scrollTo(i) {
    const to = Math.max(0, Math.min(strip.scrollWidth - street.clientWidth, xOf(i) - street.clientWidth / 2)), from = street.scrollLeft, t0 = performance.now(), ms = kit.reduced() ? 1 : 420
    cancelAnimationFrame(raf)
    const step = (n) => { const k = Math.min(1, (n - t0) / ms); street.scrollLeft = from + (to - from) * k * (2 - k); if (k < 1 && alive) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
  }
  async function walk(i) {
    const far = Math.abs(xOf(i) - xOf(at)), ms = kit.reduced() ? 60 : Math.min(900, 160 + far * 2)
    me.classList.toggle('flip', xOf(i) < xOf(at)); rig.walk(true); place(i, ms); scrollTo(i)
    for (let k = 0; k * 150 < ms; k++) later(() => alive && kit.tone(k % 2 ? 150 : 180, 0.05, 'triangle', 0.025), k * 150)
    at = i; await kit.wait(ms); if (alive) rig.walk(false)
  }
  async function go(i) {
    if (busy || !left.length) return
    busy = true; clearGo(); unghost(); untip(); first = false; haptic('tap')
    const d = st.doors[i], el = doorEl(i)
    await walk(i); if (!alive) return
    const open = isOpen(d, t), need = left.includes(d.kind)
    if (!open) { await gag(d.sign.gag, d, i, d.sign.timed === 'break' ? `Перерыв с часу до двух, а сейчас ${hhmm(t)}` : d.sign.timed === 'evening' ? `Закрылись в семь, а сейчас ${hhmm(t)}` : ''); return }
    el.classList.add('opened'); kit.tone(520, 0.1, 'triangle', 0.05, 780); me.classList.add('in')
    await kit.wait(420); if (!alive) return
    if (!need) { me.classList.remove('in'); el.classList.remove('opened'); await gag('nothing', d, i, ''); return }
    if (d.kind === 'cafe' && o.tables) { await cafe(); if (!alive) return }
    // покупка летит в сумку
    left = left.filter((k) => k !== d.kind); kit.say(d.sign.key)
    fx.ok(); haptic('good'); d.seen = true; d.heard = true
    const a = el.querySelector('.porch').getBoundingClientRect(), b = bagEl.getBoundingClientRect(), root = stage.getBoundingClientRect()
    const fly = $(`<div class="sg-fly"><svg viewBox="-24 -26 48 52" aria-hidden="true">${ITEM[d.kind]}</svg></div>`)
    fly.style.left = `${a.left - root.left + a.width * 0.6}px`; fly.style.top = `${a.top - root.top}px`; stage.append(fly)
    fly.animate?.([{ transform: 'translate(-50%,-50%) scale(1.6)' }, { transform: `translate(${(b.left - a.left - a.width * 0.6) * 0.4}px,-90px) scale(2.1) rotate(160deg)`, offset: 0.45 }, { transform: `translate(${b.left - a.left - a.width * 0.6 + b.width / 2}px,${b.top - a.top + b.height / 2}px) scale(.7) rotate(360deg)` }], { duration: kit.reduced() ? 1 : 620, easing: 'ease-in', fill: 'forwards' })
    await kit.wait(620); if (!alive) return
    fly.remove(); bag.push(d.kind); drawTop(); bagEl.classList.remove('plump'); void bagEl.offsetWidth; bagEl.classList.add('plump'); fx.drop(); haptic('snap')
    me.classList.remove('in'); el.classList.remove('opened'); doorEl(i).querySelector('.pl').outerHTML = signHtml(d, i); rig.pose('jump'); later(() => alive && rig.pose('rest'), 600)
    t += 0.5; clock()
    if (!left.length) { await kit.wait(350); if (alive) await homeRun(); return }
    if (t >= st.end) { await late(); return }
    if (winds > 0) { await kit.wait(500); if (!alive) return; await gust(); if (!alive) return }
    busy = false; mark()
  }
  /** Заглянули не вовремя: вид изнутри, табличка крупно с переводом. */
  async function gag(id, d, i, extra) {
    const g = GAGS[id] ?? GAGS.shut, l = lineOf(d.sign.key)
    clean = false; d.seen = true; d.heard = true
    fx.bad(); haptic('bad'); kit.tone(210, 0.24, 'sawtooth', 0.03, 120)
    over.hidden = false; over.className = 'sg-over in'
    over.innerHTML = `<div class="pic">${g.svg}</div><div class="cap"><b lang="ka">${l.ka}</b><small>${cyr(l.ka)}</small><span>${l.ru}</span><em>${extra || g.ru}</em></div><button class="sg-go" data-go="1">Дальше</button>`
    later(() => alive && !over.hidden && kit.say(d.sign.key), 350)
    t += 0.5; clock(); doorEl(i).querySelector('.pl').outerHTML = signHtml(d, i)
    await press(over.querySelector('.sg-go')); if (!alive) return
    over.hidden = true
    if (t >= st.end) { await late(); return }
    busy = false; mark()
  }
  const press = (b) => new Promise((ok) => { b.onclick = () => { b.onclick = null; fx.tick(); ok() } })
  /** Столик: сесть можно только за свободный. */
  async function cafe() {
    const opts = kit.shuffle(TABLES), cloth = ['#F76C8A', '#5AA7F0', '#8FCB7F'], got = new Set()
    over.hidden = false; over.className = 'sg-over in cafe'
    for (;;) {
      over.innerHTML = `<div class="ttl">Кофе готов. Куда сесть?</div><div class="tabs">${opts.map(([k, key], i) => { const l = lineOf(key); return `<button class="tb" data-t="${k}"${k === 'free' ? ' data-go="1"' : ''} aria-label="Столик ${i + 1}"><svg viewBox="0 0 100 96" aria-hidden="true">${chair(22, 92, 0.86)}${table(60, 56, 66, 38, cloth[i])}<path d="M52 50 l8 -16 8 16z" fill="#fff" ${s(2)}/></svg><b lang="ka">${l.ka}</b>${got.has(k) || o.ru ? `<small>${l.ru}</small>` : ''}</button>` }).join('')}</div>`
      const k = await new Promise((ok) => over.querySelectorAll('.tb').forEach((b) => { b.onclick = () => ok(b.dataset.t) }))
      if (!alive) return
      const key = TABLES.find((x) => x[0] === k)[1]; kit.say(key)
      if (k === 'free') { over.hidden = true; return }
      clean = false; got.add(k); fx.bad(); haptic('bad')
      const g = GAGS[k === 'busy' ? 'full' : 'booked'], l = lineOf(key)
      over.innerHTML = `<div class="pic">${g.svg}</div><div class="cap"><b lang="ka">${l.ka}</b><span>${l.ru}</span><em>${g.ru}</em></div><button class="sg-go" data-go="1">Пересесть</button>`
      await press(over.querySelector('.sg-go')); if (!alive) return
    }
  }
  /** Порыв ветра: две таблички одного дела меняются дверями. */
  async function gust() {
    const p = swapSigns(st, left); winds--
    if (!p) return
    const [a, b] = p.map((i) => doorEl(i).querySelector('.pl'))
    scrollTo(p[0]); view.classList.add('wind'); [300, 420, 360].forEach((f, i) => later(() => kit.tone(f, 0.5, 'sine', 0.03, f * 1.6), i * 160)); haptic('soft')
    ;[a, b].forEach((x, k) => x.classList.add(k ? 'blow2' : 'blow'))
    await kit.wait(800); if (!alive) return
    p.forEach((i) => { st.doors[i].seen = st.doors[i].heard = false; doorEl(i).querySelector('.pl').outerHTML = signHtml(st.doors[i], i); doorEl(i).querySelector('.pl').classList.add('hop') })
    view.classList.remove('wind'); fx.drop()
    tip(top, 'Ветер перевесил таблички! Читай заново', 'below')
    await kit.wait(700)
  }
  /** Кот не дождался. Второй заход — только за тем, чего не хватает, и на полчаса щедрее. */
  async function late() {
    lateN++; clearGo(); over.hidden = false; over.className = 'sg-over in'
    kit.tone(300, 0.3, 'triangle', 0.04, 200); later(() => kit.tone(240, 0.4, 'triangle', 0.04, 150), 280)
    over.innerHTML = `<div class="pic">${LATE}</div><div class="cap"><em>Кот ждал к ${hhmm(st.end)}. Теперь дуется, а в сумке ${bag.length ? 'не всё' : 'пусто'}</em></div><button class="sg-go" data-go="1">Сходить ещё раз</button>`
    await press(over.querySelector('.sg-go')); if (alive) startDay([...left])
  }
  /** Все дела сделаны: Бомбора мчится домой, кот прыгает на сумку. */
  async function homeRun() {
    publish(); rig.walk(true); me.classList.add('flip', 'run'); const ms = kit.reduced() ? 60 : 1000
    place(-1, ms); cancelAnimationFrame(raf)
    const from = street.scrollLeft, t0 = performance.now(); const step = (n) => { const k = Math.min(1, (n - t0) / ms); street.scrollLeft = from * (1 - k); if (k < 1 && alive) raf = requestAnimationFrame(step) }; raf = requestAnimationFrame(step)
    for (let k = 0; k < 8; k++) later(() => alive && kit.tone(k % 2 ? 260 : 330, 0.05, 'triangle', 0.03), k * 110)
    await kit.wait(ms); if (!alive) return
    rig.walk(false)
    const star = clean && !lateN, last = dayNo + 1 >= days
    over.hidden = false; over.className = 'sg-over in win'
    over.innerHTML = `<div class="pic">${HOME(star, bag.includes('bread'))}</div><div class="cap"><em>${star ? 'С первого раза! Кот едет домой верхом на сумке' : 'Донёс всё. Сумку сторожит кот'}</em></div>${last ? '' : `<button class="sg-go" data-go="1">Завтра новые дела</button>`}`
    fx.level(); haptic('good'); kit.burst(over, star ? 16 : 8)
    if (last) { await kit.wait(1500); if (!alive) return; (window as any).__errand = null; done(); return }
    await press(over.querySelector('.sg-go')); if (!alive) return
    dayNo++; lateN = 0; startDay()
  }
  startDay()
}

