<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CmpFavoritePicker from '@/components/favorite/CmpFavoritePicker.vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useFavoritePractice } from '@/composables/use-favorite-practice'
import { useAuthStore } from '@/stores/auth'
import { useFavoriteStore } from '@/stores/favorites'
import { ALL_COURSES, courseFilterOf, coursesOf, wordsOfCourse } from '@/utils/favorite-selection'

const { t } = useI18n()
const authStore = useAuthStore()
const favoriteStore = useFavoriteStore()

const { words, failed, retry, selected, select, practice, practising, startPractice } = useFavoritePractice({
  favorites: () => favoriteStore.favorites,
  scope: () => authStore.user?.id,
  listRoute: 'favorites',
  practiceRoute: 'favorites-practice',
})

const courseFilter = ref(ALL_COURSES)
/* Nothing of the previous account stays */
watch(
  () => authStore.user?.id,
  () => (courseFilter.value = ALL_COURSES),
)

const courses = computed(() => coursesOf(words.value))
/* The text of the closed select, which by itself keeps the old language after a switch. It is also
   the key there, because a new text alone doesn't reach it */
const courseLabel = computed(
  () => courses.value.find(({ id }) => id === courseFilter.value)?.name ?? t('favorite.allCourses'),
)
const shown = computed(() => wordsOfCourse(words.value, courseFilter.value))

watch(words, (list) => {
  courseFilter.value = courseFilterOf(list, courseFilter.value)
})
</script>

<template>
  <main class="mx-auto grid max-w-6xl gap-6 px-4 py-8">
    <h1 class="text-2xl font-semibold">{{ t('favorite.title') }}</h1>

    <router-view v-if="practising" v-slot="{ Component }">
      <component :is="Component" v-if="practice.length" :questions="practice" />
    </router-view>

    <CmpFavoritePicker
      v-else
      :words="words"
      :shown="shown"
      :selected="selected"
      :failed="failed || favoriteStore.failed"
      :empty="favoriteStore.loaded && !favoriteStore.favorites.length"
      :empty-title="t('favorite.empty')"
      show-course
      @select="select"
      @practice="startPractice"
      @retry="retry"
    >
      <template #filter>
        <Select v-model="courseFilter">
          <SelectTrigger class="w-full min-w-0 sm:w-64" :aria-label="t('favorite.course')">
            <SelectValue :key="courseLabel">{{ courseLabel }}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem :value="ALL_COURSES">{{ t('favorite.allCourses') }}</SelectItem>
            <SelectItem v-for="course in courses" :key="course.id" :value="course.id">{{ course.name }}</SelectItem>
          </SelectContent>
        </Select>
      </template>
    </CmpFavoritePicker>
  </main>
</template>
