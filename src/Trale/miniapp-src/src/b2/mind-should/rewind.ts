// «Машина времени» (rewindLevel): вчерашний день на простыне. Плёнку крутишь пальцем назад — дождь летит в тучу, торт
// из угля становится румяным; ловишь миг, где всё пошло не так, собираешь «надо было…» — и день идёт заново.
// Неверная плитка не наказывает, а показывает свою смешную версию вчерашнего дня.
import type { Kit } from '../../lessonkit/types'
import { EAR } from '../../lessonkit/icons'
import { createAttic, type Attic } from './scene'
import { REELS, type Reel } from './cues'
import type { RewindOpts } from './mechanics'
import { DAYS } from './reels'
import './mind-should.css'

const FRAMES = 6, NEAR = 0.1
const ME = ['umb', 'wake', 'burnt', 'win', 'coat', 'key', 'tick', 'sleep', 'call']
const OTHER = ['umb_you', 'say_you', 'call_you', 'coat_you', 'sleep_you', 'call_nino', 'umb_he', 'cat_cake', 'cat_say']
const TO: Record<string, string> = { me: 'Бомбора говорит о себе', you: 'Скажи это Бомборе', he_bomb: 'Скажи другу про Бомбору', he_nino: 'Скажи другу про Нино', he_cat: 'Скажи другу про кота', me_cat: 'Кот говорит о себе' }

export const rewindLevel = (kit: Kit) => (stage: HTMLElement, o: RewindOpts, done: () => void) => {
  const { $, cyr, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  const W = (k: string) => kit.W(k)
  let alive = true
  const live = () => alive
  kit.onReset(() => { alive = false })
  const mode = o.mode, two = mode === 'double', movie = mode === 'movie'
  // какие катушки: по порядку, если их ровно столько, сколько нужно, иначе — колодой без повторов подряд
  const pool = (o.reels ?? (mode === 'other' ? OTHER : ME)).filter((k) => REELS[k])
  const need = o.rounds * (two ? 2 : 1)
  const deck = kit.deck(pool)
  const list = pool.length === need && o.reels ? [...pool] : Array.from({ length: need }, () => deck())

  kit.fill(stage)
  const root = $(`<div class="ms-rw m-${mode}">
    <div class="round ms-head"></div>
    <div class="ms-scene"><button class="ms-hit" hidden aria-label="Поймать миг"></button><span class="ms-stamp" hidden></span></div>
    <div class="ms-film" role="slider" aria-label="Плёнка: веди пальцем, чтобы крутить день" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="ms-frames">${Array.from({ length: FRAMES }, (_, i) => `<span class="ms-fr" data-i="${i}"><canvas></canvas></span>`).join('')}<i class="ms-play"></i></div></div>
    <div class="ms-ask"></div>
    <div class="ms-line"></div>
    <div class="ms-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.ms-head'), film = q('.ms-film'), frames = q('.ms-frames'), needle = q('.ms-play'), ask = q('.ms-ask'), line = q('.ms-line'), tray = q('.ms-tray'), hit = q('.ms-hit') as HTMLButtonElement, stamp = q('.ms-stamp')
  const sc: Attic = createAttic(q('.ms-scene'), { lesson: kit.lessonNo(), reduced: kit.reduced(), fx })
  kit.onReset(() => sc.destroy())

  let n = 0, streak = 0, r = 0, half = 0, clean = 0, phase: 'wind' | 'say' | 'busy' = 'busy', want = 1, lastTick = 1, first = !o.lbl && o.hint !== false
  const total = list.length
  const reel = (): Reel => REELS[list[r]]
  const hitT = () => (two ? (half === 0 ? 0.5 : 0) + DAYS[reel().day].hit / 2 : DAYS[reel().day].hit)
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Дни починены: <b>${n}</b> из ${total}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }

  /* ── плёнка ── */
  function seek(t: number, snap = false) {
    if (phase !== 'wind') return
    want = Math.max(0, Math.min(1, t))
    const h = hitT(), near = two ? NEAR * 0.65 : NEAR
    if (snap && Math.abs(want - h) < near) want = h
    sc.to(want)
    needle.style.left = `${want * 100}%`
    film.setAttribute('aria-valuenow', String(Math.round(want * 100)))
    if (Math.abs(want - lastTick) > 0.035) { const back = want < lastTick; lastTick = want; kit.tone(back ? 300 + want * 520 : 260 + want * 300, 0.05, 'square', 0.012) }
    const on = Math.abs(want - h) < near
    sc.shake(on)
    if (on && hit.hidden) { const [x, y, s] = sc.spot(); hit.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px`; hit.hidden = false; hit.dataset.go = '1'; hit.dataset.hit = '1'; frames.querySelectorAll<HTMLElement>('[data-go]').forEach((f) => delete f.dataset.go); haptic('snap'); kit.tone(880, 0.09, 'triangle', 0.04); if (first) { unghost(); tip(film, 'Вещь дрожит — вот он, тот самый миг. Нажми на неё!', 'above') } }
    else if (!on && !hit.hidden) { hit.hidden = true; delete hit.dataset.go; markFrame() }
  }
  const markFrame = () => { const f = frames.querySelectorAll('.ms-fr')[Math.min(FRAMES - 1, Math.floor(hitT() * FRAMES))] as HTMLElement; f.dataset.go = '1' }
  const at = (e: PointerEvent) => { const b = frames.getBoundingClientRect(); return (e.clientX - b.left) / b.width }
  let drag = false, downX = 0
  film.addEventListener('pointerdown', (e) => { if (phase !== 'wind') return; drag = true; downX = e.clientX; try { film.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } e.preventDefault(); seek(at(e)) })
  film.addEventListener('pointermove', (e) => { if (drag) seek(at(e)) })
  const up = (e: PointerEvent) => { if (!drag) return; drag = false; if (e.type !== 'pointerup') return; if (Math.abs(e.clientX - downX) < 6) toFrame(Math.max(0, Math.min(FRAMES - 1, Math.floor(at(e) * FRAMES)))); else seek(at(e), true) }
  film.addEventListener('pointerup', up); film.addEventListener('pointercancel', up)
  film.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); seek(want + (e.key === 'ArrowLeft' ? -0.05 : 0.05), true) } })
  // простое нажатие на кадр (палец не вёл; или программа чтения с экрана) — встать на этот кадр, а если миг в нём — точно на миг
  const toFrame = (i: number) => { const c = (i + 0.5) / FRAMES, h = hitT(); if (phase === 'wind') seek(Math.floor(h * FRAMES) === i ? h : c, true) }
  frames.querySelectorAll<HTMLElement>('.ms-fr').forEach((f, i) => { f.addEventListener('click', () => { if (hit.hidden) toFrame(i) }) })
  hit.onclick = () => { if (phase === 'wind') void caught() }

  /* ── раунд ── */
  const askHtml = (ru: boolean) => {
    const x = reel(), w = W(x.key), to = TO[x.who === 'he' ? `he_${x.hero}` : x.who === 'me' && x.hero === 'cat' ? 'me_cat' : x.who]
    const who = mode === 'other' || two || x.who !== 'me' ? `<small>${to}</small>` : ''
    if (o.ear && phase === 'say') return `<button class="ear loud ms-ear" aria-label="Послушать">${EAR}</button><span>${who}<b>Собери, что слышишь</b></span>`
    return `<span class="ms-face f-${x.who === 'you' ? 'you' : x.hero}">${kit.IC(String(w.ic))}</span><span>${who}<b class="ms-cue">${ru ? up1(w.ru) : x.cue}</b></span>`
  }
  const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
  async function start() {
    if (!alive) return
    phase = 'busy'; untip(); unghost(); score()
    hit.hidden = true; stamp.hidden = true; line.innerHTML = ''; line.className = 'ms-line'; tray.innerHTML = ''; root.classList.remove('say')
    if (!two || half === 0) {
      const days = two ? [REELS[list[r + 1]], REELS[list[r]]] : [reel()]
      sc.load(days)
      thumbs()
      film.classList.add('in')
    }
    ask.innerHTML = askHtml(false)
    want = two && half === 1 ? 0.5 : 1; lastTick = want
    needle.style.left = `${want * 100}%`
    sc.to(want, true)
    frames.querySelectorAll('.mark').forEach((x) => x.classList.remove('mark'))
    // три дня подряд — плёнка сама летит назад первую половину пути, со смешным звуком
    if (streak > 0 && streak % 3 === 0 && !two) { sc.dance(); kit.tone(900, 0.5, 'sawtooth', 0.02, 240); await kit.wait(500); if (!live()) return; want = lastTick = 0.62; needle.style.left = '62%'; sc.to(0.62); await kit.wait(350); if (!live()) return }
    phase = 'wind'
    markFrame()
    if (mode === 'show') frames.querySelectorAll('.ms-fr')[Math.min(FRAMES - 1, Math.floor(hitT() * FRAMES))].classList.add('mark')
    line.innerHTML = '<i class="ms-todo">Отмотай день назад: где всё пошло не так?</i>'
    if (first) later(() => { if (alive && phase === 'wind' && hit.hidden) { ghost(needle, frames.querySelectorAll('.ms-fr')[Math.floor(hitT() * FRAMES)] as HTMLElement); tip(film, 'Веди пальцем по плёнке влево — день пойдёт назад', 'above') } }, 700)
  }
  function thumbs() { requestAnimationFrame(() => { if (!alive) return; frames.querySelectorAll('canvas').forEach((c, i) => sc.thumb(c as HTMLCanvasElement, (i + 0.5) / FRAMES)) }) }
  async function caught() {
    phase = 'say'
    untip(); unghost(); hit.hidden = true; delete hit.dataset.go
    want = hitT(); sc.to(want); sc.freeze(true); needle.style.left = `${want * 100}%`
    fx.pick(); haptic('snap'); burst(film, 5)
    root.classList.add('say')
    // подсказка по-русски — только до двух верных ходов подряд; дальше решаешь по сцене, перевод — долгим нажатием
    ask.innerHTML = askHtml(!o.ear && (mode === 'show' || clean < 2) && mode !== 'other' && !two)
    const e = ask.querySelector<HTMLElement>('.ms-ear')
    if (e) { e.onclick = () => kit.say(reel().key); later(() => { if (alive && phase === 'say') kit.say(reel().key) }, 250) }
    const cue = ask.querySelector<HTMLElement>('.ms-cue')
    if (cue) { const show = () => { cue.textContent = up1(W(reel().key).ru) }; let hold = 0; cue.onpointerdown = () => { hold = window.setTimeout(show, 450) }; cue.onpointerup = cue.onpointerleave = () => clearTimeout(hold) }
    build()
  }
  function build() {
    const x = reel(), words = W(x.key).ka.split(' ')
    const lone = !x.traps.thing
    let traps: string[] = []
    if (mode === 'show') traps = n === 0 && !o.lbl ? [] : (x.traps.thing ?? x.traps.deed ?? [])
    else if (mode === 'find') traps = [...(x.traps.thing ?? x.traps.deed ?? []), ...(kit.lessonNo() >= 3 && lone ? x.traps.now ?? [] : [])]
    else if (mode === 'time') traps = [...(x.traps.now ?? []), ...(x.traps.thing ?? [])]
    else if (mode === 'other') traps = [...(x.traps.who ?? []), ...(x.traps.thing ?? [])]
    else traps = [...(x.traps.who ?? []), ...(x.traps.now ?? [])]
    traps = [...new Set(traps)].filter((t) => !words.includes(t)).slice(0, Math.max(1, 6 - words.length))
    const tiles = kit.shuffle([...words.map((w, i) => ({ w, i })), ...traps.map((w) => ({ w, i: -1 }))])
    line.innerHTML = words.map((_, i) => `<span class="ms-gap" data-i="${i}"></span>`).join('')
    tray.innerHTML = tiles.map((t) => `<button class="ms-tile" data-w="${t.i < 0 ? 1 : ''}" data-i="${t.i}"><b lang="ka">${t.w}</b></button>`).join('')
    tray.querySelectorAll<HTMLElement>('.ms-tile').forEach((b) => { if (b.dataset.i !== '-1') delete b.dataset.w })
    let i = 0, busy = false
    const mark = () => { tray.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => delete b.dataset.go); const b = tray.querySelector<HTMLElement>(`.ms-tile[data-i="${i}"]`); if (b) b.dataset.go = '1'; line.querySelectorAll('.ms-gap').forEach((g, j) => g.classList.toggle('on', j === i)) }
    mark()
    const put = async (b: HTMLElement) => {
      if (busy || phase !== 'say' || b.classList.contains('used')) return
      untip(); unghost()
      const w = b.querySelector('b')!.textContent!, bi = Number(b.dataset.i)
      if (bi === i || w === words[i]) {
        fx.pick(); haptic('tap'); b.classList.add('used'); b.dataset.i = '-2'
        const g = line.children[i] as HTMLElement; g.className = 'ms-gap got'; g.innerHTML = `<b lang="ka">${w}</b>`
        i++
        if (i < words.length) { mark(); return }
        busy = true; b.blur(); tray.querySelectorAll<HTMLElement>('[data-go]').forEach((x2) => delete x2.dataset.go)
        if (x.neg) await snatch(); else await solved()
        return
      }
      shake(b); haptic('bad')
      if (bi > i) { fx.bad(); tip(b, `${kaB(w)} — верное слово, но не ${i === 0 ? 'первое' : 'следующее'}`, 'above'); return }
      // чужая плитка: своя версия вчерашнего дня
      streak = 0; clean = 0; score(); busy = true
      b.classList.add('wrong'); fx.bad()
      const why = reason(x, w)
      stamp.innerHTML = why.stamp; stamp.hidden = false
      kit.tone(420, 0.35, 'sawtooth', 0.025, 170)
      await sc.play(why.kind)
      if (!live()) return
      stamp.hidden = true; sc.freeze(true); b.classList.add('used')
      busy = false
      tip(line, why.tip, 'above')
    }
    tray.querySelectorAll<HTMLElement>('.ms-tile').forEach((b) => kit.draggable(b, { targets: () => [line], drop: () => void put(b), tap: () => void put(b) }))
    if (first) { const g = tray.querySelector<HTMLElement>('[data-go]'); if (g) later(() => { if (alive && i === 0 && g.isConnected) { ghost(g, line); tip(line, 'Скажи по-грузински, что надо было сделать', 'above') } }, 500) }
  }
  const kaB = (s: string) => `<b lang="ka">${s}</b>`
  function reason(x: Reel, w: string): { kind: 'bad' | 'swap' | 'today'; stamp: string; tip: string } {
    const right = W(x.key).ru
    if (x.traps.now?.includes(w)) return { kind: 'today', stamp: 'Это же вчера!', tip: `${kaB(w)} — ещё можно успеть. А тут уже поздно: ${right}` }
    if (x.traps.who?.includes(w)) return /^(ნინო|კატა|ბომბორა)ს?$/.test(w)
      ? { kind: 'swap', stamp: 'Кому?', tip: w.endsWith('ს') ? `Кто идёт — без хвостика: ${kaB(w.slice(0, -1))}` : `Кому надо было — с хвостиком: ${kaB(w + 'ს')}` }
      : { kind: 'swap', stamp: 'Не тому!', tip: `${kaB(w)} — это про другого. Нужно: ${right}` }
    return { kind: 'bad', stamp: 'Другое вчера', tip: `С ${kaB(w)} вышло вот что. Нужно: ${right}` }
  }
  // «не надо было»: фраза сказана — теперь вырви вещь из рук
  async function snatch() {
    const [x, y, s] = sc.spot()
    hit.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px`; hit.hidden = false; hit.className = 'ms-hit grab'; hit.dataset.go = '1'
    sc.shake(true)
    line.classList.add('ok')
    tip(film, 'Не надо было! Смахни её с экрана', 'above')
    await new Promise<void>((res) => {
      let sx = 0, sy = 0, dragging = false, ended = false
      const end = (dx: number, dy: number) => { if (ended) return; ended = true; const l = Math.hypot(dx, dy) || 1; sc.fling(dx / l, dy / l); res() }
      hit.onpointerdown = (e) => { sx = e.clientX; sy = e.clientY; dragging = true; try { hit.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } }
      hit.onpointermove = (e) => { if (dragging) { sc.carry(e.clientX - sx, e.clientY - sy); if (Math.hypot(e.clientX - sx, e.clientY - sy) > 46) end(e.clientX - sx, e.clientY - sy) } }
      hit.onpointerup = () => { dragging = false; if (!ended) sc.carry(0, 0) }
      hit.onclick = () => end(1, -0.8)
    })
    if (!alive) return
    untip(); kit.tone(500, 0.25, 'triangle', 0.05, 1200); haptic('good')
    hit.hidden = true; hit.className = 'ms-hit'; delete hit.dataset.go; hit.onpointerdown = hit.onpointermove = hit.onpointerup = null
    hit.onclick = () => { if (phase === 'wind') void caught() }
    await kit.wait(420)
    if (live()) await solved()
  }
  async function solved() {
    phase = 'busy'
    const x = reel(), w = W(x.key)
    n++; streak++; clean++; first = false; score()
    fx.ok(); haptic('good'); kit.say(x.key); burst(line, 10)
    line.classList.add('ok'); tray.innerHTML = `<div class="ms-tr"><b>${up1(w.ru)}</b><small>${cyr(w.ka)}</small></div>`
    if (streak % 3 === 0) { [0, 1, 2, 3].forEach((i) => later(() => kit.tone([660, 784, 988, 1319][i], 0.16, 'triangle', 0.05), i * 110)) }
    sc.freeze(false)
    needle.classList.add('run'); needle.style.left = `${(two && half === 0 ? 1 : two ? 0.5 : 1) * 100}%`
    await sc.play('good')
    needle.classList.remove('run')
    if (!live()) return
    sc.shelf(DAYS[x.day].thing)
    r++
    if (two) half = half === 0 ? 1 : 0
    if (r < total) { await kit.wait(250); if (live()) void start() } else void finish()
  }
  async function finish() {
    phase = 'busy'; tray.innerHTML = ''; line.innerHTML = ''; ask.innerHTML = '<b class="ms-fin">Вчера починено!</b>'
    film.classList.remove('in')
    fx.level(); sc.party(); await kit.wait(o.lbl ? 700 : 1500)
    if (live()) done()
  }

  /* ── киносеанс (урок 15): все счастливые концы подряд ── */
  async function show() {
    root.classList.add('movie')
    ask.innerHTML = '<b class="ms-fin">Лучший день Бомборы</b>'
    head.innerHTML = 'Киносеанс на чердаке'
    line.innerHTML = ''
    const next = $('<button class="cta" data-go="1">Дальше</button>') as HTMLButtonElement
    let skip = false
    next.onclick = () => { skip = true; next.disabled = true; delete next.dataset.go }
    tray.replaceChildren(next)
    for (const k of list) {
      if (skip || !alive) break
      const w = W(REELS[k].key)
      sc.load([REELS[k]]); sc.to(0, true); kit.say(REELS[k].key)
      line.innerHTML = `<b lang="ka">${w.ka}</b>`
      sc.shelf(DAYS[REELS[k].day].thing)
      let over = false
      void sc.play('good', 1.25).then(() => { over = true })
      while (!over && !skip && alive) await kit.wait(120)
    }
    if (!alive) return
    line.innerHTML = ''; ask.innerHTML = '<b class="ms-fin">Конец. Зал аплодирует!</b>'
    fx.level(); sc.party(); await kit.wait(1600)
    if (live()) done()
  }
  // для тестов: перемотать и поймать
  ;(window as unknown as Record<string, unknown>).__rewind = { to: (t: number) => seek(t, true), hit: () => hit.click(), state: () => ({ r, phase, hit: hitT(), key: reel()?.key }) }
  score()
  if (movie) void show(); else void start()
}
