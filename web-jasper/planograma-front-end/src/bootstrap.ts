import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import { createApp } from 'vue'
import Vue3Lottie from 'vue3-lottie'

import App from './App.vue'
import WebjasperTheme from './assets/styles/theme'
import { router } from './router'

const app = createApp(App)

function assembleApp() {
  app.use(PrimeVue, {
    theme: {
      preset: WebjasperTheme,
      options: {
        darkModeSelector: '.app-dark'
      }
    },
    options: {
      cssLayer: {
        name: 'primevue',
        order: 'tailwind-base, primevue, tailwind-utilities'
      }
    },
    locale: {
      monthNames: [
        'Janeiro',
        'Fevereiro',
        'Março',
        'Abril',
        'Maio',
        'Junho',
        'Julho',
        'Agosto',
        'Setembro',
        'Outubro',
        'Novembro',
        'Dezembro'
      ],
      monthNamesShort: [
        'Jan',
        'Fev',
        'Mar',
        'Abr',
        'Mai',
        'Jun',
        'Jul',
        'Ago',
        'Set',
        'Out',
        'Nov',
        'Dez'
      ],
      dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      dayNamesMin: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      dayNames: [
        'Domingo',
        'Segunda-Feira',
        'Terça-Feira',
        'Quarta-Feira',
        'Quinta-Feira',
        'sexta-Feira',
        'Sábado'
      ]
    }
  })
  app.use(VueQueryPlugin)
  app.use(createPinia())
  app.use(ToastService)
  app.use(ConfirmationService)
  app.use(Vue3Lottie, { name: 'LottieAnimation' })
  app.use(router)
  app.mount('#app')
}

export function bootstrap() {
  assembleApp()
}
