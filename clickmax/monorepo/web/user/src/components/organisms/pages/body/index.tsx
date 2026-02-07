import { Dropdown, Icons } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal-v2'
import IconsAtoms from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import ElevioModal from '@/components/molecules/elevio-modal'
import ExceededBanner from '@/components/molecules/exceeded-banner'
import PaginationStates from '@/components/molecules/pagination-states'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import { useShowAnalyticsQuery } from '@/services/analytics/use-analytics-query'
import type { ListPageRequest, Page } from '@/services/pages/pages-contract'
import { usePageFiltersQuery, usePageListQuery } from '@/services/pages/use-pages-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { pageFiltersActions, pageFiltersStore } from '@/store/ducks/page-filters'
import {
  openDeletePageModal,
  openDuplicatePageModal,
  openExceededModal,
  openPreviewPageModal,
} from '@/store/modals/open-modals'
import buildPayload from '@/utils/buildPayload'
import { formatNumber } from '@/utils/format-number'
import NotFound from '../not-found'
import Table from '../table'
import { LoadingAnalytics, LoadingBody, LoadingFilter, LoadingStates } from './loading'

export default function Body() {
  const {
    t: translations,
    i18n: { language },
  } = useTranslation()
  const t = translations('Pages.Body', { returnObjects: true })
  const t2 = translations('PageTypes', { returnObjects: true })
  const t3 = translations('Pages', { returnObjects: true })

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const { orgSlug, projectSlug } = useRouterHook()

  const { data: user } = useUserQuery()
  const { data: analytics, isLoading: isLoadingAnalytics } = useShowAnalyticsQuery({
    pages: 'pages',
    projectSlug,
  })

  const { filters: pageFilters } = useSnapshot(pageFiltersStore)
  const keys = ['column', 'order', 'funnelId', 'type']
  const { data: listAll, isLoading: isLoadingListAll } = usePageListQuery({
    ...buildPayload(keys, pageFilters, {
      page: pageFilters.page,
      perPage: pageFilters.perPage,
    }),
    projectSlug,
  } as unknown as ListPageRequest)

  const { data: pageFiltersData } = usePageFiltersQuery({
    projectSlug,
  })

  const limitReached = user?.access?.features?.pages
    ? (listAll?.data?.length ?? 0) >= user?.access?.features?.pages
    : false

  const filterByFunnelOptions = [
    {
      component: pageFiltersData?.funnel.map((item, index) => {
        if (item.count > 0 && item.key) {
          return (
            <div className="flex items-center justify-between p-3 pl-4" key={item.key}>
              <Checkbox
                id={`${index}-funnel`}
                checked={pageFilters.funnelId.includes(item.key)}
                containerClass="gap-3"
                labelClass="font-inter font-normal text-[#484D4B] text-sm"
                label={item.name || ''}
                onCheckedChange={(checked) => {
                  if (checked) {
                    pageFiltersActions.set('funnelId', item?.key || '')

                    return
                  }
                  pageFiltersActions.remove('funnelId', item?.key || '')
                }}
              />
              <p className="rounded bg-[#000]/[4%] p-1.5 font-inter font-medium text-[#697077] text-xs leading-none">
                +{item.count}
              </p>
            </div>
          )
        }
        return null
      }),
    },
  ]

  const filterByTypeOptions = [
    {
      component: pageFiltersData?.type.map((item, index) => {
        if (item.count > 0 && item.key) {
          return (
            <div className="flex items-center justify-between p-3 pl-4" key={item.key}>
              <Checkbox
                id={`${index}-type`}
                checked={pageFilters.type.includes(item.key)}
                containerClass="gap-3"
                labelClass="font-inter font-normal text-[#484D4B] text-sm"
                label={t2[item.key]}
                onCheckedChange={(checked) => {
                  if (checked) {
                    pageFiltersActions.set('type', item.key)

                    return
                  }
                  pageFiltersActions.remove('type', item.key)
                }}
              />
              <p className="rounded bg-[#000]/[4%] p-1.5 font-inter font-medium text-[#697077] text-xs leading-none">
                +{item.count}
              </p>
            </div>
          )
        }
        return null
      }),
    },
  ]

  function menu(page: Page) {
    return [
      {
        id: 'menu-copy-link',
        action: () => void handleTooltipCopy(page.url || '', 1),
        label: t.copyLink,
        extra: t.copied,
        extraShow: openTooltip[1],
        icon: IconsAtoms.Copy,
        close: false,
      },
      {
        id: 'menu-new-page',
        action: () =>
          void openPreviewPageModal({
            pageUrl: page.url,
          }),
        name: t.viewNewPage,
        label: t.viewNewPage,
        icon: Icons.EyeVisible,
        close: false,
      },
      {
        id: 'menu-edit',
        href: `/${orgSlug}/creator/pages/${projectSlug}/${page.slug}/editor`,
        label: t.edit,
        icon: IconsAtoms.Edit,
        close: true,
      },
      {
        id: 'menu-configuration',
        href: user?.profile.template
          ? `/${orgSlug}/creator/pages/${page.slug}/edit-template`
          : `/${orgSlug}/creator/pages/${page.slug}/edit-page`,
        label: t.setting,
        icon: IconsAtoms.SettingsGear,
        close: true,
      },
      {
        id: 'menu-duplicate',
        action: () => {
          if (limitReached) {
            void openExceededModal({ type: 'pages' })
            return
          }
          void openDuplicatePageModal({
            pageSlug: page.slug,
          })
        },
        label: t.duplicate,
        icon: IconsAtoms.CopyDuplicate,
        close: true,
      },
      {
        id: 'menu-delete',
        action: () => {
          void openDeletePageModal({
            pageSlug: page.slug,
            projectSlug: page.projectSlug,
          })
        },
        label: t.delete,
        icon: IconsAtoms.Delete,
        danger: true,
        close: false,
      },
    ]
  }

  const rowLinks = listAll?.data?.map((page) =>
    user?.profile.template
      ? `/${orgSlug}/creator/pages/${page.slug}/edit-template`
      : `/${orgSlug}/creator/pages/${page.slug}/edit-page`,
  )

  const rows = listAll?.data?.map((page, index) => {
    return [
      {
        item: (
          <div className="flex w-full items-center justify-between">
            <div className="flex w-full items-center gap-4">
              <div className="flex items-stretch gap-2 rounded-lg p-1 [background:_radial-gradient(100%_100%_at_100%_100%,_rgba(212,_255,_0,_0.04)_0%,_rgba(212,_255,_0,_0.00)_100%),_rgba(0,_0,_0,_0.02)]">
                <img
                  src={page.imageUrl || '/images/default-thumbnail.png'}
                  alt="Page Img"
                  className="h-12 min-h-12 w-12 min-w-12 rounded-lg border border-white/[72%] bg-white/[32%]"
                />
              </div>

              <div className="flex w-full flex-col gap-1">
                {page.funnelName && (
                  <p className="truncate font-plus-jakarta-sans font-semibold text-[#989EA4] text-xs">
                    {page.funnelName}
                  </p>
                )}
                <p
                  className="truncate font-inter font-semibold text-[#1F2123] text-base capitalize leading-relaxed"
                  data-cy={`page-name-${page.slug}`}
                >
                  {page.name}
                </p>
                <p className="truncate font-normal font-plus-jakarta-sans text-[#60646C] text-xs leading-relaxed">
                  {t3.Table.typeBody?.replace('{type}', page.type)}
                </p>
              </div>
            </div>

            <Dropdown.Root>
              <Dropdown.Trigger>
                <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                  <IconsAtoms.Dots className="h-4 w-4 stroke-[#1f2123]" />
                </div>
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content
                  arrowPadding={500}
                  side="left"
                  sideOffset={5}
                  className="z-30 flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
                >
                  {menu(page).map((item) => {
                    const Component = item.href ? 'a' : 'button'

                    const options = {
                      href: item.href || null,
                    }

                    return (
                      <Dropdown.Item
                        key={item.id}
                        className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                        onSelect={(e) => {
                          if (item.action) {
                            e.preventDefault()
                            void item.action()
                          }
                        }}
                        asChild
                      >
                        <Component
                          {...Object.fromEntries(
                            Object.entries(options).filter(([_, value]) => value !== null),
                          )}
                        >
                          <div className="flex h-6 w-6 items-center justify-center">
                            <item.icon
                              className={cn('h-4 w-4 stroke-[#697077]', {
                                'stroke-[#C5004C]': item.danger,
                              })}
                            />
                          </div>
                          <span
                            className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                              'text-[#C5004C]': item.danger,
                            })}
                          >
                            {item.label}
                          </span>
                          <span
                            className={cn(
                              'invisible font-inter font-medium text-[#84cc16] text-[10px]',
                              {
                                visible: item.extraShow,
                              },
                            )}
                          >
                            {item.extra}
                          </span>
                        </Component>
                      </Dropdown.Item>
                    )
                  })}
                  <Dropdown.Arrow className="fill-white" />
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>
        ),
        className:
          'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
        noLink: true,
      },
      {
        item: <p className="text-left">{formatNumber(language, page.totalViews || 0)}</p>,
        className: 'w-[180px] min-w-[180px] sm:rounded-l-[4px] pl-8',
      },
      {
        item: <p className="text-left">{formatNumber(language, page.uniqueViews || 0)}</p>,
        className: 'w-[180px] min-w-[180px]',
      },
      {
        item: (
          <Tooltip
            message={`https://${page.url}`}
            side="top"
            open={openTooltip[index]}
            delayDuration={100}
            className="w-full"
          >
            <a
              href={`https://${page.url}`}
              target="_blank"
              className="flex w-full items-center gap-2 overflow-x-hidden"
              rel="noreferrer"
            >
              <span
                title={`https://${page.url}`}
                className="truncate font-plus-jakarta-sans font-semibold text-[#03A0F0] text-xs"
              >
                {`https://${page.url}`}
              </span>

              <IconsAtoms.SendShare
                className="min-h-4 min-w-4 text-[#1f2123]"
                width={16}
                height={16}
              />
            </a>
          </Tooltip>
        ),
        className: 'w-[580px] min-w-[580px]',
        noLink: true,
      },
    ]
  })

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        {isLoadingAnalytics ? (
          <LoadingAnalytics />
        ) : (
          <>
            <div className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
              <div className="flex flex-col gap-1">
                <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
                  {analytics?.absolutes?.pages || 0}
                </span>
                <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                  {t3.Table.totalPages || 0}
                </p>
              </div>

              <div className="flex items-center justify-center rounded-full bg-[radial-gradient(51.57%_93.95%_at_69.21%_110.71%,rgba(254,255,228,0.20)_0%,rgba(212,255,0,0.00)_100%),linear-gradient(123deg,#FCFCFD_7.3%,#D9D9E0_83.58%)] p-1 opacity-55 bg-blend-normal">
                <div className="rounded-full border border-[rgba(255,255,255,0.10)] bg-[#FCFCFD] p-1 shadow-[inset_0px_1.5px_0px_0px_#FFF,0px_6px_12px_0px_rgba(28,32,36,0.08),0px_1px_4px_0px_rgba(28,32,36,0.15)]">
                  <IconPhosphor.Browser width={16} height={16} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
              <div className="flex flex-col gap-1">
                <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
                  {analytics?.absolutes?.totalViews || 0}
                </span>

                <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                  {t3.Table.views}
                </p>
              </div>

              <div className="flex items-center justify-center rounded-full bg-[radial-gradient(51.57%_93.95%_at_69.21%_110.71%,rgba(254,255,228,0.20)_0%,rgba(212,255,0,0.00)_100%),linear-gradient(123deg,#FCFCFD_7.3%,#D9D9E0_83.58%)] p-1 opacity-55 bg-blend-normal">
                <div className="rounded-full border border-[rgba(255,255,255,0.10)] bg-[#FCFCFD] p-1 shadow-[inset_0px_1.5px_0px_0px_#FFF,0px_6px_12px_0px_rgba(28,32,36,0.08),0px_1px_4px_0px_rgba(28,32,36,0.15)]">
                  <IconPhosphor.Eye width={16} height={16} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
              <div className="flex flex-col gap-1">
                <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
                  {analytics?.absolutes?.uniqueViews || 0}
                </span>

                <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
                  {t3.Table.uniqueViews}
                </p>
              </div>

              <div className="flex items-center justify-center rounded-full bg-[radial-gradient(51.57%_93.95%_at_69.21%_110.71%,rgba(254,255,228,0.20)_0%,rgba(212,255,0,0.00)_100%),linear-gradient(123deg,#FCFCFD_7.3%,#D9D9E0_83.58%)] p-1 opacity-55 bg-blend-normal">
                <div className="rounded-full border border-[rgba(255,255,255,0.10)] bg-[#FCFCFD] p-1 shadow-[inset_0px_1.5px_0px_0px_#FFF,0px_6px_12px_0px_rgba(28,32,36,0.08),0px_1px_4px_0px_rgba(28,32,36,0.15)]">
                  <IconPhosphor.CursorClick width={16} height={16} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col items-center gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <ExceededBanner type="pages" current={listAll?.data?.length || 0} limit={4} />

        {/* Filtros */}
        <div className="flex w-full items-center justify-between gap-4">
          {isLoadingListAll ? (
            <LoadingFilter />
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex w-full gap-[10px]">
                {(pageFiltersData?.funnel?.length ?? 0) > 0 && (
                  <DropdownPortal
                    options={filterByFunnelOptions}
                    controller={pageFilters.selectedFilters.includes('funnelId')}
                    clearButtonFunction={() => pageFiltersActions.resetSingleFilter('funnelId')}
                    disabledClearButton={pageFilters.funnelId.length === 0}
                    selectAllButtonFunction={() =>
                      pageFiltersActions.setAll(
                        'funnelId',
                        pageFiltersData?.funnel
                          .filter((item) => typeof item.key === 'string')
                          .map((item) => item.key) as string[],
                      )
                    }
                    disabledSelectAllButton={
                      pageFilters.funnelId.length === pageFiltersData?.funnel?.length
                    }
                  >
                    {t3.Table.funnel}
                  </DropdownPortal>
                )}

                {(pageFiltersData?.type?.length ?? 0) > 0 && (
                  <DropdownPortal
                    options={filterByTypeOptions}
                    controller={pageFilters.selectedFilters.includes('type')}
                    clearButtonFunction={() => pageFiltersActions.resetSingleFilter('type')}
                    disabledClearButton={pageFilters.type.length === 0}
                    selectAllButtonFunction={() =>
                      pageFiltersActions.setAll(
                        'type',
                        pageFiltersData?.type
                          .filter((item) => typeof item.key === 'string')
                          .map((item) => item.key) as string[],
                      )
                    }
                    disabledSelectAllButton={
                      pageFilters.type.length === pageFiltersData?.type?.length
                    }
                  >
                    {t3.Table.type}
                  </DropdownPortal>
                )}
              </div>
            </div>
          )}
        </div>

        {isLoadingListAll ? (
          <LoadingBody />
        ) : listAll?.data && listAll?.data.length > 0 ? (
          <Table rows={rows} rowLinks={rowLinks} />
        ) : (
          <NotFound />
        )}

        <div className="flex w-full">
          {isLoadingListAll ? (
            <LoadingStates />
          ) : (
            (listAll?.data || [])?.length > 0 &&
            listAll?.meta && (
              <PaginationStates
                page={pageFilters.page}
                perPage={pageFilters.perPage}
                onChangePage={(pages) => pageFiltersActions.setPagination(pages)}
                onChangePerPage={(perPages) => pageFiltersActions.setPerPage(perPages)}
                limitPages={listAll.meta.countPages}
              />
            )
          )}
        </div>
      </div>

      <ElevioModal category="Páginas" />
    </div>
  )
}
