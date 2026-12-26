<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { WORD_FORMS } from '@/utils/questions'
import type { WordForm } from '@/types'

/* Not defineModel: without a value from the parent it would remember the choice, and "apply to all" must stay blank */
defineProps<{ modelValue?: WordForm; label?: string; invalid?: boolean }>()
defineEmits<{ 'update:modelValue': [wordForm: WordForm] }>()
const { t } = useI18n()
</script>

<template>
  <!-- '' is how the select shows its placeholder while staying controlled by the parent -->
  <Select :model-value="modelValue ?? ''" @update:model-value="$emit('update:modelValue', $event as WordForm)">
    <SelectTrigger class="w-full" :aria-label="label ?? t('question.wordForm')" :aria-invalid="invalid">
      <SelectValue :placeholder="label ?? t('question.wordFormPick')" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem v-for="wordForm in WORD_FORMS" :key="wordForm" :value="wordForm">
        {{ t(`wordForm.${wordForm}`) }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>
