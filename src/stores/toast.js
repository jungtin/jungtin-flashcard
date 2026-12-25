import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])
  let nextId = 0

  function remove(id) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function add(action, subject, success) {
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
  async function run(action, subject, write) {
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
