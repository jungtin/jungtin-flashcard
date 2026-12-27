import { describe, expect, it } from 'vitest'
import { findChapter } from '@/utils/chapter-location'

const names = { old: { a: 'Animals' }, new: { b: 'Birds' } }

describe('findChapter', () => {
  it('finds a chapter in its course', () => {
    expect(findChapter(names, undefined, 'old', 'a')).toEqual({ courseId: 'old', name: 'Animals' })
  })

  it('finds a moved chapter in another course', () => {
    expect(findChapter(names, ['old', 'new'], 'old', 'b')).toEqual({ courseId: 'new', name: 'Birds' })
  })

  it('says that no course has it only once all were read', () => {
    expect(findChapter(names, ['old', 'new'], 'old', 'gone')).toBeNull()
    expect(findChapter(names, ['old', 'new', 'unread'], 'old', 'gone')).toBeUndefined()
    expect(findChapter(names, undefined, 'old', 'gone')).toBeUndefined()
    expect(findChapter({}, ['old'], 'old', 'a')).toBeUndefined()
  })
})
