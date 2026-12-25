<script setup lang="ts">
import { ref } from 'vue'

const isOpen = ref(false)
</script>

<template>
  <nav class="navbar navbar-expand-lg bg-transparent mx-auto px-3">
    <router-link class="navbar-brand" to="/">Home</router-link>
    <button
      class="navbar-toggler"
      type="button"
      aria-label="Toggle navigation"
      :aria-expanded="isOpen"
      @click="isOpen = !isOpen"
    >
      <span class="navbar-toggler-icon"></span>
    </button>

    <div :class="['collapse', 'navbar-collapse', { show: isOpen }]">
      <ul class="navbar-nav me-auto">
        <li class="nav-item">
          <router-link class="nav-link" active-class="active" :to="{ name: 'courses' }">Courses</router-link>
        </li>
      </ul>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  max-width: 1200px;
}
</style>
