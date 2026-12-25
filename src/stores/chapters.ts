import { computed, ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/chapter-repository'
import { useToastStore } from '@/stores/toast'
import { appendChapter, moveChapter, removeChapter, sortChapters } from '@/utils/chapter-order'
import type { Chapter } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

export const useChapterStore = defineStore('chapters', () => {
  const toast = useToastStore()
  const chapters = shallowRef<Chapter[]>([])
  const loaded = ref(false)
  const sortedChapters = computed(() => sortChapters(chapters.value))
  let courseId: string | null = null
  let stop: Unsubscribe | null = null

  function requireCourseId() {
    if (!courseId) throw new Error('No course is open')
    return courseId
  }

  function subscribe(id: string) {
    unsubscribe()
    courseId = id
    stop = repository.watchChapters(id, (data) => {
        chapters.value = data
        loaded.value = true
      }, console.error)
  }

  function unsubscribe() {
    stop?.()
    stop = null
    chapters.value = []
    loaded.value = false
  }

  const add = (name: string) =>
    toast.run('create', 'chapter', () => {
      const id = requireCourseId()
      const chapter = { id: repository.newChapterId(id), name }
      return repository.commitChapterChanges(id, appendChapter(chapters.value, chapter))
    })

  const rename = (id: string, name: string) =>
    toast.run('update', 'chapter', () => repository.updateChapter(requireCourseId(), id, { name }))

  function move(id: string, offset: -1 | 1) {
    const patches = moveChapter(chapters.value, id, offset)
    if (Object.keys(patches).length === 0) return
    return toast.run('update', 'chapter', () => repository.commitChapterChanges(requireCourseId(), { patches }))
  }

  const remove = (id: string) =>
    toast.run('delete', 'chapter', () =>
      repository.commitChapterChanges(requireCourseId(), {
        patches: removeChapter(chapters.value, id),
        removeId: id,
      }),
    )

  return { chapters, loaded, sortedChapters, subscribe, unsubscribe, add, rename, move, remove }
})
