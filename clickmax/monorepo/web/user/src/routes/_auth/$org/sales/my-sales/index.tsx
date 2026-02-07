import { ChartLineUp } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import { Sales } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/sales/my-sales/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Header', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <ChartLineUp />,
      label: t.breadcrumb,
      link: `/${orgSlug}/sales/my-sales`,
    },
  ]

  return (
    <LayoutContainer title={t.titleMySales} breadcrumb={breadcrumb}>
      <Sales.Products.Body />
    </LayoutContainer>
  )
}
