import type { Chapter, Course, FavoriteDetails, FavoriteWord, Question } from '@/types'

/* Each must answer from the server: null or a missing chapter means removed */
export interface FavoriteReaders {
  course: (courseId: string) => Promise<Course | null>
  chapters: (courseId: string) => Promise<Chapter[]>
  question: (courseId: string, chapterId: string, questionId: string) => Promise<Question | null>
}

/* Reads the words of the favorites, and each course with its chapters only once. `gone` lists
   the favorites whose question, chapter or course was removed. Removing a course or a chapter
   leaves what is inside behind, so all three are checked. A failed read rejects the whole call,
   so that nothing is taken for removed */
export async function findFavorites(favorites: FavoriteWord[], read: FavoriteReaders) {
  const courses = new Map<string, Promise<{ name: string; chapters: Chapter[] } | null>>()
  function readCourse(courseId: string) {
    let found = courses.get(courseId)
    if (!found) {
      found = Promise.all([read.course(courseId), read.chapters(courseId)]).then(
        ([course, chapters]) => course && { name: course.name, chapters },
      )
      courses.set(courseId, found)
    }
    return found
  }

  const found: Record<string, FavoriteDetails> = {}
  const gone: string[] = []
  await Promise.all(
    favorites.map(async ({ id, courseId, chapterId }) => {
      const course = await readCourse(courseId)
      const chapter = course?.chapters.find((item) => item.id === chapterId)
      const question = chapter && (await read.question(courseId, chapterId, id))
      if (course && chapter && question) {
        found[id] = { question, courseName: course.name, chapterName: chapter.name }
      } else {
        gone.push(id)
      }
    }),
  )
  return { found, gone }
}
