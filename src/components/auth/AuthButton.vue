<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { LogIn, LogOut } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const authStore = useAuthStore()
</script>

<template>
  <div v-if="authStore.ready" class="flex items-center gap-2">
    <template v-if="authStore.user">
      <span class="hidden max-w-40 truncate text-sm sm:inline">{{ authStore.user.name }}</span>
      <span v-if="!authStore.isOwner" class="hidden text-sm text-muted-foreground sm:inline">
        ({{ t('auth.viewOnly') }})
      </span>
      <Button variant="ghost" size="icon-sm" :aria-label="t('auth.signOut')" @click="authStore.signOut"><LogOut /></Button>
    </template>
    <Button v-else variant="outline" size="sm" :aria-label="t('auth.signIn')" @click="authStore.signIn">
      <LogIn /> <span class="hidden sm:inline">{{ t('auth.signIn') }}</span>
    </Button>
  </div>
</template>
