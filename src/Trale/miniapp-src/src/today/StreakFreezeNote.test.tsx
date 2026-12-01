import React from 'react'
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import StreakFreezeNote, { shouldShowFreezeNote, freezeNoteText } from './StreakFreezeNote'

function utcDaysAgo(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10)
}

describe('StreakFreezeNote', () => {
  beforeEach(() => localStorage.clear())

  it('says once that a freeze saved the streak and how many are left', () => {
    const day = utcDaysAgo(1)
    const first = render(<StreakFreezeNote lastFrozenDay={day} freezesLeft={2} />)
    expect(screen.getByTestId('streak-freeze-note').textContent).toBe('Заморозка спасла серию · осталось 2')
    first.unmount()

    render(<StreakFreezeNote lastFrozenDay={day} freezesLeft={2} />)
    expect(screen.queryByTestId('streak-freeze-note')).toBeNull()
  })

  it('a new freeze is news again', () => {
    render(<StreakFreezeNote lastFrozenDay={utcDaysAgo(5)} freezesLeft={1} />).unmount()
    expect(shouldShowFreezeNote(utcDaysAgo(1))).toBe(true)
  })

  it('stays quiet without a freeze, for an old one and for a bad date', () => {
    expect(shouldShowFreezeNote(null)).toBe(false)
    expect(shouldShowFreezeNote(utcDaysAgo(30))).toBe(false)
    expect(shouldShowFreezeNote('вчера')).toBe(false)
    render(<StreakFreezeNote lastFrozenDay={null} freezesLeft={0} />)
    expect(screen.queryByTestId('streak-freeze-note')).toBeNull()
  })

  it('shows up when the progress arrives after the screen', () => {
    const { rerender } = render(<StreakFreezeNote lastFrozenDay={null} freezesLeft={0} />)
    rerender(<StreakFreezeNote lastFrozenDay={utcDaysAgo(1)} freezesLeft={0} />)
    expect(screen.getByTestId('streak-freeze-note').textContent).toBe(freezeNoteText(0))
  })
})
