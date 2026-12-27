<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import CmpFavoriteStar from '@/components/favorite/CmpFavoriteStar.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDuration, missedCount, rankWords } from '@/utils/practice'
import type { PracticeQuestion, PracticeResult } from '@/types'

/* The details of one practice, on the result screen and in the history.
   Only the result screen has `questions`, which give the words their stars */
const props = defineProps<{ result: PracticeResult; questions?: PracticeQuestion[] }>()

const { t } = useI18n()
const words = computed(() => {
  const practised = new Map(props.questions?.map((question) => [question.id, question]))
  return rankWords(props.result.words).map((word) => ({ ...word, question: practised.get(word.questionId) }))
})
</script>

<template>
  <div class="grid min-w-0 gap-3">
    <dl class="flex flex-wrap items-baseline gap-x-2 text-sm">
      <dt class="text-muted-foreground">{{ t('practice.totalTime') }}</dt>
      <dd class="font-semibold tabular-nums">{{ formatDuration(result.durationMs) }}</dd>
    </dl>
    <p class="text-sm text-muted-foreground">
      {{ t('result.settings', { count: result.settings.matchCount, seconds: result.settings.secondsPerWord }) }}
      <template v-if="result.settings.reversed">· {{ t('result.reversed') }}</template>
    </p>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{{ t('result.word') }}</TableHead>
          <TableHead class="text-right">{{ t('result.seen') }}</TableHead>
          <TableHead class="text-right">{{ t('result.missed') }}</TableHead>
          <TableHead>{{ t('result.wrongAnswers') }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="word in words" :key="word.questionId">
          <TableCell class="whitespace-normal wrap-anywhere">
            <div class="flex items-start gap-1.5">
              <CmpFavoriteStar
                v-if="word.question"
                class="-my-0.5"
                :question-id="word.questionId"
                :course-id="word.question.courseId"
                :chapter-id="word.question.chapterId"
                :word="word.original"
              />
              <span class="min-w-0">
                {{ word.original }}
                <UIWordFormBadge :word-form="word.wordForm" />
              </span>
            </div>
          </TableCell>
          <TableCell class="text-right tabular-nums">{{ word.seen }}</TableCell>
          <TableCell :class="['text-right tabular-nums', missedCount(word) && 'font-semibold text-destructive']">
            {{ missedCount(word) }}
          </TableCell>
          <TableCell class="whitespace-normal wrap-anywhere">
            <div class="flex flex-wrap gap-1">
              <Badge
                v-for="(answer, index) in word.wrongAnswers"
                :key="index"
                variant="outline"
                :class="['h-auto whitespace-normal', !answer && 'text-muted-foreground']"
              >
                {{ answer || t('result.noAnswer') }}
              </Badge>
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <p class="text-xs text-muted-foreground">{{ t('result.disclaimer') }}</p>
  </div>
</template>
