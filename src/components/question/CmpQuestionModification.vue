<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus } from '@lucide/vue'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIQuestionItem from '@/components/question/UIQuestionItem.vue'
import UITargetInputs from '@/components/question/UITargetInputs.vue'
import UIWordFormSelect from '@/components/question/UIWordFormSelect.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useQuestionStore } from '@/stores/questions'
import { draftError, toQuestion } from '@/utils/questions'
import type { QuestionDraft } from '@/types'

const { t } = useI18n()
const questionStore = useQuestionStore()
const showForm = ref(false)
const emptyForm = (): QuestionDraft => ({ original: '', targets: [''], wordForm: undefined, phrase: '' })
const form = reactive(emptyForm())
const submitted = ref(false) /* don't ask for a word form before the first try */

async function submit() {
  submitted.value = true
  if (draftError(form)) return

  if (await questionStore.create(toQuestion(form))) {
    Object.assign(form, emptyForm())
    submitted.value = false
  }
}
</script>

<template>
  <div class="grid gap-4">
    <Button class="justify-self-end" :aria-expanded="showForm" @click="showForm = !showForm">
      <Plus /> {{ t('question.new') }}
    </Button>
    <!-- on wide screens the example gets a row of its own, under the other fields -->
    <form v-show="showForm" class="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-start" @submit.prevent="submit">
      <Input v-model="form.original" :aria-label="t('question.original')" :placeholder="t('question.original')" />
      <div class="grid w-full gap-1">
        <UIWordFormSelect v-model="form.wordForm" :invalid="submitted && !form.wordForm" />
        <p v-if="submitted && !form.wordForm" role="alert" class="text-sm text-destructive">
          {{ t('question.wordFormMissing') }}
        </p>
      </div>
      <UITargetInputs v-model="form.targets" class="w-full" />
      <Textarea
        v-model="form.phrase"
        class="sm:order-last sm:col-span-4"
        :aria-label="t('question.phrase')"
        :placeholder="t('question.phrase')"
      />
      <Button type="submit" variant="secondary">{{ t('common.add') }}</Button>
    </form>
    <Table v-if="questionStore.questions.length">
      <TableHeader>
        <TableRow>
          <TableHead>{{ t('question.original') }}</TableHead>
          <TableHead>{{ t('question.wordForm') }}</TableHead>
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
