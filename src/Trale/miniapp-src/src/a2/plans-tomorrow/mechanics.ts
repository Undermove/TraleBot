// Новые механики модуля «Завтра» (план, раздел 8.2): weekLevel — «Улица недели», timelineLevel — «Лента времени».
// Механика — функция от набора: kit => (stage, opts, done) => { … }. Всё, что ей нужно (слова, звук, подсказки,
// перетаскивание), она берёт из kit — так её смогут запустить и другие модули (recall.use('plans-tomorrow.<имя>', opts)),
// и слова с записями при этом останутся её родными. Этот файл не импортирует engine.ts и не создаёт набор сам.
// Сцена улицы (холст) грузится отдельным куском — только когда шаг с улицей открыт.
import type { Kit, Lbl, Mechanic, ModuleMechanics, Part } from '../../lessonkit/types'
import { WEEK_PICS } from './data'
import './plans-tomorrow.css'

/* ══════════════════════════ «Лента времени» ══════════════════════════
   Цель: выстроить события по времени. На ленте уже лежит карточка; новая выпадает сверху — её тащат в нужный
   промежуток между лежащими. Чем больше карточек, тем уже промежутки. Счёт — серия «подряд верно»; пять карточек —
   лента сворачивается в рулон с бантом и начинается новая. Ошибка: карточка сама переезжает на верное место,
   приставка и хвост подсвечиваются. Для автоигрока: data-slot на корне — номер верного промежутка, он же data-go. */
export interface TimelineCard { ka: string; t: number }
export interface TimelineOpts { cards: TimelineCard[]; lbl?: Lbl }

const ROLL_AT = 5
const whenRu = (t: number) => (t < 0 ? 'это уже было' : t === 0 ? 'это сейчас' : t < 1 ? 'это ещё сегодня, но позже' : 'это ещё будет')

const timelineLevel: Mechanic<TimelineOpts> = (kit: Kit) => (stage, { cards, lbl }, done) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, draggable, burst, shake, shuffle } = kit
  // карточка → слово модуля (перевод, запись, кусочки формы)
  const byKa = new Map(Object.entries(kit.WORD).map(([k, w]) => [w.ka, k]))
  const info = (c: TimelineCard) => { const k = byKa.get(c.ka); return { key: k, w: k ? kit.WORD[k] : undefined } }
  const parts = (c: TimelineCard) => {
    const cut = info(c).w?.cut as [number, number] | undefined, L = [...c.ka]
    if (!cut) return `<span>${c.ka}</span>`
    return `<i class="pre">${L.slice(0, cut[0]).join('')}</i><span>${L.slice(cut[0], cut[1]).join('')}</span>${cut[1] < L.length ? `<i class="end">${L.slice(cut[1]).join('')}</i>` : ''}`
  }
  // первая лежит на ленте сразу: лучше всего — «сейчас», от неё видно, где раньше и где позже
  const first = cards.find(c => c.t === 0) ?? cards[Math.floor(cards.length / 2)]
  let queue = shuffle(cards.filter(c => c !== first))
  // не начинать с карточки, чьё время совпадает с лежащей, если есть другие
  queue.sort((a, b) => Number(a.t === first.t) - Number(b.t === first.t))
  let placed: TimelineCard[] = [first], cur: TimelineCard | null = null, streak = 0, clean = true, rolls = 0, hinted = false, busy = false

  const root = $(`<div class="tl"><div class="round"></div><div class="tl-new"></div>
    <div class="tl-tape"><i class="tl-now"><b>сейчас</b></i><div class="tl-axis"></div><span class="tl-was">раньше</span><span class="tl-will">позже</span><div class="tl-cards"></div><div class="tl-gaps"></div></div>
    <div class="tl-rolls" aria-hidden="true"></div></div>`)
  kit.fill(stage); stage.replaceChildren(root)
  const end = () => { kit.unfill(stage); done() }
  const head = root.querySelector('.round')!, slot = root.querySelector<HTMLElement>('.tl-new')!, tape = root.querySelector<HTMLElement>('.tl-tape')!
  const cardsEl = tape.querySelector<HTMLElement>('.tl-cards')!, gapsEl = tape.querySelector<HTMLElement>('.tl-gaps')!, nowEl = tape.querySelector<HTMLElement>('.tl-now')!, rollsEl = root.querySelector<HTMLElement>('.tl-rolls')!
  const count = () => { head.innerHTML = `${lbl ? lbl() : 'Лента времени'}${streak >= 2 ? ` <span class="streak">подряд ×${streak}</span>` : ''}` }

  // лента: карточки через одну — выше и ниже оси; между ними промежутки-кнопки
  const els = new Map<TimelineCard, HTMLElement>()
  function layout(flash?: TimelineCard, bad?: boolean) {
    const n = placed.length, u = 100 / (2 * n + 1)
    placed.forEach((c, i) => {
      let el = els.get(c)
      if (!el) {
        const { w } = info(c)
        el = $(`<div class="tl-card"><b lang="ka">${c.ka}</b><small>${w?.ru ?? cyr(c.ka)}</small><i class="stem"></i></div>`)
        els.set(c, el); cardsEl.append(el)
      }
      el.classList.toggle('dn', i % 2 === 1)
      // ширина — чтобы соседи по ряду (через одну) не налезали; у края карточка сдвигается внутрь, ножка остаётся на своей отметке
      const W = cardsEl.clientWidth || 320, w = Math.max(78, Math.min(126, W * (u / 100) * (n > 1 ? 4 : 6) - 8)), x = W * (2 * i + 1.5) * u / 100
      const cx = Math.max(w / 2 - 6, Math.min(W - w / 2 + 6, x))
      el.style.left = `${cx}px`; el.style.setProperty('--w', `${w}px`); el.style.setProperty('--stem', `${x - cx}px`)
      if (c === flash) { el.classList.add(bad ? 'fixd' : 'in'); if (bad) el.querySelector('b')!.innerHTML = parts(c) }
    })
    // «сейчас»: на карточке настоящего или между «было» и «будет»
    const zi = placed.findIndex(c => c.t === 0), before = placed.filter(c => c.t < 0).length
    nowEl.style.left = `calc(8px + (100% - 16px) * ${(zi >= 0 ? (2 * zi + 1.5) * u : (2 * before + 0.5) * u) / 100})`
    gapsEl.replaceChildren(...Array.from({ length: n + 1 }, (_, j) => { const b = $(`<button class="tl-gap" data-g="${j}" aria-label="Промежуток ${j + 1}"><i></i></button>`); b.style.left = `${(2 * j + 0.5) * u}%`; b.style.width = `${Math.max(u, 9)}%`; b.onclick = () => drop(j); return b }))
  }
  // верные промежутки: карточки с тем же временем могут лежать в любом порядке
  const range = (c: TimelineCard): [number, number] => [placed.filter(p => p.t < c.t).length, placed.filter(p => p.t <= c.t).length]

  function next() {
    busy = false
    if (!queue.length) { delete root.dataset.slot; if (lbl || placed.length < 3) later(end, 700); else later(() => roll(true), 500); return }
    cur = queue.shift()!
    const { key } = info(cur), [lo] = range(cur)
    root.dataset.slot = String(lo)
    const card = $(`<button class="tl-drop"><b lang="ka">${cur.ka}</b><small>${cyr(cur.ka)}</small></button>`)
    slot.replaceChildren(card)
    layout(); count()
    const gaps = () => [...gapsEl.querySelectorAll<HTMLElement>('.tl-gap')]
    gaps()[lo].dataset.go = '1'
    // тащат на ленту куда угодно — карточка встаёт в ближайший промежуток (он подсвечен под пальцем)
    let px = 0
    const near = () => gaps().reduce((best, g) => { const r = g.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - px); return d < best[1] ? [g, d] as [HTMLElement, number] : best }, [gaps()[0], Infinity] as [HTMLElement, number])[0]
    card.addEventListener('pointermove', e => { px = e.clientX; const over = tape.classList.contains('over') ? near() : null; gaps().forEach(g => g.classList.toggle('hot', g === over)) })
    draggable(card, { targets: () => [tape], drop: () => drop(+near().dataset.g!), tap: () => { if (key) kit.say(key); tip(tape, 'Перетащи карточку на ленту — или нажми нужный промежуток', 'above') } })
    if (key) later(() => kit.say(key), 250)
    if (!hinted) { hinted = true; later(() => { if (cur && !busy) { ghost(card, gaps()[lo]); tip(card, 'Когда это? Поставь карточку на ленту: раньше — левее, позже — правее', 'below') } }, 700) }
  }

  function drop(j: number) {
    if (!cur || busy) return
    busy = true; untip(); unghost()
    const c = cur, [lo, hi] = range(c), ok = j >= lo && j <= hi, at = ok ? j : lo
    cur = null; delete root.dataset.slot
    slot.replaceChildren()
    placed.splice(at, 0, c)
    if (ok) { streak++; fx.drop(); fx.ok() } else { streak = 0; clean = false; fx.bad() }
    layout(c, !ok); count()
    const el = els.get(c)!
    if (ok) burst(el, streak >= 3 ? 20 : 12)
    else { shake(el); const { w } = info(c); later(() => tip(el, `<b lang="ka">${c.ka}</b>${w ? ` — «${w.ru}»` : ''}: ${whenRu(c.t)}. Карточка встала на своё место`, el.classList.contains('dn') ? 'above' : 'below'), 350) }
    const pause = ok ? 800 : 2400
    if (placed.length >= ROLL_AT && queue.length >= 2) later(() => roll(false), pause)
    else later(() => { untip(); next() }, pause)
  }

  // лента полна: сворачивается в рулон с бантом (золотым — если без ошибок), начинается новая
  function roll(last: boolean) {
    untip(); slot.replaceChildren()
    tape.classList.add('rolling'); fx.level()
    later(() => {
      rolls++
      rollsEl.append($(`<span class="tl-roll${clean ? ' gold' : ''}"><i></i></span>`)); burst(rollsEl.lastElementChild, clean ? 22 : 12)
      if (last) { fx.win(); els.forEach(e => e.remove()); els.clear(); gapsEl.replaceChildren(); head.innerHTML = clean ? 'Лента собрана без ошибок' : 'Лента собрана'; later(end, 1100); return }
      const keep = queue.find(c => c.t === 0) ?? queue[Math.floor(queue.length / 2)]
      queue = queue.filter(c => c !== keep)
      els.forEach(e => e.remove()); els.clear()
      placed = [keep]; clean = true
      tape.classList.remove('rolling'); tape.classList.add('fresh'); later(() => tape.classList.remove('fresh'), 400)
      next()
    }, 700)
  }
  next()
}

/* ══════════════════════════ «Улица недели» ══════════════════════════
   Цель: расписать планы по дням. Сверху фраза, в середине улица домов-дней, внизу лоток с картинками дел.
   Палец тащит картинку дела в дом нужного дня: в фразе два ключа — день и дело, ошибиться можно в любом.
   clock — после дела у дома выезжают часы, стрелку ведут на нужный час. Счёт «Планов: N», серия тянет гирлянды.
   Для автоигрока: data-need='{"day":"…","act":"…"}' на корне; верная картинка и дом помечены data-go. */
export interface WeekPlan { day: string; act: string; hour?: number }
export interface WeekOpts { days: 3 | 5 | 7; plans: WeekPlan[]; ear?: boolean; clock?: boolean; lbl?: Lbl }

const DAYSETS: Record<number, string[]> = {
  3: ['dghes', 'khval', 'zeg'],
  5: ['dghes', 'khval', 'zeg', 'shabats', 'kviras'],
  7: ['orshabats', 'samshabats', 'otkhshabats', 'khutshabats', 'paraskevs', 'shabats', 'kviras'],
}
const DAY_NAME: Record<string, string> = { gushin: 'вчера', dghes: 'сегодня', khval: 'завтра', zeg: 'послезавтра', orshabats: 'понедельник', samshabats: 'вторник', otkhshabats: 'среда', khutshabats: 'четверг', paraskevs: 'пятница', shabats: 'суббота', kviras: 'воскресенье' }
// чем добить лоток до трёх картинок, если планов в шаге мало
const FILLER = ['go_sea', 'be_home', 'go_bazaar', 'go_cinema', 'moval', 'davtser']

const weekLevel: Mechanic<WeekOpts> = (kit: Kit) => (stage, { days, plans, ear, clock, lbl }, done) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, draggable, burst, shake, shuffle } = kit
  const W = (k: string) => kit.WORD[k]
  // «вчера» в планах — ловушка-прошедшее: слева от «сегодня» нужен ещё один дом
  const hasPast = plans.some(p => p.day === 'gushin')
  const set = days === 7 ? DAYSETS[7] : hasPast ? ['gushin', ...DAYSETS[days]] : DAYSETS[days]
  const today = days === 7 ? (hasPast ? 1 : 0) : (hasPast ? 1 : 0)
  const REL: Record<string, number> = { gushin: -1, dghes: 0, khval: 1, zeg: 2 }
  const dayIndex = (d: string) => (set.includes(d) ? set.indexOf(d) : today + (REL[d] ?? 0))
  const picOf = (act: string) => kit.IC((W(act)?.pic as string) ?? WEEK_PICS[act] ?? W(act)?.ic ?? act)
  const phraseOf = (p: WeekPlan) => {
    const key = `${p.day}__${p.act}${p.hour ? `__${p.hour}` : ''}`, full = W(key)
    const d = W(p.day), a = W(p.act), hour = p.hour ? kit.hourKa(p.hour) : ''
    const ka = full?.ka ?? [d.ka, hour, a.ka].filter(Boolean).join(' ')
    // кусочки фразы для подсветки: день — в начале, час — «N საათზე», остальное — дело
    const rest = ka.startsWith(d.ka) ? ka.slice(d.ka.length).trim() : ka
    const act = hour && rest.includes(hour) ? rest.replace(hour, '').replace(/\s+/g, ' ').trim() : rest
    const html = `<span class="wk-d">${ka.startsWith(d.ka) ? d.ka : ''}</span> ${hour && rest.startsWith(hour) ? `<span class="wk-t">${hour}</span> <span class="wk-a">${act}</span>` : hour ? `<span class="wk-a">${act}</span> <span class="wk-t">${hour}</span>` : `<span class="wk-a">${act}</span>`}`
    return { key: full ? key : null, ka, html, ru: full?.ru ?? `${d.ru} ${a.ru}` }
  }

  kit.fill(stage)
  const root = $(`<div class="wk" data-days="${days}"><div class="round"></div>
    <div class="say-card wk-say"><div class="say"></div><button class="ear loud" aria-label="Послушать">${kit.EAR}</button></div>
    <div class="wk-mid"><div class="wk-street"></div></div><div class="wk-tray"></div></div>`)
  stage.replaceChildren(root)
  const head = root.querySelector('.round')!, card = root.querySelector<HTMLElement>('.wk-say')!, sayEl = card.querySelector<HTMLElement>('.say')!
  const mid = root.querySelector<HTMLElement>('.wk-mid')!, street = root.querySelector<HTMLElement>('.wk-street')!, tray = root.querySelector<HTMLElement>('.wk-tray')!
  let r = 0, streak = 0, sel: HTMLElement | null = null, busy = true, lastHouse = -1, over = false
  let scene: import('./scene').WeekScene | null = null
  const count = () => { head.innerHTML = `${lbl ? lbl() + ' · ' : ''}Планов: ${r}${streak >= 2 ? ` <span class="streak">подряд ×${streak}</span>` : ''}` }
  const finish = () => { if (over) return; over = true; scene?.destroy(); scene = null; kit.unfill(stage); done() }
  kit.onReset(() => { scene?.destroy(); scene = null; over = true })

  const houses = set.map((k, i) => ({
    key: k, name: DAY_NAME[k] ?? W(k).ru, state: (i < today ? 'past' : i === today ? 'today' : 'future') as 'past' | 'today' | 'future',
    label: days === 7 ? (W(k).nom as string) : W(k).ka, sub: days === 3 && !ear ? DAY_NAME[k] : undefined,
  }))

  function round() {
    const p = plans[r], ph = phraseOf(p), want = dayIndex(p.day)
    root.dataset.need = JSON.stringify({ day: p.day, act: p.act })
    busy = false; sel = null; count()
    sayEl.innerHTML = ear ? '<span class="hidden-txt">Слушай: когда и что?</span>' : `<b lang="ka" class="wk-ph">${ph.html}</b><span class="tr">${cyr(ph.ka)}</span>${days === 3 ? `<span class="ru">${ph.ru}</span>` : ''}`
    const speak = () => { if (ph.key) kit.say(ph.key); else { kit.say(p.day); later(() => kit.say(p.act), 900) } }
    card.querySelector<HTMLElement>('.ear')!.onclick = () => { fx.pick(); speak() }
    later(speak, 300)
    // лоток: верное дело и 1–3 других, без одинаковых картинок
    const seen = new Set([picOf(p.act)]), acts = [p.act]
    for (const a of shuffle([...plans.map(x => x.act), ...FILLER])) { if (acts.length >= (days === 3 ? 3 : 4) || acts.includes(a) || seen.has(picOf(a))) continue; seen.add(picOf(a)); acts.push(a) }
    tray.className = 'wk-tray'
    tray.replaceChildren($(`<div class="tiles" style="--n:${acts.length}">${shuffle(acts).map(a => `<button class="tile" data-k="${a}" aria-label="${W(a)?.ru ?? a}">${picOf(a)}</button>`).join('')}</div>`))
    const tiles = [...tray.querySelectorAll<HTMLElement>('.tile')], right = tiles.find(t => t.dataset.k === p.act)!
    scene!.btns.forEach(b => { delete b.dataset.go; b.classList.remove('want') })
    right.dataset.go = '1'; scene!.btns[want].dataset.go = '2'
    const hot = (cls: string) => { const el = sayEl.querySelector(cls); if (el) { el.classList.remove('hot'); void (el as HTMLElement).offsetWidth; el.classList.add('hot') } }

    const attempt = (tile: HTMLElement, i: number) => {
      if (busy) return
      untip(); unghost()
      const act = tile.dataset.k!
      if (act !== p.act) {
        fx.bad(); streak = 0; count(); scene!.reject(i); shake(tile); hot('.wk-a')
        tip(tile, ear ? `Это «${W(act)?.ru ?? ''}». Послушай ещё — динамик сверху` : `Это «${W(act)?.ru ?? ''}». Посмотри на дело во фразе`, 'above'); return
      }
      if (i !== want) {
        fx.bad(); streak = 0; count(); scene!.reject(i); hot('.wk-d')
        tip(scene!.btns[i], ear ? `Это ${DAY_NAME[set[i]]}. Послушай день ещё раз` : `Это ${DAY_NAME[set[i]]}. А во фразе — <b lang="ka">${W(p.day).ka}</b>`, 'below'); return
      }
      busy = true; delete right.dataset.go; delete scene!.btns[want].dataset.go
      tiles.forEach(t => t.classList.remove('sel'))
      // картинка улетает в дом
      const from = tile.getBoundingClientRect(), to = scene!.windowAt(want), fly = tile.cloneNode(true) as HTMLElement
      fly.className = 'tile wk-fly'; Object.assign(fly.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` })
      kit.root()?.append(fly); tile.classList.add('used')
      requestAnimationFrame(() => { fly.style.transform = `translate(${to.x - from.left - from.width / 2}px, ${to.y - from.top - from.height / 2}px) scale(.3)`; fly.style.opacity = '.2' })
      fx.drop()
      later(() => {
        fly.remove(); scene!.paint(want, picOf(p.act)); r++; streak++; count(); burst(scene!.btns[want], streak >= 3 ? 20 : 12)
        if (ear) sayEl.innerHTML = `<b lang="ka" class="wk-ph">${ph.html}</b><span class="tr">${ph.ru}</span>`
        else if (days !== 3) sayEl.querySelector('.tr')!.textContent = ph.ru
        // серия из трёх: гирлянда между соседними запланированными домами
        const prev = lastHouse
        if (streak > 0 && streak % 3 === 0 && prev >= 0 && prev !== want) later(() => scene?.garland(prev, want), 350)
        const after = () => { lastHouse = want; r < plans.length ? later(round, 900) : end() }
        if (clock && p.hour) later(() => dial(p.hour!, want, after), 700); else after()
      }, 380)
    }
    tiles.forEach(t => draggable(t, {
      targets: () => scene!.btns, drop: h => attempt(t, +(h as HTMLElement).dataset.i!),
      tap: () => { if (busy) return; tiles.forEach(x => x.classList.toggle('sel', x === t)); sel = t; if (t === right) delete right.dataset.go; else right.dataset.go = '1'; untip(); scene!.btns.forEach(b => b.classList.add('want')) },
    }))
    scene!.btns.forEach((b, i) => { b.onclick = () => { if (busy) return; if (!sel) { fx.pick(); shake(tray); tip(tray, 'Сначала возьми картинку дела', 'above'); return } attempt(sel, i) } })
    if (r === 0 && !lbl) later(() => { if (!busy && r === 0) { ghost(right, scene!.btns[want]); tip(street, 'Отнеси дело в дом нужного дня', 'below') } }, 800)
  }

  // часы выезжают у дома: стрелку ведут на нужный час (как в «Моём дне»)
  function dial(hour: number, house: number, next: () => void) {
    const wrap = $(`<div class="wk-clock"></div>`), dw = kit.dialEl(), d = dw.firstElementChild as HTMLElement
    wrap.append(dw); mid.append(wrap)
    const k = Math.min(1, (mid.clientHeight - 14) / 242); wrap.style.setProperty('--k', String(k))
    card.dataset.hour = String(hour)
    const tEl = sayEl.querySelector('.wk-t'); tEl?.classList.add('hot')
    tray.className = 'wk-tray note'; tray.innerHTML = `<p>Во сколько? Поставь стрелку: <b lang="ka">${kit.hourKa(hour)}</b></p>`
    if (ear) tray.innerHTML = '<p>Во сколько? Поставь стрелку на нужный час</p>'
    let ang = 0, last = 0, drag = false, locked = false
    const at = (e: PointerEvent) => { const b = d.getBoundingClientRect(); const a = Math.atan2(e.clientX - (b.left + b.width / 2), -(e.clientY - (b.top + b.height / 2))) * 180 / Math.PI; return (a + 360) % 360 }
    const hourOf = (a: number) => Math.round(a / 30) % 12 || 12
    const mark = (h: number) => d.querySelectorAll<HTMLElement>('.hn').forEach(x => x.classList.toggle('hit', +x.dataset.h! === h))
    d.onpointerdown = e => { if (locked) return; drag = true; unghost(); untip(); try { d.setPointerCapture(e.pointerId) } catch { /* нет указателя */ } d.classList.remove('snap'); ang = at(e); d.style.setProperty('--hand', ang + 'deg'); fx.pick() }
    d.onpointermove = e => { if (!drag) return; ang = at(e); d.style.setProperty('--hand', ang + 'deg'); const h = hourOf(ang); if (h !== last) { last = h; fx.tick(); mark(h) } }
    d.onpointerup = d.onpointercancel = () => {
      if (!drag) return; drag = false
      const h = hourOf(ang); d.classList.add('snap'); d.style.setProperty('--hand', h * 30 + 'deg')
      if (h === hour) {
        locked = true; fx.drop(); fx.ok(); d.classList.add('ok'); mark(0)
        const hn = d.querySelector<HTMLElement>(`.hn[data-h="${h}"]`)!; hn.classList.add('good'); burst(hn, 10)
        scene?.clock(house, hour)
        later(() => { wrap.classList.add('out'); delete card.dataset.hour; tEl?.classList.remove('hot'); later(() => { wrap.remove(); next() }, 300) }, 900)
      } else { fx.bad(); d.classList.remove('no'); void d.offsetWidth; d.classList.add('no'); tip(card, `Стрелка на ${h}, это <b lang="ka">${kit.hourKa(h)}</b>`, 'below') }
    }
    later(() => { if (!locked && !drag) ghost(d.querySelector('.hn[data-h="12"]'), d.querySelector(`.hn[data-h="${hour}"]`)) }, 600)
  }

  // конец шага: Бомбора проходит по улице, окна зажигаются по очереди
  function end() {
    delete root.dataset.need; busy = true; untip()
    if (lbl) { later(finish, 900); return }
    tray.className = 'wk-tray note'; tray.innerHTML = `<p class="wk-total">Планов на неделю: <b>${r}</b></p>`
    later(() => { fx.win(); scene ? scene.parade().then(() => later(finish, 900)) : finish() }, 500)
  }

  count()
  import('./scene').then(({ makeWeekScene }) => {
    if (over || !street.isConnected) return
    scene = makeWeekScene(street, { houses, reduced: kit.reduced(), fx: kit.fx })
    round()
  })
}

export const MECHANICS: ModuleMechanics = { weekLevel, timelineLevel }

// Раунды для случайного повторения в следующих модулях (recall.random): один ход родной механики на материале модуля.
export const RECALL: Record<string, (kit: Kit) => Part> = {
  week: kit => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => weekLevel(kit)(stage, { days: 3, plans: [kit.shuffle([{ day: 'khval', act: 'go_bazaar' }, { day: 'zeg', act: 'go_sea' }, { day: 'khval', act: 'be_home' }])[0]], lbl }, done), { mech: 'weekLevel' }),
  timeline: kit => Object.assign((stage: HTMLElement, lbl: Lbl, done: () => void) => timelineLevel(kit)(stage, { cards: kit.shuffle([[{ ka: kit.WORD.gushin_davlie.ka, t: -1 }, { ka: kit.WORD.akhla_vsvam.ka, t: 0 }, { ka: kit.WORD.khval_davlev.ka, t: 1 }], [{ ka: kit.WORD.tsavedi.ka, t: -1 }, { ka: kit.WORD.mivdivar.ka, t: 0 }, { ka: kit.WORD.tsaval.ka, t: 1 }]])[0], lbl }, done), { mech: 'timelineLevel' }),
}
