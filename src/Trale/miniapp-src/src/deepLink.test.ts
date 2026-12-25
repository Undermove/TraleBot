import { describe, expect, it } from 'vitest'
import { parseDeepLink } from './deepLink'
import type { CatalogDto } from './types'

const catalog = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [{ id: 'intro', title: 'Знакомство', emoji: '', description: '', lessons: [{ id: 1, title: 'Привет' }] }]
} as unknown as CatalogDto

describe('parseDeepLink', () => {
  it('?screen=exam opens the «Рубеж A1» exam', () => {
    expect(parseDeepLink(catalog, '?screen=exam')).toEqual({ kind: 'exam', code: 'A1' })
  })

  it('links to a removed module open the module that teaches the topic now', () => {
    const lessons = [{ id: 1, title: 'Урок' }]
    const now = { ...catalog, modules: ['city', 'past-who'].map((id) => ({ id, title: id, emoji: '', description: '', lessons })) } as unknown as CatalogDto
    expect(parseDeepLink(now, '?screen=practice&moduleId=cases&lessonId=1')).toEqual({ kind: 'module', moduleId: 'city' })
    expect(parseDeepLink(now, '?moduleId=postpositions')).toEqual({ kind: 'module', moduleId: 'city' })
    expect(parseDeepLink(now, '?moduleId=pronoun-declension')).toEqual({ kind: 'module', moduleId: 'past-who' })
    expect(parseDeepLink(catalog, '?moduleId=cases')).toBeNull()
  })

  it('keeps the other targets as they were', () => {
    expect(parseDeepLink(catalog, '?screen=course')).toEqual({ kind: 'course' })
    expect(parseDeepLink(catalog, '?screen=daily')).toEqual({ kind: 'daily' })
    expect(parseDeepLink(catalog, '?screen=feed')).toEqual({ kind: 'dashboard' })
    expect(parseDeepLink(catalog, '?screen=vocabulary')).toEqual({ kind: 'vocabulary-list' })
    expect(parseDeepLink(catalog, '?moduleId=intro&lessonId=1')).toEqual({ kind: 'practice', moduleId: 'intro', lessonId: 1 })
    expect(parseDeepLink(catalog, '?moduleId=intro')).toEqual({ kind: 'module', moduleId: 'intro' })
    expect(parseDeepLink(catalog, '?moduleId=nope')).toBeNull()
    expect(parseDeepLink(catalog, '?screen=whatever')).toBeNull()
  })
})
