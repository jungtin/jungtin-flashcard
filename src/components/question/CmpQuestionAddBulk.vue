<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useClipboard } from '@vueuse/core'
import { Check, Copy } from '@lucide/vue'
import UITargetInputs from '@/components/question/UITargetInputs.vue'
import UIWordFormSelect from '@/components/question/UIWordFormSelect.vue'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useQuestionStore } from '@/stores/questions'
import { draftError, MAX_TARGETS, parseBulk, toQuestion } from '@/utils/questions'
import type { QuestionDraft, WordForm } from '@/types'

const { t } = useI18n()
const questionStore = useQuestionStore()
const router = useRouter()
const input = ref('')
const drafts = ref<QuestionDraft[]>([])
const errors = computed(() => drafts.value.map(draftError))
const valid = computed(() => errors.value.every((error) => !error))
const { copy, copied } = useClipboard({ legacy: true })

function preview() {
  drafts.value.push(...parseBulk(input.value))
  input.value = ''
}

function applyToAll(wordForm: WordForm) {
  drafts.value.forEach((draft) => (draft.wordForm = wordForm))
}

function clear() {
  drafts.value = []
  input.value = ''
}

async function insert() {
  if (!valid.value) return
  if (await questionStore.createMany(drafts.value.map(toQuestion))) {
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
    <!-- min-w-0, so that the long example scrolls in its box instead of widening the page -->
    <div class="grid min-w-0 gap-2 text-sm text-muted-foreground">
      <p>{{ t('question.bulkMultiHint', { max: MAX_TARGETS }) }}</p>
      <div class="flex min-w-0 items-start gap-2 rounded-lg border bg-muted p-3 text-foreground">
        <pre class="min-w-0 flex-1 overflow-x-auto font-mono [tab-size:8]"><code>{{ t('question.bulkExample') }}</code></pre>
        <Button
          variant="ghost"
          size="icon"
          :aria-label="t(copied ? 'question.copied' : 'question.copy')"
          :title="t(copied ? 'question.copied' : 'question.copy')"
          @click="copy(t('question.bulkExample'))"
        >
          <component :is="copied ? Check : Copy" />
        </Button>
      </div>
    </div>
    <Button class="justify-self-start" variant="secondary" @click="preview">{{ t('question.preview') }}</Button>
    <template v-if="drafts.length">
      <div class="w-56 justify-self-end">
        <UIWordFormSelect :label="t('question.wordFormAll')" @update:model-value="applyToAll" />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{{ t('question.original') }}</TableHead>
            <TableHead>{{ t('question.wordForm') }}</TableHead>
            <TableHead>{{ t('question.learning') }}</TableHead>
            <TableHead>{{ t('question.phrase') }}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(draft, index) in drafts" :key="index">
            <TableCell class="align-top">
              <Input v-model="draft.original" :aria-label="t('question.original')" />
            </TableCell>
            <TableCell class="align-top">
              <UIWordFormSelect v-model="draft.wordForm" />
            </TableCell>
            <TableCell class="align-top">
              <UITargetInputs v-model="draft.targets" :invalid="errors[index] === 'missing' || errors[index] === 'tooMany'" />
              <p v-if="errors[index] === 'missing' || errors[index] === 'tooMany'" role="alert" class="mt-1 text-sm text-destructive">
                {{ t(errors[index] === 'tooMany' ? 'question.targetTooMany' : 'question.targetMissing', { max: MAX_TARGETS }) }}
              </p>
            </TableCell>
            <TableCell class="align-top whitespace-normal">
              <Textarea v-model="draft.phrase" class="min-w-48" :aria-label="t('question.phrase')" />
              <div v-if="draft.extra" role="alert" class="mt-1 grid justify-items-start gap-1">
                <p class="text-sm wrap-anywhere text-destructive">{{ t('question.extraColumns', { text: draft.extra }) }}</p>
                <Button variant="outline" size="sm" @click="delete draft.extra">{{ t('question.dropExtra') }}</Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <div class="flex flex-wrap items-center justify-end gap-2">
        <p v-if="drafts.some((draft) => !draft.wordForm)" class="text-sm text-muted-foreground">
          {{ t('question.wordFormAllMissing') }}
        </p>
        <Button variant="outline" @click="clear">{{ t('question.clear') }}</Button>
        <Button :disabled="!valid" @click="insert">{{ t('question.insert') }}</Button>
      </div>
    </template>
  </div>
</template>
