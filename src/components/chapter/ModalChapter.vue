<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import BaseInput from '@/components/ui/BaseInput.vue'
import { useBootstrapModal } from '@/composables/use-bootstrap-modal'
import { useChapterStore } from '@/stores/chapters'
import type { Chapter } from '@/types'

const chapterStore = useChapterStore()
const editingId = ref<string | null>(null)
const form = reactive({ name: '' })
const v$ = useVuelidate({ name: { required } }, form, { $stopPropagation: true }) // keep out of the parent's validation
const modal = useBootstrapModal('modalElement', { onHidden: () => v$.value.$reset() })

function open(chapter: Chapter) {
  editingId.value = chapter.id
  form.name = chapter.name
  modal.show()
}

async function submit() {
  if (!(await v$.value.$validate()) || !editingId.value) return

  chapterStore.rename(editingId.value, form.name)
  modal.hide()
}

defineExpose({ open })
</script>

<template>
  <div ref="modalElement" class="modal fade" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <form class="modal-content" @submit.prevent="submit" @keydown.ctrl.enter.exact.prevent="submit">
        <div class="modal-header">
          <h5 class="modal-title">Update Chapter</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <BaseInput id="modal-chapter-name" v-model="v$.name.$model" label="Name" :errors="v$.name.$errors" />
        </div>
        <div class="modal-footer">
          <small class="text-muted me-auto">*Submit nhanh với Ctrl + Enter</small>
          <button type="submit" class="btn btn-success">Update</button>
        </div>
      </form>
    </div>
  </div>
</template>
