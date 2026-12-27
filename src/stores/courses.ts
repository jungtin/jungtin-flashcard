import { ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/course-repository'
import { fetchStillUrls, findGifId, findRandomGifId } from '@/services/giphy-service'
import { useToastStore } from '@/stores/toast'
import type { Course, CourseData } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

export const useCourseStore = defineStore('courses', () => {
  const toast = useToastStore()
  const courses = shallowRef<Course[]>([])
  const loaded = ref(false)
  const covers = shallowRef<Record<string, string>>({}) // cover URL by GIF id
  const currentCourse = ref<Course | null>(null)
  let stopList: Unsubscribe | null = null
  let stopCurrent: Unsubscribe | null = null

  function subscribe() {
    unsubscribe()
    stopList = repository.watchCourses((data) => {
        courses.value = data
        loaded.value = true
        loadCovers(data)
      }, console.error)
  }

  function unsubscribe() {
    stopList?.()
    stopList = null
  }

  function open(courseId: string) {
    close()
    stopCurrent = repository.watchCourse(courseId, (data) => (currentCourse.value = data), console.error)
  }

  function close() {
    stopCurrent?.()
    stopCurrent = null
    currentCourse.value = null
  }

  async function loadCovers(list: Course[]) {
    const missing = list.flatMap(({ gifId }) => (gifId && !covers.value[gifId] ? [gifId] : []))
    if (!missing.length) return
    try {
      const urls = await fetchStillUrls([...new Set(missing)])
      covers.value = { ...covers.value, ...urls }
    } catch (error) {
      console.error(error)
    }
  }

  /* A cover is a nice extra: a GIPHY problem must never stop a course from being saved */
  async function withCover(data: CourseData): Promise<CourseData> {
    try {
      const gifId = await findGifId(data.name)
      return gifId ? { ...data, gifId } : data
    } catch (error) {
      console.error(error)
      return data
    }
  }

  const create = (data: CourseData) =>
    toast.run('create', 'course', async () => repository.createCourse(await withCover(data)))

  /* Courses made before covers existed get one the next time they are saved */
  const update = (id: string, data: CourseData) =>
    toast.run('update', 'course', async () => {
      const hasCover = !!courses.value.find((course) => course.id === id)?.gifId
      return repository.updateCourse(id, hasCover ? data : await withCover(data))
    })

  /* The courses whose picture is being changed */
  const changingCovers = shallowRef<ReadonlySet<string>>(new Set())

  /* A random picture, about the name when GIPHY has one. The listener then loads it */
  async function changeCover({ id, name, description, gifId }: Course) {
    if (changingCovers.value.has(id)) return
    changingCovers.value = new Set([...changingCovers.value, id])
    await toast.run('update', 'course', async () => {
      const next = await findRandomGifId(name, gifId)
      if (!next) throw new Error('GIPHY has no other picture for this course')
      await repository.updateCourse(id, { name, description, gifId: next })
    })
    changingCovers.value = new Set([...changingCovers.value].filter((item) => item !== id))
  }

  const remove = (id: string) => toast.run('delete', 'course', () => repository.deleteCourse(id))

  return {
    courses, loaded, covers, currentCourse, changingCovers,
    subscribe, unsubscribe, open, close, create, update, changeCover, remove,
  }
})
