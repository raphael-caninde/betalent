import { useTranslation } from 'react-i18next'

export default function useLocale() {
  const { i18n, t } = useTranslation()

  const locale = i18n.language

  return { t, locale }
}
