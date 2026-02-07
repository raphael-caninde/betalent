import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import type { SideBarButtonProps } from '.'

export const SideBarSalesOptions = (): SideBarButtonProps[] => {
  const { t: translations } = useTranslation()
  const t = translations('Sidebar', { returnObjects: true })

  const { isWallet, isMySignatures, orgSlug, isSeller } = useRouterHook()

  return [
    {
      icon: <IconPhosphor.ChartLineUp width={20} height={20} />,
      label: t.sales.mySales,
      isActive: !isWallet && !isMySignatures && !isSeller,
      link: `/${orgSlug}/sales/my-sales`,
    },
    {
      icon: <IconPhosphor.ArrowsCounterClockwise width={20} height={20} />,
      label: t.sales.mySignatures,
      isActive: isMySignatures,
      link: `/${orgSlug}/sales/my-signatures`,
    },
    // {
    //   icon: <IconPhosphor.ShoppingCart width={20} height={20} />,
    //   label: t.sales.salesRecovery,
    //   isActive: false,
    //   link: `/${orgSlug}/sales/sales-recovery`,
    // },
    {
      icon: <IconPhosphor.CurrencyDollarSimple width={20} height={20} />,
      label: t.sales.wallet,
      isActive: isWallet,
      link: `/${orgSlug}/sales/wallet`,
    },
    {
      icon: <IconPhosphor.Wallet width={20} height={20} />,
      label: t.settings.bankDetails,
      isActive: isSeller,
      link: `/${orgSlug}/sales/seller`,
    },
  ]
}
