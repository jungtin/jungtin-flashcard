<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { Check, Minus } from '@lucide/vue'
import CmpFavoriteStar from '@/components/favorite/CmpFavoriteStar.vue'
import UIPhrase from '@/components/question/UIPhrase.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuthStore } from '@/stores/auth'
import { useFavoriteStore } from '@/stores/favorites'
import {
  ALL_COURSES,
  courseFilterOf,
  coursesOf,
  keepExisting,
  selectionState,
  setSelected,
  toPracticeQuestions,
  wordsOfCourse,
} from '@/utils/favorite-selection'
import { targetsOf } from '@/utils/questions'
import type { FavoriteDetails, PracticeQuestion } from '@/types'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const favoriteStore = useFavoriteStore()

/* The words read so far, by question id */
const details = shallowRef<Record<string, FavoriteDetails>>({})
const failed = ref(false)
const requested = new Set<string>()
let session = 0

/* Reads only the words not read yet, so starring one doesn't load the list again */
async function load() {
  const missing = favoriteStore.favorites.filter(({ id }) => !requested.has(id))
  if (!missing.length || failed.value) return
  const current = session
  missing.forEach(({ id }) => requested.add(id))
  try {
    const found = await favoriteStore.loadDetails(missing)
    if (current === session) details.value = { ...details.value, ...found }
  } catch (error) {
    console.error(error)
    if (current !== session) return
    missing.forEach(({ id }) => requested.delete(id))
    failed.value = true
  }
}

function retry() {
  failed.value = false
  if (favoriteStore.failed) favoriteStore.subscribe()
  else load()
}

/* The words ticked for a practice, by question id */
const selected = shallowRef<ReadonlySet<string>>(new Set())
const courseFilter = ref(ALL_COURSES)
/* The words of the running practice, fixed when it opens: removing a star doesn't take one out */
const practice = shallowRef<PracticeQuestion[]>([])
const practising = computed(() => route.name === 'favorites-practice')

/* Nothing of the previous account stays */
watch(
  () => authStore.user?.id,
  () => {
    session++
    requested.clear()
    details.value = {}
    failed.value = false
    selected.value = new Set()
    courseFilter.value = ALL_COURSES
    practice.value = []
  },
)
watch(() => favoriteStore.favorites, load, { immediate: true })

const words = computed(() =>
  favoriteStore.favorites.flatMap((favorite) => {
    const found = details.value[favorite.id]
    return found ? [{ ...favorite, ...found }] : []
  }),
)
const courses = computed(() => coursesOf(words.value))
/* The text of the closed select, which by itself keeps the old language after a switch. It is also
   the key there, because a new text alone doesn't reach it */
const courseLabel = computed(
  () => courses.value.find(({ id }) => id === courseFilter.value)?.name ?? t('favorite.allCourses'),
)
const shown = computed(() => wordsOfCourse(words.value, courseFilter.value))
const allState = computed(() => selectionState(selected.value, shown.value))

watch(words, (list) => {
  selected.value = keepExisting(selected.value, list)
  courseFilter.value = courseFilterOf(list, courseFilter.value)
})

const select = (ids: string[], checked: boolean) => (selected.value = setSelected(selected.value, ids, checked))

function startPractice() {
  practice.value = toPracticeQuestions(words.value, selected.value)
  router.push({ name: 'favorites-practice' })
  window.scrollTo(0, 0)
}

watch(practising, (value) => {
  if (!value) practice.value = []
})
/* After a reload, going forward or signing out there is nothing to practise: show the list */
watch(
  [practising, practice],
  ([value, list]) => {
    if (value && !list.length) router.replace({ name: 'favorites' })
  },
  { immediate: true },
)
</script>

<template>
  <main class="mx-auto grid max-w-6xl gap-6 px-4 py-8">
    <h1 class="text-2xl font-semibold">{{ t('favorite.title') }}</h1>

    <router-view v-if="practising" v-slot="{ Component }">
      <component :is="Component" v-if="practice.length" :questions="practice" />
    </router-view>

    <Empty v-else-if="authStore.ready && !authStore.user" class="border">
      <EmptyHeader>
        <EmptyDescription>{{ t('favorite.signIn') }}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" @click="authStore.signIn">{{ t('auth.signIn') }}</Button>
      </EmptyContent>
    </Empty>

    <template v-else>
      <div v-if="failed || favoriteStore.failed" class="flex flex-wrap items-center gap-3">
        <p class="text-destructive">{{ t('favorite.loadFailed') }}</p>
        <Button variant="secondary" size="sm" @click="retry">{{ t('result.retry') }}</Button>
      </div>
      <Empty v-else-if="favoriteStore.loaded && !favoriteStore.favorites.length" class="border">
        <EmptyHeader>
          <EmptyTitle>{{ t('favorite.empty') }}</EmptyTitle>
          <EmptyDescription>{{ t('favorite.emptyHint') }}</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <p v-else-if="!words.length" class="text-muted-foreground">{{ t('favorite.loading') }}</p>

      <template v-if="words.length">
        <!-- stays in view, so that a long list doesn't have to be scrolled back up to start -->
        <div class="sticky top-0 z-10 flex flex-wrap items-center gap-3 rounded-lg border bg-background p-3">
          <Select v-model="courseFilter">
            <SelectTrigger class="w-full min-w-0 sm:w-64" :aria-label="t('favorite.course')">
              <SelectValue :key="courseLabel">{{ courseLabel }}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem :value="ALL_COURSES">{{ t('favorite.allCourses') }}</SelectItem>
              <SelectItem v-for="course in courses" :key="course.id" :value="course.id">{{ course.name }}</SelectItem>
            </SelectContent>
          </Select>
          <label class="flex items-center gap-2 text-sm">
            <Checkbox
              :model-value="allState"
              @update:model-value="select(shown.map(({ id }) => id), $event === true)"
            >
              <Minus v-if="allState === 'indeterminate'" />
              <Check v-else />
            </Checkbox>
            {{ t('favorite.selectAll') }}
          </label>
          <Button class="ml-auto" :disabled="!selected.size" @click="startPractice">
            {{ t('favorite.practice', { count: selected.size }) }}
          </Button>
        </div>

        <!-- the margin keeps a focused control out from under the bar above -->
        <ul class="divide-y rounded-lg border [&_button]:scroll-mt-32">
          <li v-for="word in shown" :key="word.id" class="flex items-start gap-3 p-4">
            <Checkbox
              :id="`select-${word.id}`"
              class="mt-1"
              :model-value="selected.has(word.id)"
              @update:model-value="select([word.id], $event === true)"
            />
            <CmpFavoriteStar
              :question-id="word.id"
              :course-id="word.courseId"
              :chapter-id="word.chapterId"
              :word="word.question.original"
            />
            <div class="min-w-0 flex-1 wrap-anywhere">
              <p class="font-medium">
                <label :for="`select-${word.id}`">{{ word.question.original }}</label>
                {{ ' ' }}<UIWordFormBadge :word-form="word.question.wordForm" />
              </p>
              <p>{{ targetsOf(word.question).join(' / ') }}</p>
              <UIPhrase :phrase="word.question.phrase" class="mt-1 text-sm text-muted-foreground" />
              <p class="mt-1 text-xs text-muted-foreground">{{ word.courseName }} · {{ word.chapterName }}</p>
            </div>
          </li>
        </ul>
      </template>
    </template>
  </main>
</template>
