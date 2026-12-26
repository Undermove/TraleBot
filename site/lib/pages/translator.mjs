// /perevodchik/ — «русско-грузинский переводчик русскими буквами». One page that is a tool:
//   * search in the product's own phrasebook (lib/data/dictionary.mjs → slovar.json next to the page),
//   * Georgian text → Cyrillic letters by the mini-app's table, in the browser,
//   * for everything else — a button into the bot, which does translate free text.
// The text a search engine reads (how to read the transcription, the table of everyday phrases, the
// answers) is plain HTML in the page source; the script only adds the two interactive blocks.
// data/translator.mjs holds the wording and picks phrases by their Russian side; no Georgian is typed.

import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { esc, ka, botLink, TG_ICON } from '../template.mjs'
import { cyr, CYR_TABLE } from '../data/verbs.mjs'
import { normRu } from '../data/dictionary.mjs'
import { TRANSLATOR, PHRASES, SOUNDS, FAQ, SEARCH_CHIPS, TRANSCRIBE_SAMPLES } from '../../data/translator.mjs'

const here = dirname(fileURLToPath(import.meta.url))
export const DICT_FILE = 'slovar.json'

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'

export const TRANSLATOR_CSS = `
.tool{margin:0 0 18px;padding:18px 16px;background:var(--tile);border:1.5px solid var(--ink);border-radius:16px;box-shadow:4px 4px 0 var(--ink)}
.tool h2{margin:0 0 4px;padding:0;font-size:20px}
.tool .hint{margin:0 0 12px;font-size:14px;color:var(--ink-mid)}
.tool label{display:block;font-size:13px;font-weight:700;color:var(--ink-mid);margin-bottom:6px}
.tool input[type=search],.tool textarea{display:block;width:100%;padding:12px 14px;border:1.5px solid var(--ink);border-radius:12px;background:#fff;color:var(--ink);font:inherit;font-size:17px;line-height:1.4;-webkit-appearance:none;appearance:none}
.tool textarea{min-height:92px;resize:vertical;font-family:'Noto Sans Georgian',Manrope,sans-serif}
.tool input:focus,.tool textarea:focus{outline:3px solid var(--gold);outline-offset:1px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0;padding:0;list-style:none}
.chips button{padding:6px 11px;min-height:36px;border:1.5px solid var(--edge);border-radius:999px;background:var(--cream-deep);color:var(--ink);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.chips button:hover{border-color:var(--ink)}
.tl-status{margin:12px 0 0;font-size:13px;color:var(--ink-hint)}
.tl-status:empty{display:none!important}
.results{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:10px}
.res{padding:12px 14px;border:1.5px solid var(--edge);border-radius:14px;background:#fff}
.res-ru{font-size:13px;font-weight:700;color:var(--ink-mid)}
.res-ka{font-size:24px;font-weight:800;line-height:1.3;margin-top:2px;overflow-wrap:anywhere}
.res-tr{font-size:17px;color:var(--ink-soft);overflow-wrap:anywhere}
.res-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
.mini{display:inline-flex;align-items:center;min-height:36px;padding:6px 12px;border:1.5px solid var(--ink);border-radius:10px;background:var(--tile);color:var(--ink);font:inherit;font-size:13px;font-weight:700;text-decoration:none;cursor:pointer}
.mini[hidden]{display:none}
.mini:hover{background:var(--gold-wash);color:var(--ink)}
button.play{display:inline-grid;place-items:center;width:36px;height:36px;padding:0;border:1.5px solid var(--ink);border-radius:10px;background:var(--gold);color:var(--ink);cursor:pointer;flex:none}
button.play svg{width:18px;height:18px}
button.play.on{background:var(--navy);color:var(--cream)}
button.play[hidden]{display:none}
.tl-empty{margin:12px 0 0;padding:14px;border:1.5px dashed var(--ink-mid);border-radius:14px;font-size:15px}
.tl-empty p{margin:0 0 12px}
.tl-out{min-height:64px;margin:10px 0 0;padding:12px 14px;border:1.5px dashed var(--edge);border-radius:12px;background:var(--cream-deep);font-size:19px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink-hint)}
.tl-out.filled{border-style:solid;border-color:var(--ink);background:#fff;color:var(--ink)}
.tl-out:empty::before{content:attr(data-empty);font-size:15px}
.tl-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
.tl-warn{margin:10px 0 0;font-size:14px;color:var(--ink-mid)}
.bot-line{margin:0 0 8px;padding:16px;border:1.5px dashed var(--ink-mid);border-radius:14px}
.bot-line p{margin:0 0 12px;font-size:15px}
.bot-line .tg-btn{width:100%;max-width:340px}
.tool .js-only{display:none}
.js .tool .js-only{display:block}
.js .tool ul.js-only,.js .tool .tl-row.js-only{display:flex}
.js .tool .no-js{display:none}
table.ref td.pl{width:46px;padding:8px 10px 8px 0;text-align:right}
table.ref.tl td:first-child{width:37%}
table.ref.snd td:first-child{width:26%;white-space:nowrap}
table.ref.snd td:first-child .f{letter-spacing:.12em}
table.ref.snd td:first-child .tr{letter-spacing:.06em}
table.ref.snd .smp{display:block;margin-top:6px}
.faq dt{font-weight:800;margin-top:16px}
.faq dd{margin:4px 0 0}
`

/** Finds dictionary entries by their Russian side, the way data/say.mjs finds phrases. */
function finder(entries) {
  const byRu = new Map()
  for (const e of entries) {
    for (const key of [normRu(e.ru), normRu(e.ru.replace(/\s*\([^()]*\)/g, ''))]) if (key && !byRu.has(key)) byRu.set(key, e)
  }
  return (ru) => {
    const e = byRu.get(normRu(ru))
    if (!e) throw new Error(`translator: «${ru}» is not in the product data — the page never spells Georgian itself`)
    return e
  }
}

const playCell = (e) => (e.audio ? `<td class="pl"><button type="button" class="play" data-a="${esc(e.audio)}" aria-label="Послушать" hidden>${SPEAKER}</button></td>` : '<td class="pl"></td>')

function phraseTable(items, find) {
  return `<div class="table-wrap"><table class="ref tl"><thead><tr><th>По-русски</th><th colspan="2">По-грузински и русскими буквами</th></tr></thead><tbody>${items
    .map((i) => {
      const e = find(i.ru)
      return `<tr><td>${esc(cap(i.as || e.ru))}</td><td>${ka(e.ka, 'f')} <span class="tr">${esc(cyr(e.ka))}</span></td>${playCell(e)}</tr>`
    })
    .join('')}</tbody></table></div>`
}

/** An example for a sound: the shortest single word of the dictionary with that letter, a recorded one first. */
function sampleWord(entries, letter, used) {
  const words = entries.filter((e) => e.kind !== 'verbs' && /^[ა-ჿ]+$/.test(e.ka) && e.ka.includes(letter) && !used.has(e.ka) && [...e.ka].length >= 3 && !/[(/]/.test(e.ru))
  words.sort((a, b) => (b.audio ? 1 : 0) - (a.audio ? 1 : 0) || (b.ka.startsWith(letter) ? 1 : 0) - (a.ka.startsWith(letter) ? 1 : 0) || [...a.ka].length - [...b.ka].length)
  return words[0]
}

function soundsTable(entries) {
  const used = new Set()
  const rows = SOUNDS.map((row) => {
    const letters = row.tr.flatMap((t) => Object.entries(CYR_TABLE).filter(([, v]) => v === t).map(([k]) => k))
    if (!letters.length) throw new Error(`translator: no letter is transcribed as «${row.tr.join(', ')}» in the mini-app table`)
    const sample = sampleWord(entries, letters[0], used)
    if (sample) used.add(sample.ka)
    const example = sample ? `${ka(sample.ka, 'f')} <span class="tr">${esc(cyr(sample.ka))} — ${esc(sample.ru)}</span>` : ''
    return `<tr><td>${ka(letters.join(' '), 'f')} <span class="tr">${esc(letters.map((l) => cyr(l)).join(' '))}</span></td><td>${esc(cap(row.note))}${example ? `<span class="smp">${example}</span>` : ''}</td>${sample ? playCell(sample) : '<td class="pl"></td>'}</tr>`
  })
  return `<div class="table-wrap"><table class="ref snd"><thead><tr><th>Буквы и запись</th><th colspan="2">Как звучит</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}

/**
 * @param dictionary the result of loadDictionary()
 * @param verbs the catalog as lib/data/verbs.mjs loads it (for links from verb forms to verb pages)
 * @returns the page in the common shape, plus `files` (slovar.json) and `script`/`extraCss` for the layout
 */
export function translatorPage(dictionary, { config, verbs }) {
  const T = TRANSLATOR
  const { entries } = dictionary
  const find = finder(entries)
  const total = entries.length
  const round = Math.floor(total / 100) * 100
  const fill = (s) => s.replace('{n}', String(round))
  const bot = botLink(config, T.ctaTag)
  const botButton = (label) => `<a class="tg-btn" href="${bot}" target="_blank" rel="noopener">${TG_ICON}<span>${esc(label)}</span></a>`

  // slovar.json: [ru, ka, audio|0, keys|0, index of the verb's page|-1]
  const verbPaths = []
  const verbIndex = new Map()
  const byLemma = new Map(verbs.map((v) => [v.lemma, v]))
  const items = entries.map((e) => {
    let vi = -1
    if (e.verb && byLemma.has(e.verb)) {
      const path = byLemma.get(e.verb).path
      if (!verbIndex.has(path)) { verbIndex.set(path, verbPaths.length); verbPaths.push(path) }
      vi = verbIndex.get(path)
    }
    const row = [e.ru, e.ka, e.audio || 0, e.keys || 0, vi]
    while (row.length > 2 && (row.at(-1) === 0 || row.at(-1) === -1)) row.pop()
    return row
  })
  const dictJson = JSON.stringify({ verbs: verbPaths, items })

  for (const q of SEARCH_CHIPS) find(q)
  const chips = SEARCH_CHIPS.map((q) => `<li><button type="button" data-q="${esc(q)}">${esc(q)}</button></li>`).join('')
  const samples = TRANSCRIBE_SAMPLES.map((ru) => find(ru))
  const sampleChips = samples.map((e) => `<li><button type="button" data-ka="${esc(e.ka)}" lang="ka">${esc(e.ka)}</button></li>`).join('')
  const withAudio = entries.filter((e) => e.audio).length
  const phraseCount = PHRASES.reduce((n, g) => n + g.items.length, 0)

  const body = `<article>
<div class="eyebrow">${esc(T.label)}</div>
<h1>${esc(T.h1)}</h1>
<p class="lead">${esc(fill(T.lead))}</p>

<section class="tool" id="search" aria-labelledby="search-h">
  <h2 id="search-h">Как сказать по-грузински</h2>
  <p class="hint">Поиск по разговорнику: ${total} слов и фраз из уроков TraleBot, у ${withAudio} есть озвучка.</p>
  <form id="tl-form" class="js-only" role="search" action="#search">
    <label for="tl-q">Слово по-русски, по-грузински или грузинское русскими буквами</label>
    <input type="search" id="tl-q" name="q" autocomplete="off" autocapitalize="off" enterkeyhint="search" placeholder="Например: спасибо или мадлоба" />
  </form>
  <ul class="chips js-only" aria-label="Примеры запросов">${chips}</ul>
  <p class="tl-status js-only" id="tl-status" role="status" aria-live="polite"></p>
  <ul class="results" id="tl-results"></ul>
  <button type="button" class="mini" id="tl-more" hidden>Показать ещё</button>
  <div class="tl-empty" id="tl-empty" hidden>
    <p>В разговорнике такого нет. Попробуй одно слово или другую форму — или напиши боту: он переведёт любое слово или короткую фразу и пришлёт чтение русскими буквами.</p>
    ${botButton('Перевести в Telegram')}
  </div>
  <p class="hint no-js" style="margin:0">Поиск работает с включённым JavaScript. <a href="#phrases">Таблица частых фраз</a> ниже читается и без него.</p>
</section>

<section class="tool" id="translit" aria-labelledby="translit-h">
  <h2 id="translit-h">Грузинский текст русскими буквами</h2>
  <p class="hint">Вставь грузинский текст — запишем его русскими буквами. Это чтение, а не перевод.</p>
  <div class="js-only">
    <label for="tl-ka">Текст по-грузински</label>
    <textarea id="tl-ka" lang="ka" spellcheck="false" autocomplete="off" placeholder="${esc(samples[0].ka)}"></textarea>
  </div>
  <ul class="chips js-only" aria-label="Примеры текста">${sampleChips}</ul>
  <div class="tl-out js-only" id="tl-out" role="status" aria-live="polite" data-empty="Здесь появится чтение русскими буквами"></div>
  <p class="tl-warn" id="tl-hint" hidden>Здесь нужен текст грузинскими буквами. Русское слово ищи в поле выше.</p>
  <div class="tl-row js-only"><button type="button" class="mini" id="tl-copy" hidden>Скопировать</button></div>
  <p class="hint no-js" style="margin:0">Поле работает с включённым JavaScript. Как читается каждая буква — в таблице <a href="#read">ниже</a> и в <a href="/grammar/alphabet/">алфавите</a>.</p>
</section>

<div class="bot-line" id="bot">
  <p><b>Нужен перевод своего текста?</b> Любое слово или короткую фразу переведёт бот: напиши ему в Telegram по-русски или по-грузински — он ответит переводом и чтением русскими буквами.</p>
  ${botButton('Перевести в Telegram')}
</div>

<h2 id="read">Как читать транскрипцию</h2>
<p>В грузинском письме каждая буква — один звук, и слово читается так, как написано. Заглавных букв нет. Поэтому русскими буквами грузинский текст записывается буква за буквой: большинство звуков совпадает с русскими, непривычных — несколько.</p>
${soundsTable(entries)}
<p>Все 33 буквы с примерами — на странице <a href="/grammar/alphabet/">грузинского алфавита</a>.</p>

<h2 id="phrases">Частые фразы по-грузински русскими буквами</h2>
<p>${phraseCount} фраз, которые нужны в первый же день. Вторая строка — как читать.</p>
${PHRASES.map((g) => `<h3>${esc(g.h3)}</h3>\n${phraseTable(g.items, find)}`).join('\n')}
<p>Больше фраз по темам — в <a href="/phrases/">разговорнике</a>, по одной с разбором — в разделе <a href="/kak-skazat/">«Как сказать»</a>, числа и дни недели — в <a href="/words/">словах</a>, спряжение — в <a href="/verbs/">глаголах</a>.</p>

<h2 id="faq">Вопросы</h2>
<dl class="faq">
${FAQ.map((f) => `<dt>${esc(f.q)}</dt><dd>${esc(fill(f.a))}</dd>`).join('\n')}
</dl>
<p class="sources">Слова, фразы и озвучка — из уроков TraleBot. Транскрипция — та же, что в мини-аппе.</p>
<template id="tl-icon">${SPEAKER}</template>
</article>`

  const script = readFileSync(join(here, 'translator.client.js'), 'utf8')
    .replace('/*CYR*/{}/*END*/', JSON.stringify(CYR_TABLE))
    .replace("/*DICT_URL*/''/*END*/", JSON.stringify(T.path + DICT_FILE))
  if (script.includes('/*CYR*/') || script.includes('/*DICT_URL*/')) throw new Error('translator: the client script lost its placeholders')
  if (script.includes('</script')) throw new Error('translator: the client script cannot be inlined')

  const url = config.baseUrl + T.path
  return {
    section: T.section,
    slug: 'index',
    path: T.path,
    title: T.title,
    h1: T.h1,
    card: T.card,
    description: fill(T.description),
    hub: true,
    tool: true,
    hubParts: [],
    body,
    count: total,
    dictionary: { total, withAudio, phraseCount },
    crumbs: [{ title: 'Главная', path: '/' }, { title: T.label, path: T.path }],
    ctaTag: T.ctaTag,
    cta: T.cta,
    relatedPaths: T.related,
    updated: T.updated,
    files: [{ name: DICT_FILE, content: dictJson }],
    script,
    extraCss: TRANSLATOR_CSS,
    mainLd: {
      '@type': 'WebApplication',
      name: T.h1,
      description: fill(T.description),
      url,
      inLanguage: config.language,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      about: { '@type': 'Language', name: 'Georgian', alternateName: 'ka' },
      publisher: { '@type': 'Organization', name: config.siteName, url: config.baseUrl }
    },
    ld: [
      {
        '@type': 'FAQPage',
        mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: fill(f.a) } }))
      }
    ],
    sitemap: { changefreq: 'monthly', priority: '0.8' }
  }
}
