'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Input } from '@clickmax/ui'
import 'react-datepicker/dist/react-datepicker.css'
import { AccordionFilter } from '@/components/molecules'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { InputCurrency } from '@/components/atoms'
import { myAffiliateFiltersActions } from '@/store/ducks/myAffiliateFilters'
import { removeNullValuesInObjects } from '@/utils/removeNullValuesInObjects'

export default function FiltersDrawer () {
  const t = useTranslations('MyAffiliates')

  const { modal: { id }, myAffiliateFilters } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  function cleanDrawerFilters () {
    globalActions.myAffiliateFilters.reset()
    globalActions.affiliates.setRefetch()
    handleClose()
  }

  const appliedDrawerFilters = async () => {
    globalActions.affiliates.getProjectAffiliations(removeNullValuesInObjects(myAffiliateFilters.filters.body), myAffiliateFilters.filters.params)
    handleClose()
  }

  // function handleSelectFilters (selectFiltersFunction, filter) {
  //   selectFiltersFunction(prevFilters =>
  //     prevFilters.selectedDrawerFilters.includes(filter.id)
  //       ? {
  //           ...prevFilters,
  //           selectedDrawerFilters: prevFilters.selectedDrawerFilters.filter(id => id !== filter.id)
  //         }
  //       : {
  //           ...prevFilters,
  //           selectedDrawerFilters: [...prevFilters.selectedDrawerFilters, filter.id]
  //         }
  //   )
  // }

  // function handleSelectDrawerFilter (filter) {
  //   handleSelectFilters(setFilters, filter)
  // }

  // const filtersData = {
  //   projects: [
  //     { id: 1, name: 'Nômade milionário', count: 900 },
  //     { id: 2, name: 'Projeto 2 com nome grande demais...', count: 900 },
  //     { id: 3, name: 'Eu rico', count: 20 }
  //   ]
  // }

  return (
    <Sheet
      open={id === Drawers.AFFILIATES_FILTERS}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col items-start h-full w-full gap-16 py-8 px-6 bg-white shadow-[0px_0px_32px_0px_rgba(0,0,0,0.16)]'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex w-full items-center gap-4">
              <h1
                className='text-black-base text-[22px] leading-[120%] font-semibold -tracking-[0.44px]'
              >
                {t('Body.Filter.title')}
              </h1>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className='flex flex-col w-full h-full overflow-y-auto items-start gap-8 hidden-scroll'>
          <Input.Field value={myAffiliateFilters.filters.body.client} onChange={e => myAffiliateFiltersActions.setFilter('client', e.target.value)} />
          {/* <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-b border-[#D9D9D9]"
          >
            <AccordionFilter.AccordionItem value="item-1">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {t('Body.Filter.Sections.projects')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent>
                <ul className="flex flex-col w-full items-start bg-white">
                  {filtersData.projects.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => handleSelectDrawerFilter(filter)}
                      className="flex h-14 self-stretch items-center content-center gap-2 rounded-2xl bg-white cursor-pointer"
                    >
                      <Checkbox
                        checked={filters?.selectedDrawerFilters?.includes(filter.id)}
                        checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                      />

                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {filter.name}
                      </span>

                      <div className="flex py-[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]">
                        <span className='text-gray-700 text-center text-xs font-medium leading-[150%]'>
                          {filter.count}
                        </span>
                      </div>
                    </li>
                  ))}

                </ul>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root> */}

          <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-b border-[#D9D9D9]"
          >
            <AccordionFilter.AccordionItem value="item-2">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {t('Body.Filter.Sections.date')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent>
                <div className="flex justify-between w-full items-center gap-4 pb-5 bg-white">
                  <div className='w-full flex flex-col gap-3'>
                    <p>{t('Body.Filter.initialDate')}</p>
                    <Input.Pattern
                      name='birthDateInitial'
                      type='text'
                      placeholder='dd/mm/aaaa'
                      format='##/##/####'
                      size='medium'
                      value={myAffiliateFilters.filters.body.affiliationDate.initial}
                      onChange={event => myAffiliateFiltersActions.setAffiliationDate('initial', event.target.value)}
                    />
                  </div>
                  <div className='w-full flex flex-col gap-3'>
                    <p>{t('Body.Filter.finalDate')}</p>
                    <Input.Pattern
                      name='birthDateFinal'
                      type='text'
                      placeholder='dd/mm/aaaa'
                      format='##/##/####'
                      size='medium'
                      value={myAffiliateFilters.filters.body.affiliationDate.final}
                      onChange={event => myAffiliateFiltersActions.setAffiliationDate('final', event.target.value)}

                    />
                  </div>
                </div>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root>

          <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-b border-[#D9D9D9]"
          >
            <AccordionFilter.AccordionItem value="item-3">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {t('Body.Filter.Sections.sales')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent>
                <div className="flex justify-between w-full items-center gap-4 pb-5 bg-white">
                  <div className='w-full flex flex-col gap-3'>
                    <p>{t('Body.Filter.initialSale')}</p>
                    <InputCurrency defaultValue={myAffiliateFilters.filters.body.salesAmount.initial} onValueChange={e => myAffiliateFiltersActions.setSalesAmount('initial', parseInt(e.value))} className='max-w-[192px] text-end' />

                  </div>
                  <div className='w-full flex flex-col gap-3'>
                    <p>{t('Body.Filter.finalSale')}</p>
                    <InputCurrency defaultValue={myAffiliateFilters.filters.body.salesAmount.final} onValueChange={e => myAffiliateFiltersActions.setSalesAmount('final', parseInt(e.value))} className='max-w-[192px] text-end' />
                  </div>
                </div>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root>
        </div>

        <div className='flex flex-col w-full items-center gap-4 pt-9'>
          <Button
            onClick={appliedDrawerFilters}
            className='min-w-[286px]'
          >
            <span
              className='text-white text-center text-sm font-semibold leading-[120%]'
            >
              {t('Body.Filter.apply')}
            </span>
          </Button>

          <Button
            onClick={cleanDrawerFilters}
            variant='outlined'
            className='ring-0 text-primary-800'
          >
            <span
              className='text-primary-800 text-center text-[13px] font-semibold leading-[120%]'
            >
              {t('Body.Filter.clear')}
            </span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
