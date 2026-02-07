'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import { useState } from 'react'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { AccordionFilter } from '@/components/molecules'
import { drawerActions } from '@/store/ducks/drawer'
import { Checkbox } from '@/components/atoms'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'

import 'react-datepicker/dist/react-datepicker.css'

export default function FiltersAutomationsDrawer ({ applyFilters, cleanFilters }) {
  const tFilters = useTranslations('Automations.Filters')
  const tBody = useTranslations('Automations.Body')

  const { drawer: { id } } = useSnapshot(globalStore)
  const [selectedFilters, setSelectedFilters] = useState(globalStore.workflowFilters.filters.modes)
  const handleClose = () => drawerActions.close()

  const filterOptions = {
    status: [
      {
        id: 'draft',
        name: tBody('Status.draft'),
      },
      {
        id: 'scheduled',
        name: tBody('Status.scheduled'),
      },
      {
        id: 'active',
        name: tBody('Status.active'),
      },
      {
        id: 'closed',
        name: tBody('Status.closed'),
      },
      {
        id: 'archived',
        name: tBody('Status.archived'),
      },
    ],
    // channel: [
    //   {
    //     id: 'telegram',
    //     name: tBody('Channel.telegram'),
    //   },
    //   {
    //     id: 'whatsapp',
    //     name: tBody('Channel.whatsapp'),
    //   },
    //   {
    //     id: 'email',
    //     name: tBody('Channel.email'),
    //   },
    //   {
    //     id: 'instagram',
    //     name: tBody('Channel.instagram'),
    //   },
    // ]
  }

  const toggleFilter = (filterId) => {
    const isSelected = selectedFilters.some(selected => selected === filterId)
    if (isSelected) {
      setSelectedFilters(selectedFilters.filter(selected => selected !== filterId))
    } else {
      setSelectedFilters([...selectedFilters, filterId])
    }
  }

  const handleApplyFilters = () => {
    applyFilters(selectedFilters)
    handleClose()
  }

  const handleCleanFilters = () => {
    cleanFilters()
    setSelectedFilters([])
    handleClose()
  }

  return (
    <Sheet
      open={id === Drawers.AUTOMATIONS_FILTERS}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col items-start h-full w-full gap-14 py-8 px-6 bg-white shadow-[0px_0px_32px_0px_rgba(0,0,0,0.16)]'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex w-full items-center gap-4">
              <h1
                className='text-black-base text-[22px] leading-[120%] font-semibold -tracking-[0.44px]'
              >
                {tFilters('filter')}
              </h1>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className='flex flex-col w-full h-full overflow-y-auto items-start gap-8 hidden-scroll'>
          <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-b border-[#D9D9D9]"
          >
            <AccordionFilter.AccordionItem value="item-1">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {tFilters('filterStatus')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent childrenClassName='p-0'>
                <ul className="flex flex-col w-full items-start bg-white shadow-[0px_1px_3px_0px_rgba(16,24,40,0.10)] p-4">
                  {filterOptions.status.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => toggleFilter(filter.id)}
                      className="flex h-10 self-stretch items-center content-center gap-2 rounded-2xl bg-white cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedFilters.includes(filter.id)}
                        onChange={() => toggleFilter(filter.id)}
                        checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                      />

                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {filter.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root>

          {/* <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-b border-[#D9D9D9]"
          >
            <AccordionFilter.AccordionItem value="item-2">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {tFilters('filterChannel')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent childrenClassName='p-0'>
                <ul className="flex flex-col w-full items-start bg-white shadow-[0px_1px_3px_0px_rgba(16,24,40,0.10)]">
                  {filters.channel.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => onSelect(filter)}
                      className="flex h-14 self-stretch items-center content-center gap-2 rounded-2xl bg-white cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedFilters.some(selectedFilter => selectedFilter.name === filter.name)}
                        checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                      />

                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {filter.name}
                      </span>

                      <div className="flex py[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]">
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
        </div>

        <div className='flex flex-col w-full items-center gap-4 pt-9'>
          <Button
            onClick={handleApplyFilters}
            className='min-w-[286px]'
          >
            <span
              className='text-white text-center text-sm font-semibold leading-[120%]'
            >
              {tFilters('apply')}
            </span>
          </Button>

          <Button
            onClick={handleCleanFilters}
            variant='outlined'
            className='ring-0 text-primary-800'
          >
            <span
              className='text-primary-800 text-center text-[13px] font-semibold leading-[120%]'
            >
              {tFilters('clearFilters')}
            </span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
