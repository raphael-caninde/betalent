import type { KeyPrefix } from 'i18next'
import { useTranslation } from 'react-i18next'

export * from './en'
export * from './pt'

export function useLocalTranslation<const T extends KeyPrefix<'translation'>>(keyPrefix?: T) {
  return useTranslation(undefined, { keyPrefix })
}
