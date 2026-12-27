import { describe, expect, it } from 'vitest'
import {
  ALL_COURSES,
  courseFilterOf,
  coursesOf,
  favoritesAmong,
  keepExisting,
  selectionState,
  setSelected,
  toPracticeQuestions,
  wordsOfCourse,
  type FavoriteEntry,
} from '@/utils/favorite-selection'

const entry = (id: string, courseId: string): FavoriteEntry => ({
  id,
  courseId,
  chapterId: `${courseId}-chapter`,
  createdAt: 0,
  courseName: courseId.toUpperCase(),
  chapterName: 'Chapter',
  question: { id, original: `word ${id}`, learning: 'từ' },
})
const words = [entry('1', 'b'), entry('2', 'a'), entry('3', 'b')]

describe('course filter', () => {
  it('lists each course once', () =>
    expect(coursesOf(words)).toEqual([
      { id: 'b', name: 'B' },
      { id: 'a', name: 'A' },
    ]))

  it('shows the words of one course, or all of them', () => {
    expect(wordsOfCourse(words, 'b').map(({ id }) => id)).toEqual(['1', '3'])
    expect(wordsOfCourse(words, ALL_COURSES)).toEqual(words)
  })

  it('goes back to all courses when the chosen one has no words left', () => {
    expect(courseFilterOf(words, 'a')).toBe('a')
    expect(courseFilterOf(wordsOfCourse(words, 'b'), 'a')).toBe(ALL_COURSES)
  })
})

describe('selection', () => {
  it('selects the words shown and keeps the hidden ones', () => {
    const selected = setSelected(new Set(['2']), ['1', '3'], true)
    expect([...selected].sort()).toEqual(['1', '2', '3'])
    expect([...setSelected(selected, ['1', '3'], false)]).toEqual(['2'])
  })

  it('does not change the set it was given', () => {
    const selected = new Set(['1'])
    setSelected(selected, ['2'], true)
    expect([...selected]).toEqual(['1'])
  })

  it('tells whether all, some or none of the words shown are selected', () => {
    expect(selectionState(new Set(['2']), wordsOfCourse(words, 'b'))).toBe(false)
    expect(selectionState(new Set(['1']), wordsOfCourse(words, 'b'))).toBe('indeterminate')
    expect(selectionState(new Set(['1', '3']), wordsOfCourse(words, 'b'))).toBe(true)
    expect(selectionState(new Set(), [])).toBe(false)
  })

  it('drops the words that are gone', () =>
    expect([...keepExisting(new Set(['1', '2']), [entry('2', 'a')])]).toEqual(['2']))

  it('builds the practice from the selected words of any course', () =>
    expect(toPracticeQuestions(words, new Set(['1', '2']))).toEqual([
      { id: '1', original: 'word 1', learning: 'từ', courseId: 'b', chapterId: 'b-chapter' },
      { id: '2', original: 'word 2', learning: 'từ', courseId: 'a', chapterId: 'a-chapter' },
    ]))
})

describe('favorites of a chapter', () => {
  const questions = [{ id: '1' }, { id: '2' }, { id: '3' }]

  it('keeps the starred words in the order of the chapter', () =>
    expect(favoritesAmong(questions, new Set(['3', '1']))).toEqual([{ id: '1' }, { id: '3' }]))

  it('ignores favorites of other chapters, and of words that are gone', () =>
    expect(favoritesAmong(questions, new Set(['9']))).toEqual([]))
})
