import { Button, Dropdown, Icons as IconsDS, Input, Skeleton } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import Icons from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import ElevioModal from '@/components/molecules/elevio-modal'
import FilterPopover from '@/components/molecules/filter-popover'
import PaginationStates from '@/components/molecules/pagination-states'
import { useDelayedLoading } from '@/hook/use-delayed-loading'
import { useLeadsFiltersRenderer } from '@/hook/use-leads-filters-renderer'
import useRouterHook from '@/hook/use-router'
import { useListLeadsQuery } from '@/services/crm/use-crm-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { dayToString } from '@/shared/lib/date-helper'
import { openLeadsFiltersDrawer, openOrganizeColumnsDrawer } from '@/store/drawers/open-drawers'
import { leadsControllersActions, leadsControllersStore } from '@/store/ducks/leads-controllers'
import {
  leadsDrawerFiltersActions,
  leadsDrawerFiltersStore,
} from '@/store/ducks/leads-drawer-filters'
import { leadsFiltersActions, leadsFiltersStore } from '@/store/ducks/leads-filters'
import { leadsFiltersV2Actions, leadsFiltersV2Store } from '@/store/ducks/leads-filters-v2'
import {
  closeLoadingOverlay,
  openAddToListModal,
  openApplyTagsModal,
  openLoadingOverlay,
} from '@/store/modals/open-modals'
import { formatCurrency } from '@/utils/format-currency'
import NotFound from '../not-found'
import Table from '../table'

function FilterRenderer({ filterName }: { filterName: string }) {
  return useLeadsFiltersRenderer(filterName)
}

export default function Body() {
  const { data: user } = useUserQuery()
  const { t: translations } = useTranslation()
  const t = translations('Leads.Body', { returnObjects: true })
  const { orgSlug, searchParams } = useRouterHook()
  const { filters } = useSnapshot(leadsFiltersStore)
  const { filters: leadsFiltersV2, paymentsFilter: leadsFiltersV2PaymentsFilter } =
    useSnapshot(leadsFiltersV2Store)
  const { filters: leadsDrawersFilters } = useSnapshot(leadsDrawerFiltersStore)
  const { selectedLeadsId } = useSnapshot(leadsControllersStore)
  const tFilters = translations('Leads.Body.Filters', { returnObjects: true })

  const { page, perPage, emptyEmail, emptyTelephone } = filters

  const activeFilters = leadsFiltersV2Actions.getActiveFilters()

  const {
    data: listLeadsData,
    isPending: isPendingListLeads,
    isRefetching: isRefetchingListLeads,
  } = useListLeadsQuery({
    filter: {},
    paymentsFilter: {},
    page,
    perPage,
    emptyEmail,
    emptyTelephone,
  })

  useDelayedLoading(isRefetchingListLeads && !isPendingListLeads, {
    delay: 1500,
    onShow: () => {
      openLoadingOverlay()
    },
    onHide: () => {
      closeLoadingOverlay()
    },
  })

  const getDateRangeByMonth = (month: number): { startDate: Date; endDate: Date } => {
    const today = new Date()
    const currentMonth = today.getMonth() + 1
    const currentYear = today.getFullYear()
    const year = month > currentMonth ? currentYear - 1 : currentYear
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)
    endDate.setHours(23, 59, 59, 999)
    return { startDate, endDate }
  }

  useEffect(() => {
    const month = Number(searchParams?.month)

    if (!Number.isNaN(month) && month >= 1 && month <= 12) {
      const { startDate, endDate } = getDateRangeByMonth(month)

      leadsDrawerFiltersActions.setFilter('dateRange', {
        from: startDate.toISOString(),
        to: endDate.toISOString(),
      })

      leadsDrawerFiltersActions.applyFilter()
    }
  }, [searchParams?.month])

  function createExportFilters() {
    const querystring = new URLSearchParams()

    if (leadsDrawersFilters.projects) {
      for (const project of leadsDrawersFilters.projects) {
        if (project) querystring.append('projects', project as any)
      }
    }

    if (leadsDrawersFilters.tags) {
      for (const tag of leadsDrawersFilters.tags) {
        if (tag) querystring.append('tags', tag as any)
      }
    }

    if (leadsDrawersFilters?.dateRange?.from && leadsDrawersFilters?.dateRange?.to) {
      querystring.append('dateRange[from]', leadsDrawersFilters.dateRange.from.toString())
      querystring.append('dateRange[to]', leadsDrawersFilters.dateRange.to.toString())
    }

    if (leadsDrawersFilters.utm_source) {
      querystring.append('utm_source', leadsDrawersFilters.utm_source)
    }

    if (leadsDrawersFilters.utm_medium) {
      querystring.append('utm_medium', leadsDrawersFilters.utm_medium)
    }

    if (leadsDrawersFilters.utm_campaign) {
      querystring.append('utm_campaign', leadsDrawersFilters.utm_campaign)
    }

    if (leadsDrawersFilters.utm_term) {
      querystring.append('utm_term', leadsDrawersFilters.utm_term)
    }

    if (leadsDrawersFilters.utm_content) {
      querystring.append('utm_content', leadsDrawersFilters.utm_content)
    }

    return querystring
  }

  const exportLeadsList = async () => {
    const querystring = createExportFilters()
    window.open(
      `${import.meta.env.VITE_CRM_BASE_URL}/leads/csv?${querystring.toString()}`,
      '_blank',
    )
  }

  const exportLeadsDetailedList = async () => {
    const querystring = createExportFilters()
    window.open(
      `${import.meta.env.VITE_CRM_BASE_URL}/leads/detailed-csv?${querystring.toString()}`,
      '_blank',
    )
  }

  function menu(leadIds: string[]) {
    return [
      {
        id: 'menu-apply-tags',
        action: () => void openApplyTagsModal({ leadIds }),
        href: null,
        label: t.applyTags,
        icon: Icons.Tags2,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
      {
        id: 'menu-add-to-list',
        action: () => void openAddToListModal({ leadIds }),
        href: null,
        label: t.addToList,
        icon: Icons.PlusPerson,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
      {
        id: 'menu-edit-lead',
        action: () => {},
        href: `${leadIds[0]}/edit`,
        label: t.editContact,
        icon: Icons.Edit,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
    ]
  }

  const rows = listLeadsData?.data?.map((lead) => [
    {
      id: 1,
      item: (
        <div className="flex w-full items-center justify-between gap-4">
          <Checkbox
            containerClass="gap-0"
            checked={selectedLeadsId.includes(lead.id)}
            onCheckedChange={(v, e) => {
              e?.stopPropagation()
              if (!v) {
                leadsControllersActions.remove(lead.id)
                return
              }
              leadsControllersActions.set(lead.id)
            }}
          />
          <div className="flex flex-1 flex-col gap-1">
            <Tooltip
              message={lead?.name ? lead?.name : '-'}
              side="top"
              delayDuration={100}
              className="w-min"
            >
              <Link
                to={`/${orgSlug}/leads/${lead.id}`}
                className="truncate font-inter font-normal text-[#1F2123] text-sm leading-tight"
              >
                {lead?.name ? lead?.name : '-'}
              </Link>
            </Tooltip>
            <Tooltip
              message={lead?.email ? lead?.email : '-'}
              side="top"
              delayDuration={100}
              className="w-min"
            >
              <span className="truncate font-inter font-normal text-[#989EA4] text-xs leading-none">
                {lead?.email ? lead?.email : '-'}
              </span>
            </Tooltip>
          </div>
          <Dropdown.Root>
            <Dropdown.Trigger>
              <button
                type="button"
                className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5"
                onKeyUp={(e) => e.stopPropagation()}
              >
                <Icons.Dots className="h-4 w-4 stroke-[#1f2123]" />
              </button>
            </Dropdown.Trigger>
            <Dropdown.Content
              arrowPadding={500}
              side="right"
              sideOffset={14}
              className="z-[200] flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
            >
              {menu([lead.id]).map((item) => {
                const Component = item.href ? Link : 'button'
                return (
                  <Dropdown.Item
                    key={item.id}
                    className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                    data-no-link="true"
                    onSelect={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      if (item.action) {
                        void item.action()
                      }
                    }}
                    asChild
                  >
                    <Component
                      {...(item.href ? { to: item.href! } : {})}
                      className="flex w-full items-center gap-2"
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
          </Dropdown.Root>
        </div>
      ),
      className:
        'w-full min-w-[316px] border-[#EFF1F2] border-r-2 sm:sticky sm:left-0 sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      id: 2,
      item: (
        <div className="flex flex-col gap-[2px]">
          <span className="font-inter font-normal text-[#1F2123] text-sm leading-tight">
            {dayToString(lead.createdAt)}
          </span>
          <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight">
            {format(lead.createdAt, 'HH:mm:ss')}
          </span>
        </div>
      ),
      className: 'max-w-[184px] min-w-[184px] sm:rounded-l-[4px] pl-8',
    },
    {
      id: 3,
      item: (
        <p className="flex max-w-[166px] flex-nowrap truncate text-end">
          {lead.productsCount ? lead?.productsCount : '0'}
        </p>
      ),
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      id: 4,
      item: (
        <p className="flex max-w-[166px] flex-nowrap truncate text-end">
          {lead.purchasesCount ? lead?.purchasesCount : '0'}
        </p>
      ),
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      id: 5,
      item: (
        <p className="flex max-w-[166px] flex-nowrap truncate text-end">
          {lead?.lifetimeValue ? formatCurrency(lead.lifetimeValue / 100) : '-'}
        </p>
      ),
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      id: 6,
      item: (
        <p className="flex max-w-[166px] flex-nowrap truncate text-end">
          {lead?.ticketAverage ? formatCurrency(lead.ticketAverage / 100) : '-'}
        </p>
      ),
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      id: 7,
      item: (
        <div className="flex flex-col gap-[2px]">
          <span className="font-inter font-normal text-[#1F2123] text-sm leading-tight">
            {lead?.lastBuy ? dayToString(lead.lastBuy) : '-'}
          </span>
          <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight">
            {lead?.lastBuy ? format(lead.lastBuy, 'HH:mm:ss') : '-'}
          </span>
        </div>
      ),
      className: 'max-w-[220px] min-w-[220px]',
    },
    {
      id: 8,
      item: (
        <p className="flex flex-nowrap truncate text-end">
          {lead?.lastBuyPrice ? formatCurrency(lead.lastBuyPrice / 100) : '-'}
        </p>
      ),
      className: 'max-w-[220px] min-w-[220px]',
    },
  ])

  const rowLinks = listLeadsData?.data?.map((lead) => `/${orgSlug}/leads/${lead.id}`)

  if (isPendingListLeads) {
    return (
      <div className="w-full rounded-2xl bg-[#F4F5F5] p-4">
        <div className="flex w-full items-center justify-end gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-[32px] w-[152px] rounded-full" />
          ))}
        </div>
        <div className="w-full pt-6">
          <div className="flex w-full items-center justify-between rounded-lg border border-[#FFFFFFB8] bg-[#ffffff65] px-4 py-5">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-[12px] w-[112px] rounded-full" />
            ))}
          </div>
          <div>
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex w-full items-center justify-between rounded-lg px-4 py-6"
              >
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} className="h-[14px] w-[112px] rounded-full" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const getFilterValue = (filterName: string) => {
    const dates = ['lastPurchaseDate', 'captureDate']
    const prices = ['lifeTimeValue', 'ticketAverage']
    let value = null

    if (filterName in leadsFiltersV2) {
      value = leadsFiltersV2[filterName as keyof typeof leadsFiltersV2]
    } else if (filterName in leadsFiltersV2PaymentsFilter) {
      value = leadsFiltersV2PaymentsFilter[filterName as keyof typeof leadsFiltersV2PaymentsFilter]
    }

    if (typeof value === 'string' && value !== null) return value

    if (typeof value === 'object' && value !== null) {
      if (dates.includes(filterName)) {
        return `${(value.from as Date)?.toLocaleDateString('pt-BR')} - ${(value.to as Date)?.toLocaleDateString('pt-BR')}`
      }

      if (prices.includes(filterName)) {
        return `${value?.from ? value.from.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : ''}${value?.from && value.to ? ' - ' : ''}${value?.to ? value.to.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : ''}`
      }
    }

    return ''
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <div className="flex w-full flex-col gap-2">
          <div className="flex w-full flex-col-reverse gap-4 sm:flex-row">
            <div className="relative flex w-full max-w-[260px]">
              <Input.Field
                placeholder={t.Filters.searchNamePlaceholder}
                id="url"
                value={leadsDrawersFilters.searchText}
                onChange={(e) => {
                  leadsDrawerFiltersActions.setFilter('searchText', e.target.value)
                }}
                version="simple"
                className="rounded-full pl-9"
              />

              <Icons.Search className="-translate-y-1/2 absolute top-1/2 left-3 size-4 stroke-[#DEE0E2]" />
            </div>

            <div className="flex w-full flex-wrap gap-2 sm:justify-end">
              <Dropdown.Root>
                <Tooltip
                  message={selectedLeadsId.length === 0 ? t.selectLeads3 : t.actions}
                  side="top"
                >
                  <Dropdown.Trigger>
                    <Button
                      variant="outlined"
                      className={cn('!pl-4 flex items-center gap-2 text-nowrap', {
                        'pointer-events-none cursor-not-allowed': selectedLeadsId.length === 0,
                      })}
                      disabled={selectedLeadsId.length === 0}
                    >
                      <span className="font-inter font-normal text-xs leading-[150%]">
                        {t.actions}
                      </span>
                      <IconsDS.ArrowDown className="size-4 stroke-black-base transition-colors" />
                    </Button>
                  </Dropdown.Trigger>
                </Tooltip>
                <Dropdown.Content
                  arrowPadding={500}
                  side="bottom"
                  sideOffset={5}
                  className="z-30 flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
                >
                  {menu([...selectedLeadsId])
                    .filter((item) => item.id !== 'menu-edit-lead' || selectedLeadsId.length === 1)
                    .map((item) => {
                      const Component = item.href ? 'a' : 'button'

                      const options = {
                        href: item.id === 'menu-edit-lead' ? `leads/${item.href}` : item.href,
                      }

                      return (
                        <Dropdown.Item
                          key={item.id}
                          className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                          onSelect={(e) => {
                            e.preventDefault()
                            if (item.action) {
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
              </Dropdown.Root>
              <Button
                className="mb-2 flex max-h-[40px] w-full items-center gap-1 sm:mb-0 sm:w-auto"
                size="small"
                variant="outlined"
                onClick={exportLeadsList}
              >
                {t.exportCsv}
                <Icons.Download
                  width={16}
                  height={16}
                  className="stroke-black-base transition-colors"
                />
              </Button>
              {user?.profile.flags?.exportLeadCsvDetailedEnabled && (
                <Button
                  className="mb-2 flex max-h-[40px] w-full items-center gap-1 sm:mb-0 sm:w-auto"
                  size="small"
                  variant="outlined"
                  onClick={exportLeadsDetailedList}
                >
                  {t.exportCsvDetailed}
                  <Icons.Download
                    width={16}
                    height={16}
                    className="stroke-black-base transition-colors"
                  />
                </Button>
              )}
              <Button
                className="mb-2 flex max-h-[40px] w-full items-center gap-1 sm:mb-0 sm:w-auto"
                size="small"
                variant="outlined"
                onClick={() => void openOrganizeColumnsDrawer()}
              >
                {t.columns}
                <Icons.GridColumn
                  width={16}
                  height={16}
                  className="stroke-black-base transition-colors"
                />
              </Button>
              <Button
                className="flex max-h-[40px] w-full items-center gap-1 sm:w-auto"
                size="small"
                variant="outlined"
                onClick={() => void openLeadsFiltersDrawer()}
              >
                {t.filters}
                <Icons.FiltersV2
                  width={16}
                  height={16}
                  className="stroke-black-base transition-colors"
                />
              </Button>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="flex w-full items-center justify-between gap-2 rounded-lg bg-white/30 px-4 py-2">
              {/* <span className="front-inter font-inter font-medium text-[#989EA4] text-[10px] leading-[120%]">
                Mostrando 30 de 125
              </span>

              <div className="h-4 w-px rounded-full bg-[#000000]/10" /> */}

              <div className="flex w-full flex-1 flex-wrap items-center gap-2">
                {activeFilters.map((filter) => {
                  const filterNameCapitalized =
                    filter.name.charAt(0).toUpperCase() + filter.name.slice(1)

                  return (
                    <FilterPopover
                      key={filter.name}
                      name={
                        tFilters.Filter[filterNameCapitalized as keyof typeof tFilters.Filter]
                          ?.label ?? ''
                      }
                      value={getFilterValue(filter.name) ?? ''}
                      onRemove={() => leadsFiltersV2Actions.removeFilter(filter.name)}
                    >
                      <FilterRenderer filterName={filter.name} />
                    </FilterPopover>
                  )
                })}
                <div className="h-4 w-px rounded-full bg-[#000000]/10" />

                <Icons.FiltersV2
                  onClick={() => void openLeadsFiltersDrawer()}
                  width={16}
                  height={16}
                  stroke={'#00AEFF'}
                  className="cursor-pointer"
                />
              </div>

              <Button
                size="small"
                variant="ghost"
                className="bg-transparent p-2 font-inter font-medium text-[#03A0F0] text-[10px] leading-[120%] hover:text-[#03A0F0]/80"
              >
                Limpar Filtros
              </Button>
            </div>
          )}
        </div>

        {(rows && rows?.length > 0) || (activeFilters.length > 0 && rows?.length === 0) ? (
          <Table rows={rows} rowLinks={rowLinks} leads={listLeadsData} />
        ) : (
          <NotFound />
        )}

        <div className="mt-4 flex w-full">
          {listLeadsData && listLeadsData.data?.length > 0 && (
            <PaginationStates
              page={filters.page}
              perPage={filters.perPage}
              onChangePage={(page) => leadsFiltersActions.setPagination('page', page)}
              onChangePerPage={(perPage) => leadsFiltersActions.setPagination('perPage', perPage)}
              limitPages={listLeadsData.meta.countPages}
            />
          )}
        </div>
      </div>

      <ElevioModal category="Leads" />
    </div>
  )
}
