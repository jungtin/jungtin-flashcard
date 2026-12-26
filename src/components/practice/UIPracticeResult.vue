<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDuration, missedCount, rankWords } from '@/utils/practice'
import type { PracticeResult } from '@/types'

/* The details of one practice, on the result screen and in the history */
const props = defineProps<{ result: PracticeResult }>()

const { t } = useI18n()
const words = computed(() => rankWords(props.result.words))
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
            {{ word.original }}
            <UIWordFormBadge :word-form="word.wordForm" />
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
