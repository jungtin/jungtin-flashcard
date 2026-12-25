<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import BaseInput from '@/components/ui/BaseInput.vue'
import { useBootstrapModal } from '@/composables/use-bootstrap-modal'
import { useCourseStore } from '@/stores/courses'
import type { Course } from '@/types'

const courseStore = useCourseStore()
const editingId = ref<string | null>(null)
const form = reactive({ name: '', description: '' })
const v$ = useVuelidate({ name: { required } }, form, { $stopPropagation: true }) // keep out of the parent's validation
const modal = useBootstrapModal('modalElement', { onHidden: () => v$.value.$reset() })
const title = computed(() => (editingId.value ? 'Update' : 'Create'))

/* open() creates, open(course) edits */
function open(course?: Course) {
  editingId.value = course?.id ?? null
  form.name = course?.name ?? ''
  form.description = course?.description ?? ''
  modal.show()
}

async function submit() {
  if (!(await v$.value.$validate())) return

  const data = { ...form }
  if (editingId.value) courseStore.update(editingId.value, data)
  else courseStore.create(data)
  modal.hide()
}

defineExpose({ open })
</script>

<template>
  <div ref="modalElement" class="modal fade" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <form class="modal-content" @submit.prevent="submit" @keydown.ctrl.enter.exact.prevent="submit">
        <div class="modal-header">
          <h5 class="modal-title">{{ title }} Course</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <BaseInput id="course-name" v-model="v$.name.$model" label="Name" :errors="v$.name.$errors" />
          <div class="mb-3">
            <label for="course-description" class="col-form-label">Description:</label>
            <textarea id="course-description" v-model="form.description" class="form-control" rows="5"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <small class="text-muted me-auto">*Submit nhanh với Ctrl + Enter</small>
          <button type="submit" :class="['btn', editingId ? 'btn-warning' : 'btn-success']">{{ title }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
