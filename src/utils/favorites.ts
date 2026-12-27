import type { Chapter, Course, FavoriteDetails, FavoriteWord, Question } from '@/types'

/* Each must answer from the server: null or a missing chapter means removed */
export interface FavoriteReaders {
  courses: () => Promise<Course[]>
  course: (courseId: string) => Promise<Course | null>
  chapters: (courseId: string) => Promise<Chapter[]>
  question: (courseId: string, chapterId: string, questionId: string) => Promise<Question | null>
}

/* The favorites of one course, told by their chapter: a favorite keeps its old course until it
   is corrected after its chapter has moved */
export function favoritesInChapters(favorites: FavoriteWord[], chapters: Pick<Chapter, 'id'>[]) {
  const ids = new Set(chapters.map(({ id }) => id))
  return favorites.filter(({ chapterId }) => ids.has(chapterId))
}

/* Remembers each course with its chapters, so that it is read only once. A removed course is
   null: its chapters are left behind, but they no longer count */
function courseReader(read: FavoriteReaders) {
  const courses = new Map<string, Promise<{ name: string; chapters: Chapter[] } | null>>()
  return (courseId: string) => {
    let found = courses.get(courseId)
    if (!found) {
      found = Promise.all([read.course(courseId), read.chapters(courseId)]).then(
        ([course, chapters]) => course && { name: course.name, chapters },
      )
      courses.set(courseId, found)
    }
    return found
  }
}

/* Reads the words of the favorites. `moved` lists those whose chapter is now in another course,
   with that course. `gone` lists those whose question was removed, or whose chapter is in no
   course any more. Removing a course or a chapter leaves what is inside behind, so all three are
   checked. A failed read rejects the whole call, so that nothing is taken for removed */
export async function findFavorites(favorites: FavoriteWord[], read: FavoriteReaders) {
  const found: Record<string, FavoriteDetails> = {}
  const gone: string[] = []
  const moved: Pick<FavoriteWord, 'id' | 'courseId'>[] = []

  async function readAt(
    readCourse: ReturnType<typeof courseReader>,
    { id, chapterId }: FavoriteWord,
    courseId: string,
  ) {
    const course = await readCourse(courseId)
    const chapter = course?.chapters.find((item) => item.id === chapterId)
    const question = chapter && (await read.question(courseId, chapterId, id))
    return {
      hasChapter: !!chapter,
      details: course && chapter && question ? { question, courseName: course.name, chapterName: chapter.name } : null,
    }
  }

  const stored = courseReader(read)
  const unresolved: FavoriteWord[] = []
  await Promise.all(
    favorites.map(async (favorite) => {
      const { details } = await readAt(stored, favorite, favorite.courseId)
      if (details) found[favorite.id] = details
      else unresolved.push(favorite)
    }),
  )
  if (!unresolved.length) return { found, gone, moved }

  /* Read again, all of it after the word was missed: a chapter moving while the first reads ran
     could be missing from both courses in them. The other courses are only listed when a chapter
     really is not where it was */
  const current = courseReader(read)
  let listed: Promise<Course[]> | undefined
  await Promise.all(
    unresolved.map(async (favorite) => {
      const { id, courseId, chapterId } = favorite
      const here = await readAt(current, favorite, courseId)
      if (here.hasChapter) {
        if (here.details) found[id] = here.details
        else gone.push(id)
        return
      }
      const others = await (listed ??= read.courses())
      const chapters = await Promise.all(others.map((course) => current(course.id)))
      const index = chapters.findIndex((course) => course?.chapters.some((item) => item.id === chapterId))
      const newCourseId = others[index]?.id
      const there = newCourseId ? (await readAt(current, favorite, newCourseId)).details : null
      if (newCourseId && there) {
        found[id] = there
        moved.push({ id, courseId: newCourseId })
      } else {
        gone.push(id)
      }
    }),
  )
  return { found, gone, moved }
}
