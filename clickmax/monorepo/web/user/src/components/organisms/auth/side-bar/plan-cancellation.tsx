import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import type { SideBarButtonProps } from '.'

export const PlanCancellationOptions = (): SideBarButtonProps[] => {
  const { t: translations } = useTranslation()
  const t = translations('Sidebar', { returnObjects: true })

  const { orgSlug, isPlanCancellation } = useRouterHook()

  return [
    {
      icon: <IconPhosphor.ChartLineUp width={20} height={20} />,
      label: t.sales.mySales,
      isActive: isPlanCancellation,
      link: `/${orgSlug}/sales/my-sales`,
    },
  ]
}
