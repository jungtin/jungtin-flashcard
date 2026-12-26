<script setup lang="ts">
import { reactive, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import { Plus } from '@lucide/vue'
import ModalChapter from '@/components/chapter/ModalChapter.vue'
import UIChapterItem from '@/components/chapter/UIChapterItem.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/stores/auth'
import { useChapterStore } from '@/stores/chapters'
import { useCourseStore } from '@/stores/courses'
import type { Chapter } from '@/types'

const { t } = useI18n()
const authStore = useAuthStore()
const courseStore = useCourseStore()
const chapterStore = useChapterStore()
const route = useRoute()
const router = useRouter()
const modal = useTemplateRef<InstanceType<typeof ModalChapter>>('chapterModal')
const confirmDialog = useTemplateRef<InstanceType<typeof ConfirmDialog>>('confirm')

const form = reactive({ name: '' })
const v$ = useVuelidate({ name: { required } }, form)

async function submit() {
  if (!(await v$.value.$validate())) return

  if (await chapterStore.add(form.name)) {
    form.name = ''
    v$.value.$reset()
  }
}

async function remove(chapter: Chapter) {
  const removed = await chapterStore.remove(chapter.id)
  if (removed && route.params.chapterId === chapter.id) {
    router.push({ name: 'course-detail', params: { courseId: route.params.courseId } })
  }
}

function confirmRemove(chapter: Chapter) {
  confirmDialog.value?.open(t('chapter.removeTitle', { name: chapter.name }), t('chapter.removeHint'), () =>
    remove(chapter),
  )
}
</script>

<template>
  <aside>
    <h1 class="text-xl font-semibold wrap-anywhere">{{ courseStore.currentCourse?.name }}</h1>
    <p class="mt-1 text-sm text-muted-foreground wrap-anywhere">{{ courseStore.currentCourse?.description }}</p>

    <h2 class="mt-6 mb-3 text-sm font-medium">{{ t('chapter.title') }}</h2>
    <form v-if="authStore.isOwner" class="mb-4" @submit.prevent="submit">
      <Field :data-invalid="v$.name.$error">
        <div class="flex gap-2">
          <Input
            v-model="v$.name.$model"
            :aria-invalid="v$.name.$error"
            :aria-label="t('chapter.placeholder')"
            :placeholder="t('chapter.placeholder')"
          />
          <Button type="submit" size="icon" :aria-label="t('common.add')"><Plus /></Button>
        </div>
        <FieldError v-if="v$.name.$error">{{ t('common.required') }}</FieldError>
      </Field>
    </form>
    <p v-if="chapterStore.loaded && !chapterStore.chapters.length" class="text-sm text-muted-foreground">
      {{ t('chapter.empty') }}
    </p>
    <ul class="grid gap-2">
      <UIChapterItem
        v-for="chapter in chapterStore.sortedChapters"
        :key="chapter.id"
        :chapter="chapter"
        :editable="authStore.isOwner"
        @edit="modal?.open(chapter)"
        @remove="confirmRemove(chapter)"
        @move="chapterStore.move(chapter.id, $event)"
      />
    </ul>
    <ModalChapter ref="chapterModal" />
    <ConfirmDialog ref="confirm" />
  </aside>
</template>
