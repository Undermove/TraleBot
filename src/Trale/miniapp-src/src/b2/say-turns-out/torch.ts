// «Фонарик» (torchLevel): ночь, луч под пальцем, улики и кот, который прикидывается вазой. Нашёл следы — скажи,
// что тут, оказывается, было, и включи свет: комната сыграет ровно то, что ты сказал. Неверная версия — тоже сценка:
// Нино с каменным лицом съест окно, а сыщик, который «видел сам», окажется храпящим в колпаке.
import type { Kit } from '../../lessonkit/types'
import { EAR } from '../../lessonkit/icons'
import { createHouse, type HouseItem } from './torchScene'
import { drawAct, drawSlept, drawTail, drawWow } from './acts'
import { SPOTS } from './rooms'
import { CASES, DID, MARK, NAME, WHAT, WHO, WOWS, type Act, type CaseDef, type Who, type WowDef } from './cases'
import { THINGS } from './art'
import type { TorchOpts } from './mechanics'
import './say-turns-out.css'

interface Item extends HouseItem { role: 'who' | 'what' | 'proof' | 'decoy'; ru: string; decoy?: boolean; case?: string }
const JUNK: [string, string][] = [['duck', 'Просто уточка. Кря!'], ['sock', 'Чей-то носок. Второй опять пропал'], ['button', 'Пуговица. Кот с ней играет'], ['spoon', 'Чистая ложка. Подозрительно чистая']]
const FACE: Record<Who, string> = { cat: 'nap_cat', nino: 'nap_nino', gran: 'nap_gran', bomb: 'nap_bomb', all: 'secret' }
const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
const bare = (s: string) => s.replace(/[!?.]/g, '')
const kaB = (s: string) => `<b lang="ka">${s}</b>`
const thingRu = (t?: string) => (t === 'calendar' ? 'день рождения' : Object.values(WHAT).find(([k]) => k === t)?.[1] ?? '')
const actRu = (a: Act, who: Who) => { const d = Object.values(DID).find((x) => x.act === a)!; return NAME[who][1] ? d.she : d.he }
/** «Нино съела окно» — ровно то, что сказал ученик. */
export const says = (who: Who, act: Act, thing?: string) => [NAME[who][0], actRu(act, who), thing ? thingRu(thing) : ''].filter(Boolean).join(' ')

export const torchLevel = (kit: Kit) => (stage: HTMLElement, o: TorchOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  let alive = true
  kit.onReset(() => { alive = false })
  const mode = o.mode, wow = mode === 'wow', hear = mode === 'hear', total = o.rounds
  const pool = (o.cases ?? Object.keys(wow ? WOWS : CASES)).filter((k) => (wow ? WOWS[k] : CASES[k]))
  const deck = kit.deck(pool)
  const list = o.cases && pool.length === total ? [...pool] : Array.from({ length: total }, () => deck())
  const junk = kit.deck(JUNK)

  kit.fill(stage)
  const root = $(`<div class="st-tl m-${mode}">
    <div class="st-top"><div class="round st-head"></div><button class="st-bat" aria-label="Фонарик: постучи, чтобы загорелся ярче"><i></i><i></i><i></i><i></i></button></div>
    <div class="st-scene"><div class="st-clues"></div><span class="st-stamp" hidden></span></div>
    <div class="st-note"></div>
    <div class="st-line"></div>
    <div class="st-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.st-head'), bat = q('.st-bat'), host = q('.st-scene'), clues = q('.st-clues'), stamp = q('.st-stamp'), note = q('.st-note'), line = q('.st-line'), tray = q('.st-tray')
  const sc = createHouse(host, { lesson: kit.lessonNo(), reduced: kit.reduced(), fx })
  kit.onReset(() => sc.destroy())

  let r = 0, n = 0, streak = 0, silly = 0, phase: 'find' | 'say' | 'busy' = 'busy', items: Item[] = [], found: Item[] = [], need = 2, power = 1, first = !o.lbl && o.hint !== false, stole = false, since = 0
  const kase = () => CASES[list[r]], wdef = (): WowDef => WOWS[list[r]], key = () => (wow ? wdef().key : kase().key)
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}${wow ? 'Находки' : 'Дел раскрыто'}: <b>${n}</b> из ${total}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const label = (html: string) => { stamp.innerHTML = html; stamp.hidden = !html }

  /* ── луч ── */
  const wide = () => (streak >= 3 ? 1.4 : 1)
  const drain = () => {
    const k = Math.max(0, power); sc.power(k * wide()); bat.querySelectorAll('i').forEach((e, i) => e.classList.toggle('off', k * 4 <= i + 0.15)); bat.classList.toggle('low', phase === 'find' && k < 0.3)
    ;(window as unknown as Record<string, unknown>).__torch = { room: wow ? wdef().room : kase()?.room, found: found.length, need, battery: Math.round(k * 100) / 100, phase }
  }
  kit.every(() => {
    if (!alive || phase !== 'find' || !since) return
    power = Math.max(0, power - 0.25 / (o.battery ?? 25)); drain()
    if (power < 0.3 && power > 0.27) { fx.tick(); tip(bat, 'Фонарик садится. Постучи по нему!', 'below') }
    if (++since === 24 && !stole && r > 0) steal()
  }, 250)
  bat.onclick = () => { if (phase !== 'find') return; power = 1; untip(); kit.tone(180, 0.06, 'square', 0.05); later(() => kit.tone(1200, 0.12, 'triangle', 0.04), 90); haptic('tap'); bat.classList.remove('knock'); void bat.offsetWidth; bat.classList.add('knock'); drain() }
  // кот в темноте перекладывает улику
  function steal() {
    const free = SPOTS[room()].free.filter(([x, y]) => !items.some((it) => Math.hypot(it.x - x, it.y - y) < 20)), i = items.findIndex((it) => !it.found && !it.fixed && !it.decoy)
    if (i < 0 || !free.length || sc.lit(i)) return
    stole = true; sc.move(i, free[0][0], free[0][1]); sc.scareCat(); place(); kit.tone(700, 0.12, 'triangle', 0.03, 1100); later(() => kit.tone(900, 0.12, 'triangle', 0.03, 1300), 150)
    label('Кот что-то утащил!'); later(() => { if (alive && phase === 'find') label('') }, 1300)
  }
  const room = () => (wow ? wdef().room : kase().room)
  let drag = false, sx = 0, sy = 0, lastLit = -1
  const aim = (e: PointerEvent, touch: boolean) => { const b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top - (touch && e.pointerType !== 'mouse' ? 34 : 0); sc.beam(x, Math.max(8, y)); if (!since) since = 1; const i = items.findIndex((it, j) => !it.found && !it.decoy && sc.lit(j)); if (i !== lastLit) { lastLit = i; if (i >= 0) { kit.tone(1320, 0.1, 'triangle', 0.035); haptic('snap') } } }
  host.addEventListener('pointerdown', (e) => { if (phase !== 'find') return; drag = true; sx = e.clientX; sy = e.clientY; unghost(); aim(e, false) })
  host.addEventListener('pointermove', (e) => { if (phase === 'find' && (drag || e.pointerType === 'mouse')) aim(e, drag) })
  const up = () => { drag = false }
  host.addEventListener('pointerup', (e) => {
    if (phase === 'find' && drag && Math.hypot(e.clientX - sx, e.clientY - sy) < 10) {
      const b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top
      if (!(e.target as HTMLElement).closest('.st-clue') && sc.onCat(x, y)) { sc.scareCat(); kit.tone(620, 0.22, 'sawtooth', 0.025, 880); label('Мяу! Это была не ваза'); later(() => { if (alive && phase === 'find') label('') }, 1100) }
    }
    up()
  })
  host.addEventListener('pointercancel', up); host.addEventListener('pointerleave', up)

  /* ── раунд ── */
  function setup(): Item[] {
    const free = kit.shuffle(SPOTS[room()].free.slice()), out: Item[] = []
    const put = (ic: string, ru: string, role: Item['role'], more: Partial<Item> = {}) => { const [x, y] = free.pop()!; out.push({ ic, ru, role, x, y, h: ic.startsWith('c_') ? 74 : 42, ...more }) }
    const trash = (k: number) => { for (let i = 0; i < k; i++) { const [ic, ru] = junk(); put(ic, ru, 'decoy', { decoy: true, h: 34 }) } }
    if (wow) { const w = wdef(); need = 1
      // кот-находка большой: садится на пол, чтобы мелочь не легла поверх него
      if (w.ic.startsWith('c_')) { const f = free.findIndex(([, y]) => y >= 150); free.push(...free.splice(f, 1)) }
      put(w.ic, w.ru, 'what', w.ic.startsWith('c_') ? { y: 150, h: 78 } : { h: 54 }); trash(3); return out }
    const c = kase(), fixed = c.what.at ? { fixed: true, x: SPOTS[c.room][c.what.at === 'win' ? 'win' : 'door']![0], y: SPOTS[c.room][c.what.at === 'win' ? 'win' : 'door']![1], h: c.what.at === 'win' ? 66 : 84 } : {}
    if (hear) {
      // вывод звучит; рядом следы других дел и то же дело, но чужие следы
      need = 1
      const same = kit.shuffle(Object.keys(CASES).filter((k) => CASES[k].who === c.who && CASES[k].act !== c.act && !CASES[k].what.at && CASES[k].what.ic !== c.what.ic))[0]
      const other = kit.shuffle(Object.keys(CASES).filter((k) => CASES[k].who !== c.who && CASES[k].act !== c.act && !CASES[k].what.at && CASES[k].what.ic !== (same && CASES[same].what.ic) && CASES[k].what.ic !== c.what.ic))[0]
      put(c.what.ic, c.what.ru, 'proof', { mark: MARK[c.who][0], case: list[r] })
      put(c.what.ic, c.what.ru, 'decoy', { mark: MARK[c.alike][0] })
      for (const k of [same, other]) if (k) put(CASES[k].what.ic, CASES[k].what.ru, 'decoy', { mark: MARK[CASES[k].who][0], case: k })
      return out
    }
    if (mode === 'mix') {
      need = 3
      const pair = [`both_${c.who}_${c.alike}`, `both_${c.alike}_${c.who}`].find((k) => THINGS[k])!
      put(c.what.ic, c.what.ru, 'what', fixed); put(pair, 'Следы двоих!', 'who'); put(FACE[c.who], 'Портрет: вот кто!', 'proof'); trash(2)
      return out
    }
    need = 2
    put(c.what.ic, c.what.ru, 'what', fixed); put(MARK[c.who][0], MARK[c.who][1], 'who'); trash(Math.min(3, 1 + r))
    return out
  }
  function place() {
    clues.innerHTML = ''
    items.forEach((it, i) => {
      if (it.found) return
      const [x, y, s] = sc.spot(i), b = $(`<button class="st-clue" aria-label="${it.decoy || it.role === 'decoy' ? 'Находка' : it.ru}" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"></button>`) as HTMLButtonElement
      if (it.role !== 'decoy') b.dataset.go = 'clue'; else b.dataset.w = '1'
      b.onclick = () => void pick(i, b)
      clues.append(b)
    })
  }
  async function start() {
    if (!alive) return
    phase = 'busy'; untip(); unghost(); label(''); score(); found = []; stole = false; since = 0; lastLit = -1; power = 1
    clues.innerHTML = ''; line.innerHTML = ''; line.className = 'st-line'; tray.innerHTML = ''; root.classList.remove('say')
    items = setup()
    note.innerHTML = Array.from({ length: need }, () => '<span class="st-ev"><i>?</i></span>').join('')
    if (hear) note.innerHTML = `<button class="ear loud st-ear" aria-label="Послушать вывод">${EAR}</button><span class="st-say">Послушай и найди след, который это доказывает</span>`
    line.innerHTML = `<i class="st-todo">${wow ? 'Посвети: что красивого или вкусного в темноте?' : hear ? '' : need === 3 ? 'Найди три улики' : 'Веди луч пальцем, нажимай на улики'}</i>`
    drain()
    await sc.room(room(), items)
    if (!alive) return
    phase = 'find'; place(); drain()
    if (hear) { note.querySelector<HTMLElement>('.st-ear')!.onclick = () => kit.say(key()); kit.say(key()) }
    if (first) later(() => { if (alive && phase === 'find' && !found.length) { const b = clues.querySelector('[data-go]'); ghost(bat, b); tip(host, hear ? 'Слушай вывод и веди луч' : 'Темно! Веди пальцем — луч пойдёт за тобой', 'below') } }, 500)
  }
  async function pick(i: number, b: HTMLElement) {
    if (phase !== 'find') return
    untip(); unghost()
    if (!since) since = 1
    const it = items[i], [x, y] = sc.spot(i); sc.beam(x, y); sc.hop(i)
    if (it.role === 'decoy') {
      if (!hear) { b.remove(); it.ic === 'duck' ? kit.tone(320, 0.18, 'sawtooth', 0.04, 210) : kit.tone(500, 0.12, 'triangle', 0.04, 760); label(it.ru); later(() => { if (alive && phase === 'find') label('') }, 1500); return }
      // чужая улика: показывает своё дело
      phase = 'busy'; streak = 0; silly++; score(); fx.bad(); haptic('bad'); b.remove(); clues.hidden = true
      const own = it.case ? CASES[it.case] : { ...kase(), who: kase().alike }
      label(`${says(own.who, own.act, own.thing)}!`)
      await sc.light(true); if (!alive) return
      await sc.play((g, u, time) => drawAct(g, { who: own.who, act: own.act, thing: own.thing, u, time }), 1800); if (!alive) return
      await sc.light(false); if (!alive) return
      label(''); clues.hidden = false; phase = 'find'; kit.say(key())
      tip(note, own.who !== kase().who && own.act === kase().act ? 'Дело то, а следы чужие. Послушай, кто это сделал' : 'Это другое дело. Послушай ещё раз', 'below')
      return
    }
    it.found = true; found.push(it); b.remove(); fx.pick(); haptic('tap')
    if (!hear) { const slot = note.children[found.length - 1] as HTMLElement; slot.innerHTML = `${it.ic.startsWith('c_') ? kit.IC('t_bow') : THINGS[it.ic]}<small>${it.ru}</small>`; slot.classList.add('got') }
    drain()
    if (found.length < need) return
    if (hear) { await solved(); return }
    phase = 'say'; root.classList.add('say'); bat.classList.remove('low'); build()
  }

  /* ── вывод ── */
  type Kind = 'who' | 'what' | 'did' | 'adj'
  const kindOf = (w: string): Kind | null => (WHO[w] ? 'who' : DID[w] || w === 'იყო' ? 'did' : WHAT[w] || w === 'დაბადების დღე' ? 'what' : ['გემრიელი', 'ლამაზი', 'კარგი'].includes(w) ? 'adj' : null)
  function build() {
    const phrase = bare(kit.W(key()).ka).replace('დაბადების დღე', 'დაბადების_დღე').split(' ').map((w) => w.replace('_', ' '))
    const slots = phrase.map((w) => ({ w, kind: kindOf(w) })), want: Partial<Record<Kind, string>> = {}, have: Partial<Record<Kind, string>> = {}
    slots.forEach((s) => { if (s.kind) want[s.kind] = s.w })
    const all = (wow ? wdef().traps : kase().traps).filter((t) => kindOf(t) && want[kindOf(t)!] && t !== want[kindOf(t)!]), k = Math.min(all.length, o.traps ?? 2)
    const traps = wow ? all : Array.from({ length: k }, (_, i) => all[(r + i) % all.length])
    const order: Kind[] = ['who', 'what', 'adj', 'did'], tiles = order.flatMap((kd) => (want[kd] ? kit.shuffle([want[kd]!, ...new Set(traps.filter((t) => kindOf(t) === kd))]).map((w) => ({ w, kd })) : []))
    if (o.ru) note.innerHTML = `<span class="st-say big">${up1(kit.W(key()).ru)}</span>`
    const HINT: Record<Kind, string> = { who: 'кто', what: 'что', did: 'что сделал', adj: 'какой' }
    const lineUp = () => { line.innerHTML = slots.map((s) => (s.kind ? `<button class="st-gap k-${s.kind}${have[s.kind] ? ' got' : ''}" data-k="${s.kind}">${have[s.kind] ? kaB(have[s.kind]!) : `<small>${wow && s.kind === 'did' ? 'оказывается' : HINT[s.kind]}</small>`}</button>` : `<b class="st-fix" lang="ka">${s.w}</b>`)).join('') }
    const cta = $('<button class="cta st-light" disabled>Включить свет</button>') as HTMLButtonElement
    tray.innerHTML = `<div class="st-tiles">${tiles.map((t) => `<button class="st-tile k-${t.kd}" data-k="${t.kd}">${kaB(t.w)}</button>`).join('')}</div>`
    tray.append(cta)
    const btns = [...tray.querySelectorAll<HTMLElement>('.st-tile')]
    const sync = () => {
      let go = false
      btns.forEach((b) => { const kd = b.dataset.k as Kind, w = b.textContent!; b.classList.toggle('used', have[kd] === w); delete b.dataset.go; delete b.dataset.w; if (w !== want[kd]) b.dataset.w = '1'; else if (have[kd] !== w && !go) { b.dataset.go = '1'; go = true } })
      const full = order.every((kd) => !want[kd] || have[kd]); cta.disabled = !full
      if (full && !go) cta.dataset.go = 'light'; else delete cta.dataset.go
      lineUp()
      line.querySelectorAll<HTMLElement>('.st-gap').forEach((g) => { g.onclick = () => { if (phase === 'say' && have[g.dataset.k as Kind]) { delete have[g.dataset.k as Kind]; fx.drop(); sync() } } })
    }
    const put = (b: HTMLElement) => { if (phase !== 'say' || b.classList.contains('dead')) return; untip(); unghost(); have[b.dataset.k as Kind] = b.textContent!; fx.pick(); haptic('tap'); sync(); if (first && !cta.disabled) { ghost(cta); } }
    btns.forEach((b) => kit.draggable(b, { targets: () => [line], drop: () => put(b), tap: () => put(b) }))
    sync()
    if (first) later(() => { const g = tray.querySelector<HTMLElement>('[data-go]'); if (alive && phase === 'say' && g && !Object.keys(have).length) { ghost(g, line); tip(line, wow ? 'Не ожидал? Удивись вслух!' : 'Скажи по следам: кто и что сделал?', 'above') } }, 500)
    cta.onclick = async () => {
      if (phase !== 'say' || cta.disabled) return
      phase = 'busy'; untip(); unghost(); delete cta.dataset.go; cta.disabled = true; kit.tone(240, 0.05, 'square', 0.06)
      const bad = verdict(want, have)
      if (!bad) { await solved(); return }
      streak = 0; silly++; score(); fx.bad(); haptic('bad'); label(bad.stamp)
      await sc.light(true); if (!alive) return
      kit.tone(380, 0.4, 'sawtooth', 0.02, 180)
      await sc.play(bad.clip, bad.ms ?? 2300); if (!alive) return
      await sc.light(false); if (!alive) return
      label('')
      const i = bad.clue ? items.findIndex((it) => it.role === bad.clue || (bad.clue === 'who' && it.role === 'proof')) : -1
      if (i >= 0) { const [x, y] = sc.spot(i); sc.beam(x, y); sc.point(i) }
      for (const kd of bad.kinds) { btns.forEach((b) => { if (b.dataset.k === kd && b.textContent === have[kd]) { b.classList.add('dead'); shake(b) } }); delete have[kd] }
      phase = 'say'; sync(); tip(line, bad.tip, 'above')
    }
  }
  type Bad = { clip: (g: CanvasRenderingContext2D, u: number, time: number) => void; ms?: number; stamp: string; tip: string; clue?: 'who' | 'what'; kinds: Kind[] }
  /** Что не так — и какая из этого вышла сценка. */
  function verdict(want: Partial<Record<Kind, string>>, have: Partial<Record<Kind, string>>): Bad | null {
    const off = (Object.keys(want) as Kind[]).filter((k) => want[k] !== have[k])
    if (!off.length) return null
    if (wow) {
      const w = wdef()
      if (off.includes('adj')) { const bite = have.adj === 'გემრიელი'; return { clip: (g, u, time) => drawWow(g, { u, time, ic: w.ic, kind: bite ? 'bite' : 'frame' }), stamp: bite ? 'Вкусно? Кусь!' : 'Красиво? На стену!', tip: `${kaB(have.adj!)} — ${bite ? 'вкусный' : 'красивый'}. А тут ${bite ? 'красиво' : 'вкусно'}`, kinds: ['adj'] } }
      return { clip: (g, u, time) => drawWow(g, { u, time, ic: w.ic, kind: 'bored' }), stamp: 'И не удивился…', tip: `${kaB('იყო')} — просто «было». Удивился — ${kaB('ყოფილა')}`, kinds: ['did'] }
    }
    const c: CaseDef = kase(), who = WHO[have.who!] ?? { who: c.who, form: 's' as const }, did = DID[have.did!] ?? { act: c.act, need: 's' as const }, thing = have.what ? (have.what === 'დაბადების დღე' ? 'calendar' : WHAT[have.what][0]) : c.thing
    const act = did.act, wrongWho = who.who !== c.who, wrongAct = act !== c.act, wrongThing = thing !== c.thing
    if (wrongWho || wrongAct || wrongThing) return {
      clip: (g, u, time) => drawAct(g, { who: who.who, act, thing, u, time }), stamp: `${says(who.who, act, thing)}?!`, clue: wrongWho ? 'who' : 'what',
      tip: wrongWho ? `Смешно, но следы другие: ${MARK[c.who][1].toLowerCase()}` : `Смешно, но улика говорит другое: ${c.what.ru.toLowerCase()}`,
      kinds: [...(wrongWho ? ['who' as const] : []), ...(wrongAct ? ['did' as const] : []), ...(wrongThing ? ['what' as const] : [])],
    }
    if ('as' in did && did.as === 'saw') return { clip: (g, u, time) => drawSlept(g, { u, time }), ms: 2600, stamp: 'Ты же спал!', tip: `${kaB(have.did!)} — если видел сам. Ты понял по следам: ${kaB(want.did!)}`, kinds: ['did'] }
    if (who.form === 'm') return { clip: (g, u, time) => drawTail(g, { u, time, letter: 'მ', who: c.who }), ms: 2600, stamp: 'Хвостик отвалился!', tip: `С ${kaB('მ')} — когда видел сам. По следам: ${kaB(want.who!)}`, kinds: ['who'] }
    return { clip: (g, u, time) => drawTail(g, { u, time, letter: 'ს', who: c.who }), ms: 2600, stamp: who.form === 's' ? 'Хвостик лишний!' : 'Хвостик потерялся!', tip: who.form === 's' ? `Пришёл, ушёл, был — без хвостика: ${kaB(want.who!)}` : `Тут нужен хвостик ${kaB('ს')}: ${kaB(want.who!)}`, kinds: ['who'] }
  }
  async function solved() {
    phase = 'busy'; n++; streak++; score(); first = false; clues.innerHTML = ''; label('')
    const w = kit.W(key()), c = kase()
    root.classList.remove('say'); bat.classList.remove('low')
    line.className = 'st-line ok'; line.innerHTML = `<b class="st-full" lang="ka">${w.ka}</b>`
    note.innerHTML = `<span class="st-say big">${up1(w.ru)}</span>`; tray.innerHTML = `<small class="st-cyr">${cyr(w.ka)}</small>`
    fx.ok(); haptic('good'); kit.say(key()); burst(line, 10)
    if (streak % 3 === 0) [0, 1, 2, 3].forEach((i) => later(() => kit.tone([660, 784, 988, 1319][i], 0.16, 'triangle', 0.05), i * 110))
    await sc.light(true); if (!alive) return
    await sc.play((g, u, time) => (wow ? drawWow(g, { u, time, ic: wdef().ic, kind: 'good' }) : drawAct(g, { who: c.who, act: c.act, thing: c.thing, u, time, fancy: false })), 2700); if (!alive) return
    r++
    if (r < total) { await sc.out(); if (alive) void start() } else {
      if (!o.lbl && silly) label(`Смешных версий: ${silly}`)
      note.innerHTML = `<b class="st-fin">${wow ? 'Вот это находки!' : 'Ночь раскрыта!'}</b>`; line.innerHTML = ''; tray.innerHTML = ''
      fx.level(); await sc.out(!o.lbl); await kit.wait(o.lbl ? 400 : 1500); if (alive) done()
    }
  }
  score(); void start()
}
