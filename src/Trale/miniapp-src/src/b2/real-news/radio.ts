// «Радио» (radioLevel): крутишь большую ручку пальцем по кругу, сквозь шум проступают станции. Поймал нужную новость —
// собираешь Бомбору на завтра так, как она велит; занавески в окне раздвигаются, и двор показывает, что вышло.
// Станции отличаются только словами. Раз за игру эфир захватывает кот: «завтра будет дождь из рыбы».
import type { Kit } from '../../lessonkit/types'
import { FACTS, ITEMS, OUTCOME, RADIO, shelfOf } from './cases'
import type { ItemId, RadioRound } from './cases'
import type { RadioOpts } from './mechanics'
import { itemSvg } from './sprites'
import { DEFS } from './places'
import { createStudio } from './scene'
import { createNoise } from './noise'
import './real-news.css'

const ZONE = 3.4, NEAR = 10, TURN = 46 // половина ширины станции, откуда её слышно, делений шкалы за оборот
const CAT = 'h_rain'
const TAU = Math.PI * 2
const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
const kaB = (s: string) => `<b lang="ka">${s}</b>`
const bonkOf = (k: string) => (k.startsWith('s_') ? 'ball' : k.startsWith('n_') ? (/snow|m9/.test(k) ? 'snowball' : /gale|wind/.test(k) ? 'leaf' : 'drop') : /cheese|khach|sold|bakery|bread/.test(k) ? 'cheese' : /conc/.test(k) ? 'note' : 'paper')

export const radioLevel = (kit: Kit) => (stage: HTMLElement, o: RadioOpts, done: () => void) => {
  const { $, fx, later, tip, untip, shake, haptic } = kit
  let alive = true
  const all = o.any ? kit.shuffle(RADIO[o.set]) : RADIO[o.set], rounds = all.slice(0, o.rounds ?? all.length)
  kit.fill(stage)
  const root = $(`<div class="rn-radio${o.lbl ? ' part' : ''}">
    <svg class="rn-defs" width="0" height="0" aria-hidden="true">${DEFS}</svg><div class="round rn-head"></div>
    <div class="rn-task" aria-live="polite"></div>
    <div class="rn-scene"></div>
    <div class="rn-cap" hidden></div>
    <div class="rn-dial"><div class="rn-text"></div><div class="rn-scale" aria-hidden="true"><div class="rn-ticks"></div><div class="rn-marks"></div><i class="rn-needle"></i></div></div>
    <div class="rn-knobwrap"><div class="rn-knob" role="slider" tabindex="0" aria-label="Ручка приёмника: крути пальцем по кругу" aria-valuemin="0" aria-valuemax="100"><i class="rn-grip"></i></div><button class="rn-catch"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="rn-ring" cx="50" cy="50" r="46" pathLength="100"/></svg><span>Лови!</span></button><i class="rn-hand" hidden></i></div>
    <div class="rn-pack" hidden></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.rn-head'), task = q('.rn-task'), cap = q('.rn-cap'), text = q('.rn-text'), scale = q('.rn-scale'), marks = q('.rn-marks'), needle = q('.rn-needle'), knob = q('.rn-knob'), grab = q('.rn-catch') as HTMLButtonElement, ring = q('.rn-ring'), hand = q('.rn-hand'), pack = q('.rn-pack')
  hand.innerHTML = kit.IC('hand')
  const studio = createStudio(q('.rn-scene'), { lesson: kit.lessonNo(), reduced: kit.reduced(), fx, tone: kit.tone })
  const noise = createNoise()
  kit.onReset(() => { alive = false; noise.stop(); studio.destroy() })

  let r = 0, n = 0, cur: RadioRound = rounds[0], st: { id: string; at: number }[] = [], pos = 50, vel = 0, goal: number | null = null, drag = false, on = -1, busy = true, rec = 0, recOn = false, lost = 0, seen = new Set<string>(), hijack: number | null = null, ownId = '', shown = false, raf = 0, last = 0, clock = 0, tick = 0, spun = false, first = o.hint !== false && !o.lbl, angle = 0
  const keysOf = (id: string) => (cur.also && id === cur.want ? (cur.go === 'e' ? [cur.want, cur.also] : [cur.also, cur.want]) : [id])
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Поймано: <b>${n}</b> из ${rounds.length}` }
  const state = window as unknown as Record<string, unknown>

  /* ── станция под стрелкой ── */
  const nearest = () => { let b = 0; st.forEach((s, i) => { if (Math.abs(s.at - pos) < Math.abs(st[b].at - pos)) b = i }); return b }
  function lines(id: string) { return keysOf(id).map((k) => kaB(kit.W(k).ka)).join('<br>') }
  function show(id: string, clear: number) {
    // чем дальше станция, тем больше букв съел шум
    if (clear >= 1) { text.innerHTML = o.hear && !shown ? `<button class="rn-read">Читать</button><i class="rn-waves">${'<u></u>'.repeat(9)}</i>` : `<span class="${keysOf(id).length > 1 || kit.W(id).ka.length > 34 ? 'two' : ''}">${lines(id)}</span>`; const b = text.querySelector<HTMLElement>('.rn-read'); if (b) b.onclick = () => { shown = true; fx.pick(); show(id, 1) }; return }
    const raw = kit.W(id).ka; let s = ''
    for (let i = 0; i < raw.length; i++) s += raw[i] === ' ' ? ' ' : ((i * 7919 + tick * 31) % 100) / 100 < clear * 0.8 ? raw[i] : '·'
    text.innerHTML = `<span class="far" lang="ka" style="opacity:${0.25 + clear * 0.6}">${s}</span>`
  }
  const speak = (id: string) => { const ks = keysOf(id); kit.say(ks[0]); if (ks[1]) later(() => { if (alive && on >= 0 && st[on].id === id && !recOn) kit.say(ks[1]) }, 3000) }
  function enter(i: number) {
    on = i
    if (cur.cat && hijack == null) { hijack = i; ownId = st[i].id; st[i].id = CAT; studio.cat('mic', 9e5); kit.tone(900, 0.25, 'sawtooth', 0.03, 200) }
    const id = st[i].id
    seen.add(id); shown = false; show(id, 1); speak(id); haptic('snap'); fx.tick(); studio.signal(1); marks.children[i]?.classList.add('seen'); root.classList.add('locked'); aim()
  }
  function leave() {
    const i = on; on = -1; root.classList.remove('locked'); studio.signal(0)
    if (hijack === i && st[i]?.id === CAT) { st[i].id = ownId; studio.cat('grief', 1600); marks.children[i]?.classList.remove('seen'); for (let k = 0; k < 5; k++) later(() => kit.tone(300 + k * 90, 0.07, 'sawtooth', 0.025), k * 60); tip(scale, 'Кот обиделся и шипит помехами', 'below'); later(untip, 1800) }
    aim()
  }
  /** Следующий верный ход — для подсказки и автоигрока. */
  function aim() {
    root.querySelectorAll<HTMLElement>('[data-go]').forEach((e) => delete e.dataset.go)
    if (busy) return
    const i = st.findIndex((s) => s.id === cur.want), at = on >= 0 && st[on].id === cur.want
    if (at && !recOn) { if (cur.word) return; grab.dataset.go = '1'; return }
    const m = marks.children[i >= 0 ? i : (hijack != null ? st.findIndex((_, j) => j !== hijack) : 0)] as HTMLElement | undefined; if (m) m.dataset.go = '1'
  }
  function draw() {
    needle.style.left = `${pos}%`; angle = ((pos - 50) / TURN) * 360; knob.style.setProperty('--a', `${angle}deg`); knob.setAttribute('aria-valuenow', String(Math.round(pos)))
    state.__radio = { station: on >= 0 ? st[on].id : null, locked: on >= 0, drift: !!o.drift, tune: (id: string) => { const s = st.find((x) => x.id === id); if (s) goal = s.at } }
  }
  const loop = (t: number) => {
    raf = 0; if (!alive || !root.isConnected) return
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016) * ((window as unknown as { __fast?: boolean }).__fast ? 3 : 1); last = t; clock += dt
    if (!busy) {
      const was = pos
      if (goal != null) { const d = goal - pos; pos += d * Math.min(1, dt * 7); if (Math.abs(d) < 0.12) { pos = goal; goal = null } vel = 0 }
      else if (!drag) { pos += vel * dt; vel *= Math.exp(-dt * 6) }
      const i = nearest(), d = pos - st[i].at, a = Math.abs(d)
      // шкала старая: волна уплывает, её держат пальцем; в первых уроках станция прилипает сама
      if (o.drift && a < NEAR && goal == null) pos += (Math.sin(clock * 1.700 + i) + Math.sin(clock * 0.9)) * (recOn ? 2.600 : 0.9) * dt
      else if (!drag && goal == null && a < ZONE * 1.500) pos -= d * Math.min(1, dt * 9)
      pos = Math.max(0, Math.min(100, pos))
      const notch = Math.floor(pos / 2); if (notch !== tick) { tick = notch; if (Math.abs(pos - was) > 0.02 && drag) haptic('soft') }
      const lock = Math.abs(pos - st[i].at) < ZONE
      if (lock && on !== i) { if (on >= 0) leave(); enter(i) } else if (!lock && on >= 0) leave()
      const clear = lock ? 1 : Math.max(0, 1 - (a - ZONE) / NEAR); noise.level(lock ? 0.06 : 0.25 + (1 - clear) * 0.75)
      if (!lock) { if (clear > 0) { show(st[i].id, clear); studio.signal(clear * 0.6) } else { text.innerHTML = '<i class="rn-hiss">ш-ш-ш…</i>'; studio.signal(0) } }
      if (recOn) {
        if (on >= 0) { rec += dt / (o.drift ? 2.200 : 0.9); lost = 0 } else { lost += dt; rec = Math.max(0, rec - dt * 0.5) }
        ring.style.strokeDashoffset = String(100 - Math.min(1, rec) * 100)
        if (lost > 1.300) { recOn = false; rec = 0; ring.style.strokeDashoffset = '100'; root.classList.remove('rec'); fx.bad(); tip(scale, 'Волна уплыла! Подкрути ручку и лови снова', 'below'); aim() } else if (rec >= 1 && on >= 0) { recOn = false; root.classList.remove('rec'); void caught() }
      }
      draw()
    }
    raf = requestAnimationFrame(loop)
  }

  /* ── ручка: крутим по кругу; по шкале можно просто нажать ── */
  let pa = 0
  const ang = (e: PointerEvent) => { const b = knob.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) }
  const free = () => { spun = true; hand.hidden = true; goal = null; untip() }
  knob.addEventListener('pointerdown', (e) => { if (busy) return; drag = true; vel = 0; pa = ang(e); free(); knob.classList.add('on'); try { knob.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } })
  knob.addEventListener('pointermove', (e) => { if (!drag || busy) return; const a = ang(e); let d = a - pa; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; pa = a; const v = (d / TAU) * TURN; pos = Math.max(0, Math.min(100, pos + v)); vel = v * 20 })
  const up = () => { drag = false; knob.classList.remove('on') }
  knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up)
  knob.addEventListener('keydown', (e) => { if (busy) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); free(); pos = Math.max(0, Math.min(100, pos + (e.key === 'ArrowLeft' ? -2 : 2))) } })
  scale.addEventListener('click', (e) => { if (busy) return; const b = scale.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 100; free(); const i = st.reduce((k, s, j) => (Math.abs(s.at - x) < Math.abs(st[k].at - x) ? j : k), 0); goal = Math.abs(st[i].at - x) < 6 ? st[i].at : x })

  grab.addEventListener('click', () => {
    if (busy || recOn) return
    if (on < 0) { shake(grab); fx.bad(); tip(scale, 'Здесь один шум. Крути дальше', 'below'); return }
    untip(); fx.pick(); recOn = true; rec = 0; lost = 0; root.classList.add('rec'); if (o.drift) tip(scale, 'Идёт запись — держи волну!', 'below'); aim()
  })

  /* ── поймал: та ли новость? ── */
  async function caught() {
    const id = st[on].id
    if (id === CAT) { await believed(); return }
    if (id !== cur.want) {
      busy = true; aim(); fx.bad(); haptic('bad'); studio.bonk(bonkOf(id)); studio.mood('think'); ring.style.strokeDashoffset = '100'
      await kit.wait(900); if (!alive) return
      tip(scale, `Не та новость: «${up1(kit.W(id).ru)}»`, 'below'); studio.mood('happy'); busy = false; aim(); return
    }
    n++; score(); fx.ok(); haptic('good'); untip(); ring.style.strokeDashoffset = '100'; noise.level(0)
    busy = true; aim(); studio.cat('wow'); await kit.wait(500); if (alive) shelf()
  }
  async function believed() {
    busy = true; aim(); ring.style.strokeDashoffset = '100'; fx.pick(); noise.level(0); root.classList.add('tmr')
    caption(CAT, 'თევზის', true); await studio.tomorrow('bucket', { place: 'sun', items: ['bucket'] }); if (!alive) return
    fx.bad(); caption(CAT, 'თევზის', true, 'Рыба с неба не упала. Эфир захватил кот!')
    await next('Крутить дальше'); if (!alive) return
    hide(); await studio.back(); if (!alive) return
    if (hijack != null) { st[hijack].id = ownId; marks.children[hijack]?.classList.remove('seen') }
    on = -1; root.classList.remove('locked', 'tmr'); busy = false; pos = Math.max(2, Math.min(98, pos + (pos > 50 ? -9 : 9))); studio.cat('happy', 1); aim()
  }
  /* ── подпись под сценкой ── */
  function caption(key: string, hi: string, ru: boolean, extra = '') {
    cap.hidden = false
    cap.innerHTML = `<b lang="ka">${kit.W(key).ka.split(' ').map((w) => (w === hi ? `<mark>${w}</mark>` : w)).join(' ')}</b>${ru ? `<small>${up1(kit.W(key).ru)}</small>` : ''}${extra ? `<em>${extra}</em>` : ''}`
  }
  const hide = () => { cap.hidden = true; cap.innerHTML = ''; pack.hidden = true; pack.innerHTML = '' }
  const next = (label: string) => new Promise<void>((res) => {
    pack.hidden = false; pack.innerHTML = `<button class="cta rn-next" data-go="1">${label}</button>`
    pack.querySelector<HTMLElement>('.rn-next')!.onclick = () => { fx.pick(); res() }
  })

  /* ── собираем Бомбору ── */
  function shelf(redo = false) {
    const key = cur.want, f = FACTS[key]; let pick: ItemId | null = null
    root.classList.remove('tmr'); root.classList.add('packing'); pack.hidden = false; studio.wear([]); studio.mood('happy'); cap.hidden = true
    task.innerHTML = `<span>${f.kind === 'sad' || key.startsWith('s_') ? 'Что взять на стадион?' : 'Что взять Бомборе с собой?'}</span>`
    const ks = keysOf(key)
    pack.innerHTML = `<button class="rn-news" aria-label="Послушать ещё раз"><i>${kit.EAR}</i><span class="${ks.length > 1 ? 'two' : ''}">${redo ? kaB(kit.W(key).ka.replace(f.hi, `<mark>${f.hi}</mark>`)) : lines(key)}${o.ru && ks.length === 1 ? `<small>${up1(kit.W(key).ru)}</small>` : ''}</span></button>
      <div class="rn-shelf">${kit.shuffle([...shelfOf(key)]).map((k) => `<button class="rn-item" data-k="${k}">${itemSvg(k)}<small>${ITEMS[k].ru}</small></button>`).join('')}</div><button class="cta rn-go" disabled>Наступает завтра</button>`
    const go = pack.querySelector<HTMLButtonElement>('.rn-go')!, btns = [...pack.querySelectorAll<HTMLElement>('.rn-item')]
    pack.querySelector<HTMLElement>('.rn-news')!.onclick = () => speakBoth(ks)
    const mark = () => btns.forEach((b) => { b.classList.toggle('on', b.dataset.k === pick); if (b.dataset.k === f.need && pick !== f.need) b.dataset.go = '1'; else delete b.dataset.go })
    const take = (b: HTMLElement) => { pick = b.dataset.k as ItemId; fx.drop(); haptic('pop'); untip(); kit.unghost(); studio.wear(ITEMS[pick].on); studio.mood('cheer'); go.disabled = false; if (pick === f.need) go.dataset.go = '2'; else delete go.dataset.go; mark() }
    btns.forEach((b) => kit.draggable(b, { targets: () => [q('.rn-scene')], drop: () => take(b), tap: () => take(b) }))
    go.onclick = () => { if (pick) void morning(pick) }
    mark()
    if (first && !redo) { first = false; later(() => { if (alive && !pick && pack.isConnected) { kit.ghost(btns[1], q('.rn-scene')); tip(pack.querySelector('.rn-shelf'), 'Одень Бомбору так, как сказали по радио', 'above') } }, 700) }
  }
  const speakBoth = (ks: string[]) => { fx.pick(); kit.say(ks[0]); if (ks[1]) later(() => { if (alive) kit.say(ks[1]) }, 3000) }
  async function morning(pick: ItemId) {
    const key = cur.want, f = FACTS[key], ok = pick === f.need, act = OUTCOME[f.kind]
    kit.unghost(); untip(); fx.pick(); hide(); root.classList.remove('packing'); root.classList.add('tmr'); task.innerHTML = '<span>Наступило завтра…</span>'
    later(() => { if (alive) { if (ok) fx.level(); else { kit.tone(330, 0.2, 'triangle', 0.09, 300); later(() => kit.tone(262, 0.22, 'triangle', 0.09, 235), 220); later(() => kit.tone(196, 0.5, 'triangle', 0.1, 140), 460) } } }, 900)
    if (ok) caption(key, f.hi, true)
    await studio.tomorrow(ok ? act.ok : act.bad, { place: f.place, items: ITEMS[pick].on, icon: f.icon, stage: f.stage }); if (!alive) return
    if (!ok) {
      // новость ещё раз, чисто и с текстом; переодеть можно сразу
      kit.say(key); haptic('bad'); caption(key, f.hi, true, up1(f.why)); await next('Переодеть'); if (!alive) return
      hide(); await studio.back(); if (alive) shelf(true); return
    }
    await kit.wait(o.lbl ? 500 : 900); if (!alive) return
    r++
    if (r >= rounds.length) { task.innerHTML = '<span>Эфир окончен!</span>'; await kit.wait(500); if (alive) done(); return }
    hide(); await studio.back(); if (alive) start()
  }

  /* ── слово едет по шкале ── */
  function wordRide() {
    busy = true; aim(); const ws = kit.W(cur.want).ka.split(' '), more = [cur.st[1], cur.st[2]].flatMap((k) => kit.W(k).ka.split(' ')), line = [...ws.slice(0, 1), ...kit.shuffle([...ws.slice(1), ...more.slice(0, 4)])]
    root.classList.add('ride'); task.innerHTML = `<span>${cur.ask}, пока едет</span>`; text.innerHTML = '<div class="rn-ride"></div>'
    const lane = text.querySelector<HTMLElement>('.rn-ride')!; let i = 0, got = false
    kit.say(cur.want)
    const send = () => {
      if (!alive || got || !lane.isConnected) return
      const w = line[i++ % line.length], b = $(`<button class="rn-word" lang="ka">${w}</button>`); if (w === cur.word) b.dataset.go = '1'
      b.addEventListener('pointerdown', () => tap(b, w)); b.addEventListener('click', () => tap(b, w)); b.addEventListener('animationend', () => b.remove()); lane.append(b); fx.tick()
      later(send, kit.reduced() ? 1900 : 1350)
    }
    const tap = (b: HTMLElement, w: string) => {
      if (got || b.classList.contains('hit')) return
      if (w !== cur.word) { b.classList.add('hit'); fx.bad(); haptic('bad'); studio.bonk('paper'); tip(text, `${kaB(w)} — другое слово. Жди своё`, 'below'); return }
      got = true; delete b.dataset.go; b.classList.add('win'); fx.ok(); haptic('good'); kit.burst(b, 10); n++; score(); studio.cat('wow'); studio.mood('cheer')
      later(() => { if (!alive) return; r++; if (r >= rounds.length) done(); else start() }, 1300)
    }
    send()
  }

  function start() {
    cur = rounds[r]; busy = true; hide(); root.classList.remove('tmr', 'packing', 'locked', 'rec', 'ride'); score(); studio.wear([]); studio.mood('happy')
    seen = new Set(); hijack = null; ownId = ''; on = -1; rec = 0; recOn = false; goal = null; vel = 0
    const step = 84 / cur.st.length; st = kit.shuffle([...cur.st]).map((id, i) => ({ id, at: 8 + step * (i + 0.5) + (Math.random() - 0.5) * step * 0.35 }))
    pos = 1.500; text.innerHTML = '<i class="rn-hiss">ш-ш-ш…</i>'; marks.innerHTML = st.map((s) => `<i class="rn-mark" style="left:${s.at}%"></i>`).join('')
    task.innerHTML = `<span>${cur.ask}</span>`; draw()
    if (cur.word) { wordRide(); return }
    busy = false; aim(); if (!raf) { last = 0; raf = requestAnimationFrame(loop) }
    if (first && !spun) later(() => { if (alive && !spun && !busy) { hand.hidden = false; tip(text, 'Крути ручку: в шуме прячутся станции', 'above') } }, 900)
  }
  start()
}
