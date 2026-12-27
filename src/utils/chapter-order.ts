/*
 * Chapters are stored as a doubly linked list (prevRefId / nextRefId).
 * These are pure functions: they never touch Vue or Firebase.
 */
import type { Chapter, ChapterChanges, ChapterPatches } from '@/types'

export function sortChapters(chapters: Chapter[]): Chapter[] {
  const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]))
  const sorted: Chapter[] = []
  const seen = new Set<string>()
  let current = chapters.find((chapter) => chapter.prevRefId === null)

  while (current && !seen.has(current.id)) {
    sorted.push(current)
    seen.add(current.id)
    current = current.nextRefId ? byId.get(current.nextRefId) : undefined
  }

  /* Keep chapters with broken links visible instead of losing them */
  return sorted.concat(chapters.filter((chapter) => !seen.has(chapter.id)))
}

/* Returns only the links that have to change to go from one order to another */
function linkPatches(before: Chapter[], after: Chapter[]): ChapterPatches {
  const patches: ChapterPatches = {}
  after.forEach((chapter, index) => {
    const prevRefId = after[index - 1]?.id ?? null
    const nextRefId = after[index + 1]?.id ?? null
    const old = before.find((item) => item.id === chapter.id)
    if (old?.prevRefId !== prevRefId || old?.nextRefId !== nextRefId) {
      patches[chapter.id] = { prevRefId, nextRefId }
    }
  })
  return patches
}

/* offset: -1 moves up, +1 moves down */
export function moveChapter(chapters: Chapter[], id: string, offset: -1 | 1): ChapterPatches {
  const sorted = sortChapters(chapters)
  const from = sorted.findIndex((chapter) => chapter.id === id)
  const to = from + offset
  if (from === -1 || to < 0 || to >= sorted.length) return {}

  const next = [...sorted]
  ;[next[from], next[to]] = [next[to]!, next[from]!]
  return linkPatches(chapters, next)
}

export function removeChapter(chapters: Chapter[], id: string): ChapterPatches {
  return linkPatches(chapters, sortChapters(chapters).filter((chapter) => chapter.id !== id))
}

export function appendChapter(
  chapters: Chapter[],
  chapter: Pick<Chapter, 'id' | 'name'>,
): Required<Pick<ChapterChanges, 'create' | 'patches'>> {
  const last = sortChapters(chapters).at(-1)
  return {
    create: { ...chapter, prevRefId: last?.id ?? null, nextRefId: null },
    patches: last ? { [last.id]: { nextRefId: chapter.id } } : {},
  }
}

/* The links of both lists when a chapter goes to the end of another course */
export function transferChapter(source: Chapter[], destination: Chapter[], id: string) {
  const chapter = source.find((item) => item.id === id)
  if (!chapter) throw new Error(`Chapter ${id} is not in the course`)
  const added = appendChapter(destination, { id, name: chapter.name })
  return { create: added.create, sourcePatches: removeChapter(source, id), destinationPatches: added.patches }
}

export type ChapterTransfer = ReturnType<typeof transferChapter>
