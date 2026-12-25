/*
 * Chapters are stored as a doubly linked list (prevRefId / nextRefId).
 * These are pure functions: they never touch Vue or Firebase.
 */

export function sortChapters(chapters) {
  const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]))
  const sorted = []
  const seen = new Set()
  let current = chapters.find((chapter) => chapter.prevRefId === null)

  while (current && !seen.has(current.id)) {
    sorted.push(current)
    seen.add(current.id)
    current = byId.get(current.nextRefId)
  }

  /* Keep chapters with broken links visible instead of losing them */
  return sorted.concat(chapters.filter((chapter) => !seen.has(chapter.id)))
}

/* Returns only the links that have to change to go from one order to another */
function linkPatches(before, after) {
  const patches = {}
  after.forEach((chapter, index) => {
    const prevRefId = after[index - 1]?.id ?? null
    const nextRefId = after[index + 1]?.id ?? null
    const old = before.find((item) => item.id === chapter.id)
    if (old.prevRefId !== prevRefId || old.nextRefId !== nextRefId) {
      patches[chapter.id] = { prevRefId, nextRefId }
    }
  })
  return patches
}

/* offset: -1 moves up, +1 moves down */
export function moveChapter(chapters, id, offset) {
  const sorted = sortChapters(chapters)
  const from = sorted.findIndex((chapter) => chapter.id === id)
  const to = from + offset
  if (from === -1 || to < 0 || to >= sorted.length) return {}

  const next = [...sorted]
  ;[next[from], next[to]] = [next[to], next[from]]
  return linkPatches(chapters, next)
}

export function removeChapter(chapters, id) {
  return linkPatches(chapters, sortChapters(chapters).filter((chapter) => chapter.id !== id))
}

export function appendChapter(chapters, chapter) {
  const last = sortChapters(chapters).at(-1)
  return {
    create: { ...chapter, prevRefId: last?.id ?? null, nextRefId: null },
    patches: last ? { [last.id]: { nextRefId: chapter.id } } : {},
  }
}
