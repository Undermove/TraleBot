// The online keyboard of /en/georgian-keyboard/. Runs after georgian-layout.js; en.mjs inlines both.
;(function () {
  var G = globalThis.GeoLayout
  document.documentElement.classList.add('js')
  var pad = document.getElementById('kb-pad'), copy = document.getElementById('kb-copy')
  var big = document.getElementById('kb-big'), about = document.getElementById('kb-about')
  var last = '', shift = false, hit = null
  var keys = [].slice.call(document.querySelectorAll('#kb-keys [data-k]'))

  function setShift(on) {
    shift = on
    document.getElementById('kb-shift').setAttribute('aria-pressed', String(on))
    keys.forEach(function (b) { b.firstChild.textContent = (on && G.KEYS[b.dataset.k.toUpperCase()]) || G.KEYS[b.dataset.k] })
  }
  function show(c) {
    var l = G.LETTERS[c]
    if (!l) return
    big.textContent = c
    about.textContent = l[0] + ' · ' + l[1] + '. Type ' + G.waysTo(c).join(' or ')
    if (hit) hit.classList.remove('hit')
    hit = keys.filter(function (b) { return G.KEYS[b.dataset.k] === c || G.KEYS[b.dataset.k.toUpperCase()] === c })[0]
    if (hit) hit.classList.add('hit')
  }
  function put(act) {
    var from = pad.selectionStart - (act.back ? 1 : 0)
    pad.setSelectionRange(from, pad.selectionEnd)
    // execCommand keeps the browser's undo; setRangeText is for browsers without it
    if (!document.execCommand('insertText', false, act.insert)) pad.setRangeText(act.insert, from, pad.selectionEnd, 'end')
    last = act.insert
    show(act.insert)
  }
  pad.addEventListener('keydown', function (e) {
    if (e.key === 'Shift') return
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.keyCode === 229) { last = ''; return }
    var key = G.keyOf(e), act = key && G.press(key, last)
    if (!act) { last = ''; return }
    e.preventDefault()
    put(act)
  })
  pad.addEventListener('mousedown', function () { last = '' })
  // Pasted Latin text and phone keyboards that send no keys: rewrite what is left in Latin.
  function rewrite(e) {
    if (e.isComposing || !/[a-z]/i.test(pad.value)) return
    var out = '', prev = '', end = pad.selectionEnd, caret = 0
    pad.value.split('').forEach(function (c, i) {
      var key = G.keyOf({ key: c, shiftKey: c !== c.toLowerCase(), code: '' }), act = key && G.press(key, prev || (key === 'h' ? out.slice(-1) : ''))
      if (act && act.back) out = out.slice(0, -1)
      out += act ? act.insert : c
      prev = act ? act.insert : ''
      if (i < end) caret = out.length
    })
    pad.value = out
    pad.setSelectionRange(caret, caret)
    show(out.charAt(caret - 1))
  }
  pad.addEventListener('input', rewrite)
  pad.addEventListener('compositionend', function () { setTimeout(function () { rewrite({}) }) })

  document.getElementById('kb-keys').addEventListener('mousedown', function (e) { e.preventDefault() })
  document.getElementById('kb-keys').addEventListener('click', function (e) {
    var b = e.target.closest('button')
    if (!b) return
    if (b.id === 'kb-shift') return setShift(!shift)
    // on a phone the focus would open the system keyboard over this one
    if (matchMedia('(pointer:fine)').matches) pad.focus()
    var at = pad.selectionStart, to = pad.selectionEnd, act = b.dataset.act
    if (act === 'back') pad.setRangeText('', at === to ? Math.max(0, at - 1) : at, to, 'end')
    else {
      var c = act === 'space' ? ' ' : (shift && G.KEYS[b.dataset.k.toUpperCase()]) || G.KEYS[b.dataset.k]
      pad.setRangeText(c, at, to, 'end')
      show(c)
    }
    last = ''
    if (shift) setShift(false)
  })
  copy.addEventListener('click', function () {
    var done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy text' }, 1400) }
    if (navigator.clipboard) navigator.clipboard.writeText(pad.value).then(done, function () { pad.select() })
    else pad.select()
  })
})()
