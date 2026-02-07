'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button } from '@clickmax/ui'
import 'react-datepicker/dist/react-datepicker.css'
import { Checkbox } from '@/components/atoms'
import { AccordionFilter } from '@/components/molecules'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { useTranslations } from 'next-intl'

export default function FiltersMessagesDrawer ({ onSelect, selectedFilters, applyFilters, cleanFilters }) {
  const tCategories = useTranslations('CreateWorkflow.Categories')
  const tFilters = useTranslations('Automations.Filters')

  const { modal: { id } } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const filters = {
    value: [
      {
        id: 'free',
        name: tCategories('free'),
      },
      {
        id: 'premium',
        name: tCategories('premium'),
      }
    ],
    channel: [
      {
        id: 'telegram',
        name: 'Telegram',
      },
      {
        id: 'whatsapp',
        name: 'WhatsApp',
      },
      {
        id: 'email',
        name: 'E-mail',
      },
      {
        id: 'instagram',
        name: 'Instagram',
      },
    ]
  }

  return (
    <Sheet
      open={id === Drawers.MESSAGE_FILTERS}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col items-start h-full w-full gap-16 py-8 px-6 bg-white shadow-[0px_0px_32px_0px_rgba(0,0,0,0.16)]'>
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
                <ul className="flex flex-col w-full items-start bg-white shadow-[0px_1px_3px_0px_rgba(16,24,40,0.10)]">
                  {filters.value.map(filter => (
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
                    </li>
                  ))}
                </ul>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root>

          <AccordionPrimitive.Root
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
                    </li>
                  ))}
                </ul>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root>
        </div>

        <div className='flex flex-col w-full items-center gap-4 pt-9'>
          <Button
            onClick={applyFilters}
            className='min-w-[286px]'
          >
            <span
              className='text-white text-center text-sm font-semibold leading-[120%]'
            >
              {tFilters('apply')}
            </span>
          </Button>

          <Button
            onClick={cleanFilters}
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
