<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useVuelidate } from '@vuelidate/core'
import { between, integer, required } from '@vuelidate/validators'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { SETTING_LIMITS } from '@/utils/practice'
import type { PracticeSettings } from '@/types'

const props = defineProps<{ initial: PracticeSettings }>()
const emit = defineEmits<{ start: [settings: PracticeSettings]; closeAutoFocus: [event: Event] }>()
const isOpen = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const form = reactive<PracticeSettings>({ ...props.initial })
const rule = ({ min, max }: { min: number; max: number }) => ({ required, integer, between: between(min, max) })
const v$ = useVuelidate(
  { matchCount: rule(SETTING_LIMITS.matchCount), secondsPerWord: rule(SETTING_LIMITS.secondsPerWord) },
  form,
  { $stopPropagation: true },
)
const numbers = computed(() =>
  (['matchCount', 'secondsPerWord'] as const).map((name) => ({ name, ...SETTING_LIMITS[name] })),
)

watch(isOpen, (open) => {
  if (!open) return
  Object.assign(form, props.initial)
  v$.value.$reset()
})

async function submit() {
  if (!(await v$.value.$validate())) return
  isOpen.value = false
  emit('start', { ...form })
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent
      :show-close-button="false"
      :aria-describedby="undefined"
      @close-auto-focus="emit('closeAutoFocus', $event)"
    >
      <form class="grid gap-4" novalidate @submit.prevent="submit">
        <DialogHeader>
          <DialogTitle>{{ t('practice.settings') }}</DialogTitle>
        </DialogHeader>
        <Field v-for="{ name, min, max } in numbers" :key="name" :data-invalid="v$[name].$error">
          <FieldLabel :for="`practice-${name}`">{{ t(`practice.${name}`) }}</FieldLabel>
          <Input
            :id="`practice-${name}`"
            v-model.number="v$[name].$model"
            type="number"
            inputmode="numeric"
            :min="min"
            :max="max"
            :aria-invalid="v$[name].$error"
          />
          <FieldError v-if="v$[name].$error">{{ t('practice.range', { min, max }) }}</FieldError>
        </Field>
        <div class="flex items-center gap-2">
          <Switch id="practice-reversed" v-model="form.reversed" />
          <Label for="practice-reversed">{{ t('practice.reversed') }}</Label>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" @click="isOpen = false">{{ t('common.cancel') }}</Button>
          <Button type="submit">{{ t('practice.start') }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
