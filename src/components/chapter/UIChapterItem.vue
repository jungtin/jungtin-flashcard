<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowDown, ArrowUp, Pencil, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import type { Chapter } from '@/types'

defineProps<{ chapter: Chapter; editable: boolean }>()
defineEmits<{ edit: []; remove: []; move: [offset: -1 | 1] }>()
const { t } = useI18n()
</script>

<template>
  <li class="relative rounded-lg border p-3 hover:bg-muted has-[a.router-link-active]:border-primary has-[a.router-link-active]:bg-accent">
    <!-- the link covers the whole item; the buttons sit above it -->
    <router-link
      class="font-medium wrap-anywhere after:absolute after:inset-0"
      :to="{ name: 'chapter-detail', params: { chapterId: chapter.id } }"
    >
      {{ chapter.name }}
    </router-link>
    <div v-if="editable" class="relative z-10 mt-2 flex w-fit gap-1">
      <Button variant="ghost" size="icon-sm" :aria-label="t('chapter.moveUp')" @click="$emit('move', -1)"><ArrowUp /></Button>
      <Button variant="ghost" size="icon-sm" :aria-label="t('chapter.moveDown')" @click="$emit('move', 1)"><ArrowDown /></Button>
      <Button variant="ghost" size="icon-sm" :aria-label="t('common.edit')" @click="$emit('edit')"><Pencil /></Button>
      <Button variant="ghost" size="icon-sm" :aria-label="t('common.remove')" @click="$emit('remove')"><Trash2 /></Button>
    </div>
  </li>
</template>
