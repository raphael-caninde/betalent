import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import type { SideBarButtonProps } from '.'

export const SideBarFunnelBuilderOptions = (): SideBarButtonProps[] => {
  const { t: translations } = useTranslation()
  const t = translations('Sidebar', { returnObjects: true })

  const {
    isFunnels,
    isPages,
    isMessages,
    isCloakers,
    orgSlug,
    isProjects,
    isAutomations,
    isTemplates,
    isDomains,
  } = useRouterHook()

  const items = [
    {
      icon: <IconPhosphor.ListMagnifyingGlass width={20} height={20} />,
      label: t.funnelBuilder.general,
      isActive:
        !isFunnels &&
        !isPages &&
        !isMessages &&
        !isCloakers &&
        !isProjects &&
        !isAutomations &&
        !isTemplates &&
        !isDomains,
      link: `/${orgSlug}/creator/overview`,
    },
    {
      icon: <Icons.Funnelv2 />,
      label: t.funnelBuilder.funnels,
      isActive: isFunnels,
      link: `/${orgSlug}/creator/funnels`,
    },
    {
      icon: <Icons.Browsers />,
      label: t.funnelBuilder.pages,
      isActive: isPages,
      link: `/${orgSlug}/creator/pages`,
    },
    {
      icon: <Icons.MessageTree />,
      label: t.funnelBuilder.flows,
      isActive: isAutomations,
      link: `/${orgSlug}/creator/automations`,
    },
    {
      icon: <Icons.Send />,
      label: t.leads.messages,
      isActive: isMessages,
      link: `/${orgSlug}/creator/messages/email`,
    },
    {
      icon: <IconPhosphor.Globe width={20} height={20} />,
      label: t.settings.domains,
      isActive: isDomains,
      link: `/${orgSlug}/creator/domains`,
    },
    // {
    //   icon: <Icons.Project width={20} height={20} fill="#B9BBC6" />,
    //   label: t.funnelBuilder.projects,
    //   isActive: isProjects,
    //   link: `/${orgSlug}/creator/projects`,
    // },
  ]

  return items
}
