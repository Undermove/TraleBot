// @ts-nocheck — тело перенесено из city/engine.ts как есть (он тоже без проверки типов); подписи — в types.ts.
// Общий набор урока-игры для модулей A2. Поведение — то же, что у «По городу»: шаги идут один за другим,
// разминка помечена, в конце итог с копилкой. Отличие от копии в city/engine.ts одно: состояние (корень игры,
// таймеры, слова, записи) живёт не в переменных файла, а внутри набора createKit(...), поэтому модули его не делят.
// Рисует DOM сам, внутри корня .md (myday.css + city.css + lessonkit.css) — его ставит Interlude.tsx.
import { haptic, isMuted, playClip, registerAudioContext } from '../alphabet/games/fx'
import { cyr } from '../verbs/types'
import { BASE_ICONS, EAR, BACK } from './icons'
import { installMechanics } from './mechanics'
import { installEpisode } from './episode'
import { installTalk } from './talk'
import { installStory } from './story'
import { installWrite } from './write'
import { installRecall, vocOf, AUDIO_DIR } from './recall'
import type { Kit, KitOptions } from './types'

export { cyr }
export const $ = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
export const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1])
export const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }
/** Тесты ускоряют таймеры набора втрое: window.__fast = true (как у маршрутки «Города»). */
const fast = () => typeof window !== 'undefined' && window.__fast ? 3 : 1

export { BASE_ICONS }

// ───────── Звук: один на все наборы ─────────
// Запись «md:coffee» лежит в /audio/myday/, «city:cafe» — в /audio/city/, «past-yesterday:x» — в /audio/past-yesterday/.
// Без префикса — запись своего модуля.
export const clipUrl = (id: string, dir?: string): string => {
  const i = id.indexOf(':')
  const [d, name] = i > 0 ? [id.slice(0, i), id.slice(i + 1)] : [dir, id]
  return `/audio/${AUDIO_DIR[d] ?? d}/${name}.m4a`
}
let ac = null
const buffers = {}, raw = {}
function fetchClip(url) {
  if (!raw[url]) raw[url] = fetch(url).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
  return raw[url]
}
async function decode(url) {
  if (buffers[url] || !ac) return
  const ab = await fetchClip(url)
  if (!ab || buffers[url]) return
  try { buffers[url] = await ac.decodeAudioData(ab.slice(0)) } catch {}
}
async function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return
  ac = new C(); registerAudioContext(ac); try { await ac.resume() } catch {}
  Object.keys(raw).forEach(decode)
}
function playUrl(url) {
  if (isMuted() || !url) return
  if (typeof window !== 'undefined' && window.__lkSaid) window.__lkSaid.push(url)
  if (ac && ac.state === 'running' && buffers[url]) {
    const s = ac.createBufferSource(); s.buffer = buffers[url]; s.connect(ac.destination); s.start()
  } else { void playClip(url); decode(url) }
}
export function tone(freq, dur, type = 'sine', gain = 0.1, slide) {
  if (isMuted() || !ac || ac.state !== 'running') return
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur)
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02)
}
// Щелчок стрелки по часам — «выбор» в Telegram, самая лёгкая отдача
export function selection() {
  try { const h = window.Telegram?.WebApp?.HapticFeedback; if (h) h.selectionChanged(); else navigator.vibrate?.(4) } catch {}
}
export const fx = {
  pick: () => { tone(620, 0.05, 'triangle', 0.07); haptic('tap') },
  drop: () => { tone(200, 0.12, 'sine', 0.2, 90); haptic('snap') },
  tick: () => { tone(1100, 0.025, 'square', 0.025); selection() },
  ok: () => { tone(784, 0.1, 'triangle', 0.1); setTimeout(() => tone(1047, 0.16, 'triangle', 0.1), 80); haptic('good') },
  bad: () => { tone(170, 0.18, 'square', 0.05, 120); haptic('bad') },
  level: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.09), i * 90)); haptic('pop') },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.1), i * 110)); haptic('good') },
}
const SPARK = ['#F5B820', '#E01A3C', '#1B5FB0', '#3E8E41']

// Переписка и растянутые шаги подгоняются под экран при повороте и клавиатуре: один слушатель на все наборы
const fitters = new Set()
if (typeof addEventListener === 'function') addEventListener('resize', () => fitters.forEach(f => f()))

/** Метка механики на шаге: по ней тест следит, что соседние шаги разные, а автоигрок знает, во что играет. */
export const tag = (fn, mech, extra) => Object.assign(fn, { mech }, extra)

export function createKit(opts: KitOptions): Kit {
  const id = opts.module
  let main = null
  let exitFn = () => {}, doneFn = () => {}
  let curLesson = 0

  // Таймеры живут, пока открыта игра: при выходе всё гасится разом
  let epoch = 0
  const later = (fn, ms) => { const e = epoch; setTimeout(() => e === epoch && main && fn(), (reduced() ? Math.min(ms, 400) : ms) / fast()) }
  const intervals = []
  const every = (fn, ms) => { const t = setInterval(fn, ms); intervals.push(t); return t }
  const cleanups = []
  function reset() { epoch++; intervals.splice(0).forEach(clearInterval); cleanups.splice(0).forEach(f => { try { f() } catch {} }); untip(); unghost() }
  const wait = ms => new Promise(r => later(r, ms))

  // Искры из точки: попал — вокруг цели разлетается эмаль
  function burst(target, n = 14) {
    if (reduced() || !target?.isConnected || !main) return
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
    if (reduced() || !main) return
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('i'); p.className = 'confetti'
      p.style.left = Math.random() * 100 + 'vw'; p.style.background = SPARK[i % SPARK.length]
      p.style.animationDelay = Math.random() * 0.5 + 's'; p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg')
      p.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px')
      main.append(p); setTimeout(() => p.remove(), 2600)
    }
  }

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
    let sx, sy, moved = false, pid = null, lastOver = null
    el.classList.add('drag-src')
    const hit = e => targets().find(x => { const r = x.getBoundingClientRect(); return e.clientX >= r.left - 12 && e.clientX <= r.right + 12 && e.clientY >= r.top - 12 && e.clientY <= r.bottom + 12 })
    el.addEventListener('pointerdown', e => {
      if (el.classList.contains('used') || el.disabled) return
      pid = e.pointerId; try { el.setPointerCapture(pid) } catch {}
      sx = e.clientX; sy = e.clientY; moved = false; lastOver = null; el.classList.add('lift'); el.style.transition = ''; fx.pick(); unghost()
    })
    el.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return
      const dx = e.clientX - sx, dy = e.clientY - sy
      if (Math.hypot(dx, dy) > 6) moved = true
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08) rotate(${dx / 40}deg)`
      const t = hit(e); targets().forEach(x => x.classList.toggle('over', x === t))
      // над целью — лёгкий «щелчок» под пальцем
      if (t && t !== lastOver) selection()
      lastOver = t
    })
    const end = e => {
      if (e.pointerId !== pid) return
      pid = null; el.classList.remove('lift')
      const t = moved ? hit(e) : null
      targets().forEach(x => x.classList.remove('over'))
      el.style.transition = 'transform .28s cubic-bezier(.3, 1.5, .5, 1)'; el.style.transform = ''
      if (!moved) return tap?.()
      if (t) drop(t)
    }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end)
  }
  const shake = el => { el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); later(() => el.classList.remove('bounce'), 400) }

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
  // Тестам видно, где игра: номер шага, механика, конец (атрибуты на .game и window.__lk)
  const report = (g, k, levels, ended) => {
    const L = levels[k], mech = ended ? 'end' : L?.mech ?? L?.run?.mech ?? ''
    g.dataset.step = String(k); g.dataset.steps = String(levels.length); g.dataset.mech = mech
    if (ended) g.dataset.ended = '1'
    if (L?.run?.fallback) g.dataset.fallback = '1'; else delete g.dataset.fallback
    try { window.__lk = { module: id, step: k, steps: levels.length, mech, ended: !!ended, fallback: !!L?.run?.fallback } } catch {}
  }
  function runGame({ title, sub, levels, end }) {
    if (!main) return // план урока читают и тесты данных — без экрана игра не начинается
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
      if (k >= levels.length) { stage.replaceChildren(); report(g, k, levels, true); return end(stage) }
      const L = levels[k]
      report(g, k, levels, false)
      // Перед шагом — его название крупно, одной строкой: так текст приходит порциями
      // Разминка помечена отдельно: «это ты уже делал» — чтобы новое не пугало
      stage.replaceChildren($(L.review
        ? `<div class="lvl rev"><span>Разминка · уже знаешь</span><b>${L.name}</b></div>`
        : `<div class="lvl"><span>Шаг ${k + 1} из ${levels.length}</span><b>${L.name}</b></div>`))
      later(() => { stage.replaceChildren(); window.scrollTo?.(0, 0); let fin = false; L.run(stage, () => { if (fin) return; fin = true; k++; fx.level(); later(go, 500) }) }, k === 0 ? 900 : 1200)
    }
    go()
  }
  // Копилка: сколько слов и фраз уже знаешь — число дотикивает до нового значения
  const bankEl = ([was, now]) => `<div class="bank"><span>Слов и фраз в копилке</span><b>${was}</b>${now > was ? `<i>+${now - was}</i>` : ''}</div>`
  function countUp(el, [was, now]) {
    if (!el || now <= was) return
    let v = was
    const step = () => { if (!el.isConnected) return; v++; el.textContent = v; fx.tick(); if (v < now) later(step, Math.max(40, 500 / (now - was))) }
    later(step, 700)
  }

  // Шаги-кирпичики для смесей: один раунд любой механики, счёт раундов общий на весь шаг
  function mix(parts) {
    return tag((stage, done) => {
      let i = 0
      const lbl = () => `Раунд ${i + 1} из ${parts.length}`
      const next = () => i < parts.length ? parts[i](stage, lbl, () => { i++; next() }) : done()
      next()
    }, 'mix', { fallback: parts.some(p => p.fallback) || undefined })
  }

  const padBottom = () => { const root = main?.closest('.md'); return root ? parseFloat(getComputedStyle(root).paddingBottom) || 0 : 0 }

  /* ───────── Растянуть шаг на весь экран: карта, дорога, витрина — до низа, без прокрутки ───────── */
  let fitNow = null
  const refit = () => fitNow?.()
  function fill(stage) {
    stage.classList.add('fill')
    const fit = () => {
      if (!stage.isConnected) return
      stage.style.height = Math.max(300, innerHeight - stage.getBoundingClientRect().top - padBottom() - 2) + 'px'
    }
    fit(); later(fit, 50)
    fitNow = fit
  }
  function unfill(stage) { stage.classList.remove('fill'); stage.style.height = ''; fitNow = null }

  // Переписка растёт с каждым ответом. Чат берёт только ту высоту, что осталась под клетками и плитками,
  // прокручивается внутри и сам доезжает до нового сообщения: задание целиком на одном экране
  function liveChat(chat) {
    chat.classList.add('live')
    const fit = () => {
      if (!chat.isConnected) return
      chat.style.maxHeight = 'none'
      const over = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight
      chat.style.maxHeight = over > 0 ? Math.max(96, chat.offsetHeight - over) + 'px' : ''
      chat.scrollTop = chat.scrollHeight
    }
    if (!chat._obs) {
      chat._obs = new MutationObserver(() => { fit(); chat.scrollTo?.({ top: chat.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' }) })
      chat._obs.observe(chat, { childList: true })
    }
    // клетки и плитки под чатом тоже меняют высоту (слово встало в клетку, плитки спрятались)
    chat._ro?.disconnect()
    if (typeof ResizeObserver === 'function') {
      chat._ro = new ResizeObserver(() => fit())
      ;[...(chat.parentElement?.children ?? [])].forEach(e => e !== chat && chat._ro.observe(e))
    }
    fitNow = fit; fit(); later(fit, 60)
    return fit
  }

  const base = {
    id, $, shuffle, reduced, cyr, tone, fx, haptic, selection, burst, confetti, later, every, wait, reset, tip, untip, ghost, unghost,
    draggable, shake, deck, runGame, mix, fill, unfill, liveChat, padBottom, bankEl, countUp, EAR, BACK,
    root: () => main,
    /** Номер урока, который сейчас играется (с нуля) — сид случайного повторения. */
    lessonNo: () => curLesson,
    /** Убрать за собой при выходе из игры или смене шага-сцены (холст, слушатели): вызывается в reset. */
    onReset: f => { cleanups.push(f) },
    _setFit: f => { fitNow = f }, _getFit: () => fitNow, _done: () => doneFn(), _exit: () => exitFn(),
  }

  // ───────── Слова, картинки и записи: свои — по ключу, чужие — с префиксом модуля («city:cafe») ─────────
  const scopes = {}
  function bind(voc) {
    const find = k => {
      if (voc.words[k]) return [voc, k]
      const i = typeof k === 'string' ? k.indexOf(':') : -1
      if (i > 0) { const v = vocOf(k.slice(0, i)), kk = k.slice(i + 1); if (v?.words[kk]) return [v, kk] }
      return [voc, k]
    }
    const W = k => { const [v, kk] = find(k); return v.words[kk] }
    const IC = k => { const [v, kk] = find(k); return v.icons[v.words[kk]?.ic ?? kk] ?? v.icons[kk] ?? '' }
    // id записи с префиксом папки: слово — по своему ключу или полю a, фраза — как есть
    const clipOf = k => { const [v, kk] = find(k); const a = v.words[kk]?.a ?? kk; return a.includes(':') ? a : `${v.id}:${a}` }
    const say = k => { if (k) playUrl(clipUrl(clipOf(k))) }
    const preload = keys => keys.forEach(k => { const u = clipUrl(clipOf(k)); fetchClip(u); if (ac) decode(u) })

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

    // Говорящий: кружок с буквой и облачко с фразой
    const PEOPLE = [['ნ', '#F2B8A0'], ['გ', '#C9DBF0'], ['ლ', '#D8ECD3'], ['თ', '#F9EAC1'], ['ს', '#F7D4DB']]
    function speaker(n) {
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
    const items = keys => keys.map(k => [k, W(k).ka, W(k).ru, k])

    const k = { ...base, name: opts.name ?? id, voc, WORD: voc.words, W, IC, clipOf, say, preload, endCard, speaker, items }
    Object.assign(k, installMechanics(k))
    Object.assign(k, installEpisode(k))
    Object.assign(k, installTalk(k))
    Object.assign(k, installStory(k))
    Object.assign(k, installWrite(k))
    // шаги с меткой механики и раунды для смесей
    const S = (name, f) => (...a) => tag((s, d) => f(s, ...a, d), name)
    k.S = {
      learnRow: (keys, t) => tag((s, d) => k.learnRow(s, keys, d, t), 'learnRow'),
      bubbleRounds: S('bubbleRounds', k.bubbleRounds), labelLevel: S('labelLevel', k.labelLevel), pairsLevel: S('pairsLevel', k.pairsLevel),
      catchLevel: S('catchLevel', k.catchLevel), sortRounds: S('sortRounds', k.sortRounds), orderLevel: S('orderLevel', k.orderLevel),
      truthRounds: S('truthRounds', k.truthRounds), handRounds: S('handRounds', k.handRounds), readLevel: S('readLevel', k.readLevel),
      episode: S('episode', k.episode),
      // B1: история на слух (ступень 1–5) и «Пишу сам»
      storyListen: (story, level, qs, o = {}) => tag((s, d) => k.storyListen(s, { ...o, story, level, qs }, d), 'storyListen'),
      writeLevel: o => tag((s, d) => k.writeLevel(s, o, d), 'writeLevel'),
      ninoStep: (step, chat) => tag(k.ninoStep(step, chat), 'ninoStep'),
      mix,
      of: (name, f, o) => tag((s, d) => f(s, o, d), name),
    }
    const round = (s, lbl) => s.replaceChildren($(`<div class="round">${lbl()}</div>`))
    k.P = {
      bubble: o => tag((s, lbl, d) => k.bubbleRounds(s, { n: 3, ...o, rounds: 1, hint: false, lbl }, d), 'bubbleRounds'),
      catch: o => tag((s, lbl, d) => { s.replaceChildren(); k.catchLevel(s, { n: 3, ...o, rounds: 1 }, d) }, 'catchLevel'),
      sort: (make, zones) => tag((s, lbl, d) => k.sortRounds(s, { cards: make(), zones, hint: false, lbl }, d), 'sortRounds'),
      nino: (step, chat) => tag((s, lbl, d) => { round(s, lbl); k.ninoStep({ ...step, intro: undefined, guide: undefined }, chat)(s, d) }, 'ninoStep'),
      truth: o => tag((s, lbl, d) => k.truthRounds(s, { ...o, rounds: 1, lbl }, d), 'truthRounds'),
      hand: (o = {}) => tag((s, lbl, d) => k.handRounds(s, { ...o, rounds: 1, hint: false, lbl }, d), 'handRounds'),
      storyListen: (story, level, qs, o = {}) => tag((s, lbl, d) => k.storyListen(s, { ...o, story, level, qs, lbl }, d), 'storyListen'),
      writeLevel: o => tag((s, lbl, d) => k.writeLevel(s, { ...o, lbl }, d), 'writeLevel'),
      of: (name, f, o) => tag((s, lbl, d) => f(s, { ...o, lbl }, d), name),
    }
    k.scope = other => {
      if (other === voc.id) return k
      const v = vocOf(other); if (!v) throw new Error(`lessonkit: нет модуля «${other}» в реестре recall.ts`)
      return scopes[other] ??= bind(v)
    }
    k.recall = installRecall(k)
    k.module = def => defineModule(k, def)
    return k
  }

  /* ───────── Модуль: план уроков → игра ───────── */
  function defineModule(k, { acts, plan, adds, bankBase = 0, clips }) {
    const bankAt = n => { const was = bankBase + adds.slice(0, n).reduce((a, b) => a + b, 0); return [was, was + (adds[n] ?? 0)] }
    function play(n) {
      curLesson = n
      const ctx = { k: n, bank: bankAt(n), again: () => play(n), sub: `Урок ${n + 1} · финал` }
      const L = plan[n](ctx)
      if (!L) return // урок сам запустил свою игру (финал через talkGame)
      runGame({
        title: L.title, sub: `Урок ${n + 1} · ${acts[L.act]}`, levels: L.levels,
        end: stage => {
          const e = typeof L.end === 'function' ? L.end() : L.end
          if (e.chat) stage.append(e.chat)
          const card = k.endCard(stage, { ...e, bank: bankAt(n), again: () => play(n) })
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
    /** Урок n (с нуля) — его игра внутри host. Возвращает функцию, которая всё убирает. */
    function mount(host, n, { onExit, onDone }) {
      main = document.createElement('div'); main.className = 'md-main'
      host.appendChild(main)
      exitFn = onExit; doneFn = onDone
      const onDown = () => { void unlock() }
      host.addEventListener('pointerdown', onDown, { capture: true })
      window.addEventListener('resize', onResize)
      fitters.add(refit)
      k.preload(clips ?? Object.keys(k.WORD))
      // Сторож экрана: переписка растёт, итог с кнопками дорисовывается — если страница всё-таки стала длиннее
      // экрана, ужимаем окошко переписки (оно листается внутри), а не заставляем листать страницу
      const guard = setInterval(() => {
        if (!main) return
        const over = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight
        if (over <= 0) return
        const chat = main.querySelector('.chat.live:not([hidden])')
        if (chat) { const h = chat.offsetHeight, nh = Math.max(96, h - over); if (nh < h) { chat.style.maxHeight = nh + 'px'; chat.scrollTop = chat.scrollHeight; return } }
        main.querySelector('.card.end')?.fit?.()
      }, 200)
      play(n)
      return () => {
        reset(); clearInterval(guard); fitters.delete(refit); fitNow = null
        host.removeEventListener('pointerdown', onDown, { capture: true })
        window.removeEventListener('resize', onResize)
        main.remove(); main = null
      }
    }
    return { id, lessons: plan.length, mount, plan }
  }

  return bind({ id, words: opts.words, icons: { ...BASE_ICONS, ...(opts.icons ?? {}) } })
}
