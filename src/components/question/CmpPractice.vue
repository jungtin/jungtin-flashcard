<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Timer, X } from '@lucide/vue'
import CmpPracticeSettings from '@/components/question/CmpPracticeSettings.vue'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { usePractice } from '@/composables/use-practice'
import { DEFAULT_SETTINGS, formatDuration } from '@/utils/practice'
import { targetsOf } from '@/utils/questions'
import type { PracticeQuestion, PracticeResult, PracticeSettings } from '@/types'

/* The game itself. It knows nothing about where the questions come from */
const props = defineProps<{ questions: PracticeQuestion[]; loading?: boolean }>()
const emit = defineEmits<{ start: []; finish: [result: PracticeResult] }>()

const { t } = useI18n()
const inputRef = useTemplateRef<InstanceType<typeof Input>>('input')
const inputElement = () => inputRef.value?.$el as HTMLInputElement | undefined
const composing = ref(false)

/* Called when the time runs out, with a word possibly half composed */
function readAnswer() {
  const element = inputElement()
  if (!element) return ''
  const typed = element.value
  /* leaving the field ends the composition, so it can't flow into the next word */
  if (composing.value) {
    element.blur()
    element.focus()
  }
  return typed
}

const {
  answer,
  card,
  elapsedMs,
  isCorrect,
  progress,
  remaining,
  result,
  secondsLeft,
  settings,
  skip,
  start,
  stop,
  submit,
  timedOut,
} = usePractice({ readAnswer })

const settingsOpen = ref(false)
const reversed = computed(() => settings.value?.reversed ?? false)

/* Ask for the settings as soon as there is something to practise */
const ready = computed(() => !props.loading && props.questions.length > 0)
watch(
  ready,
  (value) => {
    if (value && !settings.value) settingsOpen.value = true
  },
  { immediate: true },
)
watch(result, (value) => {
  if (value) emit('finish', value)
})
onBeforeUnmount(stop)

function begin(chosen: PracticeSettings) {
  if (!props.questions.length) return
  start(props.questions, chosen)
  emit('start')
}

/* The dialog would give the focus back to whatever opened it */
function focusAnswer(event: Event) {
  if (!card.value) return
  event.preventDefault()
  inputElement()?.focus()
}

/* The word form belongs to the original word, so it must not appear beside the learning word */
const originalShown = computed(() => reversed.value === (isCorrect.value !== null))

const cardColor = computed(() => {
  if (isCorrect.value === null) return 'bg-primary text-primary-foreground'
  return isCorrect.value ? 'bg-success text-success-foreground' : 'bg-destructive text-white'
})

const verdict = computed(() => {
  if (isCorrect.value) return 'practice.correct'
  return timedOut.value ? 'practice.timeUp' : 'practice.incorrect'
})

/* While typing Japanese, Enter and Esc belong to the keyboard's word picker */
function onKey(event: KeyboardEvent, action: () => void) {
  if (!event.isComposing && !event.repeat) action()
}
</script>

<template>
  <div>
    <template v-if="!settings">
      <p v-if="loading" class="text-muted-foreground">{{ t('practice.loading') }}</p>
      <CmpQuestionEmpty v-else-if="!questions.length" />
      <div v-else class="flex justify-center py-12">
        <Button size="lg" @click="settingsOpen = true">{{ t('practice.start') }}</Button>
      </div>
    </template>

    <div v-else class="grid gap-4">
      <div class="flex items-center justify-between text-sm tabular-nums">
        <span class="flex items-center gap-1.5">
          <Timer class="size-4" aria-hidden="true" />
          <span class="sr-only">{{ t('practice.totalTime') }}</span>
          {{ formatDuration(elapsedMs) }}
        </span>
        <span v-if="card" :class="['text-2xl font-semibold', isCorrect !== null && 'text-muted-foreground']">
          <span class="sr-only">{{ t('practice.timeLeft') }}</span>
          {{ secondsLeft }}
        </span>
      </div>

      <div class="flex items-center gap-4">
        <Progress
          class="h-2 [&_[data-slot=progress-indicator]]:bg-persimmon"
          :model-value="progress"
          :aria-label="t('practice.progress')"
        />
        <span class="text-sm tabular-nums">{{ progress }}%</span>
      </div>

      <Card
        id="flashcard"
        aria-live="polite"
        :class="['min-h-72 items-center justify-center px-6 text-center transition-colors', cardColor]"
      >
        <template v-if="!card">
          <p class="text-3xl font-semibold">{{ t('practice.done') }}</p>
          <p class="text-lg tabular-nums">{{ t('practice.totalTime') }}: {{ formatDuration(elapsedMs) }}</p>
          <Button variant="secondary" :disabled="!ready" @click="settingsOpen = true">{{ t('practice.again') }}</Button>
        </template>
        <p v-else-if="isCorrect === null" class="text-4xl font-semibold wrap-anywhere sm:text-5xl">{{ card.question }}</p>
        <template v-else>
          <p class="flex items-center gap-2 text-xl font-medium">
            <component :is="isCorrect ? Check : X" /> {{ t(verdict) }}
          </p>
          <p class="text-4xl font-semibold wrap-anywhere sm:text-5xl">{{ card.answers.join(' / ') }}</p>
        </template>
        <UIWordFormBadge v-if="card && originalShown" :word-form="card.wordForm" size="lg" />
      </Card>

      <template v-if="card">
        <!-- read-only while the answer shows, so that nothing typed flows into the next word -->
        <Input
          ref="input"
          v-model="answer"
          class="h-11"
          autocomplete="off"
          :readonly="isCorrect !== null"
          :aria-label="t('practice.placeholder')"
          :placeholder="t('practice.placeholder')"
          @compositionstart="composing = true"
          @compositionend="composing = false"
          @keydown.enter.exact="onKey($event, submit)"
          @keydown.esc.exact="onKey($event, skip)"
        />
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span><Kbd>Enter</Kbd> {{ t(isCorrect === null ? 'practice.check' : 'practice.next') }}</span>
          <span v-if="isCorrect === null"><Kbd>Esc</Kbd> {{ t('practice.skip') }}</span>
        </div>
      </template>
      <!-- the finished practice; the wrapper decides what to show and whether to save it -->
      <slot v-else-if="result" name="result" :result="result" />

      <template v-if="remaining.length">
        <p class="text-sm text-muted-foreground">{{ t('practice.rule', { count: settings.matchCount }) }}</p>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{{ t(reversed ? 'question.learning' : 'question.original') }}</TableHead>
              <TableHead class="text-right">{{ t('practice.times') }}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="question in remaining" :key="question.id">
              <TableCell class="whitespace-normal wrap-anywhere">
                {{ reversed ? targetsOf(question).join(' / ') : question.original }}
                <UIWordFormBadge v-if="!reversed" :word-form="question.wordForm" />
              </TableCell>
              <TableCell class="text-right tabular-nums">{{ question.answeredNumber }}/{{ settings.matchCount }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </template>
    </div>

    <CmpPracticeSettings
      v-model:open="settingsOpen"
      :initial="settings ?? DEFAULT_SETTINGS"
      @start="begin"
      @close-auto-focus="focusAnswer"
    />
  </div>
</template>
