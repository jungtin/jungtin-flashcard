<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Kbd } from '@/components/ui/kbd'

const { t } = useI18n()
</script>

<template>
  <span class="mr-auto hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
    {{ t('common.shortcut') }} <Kbd>Ctrl</Kbd><Kbd>Enter</Kbd>
  </span>
</template>
