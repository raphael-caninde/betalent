import { formatRelative } from 'date-fns'
import { enUS, ptBR } from 'date-fns/locale'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

export function formatRelativeDate(date: string | Date): string {
  const {
    i18n: { language },
  } = useTranslation()
  const parsedDate = new Date(date)
  const now = new Date()

  const format = useMemo(() => {
    return formatRelative(parsedDate, now, {
      locale: language.includes('pt') ? ptBR : enUS,
    })
  }, [language, date])

  return format
}
