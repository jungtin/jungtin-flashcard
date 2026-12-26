<script setup lang="ts">
import { computed } from 'vue'
import CmpPractice from '@/components/question/CmpPractice.vue'
import { useLastChapter } from '@/composables/use-last-chapter'
import { useQuestionStore } from '@/stores/questions'

/* Practice of the open chapter */
const props = defineProps<{ courseId: string; chapterId: string }>()

const questionStore = useQuestionStore()
const lastChapter = useLastChapter()
const questions = computed(() =>
  questionStore.questions.map((question) => ({ ...question, chapterId: props.chapterId })),
)
</script>

<template>
  <CmpPractice
    :questions="questions"
    :loading="!questionStore.loaded"
    @start="lastChapter[courseId] = chapterId"
  />
</template>
