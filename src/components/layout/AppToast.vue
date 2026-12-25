<script setup lang="ts">
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()
</script>

<template>
  <div class="toast-container position-fixed top-0 end-0 p-3">
    <div v-for="toast in toastStore.toasts" :key="toast.id" class="toast show" role="alert" aria-atomic="true">
      <div :class="['toast-header', 'text-white', toast.success ? 'bg-success' : 'bg-danger']">
        <strong class="me-auto text-uppercase">{{ toast.heading }}</strong>
        <button type="button" class="btn-close btn-close-white" aria-label="Close" @click="toastStore.remove(toast.id)"></button>
      </div>
      <div class="toast-body">{{ toast.content }}</div>
    </div>
  </div>
</template>
