<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import SubmitHint from '@/components/common/SubmitHint.vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useChapterStore } from '@/stores/chapters'
import type { Chapter } from '@/types'

const { t } = useI18n()
const chapterStore = useChapterStore()
const isOpen = ref(false)
const editingId = ref<string | null>(null)
const form = reactive({ name: '' })
const v$ = useVuelidate({ name: { required } }, form, { $stopPropagation: true }) // keep out of the parent's validation

function open(chapter: Chapter) {
  editingId.value = chapter.id
  form.name = chapter.name
  v$.value.$reset()
  isOpen.value = true
}

async function submit() {
  if (!(await v$.value.$validate()) || !editingId.value) return

  chapterStore.rename(editingId.value, form.name)
  isOpen.value = false
}

defineExpose({ open })
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent :show-close-button="false" :aria-describedby="undefined">
      <form class="grid gap-4" @submit.prevent="submit" @keydown.ctrl.enter.exact.prevent="submit">
        <DialogHeader>
          <DialogTitle>{{ t('chapter.updateTitle') }}</DialogTitle>
        </DialogHeader>
        <Field :data-invalid="v$.name.$error">
          <FieldLabel for="modal-chapter-name">{{ t('chapter.name') }}</FieldLabel>
          <Input id="modal-chapter-name" v-model="v$.name.$model" :aria-invalid="v$.name.$error" />
          <FieldError v-if="v$.name.$error">{{ t('common.required') }}</FieldError>
        </Field>
        <DialogFooter class="items-center">
          <SubmitHint />
          <Button type="button" variant="outline" @click="isOpen = false">{{ t('common.cancel') }}</Button>
          <Button type="submit">{{ t('common.update') }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
