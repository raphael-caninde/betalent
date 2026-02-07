import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/molecules/empty-state'

export default function NotFoundSubscriptionDetail() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.SubscriptionsDetails.PurchaseInfo', { returnObjects: true })

  return <EmptyState title={t.empty} />
}
