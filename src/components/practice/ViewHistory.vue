<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import UIPracticeResult from '@/components/practice/UIPracticeResult.vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogScrollContent, DialogTitle } from '@/components/ui/dialog'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useAuthStore } from '@/stores/auth'
import { useCourseStore } from '@/stores/courses'
import { usePracticeRecordStore } from '@/stores/practice-records'
import { findChapter } from '@/utils/chapter-location'
import { formatDuration } from '@/utils/practice'
import type { PracticeRecord } from '@/types'

const { t, locale } = useI18n()
const authStore = useAuthStore()
const courseStore = useCourseStore()
const recordStore = usePracticeRecordStore()

const openId = ref<string | null>(null)
/* Looked up every time, so that the details close when the record leaves the screen */
const opened = computed(() => recordStore.history.find(({ id }) => id === openId.value))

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

const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'short', timeStyle: 'medium' }))
const formatTime = (ms: number) => dateFormat.value.format(ms)

const courseIds = computed(() => (courseStore.loaded ? courseStore.courses.map(({ id }) => id) : undefined))

/* Where the practised chapter is now. Undefined for other kinds of practice, and while unknown */
const chapterOf = ({ courseId, chapterId }: PracticeRecord) =>
  courseId === null || chapterId === null
    ? undefined
    : findChapter(recordStore.chapterNames, courseIds.value, courseId, chapterId)

/* A chapter missing from its course may have moved: then the other courses are read too */
watch(
  [() => recordStore.history, () => recordStore.chapterNames, courseIds],
  ([history, names, ids]) => {
    const missing = history.some(({ courseId, chapterId }) => {
      const chapters = courseId === null ? undefined : names[courseId]
      return chapterId !== null && !!chapters && !(chapterId in chapters)
    })
    if (missing) ids?.forEach(recordStore.loadChapterNames)
  },
)

/* A practice of favorites is named as a whole: it has no course. A moved chapter is shown
   with the course it is in now */
function courseName(record: PracticeRecord) {
  const courseId = chapterOf(record)?.courseId ?? record.courseId
  if (courseId === null) return t('history.favorites')
  if (!courseStore.loaded) return '…'
  return courseStore.courses.find(({ id }) => id === courseId)?.name ?? t('history.deletedCourse')
}

/* Empty for favorites */
function chapterName(record: PracticeRecord) {
  if (record.courseId === null) return ''
  if (record.chapterId === null) return t('history.incorrectWords')
  const chapter = chapterOf(record)
  if (chapter === undefined) return '…'
  return chapter?.name ?? t('history.deletedChapter')
}

const title = (record: PracticeRecord) => [courseName(record), chapterName(record)].filter(Boolean).join(' · ')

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

      <div v-if="recordStore.failed" class="flex flex-wrap items-center gap-3">
        <p class="text-destructive">{{ t('history.loadFailed') }}</p>
        <Button variant="secondary" size="sm" @click="recordStore.subscribe">{{ t('result.retry') }}</Button>
      </div>
      <p v-else-if="!recordStore.loaded" class="text-muted-foreground">{{ t('history.loading') }}</p>
      <Empty v-else-if="!recordStore.history.length" class="border">
        <EmptyHeader>
          <EmptyTitle>{{ t('history.empty') }}</EmptyTitle>
          <EmptyDescription>{{ t('history.emptyHint') }}</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <template v-else>
        <ul class="divide-y rounded-lg border">
          <li v-for="record in recordStore.history" :key="record.id" class="flex flex-wrap items-center gap-x-8 gap-y-2 p-4 text-sm">
            <div class="min-w-0 flex-1 basis-60 wrap-break-word">
              <p class="font-medium">{{ courseName(record) }}</p>
              <p v-if="chapterName(record)" class="text-muted-foreground">{{ chapterName(record) }}</p>
            </div>
            <dl class="grid grid-cols-[auto_auto] gap-x-3 tabular-nums">
              <dt class="text-muted-foreground">{{ t('history.started') }}</dt>
              <dd>{{ formatTime(record.startedAt) }}</dd>
              <dt class="text-muted-foreground">{{ t('history.finished') }}</dt>
              <dd>{{ formatTime(record.finishedAt) }}</dd>
              <dt class="text-muted-foreground">{{ t('practice.totalTime') }}</dt>
              <dd>{{ formatDuration(record.durationMs) }}</dd>
            </dl>
            <div class="ml-auto flex items-center gap-2">
              <Button variant="outline" size="sm" @click="openId = record.id">{{ t('history.details') }}</Button>
            </div>
          </li>
        </ul>
        <div v-if="recordStore.hasMore" class="flex justify-center">
          <Button variant="secondary" @click="recordStore.loadMore">{{ t('history.more') }}</Button>
        </div>
      </template>
      <p class="text-xs text-muted-foreground">{{ t('result.disclaimer') }}</p>
    </template>

    <Dialog :open="!!opened" @update:open="openId = null">
      <DialogScrollContent v-if="opened" class="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ title(opened) }}</DialogTitle>
          <DialogDescription>
            {{ formatTime(opened.startedAt) }} – {{ formatTime(opened.finishedAt) }}
          </DialogDescription>
        </DialogHeader>
        <UIPracticeResult :result="opened" />
      </DialogScrollContent>
    </Dialog>
  </main>
</template>
