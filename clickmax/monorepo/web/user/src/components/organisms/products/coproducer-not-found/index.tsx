import type React from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '../../../molecules/empty-state'

export default function CoproducerNotFound(): React.ReactNode {
  const { t: translations } = useTranslation()
  const t = translations('Products.NotFound', { returnObjects: true })

  return <EmptyState title={t.coproducerTitle} subtitle={t.coproducerSubtitle} />
}
