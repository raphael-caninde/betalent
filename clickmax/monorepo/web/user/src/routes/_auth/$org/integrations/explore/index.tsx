import { SquaresFour } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import { IntegrationsExplore } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/integrations/explore/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('CreateIntegration', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <SquaresFour />,
      label: t.breadcrumb,
      link: `/${orgSlug}/integrations/explore`,
    },
  ]

  return (
    <LayoutContainer breadcrumb={breadcrumb} title={t.title}>
      <IntegrationsExplore.Body />
    </LayoutContainer>
  )
}
