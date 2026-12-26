import { describe, expect, it } from 'vitest'
import { countWaiting, updateIncorrectWords } from '@/utils/incorrect-words'
import type { IncorrectWordMap, PracticeWord } from '@/types'

const practised = (questionId: string, seen: number, correct: number): PracticeWord => ({
  questionId,
  chapterId: 'c',
  original: questionId,
  seen,
  correct,
  wrongAnswers: [],
})

const accuracy = (words: IncorrectWordMap, id: string) => words[id]!.correct / words[id]!.seen

describe('incorrect words', () => {
  it('halves the history, and drops the word once it is good enough', () => {
    const start = { q: { chapterId: 'c', seen: 8, correct: 3 } }

    const once = updateIncorrectWords(start, [practised('q', 3, 3)])
    expect(once.q).toEqual({ chapterId: 'c', seen: 7, correct: 4.5 })
    expect(Math.round(accuracy(once, 'q') * 100)).toBe(64)

    /* 5.25 of 6.5 is 81% */
    expect(updateIncorrectWords(once, [practised('q', 3, 3)])).toEqual({})
  })

  it('adds a new word only below the threshold', () => {
    expect(updateIncorrectWords({}, [practised('q', 4, 3)])).toEqual({ q: { chapterId: 'c', seen: 4, correct: 3 } })
    expect(updateIncorrectWords({}, [practised('q', 3, 3)])).toEqual({})
  })

  it('counts exactly 80% as good enough', () => {
    expect(updateIncorrectWords({}, [practised('q', 5, 4)])).toEqual({})
    /* 2 * 0.5 + 4 = 5 seen, 0 + 4 = 4 correct */
    expect(updateIncorrectWords({ q: { chapterId: 'c', seen: 2, correct: 0 } }, [practised('q', 4, 4)])).toEqual({})
  })

  it('leaves words outside the practice untouched, and does not change the old list', () => {
    const old = { other: { chapterId: 'd', seen: 4, correct: 1 } }
    const next = updateIncorrectWords(old, [practised('q', 4, 2)])
    expect(next.other).toEqual(old.other)
    expect(Object.keys(old)).toEqual(['other'])
  })

  it('does not count words of a removed chapter', () => {
    const words = { a: { chapterId: 'c', seen: 2, correct: 1 }, b: { chapterId: 'gone', seen: 2, correct: 1 } }
    expect(countWaiting(words, [{ id: 'c' }])).toBe(1)
  })
})
