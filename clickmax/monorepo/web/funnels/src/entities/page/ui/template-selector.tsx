import { Button, Input } from '@clickmax/ui'
import * as RadioGroup from '@radix-ui/react-radio-group'

import { debounce } from 'lodash'
import type { ChangeEvent } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  useListFilteredTemplatesQuery,
  useListTemplatesQuery,
} from '@/entities/page/model/use-list-templates-query'

import { cn } from '@/shared/lib/classnames'
import { Check, ChevronDown, Filters, OrderArrows, Search } from '@/shared/ui/icons'
import { InputGroup } from '@/shared/ui/input-group'
import PopoverPortal from '@/shared/ui/popover-portal'
import { Spinner } from '@/shared/ui/spinner'
import type { Page } from '../model/page-contracts.js'
import { pageFilters } from '../model/page-filters.js'
import { orderParamMapping, pageOrders } from '../model/page-orders.js'
import { pageTypes } from '../model/page-types.js'
import type { FilterType, OrderType, PreSelectedFilterType } from '../model/template-contracts.js'
import { useTemplateFilters } from '../model/template-filters-store.js'
import { countTemplates } from '../model/use-count-templates.js'
import PageCreationCard from './page-creation-card.jsx'
import TemplateCard from './template-card.jsx'
import { TemplateFiltersDrawer } from './template-filters-drawer.jsx'

interface TemplateSelectorProps {
  showBlankPage: boolean
  preSelectedFilter?: PreSelectedFilterType
  onSelect: (template: Page | null) => void
  onNewBlankPage: () => void
  visible: boolean
}

export function TemplateSelector({
  showBlankPage,
  preSelectedFilter,
  onSelect,
  onNewBlankPage,
  visible,
}: TemplateSelectorProps) {
  const { t } = useTranslation()
  const templateSelectorTranslations = t('templateSelector', {
    returnObjects: true,
  })

  const modalContentRef = useRef<HTMLDivElement>(null)

  const [, setPage] = useState(1)
  const [, setTemplatesList] = useState<Array<Page>>([])

  const initialFilterMapping = useMemo(
    () => ({
      Obrigado: {
        id: 'Obrigado',
        name: templateSelectorTranslations.pageTypes.options.Obrigado,
      },
      Checkout: {
        id: 'Checkout',
        name: templateSelectorTranslations.pageTypes.options.Checkout,
      },
    }),
    [templateSelectorTranslations.pageTypes.options],
  )

  const {
    snapshot: { selectedPageTypeFilters, appliedDrawerFilters, isTemplate },
    actions: {
      setInitialPageTypeFilters,
      togglePageTypeFilter,
      toggleSearchBarFilter,
      clearDrawerFilters,
    },
  } = useTemplateFilters()

  const allSelectedFilters = [
    ...selectedPageTypeFilters,
    ...appliedDrawerFilters.categories,
    ...appliedDrawerFilters.tags,
  ].filter(Boolean)

  const [searchedTerm, setSearchedTerm] = useState('')
  const [debouncedSearchedTerm, setDebouncedSearchedTerm] = useState('')
  const [filteredSearchedResults, setFilteredSearchedResults] = useState<Array<FilterType>>([])

  const [selectedOrder, setSelectedOrder] = useState('recent')

  const [isOrderArrowIconUp, setIsOrderArrowIconUp] = useState(false)
  const [isSearchedResultsDropdownOpen, setIsSearchedResultsDropdownOpen] = useState(false)

  const [openFilter, setOpenFilter] = useState(false)

  const pageTypeFilters: Array<FilterType> = Object.entries(pageTypes).map(([id, name]) => ({
    id,
    name: templateSelectorTranslations.pageTypes.options[name],
  }))
  const orders: Array<FilterType> = Object.entries(pageOrders).map(([id, name]) => ({
    id,
    name: templateSelectorTranslations.order.options[name],
  }))
  const categories: Array<FilterType> = Object.entries(pageFilters.categories).map(
    ([id, name]) => ({
      id,
      name: templateSelectorTranslations.filter.options.categories[name],
    }),
  )
  const themes: Array<FilterType> = Object.entries(pageFilters.themes).map(([id, name]) => ({
    id,
    name: templateSelectorTranslations.filter.options.themes[name],
  }))
  const colors: Array<FilterType> = Object.entries(pageFilters.colors).map(([id, name]) => ({
    id,
    name: templateSelectorTranslations.filter.options.colors[name],
  }))
  const elements: Array<FilterType> = Object.entries(pageFilters.elements).map(([id, name]) => ({
    id,
    name: templateSelectorTranslations.filter.options.elements[name],
  }))

  const { column: columnParam, order: orderParam } =
    orderParamMapping[selectedOrder.toLowerCase() as OrderType]
  const categoryFilterParam = useMemo(
    () => appliedDrawerFilters.categories.map((filter) => filter.id),
    [appliedDrawerFilters.categories],
  )
  const tagsFilterParam = useMemo(
    () => appliedDrawerFilters.tags.map((filter) => filter.id),
    [appliedDrawerFilters.tags],
  )

  const activeTypeFilters =
    selectedPageTypeFilters.length > 0 ? selectedPageTypeFilters : pageTypeFilters

  const [currentTypeIndex, setCurrentTypeIndex] = useState(0)
  const [typePages, setTypePages] = useState(() =>
    activeTypeFilters.reduce(
      (acc, type) => {
        acc[type.id] = 1
        return acc
      },
      {} as Record<string, number>,
    ),
  )
  const [allTemplatesByType, setAllTemplatesByType] = useState<Record<string, Page[]>>({})

  const currentType = activeTypeFilters[currentTypeIndex]?.id || ''
  const currentPage = typePages[currentType] || 1

  const { data: templates } = useListTemplatesQuery({
    isTemplate: !isTemplate,
  })

  const [fetchTrigger, setFetchTrigger] = useState(0)

  const { data: filteredTemplates, isFetching } = useListFilteredTemplatesQuery({
    page: currentPage,
    perPage: 10,
    order: orderParam,
    column: columnParam,
    type: [currentType || ''],
    category: categoryFilterParam,
    tags: tagsFilterParam,
    search: debouncedSearchedTerm,
    isTemplate: !isTemplate,
    fetchTrigger,
  })

  useEffect(() => {
    if (filteredTemplates?.data?.length) {
      setAllTemplatesByType((prev) => ({
        ...prev,
        [currentType]: [...(prev[currentType] || []), ...filteredTemplates.data],
      }))
    }
  }, [filteredTemplates, currentType])

  useEffect(() => {
    const handleScroll = () => {
      const modalContent = modalContentRef.current
      if (!modalContent) return
      const tolerance = 5
      if (
        modalContent.scrollHeight - modalContent.scrollTop <=
          modalContent.clientHeight + tolerance &&
        filteredTemplates?.data &&
        !isFetching
      ) {
        if (filteredTemplates.data.length === 10) {
          setTypePages((prev) => ({
            ...prev,
            [currentType]: (prev[currentType] ?? 1) + 1,
          }))
        } else if (currentTypeIndex < activeTypeFilters.length - 1) {
          setCurrentTypeIndex((prev) => prev + 1)
        }
      }
    }
    const modalContent = modalContentRef.current
    if (modalContent) {
      modalContent.addEventListener('scroll', handleScroll)
    }
    return () => {
      if (modalContent) {
        modalContent.removeEventListener('scroll', handleScroll)
      }
    }
  }, [isFetching, filteredTemplates, currentTypeIndex, activeTypeFilters])

  const allFilteredTemplates = Object.values(allTemplatesByType).flat()

  function handleSelectSearchBarFilters(filter: FilterType) {
    toggleSearchBarFilter(filter, pageTypeFilters, categories, themes, colors, elements)
    setIsSearchedResultsDropdownOpen(false)
    setSearchedTerm('')
  }

  function handleSearchChange(e: ChangeEvent<HTMLInputElement>) {
    const term = e.target.value.toLowerCase()
    debounceSearch(e.target.value)
    setSearchedTerm(term)

    setIsSearchedResultsDropdownOpen(true)

    if (term) {
      const typeResults = pageTypeFilters.filter((filter) =>
        filter.name.toLowerCase().includes(term),
      )

      const themeResults = themes.filter((filter) => filter.name.toLowerCase().includes(term))

      const colorResults = colors.filter((filter) => filter.name.toLowerCase().includes(term))

      const elementResults = elements.filter((filter) => filter.name.toLowerCase().includes(term))

      const categoryResults = categories.filter((filter) =>
        filter.name.toLowerCase().includes(term),
      )

      const allResults = [
        ...typeResults,
        ...themeResults,
        ...colorResults,
        ...elementResults,
        ...categoryResults,
      ]

      setFilteredSearchedResults(allResults)
    } else {
      setFilteredSearchedResults([])
    }
  }

  function highlightText(text: string, term: string) {
    const regex = new RegExp(`(${term})`, 'gi')
    const textParts = text.split(regex)

    return textParts.map((part, index) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <span key={index} className="font-bold">
          {part}
        </span>
      ) : (
        part
      ),
    )
  }

  function handleSelectOrder(order: string) {
    setSelectedOrder(order)
    setPage(1)
    setTemplatesList([])
  }

  useEffect(() => {
    const initialPageTypeFiltersState =
      preSelectedFilter && initialFilterMapping[preSelectedFilter]
        ? [initialFilterMapping[preSelectedFilter]]
        : []

    setInitialPageTypeFilters(initialPageTypeFiltersState)
  }, [preSelectedFilter])

  useEffect(() => {
    setTemplatesList((prevState) => [...prevState, ...(filteredTemplates?.data ?? [])])
  }, [filteredTemplates])

  useEffect(() => {
    return () => {
      setPage(1)
      setTemplatesList([])
      clearDrawerFilters()
    }
  }, [visible])

  useEffect(() => {
    setPage(1)
    setTemplatesList([])
  }, [currentTypeIndex])

  const debounceSearch = useCallback(
    debounce((searchValue: string) => {
      setDebouncedSearchedTerm(searchValue)
      setPage(1)
      setTemplatesList([])
    }, 400),
    [],
  )

  useEffect(() => {
    setTypePages(
      activeTypeFilters.reduce(
        (acc, type) => {
          acc[type.id] = 1
          return acc
        },
        {} as Record<string, number>,
      ),
    )
    setAllTemplatesByType({})
    setCurrentTypeIndex(0)
    setFetchTrigger((f) => f + 1)
  }, [
    categoryFilterParam.join(','),
    selectedPageTypeFilters.map((f) => f.id).join(','),
    activeTypeFilters.map((f) => f.id).join(','),
  ])

  return (
    <div className="flex h-full w-full self-stretch">
      <div className="max-h-[638px] w-full max-w-[250px] overflow-auto border-[#0000000a] border-r-2 pt-5 pr-2">
        <p className="p-2 font-inter font-semibold text-[#262626] text-[16px] text-base leading-[150%]">
          {templateSelectorTranslations.pageTypes.categories}
        </p>

        <ul className="flex w-full flex-col items-start">
          <li
            onKeyDown={() => setInitialPageTypeFilters([])}
            key={'All'}
            onClick={() => setInitialPageTypeFilters([])}
            className={cn(
              'flex cursor-pointer items-center gap-6 self-stretch bg-[#FAFAFA] p-2 font-normal text-neutral-dark transition-colors duration-300 ease-out hover:bg-[#E1F6FF] hover:font-semibold hover:text-[#065BA5]',
              selectedPageTypeFilters.length === 0 && 'bg-[#E1F6FF] font-semibold text-[#065BA5]',
            )}
          >
            <span className="flex w-full font-inter text-sm">
              {templateSelectorTranslations.pageTypes.all}
            </span>

            <div className="relative flex h-[25px] items-center justify-center rounded-lg border border-[#ffffffb8] bg-[#FAFAFA] p-2 shadow-template-span-filter">
              <div className="absolute bg-[linear-gradient(180deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_100%)]" />
              <span className="text-center font-inter font-normal text-neutral-base text-xs leading-[150%]">
                {countTemplates(templates || [])}
              </span>
            </div>
          </li>
          {pageTypeFilters.map((filter) => (
            <li
              onKeyDown={() => togglePageTypeFilter(filter)}
              key={filter.id}
              onClick={() => togglePageTypeFilter(filter)}
              className={cn(
                'flex cursor-pointer items-center gap-6 self-stretch bg-[#FAFAFA] p-2 font-normal text-neutral-dark transition-colors duration-300 ease-out hover:bg-[#E1F6FF] hover:font-semibold hover:text-[#065BA5]',
                selectedPageTypeFilters.some(
                  (selectedPageTypeFilter) => selectedPageTypeFilter.id === filter.id,
                ) && 'bg-[#E1F6FF] font-semibold text-[#065BA5]',
              )}
            >
              <span className="flex w-full font-inter text-sm">{filter.name}</span>

              <div className="relative flex h-[25px] items-center justify-center rounded-lg border border-[#ffffffb8] bg-[#FAFAFA] p-2 shadow-template-span-filter">
                <div className="absolute bg-[linear-gradient(180deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_100%)]" />
                <span className="text-center font-inter font-normal text-neutral-base text-xs leading-[150%]">
                  {countTemplates(templates || [], filter.id)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex h-full max-h-[638px] w-full flex-col items-center self-stretch pt-6">
        <div className="flex w-full flex-col items-start gap-8">
          <div className="flex h-[32px] items-center gap-4 self-stretch">
            <span className="h-[32px] w-[1px] bg-[#0000000a]" />

            <div className="flex w-full items-center gap-4">
              <div className="relative flex h-6 w-full items-center gap-4">
                <InputGroup className="flex w-full min-w-[100px] rounded-full border border-[#00000014] bg-[#ffffffb8]">
                  <Input.AdornmentWrapper
                    leftAdornment={
                      <Input.Adornment className="flex h-auto items-center justify-start border-0 bg-white pr-2">
                        <Search className="stroke-neutral-base" width={16} height={16} />
                      </Input.Adornment>
                    }
                    className="rounded-full bg-[#ffffffb8] px-4 py-1.5 shadow-none"
                  >
                    <input
                      type="text"
                      placeholder={templateSelectorTranslations.search.placeholder}
                      onChange={handleSearchChange}
                      value={searchedTerm}
                      className="ml-2 flex h-auto w-full items-center gap-4 rounded-r-[32px] border-0 bg-white focus:outline-none"
                    />
                  </Input.AdornmentWrapper>
                </InputGroup>

                {isSearchedResultsDropdownOpen &&
                  searchedTerm &&
                  filteredSearchedResults.length > 0 && (
                    <>
                      <div
                        onKeyDown={() => setIsSearchedResultsDropdownOpen(false)}
                        onClick={() => setIsSearchedResultsDropdownOpen(false)}
                        className="fixed inset-0 z-40 bg-transparent"
                      />

                      <ul className="absolute top-full left-0 z-50 mt-4 flex max-h-60 w-full flex-col items-start overflow-y-scroll rounded-2xl bg-white shadow-box-shadow">
                        {filteredSearchedResults
                          .filter(
                            (filter) =>
                              !allSelectedFilters.some(
                                (selectedFilter) => selectedFilter.id === filter.id,
                              ),
                          )
                          .map((filter) => (
                            <li
                              key={filter.id}
                              onKeyDown={() => handleSelectSearchBarFilters(filter)}
                              onClick={() => handleSelectSearchBarFilters(filter)}
                              className="flex h-[30px] cursor-pointer items-center justify-between gap-6 self-stretch rounded-2xl bg-white px-5 py-4 transition-colors duration-300 ease-out hover:bg-gray-100"
                            >
                              <span className="font-medium text-black-base text-sm leading-[150%]">
                                {highlightText(filter.name, searchedTerm)}
                              </span>

                              <div className="py[2px] flex items-center rounded-md border border-gray-300 bg-white px-[6px] shadow-box-shadow">
                                <span className="text-center font-medium text-gray-700 text-xs leading-[150%]">
                                  {countTemplates(templates || [], filter.id)}
                                </span>
                              </div>
                            </li>
                          ))}
                      </ul>
                    </>
                  )}
              </div>

              <PopoverPortal
                customPopoverClass="mt-4 rounded-2xl flex h-[172px] cursor-pointer max-w-[216px]"
                customBoxItemsClass="flex w-full min-h-[172px] rounded-2xl overflow-none cursor-pointer"
                panelSide="right"
                handleClose={() => setIsOrderArrowIconUp(false)}
                options={
                  <RadioGroup.Root className="flex w-full flex-col gap-1 p-2">
                    {orders.map((order) => (
                      <RadioGroup.Item
                        key={order.id}
                        value={order.name}
                        onClick={() => handleSelectOrder(order.id)}
                        checked={selectedOrder === order.id}
                        className="flex w-full cursor-pointer items-center gap-2 self-stretch rounded-xl bg-white p-2 transition-colors duration-300 ease-out hover:bg-gray-100"
                      >
                        <div className="h-5 w-5 cursor-pointer rounded-full border border-neutral-base bg-white outline-none">
                          <RadioGroup.Indicator className="relative flex h-full w-full items-center justify-center rounded-full bg-black-base">
                            <Check className="absolute stroke-white" width={14} height={14} />
                          </RadioGroup.Indicator>
                        </div>

                        <span className="font-inter font-normal text-neutral-dark text-sm">
                          {order.name}
                        </span>
                      </RadioGroup.Item>
                    ))}
                  </RadioGroup.Root>
                }
              >
                <Button
                  type="button"
                  onClick={() => setIsOrderArrowIconUp((prev) => !prev)}
                  className={
                    'flex h-[32px] w-[123px] items-center justify-center gap-2 rounded-full border border-[#ffffffb8] bg-white px-[14px] py-[6px] shadow-switch'
                  }
                >
                  <OrderArrows width={16} height={16} className="ml-[-9px] stroke-[#565C61]" />

                  <span className="font-inter font-medium text-neutral-ultra-dark text-xs leading-[120%]">
                    {templateSelectorTranslations.order.placeholder}
                  </span>

                  <ChevronDown
                    className={cn('stroke-[#565C61]', isOrderArrowIconUp && 'rotate-180')}
                  />
                </Button>
              </PopoverPortal>

              <Button
                type="button"
                onClick={() => setOpenFilter(true)}
                className={
                  'flex h-[32px] w-[123px] items-center justify-center gap-2 rounded-full border border-[#ffffffb8] bg-white px-[14px] py-[6px] shadow-switch disabled:bg-[#DEE0E2]'
                }
                disabled={openFilter}
              >
                <Filters width={16} height={16} className="mt-[2px] ml-[-9px] stroke-[#565C61]" />

                <span className="font-inter font-medium text-neutral-ultra-dark text-xs leading-[120%]">
                  {templateSelectorTranslations.filter.placeholder}
                </span>
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-2 w-full overflow-auto pt-5 pl-5" ref={modalContentRef}>
          <div className="flex flex-col gap-8 pb-24">
            {showBlankPage && (
              <div className="relative flex w-full flex-col gap-4 rounded-2xl bg-white p-6">
                <span className="font-bold font-plus-jakarta-sans text-[#565c61] text-[12px] leading-tight tracking-tight">
                  Página em branco
                </span>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  <PageCreationCard onNewBlankPage={onNewBlankPage} />
                </div>
              </div>
            )}

            {activeTypeFilters.map((typeFilter) => {
              const templates = allFilteredTemplates.filter(
                (template) => template.type === typeFilter.id,
              )
              if (templates.length === 0) return null
              return (
                <div
                  className="relative flex w-full flex-col gap-4 rounded-2xl bg-white p-6"
                  key={typeFilter.id}
                >
                  <span className="font-bold font-plus-jakarta-sans text-[#565c61] text-[12px] leading-tight tracking-tight">
                    {typeFilter.name}
                  </span>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {templates.map((template) => (
                      <TemplateCard
                        key={template.id}
                        name={template.name}
                        type={template.type}
                        category={template.category}
                        imageUrl={template.imageUrl}
                        hex={template.hex}
                        onSelect={() => {
                          onSelect(template)
                        }}
                      />
                    ))}
                  </div>
                </div>
              )
            })}

            {isFetching && (
              <div className="flex h-full w-full items-center justify-center">
                <Spinner />
              </div>
            )}
          </div>
        </div>
      </div>

      <TemplateFiltersDrawer
        close={() => {
          setOpenFilter(false)
        }}
        open={openFilter}
        templates={templates || []}
      />
    </div>
  )
}
