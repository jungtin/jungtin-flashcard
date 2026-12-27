import { beforeEach, describe, expect, it, vi } from 'vitest'
import { saveRecord } from '@/services/practice-repository'
import type { PracticeRecord } from '@/types'

/* Stands in for Firestore: a document is its path */
const transaction = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn() }))
vi.mock('@/services/firebase', () => ({ db: {} }))
vi.mock('firebase/firestore', () => ({
  collection: (_db: unknown, ...path: string[]) => path.join('/'),
  doc: (first: unknown, ...path: string[]) => [typeof first === 'string' ? first : '', ...path].filter(Boolean).join('/'),
  runTransaction: (_db: unknown, run: (arg: typeof transaction) => Promise<void>) => run(transaction),
  Timestamp: { fromMillis: (ms: number) => ms },
}))

const record = (courseId: string | null): PracticeRecord => ({
  id: 'r',
  courseId,
  chapterId: null,
  startedAt: 1,
  finishedAt: 2,
  durationMs: 1,
  settings: { matchCount: 1, secondsPerWord: 10, reversed: false },
  words: [{ questionId: 'q', chapterId: 'c', original: 'cat', seen: 1, correct: 0, wrongAnswers: [''] }],
})

const paths = (mock: typeof transaction.get) => mock.mock.calls.map(([path]) => path)

describe('saveRecord', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    transaction.get.mockResolvedValue({ exists: () => false, data: () => undefined })
  })

  it('updates the incorrect words of the course', async () => {
    await saveRecord('u', record('k'))
    expect(paths(transaction.set)).toEqual(['users/u/practiceRecords/r', 'users/u/incorrectWords/k'])
  })

  it('leaves the lists alone when practising favorites', async () => {
    await saveRecord('u', record(null))
    expect(paths(transaction.get)).toEqual(['users/u/practiceRecords/r'])
    expect(paths(transaction.set)).toEqual(['users/u/practiceRecords/r'])
  })

  it.each(['k', null])('does nothing when the record is already saved (course %s)', async (courseId) => {
    transaction.get.mockResolvedValue({ exists: () => true })
    await saveRecord('u', record(courseId))
    expect(transaction.set).not.toHaveBeenCalled()
  })
})
