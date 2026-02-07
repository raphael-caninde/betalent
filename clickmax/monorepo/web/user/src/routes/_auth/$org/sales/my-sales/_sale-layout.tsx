import { Button, Tabs } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import { useGetSaleDetailsQuery } from '@/services/payments/use-payment-query'
import { openRefundModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/sales/my-sales/_sale-layout')({
  component: LayoutComponent,
})

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Header', { returnObjects: true })

  const { orgSlug, isBuyer, saleId, isOrderBumps, isTracking } = useRouterHook()

  const { data } = useGetSaleDetailsQuery(saleId)

  const breadcrumb = [
    {
      icon: <IconPhosphor.ChartLineUp />,
      label: t.breadcrumb,
      link: `/${orgSlug}/sales/my-sales`,
    },
    {
      label: data?.shortenCode || '',
      link: `/${orgSlug}/sales/my-sales/${saleId}`,
    },
  ]

  return (
    <LayoutContainer
      title={data?.product.name || ''}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button
          variant="outlined"
          onClick={() => openRefundModal(saleId)}
          className="flex items-center gap-2"
        >
          <Icons.Refund className="h-5 w-5 stroke-black-base" />
          {t.refund}
        </Button>
      }
    >
      <div className="w-full">
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isTracking && !isOrderBumps && !isBuyer}>
            <Link to={`/${orgSlug}/sales/my-sales/${saleId}`}>
              <p className="z-20">{t.info}</p>
            </Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isOrderBumps}>
            <Link to={`/${orgSlug}/sales/my-sales/${saleId}/order-bumps`}>
              <p className="z-20">{t.orderBumps}</p>
            </Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isBuyer}>
            <Link to={`/${orgSlug}/sales/my-sales/${saleId}/buyer`}>
              <p className="z-20">{t.buyerData}</p>
            </Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isTracking}>
            <Link to={`/${orgSlug}/sales/my-sales/${saleId}/tracking`}>
              <p className="z-20">{t.tracking}</p>
            </Link>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
        <div className="w-full rounded-b-2xl bg-[#FCFCFDCC] p-5">
          <Outlet />
        </div>
      </div>
    </LayoutContainer>
  )
}
