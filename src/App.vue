<script setup lang="ts">
import AppNavbar from '@/components/layout/AppNavbar.vue'
import { Toaster } from '@/components/ui/sonner'
</script>

<template>
  <AppNavbar />
  <router-view />
  <Toaster position="bottom-right" theme="light" />
</template>
