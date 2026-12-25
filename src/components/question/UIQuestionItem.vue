<script setup>
import IconCross from '@/components/ui/IconCross.vue'

defineProps({
  question: { type: Object, required: true },
})
defineEmits(['update', 'remove'])
</script>

<template>
  <tr>
    <td>
      <input type="text" class="form-control" :value="question.original" @change="$emit('update', { original: $event.target.value })">
    </td>
    <td>
      <input type="text" class="form-control" :value="question.learning" @change="$emit('update', { learning: $event.target.value })">
    </td>
    <td>
      <button class="btn btn-sm btn-danger" aria-label="Remove question" @click="$emit('remove')">
        <IconCross />
      </button>
    </td>
  </tr>
</template>
