// The Georgian alphabet as data for the English pages: letters, their numbers in Unicode, the national
// romanisation, and what the mini-app already has for each letter — a recorded word, the outline and the
// writing strokes. The app's files are read as text, never imported.
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const APP = 'src/Trale/miniapp-src'
export const ALPHABET_FILES = {
  words: `${APP}/src/alphabet/games/data.ts`,
  intros: `${APP}/src/alphabet/intro/letters.ts`,
  glyphs: `${APP}/src/alphabet/intro/glyphs.ts`,
  medians: `${APP}/src/alphabet/intro/medians.ts`,
  public: `${APP}/public`
}

/** National system of romanisation (2002): https://en.wikipedia.org/wiki/Romanization_of_Georgian */
export const LATIN = {
  ა: 'a', ბ: 'b', გ: 'g', დ: 'd', ე: 'e', ვ: 'v', ზ: 'z', თ: 't', ი: 'i', კ: 'k’', ლ: 'l', მ: 'm', ნ: 'n', ო: 'o', პ: 'p’', ჟ: 'zh', რ: 'r',
  ს: 's', ტ: 't’', უ: 'u', ფ: 'p', ქ: 'k', ღ: 'gh', ყ: 'q’', შ: 'sh', ჩ: 'ch', ც: 'ts', ძ: 'dz', წ: 'ts’', ჭ: 'ch’', ხ: 'kh', ჯ: 'j', ჰ: 'h'
}
export const LETTERS = Object.keys(LATIN)
export const latin = (s) => [...s].map((c) => LATIN[c] ?? c).join('')

/** The same letter in the two older scripts: Unicode keeps all three in one order. */
export const asomtavruli = (c) => String.fromCodePoint(c.codePointAt(0) - 0x10d0 + 0x10a0)
export const nuskhuri = (c) => String.fromCodePoint(c.codePointAt(0) - 0x10d0 + 0x2d00)

export function loadAlphabet(repoRoot) {
  const read = (f) => readFileSync(join(repoRoot, f), 'utf8')
  const audio = Object.fromEntries([...read(ALPHABET_FILES.words).matchAll(/^\s*([ა-ჰ]+): '(\/audio\/alphabet-words\/[a-z]+\.m4a)'/gm)].map((m) => [m[1], m[2]]))
  for (const [w, url] of Object.entries(audio)) if (!existsSync(join(repoRoot, ALPHABET_FILES.public, url))) throw new Error(`alphabet: no recording ${url} for ${w}`)
  const intros = [...read(ALPHABET_FILES.intros).matchAll(/letter: '([ა-ჰ])'.*?word: '([ა-ჰ]+)'/g)].map((m) => ({ letter: m[1], word: m[2] }))
  const glyphs = Object.fromEntries([...read(ALPHABET_FILES.glyphs).matchAll(/'([ა-ჰ])': "([^"]+)"/g)].map((m) => [m[1], m[2]]))
  const strokes = Object.fromEntries([...read(ALPHABET_FILES.medians).matchAll(/'([ა-ჰ])': \{ confidence: '\w+', strokes: (\[.*\]) \}/g)].map((m) => [m[1], JSON.parse(m[2])]))
  for (const l of LETTERS) {
    const intro = intros.find((i) => i.letter === l)
    if (!intro || !audio[intro.word] || !glyphs[l] || !strokes[l]) throw new Error(`alphabet: the app's data has no full entry for ${l}`)
  }
  return { audio, intros, glyphs, strokes }
}
