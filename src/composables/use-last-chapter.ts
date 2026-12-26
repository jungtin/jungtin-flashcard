import { useLocalStorage } from '@vueuse/core'

/* The last played chapter of each course, by course id. Kept in this browser only. */
export function useLastChapter() {
  return useLocalStorage<Record<string, string>>('last-chapters', {})
}
