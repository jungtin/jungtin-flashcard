import { computed, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFavoriteStore } from '@/stores/favorites'
import { keepExisting, setSelected, toPracticeQuestions } from '@/utils/favorite-selection'
import type { FavoriteDetails, FavoriteWord, PracticeQuestion } from '@/types'

interface Options {
  /* The favorites on this page */
  favorites: () => FavoriteWord[]
  /* Changes when nothing of the page before may stay, such as for another account */
  scope: () => string | undefined
  /* Route names of the list and of the practice, which is a child of the list */
  listRoute: string
  practiceRoute: string
}

/* Picking favorite words from a list and practising them */
export function useFavoritePractice({ favorites, scope, listRoute, practiceRoute }: Options) {
  const route = useRoute()
  const router = useRouter()
  const favoriteStore = useFavoriteStore()

  /* The words read so far, by question id */
  const details = shallowRef<Record<string, FavoriteDetails>>({})
  const failed = ref(false)
  const requested = new Set<string>()
  let session = 0

  /* Reads only the words not read yet, so starring one doesn't load the list again */
  async function load() {
    const missing = favorites().filter(({ id }) => !requested.has(id))
    if (!missing.length || failed.value) return
    const current = session
    missing.forEach(({ id }) => requested.add(id))
    try {
      const found = await favoriteStore.loadDetails(missing)
      if (current === session) details.value = { ...details.value, ...found }
    } catch (error) {
      console.error(error)
      if (current !== session) return
      missing.forEach(({ id }) => requested.delete(id))
      failed.value = true
    }
  }

  function retry() {
    failed.value = false
    if (favoriteStore.failed) favoriteStore.subscribe()
    else load()
  }

  /* The words ticked for a practice, by question id */
  const selected = shallowRef<ReadonlySet<string>>(new Set())
  /* The words of the running practice, fixed when it opens: removing a star doesn't take one out */
  const practice = shallowRef<PracticeQuestion[]>([])
  const practising = computed(() => route.name === practiceRoute)

  watch(scope, () => {
    session++
    requested.clear()
    details.value = {}
    failed.value = false
    selected.value = new Set()
    practice.value = []
  })
  watch(favorites, load, { immediate: true })

  const words = computed(() =>
    favorites().flatMap((favorite) => {
      const found = details.value[favorite.id]
      return found ? [{ ...favorite, ...found }] : []
    }),
  )

  watch(words, (list) => {
    selected.value = keepExisting(selected.value, list)
  })

  const select = (ids: string[], checked: boolean) => (selected.value = setSelected(selected.value, ids, checked))

  function startPractice() {
    practice.value = toPracticeQuestions(words.value, selected.value)
    router.push({ name: practiceRoute })
    window.scrollTo(0, 0)
  }

  watch(practising, (value) => {
    if (!value) practice.value = []
  })
  /* After a reload, going forward or signing out there is nothing to practise: show the list */
  watch(
    [practising, practice],
    ([value, list]) => {
      if (value && !list.length) router.replace({ name: listRoute })
    },
    { immediate: true },
  )

  return { words, failed, retry, selected, select, practice, practising, startPractice }
}
