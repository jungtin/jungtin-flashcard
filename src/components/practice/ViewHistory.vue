<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import UIPracticeResult from '@/components/practice/UIPracticeResult.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogScrollContent, DialogTitle } from '@/components/ui/dialog'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAuthStore } from '@/stores/auth'
import { useCourseStore } from '@/stores/courses'
import { usePracticeRecordStore } from '@/stores/practice-records'
import { formatDuration } from '@/utils/practice'
import type { PracticeRecord } from '@/types'

const { t, locale } = useI18n()
const authStore = useAuthStore()
const courseStore = useCourseStore()
const recordStore = usePracticeRecordStore()

const openId = ref<string | null>(null)
/* Looked up every time, so that the details close when the record leaves the screen */
const opened = computed(() => recordStore.history.find(({ record }) => record.id === openId.value)?.record)

/* Not during setup: the previous page unsubscribes from the courses after that */
onMounted(courseStore.subscribe)
watch(
  () => authStore.user?.id,
  () => {
    openId.value = null
    recordStore.subscribe()
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  courseStore.unsubscribe()
  recordStore.unsubscribe()
})

const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'medium' }))
const formatTime = (ms: number) => dateFormat.value.format(ms)

function courseName({ courseId }: PracticeRecord) {
  if (!courseStore.loaded) return '…'
  return courseStore.courses.find(({ id }) => id === courseId)?.name ?? t('history.deletedCourse')
}

function chapterName({ courseId, chapterId }: PracticeRecord) {
  if (chapterId === null) return t('history.incorrectWords')
  const names = recordStore.chapterNames[courseId]
  if (!names) return '…'
  return names[chapterId] ?? t('history.deletedChapter')
}

const failedSaves = computed(() => recordStore.saves.filter(({ status }) => status === 'failed'))
</script>

<template>
  <main class="mx-auto grid max-w-6xl gap-6 px-4 py-8">
    <h1 class="text-2xl font-semibold">{{ t('history.title') }}</h1>

    <Empty v-if="authStore.ready && !authStore.user" class="border">
      <EmptyHeader>
        <EmptyDescription>{{ t('history.signIn') }}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" @click="authStore.signIn">{{ t('auth.signIn') }}</Button>
      </EmptyContent>
    </Empty>

    <template v-else>
      <ul v-if="failedSaves.length" class="grid gap-2">
        <li
          v-for="{ record } in failedSaves"
          :key="record.id"
          class="flex flex-wrap items-center gap-3 rounded-lg border border-destructive p-3 text-sm"
        >
          <span class="font-medium">{{ t('history.unsaved') }}</span>
          <span>{{ courseName(record) }} · {{ formatTime(record.finishedAt) }}</span>
          <Button class="ml-auto" size="sm" @click="recordStore.retry(record.id)">{{ t('result.retry') }}</Button>
        </li>
      </ul>

      <p v-if="recordStore.failed" class="text-destructive">{{ t('history.loadFailed') }}</p>
      <p v-else-if="!recordStore.loaded" class="text-muted-foreground">{{ t('history.loading') }}</p>
      <Empty v-else-if="!recordStore.history.length" class="border">
        <EmptyHeader>
          <EmptyTitle>{{ t('history.empty') }}</EmptyTitle>
          <EmptyDescription>{{ t('history.emptyHint') }}</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <template v-else>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{{ t('history.course') }}</TableHead>
              <TableHead>{{ t('history.chapter') }}</TableHead>
              <TableHead>{{ t('history.started') }}</TableHead>
              <TableHead>{{ t('history.finished') }}</TableHead>
              <TableHead class="text-right">{{ t('practice.totalTime') }}</TableHead>
              <TableHead><span class="sr-only">{{ t('history.details') }}</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="{ record, pending } in recordStore.history" :key="record.id">
              <TableCell class="whitespace-normal wrap-anywhere">{{ courseName(record) }}</TableCell>
              <TableCell class="whitespace-normal wrap-anywhere">{{ chapterName(record) }}</TableCell>
              <TableCell class="tabular-nums">{{ formatTime(record.startedAt) }}</TableCell>
              <TableCell class="tabular-nums">
                {{ formatTime(record.finishedAt) }}
                <Badge v-if="pending" variant="secondary">{{ t('history.pending') }}</Badge>
              </TableCell>
              <TableCell class="text-right tabular-nums">{{ formatDuration(record.durationMs) }}</TableCell>
              <TableCell class="text-right">
                <Button variant="outline" size="sm" @click="openId = record.id">{{ t('history.details') }}</Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <div v-if="recordStore.hasMore" class="flex justify-center">
          <Button variant="secondary" @click="recordStore.loadMore">{{ t('history.more') }}</Button>
        </div>
      </template>
      <p class="text-xs text-muted-foreground">{{ t('result.disclaimer') }}</p>
    </template>

    <Dialog :open="!!opened" @update:open="openId = null">
      <DialogScrollContent v-if="opened" class="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ courseName(opened) }} · {{ chapterName(opened) }}</DialogTitle>
          <DialogDescription>
            {{ formatTime(opened.startedAt) }} – {{ formatTime(opened.finishedAt) }}
          </DialogDescription>
        </DialogHeader>
        <UIPracticeResult :result="opened" />
      </DialogScrollContent>
    </Dialog>
  </main>
</template>
