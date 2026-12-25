<script setup lang="ts">
import IconArrowUp from '@/components/ui/IconArrowUp.vue'
import IconArrowDown from '@/components/ui/IconArrowDown.vue'

import type { Chapter } from '@/types'

defineProps<{ chapter: Chapter }>()
defineEmits<{ edit: []; remove: []; move: [offset: -1 | 1] }>()
</script>

<template>
  <router-link
    v-slot="{ isActive, navigate }"
    :to="{ name: 'chapter-detail', params: { chapterId: chapter.id } }"
    custom
  >
    <div :class="['chapter-info', { active: isActive }]" @click="navigate">
      <div>
        <h2 class="lead chapter-lead">{{ chapter.name }}</h2>
        <button class="btn btn-warning me-2 btn-sm" @click.stop="$emit('edit')">Update</button>
        <button class="btn btn-outline-danger btn-sm" @click.stop="$emit('remove')">Remove</button>
      </div>
      <div class="chapter-order-container">
        <IconArrowUp class="chapter-order-icon" @click.stop="$emit('move', -1)" />
        <IconArrowDown class="chapter-order-icon" @click.stop="$emit('move', 1)" />
      </div>
    </div>
  </router-link>
</template>

<style scoped>
.chapter-info {
    padding: 5px 5px 5px 7px;
    background: white;
    border-bottom: 2px dashed rgba(0, 0, 0, .5);

    display: flex;
    flex-direction: row;
    justify-content: space-between;
}

.chapter-info.active {
    background: rgba(38, 166, 154, 1.0);
    color: white;
}

.chapter-info.active .chapter-order-icon {
    background: white;
    color: rgba(38, 166, 154, 1.0);
}

.chapter-lead {
    max-width: 100%;
    overflow-wrap: anywhere;
}

.chapter-order-container {
    /* background: grey; */
    width: 40px;
    height: 65px;
    margin-left: 10px;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-evenly;
}

.chapter-order-icon {
    padding: 3px;
    box-sizing: content-box;
    border-radius: 7px;
    box-shadow: -2px 6px 16px 1px rgba(0, 0, 0, 0.75);
    cursor: pointer;
}

.chapter-order-icon:hover {
    background: rgba(38, 166, 154, 1.0);
    color: white;
}
</style>
