import { ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/course-repository'
import { useToastStore } from '@/stores/toast'
import type { Course, CourseData } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

export const useCourseStore = defineStore('courses', () => {
  const toast = useToastStore()
  const courses = shallowRef<Course[]>([])
  const loaded = ref(false)
  const currentCourse = ref<Course | null>(null)
  let stopList: Unsubscribe | null = null
  let stopCurrent: Unsubscribe | null = null

  function subscribe() {
    unsubscribe()
    stopList = repository.watchCourses((data) => {
        courses.value = data
        loaded.value = true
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

  const create = (data: CourseData) => toast.run('create', 'course', () => repository.createCourse(data))
  const update = (id: string, data: CourseData) => toast.run('update', 'course', () => repository.updateCourse(id, data))
  const remove = (id: string) => toast.run('delete', 'course', () => repository.deleteCourse(id))

  return { courses, loaded, currentCourse, subscribe, unsubscribe, open, close, create, update, remove }
})
