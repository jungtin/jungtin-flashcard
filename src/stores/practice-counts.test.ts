import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { usePracticeCountStore } from '@/stores/practice-counts'

/* Stands in for Firestore: the number of records of each chapter */
const count = vi.hoisted(() => vi.fn<(userId: string, chapterId: string) => Promise<number>>())
vi.mock('@/services/practice-repository', () => ({ countRecords: count }))

const auth = await vi.hoisted(async () => {
  const { reactive } = await import('vue')
  return reactive({ user: null as { id: string } | null })
})
vi.mock('@/stores/auth', () => ({ useAuthStore: () => auth }))

const settled = () => new Promise((resolve) => setTimeout(resolve))

/* A read that answers when the test says so */
function pending() {
  let answer!: (value: number) => void
  count.mockReturnValueOnce(new Promise<number>((resolve) => (answer = resolve)))
  return (value: number) => answer(value)
}

describe('practice counts', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    count.mockReset()
    setActivePinia(createPinia())
    auth.user = { id: 'u' }
  })

  it('reads each chapter once', async () => {
    count.mockResolvedValue(2)
    const store = usePracticeCountStore()
    store.load(['a', 'b'])
    store.load(['a', 'b', 'c'])
    await settled()
    expect(count.mock.calls).toEqual([
      ['u', 'a'],
      ['u', 'b'],
      ['u', 'c'],
    ])
    expect(store.counts).toEqual({ a: 2, b: 2, c: 2 })
  })

  it('reads nothing for a visitor', () => {
    auth.user = null
    usePracticeCountStore().load(['a'])
    expect(count).not.toHaveBeenCalled()
  })

  it('reads a chapter again after a practice of it', async () => {
    count.mockResolvedValueOnce(1).mockResolvedValueOnce(2)
    const store = usePracticeCountStore()
    store.load(['a'])
    await settled()
    store.refresh('a')
    await settled()
    expect(store.counts).toEqual({ a: 2 })
  })

  it('does not read a chapter of another course after a practice', () => {
    usePracticeCountStore().refresh('a')
    expect(count).not.toHaveBeenCalled()
  })

  it('leaves out a count that cannot be read, also an older one', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    count.mockResolvedValueOnce(1).mockRejectedValueOnce(new Error('offline'))
    const store = usePracticeCountStore()
    store.load(['a'])
    await settled()
    store.refresh('a')
    await settled()
    expect(store.counts).toEqual({})
  })

  it('ignores an answer that a newer read has overtaken', async () => {
    const first = pending()
    const second = pending()
    const store = usePracticeCountStore()
    store.load(['a'])
    store.refresh('a')
    second(2)
    first(1)
    await settled()
    expect(store.counts).toEqual({ a: 2 })
  })

  it('ignores an answer that arrives after the course was left', async () => {
    const answer = pending()
    const store = usePracticeCountStore()
    store.load(['a'])
    store.clear()
    answer(1)
    await settled()
    expect(store.counts).toEqual({})
  })

  it('clears the counts when the user changes and ignores late answers', async () => {
    count.mockResolvedValueOnce(1)
    const store = usePracticeCountStore()
    store.load(['a'])
    await settled()
    const late = pending()
    store.load(['b'])
    auth.user = { id: 'v' }
    late(5)
    await settled()
    expect(store.counts).toEqual({})
  })
})
