import { useLocale as useIntlLocale } from 'next-intl'

export default function useLocale () {
  const locale = useIntlLocale()
  const getMessages = async () => (await import(`../messages/${locale}.json`))
    .default

  return { getMessages, locale }
}
