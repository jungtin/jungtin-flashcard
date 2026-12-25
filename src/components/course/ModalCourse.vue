<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import SubmitHint from '@/components/common/SubmitHint.vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useCourseStore } from '@/stores/courses'
import type { Course } from '@/types'

const { t } = useI18n()
const courseStore = useCourseStore()
const isOpen = ref(false)
const editingId = ref<string | null>(null)
const form = reactive({ name: '', description: '' })
const v$ = useVuelidate({ name: { required } }, form, { $stopPropagation: true }) // keep out of the parent's validation

/* open() creates, open(course) edits */
function open(course?: Course) {
  editingId.value = course?.id ?? null
  form.name = course?.name ?? ''
  form.description = course?.description ?? ''
  v$.value.$reset()
  isOpen.value = true
}

async function submit() {
  if (!(await v$.value.$validate())) return

  const data = { ...form }
  if (editingId.value) courseStore.update(editingId.value, data)
  else courseStore.create(data)
  isOpen.value = false
}

defineExpose({ open })
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent :show-close-button="false" :aria-describedby="undefined">
      <form class="grid gap-4" @submit.prevent="submit" @keydown.ctrl.enter.exact.prevent="submit">
        <DialogHeader>
          <DialogTitle>{{ t(editingId ? 'course.updateTitle' : 'course.createTitle') }}</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <Field :data-invalid="v$.name.$error">
            <FieldLabel for="course-name">{{ t('course.name') }}</FieldLabel>
            <Input id="course-name" v-model="v$.name.$model" :aria-invalid="v$.name.$error" />
            <FieldError v-if="v$.name.$error">{{ t('common.required') }}</FieldError>
          </Field>
          <Field>
            <FieldLabel for="course-description">{{ t('course.description') }}</FieldLabel>
            <Textarea id="course-description" v-model="form.description" rows="5" />
          </Field>
        </FieldGroup>
        <DialogFooter class="items-center">
          <SubmitHint />
          <Button type="button" variant="outline" @click="isOpen = false">{{ t('common.cancel') }}</Button>
          <Button type="submit">{{ t(editingId ? 'common.update' : 'common.create') }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
