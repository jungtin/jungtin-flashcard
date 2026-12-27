import { describe, expect, it } from 'vitest'
import {
  cardOf,
  formatDuration,
  gradeWord,
  isAccepted,
  progressOf,
  rankWords,
  toPracticeWord,
} from '@/utils/practice'

const question = { id: 'q', courseId: 'k', chapterId: 'c', original: 'friend', learning: 'bạn', alternatives: ['が'] }

describe('practice', () => {
  it('asks in either direction', () => {
    expect(cardOf(question, false)).toMatchObject({ question: 'friend', answers: ['bạn', 'が'] })
    expect(cardOf(question, true)).toMatchObject({ question: 'bạn / が', answers: ['friend'] })
  })

  it('keeps the phrase on the card, in either direction', () => {
    const withPhrase = { ...question, phrase: 'A friend in need.' }
    expect(cardOf(withPhrase, false).phrase).toBe('A friend in need.')
    expect(cardOf(withPhrase, true).phrase).toBe('A friend in need.')
    expect(cardOf(question, false).phrase).toBeUndefined()
  })

  it('ignores case and Latin accents, but not Japanese marks', () => {
    expect(isAccepted(' BAN ', ['bạn'])).toBe(true)
    expect(isAccepted('bán', ['bạn'])).toBe(true)
    expect(isAccepted('か', ['が'])).toBe(false)
    expect(isAccepted('', ['bạn'])).toBe(false)
  })

  it('leaves out a missing word form', () => expect('wordForm' in toPracticeWord(question)).toBe(false))

  it('keeps the course out of the saved word', () => expect('courseId' in toPracticeWord(question)).toBe(false))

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

  it('ranks the most missed words first, then the most repeated', () => {
    const word = toPracticeWord(question)
    const words = [
      { ...word, questionId: 'clean', seen: 3, correct: 3 },
      { ...word, questionId: 'missed-once', seen: 4, correct: 3 },
      { ...word, questionId: 'missed-twice', seen: 5, correct: 3 },
      { ...word, questionId: 'unfinished', seen: 6, correct: 5 },
    ]
    expect(rankWords(words).map(({ questionId }) => questionId)).toEqual([
      'missed-twice',
      'unfinished',
      'missed-once',
      'clean',
    ])
    expect(words[0]!.questionId).toBe('clean')
  })

  it('formats durations', () => {
    expect(formatDuration(999)).toBe('00:00')
    expect(formatDuration(75_000)).toBe('01:15')
    expect(formatDuration(6_000_000)).toBe('100:00')
  })
})
