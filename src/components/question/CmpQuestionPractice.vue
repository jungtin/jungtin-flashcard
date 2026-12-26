<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, X } from '@lucide/vue'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { usePractice } from '@/composables/use-practice'
import { useQuestionStore } from '@/stores/questions'
import { targetsOf } from '@/utils/questions'

const { t } = useI18n()
const questionStore = useQuestionStore()
const { answer, card, isCorrect, maxStack, next, progress, remaining, reversed, submit } = usePractice(
  toRef(() => questionStore.questions),
)

/* The word form belongs to the original word, so it must not appear beside the learning word */
const originalShown = computed(() => reversed.value === (isCorrect.value !== null))

const cardColor = computed(() => {
  if (isCorrect.value === null) return 'bg-primary text-primary-foreground'
  return isCorrect.value ? 'bg-success text-success-foreground' : 'bg-destructive text-white'
})

/* While typing Japanese, Enter and Esc belong to the keyboard's word picker */
function onKey(event: KeyboardEvent, action: () => void) {
  if (!event.isComposing) action()
}
</script>

<template>
  <p v-if="!questionStore.loaded" class="text-muted-foreground">{{ t('practice.loading') }}</p>
  <CmpQuestionEmpty v-else-if="!questionStore.questions.length" />
  <div v-else class="grid gap-4">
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
      <p v-if="!card" class="text-3xl font-semibold">{{ t('practice.done') }}</p>
      <p v-else-if="isCorrect === null" class="text-4xl font-semibold wrap-anywhere sm:text-5xl">{{ card.question }}</p>
      <template v-else>
        <p class="flex items-center gap-2 text-xl font-medium">
          <component :is="isCorrect ? Check : X" /> {{ t(isCorrect ? 'practice.correct' : 'practice.incorrect') }}
        </p>
        <p class="text-4xl font-semibold wrap-anywhere sm:text-5xl">{{ card.answers.join(' / ') }}</p>
      </template>
      <UIWordFormBadge v-if="card && originalShown" :word-form="card.wordForm" />
    </Card>

    <Input
      v-model="answer"
      class="h-11"
      :aria-label="t('practice.placeholder')"
      :placeholder="t('practice.placeholder')"
      @keydown.enter.exact="onKey($event, submit)"
      @keydown.esc.exact="onKey($event, next)"
    />
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      <span><Kbd>Enter</Kbd> {{ t(isCorrect === null ? 'practice.check' : 'practice.next') }}</span>
      <span><Kbd>Esc</Kbd> {{ t('practice.skip') }}</span>
      <div class="flex items-center gap-2 sm:ml-auto">
        <Switch id="reversed" v-model="reversed" />
        <Label for="reversed">{{ t('practice.reversed') }}</Label>
      </div>
    </div>

    <p class="text-sm text-muted-foreground">{{ t('practice.rule', { count: maxStack }) }}</p>
    <Table v-if="remaining.length">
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
          <TableCell class="text-right tabular-nums">{{ question.answeredNumber }}/{{ maxStack }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
