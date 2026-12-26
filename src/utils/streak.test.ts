import { describe, expect, it } from 'vitest'
import { streakScale, streakTier } from '@/utils/streak'

describe('streakScale', () => {
  it('shows the number from the first correct answer', () => {
    expect(streakScale(0)).toBeNull()
    expect(streakScale(1)).toBe(0.5)
  })

  it('grows with every answer up to 50', () => {
    for (let streak = 2; streak <= 50; streak++) {
      expect(streakScale(streak)).toBeGreaterThan(streakScale(streak - 1)!)
    }
    expect(streakScale(50)).toBe(1)
  })

  it('stays at its largest size after 50', () => {
    expect(streakScale(51)).toBe(1)
    expect(streakScale(500)).toBe(1)
  })
})

describe('streakTier', () => {
  it('rises at 10, 20, 30 and 50', () => {
    expect([9, 10, 19, 20, 29, 30, 49, 50, 80].map(streakTier)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4])
  })
})
