<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CmpChapterList from '@/components/chapter/CmpChapterList.vue'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useChapterStore } from '@/stores/chapters'
import { useCourseStore } from '@/stores/courses'

const props = defineProps<{ courseId: string }>()

const { t } = useI18n()
const courseStore = useCourseStore()
const chapterStore = useChapterStore()

watch(
  () => props.courseId,
  (courseId) => {
    courseStore.open(courseId)
    chapterStore.subscribe(courseId)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  courseStore.close()
  chapterStore.unsubscribe()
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
