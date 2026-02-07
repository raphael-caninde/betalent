import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { ComingSoonInfo } from '@/components/atoms/coming-soon-info'
import LayoutContainer from '@/components/molecules/layout-container'

export const Route = createFileRoute('/_auth/$org/products/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Products.Header', { returnObjects: true })

  return (
    <LayoutContainer title={t.title}>
      <ComingSoonInfo />
    </LayoutContainer>
  )
}
