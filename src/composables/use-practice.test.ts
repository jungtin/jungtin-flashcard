import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ENTER_GUARD_MS, PHRASE_REVEAL_MS, REVEAL_MS, usePractice } from '@/composables/use-practice'
import type { PracticeQuestion, PracticeSettings } from '@/types'

const cat: PracticeQuestion = { id: '1', courseId: 'k', chapterId: 'a', original: 'cat', learning: 'mèo' }
const dog: PracticeQuestion = { id: '2', courseId: 'k', chapterId: 'b', original: 'dog', learning: 'chó' }
const settings: PracticeSettings = { matchCount: 2, secondsPerWord: 5, reversed: false }

describe('usePractice', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(0)
  })
  afterEach(() => void vi.useRealTimers())

  function begin(list = [cat], options?: Parameters<typeof usePractice>[0]) {
    const practice = usePractice(options)
    practice.start(list, settings)
    return practice
  }
  const seen = (practice: ReturnType<typeof usePractice>) => practice.result.value?.words[0]?.seen

  it('grades the typed text when the time runs out', () => {
    const practice = begin([cat], { readAnswer: () => 'meo' })
    vi.advanceTimersByTime(4900)
    expect(practice.isCorrect.value).toBeNull()
    expect(practice.secondsLeft.value).toBe(1)
    vi.advanceTimersByTime(100)
    expect(practice.isCorrect.value).toBe(true)
    expect(practice.timedOut.value).toBe(true)
    expect(practice.answer.value).toBe('meo')
  })

  it('stops the countdown while the answer shows', () => {
    const practice = begin()
    vi.advanceTimersByTime(2000)
    practice.answer.value = 'wrong'
    practice.submit()
    vi.advanceTimersByTime(60_000)
    expect(practice.isCorrect.value).toBe(false)
    expect(practice.secondsLeft.value).toBe(3)
    expect(practice.elapsedMs.value).toBe(62_000)
  })

  it('shows the next card by itself after a timeout only', () => {
    const practice = begin()
    vi.advanceTimersByTime(5000 + REVEAL_MS - 100)
    expect(practice.isCorrect.value).toBe(false)
    vi.advanceTimersByTime(100)
    expect(practice.isCorrect.value).toBeNull()
    expect(practice.secondsLeft.value).toBe(5)
  })

  it('leaves the answer longer when the word has a phrase', () => {
    const practice = begin([{ ...cat, phrase: 'The cat sleeps.' }])
    vi.advanceTimersByTime(5000 + PHRASE_REVEAL_MS - 100)
    expect(practice.isCorrect.value).toBe(false)
    vi.advanceTimersByTime(100)
    expect(practice.isCorrect.value).toBeNull()
  })

  it('lets Enter skip the wait, but not right at the timeout', () => {
    const practice = begin()
    vi.advanceTimersByTime(5000)
    practice.submit()
    expect(practice.isCorrect.value).toBe(false)
    vi.advanceTimersByTime(ENTER_GUARD_MS)
    practice.submit()
    expect(practice.isCorrect.value).toBeNull()
  })

  it('grades a word once when Enter and the timeout meet', () => {
    const practice = begin()
    practice.answer.value = 'mèo'
    vi.advanceTimersByTime(4999)
    practice.submit()
    vi.advanceTimersByTime(1)
    practice.skip()
    expect(practice.remaining.value[0]?.answeredNumber).toBe(1)
    expect(practice.timedOut.value).toBe(false)
  })

  it('counts a skip as incorrect', () => {
    const practice = begin()
    practice.answer.value = 'mèo'
    practice.skip()
    expect(practice.isCorrect.value).toBe(false)
    expect(practice.remaining.value[0]?.answeredNumber).toBe(0)
  })

  it('finishes with the result of every word', () => {
    const practice = begin([cat, dog])
    while (practice.card.value) {
      vi.advanceTimersByTime(1000)
      practice.answer.value = practice.card.value.answers[0]!
      practice.submit()
      if (!practice.result.value) practice.submit()
    }
    expect(practice.result.value).toEqual({
      startedAt: 0,
      finishedAt: 4000,
      durationMs: 4000,
      settings,
      words: [
        { questionId: '1', chapterId: 'a', original: 'cat', seen: 2, correct: 2, wrongAnswers: [] },
        { questionId: '2', chapterId: 'b', original: 'dog', seen: 2, correct: 2, wrongAnswers: [] },
      ],
    })
    practice.submit()
    vi.advanceTimersByTime(10_000)
    expect(practice.elapsedMs.value).toBe(4000)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('reaches the end screen by itself when the last word times out', () => {
    const practice = begin([cat], { readAnswer: () => 'mèo' })
    vi.advanceTimersByTime(2 * (5000 + REVEAL_MS))
    expect(seen(practice)).toBe(2)
    expect(practice.card.value).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps its own copy of the questions', () => {
    const list = [{ ...cat }]
    const practice = begin(list)
    list[0]!.original = 'edited'
    list.push(dog)
    expect(practice.card.value?.question).toBe('cat')
    expect(practice.remaining.value).toHaveLength(1)
  })

  it('leaves no timer after stopping', () => {
    begin().stop()
    expect(vi.getTimerCount()).toBe(0)
  })

  describe('streak', () => {
    function beginLong() {
      const practice = usePractice()
      practice.start([cat], { ...settings, matchCount: 20 })
      return practice
    }
    function answer(practice: ReturnType<typeof usePractice>, typed: string) {
      practice.answer.value = typed
      practice.submit()
    }
    function answerAndGo(practice: ReturnType<typeof usePractice>, typed: string) {
      answer(practice, typed)
      practice.submit()
    }

    it('counts correct answers in a row, once per card', () => {
      const practice = beginLong()
      answerAndGo(practice, 'mèo')
      answer(practice, 'mèo')
      practice.skip()
      expect(practice.streak.value).toBe(2)
    })

    it('is reset by a wrong answer', () => {
      const practice = beginLong()
      answerAndGo(practice, 'mèo')
      answer(practice, 'wrong')
      expect(practice.streak.value).toBe(0)
    })

    it('is reset by a skip', () => {
      const practice = beginLong()
      answerAndGo(practice, 'mèo')
      practice.skip()
      expect(practice.streak.value).toBe(0)
    })

    it('is reset by a timeout', () => {
      const practice = beginLong()
      answerAndGo(practice, 'mèo')
      vi.advanceTimersByTime(5000)
      expect(practice.streak.value).toBe(0)
    })

    it('counts a correct answer graded by the timeout', () => {
      const practice = beginLong()
      answerAndGo(practice, 'mèo')
      practice.answer.value = 'mèo'
      vi.advanceTimersByTime(5000)
      expect(practice.streak.value).toBe(2)
    })

    it('is reset by a new practice', () => {
      const practice = beginLong()
      answer(practice, 'mèo')
      practice.start([cat], settings)
      expect(practice.streak.value).toBe(0)
    })
  })
})
