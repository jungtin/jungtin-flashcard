/* Grading and counting of a practice */
import { targetsOf } from '@/utils/questions'
import { normalizeText } from '@/utils/text'
import type { PracticeQuestion, PracticeSettings, PracticeWord, Question } from '@/types'

export const DEFAULT_SETTINGS: PracticeSettings = { matchCount: 3, secondsPerWord: 10, reversed: false }

export const SETTING_LIMITS = {
  matchCount: { min: 1, max: 20 },
  secondsPerWord: { min: 1, max: 120 },
}

/* What the card asks, and every answer it accepts */
export function cardOf(question: Question, reversed: boolean) {
  const { original, wordForm, phrase } = question
  const targets = targetsOf(question)
  return reversed
    ? { question: targets.join(' / '), answers: [original], wordForm, phrase }
    : { question: original, answers: targets, wordForm, phrase }
}

export const isAccepted = (typed: string, answers: string[]) =>
  answers.some((accepted) => normalizeText(accepted) === normalizeText(typed))

export const toPracticeWord = ({ id, chapterId, original, wordForm }: PracticeQuestion): PracticeWord => ({
  questionId: id,
  chapterId,
  original,
  ...(wordForm && { wordForm }),
  seen: 0,
  correct: 0,
  wrongAnswers: [],
})

export function gradeWord(word: PracticeWord, typed: string, correct: boolean): PracticeWord {
  return {
    ...word,
    seen: word.seen + 1,
    correct: word.correct + (correct ? 1 : 0),
    wrongAnswers: correct ? word.wrongAnswers : [...word.wrongAnswers, typed.trim() ? typed : ''],
  }
}

export const isComplete = (word: PracticeWord, matchCount: number) => word.correct >= matchCount

/* 0 to 100: correct answers given out of all that are needed */
export function progressOf(words: PracticeWord[], matchCount: number) {
  const total = words.length * matchCount
  const done = words.reduce((sum, word) => sum + Math.min(word.correct, matchCount), 0)
  return total ? Math.round((done / total) * 100) : 0
}

/* Times a word was answered incorrectly */
export const missedCount = (word: PracticeWord) => word.seen - word.correct

/* The most missed first. In a finished practice this is also the most repeated first */
export const rankWords = (words: PracticeWord[]) =>
  [...words].sort((a, b) => missedCount(b) - missedCount(a) || b.seen - a.seen)

/* 75000 is "01:15" */
export function formatDuration(ms: number) {
  const seconds = Math.floor(ms / 1000)
  return [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')
}
