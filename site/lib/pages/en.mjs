// /en/* — the English pages. content-en/<path>.md becomes /en/<path>/, content-en/_index.md is /en/ itself.
// A text may hold {{widget}} lines: the tables, the trainer and the converter are built here from data, so
// no letter table is typed by hand. Tables are plain HTML; the scripts only add the interactive blocks.

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { esc, ka, botLink, renderCards } from '../template.mjs'
import { parseFrontmatter } from '../frontmatter.mjs'
import { layout, form } from '../en-layout.mjs'
import { loadAlphabet, LETTERS, LATIN, latin, asomtavruli, nuskhuri } from '../data/alphabet.mjs'
import { SOUNDS, MEANING, READING, CONFUSED } from '../../data/en/alphabet.mjs'
import { LANGUAGES } from '../../data/learn.mjs'
import './georgian-layout.js'

const G = globalThis.GeoLayout
const here = dirname(fileURLToPath(import.meta.url))
const GEORGIAN = LANGUAGES.find((l) => l.key === 'georgian')
const WAITLIST_TEXT = 'TraleBot takes you from the first letter to B2 in short daily games. The course is in Russian for now. Leave your email, and we will write to you once, when the English version opens.'
const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'

const EN_CSS = `
html:not(.js) .js-only{display:none!important}
button.play{display:inline-grid;place-items:center;width:44px;height:44px;padding:0;border:1.5px solid var(--ink);border-radius:12px;background:var(--gold);color:var(--ink);cursor:pointer;flex:none}
button.play svg{width:20px;height:20px}
button.play.on{background:var(--navy);color:var(--cream)}
article table{min-width:0}
table.abc td{vertical-align:middle;padding:9px 10px}
table.abc .big{display:block;font-size:30px;line-height:1.15;font-weight:700}
table.abc small{display:block;color:var(--ink-mid);font-size:13px;line-height:1.35}
table.abc .lat{font-weight:800;font-size:18px}
table.abc .w{display:flex;align-items:center;justify-content:space-between;gap:8px}
table.old td{font-size:22px;padding:6px 12px}
table.old{min-width:0}
.game{margin:0 0 12px;padding:16px;background:var(--tile);border:1.5px solid var(--ink);border-radius:18px;box-shadow:4px 4px 0 var(--ink)}
.lamps{display:grid;grid-template-columns:repeat(11,1fr);gap:4px;margin:0 0 6px;padding:0;list-style:none}
.lamps li{display:grid;place-items:center;height:28px;border-radius:7px;background:var(--cream-deep);color:#B9AA8B;font-size:16px;font-weight:700;line-height:1;transition:background .25s,color .25s}
.lamps li.seen{background:var(--gold-wash);color:var(--ink-mid)}
.lamps li.lit{background:var(--gold);color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
.game-top{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px;font-size:13px;font-weight:700;color:var(--ink-mid)}
.game-top button{border:0;background:none;font:inherit;color:var(--navy);cursor:pointer;min-height:44px;padding:0 2px}
.stage{display:flex;flex-direction:column;min-height:484px;text-align:center}
.stage h2,.stage .ask{margin:4px 0 8px;padding:0;font-size:19px;line-height:1.25;font-weight:800;letter-spacing:-.01em}
.stage p{margin:0 0 8px}
.stage .glyph{width:180px;height:206px;margin:0 auto;display:block}
.stage .prompt{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:120px}
.stage .huge{font-size:92px;line-height:1.1;font-weight:700}
.stage .word{font-size:40px;line-height:1.25;font-weight:800}
.stage .sound{font-size:44px;line-height:1.1;font-weight:800}
.stage .hint{color:var(--ink-soft);font-size:15px;line-height:1.4;max-width:34ch}
.stage .row{display:flex;align-items:center;justify-content:center;gap:12px;text-align:left}
.opts4{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.opts4.one{grid-template-columns:1fr}
.opts4 button{min-height:60px;padding:8px 10px;border:1.5px solid var(--ink);border-radius:14px;background:#fff;color:var(--ink);font:inherit;font-weight:800;font-size:18px;line-height:1.25;cursor:pointer;box-shadow:2px 2px 0 var(--ink)}
.opts4.one button{min-height:50px}
.opts4 button.l{font-size:34px}
.opts4 button:disabled{cursor:default;box-shadow:none;opacity:.5}
.opts4 button.ok{background:#CFE8C9;opacity:1}
.opts4 button.no{background:#F7CDD3;opacity:1}
.say-back{min-height:48px;margin:10px 0 0!important;font-size:15px;line-height:1.4}
.go{width:100%;cursor:pointer;font-family:inherit;margin-top:auto}
.stage .quiet{border:0;background:none;color:var(--navy);font:inherit;font-size:14px;font-weight:700;min-height:44px;cursor:pointer}
@keyframes en-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.glyph .pen{stroke-dasharray:1 2;stroke-dashoffset:1;animation:en-draw .9s ease-in-out forwards}
@media (prefers-reduced-motion:reduce){.glyph .pen{animation:none;stroke-dashoffset:0}}
.conv textarea{display:block;width:100%;min-height:84px;padding:12px 14px;border:1.5px solid var(--ink);border-radius:12px;background:#fff;color:var(--ink);font:inherit;font-size:18px;resize:vertical}
.conv label{display:block;font-weight:800;font-size:14px;margin-bottom:6px}
.conv output{display:block;min-height:52px;margin-top:10px;padding:12px 14px;border-radius:12px;background:var(--cream-deep);font-size:19px;font-weight:700;white-space:pre-wrap;overflow-wrap:anywhere}
.conv .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.conv .chips button{min-height:44px;padding:6px 14px;border:1.5px solid var(--edge);border-radius:999px;background:var(--tile);font:inherit;font-weight:600;color:var(--ink);cursor:pointer}
.start-link{margin:4px 0 24px}
.kb textarea{display:block;width:100%;min-height:120px;padding:12px 14px;border:1.5px solid var(--ink);border-radius:12px;background:#fff;color:var(--ink);font:inherit;font-size:24px;line-height:1.4;resize:vertical}
.kb label{display:block;font-weight:800;font-size:14px;margin-bottom:6px}
.kb .now{display:flex;align-items:center;gap:14px;min-height:64px;margin:8px 0;font-size:15px;line-height:1.35;color:var(--ink-mid)}
.kb .now b{min-width:44px;font-size:42px;line-height:1;text-align:center;color:var(--ink)}
.kb .r{display:flex;justify-content:center;gap:4px;margin-bottom:5px}
.kb .r button{position:relative;flex:1 1 0;min-width:0;max-width:56px;height:50px;padding:0;border:1.5px solid var(--ink);border-radius:9px;background:#fff;color:var(--ink);font:inherit;font-size:21px;font-weight:700;line-height:1;cursor:pointer}
.kb .r button.wide{flex-grow:1.7;max-width:96px;font-size:14px}
.kb .r button.space{flex-grow:6;max-width:300px;font-size:14px}
.kb .r button.hit{background:var(--gold)}
.kb .r button[aria-pressed=true]{background:var(--ink);color:var(--cream)}
.kb .r small,.kb .r i{position:absolute;top:3px;font-size:10px;font-style:normal;font-weight:600;color:var(--ink-hint)}
.kb .r small{left:4px}
.kb .r i{right:3px;font-size:12px;color:var(--navy)}
.kb #kb-copy{width:100%;margin-top:8px;font-family:inherit;cursor:pointer}
@media (max-width:640px){.kb{padding:14px 10px}.kb .r{gap:3px}.kb .r small{display:none}.kb .r i{top:3px;right:0;left:0;font-size:11px}.kb .r button{font-size:19px}.kb .r button.wide,.kb .r button.space{font-size:12px}.kb .r button[data-k] span{position:relative;top:6px}}
@media (max-width:640px){.abc td:nth-child(2){width:36%}.top-nav{gap:16px}}
`

const play = (url, word) => `<button type="button" class="play js-only" data-a="${url}" aria-label="Listen to ${esc(word)}">${SPEAKER}</button>`

function letterTable({ audio, intros }) {
  const word = new Map(intros.map((i) => [i.letter, i.word]))
  const rows = LETTERS.map((l) => {
    const w = word.get(l)
    return `<tr><td>${ka(l, 'big')}<small>${esc(latin(SOUNDS[l].name))}</small></td><td><span class="lat">${esc(LATIN[l])}</span><small>${esc(SOUNDS[l].like)}</small></td><td><div class="w"><span>${ka(w, 'f')}<small>${esc(latin(w))} · ${esc(MEANING[w])}</small></span>${play(audio[w], latin(w))}</div></td></tr>`
  }).join('')
  return `<div class="table-wrap"><table class="abc"><thead><tr><th>Letter</th><th>Sound</th><th>Word</th></tr></thead><tbody>${rows}</tbody></table></div>`
}

function scriptsTable() {
  const rows = LETTERS.map((l) => `<tr><td>${ka(l)}</td><td>${ka(nuskhuri(l))}</td><td>${ka(asomtavruli(l))}</td><td>${esc(LATIN[l])}</td></tr>`).join('')
  return `<details><summary>See all 33 letters in the three scripts</summary><div class="in"><div class="table-wrap"><table class="old"><thead><tr><th>Mkhedruli</th><th>Nuskhuri</th><th>Asomtavruli</th><th>Latin</th></tr></thead><tbody>${rows}</tbody></table></div></div></details>`
}

const TRAINER = `<section class="game" id="trainer" aria-label="Alphabet trainer">
  <ul class="lamps" id="lamps" aria-hidden="true">${LETTERS.map((l) => `<li lang="ka">${l}</li>`).join('')}</ul>
  <div class="game-top"><span id="score">33 letters to light up</span><button type="button" id="sound" class="js-only" aria-pressed="true">Sound: on</button></div>
  <div class="stage" id="stage"><div class="prompt"><span class="huge" lang="ka">ა ბ გ</span><h2>Light up all 33 letters</h2><p class="hint">Meet a letter, hear a word, then pick the letter out. Two right answers in a row light its lamp. After a few letters you read real words.</p></div>
  <button type="button" class="tg-btn go js-only" id="begin">Start</button><noscript><p>The trainer needs JavaScript. The table below works without it.</p></noscript></div>
</section>
<p class="start-link"><a href="#letters">Skip to the table of letters</a></p>`

const CONVERTER = `<div class="game conv js-only"><label for="conv-in">Georgian text</label><textarea id="conv-in" lang="ka" maxlength="2000" spellcheck="false">საქართველო</textarea><output id="conv-out" for="conv-in" aria-live="polite">sakartvelo</output><div class="chips">${['გამარჯობა', 'მადლობა', 'ხაჭაპური', 'ღვინო'].map((w) => `<button type="button" lang="ka">${w}</button>`).join('')}</div></div>
<noscript><p>The converter needs JavaScript. Use the table of letters above instead.</p></noscript>`

const key = (k) => `<button type="button" data-k="${k}"><span lang="ka">${G.KEYS[k]}</span><small aria-hidden="true">${k}</small>${G.KEYS[k.toUpperCase()] ? `<i aria-hidden="true" lang="ka">${G.KEYS[k.toUpperCase()]}</i>` : ''}</button>`
const KEYBOARD = `<section class="game kb js-only" aria-label="Georgian keyboard"><label for="kb-pad">Type here</label><textarea id="kb-pad" lang="ka" maxlength="5000" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" placeholder="gamarjoba"></textarea>
<div class="now"><b id="kb-big" lang="ka">ა</b><span id="kb-about">Type gamarjoba and get გამარჯობა, “hello”.</span></div>
<div id="kb-keys">${G.ROWS.map((r, i) => `<div class="r">${i === 2 ? '<button type="button" class="wide" id="kb-shift" aria-pressed="false">Shift</button>' : ''}${[...r].map(key).join('')}${i === 2 ? '<button type="button" class="wide" data-act="back" aria-label="Delete">Del</button>' : ''}</div>`).join('')}<div class="r"><button type="button" class="space" data-act="space">Space</button></div></div>
<button type="button" class="tg-btn" id="kb-copy">Copy text</button></section>
<noscript><p>The keyboard needs JavaScript. The table below works without it.</p></noscript>`

function keysTable() {
  const rows = LETTERS.map((l) => `<tr><td>${ka(l)}</td><td>${esc(LATIN[l])}</td><td>${G.waysTo(l).map((w) => `<b>${esc(w)}</b>`).join(' or ')}</td></tr>`).join('')
  return `<details><summary>See the key for each of the 33 letters</summary><div class="in"><div class="table-wrap"><table class="old"><thead><tr><th>Letter</th><th>Sound</th><th>Keys</th></tr></thead><tbody>${rows}</tbody></table></div></div></details>`
}

const inline = (file) => readFileSync(join(here, file), 'utf8')
/** The extension's links carry ?src=ext_…: the waitlist should know the person came from there. */
const FROM_EXTENSION = `;(function () { if (typeof location === 'undefined') return; var m = /[?&]src=(ext_[a-z]+)(&|$)/.exec(location.search), f = document.querySelector('#join [name=src]'); if (m && f) f.value = m[1] })()`

/** What the trainer's script needs, and the outlines with strokes in a file of their own: 45 KB that load after the page. */
function trainerAssets(alphabet) {
  const data = {
    order: alphabet.intros.map((i) => i.letter),
    alphabet: LETTERS,
    letters: Object.fromEntries(alphabet.intros.map((i) => [i.letter, { lat: LATIN[i.letter], like: SOUNDS[i.letter].like, name: latin(SOUNDS[i.letter].name), word: i.word, mix: CONFUSED[i.letter] || '' }])),
    words: Object.fromEntries(Object.keys(MEANING).map((w) => [w, { lat: latin(w), en: MEANING[w], a: alphabet.audio[w] }])),
    reading: READING
  }
  const script = readFileSync(join(here, 'alphabet.client.js'), 'utf8').replace('/*DATA*/null', JSON.stringify(data)).replace('/*SPEAKER*/', SPEAKER)
  return { script, files: [{ name: 'strokes.json', content: JSON.stringify(Object.fromEntries(LETTERS.map((l) => [l, { d: alphabet.glyphs[l], s: alphabet.strokes[l] }]))) }] }
}

function readPages(dir) {
  const files = []
  const walk = (d) => { for (const f of readdirSync(d).sort()) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.md')) files.push(p) } }
  walk(dir)
  return files.map((file) => {
    const { data, body } = parseFrontmatter(readFileSync(file, 'utf8'))
    for (const k of ['title', 'description', 'tag', 'updated']) if (!data[k]) throw new Error(`${file}: front matter is missing "${k}"`)
    const rel = relative(dir, file).replace(/\\/g, '/').replace(/\.md$/, '').replace(/(^|\/)_index$/, '')
    return { ...data, md: body, hub: rel === '', path: rel ? `/en/${rel}/` : '/en/' }
  })
}

/** Every page of /en/, ready to write: { path, html, files?, sitemap, … }. */
export function englishPages(config, { contentDir, repoRoot, renderMarkdown }) {
  const alphabet = loadAlphabet(repoRoot)
  const all = readPages(contentDir)
  const widgets = {
    trainer: () => TRAINER,
    letters: () => `<div id="letters">${letterTable(alphabet)}</div>`,
    scripts: scriptsTable,
    converter: () => CONVERTER,
    keyboard: () => KEYBOARD,
    'keys-table': keysTable,
    'alphabet-button': () => '<p><a class="tg-btn" href="/en/georgian-alphabet/">Learn the 33 letters</a></p>'
  }
  const card = (p) => ({ path: p.path, title: p.card || p.h1 || p.title, description: p.description })
  return all.map((p) => {
    const used = new Set()
    const text = renderMarkdown(p.md).replace(/<p>\{\{([a-z-]+)\}\}<\/p>/g, (_, name) => {
      if (!widgets[name]) throw new Error(`${p.path}: no widget "${name}"`)
      used.add(name)
      return widgets[name]()
    })
    const assets = used.has('trainer') ? trainerAssets(alphabet) : used.has('keyboard') ? { script: inline('georgian-layout.js') + inline('keyboard.client.js') } : {}
    if (assets.script) assets.script += '\n' + FROM_EXTENSION
    const alternates = p.translates ? [{ lang: 'ru', path: p.translates }, { lang: 'en', path: p.path }] : undefined
    const others = all.filter((o) => o !== p && !o.hub).sort((a, b) => (a.order ?? 1000) - (b.order ?? 1000)).map(card)
    const cards = [...others, ...(p.hub ? [{ path: '/learn/georgian/', title: 'The TraleBot course', description: 'Short daily games, from the first letter to B2. In Russian today; join the waitlist for English.' }] : [])]
    const h1 = p.h1 || p.title
    const crumbs = [{ name: 'Learn Georgian', path: '/en/' }, ...(p.hub ? [] : [{ name: p.label || h1, path: p.path }])]
    const body = `${p.hub ? '' : `<nav class="crumbs" aria-label="Breadcrumbs"><ol><li><a href="/en/">Learn Georgian</a></li><li aria-current="page">${esc(p.label || h1)}</li></ol></nav>`}
<article>
  <h1>${esc(h1)}</h1>
  ${p.hub ? '' : `<p class="lead">${esc(p.lead || p.description)}</p>`}
${text}
</article>
${p.hub ? `<section class="related"><h2>Start here</h2>${renderCards(cards)}</section>` : ''}
${form(GEORGIAN, { src: p.tag, heading: p.join || 'Get the English course', text: WAITLIST_TEXT })}
<p class="ru-note">Do you read Russian? The full course is open today: <a href="${botLink(config, p.tag)}" rel="noopener">start in Telegram</a>.</p>
${p.hub ? '' : `<section class="related"><h2>Read next</h2>${renderCards(cards)}</section>`}`
    return {
      path: p.path, section: 'en', slug: p.path, title: p.title, description: p.description, ctaTag: p.tag, updated: String(p.updated), translates: p.translates, alternates, hub: p.hub,
      files: assets.files,
      html: layout({
        config, title: `${p.title} | ${config.siteName}`, description: p.description, path: p.path, robots: 'index, follow', body, alternates,
        ogType: p.hub ? 'website' : 'article', ogImage: config.ogImageEn, extraCss: EN_CSS, script: assets.script,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': p.hub ? 'CollectionPage' : 'Article', ...(p.hub ? { name: h1 } : { headline: h1, dateModified: String(p.updated), author: { '@type': 'Person', name: config.author }, publisher: { '@type': 'Organization', name: config.siteName, url: config.baseUrl } }), description: p.description, inLanguage: 'en', url: config.baseUrl + p.path, about: { '@type': 'Language', name: 'Georgian', alternateName: 'ka' } },
            { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: config.baseUrl + c.path })) }
          ]
        }
      }),
      sitemap: { changefreq: 'monthly', priority: p.hub ? '0.8' : '0.9' }
    }
  })
}
