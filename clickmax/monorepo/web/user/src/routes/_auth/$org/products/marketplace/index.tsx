import type {
  GetMarketplaceProjectCardsOrder,
  GetMarketplaceProjectCardsParams,
} from '@clickmax/affiliates-sdk'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import PaginationStates from '@/components/molecules/pagination-states'
import SideTabItem from '@/components/molecules/side-tab-item'
import useRouterHook from '@/hook/use-router'
import { useMarketplaceProjectCardsMutation } from '@/services/affiliates/use-affiliates-mutation'
import {
  marketplaceFiltersActions,
  marketplaceFiltersStore,
} from '@/store/ducks/marketplace-filters'
import buildPayload from '@/utils/buildPayload'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/products/marketplace/')({
  component: Marketplace,
})

function Marketplace() {
  const { t: translations } = useTranslation()
  const t = translations('Marketplace.Body', { returnObjects: true })
  const tHeader = translations('Marketplace.Header', { returnObjects: true })
  const tProducts = translations('Products.Header', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const [order, setOrder] =
    useState<
      (typeof GetMarketplaceProjectCardsOrder)[keyof typeof GetMarketplaceProjectCardsOrder]
    >('default')

  const tabs = [
    { name: t.all, value: 'default' },
    { name: t.new, value: 'newest' },
    { name: t.mostWanted, value: 'popular' },
    { name: t.moreAffiliates, value: 'mostAffiliates' },
    { name: t.featuredProjects, value: 'featuredProjects' },
    { name: t.featuredOwners, value: 'featuredOwners' },
  ]

  const { filters } = useSnapshot(marketplaceFiltersStore)

  const { mutate: getMarketplaceProjectCards, data: marketplaceProjectCardsData } =
    useMarketplaceProjectCardsMutation()

  const getMarketplaceCards = () => {
    const keys = ['column', 'order', 'funnelId', 'type']
    marketplaceFiltersActions.setPagination('page', 1)

    getMarketplaceProjectCards({
      ...buildPayload(keys, filters, {
        page,
        perPage,
      }),
      order,
    } as GetMarketplaceProjectCardsParams)
  }

  useEffect(() => {
    getMarketplaceProjectCards({ order })
  }, [filters.refetch, order])

  useEffect(() => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    getMarketplaceProjectCards({
      ...buildPayload(keys, filters, {
        page,
        perPage,
      }),
      order,
    } as GetMarketplaceProjectCardsParams)
  }, [filters.refetch, page, perPage])

  useEffect(() => {
    marketplaceFiltersActions.reset()
  }, [])

  useEffect(() => {
    if (filters.refetch) {
      getMarketplaceCards()
      marketplaceFiltersActions.set('refetch', false)
    }
  }, [filters.refetch])

  const breadcrumb = [
    {
      icon: <Icons.FolderV2 />,
      label: tProducts.title,
      link: `/${orgSlug}/products/my-products`,
    },
    {
      icon: <Icons.FolderV2 />,
      label: tHeader.title,
      link: `/${orgSlug}/products/marketplace`,
    },
  ]

  return (
    <LayoutContainer title={tHeader.title} breadcrumb={breadcrumb}>
      <div className="flex w-full flex-col gap-5">
        <div className="flex w-full justify-between gap-5">
          <div className="cm-box flex max-h-fit max-w-[304px] flex-col gap-6">
            <p className="#363940] font-semibold text-[ text-lg leading-7">{t.category}</p>

            <ul>
              {tabs.map((props) => {
                const { value } = props
                const selected = value === order

                return (
                  <SideTabItem
                    key={value}
                    selected={selected}
                    onClick={() => {
                      if (value === order) {
                        return
                      }

                      setOrder(
                        value as (typeof GetMarketplaceProjectCardsOrder)[keyof typeof GetMarketplaceProjectCardsOrder],
                      )
                    }}
                    {...props}
                  />
                )
              })}
            </ul>
          </div>

          <div className="flex w-full flex-col gap-7">
            {/* <div className="flex w-full gap-5">
              <div className="cm-box flex max-h-[239px] max-w-[628px] gap-2 rounded-2xl p-0">
                <div className="flex w-full max-w-[340px] flex-col gap-3 p-7">
                  <p className="text-2xl font-semibold text-primary-900">{t.Card1.title}</p>
                  <p className="text-sm font-medium text-black-base">{t.Card1.description}</p>
                  <Button
                    asChild
                    variant="outlined"
                    className="mt-4 flex min-w-[210px] justify-center"
                  >
                    <Link to="/partner">{t.Card1.btn}</Link>
                  </Button>
                </div>
                <img
                  src="/images/marketplace/hand.png"
                  alt=""
                  className="max-h-[236px] max-w-[234px]"
                />
              </div>
            </div> */}
            {marketplaceProjectCardsData && marketplaceProjectCardsData.data?.length > 0 && (
              <div className="flex w-full flex-wrap gap-5">
                {marketplaceProjectCardsData.data?.map((project) => (
                  <Link
                    key={project?.projectId}
                    to={`/${orgSlug}/products/marketplace/${project?.projectId}`}
                  >
                    <div className="flex min-h-[540px] w-[304px] cursor-pointer flex-col gap-6 rounded-2xl border-2 border-gray-200 bg-white p-4 transition-all duration-300 hover:scale-105">
                      <div className="flex max-h-[235px] min-h-[235px] items-center justify-center">
                        <img
                          src={
                            project?.thumbnail
                              ? project.thumbnail
                              : '/images/marketplace/clickmax.png'
                          }
                          alt=""
                          className="max-h-[235px] w-full rounded-lg"
                        />
                      </div>
                      <div className="flex flex-col gap-6">
                        <div>
                          <p className="font-semibold text-[9px] text-black-base">
                            {t.Card3.project}
                          </p>
                          <p className="truncate font-semibold text-black-base text-lg capitalize">
                            {project?.projectName}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[9px] text-black-base">
                            {t.Card3.productor}
                          </p>
                          <p className="truncate font-semibold text-black-base text-sm capitalize">
                            {project?.ownerName}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-[9px] text-black-base">
                            {t.Card3.commission}
                          </p>
                          <span className="flex items-center gap-2 font-semibold text-2xl text-[#009f23]">
                            {formatCurrency(project?.mininumCommission || 0)}
                            <p className="font-semibold text-black-base text-sm">{t.Card3.sale}</p>
                          </span>
                        </div>

                        <div className="flex w-full flex-wrap gap-2">
                          {Object.entries(project?.content).map(
                            ([key, value]) =>
                              value && (
                                <span key={key} className="rounded-full bg-gray-200 px-2 py-1">
                                  <p className="font-semibold text-[9px] text-gray-700 uppercase">
                                    {key === 'products' && project?.offersQuantity}{' '}
                                    {t.Card3[key as keyof typeof t.Card3]}
                                  </p>
                                </span>
                              ),
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {marketplaceProjectCardsData && marketplaceProjectCardsData.data?.length > 0 && (
          <PaginationStates
            page={page}
            perPage={perPage}
            onChangePage={(pages) => setPage(pages)}
            onChangePerPage={(perPages) => setPerPage(perPages)}
            limitPages={marketplaceProjectCardsData.meta.countPages}
          />
        )}
      </div>
    </LayoutContainer>
  )
}
