import { defineStore } from 'pinia'
import { toast } from 'vue-sonner'
import { i18n } from '@/i18n'

export type ToastAction = 'create' | 'update' | 'delete' | 'save'
export type ToastSubject = 'course' | 'chapter' | 'question' | 'questions' | 'record'

export const useToastStore = defineStore('toast', () => {
  const { t } = i18n.global

  /* Await a write, then tell the user how it went. Returns true on success. */
  async function run(action: ToastAction, subject: ToastSubject, write: () => Promise<unknown>) {
    const named = { subject: t(`toast.subject.${subject}`) }
    try {
      await write()
      toast.success(t(`toast.success.${action}`, named))
      return true
    } catch (error) {
      console.error(error)
      toast.error(t(`toast.error.${action}`, named))
      return false
    }
  }

  return { run }
})
