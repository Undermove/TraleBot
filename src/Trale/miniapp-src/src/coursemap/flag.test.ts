import { describe, it, expect } from 'vitest'
import { courseMapOn } from './flag'

describe('courseMapOn', () => {
  it('everyone gets the map', () => {
    expect(courseMapOn()).toBe(true)
    expect(courseMapOn(null)).toBe(true)
    expect(courseMapOn('1')).toBe(true)
  })

  it('?coursemap=0 brings the list of modules back', () => {
    expect(courseMapOn('0')).toBe(false)
  })
})
