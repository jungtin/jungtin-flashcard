<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import CmpChapterList from '@/components/chapter/CmpChapterList.vue'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useLastChapter } from '@/composables/use-last-chapter'
import { useAuthStore } from '@/stores/auth'
import { useChapterStore } from '@/stores/chapters'
import { useCourseStore } from '@/stores/courses'
import { useIncorrectWordStore } from '@/stores/incorrect-words'
import { usePracticeCountStore } from '@/stores/practice-counts'

const props = defineProps<{ courseId: string }>()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const lastChapter = useLastChapter()
const courseStore = useCourseStore()
const chapterStore = useChapterStore()
const authStore = useAuthStore()
const incorrectStore = useIncorrectWordStore()
const countStore = usePracticeCountStore()

watch(
  () => props.courseId,
  (courseId) => {
    courseStore.open(courseId)
    chapterStore.subscribe(courseId)
    countStore.clear()
  },
  { immediate: true },
)

watch(
  [() => props.courseId, () => authStore.user?.id],
  ([courseId]) => incorrectStore.subscribe(courseId),
  { immediate: true },
)

/* The store clears the counts itself when the user changes */
watch(
  [() => chapterStore.chapters, () => authStore.user?.id],
  ([chapters]) => countStore.load(chapters.map(({ id }) => id)),
  { immediate: true },
)

/* Without a chapter in the address, continue with the last played one if it still exists */
watch(
  [() => route.name, () => chapterStore.loaded],
  ([name, loaded]) => {
    const chapterId = lastChapter.value[props.courseId]
    if (name !== 'course-detail' || !loaded || !chapterStore.chapters.some(({ id }) => id === chapterId)) return
    router.replace({ name: 'question-listing', params: { courseId: props.courseId, chapterId } })
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  courseStore.close()
  chapterStore.unsubscribe()
  incorrectStore.unsubscribe()
  countStore.clear()
})
</script>

<template>
  <main class="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[18rem_minmax(0,1fr)]">
    <CmpChapterList />
    <router-view v-slot="{ Component }">
      <component :is="Component" v-if="Component" />
      <Empty v-else class="border">
        <EmptyHeader>
          <EmptyTitle>{{ t('chapter.pick') }}</EmptyTitle>
          <EmptyDescription>{{ t('chapter.pickHint') }}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </router-view>
  </main>
</template>
