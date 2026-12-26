<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Trash2 } from '@lucide/vue'
import UITargetInputs from '@/components/question/UITargetInputs.vue'
import UIWordFormSelect from '@/components/question/UIWordFormSelect.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'
import { cleanTargets, duplicateTargets, targetsOf, toQuestion } from '@/utils/questions'
import type { Question, QuestionData } from '@/types'

const props = defineProps<{ question: Question }>()
const emit = defineEmits<{ update: [changes: Partial<QuestionData>]; remove: [] }>()
const { t } = useI18n()

const targets = ref(targetsOf(props.question))
const same = (a: string[], b: string[]) => JSON.stringify(a) === JSON.stringify(b)

/* Take over changes from the database, without closing an input that is still empty */
watch(
  () => targetsOf(props.question),
  (saved) => {
    if (!same(cleanTargets(targets.value), saved)) targets.value = saved
  },
)

function changeOriginal(event: Event) {
  emit('update', { original: (event.target as HTMLInputElement).value })
}

function saveTargets() {
  const saved = targetsOf(props.question)
  const next = cleanTargets(targets.value)
  if (!next.length) {
    targets.value = saved /* a question needs at least one word */
    return
  }
  /* a repeated word stays on screen with its error, and is not saved */
  if (same(next, saved) || duplicateTargets(next).size) return
  const { learning, alternatives } = toQuestion({ original: props.question.original, targets: next })
  emit('update', { learning, alternatives })
}
</script>

<template>
  <TableRow>
    <TableCell class="align-top">
      <Input :model-value="question.original" :aria-label="t('question.original')" @change="changeOriginal" />
    </TableCell>
    <TableCell class="align-top">
      <UIWordFormSelect :model-value="question.wordForm" @update:model-value="$emit('update', { wordForm: $event })" />
    </TableCell>
    <TableCell class="align-top">
      <UITargetInputs v-model="targets" @commit="saveTargets" />
    </TableCell>
    <TableCell class="align-top">
      <Button variant="ghost" size="icon" :aria-label="t('common.remove')" @click="$emit('remove')"><Trash2 /></Button>
    </TableCell>
  </TableRow>
</template>
