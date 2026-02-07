'use client'

import { Checkbox, Icons, PopoverPortal, Skeleton, Tooltip } from '@/components/atoms'
import { useFormatter, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { ElevioModal, CreateLeadDrawer, CreateTagsDrawer } from '@/components/molecules'
import Table from '../Table'
import { cloneDeep } from 'lodash'
import { NotFound } from '..'
import { globalStore } from '@/store'
import { leadsActions } from '@/store/ducks/leads'
import { analyticsActions } from '@/store/ducks/analytics'
import { Drawers, ElevioCategories, Modals } from '@/constants'
import { Button, Icons as IconsDS, Input } from '@clickmax/ui'
import { modalActions } from '@/store/ducks/modal'
import FiltersDrawer from './FiltersDrawer'
import { leadsDrawerFiltersActions } from '@/store/ducks/leadsDrawerFilters'
import ImportLeadsModal from '../ImportLeadsModal'
import HistoryDrawer from './HistoryDrawer'
import { leadsControllersActions } from '@/store/ducks/leadsControllers'
import TagsDrawer from './TagsDrawer'
import CreateListDrawer from './CreateListDrawer'
import OrganizeColumnsDrawer from './OrganizeColumnsDrawer'
import KanbanSettingsModal from '@/components/molecules/KanbanSettingsModal'
import { cn } from '@/utils/classnames'
import KanbanView from '../KanbanView'
import EmptyLeadsDrawer from './EmptyLeadsDrawer'
import ImportContactsDrawer from './ImportContactDrawer'
import { Chip } from '@/components/atoms/Chip'

export default function Body () {
  const tHeader = useTranslations('Leads.Header')
  const t = useTranslations('Leads.Body')

  const [viewKanban, setViewKanban] = useState(false)

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const {
    leads: { listAll, leadsByFilter, listKanban, showFirstKanbanSettings, refetch },
    leadsFilters,
    leadsDrawersFilters,
    leadsControllers: { selectedLeadsId, selectedKanbanLeadsId },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (viewKanban) {
      leadsActions.listKanban({
        page: leadsFilters.filters.kanbanPage,
        perPage: 10,
        tagIds: showFirstKanbanSettings?.data?.tags?.map(tag => tag.id),
        emptyEmail: true,
        emptyTelephone: true
      }
      )
    }
  }, [leadsFilters.filters.kanbanPage, leadsFilters.filters.kanbanPerPage, viewKanban, showFirstKanbanSettings?.data?.tags, refetch])

  useEffect(() => {
    leadsDrawerFiltersActions.applyFilter(!!leadsDrawersFilters.filters.searchText)
  }, [leadsDrawersFilters.filters.searchText])

  useEffect(() => {
    const { page, perPage, selectedOrder, emptyEmail, emptyTelephone } = leadsFilters.filters
    const orderBy = Object.fromEntries(
      Object.entries(selectedOrder).filter(([_, value]) => value !== undefined)
    )

    if (leadsDrawersFilters.applyFilter) {
      leadsActions.searchLeadsByFilter({
        filter: leadsDrawersFilters.filters,
        page,
        perPage,
        ...(Object.keys(orderBy).length > 0 && { orderBy }),
        emptyEmail,
        emptyTelephone
      })
    } else {
      leadsActions.listAll({
        page,
        perPage,
        ...(Object.keys(orderBy).length > 0 && { orderBy }),
        emptyEmail,
        emptyTelephone,
      })
    }
  }, [leadsDrawersFilters.filters.searchText, leadsFilters.filters.page, leadsFilters.filters.perPage, leadsFilters.filters.selectedOrder, refetch])

  useEffect(() => {
    analyticsActions.resetList({ pages: 'leads' })
    analyticsActions.show({ pages: 'leads' })
    leadsDrawerFiltersActions.reset()
  }, [])

  const openKanban = () => {
    if (!showFirstKanbanSettings?.data?.tags) {
      modalActions.open({
        id: Modals.KANBAN_SETTINGS,
        info: {
          onSuccess: () => {
            setViewKanban(!viewKanban)
          }
        }
      })
      return
    }
    setViewKanban(!viewKanban)
  }

  const emailStatus = {
    pending: {
      title: t('pending'),
      icon: <Icons.CheckBadge />,
    },
    valid: {
      title: t('valid'),
      icon: <Icons.CheckBadge fill='#00BC1C' />,
    },
    invalid: {
      title: t('invalid'),
      icon: <Icons.ErrorBadge />,
    },
  }

  const rows = cloneDeep(leadsDrawersFilters.applyFilter ? leadsByFilter?.data : listAll?.data)?.map(lead => [
    {
      id: 1,
      item:
        <Checkbox
          containerClass='gap-0'
          checked={selectedLeadsId.includes(lead.id)}
          onCheckedChange={(v) => {
            if (!v) {
              leadsControllersActions.remove(lead.id)
              return
            }
            leadsControllersActions.set(lead.id)
          }}
        />
    },
    {
      id: 2,
      item: (
        <div className="flex flex-col w-full min-w-[212px] max-w-[414px] cursor-pointer" onClick={() => {
          modalActions.open({ id: Drawers.LEAD_DETAILS, info: lead })
        }}>
          <div className="flex text-[#4457FF] items-center text-center gap-x-[2px] text-sm font-medium leading-[120%] max-w-[300px] truncate">
            <Tooltip
              message={lead?.emailStatus ? emailStatus[lead?.emailStatus].title : emailStatus.pending.title}
              side='bottom'
            >
              {lead?.emailStatus ? emailStatus[lead?.emailStatus].icon : emailStatus.pending.icon}
            </Tooltip>
            {lead?.name ? lead?.name : '-'}
          </div>
          <span className="text-gray-700 text-sm font-medium leading-[120%] max-w-[300px] truncate">
            {lead?.email ? lead?.email : '-'}
          </span>
        </div>
      ),
    },
    {
      id: 3,
      item: (
        <div className="flex w-full min-w-[166px]">
          <p className="flex flex-nowrap text-end max-w-[166px] truncate">{lead?.telephone ? lead?.telephone : '(##) #####-####'}</p>
        </div>
      )
    },
    {
      id: 4,
      item: (
        <p className='min-w-[150px]'>
          {formatter.dateTime(new Date(lead?.createdAt), {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
          })}
        </p>
      ),
    },
    {
      id: 5,
      item: (
        <div className={cn('flex w-full min-w-[227px]')}>
        <div className='flex gap-2 items-center min-w-[227px] flex-wrap'>
          {lead?.tags && lead?.tags.length > 0
            ? lead?.tags.slice(0, 6).map(tag => (
              <Chip key={tag.id} badgeColor={`#${tag.color}`} size='small'>{ tag.name}</Chip>
            ))
            : <p>{t('notTags')}</p>}
           {lead?.tags && lead?.tags.length > 6 && (
            <Tooltip
              message={lead?.tags?.slice(6).map(tag => tag.name).join(', ')}
              side='bottom'
            >
              <div className='flex items-start justify-start rounded-full px-2 py-1 border border-[#D7DDE6] self-end'>
                <p className='text-black text-[9px] font-manrope leading-[10.8px]'>
                  +{lead?.tags?.length - 6}
                </p>
              </div>
            </Tooltip>

           )}
        </div>
      </div>
      )
    },
    {
      id: 6,
      item: (
        <div className="flex w-full min-w-[318px]">
          <p className='max-w-[300px] truncate'>{lead?.projectName ? lead?.projectName : t('notProject')}</p>
        </div>
      ),
    },
  ])

  const dataResultLeads = {
    data: leadsDrawersFilters.applyFilter ? leadsByFilter?.data : listAll?.data,
    itens: leadsDrawersFilters.applyFilter ? leadsByFilter?.meta?.itens : listAll?.meta?.itens,
  }

  const resultsTextLeads = dataResultLeads?.itens > 1 ? t('results') : t('results2')
  const displayTextLeads = dataResultLeads?.data?.length > 0 ? `${dataResultLeads.itens} ${resultsTextLeads}` : t('emptySelectLeads')

  function buildQueryString (filters) {
    const validKeys = new Set([
      'searchText', 'projects', 'funnels', 'pages', 'tags', 'dateRange',
      'productsSoldRange', 'productsPriceRange', 'utm_source', 'utm_medium',
      'utm_campaign', 'utm_term', 'utm_content', 'includes', 'excludes'
    ])

    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (!validKeys.has(key) || value === undefined || value === null) return

      if (Array.isArray(value) && value.length > 0) {
        value.forEach(v => params.append(key, v))
      } else if (typeof value === 'object' && value !== null) {
        if ('from' in value && 'to' in value) {
          if (key === 'dateRange') {
            const fromDate = value.from instanceof Date ? value.from.toISOString() : value.from
            const toDate = value.to instanceof Date ? value.to.toISOString() : value.to
            params.append(`${key}[from]`, fromDate)
            params.append(`${key}[to]`, toDate)
          } else {
            params.append(`${key}[from]`, value.from)
            params.append(`${key}[to]`, value.to)
          }
        } else if ('min' in value && 'max' in value) {
          params.append(`${key}[min]`, value.min)
          params.append(`${key}[max]`, value.max)
        }
      } else if (typeof value === 'boolean' || value) {
        params.append(key, value)
      }
    })
    return params.toString()
  }

  if (listAll.firstLoading) {
    return (
      <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px]" />
    )
  }

  return (
    <>
      {(rows?.length > 0 || leadsDrawersFilters.applyFilter || leadsDrawersFilters.filters.searchText)
        ? (
        <>
          <div className="w-full flex relative justify-center mt-[52px]">
          <div className='flex justify-between items-center w-full'>
            <p className='pl-6'>{tHeader('subtitle')}</p>
            <Button size="large" className="flex min-w-[300px]" onClick={() => {
              modalActions.open({ id: Drawers.CREATE_CONTACT })
            }}>
                {t('createLead')}
              </Button>
            </div>
          </div>

          <div className='bg-white mt-[90px] px-6'>
            <div className="w-full flex justify-between py-5">
              <div className="w-full flex justify-between">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <p className='text-black-base text-lg leading-[120%] font-semibold'>{t('leads')}</p>
                    <div className='text-gray-700 items-center text-center text-xs px-[6px] leading-[150%] mr-4 border border-gray-300 rounded-md'>
                      {viewKanban ? t('results') : displayTextLeads}
                    </div>
                    {/* <div className='flex items-center gap-1'>
                    <IconsDS.NeutralArrow
                      width={20}
                      height={20}
                      className="transition-colors fill-[#12B76A] stroke-none -rotate-90"
                    />
                    <p className='text-[#027A48]'>40%</p>
                    <span className='text-gray-400 text-sm leading-[120%] ml-2'>{t('last30Days')}</span>
                  </div> */}
                  </div>
                  {/* {t('filter')} */}
                </div>
                <div className='flex gap-x-[22px]'>
                  <button
                    onClick={() => modalActions.open({ id: Modals.IMPORT_LEADS })}
                    className='flex items-center gap-2 text-primary-700 text-sm leading-[120%] -tracking-[0.07px]'
                  >
                    <IconsDS.Export
                      width={24}
                      height={24}
                      className="transition-colors stroke-primary-700 rotate-180"
                    />
                    {t('importCsv')}
                  </button>
                  <a
                    href={`${process.env.NEXT_PUBLIC_CLICKMAX_CRM_URI}/leads/csv?${buildQueryString(leadsDrawersFilters.filters)}`}
                    download='Clickmax_Leads.csv'
                    className='flex items-center gap-2 text-primary-700 text-sm leading-[120%] -tracking-[0.07px]'
                  >
                    <IconsDS.Export
                      width={24}
                      height={24}
                      className="transition-colors stroke-primary-700"
                    />
                    {t('exportCsv')}
                  </a>
                </div>
              </div>
            </div>
            <div className="w-full flex py-[22px] border-y border-y-gray-200">
           {
            !viewKanban && (
              <div className="min-w-[387px] flex gap-4 max-h-[40px] border border-gray-200 rounded-2xl py-[10px] px-[14px]">
              <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none p-0 bg-white">
                <Icons.Search width={20} height={20} className="stroke-black-base"/>
              </Input.Adornment>
              <Input.Field
                className="rounded-l-none shadow-none ring-0 p-0"
                placeholder={t('search')}
                id="url"
                value={leadsDrawersFilters.filters.searchText}
                onChange={(e) => {
                  leadsDrawerFiltersActions.set('searchText', e.target.value)
                }}
                />
              </div>
            )
           }
              <div className='flex gap-x-4 w-full'>
                <div className='flex w-full gap-x-4 justify-end'>
                {(selectedLeadsId.length > 0 && !viewKanban) && (
                  <>
                    <PopoverPortal
                      options={
                        <div>
                          <button
                            onClick={() => modalActions.open({ id: Drawers.APPLY_TAGS })} className="w-full flex px-5 py-4 gap-6">
                            <Icons.Tags2 />
                            <span className="text-sm leading-[150%] font-medium">
                              {t('applyTags')}
                            </span>
                          </button>
                          <button
                            onClick={() => modalActions.open({ id: Drawers.MASS_CREATE_LISTS })} className="w-full flex px-5 py-4 gap-6"
                          >
                            <Icons.PlusPerson />
                            <span className="text-sm leading-[150%] font-medium">
                              {t('addToList')}
                            </span>
                          </button>
                        </div>
                      }
                    >
                      <Button
                        variant="outlined"
                        className="flex items-center gap-1 max-h-[40px]"
                      >
                        <IconsDS.Leads
                          width={20}
                          height={20}
                          className="transition-colors stroke-black-base"
                        />
                        {t('actions')}
                      </Button>
                    </PopoverPortal>
                    <div className="bg-gray-300 h-full w-px" />
                  </>
                )}
                {(selectedKanbanLeadsId.length > 0 && viewKanban) && (
                  <>
                    <PopoverPortal
                      options={
                        <div>
                          <button
                            onClick={() => modalActions.open({ id: Drawers.APPLY_TAGS, info: { kanban: true } })} className="w-full flex px-5 py-4 gap-6">
                            <Icons.Tags2 />
                            <span className="text-sm leading-[150%] font-medium">
                              {t('applyTags')}
                            </span>
                          </button>
                          <button
                            onClick={() => modalActions.open({ id: Drawers.MASS_CREATE_LISTS, info: { kanban: true } })} className="w-full flex px-5 py-4 gap-6"
                          >
                            <Icons.PlusPerson />
                            <span className="text-sm leading-[150%] font-medium">
                              {t('addToList')}
                            </span>
                          </button>
                        </div>
                      }
                    >
                      <Button
                        variant="outlined"
                        className="flex items-center gap-1 max-h-[40px]"
                      >
                        <IconsDS.Leads
                          width={20}
                          height={20}
                          className="transition-colors stroke-black-base"
                        />
                        {t('actions')}
                      </Button>
                    </PopoverPortal>
                    <div className="bg-gray-300 h-full w-px" />
                  </>
                )}
                  <Button
                    className='flex items-center max-h-[40px] gap-1'
                    size='small'
                    variant='outlined'
                    onClick={openKanban}
                  >
                    {viewKanban
                      ? (
                        <>
                          <Icons.List2 />
                          <span>{t('list')}</span>
                        </>
                        )
                      : (
                        <>
                          <Icons.Kanban />
                          <span>{t('kanban')}</span>
                        </>
                        )
                    }
                  </Button>
                  <Button
                    className='flex items-center max-h-[40px] gap-1'
                    size='small'
                    variant='outlined'
                    onClick={() => modalActions.open({ id: Drawers.LEADS_FILTERS })}
                  >
                    <IconsDS.Filters
                      width={20}
                      height={20}
                      className="transition-colors stroke-black-base"
                    />
                    {t('filters')}
                  </Button>
                  <Button
                    className='flex items-center max-h-[40px] gap-1'
                    size='small'
                    variant='outlined'
                    onClick={() => modalActions.open({ id: Drawers.ORGANIZE_COLUMNS, info: { isKanban: viewKanban && listKanban?.data?.length > 0 } })}
                  >
                    <Icons.GridColumn
                      className="transition-colors stroke-black-base"
                    />
                    {t('columns')}
                  </Button>
                </div>
              </div>
            </div>
            <FiltersDrawer />
          </div>

          {!viewKanban && (
            <>
              {listAll.firstLoading
                ? (
                <>
                  <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px]" />
                </>
                  )
                : rows?.length > 0 || leadsDrawersFilters.applyFilter
                  ? <Table rows={rows} />
                  : <NotFound />
                }
            </>
          )}

          {viewKanban && (
            <>
              {listKanban.firstLoading
                ? (
                <>
                  <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px]" />
                </>
                  )
                : listKanban?.data?.length > 0
                  ? <KanbanView data={listKanban?.data} />
                  : <NotFound />
                }
            </>
          )}

          {rows?.length > 0 && (
            <ElevioModal category="Leads" categoryId={ElevioCategories.LEADS} />
          )}
        </>
          )
        : (
        <>
          <NotFound />
        </>
          )}

      <ImportLeadsModal />
      <CreateLeadDrawer />
      <HistoryDrawer />
      <TagsDrawer />
      <CreateListDrawer />
      <OrganizeColumnsDrawer/>
      <KanbanSettingsModal />
      <CreateTagsDrawer />
      <EmptyLeadsDrawer />
      <ImportContactsDrawer />
    </>
  )
}
