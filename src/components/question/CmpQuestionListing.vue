<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import CmpFavoriteStar from '@/components/favorite/CmpFavoriteStar.vue'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIPhrase from '@/components/question/UIPhrase.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useQuestionStore } from '@/stores/questions'
import { targetsOf } from '@/utils/questions'

defineProps<{ courseId: string; chapterId: string }>()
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
          <div class="flex items-start gap-1.5">
            <CmpFavoriteStar
              class="-my-0.5"
              :question-id="question.id"
              :course-id="courseId"
              :chapter-id="chapterId"
              :word="question.original"
            />
            <div class="min-w-0">
              {{ question.original }} <UIWordFormBadge :word-form="question.wordForm" />
              <UIPhrase :phrase="question.phrase" class="mt-1 text-muted-foreground" />
            </div>
          </div>
        </TableCell>
        <TableCell class="whitespace-normal align-top wrap-anywhere">
          <p v-for="(target, index) in targetsOf(question)" :key="index">{{ target }}</p>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
  <CmpQuestionEmpty v-else-if="questionStore.loaded" />
</template>
