<script setup lang="ts">
import { computed, ref } from 'vue'
import CmpPracticeOutcome from '@/components/practice/CmpPracticeOutcome.vue'
import CmpPractice from '@/components/question/CmpPractice.vue'
import { useLastChapter } from '@/composables/use-last-chapter'
import { useAuthStore } from '@/stores/auth'
import { useFavoriteStore } from '@/stores/favorites'
import { usePracticeRecordStore } from '@/stores/practice-records'
import { useQuestionStore } from '@/stores/questions'
import type { PracticeResult } from '@/types'

/* Practice of the open chapter */
const props = defineProps<{ courseId: string; chapterId: string }>()

const authStore = useAuthStore()
const favoriteStore = useFavoriteStore()
const questionStore = useQuestionStore()
const recordStore = usePracticeRecordStore()
const lastChapter = useLastChapter()
const questions = computed(() =>
  questionStore.questions.map((question) => ({ ...question, courseId: props.courseId, chapterId: props.chapterId })),
)

const recordId = ref<string | null>(null)
/* Saved as soon as the last word is graded, not when the result screen shows */
function save(result: PracticeResult) {
  recordId.value = recordStore.save(props.courseId, props.chapterId, result)
}
</script>

<template>
  <!-- the key starts the practice over when its user signs out -->
  <CmpPractice
    :key="recordStore.session"
    :questions="questions"
    :loading="!questionStore.loaded"
    :favorite-ids="authStore.user ? favoriteStore.ids : undefined"
    @start="lastChapter[courseId] = chapterId"
    @finish="save"
  >
    <template #result="{ result, questions: practised }">
      <CmpPracticeOutcome :result="result" :record-id="recordId" :questions="practised" />
    </template>
  </CmpPractice>
</template>
