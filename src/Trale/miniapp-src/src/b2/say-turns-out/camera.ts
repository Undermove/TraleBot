// «Видел или догадался» (cameraLevel): плёнка кухонной камеры под пальцем, с инерцией. Видно сам поступок — «съел»;
// кот закрыл объектив, остались следы — «оказывается, съел». Наклеил подписи — вторая камера, о которой кот не знал,
// показывает правду. Ошибся — плёнка заедает на одном кадре, и подпись отклеивается.
import type { Kit } from '../../lessonkit/types'
import { createCctv, type Seg } from './cameraScene'
import { DEEDS, DID, OTHER_WHO, WHAT, WHO } from './cases'
import { THINGS } from './art'
import type { CameraOpts } from './mechanics'
import './say-turns-out.css'

const FR = 3, HOLD = 3.4 // кадров на отрезок и секунд на его просмотр
const up1 = (s: string) => s[0].toUpperCase() + s.slice(1)
const bare = (s: string) => s.replace(/[!?.]/g, '')
const kaB = (s: string) => `<b lang="ka">${s}</b>`
const FILMS = [['cheese!', 'milk'], ['win', 'cup!'], ['fish!', 'cheese'], ['milk!', 'win'], ['cup', 'fish!']]
const seg = (s: string): Seg => { const saw = s.endsWith('!'), id = saw ? s.slice(0, -1) : s; return { id, saw: saw && !!DEEDS[id].saw, key: saw && DEEDS[id].saw ? DEEDS[id].saw! : DEEDS[id].trace } }
const twin = (s: Seg) => (s.saw ? DEEDS[s.id].trace : DEEDS[s.id].saw)

export const cameraLevel = (kit: Kit) => (stage: HTMLElement, o: CameraOpts, done: () => void) => {
  const { $, fx, later, tip, untip, ghost, unghost, shake, burst, haptic } = kit
  let alive = true
  kit.onReset(() => { alive = false })
  const mix = o.who === 'mix', live = o.mode === 'live', build = o.mode === 'build'
  const deck = kit.deck(FILMS), films = (o.films ?? Array.from({ length: o.rounds }, () => deck())).map((f) => f.map(seg))
  const total = films.reduce((a, f) => a + f.length, 0)
  kit.fill(stage)
  const root = $(`<div class="st-cl m-${o.mode}">
    <div class="round st-head"></div>
    <div class="st-scene st-tv"><span class="st-stamp" hidden></span></div>
    <div class="st-film" role="slider" aria-label="Плёнка: веди пальцем, чтобы мотать" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="st-reel"></div><i class="st-needle"></i></div>
    <div class="st-line"></div>
    <div class="st-tray"></div></div>`)
  stage.replaceChildren(root)
  const q = (s: string) => root.querySelector<HTMLElement>(s)!
  const head = q('.st-head'), film = q('.st-film'), reel = q('.st-reel'), stamp = q('.st-stamp'), line = q('.st-line'), tray = q('.st-tray')
  const sc = createCctv(q('.st-tv'), { reduced: kit.reduced(), fx })
  kit.onReset(() => sc.destroy())
  let r = 0, n = 0, streak = 0, segs: Seg[] = [], ok: boolean[] = [], pos = 0, vel = 0, goal: number | null = null, drag = false, busy = true, first = !o.lbl && o.hint !== false, SEG = 132, raf = 0, last = 0, tick = 0, hold = 0, lap = 8
  const label = (html: string) => { stamp.innerHTML = html; stamp.hidden = !html }
  const score = () => { head.innerHTML = `${o.lbl ? o.lbl() + ' · ' : ''}Подписано: <b>${n}</b> из ${total}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  const cur = () => Math.max(0, Math.min(segs.length - 1, Math.floor(pos)))
  const next = () => ok.findIndex((x) => !x)

  /* ── плёнка: pos — в отрезках ── */
  function show() {
    const i = cur(), u = Math.max(0, Math.min(1, pos - i))
    sc.at(i, u); reel.style.transform = `translateX(${film.clientWidth / 2 - pos * SEG}px)`; film.setAttribute('aria-valuenow', String(Math.round((pos / segs.length) * 100)))
    const t = Math.floor(pos * FR); if (t !== tick) { tick = t; if (drag || Math.abs(vel) > 1) kit.tone(340 + (t % 3) * 60, 0.03, 'square', 0.012) }
    if (Number(reel.dataset.on) !== i) { reel.dataset.on = String(i); [...reel.children].forEach((e, j) => e.classList.toggle('on', j === i)); if (!busy) { if ((build || mix || live) && !ok[i] && !(live && trayAt === segs[i])) trayFor(); aim() } }
    ;(window as unknown as Record<string, unknown>).__camera = { seg: i, kind: segs[i]?.saw ? 'saw' : 'trace', pos }
  }
  const loop = (t: number) => {
    raf = 0; if (!alive || !root.isConnected) return
    const fast = (window as unknown as { __fast?: boolean }).__fast ? 3 : 1, dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016) * fast; last = t
    if (busy) { raf = requestAnimationFrame(loop); return }
    const max = segs.length - 0.001
    if (drag) hold = 0.5
    else if (goal != null) { const d = goal - pos; pos += d * Math.min(1, dt * 9); if (Math.abs(d) < 0.012) { pos = goal; goal = null; vel = 0; hold = 0 } }
    else if (Math.abs(vel) > 0.06) { pos += vel * dt; vel *= Math.exp(-dt * 3.2); hold = 0.4 }
    else if (live) { pos += dt / lap; if (ok[cur()] === false && pos - cur() > 0.985) missed(); else if (pos >= max) pos = max }
    else {
      // плёнка стоит — отрезок под иглой крутится сам, снова и снова
      vel = 0; if (hold > 0) hold -= dt; else { const i = cur(); pos += dt / HOLD; if (pos >= i + 0.985) { pos = i + 0.01; hold = 0 } }
    }
    pos = Math.max(0, Math.min(max, pos)); show()
    raf = requestAnimationFrame(loop)
  }
  const glide = (i: number) => { goal = i + 0.02; vel = 0 }
  let px = 0, pt = 0, downX = 0
  film.addEventListener('pointerdown', (e) => { if (busy || live) return; drag = true; goal = null; vel = 0; px = downX = e.clientX; pt = e.timeStamp; unghost(); try { film.setPointerCapture(e.pointerId) } catch { /* старый браузер */ } })
  film.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - px, dt = Math.max(1, e.timeStamp - pt); pos -= dx / SEG; vel = vel * 0.4 + (-dx / SEG / dt) * 1000 * 0.6; px = e.clientX; pt = e.timeStamp })
  const up = (e: PointerEvent) => { if (!drag) return; drag = false; if (Math.abs(e.clientX - downX) < 6) { vel = 0; const b = reel.getBoundingClientRect(), i = Math.floor((e.clientX - b.left) / SEG); if (i >= 0 && i < segs.length) glide(i) } else if (e.timeStamp - pt > 90) vel = 0 }
  film.addEventListener('pointerup', up); film.addEventListener('pointercancel', up)
  film.addEventListener('keydown', (e) => { if (!busy && !live && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); glide(Math.max(0, Math.min(segs.length - 1, cur() + (e.key === 'ArrowLeft' ? -1 : 1)))) } })

  /* ── наклейки ── */
  function strip() {
    SEG = Math.max(112, Math.min(150, film.clientWidth * 0.42))
    reel.innerHTML = segs.map((s, i) => `<div class="st-seg${ok[i] ? ' ok' : ''}" data-i="${i}" style="width:${SEG}px"><span class="st-frs">${'<canvas></canvas>'.repeat(FR)}</span><span class="st-tag">${ok[i] ? kaB(kit.W(s.key).ka) : ''}</span></div>`).join('')
    const draw = () => { if (alive) reel.querySelectorAll<HTMLElement>('.st-seg').forEach((e, i) => e.querySelectorAll('canvas').forEach((c, j) => sc.thumb(c, i, segs[i].saw ? [0.3, 0.55, 0.9][j] : [0.12, 0.4, 0.85][j]))) }
    requestAnimationFrame(draw); later(draw, 400); later(draw, 1500)
    reel.querySelectorAll<HTMLElement>('.st-seg').forEach((e, i) => { e.addEventListener('click', () => { if (!busy && !live) glide(i) }) })
  }
  /** Следующий верный ход — для подсказки и автоигрока: сначала встать на отрезок, потом взять его наклейку. */
  function aim() {
    root.querySelectorAll<HTMLElement>('[data-go]').forEach((e) => delete e.dataset.go)
    tray.querySelectorAll<HTMLElement>('.st-stick').forEach((b) => { b.dataset.w = '1' })
    if (busy) return
    const i = cur(), want = ok[i] ? next() : i
    if (want < 0) return
    if (want !== i) { (reel.children[want] as HTMLElement).dataset.go = `${want}`; return }
    if (build) { aimBuild(); return }
    const b = [...tray.querySelectorAll<HTMLElement>('.st-stick')].find((x) => x.dataset.key === segs[i].key); if (b) { b.dataset.go = '1'; delete b.dataset.w }
  }
  const size = (k: string) => (kit.W(k).ka.length > 22 ? ' long' : '')
  function stickers(keys: string[]) {
    tray.innerHTML = `<div class="st-sticks">${keys.map((k) => `<button class="st-stick${size(k)}" data-key="${k}">${kaB(kit.W(k).ka)}${o.ru ? `<small>${kit.W(k).ru}</small>` : ''}</button>`).join('')}</div>`
    tray.querySelectorAll<HTMLElement>('.st-stick').forEach((b) => kit.draggable(b, {
      targets: () => [...reel.querySelectorAll<HTMLElement>('.st-seg:not(.ok)'), q('.st-tv')],
      drop: (t: Element) => { const i = Number((t as HTMLElement).dataset.i ?? cur()); if (!busy && i !== cur()) pos = i + 0.6; void stick(b, i) },
      tap: () => void stick(b, cur()),
    }))
  }
  const opposite = (list: Seg[]) => list.map(twin).filter((k): k is string => !!k)
  let trayAt: Seg | null = null
  function trayFor(to = cur()) {
    if (build) { buildTiles(); return }
    const left = segs.filter((_, i) => !ok[i])
    if (live || mix) {
      const s = segs[!ok[to] ? to : Math.max(0, next())]; trayAt = s
      const more = mix && OTHER_WHO[s.key] ? OTHER_WHO[s.key] : [twin(s), ...kit.shuffle(Object.keys(DEEDS).filter((k) => DEEDS[k].who === DEEDS[s.id].who && k !== s.id && !DEEDS[k].say).map((k) => DEEDS[k].trace))]
      stickers(kit.shuffle([...new Set([s.key, ...more.filter((k): k is string => !!k)])].slice(0, 3).filter((k) => k !== undefined)))
      if (![...tray.querySelectorAll<HTMLElement>('.st-stick')].some((b) => b.dataset.key === s.key)) stickers([s.key])
      return
    }
    const keys = left.map((s) => s.key), traps = kit.shuffle(opposite(segs)).filter((k) => !keys.includes(k))
    stickers(kit.shuffle([...keys, ...traps.slice(0, Math.max(1, 4 - segs.length))]))
  }
  async function stick(b: HTMLElement, i: number) {
    if (busy || !b.isConnected) return
    untip(); unghost()
    const s = segs[i]
    if (ok[i]) { shake(b); tip(film, 'Этот отрезок уже подписан. Мотай дальше', 'above'); return }
    if (b.dataset.key === s.key) { b.classList.add('used'); await stuck(i); return }
    await jammed(i, b, b.dataset.key!)
  }
  async function jammed(i: number, b: HTMLElement, key: string) {
    // плёнка заела: кот жуёт, не жуёт, жуёт
    busy = true; streak = 0; score(); fx.bad(); haptic('bad'); aim()
    const s = segs[i], tag = reel.children[i].querySelector<HTMLElement>('.st-tag')!
    tag.innerHTML = kaB(kit.W(key).ka); tag.className = 'st-tag peel'; b.classList.add('wrong'); pos = i + 0.5; show(); sc.jam(true)
    label('Плёнку заело!')
    for (let k = 0; k < 6; k++) later(() => kit.tone(k % 2 ? 190 : 250, 0.09, 'sawtooth', 0.022), k * 160)
    await kit.wait(1150); if (!alive) return
    sc.jam(false); label(''); tag.innerHTML = ''; tag.className = 'st-tag'; b.classList.remove('wrong'); busy = false; aim()
    const other = Object.values(DEEDS).find((d) => d.trace === key || d.saw === key), sameDeed = other && (DEEDS[s.id].act === other.act && other.who === DEEDS[s.id].who)
    const sawKey = Object.values(DEEDS).some((d) => d.saw === key), ic = (k: string) => `<span class="st-tipic">${THINGS[k]}</span>`
    if (sameDeed && sawKey !== s.saw) tip(line, s.saw ? `${ic('eye')} Ты видел это сам — без «оказывается»` : `${ic('paws')} Видел сам? Нет, только следы — «оказывается»`, 'above')
    else if (mix && DEEDS[s.id].say) tip(line, `Кто говорит? ${DEEDS[s.id].say === 'me' ? 'Бомбора о себе: «я»' : DEEDS[s.id].say === 'you' ? 'Кот — Бомборе: «ты»' : 'Нино о коте: «он»'}`, 'above')
    else tip(line, 'Тут случилось другое. Посмотри отрезок ещё раз', 'above')
  }
  async function stuck(i: number) {
    busy = true; ok[i] = true; n++; streak++; first = false; score(); fx.ok(); haptic('good'); aim()
    const el = reel.children[i] as HTMLElement, s = segs[i]
    el.classList.add('ok'); el.querySelector('.st-tag')!.innerHTML = kaB(kit.W(s.key).ka); kit.say(s.key); burst(el, 7)
    line.innerHTML = `<b class="st-ru">${up1(kit.W(s.key).ru)}</b>`; line.className = 'st-line ok'
    await kit.wait(live ? 700 : 900); if (!alive) return
    if (next() < 0) { await premiere(); return }
    busy = false; line.className = 'st-line'; todo()
    if (live) { lap = Math.max(5, lap - 0.8); if (i < segs.length - 1) { glide(i + 1); trayFor(i + 1) } return }
    glide(next()); aim()
  }
  /** Лента не ждёт: не успел — отрезок уезжает в конец. */
  function missed() {
    busy = true; fx.tick(); label('Уехало! Вернётся в конце'); later(() => label(''), 1000); streak = 0; score()
    const i = cur(); segs.push(segs[i]); ok.push(false); segs.splice(i, 1); ok.splice(i, 1)
    pos = Math.min(i, segs.length - 1); sc.film(segs, mix); strip(); reel.dataset.on = ''; tray.innerHTML = ''
    later(() => { if (!alive) return; busy = false; trayFor(); show(); aim() }, 500)
  }
  const todo = () => { line.innerHTML = `<i class="st-todo">${live ? 'Лента не ждёт: успей подписать!' : build ? 'Собери подпись к отрезку' : mix ? 'Кто говорит и про кого?' : 'Видел сам или понял по следам?'}</i>` }

  /* ── сборка из плиток ── */
  let aimBuild = () => {}
  function buildTiles() {
    const i = cur(), s = segs[i], words = bare(kit.W(s.key).ka).split(' '), have: (string | null)[] = words.map(() => null)
    const d = DEEDS[s.id], tw = twin(s), extra = new Set<string>()
    if (tw) bare(kit.W(tw).ka).split(' ').forEach((w) => { if (!words.includes(w)) extra.add(w) })
    d.traps.forEach((t) => extra.add(t))
    if (extra.size < 3) { const m = { nino: 'ნინომ', gran: 'ბებია', cat: 'კატამ', bomb: 'ბომბორა', all: 'ყველა' }[d.who]; if (!words.includes(m)) extra.add(m) }
    if (extra.size < 3 && d.act === 'buy') extra.add('იყიდა')
    const kind = (w: string) => (WHO[w] ? 'who' : WHAT[w] ? 'what' : DID[w] ? 'did' : 'did')
    const tiles = [...kit.shuffle([...words, ...extra])].sort((a, b) => ['who', 'what', 'did'].indexOf(kind(a)) - ['who', 'what', 'did'].indexOf(kind(b)))
    tray.innerHTML = `<div class="st-tiles">${tiles.map((w) => `<button class="st-tile k-${kind(w)}">${kaB(w)}</button>`).join('')}</div>`
    const btns = [...tray.querySelectorAll<HTMLElement>('.st-tile')], tag = reel.children[i].querySelector<HTMLElement>('.st-tag')!
    const draw = () => { tag.innerHTML = have.some(Boolean) ? kaB(have.map((w) => w ?? '…').join(' ')) : ''; line.innerHTML = words.map((w, j) => `<button class="st-gap k-${kind(w)}${have[j] ? ' got' : ''}" data-j="${j}">${have[j] ? kaB(have[j]!) : ''}</button>`).join(''); line.querySelectorAll<HTMLElement>('.st-gap').forEach((g) => { g.onclick = () => { if (!busy) { have[+g.dataset.j!] = null; draw(); aim() } } }); btns.forEach((b) => b.classList.toggle('used', have.includes(b.textContent))) }
    aimBuild = () => { btns.forEach((b) => { delete b.dataset.go; if (words.includes(b.textContent!)) delete b.dataset.w; else b.dataset.w = '1' }); const j = words.findIndex((w, x) => have[x] !== w), b = btns.find((x) => x.textContent === words[j]); if (b) b.dataset.go = '1' }
    const put = async (b: HTMLElement) => {
      if (busy || cur() !== i) { if (!busy) buildHere(); return }
      untip(); unghost(); const w = b.textContent!, k = kind(w), j = words.findIndex((x) => kind(x) === k); if (j < 0) return
      have[j] = w; fx.pick(); haptic('tap'); draw(); aim()
      if (have.some((x) => !x)) return
      const bad = have.map((x, y) => (x === words[y] ? -1 : y)).filter((y) => y >= 0)
      if (!bad.length) { await stuck(i); return }
      const wrong = have.slice(); bad.forEach((y) => { const e = btns.find((x) => x.textContent === wrong[y]); if (e) shake(e) })
      busy = true; streak = 0; score(); fx.bad(); haptic('bad'); label('Плёнку заело!'); sc.jam(true); tag.className = 'st-tag peel'
      for (let z = 0; z < 6; z++) later(() => kit.tone(z % 2 ? 190 : 250, 0.09, 'sawtooth', 0.022), z * 160)
      await kit.wait(1150); if (!alive) return
      sc.jam(false); label(''); tag.className = 'st-tag'; busy = false; bad.forEach((y) => { have[y] = null }); draw(); aim()
      const w0 = wrong[bad[0]]!, right = words[bad[0]]
      tip(line, WHO[w0] && WHO[right] ? `${kaB(w0)} — не та форма. ${s.saw ? 'Видел сам' : 'По следам'}: ${kaB(right)}` : DID[w0]?.as === 'saw' && !s.saw ? `Видел сам? Нет, только следы: ${kaB(right)}` : s.saw && DID[w0] ? `Ты видел сам: ${kaB(right)}` : 'Посмотри отрезок ещё раз: что там было?', 'above')
    }
    btns.forEach((b) => kit.draggable(b, { targets: () => [line, reel.children[i] as HTMLElement], drop: () => void put(b), tap: () => void put(b) }))
    draw()
  }
  const buildHere = () => { if (!ok[cur()]) { buildTiles(); aim() } }

  /* ── премьера: вторая камера ── */
  async function premiere() {
    busy = true; aim(); line.className = 'st-line'; line.innerHTML = `<i class="st-todo">Кот не знал: на шкафу есть вторая камера</i>`
    const play = $('<button class="cta st-play" data-go="play">Смотреть правду</button>') as HTMLButtonElement
    tray.replaceChildren(play); film.classList.add('off')
    await new Promise<void>((res) => { play.onclick = () => { delete play.dataset.go; play.disabled = true; fx.pick(); res() } })
    if (!alive) return
    const silent = streak >= 3, list = live ? segs.map((_, i) => i).filter((i) => !segs[i].saw).slice(0, 3) : segs.map((_, i) => i)
    root.classList.add('movie'); tray.innerHTML = ''
    let notes = 0
    const piano = silent ? kit.every(() => { if (alive) kit.tone([523, 659, 784, 659, 587, 698, 880, 698][notes++ % 8], 0.12, 'triangle', 0.03) }, 170) : 0
    if (silent) label('Немое кино')
    for (const i of list) {
      line.innerHTML = `<span class="st-cap"><b lang="ka">${kit.W(segs[i].key).ka}</b><small>${up1(kit.W(segs[i].key).ru)}</small></span>`
      kit.say(segs[i].key); await sc.reveal(i, silent ? 2000 : 2500, silent); if (!alive) return
    }
    if (piano) clearInterval(piano)
    label(''); r++
    if (r < films.length) { void start(); return }
    line.innerHTML = '<b class="st-fin">Конец. Кот раскланивается!</b>'; fx.level()
    if (o.lbl) await kit.wait(300); else await sc.bow()
    if (alive) done()
  }
  async function start() {
    busy = true; root.classList.remove('movie'); film.classList.remove('off'); untip(); label(''); score()
    segs = films[r].slice(); ok = segs.map(() => false); pos = 0.02; vel = 0; goal = null; lap = 8; last = 0
    sc.film(segs, mix); strip(); reel.dataset.on = ''; todo(); film.classList.remove('in'); void film.offsetWidth; film.classList.add('in')
    trayFor(); show()
    await kit.wait(450); if (!alive) return
    busy = false; aim(); if (!raf) raf = requestAnimationFrame(loop)
    if (first) later(() => { if (!alive || busy || ok[0]) return; const b = tray.querySelector<HTMLElement>('[data-go]'); ghost(b, live ? q('.st-tv') : (reel.children[0] as HTMLElement)); tip(film, segs[0].saw ? 'Ты видишь всё сам. Тяни подпись на плёнку' : 'Объектив закрыт! Смотри, какие следы остались', 'above') }, 900)
  }
  void start()
}
