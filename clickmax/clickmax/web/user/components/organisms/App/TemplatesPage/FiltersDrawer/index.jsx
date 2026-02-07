'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalStore, globalActions } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button } from '@clickmax/ui'
import 'react-datepicker/dist/react-datepicker.css'
import { Checkbox } from '@/components/atoms'
import { AccordionFilter } from '@/components/molecules'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { pageFilters } from '@clickmax/config'
import { countTemplatesV2 } from '@/utils/countTemplates'

export default function FiltersDrawer ({ templates }) {
  const templatePagesT = useTranslations('TemplatePages')
  const filtersT = useTranslations('CreateTemplatePage.Body')

  const { modal: { id } } = useSnapshot(globalStore)

  const {
    templatePageFilters: {
      selectedDrawerFilters,
    }
  } = useSnapshot(globalStore)

  const {
    templatePageFilters: {
      toggleSelectedCategoryFilter,
      toggleSelectedTagFilter,
      applyDrawerFilters,
      clearDrawerFilters,
    }
  } = useSnapshot(globalActions)

  const categories = Object.entries(pageFilters.category).map(([id, name]) => ({ id, name: filtersT(`Categories.${name}`) }))
  // const themes = Object.entries(pageFilters.themes).map(([id, name]) => ({ id, name: filtersT(`Themes.${name}`) }))
  // TODO: Mostrar opções de cores quando tivermos retorno do design
  // const colors = Object.entries(pageFilters.color).map(([id, name]) => ({ id, name: filtersT(`Colors.${name}`) }))
  const elements = Object.entries(pageFilters.elements).map(([id, name]) => ({ id, name: filtersT(`Elements.${name}`) }))

  const handleClose = () => modalActions.close()

  return (
    <Sheet
      open={id === Drawers.TEMPLATES_FILTERS}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col items-start h-full w-full gap-16 py-8 px-6 bg-white shadow-box-shadow'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex w-full items-center gap-4">
              <h1
                className='text-black-base text-[22px] leading-[120%] font-semibold -tracking-[0.44px]'
              >
                {templatePagesT('Body.Filter.title')}
              </h1>

              <div className='flex items-center px-[6px] py-[2px] border border-gray-300 rounded-md bg-white shadow-box-shadow'>
                <span
                  className="text-xs font-medium text-gray-700 text-center leading-[150%]"
                >
                  {countTemplatesV2(templates)} {templatePagesT('Body.Filter.results')}
                </span>
              </div>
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
                  {templatePagesT('Body.Filter.Sections.value')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent childrenClassName='p-0'>
                <ul className="flex flex-col w-full items-start bg-white shadow-box-shadow">
                  {categories.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => toggleSelectedCategoryFilter(filter)}
                      className="flex h-14 self-stretch items-center content-center gap-2 rounded-2xl bg-white cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedDrawerFilters.categories.some(selectedFilter => selectedFilter.name === filter.name)}
                        checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                      />

                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {filter.name}
                      </span>

                      <div className="flex py[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-box-shadow">
                        <span className='text-gray-700 text-center text-xs font-medium leading-[150%]'>
                          {countTemplatesV2(templates, filter.id, 'category')}
                        </span>
                      </div>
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
                  {templatePagesT('Body.Filter.Sections.theme')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent childrenClassName='p-0'>
                <ul className="flex flex-col w-full items-start bg-white shadow-box-shadow">
                  {themes.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => toggleSelectedTagFilter(filter)}
                      className="flex h-14 self-stretch items-center content-center gap-2 rounded-2xl bg-white cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedDrawerFilters.tags.some(selectedFilter => selectedFilter.name === filter.name)}
                        checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                      />

                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {filter.name}
                      </span>

                      <div className="flex py[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-box-shadow">
                        <span className='text-gray-700 text-center text-xs font-medium leading-[150%]'>
                          {countTemplatesV2(templates, filter.id, 'tags')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root> */}

          {/* <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-b border-[#D9D9D9]"
          >
            <AccordionFilter.AccordionItem value="item-3">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {templatePagesT('Body.Filter.Sections.color')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent childrenClassName='p-0'>
                <ul className="flex flex-col w-full items-start bg-white shadow-box-shadow">
                  {colors.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => selectTag(filter)}
                      className="flex h-14 self-stretch items-center content-center gap-2 rounded-2xl bg-white cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedFilters.some(selectedFilter => selectedFilter.name === filter.name)}
                        checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                      />

                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {filter.name}
                      </span>

                      <div className="flex py[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-box-shadow">
                        <span className='text-gray-700 text-center text-xs font-medium leading-[150%]'>
                          {countTemplatesV2(templates, filter.id, 'tags')}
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
            className="w-full"
          >
            <AccordionFilter.AccordionItem value="item-4">
              <AccordionFilter.AccordionTrigger>
                <h2 className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08px]'>
                  {templatePagesT('Body.Filter.Sections.elements')}
                </h2>
              </AccordionFilter.AccordionTrigger>

              <AccordionFilter.AccordionContent childrenClassName='p-0'>
                <ul className="flex flex-col w-full items-start bg-white shadow-box-shadow">
                  {elements.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => toggleSelectedTagFilter(filter)}
                      className="flex h-14 self-stretch items-center content-center gap-2 rounded-2xl bg-white cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedDrawerFilters.tags.some(selectedFilter => selectedFilter.name === filter.name)}
                        checkboxClass='h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer'
                      />

                      <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                        {filter.name}
                      </span>

                      <div className="flex py[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-box-shadow">
                        <span className='text-gray-700 text-center text-xs font-medium leading-[150%]'>
                          {countTemplatesV2(templates, filter.id, 'tags')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </AccordionFilter.AccordionContent>
            </AccordionFilter.AccordionItem>
          </AccordionPrimitive.Root>
        </div>

        <div className='flex flex-col w-full items-center gap-4 pt-9'>
          <Button
            onClick={applyDrawerFilters}
            className='min-w-[286px]'
          >
            <span
              className='text-white text-center text-sm font-semibold leading-[120%]'
            >
              {templatePagesT('Body.Filter.apply')}
            </span>
          </Button>

          <Button
            onClick={clearDrawerFilters}
            variant='outlined'
            className='ring-0 text-primary-800'
          >
            <span
              className='text-primary-800 text-center text-[13px] font-semibold leading-[120%]'
            >
              {templatePagesT('Body.Filter.clear')}
            </span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
