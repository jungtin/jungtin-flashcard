<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useVuelidate } from '@vuelidate/core'
import { between, integer, required } from '@vuelidate/validators'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { SETTING_LIMITS } from '@/utils/practice'
import type { PracticeSettings } from '@/types'

/* `favoriteCount` shows the choice of practising only favorite words */
const props = defineProps<{ initial: PracticeSettings; favoriteCount?: number; initialOnlyFavorites?: boolean }>()
const emit = defineEmits<{
  start: [settings: PracticeSettings, onlyFavorites: boolean]
  closeAutoFocus: [event: Event]
}>()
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

const chosenFavorites = ref(false)
/* Never on without a favorite to practise, also when the last one was just removed */
const onlyFavorites = computed({
  get: () => chosenFavorites.value && !!props.favoriteCount,
  set: (value) => (chosenFavorites.value = value),
})

watch(isOpen, (open) => {
  if (!open) return
  Object.assign(form, props.initial)
  chosenFavorites.value = !!props.initialOnlyFavorites
  v$.value.$reset()
})

async function submit() {
  if (!(await v$.value.$validate())) return
  isOpen.value = false
  emit('start', { ...form }, onlyFavorites.value)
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
        <!-- which words to practise, apart from how -->
        <template v-if="favoriteCount !== undefined">
          <Separator />
          <div class="flex items-center gap-2">
            <Checkbox id="practice-only-favorites" v-model="onlyFavorites" :disabled="!favoriteCount" />
            <Label for="practice-only-favorites">{{ t('practice.onlyFavorites', { count: favoriteCount }) }}</Label>
          </div>
        </template>
        <DialogFooter>
          <Button type="button" variant="outline" @click="isOpen = false">{{ t('common.cancel') }}</Button>
          <Button type="submit">{{ t('practice.start') }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
