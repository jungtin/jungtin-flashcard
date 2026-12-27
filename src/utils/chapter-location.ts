/* Chapter names by course id, then chapter id. A course is missing until its chapters are read */
export type ChapterNames = Record<string, Record<string, string>>

/* The chapter of a saved practice, which may have moved to another course since. `courseIds` are
   the existing courses, left out until they are loaded. Returns undefined while that is not known
   yet, and null when no course has the chapter */
export function findChapter(names: ChapterNames, courseIds: string[] | undefined, courseId: string, chapterId: string) {
  const stored = names[courseId]
  if (!stored) return undefined
  const name = stored[chapterId]
  if (name !== undefined) return { courseId, name }
  if (!courseIds) return undefined

  for (const other of courseIds) {
    const moved = names[other]?.[chapterId]
    if (moved !== undefined) return { courseId: other, name: moved }
  }
  return courseIds.every((id) => names[id]) ? null : undefined
}
