<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import CmpFavoritePicker from '@/components/favorite/CmpFavoritePicker.vue'
import { useFavoritePractice } from '@/composables/use-favorite-practice'
import { useAuthStore } from '@/stores/auth'
import { useChapterStore } from '@/stores/chapters'
import { useFavoriteStore } from '@/stores/favorites'
import { favoritesInChapters } from '@/utils/favorites'

/* The favorite words of one course, to practise some of them */
const props = defineProps<{ courseId: string }>()

const { t } = useI18n()
const authStore = useAuthStore()
const chapterStore = useChapterStore()
const favoriteStore = useFavoriteStore()

const favorites = computed(() => favoritesInChapters(favoriteStore.favorites, chapterStore.chapters))

const { words, failed, retry, selected, select, practice, practising, startPractice } = useFavoritePractice({
  favorites: () => favorites.value,
  scope: () => `${authStore.user?.id}:${props.courseId}`,
  listRoute: 'course-favorites',
  practiceRoute: 'course-favorites-practice',
})

const empty = computed(() => favoriteStore.loaded && chapterStore.loaded && !favorites.value.length)
</script>

<template>
  <section class="grid min-w-0 content-start gap-4">
    <h2 class="text-lg font-semibold">{{ t('favorite.title') }}</h2>

    <router-view v-if="practising" v-slot="{ Component }">
      <component :is="Component" v-if="practice.length" :questions="practice" />
    </router-view>

    <CmpFavoritePicker
      v-else
      :words="words"
      :selected="selected"
      :failed="failed || favoriteStore.failed"
      :empty="empty"
      :empty-title="t('favorite.emptyCourse')"
      @select="select"
      @practice="startPractice"
      @retry="retry"
    />
  </section>
</template>
