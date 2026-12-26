<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'

const { t } = useI18n()
</script>

<template>
  <Empty class="border">
    <EmptyHeader>
      <EmptyTitle>{{ t('question.empty') }}</EmptyTitle>
      <EmptyDescription>{{ t('question.emptyHint') }}</EmptyDescription>
    </EmptyHeader>
  </Empty>
</template>
