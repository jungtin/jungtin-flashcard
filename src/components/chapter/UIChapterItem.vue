<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowDown, ArrowUp, FolderInput, Pencil, Repeat, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import type { Chapter } from '@/types'

/* count is how often the chapter was practised, left out when that is not known */
defineProps<{ chapter: Chapter; editable: boolean; movable: boolean; count?: number }>()
defineEmits<{ edit: []; remove: []; transfer: []; move: [offset: -1 | 1] }>()
const { t } = useI18n()
</script>

<template>
  <li
    :class="{ 'bg-secondary': count }"
    class="relative rounded-lg border p-3 transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none has-[a.router-link-active]:border-primary has-[a.router-link-active]:bg-primary has-[a.router-link-active]:text-primary-foreground"
  >
    <!-- clicks pass through to the link. On the selected item it takes the white text -->
    <p v-if="count" class="pointer-events-none absolute top-3 right-3 z-10 flex h-6 items-center gap-1 text-xs tabular-nums">
      <Repeat class="size-3.5" aria-hidden="true" />
      <span aria-hidden="true">{{ count }}</span>
      <span class="sr-only">{{ t('chapter.practised', count) }}</span>
    </p>
    <!-- the link covers the whole item; the buttons sit above it -->
    <router-link
      class="font-medium wrap-anywhere after:absolute after:inset-0"
      :class="{ 'block pr-14': count }"
      :to="{ name: 'chapter-detail', params: { chapterId: chapter.id } }"
    >
      {{ chapter.name }}
    </router-link>
    <div v-if="editable" class="relative z-10 mt-2 flex w-fit gap-1">
      <template v-if="movable">
        <Button variant="ghost" size="icon-sm" :aria-label="t('chapter.moveUp')" @click="$emit('move', -1)"><ArrowUp /></Button>
        <Button variant="ghost" size="icon-sm" :aria-label="t('chapter.moveDown')" @click="$emit('move', 1)"><ArrowDown /></Button>
      </template>
      <Button variant="ghost" size="icon-sm" :aria-label="t('common.edit')" @click="$emit('edit')"><Pencil /></Button>
      <Button variant="ghost" size="icon-sm" :aria-label="t('chapter.moveToCourse')" :title="t('chapter.moveToCourse')" @click="$emit('transfer')"><FolderInput /></Button>
      <Button variant="ghost" size="icon-sm" :aria-label="t('common.remove')" @click="$emit('remove')"><Trash2 /></Button>
    </div>
  </li>
</template>
