<script setup lang="ts">
import { reactive, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import ModalChapter from '@/components/chapter/ModalChapter.vue'
import UIChapterItem from '@/components/chapter/UIChapterItem.vue'
import { useChapterStore } from '@/stores/chapters'
import { useCourseStore } from '@/stores/courses'
import type { Chapter } from '@/types'

const courseStore = useCourseStore()
const chapterStore = useChapterStore()
const route = useRoute()
const router = useRouter()
const modal = useTemplateRef<InstanceType<typeof ModalChapter>>('chapterModal')

const form = reactive({ name: '' })
const v$ = useVuelidate({ name: { required } }, form)

async function submit() {
  if (!(await v$.value.$validate())) return

  if (await chapterStore.add(form.name)) {
    form.name = ''
    v$.value.$reset()
  }
}

async function confirmRemove(chapter: Chapter) {
  if (!confirm(`Do you really want to remove the [${chapter.name}] chapter?`)) return

  const removed = await chapterStore.remove(chapter.id)
  if (removed && route.params.chapterId === chapter.id) {
    router.push({ name: 'course-detail', params: { courseId: route.params.courseId } })
  }
}
</script>

<template>
  <div id="chapter-list" class="col-12 col-md-4 py-4">
    <div>
      <p><b>Course Name</b> : {{ courseStore.currentCourse?.name }}</p>
      <p><b>Course Description</b> : {{ courseStore.currentCourse?.description }}</p>
    </div>
    <hr>
    <h1 class="h3">Chapter List</h1>

    <form class="my-3" @submit.prevent="submit">
      <input
        v-model="v$.name.$model"
        type="text"
        :class="['form-control', { 'is-invalid': v$.name.$error }]"
        placeholder="Enter new chapter . . ."
      >
      <div v-for="error in v$.name.$errors" :key="error.$uid" class="invalid-feedback">*{{ error.$message }}</div>
    </form>
    <UIChapterItem
      v-for="chapter in chapterStore.sortedChapters"
      :key="chapter.id"
      :chapter="chapter"
      @edit="modal?.open(chapter)"
      @remove="confirmRemove(chapter)"
      @move="chapterStore.move(chapter.id, $event)"
    />
  </div>
  <ModalChapter ref="chapterModal" />
</template>

<style scoped>
#chapter-list {
  background: rgb(211, 213, 213);
}
</style>
