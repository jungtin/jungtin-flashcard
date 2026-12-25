<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from 'vue'
import ModalCourse from '@/components/course/ModalCourse.vue'
import UICourseItem from '@/components/course/UICourseItem.vue'
import { useCourseStore } from '@/stores/courses'
import type { Course } from '@/types'

const courseStore = useCourseStore()
const modal = useTemplateRef<InstanceType<typeof ModalCourse>>('courseModal')

onMounted(courseStore.subscribe)
onUnmounted(courseStore.unsubscribe)

function confirmRemove(course: Course) {
  if (confirm(`Do you really want to remove the [${course.name}] course?`)) {
    courseStore.remove(course.id)
  }
}
</script>

<template>
  <div class="container">
    <div class="row">
      <div class="col-12 my-3 border-bottom d-flex justify-content-between py-3">
        <h1>Courses</h1>
        <button class="btn btn-success btn-sm" @click="modal?.open()">Create new Course</button>
      </div>
      <UICourseItem
        v-for="course in courseStore.courses"
        :key="course.id"
        :course="course"
        @edit="modal?.open(course)"
        @remove="confirmRemove(course)"
      />
    </div>
  </div>
  <ModalCourse ref="courseModal" />
</template>
