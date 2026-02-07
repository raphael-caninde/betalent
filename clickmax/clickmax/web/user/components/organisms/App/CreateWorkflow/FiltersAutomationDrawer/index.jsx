'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
// import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { Button } from '@clickmax/ui'
import 'react-datepicker/dist/react-datepicker.css'
import { Checkbox } from '@/components/atoms'
import { AccordionFilter } from '@/components/molecules'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { drawerActions } from '@/store/ducks/drawer'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { ListFlowsCategory } from '@/query'

export default function FiltersAutomationDrawer ({ applyFilters, cleanFilters }) {
  const { drawer: { id } } = useSnapshot(globalStore)
  const tCategories = useTranslations('CreateWorkflow.Categories')
  const tFilters = useTranslations('Automations.Filters')

  const [categoryFilter, setCategoryFilter] = useState(null)

  const handleClose = () => drawerActions.close()

  const filters = {
    categories: Object.keys(ListFlowsCategory).map(key => ({
      id: key,
      name: ListFlowsCategory[key]
    }))
  }

  const toggleCategory = (category) => {
    if (categoryFilter?.id === category.id) {
      setCategoryFilter(null)
    } else {
      setCategoryFilter(category)
    }
  }

  const handleApplyFilters = () => {
    const categoryId = categoryFilter ? [categoryFilter.id] : []

    applyFilters({
      category: categoryId
    })
    handleClose()
  }

  const handleCleanFilters = () => {
    cleanFilters()
    setCategoryFilter(null)
    handleClose()
  }

  return (
    <Sheet
      open={id === Drawers.AUTOMATIONS_FILTERS}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col items-start h-full w-full gap-16 py-8 px-6 bg-white shadow-[0px_0px_32px_0px_rgba(0,0,0,0.16)]'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex w-full items-center gap-4">
              <h1 className='text-black-base text-[22px] leading-[120%] font-semibold -tracking-[0.44px]'>
                {tFilters('filter')}
              </h1>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className='flex flex-col w-full h-full overflow-y-auto items-start gap-8 hidden-scroll'>
          <AccordionPrimitive.Root type="single" collapsible className="w-full border-b border-[#D9D9D9]">
            <AccordionFilter.AccordionItem value="item-2">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {tFilters('filterCategory')}
                </h2>
              </AccordionFilter.AccordionTrigger>
              <AccordionFilter.AccordionContent childrenClassName='p-0'>
                <ul className="flex flex-col w-full items-start bg-white shadow-[0px_1px_3px_0px_rgba(16,24,40,0.10)]">
                  {filters.categories.map(category => (
                    <li key={category.id} onClick={() => toggleCategory(category)} className="flex h-14 items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={categoryFilter?.id === category.id}
                        onChange={() => toggleCategory(category)}
                        checkboxClass='h-5 w-5 rounded-md border-gray-700 accent-primary-800'
                      />
                      <span className="text-black-base text-sm font-medium">{tCategories(category.name)}</span>
                    </li>
                  ))}
                </ul>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root>
        </div>

        <div className='flex flex-col w-full items-center gap-4 pt-9'>
          <Button onClick={handleApplyFilters} className='min-w-[286px]'>
            <span className='text-white font-semibold'>{tFilters('apply')}</span>
          </Button>
          <Button onClick={handleCleanFilters} variant='outlined' className='text-primary-800'>
            <span className='text-primary-800 font-semibold'>{tFilters('clearFilters')}</span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
