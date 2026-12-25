<script setup lang="ts">
import type { ErrorObject } from '@vuelidate/core'

const model = defineModel<string>()

withDefaults(
  defineProps<{
    label: string
    id: string
    type?: string
    errors?: ErrorObject[]
  }>(),
  { type: 'text', errors: () => [] },
)
</script>

<template>
  <div class="mb-3">
    <label :for="id" class="col-form-label">{{ label }}:</label>
    <input :id="id" v-model="model" :type="type" :class="['form-control', { 'is-invalid': errors.length }]">
    <div v-for="error in errors" :key="error.$uid" class="invalid-feedback">*{{ error.$message }}</div>
  </div>
</template>
