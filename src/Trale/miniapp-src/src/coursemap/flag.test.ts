import { describe, it, expect, beforeEach } from 'vitest'
import { courseMapOn, setCourseMapToggle } from './flag'

// Одна точка решения «карта или список»: владельцу — его тумблер, остальным — флаг, который владелец поставил им на сервере.
describe('courseMapOn', () => {
  beforeEach(() => localStorage.clear())

  it('a person gets the map only when the owner switched it on for them', () => {
    expect(courseMapOn(false, false)).toBe(false)
    expect(courseMapOn(false, true)).toBe(true)
  })

  it('a toggle left in this browser does not give the map to someone who is not the owner', () => {
    setCourseMapToggle(true)
    expect(courseMapOn(false, false)).toBe(false)
  })

  it('the owner follows his own toggle, as before', () => {
    expect(courseMapOn(true, false)).toBe(false)
    setCourseMapToggle(true)
    expect(courseMapOn(true, false)).toBe(true)
    setCourseMapToggle(false)
    expect(courseMapOn(true, true)).toBe(false)
  })
})
