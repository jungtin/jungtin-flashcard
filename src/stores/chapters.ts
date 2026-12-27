import { computed, ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import * as repository from '@/services/chapter-repository'
import { prepareIncorrectWordMove } from '@/services/practice-repository'
import { copyQuestions, deleteQuestions, fetchStoredQuestions } from '@/services/question-repository'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { appendChapter, moveChapter, removeChapter, sortChapters, transferChapter } from '@/utils/chapter-order'
import type { Chapter } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

export const useChapterStore = defineStore('chapters', () => {
  const toast = useToastStore()
  const authStore = useAuthStore()
  /* The chapter on its way to another course. Only one moves at a time */
  const movingId = ref<string | null>(null)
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

  /* Firestore can't move a document, so the chapter is copied, keeping every id. Everything
     that decides what is written is read from the server, and the old chapter stays as it is
     until the new one replaces it in a single transaction */
  async function copyToCourse(fromId: string, toId: string, chapterId: string) {
    const [source, destination] = await Promise.all([
      repository.fetchChaptersFromServer(fromId),
      repository.fetchChaptersFromServer(toId),
    ])
    /* never go on with a chapter that has already moved: its old place looks empty, and the
       questions at the new one would be taken for leftovers */
    if (!source.some(({ id }) => id === chapterId) || destination.some(({ id }) => id === chapterId)) {
      throw new Error('The chapter was moved or removed in the meantime')
    }
    const [questions, existing] = await Promise.all([
      fetchStoredQuestions(fromId, chapterId),
      fetchStoredQuestions(toId, chapterId),
    ])

    const before = { chapterId, presentIn: fromId, absentFrom: toId }
    /* an earlier attempt or move can have left questions there, which must not come back */
    const ids = new Set(questions.map(({ id }) => id))
    const leftovers = existing.flatMap(({ id }) => (ids.has(id) ? [] : [id]))
    await deleteQuestions(toId, leftovers, before)
    await copyQuestions(toId, questions, before)

    const transfer = transferChapter(source, destination, chapterId)
    const userId = authStore.user?.id
    await repository.commitChapterMove(fromId, toId, transfer, { source, destination }, async (transaction) =>
      userId ? prepareIncorrectWordMove(transaction, userId, { chapterId, fromId, toId }) : () => {},
    )

    /* the chapter has moved. Old questions that can't be deleted stay behind unseen */
    await deleteQuestions(fromId, [...ids], { chapterId, presentIn: toId, absentFrom: fromId }).catch(console.error)
  }

  /* The chapter goes to the end of the other course. Returns true when it has moved */
  async function moveToCourse(chapterId: string, toId: string) {
    if (movingId.value) return false
    movingId.value = chapterId
    try {
      return await toast.run('move', 'chapter', () => copyToCourse(requireCourseId(), toId, chapterId))
    } finally {
      movingId.value = null
    }
  }

  return { chapters, loaded, sortedChapters, movingId, subscribe, unsubscribe, add, rename, move, remove, moveToCourse }
})
