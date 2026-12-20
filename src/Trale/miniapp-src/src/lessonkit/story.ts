// @ts-nocheck — «Истории на слух» (storyListen, план B1, раздел 4.3) перенесены из утверждённого макета
// story-proto/src/proto-story (React) на DOM, как остальные механики набора. Подписи — в types.ts.
//
// История — одна запись public/audio/<модуль>/story-<id>.m4a (и story-<id>-bed.m4a — та же с тихим фоном места)
// плюс story-<id>.json: начало и конец каждой реплики и каждого слова в мс (пишет scripts/audio/gen-clips.mjs --story).
// Нет json — время слов оценивается по длине текста: история всё равно проходится, только подсветка приблизительная.
//
// Пять ступеней поддержки:
//   1 — комикс, караоке (слово загорается, над ним прыгает мячик), транскрипция и перевод, тап по слову — его перевод;
//   2 — то же без перевода: перевод — долгим нажатием на реплику (в счёте «с подсказкой», без штрафа);
//   3 — картинки и голос, вместо текста точки-ритм (одна на слово), тап по кадру — его реплики;
//   4 — кадры вперемешку: вешать на верёвку прищепками по порядку (тап или перетаскивание);
//   5 — голосовое как в Telegram (voice.ts), после вопросов раскрывается комикс «вот что было» с текстом,
//       неверно понятая реплика подсвечена.
// Вопросы — шторкой снизу: крупные цветные иконки ответов, конфетти, реакция Бомборы. Ошибка ничего не отнимает:
// верный вариант мигает, звучит реплика, которая отвечает на вопрос (q.line).
// Для автоигрока: data-go на следующем верном элементе; window.__story = { level, line, playing }.
import { bomboraBody, bomboraHead, bomboraRig, catBody } from '../myday/puppets'
import { AUDIO_DIR } from './recall'
import { isPlaying, play, stopPlay } from './player'
import { voiceMsg, ICON_PLAY, ICON_PAUSE } from './voice'
import './story.css'

const INK = '#2A1F18'
const L = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`

// Наушники и телефон вшиты в саму куклу, чтобы двигались вместе с головой и лапой (как в макете)
const PHONES = `<g class="ss-phones"><path d="M40 104 Q40 22 100 22 Q160 22 160 104" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
  <path d="M40 104 Q40 22 100 22 Q160 22 160 104" fill="none" stroke="#E01A3C" stroke-width="7" stroke-linecap="round"/>
  <rect x="24" y="86" width="26" height="42" rx="11" fill="#1B5FB0" ${L}/><rect x="150" y="86" width="26" height="42" rx="11" fill="#1B5FB0" ${L}/></g>`
const PHONE = `<g class="ss-phone"><rect x="146" y="186" width="22" height="38" rx="5" fill="#1B5FB0" ${L}/><rect x="150" y="191" width="14" height="24" rx="2" fill="#BFE3FF"/></g>`
/** Кукла Бомборы для кадра истории: настроение и, по желанию, наушники или телефон в лапе. */
export function puppet(mood: string, extra?: 'phones' | 'phone') {
  let s = bomboraBody(mood)
  if (extra === 'phones') s = s.replace('<g class="pb-scarf">', PHONES + '<g class="pb-scarf">')
  if (extra === 'phone') s = s.replace(/(M163 222 l-2 5M155 225 v5"[^>]*\/>)/, `$1${PHONE}`)
  return s
}

/** Кто говорит: имя для вопроса «кто это сказал?» и для голосового. */
export const VOICE_NAME = { nino: 'Нино', bombora: 'Бомбора', cat: 'Кот', old: 'Бабушка', grand: 'Дедушка', kid: 'Малыш', teller: 'Рассказчик' }
const face = (svg, bg) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${bg}" stroke="${INK}" stroke-width="2.5"/>${svg}</svg>`
/** Кружок-лицо героя для ответа «кто это сказал?» (без эмодзи: SVG). */
export function whoIcon(who) {
  if (who === 'bombora') return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="#FFE9B8" stroke="${INK}" stroke-width="6"/><g transform="translate(-6 -42) scale(1.06)">${bomboraHead('happy')}</g></svg>`
  if (who === 'cat') return catBody('happy').replace('viewBox="0 0 160 200"', 'viewBox="28 14 104 112"')
  const L2 = `stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`
  const eyes = `<circle cx="25" cy="33" r="2.6" fill="${INK}"/><circle cx="39" cy="33" r="2.6" fill="${INK}"/><path d="M26 42q6 5 12 0" fill="none" ${L2}/>`
  if (who === 'nino') return face(`<path d="M12 40q-2-26 20-27 22 1 20 27-2 10-6 12V34q-14-2-24-12-3 10-4 30-4-4-6-12z" fill="#3A2412"/><ellipse cx="32" cy="36" rx="13" ry="14" fill="#F6CBA8" ${L2}/>${eyes}<circle cx="21" cy="40" r="3" fill="#F2A7B0" opacity=".7"/><circle cx="43" cy="40" r="3" fill="#F2A7B0" opacity=".7"/>`, '#F7D4DB')
  if (who === 'old') return face(`<ellipse cx="32" cy="38" rx="14" ry="15" fill="#F2C9A6" ${L2}/><path d="M17 33q2-16 15-16t15 16q-6-7-15-7t-15 7z" fill="#E6E2DA" ${L2}/><circle cx="32" cy="15" r="6" fill="#E6E2DA" ${L2}/>${eyes}<circle cx="25" cy="33" r="5" fill="none" ${L2}/><circle cx="39" cy="33" r="5" fill="none" ${L2}/>`, '#D8ECD3')
  if (who === 'grand') return face(`<ellipse cx="32" cy="36" rx="14" ry="15" fill="#EAC09C" ${L2}/><path d="M18 30q0-12 14-12t14 12" fill="#BDB6AA"/>${eyes}<path d="M22 44q10 10 20 0q-2 10-10 10t-10-10z" fill="#F1EEE8" ${L2}/>`, '#C9DBF0')
  if (who === 'kid') return face(`<ellipse cx="32" cy="37" rx="15" ry="15" fill="#F8D2B0" ${L2}/><path d="M17 33q1-15 15-15t15 15q-5-6-9-6l-6 4-6-4q-5 0-9 6z" fill="#B8722E"/>${eyes}`, '#F9EAC1')
  return face(`<rect x="18" y="16" width="28" height="34" rx="3" fill="#FFFCF2" ${L2}/><path d="M23 25h18M23 31h18M23 37h12" ${L2}/>`, '#EFE6D4')
}

const cssDone = new Set()
function addCss(id, css) {
  if (!css || cssDone.has(id) || typeof document === 'undefined') return
  cssDone.add(id)
  const s = document.createElement('style'); s.dataset.story = id; s.textContent = css; document.head.append(s)
}

// ───────── время реплик и слов ─────────
const clean = w => w.replace(/[.,!?;:«»"“”—–()…]/g, '')
/** Оценка времени без json: ~85 мс на букву, 350 мс пауза между репликами. */
export function estimateTiming(story) {
  let t = 0
  const lines = [], words = []
  for (const l of story.lines) {
    const ws = l.ka.split(/\s+/).filter(Boolean), len = ws.reduce((a, w) => a + w.length, 0)
    const dur = Math.max(700, len * 85 + ws.length * 60)
    let x = t
    words.push(ws.map(w => { const d = (dur * (w.length + 0.7)) / (len + ws.length * 0.7); const s = Math.round(x); x += d; return [w, s, Math.round(x - 40)] }))
    lines.push([t, t + dur]); t += dur + 350
  }
  return { dur: t - 350, lines, words, est: true }
}
const timings = new Map()
/** Время истории: из json рядом с записью (или оценка, если json нет). */
export function timingOf(dir, story) {
  const key = `${dir}/${story.id}`
  if (!timings.has(key)) {
    timings.set(key, (async () => {
      try {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 2500)
        const r = await fetch(`/audio/${dir}/story-${story.id}.json`, { signal: ctl.signal }); clearTimeout(t)
        if (!r.ok) throw 0
        const j = await r.json()
        if (!Array.isArray(j?.lines) || j.lines.length !== story.lines.length) throw 0
        return j
      } catch { return estimateTiming(story) }
    })())
  }
  return timings.get(key)
}

// ───────── полка историй: какие истории модуля ученик прослушал и на какой ступени ─────────
const SHELF = m => `lk_shelf_${m}`
/** Истории модуля на полке: id → лучшая пройденная ступень. */
export function shelfOf(module) { try { return JSON.parse(localStorage.getItem(SHELF(module)) ?? '{}') } catch { return {} } }
function putOnShelf(module, id, level) { try { const s = shelfOf(module); s[id] = Math.max(s[id] ?? 0, level); localStorage.setItem(SHELF(module), JSON.stringify(s)) } catch { /* нет хранилища */ } }
const BED_KEY = 'lk_story_bed'

export function installStory(k) {
  const { $, fx, haptic, later, wait, tip, untip, ghost, unghost, fill, shake, burst, draggable, shuffle, cyr } = k

  /** Кадр истории: фон, кукла Бомборы, передний план. live — кукла двигается и позирует (в миниатюрах стоит). */
  function scene(story, i, live = true) {
    const f = story.frames[i]
    const el = $(`<div class="ss"><div class="ss-layer">${f.art}</div></div>`)
    let rig = null
    if (f.pup) {
      const p = $(`<div class="ss-pup" style="left:${f.pup.left}%;bottom:${f.pup.bottom}%;height:${f.pup.h}%">${puppet(f.pup.mood, f.pup.extra)}</div>`)
      el.append(p)
      const svg = p.querySelector('svg')
      if (svg) { rig = bomboraRig(svg); rig.pose(f.pup.pose) }
    }
    if (f.fg) el.append($(`<div class="ss-layer">${f.fg}</div>`))
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', f.scene)
    return {
      el,
      on(on) {
        el.classList.toggle('on', on)
        if (!live || !rig || !f.pup) return
        if (on) { rig.pose(f.pup.pose); if (f.pup.walk) rig.walk(true) } else if (f.pup.walk) rig.walk(false)
      },
    }
  }

  /** Лицо Бомборы в кружке: реагирует на ответы (bump — подпрыгнуть). */
  function head(mood = 'guide') {
    const el = $(`<span class="lk-st-face"><svg viewBox="0 0 200 200" aria-hidden="true">${bomboraHead(mood)}</svg></span>`)
    return { el, set(m, bump = false) { el.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${bomboraHead(m)}</svg>`; if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump') } } }
  }

  function confettiIn(host) {
    if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const c = $(`<div class="lk-st-conf" aria-hidden="true"></div>`)
    for (let j = 0; j < 18; j++) {
      const a = (j / 18) * Math.PI * 2, d = 60 + (j % 3) * 26
      const i = document.createElement('i')
      i.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 30}px;--r:${j * 47}deg;background:${['#F5B820', '#E01A3C', '#1B5FB0', '#9CCB86'][j % 4]}`
      c.append(i)
    }
    host.append(c); setTimeout(() => c.remove(), 900)
  }

  /**
   * Шторка вопросов. onLine(q) — проиграть реплику-ответ (с подсветкой, если текст на экране).
   * Возвращает обещание со счётом: сколько вопросов понято с первого раза и какие реплики не поняты.
   */
  function sheet(root, qs, { onLine, onRight }) {
    return new Promise(resolve => {
      const sh = $(`<div class="lk-st-sheet" role="dialog" aria-label="Вопросы"><div class="lk-st-qhead"><span class="lk-st-hd"></span>
        <div class="lk-st-qbox"><div class="lk-st-dots">${qs.map(() => '<i></i>').join('')}</div><div class="lk-st-q"></div></div>
        <button type="button" class="lk-st-again" aria-label="Послушать ещё"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg></button></div>
        <div class="lk-st-opts"></div></div>`)
      const hd = head('guide'); sh.querySelector('.lk-st-hd').replaceWith(hd.el)
      root.append(sh)
      const dots = [...sh.querySelectorAll('.lk-st-dots i')], qEl = sh.querySelector('.lk-st-q'), optsEl = sh.querySelector('.lk-st-opts')
      let n = 0, first = 0, streak = 0
      const missed = new Set()
      const show = () => {
        const q = qs[n]
        dots.forEach((d, j) => d.className = j < n ? 'done' : j === n ? 'on' : '')
        qEl.textContent = q.ask; qEl.classList.remove('in'); void qEl.offsetWidth; qEl.classList.add('in')
        optsEl.className = `lk-st-opts${q.options.length === 2 ? ' two' : q.options.length === 4 ? ' four' : ''}`
        optsEl.replaceChildren()
        let tries = 0, over = false
        q.options.forEach((label, i) => {
          const icon = q.icons?.[i] ?? (q.who?.[i] ? whoIcon(q.who[i]) : '')
          const b = $(`<button type="button" class="lk-st-opt" style="--d:${i * 60}ms;--r:${(i - 1) * 4}deg">${icon ? `<span class="lk-st-icon">${icon}</span>` : ''}<span></span></button>`)
          b.lastElementChild.textContent = label
          // появление — один раз: тряска и мигание потом не запускают его заново
          b.addEventListener('animationend', e => { if (e.animationName === 'lk-st-optin') b.classList.add('in') })
          if (i === q.right) b.dataset.go = '1'
          b.onclick = () => {
            if (over) return
            if (i === q.right) {
              over = true; delete b.dataset.go; untip()
              b.classList.add('good'); confettiIn(b); fx.ok(); haptic('good'); hd.set('cheer', true)
              if (!tries) { first++; streak++ } else streak = 0
              onRight?.(q, streak)
              later(() => { hd.set('guide'); n++; if (n < qs.length) show(); else { sh.classList.add('out'); later(() => { sh.remove(); resolve({ first, total: qs.length, missed: [...missed] }) }, 320) } }, 900)
              return
            }
            tries++; streak = 0; missed.add(q.line)
            fx.bad(); haptic('bad'); shake(b); hd.set('think', true)
            // ничего не отнимается: верный вариант мигает, звучит реплика, которая отвечает
            const right = optsEl.children[q.right]; right.classList.remove('blink'); void right.offsetWidth; right.classList.add('blink')
            onLine?.(q)
          }
          optsEl.append(b)
        })
      }
      sh.querySelector('.lk-st-again').onclick = () => { fx.pick(); onLine?.(qs[n]) }
      show()
    })
  }

  /** Праздник ступени: звёзды, прыгающая Бомбора, счёт и кнопка дальше. */
  function doneCard(root, { text, score, btn }) {
    return new Promise(resolve => {
      const d = $(`<div class="lk-st-done"><div class="lk-st-done-card"><div class="lk-st-stars"><i></i><i></i><i></i></div>
        <div class="lk-st-done-pup ss on">${puppet('cheer')}</div><div class="lk-st-done-t"></div><div class="lk-st-score"></div>
        <button type="button" class="lk-st-btn navy" data-go="1"></button></div></div>`)
      d.querySelector('.lk-st-done-t').textContent = text
      d.querySelector('.lk-st-score').textContent = score
      d.querySelector('button').textContent = btn
      root.append(d)
      const svg = d.querySelector('.lk-st-done-pup svg')
      if (svg) { const r = bomboraRig(svg); later(() => r.pose('jump'), 150); const id = setInterval(() => svg.isConnected ? r.pose('jump') : clearInterval(id), 1600); k.onReset(() => clearInterval(id)) }
      fx.win()
      d.querySelector('button').onclick = () => { fx.pick(); d.remove(); resolve() }
    })
  }

  function storyListen(stage, o, done) {
    const { story, level = 1, qs = [], replay = 3, lbl } = o
    const dir = AUDIO_DIR[k.id] ?? k.id
    addCss(story.id, story.css)
    fill(stage)
    const root = $(`<div class="lk-story" data-level="${level}" data-story="${story.id}"></div>`)
    stage.replaceChildren(root)
    if (lbl) root.append($(`<div class="round">${lbl()}</div>`))
    const TIPS = { 1: 'Слушай и смотри. Нажми на слово — увидишь перевод', 2: 'Подержи палец на тексте — покажется перевод', 3: 'Текста нет. Слушай и смотри. Нажми на кадр — он прозвучит ещё раз', 4: 'Кадры перепутались. Слушай и вешай их по порядку', 5: '' }
    const who = story.lines.find(l => l.who !== 'nino')?.who ?? story.lines[0].who
    const tipText = level === 5 ? 'Тебе пришло голосовое. Послушай — потом вопросы' : TIPS[level]
    root.append($(`<div class="lk-st-tip">${tipText}</div>`))
    const state = { level, line: -1, playing: false }
    const pub = () => { try { window.__story = { ...state } } catch { /* */ } }
    pub()
    let bedOn = (() => { try { return localStorage.getItem(BED_KEY) !== '0' } catch { return true } })()
    let T = null
    const url = () => `/audio/${dir}/story-${story.id}${bedOn && T?.bed ? '-bed' : ''}.m4a`
    k.onReset(() => { stopPlay(); try { delete window.__story } catch { /* */ } })
    const frameOf = li => story.lines[li].frame
    const lineAt = ms => { let li = -1; T.lines.forEach(([s], i) => { if (ms >= s - 30) li = i }); return li }
    const span = fi => { const ls = story.lines.map((l, i) => (l.frame === fi ? i : -1)).filter(i => i >= 0); return ls.length ? [T.lines[ls[0]][0], T.lines[ls.at(-1)][1]] : [0, 0] }
    const finish = async (res, extra = {}) => {
      putOnShelf(k.id, story.id, level)
      const score = qs.length ? `Понял: ${res.first} из ${res.total}${extra.hinted ? ' · с подсказкой' : ''}` : ''
      const text = level === 5 ? 'Голосовое понятно без картинок!' : level === 4 ? 'Вся история по порядку!' : 'Всё понятно!'
      await doneCard(root, { text, score, btn: level === 5 ? 'Посмотреть, что там было' : 'Дальше' })
      if (level === 5) await reveal(res.missed ?? [])
      done()
    }

    timingOf(dir, story).then(t => {
      if (!root.isConnected) return
      T = t
      if (level <= 3) comic(); else if (level === 4) rope(); else voice()
    })

    // ───── «без фона»: та же запись без звуков места ─────
    function bedBtn(host) {
      if (!T.bed) return
      const b = $(`<button type="button" class="lk-st-bed" aria-pressed="${!bedOn}"></button>`)
      const set = () => { b.textContent = bedOn ? 'Без фона' : 'С фоном'; b.setAttribute('aria-pressed', String(!bedOn)) }
      set(); b.onclick = () => { fx.pick(); bedOn = !bedOn; try { localStorage.setItem(BED_KEY, bedOn ? '1' : '0') } catch { /* */ } set() }
      host.append(b)
    }

    // ───── ступени 1–3: большой кадр, текст, лента кадров ─────
    function comic() {
      const stageEl = $(`<div class="lk-st-stage"></div>`)
      const text = $(`<div class="lk-st-text"></div>`)
      const strip = $(`<div class="lk-st-strip" style="--n:${story.frames.length}"></div>`)
      const ctl = $(`<div class="lk-st-controls"><button type="button" class="lk-st-play" aria-label="Слушать историю" data-go="1">${ICON_PLAY}</button><div class="lk-st-ctl-t">Слушать историю</div></div>`)
      root.append(stageEl, text, strip, ctl)
      bedBtn(ctl)
      const playBtn = ctl.querySelector('.lk-st-play'), ctlT = ctl.querySelector('.lk-st-ctl-t')
      let cur = -1, panel = null, panelScene = null, heard = false, hinted = false, shownLine = -1, curWord = -1
      const thumbs = story.frames.map((_, i) => {
        const b = $(`<button type="button" class="lk-st-thumb" aria-label="Кадр ${i + 1}"></button>`)
        b.append(scene(story, i, false).el)
        b.onclick = () => { fx.pick(); playFrame(i) }
        strip.append(b); return b
      })
      const goTo = i => {
        if (i === cur) return
        const dir2 = i >= cur ? 1 : -1
        if (panel) { const old = panel; old.classList.add(dir2 > 0 ? 'out-l' : 'out-r'); later(() => old.remove(), 450) }
        panel = $(`<div class="lk-st-panel ${cur < 0 ? '' : dir2 > 0 ? 'in-r' : 'in-l'}"><span class="lk-st-num">${i + 1}</span></div>`)
        panelScene = scene(story, i, true)
        panel.prepend(panelScene.el)
        stageEl.append(panel)
        cur = i
        thumbs.forEach((t, j) => t.classList.toggle('on', j === i))
        panelScene.on(true)
      }
      // текст реплики: слова-кнопки (ступени 1–2) или точки-ритм (ступень 3)
      const wordsOf = li => T.words[li]?.length ? T.words[li] : story.lines[li].ka.split(/\s+/).map(w => [w, 0, 0])
      const showLine = li => {
        if (li === shownLine) return
        shownLine = li; curWord = -1
        const l = story.lines[li], ws = wordsOf(li)
        if (level === 3) { text.className = 'lk-st-beats'; text.innerHTML = ws.map(() => '<i></i>').join(''); return }
        text.className = 'lk-st-text'
        text.innerHTML = `<div class="lk-st-ka" lang="ka"><span class="lk-st-ball" hidden></span>${ws.map(([w]) => `<span class="lk-st-w">${w}</span>`).join(' ')}</div>` +
          (level === 1 ? `<div class="lk-st-tr">${cyr(l.ka.replace(/[.!?]/g, ''))}</div><div class="lk-st-ru">${l.ru}</div>` : '')
        if (level === 1) text.querySelectorAll('.lk-st-w').forEach((w, j) => w.onclick = () => {
          const g = l.gloss?.[clean(ws[j][0])]; if (!g) return
          text.querySelectorAll('.lk-st-gloss').forEach(x => x.remove())
          const was = w.classList.contains('gl'); text.querySelectorAll('.gl').forEach(x => x.classList.remove('gl'))
          if (!was) { w.classList.add('gl'); const s = document.createElement('span'); s.className = 'lk-st-gloss'; s.textContent = g; w.append(s); fx.pick() }
        })
      }
      const lightWords = (li, ms, active) => {
        const ws = wordsOf(li)
        const j = active ? ws.findIndex(([, s, e]) => ms >= s - 40 && ms <= e + 120) : -1
        const els = [...text.querySelectorAll(level === 3 ? 'i' : '.lk-st-w')]
        els.forEach((el, x) => { el.classList.toggle('on', x === j); el.classList.toggle('past', active && ms > ws[x][2] + 120) })
        if (level < 3 && j !== curWord) {
          curWord = j
          const ball = text.querySelector('.lk-st-ball')
          if (ball && j >= 0) { const w = els[j]; ball.hidden = false; ball.style.left = `${w.offsetLeft + w.offsetWidth / 2}px`; ball.style.top = `${w.offsetTop}px`; ball.classList.remove('hop'); void ball.offsetWidth; ball.classList.add('hop') }
          else if (ball && !active) ball.hidden = true
        }
      }
      const tick = ms => {
        const li = lineAt(ms); if (li < 0) return
        if (li !== state.line) { state.line = li; pub() }
        goTo(frameOf(li)); showLine(li); lightWords(li, ms, true)
      }
      const setBusy = on => {
        state.playing = on; pub()
        playBtn.innerHTML = on ? ICON_PAUSE : ICON_PLAY
        playBtn.setAttribute('aria-label', on ? 'Пауза' : 'Слушать историю')
        playBtn.classList.toggle('pulse', !on && !heard)
        ctlT.textContent = on ? 'Слушаем…' : heard ? 'Ещё раз' : 'Слушать историю'
        if (heard || on) delete playBtn.dataset.go; else playBtn.dataset.go = '1'
        panelScene?.on(true)
      }
      // кусок записи; true — доиграл до конца (не прервали другим куском или паузой)
      let runNo = 0
      const playRange = async (from, to) => {
        const my = ++runNo
        let reached = from
        setBusy(true)
        await play(url(), { from, to, dur: T.dur, onTick: ms => { reached = ms; tick(ms) } })
        if (my !== runNo) return false
        setBusy(false); if (shownLine >= 0) lightWords(shownLine, 0, false)
        return reached >= to - 250
      }
      const playAll = async () => {
        const full = await playRange(0, T.dur)
        if (heard || !full) return
        heard = true; setBusy(false)
        const qb = $(`<button type="button" class="lk-st-btn navy lk-st-qbtn" data-go="1">Вопросы</button>`)
        ctl.append(qb)
        qb.onclick = async () => {
          fx.pick(); stopPlay(); qb.remove(); delete playBtn.dataset.go
          const res = await sheet(root, qs, { onLine: q => playLine(q.line), onRight: (_q, streak) => lightUp(streak) })
          finish(res, { hinted })
        }
      }
      let lit = 0
      const lightUp = streak => {
        thumbs[lit % thumbs.length]?.classList.add('lit'); lit++
        if (streak >= 3) { stageEl.classList.add('alive'); later(() => stageEl.classList.remove('alive'), 1200) }
      }
      const playLine = li => { const [s, e] = T.lines[li]; goTo(frameOf(li)); showLine(li); return playRange(s, e) }
      const playFrame = fi => { const [s, e] = span(fi); goTo(fi); return playRange(s, e) }
      playBtn.onclick = () => { fx.pick(); if (isPlaying()) { stopPlay(); return } void playAll() }
      // ступень 2: долгое нажатие на реплику — перевод поверх кадра
      if (level === 2) {
        let hold = 0
        const peekOff = () => { clearTimeout(hold); stageEl.querySelector('.lk-st-peek')?.remove() }
        text.addEventListener('pointerdown', () => {
          hold = setTimeout(() => {
            if (shownLine < 0) return
            hinted = true
            const p = $(`<div class="lk-st-peek"></div>`); p.textContent = story.lines[shownLine].ru; panel?.append(p); haptic('soft')
          }, 300)
        })
        ;['pointerup', 'pointerleave', 'pointercancel'].forEach(e => text.addEventListener(e, peekOff))
      }
      goTo(0); showLine(0); setBusy(false)
    }

    // ───── ступень 4: кадры вперемешку, вешаем на верёвку прищепками ─────
    function rope() {
      const N = story.frames.length
      let order = shuffle([...Array(N).keys()])
      if (order.every((v, i) => v === i)) order = order.slice(1).concat(order[0])
      const ropeEl = $(`<div class="lk-st-rope" style="--n:${N}"><svg class="lk-st-rope-line" viewBox="0 0 360 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 Q180 34 360 8" fill="none" stroke="#8A6A4A" stroke-width="3"/></svg></div>`)
      const pegs = [...Array(N).keys()].map(slot => {
        const p = $(`<div class="lk-st-peg" style="margin-top:${Math.round(Math.sin(((slot + 0.5) / N) * Math.PI) * 12)}px"><span class="lk-st-clip"></span><div class="lk-st-ghost">${slot + 1}</div></div>`)
        ropeEl.append(p); return p
      })
      const pile = $(`<div class="lk-st-pile${N > 6 ? ' four' : ''}"></div>`)
      const ctl = $(`<div class="lk-st-controls"><span class="lk-st-hd"></span><button type="button" class="lk-st-play pulse" aria-label="Слушать историю">${ICON_PLAY}</button><div class="lk-st-ctl-t">Повешено 0 из ${N}</div></div>`)
      root.append(ropeEl, pile, ctl)
      bedBtn(ctl)
      const hd = head('guide'); ctl.querySelector('.lk-st-hd').replaceWith(hd.el)
      const playBtn = ctl.querySelector('.lk-st-play'), ctlT = ctl.querySelector('.lk-st-ctl-t')
      let placed = 0
      const cards = []
      const mark = () => cards.forEach(c => { if (+c.dataset.i === placed) c.dataset.go = '1'; else delete c.dataset.go })
      const hang = card => {
        const slot = placed, peg = pegs[slot]
        const from = card.getBoundingClientRect()
        const hung = $(`<div class="lk-st-card hung"><span class="lk-st-cnum">${slot + 1}</span></div>`)
        hung.prepend(scene(story, +card.dataset.i, false).el)
        peg.querySelector('.lk-st-ghost').replaceWith(hung)
        card.replaceWith($(`<div class="lk-st-card-slot"></div>`))
        const to = hung.getBoundingClientRect()
        hung.animate?.([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3, 1.3, .5, 1)' })
        placed++
        fx.drop(); haptic('pop'); hd.set('cheer', true); burst(hung, 10)
        ctlT.textContent = `Повешено ${placed} из ${N}`
        mark()
        if (placed === N) later(async () => {
          stopPlay()
          const res = qs.length ? await sheet(root, qs, { onLine: q => { const [s, e] = T.lines[q.line]; play(url(), { from: s, to: e, dur: T.dur }) } }) : { first: 0, total: 0 }
          finish(res)
        }, 700)
      }
      const tap = card => {
        if (+card.dataset.i === placed) return hang(card)
        // не тот кадр: качнулся, а звучат реплики кадра, который нужен сейчас
        shake(card); fx.bad(); hd.set('think', true)
        const [s, e] = span(placed); void play(url(), { from: s, to: e, dur: T.dur })
      }
      order.forEach((i, n) => {
        const c = $(`<button type="button" class="lk-st-card" data-i="${i}" style="--r:${(n % 3 - 1) * 5}deg" aria-label="Кадр"></button>`)
        c.append(scene(story, i, false).el)
        draggable(c, { targets: () => [pegs[placed]].filter(Boolean), drop: () => tap(c), tap: () => tap(c) })
        pile.append(c); cards.push(c)
      })
      mark()
      playBtn.onclick = async () => {
        fx.pick()
        if (isPlaying()) { stopPlay(); return }
        playBtn.classList.remove('pulse'); playBtn.innerHTML = ICON_PAUSE; state.playing = true; pub()
        await play(url(), { from: 0, to: T.dur, dur: T.dur, onTick: ms => { const li = lineAt(ms); if (li !== state.line) { state.line = li; pub() } } })
        playBtn.innerHTML = ICON_PLAY; state.playing = false; pub()
      }
    }

    // ───── ступень 5: голосовое; после вопросов — комикс «вот что было» ─────
    function voice() {
      const chat = $(`<div class="lk-st-chat"></div>`)
      const ctl = $(`<div class="lk-st-controls lk-st-vctl"></div>`)
      root.append(chat, ctl)
      bedBtn(ctl)
      const ava = whoIcon(who)
      let qShown = false
      const vm = voiceMsg(chat, {
        url: url(), dur: T.dur, who: VOICE_NAME[who], ava, plays: replay, typing: 1700, go: true, later, tick: () => fx.pick(),
        onTime: ms => { const li = lineAt(ms); if (li !== state.line) { state.line = li; state.playing = true; pub() } },
        onEnd: heard => {
          state.playing = false; pub()
          if (!heard || qShown) return
          qShown = true; vm.setGo(false)
          const qb = $(`<button type="button" class="lk-st-btn navy lk-st-qbtn" data-go="1">Вопросы</button>`)
          chat.append(qb)
          qb.onclick = async () => {
            fx.pick(); vm.stop(); qb.remove()
            const res = await sheet(root, qs, { onLine: q => { const [s, e] = T.lines[q.line]; vm.play(s, e) } })
            finish(res)
          }
        },
      })
    }

    // комикс-награда: все кадры с текстом и переводом, неверно понятые реплики подсвечены
    function reveal(missed) {
      return new Promise(resolve => {
        root.querySelectorAll('.lk-st-chat, .lk-st-controls').forEach(e => e.remove())
        root.querySelector('.lk-st-tip').textContent = missed.length ? 'Вот что было в голосовом. Жёлтым — то, что стоит переслушать' : 'Вот что было в голосовом'
        const grid = $(`<div class="lk-st-grid"></div>`)
        const cards = story.frames.map((_, fi) => {
          const ls = story.lines.map((l, i) => ({ l, i })).filter(x => x.l.frame === fi)
          const c = $(`<div class="lk-st-rcard" style="--d:${fi * 140}ms"><div class="lk-st-rscene"></div>${ls.map(({ l, i }) => `<div class="lk-st-rline${missed.includes(i) ? ' miss' : ''}" data-line="${i}"><span lang="ka">${l.ka}</span><small>${l.ru}</small></div>`).join('')}</div>`)
          const sc = scene(story, fi, true); c.querySelector('.lk-st-rscene').append(sc.el)
          c.sc = sc; grid.append(c); return c
        })
        const ctl = $(`<div class="lk-st-controls"><button type="button" class="lk-st-play" aria-label="Послушать с картинками">${ICON_PLAY}</button><div class="lk-st-ctl-t">Послушать с картинками</div><button type="button" class="lk-st-btn navy" data-go="1">Дальше</button></div>`)
        root.append(grid, ctl)
        const pb = ctl.querySelector('.lk-st-play'), t = ctl.querySelector('.lk-st-ctl-t')
        let curF = -1
        pb.onclick = async () => {
          fx.pick()
          if (isPlaying()) { stopPlay(); return }
          pb.innerHTML = ICON_PAUSE; t.textContent = 'Слушаем с картинками…'
          await play(url(), { from: 0, to: T.dur, dur: T.dur, onTick: ms => {
            const li = lineAt(ms); if (li < 0) return
            const f = frameOf(li)
            if (f !== curF) { curF = f; cards.forEach((c, j) => { c.classList.toggle('on', j === f); c.sc.on(j === f) }); cards[f].scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }) }
            grid.querySelectorAll('.lk-st-rline').forEach(r => r.classList.toggle('on', +r.dataset.line === li))
          } })
          pb.innerHTML = ICON_PLAY; t.textContent = 'Послушать с картинками'
          cards.forEach(c => c.classList.remove('on')); grid.querySelectorAll('.lk-st-rline.on').forEach(r => r.classList.remove('on')); curF = -1
        }
        ctl.querySelector('[data-go]').onclick = () => { fx.pick(); stopPlay(); resolve() }
        later(() => pb.click(), 1200)
      })
    }
  }

  return { storyListen }
}
