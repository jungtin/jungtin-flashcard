import { watch } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { createI18n } from 'vue-i18n'
import en from '@/locales/en'
import vi from '@/locales/vi'

export const locales = ['en', 'vi'] as const
export type Locale = (typeof locales)[number]

const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value)

/* First visit follows the browser, later visits remember the choice */
const saved = useLocalStorage<string>('locale', navigator.language.startsWith('vi') ? 'vi' : 'en')

export const i18n = createI18n<[typeof en], Locale, false>({
  legacy: false,
  locale: isLocale(saved.value) ? saved.value : 'en',
  fallbackLocale: 'en',
  messages: { en, vi },
})

watch(
  i18n.global.locale,
  (locale) => {
    saved.value = locale
    document.documentElement.lang = locale
  },
  { immediate: true },
)
