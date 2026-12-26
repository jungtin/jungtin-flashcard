<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useLastChapter } from '@/composables/use-last-chapter'
import { useAuthStore } from '@/stores/auth'
import { useQuestionStore } from '@/stores/questions'

const props = defineProps<{ courseId: string; chapterId: string }>()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const questionStore = useQuestionStore()
const lastChapter = useLastChapter()
const current = computed(() => String(route.name))
const allTabs = [
  { name: 'question-practice', label: 'question.practice' },
  { name: 'question-modification', label: 'question.modification', ownerOnly: true },
  { name: 'question-listing', label: 'question.listing' },
  { name: 'question-add-bulk', label: 'question.bulk', ownerOnly: true },
]
const tabs = computed(() => allTabs.filter((tab) => !tab.ownerOnly || authStore.isOwner))

/* A visitor can still reach an owner tab by its address, or by signing out while on it */
watch(
  [() => authStore.ready, tabs, current],
  () => {
    const hidden = allTabs.some((tab) => tab.name === current.value) && !tabs.value.some((tab) => tab.name === current.value)
    if (authStore.ready && hidden) router.replace({ name: 'question-practice' })
  },
  { immediate: true },
)

watch(
  () => [props.courseId, props.chapterId],
  () => questionStore.subscribe(props.courseId, props.chapterId),
  { immediate: true },
)

/* Opening the Practice tab starts a practice, unless there is nothing to practise.
   `post` runs after the watcher above has cleared the questions of the previous chapter. */
watch(
  () => current.value === 'question-practice' && questionStore.questions.length > 0 && props.chapterId,
  (chapterId) => {
    if (chapterId) lastChapter.value[props.courseId] = chapterId
  },
  { immediate: true, flush: 'post' },
)
onBeforeUnmount(questionStore.unsubscribe)
</script>

<template>
  <Tabs :model-value="current" @update:model-value="router.push({ name: String($event) })">
    <div class="overflow-x-auto overflow-y-hidden">
      <TabsList>
        <TabsTrigger
          v-for="tab in tabs"
          :key="tab.name"
          :value="tab.name"
          :class="
            tab.name === 'question-practice' &&
            'bg-primary/80 text-primary-foreground hover:bg-primary hover:text-primary-foreground data-active:bg-primary data-active:text-primary-foreground'
          "
        >
          {{ t(tab.label) }}
        </TabsTrigger>
      </TabsList>
    </div>
    <TabsContent :value="current" class="pt-4">
      <!-- the key gives every chapter a fresh component, so no state leaks between chapters -->
      <router-view :key="chapterId" />
    </TabsContent>
  </Tabs>
</template>
