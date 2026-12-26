<script setup lang="ts">
import { computed } from 'vue'
import { streakTier } from '@/utils/streak'

/* The effect of a correct answer: emoji fly out. From the first tier on, a medal slams down instead,
   with a shock wave and sparks. It lives below the input, so it never covers the word, and its box clips it, so the page never scrolls. */
const props = defineProps<{ streak: number }>()
const emit = defineEmits<{ done: [] }>()

const tier = computed(() => streakTier(props.streak))
const EMOJI = ['🎉', '🎁', '🔥', '✨', '🎊', '⭐']

/* Starts with a different one every time */
const emoji = computed(() => {
  if (tier.value) return []
  const count = 6
  return Array.from({ length: count }, (_, index) => {
    const angle = ((index + 0.5) / count) * 2 * Math.PI
    return {
      symbol: EMOJI[(index + props.streak) % EMOJI.length],
      style: { '--x': `${Math.cos(angle) * 120}px`, '--y': `${Math.sin(angle) * 40}px` },
    }
  })
})

const rings = computed(() => (tier.value >= 3 ? 2 : 1))

/* Spread wide and flat, because the box is low */
const sparks = computed(() => {
  const count = 6 + tier.value * 4
  return Array.from({ length: count }, (_, index) => {
    const angle = ((index + 0.5) / count) * 2 * Math.PI
    const reach = (index % 2 ? 0.7 : 1) * (80 + tier.value * 20)
    return {
      '--x': `${Math.cos(angle) * reach}px`,
      '--y': `${Math.sin(angle) * reach * 0.3}px`,
      '--turn': `${angle}rad`,
    }
  })
})

/* `lead` marks an animation that lasts as long as the whole effect */
function onEnd(event: AnimationEvent) {
  if ((event.target as Element).classList.contains('lead')) emit('done')
}
</script>

<template>
  <div
    class="burst pointer-events-none absolute inset-x-0 top-full z-10 h-28 overflow-hidden"
    aria-hidden="true"
    @animationend="onEnd"
  >
    <template v-if="tier">
      <span v-for="(style, index) in sparks" :key="index" :style="style" class="spark bg-flame even:bg-flame-core" />
      <span v-for="ring in rings" :key="ring" class="ring-wave border-flame" :style="{ animationDelay: `${ring * 90}ms` }" />
      <span class="medal lead">
        <span class="absolute inset-1.5 rotate-45 rounded-md border-2 border-flame-core bg-primary shadow-lg" />
        <svg viewBox="0 0 18 28" class="absolute -top-2 h-6 w-4">
          <path class="fill-flame" d="M9 0C10 7 17 11 17 19a8 8.5 0 0 1-16 0C1 14 4 12 5 8c2 2 2 4 3 5C10 9 8 4 9 0Z" />
        </svg>
        <span class="relative text-base font-bold text-primary-foreground tabular-nums">×{{ streak }}</span>
      </span>
    </template>
    <template v-else>
      <span v-for="(item, index) in emoji" :key="index" :style="item.style" class="emoji lead">{{ item.symbol }}</span>
    </template>
  </div>
</template>

<style scoped>
.spark,
.ring-wave,
.medal,
.emoji {
  position: absolute;
  top: 50%;
  left: 50%;
}

.spark {
  width: 14px;
  height: 3px;
  margin: -1.5px 0 0 -7px;
  border-radius: 9999px;
  opacity: 0;
  animation: spark 550ms 120ms ease-out;
}

.ring-wave {
  width: 56px;
  height: 56px;
  margin: -28px 0 0 -28px;
  border-width: 3px;
  border-radius: 9999px;
  opacity: 0;
  animation: wave 500ms ease-out;
}

.medal {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin: -28px 0 0 -28px;
  opacity: 0;
  animation: slam 750ms ease-in-out;
}

.emoji {
  margin: -16px 0 0 -16px;
  width: 32px;
  font-size: 1.5rem;
  line-height: 32px;
  text-align: center;
  opacity: 0;
  animation: pop 750ms ease-out;
}

@keyframes pop {
  0% {
    transform: translate(0, 0) scale(0.4);
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
  70% {
    transform: translate(var(--x), var(--y)) scale(1.2);
    opacity: 1;
  }
  100% {
    transform: translate(var(--x), var(--y)) scale(1);
    opacity: 0;
  }
}

@keyframes slam {
  0% {
    transform: scale(1.8);
    opacity: 0;
  }
  18% {
    transform: scale(0.9);
    opacity: 1;
  }
  28% {
    transform: scale(1.08);
  }
  36%,
  75% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(0.9);
    opacity: 0;
  }
}

@keyframes wave {
  from {
    transform: scale(0.6);
    opacity: 0.9;
  }
  to {
    transform: scale(2);
    opacity: 0;
  }
}

@keyframes spark {
  from {
    transform: translate(0, 0) rotate(var(--turn));
    opacity: 1;
  }
  to {
    transform: translate(var(--x), var(--y)) rotate(var(--turn)) scaleX(0.3);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .burst {
    display: none;
  }
}
</style>
