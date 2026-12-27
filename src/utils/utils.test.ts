import { describe, expect, it } from 'vitest'
import en from '@/locales/en'
import vi from '@/locales/vi'
import { appendChapter, moveChapter, removeChapter, sortChapters } from '@/utils/chapter-order'
import { accentFor } from '@/utils/palette'
import { draftError, duplicateTargets, parseBulk, pickNext, targetsOf, toQuestion } from '@/utils/questions'
import type { Chapter, ChapterPatches } from '@/types'

const list: Chapter[] = [
  { id: 'c', name: 'C', prevRefId: 'b', nextRefId: null },
  { id: 'a', name: 'A', prevRefId: null, nextRefId: 'b' },
  { id: 'b', name: 'B', prevRefId: 'a', nextRefId: 'c' },
]
const ids = (chapters: Chapter[]) => chapters.map((chapter) => chapter.id)
const apply = (chapters: Chapter[], patches: ChapterPatches) =>
  chapters.map((chapter) => ({ ...chapter, ...patches[chapter.id] }))

describe('chapter order', () => {
  it('follows the links', () => expect(ids(sortChapters(list))).toEqual(['a', 'b', 'c']))

  it('keeps chapters whose links are broken', () => {
    const broken: Chapter[] = [{ id: 'x', name: 'X', prevRefId: 'gone', nextRefId: null }, ...list]
    expect(ids(sortChapters(broken))).toEqual(['a', 'b', 'c', 'x'])
  })

  it('moves a chapter up and down', () => {
    expect(ids(sortChapters(apply(list, moveChapter(list, 'c', -1))))).toEqual(['a', 'c', 'b'])
    expect(ids(sortChapters(apply(list, moveChapter(list, 'a', 1))))).toEqual(['b', 'a', 'c'])
  })

  it('does nothing past either end', () => {
    expect(moveChapter(list, 'a', -1)).toEqual({})
    expect(moveChapter(list, 'c', 1)).toEqual({})
  })

  it('relinks neighbours on removal', () => {
    expect(removeChapter(list, 'b')).toEqual({
      a: { prevRefId: null, nextRefId: 'c' },
      c: { prevRefId: 'a', nextRefId: null },
    })
  })

  it('appends after the last chapter', () => {
    expect(appendChapter(list, { id: 'd', name: 'D' })).toEqual({
      create: { id: 'd', name: 'D', prevRefId: 'c', nextRefId: null },
      patches: { c: { nextRefId: 'd' } },
    })
  })
})

describe('questions', () => {
  it('parses spreadsheet rows and skips incomplete ones', () => {
    expect(parseBulk('neko\tcat\r\nbad\n\ninu\tdog')).toEqual([
      { original: 'neko', targets: ['cat'] },
      { original: 'inu', targets: ['dog'] },
    ])
  })

  it('reads every column after the first as a learning word', () => {
    expect(parseBulk('buy\tmua\t\tsắm \t\r\n\tno original')).toEqual([
      { original: 'buy', targets: ['mua', 'sắm'] },
    ])
  })

  it('accepts up to five learning words', () => {
    const [five] = parseBulk('a\t1\t2\t3\t4\t5')
    expect(draftError({ ...five!, wordForm: 'noun' })).toBeNull()
    expect(draftError({ original: 'b', targets: ['1', '2', '3', '4', '5', '6'] })).toBe('tooMany')
    expect(draftError({ original: 'a', targets: [' '] })).toBe('missing')
    expect(draftError({ original: ' ', targets: ['b'] })).toBe('missing')
  })

  it('reads column G as the phrase, keeping the place of empty columns', () => {
    expect(parseBulk('a\t1\t2\t3\t4\t5\tfull row\nb\t\t2\t\t\t\t with gaps \r\n')).toEqual([
      { original: 'a', targets: ['1', '2', '3', '4', '5'], phrase: 'full row' },
      { original: 'b', targets: ['2'], phrase: 'with gaps' },
    ])
    expect(parseBulk('c\t1\t\t\t\t\t\t\t')[0]).toStrictEqual({ original: 'c', targets: ['1'] })
  })

  it('reports anything after column G', () => {
    const [row] = parseBulk('a\t1\t\t\t\t\tphrase\t\tmore\tand more')
    expect(row).toMatchObject({ phrase: 'phrase', extra: 'more | and more' })
    expect(draftError({ ...row!, wordForm: 'noun' })).toBe('extraColumns')
  })

  it('keeps a row with a phrase but no learning word, so it is not lost silently', () => {
    const [row] = parseBulk('a\t\t\t\t\t\tphrase')
    expect(row).toEqual({ original: 'a', targets: [''], phrase: 'phrase' })
    expect(draftError(row!)).toBe('missing')
  })

  it('stores the trimmed phrase, and leaves the field out when it is blank', () => {
    expect(toQuestion({ original: 'a', targets: ['b'], phrase: ' A sentence. ' }).phrase).toBe('A sentence.')
    expect(toQuestion({ original: 'a', targets: ['b'], phrase: '  ' })).not.toHaveProperty('phrase')
  })

  it('has bulk examples that put their phrase in column G', () => {
    for (const locale of [en, vi]) {
      const drafts = parseBulk(locale.question.bulkExample)
      expect(drafts.filter((draft) => draft.phrase)).toHaveLength(1)
      expect(drafts.some((draft) => draft.extra)).toBe(false)
    }
  })

  it('rejects a repeated learning word, whatever its case or spacing', () => {
    expect([...duplicateTargets(['Buy', 'get', ' buy ', '', ''])]).toEqual([2])
    expect(draftError({ original: 'mua', targets: ['buy', 'BUY'] })).toBe('duplicate')
    expect(draftError({ original: 'buy', targets: ['buy'], wordForm: 'verb' })).toBeNull()
  })

  it('stores the first word as learning and the rest as alternatives', () => {
    const data = toQuestion({ original: ' a ', targets: ['', ' b', 'c '] })
    expect(data).toEqual({ original: 'a', learning: 'b', alternatives: ['c'] })
    expect(targetsOf(data)).toEqual(['b', 'c'])
    expect(targetsOf({ learning: 'old' })).toEqual(['old'])
  })

  it('requires a word form, which bulk rows start without', () => {
    const [row] = parseBulk('buy\tmua')
    expect(draftError(row!)).toBe('noWordForm')
    expect(draftError({ ...row!, wordForm: 'verb' })).toBeNull()
  })

  it('stores the word form, and leaves the field out when there is none', () => {
    expect(toQuestion({ original: 'a', targets: ['b'], wordForm: 'phrasal-verb' }).wordForm).toBe('phrasal-verb')
    expect(toQuestion({ original: 'a', targets: ['b'], wordForm: undefined })).not.toHaveProperty('wordForm')
  })

  it('does not loop forever with one or zero questions', () => {
    expect(pickNext([{ id: 1 }], 1)).toEqual({ id: 1 })
    expect(pickNext<{ id: number }>([], 1)).toBeNull()
  })
})

describe('accent colours', () => {
  it('gives an id the same colour every time', () => expect(accentFor('abc')).toBe(accentFor('abc')))

  it('uses the whole palette', () => {
    const used = new Set(Array.from({ length: 100 }, (_, index) => accentFor(`id${index}`)))
    expect(used.size).toBe(5)
  })
})
