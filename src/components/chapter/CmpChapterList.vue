<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import { Plus, Search } from '@lucide/vue'
import ModalChapter from '@/components/chapter/ModalChapter.vue'
import ModalMoveChapter from '@/components/chapter/ModalMoveChapter.vue'
import UIChapterItem from '@/components/chapter/UIChapterItem.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'
import { useAuthStore } from '@/stores/auth'
import { useChapterStore } from '@/stores/chapters'
import { useCourseStore } from '@/stores/courses'
import { useFavoriteStore } from '@/stores/favorites'
import { useIncorrectWordStore } from '@/stores/incorrect-words'
import { usePracticeCountStore } from '@/stores/practice-counts'
import { favoritesInChapters } from '@/utils/favorites'
import { countWaiting } from '@/utils/incorrect-words'
import { normalizeText } from '@/utils/text'
import type { Chapter } from '@/types'

const { t } = useI18n()
const authStore = useAuthStore()
const courseStore = useCourseStore()
const chapterStore = useChapterStore()
const incorrectStore = useIncorrectWordStore()
const countStore = usePracticeCountStore()
const favoriteStore = useFavoriteStore()
const route = useRoute()
const router = useRouter()
const modal = useTemplateRef<InstanceType<typeof ModalChapter>>('chapterModal')
const moveDialog = useTemplateRef<InstanceType<typeof ModalMoveChapter>>('moveModal')
const confirmDialog = useTemplateRef<InstanceType<typeof ConfirmDialog>>('confirm')

const search = ref('')
const query = computed(() => normalizeText(search.value))
const visibleChapters = computed(() =>
  chapterStore.sortedChapters.filter((chapter) => normalizeText(chapter.name).includes(query.value)),
)

/* Words waiting to be practised again */
const waiting = computed(() => countWaiting(incorrectStore.words, chapterStore.chapters))
const starred = computed(() => favoritesInChapters(favoriteStore.favorites, chapterStore.chapters).length)

const form = reactive({ name: '' })
const v$ = useVuelidate({ name: { required } }, form)

async function submit() {
  if (!(await v$.value.$validate())) return

  if (await chapterStore.add(form.name)) {
    form.name = ''
    v$.value.$reset()
  }
}

async function remove(chapter: Chapter) {
  const removed = await chapterStore.remove(chapter.id)
  if (removed && route.params.chapterId === chapter.id) {
    router.push({ name: 'course-detail', params: { courseId: route.params.courseId } })
  }
}

function confirmRemove(chapter: Chapter) {
  confirmDialog.value?.open(t('chapter.removeTitle', { name: chapter.name }), t('chapter.removeHint'), () =>
    remove(chapter),
  )
}
</script>

<template>
  <!-- on wide screens the column stays in view and only the list scrolls; 8rem is the navbar and the page padding -->
  <aside class="flex min-w-0 flex-col md:sticky md:top-8 md:max-h-[calc(100dvh-8rem)] md:self-start">
    <h1 class="text-xl font-semibold wrap-anywhere">{{ courseStore.currentCourse?.name }}</h1>
    <p class="mt-1 text-sm text-muted-foreground wrap-anywhere">{{ courseStore.currentCourse?.description }}</p>

    <Button
      v-if="authStore.user"
      class="mt-4 h-auto min-h-9 shrink-0 whitespace-normal"
      :variant="route.name === 'incorrect-words' ? 'default' : 'secondary'"
      :disabled="!waiting"
      @click="router.push({ name: 'incorrect-words', params: { courseId: route.params.courseId } })"
    >
      {{ t('incorrect.practice') }}
      <span v-if="incorrectStore.loaded && chapterStore.loaded" class="tabular-nums">({{ waiting }})</span>
    </Button>
    <Button
      v-if="authStore.user"
      class="mt-2 h-auto min-h-9 shrink-0 whitespace-normal"
      :variant="String(route.name).startsWith('course-favorites') ? 'default' : 'secondary'"
      :disabled="!starred"
      @click="router.push({ name: 'course-favorites', params: { courseId: route.params.courseId } })"
    >
      {{ t('favorite.practiceCourse') }}
      <span v-if="favoriteStore.loaded && chapterStore.loaded" class="tabular-nums">({{ starred }})</span>
    </Button>

    <h2 class="mt-6 mb-3 text-sm font-medium">{{ t('chapter.title') }}</h2>
    <form v-if="authStore.isOwner" class="mb-4" @submit.prevent="submit">
      <Field :data-invalid="v$.name.$error">
        <div class="flex gap-2">
          <Input
            v-model="v$.name.$model"
            :aria-invalid="v$.name.$error"
            :aria-label="t('chapter.placeholder')"
            :placeholder="t('chapter.placeholder')"
          />
          <Button type="submit" size="icon" :aria-label="t('common.add')"><Plus /></Button>
        </div>
        <FieldError v-if="v$.name.$error">{{ t('common.required') }}</FieldError>
      </Field>
    </form>
    <Separator v-if="authStore.isOwner" class="mb-4" />
    <p v-if="chapterStore.loaded && !chapterStore.chapters.length" class="text-sm text-muted-foreground">
      {{ t('chapter.empty') }}
    </p>
    <InputGroup v-if="chapterStore.chapters.length" class="mb-3 shrink-0">
      <InputGroupInput v-model="search" :aria-label="t('chapter.search')" :placeholder="t('chapter.searchPlaceholder')" />
      <InputGroupAddon><Search /></InputGroupAddon>
      <InputGroupAddon align="inline-end" aria-live="polite">{{ t('chapter.results', visibleChapters.length) }}</InputGroupAddon>
    </InputGroup>
    <p v-if="chapterStore.chapters.length && !visibleChapters.length" class="text-sm text-muted-foreground">
      {{ t('chapter.noMatch') }}
    </p>
    <!-- the padding leaves room for the shadow of an item, which the scroll area would cut off -->
    <ul class="-mx-3 grid max-h-80 min-h-0 content-start gap-2 overflow-y-auto px-3 pt-1 pb-4 md:max-h-none md:min-h-40">
      <UIChapterItem
        v-for="chapter in visibleChapters"
        :key="chapter.id"
        :chapter="chapter"
        :count="countStore.counts[chapter.id]"
        :editable="authStore.isOwner"
        :movable="!query"
        @edit="modal?.open(chapter)"
        @remove="confirmRemove(chapter)"
        @transfer="moveDialog?.open(chapter)"
        @move="chapterStore.move(chapter.id, $event)"
      />
    </ul>
    <ModalChapter ref="chapterModal" />
    <ModalMoveChapter ref="moveModal" />
    <ConfirmDialog ref="confirm" />
  </aside>
</template>
