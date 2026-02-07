import { Button } from '@clickmax/ui'
import { pageFilters } from '@clickmax/ui-config'
import NiceModal from '@ebay/nice-modal-react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import * as AccordionFilter from '@/components/molecules/accordion-filter'
import { useSheet } from '@/hook/use-sheet'
import type { TemplatePageType } from '@/services/pages/pages-contract'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import {
  templatePageFiltersActions,
  templatePageFiltersStore,
} from '@/store/ducks/template-page-filters'
import { countTemplatesV2 } from '@/utils/count-templates'

export type FiltersTemplateDrawerProps = {
  templates: TemplatePageType[]
}

export const FiltersTemplateDrawer = NiceModal.create(
  ({ templates }: FiltersTemplateDrawerProps) => {
    const { t: translations } = useTranslation()
    const templatePagesT = translations('TemplatePages', {
      returnObjects: true,
    })
    const filtersT = translations('CreateTemplatePage.Body', {
      returnObjects: true,
    })

    const { close, visible } = useSheet()

    const { selectedDrawerFilters } = useSnapshot(templatePageFiltersStore)

    const {
      toggleSelectedCategoryFilter,
      toggleSelectedTagFilter,
      applyDrawerFilters,
      clearDrawerFilters,
    } = templatePageFiltersActions

    const categories = Object.entries(pageFilters.category).map(([id, name]) => ({
      id,
      name: filtersT.Categories[name as keyof typeof filtersT.Categories],
    }))
    // const themes = Object.entries(pageFilters.themes).map(([id, name]) => ({ id, name: filtersT(`Themes.${name}`) }))
    // TODO: Mostrar opções de cores quando tivermos retorno do design
    // const colors = Object.entries(pageFilters.color).map(([id, name]) => ({ id, name: filtersT(`Colors.${name}`) }))
    const elements = Object.entries(pageFilters.elements).map(([id, name]) => ({
      id,
      name: filtersT.Elements[name as keyof typeof filtersT.Elements],
    }))

    const handleClose = () => close()

    return (
      <Sheet open={visible} onOpenChange={handleClose}>
        <SheetContent
          className="flex h-full w-[473px] flex-col items-start gap-16 bg-white px-6 py-8 shadow-box-shadow"
          side="right"
        >
          <SheetHeader>
            <SheetTitle>
              <div className="flex w-full items-center gap-4">
                <h1 className="-tracking-[0.44px] font-semibold text-[22px] text-black-base leading-[120%]">
                  {templatePagesT.Body.Filter.title}
                </h1>

                <div className="flex items-center rounded-md border border-gray-300 bg-white px-[6px] py-[2px] shadow-box-shadow">
                  <span className="text-center font-medium text-gray-700 text-xs leading-[150%]">
                    {countTemplatesV2(templates)} {templatePagesT.Body.Filter.results}
                  </span>
                </div>
              </div>
            </SheetTitle>
          </SheetHeader>

          <div className="hidden-scroll flex h-full w-full flex-col items-start gap-8 overflow-y-auto">
            <AccordionPrimitive.Root
              type="single"
              collapsible
              className="w-full border-[#D9D9D9] border-b"
            >
              <AccordionFilter.AccordionItem value="item-1">
                <AccordionFilter.AccordionTrigger>
                  <h2 className="-tracking-[0.08px] font-semibold text-base text-black-base leading-[140%]">
                    {templatePagesT.Body.Filter.Sections.value}
                  </h2>
                </AccordionFilter.AccordionTrigger>

                <AccordionFilter.AccordionContent childrenClassName="p-0">
                  <ul className="flex w-full flex-col items-start bg-white shadow-box-shadow">
                    {categories.map((filter) => (
                      <li
                        key={filter.id}
                        onClick={() => toggleSelectedCategoryFilter(filter)}
                        onKeyDown={() => toggleSelectedCategoryFilter(filter)}
                        className="flex h-14 cursor-pointer content-center items-center gap-2 self-stretch rounded-2xl bg-white"
                      >
                        <Checkbox
                          checked={selectedDrawerFilters.categories.some(
                            (selectedFilter) => selectedFilter.name === filter.name,
                          )}
                          checkboxClass="h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer"
                        />

                        <span className="flex w-full font-medium text-black-base text-sm leading-[150%]">
                          {filter.name}
                        </span>

                        <div className="py[2px] flex items-center rounded-md border border-gray-300 bg-white px-[6px] shadow-box-shadow">
                          <span className="text-center font-medium text-gray-700 text-xs leading-[150%]">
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
                <ul className="flex flex-col items-start w-full bg-white shadow-box-shadow">
                  {themes.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => toggleSelectedTagFilter(filter)}
                      className="flex items-center content-center self-stretch gap-2 bg-white cursor-pointer h-14 rounded-2xl"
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
                <ul className="flex flex-col items-start w-full bg-white shadow-box-shadow">
                  {colors.map(filter => (
                    <li
                      key={filter.id}
                      onClick={() => selectTag(filter)}
                      className="flex items-center content-center self-stretch gap-2 bg-white cursor-pointer h-14 rounded-2xl"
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

            <AccordionPrimitive.Root type="single" collapsible className="w-full">
              <AccordionFilter.AccordionItem value="item-4">
                <AccordionFilter.AccordionTrigger>
                  <h2 className="-tracking-[0.08px] font-semibold text-base text-black-base leading-[140%]">
                    {templatePagesT.Body.Filter.Sections.elements}
                  </h2>
                </AccordionFilter.AccordionTrigger>

                <AccordionFilter.AccordionContent childrenClassName="p-0">
                  <ul className="flex w-full flex-col items-start bg-white shadow-box-shadow">
                    {elements.map((filter) => (
                      // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
                      <li
                        key={filter.id}
                        onClick={() => toggleSelectedTagFilter(filter)}
                        className="flex h-14 cursor-pointer content-center items-center gap-2 self-stretch rounded-2xl bg-white"
                      >
                        <Checkbox
                          checked={selectedDrawerFilters.tags.some(
                            (selectedFilter) => selectedFilter.name === filter.name,
                          )}
                          checkboxClass="h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer"
                        />

                        <span className="flex w-full font-medium text-black-base text-sm leading-[150%]">
                          {filter.name}
                        </span>

                        <div className="py[2px] flex items-center rounded-md border border-gray-300 bg-white px-[6px] shadow-box-shadow">
                          <span className="text-center font-medium text-gray-700 text-xs leading-[150%]">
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

          <div className="flex w-full flex-col items-center gap-4 pt-9">
            <Button onClick={applyDrawerFilters} className="min-w-[286px]">
              <span className="text-center font-semibold text-sm text-white leading-[120%]">
                {templatePagesT.Body.Filter.apply}
              </span>
            </Button>

            <Button
              onClick={clearDrawerFilters}
              variant="outlined"
              className="text-primary-800 ring-0"
            >
              <span className="text-center font-semibold text-[13px] text-primary-800 leading-[120%]">
                {templatePagesT.Body.Filter.clear}
              </span>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
