import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { getCurrentQueryParams } from '@/shared/lib/query-params'
import type { Dictionary } from './dictionary'
import { englishDictionary, portugueseDictionary } from './dictionary'

export function getLocaleFromParams() {
  return getCurrentQueryParams().get('locale') ?? undefined
}

void i18n.use(initReactI18next).init({
  fallbackLng: 'pt',
  lng: getLocaleFromParams(),
  returnObjects: true,
  resources: {
    pt: { translation: portugueseDictionary },
    en: { translation: englishDictionary },
  },
})

export default i18n

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: Dictionary }
    returnObjects: true
  }
}
