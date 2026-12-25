<script setup>
import { onUnmounted, watch } from 'vue'
import { useQuestionStore } from '@/stores/questions'

const props = defineProps({
  courseId: { type: String, required: true },
  chapterId: { type: String, required: true },
})

const questionStore = useQuestionStore()
const tabs = [
  { name: 'question-practice', label: 'Practice', style: 'btn-success' },
  { name: 'question-modification', label: 'Modification', style: 'btn-primary' },
  { name: 'question-listing', label: 'Listing', style: 'btn-info' },
  { name: 'question-add-bulk', label: 'Add Bulk', style: 'btn-warning' },
]

watch(
  () => [props.courseId, props.chapterId],
  ([courseId, chapterId]) => questionStore.subscribe(courseId, chapterId),
  { immediate: true },
)
onUnmounted(questionStore.unsubscribe)
</script>

<template>
  <div id="question-tabs" class="d-flex flex-wrap gap-2 justify-content-around">
    <router-link v-for="tab in tabs" :key="tab.name" :class="['btn', tab.style]" :to="{ name: tab.name }">
      {{ tab.label }}
    </router-link>
  </div>
  <!-- the key gives every chapter a fresh component, so no state leaks between chapters -->
  <router-view :key="chapterId" />
</template>

<style scoped>
#question-tabs {
  border-bottom: 3px solid rgba(255, 255, 255, .4);
  padding: 20px 0;
}

#question-tabs .btn {
  min-width: 150px;
  box-shadow: 7px 7px 12px -4px rgba(255, 255, 255, 0.5);
}
</style>
