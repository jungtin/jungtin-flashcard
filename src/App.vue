<script setup lang="ts">
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppToast from '@/components/layout/AppToast.vue'
</script>

<template>
  <AppNavbar />
  <AppToast />
  <router-view />
</template>
