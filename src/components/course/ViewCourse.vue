<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus } from '@lucide/vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ModalCourse from '@/components/course/ModalCourse.vue'
import UICourseItem from '@/components/course/UICourseItem.vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useAuthStore } from '@/stores/auth'
import { useCourseStore } from '@/stores/courses'
import type { Course } from '@/types'

const { t } = useI18n()
const authStore = useAuthStore()
const courseStore = useCourseStore()
const modal = useTemplateRef<InstanceType<typeof ModalCourse>>('courseModal')
const confirmDialog = useTemplateRef<InstanceType<typeof ConfirmDialog>>('confirm')

onMounted(courseStore.subscribe)
onBeforeUnmount(courseStore.unsubscribe)

function confirmRemove(course: Course) {
  confirmDialog.value?.open(t('course.removeTitle', { name: course.name }), t('course.removeHint'), () =>
    courseStore.remove(course.id),
  )
}
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-8">
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-semibold">{{ t('course.title') }}</h1>
      <Button v-if="authStore.isOwner" @click="modal?.open()"><Plus /> {{ t('course.new') }}</Button>
    </div>
    <Empty v-if="courseStore.loaded && !courseStore.courses.length" class="border">
      <EmptyHeader>
        <EmptyTitle>{{ t('course.empty') }}</EmptyTitle>
        <EmptyDescription v-if="authStore.isOwner">{{ t('course.emptyHint') }}</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <UICourseItem
        v-for="course in courseStore.courses"
        :key="course.id"
        :course="course"
        :editable="authStore.isOwner"
        :cover-url="course.gifId && courseStore.covers[course.gifId]"
        :changing-cover="courseStore.changingCovers.has(course.id)"
        @change-cover="courseStore.changeCover(course)"
        @edit="modal?.open(course)"
        @remove="confirmRemove(course)"
      />
    </div>
  </main>
  <ModalCourse ref="courseModal" />
  <ConfirmDialog ref="confirm" />
</template>
