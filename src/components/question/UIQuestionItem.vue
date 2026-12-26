<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'
import type { Question, QuestionData } from '@/types'

defineProps<{ question: Question }>()
const emit = defineEmits<{ update: [changes: Partial<QuestionData>]; remove: [] }>()
const { t } = useI18n()

function change(field: keyof QuestionData, event: Event) {
  emit('update', { [field]: (event.target as HTMLInputElement).value })
}
</script>

<template>
  <TableRow>
    <TableCell>
      <Input :model-value="question.original" :aria-label="t('question.original')" @change="change('original', $event)" />
    </TableCell>
    <TableCell>
      <Input :model-value="question.learning" :aria-label="t('question.learning')" @change="change('learning', $event)" />
    </TableCell>
    <TableCell>
      <Button variant="ghost" size="icon" :aria-label="t('common.remove')" @click="$emit('remove')"><Trash2 /></Button>
    </TableCell>
  </TableRow>
</template>
