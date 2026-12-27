import { ref, shallowRef, watch } from 'vue'
import { defineStore } from 'pinia'
import { fetchChapters } from '@/services/chapter-repository'
import * as repository from '@/services/practice-repository'
import { useAuthStore } from '@/stores/auth'
import { usePracticeCountStore } from '@/stores/practice-counts'
import { useToastStore } from '@/stores/toast'
import type { ChapterNames } from '@/utils/chapter-location'
import type { PracticeRecord, PracticeResult } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

export interface RecordSave {
  userId: string
  record: PracticeRecord
  status: 'saving' | 'saved' | 'failed'
}

export const PAGE_SIZE = 20

export const usePracticeRecordStore = defineStore('practiceRecords', () => {
  const authStore = useAuthStore()
  const toast = useToastStore()
  const countStore = usePracticeCountStore()
  /* The practices finished since the app was opened. A failed one stays until it is saved */
  const saves = shallowRef<RecordSave[]>([])
  /* Grows when someone leaves their account, so that a running practice starts over */
  const session = ref(0)
  const history = shallowRef<PracticeRecord[]>([])
  const loaded = ref(false)
  const failed = ref(false)
  const hasMore = ref(false)
  const chapterNames = shallowRef<ChapterNames>({})
  const requested = new Set<string>()
  let pageSize = PAGE_SIZE
  let stop: Unsubscribe | null = null

  function setStatus(id: string, status: RecordSave['status']) {
    saves.value = saves.value.map((item) => (item.record.id === id ? { ...item, status } : item))
  }

  async function write(id: string) {
    const item = saves.value.find(({ record }) => record.id === id)
    if (!item || item.userId !== authStore.user?.id) return
    setStatus(id, 'saving')
    /* offline this fails after a few attempts, and the user can try again */
    const ok = await toast.run('save', 'record', () => repository.saveRecord(item.userId, item.record))
    setStatus(id, ok ? 'saved' : 'failed')
    const { chapterId } = item.record
    if (ok && chapterId !== null) countStore.refresh(chapterId)
  }

  /* Returns the id of the record, or null for a visitor, whose practice is not saved */
  function save(courseId: string | null, chapterId: string | null, result: PracticeResult) {
    const userId = authStore.user?.id
    if (!userId) return null
    const record = { ...result, id: repository.newRecordId(userId), courseId, chapterId }
    saves.value = [...saves.value, { userId, record, status: 'saving' }]
    write(record.id)
    return record.id
  }

  function retry(id: string) {
    if (saves.value.find(({ record }) => record.id === id)?.status === 'failed') return write(id)
  }

  async function loadChapterNames(courseId: string) {
    if (requested.has(courseId)) return
    requested.add(courseId)
    const askedIn = session.value
    try {
      const chapters = await fetchChapters(courseId)
      if (askedIn !== session.value) return
      const names = Object.fromEntries(chapters.map(({ id, name }) => [id, name]))
      chapterNames.value = { ...chapterNames.value, [courseId]: names }
    } catch (error) {
      console.error(error)
      requested.delete(courseId)
    }
  }

  function listen() {
    stop?.()
    stop = null
    const userId = authStore.user?.id
    if (!userId) return
    failed.value = false
    /* one more than is shown, to know whether there is another page */
    stop = repository.watchRecords(
      userId,
      pageSize + 1,
      (records) => {
        hasMore.value = records.length > pageSize
        history.value = records.slice(0, pageSize)
        loaded.value = true
        /* favorites have no course, so no chapter names to read */
        history.value.forEach(({ courseId }) => courseId !== null && loadChapterNames(courseId))
      },
      (error) => {
        console.error(error)
        failed.value = true
      },
    )
  }

  function unsubscribe() {
    stop?.()
    stop = null
    pageSize = PAGE_SIZE
    history.value = []
    loaded.value = false
    failed.value = false
    hasMore.value = false
    chapterNames.value = {}
    requested.clear()
  }

  function subscribe() {
    unsubscribe()
    listen()
  }

  function loadMore() {
    pageSize += PAGE_SIZE
    listen()
  }

  /* Nothing of one account may stay on screen or be saved after leaving it.
     Synchronous, so that it has happened before anything else reacts to the new user */
  watch(
    () => authStore.user?.id,
    (_, previous) => {
      if (!previous) return
      session.value++
      saves.value = []
      unsubscribe()
    },
    { flush: 'sync' },
  )

  return {
    saves,
    session,
    history,
    loaded,
    failed,
    hasMore,
    chapterNames,
    loadChapterNames,
    save,
    retry,
    subscribe,
    unsubscribe,
    loadMore,
  }
})
