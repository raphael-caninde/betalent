import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/molecules/empty-state'

export default function FilterNotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Automations.NotFoundFiltered', { returnObjects: true })

  return (
    <EmptyState title={t.title} subtitle={t.description}>
      <div />
    </EmptyState>
  )
}
