import { Button } from '@clickmax/ui'
import * as Accordion from '@radix-ui/react-accordion'
import * as Checkbox from '@radix-ui/react-checkbox'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { Check, ChevronDown, CloseModal } from '@/shared/ui/icons'
import type { Page } from '../model/page-contracts.js'
import { pageFilters } from '../model/page-filters.js'
import type { FilterType } from '../model/template-contracts.js'
import { useTemplateFilters } from '../model/template-filters-store.js'
import { countTemplates } from '../model/use-count-templates.js'

interface TemplateFiltersDrawerProps {
  templates: Page[]
  open: boolean
  close: () => void
}

export const TemplateFiltersDrawer = ({ close, open, templates }: TemplateFiltersDrawerProps) => {
  const { t } = useTranslation()
  const templateSelectorTranslations = t('templateSelector', {
    returnObjects: true,
  })

  const {
    snapshot: { selectedDrawerFilters },
    actions: {
      toggleSelectedCategoryFilter,
      toggleSelectedTagFilter,
      applyDrawerFilters,
      clearDrawerFilters,
    },
  } = useTemplateFilters()

  const [isValueSectionOpen, setIsValueSectionOpen] = useState(false)
  // TODO: Mostrar opções de cores e temas quando tivermos retorno do design
  // const [isThemeSectionOpen, setIsThemeSectionOpen] = useState(false)
  // const [isColorSectionOpen, setIsColorSectionOpen] = useState(false)
  const [isElementsSectionOpen, setIsElementsSectionOpen] = useState(false)

  const categories: Array<FilterType> = Object.entries(pageFilters.categories).map(
    ([id, name]) => ({
      id,
      name: templateSelectorTranslations.filter.options.categories[name],
    }),
  )
  /* const themes: Array<FilterType> = Object.entries(pageFilters.themes).map(
      ([id, name]) => ({
        id,
        name: templateSelectorTranslations.filter.options.themes[name],
      })
    )
    const colors: Array<FilterType> = Object.entries(pageFilters.colors).map(
      ([id, name]) => ({
        id,
        name: templateSelectorTranslations.filter.options.colors[name],
      })
    ) */
  const elements: Array<FilterType> = Object.entries(pageFilters.elements).map(([id, name]) => ({
    id,
    name: templateSelectorTranslations.filter.options.elements[name],
  }))

  function handleClose(/* shouldResolve?: boolean */) {
    close()
    /*     if (shouldResolve) resolve() */
  }

  if (!open) return null

  return (
    <div className="flex h-auto flex-col justify-between p-6 pb-0">
      <div>
        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h1 className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-lg text-neutral-ultra-dark leading-[120%]">
              {templateSelectorTranslations.filter.title}
            </h1>

            <div className="relative flex h-[22px] items-center rounded-lg border border-[#ffffffb8] bg-[#fafafa] shadow-template-span-filter">
              <div className="absolute h-full w-full rounded-lg bg-[linear-gradient(180deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_100%)]" />
              <span className="m-2 text-center font-inter font-normal text-neutral-base text-xs leading-[150%]">
                {countTemplates(templates)} {templateSelectorTranslations.filter.results}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              handleClose()
            }}
          >
            <CloseModal className="text-neutral-base" width={16} height={16} />
          </button>
        </div>

        <div className="hide-scrollbar flex w-full flex-col items-start gap-6 pt-6">
          <Accordion.Root
            type="single"
            collapsible
            className="w-full border-[#D9D9D9] border-b pb-4"
          >
            <Accordion.Item value="item-1">
              <Accordion.Trigger
                onClick={() => setIsValueSectionOpen(!isValueSectionOpen)}
                className="flex w-full items-center justify-between"
              >
                <h2 className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-neutral-base text-sm leading-[120%]">
                  {templateSelectorTranslations.filter.sections.value}
                </h2>

                <ChevronDown
                  className={cn(
                    'stroke-[#323232] transition-all duration-500 ease-in-out',
                    !isValueSectionOpen && 'rotate-180',
                  )}
                />
              </Accordion.Trigger>

              <Accordion.Content>
                <ul className="flex max-h-[131px] w-full flex-col items-start bg-white">
                  {categories.map((filter) => (
                    <li
                      key={filter.id}
                      onClick={() => toggleSelectedCategoryFilter(filter)}
                      onKeyDown={() => toggleSelectedCategoryFilter(filter)}
                      className="flex h-14 cursor-pointer content-center items-center gap-2 self-stretch rounded-2xl bg-white"
                    >
                      <Checkbox.Root
                        checked={selectedDrawerFilters.categories.some(
                          (selectedFilter) => selectedFilter.id === filter.id,
                        )}
                      >
                        <div className="h-5 w-5 cursor-pointer rounded-md border border-[#0000000a] bg-white">
                          <Checkbox.Indicator className="relative flex h-full w-full items-center justify-center rounded-md after:h-full after:w-full after:rounded-md after:bg-black-base">
                            {selectedDrawerFilters.categories.some(
                              (selectedFilter) => selectedFilter.id === filter.id,
                            ) && <Check className="absolute stroke-white" />}
                          </Checkbox.Indicator>
                        </div>
                      </Checkbox.Root>

                      <span className="flex w-full font-inter font-normal text-neutral-dark text-sm">
                        {filter.name}
                      </span>

                      <div className="relative flex h-[25px] items-center justify-center rounded-lg border border-[#ffffffb8] bg-[#FAFAFA] p-2 shadow-template-span-filter">
                        <div className="absolute bg-[linear-gradient(180deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_100%)]" />
                        <span className="text-center font-inter font-normal text-neutral-base text-xs leading-[150%]">
                          {countTemplates(templates, filter.id, 'category')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>

          {/* <Accordion.Root
              type='single'
              collapsible
              className='w-full border-b border-[#D9D9D9] pb-4'
            >
              <Accordion.Item value='item-2'>
                <Accordion.Trigger
                  onClick={() => setIsThemeSectionOpen(!isThemeSectionOpen)}
                  className='flex items-center justify-between w-full'
                >
                  <h2 className='text-base font-semibold leading-[140%] -tracking-[0.08px] text-black-base'>
                    {templateSelectorTranslations.filter.sections.theme}
                  </h2>

                  <ChevronDown
                    className={cn(
                      'stroke-[#323232] transition-all duration-500 ease-in-out',
                      isThemeSectionOpen && 'rotate-180'
                    )}
                  />
                </Accordion.Trigger>

                <Accordion.Content>
                  <ul className='flex flex-col items-start w-full bg-white'>
                    {themes.map((filter) => (
                      <li
                        key={filter.id}
                        onClick={() => toggleSelectedTagFilter(filter)}
                        className='flex items-center content-center self-stretch gap-2 bg-white cursor-pointer h-14 rounded-2xl'
                      >
                        <Checkbox.Root
                          checked={selectedDrawerFilters.tags.some(
                            (selectedFilter) => selectedFilter.id === filter.id
                          )}
                        >
                          <div className='w-5 h-5 bg-white border border-gray-700 rounded-md cursor-pointer'>
                            <Checkbox.Indicator className='relative flex items-center justify-center w-full h-full after:h-full after:w-full after:bg-primary-800'>
                              {selectedDrawerFilters.tags.some(
                                (selectedFilter) =>
                                  selectedFilter.id === filter.id
                              ) && <Check className='absolute stroke-white' />}
                            </Checkbox.Indicator>
                          </div>
                        </Checkbox.Root>

                        <span className='flex w-full text-sm font-medium leading-[150%] text-black-base'>
                          {filter.name}
                        </span>

                        <div className='py[2px] flex items-center rounded-md border border-gray-300 bg-white px-[6px] shadow-box-shadow'>
                          <span className='text-center text-xs font-medium leading-[150%] text-gray-700'>
                            {countTemplates(templates, filter.id, 'tags')}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Accordion.Content>
              </Accordion.Item>
            </Accordion.Root>

            <Accordion.Root
              type='single'
              collapsible
              className='w-full border-b border-[#D9D9D9] pb-4'
            >
              <Accordion.Item value='item-3'>
                <Accordion.Trigger
                  onClick={() => setIsColorSectionOpen(!isColorSectionOpen)}
                  className='flex items-center justify-between w-full'
                >
                  <h2 className='text-base font-semibold leading-[140%] -tracking-[0.08px] text-black-base'>
                    {templateSelectorTranslations.filter.sections.color}
                  </h2>

                  <ChevronDown
                    className={cn(
                      'stroke-[#323232] transition-all duration-500 ease-in-out',
                      isColorSectionOpen && 'rotate-180'
                    )}
                  />
                </Accordion.Trigger>

                <Accordion.Content>
                  <ul className='flex flex-col items-start w-full bg-white'>
                    {colors.map((filter) => (
                      <li
                        key={filter.id}
                        onClick={() => {
                          selectTag(filter)
                          handleSelectFilter(filter)
                        }}
                        className='flex items-center content-center self-stretch gap-2 bg-white cursor-pointer h-14 rounded-2xl'
                      >
                        <Checkbox.Root
                          checked={selectedFilters.some(
                            (selectedFilter) => selectedFilter.id === filter.id
                          )}
                        >
                          <div className='w-5 h-5 bg-white border border-gray-700 rounded-md cursor-pointer'>
                            <Checkbox.Indicator className='relative flex items-center justify-center w-full h-full after:h-full after:w-full after:bg-primary-800'>
                              {selectedFilters.some(
                                (selectedFilter) =>
                                  selectedFilter.id === filter.id
                              ) && <Check className='absolute stroke-white' />}
                            </Checkbox.Indicator>
                          </div>
                        </Checkbox.Root>

                        <span className='flex w-full text-sm font-medium leading-[150%] text-black-base'>
                          {filter.name}
                        </span>

                        <div className='py[2px] flex items-center rounded-md border border-gray-300 bg-white px-[6px] shadow-box-shadow'>
                          <span className='text-center text-xs font-medium leading-[150%] text-gray-700'>
                            {countTemplates(templates, filter.id, 'tags')}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Accordion.Content>
              </Accordion.Item>
            </Accordion.Root> */}

          <Accordion.Root type="single" collapsible className="w-full">
            <Accordion.Item value="item-4">
              <Accordion.Trigger
                onClick={() => setIsElementsSectionOpen(!isElementsSectionOpen)}
                className="flex w-full items-center justify-between pb-2"
              >
                <h2 className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-neutral-base text-sm leading-[120%]">
                  {templateSelectorTranslations.filter.sections.elements}
                </h2>

                <ChevronDown
                  className={cn(
                    'stroke-[#323232] transition-all duration-500 ease-in-out',
                    isElementsSectionOpen && 'rotate-180',
                  )}
                />
              </Accordion.Trigger>

              <Accordion.Content>
                <ul className="flex max-h-[131px] w-full flex-col items-start gap-1 overflow-y-auto bg-white">
                  {elements.map((filter) => (
                    <li
                      key={filter.id}
                      onKeyDown={() => toggleSelectedTagFilter(filter)}
                      onClick={() => toggleSelectedTagFilter(filter)}
                      className="flex h-14 cursor-pointer content-center items-center gap-2 self-stretch rounded-2xl bg-white p-2"
                    >
                      <Checkbox.Root
                        checked={selectedDrawerFilters.tags.some(
                          (selectedFilter) => selectedFilter.id === filter.id,
                        )}
                      >
                        <div className="h-5 w-5 cursor-pointer rounded-md border border-[#0000000a] bg-white">
                          <Checkbox.Indicator className="relative flex h-full w-full items-center justify-center rounded-md after:h-full after:w-full after:rounded-md after:bg-black-base">
                            {selectedDrawerFilters.tags.some(
                              (selectedFilter) => selectedFilter.id === filter.id,
                            ) && <Check className="absolute stroke-white" />}
                          </Checkbox.Indicator>
                        </div>
                      </Checkbox.Root>

                      <span className="flex w-full font-inter font-normal text-neutral-dark text-sm">
                        {filter.name}
                      </span>

                      <div className="relative flex h-[25px] items-center justify-center rounded-lg border border-[#ffffffb8] bg-[#FAFAFA] p-2 shadow-template-span-filter">
                        <div className="absolute bg-[linear-gradient(180deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_100%)]" />
                        <span className="text-center font-inter font-normal text-neutral-base text-xs leading-[150%]">
                          {countTemplates(templates, filter.id, 'tags')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </div>

      <div className="flex w-full flex-col items-center gap-4 pt-6">
        <Button
          type="button"
          onClick={() => {
            applyDrawerFilters()
            handleClose()
          }}
          className="min-w-[286px] bg-black-base shadow-button hover:bg-black-charcoal"
        >
          <span className="text-center font-semibold text-sm text-white leading-[120%]">
            {templateSelectorTranslations.filter.applyButton}
          </span>
        </Button>

        <Button
          type="button"
          onClick={() => {
            clearDrawerFilters()
            handleClose()
          }}
          variant="outlined"
          className="text-primary-800 ring-0"
        >
          <span className="font-inter font-medium text-neutral-ultra-dark text-xs leading-[120%]">
            {templateSelectorTranslations.filter.cleanButton}
          </span>
        </Button>
      </div>
    </div>
  )
}
