import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/molecules/empty-state'

export default function NotFoundTable() {
  const { t: translations } = useTranslation()
  const t = translations('common.NotFoundFiltered', { returnObjects: true })

  return (
    <EmptyState title={t.title} subtitle={t.description}>
      <div />
    </EmptyState>
  )
}
