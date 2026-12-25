import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface Toast {
  id: number
  success: boolean
  heading: string
  content: string
}

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([])
  let nextId = 0

  function remove(id: number) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function add(action: string, subject: string, success: boolean) {
    const id = nextId++
    toasts.value.push({
      id,
      success,
      heading: `${action} ${subject}`,
      content: success
        ? `${subject}: ${action} succeeded.`
        : `Oops! Could not ${action} ${subject}.`,
    })
    setTimeout(() => remove(id), 3000)
  }

  /* Await a write, then tell the user how it went. Returns true on success. */
  async function run(action: string, subject: string, write: () => Promise<unknown>) {
    try {
      await write()
      add(action, subject, true)
      return true
    } catch (error) {
      console.error(error)
      add(action, subject, false)
      return false
    }
  }

  return { toasts, add, remove, run }
})
