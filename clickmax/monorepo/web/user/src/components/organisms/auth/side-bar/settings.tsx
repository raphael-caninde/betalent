import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import type { SideBarButtonProps } from '.'

export const SideBarSettingsOptions = (): SideBarButtonProps[] => {
  const { t: translations } = useTranslation()
  const t = translations('Sidebar', { returnObjects: true })

  const { isProfile, isCloakers, orgSlug, projectSlug, isProject, isTriggers } = useRouterHook()

  return [
    {
      icon: <IconPhosphor.UserCircle width={20} height={20} />,
      label: t.settings.profile,
      isActive: isProfile,
      link: `/${orgSlug}/settings/profile`,
    },
    {
      icon: <IconPhosphor.SquaresFour width={20} height={20} />,
      label: t.settings.cloakers,
      isActive: isCloakers,
      link: `/${orgSlug}/settings/cloakers`,
    },
    {
      icon: <IconPhosphor.ProjectorScreenChart width={20} height={20} />,
      label: t.settings.project,
      isActive: isProject,
      link: `/${orgSlug}/settings/projects/${projectSlug}`,
    },
    {
      icon: <Icons.SendPaperPlane width={20} height={20} />,
      label: t.settings.triggers,
      isActive: isTriggers,
      link: `/${orgSlug}/settings/triggers/email`,
    },
    // {
    //   icon: <Icons.MobileAccess width={20} height={20} />,
    //   label: t.settings.mobile,
    //   isActive: isMobile,
    //   link: `/${orgSlug}/settings/mobile-access`,
    // },
  ]
}
