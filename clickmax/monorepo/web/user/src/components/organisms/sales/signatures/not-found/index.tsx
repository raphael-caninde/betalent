import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/molecules/empty-state'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products', { returnObjects: true })

  return <EmptyState title={t.emptySignatures} />
}
