// «Я никогда не…» (neverLevel). Кто-то говорит, чего ни разу не делал; лимонад получает тот, кто это ДЕЛАЛ, — смотри фотографии.
// Стакан толкаешь пальцем по столу (или нажимаешь на гостя). Налил не тому — он вежливо выливает стакан в фикус.
// bluff: гость говорит о себе, а фото за спиной может его выдать — жми «ტყუილია!»; правду говорит — угощай.
// author: стол задан, а фразу собираешь ты. he: бабушка угадывает про других — угадала, пьёт она; нет — тот, о ком речь.
import type { Kit } from '../../lessonkit/types'
import { EAR } from '../../lessonkit/icons'
import { bomboraHead, catBody } from '../../lessonkit/puppets'
import { createVeranda, type Seat } from './verandaScene'
import { ACTS, BUILD, GUEST_RU, HE, type Guest } from './cues'
import type { NeverOpts } from './mechanics'
import { svgOf } from './sprites'
import './say-never.css'

interface Turn { key: string; by: Guest; act: string; seats: Seat[]; drink: number[]; lie?: boolean; goal?: string }
const VIP: Guest[] = ['b', 'c', 'n', 'g', 'd']
const face = (g: Guest) => g === 'b' ? `<svg viewBox="20 6 160 160" aria-hidden="true">${bomboraHead('happy')}</svg>` : g === 'c' ? catBody('happy').replace(/viewBox="[^"]+"/, 'viewBox="22 10 116 116"') : svgOf(`${g}_happy`).replace(/viewBox="[^"]+"/, 'viewBox="14 2 92 92"')
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export const neverLevel = (kit: Kit) => (stage: HTMLElement, o: NeverOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic, shuffle } = kit
  const W = (k: string) => kit.W(k)
  const mode = o.mode, he = o.who === 'he', n = o.seats ?? 3
  let alive = true
  kit.onReset(() => { alive = false })
  const live = () => alive

  /* ── раунды ── */
  const actIds = (o.pool ?? Object.keys(mode === 'author' ? BUILD : ACTS)).filter((k) => ACTS[k] && (mode !== 'author' || BUILD[k]) && (mode !== 'pour' || k !== 'fish'))
  const deck = kit.deck(he ? (o.pool ?? Object.keys(HE)).filter((k) => HE[k]) : actIds)
  const some = <T,>(a: T[], k: number) => shuffle([...a]).slice(0, k)
  // чужие фотографии — из тех же дел урока, а если их мало — из любых
  const others = (not: string[], k: number) => { const own = actIds.filter((a) => !not.includes(a)); const all = [...some(own, k), ...some(Object.keys(ACTS).filter((a) => a !== 'fish' && !not.includes(a) && !own.includes(a)), k)]; return all.slice(0, k) }
  const photos = (list: string[]) => shuffle(list).map((a) => ACTS[a].thing)
  const lies: boolean[] = shuffle(Array.from({ length: o.rounds }, (_, i) => i % 2 === 0))
  function make(i: number): Turn {
    if (he) {
      const h = HE[deck()], caught = lies[i], team = shuffle(['b', 'c', 'n'] as Guest[]).filter((g) => g !== h.about).slice(0, n - 2)
      const row: Guest[] = shuffle([h.about, ...team]); row.push('g')
      // у бабушки фотографий нет — она угадывает
      const seats = row.map((g) => ({ who: g, photos: g === 'g' ? [] : g === h.about ? photos(caught ? [h.act, ...others([h.act], 1)] : others([h.act], 2)) : photos([...(caught ? [] : [h.act]), ...others([h.act], caught ? 2 : 1)]) }))
      return { key: h.key, by: 'g', act: h.act, seats, drink: [caught ? row.indexOf(h.about) : row.indexOf('g')] }
    }
    if (mode === 'bluff') {
      const a = deck(), A = ACTS[a], lie = a === 'fish' ? true : lies[i]
      const row = shuffle([A.by, ...some(VIP.filter((g) => g !== A.by), n - 1)])
      // у соседа почти всегда висит то самое фото: смотреть надо на того, кто говорит
      const near = row.findIndex((g) => g !== A.by)
      const seats = row.map((g, j) => ({ who: g, photos: g === A.by ? photos(lie ? [a, ...others([a], 1)] : others([a], 2)) : photos(j === near && !lie ? [a, ...others([a], 1)] : others([a], 2)) }))
      return { key: A.key, by: A.by, act: a, seats, drink: [row.indexOf(A.by)], lie }
    }
    const a = deck(), A = ACTS[a], row = some(VIP.filter((g) => g !== A.by || mode === 'author'), n)
    const k = i === 0 && o.hint ? 1 : 1 + Math.floor(Math.random() * (n - 1)), who = some(row.map((_, j) => j), k)
    // «двойник»: второе дело висит у других гостей — без фразы не угадать
    const b = others([a], 1)[0], bWho = row.map((_, j) => j).filter((j) => !who.includes(j) || Math.random() < 0.3)
    const seats = row.map((g, j) => { const has = [...(who.includes(j) ? [a] : []), ...(bWho.includes(j) ? [b] : [])]; return { who: g, photos: photos([...has, ...others([a, b, ...has], 2 - has.length)].slice(0, 2)) } })
    return { key: A.key, by: A.by, act: a, seats, drink: who }
  }
  const turns: Turn[] = Array.from({ length: o.rounds }, (_, i) => make(i))
  // тот, кто делал (для author — и для чужой фразы)
  const holders = (t: Turn, act: string) => t.seats.map((s, j) => s.photos.includes(ACTS[act].thing) ? j : -1).filter((j) => j >= 0)

  /* ── экран ── */
  kit.fill(stage)
  const root = $(`<div class="sn-nv m-${mode}"><div class="round sn-head"></div><div class="sn-scene"><button class="sn-glass" aria-label="Стакан: толкни его гостю"></button></div>
    <div class="sn-say"></div><div class="sn-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.sn-head'), host = q('.sn-scene'), say = q('.sn-say'), tray = q('.sn-tray'), glass = q('.sn-glass')
  const sc = createVeranda(host, { lesson: kit.lessonNo(), reduced: kit.reduced(), fx, onPaw: () => { fx.tick(); kit.tone(500, 0.12, 'triangle', 0.05, 760) } })
  kit.onReset(() => { sc.destroy(); window.clearTimeout(gongT) })
  let hits: HTMLElement[] = [], r = 0, score = 0, streak = 0, busy = true, first = !!o.hint && !o.lbl, served: number[] = [], clean = true, gongT = 0, talk = 0
  const place = () => { hits.forEach((b, i) => { const x = sc.box(i); b.style.cssText = `left:${x.x}px;top:${x.y}px;width:${x.w}px;height:${x.h}px` }); const g = sc.glassBox(); glass.style.cssText = `left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px` }
  const ro = new ResizeObserver(place); ro.observe(host); kit.onReset(() => ro.disconnect())
  const cur = () => turns[r]
  const paintHead = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Стол веселится: <b>${score}</b> из ${o.rounds}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const clink = (k = 0) => { kit.tone(1900 + k * 160, 0.1, 'sine', 0.06); kit.tone(2700 + k * 160, 0.16, 'sine', 0.035) }
  const setGo = () => {
    root.querySelectorAll<HTMLElement>('[data-go]').forEach((x) => delete x.dataset.go)
    if (busy) return
    const t = cur()
    if (mode === 'author') { markTiles(); return }
    if (mode === 'bluff' && t.lie) { const b = tray.querySelector<HTMLElement>('.sn-lie'); if (b) b.dataset.go = 'lie'; return }
    const next = t.drink.find((i) => !served.includes(i))
    if (next !== undefined) hits[next].dataset.go = `seat-${t.seats[next].who}`
    else { const b = tray.querySelector<HTMLElement>('.sn-done'); if (b) b.dataset.go = 'done' }
  }

  /* ── фраза ── */
  function paintSay(open: boolean) {
    const t = cur(), w = W(t.key)
    if (mode === 'author' && !open) { say.innerHTML = `<span class="sn-goal"><b>${t.goal}</b></span><span class="sn-line"></span>`; paintLine(); return }
    const ka = w.ka.split(' ').map((x) => `<b lang="ka"${/არასდროს/.test(x) ? ' class="sn-no"' : ''}>${x}</b>`).join(' ')
    const text = o.hear && !open ? `<span class="sn-ph"><b>${he ? 'Бабушка угадывает…' : mode === 'bluff' ? 'Правда или враньё?' : 'Кто это делал?'}</b><small>Слушай и смотри на фото</small></span>`
      : `<span class="sn-ph">${ka}<small>${o.ru || open ? cap(w.ru) : 'Держи палец на фразе — увидишь перевод'}</small></span>`
    say.innerHTML = `<button class="sn-face" aria-label="Послушать ещё раз">${face(t.by)}<i>${EAR}</i></button>${text}`
    say.querySelector<HTMLElement>('.sn-face')!.onclick = () => kit.say(t.key)
    if (!o.ru && !open && !o.hear) { let h = 0; const p = say.querySelector<HTMLElement>('.sn-ph')!, sm = p.querySelector('small')!; p.onpointerdown = () => { h = window.setTimeout(() => { sm.textContent = cap(w.ru) }, 400) }; p.onpointerup = p.onpointerleave = () => clearTimeout(h) }
  }

  async function show() {
    if (!alive) return
    const t = cur()
    busy = true; served = []; clean = true; untip(); unghost(); paintHead()
    sc.seats(t.seats)
    hits.forEach((b) => b.remove())
    hits = t.seats.map((s, i) => { const b = $(`<button class="sn-seat" aria-label="Налить: ${GUEST_RU[s.who][0]}"></button>`); b.onclick = () => void serve(i); host.append(b); return b })
    host.append(glass); place()
    if (mode === 'author') { t.goal = goalOf(t); picked = { obj: '', verb: '' }; buildTiles(t); glass.hidden = true; sc.noGlass() } else { glass.hidden = false; sc.fresh(); clink() }
    if (mode === 'pour' && !he) tray.innerHTML = `<button class="sn-done"><b>Всем налито</b></button>`
    if (mode === 'bluff') tray.innerHTML = `<button class="sn-lie"><b lang="ka">ტყუილია!</b><small>враньё</small></button>`
    if (mode === 'pour' && he) tray.innerHTML = `<p class="sn-rule">Угадала — лимонад бабушке. Ошиблась — тому, о ком речь</p>`
    const d = tray.querySelector<HTMLElement>('.sn-done'); if (d) d.onclick = () => void finishPour()
    const l = tray.querySelector<HTMLElement>('.sn-lie'); if (l) l.onclick = () => void callLie()
    paintSay(false); say.classList.remove('in'); void say.offsetWidth; say.classList.add('in')
    if (mode === 'bluff') { const i = t.seats.findIndex((s) => s.who === t.by); hits[i].classList.add('talks') }
    busy = false; setGo()
    if (mode !== 'author') { const id = ++talk; later(() => { if (alive && talk === id) kit.say(t.key) }, 300) }
    if (mode === 'bluff') gong(r)
    if (first) hintMove(t)
  }
  function hintMove(t: Turn) {
    first = false
    later(() => {
      if (!alive || busy || cur() !== t) return
      if (mode === 'author') { tip(tray, 'Собери фразу: пить будут те, кто это делал', 'above'); return }
      if (mode === 'bluff') { tip(say, 'Сверь слова с фото того, кто говорит. Врёт — жми кнопку, не врёт — угости', 'above'); return }
      ghost(glass, hits[t.drink[0]])
      tip(say, he ? 'Смотри на фото того, о ком речь' : `Кто на фото это <b>делал</b>, тот и пьёт. Толкни ему стакан`, 'above')
    }, 700)
  }
  // гонг: времени много, но не бесконечно; не успел — вруну смешно, а фраза открывается с переводом
  function gong(me: number) {
    window.clearTimeout(gongT)
    const bar = $('<i class="sn-gong"></i>'); say.append(bar)
    gongT = window.setTimeout(() => {
      if (!alive || busy || r !== me) return
      bar.remove(); clean = false; streak = 0; paintHead(); kit.tone(180, 0.9, 'sine', 0.09, 150); haptic('soft')
      paintSay(true); sc.say(cur().seats.findIndex((s) => s.who === cur().by), 'Хи-хи!'); tip(say, 'Гонг! Теперь без спешки: враньё или правда?', 'above')
    }, 14000)
  }

  /* ── толчок стакана ── */
  let held = false, sx = 0, sy = 0, trace: [number, number, number][] = []
  glass.addEventListener('pointerdown', (e) => { if (busy || mode === 'author') return; held = true; sx = e.clientX; sy = e.clientY; trace = [[sx, sy, performance.now()]]; try { glass.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } unghost(); fx.pick() })
  glass.addEventListener('pointermove', (e) => { if (!held) return; trace.push([e.clientX, e.clientY, performance.now()]); if (trace.length > 6) trace.shift(); sc.hold(e.clientX - sx, e.clientY - sy) })
  const up = (e: PointerEvent) => {
    if (!held) return
    held = false
    const dx = e.clientX - sx, dy = e.clientY - sy, a = trace[0], dt = Math.max(16, performance.now() - a[2])
    if (e.type !== 'pointerup' || Math.hypot(dx, dy) < 14 || dy > -6) { sc.hold(0, 0); if (e.type === 'pointerup' && mode !== 'author' && !busy) tip(glass, 'Толкни стакан вверх, к гостю', 'above'); return }
    const vx = (e.clientX - a[0]) / dt * 1000, vy = (e.clientY - a[1]) / dt * 1000, R = host.getBoundingClientRect()
    // донёс до самого гостя — это тоже он; иначе решает направление толчка
    const over = hits.findIndex((b) => { const q = b.getBoundingClientRect(); return e.clientX > q.left && e.clientX < q.right && e.clientY < q.bottom })
    void serve(over >= 0 ? over : sc.aim(e.clientX - R.left, e.clientY - R.top, dx, dy), Math.hypot(vx, vy))
  }
  glass.addEventListener('pointerup', up); glass.addEventListener('pointercancel', up)

  async function serve(i: number, v?: number) {
    if (busy || !alive || mode === 'author') return
    const t = cur()
    if (served.includes(i)) { tip(hits[i], 'Тут уже налито', 'below'); return }
    busy = true; untip(); unghost(); setGo(); window.clearTimeout(gongT); root.querySelector('.sn-gong')?.remove()
    kit.tone(320, 0.35, 'sawtooth', 0.02, 210)
    // правду угощают там, где сидит тот, кто говорит
    await sc.slide(i, v); if (!live()) return
    clink(i)
    const good = mode === 'bluff' ? !t.lie && t.seats[i].who === t.by : t.drink.includes(i)
    if (!good) { await wrong(t, i); return }
    served.push(i); fx.ok(); haptic('good')
    if (mode === 'bluff') sc.say(i, 'Честно-честно!')
    await sc.drink(i); if (!live()) return
    if (he || mode === 'bluff') { await win(t); return }
    sc.fresh(); busy = false; setGo()
  }
  async function wrong(t: Turn, i: number) {
    clean = false; streak = 0; paintHead(); fx.bad(); haptic('bad')
    const g = t.seats[i].who
    paintSay(true); say.classList.add('blink')
    sc.say(i, mode === 'bluff' && t.lie && g === t.by ? 'Хи-хи, спасибо!' : 'Спасибо, не мне')
    kit.tone(700, 0.5, 'sine', 0.03, 260)
    await sc.refuse(i); if (!live()) return
    say.classList.remove('blink'); sc.say(-1, ''); sc.fresh(); busy = false; setGo()
    const why = mode === 'bluff' ? (g !== t.by ? `Говорит ${GUEST_RU[t.by][0]} — на его фото и смотри`.replace('Говорит Нино — на его', 'Говорит Нино — на её') : 'Фото говорит другое. Это враньё!')
      : he ? (g === 'g' ? 'Бабушка не угадала: посмотри на фото' : t.seats[t.drink[0]].who === 'g' ? 'Бабушка угадала: такого фото у него нет' : 'Речь не о нём') : `На его фото этого нет. Ищи, кто ${ACTS[t.act].did}`
    tip(say, g === 'n' || g === 'g' ? why.replace('На его фото', 'На её фото').replace('фото у него', 'фото у неё').replace('не о нём', 'не о ней') : why, 'above')
  }
  async function finishPour() {
    if (busy || !alive) return
    const t = cur(), miss = t.drink.filter((i) => !served.includes(i))
    if (miss.length) {
      clean = false; streak = 0; paintHead(); fx.bad(); haptic('bad'); paintSay(true)
      sc.say(miss[0], 'А мне?'); sc.glow([`${miss[0]}:${ACTS[t.act].thing}`]); shake(tray.querySelector('.sn-done')!)
      tip(say, `Кто-то ещё ${ACTS[t.act].did} — ищи фото`, 'above'); later(() => { sc.say(-1, ''); sc.glow([]) }, 2400)
      return
    }
    busy = true; await win(t)
  }
  async function callLie() {
    if (busy || !alive) return
    const t = cur(), i = t.seats.findIndex((s) => s.who === t.by), b = tray.querySelector<HTMLElement>('.sn-lie')!
    window.clearTimeout(gongT); root.querySelector('.sn-gong')?.remove()
    if (!t.lie) {
      clean = false; streak = 0; paintHead(); fx.bad(); haptic('bad'); shake(b); paintSay(true); sc.say(i, 'Правда же!')
      tip(say, 'Такого фото у него нет: это правда. Угости!'.replace('у него', t.by === 'n' ? 'у неё' : 'у него'), 'above'); later(() => sc.say(-1, ''), 2000)
      return
    }
    busy = true; untip(); unghost(); setGo(); b.classList.add('hit'); fx.ok(); haptic('good'); kit.say('liar')
    sc.noGlass(); kit.tone(260, 0.4, 'square', 0.03, 130)
    sc.glow([`${i}:${ACTS[t.act].thing}`]); await sc.pause(650); if (!live()) return
    sc.evidence(i, ACTS[t.act].thing); sc.say(i, t.act === 'fish' ? 'Ой…' : 'Ну ладно…'); await sc.pause(900); if (!live()) return
    if (t.act === 'fish') { kit.say('t_fish'); say.innerHTML = `<span class="sn-face">${face('n')}</span><span class="sn-ph"><b lang="ka">${W('t_fish').ka}</b><small>${cap(W('t_fish').ru)}</small></span>`; await sc.pause(1500); if (!live()) return }
    await win(t, t.act === 'fish')
  }
  async function win(t: Turn, keep = false) {
    setGo()
    // ошибся — веселье не засчитано: вместо него придёт ещё один раунд (не больше двух)
    if (clean) { score++; streak++ } else if (!o.lbl && turns.length < o.rounds + 2) turns.push(make(turns.length % o.rounds))
    paintHead(); sc.say(-1, ''); if (!keep) paintSay(true); burst(say, 8); if (mode !== 'bluff') kit.say(t.key)
    sc.glow(holders(t, t.act).map((j) => `${j}:${ACTS[t.act].thing}`))
    if (streak && streak % 3 === 0) { sc.clap(); [0, 1, 2, 3].forEach((k) => later(() => clink(k), k * 170)) }
    // «икота по кругу»: пузырьки берут своё, каждый гость на тон выше
    else if (r % 2 === 1) t.seats.forEach((_, k) => later(() => { if (alive) { sc.hiccup(k); kit.tone(440 * 1.19 ** k, 0.09, 'triangle', 0.06, 700 * 1.19 ** k) } }, k * 210))
    await sc.pause(mode === 'bluff' ? 1200 : 1600); if (!live()) return
    r++
    if (r < turns.length) void show(); else void finish()
  }

  /* ── своя фраза ── */
  let picked = { obj: '', verb: '' }
  function goalOf(t: Turn) {
    const who = t.drink.map((i) => t.seats[i].who), rest = t.seats.map((s) => s.who).filter((g) => !who.includes(g))
    if (who.length === 1) return `Пусть пьёт только ${GUEST_RU[who[0]][0]}`
    if (rest.length === 1) return `Пусть пьют все, кроме ${GUEST_RU[rest[0]][1]}`
    return `Пусть пьют ${who.slice(0, -1).map((g) => GUEST_RU[g][0]).join(', ')} и ${GUEST_RU[who[who.length - 1]][0]}`
  }
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x))
  let sets: string[] = []
  function buildTiles(t: Turn) {
    // дела за столом: верное (а то и два), остальные — ложные следы
    const seen = [...new Set(t.seats.flatMap((s) => s.photos))].map((th) => Object.keys(ACTS).find((a) => ACTS[a].thing === th)!).filter((a) => BUILD[a])
    sets = [t.act, ...shuffle(seen.filter((a) => a !== t.act))].slice(0, 3)
    for (const a of shuffle(Object.keys(BUILD))) if (sets.length < 3 && !sets.includes(a)) sets.push(a)
    const objs = shuffle([...new Set(sets.map((a) => BUILD[a].obj).filter(Boolean) as string[])]), verbs = shuffle([...new Set(sets.map((a) => BUILD[a].verb))])
    tray.innerHTML = `<div class="sn-tiles">${objs.map((x) => `<button class="sn-tile obj" data-w="${x}"><b lang="ka">${x}</b></button>`).join('')}${verbs.map((x) => `<button class="sn-tile verb" data-w="${x}"><b lang="ka">${x}</b></button>`).join('')}</div>`
    tray.querySelectorAll<HTMLElement>('.sn-tile').forEach((b) => { b.onclick = () => void pick(b) })
  }
  function markTiles() {
    const b = BUILD[cur().act], w = b.obj && picked.obj !== b.obj ? b.obj : b.verb
    const el = tray.querySelector<HTMLElement>(`.sn-tile[data-w="${w}"]`); if (el) el.dataset.go = '1'
  }
  const paintLine = () => { const l = say.querySelector('.sn-line'); if (l) l.innerHTML = `${picked.obj ? `<b lang="ka">${picked.obj}</b>` : '<i class="sn-gap"></i>'} <b lang="ka" class="sn-no">არასდროს</b> ${picked.verb ? `<b lang="ka">${picked.verb}</b>` : '<i class="sn-gap"></i>'}` }
  async function pick(b: HTMLElement) {
    if (busy || !alive) return
    untip(); unghost(); fx.pick()
    const t = cur(), w = b.dataset.w!
    tray.querySelectorAll('.sn-tile.obj').forEach((x) => { if (b.classList.contains('obj')) x.classList.toggle('on', x === b) })
    if (b.classList.contains('obj')) { picked.obj = picked.obj === w ? '' : w; if (!picked.obj) b.classList.remove('on'); paintLine(); setGo(); return }
    const solo = Object.values(BUILD).find((x) => x.verb === w && !x.obj)
    if (!picked.obj && !solo) { tip(b, 'Сначала скажи, что или где', 'above'); return }
    picked.verb = w; paintLine()
    const act = Object.keys(BUILD).find((a) => BUILD[a].verb === w && (BUILD[a].obj ?? '') === picked.obj)
    const fail = (why: string) => { clean = false; streak = 0; paintHead(); fx.bad(); haptic('bad'); shake(b); tip(say, why, 'above'); picked = { obj: '', verb: '' }; tray.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); later(() => { if (alive && cur() === t && !picked.verb && !picked.obj) paintLine() }, 900); setGo() }
    if (!act) { t.seats.forEach((_, i) => { if (i === 0) sc.say(i, 'Как-как?') }); later(() => sc.say(-1, ''), 1500); fail(`<b lang="ka">${picked.obj}</b> и <b lang="ka">${w}</b> вместе не говорят`); return }
    busy = true; setGo(); kit.say(ACTS[act].key)
    const got = holders(t, act)
    await sc.pause(500); if (!live()) return
    if (!got.length) { busy = false; fail(`${cap(W(ACTS[act].key).ru)}. За столом этого никто не делал — все сидят сухие`); return }
    for (const i of got) { sc.fresh(); await sc.pause(220); if (!live()) return; await sc.slide(i, undefined); if (!live()) return; clink(i); const p = same(got, t.drink) ? sc.drink(i) : t.drink.includes(i) ? sc.drink(i) : sc.refuse(i); await p; if (!live()) return }
    sc.noGlass()
    if (!same(got, t.drink)) { busy = false; fail(`Это сказало: ${W(ACTS[act].key).ru}. Напоил ${got.length > 1 ? 'не тех' : 'не того'} — попробуй другую`); return }
    fx.ok(); haptic('good'); t.key = ACTS[act].key; t.act = act; await win(t)
  }

  async function finish() {
    busy = true; setGo(); hits.forEach((b) => b.remove()); hits = []; glass.hidden = true; sc.noGlass(); sc.glow([]); untip()
    tray.innerHTML = ''; paintHead()
    say.innerHTML = `<b class="sn-fin">${sc.vine() > 0.6 ? 'Веселится весь стол. Фикус тоже!' : 'Стол хохочет, фикус зацвёл!'}</b>`
    sc.party(); fx.level(); [523, 659, 784, 1046].forEach((f, k) => later(() => kit.tone(f, 0.2, 'triangle', 0.06), k * 140))
    await kit.wait(o.lbl ? 900 : 2300); if (live()) done()
  }
  ;(window as unknown as Record<string, unknown>).__never = { get drinkers() { return cur()?.drink }, get bluff() { return !!cur()?.lie }, get round() { return r }, get busy() { return busy } }
  void cyr
  void show()
}
