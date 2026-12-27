<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import brandIcon from '@/assets/brand/brand-icon.png'
import AuthButton from '@/components/auth/AuthButton.vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { locales } from '@/i18n'
import { useAuthStore } from '@/stores/auth'
import type { Locale } from '@/i18n'

const { t, locale } = useI18n()
const authStore = useAuthStore()

/* Clicking the active item sends an empty value, which must not clear the language */
function setLocale(value: unknown) {
  if (value) locale.value = value as Locale
}
</script>

<template>
  <header class="border-b">
    <nav class="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 whitespace-nowrap sm:gap-6">
      <router-link class="flex items-center gap-2 font-semibold text-primary" to="/">
        <!-- decorative: the name beside it says the same -->
        <img :src="brandIcon" alt="" class="size-7" />
        <!-- on a phone the links need the room, but screen readers still get the name -->
        <span class="sr-only sm:not-sr-only">{{ t('nav.home') }}</span>
      </router-link>
      <router-link
        class="text-sm text-muted-foreground hover:text-foreground"
        active-class="font-medium text-foreground"
        :to="{ name: 'courses' }"
      >
        {{ t('nav.courses') }}
      </router-link>
      <router-link
        v-if="authStore.user"
        class="text-sm text-muted-foreground hover:text-foreground"
        active-class="font-medium text-foreground"
        :to="{ name: 'history' }"
      >
        {{ t('history.nav') }}
      </router-link>
      <router-link
        v-if="authStore.user"
        class="text-sm text-muted-foreground hover:text-foreground"
        active-class="font-medium text-foreground"
        :to="{ name: 'favorites' }"
      >
        {{ t('favorite.nav') }}
      </router-link>
      <ToggleGroup
        class="ml-auto"
        type="single"
        variant="outline"
        size="sm"
        :aria-label="t('nav.language')"
        :model-value="locale"
        @update:model-value="setLocale"
      >
        <ToggleGroupItem v-for="item in locales" :key="item" :value="item">{{ item.toUpperCase() }}</ToggleGroupItem>
      </ToggleGroup>
      <AuthButton />
    </nav>
  </header>
</template>
