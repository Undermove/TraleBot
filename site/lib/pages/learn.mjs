// The English pages /learn/, /learn/<language>/ and /learn/thanks/ (definitions in data/learn.mjs).
// Their own layout: English chrome, no Russian navigation, and a form instead of the Telegram button —
// the people these pages are for cannot use the Russian mini-app.

import { esc } from '../template.mjs'
import { layout, form } from '../en-layout.mjs'
import { LANGUAGES, NOT_BUILT_LEAD } from '../../data/learn.mjs'

function languagePage(config, language) {
  const path = `/learn/${language.key}/`
  const others = LANGUAGES.filter((l) => l.key !== language.key)
  const lead = language.lead || NOT_BUILT_LEAD(language.name)
  const russian = language.live
    ? `<p class="ru-note">Do you read Russian? The Russian version is open today: <a href="https://t.me/${config.botUsername}?start=learn_${language.key}_ru" rel="noopener">start in Telegram</a>.</p>`
    : ''
  const body = `<article>
  <div class="eyebrow">${language.live ? 'English version · coming' : 'Not built yet · waitlist'}</div>
  <h1>${esc(language.title)}</h1>
  <p class="lead">${esc(lead)}</p>
  <ul class="feat">${language.features.map((f) => `<li><b>${esc(f.t)}</b><span>${esc(f.d)}</span></li>`).join('')}</ul>
</article>
${form(language)}
${russian}
${language.live ? '<p class="ru-note">Start today: <a href="/en/georgian-alphabet/">learn the 33 Georgian letters</a> with a free trainer in English.</p>' : ''}
<section class="related"><h2>Other languages</h2><ul class="cards">${others
    .map((l) => `<li><a href="/learn/${l.key}/"><div class="t">${esc(l.name)}</div><div class="d">${l.live ? 'Taught today in Russian. English version: waitlist.' : 'Not built yet. Join the waitlist.'}</div></a></li>`)
    .join('')}</ul></section>`
  return {
    path,
    language: language.key,
    html: layout({
      config,
      title: `${language.title} — ${config.siteName}`,
      description: language.description,
      path,
      robots: 'index, follow',
      body,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: language.title,
        description: language.description,
        inLanguage: 'en',
        url: config.baseUrl + path,
        about: { '@type': 'Language', name: language.name }
      }
    }),
    sitemap: { changefreq: 'monthly', priority: '0.6' }
  }
}

function hubPage(config) {
  const path = '/learn/'
  const title = 'Learn a language in a few minutes a day'
  const description = 'TraleBot teaches Georgian in short daily sessions. Armenian, Azerbaijani, Kazakh and Uzbek may follow: join the waitlist of the language you want.'
  const body = `<article>
  <div class="eyebrow">TraleBot</div>
  <h1>${esc(title)}</h1>
  <p class="lead">We teach Georgian today, in Russian, inside Telegram. An English version is on its way, and other languages may follow. Each one has a waitlist: it is how we decide what to build next.</p>
</article>
<section class="related"><h2>Languages</h2><ul class="cards">${LANGUAGES.map(
    (l) => `<li><a href="/learn/${l.key}/"><div class="t">${esc(l.name)}</div><div class="d">${l.live ? 'Taught today in Russian. English version: waitlist.' : 'Not built yet. Join the waitlist.'}</div></a></li>`
  ).join('')}</ul></section>`
  return {
    path,
    html: layout({ config, title: `${title} — ${config.siteName}`, description, path, robots: 'index, follow', body }),
    sitemap: { changefreq: 'monthly', priority: '0.5' }
  }
}

function thanksPage(config) {
  const path = '/learn/thanks/'
  const body = `<article>
  <div class="eyebrow">TraleBot</div>
  <h1>You are on the list</h1>
  <p class="lead">Thank you. We will write to you once: when the course opens, or when we decide not to build it. Nothing else will come to your address.</p>
  <p><a href="/learn/">← All languages</a></p>
</article>`
  return {
    path,
    html: layout({ config, title: `You are on the list — ${config.siteName}`, description: 'You joined the waitlist.', path, robots: 'noindex, nofollow', body }),
    draft: true
  }
}

/** Every page of the /learn/ section, ready to write: { path, html, sitemap?, draft? }. */
export function learnPages(config, updated = '') {
  return [hubPage(config), ...LANGUAGES.map((l) => languagePage(config, l)), thanksPage(config)].map((p) => ({ ...p, section: 'learn', updated }))
}
