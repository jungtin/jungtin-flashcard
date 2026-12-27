<script setup lang="ts">
import { useI18n } from 'vue-i18n'

/* The example sentence of a question. Renders nothing when there is none */
defineProps<{ phrase: string | undefined }>()
const { t } = useI18n()
</script>

<template>
  <p v-if="phrase" class="max-w-full whitespace-normal wrap-anywhere">
    <span class="sr-only">{{ t('question.phrase') }}: </span>{{ phrase }}
  </p>
</template>
