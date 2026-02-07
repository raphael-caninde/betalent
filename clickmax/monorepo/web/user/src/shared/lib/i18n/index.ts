import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { getCurrentQueryParams } from '../query-params'
import { englishDictionaryV2 } from './dictionary-en'
/* import type { Dictionary } from './dictionary' */
/* import { englishDictionary, portugueseDictionary } from './dictionary' */
import type { DictionaryV2 } from './dictionary-pt'
import { portugueseDictionaryV2 } from './dictionary-pt'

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
    'pt-BR': { translation: portugueseDictionaryV2 },
    en: {
      translation: englishDictionaryV2,
    },
  },
})

export default i18n

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'pt-BR'
    resources: {
      'pt-BR': DictionaryV2
      en: DictionaryV2
    }
  }
}
