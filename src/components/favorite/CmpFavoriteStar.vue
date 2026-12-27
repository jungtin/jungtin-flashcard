<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Star } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth'
import { useFavoriteStore } from '@/stores/favorites'

/* The star beside a word. Visitors don't see it. `word` names it for screen readers.
   `onColor` is for a background on which the text is white */
const props = defineProps<{ questionId: string; courseId: string; chapterId: string; word: string; onColor?: boolean }>()

const { t } = useI18n()
const authStore = useAuthStore()
const favoriteStore = useFavoriteStore()
const pressed = computed(() => favoriteStore.ids.has(props.questionId))
</script>

<template>
  <!-- preventing mousedown leaves the focus, and a word being composed, in the input.
       aria-disabled, because a disabled button would not get that event -->
  <Button
    v-if="authStore.user"
    variant="ghost"
    :size="onColor ? 'icon' : 'icon-xs'"
    :class="[
      'shrink-0 aria-disabled:opacity-50',
      onColor && 'text-white hover:bg-white/20 hover:text-white focus-visible:border-white focus-visible:ring-white/50',
    ]"
    :aria-label="t('favorite.star', { word })"
    :aria-pressed="pressed"
    :aria-disabled="!favoriteStore.loaded"
    @mousedown.prevent
    @click="favoriteStore.toggle({ id: questionId, courseId, chapterId })"
  >
    <Star v-if="onColor" :class="['size-6', pressed && 'fill-current']" />
    <Star v-else :class="['size-4', pressed ? 'fill-primary text-primary' : 'text-muted-foreground']" />
  </Button>
</template>
