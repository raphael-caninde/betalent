import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import type { Dictionary } from './dictionary'
import { englishDictionary, portugueseDictionary } from './dictionary'

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'pt',
    debug: true,

    resources: {
      pt: { translation: portugueseDictionary },
      en: {
        translation: englishDictionary,
      },
    },
  })

export default i18n

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'pt'
    resources: {
      pt: Dictionary
      en: Dictionary
    }
  }
}
