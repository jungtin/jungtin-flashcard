import { ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import { fetchChaptersFromServer } from '@/services/chapter-repository'
import * as repository from '@/services/practice-repository'
import { fetchQuestion } from '@/services/question-repository'
import { useAuthStore } from '@/stores/auth'
import type { IncorrectWordMap, PracticeQuestion } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

export const useIncorrectWordStore = defineStore('incorrectWords', () => {
  const authStore = useAuthStore()
  /* The list of the open course, for the signed-in user */
  const words = shallowRef<IncorrectWordMap>({})
  const loaded = ref(false)
  let stop: Unsubscribe | null = null

  function unsubscribe() {
    stop?.()
    stop = null
    words.value = {}
    loaded.value = false
  }

  /* A visitor has no list */
  function subscribe(courseId: string) {
    unsubscribe()
    const userId = authStore.user?.id
    if (!userId) return
    stop = repository.watchIncorrectWords(
      userId,
      courseId,
      (data) => {
        words.value = data
        loaded.value = true
      },
      console.error,
    )
  }

  /* The questions of the listed words, read once. Words whose question or chapter was
     removed are taken off the list. Removing a chapter leaves its questions behind,
     so the chapter has to be checked too */
  async function loadQuestions(courseId: string): Promise<PracticeQuestion[]> {
    const userId = authStore.user?.id
    if (!userId) return []
    const [list, chapters] = await Promise.all([
      repository.fetchIncorrectWords(userId, courseId),
      fetchChaptersFromServer(courseId),
    ])
    const chapterIds = new Set(chapters.map(({ id }) => id))
    const found = await Promise.all(
      Object.entries(list).map(async ([id, { chapterId }]) => {
        const question = chapterIds.has(chapterId) ? await fetchQuestion(courseId, chapterId, id) : null
        return { id, question: question && { ...question, courseId, chapterId } }
      }),
    )

    const gone = found.filter(({ question }) => !question).map(({ id }) => id)
    /* not awaited: the practice doesn't depend on it, and the next visit tries again */
    if (gone.length && authStore.user?.id === userId) {
      repository.removeIncorrectWords(userId, courseId, gone).catch(console.error)
    }
    return found.flatMap(({ question }) => (question ? [question] : []))
  }

  return { words, loaded, subscribe, unsubscribe, loadQuestions }
})
