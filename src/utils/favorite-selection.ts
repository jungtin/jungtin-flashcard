/* Picking the favorite words to practise. The sets are never changed, only replaced */
import type { FavoriteDetails, FavoriteWord, PracticeQuestion } from '@/types'

export type FavoriteEntry = FavoriteWord & FavoriteDetails

/* The course filter showing every course */
export const ALL_COURSES = 'all'

/* The courses that have favorites, in the order their first word appears */
export const coursesOf = (words: FavoriteEntry[]) =>
  [...new Map(words.map(({ courseId, courseName }) => [courseId, courseName]))].map(([id, name]) => ({ id, name }))

export const wordsOfCourse = (words: FavoriteEntry[], courseId: string) =>
  courseId === ALL_COURSES ? words : words.filter((word) => word.courseId === courseId)

/* A course without favorites left must not stay chosen, as its list would be empty */
export const courseFilterOf = (words: FavoriteEntry[], courseId: string) =>
  words.some((word) => word.courseId === courseId) ? courseId : ALL_COURSES

/* Ticks or unticks these words, and leaves the others as they are */
export function setSelected(selected: ReadonlySet<string>, ids: string[], checked: boolean) {
  const next = new Set(selected)
  ids.forEach((id) => (checked ? next.add(id) : next.delete(id)))
  return next
}

/* How "Select all" looks for the words shown */
export function selectionState(selected: ReadonlySet<string>, shown: FavoriteEntry[]): boolean | 'indeterminate' {
  const count = shown.filter(({ id }) => selected.has(id)).length
  if (!count) return false
  return count === shown.length ? true : 'indeterminate'
}

/* Drops the words that are no longer favorites, or no longer exist */
export function keepExisting(selected: ReadonlySet<string>, words: FavoriteEntry[]) {
  return new Set(words.filter(({ id }) => selected.has(id)).map(({ id }) => id))
}

/* The selected words as a practice takes them, including those the filter hides */
export const toPracticeQuestions = (words: FavoriteEntry[], selected: ReadonlySet<string>): PracticeQuestion[] =>
  words
    .filter(({ id }) => selected.has(id))
    .map(({ question, courseId, chapterId }) => ({ ...question, courseId, chapterId }))

/* The starred words of a chapter, for a practice of those only */
export const favoritesAmong = <T extends { id: string }>(questions: T[], favorites: ReadonlySet<string>) =>
  questions.filter(({ id }) => favorites.has(id))
