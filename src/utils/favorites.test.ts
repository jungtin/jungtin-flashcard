import { describe, expect, it, vi } from 'vitest'
import { favoritesInChapters, findFavorites } from '@/utils/favorites'
import type { FavoriteReaders } from '@/utils/favorites'

const favorite = (id: string, courseId = 'course', chapterId = 'chapter') => ({ id, courseId, chapterId, createdAt: 0 })

/* A database with one course and one chapter, holding the questions `a` and `b` */
const readers = () => ({
  courses: vi.fn<FavoriteReaders['courses']>(async () => [{ id: 'course', name: 'Japanese', description: '' }]),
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
    expect(read.courses).not.toHaveBeenCalled()
  })

  it('does not list the courses when only a question was removed', async () => {
    const read = readers()
    const { gone } = await findFavorites([favorite('deleted')], read)
    expect(gone).toEqual(['deleted'])
    expect(read.courses).not.toHaveBeenCalled()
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

/* Two courses, with the chapter and its question in the second one */
function movedReaders() {
  const courses = [
    { id: 'old', name: 'Old', description: '' },
    { id: 'new', name: 'New', description: '' },
  ]
  const where = { current: 'new' }
  return {
    where,
    courses: vi.fn<FavoriteReaders['courses']>(async () => courses),
    course: vi.fn<FavoriteReaders['course']>(async (id) => courses.find((course) => course.id === id) ?? null),
    chapters: vi.fn<FavoriteReaders['chapters']>(async (id) =>
      id === where.current ? [{ id: 'chapter', name: 'Animals', prevRefId: null, nextRefId: null }] : [],
    ),
    question: vi.fn<FavoriteReaders['question']>(async (courseId, _chapterId, id) =>
      courseId === where.current && id !== 'deleted' ? { id, original: id, learning: id } : null,
    ),
  }
}

describe('findFavorites after a chapter moved', () => {
  it('finds the words in the new course and reports where they are now', async () => {
    const read = movedReaders()
    const { found, gone, moved } = await findFavorites([favorite('a', 'old'), favorite('b', 'old')], read)
    expect(found.a).toMatchObject({ courseName: 'New', chapterName: 'Animals' })
    expect(moved.sort((x, y) => x.id.localeCompare(y.id))).toEqual([
      { id: 'a', courseId: 'new' },
      { id: 'b', courseId: 'new' },
    ])
    expect(gone).toEqual([])
    expect(read.courses).toHaveBeenCalledTimes(1)
  })

  it('finds them also when the old course was removed', async () => {
    const { moved, gone } = await findFavorites([favorite('a', 'removed')], movedReaders())
    expect(moved).toEqual([{ id: 'a', courseId: 'new' }])
    expect(gone).toEqual([])
  })

  it('reports a word that was removed from the moved chapter', async () => {
    const { moved, gone } = await findFavorites([favorite('deleted', 'old')], movedReaders())
    expect(gone).toEqual(['deleted'])
    expect(moved).toEqual([])
  })

  it('keeps a word whose chapter moves while it is being read', async () => {
    const read = movedReaders()
    read.where.current = 'old'
    /* the move happens between reading the chapters and reading the question */
    read.question.mockImplementationOnce(async () => {
      read.where.current = 'new'
      return null
    })
    const { moved, gone } = await findFavorites([favorite('a', 'old')], read)
    expect(moved).toEqual([{ id: 'a', courseId: 'new' }])
    expect(gone).toEqual([])
  })

  it('reports nothing as removed when the courses cannot be listed', async () => {
    const read = movedReaders()
    read.courses.mockRejectedValue(new Error('offline'))
    await expect(findFavorites([favorite('a', 'old')], read)).rejects.toThrow('offline')
  })
})

describe('favoritesInChapters', () => {
  const chapters = [{ id: 'chapter' }]

  it('keeps the favorites of these chapters, in their order', () => {
    const list = [favorite('b'), favorite('x', 'other', 'elsewhere'), favorite('a')]
    expect(favoritesInChapters(list, chapters).map(({ id }) => id)).toEqual(['b', 'a'])
  })

  it('goes by the chapter, not by the course stored before the chapter moved', () => {
    const list = [favorite('a', 'old-course'), favorite('b', 'course', 'gone')]
    expect(favoritesInChapters(list, chapters).map(({ id }) => id)).toEqual(['a'])
  })

  it('finds nothing before the chapters are loaded', () => {
    expect(favoritesInChapters([favorite('a')], [])).toEqual([])
  })
})
