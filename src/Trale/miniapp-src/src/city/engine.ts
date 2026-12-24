// @ts-nocheck — движок по образцу «Моего дня» (myday/engine.ts): рисует DOM сам, внутри корня .md (myday.css + city.css).
// Модуль «Город» (ქალაქი): тридцать уроков в шести актах — «Где это?», «Такси», «Откуда и докуда», «Кафе», «Рынок»,
// «Прогулка с Нино»; урок 15 — проверка «Где я и куда еду», урок 30 — финал «Встреча в центре».
// Каждый урок, кроме первого, начинается с разминки на том, что уже было (в том числе на «Моём дне» и «Знакомстве»),
// новое даётся маленькой порцией, а в конце смешивается со старым. Задания идут колодой — одно и то же не подряд.
// Каждое мини-правило сначала показывает мультик с Бомборой. Записи — public/audio/city/<id>.m4a (ElevenLabs «Alice»,
// eleven_v4, ka); разминки на «Моём дне» берут записи оттуда (id «md:…»). Звук сам не повторяется — только по кнопке.
import { haptic, isMuted, playClip, registerAudioContext } from '../alphabet/games/fx'
import { ICON as MD_ICON, EAR, BACK } from '../myday/icons'
import { bomboraBody, bomboraHead, bomboraRig, catBody } from '../myday/puppets'
import { CITY_ICON } from './icons'
import { FOOD_ART } from './foodArt'
import { makeTaxiScene } from './diorama'

export const CITY_LESSONS = 15
const ICON = { ...MD_ICON, ...CITY_ICON, ...FOOD_ART }
// картинка слова: у словоформ (კაფეში, კაფედან) — картинка самого места
const IC = k => ICON[WORD[k]?.ic ?? k] ?? ICON[k] ?? ''

// ───────── Общее: транскрипция, звук, вибрация ─────────
// Транскрипция — та же таблица, что cyr() в мини-аппе (verbs/types.ts)
const CYR = { ა: 'а', ბ: 'б', გ: 'г', დ: 'д', ე: 'э', ვ: 'в', ზ: 'з', თ: 'т', ი: 'и', კ: 'к’', ლ: 'л', მ: 'м', ნ: 'н', ო: 'о', პ: 'п’', ჟ: 'ж', რ: 'р', ს: 'с', ტ: 'т’', უ: 'у', ფ: 'п', ქ: 'к', ღ: 'гх', ყ: 'къ', შ: 'ш', ჩ: 'ч', ც: 'ц', ძ: 'дз', წ: 'ц’', ჭ: 'ч’', ხ: 'х', ჯ: 'дж', ჰ: 'х' }
const cyr = s => [...s].map(c => CYR[c] ?? c).join('')
const $ = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1])
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }

// Записи: WebAudio — без задержки на касание; контекст будим первым касанием, до того играет <audio>
let ac = null
const buffers = {}, raw = {}
const clipUrl = id => id.startsWith('md:') ? `/audio/myday/${id.slice(3)}.m4a` : `/audio/city/${id}.m4a`
const clipOf = k => WORD[k]?.a ?? k
function fetchClip(id) {
  if (!raw[id]) raw[id] = fetch(clipUrl(id)).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
  return raw[id]
}
async function decode(id) {
  if (buffers[id] || !ac) return
  const ab = await fetchClip(id)
  if (!ab || buffers[id]) return
  try { buffers[id] = await ac.decodeAudioData(ab.slice(0)) } catch {}
}
async function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return
  ac = new C(); registerAudioContext(ac); try { await ac.resume() } catch {}
  Object.keys(raw).forEach(decode)
}
function say(id) {
  if (isMuted() || !id) return
  id = clipOf(id)
  if (ac && ac.state === 'running' && buffers[id]) {
    const s = ac.createBufferSource(); s.buffer = buffers[id]; s.connect(ac.destination); s.start()
  } else { void playClip(clipUrl(id)); decode(id) }
}
function tone(freq, dur, type = 'sine', gain = 0.1, slide) {
  if (isMuted() || !ac || ac.state !== 'running') return
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur)
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02)
}
// Щелчок стрелки по часам — «выбор» в Telegram, самая лёгкая отдача
function selection() {
  try { const h = window.Telegram?.WebApp?.HapticFeedback; if (h) h.selectionChanged(); else navigator.vibrate?.(4) } catch {}
}
const fx = {
  pick: () => { tone(620, 0.05, 'triangle', 0.07); haptic('tap') },
  drop: () => { tone(200, 0.12, 'sine', 0.2, 90); haptic('snap') },
  tick: () => { tone(1100, 0.025, 'square', 0.025); selection() },
  ok: () => { tone(784, 0.1, 'triangle', 0.1); setTimeout(() => tone(1047, 0.16, 'triangle', 0.1), 80); haptic('good') },
  bad: () => { tone(170, 0.18, 'square', 0.05, 120); haptic('bad') },
  level: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.09), i * 90)); haptic('pop') },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.1), i * 110)); haptic('good') },
}
// Искры из точки: попал — вокруг цели разлетается эмаль
const SPARK = ['#F5B820', '#E01A3C', '#1B5FB0', '#3E8E41']
function burst(target, n = 14) {
  if (reduced() || !target?.isConnected) return
  const r = target.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'spark'
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70
    p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = SPARK[i % SPARK.length]
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px')
    main.append(p); setTimeout(() => p.remove(), 700)
  }
}
// Конфетти в конце урока: падает сверху
function confetti() {
  if (reduced()) return
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i'); p.className = 'confetti'
    p.style.left = Math.random() * 100 + 'vw'; p.style.background = SPARK[i % SPARK.length]
    p.style.animationDelay = Math.random() * 0.5 + 's'; p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg')
    p.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px')
    main.append(p); setTimeout(() => p.remove(), 2600)
  }
}

let main = null
let exitFn = () => {}, doneFn = () => {}

// Таймеры живут, пока открыта игра: при выходе всё гасится разом
let epoch = 0
const later = (fn, ms) => { const e = epoch; setTimeout(() => e === epoch && main && fn(), reduced() ? Math.min(ms, 400) : ms) }
const intervals = []
const every = (fn, ms) => { const id = setInterval(fn, ms); intervals.push(id); return id }
function reset() { epoch++; intervals.splice(0).forEach(clearInterval); untip(); unghost() }

// Подсказка-пузырь у элемента: одна за раз
let tipEl = null
function tip(target, html, place = 'above') {
  untip()
  const host = main?.querySelector('.game')
  if (!host || !target?.isConnected) return
  tipEl = $(`<div class="tip ${place}" role="status">${html}</div>`)
  host.append(tipEl)
  const pos = () => {
    if (!tipEl || !target.isConnected) return
    const h = host.getBoundingClientRect(), r = target.getBoundingClientRect(), w = tipEl.offsetWidth
    let left = r.left - h.left + r.width / 2 - w / 2
    left = Math.max(0, Math.min(left, h.width - w))
    tipEl.style.left = left + 'px'
    tipEl.style.setProperty('--ax', Math.max(14, Math.min(w - 14, r.left - h.left + r.width / 2 - left)) + 'px')
    // подсказка не вылезает за низ экрана (иначе страница начинает прокручиваться): тогда — над элементом
    const below = place !== 'above' && r.bottom + 12 + tipEl.offsetHeight < innerHeight - 8
    tipEl.classList.toggle('above', !below); tipEl.classList.toggle('below', below)
    tipEl.style.top = (below ? r.bottom - h.top + 12 : Math.max(-h.top + 4, r.top - h.top - tipEl.offsetHeight - 12)) + 'px'
  }
  pos(); tipEl._pos = pos
}
function untip() { tipEl?.remove(); tipEl = null }
const onResize = () => tipEl?._pos()

// Рука показывает первый ход: тап или перетаскивание
let ghostEl = null
function ghost(from, to) {
  unghost()
  const host = main?.querySelector('.game')
  if (!host || !from?.isConnected) return
  const h = host.getBoundingClientRect()
  const c = el => { const r = el.getBoundingClientRect(); return [r.left - h.left + r.width / 2, r.top - h.top + r.height / 2] }
  const [x1, y1] = c(from), [x2, y2] = to ? c(to) : [x1, y1]
  ghostEl = $(`<div class="hg ${to ? 'drag' : 'tap'}"></div>`)
  Object.entries({ '--x1': x1, '--y1': y1, '--x2': x2, '--y2': y2 }).forEach(([k, v]) => ghostEl.style.setProperty(k, v + 'px'))
  host.append(ghostEl)
}
function unghost() { ghostEl?.remove(); ghostEl = null }

// Перетаскивание пальцем; короткий тап — тоже ход (для тех, кто не догадается тащить)
function draggable(el, { targets, drop, tap }) {
  let sx, sy, moved = false, id = null, lastOver = null
  el.classList.add('drag-src')
  const hit = e => targets().find(x => { const r = x.getBoundingClientRect(); return e.clientX >= r.left - 12 && e.clientX <= r.right + 12 && e.clientY >= r.top - 12 && e.clientY <= r.bottom + 12 })
  el.addEventListener('pointerdown', e => {
    if (el.classList.contains('used') || el.disabled) return
    id = e.pointerId; try { el.setPointerCapture(id) } catch {}
    sx = e.clientX; sy = e.clientY; moved = false; lastOver = null; el.classList.add('lift'); el.style.transition = ''; fx.pick(); unghost()
  })
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return
    const dx = e.clientX - sx, dy = e.clientY - sy
    if (Math.hypot(dx, dy) > 6) moved = true
    el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08) rotate(${dx / 40}deg)`
    const t = hit(e); targets().forEach(x => x.classList.toggle('over', x === t))
    // над целью — лёгкий «щелчок» под пальцем
    if (t && t !== lastOver) selection()
    lastOver = t
  })
  const end = e => {
    if (e.pointerId !== id) return
    id = null; el.classList.remove('lift')
    const t = moved ? hit(e) : null
    targets().forEach(x => x.classList.remove('over'))
    el.style.transition = 'transform .28s cubic-bezier(.3, 1.5, .5, 1)'; el.style.transform = ''
    if (!moved) return tap?.()
    if (t) drop(t)
  }
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end)
}
const shake = el => { el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); later(() => el.classList.remove('bounce'), 400) }

// ───────── Колода ─────────

// Колода: каждый вариант выпадает по разу, прежде чем повториться, и только что виденное не идёт первым —
// без этого случайный выбор подсовывал одно и то же задание несколько раз подряд
const recent = []
function deck(pool) {
  let bag = []
  return () => {
    if (!bag.length) {
      bag = shuffle(pool)
      if (bag.length > 2) bag.sort((a, b) => recent.includes(a) - recent.includes(b))
    }
    const x = bag.shift(); recent.unshift(x); recent.length = Math.min(recent.length, Math.max(1, Math.floor(pool.length / 2)))
    return x
  }
}

/* ───────── каркас игры: шаги одна за другой ───────── */
function runGame({ title, sub, levels, end }) {
  reset()
  const g = $(`<div class="game"><div class="top"><button class="back" aria-label="К модулю">${BACK}</button><div class="ttl"><span class="eyebrow">${sub}</span><b>${title}</b></div></div>
    <div class="steps">${levels.map(() => '<i></i>').join('')}</div><div class="stage"></div></div>`)
  g.querySelector('.back').onclick = () => { fx.pick(); exitFn() }
  main.replaceChildren(g); window.scrollTo?.(0, 0)
  const stage = g.querySelector('.stage'), dots = [...g.querySelectorAll('.steps i')]
  let k = 0
  function go() {
    untip(); unghost(); stage.classList.remove('fill'); stage.style.height = ''
    dots.forEach((d, i) => d.className = (i < k ? 'done' : i === k ? 'now' : '') + (levels[i].review ? ' rev' : ''))
    if (k >= levels.length) { stage.replaceChildren(); return end(stage) }
    const L = levels[k]
    // Перед шагом — его название крупно, одной строкой: так текст приходит порциями
    // Разминка помечена отдельно: «это ты уже делал» — чтобы новое не пугало
    stage.replaceChildren($(L.review
      ? `<div class="lvl rev"><span>Разминка · уже знаешь</span><b>${L.name}</b></div>`
      : `<div class="lvl"><span>Шаг ${k + 1} из ${levels.length}</span><b>${L.name}</b></div>`))
    later(() => { stage.replaceChildren(); window.scrollTo?.(0, 0); let fin = false; L.run(stage, () => { if (fin) return; fin = true; k++; fx.level(); later(go, 500) }) }, k === 0 ? 900 : 1200)
  }
  go()
}
// Итог урока: что выучил (можно послушать), «Ещё раз» и «Дальше» — к короткой проверке
function endCard(stage, { big, text, items, again, bank }) {
  const c = $(`<div class="card end"><span class="eyebrow">${big}</span><p class="soft">${text}</p>
    ${items ? `<div class="rrows">${items.map(([a, ka, ru, ic]) => `<button class="rrow" data-a="${a}"><span class="ic">${IC(ic) ?? ''}</span><span class="ka" lang="ka">${ka}</span><span class="tr">${ru}</span></button>`).join('')}</div>` : ''}
    ${bank ? bankEl(bank) : ''}
    <div class="cta-row"><button class="cta ghost again">Ещё раз</button><button class="cta nx" id="level-next">Дальше</button></div></div>`)
  c.querySelectorAll('.rrow').forEach(r => r.onclick = () => { fx.pick(); say(r.dataset.a) })
  c.querySelector('.again').onclick = () => { fx.pick(); again() }
  c.querySelector('.nx').onclick = () => { fx.pick(); doneFn() }
  stage.append(c); fx.win(); confetti()
  if (bank) countUp(c.querySelector('.bank b'), bank)
  // кнопки всегда на экране: не влезает — карточка ужимается по экрану, список фраз листается внутри
  c.fit = () => { c.style.maxHeight = ''; const r = c.getBoundingClientRect(), room = innerHeight - r.top - padBottom() - 2; if (r.height > room) c.style.maxHeight = `${Math.max(240, room)}px` }
  return c
}
// Копилка: сколько слов и фраз уже знаешь — число дотикивает до нового значения
const bankEl = ([was, now]) => `<div class="bank"><span>Слов и фраз в копилке</span><b>${was}</b>${now > was ? `<i>+${now - was}</i>` : ''}</div>`
function countUp(el, [was, now]) {
  if (!el || now <= was) return
  let v = was
  const step = () => { if (!el.isConnected) return; v++; el.textContent = v; fx.tick(); if (v < now) later(step, Math.max(40, 500 / (now - was))) }
  later(step, 700)
}

/* ───────── Утро: послушай, потом перетащи картинку в облачко ───────── */
function learnRow(stage, keys, done, firstTip) {
  const row = $(`<div class="learn">${keys.map(k => `<button class="lcard" data-k="${k}"><span class="ic">${IC(k)}</span><span class="ka" lang="ka">${WORD[k].ka}</span><span class="tr">${cyr(WORD[k].ka)}</span><span class="ru"></span></button>`).join('')}</div>`)
  stage.append(row)
  const cards = [...row.children], heard = new Set()
  const point = () => { const n = cards.find(c => !heard.has(c.dataset.k)); if (n) { ghost(n); tip(n, heard.size ? 'И эту' : firstTip, 'below') } }
  cards.forEach(c => c.onclick = () => {
    say(c.dataset.k); fx.pick(); c.classList.remove('heard'); void c.offsetWidth; c.classList.add('heard'); c.querySelector('.ru').textContent = WORD[c.dataset.k].ru
    heard.add(c.dataset.k); untip(); unghost()
    if (heard.size === cards.length) later(done, 1100); else later(point, 700)
  })
  later(point, 300)
}
const roundLbl = (lbl, r, rounds) => lbl ? lbl() : `Раунд ${r + 1} из ${rounds}`
function bubbleRounds(stage, { pool, n, rounds, listen, hint = true, intro, lbl }, done) {
  let r = 0, first = true
  const next = deck(pool)
  function round() {
    stage.replaceChildren()
    const cur = next()
    const opts = shuffle([cur, ...shuffle(pool.filter(k => k !== cur)).filter((k, i, a) => IC(k) !== IC(cur) && a.findIndex(y => IC(y) === IC(k)) === i).slice(0, n - 1)])
    const b = $(`<div class="bubble"><div class="say">${listen ? '<span class="hidden-txt">Слушай…</span>' : `<b lang="ka">${WORD[cur].ka}</b><span class="tr">${cyr(WORD[cur].ka)}</span>`}</div>
      <button class="ear loud" aria-label="Послушать">${EAR}</button><div class="slotpic">?</div></div>`)
    const tiles = $(`<div class="tiles" style="--n:${Math.min(n, 2)}">${opts.map(k => `<button class="tile" data-k="${k}" aria-label="${WORD[k].ru}">${IC(k)}</button>`).join('')}</div>`)
    stage.append($(`<div class="round">${roundLbl(lbl, r, rounds)}</div>`), b, tiles)
    b.dataset.cur = cur
    b.querySelector('.ear').onclick = () => say(cur)
    later(() => say(cur), 250)
    const put = t => {
      const k = t.dataset.k
      if (k === cur) {
        fx.drop(); fx.ok(); untip(); t.classList.add('used'); b.classList.add('got')
        b.querySelector('.slotpic').innerHTML = IC(k); burst(b.querySelector('.slotpic'))
        if (listen) b.querySelector('.say').innerHTML = `<b lang="ka">${WORD[cur].ka}</b><span class="tr">${WORD[cur].ru}</span>`
        r++; later(r < rounds ? round : done, 1000)
      } else {
        fx.bad(); b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); shake(t)
        // звук сам не повторяем — динамик рядом, если надо
        tip(t, listen ? `Это «${WORD[k].ru}». Нажми на динамик — послушать ещё` : `Это «${WORD[k].ru}»`, 'above')
      }
    }
    tiles.querySelectorAll('.tile').forEach(t => draggable(t, { targets: () => [b], drop: () => put(t), tap: () => put(t) }))
    if (first && hint) later(() => { const right = tiles.querySelector(`[data-k="${cur}"]`); ghost(right, b.querySelector('.slotpic')); tip(b, 'Перетащи нужную картинку в облачко', 'above') }, 700)
    else if (first && intro) later(() => tip(b, intro, 'above'), 700)
    first = false
  }
  round()
}

/* ───────── Подпиши: Грузинские подписи к картинкам — читаем, а не слушаем ───────── */
function labelLevel(stage, keys, done) {
  const grid = $(`<div class="lgrid" style="--c:${keys.length === 3 ? 3 : 2}">${keys.map(k => `<div class="lpic" data-k="${k}"><span class="ic">${IC(k)}</span><span class="lab"></span></div>`).join('')}</div>`)
  const tray = $(`<div class="tray">${shuffle(keys).map(k => `<button class="chip" data-k="${k}"><b lang="ka">${WORD[k].ka}</b><span class="tr">${cyr(WORD[k].ka)}</span></button>`).join('')}</div>`)
  stage.append($(`<p class="round">Прочитай и подпиши картинки</p>`), grid, tray)
  const pics = [...grid.children]; let left = keys.length, sel = null
  const put = (c, pic) => {
    if (pic.dataset.k === c.dataset.k) {
      fx.drop(); fx.ok(); untip(); unghost(); c.classList.add('used'); c.classList.remove('sel'); sel = null
      pic.classList.add('done'); pic.querySelector('.lab').innerHTML = `<b lang="ka">${WORD[c.dataset.k].ka}</b>`; burst(pic, 10); say(c.dataset.k)
      if (--left === 0) later(done, 1200)
    } else { fx.bad(); shake(c); tip(pic, `Здесь «${WORD[pic.dataset.k].ru}», а подпись — «${WORD[c.dataset.k].ru}»`, 'above') }
  }
  // тап по подписи выбирает её, тап по картинке — кладёт
  tray.querySelectorAll('.chip').forEach(c => draggable(c, { targets: () => pics.filter(p => !p.classList.contains('done')), drop: t => put(c, t),
    tap: () => { tray.querySelectorAll('.chip').forEach(x => x.classList.remove('sel')); sel = c; c.classList.add('sel'); untip() } }))
  pics.forEach(p => p.onclick = () => { if (sel && !p.classList.contains('done')) put(sel, p) })
  later(() => { const c = tray.firstElementChild; ghost(c, grid.querySelector(`[data-k="${c.dataset.k}"]`)); tip(grid, 'Перетащи подпись к своей картинке', 'above') }, 500)
}

/* ───────── Пары: открывай по две карточки, картинка + слово ───────── */
function pairsLevel(stage, keys, done) {
  const cards = shuffle(keys.flatMap(k => [{ k, t: 'pic' }, { k, t: 'word' }]))
  const grid = $(`<div class="pairs" style="--c:${cards.length > 6 ? 4 : 3}">${cards.map(c => `<button class="pcard" data-k="${c.k}" data-t="${c.t}"><span class="pback">?</span><span class="pface">${c.t === 'pic' ? IC(c.k) : `<b lang="ka">${WORD[c.k].ka}</b><span class="tr">${cyr(WORD[c.k].ka)}</span>`}</span></button>`).join('')}</div>`)
  stage.append($(`<p class="round">Найди пары: картинка и слово</p>`), grid)
  let open = [], left = keys.length, busy = false
  grid.querySelectorAll('.pcard').forEach(c => c.onclick = () => {
    if (busy || c.classList.contains('up')) return
    untip(); c.classList.add('up'); fx.pick(); open.push(c)
    if (open.length < 2) return
    const [a, b] = open; open = []
    if (a.dataset.k === b.dataset.k) {
      busy = true
      later(() => { a.classList.add('got'); b.classList.add('got'); fx.ok(); burst(b, 10); say(a.dataset.k); busy = false; if (--left === 0) later(done, 1100) }, 300)
    } else { busy = true; later(() => { haptic('soft'); a.classList.remove('up'); b.classList.remove('up'); busy = false }, 1000) }
  })
  later(() => tip(grid, 'Открывай по две. Совпали — пара твоя', 'above'), 400)
}

/* ───────── Поймай: картинки всплывают, лови ту, что слышишь ───────── */
// В длинной версии (speed) каждая поимка ускоряет всплытие, а серия без промахов горит огоньком
function catchLevel(stage, { pool, rounds, n = 3, speed = false }, done) {
  const next = deck(pool); let r = 0, cur, first = true, streak = 0, best = 0
  const lbl = $(`<div class="round"></div>`)
  const card = $(`<div class="say-card"><div class="say"><span class="hidden-txt">Лови то, что слышишь</span></div><button class="ear loud" aria-label="Послушать">${EAR}</button></div>`)
  const ar = $(`<div class="arena"></div>`)
  stage.append(lbl, card, ar)
  card.querySelector('.ear').onclick = () => say(cur)
  const count = () => { lbl.innerHTML = `Поймано ${r} из ${rounds}${streak >= 2 ? ` <span class="streak">серия ×${streak}</span>` : ''}` }
  function round(again) {
    ar.replaceChildren(); count()
    if (!again) cur = next()
    card.dataset.cur = cur
    card.querySelector('.say').innerHTML = '<span class="hidden-txt">Лови то, что слышишь</span>'
    const lanes = shuffle([...Array(n).keys()]); let over = false
    const dur = speed ? Math.max(3.6, 6.2 - r * 0.35) : 6.2
    ;[cur, ...shuffle(pool.filter(k => k !== cur)).filter((k, i, a) => IC(k) !== IC(cur) && a.findIndex(y => IC(y) === IC(k)) === i).slice(0, n - 1)].forEach((k, i) => {
      // правильная картинка всплывает не первой и не последней по времени — угадывать по порядку не выйдет
      const delay = ([0.5, 0, 1.1, 0.25][i]) * dur / 6.2
      const f = $(`<button class="floater" data-k="${k}" style="--x:${lanes[i] * (100 / n) + 1}%;width:${100 / n - 2}%;--d:${dur}s;--w:${delay}s" aria-label="${WORD[k].ru}">${IC(k)}</button>`)
      ar.append(f)
      f.onpointerdown = () => {
        if (over || f.classList.contains('miss')) return
        if (k === cur) {
          over = true; fx.ok(); f.classList.add('caught'); r++; streak++; best = Math.max(best, streak); untip()
          burst(f, streak >= 3 ? 24 : 14); if (streak >= 3) haptic('pop')
          count()
          card.querySelector('.say').innerHTML = `<b lang="ka">${WORD[cur].ka}</b><span class="tr">${WORD[cur].ru}</span>`
          later(() => r < rounds ? round() : done(), 1100)
        } else { fx.bad(); streak = 0; count(); f.classList.add('miss'); tip(card, `Это «${WORD[k].ru}»`, 'below') }
      }
      if (k === cur) f.addEventListener('animationend', e => {
        if (e.animationName !== 'md-float' || over) return
        over = true; streak = 0; fx.bad(); tip(card, 'Улетело! Ещё раз', 'below'); later(() => { untip(); round(true) }, 1000)
      })
    })
    later(() => say(cur), 300)
    if (first) { first = false; later(() => tip(card, speed ? 'С каждой поимкой быстрее. Не промахнись — растёт серия' : 'Слушай и нажми на картинку, пока не улетела', 'below'), 600) }
  }
  round()
}

/* ───────── Мультик с Бомборой: короткая сценка, в которой ученик сам двигает сюжет ───────── */
// Серия — сценарий из шагов (async run(a)): Бомбора прыгает по сцене, говорит, засыпает; на шагах drag/tap
// сюжет ждёт ученика. Внизу — субтитр: грузинское слово, которое прямо в кадре меняется (ზე прилипает, ი отпадает).
function episode(stage, ep, done) {
  stage.replaceChildren(); untip(); unghost()
  const reel = $(`<div class="reel ${ep.scene ?? ''}"><div class="win"><i class="sun"></i><i class="moon"></i></div><div class="night"></div><div class="zzz" hidden><i>z</i><i>z</i><i>z</i></div>
    ${ep.props.map(p => `<div class="prop p-${p.id}${p.off ? ' off' : ''}" style="left:${p.x}%;bottom:${p.y}%;width:${p.w}px">${IC(p.ic)}${p.label ? `<span class="plabel" lang="ka">${p.label}</span>` : ''}</div>`).join('')}
    ${ep.cat ? `<div class="kitty" style="left:${ep.cat.x}%;bottom:${ep.cat.y ?? 4}%"><div class="bub" hidden></div><div class="face">${catBody()}</div></div>` : ''}
    <div class="pup" style="left:-35%;bottom:3%"><div class="bub" hidden></div><div class="face">${bomboraBody()}</div></div></div>`)
  const sub = $(`<div class="sub"><button class="tword" lang="ka" disabled></button><p class="tru"></p>
    <div class="ttiles"><button class="ttile" lang="ka"></button></div><p class="tnote" hidden></p></div>`)
  // подсказка хода — строкой под сценой, чтобы не закрывать кадр
  const cue = $(`<p class="cue" hidden></p>`)
  stage.append($(`<p class="round">Мультик · ${ep.title}</p>`), reel, cue, sub)
  const ask = html => { cue.innerHTML = html; cue.hidden = false }, unask = () => { cue.hidden = true }
  const pup = reel.querySelector('.pup'), face = pup.querySelector('.face'), bub = pup.querySelector('.bub')
  const kitty = reel.querySelector('.kitty'), rig = bomboraRig(face.querySelector('svg'))
  // облачко Бомборы не вылезает за край сцены: длинную фразу у края сдвигаем внутрь
  const fitBub = () => {
    if (bub.hidden) return
    bub.style.transform = ''
    const r = bub.getBoundingClientRect(), R = reel.getBoundingClientRect()
    const dx = Math.min(0, R.right - 6 - r.right) + Math.max(0, R.left + 6 - r.left)
    if (dx) bub.style.transform = `translateX(calc(-30% + ${dx}px))`
  }
  const word = sub.querySelector('.tword'), tru = sub.querySelector('.tru'), tiles = sub.querySelector('.ttiles'), tile = tiles.firstElementChild, note = sub.querySelector('.tnote')
  const P = id => id === 'pup' ? pup : id === 'cat' ? kitty : reel.querySelector(`.p-${id}`)
  // слово в субтитре готово: кусочек — цветом, звучит, вспыхивает
  const settle = (html, to, toRu, toA) => { word.innerHTML = html; word.classList.add('got'); tru.textContent = `${cyr(to)} — ${toRu}`; say(toA); fx.ok(); burst(word, 10) }
  // ход ученика по самому слову: нажать букву или слово
  const onWord = (hint, target) => new Promise(r => {
    word.disabled = false; word.classList.add('ask'); ask(hint); ghost(target ?? word)
    word.onclick = () => { word.onclick = null; word.disabled = true; word.classList.remove('ask'); unask(); unghost(); fx.pick(); r() }
  })
  const wait = ms => new Promise(r => later(r, ms))
  const a = {
    wait,
    // настроение меняет только мордочку — руки и ноги не сбрасываются посреди движения
    mood: m => { face.querySelector('.pb-headart').innerHTML = bomboraHead(m) },
    // поза: wave, point, stretch, sleep, jump или покой (движения — bomboraRig в puppets.ts)
    pose: p => rig.pose(p),
    // Бомбора идёт в точку сцены (в процентах)
    move: async (x, y = 3) => { rig.walk(true); pup.style.left = `${x}%`; pup.style.bottom = `${y}%`; fx.pick(); await wait(900); rig.walk(false); fitBub() },
    cat: (mood, pose) => { if (!kitty) return; kitty.querySelector('.face').innerHTML = catBody(mood); kitty.className = `kitty ${pose ?? ''}` },
    catSay: (ka, audio) => { const b = kitty?.querySelector('.bub'); if (!b) return; b.innerHTML = ka; b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (audio) say(audio) },
    catHush: () => { const b = kitty?.querySelector('.bub'); if (b) b.hidden = true },
    say: (ka, audio) => { bub.innerHTML = `<b lang="ka">${ka}</b>`; bub.hidden = false; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); fitBub(); if (audio) say(audio) },
    hush: () => { bub.hidden = true },
    word: (ka, ru, audio, drop) => {
      word.classList.remove('got'); word.innerHTML = [...ka].map((c, i, all) => `<b class="${drop && i === all.length - 1 ? 'drop' : ''}">${c}</b>`).join('')
      tru.textContent = `${cyr(ka)} — ${ru}`; if (audio) say(audio)
    },
    // кусочек сам прилетает к слову (если ученик уже сделал ход в кадре) — или его прилепляет ученик
    morph: async ({ add, to, toRu, toA, drag }) => {
      tile.textContent = add; tiles.classList.remove('gone'); tiles.classList.add('on')
      if (drag) await new Promise(r => {
        let ok = false; const go = () => { if (!ok) { ok = true; unask(); unghost(); r() } }
        draggable(tile, { targets: () => [word], drop: go, tap: go })
        ask(drag); ghost(tile, word)
      })
      else { await wait(500); tile.classList.add('fly') ; await wait(450) }
      tiles.classList.add('gone'); tile.classList.remove('fly'); fx.drop(); haptic('pop')
      const last = word.querySelector('.drop')
      if (last) { last.classList.add('glow'); await wait(450); last.classList.add('off'); haptic('soft'); await wait(600) }
      settle(`${to.slice(0, -add.length)}<i>${add}</i>`, to, toRu, toA); await wait(1300)
    },
    // ученик нажимает букву ch — над ней появляется «я»
    mark: async (ch, hint, ru) => {
      const v = [...word.querySelectorAll('b')].find(b => b.textContent === ch); v.classList.add('glow')
      await onWord(hint, v); v.classList.remove('glow'); v.classList.add('me'); haptic('pop'); if (ru) tru.textContent = `${cyr(word.textContent)} — ${ru}`; await wait(800)
    },
    // ученик смахивает первую букву; потом, если надо, прилепляет кусочек на конец
    cut: async ({ hint, add, to, toRu, toA }) => {
      const v = word.querySelector('b'); v.classList.add('cut', 'glow')
      await onWord(hint, v); v.classList.add('off'); haptic('soft'); await wait(650)
      if (add) await a.morph({ add, to, toRu, toA, drag: `А на конце — <b lang="ka">${add}</b>: прилепи к слову` })
      else { settle(to, to, toRu, toA); await wait(1300) }
    },
    // слово меняется целиком
    swap: async ({ hint, to, toRu, toA }) => { await onWord(hint); word.classList.add('flip'); await wait(350); settle(to, to, toRu, toA); await wait(1300) },
    note: html => { note.innerHTML = html; note.hidden = false },
    unnote: () => { note.hidden = true },
    tap: (id, hint) => new Promise(r => { const el = P(id); el.classList.add('live'); ask(hint); ghost(el); el.onclick = () => { el.onclick = null; el.classList.remove('live'); unask(); unghost(); fx.pick(); r() } }),
    drag: (id, to, hint) => new Promise(r => {
      const el = P(id); let ok = false; el.classList.add('live')
      const go = () => { if (ok) return; ok = true; el.classList.remove('live'); unask(); unghost(); r() }
      el.dataset.to = to; draggable(el, { targets: () => [P(to)], drop: go, tap: go }); ask(hint); ghost(el, P(to))
    }),
    // предмет съели, выпили или спрятали — и показали снова
    gone: id => P(id).classList.add('off'), show: id => P(id).classList.remove('off'),
    // Бомбора сразу на месте (без похода) и Бомбора зашёл внутрь (в дом, в магазин)
    at: (x, y = 3) => { pup.style.transition = 'none'; pup.style.left = `${x}%`; pup.style.bottom = `${y}%`; void pup.offsetWidth; pup.style.transition = '' },
    away: on => pup.classList.toggle('away', on),
    catMove: x => { if (kitty) kitty.style.left = `${x}%` },
    place: (id, x, y) => { const el = P(id); el.style.transition = 'left .35s ease, bottom .35s cubic-bezier(.3, 1.6, .5, 1)'; el.style.left = `${x}%`; el.style.bottom = `${y}%` },
    fx: (id, cls) => P(id).classList.add(cls),
    night: on => { reel.classList.toggle('dark', on); reel.querySelector('.zzz').hidden = !on },
  }
  ep.run(a).then(() => {
    const nx = $(`<button class="cta">Понятно</button>`); nx.onclick = () => { fx.pick(); done() }
    sub.append(nx); nx.scrollIntoView?.({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' })
  })
}

// Переписка растёт с каждым ответом. Чат берёт только ту высоту, что осталась под клетками и плитками,
// прокручивается внутри и сам доезжает до нового сообщения: задание целиком на одном экране
let fitNow = null
addEventListener('resize', () => fitNow?.())
function liveChat(chat) {
  chat.classList.add('live')
  const fit = () => {
    if (!chat.isConnected) return
    chat.style.maxHeight = 'none'
    const over = document.documentElement.scrollHeight - innerHeight
    chat.style.maxHeight = over > 0 ? Math.max(96, chat.offsetHeight - over) + 'px' : ''
    chat.scrollTop = chat.scrollHeight
  }
  if (!chat._obs) {
    chat._obs = new MutationObserver(() => { fit(); chat.scrollTo({ top: chat.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' }) })
    chat._obs.observe(chat, { childList: true })
  }
  // клетки и плитки под чатом тоже меняют высоту (слово встало в клетку, плитки спрятались)
  chat._ro?.disconnect(); chat._ro = new ResizeObserver(() => fit())
  ;[...chat.parentElement.children].forEach(e => e !== chat && chat._ro.observe(e))
  fitNow = fit; fit(); later(fit, 60)
  return fit
}
const CAP = { where: 'где / куда', do: 'делаю', be: 'я', from: 'откуда', to: 'докуда', how: 'на чём', who: 'кто', what: 'что', want: 'хочу', pol: 'вежливо', go: 'иду' }
function ninoStep(s, chat) {
  return (stage, done) => {
    const box = $(`<div class="ninobox"></div>`)
    stage.append(chat, box)
    if (s.ask) { chat.append($(`<div class="msg her"><b lang="ka">${s.ask[0]}</b><span class="tr">${cyr(s.ask[0])} — ${s.ask[1]}</span></div>`)); haptic('soft'); if (s.ask[2]) say(s.ask[2]) }
    // ответ подсказывают картинки, а где картинкой не скажешь — словами по-русски
    const pics = $(`<div class="msg her pics">${(s.pics ?? []).map(p => IC(p)).join('')}${s.cue ? `<span class="cue">${s.cue}</span>` : ''}<span class="tr">${s.cue && !s.pics ? 'ответь' : 'ответь по картинке'}</span></div>`)
    chat.append(pics)
    const slots = s.slots.map((kind, n) => $(`<div class="slot ${s.plain ? 'plain' : kind}" data-n="${n}"><span class="cap">${CAP[kind]}</span><b lang="ka"></b></div>`))
    const row = $(`<div class="slots"></div>`); row.append(...slots); row.dataset.need = JSON.stringify(s.need)
    if (s.fixed) row.append($(`<div class="slot do full"><span class="cap">${s.fixedCap ?? 'делаю'}</span><b lang="ka">${s.fixed}</b></div>`))
    const tray = $(`<div class="tray">${shuffle(s.tiles).map(([w, kind]) => `<button class="chip ${s.plain ? '' : kind}" data-w="${w}" data-kind="${kind}"><b lang="ka">${w}</b><span class="tr">${cyr(w)}</span></button>`).join('')}</div>`)
    box.append(row, tray)
    liveChat(chat)
    const filled = []
    const place = (c, slot) => {
      const w = c.dataset.w
      const n = slot ? +slot.dataset.n : s.slots.findIndex((k, j) => k === c.dataset.kind && !filled[j])
      if (n < 0 || filled[n]) { fx.bad(); shake(c); return }
      if (w !== s.need[n]) {
        fx.bad(); shake(c)
        const elsewhere = s.need.indexOf(w)
        tip(c, elsewhere >= 0 ? `Это слово в другую клетку — «${CAP[s.slots[elsewhere]]}»` : s.bad[w], 'above')
        return
      }
      fx.drop(); fx.ok(); untip(); unghost(); filled[n] = w; c.classList.add('used')
      slots[n].classList.add('full'); slots[n].querySelector('b').textContent = w; burst(slots[n], 10)
      if (filled.filter(Boolean).length === s.slots.length) later(send, 350)
    }
    tray.querySelectorAll('.chip').forEach(c => draggable(c, { targets: () => slots.filter((x, j) => !filled[j]), drop: t => place(c, t), tap: () => place(c) }))
    function send() {
      chat.append($(`<div class="msg me"><b lang="ka">${[...s.need, ...(s.fixed ? [s.fixed] : [])].join(' ')}.</b><span class="tr">${s.ru}</span></div>`))
      tone(880, 0.06, 'sine', 0.06); say(s.audio); box.remove()
      if (s.reply) later(() => { chat.append($(`<div class="msg her"><b lang="ka">${s.reply[0]}</b><span class="tr">${cyr(s.reply[0])} — ${s.reply[1]}</span></div>`)); haptic('soft') }, 900)
      later(done, s.reply ? 2400 : 1500)
    }
    // Первый раз ведём за руку: рука показывает, какое слово в какую клетку
    if (s.guide) {
      later(() => tip(pics, 'Ответ — на картинке', 'below'), 300)
      later(() => { untip(); ghost(tray.querySelector(`[data-w="${s.need[0]}"]`), slots[0]); tip(slots[0], 'Перетащи слово в пустую клетку', 'above') }, 2200)
    } else if (s.intro) later(() => tip(slots[0], s.intro, 'above'), 400)
  }
}

function sortRounds(stage, { cards, zones, fuse, hint = true, intro, lbl }, done) {
  let r = 0, first = true
  function round() {
    stage.replaceChildren()
    const c = cards[r]
    const fz = fuse ? $(`<div class="fuse"><i></i></div>`) : null
    const sw = $(`<div class="swipe"><div class="zone l"><span class="cap">${zones.l.cap}</span><b lang="ka">${zones.l.ka}</b></div><div class="zone r"><span class="cap">${zones.r.cap}</span><b lang="ka">${zones.r.ka}</b></div>
      <div class="scard"><span class="it">${IC(c.ic) ?? ''}</span><div class="frame" lang="ka">${c.frame}</div><div class="ru">${c.ru ?? ''}</div></div></div>`)
    stage.append($(`<div class="round">${lbl ? lbl() : `Карточка ${r + 1} из ${cards.length}`}</div>`), ...(fz ? [fz] : []), sw)
    const card = sw.querySelector('.scard'), zl = sw.querySelector('.zone.l'), zr = sw.querySelector('.zone.r'), gap = card.querySelector('.gap')
    card.dataset.side = c.side
    let sx, dx = 0, id = null, over = false, timer, side0 = ''
    const show = side => { if (gap) gap.textContent = side ? zones[side].ka : '' }
    const decide = side => {
      if (over) return; over = true; clearInterval(timer); untip(); unghost()
      const ok = side === c.side, z = side === 'l' ? zl : zr
      show(side); card.classList.add(side === 'l' ? 'fly-l' : 'fly-r'); z.classList.add(ok ? 'good' : 'bad')
      if (ok) { fx.ok(); burst(z, 10); say(c.audio); r++; later(r < cards.length ? round : done, 1000) }
      else later(() => {
        fx.bad(); card.classList.remove('fly-l', 'fly-r'); card.classList.add('back'); card.style.transform = ''; z.classList.remove('bad'); over = false; show('')
        tip(card, c.why, 'above'); if (fuse) startFuse()
      }, 450)
    }
    card.onpointerdown = e => { if (over) return; id = e.pointerId; sx = e.clientX; side0 = ''; card.classList.remove('back'); try { card.setPointerCapture(id) } catch {} fx.pick(); unghost() }
    card.onpointermove = e => {
      if (e.pointerId !== id) return; dx = e.clientX - sx
      card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`
      const side = dx < -40 ? 'l' : dx > 40 ? 'r' : ''
      if (side !== side0) { side0 = side; if (side) selection() }
      show(side); zl.classList.toggle('hot', dx < -60); zr.classList.toggle('hot', dx > 60)
    }
    card.onpointerup = card.onpointercancel = e => {
      if (e.pointerId !== id) return; id = null; zl.classList.remove('hot'); zr.classList.remove('hot')
      if (dx < -70) decide('l'); else if (dx > 70) decide('r')
      else { card.classList.add('back'); card.style.transform = ''; show('') }
      dx = 0
    }
    zl.onclick = () => decide('l'); zr.onclick = () => decide('r')
    function startFuse() {
      let left = 1; fz.classList.remove('low')
      timer = every(() => {
        left -= 0.025; fz.firstElementChild.style.transform = `scaleX(${Math.max(left, 0)})`
        if (left < 0.3 && !fz.classList.contains('low')) { fz.classList.add('low'); haptic('soft') }
        if (left <= 0) { clearInterval(timer); if (!over) { tip(card, 'Не успел — ещё раз', 'above'); fx.bad(); startFuse() } }
      }, 100)
    }
    if (fuse) startFuse()
    if (first && hint) later(() => { ghost(card, c.side === 'l' ? zl : zr); tip(card, intro ?? 'Смахни карточку в нужную сторону', 'above') }, 600)
    else if (first && intro) later(() => tip(card, intro, 'above'), 600)
    first = false
  }
  round()
}

/* ───────── Уроки: разминка на старом → маленькая порция нового → смесь ───────── */
// Шаги-кирпичики для смесей: один раунд любой механики, счёт раундов общий на весь шаг
function mix(parts) {
  return (stage, done) => {
    let i = 0
    const lbl = () => `Раунд ${i + 1} из ${parts.length}`
    const next = () => i < parts.length ? parts[i](stage, lbl, () => { i++; next() }) : done()
    next()
  }
}

const padBottom = () => { const root = main?.closest('.md'); return root ? parseFloat(getComputedStyle(root).paddingBottom) || 0 : 0 }

/* ───────── Слова модуля ─────────
   Все формы — из плана модуля (источник у каждой: уроки репозитория, каталог глаголов verbs.json или корпуса
   Leipzig/Tatoeba). Составные фразы, которых нет целиком ни в одном источнике, помечены ⚑ — их покажут носителю. */
// Места: как есть → где/куда (-ში / -ზე) → откуда (-დან) → докуда (-მდე). Где формы в текстах нет — null, не спрашиваем.
const PLACES = {
  cafe: ['კაფე', 'кафе', 'კაფეში', 'в кафе', 'კაფედან', 'из кафе'],
  pharmacy: ['აფთიაქი', 'аптека', 'აფთიაქში', 'в аптеку', 'აფთიაქიდან', 'из аптеки'],
  bank: ['ბანკი', 'банк', 'ბანკში', 'в банк', 'ბანკიდან', 'из банка'],
  center: ['ცენტრი', 'центр', 'ცენტრში', 'в центр', 'ცენტრიდან', 'из центра', 'ცენტრამდე', 'до центра'],
  hotel: ['სასტუმრო', 'гостиница', 'სასტუმროში', 'в гостиницу', 'სასტუმროდან', 'из гостиницы', 'სასტუმრომდე', 'до гостиницы'],
  museum: ['მუზეუმი', 'музей', 'მუზეუმში', 'в музей', 'მუზეუმიდან', 'из музея'],
  bazaar: ['ბაზარი', 'рынок', 'ბაზარში', 'на рынок', 'ბაზრიდან', 'с рынка'],
  station: ['სადგური', 'вокзал', 'სადგურზე', 'на вокзал', 'სადგურიდან', 'с вокзала', 'სადგურამდე', 'до вокзала'],
  busstop: ['გაჩერება', 'остановка', 'გაჩერებაზე', 'на остановку', 'გაჩერებიდან', 'с остановки', 'გაჩერებამდე', 'до остановки'],
  square: ['მოედანი', 'площадь', 'მოედანზე', 'на площадь'],
  street: ['ქუჩა', 'улица', 'ქუჩაზე', 'на улицу'],
  home: ['სახლი', 'дом', 'სახლში', 'домой', 'სახლიდან', 'из дома', 'სახლამდე', 'до дома'],
  shop: ['მაღაზია', 'магазин', 'მაღაზიაში', 'в магазин', 'მაღაზიიდან', 'из магазина'],
  sea: ['ზღვა', 'море', 'ზღვაზე', 'на море', 'ზღვიდან', 'с моря', 'ზღვამდე', 'до моря'],
  park: ['პარკი', 'парк', 'პარკში', 'в парк', 'პარკიდან', 'из парка', 'პარკამდე', 'до парка'],
  tbilisi: ['თბილისი', 'Тбилиси', 'თბილისში', 'в Тбилиси', 'თბილისიდან', 'из Тбилиси', 'თბილისამდე', 'до Тбилиси'],
  batumi: ['ბათუმი', 'Батуми', 'ბათუმში', 'в Батуми', 'ბათუმიდან', 'из Батуми', 'ბათუმამდე', 'до Батуми'],
  kutaisi: ['ქუთაისი', 'Кутаиси', 'ქუთაისში', 'в Кутаиси', 'ქუთაისიდან', 'из Кутаиси', 'ქუთაისამდე', 'до Кутаиси'],
}
// Ключи слов: cafe — «кафе», cafeL — «в кафе», cafeF — «из кафе», cafeT — «до кафе». Картинка у всех — места.
const WORD = {}
for (const [k, [ka, ru, l, rl, f, rf, t, rt]] of Object.entries(PLACES)) {
  WORD[k] = { ka, ru, ic: k }
  if (l) WORD[k + 'L'] = { ka: l, ru: rl, ic: k }
  if (f) WORD[k + 'F'] = { ka: f, ru: rf, ic: k }
  if (t) WORD[k + 'T'] = { ka: t, ru: rt, ic: k }
}
Object.assign(WORD, {
  // транспорт: на чём (-ით)
  taxi: { ka: 'ტაქსი', ru: 'такси' }, bus: { ka: 'ავტობუსი', ru: 'автобус' }, metro: { ka: 'მეტრო', ru: 'метро' },
  taxiI: { ka: 'ტაქსით', ru: 'на такси', ic: 'taxi' }, busI: { ka: 'ავტობუსით', ru: 'на автобусе', ic: 'bus' },
  metroI: { ka: 'მეტროთი', ru: 'на метро', ic: 'metro' }, feetI: { ka: 'ფეხით', ru: 'пешком', ic: 'feet' },
  // где: здесь — там, близко — далеко
  here: { ka: 'აქ', ru: 'здесь' }, there: { ka: 'იქ', ru: 'там' }, near: { ka: 'ახლოს', ru: 'близко' }, far: { ka: 'შორს', ru: 'далеко' },
  // таксисту
  left: { ka: 'მარცხნივ', ru: 'налево' }, right: { ka: 'მარჯვნივ', ru: 'направо' }, straight: { ka: 'პირდაპირ', ru: 'прямо' },
  stopP: { ka: 'აქ გააჩერეთ', ru: 'остановите здесь', ic: 'stop' },
  // разминки из «Моего дня» — записи оттуда
  mdHome: { ka: 'სახლში', ru: 'домой', ic: 'home', a: 'md:r_sakhlshi' }, mdShop: { ka: 'მაღაზიაში', ru: 'в магазин', ic: 'shop', a: 'md:r_maghaziashi' },
  mdSea: { ka: 'ზღვაზე', ru: 'на море', ic: 'sea', a: 'md:r_zghvaze' }, mdWork: { ka: 'სამსახურში', ru: 'на работу', ic: 'towork', a: 'md:towork' },
})
// «Мой день»: целая фраза звучит из его записи (სამსახურში მივდივარ), а подпись — только место
WORD.mdWork.ka = 'სამსახურში მივდივარ'; WORD.mdWork.ru = 'иду на работу'
const placeOf = k => k.replace(/[LFT]$/, '')

const ACT1 = ['cafe', 'pharmacy', 'bank', 'center'], ACT2 = ['hotel', 'museum', 'bazaar', 'station']
const PL8 = [...ACT1, ...ACT2], SHI = ['cafeL', 'pharmacyL', 'bankL', 'centerL', 'hotelL', 'museumL', 'bazaarL']
const ZE = ['stationL', 'busstopL', 'squareL', 'streetL'], WHERE = ['here', 'there', 'near', 'far']
const HOW = ['taxiI', 'busI', 'metroI', 'feetI'], DIRS = ['left', 'straight', 'right', 'stopP']
const DAN = ['homeF', 'centerF', 'stationF', 'parkF'], MDE = ['centerT', 'stationT', 'homeT']

/* ───────── Растянуть шаг на весь экран: карта, дорога, витрина — до низа, без прокрутки ───────── */
function fill(stage) {
  stage.classList.add('fill')
  const fit = () => {
    if (!stage.isConnected) return
    const root = stage.closest('.md'), pb = root ? parseFloat(getComputedStyle(root).paddingBottom) || 0 : 0
    stage.style.height = Math.max(300, innerHeight - stage.getBoundingClientRect().top - pb - 2) + 'px'
  }
  fit(); later(fit, 50)
  fitNow = fit
}
function unfill(stage) { stage.classList.remove('fill'); stage.style.height = ''; fitNow = null }
const wait = ms => new Promise(r => later(r, ms))

// Говорящий: кружок с буквой (или кот, Бомбора) и облачко с фразой
const PEOPLE = [['ნ', '#F2B8A0'], ['გ', '#C9DBF0'], ['ლ', '#D8ECD3'], ['თ', '#F9EAC1'], ['ს', '#F7D4DB']]
function speaker(n, audioOf) {
  const [ch, bg] = PEOPLE[n % PEOPLE.length]
  const el = $(`<div class="spk"><div class="ava" lang="ka" style="background:${bg}">${ch}</div><div class="sbub"><b lang="ka"></b><span class="tr"></span><span class="ru"></span></div><button class="ear" aria-label="Послушать">${EAR}</button></div>`)
  let cur = null
  el.querySelector('.ear').onclick = () => { fx.pick(); if (cur) say(cur) }
  return {
    el,
    set(ka, ru, audio, { hide } = {}) {
      cur = audio
      const b = el.querySelector('.sbub'); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash')
      b.querySelector('b').textContent = hide ? '…' : ka
      b.querySelector('.tr').textContent = hide ? 'слушай' : cyr(ka)
      b.querySelector('.ru').textContent = ru ?? ''
      if (audio) say(audio)
    },
    ru(t) { el.querySelector('.sbub .ru').textContent = t },
    reveal(ka) { el.querySelector('.sbub b').textContent = ka; el.querySelector('.sbub .tr').textContent = cyr(ka) },
  }
}

/* ───────── Карта «где?»: Бомбора стоит на улице, место близко или далеко ───────── */
function whereRounds(stage, { rounds, listen, lbl }, done) {
  let r = 0, first = true
  const next = deck(PL8)
  function round() {
    stage.replaceChildren()
    const cur = next(), isNear = Math.random() < 0.5
    const others = shuffle(PL8.filter(k => k !== cur)).slice(0, 2)
    // слева Бомбора, рядом с ним — одно место, вдали — другие
    const spots = isNear ? [[cur, 30], [others[0], 64], [others[1], 86]] : [[others[0], 30], [cur, 86], [others[1], 62]]
    const q = $(`<div class="say-card"><div class="say">${listen ? '<span class="hidden-txt">Слушай вопрос</span>' : `<b lang="ka">სად არის ${WORD[cur].ka}?</b><span class="tr">${cyr('სად არის ' + WORD[cur].ka)}?</span>`}</div><button class="ear loud" aria-label="Послушать">${EAR}</button></div>`)
    const st = $(`<div class="wstreet"><div class="pupw">${bomboraBody()}</div>${spots.map(([k, x]) => `<div class="wpl${k === cur ? ' cur' : ''}" style="left:${x}%">${IC(k)}<span lang="ka">${WORD[k].ka}</span><small>${cyr(WORD[k].ka)}</small></div>`).join('')}<i class="wroad"></i></div>`)
    const row = $(`<div class="cta-row wbtn"><button class="cta ghost" data-a="near"><b lang="ka">ახლოს არის</b><span>близко</span></button><button class="cta ghost" data-a="far"><b lang="ka">შორს არის</b><span>далеко</span></button></div>`)
    row.dataset.ans = isNear ? 'near' : 'far'
    stage.append($(`<div class="round">${roundLbl(lbl, r, rounds)}</div>`), q, st, row)
    const audio = 'where_' + cur
    q.querySelector('.ear').onclick = () => say(audio)
    later(() => say(audio), 250)
    let over = false
    row.querySelectorAll('.cta').forEach(b => b.onclick = () => {
      if (over) return
      const ok = (b.dataset.a === 'near') === isNear
      if (ok) {
        over = true; fx.ok(); b.classList.add('right'); untip(); unghost(); burst(st.querySelector('.cur'))
        st.querySelector('.cur').classList.add('hit'); say(isNear ? 'nearIs' : 'farIs')
        if (listen) q.querySelector('.say').innerHTML = `<b lang="ka">სად არის ${WORD[cur].ka}?</b><span class="tr">где ${WORD[cur].ru}?</span>`
        r++; later(r < rounds ? round : done, 1300)
      } else {
        fx.bad(); shake(b); const c = st.querySelector('.cur'); c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit')
        tip(st, `${WORD[cur].ru[0].toUpperCase() + WORD[cur].ru.slice(1)} — вот оно. ${isNear ? 'Рядом с Бомборой' : 'Далеко от Бомборы'}`, 'below')
      }
    })
    if (first) later(() => tip(q, listen ? 'Слушай, какое место ищут. Близко оно к Бомборе или далеко?' : 'Найди место на улице. Оно близко к Бомборе или далеко?', 'below'), 600)
    first = false
  }
  round()
}

/* ───────── Такси: город 3×3 квартала (4×4 перекрёстка), пассажир говорит куда и где поворачивать ─────────
   Картинка и движение — диорама (diorama.ts): дома мест с вывесками, объёмное такси, светофоры, прохожие. */
const TAXI_PL = ['cafe', 'pharmacy', 'bank', 'hotel', 'museum', 'station', 'park', 'bazaar', 'square']
const TURN = { '-1': 'left', '0': 'straight', '1': 'right' }
const HV = [[0, -1], [1, 0], [0, 1], [-1, 0]]
// Машина помнит, где остановилась: следующая поездка начинается оттуда же
let car = { x: 1, y: 3, h: 0, ang: 0 }, taxiPlaces = null
// Кратчайший путь без разворотов: состояние — перекрёсток и куда смотрит машина
function route(sx, sy, sh, tx, ty) {
  const key = (x, y, h) => `${x},${y},${h}`, prev = { [key(sx, sy, sh)]: null }, q = [[sx, sy, sh]]
  while (q.length) {
    const [x, y, h] = q.shift()
    if (x === tx && y === ty && !(x === sx && y === sy)) {
      const turns = []; let k = key(x, y, h)
      while (prev[k]) { turns.unshift(prev[k].turn); k = prev[k].from }
      return turns
    }
    for (const t of shuffle([-1, 0, 1])) {
      const nh = (h + t + 4) % 4, nx = x + HV[nh][0], ny = y + HV[nh][1]
      if (nx < 0 || ny < 0 || nx > 3 || ny > 3) continue
      const k = key(nx, ny, nh); if (k in prev) continue
      prev[k] = { from: key(x, y, h), turn: t }; q.push([nx, ny, nh])
    }
  }
  return null
}
// mode: 'auto' — машина едет сама, пассажир проговаривает повороты; 'play' — рулишь сам.
// ru — перевод в облачке; ear — без текста, только на слух; fuse — сколько мс на поворот (меньше — быстрее смена)
// mute — только текст, без звука (дорога «по переписке»)
function taxiLevel(stage, { rides, mode = 'play', ru = false, ear = false, mute = false, fuse = 4000, hand = false, lbl }, done) {
  taxiPlaces ??= shuffle(TAXI_PL)
  let n = 0, tips = 0
  const start = async () => {
    stage.replaceChildren(); fill(stage)
    const who = speaker(n + 1), fz = $(`<div class="fuse"><i></i></div>`)
    const head = $(`<div class="round"></div>`)
    const lab = mode === 'auto' && !ear
    const map = $(`<div class="mapwrap"></div>`)
    const pad = $(`<div class="pad" aria-disabled="true">${['-1', '0', '1'].map(d => `<button data-d="${d}" aria-label="${WORD[TURN[d]].ru}">${IC(TURN[d])}</button>`).join('')}<button class="stop" data-d="stop" aria-label="остановиться">${IC('stop')}</button></div>`)
    stage.append(head, who.el, fz, map, pad)
    head.textContent = `${lbl ? lbl() : `Поездка ${n + 1} из ${rides}`}${tips ? ` · чаевые ${tips} ₾` : ''}`
    // дома мест — кнопки .blk поверх диорамы; с подписями (mode auto) — слово на табличке над домом
    const scene = makeTaxiScene(map, { places: taxiPlaces, icons: taxiPlaces.map(k => IC(k)), names: taxiPlaces.map(k => WORD[k].ru),
      labels: lab ? taxiPlaces.map(k => [WORD[k].ka, cyr(WORD[k].ka)]) : null, car, reduced: reduced() })
    map._scene = scene
    const blk = scene.blks
    // куда: место, до которого 2–5 перекрёстков без разворота
    let pick, turns
    for (const i of shuffle(taxiPlaces.map((_, k) => k))) {
      const bx = i % 3, by = Math.floor(i / 3)
      for (const [nx, ny] of shuffle([[bx, by], [bx + 1, by], [bx, by + 1], [bx + 1, by + 1]])) {
        const t = route(car.x, car.y, car.h, nx, ny); if (t && t.length >= 2 && t.length <= 5) { pick = i; turns = t; break }
      }
      if (pick !== undefined) break
    }
    map.dataset.pick = pick
    const P = taxiPlaces[pick], phrase = 'წამიყვანეთ ' + WORD[P + 'L'].ka, phraseRu = 'отвезите ' + WORD[P + 'L'].ru
    who.set(phrase, ru ? phraseRu : '', mute ? null : 'take_' + P, { hide: ear })
    if (hand) { ghost(blk[pick]); tip(map, 'Куда просят? Нажми на это место', 'above') } else if (n === 0 && !ear) tip(map, 'Куда просят? Нажми на место', 'above')
    await new Promise(res => blk.forEach((b, i) => b.onclick = () => {
      if (i === pick) { untip(); unghost(); fx.ok(); b.classList.add('dest'); scene.mark(i, 'dest'); blk.forEach(x => x.onclick = null); if (ear) who.reveal(phrase); res() }
      else {
        fx.bad(); b.classList.remove('bad'); void b.getBoundingClientRect(); b.classList.add('bad'); scene.mark(i, 'bad')
        who.ru(phraseRu); tip(map, `Это «${WORD[taxiPlaces[i]].ru}». Просят «${WORD[P + 'L'].ru}»`, 'above')
      }
    }))
    pad.setAttribute('aria-disabled', mode === 'auto' ? 'true' : 'false')
    const fi = fz.firstElementChild
    const ask = async (want, key) => {
      const w = WORD[key]
      who.set(w.ka, ru ? w.ru : '', mute ? null : key, { hide: ear }); pad.dataset.want = String(want)
      if (mode === 'auto') { const b = pad.querySelector(`[data-d="${want}"]`); b.classList.add('good'); scene.signal(want === 'stop' ? 0 : +want); await wait(1300); b.classList.remove('good'); return }
      const t0 = performance.now()
      fi.style.transition = 'none'; fi.style.transform = 'scaleX(1)'; void fi.offsetWidth
      fi.style.transition = `transform ${fuse}ms linear`; fi.style.transform = 'scaleX(0)'
      if (hand) { ghost(pad.querySelector(`[data-d="${want}"]`)); tip(pad, 'Жми стрелку, куда скажет пассажир', 'above') }
      await new Promise(res => pad.querySelectorAll('button').forEach(b => b.onclick = () => {
        if (b.dataset.d === String(want)) {
          untip(); unghost(); fx.ok(); b.classList.add('good'); later(() => b.classList.remove('good'), 250)
          if (performance.now() - t0 < fuse) tips++
          if (ear) who.reveal(w.ka)
          pad.querySelectorAll('button').forEach(x => x.onclick = null); res()
        } else {
          // гудок и перевод — звук сам не повторяется, динамик рядом
          honk(); scene.honk(); shake(b); who.ru(w.ru); tip(pad, `<b lang="ka">${w.ka}</b> — ${w.ru}`, 'above')
        }
      }))
    }
    for (const t of turns) {
      await ask(t, TURN[t])
      const nh = (car.h + t + 4) % 4; car.ang += t * 90; car.h = nh; car.x += HV[nh][0]; car.y += HV[nh][1]
      // такси едет через перекрёсток по дуге и встаёт у следующей стоп-линии
      await scene.drive(t)
      await wait(150)
    }
    await ask('stop', 'stopP')
    void scene.park()
    fx.ok(); burst(map.querySelector('.blk.dest')); who.set('მადლობა!', 'спасибо!', null)
    n++
    head.textContent = `${lbl ? lbl() : `Поездка ${Math.min(n, rides)} из ${rides}`}${tips ? ` · чаевые ${tips} ₾` : ''}`
    await wait(1100)
    scene.destroy()
    if (n < rides) start(); else { unfill(stage); done() }
  }
  start()
}
const honk = () => { tone(330, 0.12, 'sawtooth', 0.04); later(() => tone(330, 0.12, 'sawtooth', 0.04), 160); haptic('bad') }

/* ───────── Маршрутка: едет по кругу, пассажир говорит «откуда — докуда»; «Стоп» у нужной остановки ───────── */
const LINE = ['home', 'bazaar', 'center', 'sea', 'station']
const BUS_SVG = `<svg viewBox="0 0 64 42" fill="none" stroke="#15100A" stroke-width="2.4" stroke-linejoin="round"><path d="M4 32V12q0-8 8-8h36q10 0 12 10l2 10v8q0 3-3 3H7q-3 0-3-3z" fill="#F5B820"/><path d="M10 9h14v11H10zM28 9h12v11H28z" fill="#EAF3F8"/><path d="M44 9h6q5 0 7 9v2H44z" fill="#EAF3F8"/><circle cx="16" cy="36" r="5" fill="#15100A"/><circle cx="48" cy="36" r="5" fill="#15100A"/></svg>`
// board — пассажир говорит только «откуда», садится и сразу доволен; goal — сколько довезти; ear — фраза только голосом
function busLevel(stage, { goal, board = false, ru = true, ear = false, pool = LINE, lbl }, done) {
  stage.replaceChildren(); fill(stage)
  const head = $(`<div class="round"></div>`), pax = $(`<div class="pax"></div>`)
  const stops = LINE
  const track = $(`<div class="route"><div class="track"><div class="road"></div>${stops.map((s, i) => `<div class="stopc" data-i="${i}" style="left:${10 + i * 20}%">${IC(s)}<span lang="ka">${WORD[s].ka}</span><small>${cyr(WORD[s].ka)}</small><i class="pole"></i></div>`).join('')}
    <div class="busv" style="left:-6%">${BUS_SVG}</div></div></div>`)
  const big = $(`<button class="bigstop">${IC('stop')}<span>Стоп</span></button>`)
  stage.append(head, pax, track, big)
  const busEl = track.querySelector('.busv'), stopEls = [...track.querySelectorAll('.stopc')]
  let x = -6, speed = 10, paused = false, got = 0, made = 0, active = [], last = performance.now(), firstMiss = true
  const e0 = epoch
  const count = () => { head.textContent = lbl ? lbl() : `Довёз ${got} из ${goal}` }
  const phrase = p => board ? WORD[stops[p.f] + 'F'].ka : `${WORD[stops[p.f] + 'F'].ka} ${WORD[stops[p.t] + 'T'].ka}`
  const phraseRu = p => board ? WORD[stops[p.f] + 'F'].ru : `${WORD[stops[p.f] + 'F'].ru} ${WORD[stops[p.t] + 'T'].ru}`
  const render = () => {
    pax.replaceChildren(...active.map(p => {
      const s = speaker(p.n)
      s.set(phrase(p), ru && made <= 3 ? phraseRu(p) : '', null, { hide: ear && !p.heard })
      s.el.querySelector('.ear').onclick = () => { fx.pick(); sayPax(p) }
      if (p.on) s.el.querySelector('.sbub b').insertAdjacentHTML('beforeend', '<span class="tag">едет</span>')
      return s.el
    }))
  }
  const sayPax = p => { say(stops[p.f] + 'F'); if (!board) later(() => say(stops[p.t] + 'T'), 1100) }
  const spawn = () => {
    const okF = pool.map(k => stops.indexOf(k)).filter(i => i >= 0 && WORD[stops[i] + 'F'])
    let f, t, tries = 0
    do { f = okF[Math.floor(Math.random() * okF.length)]; t = Math.floor(Math.random() * 5); tries++ } while ((t === f || !WORD[stops[t] + 'T'] || active.some(a => a.f === f)) && tries < 50)
    const p = { f, t, on: false, n: made++ }; active.push(p); render(); sayPax(p)
  }
  count(); spawn()
  const near = () => { for (let i = 0; i < 5; i++) if (Math.abs(x - (10 + i * 20)) < 6) return i; return -1 }
  const frame = now => {
    if (e0 !== epoch || !main || !busEl.isConnected) return
    const dt = Math.min(64, now - last); last = now
    if (!paused) { x += speed * dt / 1000 * (window.__fast ? 3 : 1); if (x > 104) x = -6; busEl.style.left = x + '%' }
    const n = near(); stopEls.forEach((s, i) => s.classList.toggle('near', i === n && !paused))
    window.__bus = { near: n, want: active.map(p => p.on ? p.t : p.f), paused }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  later(() => tip(big, board ? 'Пассажир говорит, откуда едет. Жми «Стоп», когда маршрутка у этой остановки' : 'Сначала останови там, откуда он едет, — он сядет. Потом там, докуда, — выйдет', 'above'), 500)
  big.onclick = async () => {
    if (paused) return
    untip()
    const i = near()
    if (i < 0) { fx.pick(); if (firstMiss) { tip(big, 'Жми, когда маршрутка у остановки', 'above'); firstMiss = false } return }
    paused = true; x = 10 + i * 20; busEl.style.left = x + '%'
    const off = active.filter(p => p.on && p.t === i), on = active.filter(p => !p.on && p.f === i)
    if (!off.length && !on.length) {
      fx.bad(); shake(stopEls[i])
      tip(track, `Это <b lang="ka">${WORD[stops[i]].ka}</b> — ${WORD[stops[i]].ru}. Тут никто не выходит и не садится`, 'below')
      active.forEach(p => p.heard = true); render()
      await wait(900); paused = false; return
    }
    fx.ok(); burst(stopEls[i]); busEl.classList.add('doors')
    on.forEach(p => { p.on = true; p.heard = true; if (board) { active.splice(active.indexOf(p), 1); got++ } })
    off.forEach(p => { active.splice(active.indexOf(p), 1); got++ })
    count(); render(); await wait(900); busEl.classList.remove('doors')
    if (got >= goal) { unfill(stage); return later(done, 300) }
    // с третьего пассажира — по двое одновременно, и маршрутка быстрее
    if (!active.length || (made >= 3 && active.length < 2 && made < goal + 1)) spawn()
    if (!active.length) spawn()
    speed = 10 + got * 1.5; paused = false
  }
}

/* ───────── Табличка: собрать «откуда — докуда» из плиток с ловушками ───────── */
const TRAP = { 'სახლიდან': 'სახლდან', 'ბაზრიდან': 'ბაზარიდან', 'ცენტრიდან': 'ცენტრდან', 'ზღვიდან': 'ზღვადან', 'სადგურიდან': 'სადგურდან', 'გაჩერებიდან': 'გაჩერებადან', 'პარკიდან': 'პარკდან',
  'თბილისიდან': 'თბილისდან', 'ბათუმიდან': 'ბათუმდან', 'ქუთაისიდან': 'ქუთაისდან',
  'სახლამდე': 'სახლიმდე', 'ცენტრამდე': 'ცენტრიმდე', 'ზღვამდე': 'ზღვიმდე', 'სადგურამდე': 'სადგურიმდე', 'გაჩერებამდე': 'გაჩერებიმდე', 'პარკამდე': 'პარკიმდე',
  'თბილისამდე': 'თბილისიმდე', 'ბათუმამდე': 'ბათუმიმდე', 'ქუთაისამდე': 'ქუთაისიმდე' }
const whyFrom = k => k === 'bazaar' ? '<b lang="ka">ბაზარი</b> сжимается: <b lang="ka">ბაზრიდან</b>' : WORD[k].ka.endsWith('ა') ? `<b lang="ka">${WORD[k].ka}</b>: <b lang="ka">ა</b> → <b lang="ka">ი</b> + <b lang="ka">დან</b>` : `<b lang="ka">ი</b> остаётся + <b lang="ka">დან</b>: <b lang="ka">${WORD[k + 'F'].ka}</b>`
const whyTo = k => WORD[k].ka.endsWith('ა') ? `<b lang="ka">${WORD[k].ka}</b> + <b lang="ka">მდე</b>: <b lang="ka">${WORD[k + 'T'].ka}</b>` : `<b lang="ka">ი</b> → <b lang="ka">ა</b> + <b lang="ka">მდე</b>: <b lang="ka">${WORD[k + 'T'].ka}</b>`
function signLevel(stage, { pairs, kassa, lbl }, done) {
  let r = 0
  function round() {
    stage.replaceChildren()
    const [a, b] = pairs[r]
    const pic = $(`<div class="signpic${kassa ? ' kassa' : ''}"><div class="pin">${IC(a)}<i class="from">откуда</i><span lang="ka">${WORD[a].ka}</span><small>${cyr(WORD[a].ka)}</small></div>${IC('arrowR')}<div class="pin">${IC(b)}<i class="to">докуда</i><span lang="ka">${WORD[b].ka}</span><small>${cyr(WORD[b].ka)}</small></div></div>`)
    const need = [WORD[a + 'F'].ka, WORD[b + 'T'].ka]
    const slots = $(`<div class="slots">${['откуда', 'докуда'].map((c, i) => `<div class="slot ${i ? 'to' : 'from'}" data-n="${i}"><span class="cap">${c}</span><b lang="ka"></b></div>`).join('')}</div>`)
    const tray = $(`<div class="tray">${shuffle([need[0], TRAP[need[0]], need[1], TRAP[need[1]]]).map(w => `<button class="chip" data-w="${w}"><b lang="ka">${w}</b><span class="tr">${cyr(w)}</span></button>`).join('')}</div>`)
    stage.append($(`<div class="round">${lbl ? lbl() : `${kassa ? 'Билет' : 'Табличка'} ${r + 1} из ${pairs.length}`}</div>`), pic, slots, tray)
    const sl = [...slots.children], got = [false, false]
    slots.dataset.need = JSON.stringify(need)
    const put = (c, slot) => {
      const w = c.dataset.w, n = slot ? +slot.dataset.n : got.indexOf(false)
      if (n < 0 || got[n]) return
      if (w === need[n]) {
        fx.drop(); fx.ok(); untip(); unghost(); got[n] = true; c.classList.add('used'); sl[n].classList.add('full'); sl[n].querySelector('b').textContent = w; burst(sl[n], 10); say(n ? b + 'T' : a + 'F')
        if (got.every(Boolean)) { r++; later(r < pairs.length ? round : done, 1400) }
      } else {
        fx.bad(); shake(c); sl[n].classList.add('bad'); later(() => sl[n].classList.remove('bad'), 500)
        const other = need.indexOf(w)
        tip(c, other >= 0 ? `Это в другую клетку — «${other ? 'докуда' : 'откуда'}»` : n === 0 ? whyFrom(a) : whyTo(b), 'above')
      }
    }
    tray.querySelectorAll('.chip').forEach(c => draggable(c, { targets: () => sl.filter((_, j) => !got[j]), drop: t => put(c, t), tap: () => put(c) }))
    if (r === 0) later(() => { ghost(tray.querySelector(`[data-w="${need[0]}"]`), sl[0]); tip(slots, kassa ? 'Собери билет: откуда — докуда. Есть похожие плитки' : 'Собери табличку маршрутки: откуда — докуда. Есть похожие плитки', 'above') }, 500)
  }
  round()
}

/* ───────── Мультики: правило показывает Бомбора, ученик сам двигает сюжет ───────── */
// Урок 1: -ში — и «где», и «куда». Формы: კაფეში (Lessons/Postpositions), ბანკში (Postpositions), კაფეში ვარ ⚑, ბანკში მივდივარ ⚑
const EP_SHI = { title: 'Бомбора в городе', scene: 'street', props: [
  { id: 'cafe', ic: 'cafe', x: 30, y: 24, w: 74 }, { id: 'bank', ic: 'bank', x: 78, y: 24, w: 74 },
], run: async a => {
  a.word('კაფე', 'кафе', 'cafe'); await a.move(2)
  await a.tap('cafe', 'Бомбора хочет кофе — нажми на кафе')
  await a.move(18); a.away(true); await a.morph({ add: 'ში', to: 'კაფეში', toRu: 'в кафе', toA: 'cafeL' })
  a.note('<b lang="ka">ში</b> — «в»: в кафе, внутрь.'); await a.wait(2000); a.unnote()
  a.away(false); a.mood('cheer'); a.say('კაფეში ვარ!', 'ep_cafe_var'); a.word('კაფეში ვარ', 'я в кафе', null)
  a.note('А сидит он там же: <b lang="ka">კაფეში ვარ</b> — я в кафе. Одно и то же <b lang="ka">ში</b> — и «где», и «куда».'); await a.wait(3200); a.unnote(); a.hush(); a.mood('happy')
  a.word('ბანკი', 'банк', 'bank', true); await a.wait(900)
  await a.tap('bank', 'А теперь в банк. Нажми')
  a.pose('point'); await a.morph({ add: 'ში', to: 'ბანკში', toRu: 'в банк', toA: 'bankL' })
  a.say('ბანკში მივდივარ!', 'ep_bank_go'); await a.move(48); a.pose('wave')
  a.note('<b lang="ka">ბანკში მივდივარ</b> — иду в банк. У <b lang="ka">ბანკი</b> отпала <b lang="ka">ი</b>, у <b lang="ka">კაფე</b> терять нечего.'); await a.wait(3200)
} }
// Урок 3: Нино звонит — «где ты?». სად ხარ? ⚑, ბაზარში ვარ ⚑
const EP_CALL = { title: 'Нино звонит', scene: 'street', props: [
  { id: 'bazaar', ic: 'bazaar', x: 72, y: 24, w: 80 }, { id: 'phone', ic: 'phone', x: 30, y: 40, w: 38 },
], run: async a => {
  a.at(56); a.away(true); a.word('ბაზარი', 'рынок', 'bazaar', true); await a.wait(700)
  a.fx('phone', 'ring'); fx.win(); await a.wait(500)
  await a.tap('phone', 'Звонит Нино! Нажми на телефон')
  a.away(false); a.mood('happy'); a.word('სად ხარ?', 'где ты?', 'sad_khar'); a.note('Нино спрашивает: <b lang="ka">სად ხარ?</b> — где ты?'); await a.wait(2400); a.unnote()
  a.word('ბაზარი', 'рынок', null, true)
  await a.morph({ add: 'ში', to: 'ბაზარში', toRu: 'на рынке', toA: 'bazaarL', drag: 'Бомбора на рынке. Прилепи <b lang="ka">ში</b>' })
  a.mood('cheer'); a.pose('wave'); a.say('ბაზარში ვარ!', 'ep_bazar_var')
  a.note('<b lang="ka">ბაზარში ვარ</b> — я на рынке. <b lang="ka">ვარ</b> — «я есть»: про себя всегда <b lang="ka">ვარ</b>.'); await a.wait(3400)
} }
// Урок 4: ზე — «на»: на столе (მაგიდაზე — Lessons) → на вокзале (სადგურზე — Lessons/Taxi)
const EP_ZE = { title: 'На столе и на вокзале', scene: 'street', props: [
  { id: 'table', ic: 'table', x: 34, y: 4, w: 100 }, { id: 'book', ic: 'read', x: 14, y: 6, w: 40 }, { id: 'station', ic: 'station', x: 80, y: 26, w: 70 },
], run: async a => {
  a.word('მაგიდა', 'стол', 'ep_magida'); await a.move(2)
  await a.drag('book', 'table', 'Положи книгу на стол')
  a.place('book', 34, 33); a.mood('cheer'); a.pose('jump')
  await a.morph({ add: 'ზე', to: 'მაგიდაზე', toRu: 'на столе', toA: 'ep_magidaze' })
  a.note('<b lang="ka">ზე</b> — «на»: на столе.'); await a.wait(2000); a.unnote(); a.pose()
  a.word('სადგური', 'вокзал', 'station', true); await a.wait(800)
  await a.tap('station', 'Бомборе пора на поезд. Нажми на вокзал')
  await a.move(58); await a.morph({ add: 'ზე', to: 'სადგურზე', toRu: 'на вокзал', toA: 'stationL' })
  a.pose('wave'); a.note('И тут «на»: <b lang="ka">სადგურზე</b> — на вокзал. Как по-русски: на вокзал, на остановку, на площадь, на улицу, на море. Только рынок — <b lang="ka">ბაზარში</b>.'); await a.wait(3800)
} }
// Урок 6: -ით — «на чём»: ტაქსით, ავტობუსით (Lessons/Taxi), მეტროთი (Conditionals), ფეხით (VerbsOfMovement)
const EP_IT = { title: 'На чём поедем', scene: 'street', props: [
  { id: 'taxi', ic: 'taxi', x: 30, y: 6, w: 76 }, { id: 'metro', ic: 'metro', x: 78, y: 26, w: 60 },
], run: async a => {
  a.word('ტაქსი', 'такси', 'taxi'); await a.move(2)
  await a.tap('taxi', 'Бомбора опаздывает. Нажми на такси')
  await a.move(22); a.away(true); await a.morph({ add: 'თ', to: 'ტაქსით', toRu: 'на такси', toA: 'taxiI' })
  a.note('<b lang="ka">თ</b> на конце — «на чём»: <b lang="ka">ტაქსით</b> — на такси.'); await a.wait(2400); a.unnote()
  a.gone('taxi'); a.away(false); a.at(30); a.mood('happy')
  a.word('მეტრო', 'метро', 'metro'); await a.wait(800)
  await a.tap('metro', 'А обратно — на метро. Нажми')
  await a.move(62); await a.morph({ add: 'თი', to: 'მეტროთი', toRu: 'на метро', toA: 'metroI' })
  a.note('<b lang="ka">მეტრო</b> кончается на <b lang="ka">ო</b> — прилипает <b lang="ka">თი</b>: <b lang="ka">მეტროთი</b>.'); await a.wait(2600); a.unnote()
  a.gone('metro'); a.mood('cheer'); a.pose('wave'); a.word('ფეხით', 'пешком', 'feetI')
  a.note('А пешком — <b lang="ka">ფეხით</b>: «ногами».'); await a.move(96); await a.wait(1800)
} }
// Урок 11: -დან — «из»: სახლი → სახლიდან (Postpositions), ი остаётся
const EP_DAN = { title: 'Из дома', scene: 'street', props: [
  { id: 'home', ic: 'home', x: 16, y: 24, w: 80 }, { id: 'park', ic: 'park', x: 80, y: 24, w: 70 },
], run: async a => {
  a.at(14); a.away(true); a.word('სახლი', 'дом', 'home'); await a.wait(700)
  await a.tap('home', 'Бомбора дома. Нажми на дом — пусть выходит')
  a.away(false); await a.move(36)
  await a.morph({ add: 'დან', to: 'სახლიდან', toRu: 'из дома', toA: 'homeF', drag: 'Он вышел ИЗ дома. Прилепи <b lang="ka">დან</b>' })
  a.note('<b lang="ka">დან</b> — «из, от». <b lang="ka">ი</b> на этот раз остаётся: <b lang="ka">სახლიდან</b>.'); await a.wait(2600); a.unnote()
  a.word('პარკი', 'парк', 'park'); await a.wait(700)
  await a.tap('park', 'Он гуляет в парке. Нажми на парк')
  await a.move(66); a.pose('jump'); await a.wait(500); a.pose(); await a.move(40)
  await a.morph({ add: 'დან', to: 'პარკიდან', toRu: 'из парка', toA: 'parkF' })
  a.note('Из парка — <b lang="ka">პარკიდან</b>. Опять <b lang="ka">ი</b> + <b lang="ka">დან</b>.'); await a.wait(2600)
} }
// Урок 12: -მდე — «до»: ცენტრი → ცენტრამდე (VerbsOfMovement), ი меняется на ა
const EP_MDE = { title: 'До центра', scene: 'street', props: [
  { id: 'stop', ic: 'busstop', x: 18, y: 24, w: 60 }, { id: 'center', ic: 'center', x: 80, y: 24, w: 76 },
], run: async a => {
  a.at(8); a.word('ცენტრი', 'центр', 'center', true); await a.wait(600)
  await a.tap('center', 'Бомбора едет в центр. Нажми на центр')
  a.mood('cheer'); await a.move(64)
  await a.morph({ add: 'ამდე', to: 'ცენტრამდე', toRu: 'до центра', toA: 'centerT' })
  a.note('<b lang="ka">მდე</b> — «до». <b lang="ka">ი</b> уходит, вместо неё <b lang="ka">ა</b>: <b lang="ka">ცენტრამდე</b>.'); await a.wait(2800); a.unnote()
  a.word('სადგური', 'вокзал', 'station', true); a.pose('point'); await a.wait(700)
  await a.morph({ add: 'ამდე', to: 'სადგურამდე', toRu: 'до вокзала', toA: 'stationT', drag: 'А до вокзала? Прилепи <b lang="ka">ამდე</b>' })
  a.pose('wave'); a.note('Из — <b lang="ka">ი</b> + <b lang="ka">დან</b>. До — <b lang="ka">ა</b> + <b lang="ka">მდე</b>.'); await a.wait(3000)
} }
// Урок 13: слова на -ა: ზღვა → ზღვიდან, ზღვამდე (Postpositions)
const EP_SEA = { title: 'На море и с моря', scene: 'street', props: [
  { id: 'sea', ic: 'sea', x: 76, y: 22, w: 84 }, { id: 'home', ic: 'home', x: 16, y: 24, w: 70 },
], run: async a => {
  a.at(30); a.word('ზღვა', 'море', 'sea'); await a.wait(600)
  await a.tap('sea', 'Бомбора едет на море. Нажми на море')
  a.mood('cheer'); await a.move(56)
  await a.morph({ add: 'მდე', to: 'ზღვამდე', toRu: 'до моря', toA: 'seaT' })
  a.note('<b lang="ka">ზღვა</b> и так кончается на <b lang="ka">ა</b> — просто <b lang="ka">მდე</b>: <b lang="ka">ზღვამდე</b>.'); await a.wait(2600); a.unnote()
  a.night(true); a.word('ზღვა', 'море', null, true); await a.wait(700)
  await a.tap('home', 'Вечер. Нажми на дом — пора с моря домой')
  a.night(false); await a.move(30)
  await a.morph({ add: 'იდან', to: 'ზღვიდან', toRu: 'с моря', toA: 'seaF' })
  a.note('С моря — <b lang="ka">ა</b> уходит, вместо неё <b lang="ka">ი</b>: <b lang="ka">ზღვიდან</b>. А <b lang="ka">ბაზარი</b> сжимается: <b lang="ka">ბაზრიდან</b>.'); await a.wait(3400)
} }

// Урок 14: მივდივარ — иду туда, მოვდივარ — иду оттуда, сюда (обе формы — verbs.json)
const EP_COME = { title: 'Туда и обратно', scene: 'street', cat: { x: 12 }, props: [
  { id: 'bazaar', ic: 'bazaar', x: 82, y: 24, w: 76 },
], run: async a => {
  a.at(24); a.cat('happy', 'tilt'); a.word('მივდივარ', 'иду (туда)', 'md:r_mivdivar'); await a.wait(600)
  await a.tap('bazaar', 'Бомбора идёт на рынок. Нажми на рынок')
  a.say('ბაზარში მივდივარ!'); await a.move(62); a.hush()
  a.note('<b lang="ka">მივდივარ</b> — иду туда, от тебя.'); await a.wait(2200); a.unnote()
  a.mood('cheer'); a.cat('cheer', 'hop'); a.catSay('?')
  await a.swap({ hint: 'Кот ждёт. Бомбора идёт обратно — нажми на слово', to: 'მოვდივარ', toRu: 'иду (оттуда, сюда)', toA: 'movdivar' })
  a.catHush(); a.say('ბაზრიდან მოვდივარ!', 'come_bazaar'); await a.move(30); a.pose('wave')
  a.note('<b lang="ka">ბაზრიდან მოვდივარ</b> — иду с рынка, сюда.'); await a.wait(3200)
} }

/* ───────── Нино пишет: фразы ───────── */
const ninoChat = (sub = 'соседка из «Знакомства»', first) => $(`<div class="chat"><div class="chat-top"><div class="ava" lang="ka">ნ</div><div class="who">Нино<small>${sub}</small></div></div>
  ${first ? `<div class="msg her"><b lang="ka">${first[0]}</b><span class="tr">${cyr(first[0])} — ${first[1]}</span></div>` : ''}</div>`)
const ASK_WHERE = ['სად ხარ?', 'где ты?', 'sad_khar']
const varStep = (k, trapK, extra = {}) => ({ pics: [k], slots: ['where'], fixed: 'ვარ', fixedCap: 'я', need: [WORD[k + 'L'].ka],
  tiles: [[WORD[k + 'L'].ka, 'where'], [WORD[k].ka, 'where'], [WORD[trapK + 'L'].ka, 'where']], audio: 'var_' + k, ru: VAR_RU[k],
  bad: { [WORD[k].ka]: `Где ты — с <b lang="ka">ში</b>: <b lang="ka">${WORD[k + 'L'].ka}</b>`, [WORD[trapK + 'L'].ka]: `Это «${WORD[trapK + 'L'].ru}». На картинке — ${WORD[k].ru}` }, ...extra })
const varStep2 = (k, trapK, extra = {}) => ({ pics: [k], slots: ['where', 'be'], need: [WORD[k + 'L'].ka, 'ვარ'],
  tiles: [[WORD[k + 'L'].ka, 'where'], [WORD[k].ka, 'where'], [WORD[trapK + 'L'].ka, 'where'], ['ვარ', 'be'], ['არის', 'be']], audio: 'var_' + k, ru: varRu(k),
  bad: { [WORD[k].ka]: `Где ты — с <b lang="ka">${WORD[k + 'L'].ka.endsWith('ზე') ? 'ზე' : 'ში'}</b>: <b lang="ka">${WORD[k + 'L'].ka}</b>`, [WORD[trapK + 'L'].ka]: `Это «${WORD[trapK + 'L'].ru}». На картинке — ${WORD[k].ru}`, 'არის': 'Это «он есть». Про себя — <b lang="ka">ვარ</b>' }, ...extra })
const VAR_RU = { cafe: 'я в кафе', bank: 'я в банке', museum: 'я в музее', bazaar: 'я на рынке', hotel: 'я в гостинице', station: 'я на вокзале', pharmacy: 'я в аптеке', center: 'я в центре', square: 'я на площади', park: 'я в парке' }
const varRu = k => VAR_RU[k]
// Еду на чём: ტაქსით მივდივარ ⚑
const goHow = (k, trap) => ({ pics: [WORD[k].ic], slots: ['how', 'go'], need: [WORD[k].ka, 'მივდივარ'], tiles: [[WORD[k].ka, 'how'], [WORD[trap].ka, 'how'], ['მივდივარ', 'go'], ['მიდის', 'go']],
  audio: 'go_' + k, ru: `еду ${WORD[k].ru}`, cue: 'как едешь?', bad: { [WORD[trap].ka]: `Это «${WORD[trap].ru}». На картинке — ${WORD[WORD[k].ic].ru}`, 'მიდის': 'Это «он едет». Про себя — <b lang="ka">მივდივარ</b>' } })
// Иду откуда: ბაზრიდან მოვდივარ ⚑ (მოვდივარ — verbs.json)
const comeFrom = (k, trap) => ({ pics: [k], slots: ['from', 'go'], need: [WORD[k + 'F'].ka, 'მოვდივარ'], tiles: [[WORD[k + 'F'].ka, 'from'], [TRAP[WORD[k + 'F'].ka] ?? WORD[trap + 'F'].ka, 'from'], ['მოვდივარ', 'go'], ['მივდივარ', 'go']],
  audio: 'come_' + k, ru: `иду ${WORD[k + 'F'].ru}`, bad: { [TRAP[WORD[k + 'F'].ka] ?? '']: whyFrom(k), 'მივდივარ': 'Это «иду туда». Иду оттуда — <b lang="ka">მოვდივარ</b>' } })
// «Знакомство»: მე ვარ ესპანეთიდან — я из Испании
const FROM_INTRO = { pics: [], cue: 'ответь, как в «Знакомстве»: я из Испании', slots: ['who', 'be', 'from'], need: ['მე', 'ვარ', 'ესპანეთიდან'], plain: true,
  tiles: [['მე', 'who'], ['ვარ', 'be'], ['არის', 'be'], ['ესპანეთიდან', 'from'], ['ესპანეთი', 'from']], audio: 'intro_spain', ru: 'я из Испании',
  bad: { 'არის': 'Про себя — <b lang="ka">ვარ</b>', 'ესპანეთი': 'Из — с <b lang="ka">დან</b>: <b lang="ka">ესპანეთიდან</b>' } }

/* ───────── Сортировка: ში или ზე, на чём или куда ───────── */
const SZ_ZONES = { l: { cap: 'в', ka: 'ში' }, r: { cap: 'на', ka: 'ზე' } }
const SZ = [['cafe', 'კაფე'], ['bank', 'ბანკ'], ['museum', 'მუზეუმ'], ['bazaar', 'ბაზარ'], ['hotel', 'სასტუმრო'], ['pharmacy', 'აფთიაქ'], ['center', 'ცენტრ'],
  ['station', 'სადგურ'], ['busstop', 'გაჩერება'], ['square', 'მოედან'], ['street', 'ქუჩა'], ['sea', 'ზღვა']]
const szCards = n => { const d = deck(SZ); return Array.from({ length: n }, () => { const [k, stem] = d(), ze = WORD[k + 'L'].ka.endsWith('ზე')
  return { ic: k, frame: `${stem}<span class="gap"></span>`, ru: WORD[k + 'L'].ru, side: ze ? 'r' : 'l', audio: k + 'L',
    why: k === 'bazaar' ? 'По-русски «на рынок», а по-грузински — внутрь: <b lang="ka">ბაზარში</b>' : ze ? `Как по-русски «${WORD[k + 'L'].ru}» — <b lang="ka">${WORD[k + 'L'].ka}</b>` : `Внутрь — «${WORD[k + 'L'].ru}»: <b lang="ka">${WORD[k + 'L'].ka}</b>` } }) }
const HW_ZONES = { l: { cap: 'на чём', ka: '-ით' }, r: { cap: 'куда', ka: '-ში / -ზე' } }
const hwCards = n => { const d = deck([...HOW, 'cafeL', 'bankL', 'stationL', 'museumL', 'parkL']); return Array.from({ length: n }, () => { const k = d(), how = HOW.includes(k)
  return { ic: WORD[k].ic ?? k, frame: WORD[k].ka, ru: '', side: how ? 'l' : 'r', audio: k, why: how ? `<b lang="ka">${WORD[k].ka}</b> — ${WORD[k].ru}: на чём едешь` : `<b lang="ka">${WORD[k].ka}</b> — ${WORD[k].ru}: куда едешь` } }) }
const FT_ZONES = { l: { cap: 'откуда', ka: 'დან' }, r: { cap: 'докуда', ka: 'მდე' } }
const ftCards = n => { const d = deck([...DAN, ...MDE, 'seaF', 'seaT', 'busstopF', 'busstopT']); return Array.from({ length: n }, () => { const k = d(), from = k.endsWith('F')
  return { ic: WORD[k].ic, frame: WORD[k].ka, ru: '', side: from ? 'l' : 'r', audio: k, why: from ? `<b lang="ka">დან</b> — «из»: ${WORD[k].ru}` : `<b lang="ka">მდე</b> — «до»: ${WORD[k].ru}` } }) }

/* ───────── Шаги-кирпичики для смесей ───────── */
const B = o => (s, lbl, d) => bubbleRounds(s, { n: 3, ...o, rounds: 1, hint: false, lbl }, d)
const C = o => (s, lbl, d) => { s.replaceChildren(); catchLevel(s, { n: 3, ...o, rounds: 1 }, d) }
const N = (step, chat) => (s, lbl, d) => { s.replaceChildren($(`<div class="round">${lbl()}</div>`)); ninoStep(step, chat)(s, d) }
const R = (make, zones) => (s, lbl, d) => sortRounds(s, { cards: make(), zones, hint: false, lbl }, d)
const Wh = o => (s, lbl, d) => whereRounds(s, { ...o, rounds: 1, lbl }, d)
const plain = step => ({ ...step, plain: true, intro: undefined, guide: undefined })
const items = keys => keys.map(k => [k, WORD[k].ka, WORD[k].ru, WORD[k].ic ?? k])

/* ───────── Уроки 1–15: акты I–III ───────── */
const LESSONS = [
  // Акт I. «Где это?»
  () => ({ act: 0, title: 'Кафе, аптека, банк', sub: 'первые места в городе', levels: [
    { review: true, name: 'Из «Моего дня»: поймай', run: (s, d) => catchLevel(s, { pool: ['mdHome', 'mdShop', 'mdSea'], rounds: 3 }, d) },
    { name: 'Мультик: ში', run: (s, d) => episode(s, EP_SHI, d) },
    { name: 'Четыре места', run: (s, d) => learnRow(s, ACT1, d, 'Нажми — услышишь') },
    { name: 'Перетащи картинку в облачко', run: (s, d) => bubbleRounds(s, { pool: ACT1, n: 2, rounds: 4 }, d) },
  ], end: { big: 'первые места', text: 'ში — и «где», и «куда»: კაფეში ვარ — я в кафе, ბანკში მივდივარ — иду в банк.', items: items(ACT1) } }),

  () => ({ act: 0, title: 'Гостиница, музей, рынок', sub: 'ещё четыре места', levels: [
    { review: true, name: 'Найди пары', run: (s, d) => pairsLevel(s, ACT1.slice(0, 3), d) },
    { name: 'Четыре новых места', run: (s, d) => learnRow(s, ACT2, d, 'Новые — послушай') },
    { name: 'Подпиши картинки', run: (s, d) => labelLevel(s, ACT2, d) },
    { name: 'Поймай, что слышишь', run: (s, d) => catchLevel(s, { pool: PL8, rounds: 5 }, d) },
  ], end: { big: 'восемь мест', text: 'Кафе, аптека, банк, центр, гостиница, музей, рынок, вокзал.', items: items(ACT2) } }),

  () => { const chat = ninoChat('звонит тебе', ASK_WHERE); return { act: 0, title: 'Где ты?', sub: 'სად ხარ?', levels: [
    { review: true, name: 'Места на слух', run: (s, d) => bubbleRounds(s, { pool: PL8, n: 3, rounds: 3, listen: true, hint: false, intro: 'Текста нет — слушай. Динамик — ещё раз' }, d) },
    { name: 'Мультик: Нино звонит', run: (s, d) => episode(s, EP_CALL, d) },
    { name: 'Я в кафе', run: ninoStep({ ...varStep('cafe', 'bank'), guide: true }, chat) },
    { name: 'Найди пары', run: (s, d) => pairsLevel(s, ['cafeL', 'bankL', 'museumL', 'bazaarL'], d) },
    { name: 'Я в банке', run: ninoStep(varStep2('bank', 'museum', { intro: 'Теперь две клетки: где и «я есть»' }), chat) },
  ], end: { big: 'отвечаешь «где»', text: 'სად ხარ? — где ты? Ответ: место с ში + ვარ.', chat, items: [['sad_khar', 'სად ხარ?', 'где ты?', 'phone'], ['var_cafe', 'კაფეში ვარ', 'я в кафе', 'cafe'], ['var_bank', 'ბანკში ვარ', 'я в банке', 'bank']] } } },

  () => ({ act: 0, title: 'На вокзал, на площадь', sub: 'ზე — «на»', levels: [
    { review: true, name: 'Поймай: где и куда', run: (s, d) => catchLevel(s, { pool: SHI, rounds: 4 }, d) },
    { name: 'Мультик: ზე', run: (s, d) => episode(s, EP_ZE, d) },
    { name: 'Четыре «на»', run: (s, d) => learnRow(s, ZE, d, 'Новые — послушай') },
    { name: 'В или на?', run: (s, d) => sortRounds(s, { cards: szCards(6), zones: SZ_ZONES, intro: 'Внутрь — ში, влево. «На» — ზე, вправо' }, d) },
    { name: 'Подпиши картинки', run: (s, d) => labelLevel(s, ['stationL', 'squareL', 'cafeL', 'bazaarL'], d) },
  ], end: { big: 'в и на', text: 'На вокзал, на остановку, на площадь, на улицу — ზე, как по-русски. Только рынок — ბაზარში.', items: items(ZE) } }),

  () => { const chat = ninoChat('звонит тебе', ASK_WHERE); return { act: 0, title: 'Где это?', sub: 'близко или далеко', levels: [
    { review: true, name: 'В или на?', run: (s, d) => sortRounds(s, { cards: szCards(4), zones: SZ_ZONES, hint: false }, d) },
    { name: 'Здесь, там, близко, далеко', run: (s, d) => learnRow(s, WHERE, d, 'Новые — послушай') },
    { name: 'Где это?', run: (s, d) => whereRounds(s, { rounds: 5 }, d) },
    { name: 'Вперемешку', run: mix([B({ pool: [...WHERE, ...ZE] }), N(plain(varStep2('station', 'bank')), chat), B({ pool: PL8, listen: true })]) },
  ], end: { big: 'находишь места', text: 'სად არის…? — где…? ახლოს არის — близко, შორს არის — далеко.', chat, items: [['nearIs', 'ახლოს არის', 'близко', 'near'], ['farIs', 'შორს არის', 'далеко', 'far'], ['here', 'აქ', 'здесь', 'here'], ['there', 'იქ', 'там', 'there']] } } },

  // Акт II. «Такси»
  () => ({ act: 1, title: 'На чём едем', sub: 'такси, автобус, метро', levels: [
    { review: true, name: 'Где это?', run: (s, d) => whereRounds(s, { rounds: 2 }, d) },
    { name: 'Мультик: -ით', run: (s, d) => episode(s, EP_IT, d) },
    { name: 'В облачко', run: (s, d) => bubbleRounds(s, { pool: HOW, n: 3, rounds: 4, hint: false, intro: 'Перетащи нужную картинку в облачко' }, d) },
    { name: 'Поймай', run: (s, d) => catchLevel(s, { pool: HOW, rounds: 4 }, d) },
  ], end: { big: 'на чём', text: 'თ на конце — «на чём»: ტაქსით, ავტობუსით, მეტროთი, ფეხით.', items: items(HOW) } }),

  () => ({ act: 1, title: 'Такси: куда едем', sub: 'წამიყვანეთ…', levels: [
    { review: true, name: 'Подпиши картинки', run: (s, d) => labelLevel(s, ['cafeL', 'stationL', 'parkL', 'museumL'], d) },
    { name: 'Куда едем', run: (s, d) => taxiLevel(s, { rides: 2, mode: 'auto', ru: true, hand: true }, d) },
    { name: 'Куда — на слух', run: (s, d) => bubbleRounds(s, { pool: ['cafeL', 'pharmacyL', 'bankL', 'stationL', 'parkL', 'squareL'], n: 3, rounds: 3, listen: true, hint: false }, d) },
  ], end: { big: 'понял пассажира', text: 'წამიყვანეთ — отвезите. Дальше место с ში или ზე.', items: [['take_pharmacy', 'წამიყვანეთ აფთიაქში', 'отвезите в аптеку', 'pharmacy'], ['take_station', 'წამიყვანეთ სადგურზე', 'отвезите на вокзал', 'station']] } }),

  () => ({ act: 1, title: 'Такси: повороты', sub: 'направо, налево, прямо', levels: [
    { review: true, name: 'Одна поездка', run: (s, d) => taxiLevel(s, { rides: 1, mode: 'auto', ru: true }, d) },
    { name: 'Направо, налево, прямо', run: (s, d) => learnRow(s, ['left', 'straight', 'right'], d, 'Новые — послушай') },
    { name: 'Рулишь сам', run: (s, d) => taxiLevel(s, { rides: 2, ru: true, hand: true, fuse: 6000 }, d) },
    { name: 'Найди пары', run: (s, d) => pairsLevel(s, DIRS, d) },
  ], end: { big: 'рулишь', text: 'მარჯვნივ — направо, მარცხნივ — налево, პირდაპირ — прямо.', items: items(['right', 'left', 'straight']) } }),

  () => ({ act: 1, title: 'Такси: стоп', sub: 'აქ გააჩერეთ', levels: [
    { review: true, name: 'На чём или куда?', run: (s, d) => sortRounds(s, { cards: hwCards(4), zones: HW_ZONES, intro: 'На чём — влево, куда — вправо' }, d) },
    { name: 'Остановите здесь', run: (s, d) => learnRow(s, ['stopP', 'here'], d, 'Послушай') },
    { name: 'Две поездки', run: (s, d) => taxiLevel(s, { rides: 2, fuse: 5000 }, d) },
    { name: 'Поймай на слух', run: (s, d) => catchLevel(s, { pool: DIRS, rounds: 5 }, d) },
  ], end: { big: 'довёз', text: 'აქ გააჩერეთ — остановите здесь. Говорят вежливо — на «вы».', items: items(['stopP']) } }),

  () => { const chat = ninoChat('спрашивает, как ты едешь'); return { act: 1, title: 'Смена в такси', sub: 'быстрее и без перевода', levels: [
    { review: true, name: 'Разминка', run: mix([B({ pool: [...DIRS, ...HOW] }), C({ pool: DIRS }), B({ pool: SHI, listen: true })]) },
    { name: 'Смена', run: (s, d) => taxiLevel(s, { rides: 3, fuse: 2600 }, d) },
    { name: 'Как едешь?', run: mix([N({ ...goHow('taxiI', 'busI'), intro: 'Нино спрашивает, на чём ты едешь' }, chat), N(plain(goHow('metroI', 'feetI')), chat)]) },
  ], end: { big: 'смена закрыта', text: 'Ты понимаешь таксиста без перевода и говоришь, на чём едешь.', chat, items: [['go_taxiI', 'ტაქსით მივდივარ', 'еду на такси', 'taxi'], ['go_metroI', 'მეტროთი მივდივარ', 'еду на метро', 'metro']] } } },

  // Акт III. «Откуда и докуда»
  () => ({ act: 2, title: 'Из дома', sub: 'დან — «из»', levels: [
    { review: true, name: 'Одна поездка', run: (s, d) => taxiLevel(s, { rides: 1, fuse: 4000 }, d) },
    { name: 'Мультик: დან', run: (s, d) => episode(s, EP_DAN, d) },
    { name: 'Маршрутка: посадка', run: (s, d) => busLevel(s, { goal: 4, board: true }, d) },
    { name: 'Из… — в облачко', run: (s, d) => bubbleRounds(s, { pool: DAN, n: 3, rounds: 3, hint: false }, d) },
  ], end: { big: 'откуда', text: 'დან — «из»: სახლიდან, ცენტრიდან, სადგურიდან, პარკიდან. ი остаётся.', items: items(DAN) } }),

  () => ({ act: 2, title: 'До центра', sub: 'მდე — «до»', levels: [
    { review: true, name: 'Поймай: откуда', run: (s, d) => catchLevel(s, { pool: DAN, rounds: 4 }, d) },
    { name: 'Мультик: მდე', run: (s, d) => episode(s, EP_MDE, d) },
    { name: 'Откуда или докуда?', run: (s, d) => sortRounds(s, { cards: ftCards(4), zones: FT_ZONES, intro: 'დან — откуда, влево. მდე — докуда, вправо' }, d) },
    { name: 'Маршрутка целиком', run: (s, d) => busLevel(s, { goal: 4, pool: ['home', 'center', 'station'] }, d) },
  ], end: { big: 'докуда', text: 'მდე — «до»: ცენტრამდე, სადგურამდე, სახლამდე. ი меняется на ა.', items: items(MDE) } }),

  () => ({ act: 2, title: 'С моря и до моря', sub: 'слова на -ა', levels: [
    { review: true, name: 'Маршрутка', run: (s, d) => busLevel(s, { goal: 2, pool: ['home', 'center', 'station'] }, d) },
    { name: 'Мультик: море', run: (s, d) => episode(s, EP_SEA, d) },
    { name: 'Табличка', run: (s, d) => signLevel(s, { pairs: [['home', 'center'], ['sea', 'station'], ['bazaar', 'sea'], ['busstop', 'home']] }, d) },
    { name: 'Откуда или докуда?', run: (s, d) => sortRounds(s, { cards: ftCards(5), zones: FT_ZONES, fuse: true, hint: false, intro: 'Успей, пока горит фитиль' }, d) },
  ], end: { big: 'табличка готова', text: 'ზღვა → ზღვიდან, ზღვამდე. ბაზარი → ბაზრიდან.', items: items(['seaF', 'seaT', 'busstopF', 'busstopT', 'bazaarF']) } }),

  () => { const chat = ninoChat('спрашивает, откуда ты', ['საიდან ხარ?', 'откуда ты?']); return { act: 2, title: 'Касса вокзала', sub: 'из Тбилиси в Батуми', levels: [
    { review: true, name: 'Из «Знакомства»', run: ninoStep({ ...FROM_INTRO, intro: 'Помнишь? Из — с დან' }, chat) },
    { name: 'Три города', run: (s, d) => learnRow(s, ['tbilisi', 'batumi', 'kutaisi'], d, 'Послушай') },
    { name: 'Касса: билет', run: (s, d) => signLevel(s, { pairs: [['tbilisi', 'batumi'], ['batumi', 'kutaisi'], ['kutaisi', 'tbilisi']], kassa: true }, d) },
    { name: 'Мультик: туда и обратно', run: (s, d) => episode(s, EP_COME, d) },
    { name: 'Откуда идёшь?', run: mix([N({ ...comeFrom('bazaar', 'home'), ask: ['საიდან მოდიხარ?', 'откуда идёшь?', 'q_come'], intro: 'Иду оттуда — მოვდივარ' }, chat), N(plain({ ...comeFrom('sea', 'home'), ask: ['საიდან მოდიხარ?', 'откуда идёшь?', 'q_come'] }), chat)]) },
  ], end: { big: 'межгород', text: 'თბილისიდან ბათუმამდე — из Тбилиси до Батуми. Иду оттуда — მოვდივარ.', chat, items: [['tbilisiF', 'თბილისიდან', 'из Тбилиси', 'tbilisi'], ['batumiT', 'ბათუმამდე', 'до Батуми', 'batumi'], ['kutaisi', 'ქუთაისი', 'Кутаиси', 'kutaisi'], ['come_bazaar', 'ბაზრიდან მოვდივარ', 'иду с рынка', 'bazaar']] } } },
]
// Названия актов — для подзаголовков в списке уроков модуля (ModuleMap) и плашки урока
const ACTS = ['Где это?', 'Такси', 'Откуда и докуда', 'Кафе', 'Рынок и магазин', 'Прогулка с Нино']

/* ───────── Урок 15. Финал модуля «Где я и куда еду»: такси и маршрутка только на слух, потом Нино спрашивает
   по-грузински вразнобой; ответ — плитками с ловушками или набором, разбор правилами, копилка и «умею» ───────── */
const CHECK = [
  { ka: 'სად არის ბანკი?', q: 'где банк?', audio: 'where_bank', words: ['ახლოს', 'შორს', 'არის', 'ვარ', 'აქ'] },
  { ka: 'სად ხარ?', q: 'где ты?', audio: 'sad_khar', words: ['კაფეში', 'კაფე', 'სადგურზე', 'სადგურში', 'ვარ', 'არის'] },
  { ka: 'საიდან მოდიხარ?', q: 'откуда идёшь?', audio: 'q_come', words: ['ბაზრიდან', 'ბაზარიდან', 'სახლიდან', 'სახლდან', 'მოვდივარ', 'მივდივარ'] },
  { ka: 'სად მიდიხარ?', q: 'куда идёшь?', audio: 'q_go', words: ['ცენტრში', 'ცენტრამდე', 'ბაზარში', 'ბაზარზე', 'მივდივარ', 'მიდის'] },
  { ru: 'Скажи таксисту: «Отвезите на вокзал»', q: 'отвезите на вокзал', words: ['წამიყვანეთ', 'სადგურზე', 'სადგურში', 'სადგური'] },
  { ru: 'Таблички маршрутки: из дома до центра', q: 'из дома до центра', words: ['სახლიდან', 'სახლდან', 'ცენტრამდე', 'ცენტრიმდე'] },
]
// PLAN — порядок модуля; ADDS — сколько слов и фраз прибавляет урок (копилка на итоговом экране)
const PLAN = [...LESSONS, 'final']
const ADDS = [4, 4, 3, 4, 5, 4, 1, 3, 1, 2, 4, 3, 5, 4, 0]
const bankAt = k => { const was = ADDS.slice(0, k).reduce((a, b) => a + b, 0); return [was, was + ADDS[k]] }
const CAN = ['скажу таксисту, куда ехать, и пойму, где повернуть', 'спрошу, где что, и пойму «близко — далеко»', 'скажу, где я и на чём еду', 'скажу, откуда и докуда, — и прочитаю табличку маршрутки']
const finalGame = () => talkGame({ title: 'Где я и куда еду', sub: 'Урок 15 · финал', who: 'спрашивает вразнобой', qs: shuffle(CHECK), ka: true, again: finalGame, bank: bankAt(14), final: true,
  pre: [
    { name: 'Такси только на слух', run: (s, d) => taxiLevel(s, { rides: 2, ear: true, fuse: 2400 }, d) },
    { name: 'Маршрутка без текста', run: (s, d) => busLevel(s, { goal: 4, ear: true, ru: false }, d) },
  ] })

/* ───────── Разбор ответов правилами: ში/ზე, დან и მდე, «я», «туда — оттуда» ───────── */
/* ═════════ Модуль «Кафе и рынок» (city-food): акты IV–VI плана «Города» и финал «Встреча в центре» ═════════
   Формы — из плана (уроки Cafe/Shopping/Numbers, verbs.json, корпуса). Составные фразы без источника целиком — ⚑. */
// Еда и цены на витрине (лари). Ключ f_* — картинка из «Моего дня» или «Города»
const FOOD = { f_coffee: ['ყავა', 'кофе', 5, 'coffee'], f_tea: ['ჩაი', 'чай', 3, 'tea'], f_water: ['წყალი', 'вода', 2, 'water'], f_wine: ['ღვინო', 'вино', 8, 'wine'],
  f_khach: ['ხაჭაპური', 'хачапури', 9, 'khach'], f_khinkali: ['ხინკალი', 'хинкали', 1, 'khinkali'], f_beer: ['ლუდი', 'пиво', 4, 'beer'] }
const MARKET = { f_bread: ['პური', 'хлеб', 2, 'bread'], f_cheese: ['ყველი', 'сыр', 7, 'cheese'], f_fruit: ['ხილი', 'фрукты', 4, 'fruit'], f_milk: ['რძე', 'молоко', 3, 'milk'] }
const PRICE = {}
for (const [k, [ka, ru, p, ic]] of Object.entries({ ...FOOD, ...MARKET })) { WORD[k] = { ka, ru, ic }; PRICE[k] = p }
// Что покупаешь — с ს (პურს ვყიდულობ): формы из уроков Shopping и корпуса
const ACC = { f_bread: 'პურს', f_cheese: 'ყველს', f_fruit: 'ხილს', f_milk: 'რძეს' }
Object.assign(WORD, {
  f_menu: { ka: 'მენიუ', ru: 'меню', ic: 'menu' }, f_bill: { ka: 'ანგარიში', ru: 'счёт', ic: 'bill' }, f_thanks: { ka: 'მადლობა', ru: 'спасибо', ic: 'thanks' },
  f_pricey: { ka: 'ძვირია', ru: 'дорого', ic: 'pricey' }, f_cheap: { ka: 'იაფია', ru: 'дёшево', ic: 'cheap' }, f_tasty: { ka: 'გემრიელია', ru: 'вкусно', ic: 'tasty' },
  // разминки из «Моего дня» — его записи
  md_coffee: { ka: 'ყავას ვსვამ', ru: 'пью кофе', ic: 'coffee', a: 'md:coffee' }, md_tea: { ka: 'ჩაის ვსვამ', ru: 'пью чай', ic: 'tea', a: 'md:tea' },
  md_water: { ka: 'წყალს ვსვამ', ru: 'пью воду', ic: 'water', a: 'md:water' }, md_khach: { ka: 'ხაჭაპურს ვჭამ', ru: 'ем хачапури', ic: 'khach', a: 'md:khach' },
})
const FOODS = Object.keys(FOOD), GOODS = Object.keys(MARKET), CAFE4 = ['f_coffee', 'f_khach', 'f_khinkali', 'f_beer']
// Числа 1–20 — из модуля «Числа»
const NUM = { 1: 'ერთი', 2: 'ორი', 3: 'სამი', 4: 'ოთხი', 5: 'ხუთი', 6: 'ექვსი', 7: 'შვიდი', 8: 'რვა', 9: 'ცხრა', 10: 'ათი', 11: 'თერთმეტი', 12: 'თორმეტი', 13: 'ცამეტი', 14: 'თოთხმეტი',
  15: 'თხუთმეტი', 16: 'თექვსმეტი', 17: 'ჩვიდმეტი', 18: 'თვრამეტი', 19: 'ცხრამეტი', 20: 'ოცი' }
const lari = n => `${NUM[n]} ლარი`
for (const n of Object.keys(NUM)) WORD['lari_' + n] = { ka: lari(n), ru: `${n} лари`, ic: 'coin' }
// После მინდა — как есть, с ვყიდულობ — с ს (для разбора ответов)
const WANT_FIX = { 'ყავას': 'ყავა', 'ჩაის': 'ჩაი', 'წყალს': 'წყალი', 'ხაჭაპურს': 'ხაჭაპური', 'ღვინოს': 'ღვინო', 'პურს': 'პური', 'ყველს': 'ყველი', 'ხილს': 'ხილი', 'რძეს': 'რძე' }
const BUY_FIX = { 'პური': 'პურს', 'ყველი': 'ყველს', 'ხილი': 'ხილს', 'რძე': 'რძეს' }

/* ───────── Кафе-стойка (и прилавок рынка): гость заказывает, кладёшь на поднос и подаёшь, пока горит фитиль ───────── */
// orders — [{ items, ka, ru, audio }]; goods — что на прилавке; fuse — мс на заказ (меньше — час пик)
function counterLevel(stage, { orders, goods = FOODS, fuse = 14000, ru = true, who = 1, lbl }, done) {
  let n = 0, tips = 0
  const round = () => {
    stage.replaceChildren(); fill(stage)
    const o = orders[n], head = $(`<div class="round">${lbl ? lbl() : `Гость ${n + 1} из ${orders.length}`}${tips ? ` · чаевые ${tips} ₾` : ''}</div>`)
    const g = speaker(who + n), fz = $(`<div class="fuse"><i></i></div>`)
    const tray = $(`<div class="ctray" data-want="${o.items.join(',')}"><span class="ph">поднос пуст — нажимай на еду</span></div>`)
    const cnt = $(`<div class="counter">${goods.map(k => `<button class="good" data-k="${k}" aria-label="${WORD[k].ru}">${IC(k)}</button>`).join('')}</div>`)
    const serve = $(`<button class="cta serve" disabled>Подать</button>`)
    stage.append(head, g.el, fz, tray, cnt, serve)
    g.set(o.ka, ru ? o.ru : '', o.audio)
    const fi = fz.firstElementChild, t0 = performance.now()
    fi.style.transition = 'none'; void fi.offsetWidth; fi.style.transition = `transform ${fuse}ms linear`; fi.style.transform = 'scaleX(0)'
    const got = []
    const draw = () => {
      tray.replaceChildren(...(got.length ? got.map((k, i) => { const b = $(`<button class="tgood" aria-label="убрать">${IC(k)}</button>`); b.onclick = () => { fx.pick(); got.splice(i, 1); draw() }; return b }) : [$(`<span class="ph">поднос пуст — нажимай на еду</span>`)]))
      serve.disabled = !got.length
    }
    cnt.querySelectorAll('.good').forEach(b => b.onclick = () => { if (got.length >= 3) return; untip(); unghost(); fx.pick(); got.push(b.dataset.k); draw(); if (n === 0 && !lbl && got.length === o.items.length) ghost(serve) })
    serve.onclick = () => {
      unghost()
      const ok = [...got].sort().join() === [...o.items].sort().join()
      if (ok) {
        const fast = performance.now() - t0 < fuse; if (fast) tips++
        fx.ok(); burst(tray); serve.disabled = true; g.set('მადლობა!', fast ? 'спасибо! + чаевые' : 'спасибо!', null)
        n++; later(n < orders.length ? round : () => { unfill(stage); done() }, 1100)
      } else {
        fx.bad(); shake(tray); g.ru(o.items.map(k => WORD[k].ru).join(' и '))
        tip(tray, `Просили: ${o.items.map(k => `<b lang="ka">${WORD[k].ka}</b>`).join(' + ')}`, 'below'); got.length = 0; draw()
      }
    }
    if (n === 0 && !lbl) later(() => { ghost(cnt.querySelector(`[data-k="${o.items[0]}"]`)); tip(cnt, 'Слушай заказ, клади на поднос и жми «Подать»', 'above') }, 500)
  }
  round()
}
const order = (items, two) => {
  const names = items.map(k => WORD[k].ka)
  const ka = two ? `ორი ${names[0]}, გთხოვთ` : `${names.join(' და ')}, გთხოვთ`
  return { items: two ? [items[0], items[0]] : items, ka, ru: (two ? `два ${WORD[items[0]].ru}` : items.map(k => WORD[k].ru).join(' и ')) + ', пожалуйста', audio: 'ord_' + (two ? '2' : '') + items.join('_') }
}
const buy = k => ({ items: [k], ka: `მომეცით ${WORD[k].ka}, გთხოვთ`, ru: `дайте ${WORD[k].ru}, пожалуйста`, audio: 'give_' + k })

/* ───────── Витрина: «сколько стоит?» — ответ ценой по-грузински, потом сумма двух ───────── */
function priceLevel(stage, { rounds, lbl }, done) {
  let r = 0
  const round = () => {
    stage.replaceChildren()
    const items = rounds[r], sum = items.reduce((s, k) => s + PRICE[k], 0)
    const g = speaker(r + 2)
    const show = $(`<div class="counter prices">${[...FOODS, ...GOODS].filter(k => items.includes(k) || Math.random() < 0.35).slice(0, 6).map(k => `<div class="good${items.includes(k) ? ' ask' : ''}">${IC(k)}<span class="price">${PRICE[k]} ₾</span></div>`).join('')}</div>`)
    const wrong = shuffle([sum - 2, sum - 1, sum + 1, sum + 2, sum + 3].filter(v => v > 0 && v <= 20 && v !== sum)).slice(0, 2)
    const opts = $(`<div class="opts" data-ans="${sum}">${shuffle([sum, ...wrong]).map(v => `<button class="opt" data-v="${v}"><b lang="ka">${lari(v)}</b><span class="tr">${cyr(lari(v))}</span></button>`).join('')}</div>`)
    stage.append($(`<div class="round">${lbl ? lbl() : `Вопрос ${r + 1} из ${rounds.length}`} · ${items.length > 1 ? 'сложи цены' : 'посмотри цену'}</div>`), g.el, show, opts)
    const ka = items.length > 1 ? `${items.map(k => WORD[k].ka).join(' და ')} რამდენი ღირს?` : `${WORD[items[0]].ka} რამდენი ღირს?`
    g.set(ka, r === 0 ? `сколько стоит ${items.map(k => WORD[k].ru).join(' и ')}?` : '', items.length > 1 ? 'ramdeni' : 'cost_' + items[0])
    let over = false
    opts.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (over) return
      if (+b.dataset.v === sum) { over = true; fx.ok(); b.classList.add('right'); burst(b); untip(); say('lari_' + sum); r++; later(r < rounds.length ? round : done, 1300) }
      else { fx.bad(); shake(b); tip(opts, items.length > 1 ? `${items.map(k => PRICE[k]).join(' + ')} = ${sum}` : `На витрине: ${PRICE[items[0]]} ₾`, 'above') }
    })
    if (r === 0) later(() => tip(show, 'Цены — на витрине. Ответь по-грузински', 'below'), 500)
  }
  round()
}

/* ───────── Где дешевле: два прилавка, цены словами — выбери дешёвый ───────── */
function cheapLevel(stage, { rounds, lbl }, done) {
  let r = 0
  const next = deck([...GOODS, 'f_khach', 'f_wine'])
  const round = () => {
    stage.replaceChildren()
    const k = next(), a = 3 + Math.floor(Math.random() * 15)
    let b; do { b = 2 + Math.floor(Math.random() * 19) } while (Math.abs(b - a) < 2)
    const cheap = a < b ? 0 : 1
    const card = $(`<div class="say-card"><div class="say"><b lang="ka">${WORD[k].ka}</b><span class="tr">${cyr(WORD[k].ka)} — где дешевле?</span></div><span class="it">${IC(k)}</span></div>`)
    const stalls = $(`<div class="stalls" data-cheap="${cheap}">${[a, b].map((v, i) => `<button class="stall" data-i="${i}">${IC('bazaar')}<b lang="ka">${lari(v)}</b><span class="tr">${cyr(lari(v))}</span><i class="shout" hidden></i></button>`).join('')}</div>`)
    stage.append($(`<div class="round">${lbl ? lbl() : `Покупка ${r + 1} из ${rounds}`}</div>`), card, stalls)
    let over = false
    stalls.querySelectorAll('.stall').forEach(s => s.onclick = () => {
      if (over) return
      const bub = s.querySelector('.shout'); bub.hidden = false
      if (+s.dataset.i === cheap) { over = true; bub.innerHTML = '<b lang="ka">იაფია!</b>'; fx.ok(); burst(s); untip(); say('f_cheap'); r++; later(r < rounds ? round : done, 1400) }
      else { bub.innerHTML = '<b lang="ka">ძვირია!</b>'; fx.bad(); shake(s); tip(stalls, '<b lang="ka">ძვირია</b> — дорого. Ищи, где дешевле — <b lang="ka">იაფია</b>', 'above') }
    })
    if (r === 0) later(() => tip(stalls, 'Цены сказаны словами. Нажми на прилавок, где дешевле', 'above'), 500)
  }
  round()
}

/* ───────── Чтение «Нино в городе»: короткий текст, потом «правда или нет» ───────── */
// Предложения ⚑ — составлены из форм модуля и «Моего дня», целиком в текстах не найдены
const NINO_TEXT = [
  ['ნინო სახლიდან ცენტრამდე ავტობუსით მიდის.', 'Нино едет из дома до центра на автобусе.'],
  ['ცენტრიდან ბაზარში მიდის.', 'Из центра идёт на рынок.'],
  ['ბაზარში პურს და ყველს ყიდულობს.', 'На рынке покупает хлеб и сыр.'],
  ['ყველი ძვირია, პური იაფია.', 'Сыр дорогой, хлеб дешёвый.'],
  ['საღამოს ტაქსით სახლში მიდის.', 'Вечером едет домой на такси.'],
]
const NINO_QS = [['Нино едет в центр на автобусе', true], ['На рынке Нино покупает молоко', false], ['Сыр дешёвый', false], ['Домой Нино едет на такси', true], ['Из центра Нино идёт в кафе', false]]
function readLevel(stage, { lbl }, done) {
  stage.replaceChildren(); fill(stage)
  const text = $(`<div class="ntext">${NINO_TEXT.map(([ka, ru], i) => `<button class="nline" data-i="${i}"><b lang="ka">${ka}</b><span class="tr">${cyr(ka)}</span><span class="ru" hidden>${ru}</span></button>`).join('')}</div>`)
  const q = $(`<div class="tq"></div>`)
  stage.append($(`<div class="round">Нино в городе · прочитай</div>`), text, q)
  text.querySelectorAll('.nline').forEach(l => l.onclick = () => { fx.pick(); l.querySelector('.ru').hidden = false; say('read_' + l.dataset.i) })
  let r = 0
  const ask = () => {
    const [st, truth] = NINO_QS[r]
    q.innerHTML = `<p class="tqs">${st}?</p><div class="cta-row" data-ans="${truth ? 'yes' : 'no'}"><button class="cta ghost no">Нет</button><button class="cta yes">Правда</button></div>`
    let over = false
    const answer = yes => {
      if (over) return
      if (yes === truth) { over = true; fx.ok(); burst(q); untip(); r++; later(r < NINO_QS.length ? ask : () => { unfill(stage); done() }, 900) }
      else { fx.bad(); shake(q); tip(text, 'Перечитай: нажми на строчку — появится перевод', 'below') }
    }
    q.querySelector('.no').onclick = () => answer(false); q.querySelector('.yes').onclick = () => answer(true)
  }
  ask()
  later(() => tip(text, 'Прочитай. Не понял строчку — нажми на неё', 'below'), 500)
}

/* ───────── Мультики: «хочу» без ს и «покупаю» с ს ───────── */
// ყავას ვსვამ (Моё утро) → ყავა მინდა (Lessons/Cafe): после მინდა ს отпадает, как после მიყვარს
const EP_WANT = { title: 'Бомбора хочет кофе', scene: 'street', cat: { x: 86 }, props: [
  { id: 'cafe', ic: 'cafe', x: 60, y: 24, w: 80 }, { id: 'cup', ic: 'coffee', x: 36, y: 6, w: 40 },
], run: async a => {
  a.word('ყავას ვსვამ', 'пью кофе', 'md:coffee'); await a.move(8)
  await a.drag('cup', 'pup', 'Бомбора пьёт кофе — дай ему чашку')
  a.gone('cup'); a.mood('cheer'); a.say('ყავას ვსვამ'); await a.wait(1600); a.hush()
  a.note('Пьёшь — <b lang="ka">ყავას</b>, с <b lang="ka">ს</b>. Это ты знаешь.'); await a.wait(2000); a.unnote()
  a.mood('hungry'); a.word('ყავას', 'кофе', null, true); await a.wait(600)
  await a.tap('cafe', 'Чашка пустая. Нажми на кафе — пусть закажет ещё')
  await a.move(28)
  await a.morph({ add: '\u00a0მინდა', to: 'ყავა\u00a0მინდა', toRu: 'хочу кофе', toA: 'want_f_coffee' })
  a.say('ყავა მინდა!'); a.cat('happy', 'tilt')
  a.note('Хочешь — <b lang="ka">ყავა მინდა</b>: <b lang="ka">ს</b> отпала, как после <b lang="ka">მიყვარს</b>.'); await a.wait(3200)
} }
// პური მინდა → პურს ვყიდულობ (ვყიდულობ — verbs.json): покупаешь — ს возвращается
const EP_BUY = { title: 'Хочу и покупаю', scene: 'street', props: [
  { id: 'bazaar', ic: 'bazaar', x: 70, y: 24, w: 84 }, { id: 'coin', ic: 'coin', x: 30, y: 8, w: 36 },
], run: async a => {
  a.word('პური მინდა', 'хочу хлеб', 'want_f_bread'); await a.move(6); a.mood('hungry'); a.say('პური მინდა!'); await a.wait(1600); a.hush()
  a.note('Хочу — <b lang="ka">პური</b>, как есть.'); await a.wait(1800); a.unnote()
  await a.drag('coin', 'bazaar', 'Бомбора покупает. Отнеси монетку на рынок')
  a.gone('coin'); a.mood('cheer'); await a.move(50); a.word('პური', 'хлеб', null)
  await a.morph({ add: 'ს', to: 'პურს', toRu: 'хлеб (покупаю)', toA: 'acc_f_bread', drag: 'Покупает — прилепи <b lang="ka">ს</b>' })
  a.say('პურს ვყიდულობ!', 'buy_f_bread'); a.pose('wave')
  a.note('<b lang="ka">პურს ვყიდულობ</b> — покупаю хлеб: <b lang="ka">ს</b> вернулась, как у <b lang="ka">ყავას ვსვამ</b>.'); await a.wait(3400)
} }

/* ───────── Гость: Бомбора-официант спрашивает, ты отвечаешь плитками ───────── */
const waiterChat = () => $(`<div class="chat"><div class="chat-top"><div class="ava" lang="ka">ბ</div><div class="who">Бомбора<small>официант в кафе</small></div></div></div>`)
const ASK_WANT = ['რა გინდათ?', 'что вы хотите?', 'q_want']
const wantStep = (k, alt) => ({ pics: [WORD[k].ic], slots: ['what', 'want'], need: [WORD[k].ka, 'მინდა'], ask: ASK_WANT, reply: ['კარგი!', 'хорошо!'],
  tiles: [[WORD[k].ka, 'what'], [WANT_FIX_R[k] ?? WORD[alt].ka, 'what'], ['მინდა', 'want'], ['ვსვამ', 'want']], audio: 'want_' + k, ru: `хочу ${WORD[k].ru}`,
  bad: { [WANT_FIX_R[k] ?? WORD[alt].ka]: `После <b lang="ka">მინდა</b> — без <b lang="ka">ს</b>: <b lang="ka">${WORD[k].ka} მინდა</b>`, 'ვსვამ': '«Пью» — это про то, что делаешь. Хочу — <b lang="ka">მინდა</b>' } })
const WANT_FIX_R = Object.fromEntries(Object.entries({ f_coffee: 'ყავას', f_tea: 'ჩაის', f_water: 'წყალს', f_khach: 'ხაჭაპურს', f_wine: 'ღვინოს', f_bread: 'პურს', f_cheese: 'ყველს' }))
const BILL = { pics: ['bill'], slots: ['what', 'pol'], need: ['ანგარიში', 'გთხოვთ'], ask: ['კიდევ რამე?', 'что-нибудь ещё?', 'q_more'], reply: ['აი, ინებეთ!', 'вот, пожалуйста!'],
  tiles: [['ანგარიში', 'what'], ['მენიუ', 'what'], ['გთხოვთ', 'pol'], ['მადლობა', 'pol']], audio: 'bill_please', ru: 'счёт, пожалуйста',
  bad: { 'მენიუ': 'Это «меню». Уходишь — проси счёт: <b lang="ka">ანგარიში</b>', 'მადლობა': '«Спасибо» — потом. Попроси: <b lang="ka">გთხოვთ</b>' } }
const buyStep = (k, alt) => ({ pics: [WORD[k].ic], slots: ['what', 'do'], need: [ACC[k], 'ვყიდულობ'], cue: 'что покупаешь?',
  tiles: [[ACC[k], 'what'], [WORD[k].ka, 'what'], ['ვყიდულობ', 'do'], ['მინდა', 'do']], audio: 'buy_' + k, ru: `покупаю ${WORD[k].ru}`,
  bad: { [WORD[k].ka]: `Покупаешь — с <b lang="ka">ს</b>: <b lang="ka">${ACC[k]}</b>`, 'მინდა': 'Это «хочу». Покупаю — <b lang="ka">ვყიდულობ</b>' } })
const WB_ZONES = { l: { cap: 'хочу', ka: 'მინდა' }, r: { cap: 'покупаю', ka: 'ვყიდულობ' } }
const wbCards = n => { const d = deck(GOODS); return Array.from({ length: n }, () => { const k = d(), acc = Math.random() < 0.5
  return { ic: WORD[k].ic, frame: `${acc ? ACC[k] : WORD[k].ka} <span class="gap"></span>`, ru: WORD[k].ru, side: acc ? 'r' : 'l', audio: acc ? 'buy_' + k : 'want_' + k,
    why: acc ? `С <b lang="ka">ს</b> — покупаю: <b lang="ka">${ACC[k]} ვყიდულობ</b>` : `Без <b lang="ka">ს</b> — хочу: <b lang="ka">${WORD[k].ka} მინდა</b>` } }) }

/* ───────── Кирпичики для смесей ───────── */
const K = o => (s, lbl, d) => counterLevel(s, { ...o, lbl }, d)
const P = rounds => (s, lbl, d) => priceLevel(s, { rounds, lbl }, d)

/* ───────── Уроки модуля «Кафе и рынок» ───────── */
const LESSONS2 = [
  // Акт IV. «Кафе»
  () => ({ act: 3, title: 'Кафе: заказы', sub: '…, გთხოვთ', levels: [
    { review: true, name: 'Из «Моего дня»: в облачко', run: (s, d) => bubbleRounds(s, { pool: ['md_coffee', 'md_tea', 'md_water', 'md_khach'], n: 2, rounds: 3, hint: false, intro: 'Перетащи нужную картинку в облачко' }, d) },
    { name: 'Что есть в кафе', run: (s, d) => learnRow(s, CAFE4, d, 'Нажми — услышишь') },
    { name: 'За стойкой', run: (s, d) => counterLevel(s, { orders: ['f_coffee', 'f_khinkali', 'f_beer', 'f_khach'].map(k => order([k])) }, d) },
    { name: 'Найди пары', run: (s, d) => pairsLevel(s, ['f_khinkali', 'f_beer', 'f_wine', 'f_water'], d) },
  ], end: { big: 'кафе открыто', text: 'Заказ — название и გთხოვთ: ყავა, გთხოვთ — кофе, пожалуйста.', items: items(['f_khinkali', 'f_beer']).concat([['ord_f_coffee', 'ყავა, გთხოვთ', 'кофе, пожалуйста', 'coffee']]) } }),

  () => { const chat = waiterChat(); return { act: 3, title: 'Хочу кофе', sub: 'მინდა', levels: [
    { review: true, name: 'Два гостя', run: (s, d) => counterLevel(s, { orders: [order(['f_tea']), order(['f_water'])] }, d) },
    { name: 'Мультик: хочу', run: (s, d) => episode(s, EP_WANT, d) },
    { name: 'Ты — гость', run: ninoStep({ ...wantStep('f_coffee'), guide: true }, chat) },
    { name: 'Подпиши картинки', run: (s, d) => labelLevel(s, CAFE4, d) },
    { name: 'Ещё заказ', run: ninoStep(wantStep('f_khach'), chat) },
  ], end: { big: 'заказываешь сам', text: 'Хочу — მინდა, и вещь без ს: ყავა მინდა.', chat, items: [['want_f_coffee', 'ყავა მინდა', 'хочу кофе', 'coffee'], ['want_f_khach', 'ხაჭაპური მინდა', 'хочу хачапури', 'khach']] } } },

  () => { const chat = waiterChat(); return { act: 3, title: 'Меню и счёт', sub: 'მენიუ, ანგარიში', levels: [
    { review: true, name: 'Ты — гость', run: ninoStep(plain(wantStep('f_water')), chat) },
    { name: 'Меню, счёт, спасибо', run: (s, d) => learnRow(s, ['f_menu', 'f_bill', 'f_thanks'], d, 'Новые — послушай') },
    { name: 'Два блюда', run: (s, d) => counterLevel(s, { orders: [order(['f_khach', 'f_wine']), order(['f_water', 'f_khinkali']), order(['f_coffee'], true)], fuse: 12000 }, d) },
    { name: 'Попроси счёт', run: ninoStep({ ...BILL, intro: 'Уходишь — попроси счёт' }, chat) },
  ], end: { big: 'счёт, пожалуйста', text: 'და — «и»: ხაჭაპური და ღვინო. Счёт — ანგარიში, გთხოვთ.', chat, items: items(['f_menu', 'f_bill', 'f_thanks']).concat([['bill_please', 'ანგარიში, გთხოვთ', 'счёт, пожалуйста', 'bill']]) } } },

  () => ({ act: 3, title: 'Сколько стоит', sub: 'რამდენი ღირს?', levels: [
    { review: true, name: 'Поймай', run: (s, d) => catchLevel(s, { pool: FOODS, rounds: 4 }, d) },
    { name: 'Витрина', run: (s, d) => priceLevel(s, { rounds: [['f_coffee'], ['f_khach'], ['f_tea']] }, d) },
    { name: 'Найди пары', run: (s, d) => pairsLevel(s, ['f_coffee', 'f_khach', 'f_tea', 'f_wine'], d) },
    { name: 'Сложи две цены', run: (s, d) => priceLevel(s, { rounds: [['f_tea', 'f_water'], ['f_coffee', 'f_khach']] }, d) },
  ], end: { big: 'считаешь лари', text: 'რამდენი ღირს? — сколько стоит? Ответ: ხუთი ლარი — пять лари.', items: [['ramdeni', 'რამდენი ღირს?', 'сколько стоит?', 'coin'], ['lari_5', 'ხუთი ლარი', '5 лари', 'coin']] } }),

  () => { const chat = waiterChat(); return { act: 3, title: 'Час пик', sub: 'всё в кафе, быстрее', levels: [
    { review: true, name: 'Витрина', run: (s, d) => priceLevel(s, { rounds: [['f_wine'], ['f_beer', 'f_khinkali']] }, d) },
    { name: 'Дорого, дёшево, вкусно', run: (s, d) => learnRow(s, ['f_pricey', 'f_cheap', 'f_tasty'], d, 'Новые — послушай') },
    { name: 'Час пик', run: mix([K({ orders: [order(['f_beer', 'f_khach'])], fuse: 8000 }), P([['f_khinkali', 'f_beer']]), N(plain(wantStep('f_tea')), chat), K({ orders: [order(['f_wine'], true)], fuse: 7000 })]) },
  ], end: { big: 'час пик позади', text: 'ძვირია — дорого, იაფია — дёшево, გემრიელია — вкусно.', chat, items: items(['f_pricey', 'f_cheap', 'f_tasty']) } } },

  // Акт V. «Рынок и магазин»
  () => { const chat = waiterChat(); return { act: 4, title: 'Рынок', sub: 'მომეცით…', levels: [
    { review: true, name: 'Ты — гость', run: ninoStep(plain(wantStep('f_coffee')), chat) },
    { name: 'Хлеб, сыр, фрукты, молоко', run: (s, d) => learnRow(s, GOODS, d, 'Новые — послушай') },
    { name: 'За прилавком', run: (s, d) => counterLevel(s, { orders: GOODS.map(buy), goods: GOODS }, d) },
    { name: 'Поймай', run: (s, d) => catchLevel(s, { pool: [...GOODS, 'f_khach', 'f_coffee'], rounds: 5 }, d) },
  ], end: { big: 'рынок', text: 'მომეცით პური, გთხოვთ — дайте хлеб, пожалуйста.', items: items(GOODS).concat([['give_f_bread', 'მომეცით პური, გთხოვთ', 'дайте хлеб, пожалуйста', 'bread']]) } } },

  () => { const chat = ninoChat('спрашивает, что ты покупаешь'); return { act: 4, title: 'Покупаю', sub: 'პურს ვყიდულობ', levels: [
    { review: true, name: 'За прилавком', run: (s, d) => counterLevel(s, { orders: [buy('f_cheese'), buy('f_milk')], goods: GOODS }, d) },
    { name: 'Мультик: хочу и покупаю', run: (s, d) => episode(s, EP_BUY, d) },
    { name: 'Хочу или покупаю?', run: (s, d) => sortRounds(s, { cards: wbCards(6), zones: WB_ZONES, intro: 'Без ს — хочу, влево. С ს — покупаю, вправо' }, d) },
    { name: 'Нино спрашивает', run: mix([N({ ...buyStep('f_bread'), intro: 'Покупаешь — с ს' }, chat), N(plain(buyStep('f_cheese')), chat)]) },
  ], end: { big: 'хочу и покупаю', text: 'Хочу — პური მინდა. Покупаю — პურს ვყიდულობ: ს вернулась.', chat, items: [['buy_f_bread', 'პურს ვყიდულობ', 'покупаю хлеб', 'bread'], ['want_f_bread', 'პური მინდა', 'хочу хлеб', 'bread']] } } },

  () => ({ act: 4, title: 'Торг', sub: 'ძვირია!', levels: [
    { review: true, name: 'Витрина', run: (s, d) => priceLevel(s, { rounds: [['f_cheese'], ['f_bread', 'f_milk']] }, d) },
    { name: 'Где дешевле?', run: (s, d) => cheapLevel(s, { rounds: 5 }, d) },
    { name: 'На слух', run: (s, d) => bubbleRounds(s, { pool: ['f_pricey', 'f_cheap', 'f_tasty', ...GOODS], n: 3, rounds: 3, listen: true, hint: false }, d) },
    { name: 'Хочу или покупаю — пока горит', run: (s, d) => sortRounds(s, { cards: wbCards(5), zones: WB_ZONES, fuse: true, hint: false, intro: 'Успей, пока горит фитиль' }, d) },
  ], end: { big: 'торгуешься', text: 'Цены до двадцати на слух и на глаз. ძვირია — дорого!', items: [['lari_15', 'თხუთმეტი ლარი', '15 лари', 'coin'], ['f_pricey', 'ძვირია', 'дорого', 'pricey']] } }),

  () => { const chat = ninoChat('спрашивает, откуда ты идёшь'); return { act: 4, title: 'На рынок и обратно', sub: 'ბაზარში — ბაზრიდან', levels: [
    { review: true, name: 'Маршрутка', run: (s, d) => busLevel(s, { goal: 2, pool: ['home', 'center', 'station'] }, d) },
    { name: 'Купи на рынке', run: (s, d) => counterLevel(s, { orders: [buy('f_fruit'), buy('f_bread')], goods: GOODS, fuse: 10000 }, d) },
    { name: 'Где дешевле?', run: (s, d) => cheapLevel(s, { rounds: 3 }, d) },
    { name: 'Домой с рынка', run: ninoStep({ ...comeFrom('bazaar', 'home'), ask: ['საიდან მოდიხარ?', 'откуда идёшь?', 'q_come'] }, chat) },
  ], end: { big: 'съездил на рынок', text: 'ბაზარში მივდივარ — иду на рынок, ბაზრიდან მოვდივარ — иду с рынка.', chat, items: [['come_bazaar', 'ბაზრიდან მოვდივარ', 'иду с рынка', 'bazaar']] } } },

  () => { const chat = waiterChat(); return { act: 4, title: 'Список Нино', sub: 'рынок, потом кафе', levels: [
    { review: true, name: 'Такси', run: (s, d) => taxiLevel(s, { rides: 1, fuse: 4000 }, d) },
    { name: 'По списку Нино', run: (s, d) => counterLevel(s, { orders: [buy('f_milk'), buy('f_cheese'), buy('f_fruit')], goods: GOODS, ru: false, who: 0, fuse: 10000 }, d) },
    { name: 'В кафе', run: ninoStep(plain(wantStep('f_tea')), chat) },
    { name: 'Сам за стойкой', run: (s, d) => counterLevel(s, { orders: [order(['f_coffee', 'f_khach']), order(['f_beer'], true)], ru: false, fuse: 9000 }, d) },
  ], end: { big: 'список выполнен', text: 'Рынок, кафе, такси — всё по-грузински, без перевода.', chat } } },

  // Акт VI. «Прогулка с Нино»
  () => { const chat = ninoChat('спрашивает, как ты едешь'); return { act: 5, title: 'Дорога по переписке', sub: 'читаешь без перевода', levels: [
    { review: true, name: 'В или на?', run: (s, d) => sortRounds(s, { cards: szCards(4), zones: SZ_ZONES, hint: false }, d) },
    { name: 'Такси: только текст', run: (s, d) => taxiLevel(s, { rides: 2, mute: true, fuse: 4500 }, d) },
    { name: 'Где это — на слух', run: (s, d) => whereRounds(s, { rounds: 3, listen: true }, d) },
    { name: 'Как едешь?', run: ninoStep(plain(goHow('busI', 'taxiI')), chat) },
  ], end: { big: 'читаешь дорогу', text: 'Повороты и места — без перевода и без звука.', chat } } },

  () => ({ act: 5, title: 'Всё на слух', sub: 'без текста', levels: [
    { review: true, name: 'Поймай', run: (s, d) => catchLevel(s, { pool: [...GOODS, ...CAFE4], rounds: 4 }, d) },
    { name: 'Такси на слух', run: (s, d) => taxiLevel(s, { rides: 2, ear: true, fuse: 3500 }, d) },
    { name: 'Еда на слух', run: (s, d) => bubbleRounds(s, { pool: [...GOODS, ...FOODS], n: 3, rounds: 3, listen: true, hint: false }, d) },
    { name: 'Маршрутка на слух', run: (s, d) => busLevel(s, { goal: 3, ear: true, ru: false }, d) },
  ], end: { big: 'понимаешь на слух', text: 'Такси, маршрутка и рынок — без единой подписи.' } }),

  () => ({ act: 5, title: 'Нино в городе', sub: 'читаем текст', levels: [
    { review: true, name: 'Хочу или покупаю?', run: (s, d) => sortRounds(s, { cards: wbCards(4), zones: WB_ZONES, hint: false }, d) },
    { name: 'Нино в городе', run: (s, d) => readLevel(s, {}, d) },
    { name: 'Найди пары', run: (s, d) => pairsLevel(s, ['busI', 'f_cheese', 'f_bread', 'taxiI'], d) },
  ], end: { big: 'прочитал рассказ', text: 'Пять предложений про день Нино — по-грузински.', items: [['read_0', NINO_TEXT[0][0], NINO_TEXT[0][1], 'bus'], ['read_2', NINO_TEXT[2][0], NINO_TEXT[2][1], 'cheese']] } }),

  () => ({ act: 5, title: 'Скоростной микс', sub: 'всё, что знаешь', levels: [
    { review: true, name: 'Подпиши картинки', run: (s, d) => labelLevel(s, ['f_cheese', 'f_milk', 'f_beer', 'f_khinkali'], d) },
    { name: 'Поймай всё — с ускорением', run: (s, d) => catchLevel(s, { pool: [...GOODS, ...FOODS], rounds: 8, n: 4, speed: true }, d) },
    { name: 'Хочу или покупаю — пока горит', run: (s, d) => sortRounds(s, { cards: wbCards(6), zones: WB_ZONES, fuse: true, hint: false }, d) },
    { name: 'Час пик', run: (s, d) => counterLevel(s, { orders: [order(['f_khach', 'f_beer']), order(['f_khinkali'], true), order(['f_tea', 'f_water'])], ru: false, fuse: 7000 }, d) },
  ], end: { big: 'готов к финалу', text: 'Дальше — встреча с Нино в центре: всё вместе и по-грузински.' } }),
]
const FINAL2 = [
  { ka: 'რა გინდათ?', q: 'что хотите?', audio: 'q_want', words: ['ყავა', 'ყავას', 'მინდა', 'ვსვამ', 'ხაჭაპური'] },
  { ka: 'ყავა რამდენი ღირს?', q: 'сколько стоит кофе?', note: 'на витрине: кофе 5 ₾', audio: 'cost_f_coffee', words: ['ხუთი', 'ლარი', 'ექვსი', 'ღირს'] },
  { ka: 'ბაზარში რას ყიდულობ?', q: 'что покупаешь на рынке?', audio: 'q_buy', words: ['პურს', 'პური', 'ყველს', 'ვყიდულობ', 'მინდა'] },
  { ka: 'საიდან მოდიხარ?', q: 'откуда идёшь?', audio: 'q_come', words: ['ბაზრიდან', 'ბაზარიდან', 'მოვდივარ', 'მივდივარ'] },
  { ka: 'სად მიდიხარ?', q: 'куда идёшь?', audio: 'q_go', words: ['კაფეში', 'კაფე', 'ცენტრში', 'მივდივარ', 'მიდის'] },
  { ka: 'კიდევ რამე?', q: 'что-нибудь ещё?', audio: 'q_more', words: ['ანგარიში', 'მენიუ', 'გთხოვთ', 'მადლობა'] },
]
const PLAN2 = [...LESSONS2, 'final']
// копилка продолжается с итога «По городу»
const ADDS2 = [3, 2, 4, 2, 3, 5, 2, 1, 0, 0, 0, 0, 1, 0, 0]
const bankAt2 = k => { const was = ADDS.reduce((a, b) => a + b, 0) + ADDS2.slice(0, k).reduce((a, b) => a + b, 0); return [was, was + ADDS2[k]] }
const CAN2 = ['закажу в кафе и попрошу счёт', 'спрошу цену и пойму ответ до двадцати лари', 'куплю на рынке и скажу, что дорого', 'пойму дорогу и рассказ Нино без перевода']
const finalGame2 = () => talkGame({ title: 'Встреча в центре', sub: 'Урок 15 · финал', who: 'ждёт тебя в кафе', qs: shuffle(FINAL2), ka: true, again: finalGame2, bank: bankAt2(14), final: true,
  done: 'Кафе и рынок', can: CAN2, pre: [
    { name: 'Такси в центр — на слух', run: (s, d) => taxiLevel(s, { rides: 1, ear: true, fuse: 2400 }, d) },
    { name: 'Маршрутка на двоих', run: (s, d) => busLevel(s, { goal: 3, ear: true, ru: false }, d) },
    { name: 'Кафе: час пик', run: mix([K({ orders: [order(['f_coffee', 'f_khach'])], ru: false, fuse: 6000 }), P([['f_coffee', 'f_khach']])]) },
  ] })
const GAMES2 = PLAN2.map((p, k) => p === 'final' ? finalGame2 : () => lesson(k))
const PHRASE2 = { ramdeni: 'რამდენი ღირს?', q_want: 'რა გინდათ?', q_more: 'კიდევ რამე?', q_buy: 'ბაზარში რას ყიდულობ?', bill_please: 'ანგარიში, გთხოვთ',
  ...Object.fromEntries([...FOODS, ...GOODS].map(k => ['cost_' + k, `${WORD[k].ka} რამდენი ღირს?`])),
  ...Object.fromEntries([...FOODS, ...GOODS].map(k => ['want_' + k, `${WORD[k].ka} მინდა`])),
  ...Object.fromEntries(GOODS.map(k => ['give_' + k, `მომეცით ${WORD[k].ka}, გთხოვთ`])),
  ...Object.fromEntries(GOODS.map(k => ['buy_' + k, `${ACC[k]} ვყიდულობ`])), acc_f_bread: 'პურს',
  ...Object.fromEntries(NINO_TEXT.map(([ka], i) => ['read_' + i, ka])),
}
const ORDERS2 = [...FOODS.map(k => [k]), ['f_khach', 'f_wine'], ['f_water', 'f_khinkali'], ['f_beer', 'f_khach'], ['f_coffee', 'f_khach'], ['f_khach', 'f_beer'], ['f_tea', 'f_water']]
for (const it of ORDERS2) PHRASE2[order(it).audio] = order(it).ka
for (const k of ['f_coffee', 'f_wine', 'f_beer', 'f_khinkali']) PHRASE2[order([k], true).audio] = order([k], true).ka
const CLIPS2 = [...Object.keys(PHRASE2), ...Object.keys(WORD).filter(k => k.startsWith('f_') || k.startsWith('lari_')), 'md:coffee', 'md:tea', 'md:water', 'md:khach']

const FIX = {
  'სადგურში': ['სადგურზე', 'На вокзал — «на»: <b lang="ka">სადგურზე</b>.', '«на» и «в»'], 'ბაზარზე': ['ბაზარში', 'Рынок — внутрь: <b lang="ka">ბაზარში</b>.', '«на» и «в»'],
  'ზღვაში': ['ზღვაზე', 'На море — <b lang="ka">ზღვაზე</b>.', '«на» и «в»'], 'გაჩერებაში': ['გაჩერებაზე', 'На остановку — <b lang="ka">გაჩერებაზე</b>.', '«на» и «в»'],
  'ბაზარიდან': ['ბაზრიდან', '<b lang="ka">ბაზარი</b> сжимается: <b lang="ka">ბაზრიდან</b>.', 'из'], 'ზღვადან': ['ზღვიდან', 'У ზღვა <b lang="ka">ა</b> → <b lang="ka">ი</b>: <b lang="ka">ზღვიდან</b>.', 'из'],
  'სახლდან': ['სახლიდან', 'Перед <b lang="ka">დან</b> ი остаётся: <b lang="ka">სახლიდან</b>.', 'из'], 'ცენტრდან': ['ცენტრიდან', 'Перед <b lang="ka">დან</b> ი остаётся: <b lang="ka">ცენტრიდან</b>.', 'из'],
  'ცენტრიმდე': ['ცენტრამდე', 'Перед <b lang="ka">მდე</b> ი → ა: <b lang="ka">ცენტრამდე</b>.', 'до'], 'სახლიმდე': ['სახლამდე', 'Перед <b lang="ka">მდე</b> ი → ა: <b lang="ka">სახლამდე</b>.', 'до'],
  'ზღვიმდე': ['ზღვამდე', 'ზღვა + <b lang="ka">მდე</b>: <b lang="ka">ზღვამდე</b>.', 'до'],
  'არის': ['ვარ', 'Про себя — <b lang="ka">ვარ</b>, <b lang="ka">არის</b> — про другого.', 'я'], 'მიდის': ['მივდივარ', 'Про себя — <b lang="ka">მივდივარ</b>.', 'я'], 'მოდის': ['მოვდივარ', 'Про себя — <b lang="ka">მოვდივარ</b>.', 'я'],
}
const BARE = Object.fromEntries(Object.entries(PLACES).map(([, [ka, , l]]) => [ka, l]).filter(([, l]) => l))
const RU_OF = Object.fromEntries(Object.values(WORD).map(w => [w.ka, w.ru]))
Object.assign(RU_OF, { 'მინდა': 'хочу', 'ვყიდულობ': 'покупаю', 'გთხოვთ': 'пожалуйста', 'ლარი': 'лари', 'და': 'и', ...Object.fromEntries(Object.entries(NUM).map(([n, w]) => [w, n])),
  ...Object.fromEntries(Object.entries(ACC).map(([k, w]) => [w, WORD[k].ru])), 'ვარ': 'я есть', 'მივდივარ': 'иду', 'მოვდივარ': 'иду оттуда', 'წამიყვანეთ': 'отвезите', 'გააჩერეთ': 'остановите' })
const TOPIC_LESSON = { 'хочу': '«Хочу кофе»', 'покупаю': '«Покупаю»', '«на» и «в»': '«На вокзал, на площадь»', 'из': '«Из дома»', 'до': '«До центра»', 'я': '«Где ты?»', 'место': '«Кафе, аптека, банк»', 'туда': '«Касса вокзала»' }
function review(text) {
  const sentences = text.split(/[.!?\n]+/).map(s => s.trim()).filter(Boolean)
  if (!sentences.length) return [$(`<div class="coach">Ответов нет — вернись и собери хотя бы одну фразу.</div>`)]
  const cards = [], topics = new Set(); let good = 0
  for (const s of sentences) {
    const words = s.split(/[\s,]+/).filter(Boolean), fixes = [], out = [], ru = []
    const verb = words.find(w => ['ვარ', 'მივდივარ', 'მოვდივარ', 'არის', 'მიდის', 'მოდის', 'წამიყვანეთ', 'მინდა', 'ვყიდულობ', 'გთხოვთ', 'ლარი'].includes(w))
    for (const w of words) {
      if (FIX[w]) { const [to, why, t] = FIX[w]; out.push(`<s>${w}</s> <ins>${to}</ins>`); fixes.push(why); topics.add(t); ru.push(RU_OF[to] ?? '…'); continue }
      // после მინდა — как есть (ყავა მინდა), с ვყიდულობ — с ს (პურს ვყიდულობ)
      if (words.includes('მინდა') && WANT_FIX[w]) { out.push(`<s>${w}</s> <ins>${WANT_FIX[w]}</ins>`); fixes.push(`После <b lang="ka">მინდა</b> — без <b lang="ka">ს</b>: <b lang="ka">${WANT_FIX[w]} მინდა</b>.`); topics.add('хочу'); ru.push(RU_OF[WANT_FIX[w]] ?? '…'); continue }
      if (words.includes('ვყიდულობ') && BUY_FIX[w]) { out.push(`<s>${w}</s> <ins>${BUY_FIX[w]}</ins>`); fixes.push(`Что покупаешь — с <b lang="ka">ს</b>: <b lang="ka">${BUY_FIX[w]} ვყიდულობ</b>.`); topics.add('покупаю'); ru.push(RU_OF[BUY_FIX[w]] ?? '…'); continue }
      // место как есть рядом с «я есть / иду / отвезите» — нужно «где/куда»
      if (BARE[w] && verb) { out.push(`<s>${w}</s> <ins>${BARE[w]}</ins>`); fixes.push(`Где и куда — с ში или ზე: <b lang="ka">${BARE[w]}</b>.`); topics.add('место'); ru.push(RU_OF[BARE[w]]); continue }
      out.push(w); ru.push(RU_OF[w] ?? '…')
    }
    // «иду оттуда» с -дан — это მოვდივარ
    const fromW = words.find(w => /დან$/.test(w)), toW = words.find(w => /(ში|ზე|მდე)$/.test(w))
    if (fromW && !toW && words.includes('მივდივარ')) { const j = out.indexOf('მივდივარ'); out[j] = `<s>მივდივარ</s> <ins>მოვდივარ</ins>`; fixes.push('Идёшь оттуда — <b lang="ka">მოვდივარ</b>. <b lang="ka">მივდივარ</b> — туда.'); topics.add('туда') }
    // одно слово — ещё не ответ: нужна целая фраза
    const kind = fixes.length ? 'fix' : words.length > 1 && (verb || words.some(w => /(დან|მდე)$/.test(w))) ? 'ok' : 'unk'
    if (kind === 'ok') good++
    cards.push($(`<div class="rv ${kind}"><div class="src" lang="ka">${out.join(' ')}.</div><div class="ru">${ru.join(' ')}</div>
      <div class="note">${kind === 'ok' ? 'Всё верно.' : kind === 'unk' ? (words.length < 2 ? 'Ответь целой фразой: что и что делаешь.' : 'Не хватает слова-действия: ვარ, მივდივარ, მოვდივარ…') : fixes.join('<br>')}</div></div>`))
  }
  cards.unshift($(`<div class="coach"><b>Разбор</b><span>${good ? `${good} из ${sentences.length} без ошибок.` : 'Посмотри, как ответить, и попробуй ещё раз.'}${topics.size ? ` Стоит повторить: ${[...topics].map(t => TOPIC_LESSON[t]).join(', ')}.` : good ? ' Ты рассказал Нино, где ты и куда едешь.' : ''}</span></div>`))
  return cards
}

const GAMES = PLAN.map((p, k) => p === 'final' ? finalGame : () => lesson(k))
// Клипы качаем заранее: разминки тянут звук из любых прошлых уроков
const CLIPS = [...Object.keys(WORD), ...TAXI_PL.map(k => 'take_' + k), ...PL8.map(k => 'where_' + k), 'nearIs', 'farIs', 'sad_khar', 'q_come', 'q_go',
  'ep_cafe_var', 'ep_bank_go', 'ep_bazar_var', 'ep_magida', 'ep_magidaze', 'intro_spain',
  ...Object.keys(VAR_RU).map(k => 'var_' + k), ...HOW.map(k => 'go_' + k), 'come_bazaar', 'come_sea', 'movdivar', 'md:r_mivdivar']


// Какой модуль открыт: «По городу» (city) или «Кафе и рынок» (city-food) — у каждого свой план и копилка
let curMod = 'city'
const MODS = () => ({ city: { plan: PLAN, bank: bankAt, games: GAMES }, 'city-food': { plan: PLAN2, bank: bankAt2, games: GAMES2 } })
function lesson(k) {
  const M = MODS()[curMod], L = M.plan[k](), bankAt = M.bank
  runGame({
    title: L.title, sub: `Урок ${k + 1} · ${ACTS[L.act]}`, levels: L.levels,
    end: stage => {
      const e = typeof L.end === 'function' ? L.end() : L.end
      if (e.chat) stage.append(e.chat)
      const card = endCard(stage, { ...e, bank: bankAt(k), again: () => lesson(k) })
      // на совсем низком экране итог важнее переписки: если кнопки ушли за край даже со свёрнутым чатом — прячем его
      const settle = () => {
        card.style.maxHeight = ''
        if (e.chat && card.getBoundingClientRect().bottom > innerHeight) e.chat.hidden = true
        const chatFit = e.chat && !e.chat.hidden ? fitNow : null
        fitNow = () => { chatFit?.(); card.fit() }; card.fit()
        // итог с кнопками — в кадр, листать вниз самому не нужно
        card.scrollIntoView?.({ behavior: reduced() ? 'auto' : 'smooth', block: 'end' })
      }
      if (e.chat) liveChat(e.chat)
      card.fit(); later(settle, 600)
    },
  })
}

function talkGame({ title, sub, who, qs, ka, again, bank, final, pre = [], done: modName = 'По городу', can = CAN }) {
  const chat = $(`<div class="chat"><div class="chat-top"><div class="ava" lang="ka">ნ</div><div class="who">Нино<small>${who}</small></div></div></div>`)
  const answers = []
  runGame({
    title, sub,
    levels: [...pre, ...qs.map((q, i) => ({ name: ka ? `Вопрос ${i + 1} из ${qs.length}` : q.q, run: (stage, done) => {
      stage.append(chat)
      // в финале вопрос звучит и написан по-грузински; перевод — по нажатию, если не понял
      const m = q.ru ? $(`<div class="msg her"><b class="ru-q">${q.ru}</b></div>`) : ka ? $(`<div class="msg her"><b lang="ka">${q.ka}</b><span class="tr">${cyr(q.ka)}</span><button class="peek">перевести</button></div>`) : $(`<div class="msg her"><b class="ru-q">${q.q}</b></div>`)
      if (ka && !q.ru) { m.querySelector('.peek').onclick = e => { fx.pick(); e.currentTarget.outerHTML = `<span class="tr">— ${q.q}</span>` }; say(q.audio) }
      if (q.note) m.insertAdjacentHTML('beforeend', `<span class="qnote">${q.note}</span>`)
      chat.append(m); haptic('soft')
      const ans = $(`<div class="answer"><span class="ph">Собери ответ из слов или напиши сам</span></div>`)
      const tray = $(`<div class="tray">${(ka ? shuffle(q.words) : q.words).map(w => `<button class="chip" data-w="${w}"><b lang="ka">${w}</b><span class="tr">${cyr(w)}</span></button>`).join('')}</div>`)
      const ta = $(`<textarea lang="ka" hidden aria-label="Ответ" placeholder="კაფეში ვარ"></textarea>`)
      const row = $(`<div class="qrow"><button class="cta ghost type">Написать самому</button><button class="cta send" disabled>Отправить</button></div>`)
      stage.append(ans, tray, ta, row)
      const fit = liveChat(chat)
      const words = []
      const draw = () => {
        ans.innerHTML = words.length ? words.map((w, j) => `<span class="w" data-j="${j}" lang="ka">${w}</span>`).join('') : '<span class="ph">Собери ответ из слов или напиши сам</span>'
        ans.querySelectorAll('.w').forEach(x => x.onclick = () => { words.splice(+x.dataset.j, 1); fx.pick(); draw() })
        row.querySelector('.send').disabled = !words.length
      }
      tray.querySelectorAll('.chip').forEach(c => draggable(c, { targets: () => [ans], drop: () => { words.push(c.dataset.w); fx.drop(); draw() }, tap: () => { words.push(c.dataset.w); draw() } }))
      row.querySelector('.type').onclick = () => { fx.pick(); ta.hidden = false; ans.hidden = true; tray.hidden = true; fit(); ta.focus(); ta.oninput = () => row.querySelector('.send').disabled = !ta.value.trim() }
      const send = text => { answers[i] = text; chat.append($(`<div class="msg me"><b lang="ka">${text}.</b></div>`)); tone(880, 0.06, 'sine', 0.06); haptic('pop'); done() }
      row.querySelector('.send').onclick = () => send(ta.hidden ? words.join(' ') : ta.value.trim().replace(/[.!?]+$/, ''))
      if (i === 0) later(() => { ghost(tray.firstElementChild, ans); tip(ka ? m : ans, ka ? 'Слова перемешаны, есть ловушки. Не понял вопрос — нажми «перевести»' : 'Тапни или перетащи слова сюда. Ошибок не бойся — разбор будет в конце', ka ? 'below' : 'above') }, ka ? 1400 : 500)
    } }))],
    end: stage => talkReview(stage, answers, chat, { again, bank, final, modName, can }),
  })
}
function talkReview(stage, answers, chat, { again, bank, final, modName, can }) {
  untip(); unghost(); fitNow = null; chat._ro?.disconnect(); chat._obs?.disconnect()
  // переписка остаётся окошком сверху, под ней — разбор по одной фразе
  // разбор листается внутри своего окошка, кнопки всегда внизу экрана
  const list = $(`<div class="rvlist"></div>`)
  stage.replaceChildren(chat, list); fill(stage)
  chat.classList.add('live'); chat.style.maxHeight = '22dvh'; chat.scrollTop = chat.scrollHeight
  const typing = $(`<div class="msg her typing"><i></i><i></i><i></i></div>`); chat.append(typing)
  const cards = review(answers.join('. '))
  later(() => { typing.remove(); list.append(cards[0]); haptic('pop') }, 1200)
  // Разбор приходит по одному предложению — не стеной текста
  cards.slice(1).forEach((c, i) => later(() => { list.append(c); fx.pick(); if (c.classList.contains('fix')) haptic('soft'); list.scrollTo?.({ top: list.scrollHeight, behavior: 'smooth' }) }, 1900 + i * 900))
  later(() => {
    const good = cards.slice(1).filter(c => c.classList.contains('ok')).length
    // В финале — итог модуля: сколько всего знаешь и сколько ответов Нино без ошибок
    const fin = final ? $(`<div class="card end diploma"><span class="eyebrow">модуль «${modName}» пройден</span>
      <p class="soft">Ты ответил Нино на ${answers.length} вопросов${good ? `, ${good} — без единой ошибки` : ''}.</p>${bankEl(bank)}
      <div class="can"><b>Теперь умею</b>${can.map(c => `<span>${c}</span>`).join('')}</div></div>`) : bank ? $(bankEl(bank)) : null
    const row = $(`<div class="cta-row pin"><button class="cta ghost again">Ещё раз</button><button class="cta nx" id="level-next">Дальше</button></div>`)
    row.querySelector('.again').onclick = () => { fx.pick(); again() }
    row.querySelector('.nx').onclick = () => { fx.pick(); doneFn() }
    if (fin) list.append(fin)
    stage.append(row); fx.win(); confetti(); if (final) later(confetti, 900)
    if (fin) later(() => list.scrollTo?.({ top: fin.offsetTop - list.offsetTop - 8, behavior: 'smooth' }), 100)
    if (bank) countUp(stage.querySelector('.bank b'), final ? [0, bank[1]] : bank)
  }, 2000 + cards.length * 900)
}

// Что говорит каждая запись (для озвучки, scripts в описании PR): слова — сами собой, фразы — здесь
const PHRASE = { nearIs: 'ახლოს არის', farIs: 'შორს არის', sad_khar: 'სად ხარ?', q_come: 'საიდან მოდიხარ?', q_go: 'სად მიდიხარ?',
  ep_cafe_var: 'კაფეში ვარ!', ep_bank_go: 'ბანკში მივდივარ!', ep_bazar_var: 'ბაზარში ვარ!', ep_magida: 'მაგიდა', ep_magidaze: 'მაგიდაზე', intro_spain: 'მე ვარ ესპანეთიდან',
  come_bazaar: 'ბაზრიდან მოვდივარ', come_sea: 'ზღვიდან მოვდივარ', movdivar: 'მოვდივარ',
  ...Object.fromEntries(TAXI_PL.map(k => ['take_' + k, 'წამიყვანეთ ' + WORD[k + 'L'].ka])),
  ...Object.fromEntries(PL8.map(k => ['where_' + k, `სად არის ${WORD[k].ka}?`])),
  ...Object.fromEntries(Object.keys(VAR_RU).map(k => ['var_' + k, WORD[k + 'L'].ka + ' ვარ'])),
  ...Object.fromEntries(HOW.map(k => ['go_' + k, WORD[k].ka + ' მივდივარ'])) }
export const clipTexts = () => Object.fromEntries([...CLIPS, ...CLIPS2].filter(id => !WORD[id]?.a && !id.startsWith('md:')).map(id => [id, PHRASE[id] ?? PHRASE2[id] ?? WORD[id].ka]))

/** Урок k (0..14) — его игра внутри host. Возвращает функцию, которая всё убирает. */
export function mountCity(host, k, { onExit, onDone, module = 'city' }) {
  curMod = module
  main = document.createElement('div'); main.className = 'md-main'
  host.appendChild(main)
  exitFn = onExit; doneFn = onDone
  const onDown = () => { void unlock() }
  host.addEventListener('pointerdown', onDown, { capture: true })
  window.addEventListener('resize', onResize)
  ;(curMod === 'city' ? CLIPS : [...CLIPS, ...CLIPS2]).forEach(fetchClip)
  if (ac) Object.keys(raw).forEach(decode)
  // Сторож экрана: переписка Нино растёт, итог с кнопками дорисовывается — если страница всё-таки стала длиннее
  // экрана, ужимаем окошко переписки (оно листается внутри), а не заставляем листать страницу
  const guard = setInterval(() => {
    if (!main) return
    const over = document.documentElement.scrollHeight - innerHeight
    if (over <= 0) return
    const chat = main.querySelector('.chat.live:not([hidden])')
    if (chat) { const h = chat.offsetHeight, nh = Math.max(96, h - over); if (nh < h) { chat.style.maxHeight = nh + 'px'; chat.scrollTop = chat.scrollHeight; return } }
    main.querySelector('.card.end')?.fit?.()
  }, 200)
  car = { x: 1, y: 3, h: 0, ang: 0 }; taxiPlaces = null
  MODS()[curMod].games[k]()
  return () => {
    reset(); clearInterval(guard)
    host.removeEventListener('pointerdown', onDown, { capture: true })
    window.removeEventListener('resize', onResize)
    main.remove(); main = null
  }
}

/* ───────── Для набора lessonkit (модули A2 и экзамен): данные «Города» и его шаги внутри чужой игры ─────────
   Логика «Города» не меняется: данные отдаются как есть, а шагам на время дают чужой корень игры (.md-main). */
export const CITY_DATA = { PLACES, WORD, FOOD, MARKET, NUM, PRICE, ACC, PHRASE, PHRASE2, CHECK, FINAL2, NINO_TEXT }
export function borrowCity(root) {
  main = root; car = { x: 1, y: 3, h: 0, ang: 0 }; taxiPlaces = null
  window.addEventListener('resize', onResize)
  return {
    unlock,
    steps: { taxiLevel, whereRounds, busLevel, signLevel, counterLevel, priceLevel, cheapLevel, sortRounds },
    cards: { szCards, hwCards, ftCards, wbCards }, zones: { SZ_ZONES, HW_ZONES, FT_ZONES, WB_ZONES }, order, buy, FOODS, GOODS,
    release() { if (main !== root) return; reset(); window.removeEventListener('resize', onResize); main = null },
  }
}
