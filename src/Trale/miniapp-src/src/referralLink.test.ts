import { describe, expect, it } from 'vitest'
import { parseInviteLink } from './referralLink'

describe('parseInviteLink', () => {
  const link = (search: string, start?: string | null) => parseInviteLink(new URLSearchParams(search), start)
  const invite = { kind: 'profile', focus: 'invite' }

  it('t.me/trale_bot/app?startapp=invite opens the profile at the invite card', () => {
    expect(link('', 'invite')).toEqual(invite)
  })

  it('a tagged start param works too, in any case', () => {
    expect(link('', 'invite_support')).toEqual(invite)
    expect(link('', 'INVITE')).toEqual(invite)
  })

  it('a plain address ?screen=invite opens it as well', () => {
    expect(link('?screen=invite')).toEqual(invite)
    expect(link('?screen=invite&src=push_x', 'verbs')).toEqual(invite)
  })

  it('other links are not the invite link', () => {
    expect(link('')).toBeNull()
    expect(link('', null)).toBeNull()
    expect(link('?screen=verbs')).toBeNull()
    expect(link('', 'verbs_post')).toBeNull()
    expect(link('', 'invitex')).toBeNull()
    expect(link('', 'push_referral')).toBeNull()
    expect(link('', 'invite bad')).toBeNull()
  })
})
