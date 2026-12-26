<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useQuestionStore } from '@/stores/questions'
import { parseBulk } from '@/utils/questions'
import type { QuestionData } from '@/types'

const { t } = useI18n()
const questionStore = useQuestionStore()
const router = useRouter()
const input = ref('')
const drafts = ref<QuestionData[]>([])

function preview() {
  drafts.value.push(...parseBulk(input.value))
  input.value = ''
}

function clear() {
  drafts.value = []
  input.value = ''
}

async function insert() {
  if (await questionStore.createMany(drafts.value.map((draft) => ({ ...draft })))) {
    clear()
    router.push({ name: 'question-listing' })
  }
}
</script>

<template>
  <div class="grid gap-4">
    <Field>
      <FieldLabel for="bulk">{{ t('question.bulkLabel') }}</FieldLabel>
      <Textarea id="bulk" v-model="input" class="min-h-48" />
      <FieldDescription>
        {{ t('question.bulkHint') }} <a href="https://docs.google.com/spreadsheets/u/0/">Google Sheets</a>.
      </FieldDescription>
    </Field>
    <Button class="justify-self-start" variant="secondary" @click="preview">{{ t('question.preview') }}</Button>
    <template v-if="drafts.length">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{{ t('question.original') }}</TableHead>
            <TableHead>{{ t('question.learning') }}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(draft, index) in drafts" :key="index">
            <TableCell><Input v-model="draft.original" :aria-label="t('question.original')" /></TableCell>
            <TableCell><Input v-model="draft.learning" :aria-label="t('question.learning')" /></TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <div class="flex justify-end gap-2">
        <Button variant="outline" @click="clear">{{ t('question.clear') }}</Button>
        <Button @click="insert">{{ t('question.insert') }}</Button>
      </div>
    </template>
  </div>
</template>
