import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import type { SideBarButtonProps } from '.'

export const SideBarIntegrationsOptions = (): SideBarButtonProps[] => {
  const { t: translations } = useTranslation()
  const t = translations('Sidebar', { returnObjects: true })

  const { isIntegrations, isIntegrationExplore, orgSlug } = useRouterHook()

  return [
    {
      icon: <IconPhosphor.Link width={20} height={20} />,
      label: t.integrations.myIntegrations,
      isActive: isIntegrations && !isIntegrationExplore,
      link: `/${orgSlug}/integrations`,
    },
    {
      icon: <IconPhosphor.SquaresFour width={20} height={20} />,
      label: t.integrations.integrations,
      isActive: isIntegrationExplore,
      link: `/${orgSlug}/integrations/explore`,
    },
  ]
}
