<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CmpFavoriteStar from '@/components/favorite/CmpFavoriteStar.vue'
import UIPhrase from '@/components/question/UIPhrase.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useAuthStore } from '@/stores/auth'
import { useFavoriteStore } from '@/stores/favorites'
import { targetsOf } from '@/utils/questions'
import type { FavoriteDetails } from '@/types'

const { t } = useI18n()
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

/* Nothing of the previous account stays */
watch(
  () => authStore.user?.id,
  () => {
    session++
    requested.clear()
    details.value = {}
    failed.value = false
  },
)
watch(() => favoriteStore.favorites, load, { immediate: true })

const words = computed(() =>
  favoriteStore.favorites.flatMap((favorite) => {
    const found = details.value[favorite.id]
    return found ? [{ ...favorite, ...found }] : []
  }),
)
</script>

<template>
  <main class="mx-auto grid max-w-6xl gap-6 px-4 py-8">
    <h1 class="text-2xl font-semibold">{{ t('favorite.title') }}</h1>

    <Empty v-if="authStore.ready && !authStore.user" class="border">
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

      <ul v-if="words.length" class="divide-y rounded-lg border">
        <li v-for="word in words" :key="word.id" class="flex items-start gap-3 p-4">
          <CmpFavoriteStar
            :question-id="word.id"
            :course-id="word.courseId"
            :chapter-id="word.chapterId"
            :word="word.question.original"
          />
          <div class="min-w-0 flex-1 wrap-anywhere">
            <p class="font-medium">
              {{ word.question.original }} <UIWordFormBadge :word-form="word.question.wordForm" />
            </p>
            <p>{{ targetsOf(word.question).join(' / ') }}</p>
            <UIPhrase :phrase="word.question.phrase" class="mt-1 text-sm text-muted-foreground" />
            <p class="mt-1 text-xs text-muted-foreground">{{ word.courseName }} · {{ word.chapterName }}</p>
          </div>
        </li>
      </ul>
    </template>
  </main>
</template>
