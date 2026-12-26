// The alphabet trainer and the converter of /en/georgian-alphabet/. Inlined into the page by lib/pages/en.mjs
// with its data; the engine at the top has no DOM and is what test/en.test.mjs plays through.
;(function (root) {
  var DATA = /*DATA*/null
  var GOAL = 2 // right answers in a row that light a letter

  // ---------------------------------------------------------------- engine
  // state: { s: {letter: streak}, at: {letter: step of its last question}, n: step, read: [words], since: letters lit since the last word }
  function engine(D, saved, rnd) {
    rnd = rnd || Math.random
    var st = saved && saved.s ? saved : { s: {}, at: {}, n: 0, read: [], since: 0 }
    var last = null
    var known = function () { return D.order.filter(function (l) { return l in st.s }) }
    var lit = function () { return D.order.filter(function (l) { return st.s[l] >= GOAL }) }
    var pick = function (a) { return a[Math.floor(rnd() * a.length)] }
    var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t } return a }

    /** Three wrong letters: the ones people confuse first, then letters already met, then any. `fair` drops the look- and sound-alikes. */
    function wrongLetters(l, fair) {
      var mix = D.letters[l].mix.split('')
      var pool = fair ? [] : shuffle(mix.filter(function (x) { return x in st.s })).slice(0, 2)
      var twins = D.order.filter(function (x) { return x !== l && (!fair || (mix.indexOf(x) < 0 && D.letters[x].mix.indexOf(l) < 0)) })
      shuffle(twins.filter(function (x) { return x in st.s })).concat(shuffle(twins)).forEach(function (x) { if (pool.length < 3 && pool.indexOf(x) < 0) pool.push(x) })
      return pool
    }
    function readable() {
      return D.reading.filter(function (w) { return st.read.indexOf(w) < 0 && w.split('').every(function (c) { return st.s[c] >= GOAL }) })
    }
    function ask(l, sound) {
      var streak = st.s[l]
      var kind = streak >= GOAL ? pick(['pick', 'name']) : streak === 0 ? 'pick' : sound && rnd() < 0.6 ? 'hear' : 'name'
      return { kind: kind, letter: l, options: shuffle([l].concat(wrongLetters(l, kind === 'hear'))) }
    }
    function next(sound) {
      st.n++
      var seen = known(), done = lit()
      var active = seen.filter(function (l) { return st.s[l] < GOAL })
      var fresh = D.order.filter(function (l) { return !(l in st.s) })
      var words = readable()
      if (words.length && (st.since >= 2 || (!fresh.length && !active.length))) {
        var w = words[0]
        var others = shuffle(D.reading.filter(function (x) { return x !== w && D.words[x].lat !== D.words[w].lat }))
        // the closest words: many letters in common, about the same length
        var far = function (x) { return Math.abs(x.length - w.length) * 2 - x.split('').filter(function (c, i, a) { return w.indexOf(c) >= 0 && a.indexOf(c) === i }).length }
        others.sort(function (a, b) { return far(a) - far(b) })
        return (last = { kind: 'read', word: w, options: shuffle([w].concat(others.slice(0, 2))) })
      }
      if (fresh.length && active.length < 3) return (last = { kind: 'meet', letter: fresh[0] })
      if (!active.length && !fresh.length) return (last = { kind: 'done' })
      if (done.length >= 4 && rnd() < 0.2) {
        var old = done.slice().sort(function (a, b) { return (st.at[a] || 0) - (st.at[b] || 0) })[0]
        return (last = ask(old, sound))
      }
      // the letter asked longest ago, so the same one never comes twice in a row while there is a choice
      active.sort(function (a, b) { return (st.at[a] || 0) - (st.at[b] || 0) })
      return (last = ask(active[0], sound))
    }
    /** Marks the current step. Returns true when the answer was right. */
    function answer(v) {
      var q = last
      if (q.kind === 'meet') { st.s[q.letter] = 0; st.at[q.letter] = st.n; return true }
      if (q.kind === 'read') { st.read.push(q.word); st.since = 0; return v === q.word }
      var ok = v === q.letter, was = st.s[q.letter]
      st.at[q.letter] = st.n
      st.s[q.letter] = ok ? Math.min(GOAL, was + 1) : 0
      if (ok && was === GOAL - 1) st.since++
      return ok
    }
    return { next: next, answer: answer, lit: lit, known: known, state: st }
  }
  function latin(D, text) { return text.replace(/[ა-ჰ]/g, function (c) { return D.letters[c] ? D.letters[c].lat : c }) }

  if (typeof document === 'undefined') { root.TraleAlphabet = { engine: engine, latin: latin, GOAL: GOAL }; return }

  // ---------------------------------------------------------------- page
  document.documentElement.classList.add('js')
  var $ = function (id) { return document.getElementById(id) }
  var KEY = 'trale-en-alphabet'
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n }
  function geo(tag, cls, text) { var n = el(tag, cls, text); n.lang = 'ka'; return n }

  var player = null, playing = null
  function play(url, btn) {
    if (!player) player = new Audio()
    if (playing) playing.classList.remove('on')
    playing = btn || null
    if (btn) btn.classList.add('on')
    var off = function () { if (btn) btn.classList.remove('on') }
    player.onended = player.onerror = off
    player.src = url
    var p = player.play()
    if (p && p.catch) p.catch(off)
  }
  function speaker(word) {
    var b = el('button', 'play')
    b.type = 'button'
    b.setAttribute('data-a', DATA.words[word].a)
    b.setAttribute('aria-label', 'Listen again')
    b.innerHTML = '/*SPEAKER*/'
    return b
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('button.play') : null
    if (b) play(b.getAttribute('data-a'), b)
  })

  var saved = store.get(KEY)
  var game = engine(DATA, saved)
  var sound = store.get(KEY + '-sound') !== false
  var stage = $('stage'), lamps = $('lamps').children, strokes = null, timer = 0

  function board() {
    var s = game.state.s
    DATA.alphabet.forEach(function (l, i) { lamps[i].className = s[l] >= GOAL ? 'lit' : l in s ? 'seen' : '' })
    var n = game.lit().length
    $('score').textContent = n ? n + ' of 33 letters lit' : '33 letters to light up'
    $('sound').textContent = sound ? 'Sound: on' : 'Sound: off'
    $('sound').setAttribute('aria-pressed', String(sound))
  }
  $('sound').addEventListener('click', function () {
    sound = !sound
    if (!sound && player) player.pause()
    store.set(KEY + '-sound', sound)
    board()
    if (!sound && stage.getAttribute('data-kind') === 'hear' && !stage.querySelector('.ok')) show(null, true)
  })

  function drawing(l) {
    var g = strokes && strokes[l]
    if (!g) return geo('span', 'huge', l)
    var box = document.createElement('div')
    var t = 0
    var pens = g.s.map(function (pts) {
      var out = '<path class="pen" pathLength="1" style="animation-delay:' + (0.25 + t) + 's" d="M' + pts.map(function (p) { return p.join(' ') }).join('L') + '"/>'
      t += 0.95
      return out
    }).join('')
    box.innerHTML = '<svg class="glyph" viewBox="20 14 60 70" role="img" aria-label="How to write ' + l + '"><defs><mask id="ink"><g fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round">' + pens + '</g></mask></defs><path fill="#E8DEC5" d="' + g.d + '"/><path fill="#15100A" mask="url(#ink)" d="' + g.d + '"/><circle cx="' + g.s[0][0][0] + '" cy="' + g.s[0][0][1] + '" r="3.2" fill="#E01A3C"/></svg>'
    return box.firstChild
  }

  function wordRow(w, hide) {
    var row = el('div', 'row')
    var t = el('div')
    t.appendChild(geo('div', 'f', w))
    t.appendChild(el('small', '', DATA.words[w].lat + ' · ' + DATA.words[w].en))
    if (!hide) row.appendChild(t)
    row.appendChild(speaker(w))
    return row
  }
  function button(text, cls, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b }

  function show(ev, keep) {
    clearTimeout(timer)
    var focus = stage.contains(document.activeElement)
    if (keep) game.state.n-- // the same step again, now without sound
    var q = game.next(sound)
    stage.textContent = ''
    stage.setAttribute('data-kind', q.kind)
    var prompt = el('div', 'prompt')
    var L = q.letter && DATA.letters[q.letter]

    if (q.kind === 'done') {
      prompt.appendChild(geo('span', 'word', 'კარგი!'))
      prompt.appendChild(el('h2', '', 'All 33 letters are lit'))
      prompt.appendChild(el('p', 'hint', 'კარგი (k’argi) means “good”, and you can read it yourself now. Come back in a few days and play again: the letters stay longer.'))
      stage.appendChild(prompt)
      var a = el('a', 'tg-btn go', 'What comes next')
      a.href = '#join'
      stage.appendChild(a)
      stage.appendChild(button('Play again', 'quiet', function () { store.set(KEY, null); game = engine(DATA, null); board(); show() }))
      return
    }

    if (q.kind === 'meet') {
      stage.appendChild(el('p', 'ask', 'New letter: ' + L.name))
      prompt.appendChild(drawing(q.letter))
      prompt.appendChild(el('div', 'sound', L.lat))
      prompt.appendChild(el('p', 'hint', L.like))
      prompt.appendChild(wordRow(L.word))
      stage.appendChild(prompt)
      stage.appendChild(button('Got it', 'tg-btn go', function () { game.answer(); save(); show() }))
      if (sound && ev !== 'quiet') play(DATA.words[L.word].a, prompt.querySelector('.play'))
      if (focus) stage.lastChild.focus({ preventScroll: true })
      return
    }

    var one = q.kind === 'name' || q.kind === 'read'
    if (q.kind === 'pick') {
      stage.appendChild(el('p', 'ask', 'Which letter makes this sound?'))
      prompt.appendChild(el('div', 'sound', L.lat))
      prompt.appendChild(el('p', 'hint', L.like))
    } else if (q.kind === 'name') {
      stage.appendChild(el('p', 'ask', 'What sound is this?'))
      prompt.appendChild(geo('span', 'huge', q.letter))
    } else if (q.kind === 'hear') {
      stage.appendChild(el('p', 'ask', 'Which letter starts this word?'))
      prompt.appendChild(wordRow(L.word, true))
      prompt.appendChild(el('p', 'hint', 'It means “' + DATA.words[L.word].en + '”'))
    } else {
      stage.appendChild(el('p', 'ask', 'Now read a whole word'))
      prompt.appendChild(geo('span', 'word', q.word))
    }
    stage.appendChild(prompt)

    var opts = el('div', 'opts4' + (one ? ' one' : ''))
    var said = el('p', 'say-back')
    said.setAttribute('aria-live', 'polite')
    var right = q.kind === 'read' ? q.word : q.letter
    q.options.forEach(function (v) {
      var b = one ? el('button', '', q.kind === 'read' ? DATA.words[v].lat : DATA.letters[v].lat + ' · ' + DATA.letters[v].like) : geo('button', 'l', v)
      b.type = 'button'
      b.addEventListener('click', function () {
        var ok = game.answer(v)
        save()
        Array.prototype.forEach.call(opts.children, function (x, i) { x.disabled = true; if (q.options[i] === right) x.classList.add('ok') })
        if (!ok) b.classList.add('no')
        if (q.kind === 'read') {
          said.textContent = (ok ? 'Yes! ' : 'It says “' + DATA.words[right].lat + '”. ') + 'It means “' + DATA.words[right].en + '”.'
          if (sound) play(DATA.words[right].a)
        } else {
          var lit = ok && game.state.s[right] >= GOAL
          said.textContent = ok ? (lit ? right + ' lights up.' : 'Yes. Once more later, and it lights up.') : 'This is ' + right + ': ' + L.lat + ', ' + L.like + '.' + (q.kind !== 'name' ? ' You picked ' + v + ': ' + DATA.letters[v].lat + '.' : '')
        }
        if (ok && q.kind !== 'read') timer = setTimeout(show, 1000)
        else { var n = button('Next', 'tg-btn go', function () { show() }); stage.appendChild(n); n.focus({ preventScroll: true }) }
      })
      opts.appendChild(b)
    })
    stage.appendChild(opts)
    stage.appendChild(said)
    if (q.kind === 'hear') play(DATA.words[L.word].a, prompt.querySelector('.play'))
    if (focus) opts.firstChild.focus({ preventScroll: true })
  }
  function save() { store.set(KEY, game.state); board() }

  board()
  if (saved && game.known().length) $('begin').textContent = 'Continue'
  $('begin').addEventListener('click', function () {
    if (strokes) return show()
    var go = function () { if (go) { go = null; show() } }
    var wait = setTimeout(function () { if (go) go() }, 1500) // a slow network: start with a plain letter
    fetch('/en/georgian-alphabet/strokes.json').then(function (r) { return r.json() }).then(function (j) { strokes = j }).catch(function () {}).then(function () { clearTimeout(wait); if (go) go() })
  })

  // ---------------------------------------------------------------- converter
  var input = $('conv-in')
  if (input) {
    var convert = function () { $('conv-out').textContent = latin(DATA, input.value) }
    input.addEventListener('input', convert)
    document.querySelector('.conv .chips').addEventListener('click', function (ev) { if (ev.target.tagName === 'BUTTON') { input.value = ev.target.textContent; convert() } })
    convert()
  }
})(typeof globalThis !== 'undefined' ? globalThis : this)
