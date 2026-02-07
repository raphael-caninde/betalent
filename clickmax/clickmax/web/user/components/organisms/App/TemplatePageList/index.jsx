'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { globalStore, globalActions } from '@/store'
import { Skeleton, Icons, PopoverPortal, Checkbox } from '@/components/atoms'
import {
  TemplatePageCard,
  PageCreatorCard,
  PaginationStates,
  RadioGroup,
} from '@/components/molecules'
import { Input, Button, Icons as IconsDS } from '@clickmax/ui'
import FiltersDrawer from '../TemplatesPage/FiltersDrawer'
import { cn } from '@/utils/classnames'
import { modalActions } from '@/store/ducks/modal'
import { Drawers } from '@/constants'
import { pageFilters, pageTypes, pageOrders } from '@clickmax/config'
import { countTemplatesV2 } from '@/utils/countTemplates'
import { debounce } from 'lodash'

export default function TemplatePageList ({
  showPageCreatorCard,
  onSelect,
  onSelectKey,
  onPreview,
  showOnlyMainPackPages,
  showPackImages,
  showPageTypeFilters,
}) {
  const {
    page: { listOnlyTemplates },
  } = useSnapshot(globalStore)
  const {
    page: { listTemplatesV2 },
  } = useSnapshot(globalStore)

  const {
    templatePageFilters: { selectedPageTypeFilters, appliedDrawerFilters },
  } = useSnapshot(globalStore)

  const allSelectedFilters = [
    ...selectedPageTypeFilters,
    ...appliedDrawerFilters.categories,
    ...appliedDrawerFilters.tags,
  ].filter(Boolean)

  const {
    templatePageFilters: { togglePageTypeFilter, toggleSearchBarFilter },
  } = useSnapshot(globalActions)

  const allTemplates = listOnlyTemplates.data
  const filteredTemplatesData = listTemplatesV2.data
  const filteredTemplatesMeta = listTemplatesV2.meta

  const [searchedTerm, setSearchedTerm] = useState()
  const [debouncedSearchedTerm, setDebouncedSearchedTerm] = useState('')
  const [filteredSearchedResults, setFilteredSearchedResults] = useState([])

  const [selectedOrder, setSelectedOrder] = useState('recent')

  const [isPageTypeArrowIconUp, setIsPageTypeArrowIconUp] = useState(false)
  const [isSearchedResultsDropdownOpen, setIsSearchedResultsDropdownOpen] =
    useState(false)
  const [isOrderArrowIconUp, setIsOrderArrowIconUp] = useState(false)

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const templatePagesT = useTranslations('TemplatePages')
  const pageTypesT = useTranslations('PageTypes')
  const filtersT = useTranslations('CreateTemplatePage.Body')

  const debounceSearch = useCallback(
    debounce((searchValue) => {
      setDebouncedSearchedTerm(searchValue)
      setPage(1)
    }, 400),
    []
  )

  const orders = Object.entries(pageOrders).map(([id, title]) => ({
    id,
    title: templatePagesT(`Body.Order.Options.${title}`),
  }))
  const pageTypeFilters = Object.entries(pageTypes).map(([id, name]) => ({
    id,
    name: pageTypesT(name),
  }))
  const categories = Object.entries(pageFilters.category).map(([id, name]) => ({
    id,
    name: filtersT(`Categories.${name}`),
  }))
  const themes = Object.entries(pageFilters.themes).map(([id, name]) => ({
    id,
    name: filtersT(`Themes.${name}`),
  }))
  const colors = Object.entries(pageFilters.color).map(([id, name]) => ({
    id,
    name: filtersT(`Colors.${name}`),
  }))
  const elements = Object.entries(pageFilters.elements).map(([id, name]) => ({
    id,
    name: filtersT(`Elements.${name}`),
  }))

  const orderMapping = {
    asc: { column: 'name', order: 'ASC' },
    desc: { column: 'name', order: 'DESC' },
    recent: { column: 'created_at', order: 'DESC' },
    popular: { column: 'popular', order: 'DESC' },
  }

  const typeFilterParam = useMemo(
    () => selectedPageTypeFilters.map(filter => filter.id),
    [selectedPageTypeFilters]
  )
  const categoryFilterParam = useMemo(
    () => appliedDrawerFilters.categories.map(filter => filter.id),
    [appliedDrawerFilters.categories]
  )
  const tagsFilterParam = useMemo(
    () => appliedDrawerFilters.tags.map(filter => filter.id),
    [appliedDrawerFilters.tags]
  )

  function handleSelectSearchBarFilters (filter) {
    toggleSearchBarFilter(
      filter,
      pageTypeFilters,
      categories,
      themes,
      colors,
      elements
    )
    setIsSearchedResultsDropdownOpen(false)
    setSearchedTerm('')
  }

  function handleSearchChange (e) {
    const term = e.target.value.toLowerCase()
    debounceSearch(e.target.value)
    setSearchedTerm(term)

    setIsSearchedResultsDropdownOpen(true)

    if (term) {
      const typeResults = pageTypeFilters.filter(filter =>
        filter.name.toLowerCase().includes(term)
      )

      const themeResults = themes.filter(filter =>
        filter.name.toLowerCase().includes(term)
      )

      const colorResults = colors.filter(filter =>
        filter.name.toLowerCase().includes(term)
      )

      const elementResults = elements.filter(filter =>
        filter.name.toLowerCase().includes(term)
      )

      const categoryResults = categories.filter(filter =>
        filter.name.toLowerCase().includes(term)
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

  function highlightText (text, term) {
    const regex = new RegExp(`(${term})`, 'gi')
    const textParts = text.split(regex)

    return textParts.map((part, index) =>
      part.toLowerCase() === term.toLowerCase()
        ? (
        <span key={index} className="font-bold">
          {part}
        </span>
          )
        : (
            part
          )
    )
  }

  function togglePageTypeArrowIconState () {
    setIsPageTypeArrowIconUp(prevState => !prevState)
  }

  function toggleOrderArrowIconState () {
    setIsOrderArrowIconUp(prevState => !prevState)
  }

  useEffect(() => {
    globalActions.page.listOnlyTemplates()
  }, [])

  useEffect(() => {
    const { column, order } = orderMapping[selectedOrder.toLowerCase()]

    globalActions.page.listTemplatesV2({
      page,
      perPage,
      order,
      column,
      isMainPackPage: showOnlyMainPackPages,
      isTemplate: true,
      type: typeFilterParam,
      category: categoryFilterParam,
      tags: tagsFilterParam,
      search: debouncedSearchedTerm,
    })
  }, [
    typeFilterParam,
    categoryFilterParam,
    tagsFilterParam,
    selectedOrder,
    page,
    perPage,
    debouncedSearchedTerm,
  ])

  useEffect(() => {
    setPage(1)
  }, [typeFilterParam, categoryFilterParam, tagsFilterParam])

  return (
    <div className="flex flex-col items-center self-stretch w-full gap-10">
      <div className="flex flex-col w-full px-6 items-start gap-8">
        <h2 className="text-black-base text-2xl font-semibold leading-[140%] -tracking-[0.48px]">
          {templatePagesT('Body.templateListTitle')}
        </h2>

        <div className="flex h-[42px] items-center gap-8 self-stretch">
          {showPageTypeFilters && (
            <>
              <PopoverPortal
                customPopoverClass="mt-4 ml-5 rounded-2xl flex h-auto min-w-[343px] max-w-[343px] cursor-pointer"
                closeOnSelect={false}
                customBoxItemsClass="flex max-h-[410px] w-full h-auto rounded-2xl overflow-none shadow-box-shadow cursor-pointer"
                toggleArrowIconState={togglePageTypeArrowIconState}
                options={
                  <ul className="flex flex-col w-full items-start rounded-2xl bg-white shadow-box-shadow">
                    {pageTypeFilters.map(filter => (
                      <li
                        key={filter.id}
                        onClick={() => togglePageTypeFilter(filter)}
                        className="flex h-14 py-4 px-5 items-center gap-6 self-stretch rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                      >
                        <Checkbox
                          checked={selectedPageTypeFilters.some(
                            selectedPageTypeFilter =>
                              selectedPageTypeFilter.name === filter.name
                          )}
                          checkboxClass="h-5 w-5 rounded-md border border-gray-700 accent-primary-800 cursor-pointer"
                        />

                        <span className="flex w-full text-black-base text-sm font-medium leading-[150%]">
                          {filter.name}
                        </span>

                        <div className="flex py[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-box-shadow">
                          <span className="text-gray-700 text-center text-xs font-medium leading-[150%]">
                            {countTemplatesV2(allTemplates, filter.id, 'type')}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                }
              >
                <Button
                  type="button"
                  className={cn(
                    'flex items-center justify-center gap-4 h-[42px] w-auto py-3 px-6 rounded-[32px] border border-gray-200 hover:border-gray-400 bg-white shadow-box-shadow',
                    selectedPageTypeFilters.length > 0 &&
                      'min-w-[242px] max-w-[242px] bg-black-base hover:bg-gray-900'
                  )}
                >
                  <span
                    className={cn(
                      'text-black-base text-base font-semibold leading-[140%] whitespace-nowrap',
                      selectedPageTypeFilters.length > 0 && 'text-white'
                    )}
                  >
                    {selectedPageTypeFilters.length > 0
                      ? selectedPageTypeFilters[0].name
                      : templatePagesT('Body.PageTypes.placeholder')}
                  </span>

                  {selectedPageTypeFilters.length > 1 && (
                    <div className="flex w-[22px] py-[1px] px-1 items-center rounded-md bg-gray-800">
                      <span className="text-white text-center text-xs font-medium leading-[150%]">
                        {`+${selectedPageTypeFilters.length - 1}`}
                      </span>
                    </div>
                  )}

                  {isPageTypeArrowIconUp
                    ? (
                    <IconsDS.UpArrow
                      className={cn(
                        'stroke-gray-500',
                        selectedPageTypeFilters.length > 0 && 'stroke-gray-300'
                      )}
                    />
                      )
                    : (
                    <IconsDS.ArrowDown
                      className={cn(
                        'stroke-gray-500',
                        selectedPageTypeFilters.length > 0 && 'stroke-gray-300'
                      )}
                    />
                      )}
                </Button>
              </PopoverPortal>

              <span className="w-[1px] h-10 bg-gray-300" />
            </>
          )}

          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex h-10 w-full px-4 items-center gap-4 rounded-[32px] border border-gray-300 bg-white">
              <Input.Adornment className="flex items-center justify-center w-6 h-6 border-none bg-transparent">
                <IconsDS.Search
                  width={24}
                  height={24}
                  className="shrink-0 stroke-black-base"
                />
              </Input.Adornment>

              <div className="flex w-full items-center gap-2">
                {allSelectedFilters.length > 0 &&
                  allSelectedFilters.map(filter => (
                    <div
                      key={filter.id}
                      className="flex w-auto px-4 items-center gap-3 rounded-[32px] bg-gray-100"
                    >
                      <div
                        onClick={() => handleSelectSearchBarFilters(filter)}
                        className="cursor-pointer"
                      >
                        <IconsDS.LetterX className="stroke-gray-500 max-w-[6px] min-w-[6px]" />
                      </div>

                      <span className="text-gray-500 text-sm font-medium leading-[150%] whitespace-nowrap">
                        {filter.name}
                      </span>
                    </div>
                  ))}

                <Input.Field
                  onChange={handleSearchChange}
                  placeholder={
                    !allSelectedFilters.length &&
                    templatePagesT('Body.Search.placeholder')
                  }
                  className="shadow-none ring-0 p-0 placeholder:text-gray-500 placeholder:text-[13px] placeholder:font-semibold placeholder:leading-[120%]"
                  value={searchedTerm}
                />
              </div>

              {isSearchedResultsDropdownOpen &&
                searchedTerm &&
                filteredSearchedResults.length > 0 && (
                  <>
                    <div
                      onClick={() => setIsSearchedResultsDropdownOpen(false)}
                      className="fixed inset-0 z-40 bg-transparent"
                    />

                    <ul className="absolute top-full left-0 z-50 mt-4 flex w-full flex-col items-start rounded-2xl bg-white shadow-box-shadow max-h-60 overflow-y-scroll">
                      {filteredSearchedResults
                        .filter(
                          filter =>
                            !allSelectedFilters.some(
                              selectedFilter =>
                                selectedFilter.id === filter.id
                            )
                        )
                        .map(filter => (
                          <li
                            key={filter.id}
                            onClick={() => handleSelectSearchBarFilters(filter)}
                            className="flex h-14 py-4 px-5 items-center justify-between gap-6 self-stretch rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                          >
                            <span className="text-black-base text-sm font-medium leading-[150%]">
                              {highlightText(filter.name, searchedTerm)}
                            </span>

                            <div className="flex py[2px] px-[6px] items-center rounded-md border border-gray-300 bg-white shadow-box-shadow">
                              <span className="text-gray-700 text-center text-xs font-medium leading-[150%]">
                                {countTemplatesV2(allTemplates, filter.id)}
                              </span>
                            </div>
                          </li>
                        ))}
                    </ul>
                  </>
              )}
            </div>

            <Button
              type="button"
              onClick={() =>
                modalActions.open({ id: Drawers.TEMPLATES_FILTERS })
              }
              className={
                'flex h-10 w-auto py-[10px] px-[14px] items-center justify-center gap-2 rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'
              }
            >
              <IconsDS.Filters
                width={20}
                height={20}
                className="stroke-black-base"
              />

              <span className="text-black-base text-sm font-semibold leading-[120%]">
                {templatePagesT('Body.Filter.placeholder')}
              </span>
            </Button>

            <PopoverPortal
              customPopoverClass="mt-4 mr-10 rounded-2xl"
              customBoxItemsClass="max-h-[232px]"
              toggleArrowIconState={toggleOrderArrowIconState}
              options={
                <>
                  <RadioGroup
                    optionClass="mb-0 gap-2 p-4 rounded-2xl bg-white hover:bg-gray-100 transition-colors ease-out duration-300 cursor-pointer"
                    itemsClass="items-center justify-center"
                    textClass="!text-sm !text-subtitle"
                    itens={orders}
                    value={selectedOrder}
                    onChange={value => setSelectedOrder(value)}
                    className="w-full gap-0"
                  />
                </>
              }
            >
              <Button
                type="button"
                className={
                  'flex items-center justify-center h-[42px] w-auto gap-2 py-[10px] px-[14px] rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'
                }
              >
                <Icons.OrderArrows
                  width={20}
                  height={20}
                  className="stroke-black-base"
                />

                <span className="text-black-base text-sm font-semibold leading-[120%]">
                  {templatePagesT('Body.Order.placeholder')}
                </span>

                {isOrderArrowIconUp
                  ? (
                  <IconsDS.UpArrow className="stroke-gray-500" />
                    )
                  : (
                  <IconsDS.ArrowDown className="stroke-gray-500" />
                    )}
              </Button>
            </PopoverPortal>
          </div>
        </div>
      </div>

      <div className="w-full">
        <div className="pb-24">
          {listTemplatesV2.firstLoading
            ? (
            <Skeleton.TemplatesCards
              repeat={26}
              className="rounded-2xl h-[380px] w-full max-w-[300px]"
            />
              )
            : (
            <ul className="flex w-full flex-wrap gap-5">
              {showPageCreatorCard && (
                <PageCreatorCard
                  onNewPage={() =>
                    modalActions.open({ id: Drawers.CREATE_PAGE })
                  }
                />
              )}

              {filteredTemplatesData.map(template => (
                <TemplatePageCard
                  key={template.id}
                  category={template.category}
                  type={template.type}
                  title={template.name}
                  description={template.description}
                  showPackImages={showPackImages}
                  images={[template.imageUrl, template.packImage]}
                  mainColor={template.hex}
                  onSelect={() => onSelect(template[onSelectKey])}
                  onPreview={() => onPreview(template)}
                />
              ))}
            </ul>
              )}
        </div>

        <PaginationStates
          page={page}
          perPage={perPage}
          onChangePage={setPage}
          onChangePerPage={setPerPage}
          limitPages={filteredTemplatesMeta.countPages}
          limitItems={filteredTemplatesMeta.countItems}
        />
      </div>

      <FiltersDrawer templates={allTemplates} />
    </div>
  )
}
