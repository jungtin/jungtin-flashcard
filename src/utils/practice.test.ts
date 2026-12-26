import { describe, expect, it } from 'vitest'
import {
  cardOf,
  formatDuration,
  gradeWord,
  isAccepted,
  progressOf,
  toPracticeWord,
} from '@/utils/practice'

const question = { id: 'q', chapterId: 'c', original: 'friend', learning: 'bạn', alternatives: ['が'] }

describe('practice', () => {
  it('asks in either direction', () => {
    expect(cardOf(question, false)).toMatchObject({ question: 'friend', answers: ['bạn', 'が'] })
    expect(cardOf(question, true)).toMatchObject({ question: 'bạn / が', answers: ['friend'] })
  })

  it('ignores case and Latin accents, but not Japanese marks', () => {
    expect(isAccepted(' BAN ', ['bạn'])).toBe(true)
    expect(isAccepted('bán', ['bạn'])).toBe(true)
    expect(isAccepted('か', ['が'])).toBe(false)
    expect(isAccepted('', ['bạn'])).toBe(false)
  })

  it('leaves out a missing word form', () => expect('wordForm' in toPracticeWord(question)).toBe(false))

  it('counts answers and keeps the wrong ones as typed', () => {
    let word = toPracticeWord(question)
    word = gradeWord(word, ' Bam ', false)
    word = gradeWord(word, '  ', false)
    word = gradeWord(word, 'bạn', true)
    expect(word).toMatchObject({ seen: 3, correct: 1, wrongAnswers: [' Bam ', ''] })
  })

  it('measures progress', () => {
    const word = toPracticeWord(question)
    expect(progressOf([{ ...word, correct: 3 }, word], 3)).toBe(50)
    expect(progressOf([], 3)).toBe(0)
  })

  it('formats durations', () => {
    expect(formatDuration(999)).toBe('00:00')
    expect(formatDuration(75_000)).toBe('01:15')
    expect(formatDuration(6_000_000)).toBe('100:00')
  })
})
