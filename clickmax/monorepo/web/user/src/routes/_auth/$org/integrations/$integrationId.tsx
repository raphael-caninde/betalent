import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { IntegrationsShow } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/integrations/$integrationId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Integrations.Header', { returnObjects: true })

  const { orgSlug, integrationId } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: t.breadcrumb,
      link: `/${orgSlug}/integrations`,
    },
    {
      label: t.breadcrumb,
      link: `/${orgSlug}/integrations/${integrationId}`,
    },
  ]

  return (
    <LayoutContainer breadcrumb={breadcrumb} title={t.title}>
      <IntegrationsShow.Body />
    </LayoutContainer>
  )
}
