import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import CourseLevels from './CourseLevels'
import { RankCard, RankUp } from './RankParts'
import { computeCourse, LEVELS } from './levels'
import type { ModuleDto } from '../types'

// Все ступени B2 пройдены уроками. Рубеж закрыт — ни приглашения, ни кнопки, ни обещаний; открыт — кнопка ведёт на B2.
const mod = (id: string): ModuleDto => ({ id, title: id, emoji: '', description: '', lessons: [1, 2, 3].map((n) => ({ id: n, title: '', short: '', theory: { title: '', goal: '', blocks: [] } })) } as unknown as ModuleDto)
const all = LEVELS.flatMap((l) => l.steps.flatMap((s) => s.ids)).map(mod)
const passed = { A1: '2026-12-09T10:00:00Z', A2: '2026-12-11T10:00:00Z', B1: '2026-12-21T10:00:00Z' }
const b2 = LEVELS[3].steps.flatMap((s) => s.ids)
const course = (open: boolean, ids = b2) => computeCourse(all, Object.fromEntries(ids.map((id) => [id, [1, 2, 3]])), passed, ['A1', 'A2', 'B1', ...(open ? ['B2'] : [])])
const CALL = /сда(й|ть) рубеж/i, PROMISE = /готовится|скоро/i

beforeEach(() => {
  localStorage.setItem('course_rank_seen', 'B2.2')
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe('B2 пройден уроками', () => {
  it('рубеж закрыт: праздник B2.3 без кнопки рубежа', () => {
    render(<RankUp course={course(false)} onNext={() => {}} onExam={() => {}} />)
    const party = screen.getByTestId('rank-up').textContent!
    expect(party).toContain('Ты на B2.3 · Моё мнение')
    expect(party).toContain('все ступени уровня B2 позади')
    expect(party).not.toMatch(CALL)
    expect(party).not.toMatch(PROMISE)
    expect(screen.queryByTestId('rank-up-exam')).toBeNull()
    expect(screen.getByTestId('rank-up-next')).toBeTruthy()
  })

  it('рубеж открыт: кнопка зовёт на рубеж B2', () => {
    const onExam = vi.fn()
    render(<RankUp course={course(true)} onNext={() => {}} onExam={onExam} />)
    fireEvent.click(screen.getByTestId('rank-up-exam'))
    expect(onExam).toHaveBeenCalledWith('B2')
  })

  it('рубеж закрыт: шторки уровня и последней ступени о рубеже не говорят, карточки экзамена нет', () => {
    for (const ids of [b2, b2.slice(0, 4)]) {
      const { container } = render(<><CourseLevels course={course(false, ids)} hasAccess navigate={() => {}} onPaywall={() => {}} /><RankCard course={course(false, ids)} onOpen={() => {}} /></>)
      expect(screen.queryByTestId('exam-card-B2')).toBeNull()
      expect(screen.getByTestId('level-b2').textContent).not.toMatch(/уровень пройден/)
      for (const id of ['level-b2', 'step-Моё мнение']) {
        fireEvent.click(screen.getByTestId(id))
        expect(screen.getByTestId('course-sheet').textContent).not.toMatch(/рубеж/i)
        expect(screen.getByTestId('course-sheet').textContent).not.toMatch(PROMISE)
        fireEvent.click(screen.getByTestId('course-sheet-veil'))
      }
      expect(container.textContent).not.toMatch(CALL)
      cleanup()
    }
  })
})
