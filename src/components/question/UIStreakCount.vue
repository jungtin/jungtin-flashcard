<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { streakScale } from '@/utils/streak'

const props = defineProps<{ streak: number }>()

const { t } = useI18n()
const scale = computed(() => streakScale(props.streak))
</script>

<template>
  <span
    v-if="scale !== null"
    class="pointer-events-none block text-[2.75rem] leading-none font-bold text-primary tabular-nums"
    :style="{ transform: `scale(${scale})` }"
  >
    <span class="sr-only">{{ t('practice.streak') }}</span>
    <!-- the key restarts the bounce with every correct answer -->
    <span :key="streak" class="bounce block">×{{ streak }}</span>
  </span>
</template>

<style scoped>
.bounce {
  animation: bounce 420ms cubic-bezier(0.3, 1.6, 0.5, 1);
}

@keyframes bounce {
  0% {
    transform: translateY(0) scale(0.7);
  }
  45% {
    transform: translateY(-4px) scale(1.2);
  }
  100% {
    transform: translateY(0) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bounce {
    animation: none;
  }
}
</style>
