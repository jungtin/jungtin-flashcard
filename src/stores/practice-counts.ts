import { shallowRef, watch } from 'vue'
import { defineStore } from 'pinia'
import { countRecords } from '@/services/practice-repository'
import { useAuthStore } from '@/stores/auth'

/* How often the signed-in user practised each chapter of the open course */
export const usePracticeCountStore = defineStore('practiceCounts', () => {
  const authStore = useAuthStore()
  /* By chapter id. A chapter is missing while its count is unknown */
  const counts = shallowRef<Record<string, number>>({})
  /* The newest read of each chapter asked for. Only its answer is used */
  const latest = new Map<string, number>()
  let reads = 0

  function set(chapterId: string, count?: number) {
    const next = { ...counts.value }
    if (count === undefined) delete next[chapterId]
    else next[chapterId] = count
    counts.value = next
  }

  async function read(chapterId: string) {
    const userId = authStore.user?.id
    if (!userId) return
    const id = ++reads
    latest.set(chapterId, id)
    try {
      const count = await countRecords(userId, chapterId)
      if (latest.get(chapterId) === id) set(chapterId, count)
    } catch (error) {
      /* no message: the chapter just looks as usual. An older number would be wrong */
      console.error(error)
      if (latest.get(chapterId) === id) set(chapterId)
    }
  }

  /* Reads the chapters not asked for yet. A count is not a listener */
  function load(chapterIds: string[]) {
    chapterIds.filter((id) => !latest.has(id)).forEach(read)
  }

  /* After a practice. A chapter that is not on screen is read when its course opens */
  function refresh(chapterId: string) {
    if (latest.has(chapterId)) read(chapterId)
  }

  function clear() {
    latest.clear()
    counts.value = {}
  }

  /* Nothing of one account may stay on screen. Synchronous, so that it has happened
     before anything else reacts to the new user */
  watch(() => authStore.user?.id, clear, { flush: 'sync' })

  return { counts, load, refresh, clear }
})
