import { pageOrders, pageTypes } from '@clickmax/ui-config'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import DropdownPortal from '@/components/atoms/dropdown-portal-v2'
import ElevioModal from '@/components/molecules/elevio-modal'
import RadioGroup from '@/components/molecules/radio-group'
import useBreakpoint from '@/hook/use-breakpoint'
import useRouterHook from '@/hook/use-router'
import type { ListPageRequest, TemplatePageType } from '@/services/pages/pages-contract'
import {
  useListTemplatesV2Query,
  usePageFiltersQuery,
  usePageListQuery,
} from '@/services/pages/use-pages-query'
import { useGetListInternalProductsQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'
import {
  templatePageFiltersActions,
  templatePageFiltersStore,
} from '@/store/ducks/template-page-filters'
import { TemplateItem } from '../template-item'

const orderMapping = {
  asc: { column: 'name', order: 'ASC' },
  desc: { column: 'name', order: 'DESC' },
  recent: { column: 'created_at', order: 'DESC' },
  popular: { column: 'popular', order: 'DESC' },
}

export default function Templates() {
  const { t: translations } = useTranslation()
  const t = translations('TemplatePages', { returnObjects: true })
  const pageTypesT = translations('PageTypes', { returnObjects: true })
  const { projectSlug } = useRouterHook()
  const [selectedOrder, setSelectedOrder] = useState<string>('popular')
  const { data: me } = useUserQuery()
  const { data: pages } = usePageListQuery({
    projectSlug,
  } as unknown as ListPageRequest)
  const { data: internalProducts } = useGetListInternalProductsQuery()
  const { data: templatesByCount } = usePageFiltersQuery({
    projectSlug,
    onlyTemplates: true,
  })
  const { column, order } = orderMapping[selectedOrder.toLowerCase() as keyof typeof orderMapping]
  const breakpoint = useBreakpoint()
  const perPageWithBreakpoint = {
    xs: 6,
    sm: 6,
    md: 6,
    lg: 9,
    xl: 12,
    '2xl': 15,
    '3xl': 18,
  }
  const containerRef = useRef<HTMLDivElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [allTemplates, setAllTemplates] = useState<TemplatePageType[]>([])
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isOrdering, setIsOrdering] = useState(false)
  const { appliedDrawerFilters, selectedPageTypeFilters } = useSnapshot(templatePageFiltersStore)
  const typeFilterParam = useMemo(
    () => selectedPageTypeFilters.map((filter) => filter.id),
    [selectedPageTypeFilters],
  )
  const categoryFilterParam = useMemo(
    () => appliedDrawerFilters.categories.map((filter) => filter.id),
    [appliedDrawerFilters.categories],
  )
  const tagsFilterParam = useMemo(
    () => appliedDrawerFilters.tags.map((filter) => filter.id),
    [appliedDrawerFilters.tags],
  )
  const { data: templatesData, isLoading: isLoadingTemplates } = useListTemplatesV2Query({
    page: currentPage,
    perPage: perPageWithBreakpoint[breakpoint],
    isTemplate: true,
    order,
    column,
    type: typeFilterParam,
    category: categoryFilterParam,
    tags: tagsFilterParam,
  })

  const { resetPageTypeFilter, togglePageTypeFilter } = templatePageFiltersActions

  const hasNextPage = templatesData?.meta ? currentPage < templatesData.meta.countPages : false

  const fetchNextPage = useCallback(() => {
    if (!hasNextPage || isLoadingTemplates || isLoadingMore) return

    setIsLoadingMore(true)
    setCurrentPage((prev) => prev + 1)
  }, [hasNextPage, isLoadingTemplates, isLoadingMore])

  useEffect(() => {
    if (templatesData?.data && !isLoadingTemplates && !isOrdering) {
      setAllTemplates((prev) => {
        return [...prev, ...templatesData.data]
      })
      setIsLoadingMore(false)
    }

    if (isOrdering) {
      setAllTemplates(templatesData?.data || [])
      setIsOrdering(false)
    }
  }, [templatesData, isLoadingTemplates])

  const handleScroll = useCallback(() => {
    if (!containerRef.current || !hasNextPage || isLoadingTemplates || isLoadingMore) return

    const container = containerRef.current
    const rect = container.getBoundingClientRect()
    const isVisible = rect.bottom <= window.innerHeight + 100 // 100px threshold

    if (isVisible) {
      fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isLoadingMore, isLoadingTemplates])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])

  useEffect(() => {
    setAllTemplates(templatesData?.data || [])
    setCurrentPage(1)
  }, [typeFilterParam, categoryFilterParam, tagsFilterParam])

  const orderList = Object.entries(pageOrders).map(([id, title]) => ({
    id,
    title: t.Body.Ordination.Options[title as keyof typeof t.Body.Ordination.Options],
  }))
  const typeList = Object.entries(pageTypes).map(([id, name]) => ({
    id,
    name: pageTypesT[name as keyof typeof pageTypesT],
  }))

  const orderOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer px-0"
            itemsClass="items-center justify-start [&_>_div]:gap-2 [&_>_div]:items-center p-3 pl-4"
            textClass="!text-sm !text-subtitle"
            itens={orderList}
            value={selectedOrder}
            onChange={(order) => {
              setCurrentPage(1)
              setIsOrdering(true)
              setSelectedOrder(order as string)
            }}
            className="w-full gap-1 p-0"
          />
        </>
      ),
    },
  ]

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full flex-col items-start gap-6 md:flex-row">
        <div className="flex w-full flex-col border-[#000]/1 border-r pr-2 md:sticky md:top-8 md:max-w-[245px] md:pb-20">
          <span className="p-2 font-inter font-semibold text-[#3A3D41] text-base leading-tight">
            {t.Body.title}
          </span>

          <button
            data-active={typeFilterParam?.length === 0}
            onClick={() => resetPageTypeFilter()}
            type="button"
            className="group flex w-full items-center justify-between gap-2 rounded-sm p-2 data-[active='true']:bg-[#E1F6FF]"
          >
            <span className="font-inter font-normal text-[#697077] text-sm leading-tight data-[active='true']:font-semibold group-data-[active='true']:text-[#065BA5]">
              {t.Body.allPages}
            </span>

            <div className="relative inline-flex items-center justify-center rounded-lg bg-[#FAFAFA] px-2 py-1.5 font-inter font-medium text-[#989EA4] text-xs leading-none shadow-[0px_0px_0px_1px_rgba(0,0,0,0.02),_0px_1px_1px_0px_rgba(0,0,0,0.04)] outline outline-1 outline-white/[72%] outline-offset-[-1px]">
              {templatesData?.meta?.countItens || 0}
            </div>
          </button>

          {typeList?.map((item) => (
            <button
              key={item.id}
              data-active={!!typeFilterParam?.find((itemFind) => itemFind === item.id)}
              onClick={() => togglePageTypeFilter(item)}
              type="button"
              className="group flex w-full items-center justify-between gap-2 rounded-sm p-2 data-[active='true']:bg-[#E1F6FF]"
            >
              <span className="font-inter font-normal text-[#697077] text-sm leading-tight data-[active='true']:font-semibold group-data-[active='true']:text-[#065BA5]">
                {item.name}
              </span>

              <div className="relative inline-flex items-center justify-center rounded-lg bg-[#FAFAFA] px-2 py-1.5 font-inter font-medium text-[#989EA4] text-xs leading-none shadow-[0px_0px_0px_1px_rgba(0,0,0,0.02),_0px_1px_1px_0px_rgba(0,0,0,0.04)] outline outline-1 outline-white/[72%] outline-offset-[-1px]">
                {templatesByCount?.type?.find((itemFind) => itemFind.key === item.id)?.count || 0}
              </div>
            </button>
          ))}
        </div>

        <div
          ref={containerRef}
          className="flex flex-1 flex-col gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <DropdownPortal options={orderOptions} contentClassName="max-h-none">
                {t.Body.Ordination.placeholder}
              </DropdownPortal>
            </div>
          </div>

          <div className="grid w-full 3xl:grid-cols-6 grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {allTemplates?.map((item) => (
              <TemplateItem
                key={item?.id}
                item={item}
                access={me?.access}
                pages={pages?.data}
                internalProducts={internalProducts}
              />
            ))}
          </div>

          {(isLoadingTemplates || isLoadingMore) && (
            <div className="flex items-center justify-center gap-2 py-4">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-t-2 border-t-gray-500 border-r-transparent border-b-transparent border-l-transparent" />
              <span className="text-center text-gray-500 text-sm">{t.Body.loadMore}</span>
            </div>
          )}

          {!hasNextPage && allTemplates.length > 0 && !isLoadingMore && (
            <div className="py-4 text-center text-gray-500 text-sm">{t.Body.noLoadMore}</div>
          )}
        </div>
      </div>

      <ElevioModal category={t.help} />
    </div>
  )
}
