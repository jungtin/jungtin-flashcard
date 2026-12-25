import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from '@/App.vue'
import router from '@/router'

import 'bootstrap/dist/css/bootstrap.min.css'
import '@fontsource-variable/geist'
import 'nprogress/nprogress.css'
import '@/style.css'

createApp(App).use(createPinia()).use(router).mount('#app')
