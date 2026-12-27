import { describe, expect, it } from 'vitest'
import { transferChapter } from '@/utils/chapter-order'
import type { Chapter } from '@/types'

/* A well linked list of chapters, in the order of their ids */
const list = (...ids: string[]): Chapter[] =>
  ids.map((id, index) => ({ id, name: id, prevRefId: ids[index - 1] ?? null, nextRefId: ids[index + 1] ?? null }))

describe('transferChapter', () => {
  it('closes the gap and appends the chapter', () => {
    expect(transferChapter(list('a', 'b', 'c'), list('x', 'y'), 'b')).toEqual({
      create: { id: 'b', name: 'b', prevRefId: 'y', nextRefId: null },
      sourcePatches: {
        a: { prevRefId: null, nextRefId: 'c' },
        c: { prevRefId: 'a', nextRefId: null },
      },
      destinationPatches: { y: { nextRefId: 'b' } },
    })
  })

  it('moves the only chapter into an empty course', () => {
    expect(transferChapter(list('a'), [], 'a')).toEqual({
      create: { id: 'a', name: 'a', prevRefId: null, nextRefId: null },
      sourcePatches: {},
      destinationPatches: {},
    })
  })

  it('refuses a chapter that is not in the course', () => {
    expect(() => transferChapter(list('a'), [], 'z')).toThrow()
  })
})
