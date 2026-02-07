import { webhookPlatforms, webhookPlatformsOutgoings } from '@clickmax/ui-config'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { IntegrationsCreate } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/integrations/explore/create')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('CreateIntegration', { returnObjects: true })
  const tIntegrations = translations('Integrations.Header', {
    returnObjects: true,
  })

  const { orgSlug } = useRouterHook()

  const params = Route.useSearch()
  const typeIntegration = params?.type || ''
  const typeIntegrationFormatted =
    webhookPlatformsOutgoings[`${typeIntegration}`] || webhookPlatforms[`${typeIntegration}`]

  const formattedTitle = `${t.titleCreate} ${typeIntegrationFormatted || ''}`.trim()

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: tIntegrations.breadcrumb,
      link: `/${orgSlug}/integrations`,
    },
    {
      label: t.breadcrumb,
      link: `/${orgSlug}/integrations/explore`,
    },
    {
      label: formattedTitle,
      link: `/${orgSlug}/integrations/explore/create`,
    },
  ]

  return (
    <LayoutContainer breadcrumb={breadcrumb} title={formattedTitle} classNameTitle="capitalize">
      <IntegrationsCreate.Body />
    </LayoutContainer>
  )
}
