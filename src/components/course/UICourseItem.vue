<script setup lang="ts">
import type { Course } from '@/types'

defineProps<{ course: Course }>()
defineEmits<{ edit: []; remove: [] }>()
</script>

<template>
  <div class="col-12 col-md-6 col-lg-4">
    <div class="position-relative bg-body-secondary rounded-3 p-4 mb-4">
      <button class="btn-del-course btn btn-sm btn-danger" @click="$emit('remove')">x</button>

      <h1 class="display-4">{{ course.name }}</h1>
      <hr class="my-4">
      <p>{{ course.description }}</p>
      <router-link class="btn btn-success me-3" :to="{ name: 'course-detail', params: { courseId: course.id } }">
        Let's go
      </router-link>
      <button class="btn btn-warning" @click="$emit('edit')">Update</button>
    </div>
  </div>
</template>

<style scoped>
.btn-del-course {
  position: absolute;
  top: 7px;
  right: 7px;
}
</style>
