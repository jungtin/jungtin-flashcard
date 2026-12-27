import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useChapterStore } from '@/stores/chapters'

/* Stands in for Firestore: a document is its path. A transaction is applied all at once, and
   `commits` keeps the writes of each one in order */
const fake = vi.hoisted(() => {
  type Data = Record<string, unknown>
  type Write = { type: 'set' | 'update' | 'delete'; path: string; data?: Data; merge?: boolean }
  const REMOVE = Symbol('deleteField')
  const docs = new Map<string, Data>()
  const state = {
    docs,
    commits: [] as Write[][],
    /* throws to make a read or a commit fail */
    onRead: (() => {}) as (path: string) => void,
    onCommit: (() => {}) as (writes: Write[]) => void,
  }

  const snapshot = (path: string) => ({
    id: path.split('/').at(-1)!,
    exists: () => docs.has(path),
    data: () => structuredClone(docs.get(path)),
  })

  const isMap = (value: unknown): value is Data => typeof value === 'object' && value !== null
  const merge = (old: Data, data: Data): Data => {
    const result = { ...old }
    for (const [key, value] of Object.entries(data)) {
      const before = result[key]
      result[key] = isMap(value) && isMap(before) ? merge(before, value) : value
    }
    return result
  }

  function apply({ type, path, data = {}, merge: merged }: Write) {
    if (type === 'delete') return void docs.delete(path)
    if (type === 'set') return void docs.set(path, merged ? merge(docs.get(path) ?? {}, data) : data)
    const next = structuredClone(docs.get(path)!)
    for (const [field, value] of Object.entries(data)) {
      const keys = field.split('.')
      const last = keys.pop()!
      const target = keys.reduce((map, key) => map[key] as Data, next)
      if (value === REMOVE) delete target[last]
      else target[last] = value
    }
    docs.set(path, next)
  }

  const firestore = {
    collection: (_db: unknown, ...path: string[]) => path.join('/'),
    doc: (first: unknown, ...path: string[]) =>
      [typeof first === 'string' ? first : '', ...path].filter(Boolean).join('/'),
    deleteField: () => REMOVE,
    getDocsFromServer: async (path: string) => {
      state.onRead(path)
      const inside = [...docs.keys()].filter((key) => key.slice(0, key.lastIndexOf('/')) === path)
      return { docs: inside.map(snapshot) }
    },
    async runTransaction(_db: unknown, run: (transaction: unknown) => Promise<void>) {
      const writes: Write[] = []
      await run({
        get: async (path: string) => {
          if (writes.length) throw new Error('A transaction reads before it writes')
          state.onRead(path)
          return snapshot(path)
        },
        set: (path: string, data: Data, options?: { merge: boolean }) =>
          writes.push({ type: 'set', path, data, merge: options?.merge }),
        update: (path: string, data: Data) => writes.push({ type: 'update', path, data }),
        delete: (path: string) => writes.push({ type: 'delete', path }),
      })
      if (writes.length > 500) throw new Error('Too many writes')
      state.onCommit(writes)
      if (writes.some(({ type, path }) => type === 'update' && !docs.has(path))) throw new Error('No document')
      writes.forEach(apply)
      state.commits.push(writes)
    },
  }
  return { state, firestore }
})

vi.mock('@/services/firebase', () => ({ db: {} }))
vi.mock('firebase/firestore', () => fake.firestore)
vi.mock('@/stores/auth', () => ({ useAuthStore: () => ({ user: { id: 'u' } }) }))
vi.mock('@/stores/toast', () => ({
  useToastStore: () => ({
    run: (_action: string, _subject: string, write: () => Promise<unknown>) =>
      write().then(
        () => true,
        () => false,
      ),
  }),
}))
/* onSnapshot is not part of the move: the open course is given to the store directly */
vi.mock('@/services/chapter-repository', async (original) => ({
  ...(await original<typeof import('@/services/chapter-repository')>()),
  watchChapters: () => () => {},
}))

const { docs } = fake.state
const chapterPath = (course: string, chapter: string) => `courses/${course}/chapters/${chapter}`
const questionPath = (course: string, question: string, chapter = 'b') =>
  `${chapterPath(course, chapter)}/questions/${question}`
const listPath = (course: string) => `users/u/incorrectWords/${course}`

function addChapters(course: string, ...ids: string[]) {
  docs.set(`courses/${course}`, { name: course })
  ids.forEach((id, index) =>
    docs.set(chapterPath(course, id), {
      name: id.toUpperCase(),
      prevRefId: ids[index - 1] ?? null,
      nextRefId: ids[index + 1] ?? null,
    }),
  )
}
const addQuestions = (course: string, ids: string[]) =>
  ids.forEach((id) => docs.set(questionPath(course, id), { original: id, learning: id }))
const questionsIn = (course: string) =>
  [...docs.keys()].filter((path) => path.startsWith(questionPath(course, ''))).map((path) => path.split('/').at(-1))

const word = (chapterId: string) => ({ chapterId, seen: 2, correct: 1 })

function open() {
  const store = useChapterStore()
  store.subscribe('from')
  return store
}
const move = () => open().moveToCourse('b', 'to')

/* The commit that creates the chapter at the new place */
const isSwitch = (writes: { type: string; path: string }[]) =>
  writes.some(({ type, path }) => type === 'set' && path === chapterPath('to', 'b'))

const untouched = () => {
  expect(docs.get(chapterPath('from', 'b'))).toEqual({ name: 'B', prevRefId: 'a', nextRefId: 'c' })
  expect(docs.has(chapterPath('to', 'b'))).toBe(false)
  expect(questionsIn('from')).toEqual(['q1', 'q2'])
  expect(docs.get(listPath('from'))).toEqual({ words: { q1: word('b'), other: word('a') } })
}

describe('moving a chapter to another course', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    docs.clear()
    fake.state.commits = []
    fake.state.onRead = () => {}
    fake.state.onCommit = () => {}
    addChapters('from', 'a', 'b', 'c')
    addChapters('to', 'x')
    addQuestions('from', ['q1', 'q2'])
    docs.set(listPath('from'), { words: { q1: word('b'), other: word('a') } })
    docs.set(listPath('to'), { words: { kept: word('x') } })
  })

  it('keeps the ids and links both courses', async () => {
    expect(await move()).toBe(true)
    expect(docs.get(chapterPath('to', 'b'))).toEqual({ name: 'B', prevRefId: 'x', nextRefId: null })
    expect(docs.get(chapterPath('to', 'x'))).toMatchObject({ nextRefId: 'b' })
    expect(docs.get(chapterPath('from', 'a'))).toMatchObject({ nextRefId: 'c' })
    expect(docs.get(chapterPath('from', 'c'))).toMatchObject({ prevRefId: 'a' })
    expect(docs.has(chapterPath('from', 'b'))).toBe(false)
    expect(questionsIn('to')).toEqual(['q1', 'q2'])
    expect(questionsIn('from')).toEqual([])
    expect(docs.get(listPath('from'))).toEqual({ words: { other: word('a') } })
    expect(docs.get(listPath('to'))).toEqual({ words: { kept: word('x'), q1: word('b') } })
  })

  it('copies the questions, then switches the chapter, then deletes the old questions', async () => {
    await move()
    const writes = fake.state.commits.map((commit) => commit.map(({ type, path }) => `${type} ${path}`))
    expect(writes).toHaveLength(3)
    expect(writes[0]).toEqual([`set ${questionPath('to', 'q1')}`, `set ${questionPath('to', 'q2')}`])
    expect(writes[1]).toContain(`set ${chapterPath('to', 'b')}`)
    expect(writes[1]).toContain(`delete ${chapterPath('from', 'b')}`)
    expect(writes[1]).toContain(`set ${listPath('to')}`)
    expect(writes[2]).toEqual([`delete ${questionPath('from', 'q1')}`, `delete ${questionPath('from', 'q2')}`])
  })

  it('writes more than 500 questions in groups', async () => {
    const ids = Array.from({ length: 1201 }, (_, index) => `n${index}`)
    addQuestions('from', ids)
    expect(await move()).toBe(true)
    expect(fake.state.commits.map(({ length }) => length).filter((length) => length >= 200)).toEqual([
      500, 500, 203, 500, 500, 203,
    ])
    expect(questionsIn('to')).toHaveLength(1203)
    expect(questionsIn('from')).toHaveLength(0)
  })

  it('deletes questions left at the destination before the chapter appears there', async () => {
    addQuestions('to', ['removed', 'q1'])
    docs.set(questionPath('to', 'q1'), { original: 'old', learning: 'old', phrase: 'old' })
    await move()
    expect(fake.state.commits[0]).toEqual([{ type: 'delete', path: questionPath('to', 'removed') }])
    expect(questionsIn('to').sort()).toEqual(['q1', 'q2'])
    expect(docs.get(questionPath('to', 'q1'))).toEqual({ original: 'q1', learning: 'q1' })
  })

  it.each([
    ['the old questions', questionPath('from', '').slice(0, -1)],
    ['the destination questions', questionPath('to', '').slice(0, -1)],
    ['the chapters', 'courses/to/chapters'],
  ])('writes nothing when %s cannot be read', async (_, failing) => {
    fake.state.onRead = (path) => {
      if (path === failing) throw new Error('offline')
    }
    expect(await move()).toBe(false)
    expect(fake.state.commits).toEqual([])
    untouched()
  })

  it('leaves the old chapter alone when copying fails part way, and works when tried again', async () => {
    addQuestions('from', Array.from({ length: 600 }, (_, index) => `n${index}`))
    fake.state.onCommit = () => {
      if (fake.state.commits.length === 1) throw new Error('offline')
    }
    expect(await move()).toBe(false)
    expect(docs.has(chapterPath('from', 'b'))).toBe(true)
    expect(docs.has(chapterPath('to', 'b'))).toBe(false)
    expect(questionsIn('from')).toHaveLength(602)

    fake.state.onCommit = () => {}
    expect(await move()).toBe(true)
    expect(questionsIn('to')).toHaveLength(602)
  })

  it('leaves the old chapter alone when the switch fails', async () => {
    fake.state.onCommit = (writes) => {
      if (isSwitch(writes)) throw new Error('offline')
    }
    expect(await move()).toBe(false)
    untouched()
  })

  it('succeeds when the old questions cannot be deleted', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fake.state.onCommit = (writes) => {
      if (writes.some(({ path }) => path.startsWith(questionPath('from', '')))) throw new Error('offline')
    }
    expect(await move()).toBe(true)
    expect(docs.has(chapterPath('to', 'b'))).toBe(true)
    expect(questionsIn('from')).toEqual(['q1', 'q2'])
  })

  it('moves the chapter back without bringing back removed words', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fake.state.onCommit = (writes) => {
      if (writes.some(({ path }) => path.startsWith(questionPath('from', '')))) throw new Error('offline')
    }
    await move()
    fake.state.onCommit = () => {}
    docs.delete(questionPath('to', 'q2'))

    const store = useChapterStore()
    store.subscribe('to')
    expect(await store.moveToCourse('b', 'from')).toBe(true)
    expect(questionsIn('from')).toEqual(['q1'])
  })

  it('starts only one move at a time', async () => {
    const store = open()
    const first = store.moveToCourse('b', 'to')
    expect(store.movingId).toBe('b')
    expect(await store.moveToCourse('b', 'to')).toBe(false)
    expect(await first).toBe(true)
    expect(store.movingId).toBeNull()
  })

  it('does nothing for a chapter that already moved', async () => {
    await move()
    fake.state.commits = []
    expect(await move()).toBe(false)
    expect(fake.state.commits).toEqual([])
    expect(questionsIn('to')).toEqual(['q1', 'q2'])
  })

  /* another tab finishes the same move after this one has read the chapters */
  it('deletes nothing when another tab moved the chapter meanwhile', async () => {
    let done = false
    fake.state.onRead = (path) => {
      if (done || path !== questionPath('from', '').slice(0, -1)) return
      done = true
      docs.set(chapterPath('to', 'b'), docs.get(chapterPath('from', 'b'))!)
      docs.delete(chapterPath('from', 'b'))
      addQuestions('to', ['q1', 'q2'])
      docs.delete(questionPath('from', 'q1'))
      docs.delete(questionPath('from', 'q2'))
    }
    expect(await move()).toBe(false)
    expect(fake.state.commits).toEqual([])
    expect(questionsIn('to')).toEqual(['q1', 'q2'])
  })

  it('does not switch when a chapter was added to the destination meanwhile', async () => {
    fake.state.onCommit = () => {
      if (!docs.has(chapterPath('to', 'y'))) addChapters('to', 'x', 'y')
    }
    expect(await move()).toBe(false)
    untouched()
  })

  it('does not move into a removed course', async () => {
    fake.state.onCommit = () => void docs.delete('courses/to')
    expect(await move()).toBe(false)
    untouched()
  })
})
