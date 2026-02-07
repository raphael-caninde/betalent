import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { getCurrentQueryParams } from '../query-params.js'
import type { Dictionary } from './dictionary.js'
import { englishDictionary, portugueseDictionary } from './dictionary.js'

function getLocaleFromParams() {
  const locale = getCurrentQueryParams().get('locale')
  if (locale) {
    if (locale === 'pt') return 'pt-BR'
    if (['en', 'pt-BR'].includes(locale)) return locale
  }
  return null
}

void i18n.use(initReactI18next).init({
  fallbackLng: getLocaleFromParams() || 'pt-BR',
  debug: true,
  resources: {
    'pt-BR': { translation: portugueseDictionary },
    en: {
      translation: englishDictionary,
    },
  },
})

export default i18n

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'pt-BR'
    resources: {
      'pt-BR': Dictionary
      en: Dictionary
    }
  }
}
