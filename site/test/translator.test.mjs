// /perevodchik/ — the phrasebook search and the Cyrillic transcriber. The dictionary is checked entry by
// entry against the product files, the page — against the dictionary, the script — by running it.

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { build, loadConfig } from '../build.mjs'
import { cyr, CYR_TABLE } from '../lib/data/verbs.mjs'
import { DICTIONARY_FILES, bareKa, normRu } from '../lib/data/dictionary.mjs'
import { TRANSLATOR, PHRASES, SEARCH_CHIPS } from '../data/translator.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, '..', '..')
const config = loadConfig()

let out, result, html, dict
before(() => {
  out = mkdtempSync(join(tmpdir(), 'tralebot-site-translator-'))
  result = build({ outDir: out })
  html = readFileSync(join(out, 'perevodchik', 'index.html'), 'utf8')
  dict = JSON.parse(readFileSync(join(out, 'perevodchik', 'slovar.json'), 'utf8'))
})
after(() => rmSync(out, { recursive: true, force: true }))

const article = () => html.slice(html.indexOf('<article>'), html.indexOf('</article>'))
const script = () => html.match(/<script>([\s\S]*?)<\/script>/)[1]
/** The page script without a document: it exposes its pure functions. */
function client() {
  const sandbox = {}
  vm.runInNewContext(script(), sandbox)
  return sandbox.TraleTranslit
}

test('dictionary: hundreds of entries, none empty, none repeated', () => {
  const { entries, stats } = result.dictionary
  assert.ok(entries.length >= 1500, `${entries.length} entries`)
  for (const kind of ['story', 'theory', 'lessons', 'verbs']) assert.ok(stats[kind] > 50, `${kind}: ${stats[kind]}`)
  const seen = new Set()
  for (const e of entries) {
    assert.ok(e.ka.trim() && e.ru.trim(), `empty entry: ${JSON.stringify(e)}`)
    assert.equal(e.ka, e.ka.trim())
    assert.equal(e.ru, e.ru.trim())
    assert.ok(/^[ა-ჿ]/.test(e.ka) && !/[A-Za-zА-Яа-яЁё]/.test(e.ka), `Georgian side is not Georgian: «${e.ka}»`)
    assert.ok(/[А-Яа-яЁё0-9]/.test(e.ru) && !/[ა-ჿA-Za-z]/.test(e.ru), `Russian side: «${e.ru}»`)
    const key = `${bareKa(e.ka)}|${normRu(e.ru)}`
    assert.ok(!seen.has(key), `duplicate entry: ${e.ru} / ${e.ka}`)
    seen.add(key)
  }
})

test('dictionary: every Georgian string stands in the product file it is taken from', () => {
  const files = new Map()
  const strings = (rel) => {
    if (!files.has(rel)) {
      const raw = readFileSync(join(repo, rel), 'utf8')
      // JSON is compared as parsed text too, in case a file escapes its letters
      files.set(rel, rel.endsWith('.json') ? raw + '\n' + JSON.stringify(JSON.parse(raw)).replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))) : raw)
    }
    return files.get(rel)
  }
  for (const e of result.dictionary.entries) {
    assert.ok(existsSync(join(repo, e.src)), `${e.src} does not exist`)
    assert.ok(strings(e.src).includes(e.ka), `«${e.ka}» (${e.ru}) is not in ${e.src}`)
  }
})

test('dictionary: a recording is attached only when the file is in the repo', () => {
  const withAudio = result.dictionary.entries.filter((e) => e.audio)
  assert.ok(withAudio.length >= 200, `${withAudio.length} recordings`)
  for (const e of withAudio) {
    assert.match(e.audio, /^\/audio\/[A-Za-z0-9/_-]+\.m4a$/)
    assert.ok(existsSync(join(repo, DICTIONARY_FILES.audioDir, e.audio)), `${e.audio} is missing`)
  }
})

test('slovar.json is the dictionary, and links verb forms to existing verb pages', () => {
  assert.equal(dict.items.length, result.dictionary.entries.length)
  dict.items.forEach((row, i) => {
    const e = result.dictionary.entries[i]
    assert.equal(row[0], e.ru)
    assert.equal(row[1], e.ka)
    assert.equal(row[2] || '', e.audio || '')
  })
  const paths = new Set(result.pages.map((p) => p.path))
  assert.ok(dict.verbs.length > 100)
  for (const p of dict.verbs) assert.ok(paths.has(p), `slovar.json links to ${p}`)
  assert.ok(Buffer.byteLength(JSON.stringify(dict)) < 400 * 1024, 'slovar.json stays small')
})

test('page: honest title, the query in title and h1, one bot tag, sitemap, structured data', () => {
  assert.match(html, /<title>Русско-грузинский переводчик русскими буквами[^<]*<\/title>/)
  assert.match(html, /<h1>Русско-грузинский переводчик русскими буквами<\/h1>/)
  assert.ok(html.includes(`<link rel="canonical" href="${config.baseUrl}/perevodchik/" />`))
  assert.ok(html.includes(`<meta property="og:url" content="${config.baseUrl}/perevodchik/" />`))
  // says what it is not, and where free text is translated
  assert.ok(article().includes('Произвольное предложение страница не переведёт'))
  assert.ok(article().includes('Это чтение, а не перевод'))
  const botLinks = [...html.matchAll(/https:\/\/t\.me\/trale_bot\?start=([A-Za-z0-9_-]+)/g)].map((m) => m[1])
  assert.ok(botLinks.length >= 5)
  for (const tag of botLinks) assert.equal(tag, 'seo_translit')
  assert.equal(TRANSLATOR.ctaTag, 'seo_translit')
  assert.ok(readFileSync(join(out, 'sitemap.xml'), 'utf8').includes(`<loc>${config.baseUrl}/perevodchik/</loc>`))
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  const types = ld['@graph'].map((x) => x['@type'])
  assert.deepEqual(types, ['WebApplication', 'BreadcrumbList', 'FAQPage'])
  const faq = ld['@graph'][2].mainEntity
  assert.ok(faq.length >= 4)
  // every answer of the structured data is on the page as text
  for (const q of faq) {
    assert.ok(article().includes(q.name), q.name)
    assert.ok(article().includes(q.acceptedAnswer.text.replace(/"/g, '&quot;')), q.name)
  }
})

test('page: the phrase table is plain HTML from the dictionary, each row read by the mini-app rule', () => {
  const rows = [...article().matchAll(/<tr><td>([^<]+)<\/td><td><span lang="ka" class="f">([^<]+)<\/span> <span class="tr">([^<]+)<\/span><\/td><td class="pl">(?:<button type="button" class="play" data-a="([^"]+)"[^>]*>[\s\S]*?<\/button>)?<\/td><\/tr>/g)]
  const wanted = PHRASES.reduce((n, g) => n + g.items.length, 0)
  assert.ok(wanted >= 20 && wanted <= 40, `${wanted} phrases`)
  const known = new Map(result.dictionary.entries.map((e) => [e.ka, e]))
  const phraseRows = rows.filter(([, , ka]) => /\s|[ა-ჿ]{2,}/.test(ka) && known.has(ka))
  assert.ok(phraseRows.length >= wanted, `${phraseRows.length} rows for ${wanted} phrases`)
  for (const [, ru, ka, tr, audio] of rows) {
    assert.match(ru, /[А-Яа-яё]/)
    if (known.has(ka)) {
      assert.equal(tr, cyr(ka))
      if (audio) assert.ok(result.dictionary.entries.some((e) => e.ka === ka && e.audio === audio), `${audio} is not the recording of ${ka}`)
    }
    assert.ok(!/[A-Za-z]/.test(tr), `Latin letters in «${tr}»`)
  }
  // the unusual sounds are explained with the mini-app's own notation
  for (const sign of ['к’', 'п’', 'т’', 'ц’', 'ч’', 'гх', 'къ', 'дз', 'дж']) assert.ok(article().includes(sign), `no «${sign}» on the page`)
  for (const l of ['ყ', 'ღ', 'წ', 'ჭ']) assert.ok(article().includes(l), `no ${l} on the page`)
})

test('script: transcribes by the mini-app table and finds phrases; calls no API', () => {
  const src = script()
  assert.ok(!src.includes('/api/') && !/https?:\/\//.test(src), 'the script talks to nobody but its own slovar.json')
  assert.ok(src.includes('"/perevodchik/slovar.json"'))
  const t = client()
  for (const [ka, ru] of Object.entries(CYR_TABLE)) assert.equal(t.cyr(ka), ru)
  for (const e of result.dictionary.entries.slice(0, 300)) assert.equal(t.cyr(e.ka), cyr(e.ka))
  assert.equal(t.cyr('წყალი, ყავა!'), 'ц’къали, къава!')

  const entries = t.prepare(dict.items)
  const first = (q) => t.search(entries, q, 5)[0]
  for (const q of SEARCH_CHIPS) assert.ok(first(q), `nothing for «${q}»`)
  const thanks = result.dictionary.entries.find((e) => normRu(e.ru) === 'спасибо')
  assert.equal(first('Спасибо').ka, thanks.ka)
  assert.equal(first('спасибо!').ka, thanks.ka)
  assert.equal(first(thanks.ka).ru, thanks.ru, 'a Georgian query finds the entry too')
  // a verb is found by its dictionary gloss, a noun in another case — by its stem
  assert.ok(t.search(entries, 'идти', 10).some((e) => normRu(e.ru) === 'я иду'))
  // «воды» находит «вода» по основе; фраза с самим словом «воды» («выпейте воды» из урока A2) может стоять выше
  assert.ok(t.search(entries, 'воды', 5).some((e) => normRu(e.ru) === 'вода'))
  // one row per Georgian string, and nothing for nonsense
  const many = t.search(entries, 'хочу', 0)
  assert.equal(new Set(many.map((e) => e.bka)).size, many.length)
  // Georgian words typed in Russian letters, the way they are heard
  for (const [heard, ru] of [['мадлоба', 'спасибо'], ['диди мадлоба', 'большое спасибо'], ['гамарджоба', 'здравствуй'], ['бодиши', 'извините'], ['карги', 'хорош'], ['рогор хар', 'как дела'], ['миквархар', 'люб']])
    assert.ok(t.search(entries, heard, 5).some((e) => normRu(e.ru).includes(ru)), `${heard}: ${t.search(entries, heard, 5).map((e) => e.ru)}`)
  // a Russian word still wins over a Georgian one that sounds the same
  assert.equal(normRu(t.search(entries, 'мама', 5)[0].ru), 'мама')
  assert.equal(t.search(entries, 'синхрофазотрон', 0).length, 0)
  assert.equal(t.search(entries, '   ', 0).length, 0)
})

test('the page is linked from the home page, every hub, the footer of every page and related pages', () => {
  const landing = readFileSync(join(repo, 'src/Trale/miniapp-src/src/screens/LandingScreen.tsx'), 'utf8')
  assert.ok(landing.includes('href="/perevodchik/"'))
  const main = (path) => { const h = readFileSync(join(out, path, 'index.html'), 'utf8'); return h.slice(h.indexOf('<main>'), h.indexOf('</main>')) }
  for (const p of result.pages) {
    const h = readFileSync(join(out, p.path, 'index.html'), 'utf8')
    assert.ok(h.slice(h.indexOf('<footer')).includes('href="/perevodchik/"'), `${p.path}: no footer link`)
  }
  for (const path of ['/phrases/', '/kak-skazat/', '/words/', '/verbs/', '/grammar/', '/phrases/greetings/', '/phrases/cafe/', '/kak-skazat/spasibo/']) {
    assert.ok(main(path).includes('href="/perevodchik/"'), `${path} does not link to the translator`)
  }
  // and it links back to the sections it draws from
  for (const path of ['/phrases/', '/kak-skazat/', '/words/', '/verbs/', '/grammar/alphabet/']) assert.ok(article().includes(`href="${path}"`), `no link to ${path}`)
})
