import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import type { SideBarButtonProps } from '.'

export const SideBarProductsOptions = (): SideBarButtonProps[] => {
  const { t: translations } = useTranslation()
  const t = translations('Sidebar', { returnObjects: true })

  const { isMyProducts, isEditProduct, orgSlug, isCoproducer, isAffiliated } = useRouterHook()

  return [
    {
      icon: <IconPhosphor.Package width={20} height={20} />,
      label: t.products.list,
      isActive: isMyProducts || isCoproducer || isAffiliated || isEditProduct,
      link: `/${orgSlug}/products/my-products`,
    },
    // {
    //   icon: <IconPhosphor.UsersThree width={20} height={20} />,
    //   label: t.products.affiliates,
    //   isActive: isMyAffiliates || isAffiliatesRequests,
    //   link: `/${orgSlug}/products/my-affiliates`,
    // },
    // {
    //   icon: <IconPhosphor.Storefront width={20} height={20} />,
    //   label: t.products.affiliateMarketplace,
    //   isActive: isMarketplace,
    //   link: `/${orgSlug}/products/marketplace`,
    // },
    // {
    //   icon: <IconPhosphor.Video width={20} height={20} />,
    //   label: t.products.memberArea,
    //   isActive: isMemberArea,
    //   link: `/${orgSlug}/projects/${projectSlug}/products/member-area`,
    // },
  ]
}
