import { describe, expect, it, vi } from 'vitest'
import { findFavorites } from '@/utils/favorites'
import type { FavoriteReaders } from '@/utils/favorites'

const favorite = (id: string, courseId = 'course', chapterId = 'chapter') => ({ id, courseId, chapterId, createdAt: 0 })

/* A database with one course and one chapter, holding the questions `a` and `b` */
const readers = () => ({
  course: vi.fn<FavoriteReaders['course']>(async (id) =>
    id === 'course' ? { id, name: 'Japanese', description: '' } : null,
  ),
  /* removing a course leaves its chapters and questions behind */
  chapters: vi.fn<FavoriteReaders['chapters']>(async () => [
    { id: 'chapter', name: 'Animals', prevRefId: null, nextRefId: null },
  ]),
  question: vi.fn<FavoriteReaders['question']>(async (_courseId, _chapterId, id) =>
    id === 'a' || id === 'b' ? { id, original: id, learning: id } : null,
  ),
})

describe('findFavorites', () => {
  it('reads each course and its chapters once', async () => {
    const read = readers()
    const { found, gone } = await findFavorites([favorite('a'), favorite('b')], read)
    expect(found.a).toMatchObject({ courseName: 'Japanese', chapterName: 'Animals', question: { id: 'a' } })
    expect(Object.keys(found)).toHaveLength(2)
    expect(gone).toEqual([])
    expect(read.course).toHaveBeenCalledTimes(1)
    expect(read.chapters).toHaveBeenCalledTimes(1)
  })

  it('reports words whose question, chapter or course was removed', async () => {
    const { found, gone } = await findFavorites(
      [favorite('a'), favorite('deleted'), favorite('b', 'course', 'old'), favorite('orphan', 'removed')],
      readers(),
    )
    expect(Object.keys(found)).toEqual(['a'])
    expect(gone.sort()).toEqual(['b', 'deleted', 'orphan'])
  })

  it('reports nothing as removed when a read fails', async () => {
    const read = readers()
    read.question.mockRejectedValue(new Error('offline'))
    await expect(findFavorites([favorite('a')], read)).rejects.toThrow('offline')
  })
})
