<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Pencil, RefreshCw, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { accentFor } from '@/utils/palette'
import type { Course } from '@/types'

defineProps<{ course: Course; editable: boolean; coverUrl?: string; changingCover: boolean }>()
defineEmits<{ edit: []; remove: []; changeCover: [] }>()
const { t } = useI18n()
</script>

<template>
  <Card class="pt-0 transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none">
    <div :class="['h-40', accentFor(course.id)]">
      <!-- Decorative, so the alt text is empty. The colour stays visible until the picture loads. -->
      <img v-if="coverUrl" :src="coverUrl" alt="" loading="lazy" class="size-full object-cover" />
    </div>
    <CardHeader class="flex-1">
      <CardTitle class="text-lg wrap-anywhere">{{ course.name }}</CardTitle>
      <CardDescription class="wrap-anywhere">{{ course.description }}</CardDescription>
    </CardHeader>
    <CardFooter class="gap-1">
      <Button as-child>
        <router-link :to="{ name: 'course-detail', params: { courseId: course.id } }">{{ t('course.open') }}</router-link>
      </Button>
      <template v-if="editable">
        <Button
          class="ml-auto"
          variant="ghost"
          size="icon"
          :aria-label="t('course.changeCover')"
          :title="t('course.changeCover')"
          :disabled="changingCover"
          @click="$emit('changeCover')"
        >
          <RefreshCw :class="{ 'animate-spin motion-reduce:animate-none': changingCover }" />
        </Button>
        <Button variant="ghost" size="icon" :aria-label="t('common.edit')" @click="$emit('edit')">
          <Pencil />
        </Button>
        <Button variant="ghost" size="icon" :aria-label="t('common.remove')" @click="$emit('remove')">
          <Trash2 />
        </Button>
      </template>
    </CardFooter>
  </Card>
</template>
