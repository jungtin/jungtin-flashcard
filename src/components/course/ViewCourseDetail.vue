<script setup>
import { onUnmounted, watch } from 'vue'
import CmpChapterList from '@/components/chapter/CmpChapterList.vue'
import { useChapterStore } from '@/stores/chapters'
import { useCourseStore } from '@/stores/courses'

const props = defineProps({
  courseId: { type: String, required: true },
})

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

onUnmounted(() => {
  courseStore.close()
  chapterStore.unsubscribe()
})
</script>

<template>
  <div class="container">
    <div class="row mt-3">
      <CmpChapterList />
      <div class="col-12 col-md-8 bg-dark">
        <router-view />
      </div>
    </div>
  </div>
</template>
