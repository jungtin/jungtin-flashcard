import { ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/question-repository'
import { useToastStore } from '@/stores/toast'

export const useQuestionStore = defineStore('questions', () => {
  const toast = useToastStore()
  const questions = shallowRef([])
  const loaded = ref(false)
  let path = null
  let stop = null

  function subscribe(courseId, chapterId) {
    unsubscribe()
    path = [courseId, chapterId]
    stop = repository.watchQuestions(
      ...path,
      (data) => {
        questions.value = data
        loaded.value = true
      },
      console.error,
    )
  }

  function unsubscribe() {
    stop?.()
    stop = null
    questions.value = []
    loaded.value = false
  }

  const create = (data) => toast.run('create', 'question', () => repository.createQuestion(...path, data))
  const createMany = (list) =>
    toast.run('create', 'question bulk', () => repository.createQuestions(...path, list))
  const update = (id, data) =>
    toast.run('update', 'question', () => repository.updateQuestion(...path, id, data))
  const remove = (id) => toast.run('delete', 'question', () => repository.deleteQuestion(...path, id))

  return { questions, loaded, subscribe, unsubscribe, create, createMany, update, remove }
})
