<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const authStore = useAuthStore()
</script>

<template>
  <Empty class="border">
    <EmptyHeader>
      <EmptyTitle>{{ t('question.empty') }}</EmptyTitle>
      <EmptyDescription v-if="authStore.isOwner">{{ t('question.emptyHint') }}</EmptyDescription>
    </EmptyHeader>
  </Empty>
</template>
