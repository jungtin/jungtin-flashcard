<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'

const { t } = useI18n()
</script>

<template>
  <section class="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
    <h1 class="text-4xl font-semibold">{{ t('home.title') }}</h1>
    <p class="text-muted-foreground">{{ t('home.subtitle') }}</p>
    <Button as-child size="lg">
      <router-link :to="{ name: 'courses' }">{{ t('home.start') }}</router-link>
    </Button>
  </section>
</template>
