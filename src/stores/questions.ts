import { ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/question-repository'
import { useToastStore } from '@/stores/toast'
import type { Question, QuestionData } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

export const useQuestionStore = defineStore('questions', () => {
  const toast = useToastStore()
  const questions = shallowRef<Question[]>([])
  const loaded = ref(false)
  let path: [courseId: string, chapterId: string] | null = null
  let stop: Unsubscribe | null = null

  function requirePath() {
    if (!path) throw new Error('No chapter is open')
    return path
  }

  function subscribe(courseId: string, chapterId: string) {
    unsubscribe()
    path = [courseId, chapterId]
    stop = repository.watchQuestions(
      courseId,
      chapterId,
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

  const create = (data: QuestionData) => toast.run('create', 'question', () => repository.createQuestion(...requirePath(), data))
  const createMany = (list: QuestionData[]) =>
    toast.run('create', 'question bulk', () => repository.createQuestions(...requirePath(), list))
  const update = (id: string, data: Partial<QuestionData>) =>
    toast.run('update', 'question', () => repository.updateQuestion(...requirePath(), id, data))
  const remove = (id: string) => toast.run('delete', 'question', () => repository.deleteQuestion(...requirePath(), id))

  return { questions, loaded, subscribe, unsubscribe, create, createMany, update, remove }
})
