<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus } from '@lucide/vue'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIQuestionItem from '@/components/question/UIQuestionItem.vue'
import UITargetInputs from '@/components/question/UITargetInputs.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useQuestionStore } from '@/stores/questions'
import { draftError, toQuestion } from '@/utils/questions'
import type { QuestionDraft } from '@/types'

const { t } = useI18n()
const questionStore = useQuestionStore()
const showForm = ref(false)
const emptyForm = (): QuestionDraft => ({ original: '', targets: [''] })
const form = reactive(emptyForm())

async function submit() {
  if (draftError(form)) return

  if (await questionStore.create(toQuestion(form))) {
    Object.assign(form, emptyForm())
  }
}
</script>

<template>
  <div class="grid gap-4">
    <Button class="justify-self-end" :aria-expanded="showForm" @click="showForm = !showForm">
      <Plus /> {{ t('question.new') }}
    </Button>
    <form v-show="showForm" class="flex flex-col gap-2 sm:flex-row sm:items-start" @submit.prevent="submit">
      <Input v-model="form.original" :aria-label="t('question.original')" :placeholder="t('question.original')" />
      <UITargetInputs v-model="form.targets" class="w-full" />
      <Button type="submit" variant="secondary">{{ t('common.add') }}</Button>
    </form>
    <Table v-if="questionStore.questions.length">
      <TableHeader>
        <TableRow>
          <TableHead>{{ t('question.original') }}</TableHead>
          <TableHead>{{ t('question.learning') }}</TableHead>
          <TableHead class="w-0"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <UIQuestionItem
          v-for="question in questionStore.questions"
          :key="question.id"
          :question="question"
          @update="questionStore.update(question.id, $event)"
          @remove="questionStore.remove(question.id)"
        />
      </TableBody>
    </Table>
    <CmpQuestionEmpty v-else-if="questionStore.loaded" />
  </div>
</template>
