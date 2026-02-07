import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import type { SideBarButtonProps } from '.'

export const SideBarLeadsOptions = (): SideBarButtonProps[] => {
  const { t: translations } = useTranslation()
  const t = translations('Sidebar', { returnObjects: true })

  const { orgSlug, isLeadsList, isTags, isMessages } = useRouterHook()

  return [
    {
      icon: <IconPhosphor.AddressBook width={20} height={20} />,
      label: t.leads.myLeads,
      isActive: !isLeadsList && !isTags && !isMessages,
      link: `/${orgSlug}/leads`,
    },
    {
      icon: <IconPhosphor.ListStar width={20} height={20} />,
      label: t.leads.myLists,
      isActive: isLeadsList,
      link: `/${orgSlug}/leads/lists`,
    },
    // {
    //   icon: <IconPhosphor.ListStar width={20} height={20} />,
    //   label: t.leads.whatsAppGroups,
    //   isActive: isLeads,
    //   link: `/${orgSlug}/leads/whatsapp-groups`,
    // },
    {
      icon: <IconPhosphor.Tag width={20} height={20} />,
      label: t.leads.myTags,
      isActive: isTags,
      link: `/${orgSlug}/leads/tags`,
    },
  ]
}
