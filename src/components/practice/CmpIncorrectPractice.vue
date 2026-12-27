<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CmpPracticeOutcome from '@/components/practice/CmpPracticeOutcome.vue'
import CmpPractice from '@/components/question/CmpPractice.vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useAuthStore } from '@/stores/auth'
import { useIncorrectWordStore } from '@/stores/incorrect-words'
import { usePracticeRecordStore } from '@/stores/practice-records'
import { PASS_PERCENT } from '@/utils/incorrect-words'
import type { PracticeQuestion, PracticeResult } from '@/types'

/* Practice of the words the user gets wrong, from all chapters of a course.
   It is not a chapter, so the last played chapter stays as it was */
const props = defineProps<{ courseId: string }>()

const { t } = useI18n()
const authStore = useAuthStore()
const incorrectStore = useIncorrectWordStore()
const recordStore = usePracticeRecordStore()

const found = shallowRef<PracticeQuestion[]>([])
const fetching = ref(true)
/* Those of them still on the list, so that practising again leaves out the ones that are done.
   Reading the list once more after saving would not do: while it is being watched, such a read
   can answer with what was there before the save */
const questions = computed(() => found.value.filter(({ id }) => id in incorrectStore.words))
const loading = computed(() => fetching.value || !incorrectStore.loaded)
const failed = ref(false)
/* Once a practice has started, it and its result stay on screen, even if the list is now empty */
const started = ref(false)
const recordId = ref<string | null>(null)
let request = 0

async function load() {
  const current = ++request
  failed.value = false
  try {
    const list = await incorrectStore.loadQuestions(props.courseId)
    if (current !== request) return
    found.value = list
    fetching.value = false
  } catch (error) {
    console.error(error)
    if (current === request) failed.value = true
  }
}

/* Nothing of the previous course or account stays */
watch(
  [() => props.courseId, () => authStore.user?.id],
  ([, userId]) => {
    request++
    found.value = []
    fetching.value = true
    failed.value = false
    started.value = false
    recordId.value = null
    if (userId) load()
  },
  { immediate: true },
)

function save(result: PracticeResult) {
  recordId.value = recordStore.save(props.courseId, null, result)
}
</script>

<template>
  <section class="grid min-w-0 content-start gap-4">
    <h2 class="text-lg font-semibold">{{ t('incorrect.practice') }}</h2>

    <p v-if="!authStore.ready" class="text-muted-foreground">{{ t('incorrect.loading') }}</p>
    <Empty v-else-if="!authStore.user" class="border">
      <EmptyHeader>
        <EmptyDescription>{{ t('incorrect.signIn') }}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" @click="authStore.signIn">{{ t('auth.signIn') }}</Button>
      </EmptyContent>
    </Empty>
    <div v-else-if="failed && !started" class="flex flex-wrap items-center gap-3">
      <p class="text-destructive">{{ t('incorrect.loadFailed') }}</p>
      <Button variant="secondary" size="sm" @click="load">{{ t('result.retry') }}</Button>
    </div>
    <Empty v-else-if="!loading && !questions.length && !started" class="border">
      <EmptyHeader>
        <EmptyTitle>{{ t('incorrect.empty') }}</EmptyTitle>
        <EmptyDescription>{{ t('incorrect.emptyHint', { percent: PASS_PERCENT }) }}</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <CmpPractice
      v-else
      :key="`${courseId}:${recordStore.session}`"
      :questions="questions"
      :loading="loading"
      @start="started = true"
      @finish="save"
    >
      <template #result="{ result, questions: practised }">
        <CmpPracticeOutcome :result="result" :record-id="recordId" :questions="practised" />
      </template>
    </CmpPractice>
  </section>
</template>
