<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Badge } from '@/components/ui/badge'
import type { WordForm } from '@/types'

/* Shows nothing for older questions, which have no word form */
defineProps<{ wordForm?: WordForm }>()
const { t } = useI18n()
</script>

<template>
  <Badge v-if="wordForm" variant="secondary">{{ t(`wordForm.${wordForm}`) }}</Badge>
</template>
