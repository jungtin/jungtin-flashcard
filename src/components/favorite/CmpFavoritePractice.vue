<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import CmpPracticeOutcome from '@/components/practice/CmpPracticeOutcome.vue'
import CmpPractice from '@/components/question/CmpPractice.vue'
import { Button } from '@/components/ui/button'
import { usePracticeRecordStore } from '@/stores/practice-records'
import type { PracticeQuestion, PracticeResult } from '@/types'

/* Practice of the words picked on the Favorites page, from any courses. They have no course in
   common, so neither the incorrect words nor the last played chapter change */
defineProps<{ questions: PracticeQuestion[] }>()

const { t } = useI18n()
const router = useRouter()
const recordStore = usePracticeRecordStore()

const recordId = ref<string | null>(null)
function save(result: PracticeResult) {
  recordId.value = recordStore.save(null, null, result)
}
</script>

<template>
  <section class="grid min-w-0 content-start gap-4">
    <!-- the list is always the page before: without one, the Favorites page doesn't show this -->
    <Button variant="ghost" size="sm" class="justify-self-start" @click="router.back()">
      <ArrowLeft aria-hidden="true" /> {{ t('favorite.back') }}
    </Button>
    <CmpPractice :key="recordStore.session" :questions="questions" @finish="save">
      <template #result="{ result, questions: practised }">
        <CmpPracticeOutcome :result="result" :record-id="recordId" :questions="practised" />
      </template>
    </CmpPractice>
  </section>
</template>
