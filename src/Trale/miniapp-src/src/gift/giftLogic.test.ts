import { describe, expect, it } from 'vitest'
import { formatLeft, giftMonths, parseGiftLink, serverClock, timeLeft } from './giftLogic'

describe('parseGiftLink', () => {
  it('opens the purchase from a broadcast button', () => {
    expect(parseGiftLink(new URLSearchParams('?screen=gift'))).toEqual({ kind: 'gift' })
  })

  it('opens the gift from the bot button', () => {
    expect(parseGiftLink(new URLSearchParams('?screen=gift-open&code=ab3k9mzq'))).toEqual({ kind: 'gift-open', code: 'AB3K9MZQ' })
  })

  it('opens the gift from start_param', () => {
    expect(parseGiftLink(new URLSearchParams(''), 'gift_AB3K9MZQ')).toEqual({ kind: 'gift-open', code: 'AB3K9MZQ' })
  })

  it('ignores other links and broken codes', () => {
    expect(parseGiftLink(new URLSearchParams('?screen=exam'))).toBeNull()
    expect(parseGiftLink(new URLSearchParams(''), 'ref_123')).toBeNull()
    expect(parseGiftLink(new URLSearchParams('?screen=gift-open&code=<script>'))).toBeNull()
    expect(parseGiftLink(new URLSearchParams(''), 'gift_')).toBeNull()
  })
})

describe('countdown', () => {
  const end = Date.parse('2027-01-07T20:00:00Z')

  it('counts days and hours while far', () => {
    const left = timeLeft(end, Date.parse('2026-12-12T10:30:00Z'))
    expect(left?.days).toBe(26)
    expect(left?.hours).toBe(9)
    expect(formatLeft(left)).toBe('26 д 9 ч')
  })

  it('counts hours and minutes on the last day', () => {
    expect(formatLeft(timeLeft(end, Date.parse('2027-01-07T10:48:00Z')))).toBe('9 ч 12 мин')
  })

  it('is over at the deadline', () => {
    expect(timeLeft(end, end)).toBeNull()
    expect(formatLeft(null)).toBe('')
  })

  it('follows the server clock, not the phone', () => {
    const now = serverClock('2027-01-07T20:00:00Z', Date.now() - 0)
    expect(timeLeft(end, now())).toBeNull()
  })
})

describe('giftMonths', () => {
  it('names the plan length', () => {
    expect(giftMonths(365)).toBe('12 месяцев')
    expect(giftMonths(180)).toBe('6 месяцев')
  })
})
