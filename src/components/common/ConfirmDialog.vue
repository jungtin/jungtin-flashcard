<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const { t } = useI18n()
const isOpen = ref(false)
const text = ref({ title: '', description: '' })
let onConfirm: () => void = () => {}

function open(title: string, description: string, action: () => void) {
  text.value = { title, description }
  onConfirm = action
  isOpen.value = true
}

defineExpose({ open })
</script>

<template>
  <AlertDialog v-model:open="isOpen">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ text.title }}</AlertDialogTitle>
        <AlertDialogDescription>{{ text.description }}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ t('common.cancel') }}</AlertDialogCancel>
        <AlertDialogAction variant="destructive" @click="onConfirm()">{{ t('common.remove') }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
