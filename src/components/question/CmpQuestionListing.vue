<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIPhrase from '@/components/question/UIPhrase.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useQuestionStore } from '@/stores/questions'
import { targetsOf } from '@/utils/questions'

const { t } = useI18n()
const questionStore = useQuestionStore()
</script>

<template>
  <Table v-if="questionStore.questions.length">
    <TableHeader>
      <TableRow>
        <TableHead>{{ t('question.original') }}</TableHead>
        <TableHead>{{ t('question.learning') }}</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="question in questionStore.questions" :key="question.id">
        <TableCell class="whitespace-normal align-top wrap-anywhere">
          {{ question.original }} <UIWordFormBadge :word-form="question.wordForm" />
          <UIPhrase :phrase="question.phrase" class="mt-1 text-muted-foreground" />
        </TableCell>
        <TableCell class="whitespace-normal align-top wrap-anywhere">
          <p v-for="(target, index) in targetsOf(question)" :key="index">{{ target }}</p>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
  <CmpQuestionEmpty v-else-if="questionStore.loaded" />
</template>
