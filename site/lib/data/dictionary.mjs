// The phrasebook behind /perevodchik/: every Russian–Georgian pair the product already has, collected
// by script. Nothing is typed here by hand and nothing is derived: a Georgian string is taken from a
// source file as it stands (test/translator.test.mjs finds each one in the file it names).
//
// Sources, in the order of priority (the first one to bring a pair wins, later duplicates are dropped):
//   1. «Знакомство» story — miniapp-src/src/intro/story.json (phrases), with recordings from intro/audio.ts
//   2. lesson theory — MiniAppContentProvider.cs: List("ka — ru") items and Example("ka", "ru") sentences
//   3. lesson lexicons — Lessons/**/questions*.json: {lemma, ru} objects and "ka — ru" strings
//   4. site/data/phrasebook-kept.json — pairs and recordings of the modules taken out of the course
//   5. greeting cards of the mini-app — Lessons/Treasures/treasures.json — and site/data/open-phrases.json
//   6. verb catalog — Verbs/verbs.json: present forms that carry a plain-Russian meaning («я иду»)
// Recordings: intro/audio.ts (phrase id → file), audio questions of the lessons (transcript → audio_url),
// numbers 1–99 (public/audio/numbers/n/<n>.m4a). A recording is attached only when the file is in the repo.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { splitPair } from './theory.mjs'

/** Where the dictionary reads from besides DATA_FILES of build.mjs, relative to the repository root. */
export const DICTIONARY_FILES = {
  story: 'src/Trale/miniapp-src/src/intro/story.json',
  introAudio: 'src/Trale/miniapp-src/src/intro/audio.ts',
  audioDir: 'src/Trale/miniapp-src/public',
  kept: 'site/data/phrasebook-kept.json',
  open: 'site/data/open-phrases.json'
}

const GEORGIAN = /[ა-ჿ]/
/** A Georgian word or sentence and nothing else: letters, spaces and sentence punctuation. */
const PURE_KA = /^[ა-ჿ][ა-ჿ\s,.!?…:;«»„“"'()—–-]*$/
/** Grammar labels of the lessons: such pairs are lesson material, not something a traveller looks up. */
const GRAMMAR_RU = /падеж|дат\.|эрг\.|им\.|род\.|именит|дательн|родительн|эргатив|творит|звательн|обстоят|наклонен|аорист|имперфект|оптатив|конъюнктив|перфект|масдар|преверб|версия|суффикс|основа|корень|\bл\.|ед\. ?ч|мн\. ?ч/i

/** Lesson authors sometimes add a Latin reading in brackets — «არ მესმის (ar mes-mis)». */
const cleanKa = (s) => String(s).replace(/\s*\([^)Ⴀ-ჿ]*[A-Za-z][^)Ⴀ-ჿ]*\)/g, '').replace(/^—\s*/, '').trim()
/** Theory examples carry a word-by-word gloss — «Как дела? (როგორ — как, …)» — and dialogue dashes. */
const cleanRu = (s) => String(s).replace(/\s*\([^()]*[Ⴀ-ჿ→][^()]*\)/g, '').replace(/\s*\([^()]+ — .*$/, '').replace(/^—\s*/, '').replace(/\s+/g, ' ').trim()

/** What two spellings of the same thing share: case, final punctuation and quotes do not matter. */
export const bareKa = (s) => s.replace(/[—–.!?,…«»„“"':;()]/g, ' ').replace(/\s+/g, ' ').trim()
export const normRu = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[—–.!?,…«»"':;()/]/g, ' ').replace(/\s+/g, ' ').trim()

function usable(ka, ru) {
  if (!ka || !ru) return false
  if (!PURE_KA.test(ka)) return false // schemes with arrows, suffixes («-ში»), mixed script
  if (/[Ⴀ-ჿ]-|-[Ⴀ-ჿ]/.test(ka)) return false // hyphenated morphemes
  if (GEORGIAN.test(ru) || /[A-Za-z]/.test(ru)) return false // glosses, Latin readings
  if (!/[А-Яа-яЁё0-9]/.test(ru)) return false
  if (GRAMMAR_RU.test(ru)) return false
  if (/^(пн|вт|ср|чт|пт|сб|вс)$/i.test(ru)) return false // calendar abbreviations
  if ([...bareKa(ka)].length < 2) return false // single letters belong to the alphabet page
  if (ka.length > 90 || ru.length > 110) return false
  return true
}

function walk(dir) {
  return readdirSync(dir).sort().flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]))
}

/** transcript → audio_url from the lessons' audio questions; only files that exist. */
function lessonAudio(repoRoot, lessonsRel) {
  const out = new Map()
  for (const file of walk(join(repoRoot, lessonsRel))) {
    if (!/questions\d*\.json$/.test(file)) continue
    const j = JSON.parse(readFileSync(file, 'utf8'))
    for (const q of j.questions || []) {
      if (!q.audio_url || !q.transcript) continue
      if (!existsSync(join(repoRoot, DICTIONARY_FILES.audioDir, q.audio_url))) continue
      const key = bareKa(q.transcript)
      if (!out.has(key)) out.set(key, q.audio_url)
    }
  }
  return out
}

/** phrase id → file from intro/audio.ts (INTRO_AUDIO only), read as text. */
function introAudio(repoRoot) {
  const src = readFileSync(join(repoRoot, DICTIONARY_FILES.introAudio), 'utf8')
  const start = src.indexOf('export const INTRO_AUDIO')
  const block = src.slice(start, src.indexOf('\n}', start))
  const out = new Map()
  for (const m of block.matchAll(/^\s*([A-Za-z0-9_]+):\s*'(\/audio\/[^']+)'/gm)) {
    if (existsSync(join(repoRoot, DICTIONARY_FILES.audioDir, m[2]))) out.set(m[1], m[2])
  }
  return out
}

/**
 * @returns {{ entries: { ru: string, ka: string, audio?: string, keys?: string, verb?: string, src: string, kind: string }[], stats: Record<string, number> }}
 *   ru — the Russian side as the source has it; ka — the Georgian string of the source;
 *   keys — extra Russian words the entry is found by (a verb's dictionary gloss: «идти» finds «я иду»);
 *   verb — Georgian dictionary form of the verb the entry belongs to (for a link to its page);
 *   src — the file the Georgian was read from, relative to the repository root.
 */
export function loadDictionary(repoRoot, dataFiles, { theory, verbs }) {
  const entries = []
  const seen = new Map()
  const stats = {}
  const audioByKa = lessonAudio(repoRoot, dataFiles.lessons)
  const audioByPhrase = introAudio(repoRoot)
  const kept = JSON.parse(readFileSync(join(repoRoot, DICTIONARY_FILES.kept), 'utf8'))
  for (const a of kept.audio) {
    if (!audioByKa.has(bareKa(a.ka)) && existsSync(join(repoRoot, DICTIONARY_FILES.audioDir, a.file))) audioByKa.set(bareKa(a.ka), a.file)
  }

  const add = (kind, src, kaRaw, ruRaw, extra = {}) => {
    const ka = cleanKa(kaRaw)
    const ru = cleanRu(ruRaw)
    if (!usable(ka, ru)) return
    // «хочу», «хочу (мне хочется)» and «хочу (3 класс)» for the same word are one entry: the first wins.
    const keys = [normRu(ru), normRu(ru.replace(/\s*\([^()]*\)/g, ''))].filter(Boolean).map((k) => `${bareKa(ka)}|${k}`)
    const twin = keys.map((k) => seen.get(k)).find(Boolean)
    if (twin) {
      // the same word met again: the first entry stays, but takes over what only the later one knows
      // (a lesson's «я иду» and the verb catalog's «я иду» with its gloss «идти» and verb page are one entry)
      if (extra.keys && !twin.keys) twin.keys = extra.keys
      if (extra.verb && !twin.verb) twin.verb = extra.verb
      return
    }
    const audio = extra.audio || audioByKa.get(bareKa(ka))
    const entry = { ru, ka, ...(audio ? { audio } : {}), ...(extra.keys ? { keys: extra.keys } : {}), ...(extra.verb ? { verb: extra.verb } : {}), src, kind }
    for (const k of keys) seen.set(k, entry)
    entries.push(entry)
    stats[kind] = (stats[kind] || 0) + 1
  }

  // 1. the «Знакомство» story
  const story = JSON.parse(readFileSync(join(repoRoot, DICTIONARY_FILES.story), 'utf8'))
  for (const [id, p] of Object.entries(story.phrases || {})) add('story', DICTIONARY_FILES.story, p.geo, p.ru, { audio: audioByPhrase.get(id) })

  // 2. lesson theory
  for (const m of Object.values(theory))
    for (const l of m.lessons)
      for (const b of l.blocks) {
        if (b.type === 'list') for (const i of b.items) { if (i.ka) add('theory', dataFiles.theory, i.ka, i.ru) }
        else if (b.type === 'example') add('theory', dataFiles.theory, b.ka, b.ru)
      }

  // 3. lesson lexicons (re-read here to know the file of every pair)
  for (const file of walk(join(repoRoot, dataFiles.lessons))) {
    if (!/questions\d*\.json$/.test(file)) continue
    const rel = file.slice(repoRoot.length).replace(/^[\\/]/, '').replace(/\\/g, '/')
    const j = JSON.parse(readFileSync(file, 'utf8'))
    for (const e of j.lexicon || []) {
      if (typeof e === 'string') { const p = splitPair(e); if (p.ka) add('lessons', rel, p.ka, p.ru) }
      else if (e?.lemma && e?.ru) {
        // Numbers come as digits — «ერთი / 1»: found by the digits, read by the recording of that number.
        const n = /^\d+$/.test(e.ru) ? Number(e.ru) : null
        const clip = n !== null ? `/audio/numbers/n/${n}.m4a` : ''
        add('lessons', rel, e.lemma, e.ru, clip && existsSync(join(repoRoot, DICTIONARY_FILES.audioDir, clip)) ? { audio: clip } : {})
      }
    }
  }

  // 4. what the removed modules brought
  for (const p of kept.phrases) add('kept', DICTIONARY_FILES.kept, p.ka, p.ru)

  // 5. greetings for holidays and what the lessons do not have
  const cards = `${dataFiles.lessons}/Treasures/treasures.json`
  for (const c of JSON.parse(readFileSync(join(repoRoot, cards), 'utf8')).cards) add('cards', cards, c.ka, c.ru)
  for (const o of JSON.parse(readFileSync(join(repoRoot, DICTIONARY_FILES.open), 'utf8')).phrases) add('open', DICTIONARY_FILES.open, o.ka, o.ru)

  // 6. verb forms with a plain-Russian meaning — the present, all six persons. Other times are on the
  //    verb pages: their stored meanings are schematic («я делал(а)» for a completed action), not for a phrasebook.
  const PICK = { present: [0, 1, 2, 3, 4, 5] }
  for (const v of verbs) {
    for (const [tense, persons] of Object.entries(PICK)) {
      const forms = v.tenses?.[tense]
      const meanings = v.meanings?.[tense]
      if (!forms || !meanings) continue
      for (const p of persons) {
        const form = forms[p]?.[0]
        const ru = meanings[p]
        if (form && ru) add('verbs', dataFiles.verbs, form, ru, { keys: v.ru, verb: v.lemma })
      }
    }
  }

  return { entries, stats }
}
