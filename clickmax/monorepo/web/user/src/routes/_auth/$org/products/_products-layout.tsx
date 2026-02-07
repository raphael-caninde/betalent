import { Button, Tabs } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import { useProductsQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreateProductDrawer } from '@/store/drawers/open-drawers'
import { openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/products/_products-layout')({
  component: LayoutComponent,
})

type BreadcrumbItem = {
  icon?: React.ReactNode
  label: string
  link: string
}

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Products.Header', { returnObjects: true })

  const { isCoproducer, isAffiliated, orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconPhosphor.Package />,
      label: t.title,
      link: `/${orgSlug}/products/my-products`,
    },
  ] as BreadcrumbItem[]

  if (isCoproducer) {
    breadcrumb.push({
      label: t.coproductor,
      link: `/${orgSlug}/products/coproducer`,
    })
  } else if (isAffiliated) {
    breadcrumb.push({
      label: t.affiliate,
      link: `/${orgSlug}/products/affiliated`,
    })
  }

  const { projectId } = useRouterHook()

  const { data: products } = useProductsQuery({
    projectId,
  })

  const { data: user } = useUserQuery()

  const limitReached = user?.access?.features?.products
    ? (products?.length ?? 0) >= user?.access?.features?.products
    : false

  return (
    <LayoutContainer
      title={t.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        !isCoproducer &&
        !isAffiliated && (
          <Button
            size="small"
            onClick={() => {
              if (limitReached) {
                void openExceededModal({ type: 'products' })
                return
              }
              void openCreateProductDrawer({})
            }}
            className="flex items-center gap-3"
          >
            {t.btn}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <Icons.ArrowRight className="h-3 w-3 stroke-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Button>
        )
      }
    >
      <div>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isCoproducer && !isAffiliated}>
            <Link to={`/${orgSlug}/products/my-products`}>{t.producer}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isCoproducer}>
            <Link to={`/${orgSlug}/products/coproducer`}>{t.coproductor}</Link>
          </Tabs.TabItem>
          <Tabs.TabItem active={isAffiliated}>
            <Link to={`/${orgSlug}/products/affiliated`}>{t.affiliate}</Link>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
        <div className="w-full rounded-b-2xl bg-[#FCFCFDCC] p-5">
          <Outlet />
        </div>
      </div>
    </LayoutContainer>
  )
}
