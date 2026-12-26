<script setup lang="ts">
/* A flame whose base stands where it is placed. `flare` is a new number for every burst, 0 otherwise */
defineProps<{ flare: number }>()
</script>

<template>
  <span class="flame pointer-events-none absolute -ml-[9px] block h-7 w-[18px]" aria-hidden="true">
    <span :key="flare" :class="['block size-full origin-bottom', flare && 'flare']">
      <svg viewBox="0 0 18 28" class="flicker size-full origin-bottom overflow-visible">
        <path class="fill-flame/85" d="M9 0C10 7 17 11 17 19a8 8.5 0 0 1-16 0C1 14 4 12 5 8c2 2 2 4 3 5C10 9 8 4 9 0Z" />
        <path class="fill-flame-core" d="M9 12c1 4 5 6 5 10a5 5 0 0 1-10 0c0-3 2-4 2.5-6 1 1 1 2 2 3 1-2 0-5 .5-7Z" />
      </svg>
    </span>
  </span>
</template>

<style scoped>
.flicker {
  animation: flicker 380ms ease-in-out infinite alternate;
}

.flare {
  animation: flare 600ms ease-out;
}

@keyframes flicker {
  from {
    transform: scale(1, 0.92) skewX(3deg);
    opacity: 0.85;
  }
  to {
    transform: scale(0.92, 1.06) skewX(-3deg);
    opacity: 1;
  }
}

/* grows at most 1.6 times, which stays within the card's padding and off the word */
@keyframes flare {
  25% {
    transform: scale(1.8, 1.6);
  }
}

@media (prefers-reduced-motion: reduce) {
  .flame {
    display: none;
  }
}
</style>
