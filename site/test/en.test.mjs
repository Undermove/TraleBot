// The English pages /en/*: honest text, data that matches the app, and a trainer that can be finished.

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { build, loadConfig } from '../build.mjs'
import { loadAlphabet, LETTERS, LATIN, latin, asomtavruli, nuskhuri } from '../lib/data/alphabet.mjs'
import { SOUNDS, MEANING, READING, CONFUSED } from '../data/en/alphabet.mjs'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const config = loadConfig()
const alphabet = loadAlphabet(repo)
let out, result
const html = (path) => readFileSync(join(out, path, 'index.html'), 'utf8')
const visible = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')

before(() => { out = mkdtempSync(join(tmpdir(), 'tralebot-site-en-')); result = build({ outDir: out }) })
after(() => rmSync(out, { recursive: true, force: true }))

test('every page: English, unique meta, canonical, waitlist form with its source, bot link with its tag, no Russian, no API', () => {
  assert.deepEqual(result.en.map((p) => p.path).sort(), ['/en/', '/en/duolingo-georgian/', '/en/georgian-alphabet/', '/en/georgian-keyboard/'])
  const seen = new Set()
  for (const p of result.en) {
    const h = html(p.path)
    assert.ok(h.includes('<html lang="en">'))
    assert.ok(h.includes(`<link rel="canonical" href="${config.baseUrl}${p.path}" />`))
    assert.equal((h.match(/<h1>/g) || []).length, 1)
    assert.ok(h.includes(`https://t.me/${config.botUsername}?start=${p.ctaTag}"`), 'bot link')
    assert.match(p.ctaTag, /^seo_en_[a-z]+$/)
    assert.ok(h.includes(`<input type="hidden" name="src" value="${p.ctaTag}" />`), 'waitlist source')
    assert.ok(h.includes('The course is in Russian for now'), `${p.path} says which language the course is in`)
    assert.ok(!/[а-яё]/i.test(visible(h)), `${p.path}: Russian text`)
    assert.ok(!h.includes('/api/miniapp'), 'no API coupling')
    assert.ok(!/\{\{/.test(visible(h)), `${p.path}: a widget was not filled in`)
    assert.ok(!/<script[^>]+src=/.test(h))
    assert.equal((h.match(/<script(?! type="application\/ld\+json")/g) || []).length, ['/en/georgian-alphabet/', '/en/georgian-keyboard/'].includes(p.path) ? 1 : 0)
    for (const m of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1])
    for (const x of [p.title, p.description]) { assert.ok(!seen.has(x)); seen.add(x) }
    assert.ok(p.description.length <= 170, `${p.path}: description ${p.description.length}`)
    for (const m of h.matchAll(/href="(\/[^"#]*)"/g)) assert.ok(existsSync(join(out, m[1], 'index.html')) || existsSync(join(out, m[1])) || ['/privacy.html', '/terms.html'].includes(m[1]), `${p.path}: broken link ${m[1]}`)
  }
  assert.ok(existsSync(join(out, config.ogImageEn)))
})

test('a translation and its original point at each other', () => {
  for (const path of ['/grammar/alphabet/', '/en/georgian-alphabet/']) {
    assert.ok(html(path).includes(`hreflang="ru" href="${config.baseUrl}/grammar/alphabet/"`), path)
    assert.ok(html(path).includes(`hreflang="en" href="${config.baseUrl}/en/georgian-alphabet/"`), path)
  }
  assert.ok(!html('/grammar/cases/').includes('rel="alternate"'))
})

test('letters: 33 in alphabetical order, each with a name, a sound and a recorded word that starts with it', () => {
  assert.equal(LETTERS.length, 33)
  assert.deepEqual([...LETTERS].sort(), LETTERS)
  assert.deepEqual(Object.keys(SOUNDS), LETTERS)
  const ru = readFileSync(join(repo, 'site/content/grammar/alphabet.md'), 'utf8')
  for (const l of LETTERS) {
    assert.ok(SOUNDS[l].name.startsWith(l) && ru.includes(`| ${l} | ${SOUNDS[l].name} |`), `name of ${l}`)
    const { word } = alphabet.intros.find((i) => i.letter === l)
    assert.ok(word.startsWith(l) && MEANING[word], `${l}: ${word} has no English meaning`)
    for (const c of CONFUSED[l] || '') assert.ok(LATIN[c], `${l} is confused with ${c}`)
  }
  for (const w of Object.keys(MEANING)) assert.ok(alphabet.audio[w], `${w}: no recording`)
  assert.equal(new Set(Object.values(LATIN)).size, 33)
  assert.equal(latin('წყალი'), 'ts’q’ali')
  assert.equal(asomtavruli('ა') + asomtavruli('ჰ'), 'ႠჀ')
  assert.equal(nuskhuri('ა') + nuskhuri('ჰ'), 'ⴀⴠ')
  assert.equal((html('/en/georgian-alphabet/').match(/<table class="abc">[\s\S]*?<\/table>/)[0].match(/<tr><td>/g) || []).length, 33)
})

function client() {
  const script = html('/en/georgian-alphabet/').match(/<script>([\s\S]*?)<\/script>/)[1]
  const D = JSON.parse(script.match(/var DATA = (\{.*\})\n/)[1])
  const ctx = {}
  ctx.globalThis = ctx
  vm.runInNewContext(script, ctx)
  return { D, ...ctx.TraleAlphabet }
}
/** A small seeded generator: a failure can be repeated. */
const seeded = (n) => () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648 }

function playThrough({ mistakes, sound, seed }) {
  const { D, engine, GOAL } = client()
  const rnd = seeded(seed)
  let game = engine(D, null, rnd)
  const kinds = {}
  let steps = 0, prev = null
  for (;;) {
    const q = game.next(sound)
    if (q.kind === 'done') break
    kinds[q.kind] = (kinds[q.kind] || 0) + 1
    assert.ok(++steps < 900, 'the trainer never ends')
    if (q.kind === 'meet') game.answer()
    else {
      const right = q.word || q.letter
      assert.equal(q.options.filter((o) => o === right).length, 1)
      assert.equal(new Set(q.options).size, q.options.length)
      assert.equal(q.options.length, q.word ? 3 : 4)
      if (q.word) for (const c of q.word) assert.ok(game.state.s[c] >= GOAL, `${q.word} shown before ${c} is learned`)
      else assert.ok(q.letter in game.state.s, 'asked about a letter before showing it')
      if (q.kind === 'hear') for (const o of q.options) assert.ok(o === right || !(CONFUSED[right] || '').includes(o), `by ear: ${right} against ${o}`)
      game.answer(rnd() < mistakes ? q.options.find((o) => o !== right) : right)
      prev = right
    }
    // a visit may end at any step: go on from what the browser saved
    if (steps % 17 === 0) game = engine(D, JSON.parse(JSON.stringify(game.state)), rnd)
  }
  assert.equal(game.lit().length, 33)
  assert.ok(prev)
  return { steps, kinds }
}

test('trainer: every run ends with 33 letters, with and without mistakes, sound and breaks', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const clean = playThrough({ mistakes: 0, sound: true, seed })
    assert.equal(clean.kinds.meet, 33)
    assert.equal(clean.kinds.read, READING.length)
    assert.ok(clean.kinds.hear > 0)
    playThrough({ mistakes: 0.25, sound: true, seed })
    assert.equal(playThrough({ mistakes: 0.1, sound: false, seed }).kinds.hear, undefined)
  }
  console.log('trainer, no mistakes:', JSON.stringify(playThrough({ mistakes: 0, sound: true, seed: 7 })))
})

test('converter: Georgian to Latin by the national system, the rest untouched', () => {
  const c = client()
  assert.equal(c.latin(c.D, 'საქართველო, 2026!'), 'sakartvelo, 2026!')
  assert.equal(c.latin(c.D, 'ხაჭაპური'), 'khach’ap’uri')
})

test('keyboard: a key for every letter, the policy the store links to, the same layout everywhere', () => {
  const h = html('/en/georgian-keyboard/')
  assert.equal((h.match(/data-k="/g) || []).length, 26)
  for (const l of LETTERS) assert.ok(globalThis.GeoLayout.waysTo(l).length, l)
  assert.ok(h.includes('<h2 id="privacy">'))
  assert.ok(h.includes("'#join [name=src]'"))
})
