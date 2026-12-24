// Общий набор урока-игры для модулей A2. Что импортировать и как — README.md рядом.
export { createKit, tag, cyr, $, shuffle, reduced, clipUrl, fx, tone, BASE_ICONS } from './core'
export { audioOf, voicesOf } from './clips'
export { hourKa } from './mechanics'
export { COURSE_ORDER, DECKS, MUST_RECALL, MECHANICS, mechanicOf, pickKeys, registerVoc, vocOf } from './recall'
export type * from './types'
export type { ModuleMeta } from './meta'
export { timeBadge, timed, photo } from './timeBadge'
export type { TimeKind } from './timeBadge'
// B1: истории на слух, «Пишу сам», клавиатура, голосовое
export { shelfOf, VOICE_NAME, whoIcon, puppet, estimateTiming } from './story'
export { checkWrite, matchCount, wordsOf, writtenOf } from './write'
export { kbd, KA_LETTERS } from './keyboard'
export { voiceMsg } from './voice'
// финал-разговор: ловушка вместо верного слова, переводы слов чужих вопросов
export { questionRu, talkQs, talkRules, trapCheck, wholePhrase } from './traps'
export type { TrapQuestion } from './traps'
