import { ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/course-repository'
import { useToastStore } from '@/stores/toast'

export const useCourseStore = defineStore('courses', () => {
  const toast = useToastStore()
  const courses = shallowRef([])
  const currentCourse = ref(null)
  let stopList = null
  let stopCurrent = null

  function subscribe() {
    unsubscribe()
    stopList = repository.watchCourses((data) => (courses.value = data), console.error)
  }

  function unsubscribe() {
    stopList?.()
    stopList = null
  }

  function open(courseId) {
    close()
    stopCurrent = repository.watchCourse(courseId, (data) => (currentCourse.value = data), console.error)
  }

  function close() {
    stopCurrent?.()
    stopCurrent = null
    currentCourse.value = null
  }

  const create = (data) => toast.run('create', 'course', () => repository.createCourse(data))
  const update = (id, data) => toast.run('update', 'course', () => repository.updateCourse(id, data))
  const remove = (id) => toast.run('delete', 'course', () => repository.deleteCourse(id))

  return { courses, currentCourse, subscribe, unsubscribe, open, close, create, update, remove }
})
