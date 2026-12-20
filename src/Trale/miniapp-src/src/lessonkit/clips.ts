// Тексты записей модуля. Чистые данные: файл читает и скрипт озвучки (scripts/audio/gen-clips.mjs).
import type { PhraseData, StoryVoice, Word } from './data'

/** id записи → грузинский текст: слова и фразы модуля, у которых своя запись (без поля a — чужие записи не переозвучиваем). */
export function audioOf(words: Record<string, Word>, phrases: Record<string, PhraseData> = {}): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, w] of Object.entries(words)) if (!w.a) out[k] = w.ka
  for (const [k, p] of Object.entries(phrases)) if (!p.a) out[k] = p.ka
  return out
}

/** id записи → голос, у которого запись не голосом Нино (поле voice у слова или фразы). Скрипт озвучки читает DATA.VOICES. */
export function voicesOf(words: Record<string, Word>, phrases: Record<string, PhraseData> = {}): Record<string, StoryVoice> {
  const out: Record<string, StoryVoice> = {}
  for (const [k, w] of Object.entries(words)) if (!w.a && w.voice && w.voice !== 'nino') out[k] = w.voice
  for (const [k, p] of Object.entries(phrases)) if (!p.a && p.voice && p.voice !== 'nino') out[k] = p.voice
  return out
}
