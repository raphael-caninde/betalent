import { Tabs } from '@clickmax/ui'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import { usePendingRequestsQuery } from '@/services/affiliates/use-affiliates-query'

export const Route = createFileRoute('/_auth/$org/products/_affiliates-layout')({
  component: LayoutComponent,
})

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Affiliates.Header', { returnObjects: true })
  const tProducts = translations('Products.Header', { returnObjects: true })

  const { isMyAffiliates, isAffiliatesRequests, orgSlug } = useRouterHook()

  const { data } = usePendingRequestsQuery()

  const breadcrumb = [
    {
      icon: <Icons.FolderV2 />,
      label: tProducts.title,
      link: `/${orgSlug}/products/my-products`,
    },
    {
      icon: <Icons.FolderV2 />,
      label: t.title,
      link: `/${orgSlug}/products/my-affiliates`,
    },
  ]

  return (
    <LayoutContainer title="Meus Afiliados" breadcrumb={breadcrumb}>
      <Tabs.TabsGroup>
        <Tabs.TabItem active={isMyAffiliates}>
          <Link to={`/${orgSlug}/products/my-affiliates`}>{t.myAffiliates}</Link>
        </Tabs.TabItem>
        <Tabs.TabItem active={isAffiliatesRequests}>
          <Link to={`/${orgSlug}/products/affiliation-requests`}>
            <div className="relative flex gap-3 align-center">
              <p className="z-20">{t.affiliatesRequests}</p>
              {data && data.data.length > 0 && (
                <span className="-right-10 -top-2 absolute rounded-full bg-primary-100 p-2 text-primary text-xs">
                  {data.data.length}
                </span>
              )}
            </div>
          </Link>
        </Tabs.TabItem>
      </Tabs.TabsGroup>
      <Outlet />
    </LayoutContainer>
  )
}
