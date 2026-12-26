// The script of /perevodchik/ — the only script on the static site. The build inlines it into the page
// (lib/pages/translator.mjs) with CYR (the mini-app's transcription table) and DICT_URL filled in.
// Everything it shows is already in the page source or in slovar.json next to it; it calls no API.
(function (root) {
  'use strict'
  var CYR = /*CYR*/{}/*END*/
  var DICT_URL = /*DICT_URL*/''/*END*/

  /** Cyrillic transcription — the same letter-by-letter rule as cyr() in the mini-app. */
  function cyr(s) {
    return Array.from(String(s)).map(function (c) { return CYR[c] !== undefined ? CYR[c] : c }).join('')
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/ё/g, 'е').replace(/[—–.!?,…«»"':;()\/]/g, ' ').replace(/\s+/g, ' ').trim()
  }
  /** One spelling for «мадлоба», «к’арги», «микъварс»: what a person types for a word they have heard. */
  function sound(s) {
    return norm(String(s).replace(/[’'`ъь]/g, '')).replace(/э/g, 'е').replace(/й/g, 'и').replace(/гх/g, 'г')
  }
  function bareKa(s) {
    return String(s).replace(/[—–.!?,…«»„“"':;()]/g, ' ').replace(/\s+/g, ' ').trim()
  }
  var GEORGIAN = /[ა-ჿ]/

  /** items: [ru, ka, audio|0, keys|0, verbIndex|-1]. Adds the normalised fields the search reads. */
  function prepare(items) {
    return items.map(function (it, i) {
      return { i: i, ru: it[0], ka: it[1], audio: it[2] || '', keys: it[3] || '', verb: typeof it[4] === 'number' ? it[4] : -1, nru: norm(it[0]), nkeys: norm(it[3] || ''), bka: bareKa(it[1]), snd: sound(cyr(it[1])) }
    })
  }

  function wordsStart(words, token) {
    for (var i = 0; i < words.length; i++) if (words[i].indexOf(token) === 0) return true
    return false
  }

  /**
   * Entries for a query, best first. Russian query: exact phrase, then phrases that start with it, then
   * phrases whose words start with every word of the query, then a looser match by word stems («воды»
   * finds «вода»), then verbs by their dictionary gloss («идти» finds «я иду»). Georgian query: by text.
   * A Georgian word in Russian letters («мадлоба») is found by its reading.
   * One entry per Georgian string.
   */
  function search(entries, query, limit) {
    var q = norm(query)
    if (!q) return []
    var scored = []
    if (GEORGIAN.test(q)) {
      var bq = bareKa(query)
      entries.forEach(function (e) {
        var at = e.bka.indexOf(bq)
        if (at === -1) return
        scored.push({ e: e, s: e.bka === bq ? 100 : at === 0 ? 80 : 50 })
      })
    } else {
      var tokens = q.split(' ')
      var sq = sound(query)
      var stems = tokens.map(function (t) { return t.length >= 4 ? t.slice(0, Math.max(3, t.length - 2)) : t })
      entries.forEach(function (e) {
        var s = 0
        var words = e.nru.split(' ')
        if (e.nru === q) s = 100
        else if (e.nru.indexOf(q + ' ') === 0) s = 85
        else if ((' ' + e.nru + ' ').indexOf(' ' + q + ' ') !== -1) s = 75
        else if (tokens.every(function (t) { return wordsStart(words, t) })) s = 60
        else if (e.nkeys && tokens.every(function (t) { return wordsStart(e.nkeys.split(' '), t) })) s = 45
        else if (stems.every(function (t) { return wordsStart(words, t) })) s = 30
        else if (e.nkeys && stems.every(function (t) { return wordsStart(e.nkeys.split(' '), t) })) s = 20
        if (s < 70 && sq && e.snd === sq) s = 70
        else if (s < 58 && sq.length >= 4 && e.snd.indexOf(sq) === 0) s = 58
        else if (s < 40 && sq.length >= 4 && (' ' + e.snd + ' ').indexOf(' ' + sq + ' ') !== -1) s = 40
        if (s) scored.push({ e: e, s: s })
      })
    }
    scored.sort(function (a, b) {
      return b.s - a.s || a.e.nru.length - b.e.nru.length || (b.e.audio ? 1 : 0) - (a.e.audio ? 1 : 0) || a.e.i - b.e.i
    })
    var seen = {}
    var out = []
    for (var k = 0; k < scored.length; k++) {
      var e = scored[k].e
      if (seen[e.bka]) continue
      seen[e.bka] = true
      out.push(e)
      if (limit && out.length >= limit) break
    }
    return out
  }

  if (typeof document === 'undefined') {
    root.TraleTranslit = { cyr: cyr, norm: norm, sound: sound, prepare: prepare, search: search }
    return
  }

  // ---------------------------------------------------------------- page
  var $ = function (id) { return document.getElementById(id) }
  var el = function (tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text !== undefined) n.textContent = text
    return n
  }
  document.documentElement.classList.add('js')

  // one player for the whole page
  var player = null
  var playing = null
  function play(btn) {
    var url = btn.getAttribute('data-a')
    if (!url) return
    if (!player) player = new Audio()
    if (playing) playing.classList.remove('on')
    playing = btn
    btn.classList.add('on')
    player.src = url
    player.onended = player.onerror = function () { btn.classList.remove('on') }
    var p = player.play()
    if (p && p.catch) p.catch(function () { btn.classList.remove('on') })
  }
  var ICON = $('tl-icon') ? $('tl-icon').innerHTML : ''
  function playButton(url) {
    var b = el('button', 'play')
    b.type = 'button'
    b.setAttribute('data-a', url)
    b.setAttribute('aria-label', 'Послушать')
    b.innerHTML = ICON
    return b
  }
  function copyText(text, btn) {
    var done = function () {
      var was = btn.textContent
      btn.textContent = 'Скопировано'
      setTimeout(function () { btn.textContent = was }, 1400)
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {})
    else {
      var t = el('textarea')
      t.value = text
      document.body.appendChild(t)
      t.select()
      try { document.execCommand('copy'); done() } catch (e) {}
      t.remove()
    }
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('button.play') : null
    if (b) play(b)
  })
  // the recordings of the phrase tables are in the markup, hidden until there is a script to play them
  Array.prototype.forEach.call(document.querySelectorAll('button.play[hidden]'), function (b) { b.hidden = false })

  // ---- 1. search
  var input = $('tl-q')
  var list = $('tl-results')
  var status = $('tl-status')
  var empty = $('tl-empty')
  var more = $('tl-more')
  var entries = null
  var verbs = []
  var loading = null
  var shown = 8

  function load() {
    if (!loading) {
      loading = fetch(DICT_URL).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        return r.json()
      }).then(function (d) {
        verbs = d.verbs || []
        entries = prepare(d.items)
      })
      loading.catch(function () {
        loading = null
        status.textContent = 'Не получилось загрузить разговорник. Проверь интернет и попробуй ещё раз.'
      })
    }
    return loading
  }

  function card(e) {
    var li = el('li', 'res')
    var head = el('div', 'res-ru', e.ru)
    var ka = el('div', 'res-ka')
    var span = el('span', 'f', e.ka)
    span.lang = 'ka'
    ka.appendChild(span)
    var tr = el('div', 'res-tr', cyr(e.ka))
    var acts = el('div', 'res-acts')
    if (e.audio) acts.appendChild(playButton(e.audio))
    var copy = el('button', 'mini', 'Скопировать')
    copy.type = 'button'
    copy.addEventListener('click', function () { copyText(e.ka, copy) })
    acts.appendChild(copy)
    if (e.verb >= 0 && verbs[e.verb]) {
      var a = el('a', 'mini', 'Все формы глагола')
      a.href = verbs[e.verb]
      acts.appendChild(a)
    }
    li.appendChild(head); li.appendChild(ka); li.appendChild(tr); li.appendChild(acts)
    return li
  }

  function render() {
    var q = input.value
    list.textContent = ''
    more.hidden = true
    empty.hidden = true
    if (!norm(q)) { status.textContent = ''; return }
    if (!entries) { status.textContent = 'Загружаю разговорник…'; load().then(render, function () {}); return }
    var found = search(entries, q, 0)
    if (!found.length) {
      status.textContent = ''
      empty.hidden = false
      return
    }
    status.textContent = 'Нашлось: ' + found.length
    found.slice(0, shown).forEach(function (e) { list.appendChild(card(e)) })
    if (found.length > shown) { more.hidden = false; more.textContent = 'Показать ещё ' + Math.min(8, found.length - shown) }
  }
  var timer = null
  input.addEventListener('input', function () {
    shown = 8
    clearTimeout(timer)
    timer = setTimeout(render, 120)
  })
  input.addEventListener('focus', function () { load().catch(function () {}) })
  $('tl-form').addEventListener('submit', function (ev) { ev.preventDefault(); shown = 8; render(); input.blur() })
  more.addEventListener('click', function () { shown += 8; render() })
  Array.prototype.forEach.call(document.querySelectorAll('[data-q]'), function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-q'); shown = 8; render() })
  })

  // ---- 2. Georgian text → Cyrillic letters
  var src = $('tl-ka')
  var out = $('tl-out')
  var hint = $('tl-hint')
  var copyOut = $('tl-copy')
  function transcribe() {
    var text = src.value
    var has = GEORGIAN.test(text)
    out.textContent = has ? cyr(text) : ''
    out.classList.toggle('filled', has)
    copyOut.hidden = !has
    hint.hidden = has || !text.trim()
  }
  src.addEventListener('input', transcribe)
  copyOut.addEventListener('click', function () { copyText(out.textContent, copyOut) })
  Array.prototype.forEach.call(document.querySelectorAll('[data-ka]'), function (b) {
    b.addEventListener('click', function () { src.value = b.getAttribute('data-ka'); transcribe() })
  })
  transcribe()
  if (input.value) render()
})(typeof globalThis !== 'undefined' ? globalThis : this)
