import { computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/chapter-repository'
import { useToastStore } from '@/stores/toast'
import { appendChapter, moveChapter, removeChapter, sortChapters } from '@/utils/chapter-order'

export const useChapterStore = defineStore('chapters', () => {
  const toast = useToastStore()
  const chapters = shallowRef([])
  const sortedChapters = computed(() => sortChapters(chapters.value))
  let courseId = null
  let stop = null

  function subscribe(id) {
    unsubscribe()
    courseId = id
    stop = repository.watchChapters(id, (data) => (chapters.value = data), console.error)
  }

  function unsubscribe() {
    stop?.()
    stop = null
    chapters.value = []
  }

  const add = (name) =>
    toast.run('create', 'chapter', () => {
      const chapter = { id: repository.newChapterId(courseId), name }
      return repository.commitChapterChanges(courseId, appendChapter(chapters.value, chapter))
    })

  const rename = (id, name) =>
    toast.run('update', 'chapter', () => repository.updateChapter(courseId, id, { name }))

  function move(id, offset) {
    const patches = moveChapter(chapters.value, id, offset)
    if (Object.keys(patches).length === 0) return
    return toast.run('update', 'chapter', () => repository.commitChapterChanges(courseId, { patches }))
  }

  const remove = (id) =>
    toast.run('delete', 'chapter', () =>
      repository.commitChapterChanges(courseId, {
        patches: removeChapter(chapters.value, id),
        removeId: id,
      }),
    )

  return { chapters, sortedChapters, subscribe, unsubscribe, add, rename, move, remove }
})
