import { computed, ref, shallowRef, watch } from 'vue'
import { defineStore } from 'pinia'
import { fetchChaptersFromServer } from '@/services/chapter-repository'
import { fetchCourse, fetchCoursesFromServer } from '@/services/course-repository'
import * as repository from '@/services/favorite-repository'
import { fetchQuestion } from '@/services/question-repository'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { findFavorites } from '@/utils/favorites'
import type { FavoriteWord } from '@/types'
import type { Unsubscribe } from 'firebase/firestore'

/* One listener for the whole app, since stars appear on several pages. It follows the signed-in user */
export const useFavoriteStore = defineStore('favorites', () => {
  const authStore = useAuthStore()
  const toast = useToastStore()
  /* The newest first */
  const favorites = shallowRef<FavoriteWord[]>([])
  const loaded = ref(false)
  const failed = ref(false)
  const ids = computed(() => new Set(favorites.value.map(({ id }) => id)))
  let stop: Unsubscribe | null = null

  function unsubscribe() {
    stop?.()
    stop = null
    favorites.value = []
    loaded.value = false
    failed.value = false
  }

  /* Also tries again after a failure. A visitor has no favorites */
  function subscribe() {
    unsubscribe()
    const userId = authStore.user?.id
    if (!userId) return
    stop = repository.watchFavorites(
      userId,
      (data) => {
        favorites.value = data
        loaded.value = true
      },
      (error) => {
        console.error(error)
        failed.value = true
      },
    )
  }

  /* Adds or removes a word. The listener updates the list, so only a failure is reported */
  function toggle({ id, courseId, chapterId }: Omit<FavoriteWord, 'createdAt'>) {
    const userId = authStore.user?.id
    if (!userId || !loaded.value) return
    if (ids.value.has(id)) {
      return toast.run('delete', 'favorite', () => repository.removeFavorite(userId, id), { quiet: true })
    }
    const write = () => repository.addFavorite(userId, { id, courseId, chapterId })
    return toast.run('save', 'favorite', write, { quiet: true })
  }

  /* The words of these favorites, read once. Those whose word no longer exists are removed,
     and those whose chapter moved are pointed at its new course */
  async function loadDetails(list: FavoriteWord[]) {
    const userId = authStore.user?.id
    if (!userId) return {}
    const { found, gone, moved } = await findFavorites(list, {
      courses: fetchCoursesFromServer,
      course: fetchCourse,
      chapters: fetchChaptersFromServer,
      question: fetchQuestion,
    })
    /* not awaited: the page doesn't depend on it, and the next visit tries again */
    if (authStore.user?.id === userId) {
      if (gone.length) repository.removeFavorites(userId, gone).catch(console.error)
      if (moved.length) repository.moveFavorites(userId, moved).catch(console.error)
    }
    return found
  }

  /* Nothing of one account may stay on screen. Synchronous, so that it has happened
     before anything else reacts to the new user */
  watch(() => authStore.user?.id, subscribe, { immediate: true, flush: 'sync' })

  return { favorites, ids, loaded, failed, subscribe, toggle, loadDetails }
})
