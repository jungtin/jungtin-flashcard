<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, CircleAlert, LoaderCircle } from '@lucide/vue'
import UIPracticeResult from '@/components/practice/UIPracticeResult.vue'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth'
import { usePracticeRecordStore } from '@/stores/practice-records'
import type { PracticeQuestion, PracticeResult } from '@/types'

/* The result screen: what happened to the record, then the details.
   `recordId` is null when the practice was finished by a visitor */
const props = defineProps<{ result: PracticeResult; recordId: string | null; questions: PracticeQuestion[] }>()

const { t } = useI18n()
const authStore = useAuthStore()
const recordStore = usePracticeRecordStore()
const status = computed(() => recordStore.saves.find(({ record }) => record.id === props.recordId)?.status)
</script>

<template>
  <div class="grid min-w-0 gap-4">
    <div v-if="authStore.ready" class="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm" role="status">
      <template v-if="!authStore.user">
        <span>{{ t('result.signIn') }}</span>
        <Button variant="outline" size="sm" @click="authStore.signIn">{{ t('auth.signIn') }}</Button>
      </template>
      <template v-else-if="status === 'saving'">
        <LoaderCircle class="size-4 animate-spin" aria-hidden="true" /> {{ t('result.saving') }}
      </template>
      <template v-else-if="status === 'saved'">
        <Check class="size-4 text-success" aria-hidden="true" /> {{ t('result.saved') }}
        <router-link class="text-primary underline underline-offset-4" :to="{ name: 'history' }">
          {{ t('history.title') }}
        </router-link>
      </template>
      <template v-else-if="status === 'failed' && recordId">
        <CircleAlert class="size-4 text-destructive" aria-hidden="true" /> {{ t('result.saveFailed') }}
        <Button size="sm" @click="recordStore.retry(recordId)">{{ t('result.retry') }}</Button>
      </template>
      <span v-else class="text-muted-foreground">{{ t('result.notSaved') }}</span>
    </div>
    <UIPracticeResult :result="result" :questions="questions" />
  </div>
</template>
