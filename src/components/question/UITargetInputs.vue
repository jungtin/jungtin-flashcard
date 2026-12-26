<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { duplicateTargets, MAX_TARGETS } from '@/utils/questions'

/* One input per learning word, with a button to add the next one below */
const targets = defineModel<string[]>({ required: true })
defineProps<{ invalid?: boolean }>()
const emit = defineEmits<{ commit: [] }>()
const { t } = useI18n()
const duplicates = computed(() => duplicateTargets(targets.value))

function set(index: number, value: string | number) {
  targets.value = targets.value.map((target, i) => (i === index ? String(value) : target))
}

function add() {
  targets.value = [...targets.value, '']
}

function remove(index: number) {
  targets.value = targets.value.filter((_, i) => i !== index)
  emit('commit')
}
</script>

<template>
  <div class="grid gap-2">
    <div v-for="(target, index) in targets" :key="index" class="flex gap-1">
      <Input
        :model-value="target"
        :aria-label="`${t('question.learning')} ${index + 1}`"
        :aria-invalid="invalid || duplicates.has(index)"
        :placeholder="t('question.learning')"
        @update:model-value="set(index, $event)"
        @change="$emit('commit')"
      />
      <Button
        v-if="targets.length > 1"
        type="button"
        variant="ghost"
        size="icon"
        :aria-label="t('question.removeTarget')"
        @click="remove(index)"
      >
        <X />
      </Button>
    </div>
    <Button v-if="targets.length < MAX_TARGETS" type="button" class="justify-self-start" variant="ghost" size="sm" @click="add">
      <Plus /> {{ t('question.addTarget') }}
    </Button>
    <p v-if="duplicates.size" role="alert" class="text-sm text-destructive">{{ t('question.targetDuplicate') }}</p>
  </div>
</template>
