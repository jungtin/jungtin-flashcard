<script setup lang="ts">
import IconCross from '@/components/ui/IconCross.vue'

import type { Question, QuestionData } from '@/types'

defineProps<{ question: Question }>()
const emit = defineEmits<{ update: [changes: Partial<QuestionData>]; remove: [] }>()

function change(field: keyof QuestionData, event: Event) {
  emit('update', { [field]: (event.target as HTMLInputElement).value })
}
</script>

<template>
  <tr>
    <td>
      <input type="text" class="form-control" :value="question.original" @change="change('original', $event)">
    </td>
    <td>
      <input type="text" class="form-control" :value="question.learning" @change="change('learning', $event)">
    </td>
    <td>
      <button class="btn btn-sm btn-danger" aria-label="Remove question" @click="$emit('remove')">
        <IconCross />
      </button>
    </td>
  </tr>
</template>
