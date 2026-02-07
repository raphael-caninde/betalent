import { Input } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDebouncedCallback } from 'use-debounce'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal-v2'
import Icons from '@/components/atoms/icons'
import ElevioModal from '@/components/molecules/elevio-modal'
import ExceededBanner from '@/components/molecules/exceeded-banner'
import PaginationStates from '@/components/molecules/pagination-states'
import RadioGroup from '@/components/molecules/radio-group'
import useRouterHook from '@/hook/use-router'
import type { ListFunnelRequest } from '@/services/funnels/funnels-contract'
import {
  useAnalyticsFunnelsQuery,
  useListFunnelsQuery,
} from '@/services/funnels/use-funnels-querys'
import { funnelFiltersActions, funnelFiltersStore } from '@/store/ducks/funnel-filters'
import buildPayload from '@/utils/buildPayload'
import { FunnelItem } from '../funnel-item'
import { LoadingAnalytics, LoadingBody, LoadingStates } from './loading'
import { NotFound } from './not-found'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Body', { returnObjects: true })
  const { projectSlug } = useRouterHook()
  const { filters: funnelFilters } = useSnapshot(funnelFiltersStore)

  const keys = ['column', 'order', 'type']
  const { data: dataFunnels, isLoading: isLoadingList } = useListFunnelsQuery({
    ...buildPayload(keys, funnelFilters, {
      page: funnelFilters.page || 1,
      perPage: funnelFilters.perPage || 10,
      name: funnelFilters.name,
    }),
    projectSlug,
  } as ListFunnelRequest)
  const { data: dataAnalytics, isLoading: isLoadingAnalytics } = useAnalyticsFunnelsQuery({
    projectSlug,
  })

  useEffect(() => {
    funnelFiltersActions.reset()
    funnelFiltersActions.setPagination(1)
  }, [])

  const orderList = [
    {
      id: 'name_ASC',
      title: t.Ordination.asc,
    },
    {
      id: 'name_DESC',
      title: t.Ordination.desc,
    },
    {
      id: 'created_at_ASC',
      title: t.Ordination.createdAtAsc,
    },
    {
      id: 'created_at_DESC',
      title: t.Ordination.createdAtDesc,
    },
  ]

  const filterByNameOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer px-0"
            itemsClass="items-center justify-start w-[260px] max-w-[260px] [&_>_div]:gap-2 [&_>_div]:items-center p-3 pl-4 hover:bg-[#000000]/[4%] rounded-lg"
            textClass="!text-sm font-inter text-[#484D4B]"
            itens={orderList}
            value={
              funnelFilters.selectedOrder.name
                ? `name_${funnelFilters.selectedOrder.name}`
                : funnelFilters.selectedOrder.created_at
                  ? `created_at_${funnelFilters.selectedOrder.created_at}`
                  : ''
            }
            onChange={(order) => {
              const orderStr = order.toString()
              if (orderStr.startsWith('name_')) {
                const direction = orderStr.replace('name_', '')
                funnelFiltersActions.setOrder('name', direction)
              } else if (orderStr.startsWith('created_at_')) {
                const direction = orderStr.replace('created_at_', '')
                funnelFiltersActions.setOrder('created_at', direction)
              }
            }}
            className="w-full gap-1 p-0"
            showCircle={false}
          />
        </>
      ),
    },
  ]

  const funnelTypes = [
    { key: 'quiz', name: t.Filters.Types.quiz },
    { key: 'upsellDownsell', name: t.Filters.Types.upsellDownsell },
    { key: 'tripwire', name: t.Filters.Types.tripwire },
    { key: 'vsl', name: t.Filters.Types.vsl },
    { key: 'upsell', name: t.Filters.Types.upsell },
    { key: 'simpleSales', name: t.Filters.Types.simpleSales },
    { key: 'webinar', name: t.Filters.Types.webinar },
    { key: 'paidWebinar', name: t.Filters.Types.paidWebinar },
    { key: 'exposurePerformance', name: t.Filters.Types.exposurePerformance },
    { key: 'challenge', name: t.Filters.Types.challenge },
    { key: 'ascension', name: t.Filters.Types.ascension },
    { key: 'application', name: t.Filters.Types.application },
    { key: 'applicationWithWebinar', name: t.Filters.Types.applicationWithWebinar },
    { key: 'funnelStacking', name: t.Filters.Types.funnelStacking },
    { key: 'leadMagnet', name: t.Filters.Types.leadMagnet },
    { key: 'newsletter', name: t.Filters.Types.newsletter },
    { key: 'followUp', name: t.Filters.Types.followUp },
  ]

  const _filterByTypeOptions = [
    {
      component: funnelTypes.map((item, index) => (
        <div className="flex items-center justify-between p-3 pl-4" key={item.key}>
          <Checkbox
            id={`${index}-type`}
            checked={funnelFilters.type.includes(item.key)}
            containerClass="gap-3"
            labelClass="font-inter font-normal text-[#484D4B] text-sm"
            label={item.name}
            onCheckedChange={(checked) => {
              if (checked) {
                funnelFiltersActions.set('type', item.key)
                return
              }
              funnelFiltersActions.remove('type', item.key)
            }}
          />
        </div>
      )),
    },
  ]

  const [search, setSearch] = useState(funnelFilters.name ?? '')

  useEffect(() => {
    setSearch(funnelFilters.name ?? '')
  }, [funnelFilters.name])

  const debouncedPushToStore = useDebouncedCallback(
    (value: string) => {
      funnelFiltersActions.setName(value)
      funnelFiltersActions.setPagination(1)
    },
    300,
    { leading: false, trailing: true, maxWait: 1000 },
  )

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        {isLoadingAnalytics ? (
          <LoadingAnalytics />
        ) : (
          <>
            <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
              <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
                {dataAnalytics?.data?.absolutes?.uniqueViews}
              </span>
              <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                {t.Analytics.uniqueViews}
              </p>
            </div>

            <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
              <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
                {dataAnalytics?.data?.absolutes?.sales}
              </span>
              <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                {t.Analytics.sales}
              </p>
            </div>

            <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
              <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
                {dataAnalytics?.data?.absolutes?.revenue}
              </span>
              <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                {t.Analytics.revenue}
              </p>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col items-center gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <ExceededBanner type="funnels" current={dataFunnels?.data?.length || 0} limit={1} />

        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-4">
              {(dataFunnels?.data || [])?.length > 0 && (
                <>
                  <DropdownPortal
                    options={_filterByTypeOptions}
                    controller={funnelFilters.selectedFilters.includes('type')}
                    clearButtonFunction={() => funnelFiltersActions.resetSingleFilter('type')}
                    disabledClearButton={funnelFilters.type.length === 0}
                    selectAllButtonFunction={() =>
                      funnelFiltersActions.setAll(
                        'type',
                        funnelTypes.map((item) => item.key),
                      )
                    }
                    disabledSelectAllButton={funnelFilters.type.length === funnelTypes.length}
                    itemClass="w-[310px] max-w-[310px]"
                    contentClassName="h-[200px] max-h-[200px]"
                  >
                    {funnelFilters.type.length === 0
                      ? t.Filters.type
                      : funnelFilters.type.length === 1
                        ? funnelTypes.find((item) => item.key === funnelFilters.type[0])?.name ||
                          t.Filters.type
                        : funnelFilters.type.length === funnelTypes.length
                          ? t.Filters.type
                          : `${funnelFilters.type.length} ${t.Filters.amount}`}
                  </DropdownPortal>

                  <DropdownPortal
                    options={filterByNameOptions}
                    itemClass="!w-[275px] !max-w-[275px]"
                    contentClassName="!w-[270px] !max-w-[270px] h-[190px] max-h-[190px] overflow-hidden"
                  >
                    {funnelFilters.selectedOrder.name
                      ? funnelFilters.selectedOrder.name === 'ASC'
                        ? t.Ordination.asc
                        : t.Ordination.desc
                      : funnelFilters.selectedOrder.created_at
                        ? funnelFilters.selectedOrder.created_at === 'ASC'
                          ? t.Ordination.createdAtAsc
                          : t.Ordination.createdAtDesc
                        : t.Ordination.placeholder}
                  </DropdownPortal>
                </>
              )}
            </div>
            <div className="flex max-h-10 max-w-[320px] gap-4 rounded-full border border-gray-200 bg-white px-3 py-[10px]">
              <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none bg-white p-0">
                {isLoadingList ? (
                  <Icons.LoadingCircle
                    width={20}
                    height={20}
                    className="animate-spin stroke-[#DEE0E2]"
                  />
                ) : (
                  <Icons.Search width={20} height={20} className="stroke-[#DEE0E2]" />
                )}
              </Input.Adornment>
              {/** biome-ignore lint/a11y/useSemanticElements: https://github.com/biomejs/biome/issues/7079 */}
              <Input.Field
                aria-label={t.searchPlaceholder || 'Pesquisar funis...'}
                role="searchbox"
                className="min-h-full rounded-l-none p-0 shadow-none ring-0 hover:shadow-none focus:shadow-none"
                placeholder={t.searchPlaceholder || 'Pesquisar funis...'}
                onChange={(e) => {
                  const v = e.target.value
                  setSearch(v)
                  debouncedPushToStore(v)
                }}
                value={search}
              />
            </div>
          </div>
        </div>

        {isLoadingList ? (
          <LoadingBody />
        ) : (dataFunnels?.data || []).length === 0 ? (
          <NotFound />
        ) : (
          <div className="flex w-full flex-col gap-5">
            {dataFunnels?.data.map((item) => (
              <FunnelItem key={item.id} funnel={item} />
            ))}
          </div>
        )}

        <div className="flex w-full">
          {isLoadingList ? (
            <LoadingStates />
          ) : (
            (dataFunnels?.data || [])?.length > 0 &&
            dataFunnels?.meta && (
              <PaginationStates
                page={funnelFilters.page}
                perPage={funnelFilters.perPage}
                onChangePage={(page) => funnelFiltersActions.setPagination(page)}
                onChangePerPage={(perPage) => funnelFiltersActions.setPerPage(perPage)}
                limitPages={dataFunnels?.meta.countPages}
              />
            )
          )}
        </div>
      </div>

      <ElevioModal category="Funis" />
    </div>
  )
}
