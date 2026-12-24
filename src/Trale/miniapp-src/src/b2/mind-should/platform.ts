// «До поезда и после» (platformLevel): поезд стоит — ещё «надо», поезд ушёл — уже «надо было».
// Вещь бросаешь пальцем вверх, в окно вагона, или смахиваешь вниз, в чемодан «в следующий раз». На слух перрон в тумане:
// где поезд, не видно, решает только фраза. «Скажи сам» и «кому» — вещь летит от верной плитки.
import type { Kit } from '../../lessonkit/types'
import { EAR } from '../../lessonkit/icons'
import { createPlatform, type PlatformScene, type Target } from './platformScene'
import { HAULS, WHO_TURNS, type WhoTurn } from './cues'
import type { PlatformOpts } from './mechanics'
import './mind-should.css'

interface Turn { here: boolean; thing: string; key: string; words: string[]; gap: number; tiles: string[]; right: string; who?: WhoTurn['who'] }
const ABOUT: Record<string, string> = { bomb: 'Бомбора — о себе', you: 'Скажи Бомборе: тебе', nino: 'Про Нино', cat: 'Про кота', hebomb: 'Про Бомбору' }

export const platformLevel = (kit: Kit) => (stage: HTMLElement, o: PlatformOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  const mode = o.mode, throwing = mode === 'show' || mode === 'ear'
  let alive = true
  const live = () => alive
  kit.onReset(() => { alive = false })

  /* ── ходы: поезд меняется хотя бы раз, но не трижды подряд одно и то же ── */
  const turns: Turn[] = []
  if (mode === 'who') {
    const ids = (o.pool ?? Object.keys(WHO_TURNS)).filter((k) => WHO_TURNS[k])
    const deck = kit.deck(ids), list = ids.length === o.rounds ? kit.shuffle(ids) : Array.from({ length: o.rounds }, () => deck())
    for (const id of list) { const t = WHO_TURNS[id], words = W(t.key).ka.split(' '); turns.push({ here: t.here, thing: t.thing, key: t.key, words, gap: t.gap, tiles: kit.shuffle([...t.tiles]), right: words[t.gap], who: t.who }) }
  } else {
    const deck = kit.deck((o.pool ?? Object.keys(HAULS)).filter((k) => HAULS[k]))
    for (let i = 0; i < o.rounds; i++) {
      const h = HAULS[deck()]
      let here = mode === 'show' && i < 2 ? i === 0 : i === 0 ? mode !== 'ear' || Math.random() < 0.5 : Math.random() < 0.5
      if (mode !== 'show' || i > 1) { const a = turns.slice(-2); if (a.length === 2 && a[0].here === a[1].here) here = !a[0].here; if (i === o.rounds - 1 && turns.every((x) => x.here === here) && i > 0) here = !here }
      const key = here ? h.now : h.was, words = W(key).ka.split(' ')
      turns.push({ here, thing: h.thing, key, words, gap: words.length - 1, tiles: kit.shuffle([h.nowW, h.wasW]), right: here ? h.nowW : h.wasW })
    }
  }
  // туман: на слух — всегда, с фразой на глазах — с третьего хода: где поезд, говорит только последнее слово
  const foggy = (i: number) => mode === 'ear' || (mode === 'show' && i > 1)
  const twistAt = o.twist ? Math.max(1, Math.floor(o.rounds / 2)) : -1

  kit.fill(stage)
  const root = $(`<div class="ms-pf m-${mode}"><div class="round ms-head"></div>
    <div class="ms-scene"><button class="ms-zone up" aria-label="В вагон: ещё можно"><small>В вагон</small></button><button class="ms-zone down" aria-label="В чемодан: в следующий раз"><small>В следующий раз</small></button><button class="ms-thing" aria-label="Вещь: брось вверх или вниз"></button><span class="ms-stamp" hidden></span></div>
    <div class="ms-ask"></div><div class="ms-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.ms-head'), ask = q('.ms-ask'), tray = q('.ms-tray'), up = q('.ms-zone.up'), down = q('.ms-zone.down'), thing = q('.ms-thing'), stamp = q('.ms-stamp')
  const sc: PlatformScene = createPlatform(q('.ms-scene'), { lesson: kit.lessonNo(), reduced: kit.reduced(), fx })
  kit.onReset(() => sc.destroy())
  const place = () => { for (const [el, w] of [[up, 'train'], [down, 'bag'], [thing, 'thing']] as const) { const b = sc.box(w); el.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px` } }
  place(); const ro = new ResizeObserver(place); ro.observe(q('.ms-scene')); kit.onReset(() => ro.disconnect())
  if (!throwing) { up.hidden = down.hidden = thing.hidden = true }

  let r = 0, n = 0, streak = 0, clean = 0, dive = 0, busy = true, here = true, first = !o.lbl && o.hint !== false, clock = 0
  const cur = () => turns[r]
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Вещи пристроены: <b>${n}</b> из ${turns.length}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
  const whistle = (go: boolean) => { kit.tone(go ? 620 : 520, 0.28, 'square', 0.03, go ? 700 : 480); later(() => kit.tone(go ? 760 : 420, 0.4, 'square', 0.03), 300) }
  const setGo = (el: HTMLElement | null) => { root.querySelectorAll<HTMLElement>('[data-go]').forEach((x) => delete x.dataset.go); if (el) el.dataset.go = '1' }

  async function show() {
    if (!alive) return
    const t = cur()
    busy = true; untip(); unghost(); score(); stamp.hidden = true
    setGo(null)
    if (foggy(r)) { sc.fog(true); ask.innerHTML = '<span class="ms-wait">На перроне туман…</span>'; await kit.wait(500); if (!live()) return; void sc.train(t.here, true); here = t.here; whistle(false) }
    else if (t.here !== here) { ask.innerHTML = `<span class="ms-wait">${t.here ? 'Подходит следующий поезд' : 'Гудок…'}</span>`; tray.innerHTML = ''; whistle(!t.here); await sc.train(t.here, o.rounds > 4 && mode !== 'show'); here = t.here; if (!live()) return }
    root.dataset.train = foggy(r) ? 'fog' : here ? 'here' : 'gone'
    sc.guest(t.who === 'nino' || t.who === 'cat' || t.who === 'hebomb' ? t.who : null)
    sc.thing(t.thing)
    busy = false
    paintAsk(false)
    if (throwing) { setGo(t.here ? up : down); hintThrow(t) } else tiles(t)
    // время вышло — поезд просто зевает паром, вещь ждёт
    const me = r; window.clearTimeout(clock); const wait = () => { clock = window.setTimeout(() => { if (alive && r === me && !busy && here && !foggy(me)) { sc.yawn(); kit.tone(180, 0.5, 'sine', 0.03, 90); wait() } }, mode === 'show' ? 6000 : 4000) }; wait()
  }
  kit.onReset(() => window.clearTimeout(clock))
  function paintAsk(open: boolean) {
    const t = cur(), w = W(t.key), ru = open || (mode === 'show' && r < 2)
    if (mode === 'ear' && !open) {
      ask.innerHTML = `<button class="ear loud ms-ear" aria-label="Послушать">${EAR}</button><span><b>Ещё можно или уже поздно?</b><small>Слушай и бросай</small></span>`
      ask.querySelector<HTMLElement>('.ms-ear')!.onclick = () => kit.say(t.key)
      later(() => { if (alive && !busy && cur() === t) kit.say(t.key) }, 250)
      return
    }
    const phrase = t.words.map((x, i) => (!throwing && !open && i === t.gap ? '<i class="ms-gap on"></i>' : `<b lang="ka"${i === t.gap && open ? ' class="hot"' : ''}>${x}</b>`)).join(' ')
    const who = t.who ? `<small class="ms-who">${ABOUT[t.who]}</small>` : ''
    ask.innerHTML = `<span class="ms-phr">${who}<span class="ms-ph">${phrase}</span><small class="ms-ru">${ru ? up1(w.ru) : mode === 'show' ? (r === 2 ? 'Ещё можно или уже поздно? Смотри на последнее слово' : 'Держи палец на фразе — увидишь перевод') : ''}</small></span>`
    if (mode === 'show' && !open) {
      later(() => { if (alive && cur() === t) kit.say(t.key) }, 200)
      let hold = 0; const p = ask.querySelector<HTMLElement>('.ms-phr')!, ruEl = ask.querySelector<HTMLElement>('.ms-ru')!
      p.onpointerdown = () => { hold = window.setTimeout(() => { ruEl.textContent = up1(w.ru) }, 450) }; p.onpointerup = p.onpointerleave = () => clearTimeout(hold)
    }
  }
  function hintThrow(t: Turn) {
    if (!first) return
    later(() => { if (!alive || busy || cur() !== t) return; ghost(thing, t.here ? up : down); tip(ask, t.here ? 'Поезд ещё здесь — надо! Брось вещь вверх, в вагон' : 'Поезд ушёл — надо было! Смахни вещь вниз, в чемодан', 'below') }, 500)
    if (!t.here) first = false
  }
  /* ── бросок: пальцем вверх или вниз, либо нажатием на вагон и чемодан ── */
  let sy = 0, sx = 0, held = false
  thing.addEventListener('pointerdown', (e) => { if (busy) return; held = true; sx = e.clientX; sy = e.clientY; try { thing.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } unghost(); fx.pick() })
  thing.addEventListener('pointermove', (e) => { if (!held) return; const dy = e.clientY - sy; sc.carry(e.clientX - sx, dy); up.classList.toggle('over', dy < -24); down.classList.toggle('over', dy > 20) })
  const drop = (e: PointerEvent) => { if (!held) return; held = false; up.classList.remove('over'); down.classList.remove('over'); const dy = e.clientY - sy, dx = e.clientX - sx; if (e.type === 'pointerup' && dy < -28) void toss(true); else if (e.type === 'pointerup' && (dy > 20 || dx > 60)) void toss(false); else sc.carry(0, 0) }
  thing.addEventListener('pointerup', drop); thing.addEventListener('pointercancel', drop)
  up.onclick = () => void toss(true)
  down.onclick = () => { if (unpacking) unpacking(); else void toss(false) }

  async function toss(toTrain: boolean) {
    if (busy || !alive || !throwing) return
    const t = cur()
    busy = true; untip(); unghost()
    if (toTrain === t.here) { await right(t, toTrain ? 'train' : 'bag'); return }
    sc.fog(false); streak = 0; clean = 0; dive = 0; score(); fx.bad(); haptic('bad')
    stamp.innerHTML = toTrain ? 'Поезд-то ушёл!' : 'Поезд ещё здесь!'; stamp.hidden = false
    await sc.miss(toTrain ? 'cart' : 'watch')
    if (!live()) return
    stamp.hidden = true; busy = false
    if (mode === 'ear') paintAsk(true)
    tip(ask, toTrain ? `<b lang="ka">${t.right}</b> — уже поздно. Смахни вниз` : `<b lang="ka">${t.right}</b> — ещё можно. Брось в вагон`, 'below')
  }
  function tiles(t: Turn) {
    tray.innerHTML = t.tiles.map((w) => `<button class="ms-tile"${w === t.right ? ' data-go="1"' : ' data-w="1"'}><b lang="ka">${w}</b></button>`).join('')
    tray.querySelectorAll<HTMLElement>('.ms-tile').forEach((b) => { b.onclick = () => void say(b, t) })
    if (first) { first = false; later(() => { if (alive && !busy && cur() === t) tip(tray, t.who ? 'Кому это надо было? Выбери слово' : 'Поезд ещё здесь или уже ушёл? Выбери слово', 'above') }, 500) }
  }
  async function say(b: HTMLElement, t: Turn) {
    if (busy || !alive) return
    busy = true; untip(); unghost()
    const w = b.querySelector('b')!.textContent!
    if (w === t.right) { b.classList.add('used'); await right(t, t.who && !t.here ? t.who : t.here ? 'train' : 'bag'); return }
    streak = 0; clean = 0; dive = 0; score(); shake(b); fx.bad(); haptic('bad')
    const tail = /ს$/.test(w) !== /ს$/.test(t.right) && t.gap === 0
    const late = !t.who && !t.here
    stamp.innerHTML = tail ? (w.endsWith('ს') ? 'Хвостик лишний!' : 'А хвостик?') : t.who ? 'Не тому!' : late ? 'Поезд-то ушёл!' : 'Поезд ещё здесь!'; stamp.hidden = false
    await sc.miss(tail || t.who ? 'wrong' : late ? 'cart' : 'watch')
    if (!live()) return
    stamp.hidden = true; busy = false; b.classList.add('used')
    tip(tray, tail ? (w.endsWith('ს') ? 'Кто идёт — без хвостика' : 'Кому надо было — с хвостиком') : `<b lang="ka">${w}</b> — не то. Нужно: ${W(t.key).ru}`, 'above')
  }
  async function right(t: Turn, to: Target) {
    n++; streak++; clean++; score(); setGo(null)
    fx.ok(); haptic('good'); kit.say(t.key); sc.fog(false)
    paintAsk(true); burst(ask, 8)
    if (!throwing) tray.innerHTML = `<div class="ms-tr"><small>${cyr(W(t.key).ka)}</small></div>`
    if (streak % 3 === 0) { dive = 2; [0, 1, 2].forEach((i) => later(() => kit.tone([523, 659, 880][i], 0.22, 'square', 0.03), i * 150)) }
    await sc.send(to, dive > 0 && streak % 3 !== 0)
    if (dive > 0 && streak % 3 !== 0) dive--
    if (!live()) return
    r++
    await kit.wait(450); if (!live()) return
    if (r === twistAt && r < turns.length) { await brake(); if (!live()) return }
    if (r < turns.length) void show(); else void finish()
  }
  /* ── поворот: кот дёрнул стоп-кран, поезд пятится, чемодан можно закинуть обратно ── */
  let unpacking: null | (() => void) = null
  async function brake() {
    sc.guest(null); sc.thing(null); tray.innerHTML = ''; setGo(null)
    if (here) { whistle(true); await sc.train(false, true); if (!live()) return }
    stamp.innerHTML = 'Кот дёрнул стоп-кран!'; stamp.hidden = false
    kit.tone(1400, 0.7, 'sawtooth', 0.02, 300); haptic('bad')
    await sc.brake(); if (!live()) return
    here = true; root.dataset.train = 'here'; kit.say('trainhere')
    const w = W('trainhere'); ask.innerHTML = `<span class="ms-phr"><span class="ms-ph"><b lang="ka">${w.ka}</b></span><small class="ms-ru">${up1(w.ru)}</small></span>`
    down.hidden = false; down.classList.add('pulse'); setGo(down); tip(ask, 'Поезд вернулся — снова можно! Закинь чемодан в вагон', 'below')
    await new Promise<void>((res) => { let y = 0; const end = () => { if (!unpacking) return; unpacking = null; down.onpointerdown = down.onpointermove = null; res() }; unpacking = end; down.onpointerdown = (e) => { y = e.clientY }; down.onpointermove = (e) => { if (e.buttons && y - e.clientY > 24) end() } })
    if (!live()) return
    down.classList.remove('pulse'); if (!throwing) down.hidden = true
    setGo(null); untip(); stamp.hidden = true; fx.ok(); haptic('good')
    await sc.unpack(); await kit.wait(300)
  }
  async function finish() {
    setGo(null); sc.guest(null); tray.innerHTML = ''; sc.fog(false)
    ask.innerHTML = `<b class="ms-fin">${here ? 'Вагон набит, как шкаф!' : 'Поезд ушёл, а в чемодане порядок!'}</b>`
    whistle(true); fx.level(); sc.party()
    await kit.wait(o.lbl ? 700 : 1500); if (live()) done()
  }
  ;(window as unknown as Record<string, unknown>).__platform = { throw: (to: 'train' | 'bag') => void toss(to === 'train'), state: () => ({ r, here, busy, key: cur()?.key }) }
  void show()
}
