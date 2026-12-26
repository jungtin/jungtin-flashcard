<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Pencil, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { accentFor } from '@/utils/palette'
import type { Course } from '@/types'

defineProps<{ course: Course; editable: boolean }>()
defineEmits<{ edit: []; remove: [] }>()
const { t } = useI18n()
</script>

<template>
  <Card class="pt-0">
    <div :class="['h-20', accentFor(course.id)]"></div>
    <CardHeader class="flex-1">
      <CardTitle class="text-lg wrap-anywhere">{{ course.name }}</CardTitle>
      <CardDescription class="wrap-anywhere">{{ course.description }}</CardDescription>
    </CardHeader>
    <CardFooter class="gap-1">
      <Button as-child>
        <router-link :to="{ name: 'course-detail', params: { courseId: course.id } }">{{ t('course.open') }}</router-link>
      </Button>
      <template v-if="editable">
        <Button class="ml-auto" variant="ghost" size="icon" :aria-label="t('common.edit')" @click="$emit('edit')">
          <Pencil />
        </Button>
        <Button variant="ghost" size="icon" :aria-label="t('common.remove')" @click="$emit('remove')">
          <Trash2 />
        </Button>
      </template>
    </CardFooter>
  </Card>
</template>
