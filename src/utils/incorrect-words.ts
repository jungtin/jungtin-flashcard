/* Which words a user still gets wrong, one list per course */
import type { IncorrectWordMap, PracticeWord } from '@/types'

/* How much of the earlier counts is kept, so that recent practices weigh more */
const HISTORY_WEIGHT = 0.5
/* A word answered correctly at least this often leaves the list */
export const PASS_PERCENT = 80

/* The list after a practice. Words that were not practised stay as they are */
export function updateIncorrectWords(old: IncorrectWordMap, practised: PracticeWord[]): IncorrectWordMap {
  const words = new Map(Object.entries(old))
  for (const { questionId, chapterId, seen, correct } of practised) {
    const before = words.get(questionId)
    const total = (before?.seen ?? 0) * HISTORY_WEIGHT + seen
    const right = (before?.correct ?? 0) * HISTORY_WEIGHT + correct
    /* whole percents, so that exactly 80% is not lost to rounding */
    if (right * 100 >= total * PASS_PERCENT) words.delete(questionId)
    else words.set(questionId, { chapterId, seen: total, correct: right })
  }
  return Object.fromEntries(words)
}

/* How many words wait, leaving out those whose chapter was removed */
export const countWaiting = (words: IncorrectWordMap, chapters: { id: string }[]) => {
  const ids = new Set(chapters.map(({ id }) => id))
  return Object.values(words).filter(({ chapterId }) => ids.has(chapterId)).length
}
