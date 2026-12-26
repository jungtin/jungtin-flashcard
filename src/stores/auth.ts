import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner'
import { i18n } from '@/i18n'
import * as service from '@/services/auth-service'
import type { AuthUser } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const { t } = i18n.global
  const user = ref<AuthUser | null>(null)
  const ready = ref(false)

  /* Only decides which buttons to show. The real protection is the Firestore security rules. */
  const isOwner = computed(() => !!user.value && user.value.id === import.meta.env.VITE_OWNER_UID)

  /* Runs for as long as the app is open, so it is never unsubscribed */
  service.watchUser((data) => {
    user.value = data
    ready.value = true
  })

  async function run(action: () => Promise<unknown>) {
    try {
      await action()
    } catch (error) {
      if (service.isSignInCancelled(error)) return
      console.error(error)
      toast.error(t('auth.error'))
    }
  }

  const signIn = () => run(service.signIn)
  const signOut = () => run(service.signOut)

  return { user, ready, isOwner, signIn, signOut }
})
