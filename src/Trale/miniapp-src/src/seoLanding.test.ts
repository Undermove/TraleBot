import { describe, it, expect } from 'vitest'
import { landingFromProfile, landingFromUrl, landingScreen } from './seoLanding'
import type { CatalogDto } from './types'

const catalog: CatalogDto = {
  botUsername: 'TraleBot', miniAppEnabled: true,
  modules: [{ id: 'cases', title: 'Падежи', emoji: '', description: '', lessons: [] }]
}
const url = (q: string) => landingFromUrl(new URLSearchParams(q))

describe('landing of a visitor from the site (seo_… tag)', () => {
  it('reads the button address the bot builds after /start seo_…', () => {
    expect(url('screen=verb&verbId=ხედავს&src=seo_verbs_videt-khedavs')).toEqual({ kind: 'verb', verbId: 'ხედავს', source: 'seo_verbs_videt-khedavs' })
    expect(url('screen=verbs&src=seo_verbs_index')).toEqual({ kind: 'verbs', source: 'seo_verbs_index' })
    expect(url('moduleId=cases&src=seo_grammar_cases')).toEqual({ kind: 'module', moduleId: 'cases', source: 'seo_grammar_cases' })
    expect(url('screen=course&src=seo_grammar_index')).toEqual({ kind: 'course', source: 'seo_grammar_index' })
  })

  it('ignores addresses without a site tag — ordinary links work as before', () => {
    expect(url('screen=verbs&src=verbs_post')).toBeNull()
    expect(url('screen=verbs&c=campaign')).toBeNull()
    expect(url('screen=verb&verbId=ხედავს')).toBeNull()
    expect(url('moduleId=cases')).toBeNull()
    expect(url('src=seo_verbs_index')).toBeNull()
    expect(url('screen=verbs&src=seo_<script>')).toBeNull()
  })

  it('takes the same from the profile and drops anything malformed', () => {
    expect(landingFromProfile({ kind: 'verb', verbId: 'ხედავს', source: 'seo_verbs_videt-khedavs' })).toMatchObject({ kind: 'verb', verbId: 'ხედავს' })
    expect(landingFromProfile({ kind: 'verb' })).toBeNull()
    expect(landingFromProfile({ kind: 'module' })).toBeNull()
    expect(landingFromProfile({ kind: 'something' })).toBeNull()
    expect(landingFromProfile(null)).toBeNull()
    expect(landingFromProfile(undefined)).toBeNull()
  })

  it('a verb page leads to that verb over the «Глаголы» section; without access — to the section', () => {
    const l = { kind: 'verb' as const, verbId: 'ხედავს', source: 'seo_verbs_videt-khedavs' }
    expect(landingScreen(l, catalog, true)).toEqual({ kind: 'verbs', source: 'seo_verbs_videt-khedavs', verb: { verbId: 'ხედავს' } })
    expect(landingScreen(l, catalog, false)).toEqual({ kind: 'verbs', source: 'seo_verbs_videt-khedavs' })
  })

  it('a grammar page leads to its module; an unknown module — to «Курс»', () => {
    expect(landingScreen({ kind: 'module', moduleId: 'cases', source: 'seo_grammar_cases' }, catalog, true)).toEqual({ kind: 'module', moduleId: 'cases' })
    expect(landingScreen({ kind: 'module', moduleId: 'gone', source: 'seo_grammar_x' }, catalog, true)).toEqual({ kind: 'course' })
    expect(landingScreen({ kind: 'course', source: 'seo_grammar_index' }, catalog, true)).toEqual({ kind: 'course' })
    expect(landingScreen({ kind: 'verbs', source: 'seo_verbs_index' }, catalog, true)).toEqual({ kind: 'verbs', source: 'seo_verbs_index' })
  })
})
