// @ts-nocheck — механики перенесены из city/engine.ts и myday/engine.ts без изменения поведения; подписи — в types.ts.
// Слова берутся через k.W(key): свой модуль — по ключу, чужой — с префиксом («md:coffee», «city:cafe»).
// Для автоигрока каждая механика выставляет верный ход атрибутом на корне раунда (data-cur, data-need, data-side,
// data-ans) — см. README.md, раздел «Служебные атрибуты».

const HOURS = { 1: ['ერთი', 'ერთ'], 2: ['ორი', 'ორ'], 3: ['სამი', 'სამ'], 4: ['ოთხი', 'ოთხ'], 5: ['ხუთი', 'ხუთ'], 6: ['ექვსი', 'ექვს'], 7: ['შვიდი', 'შვიდ'], 8: ['რვა', 'რვა'], 9: ['ცხრა', 'ცხრა'], 10: ['ათი', 'ათ'], 11: ['თერთმეტი', 'თერთმეტ'], 12: ['თორმეტი', 'თორმეტ'] }
/** «в N часов» — как в «Моём дне» (числа и записи h1…h12 — оттуда). */
export const hourKa = h => `${HOURS[h][1]} საათზე`

export function installMechanics(k) {
  const { $, shuffle, cyr, fx, haptic, selection, burst, later, every, tip, untip, ghost, unghost, draggable, shake, deck, fill, unfill, liveChat, tone, EAR } = k
  const W = key => k.W(key), IC = key => k.IC(key), say = key => k.say(key)
  // Картинки в одном задании не повторяются: два одинаковых варианта — выбрать нельзя.
  const same = (a, b) => IC(a) === IC(b)
  /** cur и до n−1 других из pool, у всех картинки разные; если разных не хватает — вариантов меньше. */
  const optsOf = (cur, pool, n) => { const out = [cur]; for (const x of shuffle(pool.filter(x => x !== cur))) { if (out.length >= n) break; if (!out.some(y => same(x, y))) out.push(x) } return out }
  /** Ключи из набора, чья картинка совпадает с другой: им нужна подпись по-русски. */
  const dupsOf = keys => new Set(keys.filter(x => keys.some(y => y !== x && same(x, y))))
  const capOf = (dups, x) => dups.has(x) ? `<span class="iccap">${W(x).ru}</span>` : ''
  const roundLbl = (lbl, r, rounds) => lbl ? lbl() : `Раунд ${r + 1} из ${rounds}`

  /* ───────── Новые слова: нажми карточку — услышишь ───────── */
  function learnRow(stage, keys, done, firstTip = 'Нажми — услышишь') {
    const row = $(`<div class="learn">${keys.map(key => `<button class="lcard" data-k="${key}"><span class="ic">${IC(key)}</span><span class="ka" lang="ka">${W(key).ka}</span><span class="tr">${cyr(W(key).ka)}</span><span class="ru"></span></button>`).join('')}</div>`)
    stage.append(row)
    const cards = [...row.children], heard = new Set()
    const point = () => { const n = cards.find(c => !heard.has(c.dataset.k)); if (n) { ghost(n); tip(n, heard.size ? 'И эту' : firstTip, 'below') } }
    cards.forEach(c => c.onclick = () => {
      say(c.dataset.k); fx.pick(); c.classList.remove('heard'); void c.offsetWidth; c.classList.add('heard'); c.querySelector('.ru').textContent = W(c.dataset.k).ru
      heard.add(c.dataset.k); untip(); unghost()
      if (heard.size === cards.length) later(done, 1100); else later(point, 700)
    })
    later(point, 300)
  }

  /* ───────── Послушай (или прочитай), потом перетащи картинку в облачко ───────── */
  function bubbleRounds(stage, { pool, n = 2, rounds, listen, hint = true, intro, lbl }, done) {
    let r = 0, first = true
    const next = deck(pool)
    function round() {
      stage.replaceChildren()
      const cur = next()
      const opts = shuffle(optsOf(cur, pool, n))
      const b = $(`<div class="bubble"><div class="say">${listen ? '<span class="hidden-txt">Слушай…</span>' : `<b lang="ka">${W(cur).ka}</b><span class="tr">${cyr(W(cur).ka)}</span>`}</div>
        <button class="ear loud" aria-label="Послушать">${EAR}</button><div class="slotpic">?</div></div>`)
      const tiles = $(`<div class="tiles" style="--n:${Math.min(n, 2)}">${opts.map(x => `<button class="tile" data-k="${x}" aria-label="${W(x).ru}">${IC(x)}</button>`).join('')}</div>`)
      stage.append($(`<div class="round">${roundLbl(lbl, r, rounds)}</div>`), b, tiles)
      b.dataset.cur = cur
      b.querySelector('.ear').onclick = () => say(cur)
      later(() => say(cur), 250)
      const put = t => {
        const key = t.dataset.k
        if (key === cur) {
          fx.drop(); fx.ok(); untip(); t.classList.add('used'); b.classList.add('got')
          b.querySelector('.slotpic').innerHTML = IC(key); burst(b.querySelector('.slotpic'))
          if (listen) b.querySelector('.say').innerHTML = `<b lang="ka">${W(cur).ka}</b><span class="tr">${W(cur).ru}</span>`
          r++; later(r < rounds ? round : done, 1000)
        } else {
          fx.bad(); b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); shake(t)
          // звук сам не повторяем — динамик рядом, если надо
          tip(t, listen ? `Это «${W(key).ru}». Нажми на динамик — послушать ещё` : `Это «${W(key).ru}»`, 'above')
        }
      }
      tiles.querySelectorAll('.tile').forEach(t => draggable(t, { targets: () => [b], drop: () => put(t), tap: () => put(t) }))
      if (first && hint) later(() => { const right = tiles.querySelector(`[data-k="${cur}"]`); ghost(right, b.querySelector('.slotpic')); tip(b, 'Перетащи нужную картинку в облачко', 'above') }, 700)
      else if (first && intro) later(() => tip(b, intro, 'above'), 700)
      first = false
    }
    round()
  }

  /* ───────── Подпиши: грузинские подписи к картинкам — читаем, а не слушаем ───────── */
  function labelLevel(stage, keys, done) {
    const dups = dupsOf(keys)
    const grid = $(`<div class="lgrid" style="--c:${keys.length === 3 ? 3 : 2}">${keys.map(x => `<div class="lpic" data-k="${x}"><span class="ic">${IC(x)}${capOf(dups, x)}</span><span class="lab"></span></div>`).join('')}</div>`)
    const tray = $(`<div class="tray">${shuffle(keys).map(x => `<button class="chip" data-k="${x}"><b lang="ka">${W(x).ka}</b><span class="tr">${cyr(W(x).ka)}</span></button>`).join('')}</div>`)
    stage.append($(`<p class="round">Прочитай и подпиши картинки</p>`), grid, tray)
    const pics = [...grid.children]; let left = keys.length, sel = null
    const put = (c, pic) => {
      if (pic.dataset.k === c.dataset.k) {
        fx.drop(); fx.ok(); untip(); unghost(); c.classList.add('used'); c.classList.remove('sel'); sel = null
        pic.classList.add('done'); pic.querySelector('.lab').innerHTML = `<b lang="ka">${W(c.dataset.k).ka}</b>`; burst(pic, 10); say(c.dataset.k)
        if (--left === 0) later(done, 1200)
      } else { fx.bad(); shake(c); tip(pic, `Здесь «${W(pic.dataset.k).ru}», а подпись — «${W(c.dataset.k).ru}»`, 'above') }
    }
    // тап по подписи выбирает её, тап по картинке — кладёт
    tray.querySelectorAll('.chip').forEach(c => draggable(c, { targets: () => pics.filter(p => !p.classList.contains('done')), drop: t => put(c, t),
      tap: () => { tray.querySelectorAll('.chip').forEach(x => x.classList.remove('sel')); sel = c; c.classList.add('sel'); untip() } }))
    pics.forEach(p => p.onclick = () => { if (sel && !p.classList.contains('done')) put(sel, p) })
    later(() => { const c = tray.firstElementChild; ghost(c, grid.querySelector(`[data-k="${c.dataset.k}"]`)); tip(grid, 'Перетащи подпись к своей картинке', 'above') }, 500)
  }

  /* ───────── Пары: открывай по две карточки, картинка + слово ───────── */
  function pairsLevel(stage, keys, done) {
    const cards = shuffle(keys.flatMap(x => [{ k: x, t: 'pic' }, { k: x, t: 'word' }])), dups = dupsOf(keys)
    const grid = $(`<div class="pairs" style="--c:${cards.length > 6 ? 4 : 3}">${cards.map(c => `<button class="pcard" data-k="${c.k}" data-t="${c.t}"><span class="pback">?</span><span class="pface">${c.t === 'pic' ? IC(c.k) + capOf(dups, c.k) : `<b lang="ka">${W(c.k).ka}</b><span class="tr">${cyr(W(c.k).ka)}</span>`}</span></button>`).join('')}</div>`)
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
      ;optsOf(cur, pool, n).forEach((x, i) => {
        // правильная картинка всплывает не первой и не последней по времени — угадывать по порядку не выйдет
        const delay = ([0.5, 0, 1.1, 0.25][i]) * dur / 6.2
        const f = $(`<button class="floater" data-k="${x}" style="--x:${lanes[i] * (100 / n) + 1}%;width:${100 / n - 2}%;--d:${dur}s;--w:${delay}s" aria-label="${W(x).ru}">${IC(x)}</button>`)
        ar.append(f)
        f.onpointerdown = () => {
          if (over || f.classList.contains('miss')) return
          if (x === cur) {
            over = true; fx.ok(); f.classList.add('caught'); r++; streak++; best = Math.max(best, streak); untip()
            burst(f, streak >= 3 ? 24 : 14); if (streak >= 3) haptic('pop')
            count()
            card.querySelector('.say').innerHTML = `<b lang="ka">${W(cur).ka}</b><span class="tr">${W(cur).ru}</span>`
            later(() => r < rounds ? round() : done(), 1100)
          } else { fx.bad(); streak = 0; count(); f.classList.add('miss'); tip(card, `Это «${W(x).ru}»`, 'below') }
        }
        if (x === cur) f.addEventListener('animationend', e => {
          if (e.animationName !== 'md-float' || over) return
          over = true; streak = 0; fx.bad(); tip(card, 'Улетело! Ещё раз', 'below'); later(() => { untip(); round(true) }, 1000)
        })
      })
      later(() => say(cur), 300)
      if (first) { first = false; later(() => tip(card, speed ? 'С каждой поимкой быстрее. Не промахнись — растёт серия' : 'Слушай и нажми на картинку, пока не улетела', 'below'), 600) }
    }
    round()
  }

  /* ───────── Нино пишет: плитки в клетки, фраза растёт ───────── */
  // Подписи клеток. Модуль дописывает свои: kit.CAP.when = 'когда'
  const CAP = { where: 'где / куда', do: 'делаю', be: 'я', from: 'откуда', to: 'докуда', how: 'на чём', who: 'кто', what: 'что', want: 'хочу', pol: 'вежливо', go: 'иду', when: 'когда', freq: 'как часто' }
  const chatEl = (who = 'Нино', sub = 'соседка из «Знакомства»', ava = 'ნ') => $(`<div class="chat"><div class="chat-top"><div class="ava" lang="ka">${ava}</div><div class="who">${who}<small>${sub}</small></div></div></div>`)
  function ninoStep(s, chat) {
    return (stage, done) => {
      const box = $(`<div class="ninobox"></div>`)
      stage.append(chat, box)
      if (s.ask) { chat.append($(`<div class="msg her"><b lang="ka">${s.ask[0]}</b><span class="tr">${cyr(s.ask[0])} — ${s.ask[1]}</span></div>`)); haptic('soft'); if (s.ask[2]) say(s.ask[2]) }
      // ответ подсказывают картинки, а где картинкой не скажешь — словами по-русски
      const pics = $(`<div class="msg her pics">${(s.pics ?? []).map(p => IC(p)).join('')}${s.cue ? `<span class="cue">${s.cue}</span>` : ''}<span class="tr">${s.cue && !s.pics ? 'ответь' : 'ответь по картинке'}</span></div>`)
      chat.append(pics)
      const slots = s.slots.map((kind, n) => $(`<div class="slot ${s.plain ? 'plain' : kind}" data-n="${n}"><span class="cap">${CAP[kind] ?? kind}</span><b lang="ka"></b></div>`))
      const row = $(`<div class="slots"></div>`); row.append(...slots); row.dataset.need = JSON.stringify(s.need)
      if (s.fixed) row.append($(`<div class="slot do full"><span class="cap">${s.fixedCap ?? 'делаю'}</span><b lang="ka">${s.fixed}</b></div>`))
      const tray = $(`<div class="tray">${shuffle(s.tiles).map(([w, kind]) => `<button class="chip ${s.plain ? '' : kind}" data-w="${w}" data-kind="${kind}"><b lang="ka">${w}</b><span class="tr">${cyr(w)}</span></button>`).join('')}</div>`)
      box.append(row, tray)
      liveChat(chat)
      const filled = []
      const place = (c, slot) => {
        const w = c.dataset.w
        const n = slot ? +slot.dataset.n : s.slots.findIndex((kind, j) => kind === c.dataset.kind && !filled[j])
        if (n < 0 || filled[n]) { fx.bad(); shake(c); return }
        if (w !== s.need[n]) {
          fx.bad(); shake(c)
          const elsewhere = s.need.indexOf(w)
          tip(c, elsewhere >= 0 ? `Это слово в другую клетку — «${CAP[s.slots[elsewhere]] ?? s.slots[elsewhere]}»` : (s.bad?.[w] ?? 'Не то слово'), 'above')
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

  /* ───────── Сортировка: смахни карточку влево или вправо ───────── */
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
      // длинное слово в узкой зоне («ვცხოვრობდი») уменьшаем, чтобы не вылезало за край
      for (const b of sw.querySelectorAll('.zone b')) { const k = (b.parentElement.clientWidth - 12) / b.scrollWidth; if (k < 1) b.style.fontSize = `${Math.max(12, Math.floor(22 * k))}px` }
      card.dataset.side = c.side
      let sx, dx = 0, pid = null, over = false, timer, side0 = ''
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
      card.onpointerdown = e => { if (over) return; pid = e.pointerId; sx = e.clientX; side0 = ''; card.classList.remove('back'); try { card.setPointerCapture(pid) } catch {} fx.pick(); unghost() }
      card.onpointermove = e => {
        if (e.pointerId !== pid) return; dx = e.clientX - sx
        card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`
        const side = dx < -40 ? 'l' : dx > 40 ? 'r' : ''
        if (side !== side0) { side0 = side; if (side) selection() }
        show(side); zl.classList.toggle('hot', dx < -60); zr.classList.toggle('hot', dx > 60)
      }
      card.onpointerup = card.onpointercancel = e => {
        if (e.pointerId !== pid) return; pid = null; zl.classList.remove('hot'); zr.classList.remove('hot')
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

  /* ───────── По порядку: разложи картинки так, как рассказано (из «Моего дня») ───────── */
  function orderLevel(stage, { keys, listen, she, who = 'Нино', sub, ava = 'ნ' }, done) {
    // she — рассказ не от первого лица, а «про неё»: те же дела в форме «она» (поле she слова)
    const ka = x => she ? W(x).she : W(x).ka
    const chat = chatEl(she ? `Про ${who}` : who, sub ?? (she ? 'что за чем' : listen ? 'рассказывает голосом' : 'пишет по порядку'), ava)
    const msg = $(`<div class="msg her olist">${listen ? `<span class="hidden-txt">Слушай, что за чем</span><button class="ear loud" aria-label="Послушать">${EAR}</button>`
      : keys.map((x, i) => `<span class="oi"><i>${i + 1}</i><b lang="ka">${ka(x)}</b></span>`).join('')}</div>`)
    chat.append(msg)
    const line = $(`<div class="oline" style="--n:${keys.length}">${keys.map((x, i) => `<div class="oslot"><span class="n">${i + 1}</span></div>`).join('')}</div>`)
    const tray = $(`<div class="tiles" style="--n:${keys.length > 4 ? 3 : keys.length}">${shuffle(keys).map(x => `<button class="tile" data-k="${x}" aria-label="${W(x).ru}">${IC(x)}</button>`).join('')}</div>`)
    stage.append(chat, line, tray)
    line.dataset.need = JSON.stringify(keys)
    const slots = [...line.children]; let at = 0
    const playAll = () => keys.forEach((x, i) => later(() => say(x), i * 1600))
    if (listen) { msg.querySelector('.ear').onclick = playAll; later(playAll, 400) }
    const put = t => {
      const x = t.dataset.k
      if (x === keys[at]) {
        fx.drop(); fx.ok(); untip(); unghost(); t.classList.add('used')
        slots[at].classList.add('full'); slots[at].innerHTML = `<span class="n">${at + 1}</span>${IC(x)}<b lang="ka">${ka(x)}</b>`; burst(slots[at], 10)
        msg.querySelectorAll('.oi')[at]?.classList.add('done')
        if (!listen && !she) say(x)
        if (++at === keys.length) later(done, 1300)
      } else {
        fx.bad(); shake(t)
        tip(t, listen ? `Не то. Под №${at + 1} — послушай ещё` : `Это «${she ? W(x).sru : W(x).ru}». Под №${at + 1} — <b lang="ka">${ka(keys[at])}</b>`, 'above')
        if (listen) say(keys[at])
      }
    }
    tray.querySelectorAll('.tile').forEach(t => draggable(t, { targets: () => [line], drop: () => put(t), tap: () => put(t) }))
    later(() => at === 0 && tip(line, listen ? 'Разложи картинки в том порядке, как она говорит' : 'Разложи картинки по порядку: сначала №1', 'below'), listen ? 900 : 500)
  }

  /* ───────── Правда или нет: фото с подписью (из «Моего дня») ───────── */
  // pool — ключи дел: подпись «ნინო + форма she» про это или про другое дело; cards — готовые карточки с любой подписью
  function truthRounds(stage, { pool, cards, rounds, lbl, intro }, done) {
    let r = 0, first = true
    const next = deck(cards ?? pool)
    function round() {
      stage.replaceChildren()
      let c = next()
      if (!cards) {
        const truth = Math.random() < 0.5, k2 = truth ? c : (shuffle(pool.filter(x => x !== c && !same(x, c)))[0] ?? shuffle(pool.filter(x => x !== c))[0])
        c = { ic: c, ka: `ნინო ${W(k2).she}.`, truth, ru: truth ? `Да: Нино ${W(c).sru}` : `На фото: <b lang="ka">ნინო ${W(c).she}</b> — ${W(c).sru}`,
          why: truth ? `Верно подписано: <b lang="ka">${W(c).she}</b> — ${W(c).sru}` : `В подписи — «${W(k2).sru}», а на фото другое` }
      }
      const card = $(`<div class="tcard"><div class="photo">${IC(c.ic)}</div><div class="cap"><b lang="ka">${c.ka}</b><span class="tr">${cyr(c.ka)}</span></div></div>`)
      const row = $(`<div class="cta-row" data-ans="${c.truth ? 'yes' : 'no'}"><button class="cta ghost no">Нет</button><button class="cta yes">Правда</button></div>`)
      stage.append($(`<div class="round">${lbl ? lbl() : `Фото ${r + 1} из ${rounds}`} · подпись верная?</div>`), card, row)
      let over = false
      const answer = yes => {
        if (over) return
        if (yes === c.truth) {
          over = true; fx.ok(); burst(card, 12); untip(); card.classList.add('ok'); if (c.audio) say(c.audio)
          card.querySelector('.cap').insertAdjacentHTML('beforeend', `<span class="ru">${c.ru}</span>`)
          r++; later(r < rounds ? round : done, c.truth ? 1300 : 2300)
        } else { fx.bad(); shake(card); tip(row, c.why, 'below') }
      }
      row.querySelector('.no').onclick = () => { fx.pick(); answer(false) }
      row.querySelector('.yes').onclick = () => { fx.pick(); answer(true) }
      if (first) later(() => tip(row, intro ?? 'Посмотри на фото и прочитай подпись. Она правдивая?', 'below'), 500)
      first = false
    }
    round()
  }

  /* ───────── Часы: потяни стрелку на нужный час (из «Моего дня», записи — оттуда) ───────── */
  function dialEl() {
    return $(`<div class="dialwrap"><div class="dial snap" style="--hand:0deg">${Array.from({ length: 12 }, (_, i) => `<span class="hn" data-h="${i + 1}" style="--a:${(i + 1) * 30}deg">${i + 1}</span>`).join('')}<i class="hand"></i><i class="pin"></i></div></div>`)
  }
  function handRounds(stage, { rounds, listen, hint = true, intro, lbl, hours = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11] }, done) {
    let r = 0, first = true
    const nextH = deck(hours)
    function round() {
      stage.replaceChildren()
      const cur = nextH(), clip = 'md:h' + cur
      const card = $(`<div class="say-card"><div class="say">${listen ? '<span class="hidden-txt">Слушай и ставь стрелку</span>' : `<b lang="ka">${hourKa(cur)}</b><span class="tr">${cyr(hourKa(cur))}</span>`}</div><button class="ear loud" aria-label="Послушать">${EAR}</button></div>`)
      const wrap = dialEl(), dial = wrap.firstElementChild
      stage.append($(`<div class="round">${roundLbl(lbl, r, rounds)}</div>`), card, wrap)
      card.dataset.hour = String(cur)
      card.querySelector('.ear').onclick = () => say(clip)
      later(() => say(clip), 250)
      let ang = 0, last = 0, drag = false, locked = false
      const at = e => { const b = dial.getBoundingClientRect(); const a = Math.atan2(e.clientX - (b.left + b.width / 2), -(e.clientY - (b.top + b.height / 2))) * 180 / Math.PI; return (a + 360) % 360 }
      const hourOf = a => Math.round(a / 30) % 12 || 12
      const mark = h => dial.querySelectorAll('.hn').forEach(x => x.classList.toggle('hit', +x.dataset.h === h))
      dial.onpointerdown = e => { if (locked) return; drag = true; unghost(); untip(); try { dial.setPointerCapture(e.pointerId) } catch {} dial.classList.remove('snap'); ang = at(e); dial.style.setProperty('--hand', ang + 'deg'); fx.pick() }
      dial.onpointermove = e => {
        if (!drag) return; ang = at(e); dial.style.setProperty('--hand', ang + 'deg')
        const h = hourOf(ang); if (h !== last) { last = h; fx.tick(); mark(h) }
      }
      dial.onpointerup = dial.onpointercancel = () => {
        if (!drag) return; drag = false
        const h = hourOf(ang); dial.classList.add('snap'); dial.style.setProperty('--hand', h * 30 + 'deg')
        if (h === cur) {
          locked = true; fx.drop(); fx.ok(); dial.classList.add('ok'); mark(0)
          const hn = dial.querySelector(`.hn[data-h="${h}"]`); hn.classList.add('good'); burst(hn, 10)
          if (listen) card.querySelector('.say').innerHTML = `<b lang="ka">${hourKa(cur)}</b><span class="tr">в ${cur}</span>`
          r++; later(r < rounds ? round : done, 1200)
        } else {
          fx.bad(); dial.classList.remove('no'); void dial.offsetWidth; dial.classList.add('no')
          tip(card, `Стрелка на ${h}, это <b lang="ka">${hourKa(h)}</b>`, 'below')
        }
      }
      if (first && hint) later(() => { ghost(dial.querySelector('.hn[data-h="12"]'), dial.querySelector(`.hn[data-h="${cur}"]`)); tip(card, 'Потяни стрелку на нужный час', 'below') }, 700)
      else if (first && intro) later(() => tip(card, intro, 'below'), 700)
      first = false
    }
    round()
  }

  /* ───────── Чтение: короткий текст (нажал строчку — перевод), потом «правда или нет» ───────── */
  function readLevel(stage, { title, text, qs, lbl }, done) {
    stage.replaceChildren(); fill(stage)
    const el = $(`<div class="ntext">${text.map(([ka, ru], i) => `<button class="nline" data-i="${i}"><b lang="ka">${ka}</b><span class="tr">${cyr(ka)}</span><span class="ru" hidden>${ru}</span></button>`).join('')}</div>`)
    const q = $(`<div class="tq"></div>`)
    stage.append($(`<div class="round">${lbl ? lbl() + ' · ' : ''}${title} · прочитай</div>`), el, q)
    el.querySelectorAll('.nline').forEach(l => l.onclick = () => { fx.pick(); l.querySelector('.ru').hidden = false; const a = text[+l.dataset.i][2]; if (a) say(a) })
    let r = 0
    const ask = () => {
      const [st, truth] = qs[r]
      q.innerHTML = `<p class="tqs">${st}?</p><div class="cta-row" data-ans="${truth ? 'yes' : 'no'}"><button class="cta ghost no">Нет</button><button class="cta yes">Правда</button></div>`
      let over = false
      const answer = yes => {
        if (over) return
        if (yes === truth) { over = true; fx.ok(); burst(q); untip(); r++; later(r < qs.length ? ask : () => { unfill(stage); done() }, 900) }
        else { fx.bad(); shake(q); tip(el, 'Перечитай: нажми на строчку — появится перевод', 'below') }
      }
      q.querySelector('.no').onclick = () => answer(false); q.querySelector('.yes').onclick = () => answer(true)
    }
    ask()
    later(() => tip(el, 'Прочитай. Не понял строчку — нажми на неё', 'below'), 500)
  }

  return { learnRow, bubbleRounds, labelLevel, pairsLevel, catchLevel, CAP, chatEl, ninoStep, sortRounds, orderLevel, truthRounds, dialEl, handRounds, readLevel, hourKa }
}
