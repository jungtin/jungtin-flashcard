<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useChapterStore } from '@/stores/chapters'
import { useCourseStore } from '@/stores/courses'
import type { Chapter } from '@/types'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const chapterStore = useChapterStore()
const courseStore = useCourseStore()
const isOpen = ref(false)
const chapter = ref<Chapter | null>(null)
const courseId = ref('')
const moving = computed(() => chapterStore.movingId !== null)
const others = computed(() => courseStore.courses.filter(({ id }) => id !== route.params.courseId))

function open(target: Chapter) {
  chapter.value = target
  courseId.value = ''
  courseStore.subscribe()
  isOpen.value = true
}

/* A move can't be stopped halfway, so the dialog stays until it is over */
function close() {
  if (moving.value) return
  isOpen.value = false
  courseStore.unsubscribe()
}

async function submit() {
  const chapterId = chapter.value?.id
  const toId = courseId.value
  if (!chapterId || !others.value.some(({ id }) => id === toId)) return
  const fromId = route.params.courseId
  if (!(await chapterStore.moveToCourse(chapterId, toId))) return

  close()
  if (route.params.courseId === fromId && route.params.chapterId === chapterId) {
    router.push({ name: 'chapter-detail', params: { courseId: toId, chapterId } })
  }
}

onBeforeUnmount(() => {
  if (isOpen.value) courseStore.unsubscribe()
})

defineExpose({ open })
</script>

<template>
  <Dialog :open="isOpen" @update:open="close">
    <DialogContent :show-close-button="false">
      <form class="grid min-w-0 gap-4" @submit.prevent="submit">
        <DialogHeader>
          <DialogTitle class="wrap-anywhere">{{ t('chapter.moveTitle', { name: chapter?.name }) }}</DialogTitle>
          <DialogDescription>{{ t('chapter.moveHint') }}</DialogDescription>
        </DialogHeader>
        <p v-if="courseStore.loaded && !others.length" class="text-sm text-muted-foreground">
          {{ t('chapter.moveNoCourse') }}
        </p>
        <Field v-else>
          <FieldLabel for="move-chapter-course">{{ t('chapter.moveCourse') }}</FieldLabel>
          <Select v-model="courseId" :disabled="moving">
            <SelectTrigger id="move-chapter-course" class="w-full min-w-0">
              <SelectValue :placeholder="t('chapter.moveCoursePick')" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="course in others" :key="course.id" :value="course.id">{{ course.name }}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <p v-if="moving" role="status" class="text-sm text-muted-foreground">{{ t('chapter.moving') }}</p>
        <DialogFooter>
          <Button type="button" variant="outline" :disabled="moving" @click="close">{{ t('common.cancel') }}</Button>
          <Button type="submit" :disabled="moving || !courseId">{{ t('chapter.move') }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
