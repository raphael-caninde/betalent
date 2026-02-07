'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Icons } from '@clickmax/ui'
import { forwardRef, useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { AccordionFilter, CheckboxFilters } from '@/components/molecules'
import { cn } from '@/utils/classnames'
import { leadsDrawerFiltersActions } from '@/store/ducks/leadsDrawerFilters'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { BadgeFilter } from '@/components/atoms'

export default function FiltersDrawer () {
  const t = useTranslations('Leads.Body.Filters')

  const [initialDate, setInitialDate] = useState(null)
  const [finalDate, setFinalDate] = useState(null)
  const [isOpenInitialCalendar, setIsOpenInitialCalendar] = useState(false)
  const [isOpenFinalCalendar, setIsOpenFinalCalendar] = useState(false)

  const {
    leadsDrawersFilters: { filters, selectedItems },
    leads: { leadsByFilter },
    leadsFilters,
    lists,
    modal: { id },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  useEffect(() => {
    globalActions.lists.getListsFilters()
  }, [])

  const getLeadsList = () => {
    const { page, perPage, selectedOrder, emptyEmail, emptyTelephone } = leadsFilters.filters
    const orderBy = Object.fromEntries(
      Object.entries(selectedOrder).filter(([_, value]) => value !== undefined)
    )

    globalActions.leads.searchLeadsByFilter({
      page,
      perPage,
      filter: filters,
      ...(Object.keys(orderBy).length > 0 && { orderBy }),
      emptyEmail,
      emptyTelephone
    })
  }

  useEffect(() => {
    getLeadsList()

    if (!selectedItems) {
      leadsDrawerFiltersActions.applyFilter(false)
    }
  }, [leadsFilters.filters.filters])

  const onSubmit = async () => {
    getLeadsList()
    globalActions.leadsDrawerFilters.applyFilter()
  }

  // eslint-disable-next-line react/display-name
  const CustomDatePicker = forwardRef(({ value, onClick, isOpen }, ref) => (
    <button type='button'
      className="flex w-full items-center justify-between min-w-[170px] max-w-[170px] border border-gray-400 px-6 py-[10px] rounded-3xl gap-6"
      onClick={onClick}
      ref={ref}
    >
      {value
        ? (
          <p className="text-sm text-black-base leading-[150%]">{value}</p>
          )
        : (
          <div className='flex gap-5'>
            <p className="text-sm pl-[18px] text-black-base leading-[150%]">/</p>
            <p className="text-sm text-black-base leading-[150%]">/</p>
          </div>
          )
      }
      <Icons.ArrowDown className={cn('transition-all duration-300', { 'rotate-180': isOpen })} />
    </button>
  ))

  const utmVerify =
    (lists?.listsFilters?.data?.utm?.utmCampaign &&
      lists?.listsFilters?.data?.utm?.utmCampaign.length > 0) ||
    (lists?.listsFilters?.data?.utm?.utmContent &&
      lists?.listsFilters?.data?.utm?.utmContent.length) ||
    (lists?.listsFilters?.data?.utm?.utmMedium &&
      lists?.listsFilters?.data?.utm?.utmMedium.length > 0) ||
    (lists?.listsFilters?.data?.utm?.utmSource &&
      lists?.listsFilters?.data?.utm?.utmSource.length > 0) ||
    (lists?.listsFilters?.data?.utm?.utmTerm &&
      lists?.listsFilters?.data?.utm?.utmTerm.length > 0)

  return (
    <Sheet
      open={id === Drawers.LEADS_FILTERS}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col h-full pr-12'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex items-center gap-2 pb-[65px]">
              <p className='text-black-base text-[22px] leading-[120%] font-semibold'>{t('titleDrawer')}</p>
              {selectedItems.length > 0 &&
                <div className='text-gray-700 items-center text-center text-xs px-[6px] leading-[150%] mr-4 border border-gray-300 rounded-md'>
                  {(leadsByFilter && leadsByFilter.data?.length > 0) ? leadsByFilter.meta.itens : 0} {leadsByFilter.meta.itens !== 1 ? t('results') : t('result')}
                </div>
              }
            </div>
          </SheetTitle>
        </SheetHeader>
        <div>
          <div className='flex flex-col gap-7'>
            <div className='flex flex-wrap gap-2 w-full'>
              {selectedItems.map((item, idx) => (
                <BadgeFilter
                  key={idx}
                  item={item}
                  type={t(item?.type)}
                  onClick={() => {
                    leadsDrawerFiltersActions.remove(item?.type, item?.id)
                    leadsDrawerFiltersActions.removeSelectedItem({ name: item?.name, id: item?.id, type: item?.type })
                  }}
                />
              ))}
              <div className='flex w-full pb-[18px]' />
            </div>
            <div>
              <AccordionPrimitive.Root className="w-full border-b border-[#D9D9D9]" type="single" collapsible>
                <AccordionFilter.AccordionItem value="item-1">
                  <AccordionFilter.AccordionTrigger><p className='text-sm leading-[120%] text-black-base'>{t('projects')}</p></AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent>
                  {lists?.listsFilters?.data?.projects && lists?.listsFilters?.data?.projects.length > 0
                    ? (
                    <>
                      {
                        lists.listsFilters.data.projects.map(content => (
                          <CheckboxFilters key={content.id} content={content} type='projects' filters={filters} />
                        ))
                      }
                    </>
                      )
                    : (
                        <p className='text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate'>{t('emptyProjects')}</p>
                      )}
                  </AccordionFilter.AccordionContent>
                </AccordionFilter.AccordionItem>
              </AccordionPrimitive.Root>
            </div>
            <div>
              <AccordionPrimitive.Root className="w-full border-b border-[#D9D9D9]" type="single" collapsible>
                <AccordionFilter.AccordionItem value="item-1">
                  <AccordionFilter.AccordionTrigger>
                    <p className='text-sm leading-[120%] text-black-base'>{t('tags')}</p>
                  </AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent>
                  {lists?.listsFilters?.data?.tags && lists?.listsFilters?.data?.tags.length > 0
                    ? (
                    <>
                      {
                        lists.listsFilters.data?.tags.map(content => (
                          <CheckboxFilters key={content.id} content={content} type='tags' filters={filters} />
                        ))
                      }
                    </>
                      )
                    : (
                        <p className='text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate'>{t('emptyTags')}</p>
                      )}
                  </AccordionFilter.AccordionContent>
                </AccordionFilter.AccordionItem>
              </AccordionPrimitive.Root>
            </div>
            <div>
              <AccordionPrimitive.Root className="w-full border-b border-[#D9D9D9]" type="single" collapsible>
                <AccordionFilter.AccordionItem value="item-1">
                  <AccordionFilter.AccordionTrigger>
                    <p className='text-sm leading-[120%] text-black-base'>{t('utm')}</p>
                  </AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent>
                  {utmVerify
                    ? (
                      <>
                        <AccordionPrimitive.Root
                          className="w-full border-b border-[#D9D9D9]"
                          type="single"
                          collapsible
                        >
                          <AccordionFilter.AccordionItem value="item-1">
                            <AccordionFilter.AccordionTrigger>
                              <p className="text-sm leading-[120%] text-black-base">
                                {t('utmCampaign')}
                              </p>
                            </AccordionFilter.AccordionTrigger>
                            <AccordionFilter.AccordionContent>
                              {lists?.listsFilters?.data?.utm?.utmCampaign &&
                              lists?.listsFilters?.data?.utm?.utmCampaign.length >
                                0
                                ? (
                                <>
                                  {lists.listsFilters.data.utm?.utmCampaign.map(
                                    content => (
                                      <CheckboxFilters
                                        key={content}
                                        content={{ name: content, id: content }}
                                        type="utmCampaign"
                                        filters={filters}
                                      />
                                    )
                                  )}
                                </>
                                  )
                                : (
                                <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                                  {t('emptyUtm')}
                                </p>
                                  )}
                            </AccordionFilter.AccordionContent>
                          </AccordionFilter.AccordionItem>
                        </AccordionPrimitive.Root>
                        <AccordionPrimitive.Root
                          className="w-full border-b border-[#D9D9D9]"
                          type="single"
                          collapsible
                        >
                          <AccordionFilter.AccordionItem value="item-1">
                            <AccordionFilter.AccordionTrigger>
                              <p className="text-sm leading-[120%] text-black-base">
                                {t('utmContent')}
                              </p>
                            </AccordionFilter.AccordionTrigger>
                            <AccordionFilter.AccordionContent>
                              {lists?.listsFilters?.data?.utm?.utmContent &&
                              lists?.listsFilters?.data?.utm?.utmContent.length >
                                0
                                ? (
                                <>
                                  {lists.listsFilters.data?.utm?.utmContent.map(
                                    content => (
                                      <CheckboxFilters
                                        key={content}
                                        content={{ name: content, id: content }}
                                        type="utmContent"
                                        filters={filters}
                                      />
                                    )
                                  )}
                                </>
                                  )
                                : (
                                <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                                  {t('emptyUtm')}
                                </p>
                                  )}
                            </AccordionFilter.AccordionContent>
                          </AccordionFilter.AccordionItem>
                        </AccordionPrimitive.Root>
                        <AccordionPrimitive.Root
                          className="w-full border-b border-[#D9D9D9]"
                          type="single"
                          collapsible
                        >
                          <AccordionFilter.AccordionItem value="item-1">
                            <AccordionFilter.AccordionTrigger>
                              <p className="text-sm leading-[120%] text-black-base">
                                {t('utmMedium')}
                              </p>
                            </AccordionFilter.AccordionTrigger>
                            <AccordionFilter.AccordionContent>
                              {lists?.listsFilters?.data?.utm?.utmMedium &&
                              lists?.listsFilters?.data?.utm?.utmMedium.length >
                                0
                                ? (
                                <>
                                  {lists.listsFilters.data.utm?.utmMedium.map(
                                    content => (
                                      <CheckboxFilters
                                        key={content}
                                        content={{ name: content, id: content }}
                                        type="utmMedium"
                                        filters={filters}
                                      />
                                    )
                                  )}
                                </>
                                  )
                                : (
                                <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                                  {t('emptyUtm')}
                                </p>
                                  )}
                            </AccordionFilter.AccordionContent>
                          </AccordionFilter.AccordionItem>
                        </AccordionPrimitive.Root>
                        <AccordionPrimitive.Root
                          className="w-full border-b border-[#D9D9D9]"
                          type="single"
                          collapsible
                        >
                          <AccordionFilter.AccordionItem value="item-1">
                            <AccordionFilter.AccordionTrigger>
                              <p className="text-sm leading-[120%] text-black-base">
                                {t('utmSource')}
                              </p>
                            </AccordionFilter.AccordionTrigger>
                            <AccordionFilter.AccordionContent>
                              {lists?.listsFilters?.data?.utm?.utmSource &&
                              lists?.listsFilters?.data?.utm?.utmSource.length > 0
                                ? (
                                <>
                                  {lists.listsFilters.data.utm?.utmSource.map(
                                    content => (
                                      <CheckboxFilters
                                        key={content}
                                        content={{ name: content, id: content }}
                                        type="utmSource"
                                        filters={filters}
                                      />
                                    )
                                  )}
                                </>
                                  )
                                : (
                                <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                                  {t('emptyUtm')}
                                </p>
                                  )}
                            </AccordionFilter.AccordionContent>
                          </AccordionFilter.AccordionItem>
                        </AccordionPrimitive.Root>
                        <AccordionPrimitive.Root
                          className="w-full border-b border-[#D9D9D9]"
                          type="single"
                          collapsible
                        >
                          <AccordionFilter.AccordionItem value="item-1">
                            <AccordionFilter.AccordionTrigger>
                              <p className="text-sm leading-[120%] text-black-base">
                                {t('utmTerm')}
                              </p>
                            </AccordionFilter.AccordionTrigger>
                            <AccordionFilter.AccordionContent>
                              {lists?.listsFilters?.data?.utm?.utmTerm &&
                              lists?.listsFilters?.data?.utm?.utmTerm.length > 0
                                ? (
                                <>
                                  {lists.listsFilters.data.utm?.utmTerm.map(
                                    content => (
                                      <CheckboxFilters
                                        key={content}
                                        content={{ name: content, id: content }}
                                        type="utmTerm"
                                        filters={filters}
                                      />
                                    )
                                  )}
                                </>
                                  )
                                : (
                                <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                                  {t('emptyUtm')}
                                </p>
                                  )}
                            </AccordionFilter.AccordionContent>
                          </AccordionFilter.AccordionItem>
                        </AccordionPrimitive.Root>
                      </>
                      )
                    : (
                      <p className="text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate">
                        {t('emptyUtm')}
                      </p>
                      )}
                  </AccordionFilter.AccordionContent>
                </AccordionFilter.AccordionItem>
              </AccordionPrimitive.Root>
            </div>
            <div className='flex gap-4 w-full border-b border-[#D9D9D9] pb-[18px]'>
              <div className='flex flex-col w-full justify-between gap-3'>
                <p className='text-sm leading-[120%] text-black-base'>{t('initialDate')}</p>
                <div className='flex w-full'>
                  <DatePicker
                    onCalendarOpen={() => setIsOpenInitialCalendar(true)}
                    onCalendarClose={() => setIsOpenInitialCalendar(false)}
                    popperClassName="ml-8"
                    dateFormat="dd/MM/yyyy"
                    customInput={<CustomDatePicker isOpen={isOpenInitialCalendar} />}
                    selected={initialDate}
                    onChange={(date) => {
                      setInitialDate(date)
                      leadsDrawerFiltersActions.set('dateRange', { from: date, to: finalDate })
                    }}
                  />
                </div>
              </div>
              <div className='flex flex-col gap-3'>
                <p className='text-sm leading-[120%] text-black-base'>{t('finalDate')}</p>
                <div className='flex w-full'>
                  <DatePicker
                    onCalendarOpen={() => setIsOpenFinalCalendar(true)}
                    onCalendarClose={() => setIsOpenFinalCalendar(false)}
                    popperClassName="!-left-[35px]"
                    dateFormat="dd/MM/yyyy"
                    customInput={<CustomDatePicker isOpen={isOpenFinalCalendar} />}
                    selected={finalDate}
                    onChange={(date) => {
                      setFinalDate(date)
                      leadsDrawerFiltersActions.set('dateRange', { from: initialDate, to: date })
                    }}
                  />
                </div>
              </div>
            </div>
            {/* será usado */}
            {/* <div>
              <AccordionPrimitive.Root className="w-full border-b border-[#D9D9D9]" type="single" collapsible>
                <AccordionFilter.AccordionItem value="item-1">
                  <AccordionFilter.AccordionTrigger>
                    <p className='text-sm leading-[120%] text-black-base'>{t('funnel')}</p>
                  </AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent>
                  {lists?.listsFilters?.data?.funnels && lists?.listsFilters?.data?.funnels.length > 0
                    ? (
                    <>
                      {
                        lists.listsFilters.data.tags.map(content => (
                          <CheckboxFilters key={content.id} content={content} type='funnels' filters={filters} />
                        ))
                      }
                    </>
                      )
                    : (
                        <p className='text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate'>{t('emptyFunnel')}</p>
                      )}
                  </AccordionFilter.AccordionContent>
                </AccordionFilter.AccordionItem>
              </AccordionPrimitive.Root>
            </div> */}
            {/* <div>
              <AccordionPrimitive.Root className="w-full border-b border-[#D9D9D9]" type="single" collapsible>
                <AccordionFilter.AccordionItem value="item-1">
                  <AccordionFilter.AccordionTrigger>
                    <p className='text-sm leading-[120%] text-black-base'>{t('origin')}</p>
                  </AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent>
                  {lists?.listsFilters?.data?.tags && lists?.listsFilters?.data?.tags.length > 0
                    ? (
                    <>
                      {
                        lists.listsFilters.data.tags.map(content => (
                        <CheckboxFilters key={content.id} content={content} type='origin' filters={filters} />
                        ))
                      }
                    </>
                      )
                    : (
                        <p className='text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate'>{t('emptyOrigin')}</p>
                      )}
                  </AccordionFilter.AccordionContent>
                </AccordionFilter.AccordionItem>
              </AccordionPrimitive.Root>
            </div> */}
            {/* <div>
              <AccordionPrimitive.Root className="w-full border-b border-[#D9D9D9]" type="single" collapsible>
                <AccordionFilter.AccordionItem value="item-1">
                  <AccordionFilter.AccordionTrigger>
                    <p className='text-sm leading-[120%] text-black-base'>{t('product')}</p>
                  </AccordionFilter.AccordionTrigger>
                  <AccordionFilter.AccordionContent>
                  {lists?.listsFilters?.data?.tags && lists?.listsFilters?.data?.tags.length > 0
                    ? (
                    <>
                      {
                        lists.listsFilters.data.tags.map(content => (
                          <CheckboxFilters key={content.id} content={content} type='product' filters={filters} />
                        ))
                      }
                    </>
                      )
                    : (
                        <p className='text-sm font-medium text-black-base leading-[150%] max-w-[190px] truncate'>{t('emptyProduct')}</p>
                      )}
                  </AccordionFilter.AccordionContent>
                </AccordionFilter.AccordionItem>
              </AccordionPrimitive.Root>
            </div> */}
          </div>
        </div>
        <div className='flex flex-col items-center gap-4 mt-auto pt-9'>
          <Button onClick={() => onSubmit()} type='button' size='large' className='min-w-[286px]'>{t('applyFilters')}</Button>
          <button
            className='text-primary-800 text-sm leading-[120%] font-semibold px-2 py-4 w-[166px] rounded-3xl'
            type='button'
            onClick={() => {
              leadsDrawerFiltersActions.reset()
              globalActions.leadsDrawerFilters.applyFilter(false)
              setFinalDate(null)
              setInitialDate(null)
            }}
          >
            {t('clearFilters')}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
