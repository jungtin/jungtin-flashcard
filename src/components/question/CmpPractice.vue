<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Timer, X } from '@lucide/vue'
import CmpFavoriteStar from '@/components/favorite/CmpFavoriteStar.vue'
import CmpPracticeSettings from '@/components/question/CmpPracticeSettings.vue'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIPhrase from '@/components/question/UIPhrase.vue'
import UIStreakBurst from '@/components/question/UIStreakBurst.vue'
import UIStreakCount from '@/components/question/UIStreakCount.vue'
import UIStreakFlame from '@/components/question/UIStreakFlame.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCaretPosition } from '@/composables/use-caret-position'
import { usePractice } from '@/composables/use-practice'
import { favoritesAmong } from '@/utils/favorite-selection'
import { DEFAULT_SETTINGS, formatDuration } from '@/utils/practice'
import { targetsOf } from '@/utils/questions'
import { FLAME_FROM } from '@/utils/streak'
import type { PracticeQuestion, PracticeResult, PracticeSettings } from '@/types'

/* The game itself. It knows nothing about where the questions come from.
   With `favoriteIds`, the settings offer to practise only those of them */
const props = defineProps<{ questions: PracticeQuestion[]; loading?: boolean; favoriteIds?: ReadonlySet<string> }>()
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
  current,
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
  streak,
  submit,
  timedOut,
} = usePractice({ readAnswer })

const { x: caretLeft, focused: answerFocused } = useCaretPosition(
  () => inputElement(),
  () => answer.value,
)
/* The effect of the last correct Enter, until its animation ends */
const burst = ref<{ id: number; streak: number } | null>(null)
let bursts = 0

/* Only an Enter that answers correctly sets off the effect, not the countdown */
function enter() {
  const answering = isCorrect.value === null
  submit()
  if (answering && isCorrect.value) {
    burst.value = { id: ++bursts, streak: streak.value }
  }
}

const settingsOpen = ref(false)
const reversed = computed(() => settings.value?.reversed ?? false)
/* How a word is named in the direction of the practice */
const wordOf = (question: PracticeQuestion) => (reversed.value ? targetsOf(question).join(' / ') : question.original)

const favorites = computed(() => props.favoriteIds && favoritesAmong(props.questions, props.favoriteIds))
/* Kept for "Practise again". Not part of the settings, so it isn't saved */
const onlyFavorites = ref(false)
/* The words of this practice, for the stars of its result. `questions` can lose some on saving */
const practised = shallowRef<PracticeQuestion[]>([])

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

function begin(chosen: PracticeSettings, favoritesOnly: boolean) {
  /* picked now, so that starring a word during the practice changes nothing */
  const list = favoritesOnly ? (favorites.value ?? []) : props.questions
  if (!list.length) return
  onlyFavorites.value = favoritesOnly
  practised.value = list
  burst.value = null
  start(list, chosen)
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
      <!-- tall enough for the streak at its largest, so that nothing moves when it appears -->
      <div class="relative flex h-14 items-center justify-between text-sm tabular-nums">
        <span class="flex items-center gap-1.5">
          <Timer class="size-4" aria-hidden="true" />
          <span class="sr-only">{{ t('practice.totalTime') }}</span>
          {{ formatDuration(elapsedMs) }}
        </span>
        <span v-if="card" :class="['text-2xl font-semibold', isCorrect !== null && 'text-muted-foreground']">
          <span class="sr-only">{{ t('practice.timeLeft') }}</span>
          {{ secondsLeft }}
        </span>
        <div v-if="card" class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <UIStreakCount :streak="streak" />
        </div>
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
        :class="['relative min-h-72 items-center justify-center px-6 text-center transition-colors', cardColor]"
      >
        <!-- only once graded, so that nothing distracts while answering -->
        <CmpFavoriteStar
          v-if="current && isCorrect !== null"
          class="absolute top-3 right-3"
          on-color
          :question-id="current.id"
          :course-id="current.courseId"
          :chapter-id="current.chapterId"
          :word="wordOf(current)"
        />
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
        <!-- only once graded, in either direction: it usually contains the answer -->
        <UIPhrase v-if="card && isCorrect !== null" :phrase="card.phrase" class="text-lg italic" />
      </Card>

      <template v-if="card">
        <!-- read-only while the answer shows, so that nothing typed flows into the next word -->
        <div class="relative">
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
            @keydown.enter.exact="onKey($event, enter)"
            @keydown.esc.exact="onKey($event, skip)"
          />
          <UIStreakFlame
            v-if="streak >= FLAME_FROM && answerFocused"
            class="bottom-[calc(100%-12px)]"
            :style="{ left: `${caretLeft}px` }"
            :flare="burst?.id ?? 0"
          />
          <UIStreakBurst v-if="burst" :key="burst.id" :streak="burst.streak" @done="burst = null" />
        </div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span><Kbd>Enter</Kbd> {{ t(isCorrect === null ? 'practice.check' : 'practice.next') }}</span>
          <span v-if="isCorrect === null"><Kbd>Esc</Kbd> {{ t('practice.skip') }}</span>
        </div>
      </template>
      <!-- the finished practice; the wrapper decides what to show and whether to save it -->
      <slot v-else-if="result" name="result" :result="result" :questions="practised" />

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
                <div class="flex items-start gap-1.5">
                  <CmpFavoriteStar
                    class="-my-0.5"
                    :question-id="question.id"
                    :course-id="question.courseId"
                    :chapter-id="question.chapterId"
                    :word="wordOf(question)"
                  />
                  <span class="min-w-0">
                    {{ wordOf(question) }}
                    <UIWordFormBadge v-if="!reversed" :word-form="question.wordForm" />
                  </span>
                </div>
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
      :initial-only-favorites="onlyFavorites"
      :favorite-count="favorites?.length"
      @start="begin"
      @close-auto-focus="focusAnswer"
    />
  </div>
</template>
