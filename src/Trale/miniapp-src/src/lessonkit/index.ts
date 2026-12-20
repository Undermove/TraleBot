// Общий набор урока-игры для модулей A2. Что импортировать и как — README.md рядом.
export { createKit, tag, cyr, $, shuffle, reduced, clipUrl, fx, tone, BASE_ICONS } from './core'
export { audioOf, voicesOf } from './clips'
export { hourKa } from './mechanics'
export { COURSE_ORDER, DECKS, MUST_RECALL, MECHANICS, mechanicOf, pickKeys, registerVoc, vocOf } from './recall'
export type * from './types'
export type { ModuleMeta } from './meta'
export { timeBadge, timed, photo } from './timeBadge'
export type { TimeKind } from './timeBadge'
