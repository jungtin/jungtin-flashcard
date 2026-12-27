<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Minus } from '@lucide/vue'
import CmpFavoriteStar from '@/components/favorite/CmpFavoriteStar.vue'
import UIPhrase from '@/components/question/UIPhrase.vue'
import UIWordFormBadge from '@/components/question/UIWordFormBadge.vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { useAuthStore } from '@/stores/auth'
import { selectionState, type FavoriteEntry } from '@/utils/favorite-selection'
import { targetsOf } from '@/utils/questions'

/* The favorite words to tick for a practice, with what is shown while there are none */
const props = defineProps<{
  words: FavoriteEntry[]
  /* Those left by a filter. All of them when there is none */
  shown?: FavoriteEntry[]
  selected: ReadonlySet<string>
  failed: boolean
  /* There is nothing to list, as opposed to words still being read */
  empty: boolean
  emptyTitle: string
  showCourse?: boolean
}>()
const emit = defineEmits<{
  select: [ids: string[], checked: boolean]
  practice: []
  retry: []
}>()

const { t } = useI18n()
const authStore = useAuthStore()

const listed = computed(() => props.shown ?? props.words)
const allState = computed(() => selectionState(props.selected, listed.value))

/* The whole card ticks its word, as the checkbox alone is a small target. The checkbox, the star and
   the label act on their own, and dragging over the text to copy it is not a click */
function toggle(id: string, event: MouseEvent) {
  if ((event.target as Element).closest('button, label') || window.getSelection()?.toString()) return
  emit('select', [id], !props.selected.has(id))
}
</script>

<template>
  <Empty v-if="authStore.ready && !authStore.user" class="border">
    <EmptyHeader>
      <EmptyDescription>{{ t('favorite.signIn') }}</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="outline" @click="authStore.signIn">{{ t('auth.signIn') }}</Button>
    </EmptyContent>
  </Empty>

  <template v-else>
    <div v-if="failed" class="flex flex-wrap items-center gap-3">
      <p class="text-destructive">{{ t('favorite.loadFailed') }}</p>
      <Button variant="secondary" size="sm" @click="emit('retry')">{{ t('result.retry') }}</Button>
    </div>
    <Empty v-else-if="empty" class="border">
      <EmptyHeader>
        <EmptyTitle>{{ emptyTitle }}</EmptyTitle>
        <EmptyDescription>{{ t('favorite.emptyHint') }}</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <p v-else-if="!words.length" class="text-muted-foreground">{{ t('favorite.loading') }}</p>

    <template v-if="words.length">
      <!-- stays in view, so that a long list doesn't have to be scrolled back up to start -->
      <div class="sticky top-0 z-10 flex flex-wrap items-center gap-3 rounded-lg border bg-background p-3">
        <slot name="filter" />
        <label class="flex items-center gap-2 text-sm">
          <Checkbox
            :model-value="allState"
            @update:model-value="emit('select', listed.map(({ id }) => id), $event === true)"
          >
            <Minus v-if="allState === 'indeterminate'" />
            <Check v-else />
          </Checkbox>
          {{ t('favorite.selectAll') }}
        </label>
        <Button class="ml-auto" :disabled="!selected.size" @click="emit('practice')">
          {{ t('favorite.practice', { count: selected.size }) }}
        </Button>
      </div>

      <!-- the margin keeps a focused control out from under the bar above -->
      <ul class="divide-y rounded-lg border [&_button]:scroll-mt-32">
        <li
          v-for="word in listed"
          :key="word.id"
          class="flex cursor-pointer items-start gap-3 p-4 hover:bg-muted/50"
          @click="toggle(word.id, $event)"
        >
          <Checkbox
            :id="`select-${word.id}`"
            class="mt-1"
            :model-value="selected.has(word.id)"
            @update:model-value="emit('select', [word.id], $event === true)"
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
            <p class="mt-1 text-xs text-muted-foreground">
              <template v-if="showCourse">{{ word.courseName }} · </template>{{ word.chapterName }}
            </p>
          </div>
        </li>
      </ul>
    </template>
  </template>
</template>
