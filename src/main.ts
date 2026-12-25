import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from '@/App.vue'
import { i18n } from '@/i18n'
import router from '@/router'

import 'bootstrap/dist/css/bootstrap.min.css'
import '@fontsource-variable/geist'
import 'nprogress/nprogress.css'
import 'vue-sonner/style.css'
import '@/style.css'

createApp(App).use(createPinia()).use(i18n).use(router).mount('#app')
