<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Badge } from '@/components/ui/badge'
import type { WordForm } from '@/types'

/* Shows nothing for older questions, which have no word form */
defineProps<{ wordForm?: WordForm; size?: 'lg' }>()
const { t } = useI18n()

/* One colour per word form. Light enough to read on the card, whatever its colour.
   No red or green, which mean wrong and correct. */
const colors: Record<WordForm, string> = {
  noun: 'bg-sky-200',
  verb: 'bg-amber-300',
  adjective: 'bg-pink-300',
  adverb: 'bg-violet-300',
  pronoun: 'bg-teal-200',
  preposition: 'bg-lime-300',
  conjunction: 'bg-orange-300',
  interjection: 'bg-yellow-100',
  'phrasal-verb': 'bg-blue-300',
  phrase: 'bg-stone-300',
}
</script>

<template>
  <Badge
    v-if="wordForm"
    variant="outline"
    :class="['text-neutral-950', colors[wordForm], size === 'lg' ? 'h-9 px-4 text-lg' : 'h-6 px-2.5 text-sm']"
  >
    {{ t(`wordForm.${wordForm}`) }}
  </Badge>
</template>
