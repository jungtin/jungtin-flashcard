<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus } from '@lucide/vue'
import CmpQuestionEmpty from '@/components/question/CmpQuestionEmpty.vue'
import UIQuestionItem from '@/components/question/UIQuestionItem.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useQuestionStore } from '@/stores/questions'

const { t } = useI18n()
const questionStore = useQuestionStore()
const showForm = ref(false)
const form = reactive({ original: '', learning: '' })

async function submit() {
  const original = form.original.trim()
  const learning = form.learning.trim()
  if (!original || !learning) return

  if (await questionStore.create({ original, learning })) {
    Object.assign(form, { original: '', learning: '' })
  }
}
</script>

<template>
  <div class="grid gap-4">
    <Button class="justify-self-end" :aria-expanded="showForm" @click="showForm = !showForm">
      <Plus /> {{ t('question.new') }}
    </Button>
    <form v-show="showForm" class="flex flex-col gap-2 sm:flex-row" @submit.prevent="submit">
      <Input v-model="form.original" :aria-label="t('question.original')" :placeholder="t('question.original')" />
      <Input v-model="form.learning" :aria-label="t('question.learning')" :placeholder="t('question.learning')" />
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
